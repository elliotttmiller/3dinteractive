import { layouts, type LayoutId, type RoomTemplate } from './layouts';

export type Mode = 'residences' | 'penthouse' | 'arrival';
export type CollectionId = 'forest' | 'garden' | 'canopy' | 'sky-villas' | 'penthouses';

export interface Collection { id: CollectionId; name: string; min: number; max: number; color: string }
export interface Unit { id: string; name: string; floorId: string }
export interface Room extends RoomTemplate { id: string; number: string; image: string }
export interface Floor { id: string; number: number; collectionId: CollectionId; layoutId: LayoutId; unit: Unit; rooms: Room[] }

export const TOTAL_FLOORS = 92;

export const collections: Collection[] = [
  { id: 'forest', name: 'Forest', min: 1, max: 20, color: '#8fb46c' },
  { id: 'garden', name: 'Garden', min: 21, max: 39, color: '#6fbd82' },
  { id: 'canopy', name: 'Canopy', min: 40, max: 58, color: '#4fbfae' },
  { id: 'sky-villas', name: 'Sky villas', min: 59, max: 76, color: '#6db4dc' },
  { id: 'penthouses', name: 'Penthouses', min: 77, max: 92, color: '#e0b56a' },
];

export const getCollection = (floor: number): Collection =>
  collections.find(({ min, max }) => floor >= min && floor <= max) ?? collections[0]!;

function buildFloor(number: number): Floor {
  const collection = getCollection(number);
  const layoutId: LayoutId = number === 1 ? 'arrival' : collection.id === 'penthouses' ? 'penthouse' : 'residence';
  const unitId = `canopy-home-${number}-a`;
  const unitName = number === 1 ? 'Arrival level' : number === TOTAL_FLOORS ? 'Crown home 92A' : `Residence ${String(number).padStart(2, '0')}A`;
  return {
    id: `canopy-floor-${number}`,
    number,
    collectionId: collection.id,
    layoutId,
    unit: { id: unitId, name: unitName, floorId: `canopy-floor-${number}` },
    rooms: layouts[layoutId].rooms.map((template, index) => ({
      ...template,
      // The crown level is the only one with a rooftop pool.
      name: number === TOTAL_FLOORS && template.key === 'pool' ? 'Rooftop pool' : template.name,
      id: `${unitId}-${template.key}`,
      number: String(index + 1).padStart(2, '0'),
      image: `${import.meta.env.BASE_URL}assets/rooms/${layoutId}-${template.key}.webp`,
    })),
  };
}

export const floors: Floor[] = Array.from({ length: TOTAL_FLOORS }, (_, index) => buildFloor(index + 1));

export const getFloor = (number: number): Floor => floors[number - 1] ?? floors[57]!;

export const modes: Record<Mode, { label: string; floor: number }> = {
  residences: { label: 'Residences', floor: 58 },
  penthouse: { label: 'Penthouse', floor: 92 },
  arrival: { label: 'Arrival', floor: 1 },
};

export const modeForFloor = (floor: number): Mode => (floor === 1 ? 'arrival' : floor >= 77 ? 'penthouse' : 'residences');

export const representativeFloors = ({ min, max }: Collection): number[] => [...new Set([max, max - 1, Math.floor((min + max) / 2), min])];
