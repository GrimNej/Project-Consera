# Consera Decision Log

## D-001: Preserve the product thesis, replace the presentation runtime

**Decision:** Keep the blueprint's Snowflake-native, evidence-bound, silence-first intelligence
architecture. Serve a statically exported Next.js product through a small Hono Cloudflare Worker
instead of using Streamlit as the primary experience.

**Why:** The custom product surface provides substantially stronger visual quality, interaction
design, responsive behavior, and public presentation while Snowflake remains authoritative for
state, orchestration, intelligence, evidence, search, and notifications.

**Guardrail:** The Worker exposes only a fixed operation allowlist and cannot accept SQL, procedure
names, or object names from the browser.

## D-002: Give Consera a fully isolated platform namespace

**Decision:** Use `CONSERA` and `CONSERA_*` resources only. The existing Ripple and older Conseraa
projects are never runtime dependencies.

**Why:** This prevents role, warehouse, task, secret, route, and deployment collisions while still
allowing carefully reviewed source-level reuse.

## D-003: Build the brand from signal filtration

**Decision:** The Consera mark is a radar-like C whose incoming signal resolves into one consequence
node. The interface uses midnight black, electric cyan, neon mint, and cool white.

**Why:** The mark directly expresses the product promise and creates a coherent motif for the
frontend, loading states, README, architecture diagrams, and motion system.

## D-004: Prove native inference before considering a fallback

**Decision:** Run a live platform contract gate against an allowlist of native Snowflake models and
persist a model only after the structured-output contract passes. Groq remains an unconfigured,
last-resort fallback if native inference fails with measured evidence.

**Why:** This keeps the primary intelligence path Snowflake-native and avoids adding another secret,
provider boundary, and runtime dependency without a demonstrated need.

## D-005: Combine scheduled monitoring with an explicit manual trigger

**Decision:** Run one bounded GitHub Actions ingestion at 03:17 UTC daily and expose a
client-visible "Check for new signals" action that creates an idempotent request and dispatches the
same workflow.

**Why:** Scheduled monitoring supports unattended use. The manual trigger makes the system easy to
verify and demonstrate. The daily schedule keeps Snowflake asleep most of the time and avoids
pretending a long-held HTTP connection can replace polling for the official Hacker News source.

## D-006: Use motion to communicate state and affordance

**Decision:** Apply restrained motion to the signal radar, active navigation, buttons, cards,
filtration rows, project rows, and alert rows. Disable nonessential animation when the operating
system requests reduced motion.

**Why:** Motion should make interaction and system state easier to read. It must not compete with
the consequence itself or create layout movement.

## D-007: Keep Cloudflare runtime state-free

**Decision:** Serve the exported product through Cloudflare static assets and invoke the Worker only
for `/api/*`. Do not bind Workers KV, Durable Objects, Queues, or Cron Triggers.

**Why:** Consera already keeps authoritative state in Snowflake and uses signed browser sessions.
Another state layer would add cost, synchronization risk, and no product value. The release test
fails if a metered Cloudflare state binding or scheduled trigger is introduced.

## D-008: Make the daily pipeline one event-driven task graph

**Decision:** Keep the project-profile task independent. Run signal normalization as one triggered
root task, then run evaluation and alert delivery as `AFTER` children with no graph overlap and no
automatic retry.

**Why:** The prior evaluation and alert tasks watched streams on tables they also updated. A task
state transition could create another stream event and repeatedly wake the warehouse. A directed
graph runs exactly once per admitted batch and reuses the same X-Small warehouse wake.

## D-009: Isolate weekly warehouse budgets

**Decision:** Assign one independent weekly monitor to each Consera warehouse at the smallest
account-supported quota of 1 credit.

**Why:** A shared exhausted monitor disabled all three paths at once. Separate monitors preserve
failure isolation while keeping the nine-week warehouse planning envelope at 27 credits. The live
trial rejected fractional monitor quotas, so one credit is the smallest verified boundary.

## D-010: Serve one honest cached workspace

**Decision:** Replace four parallel browser reads with one validated workspace response. Keep a
15-minute edge-fresh copy, a seven-day retained copy, and one deployed snapshot exported from real
Snowflake secure views.

**Why:** A cold public page previously issued four SQL API statements and failed completely whenever
the application warehouse could not resume. The consolidated path reduces warehouse wakes and shows
a timestamped stale state instead of an error or fabricated fixture.

