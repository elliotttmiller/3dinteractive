import { Component, lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { canopyHouse, getCollection, getFloor } from '../features/buildings/data/canopyHouse.js';
import ApartmentPrototype from '../features/building-viewer/components/ApartmentPrototype.jsx';
import { DestinationCard, FloorChooser, PlanPanel, RoomToolbar } from '../features/building-viewer/components/CanopyPanels.jsx';
import './app.css';
import './canopy.css';
import './room.css';

const CanopyScene = lazy(() => import('../features/building-viewer/components/CanopyScene.jsx'));

class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <div className="canopy-scene-failure" role="alert"><strong>The interactive scene could not start.</strong><span>The level selector and illustrative plan remain available. Check that WebGL is enabled on this device.</span></div> : this.props.children; }
}

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2') || canvas.getContext('webgl');
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(context);
  } catch { return false; }
}

export default function App() {
  const [project, setProject] = useState('canopy');
  const [mode, setMode] = useState('residences');
  const [screen, setScreen] = useState('building');
  const [floorNumber, setFloorNumber] = useState(canopyHouse.modes.residences.floor);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [showFloors, setShowFloors] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [night, setNight] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [webgl, setWebgl] = useState(true);
  const [angle, setAngle] = useState(0);
  const selectedFloor = useMemo(() => getFloor(floorNumber), [floorNumber]);
  const selectedCollection = getCollection(floorNumber);
  const selectedUnit = selectedFloor.unit;

  useEffect(() => {
    setWebgl(hasWebGL());
    const handleAngle = (event) => setAngle(event.detail);
    window.addEventListener('viewer:angle', handleAngle);
    const handleKey = (event) => {
      if (screen === 'room' && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
        window.dispatchEvent(new CustomEvent('viewer:rotate', { detail: event.key === 'ArrowLeft' ? 1 : -1 }));
      }
      if (event.key === 'Escape') {
        if (contactOpen) setContactOpen(false);
        else if (showFloors) setShowFloors(false);
        else if (screen === 'room') setScreen('destination');
        else if (screen === 'destination') setScreen('plan');
        else if (screen === 'plan') { setScreen('building'); setSelectedRoom(null); }
        else if (screen === 'zone') setScreen('building');
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => { window.removeEventListener('viewer:angle', handleAngle); window.removeEventListener('keydown', handleKey); };
  }, [contactOpen, showFloors, screen]);

  function selectFloor(number, openPlan = true) {
    setFloorNumber(number);
    setSelectedRoom(null);
    setShowFloors(false);
    setMode(number === 1 ? 'arrival' : number >= 77 ? 'penthouse' : 'residences');
    setScreen(openPlan ? 'plan' : 'zone');
  }

  function selectMode(nextMode) {
    setMode(nextMode);
    setFloorNumber(canopyHouse.modes[nextMode].floor);
    setSelectedRoom(null);
    setShowFloors(false);
    setScreen(nextMode === 'arrival' ? 'plan' : 'building');
  }

  function selectCollection(collection) {
    const representative = Math.round((collection.min + collection.max) / 2);
    setFloorNumber(representative);
    setSelectedRoom(null);
    setMode(collection.id === 'penthouses' ? 'penthouse' : 'residences');
    setScreen('zone');
  }

  function selectRoom(room) {
    setSelectedRoom(room);
    setScreen('destination');
  }

  function openRoom() { setScreen('room'); setAngle(0); }
  function switchRoom(room) { setSelectedRoom(room); setScreen('room'); setAngle(0); }
  function returnToBuilding() { setScreen('building'); setSelectedRoom(null); }

  if (project === 'sample') return <ApartmentPrototype onBack={() => setProject('canopy')} />;

  return <main className={`canopy-app stage-${screen}${night ? ' is-night' : ''}`}>
    <div className="scene-stage" aria-hidden={false}>
      {webgl ? <SceneBoundary><Suspense fallback={null}><CanopyScene mode={mode} screen={screen} selectedFloor={selectedFloor} room={selectedRoom} night={night} onReady={() => setSceneReady(true)} /></Suspense></SceneBoundary> : <div className="canopy-webgl-fallback"><strong>3D scene unavailable</strong><span>This browser does not provide WebGL. You can still explore the data-linked plans and destinations.</span></div>}
      {webgl && !sceneReady && <div className="canopy-loading" role="status"><span /><strong>Preparing Canopy House</strong><small>Building an original illustrative scene…</small></div>}
    </div>
    <div className="scene-vignette" aria-hidden="true" />

    <header className="canopy-topbar">
      <button className="canopy-brand" type="button" onClick={returnToBuilding} aria-label="Return to Canopy House building view"><span className="brand-emblem" aria-hidden="true">C</span><span><strong>CANOPY HOUSE</strong><small>VERTICAL GARDEN RESIDENCES</small></span></button>
      <nav className="mode-switch" aria-label="Experience mode">
        {Object.entries(canopyHouse.modes).map(([key, item]) => <button key={key} type="button" className={mode === key ? 'active' : ''} aria-pressed={mode === key} onClick={() => selectMode(key)}>{item.label}</button>)}
      </nav>
      <div className="top-actions"><span className="demo-tag"><i /> DESIGN DEMO</span><button className="viewing-button" type="button" onClick={() => setContactOpen(true)}>Book a viewing <span>↗</span></button><button className="sample-switch" type="button" onClick={() => setProject('sample')}>4-storey sample</button></div>
    </header>

    <section className={`scene-context context-${mode}${screen === 'room' ? ' is-room' : ''}`} aria-live="polite">
      {screen !== 'room' ? <>
        <p className="scene-overline">{mode === 'arrival' ? 'AN ARRIVAL AMONG TREES' : mode === 'penthouse' ? 'ABOVE THE CANOPY' : 'A VERTICAL GARDEN'}</p>
        <h1>{mode === 'arrival' ? 'Arrive in the forest.' : mode === 'penthouse' ? 'Live above it all.' : 'Find your place in the canopy.'}</h1>
        <p className="scene-description">{mode === 'arrival' ? 'Explore the entry court, lobby and garden destinations.' : mode === 'penthouse' ? 'Explore the crown level and penthouse destinations.' : 'Explore a concept tower from forest floor to open sky.'}</p>
        <div className="scene-metrics" aria-label="Illustrative demo values"><span><strong>92</strong><small>LEVELS</small></span><i /><span><strong>336 m</strong><small>HEIGHT</small></span><i /><span><strong>05</strong><small>COLLECTIONS</small></span></div>
        <div className="hero-actions"><button className="canopy-primary-button" type="button" onClick={() => setShowFloors(true)}>Choose a floor <span aria-hidden="true">↓</span></button><span>Drag to orbit · Scroll or pinch to zoom</span></div>
      </> : <><p className="scene-overline">ILLUSTRATIVE ROOM VIEW · {selectedUnit.name}</p><h1>{selectedRoom?.name}</h1><p className="scene-description">{selectedRoom?.caption}</p><span className="room-angle-inline">VIEW ANGLE {String(angle).padStart(3, '0')}°</span></>}
    </section>

    <div className="scene-status" aria-live="polite"><span className="status-line" /><span>{screen === 'room' ? `Room · ${selectedRoom?.type}` : screen === 'plan' ? 'Floor plan · conceptual' : screen === 'destination' ? 'Destination selected' : screen === 'zone' ? 'Collection focus' : 'Building exterior'}</span><span className="status-divider">/</span><strong>{mode === 'arrival' ? 'Arrival' : selectedCollection.name} · Level {String(floorNumber).padStart(2, '0')}</strong></div>

    {screen !== 'room' && <div className="scene-tools" aria-label="Scene controls">
      <button className="tool-button" type="button" aria-label="Zoom in" onClick={() => window.dispatchEvent(new CustomEvent('viewer:zoom', { detail: 0.86 }))}>+</button>
      <button className="tool-button" type="button" aria-label="Zoom out" onClick={() => window.dispatchEvent(new CustomEvent('viewer:zoom', { detail: 1.16 }))}>−</button>
      <button className="tool-button rotate-control" type="button" aria-label="Rotate left" onClick={() => window.dispatchEvent(new CustomEvent('viewer:rotate', { detail: 1 }))}>↶</button>
      <button className="tool-button rotate-control" type="button" aria-label="Rotate right" onClick={() => window.dispatchEvent(new CustomEvent('viewer:rotate', { detail: -1 }))}>↷</button>
      <span className="tool-divider" />
      <button className="light-toggle" type="button" aria-pressed={night} onClick={() => setNight((value) => !value)}><span aria-hidden="true">{night ? '☾' : '☼'}</span>{night ? 'Evening' : 'Daylight'}</button>
      <button className="tool-button reset-scene" type="button" aria-label="Return camera to building view" onClick={returnToBuilding}>⌂</button>
    </div>}

    <div className="scene-data-disclosure"><span>ILLUSTRATIVE DEMO · NOT A REAL PROPERTY</span><span>Plans, measurements, availability and 3D interior are conceptual</span></div>

    {(screen === 'plan' || screen === 'destination') && <div className="side-panel-wrap">
      {screen === 'plan' ? <PlanPanel mode={mode} selectedFloor={selectedFloor} selectedRoom={selectedRoom} onSelectRoom={selectRoom} onBack={returnToBuilding} onExploreRoom={openRoom} /> : selectedRoom && <DestinationCard mode={mode} selectedFloor={selectedFloor} room={selectedRoom} onExplore={openRoom} onClose={() => setScreen('plan')} />}
    </div>}
    {screen === 'room' && selectedRoom && <RoomToolbar room={selectedRoom} rooms={selectedFloor.rooms} selectedFloor={selectedFloor} angle={angle} onBack={() => setScreen('plan')} onBuilding={returnToBuilding} onSelectRoom={switchRoom} />}
    {showFloors && <div className="floor-panel-wrap"><FloorChooser collections={canopyHouse.collections} selectedFloor={selectedFloor} onSelectFloor={selectFloor} onSelectCollection={selectCollection} onClose={() => setShowFloors(false)} /></div>}

    <footer className="canopy-footer"><span className="footer-brand">CH <i /> CANOPY HOUSE</span><span>Illustrative architecture · Original procedural scene</span><button type="button" onClick={() => setShowFloors(true)}>FLOOR {String(floorNumber).padStart(2, '0')} <span>⌃</span></button></footer>

    {contactOpen && <div className="modal-scrim" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setContactOpen(false); }}><section className="contact-modal" role="dialog" aria-modal="true" aria-labelledby="contact-title"><button className="icon-button" type="button" aria-label="Close viewing information" onClick={() => setContactOpen(false)}>×</button><p className="canopy-kicker">PROTOTYPE ACTION</p><h2 id="contact-title">Viewing request preview</h2><p>This concept demo has no booking service connected. No request has been sent.</p><div className="contact-selection"><span>{selectedCollection.name} · Level {floorNumber}</span><strong>{selectedUnit.name}</strong></div><button className="canopy-primary-button" type="button" onClick={() => setContactOpen(false)}>Return to exploration</button></section></div>}
  </main>;
}
