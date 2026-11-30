# convention

A rule the codebase follows — naming, patterns, and where things live.

## One fictional dataset, one brand constant
- **What:** Every name, request, status, KB doc, milestone and pitch figure comes from `src/data/dataset.ts` via `src/data/selectors.ts`; the agent name only from `BRAND.agentName` in `src/config/brand.ts`.
- **Why:** Scenes must agree on screen; "Ariadne" is not cleared at CVS yet and must be renamable in one place.
- **Where:** `src/data/`, `src/config/brand.ts`; consistency enforced by `src/data/dataset.test.ts`.
- **Learned:** 2026-11-30.

## Troubleshooting steps live once, in KB_TOPICS
- **What:** Any "how to fix X" content (pre-start checklist, the agent's answers in Teams, Slack or Service Desk assist) renders `KB_TOPICS[...].steps` through `TopicSteps` or the `kb-answer` chat card, always with `KbSource` (path, owner, last reviewed).
- **Why:** The pitch promises the checklist and the agent never contradict each other because they share one source; one copy in the dataset makes that true on screen, and a test compares them.
- **Where:** `src/data/dataset.ts` (KB_TOPICS, PRESTART_CHECKLIST), `src/components/Kb.tsx`, `src/scenes/before-day-one/`.
- **Learned:** 2026-11-30, Before day one scene.

## Fictional contact details only
- **What:** Email addresses use reserved `.example` domains; phone numbers use the 555-01xx range; Service Desk tooling is called "Service Desk console". Enforced by tests in `src/data/dataset.test.ts` over `src/` and `docs/`.
- **Why:** No real CVS email, phone or system name may appear in the demo.
- **Where:** `CONTACTS` and `Person.email` in `src/data/dataset.ts`.
- **Learned:** 2026-11-30.
