import type { ComponentType } from 'react';
import type { Day, RequestStatus } from '../data/dataset';
import type { ThemeId } from '../theme/themes';

/** A chat message shown by a scene. `from` is a dataset person id or 'agent'. */
export interface ChatMessage {
  id: string;
  from: string | 'agent';
  text: string;
  /** Optional card rendered under the text (e.g. a request list). */
  card?: ChatCard;
  /** Conversation it belongs to, for scenes with several chats (default: 'main'). */
  thread?: string;
}

export type ChatCard =
  | { kind: 'requests'; title: string; requestIds: string[] }
  | { kind: 'actions'; title: string; actions: string[] }
  | { kind: 'note'; title: string; body: string }
  /** Step-by-step answer from a knowledge-base topic, with its cited source. */
  | {
      kind: 'kb-answer';
      topicId: string;
      flaggable?: boolean;
      /** Knowledge-base revisions in force when the answer was given (default: none). */
      revisionIds?: string[];
    }
  /** Requests grouped by type (access, software, environment, IT), with live status. */
  | { kind: 'checklist'; title: string; requestIds: string[] }
  /** One card per filed request: ID, system, approver, typical wait, filing time, live status. */
  | { kind: 'filed'; title: string; requestIds: string[] }
  /** Exact instructions for a step that still needs a human (dataset HUMAN_STEPS). */
  | { kind: 'instructions'; stepId: string }
  /** Compact table of requests with their live status (manager view, Slack). */
  | { kind: 'status-table'; title: string; requestIds: string[] }
  /** 90-day review reminder for a stale document. */
  | { kind: 'stale-reminder'; docId: string }
  /** Weekly knowledge-gap report (dataset KNOWLEDGE_GAPS). */
  | { kind: 'gap-report'; title: string }
  /** Who in the wave is blocked, and on which milestone (optional Chiron view). Shared fields only. */
  | { kind: 'blocked-list'; title: string; day: Day; time?: string };

/**
 * Everything a step can change. The engine never mutates it: each step
 * returns a new object, and the state at any position is recomputed from the
 * scene's initial state. That is what makes 'back' exact.
 */
export interface DemoState {
  day: Day;
  /** Optional finer time hint under the day, e.g. '9:05 AM'. */
  time?: string;
  /** Scene-defined sub-screen, for scenes that switch views. */
  view: string;
  messages: ChatMessage[];
  requestStatuses: Record<string, RequestStatus>;
  /** Scene-specific extras (highlights, open panels…). Keep it serialisable. */
  extra: Record<string, unknown>;
}

export interface SpeakerNotes {
  /** What to say. */
  talkingPoint: string;
  /** The pitch figure to mention, if any. */
  figure?: string;
}

export interface Step {
  /** Unique inside the scene. */
  id: string;
  /** Short label for the presenter view, e.g. "Agent files everything". */
  label: string;
  notes: SpeakerNotes;
  /** Pure function: previous state -> state after this step. Omit for "no change". */
  apply?: (s: DemoState) => DemoState;
}

export interface SceneViewProps {
  state: DemoState;
  /** Message ids that just appeared by moving forward: animate them (typing effect). */
  freshMessageIds: string[];
}

export interface Scene {
  /** Unique, URL-safe. */
  id: string;
  /** Shown in the jump control. */
  title: string;
  /** Position in the script (lower first). */
  order: number;
  /** Look of the scene. Falls back to 'neutral' when its reference screenshot is missing. */
  theme: ThemeId;
  /** Show the day clock above the scene (default true). */
  showDayIndicator?: boolean;
  /** State before the first step is applied. */
  initialState: DemoState;
  steps: Step[];
  View: ComponentType<SceneViewProps>;
}

export interface Position {
  scene: number;
  step: number;
}