## D-011: Pin the Worker to the vetted runtime date

**Decision:** Keep Wrangler 4.112.0 and set the Worker compatibility date to 2026-07-21, the newest
date supported by its bundled runtime.

**Why:** Updating to a one-day-old Wrangler release would have required explicit exceptions to the
repository's dependency minimum-age policy. Consera uses no Worker feature newer than the vetted
date, so a compatible runtime pin is safer than weakening the supply-chain gate.

## D-012: Protect judging access at the existing edge boundary

**Decision:** Require one owner-distributed four-digit passkey before any product document or API
operation. Store the passkey only as a Cloudflare secret, issue a signed eight-hour HttpOnly cookie,
and rate limit access attempts without Workers KV.

**Why:** The shared judging link can otherwise create Snowflake and GitHub workload. Enforcing the
gate in the existing Worker blocks direct API calls and direct HTML paths without adding a database,
durable runtime, paid service, or idle Snowflake cost.

**Guardrail:** The passkey is invitation-level protection, not individual identity. HTTPS, exact
origin, CSRF, fixed operations, deterministic cost gates, and Snowflake least privilege remain
independent controls.

## D-013: Reconstruct the closed trial environment from source

**Decision:** Provision the finalist account from the checked-in bootstrap and immutable migrations,
install the existing Consera public keys on newly isolated service users, and advance the Worker
cache namespace before deployment.

**Why:** Rebuilding from reviewed source proves the repository is the system definition and avoids
copying hidden state from a closed account. Reusing the still-private local keys keeps GitHub and
Cloudflare noninteractive while preserving the same least-privilege boundaries. A new cache
namespace prevents an otherwise valid edge response from the former account from surviving the
cutover.

## D-014: Make cited Snowflake retrieval the reliable Ask baseline

**Decision:** Retrieve and rank bounded active-project, signal, published-verdict, recommendation,
and evidence records before attempting Cortex wording. If AI budget or provider execution is
unavailable, return a deterministic cited synthesis through the same response contract.

**Why:** The evaluator reproduced a chat failure after the shared daily AI budget was consumed.
Natural-language access to already-published intelligence must remain available without raising the
budget, inventing SQL, or weakening evidence requirements.

## D-015: Keep downstream actions governed and honest

**Decision:** Append Snowflake-native backlog, dependency-risk, and vendor-review work items
directly from current published dossiers. Keep each action idempotent per verdict and type and
linked to unretracted evidence. Describe backlog content as Jira-ready without claiming an external
Jira issue was created.

**Why:** This closes the decision-to-action loop within the fixed architecture. A real Jira write
requires a separately authorized connector and credentials, neither of which exists in the locked
product stack.

## D-016: Focus manual scans without expanding the source boundary

**Decision:** Let the operator select one dependency from an active reviewed profile. Persist the
request in Snowflake, pass the validated term to the fixed GitHub workflow, and prioritize matches
within a bounded sample of official Hacker News feeds. Deduplicate for 15 minutes and allow at most
three project requests per day.

**Why:** The earlier generic manual button existed, but it did not make the requested project
dependency visible or verifiable. The focused path improves reviewer comprehension while preserving
the same source, workload, and cost boundaries.

## D-017: Give cold Snowflake reads their own bounded recovery path

**Decision:** Keep the 15-minute state-free edge cache and verified deployment snapshot, but give
the consolidated workspace query a dedicated polling window and a matching browser timeout. Record
sanitized live-load failures, explain stale state without implying fabricated freshness, and allow
one user-initiated refresh with one bounded follow-up for a stale edge entry.

**Why:** Generic API polling could stop before a suspended application warehouse completed its first
query. The fallback preserved availability but made a healthy finalist account look unavailable. A
longer bounded cold path fixes that mismatch without adding scheduled work, persistent Cloudflare
state, automatic browser polling, or another warehouse wake during normal cached browsing.

## D-018: Assign stable visual emblems instead of generated monograms

**Decision:** Select one of 30 local vector emblems from a deterministic hash of the project
identifier and reuse it in cards, drawers, and active context. Keep every emblem inside the existing
cyan, mint, amber, coral, and violet product palette.

