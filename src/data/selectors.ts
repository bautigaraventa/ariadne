/**
 * Read-only helpers over the shared dataset. Scenes use these instead of
 * copying values, so a change in dataset.ts shows up everywhere.
 */
import {
  DAYS,
  TODAY_STAGES,
  WAIT_DAYS,
  DAY_LABELS,
  WAVE,
  DEMO_TODAY,
  KB_REVISIONS,
  REVIEW_REMINDER_DAYS,
  HUMAN_STEPS,
  KB_DOCUMENTS,
  KB_TOPICS,
  MILESTONES,
  NEW_HIRE,
  PEOPLE,
  REQUESTS,
  type Day,
  type KbDocument,
  type KbTopic,
  type Milestone,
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

/** "9:06 AM" -> minutes since midnight. */
export function toMinutes(time: string): number {
  const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(time.trim());
  if (!m) throw new Error(`Bad time "${time}" (expected e.g. "9:06 AM")`);
  return ((Number(m[1]) % 12) + (m[3].toUpperCase() === 'PM' ? 12 : 0)) * 60 + Number(m[2]);
}

/**
 * Status of a request at a moment (day + optional time of day), straight from
 * the dataset: not filed before its filing time, escalated from its escalation
 * time, otherwise the status for that day. Without a time: end of that day.
 */
export function statusAt(r: OnboardingRequest, day: Day, time?: string): RequestStatus {
  const t = time === undefined ? 24 * 60 : toMinutes(time);
  if (day < r.dayFiled || (day === r.dayFiled && t < toMinutes(r.timeFiled))) return 'not_filed';
  if (r.escalation && day === r.escalation.day && t >= toMinutes(r.escalation.time)) return 'escalated';
  return r.statusByDay[day];
}

export function statusesAt(day: Day, time?: string): Record<string, RequestStatus> {
  return Object.fromEntries(REQUESTS.map((r) => [r.id, statusAt(r, day, time)]));
}

export function getHumanStep(id: string) {
  const h = HUMAN_STEPS.find((x) => x.id === id);
  if (!h) throw new Error(`Unknown human step id "${id}" in dataset`);
  return h;
}

/** Map of request id -> status at the START of a day (dataset statusByDay). */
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

// ---------------------------------------------------------------------------
// Knowledge-base revisions and freshness
// ---------------------------------------------------------------------------

const revisionsFor = (ids: readonly string[] = []) => KB_REVISIONS.filter((r) => ids.includes(r.id));

/** A topic's steps with the given owner revisions applied (none = the original document). */
export function topicSteps(topicId: string, revisionIds: readonly string[] = []): string[] {
  const steps = [...getKbTopic(topicId).steps];
  for (const r of revisionsFor(revisionIds)) if (r.topicId === topicId) steps[r.stepIndex] = r.after;
  return steps;
}

/** A document's last-reviewed date with the given revisions applied. */
export function docLastReviewed(docId: string, revisionIds: readonly string[] = []): string {
  const revs = revisionsFor(revisionIds).filter((r) => r.docId === docId);
  return revs.length ? revs[revs.length - 1].reviewedOn : getKbDoc(docId).lastReviewed;
}

export function getRevision(id: string) {
  const r = KB_REVISIONS.find((x) => x.id === id);
  if (!r) throw new Error(`Unknown revision id "${id}" in dataset`);
  return r;
}

/** Whole days between a YYYY-MM-DD date and the demo's "today". */
export function daysSince(iso: string, today: string = DEMO_TODAY): number {
  return Math.round((Date.parse(`${today}T12:00:00Z`) - Date.parse(`${iso}T12:00:00Z`)) / 86_400_000);
}

/** Documents not reviewed in REVIEW_REMINDER_DAYS (as of DEMO_TODAY). */
export const staleDocs = () => KB_DOCUMENTS.filter((d) => daysSince(d.lastReviewed) > REVIEW_REMINDER_DAYS);

/** Artemis adoption counter: new hires in the dataset who used the agent (all of them, in the story). */
export function artemisAdoption() {
  const newHires = PEOPLE.filter((p) => p.role === 'new-hire').length;
  return { used: newHires, total: newHires };
}

// ---------------------------------------------------------------------------
// Milestones (optional Chiron view)
// ---------------------------------------------------------------------------

export type MilestoneState = 'reached' | 'pending' | 'blocked';

export interface MilestoneAt {
  milestone: Milestone;
  state: MilestoneState;
  /** Day reached (reached) or blocked since (blocked). */
  day?: Day;
}

const isStuck = (s: RequestStatus) => s === 'stuck' || s === 'escalated';

function requestRuleMet(m: Milestone, statuses: Record<string, RequestStatus>) {
  const ids = m.requestIds ?? [];
  return m.rule === 'filed' ? ids.every((id) => statuses[id] !== 'not_filed') : ids.every((id) => statuses[id] === 'done');
}

/** Has a milestone of the main new hire been reached at a moment? */
function mainReached(m: Milestone, day: Day, time?: string): boolean {
  if (!m.requestIds) {
    if (day !== m.day) return day > m.day;
    return time === undefined || m.time === undefined || toMinutes(time) >= toMinutes(m.time);
  }
  return requestRuleMet(m, statusesAt(day, time));
}

/** First day (0..day) on which a condition holds, checking `time` on the last day. */
function firstDay(day: Day, time: string | undefined, holds: (d: Day, t?: string) => boolean): Day | undefined {
  for (const d of DAYS) {
    if (d > day) break;
    if (holds(d, d === day ? time : undefined)) return d;
  }
  return undefined;
}

/**
 * Milestones of a new hire in the wave at a moment. For the main new hire they
 * are derived from the request statuses (so they match every other scene); a
 * milestone is 'blocked' when it is the first unreached one waiting on a stuck
 * or escalated request. Other wave hires use their WAVE entry.
 */
export function milestonesAt(personId: string, day: Day, time?: string): MilestoneAt[] {
  const shared = MILESTONES.filter((m) => m.sharedWithVendor);
  if (personId === NEW_HIRE.id) {
    const statuses = statusesAt(day, time);
    const attributed = new Set<string>();
    return shared.map((m) => {
      if (mainReached(m, day, time)) return { milestone: m, state: 'reached' as const, day: firstDay(day, time, (d, t) => mainReached(m, d, t)) };
      const stuck = (m.requestIds ?? []).filter((id) => isStuck(statuses[id]) && !attributed.has(id));
      if (stuck.length) {
        stuck.forEach((id) => attributed.add(id));
        const since = firstDay(day, time, (d, t) => stuck.some((id) => isStuck(statusesAt(d, t)[id])));
        return { milestone: m, state: 'blocked' as const, day: since };
      }
      return { milestone: m, state: 'pending' as const };
    });
  }
  const w = WAVE.find((x) => x.personId === personId);
  if (!w) throw new Error(`"${personId}" is not in the wave`);
  return shared.map((m) => {
    const r = w.reached?.[m.id];
    if (r !== undefined && r <= day) return { milestone: m, state: 'reached' as const, day: r };
    if (w.blocked?.milestoneId === m.id && day >= w.blocked.fromDay) return { milestone: m, state: 'blocked' as const, day: w.blocked.fromDay };
    return { milestone: m, state: 'pending' as const };
  });
}

/** Who in the wave is blocked at a moment, and on which milestone. */
export function blockedAt(day: Day, time?: string) {
  return WAVE.flatMap((w) =>
    milestonesAt(w.personId, day, time)
      .filter((x) => x.state === 'blocked')
      .map((x) => ({ personId: w.personId, milestone: x.milestone, since: x.day! })),
  );
}

// ---------------------------------------------------------------------------
// Impact finale timelines
// ---------------------------------------------------------------------------

/** First day a request is done (its approval day), from the dataset clock. */
export function approvalDay(r: OnboardingRequest): Day {
  const d = DAYS.find((day) => statusAt(r, day) === 'done');
  if (d === undefined) throw new Error(`${r.id} is never done in Days 0–3`);
  return d;
}

export interface TimelineBar {
  requestId: string;
  stageId: string;
  /** Business-day offsets from the start of Day 1 (0 = Day 1 morning). */
  start: number;
  end: number;
}

/** Today: every request discovered after the previous one is solved. */
export function todayTimeline(): TimelineBar[] {
  let t = 0;
  return TODAY_STAGES.flatMap((stage) =>
    stage.requestIds.map((id) => {
      const r = getRequest(id);
      const dur = WAIT_DAYS[r.typicalWait];
      if (dur === undefined) throw new Error(`No WAIT_DAYS for "${r.typicalWait}"`);
      const bar = { requestId: id, stageId: stage.id, start: t, end: t + dur };
      t += dur;
      return bar;
    }),
  );
}

/** With the agent: everything filed on its filing day, done on its approval day. */
export function ariadneTimeline(): TimelineBar[] {
  return REQUESTS.map((r) => ({ requestId: r.id, stageId: 'all', start: r.dayFiled - 1, end: approvalDay(r) }));
}
