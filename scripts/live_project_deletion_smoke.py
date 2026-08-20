"""Verify Consera's transactional project-deletion contract in Snowflake."""

from __future__ import annotations

import argparse
import json
from concurrent.futures import ThreadPoolExecutor
from datetime import UTC, datetime
from pathlib import Path
from typing import Any
from uuid import uuid4

import snowflake.connector
from snowflake.connector import SnowflakeConnection

from scripts.build_snowpark_bundle import REPO_ROOT
from scripts.live_snowflake_smoke import _call_variant

DEFAULT_REPORT = REPO_ROOT / "docs" / "evidence" / "project-deletion-smoke.json"
PROJECT_BRIEF = """# Deletion contract probe

This temporary project monitors database releases and cloud provider reliability.
"""


def _scalar(connection: SnowflakeConnection, statement: str, parameters: tuple[object, ...]) -> int:
    cursor = connection.cursor()
    try:
        cursor.execute(statement, parameters)
        row = cursor.fetchone()
    finally:
        cursor.close()
    if not row:
        raise RuntimeError("Snowflake count query returned no row")
    return int(row[0])


def _create_project(
    connection: SnowflakeConnection, name: str, idempotency_key: str
) -> dict[str, Any]:
    return _call_variant(
        connection,
        "CALL CONSERA.APP_API.CREATE_PROJECT(%s, %s, %s, %s)",
        (name, PROJECT_BRIEF, False, idempotency_key),
    )


def _delete_project(
    connection: SnowflakeConnection,
    project_id: str,
    name: str,
    version: int,
    idempotency_key: str,
) -> dict[str, Any]:
    return _call_variant(
        connection,
        "CALL CONSERA.APP_API.DELETE_PROJECT(%s, %s, %s, %s)",
        (project_id, name, version, idempotency_key),
    )


def _expect_rejection(
    connection: SnowflakeConnection,
    project_id: str,
    name: str,
    version: int,
    idempotency_key: str,
) -> bool:
    try:
        _delete_project(connection, project_id, name, version, idempotency_key)
    except snowflake.connector.Error:
        return True
    return False


def _cleanup_old_probes(connection: SnowflakeConnection) -> int:
    cursor = connection.cursor()
    try:
        cursor.execute(
            """
            SELECT PROJECT_ID, DISPLAY_NAME, ROW_VERSION
            FROM CONSERA.CORE.PROJECTS
            WHERE OWNER_USER_NAME = CURRENT_USER()
              AND (
                  DISPLAY_NAME LIKE 'Deletion probe %'
                  OR DISPLAY_NAME LIKE 'Deletion race %'
              )
              AND CREATED_AT >= DATEADD('day', -2, CURRENT_TIMESTAMP())
            LIMIT 20
            """
        )
        projects = cursor.fetchall()
    finally:
        cursor.close()
    for project_id, project_name, project_version in projects:
        _delete_project(
            connection,
            str(project_id),
            str(project_name),
            int(project_version),
            f"delete-probe-cleanup-{uuid4().hex[:12]}",
        )
    return len(projects)


def _concurrent_attempt(
    connection_name: str,
    project_id: str,
    project_name: str,
    version: int,
    idempotency_key: str,
) -> str:
    connection = snowflake.connector.connect(connection_name=connection_name)
    try:
        _delete_project(connection, project_id, project_name, version, idempotency_key)
    except snowflake.connector.Error:
        return "REJECTED"
    finally:
        connection.close()
    return "DELETED"


def _owned_row_count(connection: SnowflakeConnection, project_id: str) -> int:
    return _scalar(
        connection,
        """
        SELECT SUM(ROW_COUNT)
        FROM (
            SELECT COUNT(*) AS ROW_COUNT FROM CONSERA.CORE.PROJECTS WHERE PROJECT_ID = %s
            UNION ALL
            SELECT COUNT(*) FROM CONSERA.CORE.PROJECT_DOCUMENTS WHERE PROJECT_ID = %s
            UNION ALL
            SELECT COUNT(*) FROM CONSERA.CORE.PROJECT_PROFILE_VERSIONS WHERE PROJECT_ID = %s
            UNION ALL
            SELECT COUNT(*) FROM CONSERA.EVIDENCE.EVIDENCE_ITEMS WHERE PROJECT_ID = %s
            UNION ALL
            SELECT COUNT(*) FROM CONSERA.OPS.EVALUATION_JOBS WHERE PROJECT_ID = %s
            UNION ALL
            SELECT COUNT(*) FROM CONSERA.INTELLIGENCE.VERDICTS WHERE PROJECT_ID = %s
            UNION ALL
            SELECT COUNT(*) FROM CONSERA.INTELLIGENCE.DOSSIER_ACTIONS WHERE PROJECT_ID = %s
            UNION ALL
            SELECT COUNT(*) FROM CONSERA.ALERTING.ALERT_DECISIONS WHERE PROJECT_ID = %s
            UNION ALL
            SELECT COUNT(*) FROM CONSERA.OPS.MANUAL_INGESTION_REQUESTS WHERE PROJECT_ID = %s
        )
        """,
        (project_id,) * 9,
    )


