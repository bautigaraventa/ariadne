import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../App';
import { KB_TOPICS, NEW_HIRE, PRESTART_CHECKLIST, SERVICE_DESK_CALL } from '../../data/dataset';
import { formatDocDate, getKbDoc, getKbTopic, getPerson, getVendorManager } from '../../data/selectors';

const press = (key: string) => fireEvent.keyDown(window, { key });
const settle = () => act(() => void vi.runAllTimers());
const stageHtml = () => screen.getByTestId('stage').innerHTML;

beforeEach(() => {
  vi.useFakeTimers();
  window.history.replaceState(null, '', '/');
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function openScene() {
  render(<App />);
  // Jump from another scene, like a presenter would.
  fireEvent.change(screen.getByLabelText(/jump to scene/i), { target: { value: 'placeholder-impact' } });
  fireEvent.change(screen.getByLabelText(/jump to scene/i), { target: { value: 'before-day-one' } });
}

describe('scene: before day one', () => {
  it('jumping to the scene shows the inbox at "Before day one"', () => {
    openScene();
    expect(screen.getByTestId('day-label').textContent).toBe('Before day one');
    expect(screen.getByTestId('inbox')).toBeTruthy();
    expect(screen.queryByTestId('prestart-email')).toBeNull();
  });

  it('next opens the pre-start email; its sections and items match the dataset', () => {
    openScene();
    press('ArrowRight');
    const email = screen.getByTestId('prestart-email');
    for (const s of PRESTART_CHECKLIST.sections) {
      const sec = email.querySelector(`[data-section="${s.id}"]`) as HTMLElement;
      expect(sec, s.id).toBeTruthy();
      expect(within(sec).getByRole('heading').textContent).toBe(s.title);
      const items = [...sec.querySelectorAll(':scope > ul > li')].map((li) => li.textContent);
      expect(items).toEqual(s.items);
    }
    expect(getKbDoc(PRESTART_CHECKLIST.docId).path).toBe('pre-start-checklist.md');
  });

  it('shows the new hire as recipient and the vendor manager in copy, from the dataset', () => {
    openScene();
    press('ArrowRight');
    const hire = getPerson(NEW_HIRE.id);
    const vm = getVendorManager();
    expect(screen.getByTestId('mail-to').textContent).toBe(`${hire.name} <${hire.email}>`);
    expect(screen.getByTestId('mail-cc').textContent).toBe(`${vm.name} <${vm.email}>`);
  });

  it('the email states its CVS-owned knowledge-base source', () => {
    openScene();
    press('ArrowRight');
    const email = screen.getByTestId('prestart-email');
    expect(email.textContent).toContain('CVS-owned onboarding knowledge base');
    expect(within(email).getAllByTestId('kb-source').length).toBe(1);
  });

  it("the Service Desk step shows the analyst's question and the answer with source, owner and last reviewed date", () => {
    openScene();
    for (let i = 0; i < 5; i++) press('ArrowRight');
    settle();
    const panel = screen.getByTestId('sd-assist');
    const analyst = getPerson(SERVICE_DESK_CALL.analystId);
    expect(panel.querySelector(`[data-from="${analyst.id}"]`)).toBeTruthy();
    const answer = within(panel).getByTestId('kb-answer');
    const topic = getKbTopic(SERVICE_DESK_CALL.topicId);
    const doc = getKbDoc(topic.docId);
    expect(answer.textContent).toContain(doc.path);
    expect(within(answer).getByTestId('kb-source-owner').textContent).toContain(getPerson(doc.ownerId).name);
    expect(within(answer).getByTestId('kb-source-reviewed').textContent).toContain(formatDocDate(doc.lastReviewed));
  });

  it('the Service Desk answer and the email checklist give the same MFA instructions', () => {
    openScene();
    press('ArrowRight');
    const stepsIn = (root: ParentNode) =>
      [...root.querySelectorAll(`[data-topic="${SERVICE_DESK_CALL.topicId}"] li`)].map((li) => li.textContent);
    const inEmail = stepsIn(screen.getByTestId('prestart-email'));
    for (let i = 0; i < 4; i++) press('ArrowRight');
    settle();
    const inAnswer = stepsIn(screen.getByTestId('sd-assist'));
    expect(inEmail.length).toBeGreaterThan(0);
    expect(inAnswer).toEqual(inEmail);
    expect(inEmail).toEqual(KB_TOPICS.find((t) => t.id === SERVICE_DESK_CALL.topicId)!.steps);
  });

  it('the last step marks the call resolved; the day stays "Before day one" throughout', () => {
    openScene();
    for (let i = 0; i < 7; i++) {
      expect(screen.getByTestId('day-label').textContent).toBe('Before day one');
      if (i < 6) press('ArrowRight');
    }
    expect(screen.getByTestId('sd-state').textContent).toBe('Resolved on first call');
  });

  it('back through the whole scene returns to the empty inbox with no leftover content', () => {
    openScene();
    const start = stageHtml();
    for (let i = 0; i < 6; i++) press('ArrowRight');
    settle();
    for (let i = 0; i < 6; i++) press('ArrowLeft');
    settle();
    expect(stageHtml()).toBe(start);
    expect(screen.queryByTestId('sd-assist')).toBeNull();
    expect(screen.queryByTestId('prestart-email')).toBeNull();
  });
});
