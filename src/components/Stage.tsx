import { useEffect, useState, type ReactNode } from 'react';

export const STAGE_W = 1920;
export const STAGE_H = 1080;

/**
 * Fixed 1920×1080 canvas scaled to fit its container (letterboxed).
 * Every screen is designed once at 1920×1080, so a screen recording and a
 * laptop screen show exactly the same layout.
 */
export function Stage({ children, width, height }: { children: ReactNode; width?: number; height?: number }) {
  const [size, setSize] = useState(() => ({ w: width ?? window.innerWidth, h: height ?? window.innerHeight }));
  useEffect(() => {
    if (width && height) {
      setSize({ w: width, h: height });
      return;
    }
    const onResize = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [width, height]);
  const scale = Math.min(size.w / STAGE_W, size.h / STAGE_H);
  return (
    <div className="stage-outer" style={{ width: size.w, height: size.h }}>
      <div
        className="stage"
        data-testid="stage"
        style={{
          width: STAGE_W,
          height: STAGE_H,
          transform: `translate(${(size.w - STAGE_W * scale) / 2}px, ${(size.h - STAGE_H * scale) / 2}px) scale(${scale})`,
        }}
      >
        {children}
      </div>
    </div>
  );
}
