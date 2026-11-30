/**
 * Small, pure building blocks for step `apply` functions.
 * Compose them:  apply: all(setDay(2, '9:00 AM'), say('m5', 'agent', 'Morning!'))
 */
import type { Day, RequestStatus } from '../data/dataset';
import { statusesAt, statusesOnDay } from '../data/selectors';
import type { ChatCard, ChatMessage, DemoState } from './types';

type Update = (s: DemoState) => DemoState;

/** Initial state helper. Request statuses default to the dataset's statuses for `day`. */
export function initialState(day: Day, overrides: Partial<DemoState> = {}): DemoState {
  return {
    day,
    view: 'main',
    messages: [],
    requestStatuses: statusesOnDay(day),
    extra: {},
    ...overrides,
  };
}

/** Apply several updates in order. */
export const all =
  (...fns: Update[]): Update =>
  (s) =>
    fns.reduce((acc, f) => f(acc), s);

/** Append a chat message. `from` = dataset person id or 'agent'. */
export const say =
  (id: string, from: ChatMessage['from'], text: string, card?: ChatCard, thread?: string): Update =>
  (s) => ({ ...s, messages: [...s.messages, thread ? { id, from, text, card, thread } : { id, from, text, card }] });

/** Move the day clock. Also moves every request to its dataset status for that day. */
export const setDay =
  (day: Day, time?: string): Update =>
  (s) => ({ ...s, day, time, requestStatuses: statusesOnDay(day) });

/**
 * Move the clock (day + time) and recompute EVERY request status from the
 * dataset for that moment (filing time, escalation time…). Prefer this over
 * setStatuses: what is on screen then always matches the dataset.
 */
export const setClock =
  (day: Day, time: string): Update =>
  (s) => ({ ...s, day, time, requestStatuses: statusesAt(day, time) });

/** Move only the time-of-day hint. */
export const setTime =
  (time: string | undefined): Update =>
  (s) => ({ ...s, time });

/** Override one or more request statuses (e.g. "filed" mid-day). */
export const setStatuses =
  (patch: Record<string, RequestStatus>): Update =>
  (s) => ({ ...s, requestStatuses: { ...s.requestStatuses, ...patch } });

/** Set every request to a status. */
export const setAllStatuses =
  (status: RequestStatus): Update =>
  (s) => ({
    ...s,
    requestStatuses: Object.fromEntries(Object.keys(s.requestStatuses).map((k) => [k, status])),
  });

/** Switch the scene's sub-screen. */
export const showView =
  (view: string): Update =>
  (s) => ({ ...s, view });

/** Set scene-specific extras. */
export const setExtra =
  (patch: Record<string, unknown>): Update =>
  (s) => ({ ...s, extra: { ...s.extra, ...patch } });
