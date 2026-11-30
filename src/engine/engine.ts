/**
 * Pure step engine. No React, no side effects — easy to test.
 *
 * The script is an ordered list of scenes; each scene an ordered list of steps.
 * Position {scene, step} means "step `step` of scene `scene` has been applied".
 * The state at a position is ALWAYS recomputed from the scene's initial state
 * by applying steps 0..step in order. Because of that:
 *  - 'back' restores exactly the previous state (messages, statuses, day…);
 *  - jumping to a scene opens it with the state that scene declares;
 *  - reset leaves nothing behind.
 */
import type { DemoState, Position, Scene } from './types';

export const START: Position = { scene: 0, step: 0 };

export function validateScript(scenes: Scene[]): void {
  if (scenes.length === 0) throw new Error('Demo script has no scenes');
  const ids = new Set<string>();
  for (const s of scenes) {
    if (ids.has(s.id)) throw new Error(`Duplicate scene id "${s.id}"`);
    ids.add(s.id);
    if (s.steps.length === 0) throw new Error(`Scene "${s.id}" has no steps`);
    const stepIds = new Set<string>();
    for (const st of s.steps) {
      if (stepIds.has(st.id)) throw new Error(`Duplicate step id "${st.id}" in scene "${s.id}"`);
      stepIds.add(st.id);
    }
  }
}

export function computeState(scenes: Scene[], pos: Position): DemoState {
  const scene = scenes[pos.scene];
  let state = scene.initialState;
  for (let i = 0; i <= pos.step; i++) {
    const apply = scene.steps[i].apply;
    if (apply) state = apply(state);
  }
  return state;
}

export const isFirst = (pos: Position) => pos.scene === 0 && pos.step === 0;

export function isLast(scenes: Scene[], pos: Position) {
  return pos.scene === scenes.length - 1 && pos.step === scenes[pos.scene].steps.length - 1;
}

/** One step forward. On the very last step: unchanged. */
export function next(scenes: Scene[], pos: Position): Position {
  if (isLast(scenes, pos)) return pos;
  if (pos.step < scenes[pos.scene].steps.length - 1) return { scene: pos.scene, step: pos.step + 1 };
  return { scene: pos.scene + 1, step: 0 };
}

/** One step back. On the very first step: unchanged. */
export function back(scenes: Scene[], pos: Position): Position {
  if (isFirst(pos)) return pos;
  if (pos.step > 0) return { scene: pos.scene, step: pos.step - 1 };
  return { scene: pos.scene - 1, step: scenes[pos.scene - 1].steps.length - 1 };
}

/** First step of the scene with this id (unchanged position if the id is unknown). */
export function jump(scenes: Scene[], pos: Position, sceneId: string): Position {
  const i = scenes.findIndex((s) => s.id === sceneId);
  return i < 0 ? pos : { scene: i, step: 0 };
}

export const reset = (): Position => START;

/** Clamp an untrusted position (e.g. from the URL) into the script. */
export function clamp(scenes: Scene[], pos: Partial<Position>): Position {
  const scene = Math.min(Math.max(0, Math.floor(pos.scene ?? 0)), scenes.length - 1);
  const step = Math.min(Math.max(0, Math.floor(pos.step ?? 0)), scenes[scene].steps.length - 1);
  return Number.isFinite(scene) && Number.isFinite(step) ? { scene, step } : START;
}

/** Messages present in `after` but not in `before` — used for the typing effect. */
export function freshMessageIds(before: DemoState | undefined, after: DemoState): string[] {
  if (!before) return [];
  const seen = new Set(before.messages.map((m) => m.id));
  return after.messages.filter((m) => !seen.has(m.id)).map((m) => m.id);
}

/** Flat index (0-based) and total, for a "step 4 / 23" indicator. */
export function progress(scenes: Scene[], pos: Position) {
  let index = 0;
  for (let i = 0; i < pos.scene; i++) index += scenes[i].steps.length;
  const total = scenes.reduce((n, s) => n + s.steps.length, 0);
  return { index: index + pos.step, total };
}

export const samePos = (a: Position, b: Position) => a.scene === b.scene && a.step === b.step;
