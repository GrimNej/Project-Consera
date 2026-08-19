USE ROLE CONSERA_ADMIN_ROLE;
USE WAREHOUSE CONSERA_PIPELINE_WH;
USE DATABASE CONSERA;

CREATE TABLE IF NOT EXISTS INTELLIGENCE.DOSSIER_ACTIONS (
    ACTION_ID VARCHAR(64) NOT NULL,
    VERDICT_ID VARCHAR(64) NOT NULL,
    PROJECT_ID VARCHAR(64) NOT NULL,
    ACTION_TYPE VARCHAR(64) NOT NULL,
    ACTION_STATE VARCHAR(32) NOT NULL,
    TARGET_NAME VARCHAR(160),
    TITLE VARCHAR(220) NOT NULL,
    DETAIL VARCHAR(2000) NOT NULL,
    DUE_AT TIMESTAMP_TZ,
    EVIDENCE_COUNT NUMBER(10, 0) NOT NULL,
    CREATED_AT TIMESTAMP_TZ NOT NULL,
    CREATED_BY VARCHAR(255) NOT NULL
);

ALTER TABLE OPS.MANUAL_INGESTION_REQUESTS
    ADD COLUMN IF NOT EXISTS PROJECT_ID VARCHAR(64);

ALTER TABLE OPS.MANUAL_INGESTION_REQUESTS
    ADD COLUMN IF NOT EXISTS DEPENDENCY VARCHAR(160);

CREATE OR REPLACE SECURE VIEW APP_API.DOSSIER_ACTION_V AS
SELECT
    action.ACTION_ID,
    action.CREATED_AT,
    OBJECT_CONSTRUCT_KEEP_NULL(
        'createdAt', TO_VARCHAR(
            action.CREATED_AT,
            'YYYY-MM-DD"T"HH24:MI:SS.FF3TZH:TZM'
        ),
        'detail', action.DETAIL,
        'dueAt', IFF(
            action.DUE_AT IS NULL,
            NULL,
            TO_VARCHAR(
                action.DUE_AT,
                'YYYY-MM-DD"T"HH24:MI:SS.FF3TZH:TZM'
            )
        ),
        'id', action.ACTION_ID,
        'projectId', action.PROJECT_ID,
        'state', action.ACTION_STATE,
        'target', action.TARGET_NAME,
        'title', action.TITLE,
        'type', action.ACTION_TYPE,
        'verdictId', action.VERDICT_ID
    ) AS ACTION
FROM INTELLIGENCE.DOSSIER_ACTIONS AS action;

CREATE OR REPLACE PROCEDURE APP_API.CREATE_DOSSIER_ACTION(
    VERDICT_ID VARCHAR,
    ACTION_TYPE VARCHAR,
    IDEMPOTENCY_KEY VARCHAR
)
RETURNS VARIANT
LANGUAGE SQL
EXECUTE AS OWNER
AS
$$
DECLARE
    ACTION_TYPE_INVALID EXCEPTION (-20120, 'DOSSIER_ACTION_TYPE_INVALID');
    VERDICT_NOT_ACTIONABLE EXCEPTION (-20121, 'VERDICT_NOT_ACTIONABLE');
    IDEMPOTENCY_KEY_REUSED EXCEPTION (-20122, 'IDEMPOTENCY_KEY_REUSED');
    ACTION_ID VARCHAR DEFAULT UUID_STRING(
        'f03bd056-7ca7-4619-8751-67066985f804',
        'dossier-action|' || :VERDICT_ID || '|' || :ACTION_TYPE
    );
    REQUEST_HASH VARCHAR DEFAULT SHA2_HEX(
        :VERDICT_ID || '|' || :ACTION_TYPE,
        256
    );
    EXISTING_REQUEST_HASH VARCHAR;
    RESPONSE VARIANT;
    PROJECT_ID VARCHAR;
    PROJECT_NAME VARCHAR;
    HEADLINE VARCHAR;
    SUMMARY VARCHAR;
    TARGET_NAME VARCHAR;
    ACTION_STATE VARCHAR;
    ACTION_TITLE VARCHAR;
    ACTION_DETAIL VARCHAR;
    DUE_AT TIMESTAMP_TZ;
    EVIDENCE_COUNT NUMBER DEFAULT 0;
    ACTIVITY_ID VARCHAR DEFAULT UUID_STRING(
        'f03bd056-7ca7-4619-8751-67066985f804',
        'dossier-action-activity|' || :ACTION_ID
    );
