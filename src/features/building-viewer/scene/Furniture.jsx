import { geo, mat } from './materials.js';

const B = ({ p, s, m, shadow = true }) => <mesh geometry={geo.box} material={m} position={p} scale={s} castShadow={shadow} receiveShadow />;
const C = ({ p, s, m }) => <mesh geometry={geo.cylinder} material={m} position={p} scale={s} castShadow receiveShadow />;
const S = ({ p, s, m }) => <mesh geometry={geo.sphere} material={m} position={p} scale={s} castShadow />;

const Chair = ({ p, r = 0 }) => <group position={p} rotation={[0, r, 0]}>
  <B p={[0, 0.45, 0]} s={[0.55, 0.12, 0.55]} m={mat.fabricDark} />
  <B p={[0, 0.8, 0.24]} s={[0.55, 0.65, 0.1]} m={mat.fabricDark} />
  <B p={[0, 0.2, 0]} s={[0.4, 0.4, 0.4]} m={mat.wood} />
</group>;

const pieces = {
  rug: () => <B p={[0, 0.015, 0]} s={[4, 0.03, 2.8]} m={mat.fabric} shadow={false} />,
  sofa: () => <>
    <B p={[0, 0.25, 0]} s={[3, 0.4, 1.05]} m={mat.fabric} />
    <B p={[0, 0.65, -0.42]} s={[3, 0.75, 0.25]} m={mat.fabric} />
    {[-1.4, 1.4].map((x) => <B key={x} p={[x, 0.5, 0]} s={[0.22, 0.55, 1.05]} m={mat.fabric} />)}
    {[-0.85, 0.85].map((x) => <B key={x} p={[x, 0.66, -0.18]} s={[0.6, 0.42, 0.18]} m={mat.fabricDark} />)}
  </>,
  armchair: () => <>
    <B p={[0, 0.3, 0]} s={[0.95, 0.35, 0.95]} m={mat.fabricDark} />
    <B p={[0, 0.7, -0.38]} s={[0.95, 0.7, 0.2]} m={mat.fabricDark} />
    {[-0.42, 0.42].map((x) => <B key={x} p={[x, 0.52, 0]} s={[0.16, 0.4, 0.95]} m={mat.fabricDark} />)}
  </>,
  coffee: () => <><C p={[0, 0.4, 0]} s={[1.3, 0.09, 1.3]} m={mat.wood} /><C p={[0, 0.18, 0]} s={[0.35, 0.36, 0.35]} m={mat.dark} /><S p={[0.2, 0.55, 0]} s={[0.22, 0.22, 0.22]} m={mat.brass} /></>,
  console: () => <><B p={[0, 0.45, 0]} s={[2.8, 0.75, 0.5]} m={mat.wood} /><B p={[0, 1.45, -0.1]} s={[1.9, 1.05, 0.08]} m={mat.dark} /><S p={[1.1, 1.02, 0]} s={[0.3, 0.4, 0.3]} m={mat.brass} /></>,
  lamp: () => <><C p={[0, 0.85, 0]} s={[0.05, 1.7, 0.05]} m={mat.brass} /><C p={[0, 0.03, 0]} s={[0.45, 0.06, 0.45]} m={mat.dark} /><C p={[0, 1.75, 0]} s={[0.55, 0.4, 0.55]} m={mat.glow} /></>,
  bed: () => <>
    <B p={[0, 0.3, 0]} s={[2.4, 0.4, 2.7]} m={mat.wood} />
    <B p={[0, 0.6, 0.05]} s={[2.25, 0.3, 2.5]} m={mat.linen} />
    <B p={[0, 0.77, 0.55]} s={[2.3, 0.08, 1.4]} m={mat.fabricDark} />
    <B p={[0, 0.95, -1.38]} s={[2.7, 1.3, 0.14]} m={mat.fabric} />
    {[-0.55, 0.55].map((x) => <B key={x} p={[x, 0.84, -0.9]} s={[0.85, 0.2, 0.5]} m={mat.linen} />)}
  </>,
  nightstand: () => <><B p={[0, 0.3, 0]} s={[0.55, 0.6, 0.55]} m={mat.wood} /><C p={[0, 0.82, 0]} s={[0.32, 0.28, 0.32]} m={mat.glow} /></>,
  bath: () => <><B p={[0, 0.35, 0]} s={[2.1, 0.7, 1]} m={mat.linen} /><B p={[0, 0.69, 0]} s={[1.8, 0.04, 0.7]} m={mat.water} shadow={false} /></>,
  dining: () => <>
    <B p={[0, 0.78, 0]} s={[2.8, 0.1, 1.15]} m={mat.wood} />
    {[-1, 1].map((x) => <B key={x} p={[x, 0.38, 0]} s={[0.14, 0.75, 0.8]} m={mat.dark} />)}
    {[-0.85, 0, 0.85].flatMap((x) => [<Chair key={`${x}a`} p={[x, 0, 0.92]} />, <Chair key={`${x}b`} p={[x, 0, -0.92]} r={Math.PI} />])}
    <C p={[0, 1.85, 0]} s={[1.6, 0.08, 0.35]} m={mat.glow} />
  </>,
  counter: () => <><B p={[0, 0.47, 0]} s={[3.6, 0.9, 0.7]} m={mat.pot} /><B p={[0, 0.95, 0]} s={[3.7, 0.07, 0.78]} m={mat.stone} /><S p={[1.2, 1.12, 0]} s={[0.35, 0.25, 0.35]} m={mat.brass} /></>,
  plant: () => <><C p={[0, 0.3, 0]} s={[0.6, 0.6, 0.6]} m={mat.pot} /><S p={[0, 1, 0]} s={[0.95, 1.1, 0.95]} m={mat.leaf} /><S p={[0.18, 1.5, 0.05]} s={[0.6, 0.7, 0.6]} m={mat.leafLight} /></>,
  tree: () => <><C p={[0, 0.25, 0]} s={[1, 0.5, 1]} m={mat.pot} /><C p={[0, 1.2, 0]} s={[0.14, 1.9, 0.14]} m={mat.trunk} /><S p={[0, 2.25, 0]} s={[1.45, 1.2, 1.45]} m={mat.leaf} /><S p={[0.35, 2.75, 0.2]} s={[0.9, 0.85, 0.9]} m={mat.leafLight} /></>,
  planter: () => <><B p={[0, 0.25, 0]} s={[1.8, 0.5, 0.55]} m={mat.pot} />{[-0.6, 0, 0.6].map((x, i) => <S key={x} p={[x, 0.66, 0]} s={[0.65, 0.5 + i * 0.1, 0.55]} m={i === 1 ? mat.leafLight : mat.leaf} />)}</>,
  lounger: () => <><B p={[0, 0.3, 0.15]} s={[0.75, 0.14, 1.7]} m={mat.linen} /><group position={[0, 0.55, -0.82]} rotation={[0.75, 0, 0]}><B p={[0, 0, 0]} s={[0.75, 0.12, 0.8]} m={mat.linen} /></group><B p={[0, 0.12, 0]} s={[0.65, 0.22, 1.8]} m={mat.wood} /></>,
  pool: () => <><B p={[0, 0.07, 0]} s={[6.4, 0.14, 3.7]} m={mat.concrete} /><B p={[0, 0.15, 0]} s={[6, 0.04, 3.3]} m={mat.water} shadow={false} /></>,
  firepit: () => <><C p={[0, 0.2, 0]} s={[1.2, 0.4, 1.2]} m={mat.stone} /><C p={[0, 0.42, 0]} s={[0.8, 0.05, 0.8]} m={mat.dark} /><mesh geometry={geo.cone} material={mat.flame} position={[0, 0.68, 0]} scale={[0.4, 0.55, 0.4]} /></>,
  piano: () => <><B p={[0, 0.8, 0]} s={[1.6, 0.25, 1.2]} m={mat.dark} />{[[-0.65, 0.4], [0.65, 0.4], [0, -0.45]].map(([x, z]) => <C key={`${x}${z}`} p={[x, 0.35, z]} s={[0.1, 0.7, 0.1]} m={mat.dark} />)}<B p={[0, 0.9, 0.66]} s={[1.3, 0.07, 0.18]} m={mat.linen} /></>,
  reception: () => <><B p={[0, 0.55, 0]} s={[3.2, 1.1, 0.8]} m={mat.wood} /><B p={[0, 1.13, 0]} s={[3.35, 0.08, 0.95]} m={mat.stone} /><B p={[0, 0.2, 0.42]} s={[3, 0.06, 0.04]} m={mat.glow} /></>,
  bench: () => <><B p={[0, 0.45, 0]} s={[2.2, 0.14, 0.6]} m={mat.wood} />{[-0.85, 0.85].map((x) => <B key={x} p={[x, 0.2, 0]} s={[0.12, 0.4, 0.5]} m={mat.dark} />)}</>,
  fountain: () => <><C p={[0, 0.18, 0]} s={[2.4, 0.36, 2.4]} m={mat.stone} /><C p={[0, 0.38, 0]} s={[2.1, 0.05, 2.1]} m={mat.water} /><C p={[0, 0.75, 0]} s={[0.18, 0.75, 0.18]} m={mat.brass} /></>,
  car: () => <>
    <B p={[0, 0.55, 0]} s={[1.6, 0.5, 3.6]} m={mat.dark} />
    <B p={[0, 1, -0.2]} s={[1.45, 0.45, 1.9]} m={mat.dark} />
    <B p={[0, 1.02, -0.2]} s={[1.48, 0.3, 1.6]} m={mat.glass} shadow={false} />
    {[[-0.8, 1.2], [0.8, 1.2], [-0.8, -1.2], [0.8, -1.2]].map(([x, z]) => <group key={`${x}${z}`} position={[x, 0.34, z]} rotation={[0, 0, Math.PI / 2]}><C p={[0, 0, 0]} s={[0.66, 0.24, 0.66]} m={mat.trim} /></group>)}
  </>,
};

export default function Furniture({ items }) {
  return items.map(([type, x, z, degrees], index) => {
    const Piece = pieces[type];
    return <group key={`${type}-${index}`} position={[x, 0, z]} rotation={[0, (degrees * Math.PI) / 180, 0]}><Piece /></group>;
  });
}
