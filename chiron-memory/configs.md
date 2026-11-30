# config

Setup and configuration — env vars, flags, how to run the project.

## Running and hosting the demo
- **What:** `npm run dev` (5173), `npm test`, `npm run build` (static `dist/` with relative paths + guard), `npm run preview` (4173, works offline). `?clean` starts with controls hidden; `?presenter` is the notes window; `#/<scene-id>/<step>` deep-links.
- **Why:** The same static files serve the laptop and the hosted link; nothing loads from outside.
- **Where:** `package.json`, `vite.config.ts`, `docs/SCENE_GUIDE.md`.
- **Learned:** 2026-11-30.
