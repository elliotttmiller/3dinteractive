import type { FurnitureType, Placement } from '../domain/layouts';
import { boxGeometry, clumpGeometry, coneGeometry, cylinderGeometry, matrix, type Part, type Vec3 } from './geometry';
import type { MaterialKey } from './materials';

type Out = Part[];

const box = (o: Out, m: MaterialKey, p: Vec3, s: Vec3, radius = 0.035, rotation: Vec3 = [0, 0, 0]) =>
  o.push({ material: m, geometry: boxGeometry(s, radius), matrix: matrix(p, rotation) });
const cyl = (o: Out, m: MaterialKey, p: Vec3, diameter: number, height: number, top = diameter, rotation: Vec3 = [0, 0, 0]) =>
  o.push({ material: m, geometry: cylinderGeometry(top / 2, diameter / 2, height), matrix: matrix(p, rotation) });
const clump = (o: Out, m: MaterialKey, p: Vec3, s: Vec3, seed = 1) =>
  o.push({ material: m, geometry: clumpGeometry(seed), matrix: matrix(p, [0, seed, 0], s) });

function chair(o: Out, x: number, z: number, flip: 1 | -1) {
  box(o, 'fabricDark', [x, 0.47, z], [0.52, 0.09, 0.5]);
  box(o, 'fabricDark', [x, 0.82, z + 0.24 * flip], [0.5, 0.55, 0.07], 0.03, [0.1 * flip, 0, 0]);
  for (const dx of [-0.21, 0.21]) for (const dz of [-0.2, 0.2]) cyl(o, 'wood', [x + dx, 0.22, z + dz], 0.05, 0.44, 0.06);
}

const legs = (o: Out, w: number, d: number, h: number, m: MaterialKey = 'wood') => {
  for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) cyl(o, m, [x, h / 2, z], 0.05, h, 0.07);
};

