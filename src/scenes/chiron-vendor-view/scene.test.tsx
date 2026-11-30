import { act, cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../App';
import { CHIRON_SHARING, KB_DOCUMENTS, MILESTONES, NEW_HIRE, PEOPLE, REQUESTS, REQUEST_SYSTEMS } from '../../data/dataset';
import { blockedAt, toMinutes } from '../../data/selectors';
import { computeState } from '../../engine/engine';
import { SCENES } from '../index';
import teams from '../teams-days-1-3/scene';
import scene from './scene';

const SI = SCENES.indexOf(scene);
const TI = SCENES.indexOf(teams);
const stepIndex = (id: string) => scene.steps.findIndex((s) => s.id === id);
const stateAt = (step: number) => computeState(SCENES, { scene: SI, step });
function renderAt(i: number) {
  window.history.replaceState(null, '', `/#/${scene.id}/${i + 1}`);
  render(<App />);
  act(() => void vi.runAllTimers());
  return screen.getByTestId('stage');
}
const press = (key: string) => act(() => void window.dispatchEvent(new KeyboardEvent('keydown', { key })));
const chironSteps = scene.steps.map((_, i) => i).filter((i) => stateAt(i).view === 'chiron');

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('scene: Chiron vendor view (optional add-on)', () => {
  it("opens with a visible 'optional add-on' marker before any Chiron screen", () => {
    const stage = renderAt(0);
    expect(within(stage).getByTestId('addon-marker').textContent).toMatch(/optional add-on/i);
    expect(within(stage).queryByTestId('chiron-page')).toBeNull();
    expect(chironSteps[0]).toBe(1);
  });

  it("the main new hire's milestones match her Teams request statuses for the same day", () => {
    const teamsStates = teams.steps.map((_, i) => computeState(SCENES, { scene: TI, step: i }));
    for (const i of chironSteps) {
      const s = stateAt(i);
      const sameDay = teamsStates.filter((t) => t.day === s.day);
      expect(sameDay.length, `Teams has Day ${s.day}`).toBeGreaterThan(0);
      const t = [...sameDay].reverse().find((x) => toMinutes(x.time!) <= toMinutes(s.time!)) ?? sameDay[0];
      const stage = renderAt(i);
      const row = stage.querySelector(`tr[data-person="${NEW_HIRE.id}"]`)!;
      for (const m of MILESTONES.filter((x) => x.requestIds)) {
        const ids = m.requestIds!;
        const met = m.rule === 'filed' ? ids.every((id) => t.requestStatuses[id] !== 'not_filed') : ids.every((id) => t.requestStatuses[id] === 'done');
        const stuck = ids.some((id) => ['stuck', 'escalated'].includes(t.requestStatuses[id]));
        const cell = row.querySelector(`[data-milestone="${m.id}"]`)!;
        const state = cell.getAttribute('data-state');
        expect(state === 'reached', `Day ${s.day} ${m.id}`).toBe(met);
        if (state === 'blocked') expect(stuck).toBe(true);
        if (met) expect(Number(cell.getAttribute('data-day'))).toBeLessThanOrEqual(s.day);
      }
      cleanup();
    }
  });

  it("the answer to 'Who is still blocked, and on what?' lists exactly the blocked new hires with the right milestone", () => {
    const i = stepIndex('answer');
    const s = stateAt(i);
    const stage = renderAt(i);
    const list = within(within(stage).getByTestId('chiron-chat')).getByTestId('blocked-list');
    const shown = [...list.querySelectorAll('li')].map((li) => `${li.getAttribute('data-person')}:${li.getAttribute('data-milestone')}`);
    const expected = blockedAt(s.day, s.time).map((b) => `${b.personId}:${b.milestone.id}`);
    expect(shown.sort()).toEqual(expected.sort());
    expect(expected.length).toBeGreaterThanOrEqual(1);
    expect(expected).toContain(`${NEW_HIRE.id}:m-env`);
    // and it agrees with the blocked cells on the page at that moment
    const cells = [...stage.querySelectorAll('[data-testid="milestone-table"] td[data-state="blocked"]')].map(
      (c) => `${c.closest('tr')!.getAttribute('data-person')}:${c.getAttribute('data-milestone')}`,
    );
    expect(cells.sort()).toEqual(expected.sort());
  });

  it('no request ID, internal system name or knowledge content appears on any Chiron screen', () => {
    const forbidden = [
      ...REQUESTS.flatMap((r) => [r.id, r.title]),
      ...Object.values(REQUEST_SYSTEMS),
      ...KB_DOCUMENTS.flatMap((d) => [d.path, d.topic]),
      ...PEOPLE.filter((p) => p.role === 'approver' || p.role === 'kb-owner').map((p) => p.name),
    ];
    for (const i of chironSteps) {
      const text = within(renderAt(i)).getByTestId('chiron-page').textContent ?? '';
      for (const f of forbidden) expect(text, `step ${i}: "${f}"`).not.toContain(f);
      expect(text).not.toMatch(/REQ-/);
      cleanup();
    }
  });

  it("the 'what's shared' panel lists the same fields that appear on the Chiron page", () => {
    const stage = renderAt(stepIndex('shared'));
    const panel = within(stage).getByTestId('share-panel');
    const panelFields = within(panel).getAllByTestId('shared-field').map((f) => f.getAttribute('data-field'));
    expect(panelFields).toEqual(CHIRON_SHARING.fields.map((f) => f.key));
    const table = within(stage).getByTestId('milestone-table');
    const pageFields = new Set([...table.querySelectorAll('[data-field]')].map((e) => e.getAttribute('data-field')));
    expect([...pageFields].sort()).toEqual([...panelFields].sort());
    expect(within(panel).getByTestId('switch-off').textContent).toContain(CHIRON_SHARING.switchOff);
  });

  it("'back' restores the previous milestones and removes the agent answer", () => {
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
      if (i - 1 < stepIndex('answer')) expect(screen.queryByTestId('blocked-list')).toBeNull();
    }
  });
});
