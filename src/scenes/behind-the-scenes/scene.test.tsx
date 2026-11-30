import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../App';
import { KbDocument } from '../../components/KbDocument';
import { ARTEMIS, DEMO_TODAY, KB_DOCUMENTS, KB_REVISIONS, OUT_OF_SCOPE, PEOPLE, REVIEW_REMINDER_DAYS } from '../../data/dataset';
import { dateOfDay, daysSince, formatDocDate, getPerson, topicSteps } from '../../data/selectors';
import { computeState } from '../../engine/engine';
import { SCENES } from '../index';
import teams from '../teams-days-1-3/scene';
import scene from './scene';

const stepIndex = (id: string) => scene.steps.findIndex((s) => s.id === id);
function renderAt(stepId: string) {
  window.history.replaceState(null, '', `/#/${scene.id}/${stepIndex(stepId) + 1}`);
  render(<App />);
  act(() => void vi.runAllTimers());
  return screen.getByTestId('stage');
}
const press = (key: string) => act(() => void window.dispatchEvent(new KeyboardEvent('keydown', { key })));
const originalReviewed = (docId: string) => KB_DOCUMENTS.find((d) => d.id === docId)!.lastReviewed;

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('scene: behind the scenes', () => {
  it('the folder view lists exactly the knowledge documents in the dataset', () => {
    const stage = renderAt('folder');
    const tree = within(stage).getByTestId('repo-tree');
    const files = within(tree).getAllByTestId('repo-file').map((f) => f.getAttribute('data-doc'));
    expect(files.sort()).toEqual(KB_DOCUMENTS.map((d) => d.id).sort());
    const index = [...within(stage).getByTestId('repo-index').querySelectorAll('tbody tr')].map((r) => r.getAttribute('data-doc'));
    expect(index.sort()).toEqual(KB_DOCUMENTS.map((d) => d.id).sort());
  });

  it('every document opens with owner and last reviewed date from the dataset, matching the Teams citation', () => {
    for (const d of KB_DOCUMENTS) {
      const { unmount } = render(<KbDocument docId={d.id} />);
      const owner = getPerson(d.ownerId);
      expect(screen.getByTestId('doc-owner').textContent).toBe(`${owner.name}, ${owner.title}`);
      expect(screen.getByTestId('doc-reviewed').textContent).toBe(d.lastReviewed);
      expect(screen.getByTestId('kb-frontmatter').textContent).toContain(`applies_to: ${d.appliesTo.join(', ')}`);
      unmount();
    }
    // The document cited in the Teams scene shows the same owner and date there and here.
    const howTo = teams.steps.findIndex((s) => s.id === 'howto-a');
    window.history.replaceState(null, '', `/#/${teams.id}/${howTo + 1}`);
    render(<App />);
    act(() => void vi.runAllTimers());
    const citation = screen.getByTestId('kb-answer');
    const doc = KB_DOCUMENTS.find((d) => d.topic === within(citation).getByTestId('kb-source-title').textContent)!;
    expect(within(citation).getByTestId('kb-source-owner').textContent).toContain(getPerson(doc.ownerId).name);
    expect(within(citation).getByTestId('kb-source-reviewed').textContent).toContain(formatDocDate(doc.lastReviewed));
    cleanup();
    const stage = renderAt('open-doc');
    expect(within(stage).getByTestId('kb-document').getAttribute('data-doc')).toBe(doc.id);
    expect(within(stage).getByTestId('doc-reviewed').textContent).toBe(doc.lastReviewed);
  });

  it("after the edit, the next answer shows the changed fact and new review date; 'back' restores the old answer", () => {
    const rev = KB_REVISIONS[0];
    const stage = renderAt('ask-after');
    const answers = within(stage).getAllByTestId('kb-answer');
    expect(answers).toHaveLength(2);
    const [before, after] = answers;
    expect(before.textContent).toContain(rev.before);
    expect(before.textContent).toContain(formatDocDate(originalReviewed(rev.docId)));
    expect(after.textContent).toContain(rev.after);
    expect(after.textContent).not.toContain(rev.before);
    expect(within(after).getByTestId('kb-source-reviewed').textContent).toContain(formatDocDate(rev.reviewedOn));
    expect(within(stage).getByTestId('doc-reviewed').textContent).toBe(rev.reviewedOn);
    press('ArrowLeft');
    press('ArrowLeft');
    const old = within(screen.getByTestId('stage')).getAllByTestId('kb-answer');
    expect(old).toHaveLength(1);
    expect(old[0].textContent).toContain(rev.before);
    expect(screen.getByTestId('doc-reviewed').textContent).toBe(originalReviewed(rev.docId));
    expect(topicSteps(rev.topicId)).toContain(rev.before); // the dataset original is untouched
  });

  it("the knowledge-gap report includes the Teams scene's \"I don't know\" question", () => {
    const stage = renderAt('gaps');
    const rows = within(stage).getAllByTestId('gap-row').map((r) => r.textContent ?? '');
    expect(rows.some((r) => r.includes(OUT_OF_SCOPE.question))).toBe(true);
    const teamsState = computeState(SCENES, { scene: SCENES.indexOf(teams), step: teams.steps.findIndex((s) => s.id === 'oos-q') });
    const teamsQuestion = teamsState.messages.find((m) => m.id === 'oos-q')!.text;
    expect(rows.some((r) => r.includes(teamsQuestion))).toBe(true);
  });

  it("the stale-topic reminder names a document reviewed more than 90 days before the demo's today", () => {
    const d3 = dateOfDay(3);
    const iso = `${d3.getFullYear()}-${String(d3.getMonth() + 1).padStart(2, '0')}-${String(d3.getDate()).padStart(2, '0')}`;
    expect(DEMO_TODAY).toBe(iso);
    const stage = renderAt('reminder');
    const card = within(stage).getByTestId('stale-reminder');
    const doc = KB_DOCUMENTS.find((d) => d.id === card.getAttribute('data-doc'))!;
    expect(card.textContent).toContain(doc.path);
    expect(daysSince(doc.lastReviewed)).toBeGreaterThan(REVIEW_REMINDER_DAYS);
    expect(within(card).getByTestId('stale-days').textContent).toBe(`${daysSince(doc.lastReviewed)} days ago`);
  });

  it('the Artemis page lists the agent with owner, governance and an adoption counter equal to the new hires', () => {
    const newHires = PEOPLE.filter((p) => p.role === 'new-hire').length;
    for (const step of ['artemis', 'artemis-detail']) {
      const stage = renderAt(step);
      expect(within(stage).getByTestId('adoption-used').textContent).toBe(String(newHires));
      expect(within(stage).getAllByTestId('governance').length).toBe(ARTEMIS.listing.governance.length);
      expect(within(stage).getAllByTestId('listing-owner')[0].textContent).toContain(getPerson(ARTEMIS.listing.ownerId).name);
      expect(stage.textContent).not.toMatch(/https?:\/\/|\.com\b/);
      cleanup();
    }
  });

  it('every step works with back, jump and reset without leftover state', () => {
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
    for (let i = 0; i < 5; i++) press('ArrowRight');
    fireEvent.change(screen.getByLabelText(/jump to scene/i), { target: { value: 'placeholder-impact' } });
    fireEvent.change(screen.getByLabelText(/jump to scene/i), { target: { value: scene.id } });
    expect(screen.getByTestId('stage').innerHTML).toBe(snaps[0]);
    press('r');
    expect(document.querySelector('[data-scene]')!.getAttribute('data-scene')).toBe(SCENES[0].id);
  });
});
