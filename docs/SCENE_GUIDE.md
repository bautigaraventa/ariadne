# Scene guide: building a scene on the demo shell

The demo is a click-through player. The presenter presses **next**, and exactly one
step happens: a message appears, a status changes, the day clock moves, or the
screen switches. Every scene runs on the same shell and reads the same fictional
dataset, so names, numbers and statuses match from scene to scene.

You can build a scene **without touching the shell**. Add a folder, and it shows up.

---

## 1. Run it

```bash
npm install
npm run dev        # http://localhost:5173 (hot reload while building a scene)
npm test           # engine, dataset and UI tests
npm run build      # static site in dist/ (+ guard: no screenshots, no outside resources)
npm run preview    # serve dist/ at http://localhost:4173, works with no internet
```

**Hosting:** `dist/` is a plain static site with relative paths. Upload it to any static
host (GitHub Pages, Netlify, an S3 bucket, an internal web server). The laptop and the
hosted link serve the same files, so both show the same demo. Nothing is loaded from
outside: no fonts, no CDNs, no APIs.

## 2. Presenting

| Action | On screen | Keyboard / clicker |
|---|---|---|
| Next step | **Next →** | → · Space · PageDown · Enter · ↓ |
| Back one step | **← Back** | ← · PageUp · Backspace · ↑ |
| Jump to a scene | scene drop-down | — |
| Reset to the very beginning | **⟲ Reset** | R · Home |
| Hide / show the controls | **Hide** | H |
| Presenter view (speaker notes) | **Presenter view** | P |

- **Recording:** open `…/?clean` (controls start hidden) or press **H**. The presented
  window then shows only the 1920×1080 stage: no controls, notes or debug elements.
  Record a 1920×1080 browser window in full screen (F11).
- **Presenter view:** a second window that shows the current step's talking point and
  pitch figure, the next step, a live preview and the controls. It stays in sync with
  the presented window (same browser, same machine). **Speaker notes are never rendered
  in the presented window.**
- The stage is always 1920×1080, scaled to fit the window, so a laptop screen and a
  recording show the same layout.
- The URL keeps your place (`#/<scene-id>/<step>`), so a reload doesn't lose it.

## 3. How a scene is declared

Create `src/scenes/<your-scene-id>/scene.tsx` that default-exports a `Scene`.
The registry (`src/scenes/index.ts`) picks up every `src/scenes/*/scene.tsx`
automatically and sorts scenes by `order`. Folders starting with `_` are ignored, so
use them for helpers shared by several scenes.

A complete two-step scene:

```tsx
// src/scenes/my-scene/scene.tsx
import { ChatThread } from '../../components/Chat';
import { NEW_HIRE, PITCH } from '../../data/dataset';
import { getManager } from '../../data/selectors';
import { all, initialState, say, setDay } from '../../engine/helpers';
import type { Scene, SceneViewProps } from '../../engine/types';

function View({ state, freshMessageIds }: SceneViewProps) {
  return (
    <div style={{ padding: 40 }}>
      <ChatThread messages={state.messages} freshIds={freshMessageIds}
                  statuses={state.requestStatuses} selfId={getManager().id} />
    </div>
  );
}

const scene: Scene = {
  id: 'my-scene',                 // unique, URL-safe
  title: 'Manager view',          // shown in the jump drop-down
  order: 25,                      // position in the script
  theme: 'teams',                 // look; falls back to 'neutral' if its screenshot is missing
  initialState: initialState(2),  // Day 2, request statuses as the dataset says for Day 2
  steps: [
    {
      id: 'ask',
      label: 'Manager asks for status',
      notes: { talkingPoint: 'Managers stop asking around.' },
      apply: say('ask', getManager().id, `How is ${NEW_HIRE.name} doing?`),
    },
    {
      id: 'answer',
      label: 'Agent answers',
      notes: { talkingPoint: 'One place for every request.', figure: `${PITCH.blockedDaysWithAriadne} days` },
      apply: all(setDay(3), say('answer', 'agent', 'Fully set up.')),
    },
  ],
  View,
};
export default scene;
```

That's all. No change to the shell, the registry or the controls.

