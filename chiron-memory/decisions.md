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

## Request statuses come from the dataset clock, never set by hand in a scene
- **What:** Scenes move time with `setClock(day, time)`, which sets every status to `statusesAt(day, time)`. A request is `not_filed` before its `timeFiled`, then has its `statusByDay[day]` (the status from the START of that day), and is `escalated` from `escalation.time` on its escalation day. The stuck request is `stuck` on Day 2 morning, not `escalated`.
- **Why:** The scenes, the manager view, Slack and the later Chiron view must agree at every step. A test checks every Teams step against `statusesAt`, so a scene can't drift from the data.
- **Where:** `src/data/selectors.ts` (`statusAt`, `toMinutes`), `src/engine/helpers.ts` (`setClock`), `src/scenes/teams-days-1-3/`.
- **Learned:** 2026-11-30, Teams days 1–3 scene. This replaced end-of-day-only statuses, which could not show "reminder, then escalation" within Day 2.

## Knowledge-base edits are dataset revisions, carried by each answer
- **What:** An owner's edit is a `KB_REVISIONS` entry (doc, topic step, before/after, new review date). Steps and review dates are read through `topicSteps(topicId, revisionIds)` and `docLastReviewed(docId, revisionIds)`. A `kb-answer` card stores the `revisionIds` in force when it was sent, and the scene keeps the applied revisions in `state.extra.revisions`.
- **Why:** "Edit the document, and the next answer uses it right away" must show the old answer staying old, the new one new, and 'back' undoing the edit. The original dataset is never mutated, so earlier scenes (e.g. the Teams citation dated Dec 7) are unaffected.
- **Where:** `src/data/dataset.ts`, `src/data/selectors.ts`, `src/components/Kb.tsx`, `src/components/KbDocument.tsx`, `src/scenes/behind-the-scenes/`.
- **Learned:** 2026-11-30, Behind the scenes scene.

## Knowledge-base documents are rendered from the dataset, not stored as Markdown text
- **What:** `KbDocument` assembles each document's content from the dataset: `KB_TOPICS` steps, `REQUESTS` with that `kbDocId`, `HUMAN_STEPS`, `PRESTART_CHECKLIST`, approvers. Its header comes from `KB_DOCUMENTS`. To add content to a document, add data that cites its `docId`; don't write a body string.
- **Why:** The scene's claim is that the document, the pre-start email and the agent's answers come from one source. Rendering instead of copying makes that literally true and keeps the scenes consistent.
- **Where:** `src/components/KbDocument.tsx`.
- **Learned:** 2026-11-30, Behind the scenes scene.

## Milestones are derived from request statuses; the wave is extra dataset people
- **What:** The main new hire's request-tied milestones (`MILESTONES[].requestIds`, `rule`) are computed by `milestonesAt` from `statusesAt`. A milestone is "blocked" when it is the first unreached one waiting on a stuck or escalated request. The other wave hires (`WAVE`) have explicit milestone days and blocks. A test checks that the derived days equal `MILESTONES[].day`.
- **Why:** The Chiron view must match the Teams scene on every day without anyone keeping two copies in sync.
- **Side effect:** adding 4 new-hire people made the Artemis adoption counter read 5 of 5, because it counts new hires in the dataset.
- **Where:** `src/data/dataset.ts` (`MILESTONES`, `WAVE`, `CHIRON_SHARING`), `src/data/selectors.ts` (`milestonesAt`, `blockedAt`), `src/scenes/chiron-vendor-view/`.
- **Learned:** 2026-11-30, Chiron vendor view scene.

## The "today" timeline is derived from the dataset, not hand-drawn
- **What:** The finale's "today" timeline puts the same requests in sequence (`TODAY_STAGES` order), each lasting its typical wait mapped through `WAIT_DAYS` ('Same day' 0.5, '1 day' 1, '1–2 days' 1.5), for 7.5 business days in total, the pitch's midpoint. The "with the agent" timeline uses `approvalDay(request)` from the dataset clock.
- **Why:** The finale must use the same new hire's data the audience saw in Teams, and stay inside the pitch's 5–10 days. Changing a request's typical wait or approval day moves both timelines automatically, and tests enforce the 5–10 range and the Day-1 starts.
- **Where:** `src/data/dataset.ts`, `src/data/selectors.ts` (`todayTimeline`, `ariadneTimeline`, `approvalDay`), `src/scenes/impact-finale/`.
- **Learned:** 2026-11-30, Impact finale scene.