BEGIN
    IF (
        :ACTION_TYPE NOT IN (
            'BACKLOG_TICKET',
            'DEPENDENCY_AT_RISK',
            'VENDOR_REVIEW'
        )
    ) THEN
        RAISE ACTION_TYPE_INVALID;
    END IF;

    SELECT
        MAX(REQUEST_HASH),
        MAX(RESPONSE)
    INTO
        :EXISTING_REQUEST_HASH,
        :RESPONSE
    FROM OPS.IDEMPOTENCY_KEYS
    WHERE OPERATION = 'CREATE_DOSSIER_ACTION'
        AND IDEMPOTENCY_KEY = :IDEMPOTENCY_KEY;

    IF (
        :EXISTING_REQUEST_HASH IS NOT NULL
        AND :EXISTING_REQUEST_HASH <> :REQUEST_HASH
    ) THEN
        RAISE IDEMPOTENCY_KEY_REUSED;
    END IF;

    IF (:RESPONSE IS NOT NULL) THEN
        RETURN RESPONSE;
    END IF;

    SELECT
        MAX(verdict.PROJECT_ID),
        MAX(project.DISPLAY_NAME),
        MAX(LEFT(verdict.HEADLINE, 220)),
        MAX(LEFT(verdict.VERDICT_SUMMARY, 1500)),
        COUNT(DISTINCT evidence_item.EVIDENCE_ID)
    INTO
        :PROJECT_ID,
        :PROJECT_NAME,
        :HEADLINE,
        :SUMMARY,
        :EVIDENCE_COUNT
    FROM INTELLIGENCE.VERDICTS AS verdict
    INNER JOIN CORE.PROJECTS AS project
        ON verdict.PROJECT_ID = project.PROJECT_ID
    LEFT JOIN INTELLIGENCE.VERDICT_EVIDENCE_LINKS AS evidence
        ON verdict.VERDICT_ID = evidence.VERDICT_ID
    LEFT JOIN EVIDENCE.EVIDENCE_ITEMS AS evidence_item
        ON evidence.EVIDENCE_ID = evidence_item.EVIDENCE_ID
        AND evidence_item.RETRACTED_AT IS NULL
    WHERE verdict.VERDICT_ID = :VERDICT_ID
        AND verdict.STATUS = 'PUBLISHED'
        AND verdict.STALE_AT IS NULL
        AND project.STATE = 'ACTIVE';

    IF (:PROJECT_ID IS NULL OR :EVIDENCE_COUNT = 0) THEN
        RAISE VERDICT_NOT_ACTIONABLE;
    END IF;

    IF (:ACTION_TYPE = 'DEPENDENCY_AT_RISK') THEN
        SELECT MAX_BY(
            dependency.VALUE::VARCHAR,
            IFF(
                CONTAINS(
                    LOWER(:HEADLINE || ' ' || :SUMMARY),
                    LOWER(dependency.VALUE::VARCHAR)
                ),
                1000,
                0
            ) - dependency.INDEX
        )
        INTO :TARGET_NAME
        FROM CORE.PROJECTS AS project
        INNER JOIN CORE.PROJECT_PROFILE_VERSIONS AS profile
            ON project.ACTIVE_PROFILE_VERSION_ID = profile.PROFILE_VERSION_ID,
            LATERAL FLATTEN(INPUT => profile.DEPENDENCIES) AS dependency
        WHERE project.PROJECT_ID = :PROJECT_ID;
        ACTION_STATE := 'AT_RISK';
        ACTION_TITLE := LEFT(
            'Review dependency exposure: ' || COALESCE(:TARGET_NAME, :PROJECT_NAME),
            220
        );
        ACTION_DETAIL := LEFT(
            'Consera flagged this dependency for human review from the published dossier "'
            || :HEADLINE || '". ' || :SUMMARY,
            2000
        );
    ELSEIF (:ACTION_TYPE = 'VENDOR_REVIEW') THEN
        SELECT MAX_BY(
            provider.VALUE::VARCHAR,
            IFF(
                CONTAINS(
                    LOWER(:HEADLINE || ' ' || :SUMMARY),
                    LOWER(provider.VALUE::VARCHAR)
                ),
                1000,
                0
            ) - provider.INDEX
        )
        INTO :TARGET_NAME
        FROM CORE.PROJECTS AS project
        INNER JOIN CORE.PROJECT_PROFILE_VERSIONS AS profile
            ON project.ACTIVE_PROFILE_VERSION_ID = profile.PROFILE_VERSION_ID,
            LATERAL FLATTEN(INPUT => profile.PROVIDERS) AS provider
        WHERE project.PROJECT_ID = :PROJECT_ID;
        ACTION_STATE := 'SCHEDULED';
        DUE_AT := DATEADD('day', 7, CURRENT_TIMESTAMP());
        ACTION_TITLE := LEFT(
            'Vendor review: ' || COALESCE(:TARGET_NAME, :PROJECT_NAME),
            220
        );
        ACTION_DETAIL := LEFT(
            'Review the vendor impact and attached evidence from the published dossier "'
            || :HEADLINE || '" before the due date.',
            2000
        );
    ELSE
        ACTION_STATE := 'OPEN';
        ACTION_TITLE := LEFT('Investigate: ' || :HEADLINE, 220);
        ACTION_DETAIL := LEFT(
            'A Jira-ready backlog item created from a published Consera dossier. '
            || :SUMMARY,
            2000
        );
    END IF;

    BEGIN
        BEGIN TRANSACTION;

        MERGE INTO OPS.IDEMPOTENCY_KEYS AS target
        USING (
            SELECT
                'CREATE_DOSSIER_ACTION' AS OPERATION,
                :IDEMPOTENCY_KEY AS IDEMPOTENCY_KEY,
                :REQUEST_HASH AS REQUEST_HASH
        ) AS source
            ON target.OPERATION = source.OPERATION
            AND target.IDEMPOTENCY_KEY = source.IDEMPOTENCY_KEY
        WHEN NOT MATCHED THEN
            INSERT (
                OPERATION,
                IDEMPOTENCY_KEY,
                REQUEST_HASH,
                STATE,
                CREATED_AT
            )
            VALUES (
                source.OPERATION,
                source.IDEMPOTENCY_KEY,
                source.REQUEST_HASH,
                'IN_PROGRESS',
                CURRENT_TIMESTAMP()
            );

        MERGE INTO INTELLIGENCE.DOSSIER_ACTIONS AS target
        USING (
            SELECT
                :ACTION_ID AS ACTION_ID,
                :VERDICT_ID AS VERDICT_ID,
                :PROJECT_ID AS PROJECT_ID,
                :ACTION_TYPE AS ACTION_TYPE,
                :ACTION_STATE AS ACTION_STATE,
                :TARGET_NAME AS TARGET_NAME,
                :ACTION_TITLE AS TITLE,
                :ACTION_DETAIL AS DETAIL,
                :DUE_AT AS DUE_AT,
                :EVIDENCE_COUNT AS EVIDENCE_COUNT
        ) AS source
            ON target.ACTION_ID = source.ACTION_ID
        WHEN NOT MATCHED THEN
            INSERT (
                ACTION_ID,
                VERDICT_ID,
                PROJECT_ID,
                ACTION_TYPE,
                ACTION_STATE,
                TARGET_NAME,
                TITLE,
                DETAIL,
                DUE_AT,
                EVIDENCE_COUNT,
                CREATED_AT,
                CREATED_BY
            )
            VALUES (
                source.ACTION_ID,
                source.VERDICT_ID,
                source.PROJECT_ID,
                source.ACTION_TYPE,
                source.ACTION_STATE,
                source.TARGET_NAME,
                source.TITLE,
                source.DETAIL,
                source.DUE_AT,
                source.EVIDENCE_COUNT,
                CURRENT_TIMESTAMP(),
                CURRENT_USER()
            );

        INSERT INTO OPS.ACTIVITY_LOG (
            ACTIVITY_ID,
            TITLE,
            DETAIL,
            STATE,
            OCCURRED_AT,
            ENTITY_TYPE,
            ENTITY_ID
        )
        SELECT
            :ACTIVITY_ID,
            'Dossier action created',
            LEFT(:ACTION_TITLE, 300),
            'SUCCESS',
            CURRENT_TIMESTAMP(),
            'DOSSIER_ACTION',
            :ACTION_ID
        WHERE NOT EXISTS (
            SELECT 1
            FROM OPS.ACTIVITY_LOG
            WHERE ACTIVITY_ID = :ACTIVITY_ID
        );

        SELECT ACTION
        INTO :RESPONSE
        FROM APP_API.DOSSIER_ACTION_V
        WHERE ACTION_ID = :ACTION_ID;

        UPDATE OPS.IDEMPOTENCY_KEYS
        SET RESPONSE = :RESPONSE,
            STATE = 'COMPLETED',
            COMPLETED_AT = CURRENT_TIMESTAMP()
        WHERE OPERATION = 'CREATE_DOSSIER_ACTION'
            AND IDEMPOTENCY_KEY = :IDEMPOTENCY_KEY
            AND REQUEST_HASH = :REQUEST_HASH;

        COMMIT;
    EXCEPTION
        WHEN OTHER THEN
            ROLLBACK;
            RAISE;
    END;

    RETURN RESPONSE;
