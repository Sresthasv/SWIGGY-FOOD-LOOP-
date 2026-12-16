# FoodLoop architecture and design

## Approved direction
**Design movement:** Contemporary editorial sustainability, with tactile food photography and calm product storytelling.

**Core principles:** 1) Make the reuse loop understandable at a glance. 2) Keep food and return actions inviting, not guilt-driven. 3) State only what the initiative can promise; no fabricated data or integrations. 4) Make student onboarding one clear action.

**Color philosophy:** Forest green (#123F32) communicates care and trust; warm cream (#F7F4EA) makes the canvas feel human; white supports clarity; vivid orange (#F57927) adds Swiggy-inspired energy to actions.

**Layout paradigm:** An asymmetric editorial landing page with ample margins, image-led hero, offset callout cards, and a horizontal four-step journey that stacks cleanly on mobile.

**Signature elements:** Leaf-loop brand mark, numbered process tiles linked by a fine path, small orange capsule labels.

**Interaction philosophy:** Clear anchor navigation, subtle hover lift and in-view motion, accessible focus states, no simulated real-time service. All Get Started CTAs navigate to `/dashboard`.

**Animation:** Gentle entrance fade/translate on hero content and cards, understated hover movement; honor reduced-motion preferences.

**Typography:** Manrope for display and body, expressive heavy headline with compact line-height; controlled uppercase eyebrow labels.

**Brand essence:** A campus meal-reuse loop that rewards students and gives packaging another round. Personality: optimistic, practical, thoughtful.

**Brand voice:** Short, warm, action-oriented. Examples: “A better kind of takeout.” “Return it. Earn it. Repeat it.”

**Wordmark & logo:** A simple custom green loop made of leaf-shaped strokes, paired with the FoodLoop wordmark.

**Signature brand color:** Deep forest green.

## Architecture
- Vite + React + TypeScript, Tailwind CSS, `react-router-dom`, `lucide-react`.
- A shared responsive navigation/footer and modular section components on `/`.
- A direct `/dashboard` route with explicit preview status and no live data claims.
- Static image assets in `public/images`; native route manifest for `/` and `/dashboard`.
- No server, database, credentials, or third-party integration is needed for this presentation experience.
