import { SceneRenderer } from '../components/SceneRenderer';
import { Stage } from '../components/Stage';
import type { Demo } from '../engine/useDemo';
import { useKeyboard } from '../engine/useDemo';
import { ControlBar } from './ControlBar';

/**
 * Presenter-only window (open with "P" or ?presenter). Shows the speaker notes,
 * the next step and a live preview. Kept in sync with the presented window.
 * Speaker notes are rendered ONLY here.
 */
export function PresenterView({ demo }: { demo: Demo }) {
  useKeyboard({ next: demo.next, back: demo.back, reset: demo.reset });
  const { scene, step, nextStep } = demo;
  return (
    <div className="presenter" data-testid="presenter-view">
      <section className="presenter-preview">
        <div className="presenter-preview-frame">
          <Stage width={960} height={540}>
            <SceneRenderer scene={scene} state={demo.state} fresh={[]} />
          </Stage>
        </div>
        <ControlBar demo={demo} variant="inline" />
        <p className="presenter-keys">
          Keys: → Space PageDown = next · ← PageUp = back · R Home = reset · in the presented window: H = hide controls
        </p>
      </section>
      <section className="presenter-notes" data-testid="speaker-notes">
        <div className="presenter-eyebrow">
          Scene {demo.pos.scene + 1}/{demo.scenes.length} · {scene.title}
        </div>
        <h1>
          {demo.pos.step + 1}. {step.label}
        </h1>
        <p className="presenter-talk">{step.notes.talkingPoint}</p>
        {step.notes.figure && (
          <p className="presenter-figure">
            <span>Figure to mention</span>
            {step.notes.figure}
          </p>
        )}
        <div className="presenter-next">
          <span>Next</span>
          {nextStep ? (
            <>
              {nextStep.scene.id !== scene.id && <em>{nextStep.scene.title} — </em>}
              {nextStep.step.label}
            </>
          ) : (
            <em>End of the script</em>
          )}
        </div>
      </section>
    </div>
  );
}
