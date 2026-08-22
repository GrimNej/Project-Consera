from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from scripts.platform_gate import MODEL_CANDIDATES, _validate_result, write_report


def _valid_profile_envelope() -> dict[str, Any]:
    return {
        "structured_output": [
            {
                "raw_message": {
                    "summary": "Generic AI monitoring project for technology teams.",
                    "target_users": ["Technology teams"],
                    "capabilities": ["Monitors AI changes"],
                    "dependencies": ["Public technology news"],
                    "providers": ["Generic provider"],
                    "models": ["Generic model"],
                    "frameworks": ["Generic framework"],
                    "competitors": ["Generic competitor"],
                    "differentiators": ["Project-specific filtering"],
                    "constraints": ["Bounded daily budget"],
                    "business_model": None,
                    "priorities": ["Relevant intelligence"],
                    "risk_sensitivities": ["Provider changes"],
                    "monitored_topics": ["Artificial intelligence"],
                    "unresolved_questions": ["Future scope"],
                    "confidence": 1,
                }
            }
        ],
        "usage": {"completion_tokens": 8, "prompt_tokens": 12},
    }


def test_platform_gate_starts_with_the_verified_current_model() -> None:
    assert MODEL_CANDIDATES[0] == "claude-haiku-4-5"
    assert "mistral-large2" not in MODEL_CANDIDATES
    assert "openai-gpt-5-mini" not in MODEL_CANDIDATES


def test_platform_gate_accepts_only_the_exact_contract() -> None:
    valid = _valid_profile_envelope()
    extra = _valid_profile_envelope()
    extra["structured_output"][0]["raw_message"]["explanation"] = "extra"
    assert _validate_result(valid)
    assert not _validate_result(extra)


def test_platform_report_is_sanitized_and_machine_readable(tmp_path: Path) -> None:
    report = tmp_path / "platform.json"
    write_report(report, None, [])
    payload = json.loads(report.read_text(encoding="utf-8"))
    assert payload["status"] == "FAILED_NATIVE_MODEL_GATE"
    assert payload["ai_complete"]["cross_region_inference_enabled_by_consera"] is False
