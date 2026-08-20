from __future__ import annotations

from unittest.mock import MagicMock

import pytest
from consera_core.models import DeepVerdictDraft
from consera_core.runtime import PipelineError
from intelligence import (
    _admit_ask_interaction,
    _claim_job,
    _deterministic_ask_output,
    _expand_deep_draft,
    _rank_ask_context,
    _validate_deep_draft,
)
from snowflake.snowpark import Row


def test_flat_verdict_draft_expands_to_evidence_bound_domain_output() -> None:
    draft = DeepVerdictDraft(
        candidate_verdict_type="STRATEGIC_WATCH",
        headline="A bounded signal",
        what_happened="A relevant provider capability changed.",
        why_it_matters="The reviewed project uses that provider.",
        verdict_summary="Monitor the change before altering the roadmap.",
        strategic_relevance=0.7,
        capability_overlap=0.5,
        dependency_impact=0.6,
        competitor_advantage=0.2,
        substitutability=0.3,
        adoption_friction=0.8,
        user_pain_signal=0.4,
        solution_adjacency=0.5,
        market_momentum=0.6,
        evidence_quality=0.9,
        recommendation_action_type="monitor",
        recommendation_title="Monitor the provider release",
        recommendation_rationale="The evidence is relevant but not yet urgent.",
        recommendation_effort="low",
        recommendation_time_horizon="watch",
        protective_factor="The project keeps its provider boundary replaceable.",
        unknowns=["Adoption is not yet measured."],
        evidence_ids=["signal-evidence", "project-evidence"],
    )

    output = _expand_deep_draft(draft)

    assert output.strategic_relevance.score == 0.7
    assert output.recommendations[0].evidence_ids == [
        "signal-evidence",
        "project-evidence",
    ]
    assert output.protective_factors[0].strength == 0.7
    assert set(output.all_material_claim_evidence_ids) == {
        "signal-evidence",
        "project-evidence",
    }


def test_claim_does_not_consume_a_provider_attempt_before_budget_reservation() -> None:
    session = MagicMock()
    session.sql.return_value.collect.return_value = [{"number of rows updated": 1}]

    assert _claim_job(session, Row(JOB_ID="job-1", LEASE_GENERATION=0)) is not None
    statement = session.sql.call_args.args[0]
    assert "STATE = 'CLAIMED'" in statement
    assert "PROVIDER_ATTEMPT_COUNT = PROVIDER_ATTEMPT_COUNT + 1" not in statement


def test_provider_schema_miss_remains_retryable_inside_attempt_cap() -> None:
    with pytest.raises(PipelineError) as error_info:
        _validate_deep_draft({})

    assert error_info.value.code == "VERDICT_SCHEMA_INVALID"
    assert error_info.value.retryable is True


def test_ask_ranking_prefers_the_requested_dependency_risk() -> None:
    context = [
        {
            "confidence": 0.8,
            "headline": "A provider price decreased",
            "impact_type": "PROVIDER_OPPORTUNITY",
            "published_at": "2026-08-19T01:00:00Z",
            "summary": "A lower unit cost is available.",
            "what_happened": "Pricing changed.",
            "why_it_matters": "Operating costs may fall.",
        },
        {
            "confidence": 0.9,
            "headline": "Snowflake compatibility changed",
            "impact_type": "DEPENDENCY_RISK",
            "published_at": "2026-08-18T01:00:00Z",
            "summary": "A dependency requires review.",
            "what_happened": "Snowflake changed a compatibility boundary.",
            "why_it_matters": "The project depends on Snowflake.",
        },
    ]

    ranked = _rank_ask_context(context, "Which Snowflake dependency risk should I review?")

    assert ranked[0]["impact_type"] == "DEPENDENCY_RISK"


def test_deterministic_ask_output_remains_useful_without_ai_budget() -> None:
    output = _deterministic_ask_output(
        [
            {
                "confidence": 0.84,
                "headline": "A relevant provider capability changed",
                "recommendations": ["Run the existing evaluation suite."],
                "why_it_matters": "The active project uses that provider.",
            }
        ],
        ["Northstar"],
    )

    assert "Northstar" in output.answer
    assert output.confidence == 0.84
    assert output.suggested_action == "Run the existing evaluation suite."


def test_ask_interaction_admission_uses_one_atomic_daily_counter() -> None:
    session = MagicMock()
    session.sql.return_value.collect.side_effect = [
        [{"number of rows updated": 1}],
        [Row(USED_COUNT=12, DAILY_LIMIT=100)],
    ]

    assert _admit_ask_interaction(session) == 88
    admission_statement = session.sql.call_args_list[0].args[0]
    assert "USED_COUNT < DAILY_LIMIT" in admission_statement
    assert "USED_COUNT + 1" in admission_statement


def test_ask_interaction_admission_fails_closed_at_the_daily_limit() -> None:
    session = MagicMock()
    session.sql.return_value.collect.return_value = [{"number of rows updated": 0}]

    with pytest.raises(PipelineError) as error_info:
        _admit_ask_interaction(session)

    assert error_info.value.code == "ASK_DAILY_LIMIT"
