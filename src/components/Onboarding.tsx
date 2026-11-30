/**
 * Onboarding building blocks shared by scenes: checklist (grouped by type),
 * filed-request cards, a step that still needs a human, and the checklist
 * side panel. Every field is resolved from the dataset; statuses come from
 * the scene state (which itself comes from the dataset clock).
 */
import { DAY_LABELS, type Day, type RequestStatus, type RequestType } from '../data/dataset';
import { blockedAt, getApprover, getHumanStep, getPerson, getRequest } from '../data/selectors';
import { KbSource } from './Kb';
import { StatusChip } from './StatusChip';

type Statuses = Record<string, RequestStatus>;

const TYPE_LABELS: Record<RequestType, string> = {
  access: 'Access',
  software: 'Software',
  environment: 'Environments',
  it: 'IT and team setup',
};
const TYPE_ORDER: RequestType[] = ['access', 'environment', 'software', 'it'];

function groupByType(requestIds: string[]) {
  return TYPE_ORDER.map((type) => ({ type, ids: requestIds.filter((id) => getRequest(id).type === type) })).filter(
    (g) => g.ids.length > 0,
  );
}

/** Personalised checklist grouped by type. */
export function ChecklistCard({ requestIds, statuses }: { requestIds: string[]; statuses: Statuses }) {
  return (
    <div className="ob-checklist" data-testid="checklist-card">
      {groupByType(requestIds).map((g) => (
        <div key={g.type} className="ob-group">
          <div className="ob-group-title">{TYPE_LABELS[g.type]}</div>
          {g.ids.map((id) => (
            <div key={id} className="ob-check-row" data-request={id}>
              <span className="ob-check-title">{getRequest(id).title}</span>
              <StatusChip status={statuses[id]} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/** One card per filed request. */
export function FiledCards({ requestIds, statuses }: { requestIds: string[]; statuses: Statuses }) {
  return (
    <div className="ob-filed" data-testid="filed-cards">
      {requestIds.map((id) => {
        const r = getRequest(id);
        return (
          <div key={id} className="ob-filed-card" data-testid="filed-card" data-request={id}>
            <div className="ob-filed-head">
              <span className="req-id">{r.id}</span>
              <StatusChip status={statuses[id]} />
            </div>
            <div className="ob-filed-title">{r.title}</div>
            <dl>
              <dt>System</dt>
              <dd>{r.system}</dd>
              <dt>Approver</dt>
              <dd data-testid={`approver-${id}`}>{getApprover(r).name}</dd>
              <dt>Typical wait</dt>
              <dd>{r.typicalWait}</dd>
              <dt>Filed</dt>
              <dd data-testid="filed-at">
                {DAY_LABELS[r.dayFiled]} · {r.timeFiled}
              </dd>
            </dl>
          </div>
        );
      })}
    </div>
  );
}

/** Exact instructions for a step that still needs the new hire. */
export function InstructionsCard({ stepId }: { stepId: string }) {
  const h = getHumanStep(stepId);
  const r = getRequest(h.requestId);
  return (
    <div className="ob-instructions" data-testid="instructions-card">
      <div className="ob-instructions-title">{h.title}</div>
      <dl>
        <dt>Form</dt>
        <dd>{h.form}</dd>
        <dt>Where</dt>
        <dd>{h.whereToFind}</dd>
        <dt>What to write</dt>
        <dd>{h.whatToWrite}</dd>
        <dt>Who approves</dt>
        <dd>{getPerson(h.approverId).name}</dd>
        <dt>Typical wait</dt>
        <dd>{h.typicalWait}</dd>
        <dt>Unblocks</dt>
        <dd>
          <span className="req-id">{r.id}</span> {r.title}
        </dd>
      </dl>
      <KbSource docId={h.docId} compact />
    </div>
  );
}

/** Side panel: the new hire's checklist with progress. */
export function ChecklistPanel({ requestIds, statuses, title }: { requestIds: string[]; statuses: Statuses; title: string }) {
  const done = requestIds.filter((id) => statuses[id] === 'done').length;
  const complete = done === requestIds.length;
  return (
    <div className="ob-panel" data-testid="checklist-panel">
      <h3>{title}</h3>
      <div className="ob-progress" aria-label={`${done} of ${requestIds.length} done`}>
        <div className="ob-progress-bar" style={{ width: `${(done / requestIds.length) * 100}%` }} />
      </div>
      <div className="ob-progress-label" data-testid="checklist-progress">
        {done}/{requestIds.length} done
      </div>
      {complete && (
        <div className="ob-complete" data-testid="fully-set-up">
          ✓ Fully set up
        </div>
      )}
      <ChecklistCard requestIds={requestIds} statuses={statuses} />
    </div>
  );
}

/** Compact status table (manager view, Slack). */
export function StatusTable({ requestIds, statuses }: { requestIds: string[]; statuses: Statuses }) {
  return (
    <table className="ob-status-table" data-testid="status-table">
      <tbody>
        {requestIds.map((id) => {
          const r = getRequest(id);
          return (
            <tr key={id} data-request={id}>
              <td className="req-id">{r.id}</td>
              <td>{r.title}</td>
              <td data-status-cell={statuses[id]}>
                <StatusChip status={statuses[id]} />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/**
 * Blocked new hires and their milestone, computed from the dataset for a moment.
 * Shows only shared fields: name, milestone, date (blocked since).
 */
export function BlockedList({ day, time }: { day: Day; time?: string }) {
  const rows = blockedAt(day, time);
  return (
    <ul className="ob-blocked" data-testid="blocked-list">
      {rows.map((b) => (
        <li key={b.personId} data-person={b.personId} data-milestone={b.milestone.id}>
          <b>{getPerson(b.personId).name}</b>: blocked on <b>{b.milestone.label}</b> since {DAY_LABELS[b.since]}
        </li>
      ))}
    </ul>
  );
}
