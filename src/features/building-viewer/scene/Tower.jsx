import { useMemo, useState } from 'react';
import { MeshStandardMaterial, Color } from 'three';
import { geo, mat } from './materials.js';
import { getCollection } from '../../buildings/data/canopyHouse.js';

export const FLOOR_STEP = 0.25;
export const FLOOR_BASE = 0.9;
export const floorY = (number) => FLOOR_BASE + (number - 1) * FLOOR_STEP;

/** Each collection is a slightly rotated, tapered block, which gives the tower its silhouette. */
const blocks = {
  forest: { w: 4.2, d: 3.2, turn: 0 },
  garden: { w: 3.9, d: 3.05, turn: 0.09 },
  canopy: { w: 3.65, d: 2.9, turn: 0.18 },
  'sky-villas': { w: 3.35, d: 2.7, turn: 0.27 },
  penthouses: { w: 3, d: 2.45, turn: 0.36 },
};

function useTowerMaterials(collections, night) {
  return useMemo(() => {
    const make = (options) => new MeshStandardMaterial(options);
    const glass = (lit) => make({ color: night ? '#24373d' : '#6f9596', roughness: 0.18, metalness: 0.55, emissive: new Color('#ffc774'), emissiveIntensity: night ? lit : 0 });
    return {
      slab: make({ color: '#e3ddcd', roughness: 0.7 }),
      glass: [glass(0.06), glass(0.55), glass(0.25)],
      selected: make({ color: '#fff0c2', emissive: '#f2bd4e', emissiveIntensity: 0.85, roughness: 0.4 }),
      zone: Object.fromEntries(collections.map((c) => [c.id, make({ color: c.color, emissive: c.color, emissiveIntensity: 0.35, roughness: 0.4 })])),
    };
  }, [collections, night]);
}

export default function Tower({ collections, selected, highlightZone, night, onPick }) {
  const materials = useTowerMaterials(collections, night);
  const [hovered, setHovered] = useState(null);
  const activeZone = getCollection(selected).id;

  return (
    <group
      onClick={(event) => { const n = event.object.userData.floor; if (!n || event.delta > 6) return; event.stopPropagation(); onPick(n); }}
      onPointerMove={(event) => { const n = event.object.userData.floor; if (!n) return; event.stopPropagation(); setHovered(n); }}
      onPointerOut={() => setHovered(null)}
    >
      <mesh geometry={geo.box} material={mat.concrete} position={[0, 0.2, 0]} scale={[6.6, 0.4, 5.2]} castShadow receiveShadow />
      <mesh geometry={geo.box} material={mat.glow} position={[0, 0.58, 0]} scale={[5, 0.4, 3.9]} />
      {Array.from({ length: 92 }, (_, i) => i + 1).map((n) => {
        const collection = getCollection(n);
        const block = blocks[collection.id];
        const isSelected = n === selected;
        const inZone = highlightZone && collection.id === activeZone;
        const body = isSelected || n === hovered ? materials.selected : inZone ? materials.zone[collection.id] : materials.glass[(n * 7) % 3];
        const grow = isSelected ? 1.16 : 1;
        const lastOfBlock = n === collection.max;
        return (
          <group key={n} name={`canopy-floor-${n}`} position={[0, floorY(n), 0]} rotation={[0, block.turn, 0]}>
            <mesh geometry={geo.box} material={body} scale={[block.w * grow, 0.19, block.d * grow]} userData={{ floor: n }} castShadow />
            <mesh geometry={geo.box} material={isSelected ? materials.selected : materials.slab} position={[0, 0.115, 0]} scale={[(block.w + 0.22) * grow, 0.06, (block.d + 0.22) * grow]} userData={{ floor: n }} receiveShadow />
            {/* corner sky gardens */}
            {n % 4 === 0 && !lastOfBlock && [1, -1].map((side) => (
              <group key={side} position={[side * (block.w / 2 + 0.12), 0.2, side * (block.d / 2 - 0.35) * (n % 8 === 0 ? 1 : -1)]}>
                <mesh geometry={geo.sphere} material={mat.leaf} scale={[0.42, 0.3, 0.7]} />
                <mesh geometry={geo.sphere} material={mat.leafLight} position={[0, 0.07, 0.3]} scale={[0.28, 0.26, 0.3]} />
              </group>
            ))}
            {lastOfBlock && <mesh geometry={geo.box} material={materials.slab} position={[0, 0.17, 0]} scale={[block.w + 0.6, 0.09, block.d + 0.6]} castShadow />}
          </group>
        );
      })}
      {/* vertical fins */}
      {Object.entries(blocks).flatMap(([id, block]) => {
        const c = collections.find((item) => item.id === id);
        const height = (c.max - c.min + 1) * FLOOR_STEP;
        return [-0.28, 0.28].flatMap((x) => [1, -1].map((side) => (
          <group key={`${id}${x}${side}`} rotation={[0, block.turn, 0]}>
            <mesh geometry={geo.box} material={mat.concrete} position={[x * block.w, floorY(c.min) + height / 2 - 0.12, side * (block.d / 2 + 0.06)]} scale={[0.09, height, 0.12]} />
          </group>
        )));
      })}
      {/* crown: roof deck, pool and pergola */}
      <group position={[0, floorY(92) + 0.24, 0]} rotation={[0, blocks.penthouses.turn, 0]}>
        <mesh geometry={geo.box} material={mat.deck} scale={[3.3, 0.08, 2.75]} />
        <mesh geometry={geo.box} material={mat.water} position={[-0.6, 0.07, 0.35]} scale={[1.5, 0.05, 1.3]} />
        {[-0.2, 0.15, 0.5, 0.85, 1.2].map((x) => <mesh key={x} geometry={geo.box} material={mat.brass} position={[x, 0.75, -0.55]} scale={[0.09, 0.07, 1.3]} />)}
        {[[-0.2, -1.1], [1.2, -1.1], [-0.2, 0], [1.2, 0]].map(([x, z]) => <mesh key={`${x}${z}`} geometry={geo.box} material={mat.brass} position={[x, 0.4, z]} scale={[0.06, 0.7, 0.06]} />)}
        {[[1.35, 0.9], [0.85, 1.05], [-1.4, -1.05]].map(([x, z]) => <mesh key={`${x}${z}`} geometry={geo.sphere} material={mat.leaf} position={[x, 0.3, z]} scale={[0.45, 0.55, 0.45]} />)}
      </group>
    </group>
  );
}
