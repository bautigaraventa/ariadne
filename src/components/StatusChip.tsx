import { STATUS_LABELS, type RequestStatus } from '../data/dataset';

export function StatusChip({ status }: { status: RequestStatus }) {
  return (
    <span className={`status-chip status-${status}`} data-status={status}>
      {STATUS_LABELS[status]}
    </span>
  );
}
