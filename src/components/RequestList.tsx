import type { RequestStatus } from '../data/dataset';
import { getApprover, getRequest } from '../data/selectors';
import { StatusChip } from './StatusChip';

/**
 * Requests as rows: title, system, approver (resolved from the dataset), typical
 * wait and current status. Every field comes from dataset.ts — change it there.
 */
export function RequestList({
  requestIds,
  statuses,
  compact = false,
}: {
  requestIds: string[];
  statuses: Record<string, RequestStatus>;
  compact?: boolean;
}) {
  return (
    <table className={`request-list${compact ? ' is-compact' : ''}`}>
      <thead>
        <tr>
          <th>Request</th>
          {!compact && <th>System</th>}
          <th>Approver</th>
          <th>Typical wait</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        {requestIds.map((id) => {
          const r = getRequest(id);
          return (
            <tr key={id} data-request={id}>
              <td>
                <span className="req-id">{r.id}</span> {r.title}
              </td>
              {!compact && <td>{r.system}</td>}
              <td data-testid={`approver-${id}`}>{getApprover(r).name}</td>
              <td>{r.typicalWait}</td>
              <td>
                <StatusChip status={statuses[id] ?? r.statusByDay[0]} />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
