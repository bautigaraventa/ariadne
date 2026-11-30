import type { ReactNode } from 'react';
import { resolveTheme, type ThemeId } from '../theme/themes';

/**
 * Apply a look to part of a scene (for scenes that switch between products,
 * e.g. webmail then a Service Desk console). Falls back to 'neutral' when the
 * matching reference screenshot is missing, like a scene's own theme.
 */
export function Themed({ theme, children, className = '' }: { theme: ThemeId; children: ReactNode; className?: string }) {
  const resolved = resolveTheme(theme);
  return (
    <div className={`theme-${resolved} themed ${className}`} data-theme={resolved}>
      {children}
    </div>
  );
}
