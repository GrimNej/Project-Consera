# ruff: noqa: E501
"""Snowflake verified-email delivery with ambiguity-safe state transitions."""

from __future__ import annotations

import html
import json
from typing import Any
from urllib.parse import urlsplit

from consera_core.runtime import row_value
from snowflake.snowpark import Row, Session

MAX_EMAILS_PER_RUN = 5
CONSERA_URL = "https://consera.grimnej.com"
EMAIL_HERO_URL = f"{CONSERA_URL}/email/consera-alert-header.png"


def _plain_text(value: object, fallback: str = "") -> str:
    """Normalize an untrusted value into compact plain text."""
    normalized = " ".join(str(value if value is not None else fallback).split()).strip()
    return normalized.replace("\u2014", ":").replace("\u2013", "-")


def _text(value: object, fallback: str = "") -> str:
    """Normalize untrusted values into escaped, email-safe text."""
    return html.escape(_plain_text(value, fallback), quote=True)


def _safe_url(value: object) -> str | None:
    """Allow only absolute HTTPS links in an alert."""
    candidate = str(value or "").strip()
    try:
        parsed = urlsplit(candidate)
    except ValueError:
        return None
    if parsed.scheme != "https" or not parsed.netloc or parsed.username or parsed.password:
        return None
    return html.escape(candidate, quote=True)


def _items(value: object) -> list[str]:
    """Decode Snowflake arrays or legacy newline aggregates into bounded strings."""
    decoded: object = value
    if isinstance(value, str):
        try:
            decoded = json.loads(value)
        except json.JSONDecodeError:
            decoded = value.splitlines()
    if not isinstance(decoded, list):
        return []
    return [str(item) for item in decoded if str(item).strip()][:5]


def _evidence(value: object) -> list[dict[str, object]]:
    """Decode a bounded evidence array without trusting its contents."""
    decoded: object = value
    if isinstance(value, str):
        try:
            decoded = json.loads(value)
        except json.JSONDecodeError:
            return []
    if not isinstance(decoded, list):
        return []
    return [item for item in decoded if isinstance(item, dict)][:3]


def _impact_style(impact_type: str) -> tuple[str, str]:
    if impact_type in {"COMPETITIVE_THREAT", "DEPENDENCY_RISK", "REPLACEMENT_PRESSURE"}:
        return "#ff7d6e", "#2b1518"
    if impact_type == "STRATEGIC_WATCH":
        return "#f4c96c", "#2a2415"
    return "#00ffb7", "#0d2923"


def _severity(score: float) -> str:
    if score >= 0.85:
        return "Critical consequence"
    if score >= 0.75:
        return "High consequence"
    return "Material consequence"


def _metric(label: str, score: float, color: str) -> str:
    percent = max(0, min(100, round(score * 100)))
    return f"""
      <td class="metric" width="33.33%" style="padding:0 5px;vertical-align:top;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0"
          style="border:1px solid #dbe7ea;border-radius:12px;background:#ffffff;">
          <tr><td style="padding:14px 14px 10px;">
            <div style="font-size:23px;line-height:1;font-weight:800;color:#07111d;">{percent}%</div>
            <div style="margin-top:6px;font-size:11px;line-height:1.35;font-weight:700;color:#536a72;text-transform:uppercase;letter-spacing:.7px;">{_text(label)}</div>
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0"
              style="margin-top:10px;background:#e7f0f2;border-radius:4px;">
              <tr><td width="{percent}%" height="5" style="background:{color};border-radius:4px;font-size:0;line-height:0;">&nbsp;</td>
              <td width="{100 - percent}%" height="5" style="font-size:0;line-height:0;">&nbsp;</td></tr>
            </table>
          </td></tr>
        </table>
      </td>
    """


def _list_block(items: list[str], fallback: str, color: str) -> str:
    values = items or [fallback]
    rows = "".join(
        f"""
        <tr>
          <td width="20" valign="top" style="padding:4px 8px 4px 0;color:{color};font-size:15px;line-height:1.45;">&#10003;</td>
          <td style="padding:4px 0;color:#263c44;font-size:14px;line-height:1.5;">{_text(item)}</td>
        </tr>
        """
        for item in values
    )
    return f'<table role="presentation" width="100%" cellspacing="0" cellpadding="0">{rows}</table>'