**Why:** Letter monograms looked like placeholders and changed the perceived quality of the product.
A deterministic assignment feels varied across projects while remaining stable across sessions,
themes, pages, and deployments. Local Lucide vectors add no network request or dependency.

## D-019: Reserve AI capacity for project onboarding

**Decision:** Enforce the owner-approved 1.5-credit daily AI ceiling with exact decimal arithmetic
and protect the final 0.3 credits for profile extraction. Treat budget pauses as deferred work, not
terminal ingestion failures. Production browser checks may submit a Cortex-backed Ask request only
when an explicit cost-bearing test flag is present.

**Why:** A shared 0.3-credit envelope let two prior Ask checks consume the capacity required by a
new project. Binary floating-point arithmetic also rejected the nominal final 0.1-credit slot. The
reserve keeps onboarding available while the deterministic Ask fallback keeps chat useful without
additional Cortex spend.

## D-020: Gate models against Consera's real schema

**Decision:** Select `claude-haiku-4-5` after a bounded synthetic probe against the complete project
profile contract. Keep `claude-sonnet-4-6` as the measured fallback and exclude candidates that only
pass a trivial two-field schema.

**Why:** The retired model stopped accepting inference. Its initial replacement passed a tiny
structured-output probe but returned SQL `NULL` for Consera's actual profile schema. The stronger
gate prevents a false-positive model selection and chooses the faster passing model for the normal
path.

## D-021: Keep project state monotonic across stale workspace fallbacks

**Decision:** Let an explicit refresh bypass the edge entry, retain the newest validated workspace
for the current browser tab, and never replace that domain state with a stale edge or deployment
snapshot. Keep the stale synchronization marker visible until a successful live read replaces the
workspace in full.

**Why:** Cloudflare's Cache API is data-center local, and the bundled deployment snapshot can
legitimately predate a recent Snowflake mutation. LM-Comment remained active at Snowflake row
version 3, but a timed-out page refresh displayed the older review-state snapshot. Monotonic
reconciliation preserves honest availability without letting an availability fallback impersonate a
rollback.

## D-022: Recover profile contracts once, within the existing budget

**Decision:** Normalize only harmless whitespace and overlong profile values before strict local
validation. When the selected lower-cost model still omits required facts, allow exactly one
contract-recovery attempt with the already measured stronger native model and record that model in
the AI usage ledger.

**Why:** The provider can satisfy Snowflake's reduced JSON schema while still violating local
minimum or maximum constraints that Snowflake structured output does not support. One bounded
recovery makes onboarding reliable without relaxing substantive requirements, inventing facts,
raising the daily ceiling, enabling cross-region inference, or creating an unbounded retry loop.

## D-023: Give judge-facing reads an isolated two-credit weekly ceiling

**Decision:** Raise only `CONSERA_APP_MONITOR` from one to two credits per week. Keep ingestion at
one, pipeline at two, all warehouses X-Small with 60-second auto-suspend, query acceleration off,
and the 60, 85, and 100 percent monitor actions intact.

**Why:** Active review traffic exhausted the one-credit application monitor and Snowflake refused to
resume the otherwise healthy warehouse. The Worker correctly served its snapshot, but judges could
not obtain a live workspace. One additional weekly credit restores live reads while adding at most
nine credits to the two-month planning envelope and preserving an independent hard stop.

## D-024: Make alerts visual without weakening evidence

**Decision:** Deliver qualified alerts as responsive, table-based HTML bulletins through the
existing Snowflake verified-recipient integration. Use one public Consera hero image, inline styles,
escaped copy, HTTPS-only evidence links, compact decision metrics, and an exact dossier deep link.

**Why:** Plain text carried the right facts but hid the product's strongest distinction: one signal
survived strict evidence and action gates. The bulletin now makes that decision legible at a glance
without adding a provider, script, tracker, remote font, or unsafe HTML input.

## D-025: Add one bounded credit for finalist pipeline work

**Decision:** Raise only `CONSERA_PIPELINE_MONITOR` from two to three credits per week. Keep
ingestion at one, application at two, all warehouses X-Small with 60-second auto-suspend, query
acceleration off, and the 60, 85, and 100 percent monitor actions intact.

**Why:** Two owner-requested profile extractions reached the prior 85 percent suspension point at
1.71 credits. The extra weekly credit restores project onboarding and daily monitoring while keeping
an independent hard stop and adding at most nine credits to the two-month planning envelope.
