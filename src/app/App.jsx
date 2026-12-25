import { Component, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { canopyHouse, getCollection, getFloor, modeForFloor } from '../features/buildings/data/canopyHouse.js';
import ApartmentPrototype from '../features/building-viewer/components/ApartmentPrototype.jsx';
import { ContactDialog, DestinationCard, FloorChooser, PlanPanel, RoomToolbar } from '../features/building-viewer/components/CanopyPanels.jsx';
import './app.css';
import './canopy.css';

const loadScene = () => lazy(() => import('../features/building-viewer/scene/CanopyScene.jsx'));

class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error) { console.error(error); this.props.onFail(); }
  render() { return this.state.failed ? null : this.props.children; }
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
function overlayInsets({ w, h }, screen, mode, showFloors) {
  const narrow = w <= 760;
  const panel = showFloors || screen === 'plan' || screen === 'destination';
  if (narrow) {
    if (panel) return { top: 165, right: 0, bottom: Math.round(h * 0.52) + 12, left: 0 };
    return { top: 112, right: 0, bottom: mode === 'residences' && screen === 'building' ? 250 : 230, left: 0 };
  }
  return { top: 90, right: panel ? 420 : 0, bottom: 70, left: screen === 'building' && !panel ? Math.min(520, w * 0.42) : 0 };
}

const copy = {
  residences: ['A VERTICAL FOREST CONCEPT', 'Find your place in the canopy.', 'Tap any floor on the tower, or choose one from the list.'],
  penthouse: ['FLOORS 77–92', 'Live above the treetops.', 'The crown levels, with their own plan, pool and terraces.'],
  arrival: ['GROUND LEVEL', 'Arrive through the forest.', 'The entry court, lobby and garden room.'],
};

