# Cortex Code Usage Log

Every entry records a sanitized summary only. Account identifiers, session identifiers, source
content, prompts containing source content, and credentials are excluded.

## 2026-07-27: Cost-control release review attempt

- **Goal:** Ask Cortex Code to review the Snowflake warehouse, triggered-task, AI-budget, and
  Cloudflare state boundaries in read-only mode.
- **Result:** Rejected as evidence. One connected attempt returned without reviewing because the
  repository read tool was blocked. Two further bounded attempts, including a self-contained
  sanitized evidence packet that required no tools or SQL, timed out without a model response.
- **Accepted:** Nothing. No model response or Snowflake review was produced.
- **Edited:** Nothing.
- **Rejected:** The blocked-tool response and all timed-out sessions. No transcript, screenshot,
  session identifier, raw prompt, or empty artifact is published.
- **Follow-up:** The independently verified product release remains valid. Capture one successful
  owner-authenticated read-only review before freezing submission artifacts, without using bypass
  permissions.

## 2026-07-31: Key-pair review connection attempt

- **Goal:** Review the live cost recovery, V005 dependency graph, migration immutability, and
  archived-failure health scoping with read-only SQL and repository tools.
- **Result:** Rejected as evidence. Cortex Code v1.1.41 ignored the working Snowflake JWT service
  connection and waited for browser authentication. The local connection was aligned with the
  documented `private_key_path` and `snowflake_jwt` fields, and the official updater installed
  v1.1.52. The updated client exhibited the same browser timeout before any model turn.
- **Accepted:** Nothing. No model review was produced.
- **Edited:** Nothing by Cortex Code.
- **Rejected:** All connection-timeout output. It proves neither Snowflake reasoning nor product
  quality, so no transcript or screenshot is published.
- **Follow-up:** Product release validation continues independently. Submission artifacts remain
  unfrozen until one successful Cortex Code session can be captured without repeated owner login.

## 2026-07-31: Cost and task release review

- **Goal:** Challenge the task topology, warehouse boundaries, migration immutability, budget
  deferral, and archived-failure health behavior before production deployment.
- **Result:** Completed through the cached owner OAuth connection in read-only mode after the
  service-key connection incompatibility was isolated. No new login was requested.
- **Accepted:** The landing dependency graph cannot retrigger from its own state; independent
  warehouse and AI breakers bound spend; checksum drift is conservatively safe; the two-hour live
  audit window is appropriate for release verification.
- **Edited:** The profile task now has explicit zero-retry, no-overlap, timeout, and suspension
  guards in V006. Static and live audits verify the change.
- **Rejected:** Project scoping for source-global batch failures, a deferral-count terminal state,
  and automatic monitor-window resets. Each recommendation conflicted with verified product
  semantics or cost safety, as documented in the sanitized review.
- **Artifact:** `docs/evidence/cortex-cost-task-review.md`
- **Related commit:** `d3db0dc`

## 2026-08-19: Reviewer action-loop challenge attempt

- **Goal:** Challenge the deterministic Ask fallback, evidence-linked dossier actions, and focused
  dependency scan contract before implementation.
- **Result:** Rejected as evidence. One bounded read-only attempt used the cached finalist
  connection, required no repository edits or SQL execution, and timed out without a model response.
- **Accepted:** Nothing. No Cortex Code recommendation was available to accept.
- **Edited:** Nothing by Cortex Code.
- **Rejected:** The timeout and empty response. No session identifier, prompt transcript, account
  identifier, or empty artifact is published.
- **Follow-up:** The implementation was independently validated through contracts, Python and
  TypeScript tests, Snowflake procedure replay, and production browser checks. A future successful
  CoCo review may challenge the design, but this attempt is not represented as participation.

## 2026-08-22: Extraction incident review attempt

- **Goal:** Request a read-only Snowflake-specific challenge of the stuck profile and degraded
  workspace symptoms.
- **Result:** Rejected as evidence. Cortex Code unexpectedly opened an interactive authorization
  page even though all three saved finalist key-pair connections were healthy. The authorization
  flow was canceled immediately, and no further login was requested.
- **Accepted:** Nothing. No model response or review was produced.
- **Edited:** Nothing by Cortex Code.
- **Rejected:** The incomplete authorization attempt. No transcript, screenshot, account identifier,
  session identifier, source content, or credential is published.
- **Follow-up:** The incident was diagnosed independently through bounded Snowflake queries and
  synthetic schema probes, then validated through immutable migrations and live profile recovery.
