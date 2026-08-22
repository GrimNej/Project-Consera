USE ROLE CONSERA_ADMIN_ROLE;
USE WAREHOUSE CONSERA_PIPELINE_WH;
USE DATABASE CONSERA;

-- The runtime now records the exact model used by each bounded AI attempt. Re-register every
-- handler that imports the shared bundle so interactive and task paths use one consistent runtime.
CREATE OR REPLACE PROCEDURE APP.PROCESS_PROFILE_QUEUE()
RETURNS VARIANT
LANGUAGE PYTHON
RUNTIME_VERSION = '3.11'
PACKAGES = ('snowflake-snowpark-python', 'pydantic')
IMPORTS = ('@APP.CODE_STAGE/consera_runtime.zip')
HANDLER = 'project_profile.process_profile_queue'
EXECUTE AS OWNER;

CREATE OR REPLACE PROCEDURE APP.PROCESS_LANDING_QUEUE()
RETURNS VARIANT
LANGUAGE PYTHON
RUNTIME_VERSION = '3.11'
PACKAGES = ('snowflake-snowpark-python', 'pydantic')
IMPORTS = ('@APP.CODE_STAGE/consera_runtime.zip')
HANDLER = 'ingestion.process_landing_queue'
EXECUTE AS OWNER;

CREATE OR REPLACE PROCEDURE APP.PROCESS_EVALUATION_QUEUE()
RETURNS VARIANT
LANGUAGE PYTHON
RUNTIME_VERSION = '3.11'
PACKAGES = ('snowflake-snowpark-python', 'pydantic')
IMPORTS = ('@APP.CODE_STAGE/consera_runtime.zip')
HANDLER = 'intelligence.process_evaluation_queue'
EXECUTE AS OWNER;

CREATE OR REPLACE PROCEDURE APP.PROCESS_ALERT_QUEUE()
RETURNS VARIANT
LANGUAGE PYTHON
RUNTIME_VERSION = '3.11'
PACKAGES = ('snowflake-snowpark-python')
IMPORTS = ('@APP.CODE_STAGE/consera_runtime.zip')
HANDLER = 'delivery.deliver_alert_queue'
EXECUTE AS OWNER;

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

GRANT USAGE ON PROCEDURE APP_API.ASK_CONSERA(
    ARRAY,
    VARCHAR,
    VARCHAR
) TO ROLE CONSERA_APP_ROLE;

-- Reclaim only the document that failed the old post-provider profile contract. The task will use
-- deterministic normalization first and at most one stronger-model contract recovery attempt.
UPDATE OPS.PROFILE_WORK_QUEUE
SET STATE = 'FAILED_RETRYABLE',
    LAST_ERROR_CODE = 'PROFILE_CONTRACT_RECOVERY_PENDING',
    COMPLETED_AT = NULL
WHERE STATE = 'FAILED_TERMINAL'
  AND LAST_ERROR_CODE = 'PROFILE_SCHEMA_INVALID';