### Rules

1. **Steps are pure.** `apply(state) => newState` must not mutate `state`, use timers,
   read the clock, or depend on anything except its input and the dataset. The engine
   recomputes the state at any position by applying steps 0..n to the scene's
   `initialState`. That is what makes **back exact**, **jump** consistent and
   **reset** clean. A step without `apply` changes nothing visible, so use that only
   for a scene's first step.
2. **One `next` = one visible change.** If a step changes nothing on screen, merge it
   with the next one. A test checks this for every scene.
3. **`initialState` is what a jump shows.** Set the day and data your scene expects
   when someone jumps straight into it (e.g. `initialState(2)` for a Day 2 scene).
4. **Every step has notes:** `talkingPoint` (what to say) and, where relevant,
   `figure` (the pitch number to mention, taken from `PITCH`). Notes appear only in
   the presenter view.
5. **Message ids are unique within a scene.** New agent messages get the "typing…"
   effect automatically when the presenter moves forward, never when moving back or
   jumping.
6. **No on-screen "demo" or "fictional data" label**, anywhere.

### State (`DemoState`)

| Field | Meaning | Helpers (`src/engine/helpers.ts`) |
|---|---|---|
| `day` | 0 = Before day one, 1–3 = Day 1–3; drives the day clock | `setDay(day, time?)`: also moves every request to its dataset status for that day |
| `time` | optional time under the day, e.g. `'9:06 AM'` | `setClock(day, time)`: **preferred**, moves day + time and recomputes every request status from the dataset for that moment · `setTime(t)` |
| `view` | your scene's sub-screen name, for scenes that switch screens | `showView('inbox')` |
| `messages` | chat messages (`from` = person id or `'agent'`, optional `card`, optional `thread` for scenes with several chats) | `say(id, from, text, card?, thread?)` |
| `requestStatuses` | request id → status | `setStatuses({...})`, `setAllStatuses(s)` |
| `extra` | anything else your scene needs (open panels, highlights…); keep it serialisable | `setExtra({...})` |

Combine updates with `all(a, b, c)`.

### Shared building blocks (`src/components/`)

