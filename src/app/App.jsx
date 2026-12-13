import { lazy, Suspense, useState } from 'react';
import FloorPlanPreview from '../features/building-viewer/components/FloorPlanPreview.jsx';
import { prototypeBuilding } from '../features/buildings/data/prototypeBuilding.js';
import './app.css';

const ApartmentViewer = lazy(() => import('../features/building-viewer/components/ApartmentViewer.jsx'));

export default function App() {
  const [selectedFloorId, setSelectedFloorId] = useState(prototypeBuilding.floors[0].id);
  const [selectedUnitId, setSelectedUnitId] = useState(null);
  const selectedFloor = prototypeBuilding.floors.find((floor) => floor.id === selectedFloorId);
  const selectedUnit = selectedFloor.units.find((unit) => unit.id === selectedUnitId);

  function selectFloor(floorId) {
    setSelectedFloorId(floorId);
    setSelectedUnitId(null);
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="3D Interactive home">
          <span className="brand-mark" aria-hidden="true">3D</span>
          <span className="brand-name">INTERACTIVE</span>
        </a>
        <div className="topbar-meta">
          <span className="prototype-badge"><span className="status-dot" /> Prototype model</span>
          <span className="topbar-divider" aria-hidden="true" />
          <span className="topbar-caption">A sample building experience</span>
        </div>
      </header>

      <section className="workspace" aria-label="Apartment building model viewer">
        <div className="viewer-column">
          <div className="viewer-heading">
            <div>
              <p className="eyebrow">BUILDING MODEL / 001</p>
              <h1>{prototypeBuilding.name}</h1>
              <p className="viewer-subtitle">Explore the exterior, choose a floor, and inspect its plan.</p>
            </div>
            <div className="view-hint"><span className="drag-icon" aria-hidden="true">↗</span> Drag to rotate</div>
          </div>

          <div className="model-frame">
            <Suspense fallback={<div className="viewer-loading" role="status">Preparing the 3D viewer…</div>}>
              <ApartmentViewer
                modelUrl={prototypeBuilding.assets.model}
                selectedFloor={selectedFloor}
              />
            </Suspense>
            <div className="model-label">
              <span className="label-kicker">EXTERIOR VIEW</span>
              <span>{prototypeBuilding.storeys} storeys <span className="label-dot">·</span> {prototypeBuilding.unitCount} homes</span>
            </div>
            <div className="model-compass" aria-label="North orientation marker"><span>N</span><i /></div>
          </div>

          <div className="model-footer">
            <span><span className="mini-dot" /> Drag to orbit <span className="footer-separator">·</span> Scroll or pinch to zoom</span>
            <button className="reset-button" type="button" onClick={() => window.dispatchEvent(new CustomEvent('viewer:reset'))}>
              Reset view <span aria-hidden="true">↺</span>
            </button>
          </div>
        </div>

        <aside className="detail-panel" aria-label="Building details and floor selection">
          <div className="panel-intro">
            <div className="panel-icon" aria-hidden="true"><span /></div>
            <div>
              <p className="eyebrow">SAMPLE PROPERTY</p>
              <h2>{prototypeBuilding.displayName}</h2>
            </div>
          </div>

          <div className="building-facts" aria-label="Building overview">
            <div><strong>{prototypeBuilding.storeys}</strong><span>floors</span></div>
            <div><strong>{prototypeBuilding.unitCount}</strong><span>apartments</span></div>
            <div><strong>{prototypeBuilding.footprint}</strong><span>footprint</span></div>
          </div>

          <section className="floor-section" aria-labelledby="floor-heading">
            <div className="section-heading">
              <div><p className="eyebrow">BUILDING LEVELS</p><h3 id="floor-heading">Choose a floor</h3></div>
              <span className="section-count">{String(selectedFloor.number).padStart(2, '0')} / 04</span>
            </div>
            <div className="floor-list" role="group" aria-label="Select building floor">
              {[...prototypeBuilding.floors].reverse().map((floor) => (
                <button
                  key={floor.id}
                  className={`floor-button${selectedFloorId === floor.id ? ' is-selected' : ''}`}
                  type="button"
                  aria-pressed={selectedFloorId === floor.id}
                  onClick={() => selectFloor(floor.id)}
                >
                  <span className="floor-number">{String(floor.number).padStart(2, '0')}</span>
                  <span className="floor-copy"><strong>{floor.label}</strong><small>{floor.units.length} homes · {floor.levelHeight} m floor height</small></span>
                  <span className="floor-arrow" aria-hidden="true">↗</span>
                </button>
              ))}
            </div>
          </section>

          <section className="plan-section" aria-labelledby="plan-heading">
            <div className="section-heading plan-heading">
              <div><p className="eyebrow">LEVEL {String(selectedFloor.number).padStart(2, '0')}</p><h3 id="plan-heading">Floor plan</h3></div>
              <span className="plan-scale">20 × 14 m</span>
            </div>
            <FloorPlanPreview floor={selectedFloor} />
          </section>

          <section className="home-section" aria-labelledby="homes-heading">
            <div className="section-heading home-heading">
              <div><p className="eyebrow">AVAILABLE IN THIS SAMPLE</p><h3 id="homes-heading">Apartments</h3></div>
              <span className="section-count">02 homes</span>
            </div>
            <div className="unit-list">
              {selectedFloor.units.map((unit) => (
                <button
                  className={`unit-card${selectedUnitId === unit.id ? ' is-selected' : ''}`}
                  key={unit.id}
                  type="button"
                  aria-pressed={selectedUnitId === unit.id}
                  onClick={() => setSelectedUnitId(unit.id)}
                >
                  <span className="unit-type-icon" aria-hidden="true">{unit.bedrooms}</span>
                  <span className="unit-copy"><strong>{unit.label}</strong><small>{unit.bedrooms}-bedroom apartment</small></span>
                  <span className="unit-state" aria-hidden="true">{selectedUnitId === unit.id ? 'Selected' : 'View plan'}</span>
                </button>
              ))}
            </div>
            {selectedUnit && <p className="selection-note" role="status">{selectedUnit.label} selected. The sample plan is shown above.</p>}
          </section>

          <p className="prototype-note">Illustrative prototype only. Building geometry and plans are generic sample assets.</p>
        </aside>
      </section>

      <footer className="site-footer">
        <span>3D Interactive <span className="footer-separator">/</span> Apartment viewer prototype</span>
        <span>Sample assets are not construction documents</span>
      </footer>
    </main>
  );
}