def _evidence_block(evidence: list[dict[str, object]], primary_url: object) -> str:
    rows: list[str] = []
    for index, item in enumerate(evidence, start=1):
        label = _text(item.get("label"), f"Evidence {index}")
        kind = _text(item.get("sourceKind"), "Stored source")
        url = _safe_url(item.get("sourceUrl"))
        label_markup = (
            f'<a href="{url}" style="color:#087a94;text-decoration:underline;">{label}</a>'
            if url
            else label
        )
        rows.append(
            f"""
            <tr>
              <td width="30" valign="top" style="padding:7px 10px 7px 0;">
                <span style="display:inline-block;width:24px;height:24px;border-radius:12px;background:#dff8f3;color:#087a74;font-size:11px;line-height:24px;text-align:center;font-weight:800;">{index}</span>
              </td>
              <td style="padding:7px 0;color:#263c44;font-size:14px;line-height:1.45;">
                <strong style="color:#07111d;">{label_markup}</strong><br>
                <span style="color:#6b7f86;font-size:12px;">{kind}</span>
              </td>
            </tr>
            """
        )
    if not rows:
        source_url = _safe_url(primary_url)
        source_label = (
            f'<a href="{source_url}" style="color:#087a94;text-decoration:underline;">Open the primary source</a>'
            if source_url
            else "Evidence is retained in the Consera dossier."
        )
        rows.append(
            '<tr><td style="padding:6px 0;color:#263c44;font-size:14px;line-height:1.5;">'
            f"{source_label}</td></tr>"
        )
    return f'<table role="presentation" width="100%" cellspacing="0" cellpadding="0">{"".join(rows)}</table>'


def _render(row: Row) -> tuple[str, str]:
    """Render one responsive, evidence-first Consera consequence bulletin."""
    raw_impact = str(row_value(row, "IMPACT_TYPE"))
    impact_type = raw_impact.replace("_", " ").title()
    project = str(row_value(row, "DISPLAY_NAME"))
    headline = str(row_value(row, "HEADLINE"))
    confidence = float(row_value(row, "CONFIDENCE_SCORE"))
    materiality = float(row_value(row, "ALERT_WORTHINESS_SCORE"))
    evidence_quality = float(row_value(row, "EVIDENCE_QUALITY_SCORE"))
    accent, accent_background = _impact_style(raw_impact)
    subject = _plain_text(f"Consera alert: {headline} | {project}")[:256]
    recommendations = _items(row_value(row, "RECOMMENDATIONS"))
    protections = _items(row_value(row, "PROTECTIVE_FACTORS"))
    evidence = _evidence(row_value(row, "EVIDENCE"))
    verdict_id = str(row_value(row, "VERDICT_ID"))
    dossier_url = (
        f"{CONSERA_URL}/console?verdict={html.escape(verdict_id, quote=True)}#intelligence"
    )

    body = f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>{_text(subject)}</title>
  <style>
    @media only screen and (max-width:620px) {{
      .shell {{ width:100% !important; }}
      .content {{ padding-left:20px !important; padding-right:20px !important; }}
      .metric {{ display:block !important; width:100% !important; padding:5px 0 !important; }}
      .hero {{ border-radius:0 !important; }}
      .headline {{ font-size:28px !important; line-height:1.12 !important; }}
    }}
  </style>
