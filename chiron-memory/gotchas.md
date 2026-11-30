# gotcha

A non-obvious pitfall or trap, learned the hard way.

## Typing effect: clear it when a message stops being "fresh"
- **What:** A chat message animates "typing…" only while its id is in `freshMessageIds`. If the presenter clicks on before the delay ends, the effect must set typing to false when `animate` flips to false; otherwise the earlier message stays on "typing…" forever.
- **Why:** The timeout is cancelled by the effect cleanup on re-render.
- **Where:** `src/components/Chat.tsx`; regression test in `src/App.test.tsx`.
- **Learned:** 2026-11-30, found by fast-clicking in a headless browser.
