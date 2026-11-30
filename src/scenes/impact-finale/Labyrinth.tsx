/**
 * A timeline drawn as Ariadne's thread through a labyrinth (original SVG).
 * 'today': requests one after another, the thread winding with dead ends.
 * 'ariadne': every request from Day 1 in parallel, the thread going straight.
 * Bars come from the dataset selectors (todayTimeline / ariadneTimeline).
 */
import { getRequest, type TimelineBar } from '../../data/selectors';

export const DAYS_ON_AXIS = 10;
const LABEL_W = 300;
const PX_PER_DAY = 92;
const ROW_H = 25;
const TOP = 34;
export const LAB_W = LABEL_W + DAYS_ON_AXIS * PX_PER_DAY + 24;
const x = (days: number) => LABEL_W + days * PX_PER_DAY;

/** Deterministic faint maze walls (no randomness between renders). */
function mazeWalls(height: number) {
  const walls: string[] = [];
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let cx = LABEL_W; cx < LAB_W - 30; cx += 46) {
    for (let cy = TOP; cy < height - 10; cy += 46) {
      walls.push(rnd() > 0.5 ? `M${cx} ${cy}h46` : `M${cx} ${cy}v46`);
    }
  }
  return walls.join(' ');
}

export function Labyrinth({
  kind,
  bars,
  shown,
  thread,
  finishLabel,
}: {
  kind: 'today' | 'ariadne';
  bars: TimelineBar[];
  /** How many bars are visible (they build up step by step). */
  shown: number;
  /** Draw the thread (and finish flag) once the bars are in. */
  thread: boolean;
  finishLabel?: string;
}) {
  const height = TOP + bars.length * ROW_H + 30;
  const visible = bars.slice(0, shown);
  const y = (i: number) => TOP + i * ROW_H + ROW_H / 2;
  const end = visible.length ? Math.max(...visible.map((b) => b.end)) : 0;

  let path = '';
  if (kind === 'today' && visible.length) {
    // Winding thread: along each bar, then a detour down to the next with a dead end.
    path = `M${x(visible[0].start)} ${y(0)}`;
    visible.forEach((b, i) => {
      path += ` H${x(b.end)}`;
      if (i < visible.length - 1) path += ` c18 0 -24 ${ROW_H * 0.5} 0 ${ROW_H}`;
    });
  }

  return (
    <svg
      className={`lab lab-${kind}`}
      width={LAB_W}
      height={height}
      viewBox={`0 0 ${LAB_W} ${height}`}
      data-testid={`labyrinth-${kind}`}
    >
      <path d={mazeWalls(height)} className="lab-walls" />
      {Array.from({ length: DAYS_ON_AXIS }, (_, d) => (
        <g key={d}>
          <line x1={x(d)} x2={x(d)} y1={TOP - 8} y2={height - 24} className="lab-grid" />
          <text x={x(d) + PX_PER_DAY / 2} y={18} className="lab-day">
            Day {d + 1}
          </text>
        </g>
      ))}
      {visible.map((b, i) => {
        const r = getRequest(b.requestId);
        return (
          <g
            key={b.requestId}
            className="lab-row"
            data-testid={`bar-${kind}`}
            data-request={b.requestId}
            data-start={b.start}
            data-end={b.end}
          >
            <text x={LABEL_W - 12} y={y(i) + 5} className="lab-label">
              {r.title.length > 34 ? `${r.title.slice(0, 33)}…` : r.title}
            </text>
            <rect x={x(b.start) + 2} y={y(i) - 8} width={Math.max(6, (b.end - b.start) * PX_PER_DAY - 4)} height={16} rx={4} className="lab-bar" />
          </g>
        );
      })}
      {kind === 'today' &&
        visible.slice(0, -1).map((b, i) => (
          // Dead ends: a short spur off the thread at every hand-off ("who do I ask?").
          <g key={`dead-${b.requestId}`} className="lab-dead">
            <path d={`M${x(b.end) + 6} ${y(i) + ROW_H / 2} h30 v10`} />
            <text x={x(b.end) + 38} y={y(i) + ROW_H / 2 + 18}>×</text>
          </g>
        ))}
      {path && <path d={path} className="lab-thread is-winding" />}
      {thread && kind === 'ariadne' && (
        <path d={`M${x(0)} ${height - 14} H${x(end)}`} className="lab-thread is-straight" data-testid="ariadne-thread" />
      )}
      {thread && finishLabel && (() => {
        const w = finishLabel.length * 8.4 + 18;
        // Put the label on the left of the finish line when it would overflow on the right.
        const lx = x(end) + 6 + w > LAB_W ? x(end) - 6 - w : x(end) + 6;
        return (
          <g className="lab-finish" data-testid={`finish-${kind}`}>
            <line x1={x(end)} x2={x(end)} y1={TOP - 8} y2={height - 6} />
            <rect x={lx} y={height - 30} width={w} height={24} rx={12} />
            <text x={lx + 9} y={height - 13}>
              {finishLabel}
            </text>
          </g>
        );
      })()}
    </svg>
  );
}
