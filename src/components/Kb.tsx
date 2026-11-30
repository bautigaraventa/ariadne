import { KNOWLEDGE_GAPS, REVIEW_REMINDER_DAYS } from '../data/dataset';
import { daysSince, docLastReviewed, formatDocDate, getKbDoc, getKbTopic, getPerson, topicSteps } from '../data/selectors';

/**
 * Steps of a knowledge-base topic. Every screen that shows "how to fix X"
 * renders this, so the email checklist and the agent's answers say exactly
 * the same thing.
 */
export function TopicSteps({ topicId, revisionIds }: { topicId: string; revisionIds?: readonly string[] }) {
  return (
    <ol className="kb-steps" data-topic={topicId}>
      {topicSteps(topicId, revisionIds).map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ol>
  );
}

/** Source citation: document path, owner and last reviewed date — all from the dataset. */
export function KbSource({
  docId,
  compact = false,
  revisionIds,
}: {
  docId: string;
  compact?: boolean;
  /** Owner revisions in force (their review date replaces the original). */
  revisionIds?: readonly string[];
}) {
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
          <span data-testid="kb-source-reviewed">Last reviewed: {formatDocDate(docLastReviewed(d.id, revisionIds))}</span>
        </div>
      </div>
    </div>
  );
}

/** Chat card: the agent's step-by-step answer plus its cited source. */
export function KbAnswer({
  topicId,
  flaggable = false,
  revisionIds,
}: {
  topicId: string;
  flaggable?: boolean;
  revisionIds?: readonly string[];
}) {
  const t = getKbTopic(topicId);
  const owner = getPerson(getKbDoc(t.docId).ownerId);
  return (
    <div className="kb-answer" data-testid="kb-answer">
      <div className="kb-answer-problem">{t.problem}</div>
      <TopicSteps topicId={t.id} revisionIds={revisionIds} />
      <KbSource docId={t.docId} compact revisionIds={revisionIds} />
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

/** 90-day review reminder card for an owner. */
export function StaleReminder({ docId }: { docId: string }) {
  const d = getKbDoc(docId);
  return (
    <div className="kb-reminder" data-testid="stale-reminder" data-doc={d.id}>
      <div className="kb-source-path">onboarding-knowledge/{d.path}</div>
      <div>
        <b>{d.topic}</b>
      </div>
      <div className="kb-reminder-age">
        Last reviewed <b data-testid="stale-reviewed">{formatDocDate(d.lastReviewed)}</b>:{' '}
        <b data-testid="stale-days">{daysSince(d.lastReviewed)} days ago</b> (review every {REVIEW_REMINDER_DAYS} days)
      </div>
      <div className="chat-card-actions">
        <span className="chat-card-button">Mark as reviewed</span>
        <span className="chat-card-button">Open document</span>
      </div>
    </div>
  );
}

/** Weekly knowledge-gap report: questions the agent couldn't answer, with owners. */
export function GapReport() {
  return (
    <table className="kb-gaps" data-testid="gap-report">
      <thead>
        <tr>
          <th>Question the agent couldn't answer</th>
          <th>Asked</th>
          <th>Owner</th>
          <th>Suggested document</th>
        </tr>
      </thead>
      <tbody>
        {KNOWLEDGE_GAPS.map((g) => (
          <tr key={g.question} data-testid="gap-row">
            <td>{g.question}</td>
            <td>{g.timesAsked}×</td>
            <td>{getPerson(g.ownerId).name}</td>
            <td className="kb-source-path">{getKbDoc(g.docId).path}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
