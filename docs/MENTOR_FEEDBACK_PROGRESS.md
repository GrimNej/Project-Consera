# Mentor Feedback Progress

Date: 2026-08-22

## Status legend

- `[ ]` not started
- `[~]` in progress
- `[x]` verified

## Discovery and planning

- [x] Read the Consera operating contract, implementation blueprint, progress ledger, and decision
      log.
- [x] Confirm the Consera worktree was clean before implementation.
- [x] Confirm saved finalist Snowflake admin, app, and ingestion key-pair connections.
- [x] Run the existing TypeScript format, lint, type, unit, and build baseline.
- [x] Inspect the current console, contracts, Worker allowlist, Snowflake Ask procedure, cost
      ledger, and existing reviewer remediation.
- [x] Research IBM Bob and complementary current design-system patterns.
- [x] Translate mentor feedback into acceptance criteria and commit-sized slices.

## Theme and visual foundation

- [x] Add semantic light, dark, and system theme tokens.
- [x] Prevent initial theme flash.
- [x] Add accessible theme controls to landing, access, and console surfaces.
- [x] Validate illustrations, charts, shadows, overlays, and semantic states in both modes.
- [x] Add light and dark visual baselines after the remaining interface slices settle.

## Guidance and workflow visibility

- [x] Add a typed product guide registry.
- [x] Add contextual help buttons.
- [x] Add tutorial cards at task entry points.
- [x] Add 3 to 4 step page tours.
- [x] Add workflow rails to Overview, Projects, Intelligence, Alerts, and Ask Consera.
- [x] Add the guide video link.
- [x] Add the global Ask Consera assistant.

## Page structure and infographics

- [x] Move detailed pipeline activity below decision-focused Overview content.
- [x] Add signal funnel, AI budget, and analysis outcome visualizations.
- [x] Separate Intelligence project and dependency fields.
- [x] Make published dossiers sticky on wide screens.
- [x] Preserve a natural mobile document flow.

## Ask Consera reliability and nested conversations

- [x] Add an immediate visible request state.
- [x] Add inline retryable and terminal error states.
- [x] Extend bounded Snowflake statement polling for Ask requests.
- [x] Preserve idempotency across a safe retry.
- [x] Add root conversation history.
- [x] Add evidence-scoped nested follow-ups.
- [x] Test exhausted budget, cold warehouse, retryable failure, invalid response, and successful
      answer paths.

## Project deletion

- [x] Add deletion request and response contracts.
- [x] Add one fixed Worker route and Snowflake client call.
- [x] Add one transactional Snowflake deletion procedure and minimal receipt.
- [x] Add exact-name confirmation in the project drawer.
- [x] Remove the confirmed project from current workspace state.
- [x] Test wrong name, stale version, idempotent replay, concurrent request, and shared-signal
      preservation.

## Demonstration capacity

- [x] Raise safe Ask interaction capacity from 20 to 100.
- [x] Raise focused scan admission from 3 to 15 while retaining 15-minute dedupe.
- [x] Raise the owner-approved Cortex ceiling to 1.5 credits per day while reserving 0.3 credits for
      project onboarding.
- [x] Verify passkey, email, warehouse, upload, and internal processing caps remain unchanged.

## Verification and release

- [x] TypeScript format, lint, type, unit, and build gates.
- [x] Python format, lint, type, and unit gates.
- [x] SQLFluff and migration checksum gates.
- [x] Chromium workflow tests.
- [x] Axe accessibility tests.
- [x] Light and dark visual regression.
- [x] Mobile and reduced-motion tests.
- [x] Authorization, idempotency, concurrency, and chaos tests.
- [x] Snowflake migration plan and live smoke tests.
- [x] Cloudflare dry run and production deployment.
- [x] Production browser, HTTPS, cache, and error-state verification.
- [x] Update build, cost, security, limitation, dependency, and CoCo ledgers where facts changed.
- [x] Push the final verified commits and confirm hosted CI.
