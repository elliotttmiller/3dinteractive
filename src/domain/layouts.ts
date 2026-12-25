/**
 * Conceptual unit layouts. One record drives the 2D plan, the 3D cutaway, the
 * room view and the plan markers, so they cannot drift apart.
 *
 * Units are scene metres. x runs west → east, z runs north → south, and the
 * plate is centred on the origin. `bounds` is [x, z, width, depth] (min corner).
 * `view` is the camera position [x, z] and opening heading in degrees
 * (0 = north, 90 = east). Furniture is [type, x, z, rotationDegrees].
 */
export type LayoutId = 'residence' | 'penthouse' | 'arrival';
export type FloorFinish = 'oak' | 'walnut' | 'stone' | 'deck' | 'paving';
export type FurnitureType =
  | 'rug' | 'sofa' | 'armchair' | 'coffee' | 'console' | 'lamp' | 'bed' | 'nightstand' | 'bath' | 'dining' | 'counter'
  | 'plant' | 'tree' | 'planter' | 'lounger' | 'pool' | 'firepit' | 'piano' | 'reception' | 'bench' | 'fountain' | 'car';
/** [type, x, z, rotation in degrees] */
export type Placement = [FurnitureType, number, number, number];
/** [x, z, width, depth], measured from the north-west corner */
export type Bounds = [number, number, number, number];

export interface RoomTemplate {
  key: string;
  name: string;
  type: string;
  caption: string;
  bounds: Bounds;
  view: { at: [number, number]; heading: number };
  furniture: Placement[];
  outdoor: boolean;
  floor: FloorFinish;
}

export interface Layout {
  id: LayoutId;
  title: string;
  rooms: RoomTemplate[];
  hall: Bounds[];
}

const room = (
  key: string, name: string, type: string, caption: string, bounds: Bounds, view: RoomTemplate['view'],
  furniture: Placement[], extra: Partial<Pick<RoomTemplate, 'outdoor' | 'floor'>> = {},
): RoomTemplate => ({ key, name, type, caption, bounds, view, furniture, outdoor: false, floor: 'oak', ...extra });

