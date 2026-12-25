import { useEffect, useMemo } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { ACESFilmicToneMapping } from 'three';
import { getFloor } from '../domain/building';
import { layouts } from '../domain/layouts';
import { useViewer } from '../state/store';
import Atmosphere from './Atmosphere';
import CameraDirector, { type Insets, type View } from './CameraDirector';
import { daylight } from './daylight';
import Effects from './Effects';
import { boxGeometry } from './geometry';
import { Forest } from './Landscape';
import { materials } from './materials';
import Tower, { floorY } from './Tower';
import UnitModel from './UnitModel';

function ContextGuard({ onLost }: { onLost: () => void }) {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    const lost = (event: Event) => { event.preventDefault(); onLost(); };
    gl.domElement.addEventListener('webglcontextlost', lost);
    return () => gl.domElement.removeEventListener('webglcontextlost', lost);
  }, [gl, onLost]);
  return null;
}

/** Lamps and flames are shared materials, so they follow the time of day here. */
function Practicals({ night }: { night: number }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => { materials().glow.emissiveIntensity = 0.25 + night * 2.2; invalidate(); }, [night, invalidate]);
  return null;
}

function ArrivalGrounds({ detail }: { detail: number }) {
  const library = materials();
  const lobby = getFloor(1);
  return <group>
    <UnitModel layout={layouts.arrival} rooms={lobby.rooms} cutaway={false} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 4]} receiveShadow material={library.paving}><circleGeometry args={[13, 72]} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 4]} material={library.concrete}><ringGeometry args={[10.4, 10.7, 72]} /></mesh>
    {/* the tower rising behind the lobby */}
    {Array.from({ length: 18 }, (_, i) => <group key={i} position={[0, 4 + i * 1.2, -4]} rotation={[0, i * 0.012, 0]}>
      <mesh geometry={boxGeometry([10, 0.9, 5])} material={library.water} />
      <mesh geometry={boxGeometry([10.7, 0.28, 5.7], 0.08)} material={library.concrete} position={[0, 0.6, 0]} castShadow receiveShadow />
      {[-4, -2, 0, 2, 4].map((x) => <mesh key={x} geometry={boxGeometry([0.08, 0.9, 5.1])} material={library.trim} position={[x, 0, 0]} />)}
    </group>)}
    <mesh geometry={boxGeometry([19.4, 0.3, 10], 0.1)} material={library.concrete} position={[0, 3.45, -1.6]} castShadow receiveShadow />
    <mesh geometry={boxGeometry([19.4, 0.12, 0.12])} material={library.brass} position={[0, 3.25, 3.4]} />
    <Forest inner={16} outer={70} count={750} y={-0.1} size={1.5} detail={detail} />
  </group>;
}

/** Numbered destinations, anchored to the rooms they open. */
function Markers() {
  const { screen, mode, floor, roomId, showFloors, selectRoom } = useViewer();
  const entrance = mode === 'arrival' && screen === 'building';
  if (showFloors || !(entrance || screen === 'plan' || screen === 'destination')) return null;
  return getFloor(floor).rooms.map((item) => (
    <Html key={item.id} center zIndexRange={[3, 2]} position={[item.bounds[0] + item.bounds[2] / 2, entrance ? 4.4 : 1.3, item.key === 'court' ? item.bounds[1] + 3 : item.bounds[1] + item.bounds[3] / 2]}>
      <button type="button" className={`marker${item.id === roomId ? ' is-selected' : ''}`} aria-label={`${item.number} ${item.name}`} onClick={() => selectRoom(item.id)}>
        <b>{item.number}</b><span>{item.name}</span>
      </button>
    </Html>
  ));
}

interface Props {
  insets: Insets;
  onHeading: (degrees: number) => void;
  onReady: () => void;
  onLost: () => void;
}

