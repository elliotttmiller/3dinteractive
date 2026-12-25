import { useState } from 'react';
import { commands } from '../scene/commands';
import { useViewer } from '../state/store';

const clock = (hour: number) => `${String(Math.floor(hour)).padStart(2, '0')}:${hour % 1 ? '30' : '00'}`;

export default function Controls({ has3d }: { has3d: boolean }) {
  const screen = useViewer((s) => s.screen);
  const hour = useViewer((s) => s.hour);
  const quality = useViewer((s) => s.quality);
  const { set, toBuilding } = useViewer.getState();
  const [lightOpen, setLightOpen] = useState(false);
  if (!has3d) return null;
  return <>
    <div className="tools" role="group" aria-label="Scene controls">
      {screen !== 'room' && <>
        <button type="button" className="t-zoom" aria-label="Zoom in" onClick={() => commands.zoom(0.82)}>+</button>
        <button type="button" className="t-zoom" aria-label="Zoom out" onClick={() => commands.zoom(1.2)}>−</button>
        <button type="button" className="t-rotate" aria-label="Rotate left" onClick={() => commands.rotate(1)}>↶</button>
        <button type="button" className="t-rotate" aria-label="Rotate right" onClick={() => commands.rotate(-1)}>↷</button>
        <button type="button" className="t-rotate" aria-label="Reset camera" onClick={() => commands.reset()}>◎</button>
      </>}
      <button type="button" aria-label="Time of day and quality" aria-expanded={lightOpen} onClick={() => setLightOpen((v) => !v)}>{hour >= 19 || hour < 6.5 ? '☾' : '☼'}</button>
      {screen !== 'building' && screen !== 'room' && <button type="button" aria-label="Return to building view" onClick={toBuilding}>⌂</button>}
    </div>
    {lightOpen && <div className="light-panel">
      <label htmlFor="hour">Time of day <output>{clock(hour)}</output></label>
      <input id="hour" type="range" min={6} max={21} step={0.5} value={hour} onChange={(e) => set({ hour: Number(e.target.value) })} />
      <div className="segmented" role="group" aria-label="Render quality">
        <button type="button" aria-pressed={quality === 'high'} onClick={() => set({ quality: 'high' })}>High detail</button>
        <button type="button" aria-pressed={quality === 'low'} onClick={() => set({ quality: 'low' })}>Battery saver</button>
      </div>
    </div>}
  </>;
}
