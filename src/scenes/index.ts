/**
 * The demo script. Scenes are discovered automatically: any folder in
 * src/scenes/ with a `scene.tsx` that default-exports a Scene is included,
 * ordered by its `order` field. Adding a scene needs no change to the shell.
 * Folders starting with "_" are ignored (shared scene helpers live there).
 */
import { validateScript } from '../engine/engine';
import type { Scene } from '../engine/types';

const modules = import.meta.glob<{ default: Scene }>('./[!_]*/scene.tsx', { eager: true });

export const SCENES: Scene[] = Object.values(modules)
  .map((m) => m.default)
  .sort((a, b) => a.order - b.order);

validateScript(SCENES);
