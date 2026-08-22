# Cost Ledger

| Component                  | Cost boundary                                                                       |
| -------------------------- | ----------------------------------------------------------------------------------- |
| Ingestion warehouse        | X-Small, 60-second auto-suspend, 1 credit per week                                  |
| Pipeline warehouse         | X-Small, 60-second auto-suspend, 3 credits per week                                 |
| Application warehouse      | X-Small, 60-second auto-suspend, 2 credits per week                                 |
| Query acceleration         | Explicitly disabled on every Consera warehouse                                      |
| Snowflake Cortex AI        | Reservation before every call, 1.5 credits per day with 0.3 reserved for onboarding |
| GitHub Actions bridge      | One bounded daily job plus explicit manual dispatches                               |
| Cloudflare Worker          | Static assets, signed sessions, free rate-limit bindings, no persistent store       |
| Public source              | Official Hacker News Firebase API, no paid scraper                                  |
| Email                      | Snowflake verified-recipient notification integration                               |
| Third-party model fallback | Disabled unless the native model gate fails                                         |

Each warehouse has its own weekly monitor. This prevents ingestion, pipeline, or public browsing
from suspending the other two paths. Every monitor warns at 60 percent, suspends at 85 percent, and
suspends immediately at 100 percent. Snowflake rejected a fractional quota in the live trial
account. Ingestion retains the one-credit minimum. Application retains its two-credit ceiling.
Pipeline has a three-credit ceiling so owner-requested profile extraction, finalist refinements, and
daily normalization can complete without removing the 85 percent suspension breaker.

Across nine weeks, the warehouse planning envelope is 54 credits. The independent AI circuit breaker
can reserve at most 90 estimated credits across 60 days. The combined protected planning envelope is
144 credits, before normal early auto-suspend and cache savings. Snowflake resource monitors are not
precise metering instruments, so bounded task timeouts and non-overlap remain necessary to limit any
in-flight work near a threshold. The ordinary once-daily path uses far less than the worst-case AI
envelope. Reaching 1.5 credits requires explicit interactive activity, while 0.3 credits always
remain protected for project onboarding.

Project extraction normally uses one 0.1-credit reservation with the selected lower-cost model. If
that response contains harmless excess, Consera normalizes it deterministically before strict local
validation. If required profile facts are still missing, exactly one 0.1-credit contract-recovery
attempt may use the already measured stronger native model. A single project therefore uses at most
0.2 estimated AI credits, remains inside the 1.5-credit ceiling, and never retries indefinitely.

The public site has no Cloudflare Cron trigger. Its static assets stay available while Snowflake
sleeps. One consolidated workspace response is fresh at the edge for 15 minutes and retained for up
to seven days. A deployed, real Snowflake snapshot protects a cold edge location when live Snowflake
is unavailable. A rare simultaneous cold miss may issue one live read per request because
request-scoped Snowflake I/O is never shared through Worker module state. The 15-minute shared edge
entry limits normal reads without risking cross-request runtime faults. A cold workspace statement
may use a dedicated 45-second Snowflake statement window before using the verified snapshot. The
browser waits long enough for that bounded resume instead of abandoning the request early. A
stale-view refresh happens only on explicit user action, bypasses the edge copy, and performs one
live read. Protected HTML navigation and API requests invoke the Worker, while immutable scripts,
fonts, and styles remain direct static assets. Passkey checks use no KV operation and never wake
Snowflake. GitHub Actions starts one bounded ingestion at 03:17 UTC each day. A judge can dispatch
the same bounded workflow from the Intelligence screen. Focused manual scans deduplicate the same
project and dependency for 15 minutes and allow at most 15 requests per project each day. A focused
bridge may inspect up to 60 current story candidates to prioritize a dependency, but it still
uploads at most 30 stories and 100 comments. This adds no Snowflake AI call.

Ask Consera retrieves and ranks published Snowflake facts before attempting Cortex synthesis. When
the available portion of the 1.5-credit daily AI envelope is unavailable, it returns the same
bounded evidence-backed answer contract directly from those facts. One atomic counter admits at most
100 new interactions per day; idempotent replays do not consume another slot. This fivefold
demonstration allowance does not raise warehouse monitors, email limits, batch size, project upload
limit, or internal job fan-out. Non-profile work cannot consume the protected 0.3-credit onboarding
reserve.

If the scheduled ingestion monitor reaches its weekly ceiling, the bridge records `PAUSED_BUDGET`,
writes no batch, and ends without generating a repeated GitHub failure notification. A manual run
still reports a failure in that state because an operator explicitly requested live work.

No payment method or paid fallback is part of the release.

## Finalist-account envelope

The application was reconstructed in a fresh finalist account on 2026-08-19. The same bounded
topology is active there: three isolated X-Small warehouses, 60-second auto-suspend, disabled query
acceleration, and independent weekly monitors. The cutover began with one, two, and one credits for
ingestion, pipeline, and application. On 2026-08-22, the owner-approved demonstration envelope
increased that AI ceiling to 1.5 credits with 0.3 reserved for project extraction. One local
ingestion and one GitHub-hosted manual ingestion verified the cutover. The hosted job exited in 27
seconds, and the owner confirmed a real policy-qualified verdict email. The normal automation
remains one bounded run each day.

The application ceiling later moved to two credits for judge-facing live reads. The pipeline ceiling
moved to three credits after two requested project profiles reached the prior 85 percent suspension
point at 1.71 credits. Both changes preserve independent monitors, the same trigger percentages, and
the X-Small 60-second auto-suspend contract.

The reconstruction added no payment method, paid dependency, persistent Cloudflare state, or
always-running process. Existing private service keys were retained, while the old account and its
resources remain untouched.

## Current recovery status

The former shared five-credit monitor is exhausted and remains untouched for audit history. The
reviewed recovery was applied on 2026-07-31. Three new weekly monitors now protect the three Consera
warehouses independently. The application allowance was raised from one to two weekly credits on
2026-08-22 after live review traffic reached its isolated one-credit ceiling. All three warehouses
remain X-Small, use 60-second auto-suspend, and have Query Acceleration disabled. The recovery
created no unmonitored warehouse, changed no billing setting, and touched no Ripple resource.
