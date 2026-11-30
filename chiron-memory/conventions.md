# convention

A rule the codebase follows — naming, patterns, and where things live.

## One fictional dataset, one brand constant
- **What:** Every name, request, status, KB doc, milestone and pitch figure comes from `src/data/dataset.ts` via `src/data/selectors.ts`; the agent name only from `BRAND.agentName` in `src/config/brand.ts`.
- **Why:** Scenes must agree on screen; "Ariadne" is not cleared at CVS yet and must be renamable in one place.
- **Where:** `src/data/`, `src/config/brand.ts`; consistency enforced by `src/data/dataset.test.ts`.
- **Learned:** 2026-11-30.
