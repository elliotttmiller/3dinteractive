import { useEffect, useMemo, useState } from 'react';
import { useThree, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Color, Matrix4, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial } from 'three';
import { collections, getCollection, TOTAL_FLOORS, type CollectionId } from '../domain/building';
import { boxGeometry, clumpGeometry, matrix, type Vec3 } from './geometry';
import Instances from './Instances';
import { materials } from './materials';

export const FLOOR_STEP = 0.25;
const FLOOR_BASE = 0.9;
export const floorY = (floor: number) => FLOOR_BASE + (floor - 1) * FLOOR_STEP;

/** Each collection is a slightly rotated, tapered block, which gives the tower its silhouette. */
const blocks: Record<CollectionId, { w: number; d: number; turn: number }> = {
  forest: { w: 4.2, d: 3.2, turn: 0 },
  garden: { w: 3.9, d: 3.05, turn: 0.09 },
  canopy: { w: 3.65, d: 2.9, turn: 0.18 },
  'sky-villas': { w: 3.35, d: 2.7, turn: 0.27 },
  penthouses: { w: 3, d: 2.45, turn: 0.36 },
};

const unit: Vec3 = [1, 1, 1];

/** All ninety-two floors as a handful of instanced batches. Instance index = floor - 1 for core and slab. */
function buildFacade() {
  const core: Matrix4[] = [];
  const slabs: Matrix4[] = [];
  const panes: Matrix4[] = [];
  const mullions: Matrix4[] = [];
  const rails: Matrix4[] = [];
  const balconies: Matrix4[] = [];
  const shrubs: Matrix4[] = [];
  const paneSeeds: number[] = [];
  for (let n = 1; n <= TOTAL_FLOORS; n += 1) {
    const collection = getCollection(n);
    const { w, d, turn } = blocks[collection.id];
    const y = floorY(n);
    const spin = matrix([0, 0, 0], [0, turn, 0]);
    const place = (p: Vec3, s: Vec3, yaw = 0) => spin.clone().multiply(matrix(p, [0, yaw, 0], s));
    core.push(place([0, y, 0], [w - 0.12, 0.2, d - 0.12]));
    slabs.push(place([0, y + 0.115, 0], [w + 0.2, 0.05, d + 0.2]));
    const faces: [number, number, number][] = [[w, d / 2, 0], [w, d / 2, Math.PI], [d, w / 2, Math.PI / 2], [d, w / 2, -Math.PI / 2]];
    faces.forEach(([width, out, yaw], face) => {
      const side = matrix([0, 0, 0], [0, turn + yaw, 0]);
      const bays = Math.round(width / 0.36);
      const step = (width - 0.1) / bays;
      for (let i = 0; i <= bays; i += 1) {
        const x = -(width - 0.1) / 2 + i * step;
        mullions.push(side.clone().multiply(matrix([x, y, out - 0.035], [0, 0, 0], [0.025, 0.2, 0.035])));
        if (i < bays) {
          panes.push(side.clone().multiply(matrix([x + step / 2, y, out - 0.045], [0, 0, 0], [step - 0.03, 0.17, 0.02])));
          paneSeeds.push((n * 31 + face * 17 + i * 7 + ((n * i) % 5) * 13) % 23);
        }
      }
      // Staggered planted balconies
      if ((n + face * 2) % 5 === 0 && n < collection.max) {
        const length = width * 0.46;
        const x = (((n + face) % 3) - 1) * width * 0.22;
        balconies.push(side.clone().multiply(matrix([x, y - 0.1, out + 0.2], [0, 0, 0], [length, 0.05, 0.42])));
        rails.push(side.clone().multiply(matrix([x, y - 0.01, out + 0.4], [0, 0, 0], [length, 0.13, 0.015])));
        for (let s = 0; s < 3; s += 1) shrubs.push(side.clone().multiply(matrix([x - length * 0.36 + s * length * 0.3, y - 0.01, out + 0.27 + (s % 2) * 0.06], [0, n + s, 0], [0.24, 0.16 + ((n + s) % 3) * 0.05, 0.22])));
      }
    });
    if (n === collection.max) slabs.push(place([0, y + 0.17, 0], [w + 0.65, 0.08, d + 0.65]));
  }
  return { core, slabs, panes, paneSeeds, mullions, rails, balconies, shrubs };
}

