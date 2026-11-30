import { act, cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../App';
import { PILOT, REQUESTS } from '../../data/dataset';
import { approvalDay, statusAt } from '../../data/selectors';
import { SCENES } from '../index';
import scene from './scene';

const stepIndex = (id: string) => scene.steps.findIndex((s) => s.id === id);
function renderAt(stepId: string) {
  window.history.replaceState(null, '', `/#/${scene.id}/${stepIndex(stepId) + 1}`);
  render(<App />);
  act(() => void vi.runAllTimers());
  return screen.getByTestId('stage');
}
const press = (key: string) => act(() => void window.dispatchEvent(new KeyboardEvent('keydown', { key })));
const bars = (root: HTMLElement, kind: string) =>
  within(root)
    .queryAllByTestId(`bar-${kind}`)
    .map((b) => ({ id: b.getAttribute('data-request')!, start: Number(b.getAttribute('data-start')), end: Number(b.getAttribute('data-end')) }));

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('scene: impact finale', () => {
  it("'With Ariadne' shows every request starting on Day 1 and ending on the dataset's approval day", () => {
    const stage = renderAt('agent-parallel');
    const shown = bars(stage, 'ariadne');
    expect(shown.map((b) => b.id).sort()).toEqual(REQUESTS.map((r) => r.id).sort());
    for (const b of shown) {
      const r = REQUESTS.find((x) => x.id === b.id)!;
      expect(b.start, b.id).toBe(0); // start of Day 1
      expect(b.end, b.id).toBe(approvalDay(r)); // end of the approval day
      expect(statusAt(r, approvalDay(r))).toBe('done');
      if (approvalDay(r) > 1) expect(statusAt(r, (approvalDay(r) - 1) as 1 | 2)).not.toBe('done');
    }
    expect(Math.max(...shown.map((b) => b.end))).toBeLessThanOrEqual(3);
  });

  it("'Today' shows the same requests one after another, 5–10 business days in total", () => {
    const stage = renderAt(scene.steps.filter((s) => s.id.startsWith('today-')).at(-1)!.id);
    const shown = bars(stage, 'today');
    expect(shown.map((b) => b.id).sort()).toEqual(REQUESTS.map((r) => r.id).sort());
    expect(shown[0].start).toBe(0);
    for (let i = 1; i < shown.length; i++) expect(shown[i].start, shown[i].id).toBe(shown[i - 1].end);
    const total = shown.at(-1)!.end;
    expect(total).toBeGreaterThanOrEqual(5);
    expect(total).toBeLessThanOrEqual(10);
    expect(within(stage).getByTestId('finish-today').textContent).toContain(String(total));
  });

  it('builds the Today timeline step by step', () => {
    const counts = scene.steps
      .filter((s) => s.id.startsWith('today-'))
      .map((s) => {
        const n = bars(renderAt(s.id), 'today').length;
        cleanup();
        return n;
      });
    expect(counts).toEqual([...counts].sort((a, b) => a - b));
    expect(new Set(counts).size).toBe(counts.length);
  });

  it('every number shown matches the pitch exactly', () => {
    const stage = renderAt('figure-scale');
    const days = within(stage).getByTestId('figure-days').textContent!;
    expect(days).toContain('5–10');
    expect(days).toContain('1–3');
    const group = within(stage).getByTestId('figure-group').textContent!;
    expect(group).toContain('480–840 h');
    expect(group).toContain('15 new hires');
    expect(group).toContain('Example at $60/h: $28,800–$50,400');
    const scale = within(stage).getByTestId('figure-scale').textContent!;
    expect(scale).toContain('1,000 new hires');
    expect(scale).toContain('44,000 h');
    expect(scale).toContain('22 full-time people');
    expect(scale).toContain('Example at $60/h: ≈ $2.64M');
    // dollars only appear inside "Example at $60/h" labels
    const text = within(stage).getByTestId('numbers').textContent!;
    const dollars = text.match(/\$[\d.,]+M?(–\$[\d.,]+)?/g)!.filter((d) => d !== '$60');
    for (const d of dollars) expect(text.includes(`Example at $60/h: ${d}`) || text.includes(`Example at $60/h: ≈ ${d}`), d).toBe(true);
  });

  it('the pilot step lists the four success criteria from the pitch', () => {
    const stage = renderAt('pilot');
    const items = within(stage).getAllByTestId('pilot-criterion').map((li) => li.textContent);
    expect(items).toEqual(PILOT.successCriteria);
    expect(items).toHaveLength(4);
    expect(items).toEqual([
      '4 or fewer blocked days on average (target: 1–3)',
      'All standard requests submitted on day one',
      'Self-service rate of 60% or more',
      'Satisfaction of 4 out of 5 or higher',
    ]);
    expect(stage.textContent).toContain('60-day pilot');
  });

  it("'back' removes the last element that appeared, and reset returns to the start of the demo", () => {
    window.history.replaceState(null, '', `/#/${scene.id}/1`);
    render(<App />);
    const snaps: string[] = [];
    for (let i = 0; i < scene.steps.length; i++) {
      act(() => void vi.runAllTimers());
      snaps.push(screen.getByTestId('stage').innerHTML);
      if (i < scene.steps.length - 1) press('ArrowRight');
    }
    for (let i = scene.steps.length - 1; i > 0; i--) {
      press('ArrowLeft');
      act(() => void vi.runAllTimers());
      expect(screen.getByTestId('stage').innerHTML, `back to ${i}`).toBe(snaps[i - 1]);
    }
    for (let i = 0; i < 6; i++) press('ArrowRight');
    press('r');
    expect(document.querySelector('[data-scene]')!.getAttribute('data-scene')).toBe(SCENES[0].id);
    expect(window.location.hash).toBe(`#/${SCENES[0].id}/1`);
  });
});
