# Security Model

## Trust boundaries

Project documents, Hacker News content, article excerpts, operator questions, and model output are
untrusted. They are validated as data and never interpreted as instructions, SQL, object names, or
runtime configuration.

## Application controls

- Private four-digit review gate checked only against an encrypted Cloudflare secret
- Signed, eight-hour, HTTP-only sessions issued only after a successful gate check
- Local client and aggregate edge rate limits on access attempts
- Direct page and API authorization at the Worker, not a client-only visual lock
- CSRF tokens on mutations
- Exact origin enforcement
- Explicit HTTP-to-HTTPS redirect, HSTS, CSP, frame denial, and MIME sniffing protection
- Stateless signed sessions with no Workers KV session store
- Public read responses cached only after full Zod validation
- Timestamped read-only deployed snapshot when a cold edge cannot reach Snowflake
- Zod validation on every Worker request and response boundary
- Pydantic validation on public-source and model boundaries
- Fixed Snowflake statements and bindings
- Server validation that a focused scan names a dependency in the selected active profile
- Idempotent dossier actions restricted to current published verdicts with unretracted evidence
- Exact-name, row-version, and idempotency checks before transactional project deletion
- Bounded upstream and downstream response sizes
- Sanitized error envelopes and query tags

The shared passkey limits the judging release to invited reviewers but does not identify individual
people. The signed session proves successful access and protects request integrity. It is not an
enterprise identity or account-management system.

## Snowflake controls

- Consera-only roles, users, warehouses, database, schemas, stage, tasks, integration, and monitor
- Independent key pairs for release administration, application queries, and ingestion
- Direct Cortex database-role grants on the pipeline and scoped release roles, matching Cortex's
  default-role authorization check without granting account administration
- Owner-executed procedures behind narrow `USAGE` grants
- Secure views for product read models
- Fenced leases and compare-and-set state transitions
- Server-owned score, completeness, publication, and alert policy
- No arbitrary outbound Snowflake access

Downstream actions remain inside the governed Snowflake boundary. The browser selects one fixed
action type, never a procedure or SQL statement. The owner procedure verifies the current verdict,
project state, linked evidence, idempotency key, and action allowlist before appending a work item.

Deletion removes only project-owned product records. Shared Hacker News signals remain available to
other projects. Account-level AI usage and prior idempotency records remain as operational controls,
and the append-only audit chain receives a hashed deletion event. The deletion receipt contains the
project ID, a name hash, record counts, actor, and timestamp, not the source document or profile.

## Secret handling

Private keys, account identifiers, verified recipient addresses, and signing keys stay in ignored
local artifacts, GitHub Secrets, Cloudflare secrets, or Snowflake metadata. They are never committed
or written to product logs.

The edge cache and deployed snapshot contain only the same public read model shown to judges.
Mutations, source documents, profile drafts, prompts, secrets, account metadata, and private
delivery details are never stored in either fallback.
