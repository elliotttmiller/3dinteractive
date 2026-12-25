import { Component, lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react';
import { getCollection, getFloor, modes, type Mode, type Room } from '../domain/building';
import { commands } from '../scene/commands';
import { useViewer, type Screen } from '../state/store';
import { connectUrl } from '../state/url';
import Controls from '../ui/Controls';
import { ContactDialog, DestinationCard, FloorChooser, PlanPanel, RoomToolbar } from '../ui/Panels';
import './app.css';
import './canopy.css';

const loadScene = () => lazy(() => import('../scene/Scene'));
const ApartmentPrototype = lazy(() => import('../features/building-viewer/components/ApartmentPrototype.jsx'));

class SceneBoundary extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  override componentDidCatch(error: unknown) { console.error(error); this.props.onFail(); }
  override render() { return this.state.failed ? null : this.props.children; }
}

function hasWebGL() {
  try {
    const context = document.createElement('canvas').getContext('webgl2');
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(context);
  } catch { return false; }
}

function useViewport() {
  const [size, setSize] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  useEffect(() => {
    const update = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return size;
}

/** Screen space taken by overlays, so the camera can frame the scene beside them. */
function overlayInsets({ w, h }: { w: number; h: number }, screen: Screen, mode: Mode, showFloors: boolean) {
  const panel = showFloors || screen === 'plan' || screen === 'destination';
  if (w <= 760) {
    if (panel) return { top: 165, right: 0, bottom: Math.round(h * 0.52) + 12, left: 0 };
    return { top: 112, right: 0, bottom: mode === 'residences' && screen === 'building' ? 250 : 230, left: 0 };
  }
  return { top: 90, right: panel ? 420 : 0, bottom: 70, left: screen === 'building' && !panel ? Math.min(520, w * 0.42) : 0 };
}

const copy: Record<Mode, [string, string, string]> = {
  residences: ['A VERTICAL FOREST CONCEPT', 'Find your place in the canopy.', 'Tap any floor on the tower, or choose one from the list.'],
  penthouse: ['FLOORS 77–92', 'Live above the treetops.', 'The crown levels, with their own plan, pool and terraces.'],
  arrival: ['GROUND LEVEL', 'Arrive through the forest.', 'The entry court, lobby and garden room.'],
};

export default function App() {
  const state = useViewer();
  const { mode, screen, floor: floorNumber, roomId, showFloors, show2d, contactOpen } = state;
  const [sample, setSample] = useState(false);
  const [heading, setHeading] = useState(0);
  const [ready, setReady] = useState(false);
  const [sceneState, setSceneState] = useState<'ok' | 'failed' | 'unavailable'>(() => (hasWebGL() ? 'ok' : 'unavailable'));
  const [Scene, setScene] = useState(loadScene);
  const [attempt, setAttempt] = useState(0);
  const viewport = useViewport();

  const floor = getFloor(floorNumber);
  const collection = getCollection(floorNumber);
  const room = floor.rooms.find((item) => item.id === roomId) ?? null;
  const has3d = sceneState === 'ok';
  const insets = useMemo(() => overlayInsets(viewport, screen, mode, showFloors), [viewport, screen, mode, showFloors]);
  const selectRoom = (item: Room) => state.selectRoom(item.id);

  useEffect(connectUrl, []);

  // A picked floor is highlighted on the tower first, then opens into its plan.
  useEffect(() => {
    if (screen !== 'zone') return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = setTimeout(() => useViewer.getState().go('plan'), reduced || !has3d ? 0 : 1300);
    return () => clearTimeout(timer);
  }, [screen, floorNumber, has3d]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const viewer = useViewer.getState();
      if (viewer.contactOpen) return;
      if (event.key === 'Escape') viewer.back();
      if (event.target instanceof HTMLElement && event.target.closest('.sheet, input')) return;
      const turn = ({ ArrowLeft: 1, ArrowRight: -1 } as Record<string, number>)[event.key];
      const zoom = ({ '+': 0.85, '=': 0.85, '-': 1.18 } as Record<string, number>)[event.key];
      if (turn) commands.rotate(turn);
      if (zoom) commands.zoom(zoom);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (sample) return <Suspense fallback={null}><ApartmentPrototype onBack={() => { setReady(false); setSample(false); }} /></Suspense>;

  const [overline, title, text] = copy[mode];

  return (
    <main className={`canopy stage-${screen}${showFloors ? ' has-floors' : ''}`}>
      <div className="stage">
        {has3d && <SceneBoundary key={attempt} onFail={() => setSceneState('failed')}>
          <Suspense fallback={null}>
            <Scene insets={insets} onHeading={setHeading} onReady={() => setReady(true)} onLost={() => setSceneState('failed')} />
          </Suspense>
        </SceneBoundary>}
      </div>

      {has3d && !ready && <div className="notice" role="status"><i className="spinner" /><strong>Preparing Canopy House</strong></div>}
      {!has3d && <div className="notice fallback" role="alert">
        <strong>{sceneState === 'unavailable' ? '3D is not available in this browser' : 'The 3D scene stopped'}</strong>
        <span>Floors, 2D plans and room previews still work.</span>
        {screen === 'building' && <button type="button" className="pill" onClick={() => state.go('plan')}>Open floor {floorNumber} plan</button>}
        {sceneState === 'failed' && <button type="button" className="pill" onClick={() => { setScene(loadScene); setReady(false); setSceneState('ok'); setAttempt((n) => n + 1); }}>Try 3D again</button>}
        {screen === 'room' && room && <img src={room.image} alt={`Illustrative ${room.name}`} />}
      </div>}

      <header className="canopy-bar">
        <button className="canopy-logo" type="button" onClick={state.toBuilding} aria-label="Canopy House: return to building view">
          <i aria-hidden="true">C</i><span><strong>CANOPY HOUSE</strong><small>Concept demo · not a real property</small></span>
        </button>
        <nav className="modes" aria-label="Experience mode">
          {(Object.keys(modes) as Mode[]).map((key) => <button key={key} type="button" aria-pressed={mode === key} onClick={() => state.selectMode(key)}>{modes[key].label}</button>)}
        </nav>
        <div className="top-actions">
          <button className="text-link" type="button" onClick={() => { state.toBuilding(); setSample(true); }}>4-storey sample</button>
          <button className="primary" type="button" onClick={() => state.set({ contactOpen: true })}>Book a viewing</button>
        </div>
      </header>

      {screen === 'building' && !showFloors && <section className="intro">
        <p className="kicker">{overline}</p>
        <h1>{title}</h1>
        <p>{text}</p>
        {mode !== 'arrival' && <p className="metrics">92 floors · 336 m · 5 collections <small>(illustrative)</small></p>}
        <div className="intro-actions">
          <button className="primary" type="button" onClick={() => state.set({ showFloors: true })}>Choose a floor</button>
          <button className="pill" type="button" onClick={() => state.go(mode === 'residences' ? 'zone' : 'plan')}>
            {mode === 'residences' ? `Open floor ${floorNumber}` : `View ${mode === 'arrival' ? 'entry' : 'penthouse'} plan`}
          </button>
        </div>
      </section>}

      {(screen !== 'building' || showFloors) && <p className="crumb" aria-live="polite">
        <span>{modes[mode].label}</span><strong>{collection.name} · Floor {floorNumber}{screen === 'room' && room ? ` · ${room.name}` : ''}</strong>
        {screen === 'room' && room && <small>{room.caption} Drag to look around.</small>}
      </p>}

      <Controls has3d={has3d} />

      {screen !== 'room' && <button type="button" className="floor-toggle" aria-expanded={showFloors} onClick={() => state.set({ showFloors: !showFloors })}>Floor {floorNumber} ▴</button>}

      {showFloors && <div className="panel"><FloorChooser floor={floor} onSelectFloor={state.selectFloor} onSelectCollection={state.browseCollection} onClose={() => state.set({ showFloors: false })} /></div>}
      {!showFloors && screen === 'plan' && <div className="panel"><PlanPanel floor={floor} collection={collection} show2d={show2d} canShow3d={has3d} onToggle2d={(v) => state.set({ show2d: v })} onSelectRoom={selectRoom} onClose={state.toBuilding} /></div>}
      {!showFloors && screen === 'destination' && room && <div className="panel"><DestinationCard floor={floor} collection={collection} room={room} onExplore={() => state.go('room')} onClose={state.back} /></div>}
      {screen === 'room' && room && <RoomToolbar floor={floor} room={room} heading={heading} onSelectRoom={(item) => state.lookAt(item.id)} onBack={() => state.go('plan')} onBuilding={state.toBuilding} />}

      {contactOpen && <ContactDialog floor={floor} collection={collection} onClose={() => state.set({ contactOpen: false })} />}
    </main>
  );
}
