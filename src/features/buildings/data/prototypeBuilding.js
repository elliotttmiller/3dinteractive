/**
 * Prototype-only building record. Real property records will use this same
 * normalized shape and replace the sample asset references and unit data.
 */
const repeatedUnits = (floorNumber) => [
  {
    id: `unit-${floorNumber}-a`,
    label: `Unit ${floorNumber}A`,
    bedrooms: 2,
    planKey: 'two-bedroom',
  },
  {
    id: `unit-${floorNumber}-b`,
    label: `Unit ${floorNumber}B`,
    bedrooms: 3,
    planKey: 'three-bedroom',
  },
];

export const prototypeBuilding = {
  id: 'sample-walkup-4-storey',
  displayName: 'Cedar Court',
  name: 'Four-storey apartment block',
  status: 'illustrative-prototype',
  storeys: 4,
  unitCount: 8,
  footprint: '20 × 14 m',
  sourceModelBounds: [20.36, 14.36, 13.21],
  levelHeight: 3,
  assets: {
    model: `${import.meta.env.BASE_URL}assets/models/apartment-walkup-4storey.glb`,
    floorPlans: `${import.meta.env.BASE_URL}assets/floor-plans/rendered`,
  },
  floors: [1, 2, 3, 4].map((number) => ({
    id: `level-${number}`,
    number,
    label: number === 1 ? 'Ground level' : `Level ${number}`,
    levelHeight: 3,
    planAsset: `level-${number}.svg`,
    units: repeatedUnits(number),
  })),
};