END;
$$;

CREATE OR REPLACE PROCEDURE APP_API.REQUEST_DEPENDENCY_SCAN(
    PROJECT_ID VARCHAR,
    DEPENDENCY VARCHAR,
    IDEMPOTENCY_KEY VARCHAR
)
RETURNS VARIANT
LANGUAGE SQL
EXECUTE AS OWNER
AS
$$
DECLARE
    DEPENDENCY_NOT_MONITORED EXCEPTION (-20123, 'DEPENDENCY_NOT_MONITORED');
    IDEMPOTENCY_KEY_REUSED EXCEPTION (-20124, 'IDEMPOTENCY_KEY_REUSED');
    MANUAL_SCAN_DAILY_LIMIT EXCEPTION (-20125, 'MANUAL_SCAN_DAILY_LIMIT');
    RUN_ID VARCHAR DEFAULT UUID_STRING(
        'f03bd056-7ca7-4619-8751-67066985f804',
        'dependency-scan|' || :IDEMPOTENCY_KEY
    );
    EXISTING_PROJECT_ID VARCHAR;
    EXISTING_DEPENDENCY VARCHAR;
    CURRENT_STATE VARCHAR;
    RECENT_RUN_ID VARCHAR;
    RECENT_STATE VARCHAR;
    TODAY_COUNT NUMBER DEFAULT 0;
    DEPENDENCY_MATCH_COUNT NUMBER DEFAULT 0;
    DISPATCH_REQUIRED BOOLEAN DEFAULT FALSE;
    ACTIVITY_ID VARCHAR DEFAULT UUID_STRING(
        'f03bd056-7ca7-4619-8751-67066985f804',
        'dependency-scan-activity|' || :RUN_ID
    );