</head>
<body style="margin:0;padding:0;background:#edf3f5;color:#07111d;font-family:Arial,Helvetica,sans-serif;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">{_text(impact_type)} for {_text(project)}. Evidence checked, action ready.</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#edf3f5;">
    <tr><td align="center" style="padding:28px 10px;">
      <table class="shell" role="presentation" width="680" cellspacing="0" cellpadding="0" style="width:680px;max-width:680px;background:#ffffff;border:1px solid #d9e5e8;border-radius:18px;overflow:hidden;box-shadow:0 16px 45px rgba(3,7,18,.10);">
        <tr><td style="padding:0;background:#030712;">
          <img class="hero" src="{EMAIL_HERO_URL}" width="680" alt="Consera turns public technology signals into evidence-bound project consequences" style="display:block;width:100%;max-width:680px;height:auto;border:0;border-radius:18px 18px 0 0;">
        </td></tr>
        <tr><td class="content" style="padding:30px 34px 12px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
            <tr>
              <td style="font-size:11px;line-height:1.4;font-weight:800;color:#087a94;text-transform:uppercase;letter-spacing:1.2px;">Consequence bulletin</td>
              <td align="right"><span style="display:inline-block;padding:7px 10px;border-radius:999px;background:{accent_background};color:{accent};font-size:10px;line-height:1;font-weight:800;text-transform:uppercase;letter-spacing:.6px;">{_text(_severity(materiality))}</span></td>
            </tr>
          </table>
          <h1 class="headline" style="margin:18px 0 10px;font-size:34px;line-height:1.12;letter-spacing:-1px;color:#07111d;">{_text(headline)}</h1>
          <p style="margin:0 0 22px;color:#526970;font-size:15px;line-height:1.55;">Consera found a <strong style="color:#07111d;">{_text(impact_type)}</strong> that may affect <strong style="color:#07111d;">{_text(project)}</strong>. It passed the evidence, confidence, materiality, deduplication, cooldown, and alert-cap checks.</p>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 -5px 24px;width:calc(100% + 10px);">
            <tr>
              {_metric("Confidence", confidence, "#00ccf8")}
              {_metric("Materiality", materiality, accent)}
              {_metric("Evidence", evidence_quality, "#00b98b")}
            </tr>
          </table>
        </td></tr>
        <tr><td class="content" style="padding:0 34px 14px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-left:4px solid #00ccf8;background:#f3fafc;border-radius:0 12px 12px 0;">
            <tr><td style="padding:19px 20px;">
              <div style="font-size:10px;line-height:1.4;font-weight:800;color:#087a94;text-transform:uppercase;letter-spacing:1px;">Source fact</div>
              <div style="margin-top:7px;color:#19323b;font-size:15px;line-height:1.58;">{_text(row_value(row, "WHAT_HAPPENED"))}</div>
            </td></tr>
          </table>
        </td></tr>
        <tr><td class="content" style="padding:0 34px 14px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-left:4px solid {accent};background:#fbfcfc;border-radius:0 12px 12px 0;">
            <tr><td style="padding:19px 20px;">
              <div style="font-size:10px;line-height:1.4;font-weight:800;color:#526970;text-transform:uppercase;letter-spacing:1px;">Consera assessment</div>
              <div style="margin-top:7px;color:#19323b;font-size:15px;line-height:1.58;">{_text(row_value(row, "WHY_IT_MATTERS"))}</div>
            </td></tr>
          </table>
        </td></tr>
        <tr><td class="content" style="padding:0 34px 14px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #bdebdc;background:#edfbf5;border-radius:12px;">
            <tr><td style="padding:20px;">
              <div style="font-size:10px;line-height:1.4;font-weight:800;color:#087a74;text-transform:uppercase;letter-spacing:1px;">Recommended validation</div>
              <div style="margin-top:8px;">{_list_block(recommendations, "Review the evidence and keep monitoring.", "#00a77d")}</div>
            </td></tr>
          </table>
        </td></tr>
        <tr><td class="content" style="padding:0 34px 14px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e3e9eb;border-radius:12px;">
            <tr><td style="padding:20px;">
              <div style="font-size:10px;line-height:1.4;font-weight:800;color:#526970;text-transform:uppercase;letter-spacing:1px;">What protects the project</div>
              <div style="margin-top:8px;">{_list_block(protections, "No material protective factor was established.", "#00ccf8")}</div>
            </td></tr>
          </table>
        </td></tr>
        <tr><td class="content" style="padding:0 34px 12px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e3e9eb;border-radius:12px;">
            <tr><td style="padding:20px;">
              <div style="font-size:10px;line-height:1.4;font-weight:800;color:#526970;text-transform:uppercase;letter-spacing:1px;">Evidence used</div>
              <div style="margin-top:7px;">{_evidence_block(evidence, row_value(row, "PRIMARY_SOURCE_URL"))}</div>
            </td></tr>
          </table>
        </td></tr>
        <tr><td class="content" align="center" style="padding:12px 34px 32px;">
          <a href="{dossier_url}" style="display:inline-block;padding:15px 24px;border-radius:10px;background:#07111d;color:#ffffff;font-size:14px;line-height:1;font-weight:800;text-decoration:none;">Open the consequence dossier&nbsp;&nbsp;&#8594;</a>
          <p style="margin:16px 0 0;color:#6b7f86;font-size:12px;line-height:1.5;">Uncertainty: {_text(row_value(row, "UNCERTAINTY"))}</p>
        </td></tr>
        <tr><td style="padding:18px 34px;background:#07111d;color:#91a7ae;font-size:11px;line-height:1.55;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
            <tr><td style="color:#dcebee;font-weight:800;">CONSERA</td><td align="right" style="color:#91a7ae;">{_text(row_value(row, "PUBLISHED_AT"))}</td></tr>
          </table>
          <div style="margin-top:8px;">Consera stays silent by default. This email was sent only because deterministic policy found enough evidence and action value to justify an interruption.</div>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>"""
    return subject, body


def _queued_alerts(session: Session) -> list[Row]:
    return session.sql(
        """
        SELECT
            alert.ALERT_ID,
            alert.RECIPIENT,
            project.DISPLAY_NAME,
            verdict.VERDICT_ID,
            verdict.IMPACT_TYPE,
            verdict.HEADLINE,
            verdict.CONFIDENCE_SCORE,
            verdict.ALERT_WORTHINESS_SCORE,
            verdict.WHAT_HAPPENED,
            verdict.WHY_IT_MATTERS,
            verdict.UNCERTAINTY,
            verdict.PUBLISHED_AT,
            signal.CANONICAL_URL AS PRIMARY_SOURCE_URL,
            COALESCE(
                (
                    SELECT MAX(component.RAW_SCORE)
                    FROM CONSERA.INTELLIGENCE.VERDICT_COMPONENTS AS component
                    WHERE component.VERDICT_ID = verdict.VERDICT_ID
                      AND component.COMPONENT_TYPE = 'evidence_quality'
                ),
                0
            ) AS EVIDENCE_QUALITY_SCORE,
            COALESCE(
                (
                    SELECT ARRAY_AGG(recommendation.TITLE || ': ' || recommendation.RATIONALE)
                        WITHIN GROUP (ORDER BY recommendation.ORDINAL)
                    FROM CONSERA.INTELLIGENCE.RECOMMENDATIONS AS recommendation
                    WHERE recommendation.VERDICT_ID = verdict.VERDICT_ID
                ),
                ARRAY_CONSTRUCT()
            ) AS RECOMMENDATIONS,
            COALESCE(
                (
                    SELECT ARRAY_AGG(factor.FACTOR) WITHIN GROUP (ORDER BY factor.ORDINAL)
                    FROM CONSERA.INTELLIGENCE.PROTECTIVE_FACTORS AS factor
                    WHERE factor.VERDICT_ID = verdict.VERDICT_ID
                ),
                ARRAY_CONSTRUCT()
            ) AS PROTECTIVE_FACTORS,
            COALESCE(
                (
                    SELECT ARRAY_AGG(
                        OBJECT_CONSTRUCT_KEEP_NULL(
                            'label', COALESCE(evidence.CONTEXT_LABEL, INITCAP(evidence.KIND)),
                            'sourceKind', evidence.KIND,
                            'sourceUrl', evidence.SOURCE_URI
                        )
                    ) WITHIN GROUP (ORDER BY link.CREATED_AT, evidence.EVIDENCE_ID)
                    FROM CONSERA.INTELLIGENCE.VERDICT_EVIDENCE_LINKS AS link
                    INNER JOIN CONSERA.EVIDENCE.EVIDENCE_ITEMS AS evidence
                        ON link.EVIDENCE_ID = evidence.EVIDENCE_ID
                    WHERE link.VERDICT_ID = verdict.VERDICT_ID
                      AND evidence.RETRACTED_AT IS NULL
                ),
                ARRAY_CONSTRUCT()
            ) AS EVIDENCE
        FROM CONSERA.ALERTING.ALERT_DECISIONS AS alert
        INNER JOIN CONSERA.CORE.PROJECTS AS project
            ON alert.PROJECT_ID = project.PROJECT_ID
        INNER JOIN CONSERA.INTELLIGENCE.VERDICTS AS verdict
            ON alert.VERDICT_ID = verdict.VERDICT_ID
        INNER JOIN CONSERA.CORE.SIGNALS AS signal
            ON verdict.SIGNAL_ID = signal.SIGNAL_ID
        WHERE alert.STATE = 'QUEUED'
          AND alert.RECIPIENT IS NOT NULL
        ORDER BY alert.CREATED_AT
        LIMIT ?
        """,
        params=[MAX_EMAILS_PER_RUN],
    ).collect()


def deliver_alert_queue(session: Session) -> dict[str, Any]:
    """Consume the alert stream and deliver bounded verified-user emails."""
    session.sql(
        """
        MERGE INTO CONSERA.ALERTING.ALERT_DECISIONS AS target
        USING (
            SELECT ALERT_ID
            FROM CONSERA.ALERTING.ALERT_DECISION_STREAM
            WHERE METADATA$ACTION = 'INSERT'
        ) AS source
            ON target.ALERT_ID = source.ALERT_ID
        WHEN MATCHED THEN
            UPDATE SET target.STATE = target.STATE
        """
    ).collect()
    sent = 0
    unknown = 0
    for row in _queued_alerts(session):
        alert_id = str(row_value(row, "ALERT_ID"))
        recipient = str(row_value(row, "RECIPIENT"))
        claim = session.sql(
            """
            UPDATE CONSERA.ALERTING.ALERT_DECISIONS
            SET STATE = 'SENDING'
            WHERE ALERT_ID = ?
              AND STATE = 'QUEUED'
            """,
            params=[alert_id],
        ).collect()
        if not claim or int(row_value(claim[0], "number of rows updated")) != 1:
            continue
        session.sql(
            """
            UPDATE CONSERA.ALERTING.NOTIFICATION_DELIVERIES
            SET STATE = 'SENDING',
                ATTEMPT_COUNT = ATTEMPT_COUNT + 1,
                UPDATED_AT = CURRENT_TIMESTAMP()
            WHERE ALERT_ID = ?
              AND STATE = 'QUEUED'
            """,
            params=[alert_id],
        ).collect()
        subject, body = _render(row)
        try:
            session.sql(
                """
                CALL SYSTEM$SEND_EMAIL(
                    'CONSERA_EMAIL_INT',
                    ?,
                    ?,
                    ?,
                    'text/html'
                )
                """,
                params=[recipient, subject, body],
            ).collect()
        except Exception:
            session.sql(
                """
                UPDATE CONSERA.ALERTING.ALERT_DECISIONS
                SET STATE = 'DELIVERY_UNKNOWN'
                WHERE ALERT_ID = ?
                  AND STATE = 'SENDING'
                """,
                params=[alert_id],
            ).collect()
            session.sql(
                """
                UPDATE CONSERA.ALERTING.NOTIFICATION_DELIVERIES
                SET STATE = 'DELIVERY_UNKNOWN',
                    LAST_ERROR_CODE = 'EMAIL_OUTCOME_AMBIGUOUS',
                    UPDATED_AT = CURRENT_TIMESTAMP()
                WHERE ALERT_ID = ?
                  AND STATE = 'SENDING'
                """,
                params=[alert_id],
            ).collect()
            unknown += 1
            continue
        session.sql(
            """
            UPDATE CONSERA.ALERTING.ALERT_DECISIONS
            SET STATE = 'SENT',
                SENT_AT = CURRENT_TIMESTAMP()
            WHERE ALERT_ID = ?
              AND STATE = 'SENDING'
            """,
            params=[alert_id],
        ).collect()
        session.sql(
            """
            UPDATE CONSERA.ALERTING.NOTIFICATION_DELIVERIES
            SET STATE = 'SENT',
                UPDATED_AT = CURRENT_TIMESTAMP()
            WHERE ALERT_ID = ?
              AND STATE = 'SENDING'
            """,
            params=[alert_id],
        ).collect()
        sent += 1
    return {"deliveryUnknown": unknown, "sent": sent}
