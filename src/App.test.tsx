import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { REQUESTS } from './data/dataset';
import { SCENES } from './scenes';

const snapshot = () => {
  const stage = screen.getByTestId('stage');
  return {
    day: screen.getByTestId('day-label').textContent,
    messages: [...stage.querySelectorAll('[data-message]')].map((m) => m.getAttribute('data-message')),
    statuses: [...stage.querySelectorAll('[data-status]')].map((s) => s.getAttribute('data-status')),
    html: stage.innerHTML,
  };
};
const press = (key: string) => fireEvent.keyDown(window, { key });
const click = (name: RegExp) => fireEvent.click(screen.getByRole('button', { name }));

beforeEach(() => {
  vi.useFakeTimers();
  window.history.replaceState(null, '', '/');
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('presented view', () => {
  it('keyboard shortcuts give the same result as the buttons', () => {
    render(<App />);
    for (let i = 0; i < 6; i++) click(/next/i);
    click(/back/i);
    act(() => void vi.runAllTimers());
    const viaButtons = snapshot();
    click(/reset/i);
    const afterButtonReset = snapshot();

    cleanup();
    window.history.replaceState(null, '', '/');
    render(<App />);
    for (let i = 0; i < 6; i++) press(i % 2 ? 'PageDown' : 'ArrowRight');
    press('ArrowLeft');
    act(() => void vi.runAllTimers());
    expect(snapshot()).toEqual(viaButtons);
    press('r');
    expect(snapshot()).toEqual(afterButtonReset);
  });

  it('shows a typing indicator before an agent message, then the text', () => {
    window.history.replaceState(null, '', '/#/teams-days-1-3/1');
    render(<App />);
    press('ArrowRight'); // agent greets
    expect(screen.getByTestId('typing')).toBeTruthy();
    act(() => void vi.runAllTimers());
    expect(screen.queryByTestId('typing')).toBeNull();
    press('ArrowLeft');
    press('ArrowRight');
    // moving back never animates; moving forward again does
    expect(screen.getByTestId('typing')).toBeTruthy();
  });

  it('clicking on fast never leaves an earlier message stuck on "typing…"', () => {
    window.history.replaceState(null, '', '/#/teams-days-1-3/1');
    render(<App />);
    press('ArrowRight'); // agent greets (typing)
    press('ArrowRight'); // Maria answers before the delay ends
    expect(screen.queryAllByTestId('typing')).toHaveLength(0);
    press('ArrowRight'); // agent checklist (typing)
    press('ArrowRight'); // agent summary (typing)
    press('ArrowRight'); // Maria confirms
    press('ArrowRight'); // agent "filed" (typing)
    expect(screen.queryAllByTestId('typing')).toHaveLength(1);
  });

  it('never renders speaker notes on the presented screen', () => {
    render(<App />);
    const all = SCENES.flatMap((s) => s.steps.map((st) => st.notes.talkingPoint));
    for (let i = 0; i < 18; i++) {
      act(() => void vi.runAllTimers());
      const text = document.body.textContent ?? '';
      for (const note of all) expect(text).not.toContain(note);
      press('ArrowRight');
    }
  });

  it('H hides every control; nothing but the stage remains', () => {
    render(<App />);
    expect(screen.getByTestId('controls')).toBeTruthy();
    press('h');
    expect(screen.queryByTestId('controls')).toBeNull();
    expect(document.querySelectorAll('button, select').length).toBe(0);
  });

  it('jump opens a scene at its first step with its day and data', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText(/jump to scene/i), { target: { value: 'placeholder-impact' } });
    expect(document.querySelector('[data-scene]')?.getAttribute('data-scene')).toBe('placeholder-impact');
    expect(screen.getByTestId('day-label').textContent).toBe('Day 3');
    expect(screen.queryByTestId('recovered')).toBeNull();
    expect(window.location.hash).toBe('#/placeholder-impact/1');
  });

  it('changing an approver in the dataset changes it everywhere it is shown', () => {
    const r = REQUESTS.find((x) => x.escalation)!; // shown on its filed card
    const original = r.approverId;
    try {
      r.approverId = 'p-ruth';
      window.history.replaceState(null, '', '/#/teams-days-1-3/7');
      render(<App />);
      const cells = screen.getAllByTestId(`approver-${r.id}`);
      expect(cells.length).toBeGreaterThanOrEqual(1);
      for (const c of cells) expect(c.textContent).toBe('Ruth Adeyemi');
    } finally {
      r.approverId = original;
    }
  });
});
