import { useEffect, useMemo, useState } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import type { Room } from '../domain/building';
import type { Bounds, Layout } from '../domain/layouts';
import { furnitureParts } from './furniture';
import { boxGeometry, cylinderGeometry, matrix, mergeByMaterial, type Part, type Vec3 } from './geometry';
import { materials, type MaterialKey } from './materials';

const EPS = 0.01;
interface Zone { bounds: Bounds; outdoor: boolean }
interface Segment { axis: 'x' | 'z'; at: number; from: number; to: number; touching: Zone[] }

/** Split room edges into unique wall segments and note which zones touch each. */
function wallSegments(zones: Zone[]): Segment[] {
  const lines = new Map<string, { axis: 'x' | 'z'; at: number; spans: { from: number; to: number; zone: Zone }[] }>();
  for (const zone of zones) {
    const [x, z, w, d] = zone.bounds;
    const edges: ['x' | 'z', number, number, number][] = [['x', z, x, x + w], ['x', z + d, x, x + w], ['z', x, z, z + d], ['z', x + w, z, z + d]];
    for (const [axis, at, from, to] of edges) {
      const key = `${axis}:${at}`;
      const line = lines.get(key) ?? { axis, at, spans: [] };
      line.spans.push({ from, to, zone });
      lines.set(key, line);
    }
  }
  const segments: Segment[] = [];
  for (const { axis, at, spans } of lines.values()) {
    const cuts = [...new Set(spans.flatMap((s) => [s.from, s.to]))].sort((a, b) => a - b);
    for (let i = 0; i < cuts.length - 1; i += 1) {
      const from = cuts[i]!;
      const to = cuts[i + 1]!;
      const touching = spans.filter((s) => s.from <= from + EPS && s.to >= to - EPS).map((s) => s.zone);
      if (touching.length) segments.push({ axis, at, from, to, touching });
    }
  }
  return segments;
}

function wallParts({ axis, at, from, to, touching }: Segment, cutaway: boolean): Part[] {
  const out: Part[] = [];
  const run = (material: MaterialKey, a: number, b: number, height: number, y = 0, thickness = 0.14) => {
    const length = b - a + thickness;
    const mid = (a + b) / 2;
    const size: Vec3 = axis === 'x' ? [length, height, thickness] : [thickness, height, length];
    out.push({ material, geometry: boxGeometry(size), matrix: matrix(axis === 'x' ? [mid, y + height / 2, at] : [at, y + height / 2, mid]) });
  };
  const exterior = touching.length === 1;
  const height = cutaway ? 1.05 : 3;
  if (touching.every((zone) => zone.outdoor)) {
    if (exterior) { run('glass', from, to, 1.05, 0, 0.05); run('brass', from, to, 0.05, 1.05, 0.08); run('trim', from, to, 0.1, 0, 0.1); }
  } else if (exterior || touching.some((zone) => zone.outdoor)) {
    const bays = Math.max(1, Math.round((to - from) / 1.8));
    run('glass', from, to, height, 0, 0.05);
    run('trim', from, to, 0.07);
    run('trim', from, to, 0.07, height);
    for (let i = 0; i <= bays; i += 1) {
      const p = from + ((to - from) * i) / bays;
      run('trim', p - 0.005, p + 0.005, height, 0, 0.06);
    }
  } else if (to - from < 2.4) {
    run('wall', from, to, height);
  } else {
    const mid = (from + to) / 2;
    run('wall', from, mid - 0.75, height);
    run('wall', mid + 0.75, to, height);
    for (const side of [mid - 0.75, mid + 0.75]) run('wood', side - 0.02, side + 0.02, Math.min(height, 2.35), 0, 0.18);
    if (!cutaway) run('wall', mid - 0.75, mid + 0.75, 0.65, 2.35);
  }
  return out;
}

function slab([x, z, w, d]: Bounds, material: MaterialKey, top = 0, thickness = 0.2): Part {
  return { material, geometry: boxGeometry([w, thickness, d]), matrix: matrix([x + w / 2, top - thickness / 2, z + d / 2]) };
}

interface Props {
  layout: Layout;
  rooms: Room[];
  cutaway: boolean;
  selectedRoomId?: string | null;
  onPick?: (roomId: string) => void;
}

/** One unit, built once per layout and merged to a mesh per material. */
export default function UnitModel({ layout, rooms, cutaway, selectedRoomId, onPick }: Props) {
  const [hovered, setHovered] = useState<string | null>(null);
  const meshes = useMemo(() => {
    const parts: Part[] = [];
    for (const bounds of layout.hall) parts.push(slab(bounds, 'stone'));
    for (const room of layout.rooms) {
      parts.push(slab(room.bounds, room.floor), ...furnitureParts(room.furniture));
      if (!cutaway && !room.outdoor) {
        const [x, z, w, d] = room.bounds;
        parts.push(slab(room.bounds, 'ceiling', 3.18, 0.12));
        // Recessed downlights
        for (const fx of [0.25, 0.75]) for (const fz of [0.3, 0.7]) parts.push({ material: 'glow', geometry: cylinderGeometry(0.11, 0.11, 0.02), matrix: matrix([x + w * fx, 3.05, z + d * fz]) });
      }
    }
    const zones: Zone[] = [...layout.rooms, ...layout.hall.map((bounds) => ({ bounds, outdoor: false }))];
    for (const segment of wallSegments(zones)) parts.push(...wallParts(segment, cutaway));
    return mergeByMaterial(parts);
  }, [layout, cutaway]);

  useEffect(() => () => meshes.forEach((m) => m.geometry.dispose()), [meshes]);
  useEffect(() => () => { document.body.style.cursor = ''; }, []);

  const library = materials();
  return (
    <group>
      {meshes.map(({ material, geometry }) => (
        <mesh key={material} geometry={geometry} material={library[material]} castShadow={material !== 'glass'} receiveShadow />
      ))}
      {cutaway && rooms.map((room) => {
        const [x, z, w, d] = room.bounds;
        const lit = room.id === selectedRoomId ? 0.3 : room.id === hovered ? 0.16 : 0;
        return (
          <mesh
            key={room.id} name={room.id} position={[x + w / 2, 0.06, z + d / 2]} rotation={[-Math.PI / 2, 0, 0]}
            onClick={(event: ThreeEvent<MouseEvent>) => { if (event.delta > 6) return; event.stopPropagation(); onPick?.(room.id); }}
            onPointerOver={(event) => { event.stopPropagation(); setHovered(room.id); document.body.style.cursor = 'pointer'; }}
            onPointerOut={() => { setHovered(null); document.body.style.cursor = ''; }}
          >
            <planeGeometry args={[w - 0.2, d - 0.2]} />
            <meshBasicMaterial color="#ffd36b" transparent opacity={lit} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
}
