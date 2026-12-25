import { BoxGeometry, BufferGeometry, ConeGeometry, CylinderGeometry, Euler, Float32BufferAttribute, IcosahedronGeometry, Matrix4, Quaternion, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import type { MaterialKey } from './materials';

export type Vec3 = [number, number, number];
export interface Part { geometry: BufferGeometry; material: MaterialKey; matrix: Matrix4 }

const cache = new Map<string, BufferGeometry>();
function cached(key: string, make: () => BufferGeometry): BufferGeometry {
  let geometry = cache.get(key);
  if (!geometry) { geometry = make(); cache.set(key, geometry); }
  return geometry;
}

/** Re-project UVs in metres so tiled textures keep one scale on every surface. */
function metricUv(geometry: BufferGeometry): BufferGeometry {
  const position = geometry.getAttribute('position');
  const normal = geometry.getAttribute('normal');
  const uv: number[] = [];
  for (let i = 0; i < position.count; i += 1) {
    const ax = Math.abs(normal.getX(i));
    const ay = Math.abs(normal.getY(i));
    const az = Math.abs(normal.getZ(i));
    if (ay >= ax && ay >= az) uv.push(position.getX(i), position.getZ(i));
    else if (ax >= az) uv.push(position.getZ(i), position.getY(i));
    else uv.push(position.getX(i), position.getY(i));
  }
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  return geometry;
}

const plain = (g: BufferGeometry) => (g.index ? g.toNonIndexed() : g);

export const boxGeometry = ([w, h, d]: Vec3, radius = 0) => cached(`b${w},${h},${d},${radius}`, () => {
  const r = Math.min(radius, w / 2.01, h / 2.01, d / 2.01);
  return metricUv(plain(r > 0 ? new RoundedBoxGeometry(w, h, d, 3, r) : new BoxGeometry(w, h, d)));
});
export const cylinderGeometry = (top: number, bottom: number, height: number) =>
  cached(`c${top},${bottom},${height}`, () => plain(new CylinderGeometry(top, bottom, height, 24)));
export const coneGeometry = (radius: number, height: number) => cached(`n${radius},${height}`, () => plain(new ConeGeometry(radius, height, 9)));

/** A lumpy leaf mass: a displaced icosahedron, deterministic per seed. */
export const clumpGeometry = (seed: number) => cached(`k${seed}`, () => {
  const source = new IcosahedronGeometry(0.5, 2);
  source.deleteAttribute('uv');
  source.deleteAttribute('normal');
  const g = mergeVertices(source);
  const p = g.getAttribute('position');
  const v = new Vector3();
  for (let i = 0; i < p.count; i += 1) {
    v.fromBufferAttribute(p, i);
    const n = Math.sin(v.x * 17 + seed) * Math.sin(v.y * 13 + seed * 2) * Math.sin(v.z * 19 + seed * 3);
    v.multiplyScalar(1 + n * 0.32);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return metricUv(plain(g));
});

export const matrix = (position: Vec3, rotation: Vec3 = [0, 0, 0], scale: Vec3 = [1, 1, 1]) =>
  new Matrix4().compose(new Vector3(...position), new Quaternion().setFromEuler(new Euler(...rotation)), new Vector3(...scale));

/** Collapse many static parts into one mesh per material (one draw call each). */
export function mergeByMaterial(parts: Part[]): { material: MaterialKey; geometry: BufferGeometry }[] {
  const groups = new Map<MaterialKey, BufferGeometry[]>();
  for (const part of parts) {
    const list = groups.get(part.material) ?? [];
    list.push(part.geometry.clone().applyMatrix4(part.matrix));
    groups.set(part.material, list);
  }
  return [...groups].map(([material, list]) => {
    const geometry = mergeGeometries(list)!;
    list.forEach((g) => g.dispose());
    return { material, geometry };
  });
}
