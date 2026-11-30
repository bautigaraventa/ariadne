import { describe, expect, it } from 'vitest';
import { SCENES } from '../scenes';
import * as E from './engine';
import { initialState, say, setDay } from './helpers';
import type { Scene } from './types';

const View = () => null;
const tiny = (id: string, order: number, steps = 2): Scene => ({
  id,
  title: id,
  order,
  theme: 'neutral',
  initialState: initialState(0),
  steps: Array.from({ length: steps }, (_, i) => ({
    id: `s${i}`,
    label: `step ${i}`,
    notes: { talkingPoint: '' },
    apply: say(`${id}-m${i}`, 'agent', `msg ${i}`),
  })),
  View,
});

describe('engine', () => {
  const script = [tiny('a', 1, 3), tiny('b', 2, 2)];

  it('next advances exactly one step, crossing scene boundaries', () => {
    let p = E.START;
    const seen: string[] = [];
    for (let i = 0; i < 4; i++) {
      p = E.next(script, p);
      seen.push(`${p.scene}.${p.step}`);
    }
    expect(seen).toEqual(['0.1', '0.2', '1.0', '1.1']);
  });

  it('next on the last step and back on the first step are no-ops', () => {
    const last = { scene: 1, step: 1 };
    expect(E.next(script, last)).toEqual(last);
    expect(E.back(script, E.START)).toEqual(E.START);
  });

  it('jump opens a scene at its first step with its own initial state', () => {
    const p = E.jump(script, { scene: 0, step: 2 }, 'b');
    expect(p).toEqual({ scene: 1, step: 0 });
    expect(E.computeState(script, p).messages.map((m) => m.id)).toEqual(['b-m0']);
    expect(E.jump(script, p, 'nope')).toEqual(p);
  });

  it('reset returns to the very first step', () => {
    expect(E.reset()).toEqual(E.START);
  });

  it('freshMessageIds lists only newly added messages', () => {
    const a = E.computeState(script, { scene: 0, step: 0 });
    const b = E.computeState(script, { scene: 0, step: 1 });
    expect(E.freshMessageIds(a, b)).toEqual(['a-m1']);
    expect(E.freshMessageIds(b, a)).toEqual([]);
  });

  it('clamp sanitises positions from the URL', () => {
    expect(E.clamp(script, { scene: 9, step: 9 })).toEqual({ scene: 1, step: 1 });
    expect(E.clamp(script, { scene: -1 })).toEqual(E.START);
  });

  it('validateScript rejects duplicate ids and empty scenes', () => {
    expect(() => E.validateScript([tiny('x', 1), tiny('x', 2)])).toThrow(/Duplicate scene/);
    expect(() => E.validateScript([tiny('x', 1, 0)])).toThrow(/no steps/);
  });

  it('setDay moves the clock and the dataset statuses together', () => {
    const s = setDay(2)(initialState(0));
    expect(s.day).toBe(2);
    expect(s.requestStatuses['REQ-D-1002']).toBe('stuck'); // escalated only from its escalation time
  });
});

describe('real script', () => {
  it('has the scenes, ordered', () => {
    expect(SCENES.map((s) => s.id)).toEqual(['before-day-one', 'teams-days-1-3', 'behind-the-scenes', 'chiron-vendor-view', 'placeholder-impact']);
  });

  it('5 × next then 5 × back restores the starting state exactly', () => {
    const start = E.START;
    const before = E.computeState(SCENES, start);
    let p = start;
    for (let i = 0; i < 5; i++) p = E.next(SCENES, p);
    expect(E.computeState(SCENES, p)).not.toEqual(before);
    for (let i = 0; i < 5; i++) p = E.back(SCENES, p);
    expect(p).toEqual(start);
    expect(E.computeState(SCENES, p)).toEqual(before);
  });

  it('every next produces a visible change (state differs) within a scene', () => {
    for (let si = 0; si < SCENES.length; si++) {
      for (let st = 1; st < SCENES[si].steps.length; st++) {
        const a = E.computeState(SCENES, { scene: si, step: st - 1 });
        const b = E.computeState(SCENES, { scene: si, step: st });
        expect(b, `${SCENES[si].id} step ${st}`).not.toEqual(a);
      }
    }
  });

  it('back restores day, messages and statuses at every position', () => {
    let p = E.START;
    while (!E.isLast(SCENES, p)) {
      const here = E.computeState(SCENES, p);
      const n = E.next(SCENES, p);
      expect(E.computeState(SCENES, E.back(SCENES, n))).toEqual(here);
      p = n;
    }
  });

  it('every step has speaker notes', () => {
    for (const s of SCENES) for (const st of s.steps) expect(st.notes.talkingPoint, `${s.id}/${st.id}`).toBeTruthy();
  });
});