export const layouts: Record<LayoutId, Layout> = {
  residence: {
    id: 'residence',
    title: 'Residence plan',
    rooms: [
      room('living', 'Garden living room', 'Living', 'A bright living space with glazing to the north and west and woodland views.',
        [-8, -6, 9, 7], { at: [-1, -0.2], heading: 310 },
        [['rug', -4.4, -3, 0], ['sofa', -4.4, -1.5, 180], ['coffee', -4.4, -3.1, 0], ['armchair', -6.6, -3.4, 90], ['console', -4.4, -5.4, 0], ['plant', -7.2, -5.2, 0], ['lamp', -7.2, -0.2, 0]]),
      room('suite', 'Forest suite', 'Bedroom', 'A quiet bedroom concept looking across the treetops.',
        [1, -6, 7, 6], { at: [2, -0.8], heading: 40 },
        [['rug', 4.6, -2.8, 0], ['bed', 4.8, -2.6, 270], ['nightstand', 6.9, -4.2, 0], ['nightstand', 6.9, -1, 0], ['armchair', 2.4, -4.8, 135], ['plant', 7.2, -5.2, 0]], { floor: 'walnut' }),
      room('dining', 'Dining room', 'Dining', 'An open dining space connected to the main living area.',
        [-8, 1, 7, 5], { at: [-1.9, 1.8], heading: 245 },
        [['dining', -4.8, 3.5, 0], ['counter', -5.2, 5.5, 180], ['plant', -7.2, 1.8, 0]]),
      room('terrace', 'Canopy terrace', 'Terrace', 'A planted outdoor room on the south-east corner of the concept plan.',
        [-1, 1, 9, 5], { at: [0, 1.8], heading: 122 },
        [['lounger', 2.2, 3.8, 180], ['lounger', 3.8, 3.8, 180], ['coffee', 5.6, 3.4, 0], ['armchair', 6.6, 3.4, 270], ['planter', 1.5, 5.6, 0], ['planter', 6, 5.6, 0], ['tree', 7.1, 1.9, 0]], { outdoor: true, floor: 'deck' }),
    ],
    hall: [[1, 0, 7, 1]],
  },
  penthouse: {
    id: 'penthouse',
    title: 'Penthouse plan',
    rooms: [
      room('lounge', 'Sky lounge', 'Living', 'A top-level lounge concept with glazing on two sides.',
        [-9, -6, 10, 7], { at: [-0.6, -0.1], heading: 305 },
        [['rug', -5, -3, 0], ['sofa', -5, -1.3, 180], ['sofa', -7.4, -3.2, 90], ['coffee', -5, -3, 0], ['armchair', -2.6, -3.4, 270], ['piano', -1.2, -4.6, 0], ['plant', -8.2, -5.2, 0], ['lamp', -8.2, 0.2, 0]], { floor: 'stone' }),
      room('suite', 'Private suite', 'Bedroom', 'A calm upper-level suite with a long outlook.',
        [1, -6, 8, 6], { at: [2.1, -0.8], heading: 42 },
        [['rug', 5.4, -2.8, 0], ['bed', 5.8, -2.6, 270], ['nightstand', 8, -4.2, 0], ['nightstand', 8, -1, 0], ['bath', 2.6, -5, 0], ['plant', 8.2, -5.2, 0]], { floor: 'walnut' }),
      room('pool', 'Private pool', 'Amenity', 'An illustrative open-air pool in the penthouse concept.',
        [-9, 1, 10, 5], { at: [0.2, 1.7], heading: 252 },
        [['pool', -5, 3.6, 0], ['lounger', -0.9, 3.6, 270], ['lounger', -0.9, 5, 270], ['planter', -7.6, 1.5, 0]], { outdoor: true, floor: 'stone' }),
      room('terrace', 'Sunset terrace', 'Terrace', 'An outdoor terrace concept above the tree line.',
        [1, 1, 8, 5], { at: [2, 1.8], heading: 118 },
        [['firepit', 5, 3.5, 0], ['sofa', 5, 5, 180], ['armchair', 3.2, 3.5, 90], ['armchair', 6.8, 3.5, 270], ['tree', 8.1, 1.9, 0], ['planter', 2.4, 5.6, 0]], { outdoor: true, floor: 'deck' }),
    ],
    hall: [[1, 0, 8, 1]],
  },
  arrival: {
    id: 'arrival',
    title: 'Entry plan',
    rooms: [
      room('court', 'Arrival court', 'Arrival', 'A garden approach concept at the base of the illustrative tower.',
        [-9, 1, 18, 6], { at: [-6.5, 5.6], heading: 55 },
        [['car', 2.5, 4.8, 90], ['tree', -7.8, 2.2, 0], ['tree', 7.8, 2.2, 0], ['planter', -3, 6.5, 0], ['planter', 6, 6.5, 0], ['bench', -5, 2, 0], ['fountain', -2, 4.2, 0]], { outdoor: true, floor: 'paving' }),
      room('lobby', 'Forest lobby', 'Lobby', 'A tall lobby concept that brings planting into the entry.',
        [-9, -6, 11, 7], { at: [0.8, -0.1], heading: 300 },
        [['reception', -5.5, -4.2, 0], ['tree', -7.8, -0.4, 0], ['tree', -1.2, -5, 0], ['rug', -3.4, -1.6, 0], ['sofa', -3.4, -0.4, 180], ['coffee', -3.4, -1.8, 0], ['armchair', -5.6, -1.8, 90]], { floor: 'stone' }),
      room('garden-room', 'Garden room', 'Lounge', 'A resident lounge concept looking onto the entry gardens.',
        [2, -6, 7, 7], { at: [3, 0.2], heading: 35 },
        [['rug', 5.6, -3, 0], ['dining', 5.8, -3.4, 90], ['sofa', 5.5, -0.3, 180], ['console', 5.5, -5.4, 0], ['plant', 8.2, -5.2, 0], ['plant', 8.2, 0.2, 0]]),
    ],
    hall: [],
  },
};
