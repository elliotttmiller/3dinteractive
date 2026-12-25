import { useMemo } from 'react';
import { BufferAttribute, Color, ConeGeometry, Matrix4, MeshStandardMaterial, PlaneGeometry, BufferGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clumpGeometry, cylinderGeometry, matrix } from './geometry';
import Instances from './Instances';
import { materials } from './materials';

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Flat around the building, rolling into hills further out. */
export const terrainHeight = (x: number, z: number, clear: number) => {
  const hills = Math.sin(x * 0.055 + 1.3) * Math.cos(z * 0.047) * 3.2 + Math.sin(x * 0.13 + z * 0.09) * 1.1 + Math.sin(z * 0.21 - x * 0.17) * 0.45;
  return hills * smooth(clear + 4, clear + 34, Math.hypot(x, z)) + smooth(60, 170, Math.hypot(x, z)) * 9;
};

function conifer() {
  const tiers = [[0.78, 1.15, 0.75], [0.6, 1, 1.35], [0.42, 0.9, 1.95]].map(([r, h, y], i) => {
    const g = new ConeGeometry(r, h, 8).toNonIndexed();
    g.rotateY(i * 0.7);
    g.translate(0, y!, 0);
    return g;
  });
  return mergeGeometries(tiers)!;
}

function broadleaf() {
  const blobs = [[0, 1.35, 0, 1.5], [0.42, 1.75, 0.2, 1], [-0.45, 1.65, -0.15, 0.95], [0.05, 2.1, -0.1, 0.85]].map(([x, y, z, s], i) => {
    const g = clumpGeometry(i + 2).clone();
    g.scale(s!, s! * 0.85, s!);
    g.translate(x!, y!, z!);
    g.deleteAttribute('uv');
    return g;
  });
  return mergeGeometries(blobs)!;
}

/** Darker at the base, lighter at the crown, so foliage reads without AO. */
function shade(geometry: BufferGeometry) {
  const p = geometry.getAttribute('position');
  const colors = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i += 1) colors.fill(0.55 + 0.5 * smooth(0.2, 2.4, p.getY(i)), i * 3, i * 3 + 3);
  geometry.setAttribute('color', new BufferAttribute(colors, 3));
  return geometry;
}

interface Props { inner: number; outer: number; count: number; y?: number; size?: number; detail: number }

export function Forest({ inner, outer, count, y = 0, size = 1, detail }: Props) {
  const assets = useMemo(() => ({
    conifer: shade(conifer()),
    broadleaf: shade(broadleaf()),
    foliage: new MeshStandardMaterial({ roughness: 0.92, flatShading: true, vertexColors: true }),
  }), []);

  const trees = useMemo(() => {
    const total = Math.round(count * detail);
    const sets = { conifer: { m: [] as Matrix4[], c: [] as Color[] }, broadleaf: { m: [] as Matrix4[], c: [] as Color[] }, trunk: [] as Matrix4[] };
    const palette = ['#3f6a47', '#557d4c', '#6b8b55', '#315749', '#7f9358', '#4a7357'].map((c) => new Color(c));
    for (let i = 0; i < total; i += 1) {
      const angle = i * 2.399963 + Math.sin(i * 7.1) * 0.4;
      // Denser near the building, thinning toward the hills.
      const radius = inner + (outer - inner) * ((i + 0.5) / total) ** 0.72 + Math.sin(i * 3.7) * 1.2;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const s = (0.6 + ((i * 37) % 19) / 28) * size;
      const base = y + terrainHeight(x, z, inner);
      const kind = (i * 13) % 10 < 4 ? 'broadleaf' : 'conifer';
      sets[kind].m.push(matrix([x, base, z], [0, i, 0], [s, s * (0.85 + ((i * 11) % 7) / 16), s]));
      sets[kind].c.push(palette[(i * 5) % palette.length]!);
      sets.trunk.push(matrix([x, base + 0.3 * s, z], [0, 0, 0], [s, s, s]));
    }
    return sets;
  }, [inner, outer, count, y, size, detail]);

  const ground = useMemo(() => {
    const g = new PlaneGeometry(520, 520, 150, 150);
    g.rotateX(-Math.PI / 2);
    const p = g.getAttribute('position');
    const colors: number[] = [];
    const dark = new Color('#2f4632');
    const light = new Color('#58704a');
    for (let i = 0; i < p.count; i += 1) {
      const x = p.getX(i);
      const z = p.getZ(i);
      p.setY(i, terrainHeight(x, z, inner) - 0.12);
      const c = dark.clone().lerp(light, 0.5 + 0.5 * Math.sin(x * 0.31) * Math.sin(z * 0.27));
      colors.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new BufferAttribute(new Float32Array(colors), 3));
    g.computeVertexNormals();
    return g;
  }, [inner]);

  return <>
    <mesh geometry={ground} position={[0, y, 0]} receiveShadow><meshStandardMaterial vertexColors roughness={1} /></mesh>
    <Instances geometry={assets.conifer} material={assets.foliage} matrices={trees.conifer.m} colors={trees.conifer.c} castShadow receiveShadow />
    <Instances geometry={assets.broadleaf} material={assets.foliage} matrices={trees.broadleaf.m} colors={trees.broadleaf.c} castShadow receiveShadow />
    <Instances geometry={cylinderGeometry(0.07, 0.12, 0.7)} material={materials().trunk} matrices={trees.trunk} />
  </>;
}
