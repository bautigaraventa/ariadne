/**
 * React glue around the pure engine: current position, navigation actions,
 * URL hash (so a reload keeps the place), and sync between the presented
 * window and the presenter window (BroadcastChannel — same machine, no network).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as E from './engine';
import type { Position, Scene } from './types';

export type NavKind = 'next' | 'back' | 'reset' | 'jump' | 'remote';

export interface DemoNav {
  pos: Position;
  /** Message ids to animate (only after a forward 'next'). */
  fresh: string[];
}

const CHANNEL = 'ariadne-demo-nav';

export function positionFromHash(scenes: Scene[], hash: string): Position {
  const m = /^#\/?([^/]+)(?:\/(\d+))?/.exec(hash);
  if (!m) return E.START;
  const scene = scenes.findIndex((s) => s.id === decodeURIComponent(m[1]));
  if (scene < 0) return E.START;
  return E.clamp(scenes, { scene, step: m[2] ? Number(m[2]) - 1 : 0 });
}

export const hashFor = (scenes: Scene[], pos: Position) =>
  `#/${encodeURIComponent(scenes[pos.scene].id)}/${pos.step + 1}`;

export function useDemo(scenes: Scene[]) {
  const [nav, setNav] = useState<DemoNav>(() => ({
    pos: positionFromHash(scenes, window.location.hash),
    fresh: [],
  }));
  const channel = useRef<BroadcastChannel | null>(null);

  // Sync with the other window (presenter <-> presented).
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const ch = new BroadcastChannel(CHANNEL);
    channel.current = ch;
    ch.onmessage = (e: MessageEvent) => {
      const data = e.data as { type: string; nav?: DemoNav };
      if (data.type === 'nav' && data.nav) {
        const pos = E.clamp(scenes, data.nav.pos);
        setNav((cur) => (E.samePos(cur.pos, pos) ? cur : { pos, fresh: data.nav!.fresh }));
      } else if (data.type === 'hello') {
        // A new window asks where we are; answer with the current position.
        setNav((cur) => {
          ch.postMessage({ type: 'nav', nav: { pos: cur.pos, fresh: [] } });
          return cur;
        });
      }
    };
    ch.postMessage({ type: 'hello' });
    return () => {
      ch.close();
      channel.current = null;
    };
  }, [scenes]);

  // A hand-edited URL (#/<scene>/<step>) moves the demo there.
  useEffect(() => {
    const onHash = () => {
      const pos = positionFromHash(scenes, window.location.hash);
      setNav((cur) => (E.samePos(cur.pos, pos) ? cur : { pos, fresh: [] }));
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [scenes]);

  // Keep the URL hash in step (replaceState: no history spam, no reload).
  useEffect(() => {
    const h = hashFor(scenes, nav.pos);
    if (window.location.hash !== h) window.history.replaceState(null, '', h);
  }, [scenes, nav.pos]);

  const go = useCallback(
    (kind: Exclude<NavKind, 'remote'>, sceneId?: string) => {
      setNav((cur) => {
        let pos: Position;
        if (kind === 'next') pos = E.next(scenes, cur.pos);
        else if (kind === 'back') pos = E.back(scenes, cur.pos);
        else if (kind === 'reset') pos = E.reset();
        else pos = E.jump(scenes, cur.pos, sceneId ?? '');
        if (E.samePos(pos, cur.pos) && kind !== 'reset') return cur;
        const fresh =
          kind === 'next'
            ? E.freshMessageIds(E.computeState(scenes, cur.pos), E.computeState(scenes, pos))
            : [];
        const out = { pos, fresh };
        channel.current?.postMessage({ type: 'nav', nav: out });
        return out;
      });
    },
    [scenes],
  );

  const state = useMemo(() => E.computeState(scenes, nav.pos), [scenes, nav.pos]);
  const scene = scenes[nav.pos.scene];
  const step = scene.steps[nav.pos.step];
  const nextPos = E.next(scenes, nav.pos);

  return {
    scenes,
    pos: nav.pos,
    fresh: nav.fresh,
    state,
    scene,
    step,
    nextStep: E.samePos(nextPos, nav.pos) ? undefined : { scene: scenes[nextPos.scene], step: scenes[nextPos.scene].steps[nextPos.step] },
    progress: E.progress(scenes, nav.pos),
    atStart: E.isFirst(nav.pos),
    atEnd: E.isLast(scenes, nav.pos),
    next: () => go('next'),
    back: () => go('back'),
    reset: () => go('reset'),
    jump: (sceneId: string) => go('jump', sceneId),
  };
}

export type Demo = ReturnType<typeof useDemo>;

/**
 * Keyboard shortcuts. Presentation clickers send PageDown/PageUp (some send
 * arrows or B/period), so all of those are covered.
 */
export function useKeyboard(handlers: {
  next: () => void;
  back: () => void;
  reset: () => void;
  toggleControls?: () => void;
  openPresenter?: () => void;
}) {
  const ref = useRef(handlers);
  ref.current = handlers;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      // A focused button already turns Space/Enter into a click — don't double-step.
      if (t?.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return;
      const h = ref.current;
      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
        case 'PageDown':
        case ' ':
        case 'Enter':
          h.next();
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
        case 'PageUp':
        case 'Backspace':
          h.back();
          break;
        case 'r':
        case 'R':
        case 'Home':
          h.reset();
          break;
        case 'h':
        case 'H':
          if (!h.toggleControls) return;
          h.toggleControls();
          break;
        case 'p':
        case 'P':
          if (!h.openPresenter) return;
          h.openPresenter();
          break;
        default:
          return;
      }
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}
