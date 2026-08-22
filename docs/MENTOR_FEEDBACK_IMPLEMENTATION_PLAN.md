# Mentor Feedback Implementation Plan

Date: 2026-08-20

## Objective

Turn the current reviewer-ready Consera build into a clearer, more teachable, more resilient product
without weakening its evidence, security, or cost boundaries.

The release must make three ideas obvious within seconds:

1. Consera understands a reviewed project.
2. Consera filters technology signals and stays quiet by default.
3. Consera explains material consequences with evidence and gives the human a next action.

## Mentor requests translated into product outcomes

| Mentor request               | Product outcome                                                                                                                                                                                               |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Complete light mode          | One semantic three-state theme system: light, dark, and operating-system preference. Every surface, chart, illustration, focus state, and overlay must work in both palettes.                                 |
| Carousel guide               | A dismissible 3 to 4 step page tour that points to real controls and explains the benefit and next action.                                                                                                    |
| Tutorial cards               | Contextual, persistent help cards only where a first-time reviewer could become blocked.                                                                                                                      |
| More structure               | Stable page hierarchy, sticky intelligence dossier column, independent bounded scrolling where useful, and no accidental blank column beneath short content.                                                  |
| Nested chat                  | Each Ask Consera answer can open an indented evidence-scoped follow-up thread. The parent answer and citations remain visible.                                                                                |
| Better Intelligence spacing  | Project and dependency selectors become distinct field groups with visible spacing, purpose text, and responsive stacking.                                                                                    |
| More Overview visualizations | The signal funnel, AI budget, consequence mix, and system health move above detailed activity. Pipeline history moves lower.                                                                                  |
| Ask Consera everywhere       | A global bottom-right assistant is available on every product surface. It can explain product features, launch the relevant guide, open the guide video, or ask project intelligence from Snowflake.          |
| Delete projects              | A deliberate, confirmed delete workflow removes project-owned content and derived intelligence atomically while preserving only a minimal deletion receipt and the shared public signal corpus.               |
| Show the workflow            | Every surface gets a compact, truthful workflow rail describing the actual Consera stages used on that page.                                                                                                  |
| IBM Bob inspiration          | Friendly explanations, bold hierarchy, pale periwinkle light surfaces, large low-fidelity workflow visuals, disciplined line icons, clear controls, and purposeful motion. Consera branding remains original. |
| Ask reliability              | Immediate progress feedback, a longer bounded Snowflake polling window, actionable inline errors, safe retry behavior, deterministic evidence fallback, and explicit source and limitation display.           |
| Fivefold limits              | Raise demonstration interaction capacity where it does not weaken security or spend controls. Do not multiply passkey attempts, document size, email volume, warehouse budgets, or the Cortex credit breaker. |

## Design direction

### Visual character

- Keep the Consera radar mark, cyan, mint, editorial type, and evidence-first tone.
- Add a light theme built from cool white and periwinkle layers rather than plain white cards.
- Use dark high-contrast moments selectively in light mode for the navigation shell and important
  evidence panels.
- Replace repeated card walls with a mix of large visual explanations, compact rails, data bands,
  and focused detail panels.
- Motion must communicate filtering, progress, expansion, or focus. Reduced-motion mode removes
  nonessential movement.

### Theme tokens

Components consume role-based tokens only:

```text
canvas
canvas-soft
surface
surface-raised
surface-soft
ink
ink-soft
muted
quiet
line
line-bright
accent-primary
accent-success
support-risk
support-watch
focus
shadow
```

Light and dark mode assign different values to the same roles. No component decides that a specific
dark hex value is always correct.

## Guidance architecture

### Guide registry

A typed local registry contains every page, feature, target anchor, short explanation, next action,
and optional video timestamp. It is product documentation, not a hard-coded intelligence answer.

### Three help levels

1. **Icon label:** A short tooltip for an unlabeled icon button. It works on hover and keyboard
   focus.
2. **Context card:** A visible or user-opened card that explains a task and links to the relevant
   action.
3. **Guided tour:** A dismissible 3 to 4 step dialog that moves between real page anchors.

Essential instructions never exist only inside a tooltip.

### Global assistant

The floating Ask Consera entry opens a side panel with two clear paths:

- **Using Consera:** deterministic answers from the guide registry, with links to a page, tutorial,
  or the guide video.
- **Project intelligence:** the existing Snowflake-backed cited Ask Consera flow.

The assistant must always disclose which path produced the answer.

## Surface changes

### Overview

Top order:

1. Value statement and health
2. Signal funnel visualization
3. AI budget and cost protection
4. Consequence mix and alert outcome
5. Highest current consequence
6. Pipeline activity

### Projects

- Add the page workflow rail.
- Add a tutorial card for creating and activating the first profile.
- Add a danger-zone delete action inside the project drawer.
- Require exact project-name confirmation and expected row version.
- Explain that shared Hacker News signals remain because other projects can reference them.

### Intelligence

- Separate the project and dependency selectors into clear field blocks.
- Add a focused-scan tutorial card and quota explanation.
- Keep Published consequence dossiers sticky on wide screens while source activity scrolls.
- Disable sticky behavior on narrow layouts.
- Add a scan workflow visualization with actual states.

### Alerts

- Add a qualification workflow: evidence, policy, dedupe, delivery.
- Keep suppression reasons visible.
- Add an infographic comparing sent, suppressed, queued, and failed outcomes.

