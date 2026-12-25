import { layouts } from './layouts.js';

const collectionDefinitions = [
  { id: 'forest', name: 'Forest', min: 1, max: 20, color: '#8fb46c' },
  { id: 'garden', name: 'Garden', min: 21, max: 39, color: '#6fbd82' },
  { id: 'canopy', name: 'Canopy', min: 40, max: 58, color: '#4fbfae' },
  { id: 'sky-villas', name: 'Sky villas', min: 59, max: 76, color: '#6db4dc' },
  { id: 'penthouses', name: 'Penthouses', min: 77, max: 92, color: '#e0b56a' },
];

export function getCollection(number) {
  return collectionDefinitions.find(({ min, max }) => number >= min && number <= max);
}

function buildFloor(number) {
  const collection = getCollection(number);
  const layoutId = number === 1 ? 'arrival' : collection.id === 'penthouses' ? 'penthouse' : 'residence';
  const unitId = `canopy-home-${number}-a`;
  const unitName = number === 1 ? 'Arrival level' : number === 92 ? 'Crown home 92A' : `Residence ${String(number).padStart(2, '0')}A`;
  return {
    id: `canopy-floor-${number}`,
    number,
    collectionId: collection.id,
    layoutId,
    unit: { id: unitId, name: unitName, floorId: `canopy-floor-${number}` },
    rooms: layouts[layoutId].rooms.map((room, index) => ({
      ...room,
      // The crown level is the only one with a rooftop pool.
      name: number === 92 && room.key === 'pool' ? 'Rooftop pool' : room.name,
      id: `${unitId}-${room.key}`,
      number: String(index + 1).padStart(2, '0'),
      image: `${import.meta.env.BASE_URL}assets/rooms/${layoutId}-${room.key}.webp`,
    })),
  };
}

export const canopyHouse = {
  id: 'canopy-house-demo',
  name: 'Canopy House',
  kind: 'illustrative-tower-demo',
  heightMeters: 336,
  totalFloors: 92,
  collections: collectionDefinitions,
  floors: Array.from({ length: 92 }, (_, index) => buildFloor(index + 1)),
  modes: {
    residences: { label: 'Residences', floor: 58 },
    penthouse: { label: 'Penthouse', floor: 92 },
    arrival: { label: 'Arrival', floor: 1 },
  },
};

export const getFloor = (number) => canopyHouse.floors[number - 1] ?? canopyHouse.floors[57];

export const modeForFloor = (number) => (number === 1 ? 'arrival' : number >= 77 ? 'penthouse' : 'residences');

export function getRepresentativeFloors({ min, max }) {
  return [...new Set([max, max - 1, Math.floor((min + max) / 2), min])];
}
