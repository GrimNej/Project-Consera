# Mentor Feedback Progress

Date: 2026-08-20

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
- [~] Add light and dark visual baselines after the remaining interface slices settle.

## Guidance and workflow visibility

- [x] Add a typed product guide registry.
- [x] Add contextual help buttons.
- [x] Add tutorial cards at task entry points.
- [x] Add 3 to 4 step page tours.
- [x] Add workflow rails to Overview, Projects, Intelligence, Alerts, and Ask Consera.
- [x] Add the guide video link.
- [x] Add the global Ask Consera assistant.

## Page structure and infographics

- [ ] Move detailed pipeline activity below decision-focused Overview content.
- [ ] Add signal funnel, AI budget, consequence mix, and alert outcome visualizations.
- [ ] Separate Intelligence project and dependency fields.
- [ ] Make published dossiers sticky on wide screens.
- [ ] Preserve a natural mobile document flow.

## Ask Consera reliability and nested conversations

- [ ] Add an immediate visible request state.
- [ ] Add inline retryable and terminal error states.
- [ ] Extend bounded Snowflake statement polling for Ask requests.
- [ ] Preserve idempotency across a safe retry.
- [ ] Add root conversation history.
- [ ] Add evidence-scoped nested follow-ups.
- [ ] Test exhausted budget, cold warehouse, retryable failure, invalid response, and successful
      answer paths.

## Project deletion

- [ ] Add deletion request and response contracts.
- [ ] Add one fixed Worker route and Snowflake client call.
- [ ] Add one transactional Snowflake deletion procedure and minimal receipt.
- [ ] Add exact-name confirmation in the project drawer.
- [ ] Remove the confirmed project from current workspace state.
- [ ] Test wrong name, stale version, idempotent replay, concurrent request, and shared-signal
      preservation.

## Demonstration capacity

- [ ] Raise safe Ask interaction capacity from 20 to 100.
- [ ] Raise focused scan admission from 3 to 15 while retaining 15-minute dedupe.
- [ ] Verify the Cortex credit ceiling remains 0.3 credits per day.
- [ ] Verify passkey, email, warehouse, upload, and internal processing caps remain unchanged.

## Verification and release

- [ ] TypeScript format, lint, type, unit, and build gates.
- [ ] Python format, lint, type, and unit gates.
- [ ] SQLFluff and migration checksum gates.
- [ ] Chromium workflow tests.
- [ ] Axe accessibility tests.
- [ ] Light and dark visual regression.
- [ ] Mobile and reduced-motion tests.
- [ ] Authorization, idempotency, concurrency, and chaos tests.
- [ ] Snowflake migration plan and live smoke tests.
- [ ] Cloudflare dry run and production deployment.
- [ ] Production browser, HTTPS, cache, and error-state verification.
- [ ] Update build, cost, security, limitation, dependency, and CoCo ledgers.
- [ ] Push the final verified commits.
