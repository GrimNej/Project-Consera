USE ROLE CONSERA_ADMIN_ROLE;
USE WAREHOUSE CONSERA_PIPELINE_WH;
USE DATABASE CONSERA;

-- Refresh the bounded evaluation runtime after the deterministic bundle upload performed by the
-- migration runner. A malformed model response is a provider attempt, not a terminal domain error.
CREATE OR REPLACE PROCEDURE APP.PROCESS_EVALUATION_QUEUE()
RETURNS VARIANT
LANGUAGE PYTHON
RUNTIME_VERSION = '3.11'
PACKAGES = ('snowflake-snowpark-python', 'pydantic')
IMPORTS = ('@APP.CODE_STAGE/consera_runtime.zip')
HANDLER = 'intelligence.process_evaluation_queue'
EXECUTE AS OWNER;

-- Recover only schema-miss jobs that still have provider attempts remaining. The queue retains its
-- existing 15-minute backoff, daily AI ceiling, fenced lease, and maximum-attempt boundary.
UPDATE OPS.EVALUATION_JOBS
SET STATE = 'FAILED_RETRYABLE',
    NEXT_ATTEMPT_AT = DATEADD('minute', 15, CURRENT_TIMESTAMP()),
    UPDATED_AT = CURRENT_TIMESTAMP(),
    LEASE_TOKEN = NULL,
    LEASE_OWNER = NULL,
    LEASE_EXPIRES_AT = NULL
WHERE STATE = 'FAILED_TERMINAL'
    AND LAST_ERROR_CODE = 'VERDICT_SCHEMA_INVALID'
    AND PROVIDER_ATTEMPT_COUNT < MAX_PROVIDER_ATTEMPTS;
