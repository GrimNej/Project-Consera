USE ROLE CONSERA_ADMIN_ROLE;
USE WAREHOUSE CONSERA_PIPELINE_WH;
USE DATABASE CONSERA;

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
    ACTIVITY_DETAIL VARCHAR;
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

            ACTIVITY_DETAIL := LEFT(
                'The Hacker News bridge will prioritize current signals for '
                || TRIM(:DEPENDENCY) || '.',
                300
            );

            BEGIN
                BEGIN TRANSACTION;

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
                    :ACTIVITY_DETAIL,
                    'RUNNING',
                    CURRENT_TIMESTAMP(),
                    'PIPELINE_RUN',
                    :RUN_ID
                );

                COMMIT;
            EXCEPTION
                WHEN OTHER THEN
                    ROLLBACK;
                    RAISE;
            END;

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

GRANT USAGE ON PROCEDURE APP_API.REQUEST_DEPENDENCY_SCAN(
    VARCHAR,
    VARCHAR,
    VARCHAR
) TO ROLE CONSERA_APP_ROLE;
