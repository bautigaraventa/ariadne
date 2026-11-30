import { getKbDoc, getKbTopic, getPerson, formatDocDate } from '../data/selectors';

/**
 * Steps of a knowledge-base topic. Every screen that shows "how to fix X"
 * renders this, so the email checklist and the agent's answers say exactly
 * the same thing.
 */
export function TopicSteps({ topicId }: { topicId: string }) {
  const t = getKbTopic(topicId);
  return (
    <ol className="kb-steps" data-topic={t.id}>
      {t.steps.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ol>
  );
}

/** Source citation: document path, owner and last reviewed date — all from the dataset. */
export function KbSource({ docId, compact = false }: { docId: string; compact?: boolean }) {
  const d = getKbDoc(docId);
  const owner = getPerson(d.ownerId);
  return (
    <div className={`kb-source${compact ? ' is-compact' : ''}`} data-testid="kb-source" data-doc={d.id}>
      <span className="kb-source-icon" aria-hidden="true">
        📄
      </span>
      <div>
        <div className="kb-source-title" data-testid="kb-source-title">
          {d.topic}
        </div>
        <div className="kb-source-path">onboarding-knowledge/{d.path}</div>
        <div className="kb-source-meta">
          <span data-testid="kb-source-owner">Owner: {owner.name}, {owner.title}</span>
          <span data-testid="kb-source-reviewed">Last reviewed: {formatDocDate(d.lastReviewed)}</span>
        </div>
      </div>
    </div>
  );
}

/** Chat card: the agent's step-by-step answer plus its cited source. */
export function KbAnswer({ topicId, flaggable = false }: { topicId: string; flaggable?: boolean }) {
  const t = getKbTopic(topicId);
  const owner = getPerson(getKbDoc(t.docId).ownerId);
  return (
    <div className="kb-answer" data-testid="kb-answer">
      <div className="kb-answer-problem">{t.problem}</div>
      <TopicSteps topicId={t.id} />
      <KbSource docId={t.docId} compact />
      {flaggable && (
        <div className="kb-flag">
          <span className="kb-flag-button" role="button" data-testid="kb-flag">
            ⚑ Flag as wrong or outdated
          </span>
          <span>One click notifies the owner, {owner.name}.</span>
        </div>
      )}
    </div>
  );
}
