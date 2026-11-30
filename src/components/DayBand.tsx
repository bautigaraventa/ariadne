import { DAYS, DAY_LABELS, type Day } from '../data/dataset';
import { dateOfDay, formatShortDate } from '../data/selectors';

export const DAY_BAND_H = 72;

/**
 * The visible day clock. Driven only by the script (state.day / state.time),
 * so jumps in time are obvious to the audience.
 */
export function DayBand({ day, time }: { day: Day; time?: string }) {
  return (
    <div className="dayband" data-testid="day-indicator" data-day={day}>
      <ol className="dayband-track">
        {DAYS.map((d) => (
          <li key={d} className={d === day ? 'is-current' : d < day ? 'is-past' : ''}>
            <span className="dayband-dot" />
            <span className="dayband-label">{DAY_LABELS[d]}</span>
          </li>
        ))}
      </ol>
      <div className="dayband-now">
        <strong data-testid="day-label">{DAY_LABELS[day]}</strong>
        <span>
          {formatShortDate(dateOfDay(day))}
          {time ? ` · ${time}` : ''}
        </span>
      </div>
    </div>
  );
}
