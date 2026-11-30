import type { Demo } from '../engine/useDemo';

/**
 * Presenter controls: back, next, jump to a scene by name, reset, hide, presenter view.
 * Rendered OUTSIDE the 1920×1080 stage and removable with "H", so a screen
 * recording shows only the demo.
 */
export function ControlBar({
  demo,
  onHide,
  onOpenPresenter,
  variant = 'overlay',
}: {
  demo: Demo;
  onHide?: () => void;
  onOpenPresenter?: () => void;
  variant?: 'overlay' | 'inline';
}) {
  return (
    <div className={`controlbar is-${variant}`} data-testid="controls" role="toolbar" aria-label="Presenter controls">
      <button type="button" onClick={demo.back} disabled={demo.atStart} title="Back (← / PageUp)">
        ← Back
      </button>
      <button type="button" className="is-primary" onClick={demo.next} disabled={demo.atEnd} title="Next (→ / Space / PageDown)">
        Next →
      </button>
      <select
        aria-label="Jump to scene"
        value={demo.scene.id}
        onChange={(e) => {
          demo.jump(e.target.value);
          e.target.blur();
        }}
      >
        {demo.scenes.map((s, i) => (
          <option key={s.id} value={s.id}>
            {i + 1}. {s.title}
          </option>
        ))}
      </select>
      <span className="controlbar-progress" data-testid="progress">
        Step {demo.pos.step + 1}/{demo.scene.steps.length} · {demo.progress.index + 1}/{demo.progress.total}
      </span>
      <button type="button" onClick={demo.reset} title="Reset to the beginning (R / Home)">
        ⟲ Reset
      </button>
      {onOpenPresenter && (
        <button type="button" onClick={onOpenPresenter} title="Open presenter view with speaker notes (P)">
          Presenter view
        </button>
      )}
      {onHide && (
        <button type="button" onClick={onHide} title="Hide controls (H)">
          Hide
        </button>
      )}
    </div>
  );
}