export default function App() {
  const [project, setProject] = useState('canopy');
  const [mode, setMode] = useState('residences');
  const [screen, setScreen] = useState('building'); // building | zone | plan | destination | room
  const [floorNumber, setFloorNumber] = useState(canopyHouse.modes.residences.floor);
  const [roomId, setRoomId] = useState(null);
  const [showFloors, setShowFloors] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [night, setNight] = useState(false);
  const [show2d, setShow2d] = useState(false);
  const [heading, setHeading] = useState(0);
  const [ready, setReady] = useState(false);
  const [sceneState, setSceneState] = useState(() => (hasWebGL() ? 'ok' : 'unavailable'));
  const [Scene, setScene] = useState(loadScene);
  const [attempt, setAttempt] = useState(0);
  const markerRefs = useRef(new Map());
  const viewport = useViewport();

  const floor = getFloor(floorNumber);
  const collection = getCollection(floorNumber);
  const room = floor.rooms.find((item) => item.id === roomId) ?? null;
  const has3d = sceneState === 'ok';
  const isPlan = screen === 'plan' || screen === 'destination';

  const insets = useMemo(() => overlayInsets(viewport, screen, mode, showFloors), [viewport, screen, mode, showFloors]);

  // Markers in the 3D scene: rooms on a cutaway, or destinations at the entry.
  const markers = useMemo(() => {
    if (!has3d || showFloors) return [];
    if (isPlan || (mode === 'arrival' && screen === 'building')) {
      return floor.rooms.map((item) => ({ id: item.id, room: item, position: [item.bounds[0] + item.bounds[2] / 2, mode === 'arrival' && screen === 'building' ? 4.4 : 1.3, item.key === 'court' ? item.bounds[1] + 3 : item.bounds[1] + item.bounds[3] / 2] }));
    }
    return [];
  }, [has3d, showFloors, isPlan, mode, screen, floor]);

  // A picked floor is highlighted on the tower first, then opens into its plan.
  useEffect(() => {
    if (screen !== 'zone') return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = setTimeout(() => setScreen('plan'), reduced || !has3d ? 0 : 1300);
    return () => clearTimeout(timer);
  }, [screen, floorNumber, has3d]);

  const toBuilding = useCallback(() => { setScreen('building'); setRoomId(null); setShowFloors(false); }, []);

  const selectFloor = useCallback((number) => {
    setFloorNumber(number);
    setRoomId(null);
    setShowFloors(false);
    setMode(modeForFloor(number));
    setScreen(number === 1 ? 'plan' : 'zone');
  }, []);

  function selectMode(next) {
    setMode(next);
    setFloorNumber(canopyHouse.modes[next].floor);
    toBuilding();
  }

  // Browsing a collection moves the highlight but keeps the list open.
  function selectCollection(item) {
    if (getCollection(floorNumber).id === item.id) return;
    const number = item.id === 'penthouses' ? item.max : Math.floor((item.min + item.max) / 2);
    setFloorNumber(number);
    setRoomId(null);
    setMode(item.id === 'penthouses' ? 'penthouse' : 'residences');
    setScreen('building');
  }

  function selectRoom(item) { setRoomId(item.id); setScreen('destination'); setShowFloors(false); }

  const retry = () => { setScene(loadScene); setReady(false); setSceneState('ok'); setAttempt((n) => n + 1); };

  useEffect(() => {
    const onKey = (event) => {
      if (contactOpen) return;
      if (event.key === 'Escape') {
        if (showFloors) setShowFloors(false);
        else if (screen === 'room') setScreen('destination');
        else if (screen === 'destination') setScreen('plan');
        else toBuilding();
      }
      if (event.target instanceof HTMLElement && event.target.closest('.sheet')) return;
      const turn = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      const zoom = { '+': 0.88, '=': 0.88, '-': 1.14 }[event.key];
      if (turn) window.dispatchEvent(new CustomEvent('viewer:rotate', { detail: turn }));
      if (zoom) window.dispatchEvent(new CustomEvent('viewer:zoom', { detail: zoom }));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [contactOpen, showFloors, screen, toBuilding]);

  if (project === 'sample') return <ApartmentPrototype onBack={() => { setReady(false); setProject('canopy'); }} />;

  const [overline, title, text] = copy[mode];

  return (
    <main className={`canopy stage-${screen}${night ? ' is-night' : ''}${showFloors ? ' has-floors' : ''}`}>
      <div className="stage">
        {has3d && <SceneBoundary key={attempt} onFail={() => setSceneState('failed')}>
          <Suspense fallback={null}>
            <Scene screen={screen} mode={mode} floor={floor} roomId={roomId} night={night} insets={insets} anchors={markers} markerRefs={markerRefs}
              onHeading={setHeading} onPickFloor={selectFloor} onPickRoom={selectRoom} onReady={() => setReady(true)} onLost={() => setSceneState('failed')} />
          </Suspense>
        </SceneBoundary>}
        {markers.map(({ id, room: item }) => (
          <button key={id} type="button" className={`marker${id === roomId ? ' is-selected' : ''}`} ref={(node) => { if (node) markerRefs.current.set(id, node); else markerRefs.current.delete(id); }} aria-label={`${item.number} ${item.name}`} onClick={() => selectRoom(item)}>
            <b>{item.number}</b><span>{item.name}</span>
          </button>
        ))}
      </div>

      {has3d && !ready && <div className="notice" role="status"><i className="spinner" /><strong>Preparing Canopy House</strong></div>}
      {!has3d && <div className="notice fallback" role="alert">
        <strong>{sceneState === 'unavailable' ? '3D is not available in this browser' : 'The 3D scene stopped'}</strong>
        <span>Floors, 2D plans and room previews still work.</span>
        {screen === 'building' && <button type="button" className="pill" onClick={() => setScreen('plan')}>Open floor {floorNumber} plan</button>}
        {sceneState === 'failed' && <button type="button" className="pill" onClick={retry}>Try 3D again</button>}
        {screen === 'room' && room && <img src={room.image} alt={`Illustrative ${room.name}`} />}
      </div>}

      <header className="canopy-bar">
        <button className="canopy-logo" type="button" onClick={toBuilding} aria-label="Canopy House: return to building view">
          <i aria-hidden="true">C</i><span><strong>CANOPY HOUSE</strong><small>Concept demo · not a real property</small></span>
        </button>
        <nav className="modes" aria-label="Experience mode">
          {Object.entries(canopyHouse.modes).map(([key, item]) => <button key={key} type="button" aria-pressed={mode === key} onClick={() => selectMode(key)}>{item.label}</button>)}
        </nav>
        <div className="top-actions">
          <button className="text-link" type="button" onClick={() => { toBuilding(); setProject('sample'); }}>4-storey sample</button>
          <button className="primary" type="button" onClick={() => setContactOpen(true)}>Book a viewing</button>
        </div>
      </header>

      {screen === 'building' && !showFloors && <section className="intro">
        <p className="kicker">{overline}</p>
        <h1>{title}</h1>
        <p>{text}</p>
        {mode !== 'arrival' && <p className="metrics">92 floors · 336 m · 5 collections <small>(illustrative)</small></p>}
        <div className="intro-actions">
          <button className="primary" type="button" onClick={() => setShowFloors(true)}>Choose a floor</button>
          {mode !== 'residences' && <button className="pill" type="button" onClick={() => setScreen('plan')}>View {mode === 'arrival' ? 'entry' : 'penthouse'} plan</button>}
          {mode === 'residences' && <button className="pill" type="button" onClick={() => setScreen('zone')}>Open floor {floorNumber}</button>}
        </div>
      </section>}

      {(screen !== 'building' || showFloors) && <p className="crumb" aria-live="polite">
        <span>{canopyHouse.modes[mode].label}</span><strong>{collection.name} · Floor {floorNumber}{screen === 'room' && room ? ` · ${room.name}` : ''}</strong>
        {screen === 'room' && room && <small>{room.caption} Drag to look around.</small>}
      </p>}

      <div className="tools" role="group" aria-label="Scene controls">
        {has3d && screen !== 'room' && <>
          <button type="button" aria-label="Zoom in" onClick={() => window.dispatchEvent(new CustomEvent('viewer:zoom', { detail: 0.85 }))}>+</button>
          <button type="button" aria-label="Zoom out" onClick={() => window.dispatchEvent(new CustomEvent('viewer:zoom', { detail: 1.18 }))}>−</button>
          <button type="button" aria-label="Rotate left" onClick={() => window.dispatchEvent(new CustomEvent('viewer:rotate', { detail: 1 }))}>↶</button>
          <button type="button" aria-label="Rotate right" onClick={() => window.dispatchEvent(new CustomEvent('viewer:rotate', { detail: -1 }))}>↷</button>
        </>}
        {has3d && <button type="button" aria-pressed={night} aria-label="Evening lighting" onClick={() => setNight((v) => !v)}>{night ? '☾' : '☼'}</button>}
        {screen !== 'building' && screen !== 'room' && <button type="button" aria-label="Return to building view" onClick={toBuilding}>⌂</button>}
      </div>

      {screen !== 'room' && <button type="button" className="floor-toggle" aria-expanded={showFloors} onClick={() => setShowFloors((v) => !v)}>Floor {floorNumber} ▴</button>}

      {showFloors && <div className="panel"><FloorChooser collections={canopyHouse.collections} floor={floor} onSelectFloor={selectFloor} onSelectCollection={selectCollection} onClose={() => setShowFloors(false)} /></div>}
      {!showFloors && screen === 'plan' && <div className="panel"><PlanPanel floor={floor} collection={collection} show2d={show2d} canShow3d={has3d} onToggle2d={setShow2d} onSelectRoom={selectRoom} onClose={toBuilding} /></div>}
      {!showFloors && screen === 'destination' && room && <div className="panel"><DestinationCard floor={floor} collection={collection} room={room} onExplore={() => setScreen('room')} onClose={() => setScreen('plan')} /></div>}
      {screen === 'room' && room && <RoomToolbar floor={floor} room={room} heading={heading} onSelectRoom={(item) => setRoomId(item.id)} onBack={() => setScreen('plan')} onBuilding={toBuilding} />}

      {contactOpen && <ContactDialog floor={floor} collection={collection} onClose={() => setContactOpen(false)} />}
    </main>
  );
}
