import { lazy, Suspense, useState } from 'react';
import FloorPlanPreview from './FloorPlanPreview.jsx';
import { prototypeBuilding } from '../../buildings/data/prototypeBuilding.js';
import './prototype.css';

const ApartmentViewer = lazy(() => import('./ApartmentViewer.jsx'));

export default function ApartmentPrototype({ onBack }) {
  const [selectedFloorId, setSelectedFloorId] = useState(prototypeBuilding.floors[0].id);
  const [selectedUnitId, setSelectedUnitId] = useState(null);
  const selectedFloor = prototypeBuilding.floors.find((floor) => floor.id === selectedFloorId);
  const selectedUnit = selectedFloor.units.find((unit) => unit.id === selectedUnitId);
  function selectFloor(floorId) { setSelectedFloorId(floorId); setSelectedUnitId(null); }
  return <main className="sample-shell">
    <header className="sample-topbar">
      <button className="sample-back" type="button" onClick={onBack}>‹ <span>Canopy House demo</span></button>
      <div className="sample-mark"><span>3D</span> INTERACTIVE</div>
      <span className="sample-prototype-pill"><i /> Generic sample model</span>
    </header>
    <section className="sample-workspace" aria-label="Four-storey apartment building viewer">
      <div className="sample-viewer-column">
        <div className="sample-heading"><div><p className="sample-kicker">SEPARATE CC0 APARTMENT PROTOTYPE</p><h1>{prototypeBuilding.name}</h1><p>Four-storey generic walk-up · exterior massing only</p></div><span>Drag to orbit</span></div>
        <div className="sample-model-frame">
          <Suspense fallback={<div className="sample-loading" role="status">Preparing the 3D viewer…</div>}><ApartmentViewer modelUrl={prototypeBuilding.assets.model} selectedFloor={selectedFloor} /></Suspense>
          <div className="sample-model-label"><strong>CEDAR COURT</strong><span>{prototypeBuilding.storeys} floors · {prototypeBuilding.unitCount} sample homes</span></div>
          <span className="sample-compass" aria-label="North orientation marker">N</span>
        </div>
        <div className="sample-model-footer"><span>Drag to orbit · Scroll or pinch to zoom</span><button type="button" onClick={() => window.dispatchEvent(new CustomEvent('viewer:reset'))}>Reset view ↺</button></div>
      </div>
      <aside className="sample-detail-panel" aria-label="Sample building facts and floor selection">
        <p className="sample-kicker">GENERIC FOUR-STOREY SAMPLE</p><h2>{prototypeBuilding.displayName}</h2><p className="sample-detail-copy">The original apartment prototype remains available here and is not used as the tower demo.</p>
        <div className="sample-facts"><div><strong>04</strong><span>floors</span></div><div><strong>08</strong><span>sample homes</span></div><div><strong>20 × 14</strong><span>m footprint</span></div></div>
        <div className="sample-section-heading"><div><p className="sample-kicker">BUILDING LEVELS</p><h3>Choose a floor</h3></div><small>{String(selectedFloor.number).padStart(2, '0')} / 04</small></div>
        <div className="sample-floor-list" role="group" aria-label="Select building floor">{[...prototypeBuilding.floors].reverse().map((floor) => <button key={floor.id} className={`sample-floor${selectedFloorId === floor.id ? ' selected' : ''}`} type="button" aria-pressed={selectedFloorId === floor.id} onClick={() => selectFloor(floor.id)}><b>{String(floor.number).padStart(2, '0')}</b><span><strong>{floor.label}</strong><small>2 homes · generic sample plan</small></span><i>↗</i></button>)}</div>
        <div className="sample-section-heading sample-plan-head"><div><p className="sample-kicker">LEVEL {String(selectedFloor.number).padStart(2, '0')}</p><h3>Floor plan</h3></div><small>20 × 14 m</small></div>
        <FloorPlanPreview floor={selectedFloor} />
        <div className="sample-section-heading sample-homes-head"><div><p className="sample-kicker">SAMPLE RECORDS</p><h3>Apartments</h3></div><small>02 homes</small></div>
        <div className="sample-home-list">{selectedFloor.units.map((unit) => <button className={`sample-home${selectedUnitId === unit.id ? ' selected' : ''}`} key={unit.id} type="button" aria-pressed={selectedUnitId === unit.id} onClick={() => setSelectedUnitId(unit.id)}><b>{unit.bedrooms}</b><span><strong>{unit.label}</strong><small>{unit.bedrooms}-bedroom sample record</small></span><small>{selectedUnitId === unit.id ? 'Selected' : 'View plan'}</small></button>)}</div>
        {selectedUnit && <p role="status" className="sample-selection-note">{selectedUnit.label} selected. The matched level plan is shown above.</p>}
        <p className="sample-disclosure">Illustrative prototype only. The exterior GLB has no apartment interiors. Sample unit labels do not represent real property or availability.</p>
      </aside>
    </section>
  </main>;
}
