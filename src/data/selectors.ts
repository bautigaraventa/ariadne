/**
 * Read-only helpers over the shared dataset. Scenes use these instead of
 * copying values, so a change in dataset.ts shows up everywhere.
 */
import {
  DAY_LABELS,
  KB_DOCUMENTS,
  KB_TOPICS,
  MILESTONES,
  NEW_HIRE,
  PEOPLE,
  REQUESTS,
  type Day,
  type KbDocument,
  type KbTopic,
  type OnboardingRequest,
  type Person,
  type RequestStatus,
} from './dataset';

export function getPerson(id: string): Person {
  const p = PEOPLE.find((x) => x.id === id);
  if (!p) throw new Error(`Unknown person id "${id}" in dataset`);
  return p;
}

export function getRequest(id: string): OnboardingRequest {
  const r = REQUESTS.find((x) => x.id === id);
  if (!r) throw new Error(`Unknown request id "${id}" in dataset`);
  return r;
}

export function getKbDoc(id: string): KbDocument {
  const d = KB_DOCUMENTS.find((x) => x.id === id);
  if (!d) throw new Error(`Unknown knowledge-base doc id "${id}" in dataset`);
  return d;
}

export const getApprover = (r: OnboardingRequest): Person => getPerson(r.approverId);
export const getManager = (): Person => getPerson(NEW_HIRE.managerId);
export const getVendorManager = (): Person => getPerson(NEW_HIRE.vendorManagerId);

/** End-of-day status of a request on a given day. */
export const statusOn = (r: OnboardingRequest, day: Day): RequestStatus => r.statusByDay[day];

/** Map of request id -> status for a day: the usual starting point for scene state. */
export function statusesOnDay(day: Day): Record<string, RequestStatus> {
  return Object.fromEntries(REQUESTS.map((r) => [r.id, statusOn(r, day)]));
}

export const milestonesReachedBy = (day: Day) => MILESTONES.filter((m) => m.day <= day);

export const stuckRequests = () => REQUESTS.filter((r) => r.escalation);

export const dayLabel = (day: Day) => DAY_LABELS[day];

/** Calendar date for an onboarding day (Day 1 = start date). Day 0 = the business day before. */
export function dateOfDay(day: Day): Date {
  const d = new Date(`${NEW_HIRE.startDate}T09:00:00`);
  d.setDate(d.getDate() + (day === 0 ? -3 : day - 1)); // start is a Monday; day 0 = previous Friday
  return d;
}

export const formatShortDate = (d: Date) =>
  d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

export function getKbTopic(id: string): KbTopic {
  const t = KB_TOPICS.find((x) => x.id === id);
  if (!t) throw new Error(`Unknown knowledge-base topic id "${id}" in dataset`);
  return t;
}

/** "Mon, Jan 11, 2027" style date for a YYYY-MM-DD string. */
export const formatLongDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

/** "Nov 15, 2026" for a YYYY-MM-DD string. */
export const formatDocDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
