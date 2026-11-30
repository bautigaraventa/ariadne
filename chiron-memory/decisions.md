# decision

A choice made and the reasoning behind it — the path taken over the alternatives.

## Reference screenshots never enter the repo or the build
- **What:** The "Hackathon" Drive screenshots live only in gitignored `reference-screenshots/`; `npm run check:screenshots` writes `src/theme/screenshot-status.json` + the guide table; a missing item makes its theme fall back to `neutral`. Identifiers seen in the screenshots are stored only as SHA-256 hashes (`scripts/denylist.sha256.json`) and scanned for in tests and in `dist/`.
- **Why:** They show real CVS people, ticket numbers and hosts; the hosted demo must never expose them, and nothing real may be copied into the demo. The CVS logo is redrawn as SVG for the same reason.
- **Where:** `scripts/check-screenshots.mjs`, `scripts/check-dist.mjs`, `scripts/denylist.mjs`, `src/theme/themes.ts`.
- **Learned:** 2026-11-30. The Drive folder listing is readable with a plain HTTP GET (file ids in `data-id` attributes; download via `uc?export=download&id=`).

## A multi-product moment is one scene with sub-views, not several scenes
- **What:** When one story beat spans products (e.g. webmail, then the Service Desk console), keep it as one scene: switch screens with `state.view` (`showView`) and give each part its look with `<Themed theme="…">`.
- **Why:** The day indicator and the jump list work per scene, and "Before day one" had to be a single jumpable scene with one day label. `Themed` keeps the neutral fallback for each product's look.
- **Where:** `src/scenes/before-day-one/scene.tsx` (views `inbox` → `email` → `desk`), `src/components/Themed.tsx`.
- **Learned:** 2026-11-30, Before day one scene.
