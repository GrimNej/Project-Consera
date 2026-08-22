# Build Log

## 2026-07-23: Repository and product contract

- **Goal:** Establish a clean canonical workspace and a platform-isolated operating contract.
- **Files:** `.gitignore`, `AGENTS.md`, root tooling configuration, `progress.md`,
  `decision-log.md`.
- **Evidence:** The target directory was empty, the new GitHub repository had no refs, and the older
  `Conseraa` repository remained unchanged with its original remote.
- **Decision:** Use a static Next.js product and Hono Worker API while retaining Snowflake as the
  authoritative intelligence platform.
- **Related commit:** `7cc19bf`
- **Rollback point:** Remove the initial, unpushed workspace. No external resource was changed.

## 2026-07-23: Snowflake-native intelligence foundation

- **Goal:** Implement the isolated Consera data model, profile lifecycle, ingestion graph,
  consequence pipeline, alert policy, and Ask Consera contract.
- **Files:** `snowflake/migrations/`, `snowflake/src/consera/`, `bridges/hn/`, `scripts/`,
  `.github/workflows/hn-ingestion.yml`.
- **Commands:** `uv run ruff check .`, `uv run ruff format --check .`,
  `uv run mypy snowflake scripts`, `uv run pytest`, `sqlfluff lint snowflake/`.
- **Evidence:** 35 Python tests pass. Ruff, mypy, and SQLFluff complete with zero reported issues.
- **Decision/issue:** Native `AI_COMPLETE` stays primary. A live model contract gate chooses only a
  model that satisfies the structured-output contract. Groq is not configured.
- **Related commit:** `45cbfe7`
- **Rollback point:** Revert the Snowflake foundation slice before provisioning. No Consera
  Snowflake resource has been created yet.

## 2026-07-23: Product experience and access boundary

- **Goal:** Deliver the landing page, access gate, and five-surface intelligence workspace with a
  complete project create, review, activate, inspect, alert, and cited-question flow.
- **Files:** `apps/web/`, `apps/api/`, `packages/contracts/`, `packages/domain/`,
  `packages/fixture-data/`.
