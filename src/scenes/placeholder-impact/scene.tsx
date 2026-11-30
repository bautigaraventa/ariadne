/**
 * PLACEHOLDER two-step scene — the smallest possible scene (see docs/SCENE_GUIDE.md).
 * The real "Impact finale" scene replaces it; delete this folder then.
 */
import { CvsLogo } from '../../components/CvsLogo';
import { BRAND } from '../../config/brand';
import { PITCH } from '../../data/dataset';
import { initialState, setExtra } from '../../engine/helpers';
import type { Scene, SceneViewProps } from '../../engine/types';
import './impact.css';

function View({ state }: SceneViewProps) {
  const showRecovered = state.extra.recovered === true;
  return (
    <div className="impact">
      <CvsLogo height={56} />
      <h1>From day one to productive, without the labyrinth.</h1>
      <div className="impact-row">
        <div className="impact-tile">
          <span>Blocked days per new hire today</span>
          <strong>{PITCH.blockedDaysToday}</strong>
        </div>
        <div className="impact-tile is-accent">
          <span>With {BRAND.agentName}</span>
          <strong>{PITCH.blockedDaysWithAriadne}</strong>
        </div>
        {showRecovered && (
          <div className="impact-tile" data-testid="recovered">
            <span>Hours recovered per {PITCH.groupSize} new hires</span>
            <strong>{PITCH.hoursRecovered}</strong>
          </div>
        )}
      </div>
    </div>
  );
}

const scene: Scene = {
  id: 'placeholder-impact',
  title: 'Placeholder — Impact',
  order: 90,
  theme: 'cvs',
  initialState: initialState(3),
  steps: [
    {
      id: 'days',
      label: 'Blocked days: before and after',
      notes: {
        talkingPoint: 'What changed for Maria changes for every new hire.',
        figure: `${PITCH.blockedDaysToday} → ${PITCH.blockedDaysWithAriadne} blocked days.`,
      },
    },
    {
      id: 'hours',
      label: 'Hours recovered',
      notes: {
        talkingPoint: 'For one vendor, in one wave.',
        figure: `${PITCH.hoursRecovered} hours, ${PITCH.valueRecovered} at the example rate of ${PITCH.exampleRate}.`,
      },
      apply: setExtra({ recovered: true }),
    },
  ],
  View,
};

export default scene;