### Ask Consera

- Keep a session-local list of root questions and responses.
- Allow each answer to start a nested follow-up.
- Include the parent answer context in a bounded follow-up question.
- Preserve citations and limitations per message.
- Show an immediate stage label after submit.
- Show a retry control only for retryable failures.
- Keep the same request idempotency key during a single safe retry.

## Ask reliability design

The current UI has one global answer slot and one global toast. A cold or delayed request can appear
inactive, then fail without enough context.

The repaired flow will:

1. Render the user message immediately.
2. Show `Connecting to Snowflake` immediately.
3. Progress to `Retrieving published dossiers` and `Preparing a cited answer` using honest
   time-based labels, not fabricated backend events.
4. Extend bounded SQL API statement-handle polling for Ask Consera.
5. Preserve the deterministic cited fallback when Cortex is unavailable or its budget is exhausted.
6. Show an inline error with a request identifier and safe next action.
7. Permit one safe retry only when the server classifies the failure as retryable.

## Project deletion contract

Deletion is not a browser-only removal. One allowlisted Snowflake procedure will:

1. Validate the project ID, current row version, exact confirmation name, and idempotency key.
2. Confirm the project still exists.
3. Identify the project-owned profiles, jobs, verdicts, alerts, evidence, actions, and requests.
4. Delete dependent project-owned records in a deterministic order inside one transaction.
5. Delete the project record last.
6. Retain one minimal deletion receipt containing hashes and row counts, not source content.
7. Leave shared Hacker News source records untouched.
8. Return the deleted project ID and sanitized counts.

The UI removes the project from the workspace only after Snowflake confirms the transaction.

## Demonstration capacity policy

The requested fivefold increase is applied to safe interactive capacity, not to every system guard.

| Boundary                       | Release policy                                                                                                                                                           | Reason                                                                             |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| Ask interactions               | Raise from 20 to 100 per day, with deterministic cited responses after the AI envelope is unavailable                                                                    | Makes judging fluid without increasing Cortex spend                                |
| Focused scan requests          | Raise admission from 3 to 15 per project per day, while retaining dedupe, bounded source size, AI credit breaker, weekly warehouse monitors, and one daily automatic run | Supports repeated demonstrations while keeping hard cost limits                    |
| Passkey attempts               | Keep current limit                                                                                                                                                       | Multiplying it weakens access protection                                           |
| README size                    | Keep 200 KB                                                                                                                                                              | It is an admission and prompt-size safety boundary                                 |
| Email sends                    | Keep 3 per project and 5 per account per day                                                                                                                             | Prevents notification floods                                                       |
| Cortex daily credits           | Allow 1.5 credits with an exact 0.3-credit onboarding reserve                                                                                                            | Supports judging while preventing chat and analysis from blocking project creation |
| Warehouse monitors             | Keep current weekly ceilings                                                                                                                                             | Directly protects the two-month judging runway                                     |
| Internal batch and job fan-out | Keep current bounded values                                                                                                                                              | Multiplying them creates burst cost and retry risk                                 |

## Commit sequence

1. `docs(product): plan mentor feedback release`
2. `feat(theme): add semantic light and dark modes`
3. `feat(guidance): add contextual tours and workflow rails`
4. `feat(overview): add consequence and budget visualizations`
5. `feat(intelligence): refine focused scan and sticky dossiers`
6. `feat(ask): add reliable nested cited conversations`
7. `feat(projects): add governed project deletion`
8. `chore(capacity): add cost-safe demo allowances`
9. `test(release): harden browser and Snowflake verification`
10. `docs(release): record mentor remediation evidence`

## Required acceptance tests

### Theme

- Light, dark, and system preferences survive navigation and reload.
- No flash of the wrong theme during initial load.
- All text, controls, charts, focus rings, overlays, and status colors meet contrast expectations.
- Both themes pass axe and visual regression at 390, 768, and 1440 CSS pixels.

### Guidance

- Tours are keyboard operable, dismissible, and never exceed four steps.
- Help controls work by click, keyboard focus, and touch.
- Each page has one compact workflow explanation.
- The global assistant opens from every product surface and links to the relevant guide target.

### Ask

- The interface reacts immediately after submission.
- A deterministic cited answer succeeds when AI budget is exhausted.
- Nested follow-ups remain attached to their parent answer.
- Retryable errors present a safe retry action.
- Non-retryable errors do not retry automatically.
- Cross-project access remains blocked.

### Delete

- Wrong project name fails without deleting rows.
- Stale expected version fails.
- Repeated idempotency key returns the stored result.
- Project-owned records are removed atomically.
- Shared signals remain.
- Workspace cache is invalidated only after success.

### Capacity and cost

- Ask daily capacity reports 100 while the AI ledger enforces 1.5 credits and preserves the
  0.3-credit onboarding reserve.
- Focused scans admit at most 15 per project per day and still deduplicate within 15 minutes.
- Security, email, AI, and warehouse breakers remain unchanged.

### Release

- Every repository gate passes with zero warnings.
- Chromium, axe, mobile, visual, authorization, idempotency, concurrency, and chaos suites pass.
- Live Snowflake smoke tests pass using the saved finalist key-pair identities.
- Deployment and production smoke tests occur only after the implementation and migration plan is
  reviewed.
