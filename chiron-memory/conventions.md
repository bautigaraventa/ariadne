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

## Several chats in one scene: use message threads
- **What:** Give messages a `thread` (`say(..., card, 'manager')`) and filter by thread in the view. Default thread is `main`. Switch the visible chat with `showView`.
- **Why:** One linear message list keeps back/jump exact, while the new hire's Teams, the manager's Teams and Slack each show only their own conversation.
- **Where:** `src/engine/types.ts` (`ChatMessage.thread`), `src/scenes/teams-days-1-3/scene.tsx`.
- **Learned:** 2026-11-30.

## The demo's "today" is DEMO_TODAY (= Day 3)
- **What:** Age calculations (90-day review reminders, "N days ago") use `daysSince(iso)` against `DEMO_TODAY` ('2027-01-13', Day 3 of the story). Never use the real clock.
- **Why:** The demo must look the same on any date it is presented. The stale-topic reminder (contacts-and-approvers.md, reviewed 2026-09-30 → 105 days) depends on it.
- **Where:** `src/data/dataset.ts` (`DEMO_TODAY`, `REVIEW_REMINDER_DAYS`), `src/data/selectors.ts` (`daysSince`, `staleDocs`).
- **Learned:** 2026-11-30.

## Chiron screens show shared fields only
- **What:** Anything rendered in the Chiron view may only use the fields in `CHIRON_SHARING.fields`: new hire name or pseudonymous `shareId`, milestone (reached, pending or blocked), date. No request IDs or titles, no system names, no knowledge content, no approver names. A blocked state travels as part of the milestone field. A test scans every Chiron step for forbidden values, and the "What's shared" panel is rendered from the same list.
- **Why:** Proposal 2's promise to CVS is that only milestones leave CVS.
- **Where:** `src/scenes/chiron-vendor-view/` and its test.
- **Learned:** 2026-11-30.

## Hours first; dollars only as "Example at $60/h"
- **What:** On screen, impact figures are in hours (and full-time people). Dollar amounts appear only in small labels that read "Example at $60/h: …". No `[RATE]` placeholder is shown. Speaker notes point to `PITCH_SOURCES` for every number.
- **Why:** The CVS audience cares about hours, and Taller hasn't decided whether to keep the $60/h example (internal note). A test checks that every dollar figure sits inside an "Example at $60/h" label.
- **Where:** `src/scenes/impact-finale/scene.tsx`, `PITCH` and `PITCH_SOURCES` in `src/data/dataset.ts`.
- **Learned:** 2026-11-30.
