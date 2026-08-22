"""Static release breakers for Consera's cost and self-retrigger failure modes."""

from __future__ import annotations

import json
import re

from scripts.build_snowpark_bundle import REPO_ROOT
from scripts.cloudflare_cost_guard import cost_guard_findings

WORKFLOW = REPO_ROOT / ".github" / "workflows" / "hn-ingestion.yml"
QUALITY_WORKFLOW = REPO_ROOT / ".github" / "workflows" / "ci.yml"
BOOTSTRAP = REPO_ROOT / "snowflake" / "bootstrap" / "00_account_resources.sql"
TASK_GRAPH = REPO_ROOT / "snowflake" / "migrations" / "V005__cost_safe_task_graph.sql"
PROFILE_TASK_GUARDS = REPO_ROOT / "snowflake" / "migrations" / "V006__profile_task_guards.sql"
RUNTIME = REPO_ROOT / "snowflake" / "procedures" / "consera_core" / "runtime.py"
INTELLIGENCE = REPO_ROOT / "snowflake" / "procedures" / "intelligence.py"
RETRY_MIGRATION = REPO_ROOT / "snowflake" / "migrations" / "V011__retry_model_schema_misses.sql"
CAPACITY_MIGRATION = REPO_ROOT / "snowflake" / "migrations" / "V015__cost_safe_demo_capacity.sql"
DELETION_FIX = REPO_ROOT / "snowflake" / "migrations" / "V017__select_project_deletion_variants.sql"
AI_CAPACITY_RECOVERY = (
    REPO_ROOT / "snowflake" / "migrations" / "V018__recover_profile_ai_capacity.sql"
)
MODEL_RECOVERY = REPO_ROOT / "snowflake" / "migrations" / "V019__replace_legacy_model.sql"
MODEL_CONTRACT_RECOVERY = (
    REPO_ROOT / "snowflake" / "migrations" / "V020__enforce_real_model_contract.sql"
)
PROFILE_CONTRACT_RECOVERY = (
    REPO_ROOT / "snowflake" / "migrations" / "V021__recover_profile_contract_and_runtime.sql"
)
APP_CAPACITY_RECOVERY = (
    REPO_ROOT / "snowflake" / "migrations" / "V022__restore_live_application_capacity.sql"
)
ALERT_CAPACITY = (
    REPO_ROOT / "snowflake" / "migrations" / "V023__branded_alert_bulletin_capacity.sql"
)
PLATFORM_GATE = REPO_ROOT / "scripts" / "platform_gate.py"
LIVE_RELEASE_AUDIT = REPO_ROOT / "scripts" / "live_release_audit.py"
SNAPSHOT = REPO_ROOT / "apps" / "api" / "src" / "snapshot" / "workspace.json"
WORKER_CONFIG = REPO_ROOT / "apps" / "api" / "wrangler.jsonc"
WORKSPACE_CACHE = REPO_ROOT / "apps" / "api" / "src" / "workspace-cache.ts"
SNOWFLAKE_CLIENT = REPO_ROOT / "apps" / "api" / "src" / "snowflake" / "client.ts"
WEB_API = REPO_ROOT / "apps" / "web" / "lib" / "api.ts"


def _missing(source: str, required: tuple[str, ...], prefix: str) -> list[str]:
    return [
        f"{prefix}_{index}" for index, value in enumerate(required, start=1) if value not in source
    ]


