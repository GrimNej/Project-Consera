USE ROLE CONSERA_ADMIN_ROLE;
USE WAREHOUSE CONSERA_PIPELINE_WH;
USE DATABASE CONSERA;

-- A simple two-field probe passed on openai-gpt-5-mini, but the real profile schema returned
-- NULL. The representative profile-contract gate passed on this lower-cost current model.
UPDATE OPS.PIPELINE_CONFIG
SET CONFIG_VALUE = TO_VARIANT('claude-haiku-4-5'),
    UPDATED_AT = CURRENT_TIMESTAMP(),
    UPDATED_BY = CURRENT_USER()
WHERE CONFIG_KEY = 'selected_model';

-- Recover only work that failed because the previous model returned a NULL variant. The bounded
-- queue processor will claim it once under the newly verified model.
UPDATE OPS.PROFILE_WORK_QUEUE
SET STATE = 'FAILED_RETRYABLE',
    LAST_ERROR_CODE = 'MODEL_CONTRACT_RECOVERED',
    COMPLETED_AT = NULL
WHERE STATE = 'FAILED_TERMINAL'
  AND LAST_ERROR_CODE = 'VARIANT_CONTRACT_INVALID';
