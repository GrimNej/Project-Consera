"""Render a synthetic Consera bulletin for local browser quality assurance."""

from __future__ import annotations

import argparse
import base64
import sys
from pathlib import Path

from snowflake.snowpark import Row

REPO_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO_ROOT / "snowflake" / "procedures"))
from delivery import EMAIL_HERO_URL, _render  # noqa: E402

DEFAULT_OUTPUT = REPO_ROOT / "output" / "alert-preview" / "consera-alert.html"


def render_preview(output: Path) -> Path:
    """Write one non-production, synthetic HTML bulletin."""
    row = Row(
        ALERT_WORTHINESS_SCORE=0.86,
        CONFIDENCE_SCORE=0.82,
        DISPLAY_NAME="Open Proto",
        EVIDENCE=[
            {
                "label": "Provider release notes",
                "sourceKind": "ARTICLE_EXCERPT",
                "sourceUrl": "https://example.com/provider-release",
            },
            {
                "label": "Hacker News discussion",
                "sourceKind": "HN_STORY",
                "sourceUrl": "https://news.ycombinator.com/item?id=123456",
            },
        ],
        EVIDENCE_QUALITY_SCORE=0.78,
        HEADLINE="A faster inference path may improve repository research",
        IMPACT_TYPE="PROVIDER_OPPORTUNITY",
        PRIMARY_SOURCE_URL="https://example.com/provider-release",
        PROTECTIVE_FACTORS=[
            "Open Proto keeps retrieval and scoring deterministic.",
            "Its provider boundary can be evaluated without changing the core architecture.",
        ],
        PUBLISHED_AT="22 August 2026, 13:30 NPT",
        RECOMMENDATIONS=[
            "Run a bounded benchmark: Compare latency, output quality, and cost this week.",
            "Keep the current provider path until the benchmark has reproducible evidence.",
        ],
        UNCERTAINTY=(
            "The release is new, so production reliability and sustained pricing are not yet known."
        ),
        VERDICT_ID="preview-verdict-open-proto",
        WHAT_HAPPENED=(
            "A model provider released a lower-latency inference option with a compatible API."
        ),
        WHY_IT_MATTERS=(
            "Open Proto relies on host AI for reasoning. A faster compatible option could shorten "
            "its research loop while preserving deterministic retrieval and evidence controls."
        ),
    )
    _subject, body = _render(row)
    hero = REPO_ROOT / "apps" / "web" / "public" / "email" / "consera-alert-header.png"
    hero_data = base64.b64encode(hero.read_bytes()).decode("ascii")
    body = body.replace(EMAIL_HERO_URL, f"data:image/png;base64,{hero_data}")
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(body, encoding="utf-8")
    return output


def main() -> int:
    parser = argparse.ArgumentParser(description="Render the Consera alert email preview")
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    args = parser.parse_args()
    output = render_preview(args.output.resolve())
    print(output.relative_to(REPO_ROOT))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
