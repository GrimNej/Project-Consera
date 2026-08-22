# Architecture

Consera is a Snowflake-native, evidence-bound, silence-first project intelligence system.

## Runtime boundary

The statically exported Next.js frontend is served from Cloudflare Worker assets. The Hono Worker
checks the private review passkey from an encrypted secret, issues a short-lived signed browser
session, then handles request validation, response validation, and a fixed set of Snowflake SQL API
operations. Direct document paths and every API operation require the signed session. Mutations also
require a matching CSRF token and exact origin. Browser input cannot select SQL, roles, databases,
warehouses, schemas, views, or procedures.

The access route has local and aggregate edge rate limits. It accepts an exact four-digit Zod
contract, compares the secret in constant time, and never calls Snowflake. The Worker redirects
plain HTTP to HTTPS and adds HSTS, a same-origin content policy, clickjacking protection, and secure
cookie attributes. No passkey value appears in source, static assets, logs, or repository history.

Two independent Snowflake service identities are used:

- the application identity can read approved secure views and call approved application procedures;
- the ingestion identity can call the Hacker News batch admission procedure.

Neither identity can assume the Consera administration role.

## Authoritative control plane

Snowflake standard tables hold project documents, profile versions, signals, evidence, evaluation
jobs, verdicts, alert decisions, deliveries, AI usage, activity, configuration, and audit state. An
internal stage holds one reproducible Snowpark bundle.

One triggered task graph forms the signal pipeline:

```text
project document -> profile extraction -> human review -> active profile

Hacker News batch -> triggered landing root -> normalization and lexical candidate gate
                  -> evaluation child -> fenced deep analysis and deterministic publication
                  -> alert child -> ambiguity-safe email delivery
```

The landing stream is append-only. The evaluation and alert children use `AFTER` dependencies
instead of watching tables they update. The graph uses `NO_OVERLAP`, zero automatic retries, and a
two-failure suspension breaker. One daily batch therefore wakes one X-Small pipeline warehouse graph
without creating a state-change feedback loop.

Qualified alert decisions are rendered inside the Snowpark delivery handler as responsive HTML
email. The bulletin separates source fact, Consera assessment, recommended validation, protective
factors, and stored evidence. Every untrusted value is escaped, evidence links accept HTTPS only,
and the CTA opens the exact published dossier. A public Consera hero image provides brand context,
while the table-based inline layout remains readable when an email client blocks external images.
Snowflake's verified-recipient integration remains the only delivery provider.

All AI calls reserve budget first, record the exact model used, use an exact structured-output
schema, reconcile token usage, and fail closed when their envelope or evidence references are
invalid. Profile extraction deterministically trims harmless excess before validation and permits
one stronger-model contract-recovery attempt only when required structured facts are missing.

Ask Consera first runs fixed bounded retrieval across active projects, published verdicts, source
signals, recommendations, and linked evidence. It ranks those records deterministically against the
question. Cortex can improve the wording when budget is available. If the model or budget is
unavailable, the same procedure returns a cited deterministic synthesis instead of failing the
request.

Published dossiers can append three governed action types: backlog ticket, dependency risk, and
vendor review. Each action is logically idempotent per verdict and type, remains linked to the
published evidence, and appears in the workspace after refresh. External Jira execution is not
claimed without a separately authorized connector.

The manual scan path validates a selected dependency against the active Snowflake profile, records
the request, and asks the fixed GitHub workflow to prioritize that term. The official Hacker News
bridge still admits no more than 30 stories and 100 comments. A 15-minute duplicate window and a
15-request daily project ceiling bound repeated demonstrations.

Ask Consera admits at most 100 new interactions per day through one atomic counter. An idempotent
replay does not consume another interaction. This allowance does not change the independent
1.5-credit Cortex ceiling or its protected 0.3-credit onboarding reserve. Questions continue with
deterministic cited synthesis after the interactive AI budget is unavailable.

Project deletion is one owner-executed Snowflake transaction. The browser must submit the exact
project name, current row version, and an idempotency key. A compare-and-set transition admits one
winner, then the procedure removes project-owned documents, profiles, evidence, jobs, verdicts,
actions, alerts, and focused-scan requests. It retains shared source signals, account-level cost
history, prior operation idempotency records, and the append-only security chain. A minimal hashed
receipt makes retries stable without retaining the deleted project document or profile.

## Public read availability

The browser loads one consolidated workspace endpoint instead of four independent Snowflake queries.
The Worker stores the validated result in Cloudflare's state-free Cache API for 15 minutes, retains
it for up to seven days, and refreshes stale data in the background. Cache content remains local to
the serving Cloudflare data center. Every live Snowflake request remains scoped to the request that
created it. Consera deliberately avoids retaining an in-flight SQL promise in Worker module state,
which Cloudflare may reuse across otherwise unrelated requests. Concurrent cold misses can each load
once, then the first completed response repopulates the shared edge cache.

The Worker also bundles a last-known-good snapshot exported from the real Snowflake secure views.
When a cold edge location cannot reach Snowflake, the UI labels that snapshot as stale and shows its
exact synchronization time. The workspace read has a dedicated cold-resume polling window and a
longer browser timeout than ordinary API calls. A sanitized request identifier and error code are
logged if live loading still fails. The stale banner explains the timeout precisely and offers one
explicit refresh that bypasses the edge entry. The browser retains its newest validated workspace
for the current tab and refuses to replace it with a stale fallback. A successful live read replaces
that continuity copy in full. Mutations never run against a fixture or snapshot.

## Failure behavior

- Invalid project text is rejected before persistence.
- Invalid public-source items reject the batch transaction.
- Budget exhaustion defers work without consuming a provider attempt.
- Ask budget exhaustion returns a deterministic cited answer without reserving another AI call.
- A failed GitHub dispatch records the manual scan as failed so a later request can retry honestly.
- Ambiguous AI outcomes are charged pessimistically.
- Ambiguous email outcomes enter `DELIVERY_UNKNOWN` and are not retried blindly.
- Stale profile activation loses a compare-and-set transition.
- Stale, misnamed, or concurrent project deletion loses a compare-and-set transition.
- Uncertain verdicts are quarantined or published without an alert.
- A resource-monitor pause cannot cascade from one Consera warehouse to another.
- An expired edge entry serves retained verified data while a bounded background refresh runs.
- A stale fallback cannot reduce a project row version or visually undo profile activation.
- Migration checksums stop an already-applied Snowflake migration from drifting silently.
