"""Verify live Ask admission, replay, citations, and the unchanged AI ceiling."""

from __future__ import annotations

import argparse
import json
from datetime import UTC, datetime
from pathlib import Path
from typing import Any
from uuid import uuid4

import snowflake.connector
from snowflake.connector import SnowflakeConnection

from scripts.build_snowpark_bundle import REPO_ROOT
from scripts.live_snowflake_smoke import _call_variant, _variant

DEFAULT_REPORT = REPO_ROOT / "docs" / "evidence" / "ask-capacity-smoke.json"


def _budget(connection: SnowflakeConnection) -> tuple[int, int, float]:
    cursor = connection.cursor()
    try:
        cursor.execute(
            """
            SELECT
                interaction.USED_COUNT,
                interaction.DAILY_LIMIT,
                config.CONFIG_VALUE::FLOAT
            FROM CONSERA.OPS.INTERACTION_BUDGET AS interaction
            CROSS JOIN CONSERA.OPS.PIPELINE_CONFIG AS config
            WHERE interaction.OPERATION = 'ASK_CONSERA'
              AND config.CONFIG_KEY = 'daily_ai_credit_limit'
            """
        )
        row = cursor.fetchone()
    finally:
        cursor.close()
    if not row:
        raise RuntimeError("Ask budget controls were not available")
    return int(row[0]), int(row[1]), float(row[2])


def _active_project_id(connection: SnowflakeConnection) -> str:
    cursor = connection.cursor()
    try:
        cursor.execute(
            """
            SELECT PROJECT
            FROM CONSERA.APP_API.PROJECT_V
            WHERE PROJECT:profileState::VARCHAR = 'ACTIVE'
            ORDER BY UPDATED_AT DESC
            LIMIT 1
            """
        )
        row = cursor.fetchone()
    finally:
        cursor.close()
    if not row:
        raise RuntimeError("No active project is available for the Ask smoke")
    project = _variant(row[0])
    return str(project["id"])


def run_smoke(
    app_connection: SnowflakeConnection,
    audit_connection: SnowflakeConnection,
) -> dict[str, Any]:
    used_before, daily_limit, ai_credit_limit = _budget(audit_connection)
    project_id = _active_project_id(app_connection)
    idempotency_key = f"ask-capacity-smoke-{uuid4().hex[:16]}"
    parameters: tuple[object, ...] = (
        json.dumps([project_id]),
        "Which current technology change deserves this project's attention, and why?",
        idempotency_key,
    )
    first = _call_variant(
        app_connection,
        "CALL CONSERA.APP_API.ASK_CONSERA(PARSE_JSON(%s)::ARRAY, %s, %s)",
        parameters,
    )
    replay = _call_variant(
        app_connection,
        "CALL CONSERA.APP_API.ASK_CONSERA(PARSE_JSON(%s)::ARRAY, %s, %s)",
        parameters,
    )
    used_after, limit_after, ai_limit_after = _budget(audit_connection)
    citations = first.get("citations")
    citation_count = len(citations) if isinstance(citations, list) else 0
    checks = {
        "ai_credit_ceiling_unchanged": ai_credit_limit == ai_limit_after == 0.3,
        "answer_is_cited": citation_count > 0,
        "daily_limit_is_100": daily_limit == limit_after == 100,
        "idempotent_replay": first == replay,
        "one_slot_consumed": used_after == used_before + 1,
        "quota_is_truthful": int(first.get("quotaRemaining", -1)) == 100 - used_after,
        "restricted_app_identity_can_ask": bool(str(first.get("answer", "")).strip()),
    }
    if not all(checks.values()):
        raise RuntimeError(f"Ask capacity smoke failed: {checks}")
    return {
        "answer_characters": len(str(first["answer"])),
        "checks": checks,
        "citation_count": citation_count,
        "generated_at": datetime.now(UTC).isoformat().replace("+00:00", "Z"),
        "quota_remaining": int(first["quotaRemaining"]),
        "status": "PASSED",
    }


def _arguments() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Run the live Ask capacity contract")
    parser.add_argument("--app-connection", required=True)
    parser.add_argument("--audit-connection", required=True)
    parser.add_argument("--report", type=Path, default=DEFAULT_REPORT)
    return parser.parse_args()


def main() -> int:
    args = _arguments()
    app_connection = snowflake.connector.connect(connection_name=args.app_connection)
    audit_connection = snowflake.connector.connect(connection_name=args.audit_connection)
    try:
        report = run_smoke(app_connection, audit_connection)
    finally:
        app_connection.close()
        audit_connection.close()
    args.report.parent.mkdir(parents=True, exist_ok=True)
    args.report.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print("live Snowflake Ask capacity smoke passed")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