- **Commands:** `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, `pnpm test`,
  `pnpm --filter @consera/web build`, `pnpm --filter @consera/web test:e2e`.
- **Evidence:** All static gates pass. Chromium reports 4 of 4 flows passing, including axe checks,
  desktop visual regression, the project review workflow, and 390 px mobile navigation.
- **Decision/issue:** The Worker exposes a fixed operation allowlist. The browser cannot submit SQL
  or Snowflake object names.
- **Related commit:** `7cc19bf`
- **Rollback point:** Revert the web, API, and shared-package slice. No public deployment exists.

## 2026-07-23: Brand, motion, and presentation system

- **Goal:** Create one consistent Consera identity across the product and repository while adding
  useful motion without visual noise.
- **Files:** `apps/web/app/globals.css`, `apps/web/components/`, `docs/assets/`, `README.md`.
- **Commands:** Browser inspection at 1440 by 900, hover-state inspection, reduced-motion review,
  SVG XML parsing, production build, and Playwright visual regression.
- **Evidence:** Landing, overview, hover states, mobile intelligence, banner, and architecture
  assets were rendered and inspected. The final motion build passes all frontend gates.
- **Decision/issue:** Hover motion uses transforms rather than padding changes, preventing layout
  shifts. Ambient motion is limited to signal and system-state motifs.
- **Related commit:** `7cc19bf`
- **Rollback point:** Revert the motion and brand asset slice without affecting intelligence logic.

## 2026-07-23: Cloudflare contract and dependency security

- **Goal:** Validate the Worker against the installed runtime and remove known production dependency
  vulnerabilities.
- **Files:** `apps/api/wrangler.jsonc`, `apps/api/worker-configuration.d.ts`,
  `apps/api/package.json`, `apps/api/tsconfig.json`, `apps/web/package.json`, `package.json`,
  `pnpm-workspace.yaml`, `pnpm-lock.yaml`.
- **Commands:** `wrangler types`, `wrangler types --check`, `wrangler check startup`,
  `wrangler deploy --dry-run`, `pnpm audit --prod --audit-level high`, `pnpm build`.
- **Evidence:** Generated Worker bindings are current, local startup analysis completes, 63 static
  assets bundle successfully, and the production dependency audit reports no known vulnerabilities.
- **Decision/issue:** The compatibility date now matches the newest date supported by the installed
  runtime. Next.js is patched to 16.2.11 and `sharp` is resolved to 0.35.3.
- **Related commit:** `7cc19bf`
- **Rollback point:** Revert the platform-contract refresh. No Cloudflare resource was deployed.

## 2026-07-27: Cost-safe always-available release model

- **Goal:** Keep the public product continuously available without continuously waking Snowflake or
  consuming Workers KV operations.
- **Files:** `.github/workflows/hn-ingestion.yml`, `apps/api/`, `snowflake/bootstrap/`,
  `snowflake/migrations/`, `snowflake/procedures/`, `scripts/cloudflare_cost_guard.py`,
  `docs/cost-ledger.md`, `decision-log.md`.
- **Commands:** `wrangler types`, API unit and type checks, focused Snowpark tests, SQLFluff, and
  the Cloudflare cost guard.
- **Evidence:** The Worker has no KV, Durable Object, Queue, or Cron binding. Static requests bypass
  Worker code, ingestion is daily plus manual, warehouses auto-suspend after 60 seconds, the shared
  warehouse monitor is capped at 5 credits monthly, and AI reservations stop at 0.3 credits daily.
- **Live evidence:** `docs/evidence/live-pipeline-verification.json` records one 0.1-credit
  evaluation that published a cited verdict, recommendation, protective factor, and deterministic
  low-relevance suppression. The monitor reported 0 of 5 credits used when installed.
- **Decision/issue:** The former minute-level polling pattern was removed. A manual run now queues
  one idempotent Snowflake request and dispatches one fixed GitHub Actions workflow.
- **Related commit:** `7284b3b`
- **Rollback point:** Revert the cost-safe release slice before production deployment.

## 2026-07-27: Production release and live browser verification

- **Goal:** Publish Consera at its custom domain and verify the complete authenticated manual-run
  path against live Snowflake and GitHub Actions.
- **Files:** `apps/web/e2e/production.spec.ts`, `apps/web/playwright.production.config.ts`,
  `packages/contracts/`, `snowflake/migrations/V002__application_contract.sql`,
  `docs/evidence/production-release-verification.json`.
- **Commands:** Next.js production build, Wrangler deploy, production Playwright Chromium, axe,
  GitHub workflow status polling, and sanitized Snowflake state checks.
- **Evidence:** `docs/evidence/production-release-verification.json` records the passing landing,
  access gate, live workspace, manual dispatch, accessibility, triggered-task, and cost-boundary
  checks. The real production browser gate completed in 12.5 seconds.
- **Decision/issue:** Live contract validation exposed timezone offsets, one non-absolute public
  source URL, and a mismatched contribution score type. The contracts now admit explicit ISO
  offsets, the secure view nulls invalid source URLs, and verdicts aggregate relevance
  contributions.
- **Related commit:** `3efb3f0`
- **Rollback point:** Roll back the latest Cloudflare Worker version and revert this release slice.

## 2026-07-27: Public judge workspace

- **Goal:** Remove the access-code prompt so judges can enter the live workspace directly while
  retaining signed browser sessions, exact-origin checks, and CSRF protection for mutations.
- **Files:** `apps/api/`, `apps/web/`, `README.md`, `docs/architecture.md`, `docs/security.md`,
  `docs/limitations.md`, `docs/evidence/public-judge-access-verification.json`.
- **Commands:** `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`,
  `wrangler types --check`, the Cloudflare cost guard, local Playwright Chromium, Wrangler deploy,
  and production Playwright Chromium.
- **Evidence:** `docs/evidence/public-judge-access-verification.json` records a direct public
  workspace load, the absent access-code prompt, a passing live Snowflake workspace, a passing
  manual dispatch, zero Cloudflare KV or scheduled bindings, and retained origin and CSRF checks.
  The production browser gate passed in 12.4 seconds.
- **Decision/issue:** The signed session now protects request integrity rather than identity. The
  retired access-code verifier, UI, local artifact, and two obsolete Cloudflare secrets were
  removed.
- **Related commit:** `d4902c3`
- **Rollback point:** Revert `d4902c3`, restore the retired secret values through Wrangler, and
  deploy the preceding Worker release.

## 2026-07-27: Submission-readiness audit and cost-monitor hardening

- **Goal:** Audit Consera against the controlling contest rules, provide a complete acceptance and
  demonstration route, and prevent optional warehouse acceleration or bootstrap reruns from
  weakening the five-credit cost boundary.
- **Files:** `README.md`, `snowflake/bootstrap/00_account_resources.sql`,
  `docs/ACCEPTANCE_TEST_GUIDE.md`, `docs/HACKATHON_COMPLIANCE.md`, `docs/DEMO_VIDEO_SCRIPT.md`,
  `docs/cost-ledger.md`, `docs/data-license.md`, and `docs/source-register.md`.
- **Commands:** All TypeScript and Python format, lint, type, test, build, SQLFluff, local
  Playwright Chromium, axe, visual-regression, and Cloudflare cost gates; Snowflake service
  connection checks; a live production browser preflight.
- **Evidence:** 22 TypeScript tests, 45 Python tests, four local Chromium journeys, the static
  Next.js and Worker builds, SQLFluff, and the zero-binding cost guard pass. The official Terms and
  event rubric are mapped to repository and human submission evidence.
- **Decision/issue:** AI-Native Data Application is the primary track. Query acceleration is
  explicitly disabled, monitor restarts are no longer embedded in repeat bootstrap alteration, and
  future bootstrap runs grant only scoped monitor management to the Consera admin role. The live
  preflight found the existing five-credit allowance exhausted, so the workspace and the required
  successful Cortex Code artifact remain release blockers. Neither was reported as passing.
- **Related commits:** `abffff5`, `0b0fa83`
- **Rollback point:** Revert `0b0fa83` to remove the submission kit. Revert `abffff5` only if the
  prior Snowflake bootstrap behavior is intentionally restored.

## 2026-07-31: Quiet scheduled budget boundary

- **Goal:** Stop an intentional Snowflake resource-monitor pause from producing repeated scheduled
  GitHub failure notifications while preserving real failure visibility.
- **Files:** `.github/workflows/hn-ingestion.yml`, `bridges/hn_bridge/main.py`,
  `bridges/hn_bridge/upload.py`, and bridge tests.
- **Commands:** Ruff, full mypy, all bridge tests, staged whitespace validation, remote push, and
  GitHub Actions API history inspection.
- **Evidence:** Ten bridge tests pass. Error 090073 is the only condition classified as an
  intentional budget pause. Authentication, configuration, source, schema, and other Snowflake
  failures remain errors. Checkout and uv setup use current Node 24-compatible releases pinned to
  full commit SHAs.
- **Decision/issue:** A scheduled budget pause exits successfully with a sanitized `PAUSED_BUDGET`
  summary because retrying cannot change the weekly quota. The same state remains nonzero for a
  manual run so an operator request is never presented as completed live work.
- **Related commit:** `f88ee5b`
- **Rollback point:** Revert `f88ee5b` to restore the former failure behavior and action versions.

## 2026-07-31: Cost-safe task graph and AI Observatory

- **Goal:** Replace the feedback-prone state-stream tasks, isolate warehouse budgets, and focus the
  release on one broad AI intelligence project.
- **Files:** `snowflake/migrations/V005__cost_safe_task_graph.sql`,
  `snowflake/operations/recover_cost_boundaries.sql`, Snowpark procedures, `scripts/migrate.py`,
  `scripts/seed_ai_observatory.py`, `scripts/live_release_audit.py`, and the AI Observatory fixture.
- **Commands:** Owner-approved resource-monitor recovery, immutable migration runner, AI Observatory
  seed, one production manual dispatch, the delayed daily schedule, and the live release audit.
- **Evidence:** `docs/evidence/release-reliability-verification.json` records one active
  Observatory, V005 applied, four append-only streams, all four tasks started, two complete graph
  runs, zero task failures, zero current-project queue failures, and zero delivery failures. One
  genuine active-project alert and one genuine email delivery reached `SENT`.
- **Decision/issue:** The three warehouses now have independent one-credit weekly monitors. A
  Snowflake no-data trigger recheck is recorded as `SKIPPED`; it invokes no child task and is
  excluded from successful-run multiplicity without hiding failures. Archived terminal jobs remain
  immutable history but cannot degrade the active project.
- **Related commits:** `4150e3b`, `dc2dbc5`
- **Rollback point:** Suspend the task graph, revert `dc2dbc5`, and restore the preceding task
  definitions only if the historical feedback topology is intentionally required.

## 2026-07-31: Resilient public workspace and release breakers

- **Goal:** Keep the public experience available without Workers KV polling or repeated Snowflake
  reads, and make release regressions fail before deployment.
- **Files:** `apps/api/src/workspace-cache.ts`, the consolidated Snowflake workspace client,
  `apps/api/src/snapshot/workspace.json`, console surfaces, shared contracts,
  `.github/workflows/ci.yml`, and `scripts/reliability_audit.py`.
- **Commands:** Full TypeScript and Python format, lint, type, and test gates; SQLFluff; Cloudflare
  binding type generation; production build; local Chromium, axe, visual regression; dependency
  audit; live snapshot export; and the release reliability audit.
- **Evidence:** 29 TypeScript tests, 57 Python tests, four local browser journeys, the static
  Next.js export, the Worker dry run, and the release audit pass. The deployed snapshot contains one
  project, 100 bounded signals, one verdict, and one alert and remains below the one-megabyte guard.
- **Decision/issue:** One workspace request replaces four Snowflake reads. The state-free Cache API
  serves fresh data for 15 minutes, retains the last known good result for seven days, coalesces
  same-isolate refreshes, and falls back to a real deployed snapshot. No KV, Queue, Durable Object,
  or Cloudflare Cron binding exists.
- **Related commits:** `1073264`, `a45a274`
- **Rollback point:** Revert `1073264` to restore uncached workspace reads. Revert `a45a274` only if
  the cross-layer release breakers are deliberately removed.

## 2026-07-31: Cortex Code release challenge

- **Goal:** Use Cortex Code for a meaningful Snowflake-specific challenge before public deployment.
- **Files:** `snowflake/migrations/V006__profile_task_guards.sql`, `scripts/live_release_audit.py`,
  `scripts/reliability_audit.py`, `docs/evidence/cortex-cost-task-review.md`, and
  `docs/COCO_USAGE_LOG.md`.
- **Commands:** Official Cortex Code update, cached-owner read-only review, immutable migration
  runner, focused Python and SQL gates, and live release audit.
- **Evidence:** The sanitized Cortex review records every accepted, changed, and rejected
  recommendation. V006 is applied and recorded, the profile task is started with `NO_OVERLAP`, and
  the live audit passes.
- **Decision/issue:** The service JWT connection remains incompatible with Cortex Code v1.1.52, but
  the already-cached owner OAuth token completed the review without another login. Recommendations
  that would hide source-global failures, terminalize valid deferred work, or reset a quota window
  were rejected with product evidence.
- **Related commit:** `d3db0dc`
- **Rollback point:** Revert `d3db0dc` only if the profile task's explicit cost and retry guards are
  intentionally removed.

## 2026-07-31: Production contract recovery

- **Goal:** Deploy the consolidated workspace and prove that both live and fallback data satisfy the
  public contract with a real sent alert.
- **Files:** `snowflake/migrations/V007__normalize_alert_nulls.sql`,
  `apps/api/src/workspace-cache.test.ts`, `apps/api/src/snapshot/workspace.json`,
  `scripts/live_release_audit.py`, and `docs/evidence/production-cost-safe-release.json`.
- **Commands:** Immutable V007 migration, live snapshot export, full TypeScript, Python, SQL, build,
  and reliability gates, Wrangler production deployment, and read-only Chromium plus axe audit.
- **Evidence:** The first production audit exposed a literal `"None"` suppression reason in the real
  sent alert. A regression test failed on that exact snapshot. V007 normalizes historical
  Python-style null text at the secure-view boundary, the same test then passes, and the final
  production audit records zero accessibility violations, one active project, 100 bounded signals,
  one verdict, one alert, and two consecutive edge-cache responses.
- **Decision/issue:** Live and deployed fallback data must be parsed by the same shared Zod
  contract. A fallback is not considered valid merely because it was exported successfully.
- **Related commit:** `9f8d651`
- **Rollback point:** Revert `9f8d651` only if sent alerts can again emit a valid JSON null through
  a different immutable migration and the snapshot-contract regression remains.

## 2026-07-31: Cross-Windows visual stability and final release

- **Goal:** Make visual regression deterministic across local and GitHub Windows builds, preserve
  reduced-motion accessibility, and publish the exact green asset build.
- **Files:** `apps/web/playwright.config.ts`, `apps/web/e2e/consera.spec.ts`, the mobile golden,
  `apps/web/components/landing-page.tsx`, `apps/web/components/console/consera-console.tsx`, and
  `docs/evidence/production-cost-safe-release.json`.
- **Commands:** Authenticated GitHub Actions log inspection, local Chromium, golden regeneration,
  full TypeScript gates, GitHub `Quality gates`, fresh production build, Wrangler deployment, and
  read-only normal plus reduced-motion Chromium audits.
- **Evidence:** GitHub Actions run `30612243370` passes every locked dependency, TypeScript, Python,
  SQL, build, cost, reliability, Chromium, axe, and visual step. The production evidence records
  zero accessibility violations, zero browser console errors, correct reduced-motion hydration, one
  active project, 100 signals, one verdict, one alert, and two edge-cache responses.
- **Decision/issue:** Cross-Windows font rasterization uses a four-percent pixel tolerance. The
  mobile golden uses a fixed 390 by 2000 canvas so operating-system font metrics cannot change image
  dimensions. Functional, text, interaction, and accessibility assertions remain exact.
- **Related commits:** `010a301`, `7fd1c92`
- **Rollback point:** Revert these commits only if the replacement visual runner provides identical
  pinned font and rendering metrics while retaining reduced-motion coverage.

## 2026-08-03: Private judging access and illustrated onboarding

- **Goal:** Protect live judging resources with a clear four-digit invitation gate while keeping the
  browser experience trusted, accessible, cost bounded, and simple for first-time reviewers.
- **Files:** The Hono access middleware and session helpers, Cloudflare binding contract, static
  access screen, console logout and Markdown upload controls, browser and API regression tests,
  security and architecture ledgers, and `guide/` with eight verified interface screenshots.
- **Commands:** Full Prettier, ESLint, TypeScript, Vitest, Ruff, Mypy, Pytest, SQLFluff, Cloudflare
  binding, production build, zero-metered-state, reliability, Chromium, axe, mobile, visual, TLS,
  deployment dry-run, production deployment, and authenticated production browser gates.
- **Evidence:** 36 TypeScript tests, 57 Python tests, five local Chromium journeys, one read-only
  production Chromium journey, zero axe violations, no passkey match in repository content, a
  trusted TLS 1.3 certificate, HTTP 308 upgrade, two-year HSTS, and deployment version
  `7626201b-57a6-4304-9f94-f51e4fb95c75`. The sanitized machine-readable record is
  `docs/evidence/private-judge-access-verification.json`.
- **Decision/issue:** The passkey remains only in an encrypted Worker secret. Protected documents
  and APIs run through the Worker, while immutable assets remain direct. Attempts are rate limited
  without KV and rejected attempts never wake Snowflake. A production-only immutable-header fault
  and an incompatible hydration CSP were reproduced, corrected, and covered before release.
- **Related commit:** `8042fe1`
- **Rollback point:** Revert `8042fe1`, remove the access secret and rate-limit bindings, then
  redeploy only if invitation-level access is deliberately retired.

## 2026-08-03: Production signal and public-contract recovery

- **Goal:** Recover the accepted Hacker News batch, remove false provider degradation, keep verbose
  real verdicts inside the public API contract, and retain a safe two-month trial envelope.
- **Files:** Snowpark ingestion, V008 through V010, the secure verdict views, live and static
  workspace validation, monitor bootstrap and recovery SQL, release audits, the cost ledger, and
  refreshed production evidence.
- **Commands:** One bounded batch replay, immutable migration runner, live release audit, workspace
  snapshot export, all TypeScript, Python, SQL, cost, reliability, build, local browser, production
  browser, TLS, deployment, and secret-scan gates.
- **Evidence:** 36 TypeScript tests, 58 Python tests, five local Chromium journeys, one read-only
  production journey, zero current queue or delivery failures, V005 through V010 applied, all
  warehouses suspended after use, four real verdicts, four real alerts, TLS 1.3, HTTP 308 upgrade,
  two-year HSTS, and Worker version `43a77d04-a241-49a4-9a23-9a4668ab9f33`.
- **Decision/issue:** Missing Hacker News counters are valid nulls, not numeric text. Historical
  provider failures stop degrading health after a later successful evaluation. Full model output
  remains immutable in Snowflake while the secure public view enforces shared string limits. The
  pipeline monitor is two credits weekly; ingestion and application remain one credit weekly.
- **Related commit:** `aab95a1`
- **Rollback point:** Revert `aab95a1` only if nullable upstream counters, recovered provider
  health, and bounded public verdicts are replaced by migrations with equivalent regression
  coverage.

## 2026-08-19: Finalist-account reconstruction and live cutover

- **Goal:** Rebuild Consera in the isolated finalist Snowflake account after the original trial
  account closed, restore unattended ingestion and email delivery, and prevent stale edge data from
  crossing the account boundary.
- **Files:** `snowflake/bootstrap/00_account_resources.sql`,
  `snowflake/migrations/V011__retry_model_schema_misses.sql`, the bounded intelligence runtime and
  regression tests, `apps/api/src/workspace-cache.ts`, `apps/api/src/snapshot/workspace.json`, the
  patched dependency lock, platform and live reliability evidence, and the private operations
  handoff.
- **Commands:** Fresh bootstrap plus immutable migrations V001 through V011, native model contract
  gate, single-project seed, one bounded local ingestion, one GitHub manual ingestion, live release
  audit, workspace snapshot export, scoped GitHub and Worker secret updates, dependency remediation,
  full release gates, production deployment, Chromium verification, TLS checks, and final warehouse
  suspension.
- **Evidence:** The native model contract passes, the hosted ingestion job completes in 27 seconds,
  the live audit reports one active project, 30 reviewed signals, one verdict, one sent alert, and
  no failed or stuck work. A final model-schema fault was caught by the release audit, corrected by
  immutable V011, and covered by a retry-contract regression test. The owner separately confirmed
  receipt of both the migration verification message and a real verdict email produced by Consera's
  normal pipeline. All 36 TypeScript tests, 59 Python tests, five local browser journeys, one
  production browser journey, full SQL linting, both dependency audits, and the final live audit
  pass. Production is Worker version `ecd99699-3671-4fa8-8faa-6f71c1d4052a` with HTTPS, HTTP 308,
  two-year HSTS, zero persistent-state bindings, and all three warehouses suspended after use.
- **Decision/issue:** Existing Consera service key pairs were installed on new isolated users so
  GitHub and Cloudflare remain noninteractive without weakening role boundaries. The Worker cache
  namespace was advanced to prevent any edge location from serving data cached before the cutover.
  Cortex Agents evaluates the caller's default role, so the release role receives its documented
  Cortex database role directly. A schema-invalid provider response is now retryable only while its
  existing attempt allowance remains, without raising the daily AI ceiling. No Ripple resource,
  billing setting, or paid service was touched.
- **Related commit:** `1cbe024`
- **Rollback point:** Revert the release commit only after another account cutover has its own
  service identities, cache namespace, validated snapshot, and green hosted ingestion proof.

## 2026-08-19: Evaluator action-loop remediation

- **Goal:** Repair Ask Consera under exhausted AI budget, make published intelligence actionable,
  and expose a dependency-focused live scan without increasing the standing cost envelope.
- **Files:** V012, V013, the Snowpark Ask runtime, fixed Worker operations, public contracts,
  focused Hacker News bridge and workflow, dossier and Intelligence interfaces, workspace
  snapshot/cache, browser coverage, and architecture, cost, limitation, security, and acceptance
  ledgers.
- **Commands:** Live production failure reproduction with query-history diagnosis, bounded Cortex
  Code review attempt, immutable migration runner, Snowflake replay checks, Prettier, ESLint,
  TypeScript, Vitest, Next.js static build, Wrangler dry-run, Ruff, Mypy, Pytest, SQLFluff, cost and
  reliability audits, local Chromium and axe, production deployment, and production Chromium.
- **Evidence:** Ask returns a 262-character answer with seven citations, 87 percent confidence, and
  stable replay while the AI budget is exhausted. The backlog and dependency-risk actions persist. A
  focused production scan completed in 32 seconds and linked its Snowflake batch. All 39 TypeScript
  tests, 63 Python tests, five local browser journeys, the production browser journey, build, SQL,
  dependency, cost, reliability, accessibility, and mobile visual checks pass. Production Worker
  version is `3466c368-a7c9-4231-b57c-983643c91b4d`.
- **Decision/issue:** CoCo CLI is a development and review tool, not a production query transport.
  Runtime questions continue through the fixed SQL API allowlist. Jira was an evaluator example, not
  an available integration, so Consera creates an honest Jira-ready Snowflake work item rather than
  claiming an external side effect without credentials.
- **Related commits:** `3226d01`, `27cbca5`
- **Rollback point:** Revert the related commits and roll back the Worker only if V012 and V013
  remain intact for audit history and the replacement preserves cited budget fallback, action
  idempotency, atomic request admission, and focused scan limits.

## 2026-08-20: Complete light, dark, and system appearance

- **Goal:** Give every public and private Consera surface an intentional light appearance while
  preserving the established dark interface and the visitor's system preference.
- **Files:** The root theme initializer, semantic color tokens, light surface treatments, the
  accessible appearance menu, landing, access, workspace shell, and browser regression coverage.
- **Commands:** Prettier, ESLint, TypeScript, Vitest, static Next.js build, Wrangler dry run, manual
  full-page Chromium captures in light and dark modes, and the focused Playwright plus axe theme
  journey.
- **Evidence:** Light mode renders the landing experience and complete workspace with cool neutral
  surfaces, dark readable copy, controlled cyan and mint accents, and an intentionally inverse
  navigation shell. The automated journey proves that selection persists across reload, access, and
  console routes with zero accessibility violations. A first-load icon hydration mismatch was
  reproduced during visual inspection and corrected before the slice was committed.
- **Decision/issue:** The initializer is a small static script, not inline executable content, so it
  can apply the saved preference before paint without using raw HTML injection. Final visual golden
  files will be frozen only after the remaining layout and guidance work stops changing pixels.
- **Related commit:** The commit containing this build-log entry.
- **Rollback point:** Revert this slice to restore the original dark-only interface without changing
  API, Snowflake, or persisted domain data.

## 2026-08-20: Contextual guidance and visible agent workflows

- **Goal:** Make every workspace page understandable at first glance and give a new reviewer help
  without forcing them to leave the task they are performing.
- **Files:** The typed product guidance registry, five truthful workflow rails, contextual feature
  explanations, task-entry tutorial cards, page-specific carousel tours, the global product helper,
  the official guide-video link, responsive styles, and browser coverage.
- **Commands:** Prettier, ESLint, TypeScript, a focused Chromium interaction journey, axe analysis,
  and manual desktop plus mobile visual captures.
- **Evidence:** Overview, Projects, Intelligence, Alerts, and Ask Consera each expose their actual
  Snowflake and Cortex workflow in sequence. The top bar opens a three or four step page tour. The
  floating helper answers product-use questions from a versioned local registry, navigates to the
  right page, opens the current tour, and routes project-specific questions to cited Ask Consera.
  The complete guide journey passes with zero accessibility violations.
- **Decision/issue:** Product guidance is deterministic and local so opening help never wakes a
  warehouse or spends Cortex credits. The interface names it as a product guide and separately
  labels the Snowflake-backed project intelligence path, avoiding a fake AI integration.
- **Related commit:** The commit containing this build-log entry.
- **Rollback point:** Revert this slice to remove contextual guidance while preserving all project,
  verdict, alert, and assistant backend behavior.

## 2026-08-20: Decision-first workspace structure and infographics

- **Goal:** Put actionable intelligence, cost protection, and decision quality ahead of operational
  logs while making the signal-to-alert path visually obvious.
- **Files:** The Overview hierarchy, attention funnel, daily AI budget, analysis-outcome chart,
  lower-priority activity ledger, separated focused-scan controls, sticky dossier column, light-mode
  cards, responsive behavior, and interaction coverage.
- **Commands:** Prettier, ESLint, TypeScript, focused Chromium dossier and layout assertions, axe,
  plus manual full-page dark Overview and light Intelligence captures.
- **Evidence:** The AI allowance and interruption discipline now sit beside the leading consequence.
  A four-stage funnel shows 247 reviewed signals narrowing to eight deep analyses, one published
  verdict, and one alert in fixture mode. Pipeline activity appears last. Intelligence selectors
  have independent containers and an 18-pixel gap. The dossier column is sticky on wide screens and
  returns to normal document flow below 1180 pixels. The complete dossier journey passes axe.
- **Decision/issue:** The charts visualize only fields already present in the validated workspace
  contract. They do not infer historical trends or invent alert outcomes. A modal-backdrop contrast
  defect found by axe was corrected by increasing quiet-text contrast rather than suppressing the
  rule.
- **Related commit:** The commit containing this build-log entry.
- **Rollback point:** Revert this slice to restore the prior grid without changing any persisted
  intelligence or API contract.

## 2026-08-20: Resilient cited conversations

- **Goal:** Make Ask Consera respond visibly from the first click, survive bounded Snowflake cold
  starts, explain failures in place, and support follow-up questions without losing the evidence
  behind the original answer.
- **Files:** The Worker error envelope and Ask polling policy, Snowflake SQL API client, typed web
  API transport, conversation controller, nested cited-answer interface, responsive styling, unit
  tests, and Chromium journey.
- **Commands:** Prettier, ESLint, TypeScript, Vitest, Next.js static build, Wrangler dry run,
  focused Chromium conversation journey, visual capture, and axe analysis.
- **Evidence:** Ask shows connecting, retrieval, and answer-building stages immediately. The client
  makes at most one automatic retry only for a server-classified retryable failure and reuses the
  same idempotency key. Completed answers stay in a root history, and each answer can open an
  indented follow-up whose bounded prompt retains the parent answer context. Unit coverage proves
  request-key reuse and sanitized retryable error propagation; the browser journey proves two cited
  answers in one parent-child thread.
- **Decision/issue:** The SQL API polling window is longer only for Ask and remains bounded. Browser
  transport errors are retryable, validation and application errors are terminal, and a second
  failure always requires a visible human retry. Follow-ups use the already cited answer as bounded
  context rather than sending raw stored source content back through the browser.
- **Related commit:** The commit containing this build-log entry.
- **Rollback point:** Revert this slice to restore one-answer Ask behavior without changing stored
  project, signal, verdict, or alert data.

## 2026-08-20: Governed project deletion

- **Goal:** Complete project CRUD without allowing a stale click, typo, retry, or concurrent request
  to remove the wrong Snowflake-owned records.
- **Files:** Public deletion contracts, fixed Worker route and SQL call, transactional V014, V016,
  and V017 procedure registrations, minimal hashed receipt, project-drawer danger zone, immediate
  workspace cleanup, live Snowflake deletion smoke, architecture, security, limitation, and browser
  coverage.
- **Commands:** Prettier, ESLint, TypeScript, Vitest, focused Chromium plus axe, Ruff, Mypy, and
  SQLFluff. Live migration and Snowflake smoke remain the next reviewed infrastructure gate.
- **Evidence:** Browser and Worker tests prove exact-name confirmation, typed request admission,
  current-state removal, fixed procedure routing, and cache invalidation. The migration passes SQL
  lint and defines one compare-and-set transaction that removes project-owned records while leaving
  shared signals and the append-only audit chain intact. The prepared live smoke covers wrong name,
  stale version, idempotent replay, concurrent requests, shared-signal preservation, and owned-row
  cleanup after the migration is approved and applied.
- **Decision/issue:** AI usage and earlier idempotency entries are account-level operational
  controls, so deletion retains them. The receipt stores only the project identifier, name hash,
  counts, actor, and timestamp. No deleted source document or project profile is copied into audit
  state. The first live call showed that Snowflake does not accept a hash function directly inside
  this procedure's `VALUES` clause. V016 precomputes that value, and V017 uses `INSERT ... SELECT`
  for bound `VARIANT` receipt and audit payloads. Both fixes keep applied migration history
  immutable.
- **Related commit:** The commit containing this build-log entry.
- **Rollback point:** Revert the application slice before V014 is applied. After V014 is applied,
  leave the immutable migration recorded and revoke the new procedure only if a replacement deletion
  contract is ready.

## 2026-08-20: Cost-safe demonstration capacity

- **Goal:** Give reviewers enough room to explore conversations and focused scans without widening
  any boundary that directly controls Cortex, email, warehouse, upload, or batch cost.
- **Files:** V015, the Ask interaction admission helper, focused-scan procedure registration,
  capacity unit coverage, release reliability audit, cost ledger, architecture, limitations, and
  progress ledger.
- **Commands:** Ruff, Ruff format, Mypy, focused Pytest, SQLFluff, and the static reliability audit.
  Live registration remains part of the combined V014 and V015 migration gate.
- **Evidence:** One atomic Snowflake counter now admits at most 100 new Ask requests per day and
  resets on the next UTC date. Idempotent completed replays return before admission. Focused scans
  admit at most 15 per project per day while retaining the 15-minute project-and-dependency dedupe.
  Static breakers prove the native 0.3-credit AI ceiling, weekly monitors, passkey limits, email
  caps, 200 KB upload limit, source batch size, and internal fan-out remain unchanged.
- **Decision/issue:** The request to multiply limits applies only to safe reviewer interaction
  capacity. It does not multiply any security, notification, inference, or standing-compute limit.
- **Related commit:** The commit containing this build-log entry.
- **Rollback point:** Revert this slice before V015 is applied. After V015 is recorded, use a new
  immutable migration to reduce allowances rather than editing history.

## 2026-08-20: Request-scoped Worker cache I/O

- **Goal:** Remove a Cloudflare Worker cross-request I/O hazard before the mentor release reaches
  production.
- **Files:** The workspace cache, concurrency regression test, architecture, cost ledger, and static
  reliability breaker.
- **Commands:** API Vitest, API TypeScript, Cloudflare binding type check, and the static
  reliability audit.
- **Evidence:** Two concurrent cold-cache requests now create and complete independent live-load
  promises. Fresh edge hits still avoid Snowflake, stale entries still return immediately and
  refresh through `waitUntil`, malformed cache data is rejected, and cold failures still use the
  validated deployed snapshot.
- **Decision/issue:** Cloudflare may reuse a Worker isolate across requests, so a module-global
  promise that performs Snowflake I/O can belong to the wrong request context. Cache API freshness,
  seven-day retention, and the deployed snapshot remain the cost and availability controls.
- **Related commit:** The commit containing this build-log entry.
- **Rollback point:** Revert this slice only if it is replaced by another request-safe cache
  coordination mechanism. Do not restore module-global request I/O.

## 2026-08-20: Mobile assistant launcher refinement

- **Goal:** Keep the global Ask Consera entry available on small screens without covering project
  controls or intelligence content.
- **Files:** The responsive assistant-launcher rule and the mobile Intelligence visual baseline.
- **Commands:** Full Playwright Chromium suite with updated visual comparison, axe, mobile layout,
  and reduced-motion coverage.
- **Evidence:** At mobile width, the launcher is a 52-pixel circular icon target and its accessible
  name remains available to assistive technology. Desktop keeps the labeled button. Eight browser
  journeys pass, with only the explicitly production-only journey skipped locally.
- **Decision/issue:** Hiding the visible label at mobile width preserves a clear touch target while
  preventing the persistent control from obscuring the dependency scan interface.
- **Related commit:** The commit containing this build-log entry.
- **Rollback point:** Revert this slice to restore the wide mobile launcher without affecting Ask
  Consera behavior.

## 2026-08-20: Live mentor-release safeguards

- **Goal:** Prove the new conversation allowance and governed deletion path against the finalist
  Snowflake account before public deployment.
- **Files:** The live release audit and tests plus sanitized Ask, deletion, and account-health
  evidence.
- **Commands:** Immutable migration plan and apply for V014 through V017, deletion smoke, Ask
  capacity smoke, live release audit, warehouse-state inspection, Ruff, Mypy, Pytest, and SQLFluff.
- **Evidence:** Ask returned a cited answer through the restricted application identity, consumed
  one of 100 daily interaction slots, and reused that result without a second slot. Deletion
  rejected the wrong name and stale version, admitted one concurrent winner, replayed idempotently,
  removed owned rows, preserved shared signals, and wrote one receipt and audit event. The account
  audit found one healthy active project, no failed queues, scans, deliveries, or task runs, exactly
  one record for each migration through V017, and no orphan deletion probes.
- **Decision/issue:** Snowflake rejected two procedure expressions that passed static SQL lint.
  Immutable V016 and V017 corrections replaced direct function and `VARIANT` expressions in `VALUES`
  with precomputed and `INSERT ... SELECT` forms. The final smokes passed, and all three warehouses
  were explicitly confirmed suspended after verification.
- **Related commit:** The commit containing this build-log entry.
- **Rollback point:** Keep applied migration history immutable. If a later defect is found, add a
  new migration and suspend the affected procedure rather than editing or deleting V014 through
  V017.

## 2026-08-20: Mentor release production verification

- **Goal:** Publish the complete mentor-feedback release and prove the judge-facing path against the
  real Cloudflare and Snowflake services.
- **Files:** Production browser selectors, release evidence, and the mentor progress ledger.
- **Commands:** Full TypeScript, Python, SQL, dependency, reliability, Chromium, axe, visual,
  reduced-motion, static-build, Worker dry-run, deployment, authenticated production browser, and
  HTTPS header gates.
- **Evidence:** The Worker uploaded 29 changed assets, started in 47 milliseconds, and attached the
  existing custom domain. The production journey passed in 12.8 seconds with zero axe violations,
  loaded the live workspace, opened a dossier, exposed all three downstream actions, returned a
  cited Ask Consera answer, and found the focused-scan control. HTTP redirects permanently to HTTPS,
  unauthenticated workspace access returns 401, and HSTS, CSP, frame, referrer, permissions, and
  content-type protections are present. GitHub then checked the exact release revision and passed
  the pinned TypeScript, Python, SQL, Chromium, accessibility, and visual workflow.
- **Decision/issue:** The first production run found two assertions made ambiguous by the new
  visualization label and global assistant. Exact accessible selectors replaced those stale test
  assumptions. The interface itself was healthy. Production verification deliberately performed no
  downstream mutation, ingestion dispatch, or project deletion.
- **Related commit:** The commit containing this build-log entry.
- **Rollback point:** The preceding Cloudflare Worker version remains the immediate deployment
  rollback. Revert this commit only to restore the earlier production test selectors.

## 2026-08-22: Bounded cold-workspace recovery

- **Goal:** Prevent a healthy but suspended Snowflake application warehouse from producing a
  confusing deployment-snapshot banner during a normal first page load.
- **Files:** Snowflake SQL client polling, workspace cache observability and namespace, Worker
  logging, browser request timeout and stale refresh, cache tests, reliability audit, architecture,
  cost ledger, and decision log.
- **Commands:** All three finalist key-pair connection tests, API TypeScript, API Vitest, Ruff,
  reliability audit, and focused authenticated API inspection.
- **Evidence:** The application, ingestion, and administration connections all authenticate
  noninteractively. Twenty-eight API tests pass. Cold workspace reads now use their own bounded poll
  schedule, the browser waits for that schedule, failures emit only a sanitized code and request
  identifier, and both background and cold failures retain verified data. A new cache namespace
  makes the production release exercise this path instead of reusing the earlier edge entry.
- **Decision/issue:** The warning meant the live read had timed out and the safety snapshot was
  being used. Credentials and Snowflake roles were healthy. The fix preserves the honest fallback
  while removing the misleading generic wording and avoids automatic polling that could create
  repeated warehouse wakes.
- **Related commit:** The commit containing this build-log entry.
- **Rollback point:** Revert this slice to restore the shorter generic polling window and v3 cache
  namespace. The deployed snapshot remains valid either way.

## 2026-08-22: Visual intelligence and responsive identity refinement

- **Goal:** Make the signal path understandable at a glance, remove selector collisions and
  placeholder monograms, increase visual information density, and keep light and dark themes equally
  deliberate.
- **Files:** Overview and Intelligence surfaces, product guidance, project emblems, console shell,
  responsive theme styles, emblem unit tests, Chromium journeys, accessibility checks, and visual
  baselines.
- **Commands:** Web TypeScript, Vitest, ESLint, Playwright Chromium across a ten-viewport responsive
  matrix, axe in light and dark appearances, and full-page visual inspection.
- **Evidence:** Thirty stable local emblems replace letters across active context, cards, and
  drawers. Project and dependency selectors remain separated at the reproduced 1200-pixel width. The
  workflow uses meaningful stage icons and clearer descriptions. The overview presents budget,
  filtration, and alert-outcome graphics before the highest consequence. The budget label has a
  deliberate gap below its gauge, and the floating assistant uses the cyan-to-mint treatment in both
  themes. The landing page, access page, and every console surface pass at widths from 320 to 2560
  pixels, including portrait tablet, short laptop, breakpoint, and ultrawide dimensions, without
  page overflow or clipped primary controls.
- **Decision/issue:** The first axe pass caught insufficient contrast in the new tiny workflow step
  counters. Raising their foreground contrast fixed the issue before release. Project emblem
  assignment is deterministic rather than random on every render so identity stays consistent.
- **Related commit:** The commit containing this build-log entry.
- **Rollback point:** Revert this slice to restore the earlier surface layout and monograms without
  changing Snowflake data or API contracts.

## 2026-08-22: Production visual and cold-workspace verification

- **Goal:** Publish the corrected intelligence workspace and prove its live Snowflake, visual,
  accessibility, responsive, security, and cost behavior on the judge-facing domain.
- **Files:** Existing Worker and static assets, production browser assertions, responsive release
  assertions, sanitized release evidence, and implementation ledger.
- **Commands:** Worker startup analysis, Wrangler deploy, authenticated production Chromium,
  six-viewport production surface matrix, HTTPS header inspection, unauthenticated API check,
  Snowflake warehouse-state inspection, and explicit application-warehouse suspension.
- **Evidence:** Twenty-seven changed assets deployed with a 26-millisecond Worker startup. The first
  v4 workspace load displayed Intelligence online with no stale banner. Ask returned a cited answer
  and supporting evidence, the focused scan was visible without dispatch, and axe found no
  violations. All five console surfaces passed from 320x568 through 2560x1080 without horizontal
  overflow or clipped primary controls. Plain HTTP redirects permanently to HTTPS, the protected
  workspace rejects an unauthenticated request, and HSTS, CSP, frame, referrer, permission, and
  content-type headers are present. All three Snowflake warehouses ended suspended with no running
  work.
- **Decision/issue:** The first production assertion matched the temporary phrase Building the cited
  answer instead of the completed answer header. A precise completed-turn selector proved the
  product response was healthy and prevents that test ambiguity from returning. No production action
  or ingestion dispatch was executed.
- **Related commit:** The commit containing this build-log entry.
- **Rollback point:** The previous Cloudflare Worker version remains available. Revert the visual
  and API commits together before rolling back the deployed version.

## 2026-08-22: Project extraction and Cortex capacity recovery

- **Goal:** Recover the stuck project, remove the false degraded state, increase the approved AI
  allowance without exposing onboarding to chat consumption, and prevent retired or partially
  compatible model selection.
- **Files:** Snowpark budget runtime, profile queue, representative model gate, immutable migrations
  V018 through V020, production browser cost guard, cache namespace, real workspace snapshot,
  regression tests, release evidence, and cost and architecture ledgers.
- **Commands:** Noninteractive finalist connection checks, focused Ruff and Pytest gates, SQLFluff,
  migration checksum verification, bounded synthetic structured-output probes, profile queue retry,
  secure-view inspection, snapshot export, and release reliability audit.
- **Evidence:** V018 through V020 are applied with verified checksums. Exact decimal accounting
  accepts the nominal budget boundary. The selected current model passes the complete profile
  schema. The previously stuck project moved from `DRAFT` and failed work to `REVIEW_REQUIRED` with
  a successful queue record and full completeness. The live dashboard reports `HEALTHY`, a
  1.5-credit total envelope, and a protected 0.3-credit onboarding reserve. The live Ask contract
  returns a cited answer with idempotent replay. The release audit now distinguishes an active
  project from a non-archived review draft.
- **Production evidence:** The existing Worker deployed 20 changed static assets with a 35 ms
  startup. Authenticated Chromium passed in 13.6 seconds across the six-viewport, five-surface
  production matrix. The live workspace showed Intelligence online with no stale banner. Plain HTTP
  redirects permanently to HTTPS, the unauthenticated workspace returns 401, and the expected HSTS,
  content policy, frame, referrer, permission, and content-type protections are present.
- **Decision/issue:** The incident had three causes: production Ask checks consumed the small shared
  allowance, binary floating-point comparison rejected the last nominal slot, and the former model
  entered legacy state. A first replacement passed a toy schema but returned `NULL` for the real
  contract, so the platform gate now measures that real contract before persisting a model.
- **Related commit:** The commit containing this build-log entry.
- **Rollback point:** Revert the application changes only after applying a new forward Snowflake
  migration. Applied migration files remain immutable.

## 2026-08-22: Monotonic workspace and profile-contract recovery

- **Goal:** Prevent a stale availability snapshot from visually reverting active projects and
  recover a real README whose Cortex response missed Consera's stricter local profile contract.
- **Files:** Workspace cache and SQL polling, browser workspace continuity, profile validation and
  bounded recovery, exact-model AI accounting, immutable migration V021, reliability audit, and cost
  and architecture ledgers.
- **Commands:** Targeted API and web Vitest, TypeScript checks, Ruff, MyPy, Pytest, SQLFluff,
  reliability audit, deterministic Snowpark bundle build, finalist migration, profile queue replay,
  snapshot export, Worker deployment, authenticated production browser, and warehouse suspension
  inspection.
- **Evidence:** Local contract tests prove that harmless excess is bounded before validation, blank
  required facts still fail closed, a forced refresh bypasses a fresh edge entry, and a stale
  response cannot replace newer browser-known project state. V021 is applied with a verified
  checksum. Its bounded queue replay recovered MoFA to `REVIEW_REQUIRED` at row version 2 using one
  0.1-credit Haiku call, while LM-Comment remained `ACTIVE` at row version 3. The live audit reports
  two active projects, one active observatory, migrations V005 through V021 exactly once, zero queue
  or delivery failures, healthy dashboard state, and all three warehouses suspended. Nineteen local
  Chromium journeys pass across the full responsive matrix with one production-only test skipped.
  The first production browser pass then exposed the independent one-credit application monitor as
  exhausted. V022 raised only that weekly monitor to two credits while preserving its suspension
  thresholds. The app identity immediately returned a healthy three-project view, and the repeated
  production journey passed in 10.6 seconds, including an explicit cache-bypassing live refresh that
  proved LM-Comment active at row version 3. The final live audit records V022 exactly once, no
  findings, and all three warehouses suspended. The first hosted GitHub run passed every TypeScript,
  Python, SQL, and unit gate, but its appearance browser journey exceeded the generic 30-second test
  timeout on the slower shared Windows runner; the same journey completed locally in 3.5 seconds. A
  localized 60-second ceiling keeps the assertion bounded without weakening any visual or
  accessibility check.
- **Decision/issue:** Authoritative Snowflake showed LM-Comment still active at row version 3; only
  the older deployment snapshot said review. MoFA was a separate real terminal profile schema miss.
  The fix preserves the fallback but separates availability metadata from domain-state authority. A
  second stale banner after deployment was not the same defect: Snowflake reported that the isolated
  application resource monitor had reached its weekly ceiling. The narrow V022 increase restored
  live availability without changing ingestion, pipeline, AI, or warehouse-size bounds.
- **Related commit:** The commits containing this build-log entry and its execution evidence.
- **Rollback point:** The previous Worker version remains deployable. Snowflake migration V021 stays
  immutable; any runtime rollback requires a new forward migration and bundle registration.

## 2026-08-22: Requested project onboarding and visual alert bulletin

- **Goal:** Activate Open Proto and Adaptive Persona Discord AI Bot through the real
  reviewed-profile flow, then replace plain alert mail with a polished evidence-first Consera
  bulletin.
- **Files:** Snowpark delivery renderer, HTML rendering and injection tests, synthetic visual
  preview, email hero asset, exact dossier deep link, immutable migration V023, architecture, cost,
  decision, and implementation ledgers.
- **Commands:** Public GitHub README retrieval, credential-example sanitization, Snowflake project
  admission, bounded Cortex profile extraction, owner-directed activation, Ruff, Mypy, Pytest,
  SQLFluff, ESLint, TypeScript, Playwright desktop and mobile email rendering, audited duplicate
  cleanup, local and production responsive journeys, and dossier-link E2E.
- **Evidence:** Both requested repositories produced schema-valid, README-supported profiles and are
  the only current projects with their respective names, active at row version 3 with alerts
  enabled. Two incomplete Open Proto drafts left by interrupted onboarding attempts were removed
  through the audited project-deletion contract. V023 is recorded exactly once. Seventy-four Python
  tests and 20 local Chromium journeys pass, with the production-only journey skipped locally. The
  authenticated production journey passes separately across six viewport sizes. The live release
  audit records healthy dashboard state, five active projects, zero queue or terminal delivery
  failures, and all four tasks started. The alert renderer escapes untrusted text, rejects non-HTTPS
  links, uses Snowflake `text/html`, includes the complete decision contract, and stays below 100
  KB. Browser inspection passed at 760 and 390 pixels. The email CTA opens the exact fixture dossier
  in Chromium, the public hero asset returns HTTPS image content, and one real verification bulletin
  was accepted by Snowflake delivery. Cloudflare Worker version
  `b42cdd3e-3e31-41ed-9e4c-0f545bf073ed` deployed with a 23 ms startup time. Its authenticated
  production journey passed after deployment, and the final audit recorded every warehouse
  suspended.
- **Decision/issue:** Public READMEs included credential examples, so the operator path removed only
  credential-assignment values before admission. The pipeline monitor had reached its 85 percent
  safety trigger at 1.71 of 2 credits. A scoped increase to three weekly credits restored the same
  X-Small pipeline without changing trigger percentages, another warehouse, billing, or AI limits.
- **Related commit:** The commit containing this build-log entry.
- **Rollback point:** Keep V023 immutable after application. A later email rollback must use a new
  forward migration and bundle registration. The prior Worker version remains available for the
  static hero and dossier-link rollback.
