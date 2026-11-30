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
}

export type ChatCard =
  | { kind: 'requests'; title: string; requestIds: string[] }
  | { kind: 'actions'; title: string; actions: string[] }
  | { kind: 'note'; title: string; body: string }
  /** Step-by-step answer from a knowledge-base topic, with its cited source. */
  | { kind: 'kb-answer'; topicId: string };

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
