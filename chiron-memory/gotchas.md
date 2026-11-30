# gotcha

A non-obvious pitfall or trap, learned the hard way.

## Typing effect: clear it when a message stops being "fresh"
- **What:** A chat message animates "typing…" only while its id is in `freshMessageIds`. If the presenter clicks on before the delay ends, the effect must set typing to false when `animate` flips to false; otherwise the earlier message stays on "typing…" forever.
- **Why:** The timeout is cancelled by the effect cleanup on re-render.
- **Where:** `src/components/Chat.tsx`; regression test in `src/App.test.tsx`.
- **Learned:** 2026-11-30, found by fast-clicking in a headless browser.

## The first scene in the script defines START and reset
- **What:** Reset and a URL with no hash open the lowest-`order` scene. Tests that assume a specific first scene must set the hash (e.g. `#/placeholder-day-one/1`) instead of relying on START.
- **Why:** Adding `before-day-one` (order 10) moved the start and broke tests that assumed the Day-one placeholder came first.
- **Where:** `src/App.test.tsx`, `src/engine/engine.test.ts`.
- **Learned:** 2026-11-30.

## Two elements carry data-theme when a scene uses Themed
- **What:** The scene root (`SceneRenderer`) and every `Themed` wrapper both set `data-theme`. `querySelector('[data-theme]')` returns the scene's own look, not the inner product's. Select `.themed` to check a `Themed` part, such as the Slack window.
- **Why:** A test checking the Slack look got 'teams' from the outer scene root.
- **Where:** `src/components/SceneRenderer.tsx`, `src/components/Themed.tsx`, `src/scenes/teams-days-1-3/scene.test.tsx`.
- **Learned:** 2026-11-30.

## Bash heredocs with apostrophes in JSX/TS text fail on this machine
- **What:** Writing source files through a `cat <<'EOF'` heredoc in the Bash tool failed twice with "unexpected EOF while looking for matching `'`" when the content contained apostrophes in strings (e.g. `"I don't know"`). Nothing in the command ran. Use the Write tool for any new source file.
- **Why:** The shell wrapper re-parses the command, so the quoted heredoc does not protect the content.
- **Where:** Any agent session in this repo (Windows, Git Bash).
- **Learned:** 2026-11-30.

## Answer cards frozen at one moment go stale when the clock moves
- **What:** A card like `blocked-list` (`day`/`time` fixed in the card) or a `kb-answer` with `revisionIds` shows its moment, not the current one. If a later step moves the clock (`setClock`) while the card is still visible, the screen contradicts itself. Example: Day 3 still showing "3 people blocked right now". Hide the panel (e.g. `setExtra({ panel: undefined })`) or add a fresh answer.
- **Why:** Seen in the Chiron scene's Day-3 step during the browser check.
- **Where:** `src/scenes/chiron-vendor-view/scene.tsx` (day3 step). Applies to any scene that advances time after an answer.
- **Learned:** 2026-11-30.

## Timeline offsets: Day N ends at offset N, not N-1
- **What:** In `TimelineBar` (finale), offsets are in business days from the morning of Day 1. Day 1 morning = 0, the end of Day N = N. A request approved on Day 2 has `end: 2` and is filed with `start: dayFiled - 1 = 0`. Mixing "day number" with "offset" shifts bars by one day.
- **Why:** The "With Ariadne" bars must end exactly on the dataset approval day. The finish flag at offset 3 sits at the start of the Day 4 column, which reads as "end of Day 3".
- **Where:** `src/data/selectors.ts` (`ariadneTimeline`, `todayTimeline`), `src/scenes/impact-finale/Labyrinth.tsx`.
- **Learned:** 2026-11-30.