const pieces: Record<FurnitureType, (o: Out) => void> = {
  rug: (o) => { box(o, 'linen', [0, 0.012, 0], [4.1, 0.02, 2.9], 0); box(o, 'fabric', [0, 0.025, 0], [3.8, 0.02, 2.6], 0); },
  sofa: (o) => {
    legs(o, 2.8, 0.85, 0.12, 'brass');
    box(o, 'fabric', [0, 0.27, 0], [3, 0.3, 1.05], 0.08);
    box(o, 'fabric', [0, 0.68, -0.42], [3, 0.65, 0.24], 0.11);
    for (const x of [-1.39, 1.39]) box(o, 'fabric', [x, 0.52, 0.01], [0.22, 0.4, 1.03], 0.1);
    for (const x of [-0.86, 0, 0.86]) {
      box(o, 'fabric', [x, 0.5, 0.08], [0.84, 0.18, 0.78], 0.08);
      box(o, 'fabric', [x, 0.76, -0.24], [0.82, 0.42, 0.2], 0.1, [-0.16, 0, 0]);
    }
    box(o, 'fabricDark', [-0.95, 0.76, -0.08], [0.45, 0.4, 0.14], 0.07, [-0.25, 0.2, 0.1]);
    box(o, 'linen', [1, 0.75, -0.08], [0.42, 0.38, 0.14], 0.07, [-0.25, -0.2, -0.08]);
  },
  armchair: (o) => {
    legs(o, 0.7, 0.7, 0.18);
    box(o, 'fabricDark', [0, 0.36, 0], [0.95, 0.28, 0.92], 0.1);
    box(o, 'fabricDark', [0, 0.76, -0.36], [0.92, 0.62, 0.2], 0.1, [-0.14, 0, 0]);
    for (const x of [-0.42, 0.42]) box(o, 'fabricDark', [x, 0.6, 0.02], [0.14, 0.24, 0.85], 0.065);
  },
  coffee: (o) => {
    cyl(o, 'wood', [0, 0.42, 0], 1.3, 0.06); cyl(o, 'dark', [0, 0.2, 0], 0.5, 0.4, 0.25);
    clump(o, 'leafLight', [-0.18, 0.62, 0.1], [0.26, 0.3, 0.26], 4); cyl(o, 'linen', [-0.18, 0.5, 0.1], 0.14, 0.1);
    box(o, 'linen', [0.24, 0.47, -0.1], [0.34, 0.04, 0.26], 0.01, [0, 0.4, 0]); box(o, 'fabricDark', [0.24, 0.51, -0.1], [0.3, 0.04, 0.22], 0.01, [0, 0.2, 0]);
  },
  console: (o) => {
    box(o, 'wood', [0, 0.45, 0], [2.8, 0.55, 0.48]); legs(o, 2.6, 0.34, 0.18, 'dark');
    box(o, 'dark', [0, 1.4, -0.14], [1.95, 1.08, 0.05], 0.015);
    for (const x of [-0.7, 0, 0.7]) box(o, 'brass', [x, 0.48, 0.245], [0.3, 0.015, 0.02], 0);
    cyl(o, 'brass', [1.12, 0.92, 0], 0.22, 0.4, 0.1);
  },
  lamp: (o) => { cyl(o, 'dark', [0, 0.02, 0], 0.44, 0.04); cyl(o, 'brass', [0, 0.82, 0], 0.035, 1.6); cyl(o, 'glow', [0, 1.72, 0], 0.55, 0.36, 0.36); },
  bed: (o) => {
    box(o, 'wood', [0, 0.26, 0], [2.45, 0.24, 2.75], 0.05); box(o, 'linen', [0, 0.52, 0.04], [2.25, 0.3, 2.55], 0.12);
    box(o, 'fabricDark', [0, 0.69, 0.66], [2.32, 0.1, 1.35], 0.05); box(o, 'fabric', [0, 0.73, 1.05], [2.34, 0.05, 0.4], 0.02);
    box(o, 'fabric', [0, 0.95, -1.38], [2.75, 1.25, 0.16], 0.07);
    for (const x of [-0.55, 0.55]) box(o, 'linen', [x, 0.77, -0.92], [0.9, 0.2, 0.5], 0.09, [-0.2, 0, 0]);
  },
  nightstand: (o) => {
    box(o, 'wood', [0, 0.34, 0], [0.55, 0.45, 0.5]); legs(o, 0.42, 0.36, 0.12, 'brass');
    cyl(o, 'brass', [0, 0.72, 0], 0.05, 0.3); cyl(o, 'glow', [0, 0.94, 0], 0.34, 0.24, 0.24);
  },
  bath: (o) => { box(o, 'linen', [0, 0.36, 0], [2.1, 0.62, 1], 0.28); box(o, 'water', [0, 0.66, 0], [1.75, 0.04, 0.68], 0.015); cyl(o, 'brass', [-0.95, 0.9, 0], 0.05, 0.5); },
  dining: (o) => {
    box(o, 'wood', [0, 0.77, 0], [2.8, 0.07, 1.15], 0.03); for (const x of [-0.95, 0.95]) box(o, 'dark', [x, 0.37, 0], [0.1, 0.74, 0.75], 0.02);
    for (const x of [-0.85, 0, 0.85]) { chair(o, x, 0.9, 1); chair(o, x, -0.9, -1); cyl(o, 'linen', [x, 0.815, 0.33], 0.32, 0.015); cyl(o, 'linen', [x, 0.815, -0.33], 0.32, 0.015); }
    clump(o, 'leaf', [0, 0.98, 0], [0.4, 0.3, 0.4], 7); cyl(o, 'brass', [0, 0.87, 0], 0.2, 0.12);
    for (const x of [-0.6, 0, 0.6]) { cyl(o, 'glow', [x, 1.95, 0], 0.26, 0.18, 0.1); cyl(o, 'dark', [x, 2.6, 0], 0.012, 1.12); }
  },
  counter: (o) => {
    box(o, 'pot', [0, 0.47, 0], [3.6, 0.9, 0.68], 0.02); box(o, 'stone', [0, 0.95, 0], [3.72, 0.06, 0.8], 0.015);
    for (const x of [-1.2, 0, 1.2]) box(o, 'brass', [x, 0.72, 0.35], [0.5, 0.02, 0.02], 0);
    cyl(o, 'brass', [-0.8, 1.14, 0], 0.035, 0.32); clump(o, 'leafLight', [1.3, 1.14, 0], [0.34, 0.34, 0.34], 3);
  },
  plant: (o) => {
    cyl(o, 'pot', [0, 0.3, 0], 0.46, 0.6, 0.62); cyl(o, 'trunk', [0, 0.82, 0], 0.07, 0.5);
    clump(o, 'leaf', [0, 1.16, 0], [0.9, 0.85, 0.9], 2); clump(o, 'leafLight', [0.18, 1.55, 0.05], [0.55, 0.6, 0.55], 5); clump(o, 'leaf', [-0.22, 1.42, -0.1], [0.5, 0.5, 0.5], 8);
  },
  tree: (o) => {
    cyl(o, 'pot', [0, 0.25, 0], 0.85, 0.5, 1.05); cyl(o, 'trunk', [0, 1.3, 0], 0.16, 1.8, 0.1);
    clump(o, 'leaf', [0, 2.3, 0], [1.5, 1.15, 1.5], 3); clump(o, 'leafLight', [0.38, 2.8, 0.2], [0.95, 0.85, 0.95], 6); clump(o, 'leaf', [-0.45, 2.65, -0.25], [0.85, 0.75, 0.85], 9);
  },
  planter: (o) => {
    box(o, 'pot', [0, 0.25, 0], [1.8, 0.5, 0.55], 0.04);
    [-0.6, -0.15, 0.25, 0.65].forEach((x, i) => clump(o, i % 2 ? 'leafLight' : 'leaf', [x, 0.66, 0], [0.62, 0.45 + (i % 3) * 0.12, 0.55], i + 1));
  },
  lounger: (o) => {
    legs(o, 0.6, 1.5, 0.22); box(o, 'wood', [0, 0.25, 0.05], [0.78, 0.08, 1.85]); box(o, 'linen', [0, 0.36, 0.3], [0.72, 0.13, 1.3], 0.06);
    box(o, 'linen', [0, 0.57, -0.62], [0.72, 0.13, 0.78], 0.06, [0.72, 0, 0]);
  },
  pool: (o) => {
    for (const z of [-1.72, 1.72]) box(o, 'concrete', [0, 0.09, z], [6.4, 0.18, 0.28], 0.03);
    for (const x of [-3.06, 3.06]) box(o, 'concrete', [x, 0.09, 0], [0.28, 0.18, 3.18], 0.03);
    box(o, 'water', [0, 0.1, 0], [5.86, 0.04, 3.18], 0);
    for (const x of [2.6, 2.95]) cyl(o, 'brass', [x, 0.45, 1.6], 0.05, 0.7);
  },
  firepit: (o) => {
    cyl(o, 'stone', [0, 0.2, 0], 1.2, 0.4, 1.05); cyl(o, 'dark', [0, 0.42, 0], 0.76, 0.05);
    [[0, 0, 0.55], [0.16, 0.1, 0.34], [-0.15, -0.08, 0.3]].forEach(([x, z, h]) => o.push({ material: 'flame', geometry: coneGeometry(0.1, h!), matrix: matrix([x!, 0.44 + h! / 2, z!]) }));
  },
  piano: (o) => {
    box(o, 'dark', [0, 0.82, -0.05], [1.55, 0.24, 1.25], 0.1); for (const [x, z] of [[-0.65, 0.4], [0.65, 0.4], [0, -0.55]]) cyl(o, 'dark', [x!, 0.35, z!], 0.08, 0.7, 0.12);
    box(o, 'linen', [0, 0.9, 0.64], [1.32, 0.05, 0.2], 0.005); box(o, 'dark', [0, 0.45, 1.05], [0.75, 0.12, 0.35]);
  },
  reception: (o) => {
    box(o, 'wood', [0, 0.55, 0], [3.2, 1.08, 0.8], 0.06); box(o, 'stone', [0, 1.13, 0], [3.35, 0.07, 0.95], 0.02); box(o, 'glow', [0, 0.16, 0.41], [3, 0.04, 0.02], 0);
    for (let x = -1.45; x <= 1.46; x += 0.29) box(o, 'brass', [x, 0.62, 0.41], [0.03, 0.82, 0.025], 0);
  },
  bench: (o) => { for (const z of [-0.2, 0, 0.2]) box(o, 'wood', [0, 0.46, z], [2.2, 0.06, 0.16], 0.02); for (const x of [-0.85, 0.85]) box(o, 'dark', [x, 0.22, 0], [0.1, 0.44, 0.52], 0.02); },
  fountain: (o) => {
    cyl(o, 'stone', [0, 0.18, 0], 2.4, 0.36); cyl(o, 'water', [0, 0.37, 0], 2.15, 0.03);
    cyl(o, 'brass', [0, 0.72, 0], 0.2, 0.7, 0.08); cyl(o, 'stone', [0, 1.1, 0], 0.4, 0.1, 0.8); cyl(o, 'water', [0, 1.16, 0], 0.68, 0.02);
  },
  car: (o) => {
    box(o, 'dark', [0, 0.54, 0], [1.72, 0.46, 3.9], 0.22); box(o, 'dark', [0, 0.95, -0.25], [1.55, 0.48, 2.05], 0.23);
    box(o, 'glass', [0, 1, -0.25], [1.58, 0.3, 1.8], 0.14);
    for (const x of [-0.82, 0.82]) for (const z of [-1.3, 1.3]) { cyl(o, 'trim', [x, 0.36, z], 0.72, 0.26, 0.72, [0, 0, Math.PI / 2]); cyl(o, 'brass', [x * 1.17, 0.36, z], 0.34, 0.02, 0.34, [0, 0, Math.PI / 2]); }
    for (const x of [-0.55, 0.55]) box(o, 'glow', [x, 0.6, 1.96], [0.36, 0.08, 0.02], 0);
  },
};

export function furnitureParts(placements: Placement[]): Part[] {
  return placements.flatMap(([type, x, z, degrees]) => {
    const local: Part[] = [];
    pieces[type](local);
    const world = matrix([x, 0, z], [0, (degrees * Math.PI) / 180, 0]);
    return local.map((part) => ({ ...part, matrix: world.clone().multiply(part.matrix) }));
  });
}