def run_smoke(connection: SnowflakeConnection, connection_name: str) -> dict[str, Any]:
    orphan_probes_cleaned = _cleanup_old_probes(connection)
    suffix = uuid4().hex[:10]
    shared_signal_count_before = _scalar(
        connection,
        "SELECT COUNT(*) FROM CONSERA.CORE.SIGNALS",
        (),
    )

    project_name = f"Deletion probe {suffix}"
    created = _create_project(connection, project_name, f"delete-probe-create-{suffix}")
    project_id = str(created["id"])
    project_version = int(created["version"])
    wrong_name_rejected = _expect_rejection(
        connection,
        project_id,
        f"{project_name} wrong",
        project_version,
        f"delete-probe-wrong-{suffix}",
    )
    stale_version_rejected = _expect_rejection(
        connection,
        project_id,
        project_name,
        project_version + 1,
        f"delete-probe-stale-{suffix}",
    )
    deletion_key = f"delete-probe-valid-{suffix}"
    first_receipt = _delete_project(
        connection,
        project_id,
        project_name,
        project_version,
        deletion_key,
    )
    replay_receipt = _delete_project(
        connection,
        project_id,
        project_name,
        project_version,
        deletion_key,
    )

    concurrent_name = f"Deletion race {suffix}"
    concurrent_project = _create_project(
        connection,
        concurrent_name,
        f"delete-race-create-{suffix}",
    )
    concurrent_project_id = str(concurrent_project["id"])
    concurrent_version = int(concurrent_project["version"])
    with ThreadPoolExecutor(max_workers=2) as executor:
        outcomes = list(
            executor.map(
                lambda key: _concurrent_attempt(
                    connection_name,
                    concurrent_project_id,
                    concurrent_name,
                    concurrent_version,
                    key,
                ),
                [f"delete-race-a-{suffix}", f"delete-race-b-{suffix}"],
            )
        )

    shared_signal_count_after = _scalar(
        connection,
        "SELECT COUNT(*) FROM CONSERA.CORE.SIGNALS",
        (),
    )
    receipt_count = _scalar(
        connection,
        """
        SELECT COUNT(*)
        FROM CONSERA.OPS.PROJECT_DELETION_RECEIPTS
        WHERE PROJECT_ID IN (%s, %s)
        """,
        (project_id, concurrent_project_id),
    )
    audit_count = _scalar(
        connection,
        """
        SELECT COUNT(*)
        FROM CONSERA.SECURITY.AUDIT_CHAIN
        WHERE EVENT_TYPE = 'PROJECT_DELETED'
          AND ENTITY_ID IN (%s, %s)
        """,
        (project_id, concurrent_project_id),
    )

    checks = {
        "concurrent_compare_and_set": sorted(outcomes) == ["DELETED", "REJECTED"],
        "idempotent_replay": first_receipt == replay_receipt,
        "owned_rows_removed": (
            _owned_row_count(connection, project_id) == 0
            and _owned_row_count(connection, concurrent_project_id) == 0
        ),
        "receipt_and_audit_written_once": receipt_count == 2 and audit_count == 2,
        "shared_signals_preserved": shared_signal_count_before == shared_signal_count_after,
        "stale_version_rejected": stale_version_rejected,
        "wrong_name_rejected": wrong_name_rejected,
    }
    if not all(checks.values()):
        raise RuntimeError(f"Project deletion smoke failed: {checks}")

    counts = first_receipt.get("counts")
    return {
        "checks": checks,
        "deleted_counts": counts if isinstance(counts, dict) else {},
        "generated_at": datetime.now(UTC).isoformat().replace("+00:00", "Z"),
        "orphan_probes_cleaned": orphan_probes_cleaned,
        "status": "PASSED",
    }


def _arguments() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Run the live project-deletion contract")
    parser.add_argument("--connection", required=True)
    parser.add_argument("--report", type=Path, default=DEFAULT_REPORT)
    return parser.parse_args()


def main() -> int:
    args = _arguments()
    connection = snowflake.connector.connect(connection_name=args.connection)
    try:
        report = run_smoke(connection, args.connection)
    finally:
        connection.close()
    args.report.parent.mkdir(parents=True, exist_ok=True)
    args.report.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print("live Snowflake project deletion smoke passed")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
