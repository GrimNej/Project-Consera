from __future__ import annotations

from copy import deepcopy

from scripts.live_release_audit import validate_release_state


def valid_state() -> dict[str, object]:
    warehouses = [
        {
            "auto_suspend": 60,
            "enable_query_acceleration": "false",
            "name": warehouse,
            "resource_monitor": monitor,
            "size": "X-Small",
        }
        for warehouse, monitor in (
            ("CONSERA_APP_WH", "CONSERA_APP_MONITOR"),
            ("CONSERA_INGEST_WH", "CONSERA_INGEST_MONITOR"),
            ("CONSERA_PIPELINE_WH", "CONSERA_PIPELINE_MONITOR"),
        )
    ]
    monitors = [
        {"credit_quota": quota, "frequency": "WEEKLY", "name": name}
        for name, quota in (
            ("CONSERA_APP_MONITOR", 2),
            ("CONSERA_INGEST_MONITOR", 1),
            ("CONSERA_PIPELINE_MONITOR", 3),
        )
    ]
    tasks = [
        {
            "condition": "SYSTEM$STREAM_HAS_DATA('CONSERA.LANDING.INGEST_BATCH_STREAM')",
            "name": "PROCESS_LANDING_TASK",
            "predecessors": "[]",
            "state": "started",
        },
        {
            "condition": None,
            "name": "PROCESS_EVALUATION_TASK",
            "predecessors": '["CONSERA.APP.PROCESS_LANDING_TASK"]',
            "state": "started",
        },
        {
            "condition": None,
            "name": "PROCESS_ALERT_TASK",
            "predecessors": '["CONSERA.APP.PROCESS_EVALUATION_TASK"]',
            "state": "started",
        },
        {
            "condition": "SYSTEM$STREAM_HAS_DATA('CONSERA.CORE.PROJECT_DOCUMENT_STREAM')",
            "name": "PROCESS_PROFILE_TASK",
            "overlap_policy": "NO_OVERLAP",
            "predecessors": "[]",
            "state": "started",
        },
    ]
    streams = [
        {"mode": "APPEND_ONLY", "name": name}
        for name in (
            "ALERT_DECISION_STREAM",
            "EVALUATION_JOB_STREAM",
            "INGEST_BATCH_STREAM",
            "PROJECT_DOCUMENT_STREAM",
        )
    ]
    return {
        "metrics": {
            "active_project_count": 1,
            "invalid_dossier_action_count": 0,
            "invalid_ask_budget_count": 0,
            "invalid_deletion_receipt_count": 0,
            "invalid_focused_scan_count": 0,
            "observatory_count": 1,
            "orphan_deletion_probe_count": 0,
            "queue_failure_count": 0,
            "recent_ingest_batch_count": 1,
            "stuck_focused_scan_count": 0,
            "terminal_delivery_failure_count": 0,
            "v005_count": 1,
            "v006_count": 1,
            "v007_count": 1,
            "v008_count": 1,
            "v009_count": 1,
            "v010_count": 1,
            "v011_count": 1,
            "v012_count": 1,
            "v013_count": 1,
            "v014_count": 1,
            "v015_count": 1,
            "v016_count": 1,
            "v017_count": 1,
            "v018_count": 1,
            "v019_count": 1,
            "v020_count": 1,
            "v021_count": 1,
            "v022_count": 1,
            "v023_count": 1,
        },
        "monitors": monitors,
        "streams": streams,
        "task_runs": {
            "FAILED": 0,
            "PROCESS_ALERT_TASK": 1,
            "PROCESS_EVALUATION_TASK": 1,
            "PROCESS_LANDING_TASK": 1,
        },
        "tasks": tasks,
        "warehouses": warehouses,
    }


def test_valid_release_state_has_no_findings() -> None:
    assert validate_release_state(valid_state()) == []


def test_retrigger_and_shared_monitor_regressions_are_detected() -> None:
    state = deepcopy(valid_state())
    tasks = state["tasks"]
    assert isinstance(tasks, list)
    evaluation = next(
        task
        for task in tasks
        if isinstance(task, dict) and task.get("name") == "PROCESS_EVALUATION_TASK"
    )
    evaluation["condition"] = "SYSTEM$STREAM_HAS_DATA('CONSERA.OPS.EVALUATION_JOB_STREAM')"
    task_runs = state["task_runs"]
    assert isinstance(task_runs, dict)
    task_runs["PROCESS_EVALUATION_TASK"] = 8
    warehouses = state["warehouses"]
    assert isinstance(warehouses, list)
    for warehouse in warehouses:
        assert isinstance(warehouse, dict)
        warehouse["resource_monitor"] = "CONSERA_TRIAL_MONITOR"

    findings = validate_release_state(state)

    assert "STATE_TABLE_TRIGGER_REMAINS" in findings
    assert "TASK_GRAPH_MULTIPLICITY_INVALID" in findings
    assert any(finding.endswith("_MONITOR_INVALID") for finding in findings)


def test_multiple_real_batches_do_not_look_like_a_retrigger_loop() -> None:
    state = deepcopy(valid_state())
    metrics = state["metrics"]
    task_runs = state["task_runs"]
    assert isinstance(metrics, dict)
    assert isinstance(task_runs, dict)
    metrics["recent_ingest_batch_count"] = 3
    task_runs["PROCESS_LANDING_TASK"] = 3
    task_runs["PROCESS_EVALUATION_TASK"] = 2
    task_runs["PROCESS_ALERT_TASK"] = 2

    assert "TASK_GRAPH_MULTIPLICITY_INVALID" not in validate_release_state(state)


def test_multiple_active_projects_are_a_valid_workspace() -> None:
    state = deepcopy(valid_state())
    metrics = state["metrics"]
    assert isinstance(metrics, dict)
    metrics["active_project_count"] = 3

    assert "ACTIVE_PROJECT_COUNT_INVALID" not in validate_release_state(state)
