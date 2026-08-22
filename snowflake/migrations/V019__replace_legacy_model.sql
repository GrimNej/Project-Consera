USE ROLE CONSERA_ADMIN_ROLE;
USE WAREHOUSE CONSERA_PIPELINE_WH;
USE DATABASE CONSERA;

-- The former model now rejects inference after entering Snowflake legacy state. A bounded live
-- structured-output probe selected this current native model without enabling cross-region access.
UPDATE OPS.PIPELINE_CONFIG
SET CONFIG_VALUE = TO_VARIANT('openai-gpt-5-mini'),
    UPDATED_AT = CURRENT_TIMESTAMP(),
    UPDATED_BY = CURRENT_USER()
WHERE CONFIG_KEY = 'selected_model';

-- Re-register every procedure that imports the runtime bundle. This ensures interactive and task
-- paths share the exact decimal budget arithmetic and current model selection behavior.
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
