import { useState } from 'react';
import { getRepresentativeFloors } from '../../buildings/data/canopyHouse.js';

export function FloorChooser({ collections, selectedFloor, onSelectFloor, onSelectCollection, onClose }) {
  const [expanded, setExpanded] = useState(() => new Set([selectedFloor.collectionId]));
  const [showAll, setShowAll] = useState(() => new Set());
  function toggleCollection(id) {
    setExpanded((current) => {
      const next = new Set(current);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }
  function chooseFloor(number) {
    onSelectFloor(number);
    onClose();
  }
  return (
    <section className="canopy-sheet floor-sheet" aria-label="Choose a floor">
      <div className="sheet-heading">
        <div><p className="canopy-kicker">BUILDING LEVELS</p><h2>Choose a floor</h2></div>
        <button className="icon-button" type="button" aria-label="Close floor list" onClick={onClose}>×</button>
      </div>
      <p className="sheet-caption">Illustrative tower demo · {String(selectedFloor.number).padStart(2, '0')} selected</p>
      <div className="collection-list">
        {[...collections].reverse().map((collection) => {
          const active = selectedFloor.collectionId === collection.id;
          const isOpen = expanded.has(collection.id);
          const representatives = getRepresentativeFloors(collection);
          const showEveryFloor = showAll.has(collection.id);
          const representativeSet = new Set(representatives);
          const remainingRanges = [];
          for (let number = collection.max; number >= collection.min;) {
            if (representativeSet.has(number)) { number -= 1; continue; }
            const high = number;
            while (number >= collection.min && !representativeSet.has(number)) number -= 1;
            const low = number + 1;
            remainingRanges.push({ high, low, count: high - low + 1 });
          }
          const floors = showEveryFloor
            ? Array.from({ length: collection.max - collection.min + 1 }, (_, i) => collection.max - i)
            : representatives;
          return (
            <div className={`collection-group${active ? ' is-active' : ''}`} key={collection.id}>
              <button className="collection-head" type="button" aria-expanded={isOpen} onClick={() => { if (!active) onSelectCollection(collection); toggleCollection(collection.id); }}>
                <span className="collection-swatch" style={{ '--collection-color': collection.color }} />
                <span><strong>{collection.name}</strong><small>Levels {collection.min}–{collection.max}</small></span>
                <span className="collection-chevron" aria-hidden="true">{isOpen ? '−' : '+'}</span>
              </button>
              {isOpen && <div className="collection-floors">
                {floors.map((number) => <button key={number} className={`collection-floor${selectedFloor.number === number ? ' is-selected' : ''}`} type="button" aria-pressed={selectedFloor.number === number} onClick={() => chooseFloor(number)}>
                  <span>Floor {number}</span><small>{number === 92 ? 'Crown home' : number === 1 ? 'Arrival' : collection.name === 'Penthouses' ? 'Penthouse level' : 'Residence level'}</small>
                </button>)}
                {!showEveryFloor && remainingRanges.map((range) => <button key={`${range.high}-${range.low}`} className="show-more-floors" type="button" aria-label={`Expand remaining levels ${range.high} through ${range.low}`} onClick={() => setShowAll((current) => new Set(current).add(collection.id))}><span>Levels {range.high}–{range.low} · {range.count} more floors</span><span aria-hidden="true">↗</span></button>)}
              </div>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function PlanArtwork({ rooms, selectedRoom, onSelectRoom }) {
  return (
    <div className="plan-artwork" aria-label="Illustrative floor plan with linked destinations">
      <svg className="plan-drawing" viewBox="0 0 100 100" role="img" aria-labelledby="plan-title plan-desc">
        <title id="plan-title">Illustrative residence floor plan</title>
        <desc id="plan-desc">A not-to-scale conceptual layout. Numbered controls identify the listed rooms.</desc>
        <rect x="7" y="8" width="86" height="84" rx="2" className="plan-outline" />
        <rect x="8" y="9" width="84" height="18" className="plan-terrace" />
        <line x1="50" y1="27" x2="50" y2="91" className="plan-wall" />
        <line x1="8" y1="50" x2="92" y2="50" className="plan-wall" />
        <rect x="12" y="32" width="29" height="10" rx="1" className="plan-furniture" />
        <rect x="58" y="33" width="27" height="12" rx="1" className="plan-furniture" />
        <rect x="18" y="58" width="18" height="18" rx="1" className="plan-furniture" />
        <rect x="64" y="59" width="18" height="18" rx="1" className="plan-furniture" />
        <path d="M44 27v7m0 10v6M50 46h7m7 0h9" className="plan-door" />
        <path d="M39 8v3m0 12v4M65 8v3m0 12v4" className="plan-window" />
      </svg>
      {rooms.map((room) => <button key={room.id} className={`plan-marker${selectedRoom?.id === room.id ? ' is-selected' : ''}`} type="button" aria-label={`Open ${room.name}, destination ${room.number}`} aria-pressed={selectedRoom?.id === room.id} style={{ left: `${room.position[0]}%`, top: `${room.position[1]}%` }} onClick={() => onSelectRoom(room)}>{room.number}</button>)}
      <span className="plan-north" aria-hidden="true">N ↑</span>
    </div>
  );
}

export function PlanPanel({ mode, selectedFloor, selectedRoom, onSelectRoom, onBack, onExploreRoom }) {
  const heading = mode === 'arrival' ? 'Arrival destinations' : mode === 'penthouse' ? 'Penthouse plan' : 'Residence plan';
  const unitName = selectedFloor.unit.name;
  return (
    <section className="canopy-sheet plan-sheet" aria-label={heading}>
      <div className="sheet-heading">
        <div><p className="canopy-kicker">{mode === 'arrival' ? 'ENTRY EXPERIENCE' : `${selectedFloor.collectionId.replace('-', ' ')} · LEVEL ${selectedFloor.number}`}</p><h2>{heading}</h2></div>
        <button className="icon-button" type="button" aria-label="Return to building view" onClick={onBack}>×</button>
      </div>
      <div className="plan-context"><span className="context-index">{mode === 'arrival' ? 'A' : String(selectedFloor.number).padStart(2, '0')}</span><div><strong>{mode === 'arrival' ? 'Canopy House arrival' : unitName}</strong><small>{mode === 'arrival' ? 'Illustrative entry-level destinations' : 'Illustrative home concept · no verified unit data'}</small></div></div>
      <PlanArtwork rooms={selectedFloor.rooms} selectedRoom={selectedRoom} onSelectRoom={onSelectRoom} />
      <div className="destination-list" aria-label="Plan destinations">
        {selectedFloor.rooms.map((room) => <button key={room.id} className={`destination-row${selectedRoom?.id === room.id ? ' is-selected' : ''}`} type="button" aria-pressed={selectedRoom?.id === room.id} onClick={() => onSelectRoom(room)}>
          <span className="destination-number">{room.number}</span><span><strong>{room.name}</strong><small>{room.type}</small></span><span className="destination-arrow" aria-hidden="true">↗</span>
        </button>)}
      </div>
      {selectedRoom && <div className="selected-destination" role="status">
        <p>{selectedRoom.caption}</p>
        <button className="canopy-primary-button" type="button" onClick={onExploreRoom}>Explore {selectedRoom.name}<span aria-hidden="true">↗</span></button>
      </div>}
      <p className="illustrative-caption">Conceptual layout only · Not an architectural or sales plan</p>
    </section>
  );
}

export function DestinationCard({ mode, selectedFloor, room, onExplore, onClose }) {
  return <section className="canopy-sheet destination-card" aria-label="Selected home and destination">
    <div className="sheet-heading"><div><p className="canopy-kicker">{room.type.toUpperCase()} · DESTINATION {room.number}</p><h2>{room.name}</h2></div><button className="icon-button" type="button" aria-label="Return to plan" onClick={onClose}>×</button></div>
    <div className="detail-scene-swatch" aria-hidden="true"><span className="swatch-window" /><span className="swatch-seat" /><span className="swatch-plant">✳</span></div>
    <div className="detail-facts"><div><small>EXPERIENCE</small><strong>{mode === 'arrival' ? 'Arrival' : mode === 'penthouse' ? 'Penthouse' : 'Residence'}</strong></div><div><small>LEVEL</small><strong>{selectedFloor.number}</strong></div><div><small>HOME</small><strong>{selectedFloor.unit.name}</strong></div></div>
    <p className="destination-caption">{room.caption}</p>
    <p className="conceptual-note">Illustrative 3D room concept · no property-specific interior supplied</p>
    <button className="canopy-primary-button" type="button" onClick={onExplore}>Walk into this room <span aria-hidden="true">↗</span></button>
  </section>;
}

export function RoomToolbar({ room, rooms, selectedFloor, angle, onBack, onBuilding, onSelectRoom }) {
  return <div className="room-toolbar" aria-label="Room-view controls">
    <div className="room-toolbar-copy"><p className="canopy-kicker">{selectedFloor.unit.name} · LEVEL {selectedFloor.number}</p><strong>{room.name}</strong><span>{room.caption}</span></div>
    <div className="room-toolbar-actions"><span className="angle-pill" aria-label={`Viewing angle ${angle} degrees`}>{String(angle).padStart(3, '0')}°</span><button type="button" className="room-back angle-control" aria-label="Turn room view left" onClick={() => window.dispatchEvent(new CustomEvent('viewer:rotate', { detail: 1 }))}>↶</button><button type="button" className="room-back angle-control" aria-label="Turn room view right" onClick={() => window.dispatchEvent(new CustomEvent('viewer:rotate', { detail: -1 }))}>↷</button><button type="button" className="room-back" onClick={onBack}>‹ <span>Back to plan</span></button><button type="button" className="room-back room-building" onClick={onBuilding}>⌂ <span>Building</span></button></div>
    {rooms.length > 1 && <nav className="room-destinations" aria-label="Other room destinations">{rooms.map((destination) => <button key={destination.id} type="button" className={destination.id === room.id ? 'active' : ''} aria-current={destination.id === room.id ? 'page' : undefined} onClick={() => onSelectRoom(destination)}><span>{destination.number}</span>{destination.name}</button>)}</nav>}
  </div>;
}