interface Props { selected: number; night: number; labels: boolean; onPick: (floor: number) => void }

export default function Tower({ selected, night, labels, onPick }: Props) {
  const facade = useMemo(buildFacade, []);
  const [hovered, setHovered] = useState<number | null>(null);
  const invalidate = useThree((s) => s.invalidate);
  const library = materials();
  const own = useMemo(() => ({
    core: new MeshStandardMaterial({ color: '#25332f', roughness: 0.6 }),
    pane: new MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.04, metalness: 0.85, envMapIntensity: 1.7 }),
    lit: new MeshBasicMaterial({ color: '#ffffff', toneMapped: false }),
    ring: new MeshBasicMaterial({ color: '#ffd985', toneMapped: false }),
  }), []);

  const paneColors = useMemo(() => {
    const zone = getCollection(selected);
    const glass = [new Color('#5d8588'), new Color('#6c9698'), new Color('#537b80')];
    const tint = new Color(zone.color);
    const warm = [new Color('#ffd9a0'), new Color('#ffc677'), new Color('#dfe9ff')];
    const out: Color[] = [];
    let index = 0;
    // Pane order follows floor order, so walk floor by floor.
    for (let n = 1; n <= TOTAL_FLOORS; n += 1) {
      const { w, d } = blocks[getCollection(n).id];
      const count = 2 * (Math.round(w / 0.36) + Math.round(d / 0.36));
      for (let i = 0; i < count; i += 1, index += 1) {
        const seed = facade.paneSeeds[index]!;
        const inZone = getCollection(n).id === zone.id;
        const color = glass[seed % 3]!.clone();
        if (inZone) color.lerp(tint, 0.62);
        if (night > 0.05 && seed < 9) color.lerp(warm[seed % 3]!.clone().multiplyScalar(1.5), night);
        else color.multiplyScalar(1 - night * 0.6);
        out.push(color);
      }
    }
    return out;
  }, [selected, night, facade]);

  // Lit windows cannot be reflective metal, so the pane material changes with the hour.
  const isNight = night > 0.5;

  useEffect(() => { invalidate(); }, [hovered, selected, invalidate]);
  useEffect(() => () => { document.body.style.cursor = ''; }, []);

  const pick = {
    onClick: (event: ThreeEvent<MouseEvent>) => {
      if (event.instanceId === undefined || event.instanceId >= TOTAL_FLOORS || event.delta > 6) return;
      event.stopPropagation();
      onPick(event.instanceId + 1);
    },
    onPointerMove: (event: ThreeEvent<PointerEvent>) => {
      if (event.instanceId === undefined || event.instanceId >= TOTAL_FLOORS || event.pointerType === 'touch') return;
      event.stopPropagation();
      setHovered(event.instanceId + 1);
      document.body.style.cursor = 'pointer';
    },
    onPointerOut: () => { setHovered(null); document.body.style.cursor = ''; },
  };

  const ring = (floor: number, grow: number) => {
    const { w, d, turn } = blocks[getCollection(floor).id];
    return (
      <group position={[0, floorY(floor), 0]} rotation={[0, turn, 0]}>
        {[-0.115, 0.125].map((y) => <mesh key={y} material={own.ring} geometry={boxGeometry(unit)} position={[0, y, 0]} scale={[w + grow, 0.035, d + grow]} />)}
      </group>
    );
  };

  const crownTurn = blocks.penthouses.turn;
  return (
    <group>
      <mesh geometry={boxGeometry([6.6, 0.4, 5.2], 0.08)} material={library.concrete} position={[0, 0.2, 0]} castShadow receiveShadow />
      <mesh geometry={boxGeometry([4.6, 0.4, 3.6])} material={library.glow} position={[0, 0.58, 0]} />
      {[-2.25, -1.35, -0.45, 0.45, 1.35, 2.25].flatMap((x) => [1.95, -1.95].map((z) => <mesh key={`${x}${z}`} geometry={boxGeometry([0.1, 0.42, 0.1])} material={library.brass} position={[x, 0.58, z]} />))}

      <Instances geometry={boxGeometry(unit)} material={own.core} matrices={facade.core} {...pick} />
      <Instances geometry={boxGeometry(unit)} material={library.concrete} matrices={facade.slabs} castShadow receiveShadow {...pick} />
      <Instances key={isNight ? 'night' : 'day'} geometry={boxGeometry(unit)} material={isNight ? own.lit : own.pane} matrices={facade.panes} colors={paneColors} />
      <Instances geometry={boxGeometry(unit)} material={library.trim} matrices={facade.mullions} />
      <Instances geometry={boxGeometry(unit)} material={library.concrete} matrices={facade.balconies} castShadow receiveShadow />
      <Instances geometry={boxGeometry(unit)} material={library.glass} matrices={facade.rails} />
      <Instances geometry={clumpGeometry(3)} material={library.leaf} matrices={facade.shrubs} castShadow />

      {/* structural fins run the height of each block */}
      {collections.map((c) => {
        const { w, d, turn } = blocks[c.id];
        const height = (c.max - c.min + 1) * FLOOR_STEP;
        return (
          <group key={c.id} rotation={[0, turn, 0]}>
            {[-0.3, 0.3].flatMap((x) => [1, -1].map((side) => (
              <mesh key={`${x}${side}`} geometry={boxGeometry(unit)} material={library.concrete} position={[x * w, floorY(c.min) + height / 2 - 0.12, side * (d / 2 + 0.03)]} scale={[0.07, height, 0.1]} castShadow />
            )))}
          </group>
        );
      })}

      {ring(selected, 0.34)}
      {hovered !== null && hovered !== selected && ring(hovered, 0.26)}
      {labels && hovered !== null && (
        <Html position={[2.6, floorY(hovered), 0]} center zIndexRange={[3, 2]} style={{ pointerEvents: 'none' }}>
          <span className="floor-tip">Floor {hovered} · {getCollection(hovered).name}</span>
        </Html>
      )}

      {/* crown: roof deck, pool and pergola */}
      <group position={[0, floorY(TOTAL_FLOORS) + 0.24, 0]} rotation={[0, crownTurn, 0]}>
        <mesh geometry={boxGeometry([3.3, 0.08, 2.75])} material={library.deck} receiveShadow />
        <mesh geometry={boxGeometry([1.5, 0.05, 1.3])} material={library.water} position={[-0.6, 0.07, 0.35]} />
        {[-0.2, 0.15, 0.5, 0.85, 1.2].map((x) => <mesh key={x} geometry={boxGeometry([0.09, 0.07, 1.3])} material={library.brass} position={[x, 0.75, -0.55]} castShadow />)}
        {[[-0.2, -1.1], [1.2, -1.1], [-0.2, 0], [1.2, 0]].map(([x, z]) => <mesh key={`${x}${z}`} geometry={boxGeometry([0.06, 0.7, 0.06])} material={library.brass} position={[x!, 0.4, z!]} castShadow />)}
        {[[1.35, 0.9], [0.85, 1.05], [-1.4, -1.05]].map(([x, z], i) => <mesh key={`${x}${z}`} geometry={clumpGeometry(i + 1)} material={library.leaf} position={[x!, 0.3, z!]} scale={[0.5, 0.6, 0.5]} castShadow />)}
        {[1.36, -1.36].map((z) => <mesh key={z} geometry={boxGeometry([3.3, 0.18, 0.02])} material={library.glass} position={[0, 0.13, z]} />)}
      </group>
    </group>
  );
}
