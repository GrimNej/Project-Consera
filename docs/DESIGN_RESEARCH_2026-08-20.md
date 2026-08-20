# Consera Product Experience Research

Date: 2026-08-20

## Direction

Consera should not copy another product. It should combine its existing radar identity with the
strongest interaction principles found in current enterprise products and design systems.

The selected direction is **Guided Signal Studio**:

- Consera remains evidence-first, restrained, and technical.
- The dark theme remains cinematic and focused.
- The light theme uses cool white and pale periwinkle layers inspired by IBM Bob, with dark ink and
  controlled cyan and mint accents.
- Large low-fidelity workflow visuals explain complex behavior without placing a screenshot inside
  the product.
- Guidance appears at the point of need and always provides a next action.
- Charts remain compact, labeled, and available as text so visualization never hides meaning.

## References and accepted lessons

### 1. IBM Bob product site

Source: https://bob.ibm.com/

Accepted:

- Friendly, direct explanations paired with large product visuals.
- Pale periwinkle sections that make a light interface feel branded rather than sterile.
- Bold black typography, thin line icons, generous whitespace, and large rounded visual frames.
- Alternating copy and visual rhythm.

Rejected:

- A mascot-led identity. Consera already has a meaningful radar mark.
- Marketing-page scale inside dense operational screens.

### 2. IBM Bob documentation and quickstart

Sources:

- https://bob.ibm.com/docs/ide
- https://bob.ibm.com/docs/ide/getting-started/quickstart

Accepted:

- Teach one concrete action at a time.
- Explain the purpose before the procedure.
- Keep beginner guidance close to the control being described.

### 3. IBM Carbon color system

Sources:

- https://preview.carbondesignsystem.com/building-blocks/foundations/color/overview
- https://carbondesignsystem.com/elements/color/usage/

Accepted:

- Role-based theme tokens instead of component-specific hex values.
- Alternating neutral layers create depth differently in light and dark themes.
- Accent colors are purposeful and sparse.
- Small inverse surfaces can remain high contrast in both modes.

### 4. Atlassian first impressions and spotlight onboarding

Source: https://atlassian.design/patterns/first-impressions/

Accepted:

- One spotlight at a time.
- A maximum of 3 to 4 steps.
- Every tour is dismissible.
- Copy explains the benefit and next action, not merely the control name.
- Low-fidelity UI illustrations are better than screenshots inside onboarding.

### 5. GitHub Primer tooltip and navigation guidance

Sources:

- https://primer.style/product/components/tooltip/guidelines/
- https://primer.style/product/ui-patterns/navigation/

Accepted:

- Tooltips label icon-only controls and contain only nonessential text.
- Rich help belongs in a dialog, disclosure, or persistent card.
- Navigation always uses visible labels, with icons as support.
- Help must work by keyboard and touch, not hover alone.

### 6. Intercom Copilot

Source: https://www.intercom.com/help/en/articles/8587194-how-to-use-copilot

Accepted:

- A contextual assistant can open from multiple product locations.
- Follow-up questions retain the parent conversation context.
- Sources remain visible beside the answer and can be inspected.
- Selecting or focusing existing content is a strong entry point for a follow-up.

### 7. Linear

Sources:

- https://linear.app/learn/intro-to-linear
- https://linear.app/docs/peek

Accepted:

- Fast contextual preview instead of unnecessary page navigation.
- Commands and actions prioritize the current context.
- Information density can remain high when hierarchy and keyboard behavior are clear.

### 8. Vercel Geist

Sources:

- https://vercel.com/geist/colors
- https://vercel.com/geist/stack

Accepted:

- Separate background, component, border, interaction, and text scales.
- Use neutral structure with a single dominant action accent.
- Use concise badges for scannable metadata and never rely on color alone.

### 9. Shopify Polaris empty states

Source: https://shopify.dev/docs/api/app-home/patterns/compositions/empty-state

Accepted:

- Empty states orient the user and provide one clear primary action.
- The copy explains both the benefit and the steps needed to begin.
- Empty screens should never make a new user feel that the product is broken.

### 10. Observable dashboards

Source: https://observablehq.com/documentation/canvases/dashboards

Accepted:

- Use a clear grid with purpose-specific visual modules.
- Remove editing chrome from stakeholder-facing views.
- Keep each chart responsible for one question.

## Consera-specific application

| Product need     | Applied pattern                                                  |
| ---------------- | ---------------------------------------------------------------- |
| Light mode       | Carbon role-based layers plus IBM Bob periwinkle visual surfaces |
| Page guidance    | Atlassian short spotlights plus IBM Bob tutorial sequencing      |
| Feature help     | Primer icon labels and accessible disclosures                    |
| Global assistant | Intercom contextual panel with cited follow-ups                  |
| Dossier browsing | Linear-style contextual detail without navigation loss           |
| Infographics     | Observable single-question modules with textual equivalents      |
| Empty states     | Shopify orientation, benefit, and one primary action             |
| Status language  | Vercel concise badges with icon and text, never color alone      |

## Anti-patterns to avoid

- Tooltips containing paragraphs or essential instructions.
- Automatically opening several onboarding messages.
- Decorative charts that do not answer a question.
- A bright white background with neon text.
- Copying IBM Bob branding, mascot, or exact layouts.
- Generic gradient cards, excessive glass effects, or repeated equal-sized card grids.
- Calling deterministic workflow stages autonomous agents.
- Claiming live backend events that the browser cannot actually observe.
