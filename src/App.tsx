import { useState } from 'react';
import { SceneRenderer } from './components/SceneRenderer';
import { Stage } from './components/Stage';
import { useDemo, useKeyboard } from './engine/useDemo';
import { ControlBar } from './presenter/ControlBar';
import { PresenterView } from './presenter/PresenterView';
import { SCENES } from './scenes';

const params = new URLSearchParams(window.location.search);

export function openPresenterWindow() {
  const url = new URL(window.location.href);
  url.searchParams.set('presenter', '');
  window.open(url.toString(), 'ariadne-presenter', 'width=1400,height=860');
}

export default function App() {
  const demo = useDemo(SCENES);
  if (params.has('presenter')) return <PresenterView demo={demo} />;
  return <PresentedView demo={demo} />;
}

/** The screen the audience sees. ?clean starts with controls hidden (for recording). */
function PresentedView({ demo }: { demo: ReturnType<typeof useDemo> }) {
  const [controls, setControls] = useState(!params.has('clean'));
  const toggle = () => setControls((c) => !c);
  useKeyboard({ next: demo.next, back: demo.back, reset: demo.reset, toggleControls: toggle, openPresenter: openPresenterWindow });
  return (
    <>
      <Stage>
        <SceneRenderer scene={demo.scene} state={demo.state} fresh={demo.fresh} />
      </Stage>
      {controls && <ControlBar demo={demo} onHide={toggle} onOpenPresenter={openPresenterWindow} />}
    </>
  );
}
