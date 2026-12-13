const collectionDefinitions = [
  { id: 'forest', name: 'Forest', min: 1, max: 20, color: '#82a66c' },
  { id: 'garden', name: 'Garden', min: 21, max: 39, color: '#89b780' },
  { id: 'canopy', name: 'Canopy', min: 40, max: 58, color: '#6fba9f' },
  { id: 'sky-villas', name: 'Sky villas', min: 59, max: 76, color: '#79b8c5' },
  { id: 'penthouses', name: 'Penthouses', min: 77, max: 92, color: '#d1b27e' },
];

const roomsByFloor = {
  residence: [
    { id: 'living', number: '01', name: 'Garden living room', type: 'Living', caption: 'A bright living space framed by a planted balcony and woodland views.', position: [27, 32], scene: 'living' },
    { id: 'suite', number: '02', name: 'Forest suite', type: 'Bedroom', caption: 'A quiet bedroom concept with a view across the treetops.', position: [70, 32], scene: 'bedroom' },
    { id: 'dining', number: '03', name: 'Dining room', type: 'Dining', caption: 'An open dining space connected to the main living area.', position: [27, 72], scene: 'dining' },
    { id: 'terrace', number: '04', name: 'Canopy terrace', type: 'Terrace', caption: 'A planted outdoor room in this illustrative floor-plan concept.', position: [70, 72], scene: 'terrace' },
  ],
  penthouse: [
    { id: 'penthouse-lounge', number: '01', name: 'Sky lounge', type: 'Living', caption: 'A top-floor lounge concept with a wraparound sky view.', position: [25, 31], scene: 'living' },
    { id: 'private-suite', number: '02', name: 'Private suite', type: 'Bedroom', caption: 'A calm upper-level suite with a garden outlook.', position: [72, 31], scene: 'bedroom' },
    { id: 'pool', number: '03', name: 'Rooftop pool', type: 'Amenity', caption: 'An illustrative rooftop pool destination in the demo penthouse plan.', position: [25, 72], scene: 'pool' },
    { id: 'sunset-terrace', number: '04', name: 'Sunset terrace', type: 'Terrace', caption: 'An outdoor terrace concept above the tree line.', position: [72, 72], scene: 'terrace' },
  ],
  arrival: [
    { id: 'arrival-court', number: '01', name: 'Arrival court', type: 'Arrival', caption: 'A garden approach concept at the base of the illustrative tower.', position: [26, 34], scene: 'arrival' },
    { id: 'lobby', number: '02', name: 'Forest lobby', type: 'Lobby', caption: 'A double-height lobby concept that brings planting into the entry.', position: [72, 34], scene: 'lobby' },
    { id: 'garden-room', number: '03', name: 'Garden room', type: 'Lounge', caption: 'A resident lounge concept looking onto the entry gardens.', position: [26, 72], scene: 'living' },
  ],
};

export const canopyHouse = {
  id: 'canopy-house-demo',
  name: 'Canopy House',
  kind: 'illustrative-tower-demo',
  description: 'A forest residence imagined as a vertical garden.',
  heightMeters: 336,
  totalFloors: 92,
  collections: collectionDefinitions,
  floors: Array.from({ length: 92 }, (_, index) => {
    const number = index + 1;
    const collection = collectionDefinitions.find(({ min, max }) => number >= min && number <= max);
    const isTop = number === 92;
    const isPenthouse = collection.id === 'penthouses';
    return {
      id: `canopy-floor-${number}`,
      number,
      collectionId: collection.id,
      label: number === 1 ? 'Arrival level' : isTop ? 'Crown residence' : isPenthouse ? 'Penthouse level' : 'Residence level',
      sizeLabel: isTop ? 'Crown level · illustrative' : isPenthouse ? 'Sky residence · illustrative' : 'Residence · illustrative',
      unit: { id: `canopy-home-${number}-a`, name: isTop ? 'Crown home 92A' : `${String(number).padStart(2, '0')}A residence`, floorId: `canopy-floor-${number}`, label: 'Illustrative home concept' },
      planType: isPenthouse ? 'penthouse' : number === 1 ? 'arrival' : 'residence',
      rooms: (number === 1 ? roomsByFloor.arrival : isPenthouse ? roomsByFloor.penthouse : roomsByFloor.residence).map((room) => ({ ...room, id: `canopy-floor-${number}-${room.id}` })),
    };
  }),
  modes: {
    residences: { label: 'Residences', floor: 58, destination: 'living' },
    penthouse: { label: 'Penthouse', floor: 92, destination: 'pool' },
    arrival: { label: 'Arrival', floor: 1, destination: 'lobby' },
  },
  provenance: 'Original procedural Three.js geometry and CSS/SVG plan artwork authored for this demo. All dimensions, layouts, homes, and room descriptions are illustrative; no tower or interior renders are supplied or implied.',
};

export function getCollection(number) {
  return collectionDefinitions.find(({ min, max }) => number >= min && number <= max);
}

export function getRepresentativeFloors(collection) {
  const { min, max } = collection;
  const candidates = [max, max - 1, max - 2, Math.floor((min + max) / 2), min + 1, min];
  const unique = [...new Set(candidates)].filter((n) => n >= min && n <= max);
  return unique;
}

export function getFloor(floorNumber) {
  return canopyHouse.floors[floorNumber - 1] || canopyHouse.floors[57];
}
