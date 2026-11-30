import { act, cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../App';
import { DAY_LABELS, KB_DOCUMENTS, OUT_OF_SCOPE, REQUESTS, STATUS_LABELS } from '../../data/dataset';
import { formatDocDate, getApprover, getKbDoc, getPerson, statusesAt } from '../../data/selectors';
import { computeState } from '../../engine/engine';
import { SCENES } from '../index';
import scene from './scene';

const SI = SCENES.findIndex((s) => s.id === scene.id);
const stepIndex = (id: string) => scene.steps.findIndex((s) => s.id === id);
const stateAt = (step: number) => computeState(SCENES, { scene: SI, step });
const ids = REQUESTS.map((r) => r.id);

/** Render the app at a step of this scene (1-based in the URL), with typing finished. */
function renderAt(stepId: string) {
  window.history.replaceState(null, '', `/#/${scene.id}/${stepIndex(stepId) + 1}`);
  render(<App />);
  act(() => void vi.runAllTimers());
  return screen.getByTestId('stage');
}
const statusesIn = (root: HTMLElement) =>
  Object.fromEntries(
    [...root.querySelectorAll('[data-request]')].map((row) => [
      row.getAttribute('data-request'),
      row.querySelector('[data-status]')!.getAttribute('data-status'),
    ]),
  );

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('scene: Ariadne in Teams, days 1–3', () => {
  it('no request is filed before the confirmation step; after it, all are filed with a Day 1 timestamp', () => {
    const confirm = stepIndex('confirm');
    for (let i = 0; i <= confirm; i++) {
      expect(Object.values(stateAt(i).requestStatuses).every((s) => s === 'not_filed'), `step ${i}`).toBe(true);
    }
    const stage = renderAt('filed');
    const cards = within(stage).getAllByTestId('filed-card');
    for (const c of cards) {
      expect(c.querySelector('[data-status]')!.getAttribute('data-status')).toBe('submitted');
      expect(within(c).getByTestId('filed-at').textContent).toBe(`${DAY_LABELS[1]} · ${REQUESTS[0].timeFiled}`);
    }
    expect(STATUS_LABELS.submitted).toBe('Requested');
  });

  it('the number of filed cards equals the number of standard requests in the dataset', () => {
    const stage = renderAt('filed');
    const cards = within(stage).getAllByTestId('filed-card');
    expect(cards.length).toBe(REQUESTS.length);
    expect(cards.map((c) => c.getAttribute('data-request')).sort()).toEqual([...ids].sort());
    // every card shows its generic system, approver and typical wait from the dataset
    for (const c of cards) {
      const r = REQUESTS.find((x) => x.id === c.getAttribute('data-request'))!;
      expect(c.textContent).toContain(r.system);
      expect(c.textContent).toContain(getApprover(r).name);
      expect(c.textContent).toContain(r.typicalWait);
    }
  });

  it('at every step, each request status matches the dataset for that day and time', () => {
    scene.steps.forEach((_, i) => {
      const s = stateAt(i);
      expect(s.requestStatuses, `step ${scene.steps[i].id}`).toEqual(statusesAt(s.day, s.time));
    });
    // and the day indicator actually moves Day 1 -> Day 2 -> Day 3
    expect([...new Set(scene.steps.map((_, i) => stateAt(i).day))]).toEqual([1, 2, 3]);
  });

  it('the stuck request shows a reminder, then an escalation naming the dataset contact', () => {
    const stuck = REQUESTS.find((r) => r.escalation)!;
    const reminderStage = renderAt('day2');
    expect(reminderStage.textContent).toContain(`Reminder sent to ${getApprover(stuck).name}`);
    expect(statusesIn(within(reminderStage).getByTestId('checklist-panel'))[stuck.id]).toBe('stuck');
    expect(reminderStage.textContent).not.toContain('Escalated to');
    cleanup();
    const escStage = renderAt('escalate');
    const contact = getPerson(stuck.escalation!.escalatedToId).name;
    expect(escStage.textContent).toContain(`Escalated to ${contact}`);
    expect(escStage.querySelector('[data-message="escalate"]')!.textContent).toContain(contact);
    expect(statusesIn(within(escStage).getByTestId('checklist-panel'))[stuck.id]).toBe('escalated');
  });

  it('the cited answer shows a document title, owner and last reviewed date from the dataset, plus a flag control', () => {
    const stage = renderAt('howto-a');
    const answer = within(stage).getByTestId('kb-answer');
    const title = within(answer).getByTestId('kb-source-title').textContent!;
    const doc = KB_DOCUMENTS.find((d) => d.topic === title)!;
    expect(doc).toBeTruthy();
    expect(within(answer).getByTestId('kb-source-owner').textContent).toContain(getPerson(doc.ownerId).name);
    expect(within(answer).getByTestId('kb-source-reviewed').textContent).toContain(formatDocDate(getKbDoc(doc.id).lastReviewed));
    expect(within(answer).getByTestId('kb-flag').textContent).toMatch(/flag as wrong or outdated/i);
  });

  it("the out-of-scope question gets an \"I don't know\" with a named contact and no instructions", () => {
    const stage = renderAt('oos-a');
    const msg = stage.querySelector('[data-message="oos-a"]') as HTMLElement;
    expect(msg.textContent).toMatch(/I don't know/);
    expect(msg.textContent).toContain(getPerson(OUT_OF_SCOPE.contactId).name);
    expect(msg.querySelector('ol, ul, .chat-card')).toBeNull();
  });

  it("the manager's status table lists the same requests and statuses as the new hire's checklist at that step", () => {
    const step = stepIndex('manager-a');
    const managerStage = renderAt('manager-a');
    const table = statusesIn(within(managerStage).getByTestId('status-table'));
    expect(table).toEqual(stateAt(step).requestStatuses);
    expect(Object.keys(table).sort()).toEqual([...ids].sort());
    // the new hire's checklist, as last shown in her Teams chat, has the same statuses
    cleanup();
    const prev = renderAt('escalate');
    expect(statusesIn(within(prev).getByTestId('checklist-panel'))).toEqual(table);
  });

  it('the Slack step shows the same statuses as the Teams view at that point', () => {
    const step = stepIndex('slack');
    const stage = renderAt('slack');
    expect(stage.querySelector('.themed')?.getAttribute('data-theme')).toBe('slack');
    expect(stage.querySelector('.slack')).toBeTruthy();
    const slack = statusesIn(within(stage).getByTestId('status-table'));
    expect(slack).toEqual(stateAt(step).requestStatuses);
    expect(slack).toEqual(stateAt(step - 1).requestStatuses); // same as the manager's Teams view just before
    expect(scene.steps.filter((s) => s.id.startsWith('slack')).length).toBe(1);
  });

  it('on the last step the checklist is fully complete and the day reads Day 3', () => {
    const stage = renderAt('day3');
    expect(screen.getByTestId('day-label').textContent).toBe('Day 3');
    const panel = within(stage).getByTestId('checklist-panel');
    expect(within(panel).getByTestId('fully-set-up')).toBeTruthy();
    expect(Object.values(statusesIn(panel)).every((s) => s === 'done')).toBe(true);
    expect(scene.steps[scene.steps.length - 1].id).toBe('day3');
  });

  it("'back' from any step restores the previous chat and statuses exactly", () => {
    window.history.replaceState(null, '', `/#/${scene.id}/1`);
    render(<App />);
    const snaps: string[] = [];
    for (let i = 0; i < scene.steps.length; i++) {
      act(() => void vi.runAllTimers());
      snaps.push(screen.getByTestId('stage').innerHTML);
      if (i < scene.steps.length - 1) act(() => void window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' })));
    }
    for (let i = scene.steps.length - 1; i > 0; i--) {
      act(() => void window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' })));
      act(() => void vi.runAllTimers());
      expect(screen.getByTestId('stage').innerHTML, `back to step ${i}`).toBe(snaps[i - 1]);
    }
  });
});
