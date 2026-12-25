import { useEffect, useRef, useState } from 'react';
import { getRepresentativeFloors } from '../../buildings/data/canopyHouse.js';
import { layouts } from '../../buildings/data/layouts.js';

function SheetHeading({ kicker, title, closeLabel, onClose }) {
  return <div className="sheet-heading">
    <div><p className="kicker">{kicker}</p><h2>{title}</h2></div>
    <button className="icon-button" type="button" aria-label={closeLabel} onClick={onClose}>×</button>
  </div>;
}

/** Image with a readable fallback, so one missing file never leaves a hole. */
export function RoomImage({ room, className }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [room.image]);
  if (failed) return <span className={`${className} image-missing`}>Preview unavailable</span>;
  return <img className={className} src={room.image} alt={`Illustrative render of the ${room.name.toLowerCase()} concept`} loading="lazy" width="640" height="400" onError={() => setFailed(true)} />;
}

export function FloorChooser({ collections, floor, onSelectFloor, onSelectCollection, onClose }) {
  const [open, setOpen] = useState(floor.collectionId);
  const [showAll, setShowAll] = useState(null);
  const ref = useRef(null);
  useEffect(() => { ref.current?.querySelector('.icon-button')?.focus(); }, []);

  return (
    <section className="sheet floor-sheet" aria-label="Choose a floor" ref={ref}>
      <SheetHeading kicker="ILLUSTRATIVE TOWER · 92 LEVELS" title="Choose a floor" closeLabel="Close floor list" onClose={onClose} />
      <div className="collection-list">
        {[...collections].reverse().map((collection) => {
          const isOpen = open === collection.id;
          const all = showAll === collection.id;
          const floors = all
            ? Array.from({ length: collection.max - collection.min + 1 }, (_, i) => collection.max - i)
            : getRepresentativeFloors(collection);
          const rows = [];
          floors.forEach((number, i) => {
            rows.push({ number });
            const next = floors[i + 1];
            if (next !== undefined && number - next > 1) rows.push({ high: number - 1, low: next + 1 });
          });
          return (
            <div className={`collection${floor.collectionId === collection.id ? ' is-active' : ''}`} key={collection.id} style={{ '--zone': collection.color }}>
              <button className="collection-head" type="button" aria-expanded={isOpen} onClick={() => { setOpen(isOpen ? null : collection.id); if (!isOpen) onSelectCollection(collection); }}>
                <i className="swatch" />
                <span><strong>{collection.name}</strong><small>Floors {collection.min}–{collection.max}</small></span>
                <b aria-hidden="true">{isOpen ? '−' : '+'}</b>
              </button>
              {isOpen && <div className="collection-rows">
                {rows.map((row) => row.number ? (
                  <button key={row.number} type="button" className={`floor-row${floor.number === row.number ? ' is-selected' : ''}`} aria-pressed={floor.number === row.number} onClick={() => onSelectFloor(row.number)}>
                    <span>Floor {row.number}</span><small>{row.number === 92 ? 'Crown home' : row.number === 1 ? 'Arrival' : 'View plan'}</small>
                  </button>
                ) : (
                  <button key={`${row.high}-${row.low}`} type="button" className="range-row" onClick={() => setShowAll(collection.id)}>
                    <span>{row.high === row.low ? `Floor ${row.low}` : `Floors ${row.low}–${row.high}`}</span><small>Show all</small>
                  </button>
                ))}
              </div>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** 2D plan drawn from the same layout record as the 3D model. */
export function PlanDrawing({ floor, roomId, onSelectRoom }) {
  const layout = layouts[floor.layoutId];
  const boxes = [...floor.rooms.map((r) => r.bounds), ...layout.hall];
  const minX = Math.min(...boxes.map((b) => b[0])) - 0.4;
  const minZ = Math.min(...boxes.map((b) => b[1])) - 0.4;
  const width = Math.max(...boxes.map((b) => b[0] + b[2])) + 0.4 - minX;
  const depth = Math.max(...boxes.map((b) => b[1] + b[3])) + 0.4 - minZ;
  return (
    <div className="plan-drawing" style={{ aspectRatio: `${width} / ${depth}` }}>
      <svg viewBox={`${minX} ${minZ} ${width} ${depth}`} aria-hidden="true">
        {layout.hall.map(([x, z, w, d]) => <rect key={`${x}${z}`} x={x} y={z} width={w} height={d} className="plan-hall" />)}
        {floor.rooms.map((room) => {
          const [x, z, w, d] = room.bounds;
          return <g key={room.id}>
            <rect x={x} y={z} width={w} height={d} className={`plan-room${room.outdoor ? ' is-outdoor' : ''}${room.id === roomId ? ' is-selected' : ''}`} />
            {room.furniture.filter(([type]) => type !== 'rug').map(([type, fx, fz], i) => <circle key={`${type}${i}`} cx={fx} cy={fz} r={type === 'pool' ? 1.5 : type === 'bed' || type === 'sofa' || type === 'dining' ? 0.8 : 0.35} className="plan-item" />)}
          </g>;
        })}
      </svg>
      {floor.rooms.map((room) => <button key={room.id} type="button" className={`plan-marker${room.id === roomId ? ' is-selected' : ''}`} style={{ left: `${((room.bounds[0] + room.bounds[2] / 2 - minX) / width) * 100}%`, top: `${((room.bounds[1] + room.bounds[3] / 2 - minZ) / depth) * 100}%` }} aria-label={`${room.number} ${room.name}`} aria-pressed={room.id === roomId} onClick={() => onSelectRoom(room)}>{room.number}</button>)}
    </div>
  );
}

export function PlanPanel({ floor, collection, show2d, canShow3d, onToggle2d, onSelectRoom, onClose }) {
  return (
    <section className="sheet plan-sheet" aria-label={layouts[floor.layoutId].title}>
      <SheetHeading kicker={`${collection.name.toUpperCase()} · FLOOR ${floor.number}`} title={layouts[floor.layoutId].title} closeLabel="Return to building view" onClose={onClose} />
      <p className="sheet-note">{floor.unit.name} · conceptual layout, shared across similar floors</p>
      {canShow3d && <div className="segmented" role="group" aria-label="Plan style">
        <button type="button" aria-pressed={!show2d} onClick={() => onToggle2d(false)}>3D cutaway</button>
        <button type="button" aria-pressed={show2d} onClick={() => onToggle2d(true)}>2D plan</button>
      </div>}
      {(show2d || !canShow3d) && <PlanDrawing floor={floor} onSelectRoom={onSelectRoom} />}
      <div className="room-list">
        {floor.rooms.map((room) => <button key={room.id} type="button" className="room-row" onClick={() => onSelectRoom(room)}>
          <b>{room.number}</b><span><strong>{room.name}</strong><small>{room.type}</small></span><i aria-hidden="true">→</i>
        </button>)}
      </div>
    </section>
  );
}

export function DestinationCard({ floor, collection, room, onExplore, onClose }) {
  const ref = useRef(null);
  useEffect(() => { ref.current?.querySelector('.primary')?.focus({ preventScroll: true }); }, [room.id]);
  return (
    <section className="sheet destination-card" aria-label={`${room.name} details`} ref={ref}>
      <SheetHeading kicker={`${room.type.toUpperCase()} · DESTINATION ${room.number}`} title={room.name} closeLabel="Return to plan" onClose={onClose} />
      <RoomImage room={room} className="card-image" />
      <dl className="facts">
        <div><dt>Home</dt><dd>{floor.unit.name}</dd></div>
        <div><dt>Floor</dt><dd>{floor.number}</dd></div>
        <div><dt>Collection</dt><dd>{collection.name}</dd></div>
      </dl>
      <p>{room.caption}</p>
      <p className="sheet-note">Illustrative concept render. Not a real interior, unit or availability.</p>
      <button className="primary" type="button" onClick={onExplore}>Explore this room →</button>
    </section>
  );
}

export function RoomToolbar({ floor, room, heading, onSelectRoom, onBack, onBuilding }) {
  return (
    <div className="room-toolbar">
      <div className="room-actions">
        <button type="button" className="pill" onClick={onBack}>← Plan</button>
        <span className="angle">{String(heading).padStart(3, '0')}°</span>
        <button type="button" className="pill round" aria-label="Turn view left" onClick={() => window.dispatchEvent(new CustomEvent('viewer:rotate', { detail: -1 }))}>↶</button>
        <button type="button" className="pill round" aria-label="Turn view right" onClick={() => window.dispatchEvent(new CustomEvent('viewer:rotate', { detail: 1 }))}>↷</button>
        <button type="button" className="pill" onClick={onBuilding}>⌂ Building</button>
      </div>
      <nav className="thumbs" aria-label={`Rooms in ${floor.unit.name}`}>
        {floor.rooms.map((item) => <button key={item.id} type="button" aria-current={item.id === room.id ? 'true' : undefined} onClick={() => onSelectRoom(item)}>
          <RoomImage room={item} className="thumb" /><span>{item.name}</span>
        </button>)}
      </nav>
    </div>
  );
}

export function ContactDialog({ floor, collection, onClose }) {
  const ref = useRef(null);
  useEffect(() => { ref.current.showModal(); }, []);
  return (
    <dialog className="contact" ref={ref} onClose={onClose} onClick={(e) => { if (e.target === ref.current) ref.current.close(); }} aria-labelledby="contact-title">
      <div>
        <SheetHeading kicker="PROTOTYPE ACTION" title="Viewing request preview" closeLabel="Close" onClose={() => ref.current.close()} />
        <p>This concept demo has no booking service connected. Nothing has been sent or saved.</p>
        <p className="contact-selection"><strong>{floor.unit.name}</strong><span>{collection.name} · Floor {floor.number}</span></p>
        <button className="primary" type="button" onClick={() => ref.current.close()}>Return to exploring</button>
      </div>
    </dialog>
  );
}