def reliability_findings(*, require_snapshot: bool = True) -> list[str]:
    """Return stable codes for regressions that can create cost, outage, or false-green state."""
    workflow = WORKFLOW.read_text(encoding="utf-8")
    bootstrap = BOOTSTRAP.read_text(encoding="utf-8")
    quality_workflow = QUALITY_WORKFLOW.read_text(encoding="utf-8")
    task_graph = TASK_GRAPH.read_text(encoding="utf-8")
    profile_task_guards = PROFILE_TASK_GUARDS.read_text(encoding="utf-8")
    runtime = RUNTIME.read_text(encoding="utf-8")
    intelligence = INTELLIGENCE.read_text(encoding="utf-8")
    retry_migration = RETRY_MIGRATION.read_text(encoding="utf-8")
    capacity_migration = CAPACITY_MIGRATION.read_text(encoding="utf-8")
    deletion_fix = DELETION_FIX.read_text(encoding="utf-8")
    ai_capacity_recovery = AI_CAPACITY_RECOVERY.read_text(encoding="utf-8")
    model_recovery = MODEL_RECOVERY.read_text(encoding="utf-8")
    model_contract_recovery = MODEL_CONTRACT_RECOVERY.read_text(encoding="utf-8")
    profile_contract_recovery = PROFILE_CONTRACT_RECOVERY.read_text(encoding="utf-8")
    app_capacity_recovery = APP_CAPACITY_RECOVERY.read_text(encoding="utf-8")
    alert_capacity = ALERT_CAPACITY.read_text(encoding="utf-8")
    platform_gate = PLATFORM_GATE.read_text(encoding="utf-8")
    live_release_audit = LIVE_RELEASE_AUDIT.read_text(encoding="utf-8")
    worker_config = WORKER_CONFIG.read_text(encoding="utf-8")
    workspace_cache = WORKSPACE_CACHE.read_text(encoding="utf-8")
    snowflake_client = SNOWFLAKE_CLIENT.read_text(encoding="utf-8")
    web_api = WEB_API.read_text(encoding="utf-8")
    findings = list(cost_guard_findings())

    cron_values = re.findall(r'cron:\s*["\']([^"\']+)["\']', workflow)
    if cron_values != ["17 3 * * *"]:
        findings.append("INGESTION_SCHEDULE_NOT_ONCE_DAILY")
    if "workflow_dispatch:" not in workflow:
        findings.append("MANUAL_INGESTION_MISSING")
    action_uses = re.findall(r"uses:\s*([^@\s]+)@([^\s#]+)", workflow)
    if any(not re.fullmatch(r"[0-9a-f]{40}", revision) for _action, revision in action_uses):
        findings.append("INGESTION_ACTION_NOT_SHA_PINNED")

    required_quality_commands = (
        "pnpm install --frozen-lockfile",
        "uv sync --frozen",
        "pnpm format:check",
        "pnpm lint",
        "pnpm typecheck",
        "pnpm test",
        "pnpm build",
        "pnpm --filter @consera/api cf-typegen:check",
        "uv run ruff check .",
        "uv run ruff format --check .",
        "uv run mypy snowflake bridges scripts",
        "uv run pytest",
        "uv run sqlfluff lint snowflake/",
        "scripts/cloudflare_cost_guard.py",
        "python -m scripts.reliability_audit",
        "test:e2e",
    )
    findings.extend(_missing(quality_workflow, required_quality_commands, "QUALITY_GATE_MISSING"))
    quality_actions = re.findall(
        r"uses:\s*([^@\s]+)@([^\s#]+)",
        quality_workflow,
    )
    if any(not re.fullmatch(r"[0-9a-f]{40}", revision) for _action, revision in quality_actions):
        findings.append("QUALITY_ACTION_NOT_SHA_PINNED")
    if "secrets." in quality_workflow:
        findings.append("QUALITY_WORKFLOW_CAN_WAKE_LIVE_PLATFORM")

    findings.extend(
        _missing(
            bootstrap,
            (
                "CONSERA_INGEST_MONITOR",
                "CONSERA_PIPELINE_MONITOR",
                "CONSERA_APP_MONITOR",
                "CREDIT_QUOTA = 1",
                "CREDIT_QUOTA = 2",
                "FREQUENCY = WEEKLY",
                "WAREHOUSE_SIZE = 'XSMALL'",
                "AUTO_SUSPEND = 60",
                "ENABLE_QUERY_ACCELERATION = FALSE",
            ),
            "COST_BOUNDARY_MISSING",
        )
    )
    if re.search(
        r"ALTER WAREHOUSE CONSERA_(?:INGEST|PIPELINE|APP)_WH\s+"
        r"SET RESOURCE_MONITOR = CONSERA_TRIAL_MONITOR",
        bootstrap,
    ):
        findings.append("WAREHOUSES_SHARE_RESOURCE_MONITOR")
    monitor_quotas = dict(
        re.findall(
            r"ALTER RESOURCE MONITOR (CONSERA_(?:INGEST|PIPELINE|APP)_MONITOR)\s+"
            r"SET\s+CREDIT_QUOTA = (\d+)",
            f"{bootstrap}\n{alert_capacity}",
        )
    )
    if monitor_quotas != {
        "CONSERA_APP_MONITOR": "2",
        "CONSERA_INGEST_MONITOR": "1",
        "CONSERA_PIPELINE_MONITOR": "3",
    }:
        findings.append("WAREHOUSE_WEEKLY_QUOTA_OUTSIDE_RELEASE_ENVELOPE")

    findings.extend(
        _missing(
            task_graph,
            (
                "APPEND_ONLY = TRUE",
                "AFTER APP.PROCESS_LANDING_TASK",
                "AFTER APP.PROCESS_EVALUATION_TASK",
                "OVERLAP_POLICY = NO_OVERLAP",
                "TASK_AUTO_RETRY_ATTEMPTS = 0",
                "DATEADD('hour', -30, CURRENT_TIMESTAMP())",
            ),
            "TASK_GRAPH_GUARD_MISSING",
        )
    )
    evaluation_task = task_graph.split(
        "CREATE OR REPLACE TASK APP.PROCESS_EVALUATION_TASK",
        maxsplit=1,
    )[-1].split("CREATE OR REPLACE TASK APP.PROCESS_ALERT_TASK", maxsplit=1)[0]
    alert_task = task_graph.split(
        "CREATE OR REPLACE TASK APP.PROCESS_ALERT_TASK",
        maxsplit=1,
    )[-1].split("CREATE OR REPLACE SECURE VIEW", maxsplit=1)[0]
    if "SYSTEM$STREAM_HAS_DATA" in evaluation_task or "SYSTEM$STREAM_HAS_DATA" in alert_task:
        findings.append("TASK_CAN_RETRIGGER_FROM_OWN_STATE")
    findings.extend(
        _missing(
            profile_task_guards,
            (
                "TASK_AUTO_RETRY_ATTEMPTS = 0",
                "OVERLAP_POLICY = NO_OVERLAP",
                "SUSPEND_TASK_AFTER_NUM_FAILURES = 2",
            ),
            "PROFILE_TASK_GUARD_MISSING",
        )
    )

    if 'DEFAULT_DAILY_AI_CREDIT_LIMIT = Decimal("1.50")' not in runtime:
        findings.append("AI_DAILY_CEILING_CHANGED")
    if "min(DEFAULT_DAILY_AI_CREDIT_LIMIT, configured)" not in runtime:
        findings.append("AI_CONFIG_CAN_RAISE_HARD_CEILING")
    if 'PROFILE_EXTRACTION_RESERVE = Decimal("0.30")' not in runtime:
        findings.append("PROFILE_AI_RESERVE_MISSING")
    if 'PipelineError("VERDICT_SCHEMA_INVALID", retryable=True)' not in intelligence:
        findings.append("MODEL_SCHEMA_MISS_NOT_RETRYABLE")
    if not all(
        marker in retry_migration
        for marker in (
            "LAST_ERROR_CODE = 'VERDICT_SCHEMA_INVALID'",
            "PROVIDER_ATTEMPT_COUNT < MAX_PROVIDER_ATTEMPTS",
            "STATE = 'FAILED_RETRYABLE'",
        )
    ):
        findings.append("MODEL_SCHEMA_RETRY_MIGRATION_INVALID")
    if "ASK_DAILY_INTERACTION_LIMIT = 100" not in intelligence:
        findings.append("ASK_INTERACTION_LIMIT_INVALID")
    if not all(
        marker in ai_capacity_recovery
        for marker in (
            "'daily_ai_credit_limit' AS CONFIG_KEY",
            "'account_credit_reserve' AS CONFIG_KEY",
            "LAST_ERROR_CODE = 'AI_DAILY_BUDGET_EXHAUSTED'",
            "STATE = 'DEFERRED_BUDGET'",
            "CREATE OR REPLACE PROCEDURE APP.PROCESS_PROFILE_QUEUE",
        )
    ):
        findings.append("PROFILE_AI_CAPACITY_RECOVERY_INVALID")
    if not all(
        marker in model_recovery
        for marker in (
            "TO_VARIANT('openai-gpt-5-mini')",
            "CREATE OR REPLACE PROCEDURE APP.PROCESS_EVALUATION_QUEUE",
            "CREATE OR REPLACE PROCEDURE APP_API.ASK_CONSERA",
        )
    ):
        findings.append("LEGACY_MODEL_RECOVERY_INVALID")
    if not all(
        marker in model_contract_recovery
        for marker in (
            "TO_VARIANT('claude-haiku-4-5')",
            "LAST_ERROR_CODE = 'VARIANT_CONTRACT_INVALID'",
            "STATE = 'FAILED_RETRYABLE'",
        )
    ):
        findings.append("MODEL_CONTRACT_RECOVERY_INVALID")
    if not all(
        marker in profile_contract_recovery
        for marker in (
            "CREATE OR REPLACE PROCEDURE APP.PROCESS_PROFILE_QUEUE",
            "CREATE OR REPLACE PROCEDURE APP.PROCESS_EVALUATION_QUEUE",
            "CREATE OR REPLACE PROCEDURE APP_API.ASK_CONSERA",
            "LAST_ERROR_CODE = 'PROFILE_SCHEMA_INVALID'",
            "STATE = 'FAILED_RETRYABLE'",
        )
    ):
        findings.append("PROFILE_CONTRACT_RUNTIME_RECOVERY_INVALID")
    if not all(
        marker in app_capacity_recovery
        for marker in (
            "ALTER RESOURCE MONITOR CONSERA_APP_MONITOR",
            "CREDIT_QUOTA = 2",
            "ON 85 PERCENT DO SUSPEND",
            "ON 100 PERCENT DO SUSPEND_IMMEDIATE",
        )
    ):
        findings.append("APP_CAPACITY_RECOVERY_INVALID")
    if (
        '"claude-haiku-4-5"' not in platform_gate
        or "ProfileExtraction.model_json_schema()" not in platform_gate
        or any(
            retired
            in platform_gate.split("MODEL_CANDIDATES", maxsplit=1)[1].split(")", maxsplit=1)[0]
            for retired in ('"mistral-large2"', '"openai-gpt-5-mini"')
        )
    ):
        findings.append("PLATFORM_GATE_MODEL_ALLOWLIST_STALE")
    if "AND STATE = 'ACTIVE'" not in live_release_audit:
        findings.append("LIVE_AUDIT_ACTIVE_PROJECT_FILTER_MISSING")
    if not all(
        marker in capacity_migration
        for marker in (
            "100 AS DAILY_LIMIT",
            "TODAY_COUNT >= 15",
            "DATEADD('minute', -15, CURRENT_TIMESTAMP())",
            "APP_API.ASK_CONSERA",
        )
    ):
        findings.append("DEMO_CAPACITY_GUARD_INVALID")
    if not all(
        marker in deletion_fix
        for marker in (
            "PROJECT_NAME_HASH := SHA2_HEX(:PROJECT_NAME, 256)",
            "SELECT\n            :IDEMPOTENCY_KEY,",
            "SELECT\n            :AUDIT_EVENT_ID,",
            "CREATE OR REPLACE PROCEDURE APP_API.DELETE_PROJECT",
        )
    ):
        findings.append("PROJECT_DELETION_RECEIPT_FIX_INVALID")

    if '"compatibility_date": "2026-07-21"' not in worker_config:
        findings.append("WORKER_COMPATIBILITY_DATE_UNVERIFIED")
    if "let liveLoadInFlight" in workspace_cache or "coalescedLiveLoad" in workspace_cache:
        findings.append("WORKSPACE_GLOBAL_IO_PROMISE_PRESENT")
    if not all(
        marker in workspace_cache
        for marker in (
            "cache.match",
            "cache.put",
            "waitUntil",
            "CACHE_FOR_SECONDS",
            "deployedSnapshot",
        )
    ):
        findings.append("WORKSPACE_EDGE_RESILIENCE_MISSING")
    if not all(
        marker in workspace_cache for marker in ("forceLive", "onLiveLoadFailure", "workspace-v6")
    ):
        findings.append("WORKSPACE_FALLBACK_OBSERVABILITY_MISSING")
    if not all(
        marker in snowflake_client for marker in ("WORKSPACE_POLL_DELAYS_MS", "timeoutSeconds: 45")
    ):
        findings.append("WORKSPACE_COLD_RESUME_WINDOW_MISSING")
    if "timeoutMs: forceLive ? 90_000 : 75_000" not in web_api:
        findings.append("WORKSPACE_BROWSER_TIMEOUT_TOO_SHORT")

    production_roots = (
        REPO_ROOT / "apps",
        REPO_ROOT / "bridges",
        REPO_ROOT / "packages",
        REPO_ROOT / "snowflake" / "procedures",
    )
    for root in production_roots:
        for path in sorted(root.rglob("*")):
            if (
                path.suffix not in {".py", ".ts", ".tsx"}
                or "test" in path.name
                or any(
                    part in {"node_modules", ".next", "out", "worker-dist"} for part in path.parts
                )
            ):
                continue
            source = path.read_text(encoding="utf-8")
            if re.search(r"\b(?:TODO|FIXME)\b", source):
                findings.append(f"PLACEHOLDER_MARKER_{path.relative_to(REPO_ROOT).as_posix()}")
            if path.suffix in {".ts", ".tsx"} and any(
                marker in source
                for marker in ("dangerouslySetInnerHTML", ".innerHTML", "eval(", "new Function(")
            ):
                findings.append(f"UNSAFE_RENDER_OR_EVAL_{path.relative_to(REPO_ROOT).as_posix()}")

    if require_snapshot:
        if SNAPSHOT.stat().st_size > 1_000_000:
            findings.append("DEPLOYED_SNAPSHOT_TOO_LARGE")
        snapshot = json.loads(SNAPSHOT.read_text(encoding="utf-8"))
        if snapshot.get("ready") is not True:
            findings.append("DEPLOYED_SNAPSHOT_NOT_READY")
        workspace = snapshot.get("workspace")
        projects = (
            workspace.get("dashboard", {}).get("projects", [])
            if isinstance(workspace, dict)
            else []
        )
        active = [project for project in projects if project.get("profileState") == "ACTIVE"]
        if not active:
            findings.append("DEPLOYED_SNAPSHOT_ACTIVE_PROJECT_COUNT")

    return findings


def main() -> int:
    findings = reliability_findings()
    if findings:
        print("\n".join(findings))
        return 1
    print("Consera reliability audit passed")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
