# Product Limitations

- P0 monitors the official Hacker News source, not the entire internet.
- Consequence verdicts are evidence-bound assessments, not predictions or autonomous business
  decisions.
- Email delivery depends on Snowflake notification availability and verified recipients.
- The daily GitHub Actions ingestion may run later than 03:17 UTC.
- Manual checks depend on GitHub Actions availability and can take several minutes to finish.
- Ask Consera admits 100 new interactions per day. Focused scans admit 15 requests per project per
  day and still deduplicate the same dependency for 15 minutes.
- A focused manual check prioritizes matches from current official Hacker News feeds. It does not
  guarantee that a matching story exists in the bounded candidate window.
- A native model can occasionally return output outside the required verdict schema. Consera stores
  no verdict from that response and retries only within the existing attempt and daily-budget caps.
- Cloudflare Cache API entries are local to a data center. A cold location uses live Snowflake or
  the visibly labeled deployed snapshot.
- A deployed snapshot is read-only and can be older than the current Snowflake state. The interface
  always shows its synchronization time and never presents it as a live mutation path.
- Project onboarding accepts UTF-8 Markdown or plain text up to 200 KB.
- Project deletion removes product-owned documents and intelligence but intentionally retains
  account-level cost history, prior idempotency records, a minimal hashed receipt, and the
  append-only security audit event.
- The judging release uses one shared four-digit passkey. Rate limiting, signed sessions, HTTPS,
  exact-origin checks, CSRF protection, and narrow operations reduce abuse, but this is not
  individual identity, MFA, or enterprise account administration.
- The initial release does not claim enterprise organization administration.
- Backlog actions are durable, evidence-linked Snowflake work items with Jira-ready content. Consera
  does not claim to create an external Jira issue until a separately authorized Jira connection and
  credentials are supplied.