BEGIN
    SELECT COUNT(*)
    INTO :DEPENDENCY_MATCH_COUNT
    FROM CORE.PROJECTS AS project
    INNER JOIN CORE.PROJECT_PROFILE_VERSIONS AS profile
        ON project.ACTIVE_PROFILE_VERSION_ID = profile.PROFILE_VERSION_ID,
        LATERAL FLATTEN(INPUT => profile.DEPENDENCIES) AS dependency
    WHERE project.PROJECT_ID = :PROJECT_ID
        AND project.STATE = 'ACTIVE'
        AND LOWER(TRIM(dependency.VALUE::VARCHAR)) = LOWER(TRIM(:DEPENDENCY));

    IF (:DEPENDENCY_MATCH_COUNT <> 1) THEN
        RAISE DEPENDENCY_NOT_MONITORED;
    END IF;

    SELECT
        MAX(PROJECT_ID),
        MAX(DEPENDENCY),
        MAX(STATE)
    INTO
        :EXISTING_PROJECT_ID,
        :EXISTING_DEPENDENCY,
        :CURRENT_STATE
    FROM OPS.MANUAL_INGESTION_REQUESTS
    WHERE IDEMPOTENCY_KEY = :IDEMPOTENCY_KEY;

    IF (
        :EXISTING_PROJECT_ID IS NOT NULL
        AND (
            :EXISTING_PROJECT_ID <> :PROJECT_ID
            OR LOWER(:EXISTING_DEPENDENCY) <> LOWER(TRIM(:DEPENDENCY))
        )
    ) THEN
        RAISE IDEMPOTENCY_KEY_REUSED;
    END IF;

    IF (:CURRENT_STATE IS NULL) THEN
        SELECT
            MAX_BY(RUN_ID, REQUESTED_AT),
            MAX_BY(STATE, REQUESTED_AT)
        INTO
            :RECENT_RUN_ID,
            :RECENT_STATE
        FROM OPS.MANUAL_INGESTION_REQUESTS
        WHERE PROJECT_ID = :PROJECT_ID
            AND LOWER(DEPENDENCY) = LOWER(TRIM(:DEPENDENCY))
            AND STATE IN ('QUEUED', 'CLAIMED', 'RUNNING', 'SUCCEEDED')
            AND REQUESTED_AT >= DATEADD('minute', -15, CURRENT_TIMESTAMP());

        IF (:RECENT_RUN_ID IS NOT NULL) THEN
            RUN_ID := :RECENT_RUN_ID;
            CURRENT_STATE := :RECENT_STATE;
        ELSE
            SELECT COUNT(*)
            INTO :TODAY_COUNT
            FROM OPS.MANUAL_INGESTION_REQUESTS
            WHERE PROJECT_ID = :PROJECT_ID
                AND REQUESTED_AT >= DATE_TRUNC('day', CURRENT_TIMESTAMP());

            IF (:TODAY_COUNT >= 3) THEN
                RAISE MANUAL_SCAN_DAILY_LIMIT;
            END IF;

            INSERT INTO OPS.MANUAL_INGESTION_REQUESTS (
                RUN_ID,
                IDEMPOTENCY_KEY,
                STATE,
                REQUESTED_AT,
                PROJECT_ID,
                DEPENDENCY
            )
            VALUES (
                :RUN_ID,
                :IDEMPOTENCY_KEY,
                'QUEUED',
                CURRENT_TIMESTAMP(),
                :PROJECT_ID,
                TRIM(:DEPENDENCY)
            );

            INSERT INTO OPS.ACTIVITY_LOG (
                ACTIVITY_ID,
                TITLE,
                DETAIL,
                STATE,
                OCCURRED_AT,
                ENTITY_TYPE,
                ENTITY_ID
            )
            VALUES (
                :ACTIVITY_ID,
                'Focused signal scan requested',
                LEFT(
                    'The Hacker News bridge will prioritize current signals for '
                    || TRIM(:DEPENDENCY) || '.',
                    300
                ),
                'RUNNING',
                CURRENT_TIMESTAMP(),
                'PIPELINE_RUN',
                :RUN_ID
            );
            CURRENT_STATE := 'QUEUED';
            DISPATCH_REQUIRED := TRUE;
        END IF;
    END IF;

    RETURN OBJECT_CONSTRUCT(
        'dependency', TRIM(:DEPENDENCY),
        'dispatchRequired', :DISPATCH_REQUIRED,
        'projectId', :PROJECT_ID,
        'runId', :RUN_ID,
        'state',
        CASE :CURRENT_STATE
            WHEN 'SUCCEEDED' THEN 'COMPLETED'
            WHEN 'FAILED' THEN 'COMPLETED'
            ELSE :CURRENT_STATE
        END
    );
