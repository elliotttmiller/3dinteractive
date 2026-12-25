import { geo, mat } from './materials.js';
import Furniture from './Furniture.jsx';

const EPS = 0.01;

/** Split room edges into unique wall segments and note which rooms touch each. */
function wallSegments(rooms) {
  const lines = new Map();
  rooms.forEach((room) => {
    const [x, z, w, d] = room.bounds;
    [['x', z, x, x + w], ['x', z + d, x, x + w], ['z', x, z, z + d], ['z', x + w, z, z + d]].forEach(([axis, at, from, to]) => {
      const key = `${axis}:${at}`;
      if (!lines.has(key)) lines.set(key, { axis, at, spans: [] });
      lines.get(key).spans.push({ from, to, room });
    });
  });
  const segments = [];
  lines.forEach(({ axis, at, spans }) => {
    const cuts = [...new Set(spans.flatMap((s) => [s.from, s.to]))].sort((a, b) => a - b);
    for (let i = 0; i < cuts.length - 1; i += 1) {
      const from = cuts[i];
      const to = cuts[i + 1];
      const touching = spans.filter((s) => s.from <= from + EPS && s.to >= to - EPS).map((s) => s.room);
      if (touching.length) segments.push({ axis, at, from, to, touching });
    }
  });
  return segments;
}

function Wall({ axis, at, from, to, height, y = 0, thickness = 0.14, material }) {
  const length = to - from;
  const mid = (from + to) / 2;
  const position = axis === 'x' ? [mid, y + height / 2, at] : [at, y + height / 2, mid];
  const scale = axis === 'x' ? [length + thickness, height, thickness] : [thickness, height, length + thickness];
  return <mesh geometry={geo.box} material={material} position={position} scale={scale} castShadow={material !== mat.glass} receiveShadow />;
}

function Segment({ segment, cutaway }) {
  const { touching, from, to } = segment;
  const exterior = touching.length === 1;
  const outdoorOnly = touching.every((room) => room.outdoor);
  const full = cutaway ? 1.05 : 3;
  if (outdoorOnly) {
    // Glass balustrade around open decks, nothing between two outdoor rooms.
    if (!exterior) return null;
    return <><Wall {...segment} height={1.05} material={mat.glass} thickness={0.06} /><Wall {...segment} y={1.05} height={0.07} material={mat.trim} /></>;
  }
  const toTerrace = !exterior && touching.some((room) => room.outdoor);
  if (exterior || toTerrace) {
    const mullions = Math.max(1, Math.round((to - from) / 1.8));
    return <>
      <Wall {...segment} height={full} material={mat.glass} thickness={0.06} />
      <Wall {...segment} height={0.08} material={mat.trim} />
      <Wall {...segment} y={full} height={0.08} material={mat.trim} />
      {Array.from({ length: mullions + 1 }, (_, i) => {
        const p = from + ((to - from) * i) / mullions;
        return <Wall key={i} axis={segment.axis} at={segment.at} from={p - 0.01} to={p + 0.01} height={full} thickness={0.09} material={mat.trim} />;
      })}
    </>;
  }
  // Interior wall with a doorway in the middle.
  if (to - from < 2.4) return <Wall {...segment} height={full} material={mat.wall} />;
  const mid = (from + to) / 2;
  return <>
    <Wall {...segment} to={mid - 0.75} height={full} material={mat.wall} />
    <Wall {...segment} from={mid + 0.75} height={full} material={mat.wall} />
    {!cutaway && <Wall {...segment} from={mid - 0.75} to={mid + 0.75} y={2.35} height={0.65} material={mat.wall} />}
  </>;
}

function Slab({ bounds, material, y = 0, height = 0.2 }) {
  const [x, z, w, d] = bounds;
  return <mesh geometry={geo.box} material={material} position={[x + w / 2, y - height / 2, z + d / 2]} scale={[w, height, d]} receiveShadow />;
}

export default function UnitModel({ layout, rooms, cutaway, selectedRoomId, onPick }) {
  const allRooms = layout.hall.length
    ? [...rooms, ...layout.hall.map((bounds) => ({ bounds, outdoor: false, hall: true }))]
    : rooms;
  return (
    <group>
      {layout.hall.map((bounds) => <Slab key={bounds.join()} bounds={bounds} material={mat.stone} />)}
      {rooms.map((room) => (
        <group key={room.id} name={room.id} onClick={cutaway ? (event) => { if (event.delta > 6) return; event.stopPropagation(); onPick(room); } : undefined}>
          <Slab bounds={room.bounds} material={mat[room.floor]} />
          <Furniture items={room.furniture} />
          {cutaway && room.id === selectedRoomId && <mesh position={[room.bounds[0] + room.bounds[2] / 2, 0.05, room.bounds[1] + room.bounds[3] / 2]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[room.bounds[2] - 0.2, room.bounds[3] - 0.2]} />
            <meshBasicMaterial color="#ffd36b" transparent opacity={0.34} depthWrite={false} />
          </mesh>}
          {!cutaway && !room.outdoor && <Slab bounds={room.bounds} material={mat.wall} y={3.2} height={0.12} />}
        </group>
      ))}
      {wallSegments(allRooms).map((segment) => <Segment key={`${segment.axis}${segment.at}:${segment.from}`} segment={segment} cutaway={cutaway} />)}
    </group>
  );
}
