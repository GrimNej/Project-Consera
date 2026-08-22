USE ROLE CONSERA_ADMIN_ROLE;
USE WAREHOUSE CONSERA_PIPELINE_WH;

-- One credit per week was insufficient for judge-facing workspace reads during active review. The
-- application warehouse remains X-Small, auto-suspends after 60 seconds, and keeps its independent
-- notify and suspension thresholds. This raises only its isolated weekly ceiling.
ALTER RESOURCE MONITOR CONSERA_APP_MONITOR
    SET
        CREDIT_QUOTA = 2
        TRIGGERS
            ON 60 PERCENT DO NOTIFY
            ON 85 PERCENT DO SUSPEND
            ON 100 PERCENT DO SUSPEND_IMMEDIATE;
