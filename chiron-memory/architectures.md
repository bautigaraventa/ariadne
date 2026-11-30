# architecture

How the system is put together — layers, boundaries, and how data flows.

## Demo shell: state is recomputed from the scene start, never mutated
- **What:** The demo is an ordered list of scenes (auto-discovered from `src/scenes/*/scene.tsx`, sorted by `order`), each with ordered pure steps `apply(state) => state`. The state at a position is always `initialState` + steps 0..n; navigation only changes the position.
- **Why:** Makes 'back' restore exactly what was shown (messages, statuses, day clock), makes jump/reset trivial and keeps the presenter + presented windows in sync by sending only a position.
- **Where:** `src/engine/engine.ts`, `src/engine/useDemo.ts`, `src/scenes/index.ts`, guide in `docs/SCENE_GUIDE.md`.
- **Learned:** 2026-11-30, demo shell work order.
