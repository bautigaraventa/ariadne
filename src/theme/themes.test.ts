import { describe, expect, it } from 'vitest';
import status from './screenshot-status.json';
import { resolveTheme, THEME_SCREENSHOT } from './themes';

describe('screenshot fallback', () => {
  it('lists all eight items of the screenshot set', () => {
    expect(status.items.map((i) => i.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it('keeps a scene look when its screenshot is present or partial', () => {
    expect(resolveTheme('teams')).toBe('teams');
    expect(resolveTheme('chiron')).toBe('chiron'); // partial counts as available
  });

  it('falls back to the neutral look when a screenshot is missing', () => {
    for (const [theme, key] of Object.entries(THEME_SCREENSHOT)) {
      const without = { items: status.items.map((i) => (i.key === key ? { ...i, status: 'missing' as const } : i)) };
      expect(resolveTheme(theme as keyof typeof THEME_SCREENSHOT, without)).toBe('neutral');
    }
  });
});