export default function Scene({ insets, onHeading, onReady, onLost }: Props) {
  const mode = useViewer((s) => s.mode);
  const screen = useViewer((s) => s.screen);
  const floorNumber = useViewer((s) => s.floor);
  const roomId = useViewer((s) => s.roomId);
  const hour = useViewer((s) => s.hour);
  const quality = useViewer((s) => s.quality);
  const floor = getFloor(floorNumber);
  const room = floor.rooms.find((r) => r.id === roomId);
  const layout = layouts[floor.layoutId];
  const interior = screen === 'room' && Boolean(room);
  const plan = screen === 'plan' || screen === 'destination';
  const light = useMemo(() => daylight(hour), [hour]);
  const high = quality === 'high';
  const detail = high ? 1 : 0.55;
  const viewRoom = interior ? room : undefined;

  const view = useMemo<View>(() => {
    if (viewRoom) return { kind: 'room', eye: [viewRoom.view.at[0], 1.65, viewRoom.view.at[1]], heading: viewRoom.view.heading };
    const orbit = (target: [number, number, number], theta: number, phi: number, width: number, height: number): View => ({ kind: 'orbit', target, theta, phi, width, height });
    if (plan) return orbit([0, 0, floor.layoutId === 'arrival' ? 0.5 : 0], 0, 0.62, 19.5, 13);
    if (mode === 'arrival') return orbit([0, 2.2, 1], 0.3, 1.22, 21, 12);
    if (screen === 'zone') return orbit([0, floorY(floorNumber), 0], 0.62, 1.22, 8, 8);
    if (mode === 'penthouse') return orbit([0, floorY(85), 0], 0.68, 1.08, 6, 7.5);
    return orbit([0, 12.2, 0], 0.68, 1.4, 9, 26);
  }, [viewRoom, plan, mode, screen, floorNumber, floor.layoutId]);

  const slabWidth = floor.layoutId === 'residence' ? 16.6 : 18.6;

  return (
    <Canvas
      shadows="percentage"
      frameloop="demand"
      dpr={high ? [1, 1.75] : [1, 1.35]}
      camera={{ position: [30, 20, 34], fov: 35, near: 0.1, far: 900 }}
      gl={{ antialias: !high, powerPreference: 'high-performance', toneMapping: ACESFilmicToneMapping }}
      onCreated={({ gl }) => { gl.shadowMap.autoUpdate = true; onReady(); }}
      aria-label="Interactive 3D scene. Drag to rotate, scroll or pinch to zoom. Every destination is also listed as a button."
      role="img"
    >
      <ContextGuard onLost={onLost} />
      <Practicals night={light.night} />
      <Atmosphere light={light} hour={hour} interior={interior} shadowSize={high ? 2048 : 1024} />
      <CameraDirector view={view} insets={insets} onHeading={onHeading} />
      {interior ? <>
        <UnitModel layout={layout} rooms={floor.rooms} cutaway={false} />
        {/* Upper levels look down on the canopy; the entry level stands among it. */}
        <Forest inner={17} outer={90} count={750} y={floor.layoutId === 'arrival' ? -0.1 : -18} size={floor.layoutId === 'arrival' ? 1.6 : 2.6} detail={detail} />
        {floor.rooms.filter((r) => !r.outdoor).map((r) => <pointLight key={r.id} position={[r.bounds[0] + r.bounds[2] / 2, 2.6, r.bounds[1] + r.bounds[3] / 2]} intensity={3 + light.night * 15} distance={10} color="#ffd6a0" />)}
      </> : plan ? <>
        <UnitModel layout={layout} rooms={floor.rooms} cutaway selectedRoomId={roomId} onPick={useViewer.getState().selectRoom} />
        <mesh geometry={boxGeometry([slabWidth, 0.4, floor.layoutId === 'arrival' ? 13.6 : 12.6], 0.12)} material={materials().trim} position={[0, -0.42, floor.layoutId === 'arrival' ? 0.5 : 0]} receiveShadow />
      </> : mode === 'arrival' ? <ArrivalGrounds detail={detail} /> : <>
        <Tower selected={floorNumber} night={light.night} labels={screen === 'building'} onPick={useViewer.getState().selectFloor} />
        <Forest inner={6.5} outer={95} count={2600} size={0.85} detail={detail} />
      </>}
      <Markers />
      {high && <Effects night={light.night} interior={interior || plan} />}
    </Canvas>
  );
}