- `ChatThread`: chat with typing effect and cards (`requests`, `actions`, `note`).
- `RequestList`: request table; approver, system and wait are always resolved from the dataset.
- `StatusChip`, `Avatar` (initials, no photos), `AgentMark` (the agent's logo), `CvsLogo`.
- `frames/TeamsFrame`: a Teams-like client (rail, chat list, 1:1 chat, side panel); `viewerId` switches whose Teams it is (e.g. the manager).
- `frames/SlackFrame`: a Slack-like client with a DM to the agent app (`slack` look).
- `Onboarding`: `ChecklistPanel` (progress plus "Fully set up"), `ChecklistCard`, `FiledCards`, `InstructionsCard`, `StatusTable`. In chat, use the cards `checklist`, `filed`, `instructions`, `status-table`, and `kb-answer` with `flaggable: true` for a "flag as wrong/outdated" control.
- `Kb`: `TopicSteps` (a topic's steps), `KbSource` (doc path, owner, last reviewed) and `KbAnswer`. In chat, use the card `{ kind: 'kb-answer', topicId }`.
- `KbDocument`: a knowledge-base document (front-matter header and content), assembled from the topics, requests, human steps and checklist that cite it; it can show one revision as a diff. Cards `stale-reminder` and `gap-report`.
- `Themed`: give part of a scene another look (e.g. webmail, then a Service Desk console). It falls back to neutral like scene themes do.
- The day clock (`DayBand`) is drawn by the shell above every scene. Set
  `showDayIndicator: false` on a scene to hide it (e.g. a title card).

## 4. Reading the shared dataset

`src/data/dataset.ts` is the **only** source of names, numbers and statuses.
Read it through `src/data/selectors.ts` and never copy values into a scene.

| Export | Contents |
|---|---|
| `NEW_HIRE` | Maria Sosa, QA Engineer, team, start date, vendor, manager / vendor-manager ids |
| `PEOPLE` | manager, Taller vendor manager, approvers, knowledge-base owners (all fictional) |
| `REQUESTS` | fake ID, title, type, generic system, approver id, typical wait, day filed, status per day, escalation |
| `KB_DOCUMENTS` | knowledge-base documents: path, topic, owner, last reviewed, applies to |
| `MILESTONES` | onboarding milestones by day (the only data the Chiron view would receive) |
| `PITCH` | figures from the pitch for notes and the finale |
| `DAY_LABELS`, `STATUS_LABELS`, `REQUEST_SYSTEMS` | display labels |
| `CONTACTS` | onboarding sender, Service Desk phone (fictional 555-01xx), generic console name |
| `KB_TOPICS` | troubleshooting answers (problem + steps + source doc). **Write steps once here**; every screen renders them with `TopicSteps` / the `kb-answer` card, so checklist and agent never contradict each other |
| `PRESTART_CHECKLIST` | the pre-start checklist sections, with inline topic references |
| `FILED_TIME`, request `timeFiled` / `reminder` / `escalation.time` | when the agent files everything on Day 1, reminds the approver and escalates (Day 2) |
| `HUMAN_STEPS` | steps that still need a human: form, where, what to write, approver, typical wait |
| `OUT_OF_SCOPE` | a question the knowledge base does not cover, with the contact to name |
| `DEMO_TODAY`, `REVIEW_REMINDER_DAYS` | the demo's "today" (Day 3) for review-age maths, and the 90-day review rule |
| `KB_REVISIONS` | owner edits to a document (one fact changed, new review date). Answers carry the revisions in force when they were given (`kb-answer` `revisionIds`) |
| `KNOWLEDGE_GAPS` | this week's unanswered questions with their owners (includes `OUT_OF_SCOPE.question`) |
| `MILESTONES` | onboarding milestones. Request-tied ones (`requestIds`, `rule`) are **derived** from request statuses, so they always match the Teams scene |
| `WAVE`, `CHIRON_SHARING` | the Taller wave seen in the optional Chiron view (5 new hires: Maria plus 4 with explicit milestone days and blocks), and exactly what is shared (name or ID, milestone, date) |
| `WAIT_DAYS`, `TODAY_STAGES` | the "today" comparison: requests discovered one after another, in the pitch's stage order, each taking its typical wait (7.5 business days in total) |
| `PITCH_SOURCES`, `PILOT` | where each pitch figure comes from (for speaker notes), and the 60-day pilot with its four success criteria |
| `ARTEMIS` | the fictional Artemis listing and neighbouring assets |
| `SERVICE_DESK_CALL` | the call shown in the Service Desk assist moment (fake ID, caller, analyst, topic) |

Selectors: `statusAt(request, day, time?)` / `statusesAt(day, time?)` (the status at a moment: not filed before its filing time, escalated from its escalation time; this is what `setClock` uses), `getHumanStep`, `getPerson`, `getRequest`, `getApprover`, `getKbDoc`, `getManager`,
`getVendorManager`, `getKbTopic`, `statusOn(request, day)`, `statusesOnDay(day)`,
`milestonesReachedBy(day)`, `stuckRequests()`, `dateOfDay(day)`, `formatLongDate`, `formatDocDate`, `topicSteps(topicId, revisionIds?)`, `docLastReviewed(docId, revisionIds?)`, `daysSince(iso)`, `staleDocs()`, `artemisAdoption()`, `approvalDay(request)`, `todayTimeline()`, `ariadneTimeline()`, `milestonesAt(personId, day, time?)` (reached / pending / blocked + day), `blockedAt(day, time?)`.

**Non-person chat senders:** `'agent'` (the onboarding agent, name from `BRAND`) and `'chiron'` (the Chiron agent, optional view). Both get the typing effect.

**Contact details:** every email address uses a reserved `.example` domain and every phone
number is in the fictional 555-01xx range. A test enforces both across `src/` and `docs/`.

**The story the data tells:** all 8 standard requests are filed on Day 1 at 9:06 AM, after
Maria confirms. On Day 2, 6 are done, one is waiting for approval, and the test-environment
request is stuck: reminder at 9:30 AM, escalation at 2:00 PM. On Day 3 everything is done and Maria is fully set up. Change an
approver (or anything else) in `dataset.ts` and every screen follows. A test keeps
the story consistent.

**The agent's name** lives only in `src/config/brand.ts` (`BRAND.agentName`), because
the name has not been cleared yet. Never type it into a scene.

**No real data:** never copy a person's name, email, ticket number, URL or system
identifier from a screenshot. A test scans the whole repository (and the build scans
`dist/`) for the identifiers seen in the screenshot set, which are stored only as hashes
in `scripts/denylist.sha256.json`.

## 5. Looks and the reference screenshots

Each scene sets `theme`: `cvs`, `teams`, `email`, `slack`, `servicedesk`, `docs`,
`artemis`, `chiron` or `neutral`. Colours and fonts are CSS variables in
`src/theme/themes.css` (system fonts only, for offline use). Use `var(--accent)`,
`var(--surface)` and so on in your scene's CSS.

The screenshots are a **style reference only**. They are never committed, never
imported by the app and never published:

1. Download the "Hackathon" folder into `reference-screenshots/` (gitignored).
2. Run `npm run check:screenshots`. It checks the folder against the eight items,
   writes `src/theme/screenshot-status.json`, and rewrites the table below.
3. A theme whose item is **missing** renders in the **neutral look**, with no error.
   The table lists which screens still lack their screenshot.

`npm run build` fails if any reference screenshot (by name or content) ends up in `dist/`.

### Screenshot set

Source: [Google Drive "Hackathon" folder](https://drive.google.com/drive/folders/1keqFA2e_-hFjwgf4A9T70zobcRFO6--V?usp=sharing)

<!-- screenshot-table:start -->
_Checked on 2026-11-30 against the "Hackathon" folder by `npm run check:screenshots`._

| # | Item | File(s) in "Hackathon" | Status | Notes |
|---|---|---|---|---|
| 1 | CVS brand: logo, colour palette and typography | `01-cvs-logo.png` | ⚠️ partial | Logo only — no palette or typography page. Palette taken from the logo red and the Artemis screenshots; typography uses a system sans-serif. |
| 2 | CVS employee email inbox and one open email | `02-cvs-email.png` | ⚠️ partial | Shows a CVS welcome email opened in the recipient's external webmail, not a CVS inbox. Used for the email layout only. |
| 3 | Microsoft Teams at CVS: 1:1 chat with an app/bot, incl. a card | `03-cvs-teams.png` | ✅ present | — |
| 4 | Slack: a direct message with an app | `04-cvs-slack.png` | ⚠️ partial | Shows a CVS workspace channel, not a DM with an app. Workspace chrome and colours are usable; the DM layout is inferred. |
| 5 | CVS Service Desk agent's ticket or call screen | `05-cvs-service-desk.png` | ⚠️ partial | Shows the employee's own ticket view in the self-service portal, not the Service Desk agent's screen. |
| 6 | Where CVS teams keep documents (repository or document site) | `06-cvs-confluence-docs.png` | ✅ present | — |
| 7 | Artemis: catalog listing page and one asset detail page | `07-cvs-artemis-asset-detail.png`, `07-cvs-artemis-catalog.png` | ✅ present | — |
| 8 | Chiron: main navigation, a list/dashboard page and its agent chat panel | `08-cvs-chiron.png` | ⚠️ partial | Navigation and board page present; the agent chat panel is not shown (only its launcher button). |

**Screens still lacking their screenshot:** none — every item has at least one file. Partial items are styled from what the file shows.
<!-- screenshot-table:end -->

## 6. The script

| Order | Scene id | Steps | Look |
|---|---|---|---|
| 10 | `before-day-one` | 7 | webmail, then Service Desk console |
| 20 | `teams-days-1-3` | 18 | Teams (manager view, one Slack step) |
| 30 | `behind-the-scenes` | 9 | document site, Teams, Artemis |
| 40 | `chiron-vendor-view` | 7 | optional add-on: Chiron (skip it with the jump control) |
| 50 | `impact-finale` | 10 | CVS (day clock hidden) |

To add a scene between two of these, pick an `order` in the gap (e.g. 25).
