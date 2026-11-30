/**
 * Scene looks. Each look is tied to one item of the reference-screenshot set.
 * If that item is missing (see screenshot-status.json, written by
 * `npm run check:screenshots`), the scene renders in the 'neutral' look instead
 * of failing — so a scene can be built before its screenshot arrives.
 *
 * The CSS for each look lives in themes.css under `.theme-<id>`.
 */
import screenshotStatus from './screenshot-status.json';

export type ThemeId =
  | 'cvs'
  | 'teams'
  | 'email'
  | 'slack'
  | 'servicedesk'
  | 'docs'
  | 'artemis'
  | 'chiron'
  | 'neutral';

export type ScreenshotKey =
  | 'cvs-brand'
  | 'email'
  | 'teams'
  | 'slack'
  | 'servicedesk'
  | 'docs'
  | 'artemis'
  | 'chiron';

export const THEME_SCREENSHOT: Record<Exclude<ThemeId, 'neutral'>, ScreenshotKey> = {
  cvs: 'cvs-brand',
  teams: 'teams',
  email: 'email',
  slack: 'slack',
  servicedesk: 'servicedesk',
  docs: 'docs',
  artemis: 'artemis',
  chiron: 'chiron',
};

export type ScreenshotState = 'present' | 'partial' | 'missing';

interface StatusFile {
  items: { key: string; status: string }[];
}

export function screenshotState(key: ScreenshotKey, status: StatusFile = screenshotStatus as StatusFile): ScreenshotState {
  return (status.items.find((i) => i.key === key)?.status as ScreenshotState | undefined) ?? 'missing';
}

/** The look a scene actually gets: its own, or 'neutral' if its screenshot is missing. */
export function resolveTheme(theme: ThemeId, status: StatusFile = screenshotStatus as StatusFile): ThemeId {
  if (theme === 'neutral') return theme;
  return screenshotState(THEME_SCREENSHOT[theme], status) === 'missing' ? 'neutral' : theme;
}
