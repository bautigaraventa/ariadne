import type { DemoState, Scene } from '../engine/types';
import { resolveTheme } from '../theme/themes';
import { DayBand } from './DayBand';

/**
 * What the audience sees: the day clock + the current scene in its look.
 * Contains no presenter information (notes, step numbers, controls).
 */
export function SceneRenderer({ scene, state, fresh }: { scene: Scene; state: DemoState; fresh: string[] }) {
  const theme = resolveTheme(scene.theme);
  const View = scene.View;
  const showDay = scene.showDayIndicator !== false;
  return (
    <div className={`scene-root theme-${theme}`} data-scene={scene.id} data-theme={theme}>
      {showDay && <DayBand day={state.day} time={state.time} />}
      <div className={`scene-body${showDay ? '' : ' is-full'}`}>
        <View state={state} freshMessageIds={fresh} />
      </div>
    </div>
  );
}
