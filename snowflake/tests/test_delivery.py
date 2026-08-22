from __future__ import annotations

import inspect

from delivery import EMAIL_HERO_URL, _render, deliver_alert_queue
from snowflake.snowpark import Row


def alert_row(**overrides: object) -> Row:
    values: dict[str, object] = {
        "ALERT_WORTHINESS_SCORE": 0.86,
        "CONFIDENCE_SCORE": 0.82,
        "DISPLAY_NAME": "Open Proto",
        "EVIDENCE": [
            {
                "label": "Primary release notes",
                "sourceKind": "ARTICLE_EXCERPT",
                "sourceUrl": "https://example.com/release",
            },
            {
                "label": "Unsafe link stays text only",
                "sourceKind": "HN_COMMENT",
                "sourceUrl": "javascript:alert(1)",
            },
        ],
        "EVIDENCE_QUALITY_SCORE": 0.78,
        "HEADLINE": "A provider update changes the evaluation path",
        "IMPACT_TYPE": "PROVIDER_OPPORTUNITY",
        "PRIMARY_SOURCE_URL": "https://example.com/release",
        "PROTECTIVE_FACTORS": ["The integration is provider neutral."],
        "PUBLISHED_AT": "2026-08-22 12:00 UTC",
        "RECOMMENDATIONS": [
            "Benchmark the new option: Compare quality, latency, and cost this week."
        ],
        "UNCERTAINTY": "Production reliability is not yet established.",
        "VERDICT_ID": "verdict-safe-1234",
        "WHAT_HAPPENED": "The provider released a new inference option.",
        "WHY_IT_MATTERS": "It may reduce latency without changing Open Proto's architecture.",
    }
    values.update(overrides)
    return Row(**values)


def test_alert_bulletin_contains_the_complete_decision_contract() -> None:
    subject, body = _render(alert_row())

    assert subject == ("Consera alert: A provider update changes the evaluation path | Open Proto")
    assert EMAIL_HERO_URL in body
    assert "Consequence bulletin" in body
    assert "Source fact" in body
    assert "Consera assessment" in body
    assert "Recommended validation" in body
    assert "What protects the project" in body
    assert "Evidence used" in body
    assert "Confidence" in body and "82%" in body
    assert "Materiality" in body and "86%" in body
    assert "Evidence" in body and "78%" in body
    assert "Open the consequence dossier" in body
    assert "?verdict=verdict-safe-1234#intelligence" in body
    assert len(body.encode("utf-8")) < 100_000


def test_alert_bulletin_escapes_untrusted_copy_and_rejects_unsafe_links() -> None:
    subject, body = _render(
        alert_row(
            DISPLAY_NAME="Project\nInjected",
            HEADLINE="<script>alert(1)</script>",
            WHAT_HAPPENED="A change — with context.",
        )
    )

    assert "\n" not in subject
    assert "<script>alert(1)</script>" not in body
    assert "&lt;script&gt;alert(1)&lt;/script&gt;" in body
    assert "javascript:" not in body
    assert "https://example.com/release" in body
    assert "A change : with context." in body
    assert "—" not in body


def test_delivery_uses_snowflake_html_mime_type() -> None:
    source = inspect.getsource(deliver_alert_queue)

    assert "SYSTEM$SEND_EMAIL" in source
    assert "'text/html'" in source