END;
$$;

CREATE OR REPLACE PROCEDURE APP_API.RECORD_SCAN_DISPATCH_FAILURE(
    RUN_ID VARCHAR
)
RETURNS VARIANT
LANGUAGE SQL
EXECUTE AS OWNER
AS
$$
DECLARE
    UPDATED_COUNT NUMBER DEFAULT 0;
BEGIN
    UPDATE OPS.MANUAL_INGESTION_REQUESTS
    SET STATE = 'FAILED',
        COMPLETED_AT = CURRENT_TIMESTAMP()
    WHERE RUN_ID = :RUN_ID
        AND STATE = 'QUEUED';
    UPDATED_COUNT := SQLROWCOUNT;

    RETURN OBJECT_CONSTRUCT(
        'recorded', :UPDATED_COUNT = 1,
        'runId', :RUN_ID
    );
END;
$$;

CREATE OR REPLACE PROCEDURE APP_API.ASK_CONSERA(
    PROJECT_IDS ARRAY,
    QUESTION VARCHAR,
    IDEMPOTENCY_KEY VARCHAR
)
RETURNS VARIANT
LANGUAGE PYTHON
RUNTIME_VERSION = '3.11'
PACKAGES = ('snowflake-snowpark-python', 'pydantic')
IMPORTS = ('@APP.CODE_STAGE/consera_runtime.zip')
HANDLER = 'intelligence.ask_consera'
EXECUTE AS OWNER;

GRANT SELECT ON VIEW APP_API.DOSSIER_ACTION_V TO ROLE CONSERA_APP_ROLE;
GRANT USAGE ON PROCEDURE APP_API.CREATE_DOSSIER_ACTION(
    VARCHAR,
    VARCHAR,
    VARCHAR
) TO ROLE CONSERA_APP_ROLE;
GRANT USAGE ON PROCEDURE APP_API.REQUEST_DEPENDENCY_SCAN(
    VARCHAR,
    VARCHAR,
    VARCHAR
) TO ROLE CONSERA_APP_ROLE;
GRANT USAGE ON PROCEDURE APP_API.RECORD_SCAN_DISPATCH_FAILURE(
    VARCHAR
) TO ROLE CONSERA_APP_ROLE;
GRANT USAGE ON PROCEDURE APP_API.ASK_CONSERA(
    ARRAY,
    VARCHAR,
    VARCHAR
) TO ROLE CONSERA_APP_ROLE;
