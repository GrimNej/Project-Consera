USE ROLE CONSERA_ADMIN_ROLE;
USE WAREHOUSE CONSERA_PIPELINE_WH;
USE DATABASE CONSERA;

-- Two requested profile extractions reached the existing pipeline monitor's 85 percent suspension
-- threshold. Keep the warehouse X-Small, 60-second auto-suspend, and strict warning boundaries,
-- while adding one bounded weekly credit for finalist onboarding and once-daily monitoring.
ALTER RESOURCE MONITOR CONSERA_PIPELINE_MONITOR
    SET
        CREDIT_QUOTA = 3
        TRIGGERS
            ON 60 PERCENT DO NOTIFY
            ON 85 PERCENT DO SUSPEND
            ON 100 PERCENT DO SUSPEND_IMMEDIATE;

-- Re-register the delivery handler after the deterministic bundle upload. Alert policy and
-- ambiguity-safe state transitions remain unchanged; only the verified-recipient body is HTML.
CREATE OR REPLACE PROCEDURE APP.PROCESS_ALERT_QUEUE()
RETURNS VARIANT
LANGUAGE PYTHON
RUNTIME_VERSION = '3.11'
PACKAGES = ('snowflake-snowpark-python')
IMPORTS = ('@APP.CODE_STAGE/consera_runtime.zip')
HANDLER = 'delivery.deliver_alert_queue'
EXECUTE AS OWNER;
