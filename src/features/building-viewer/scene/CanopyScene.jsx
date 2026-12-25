import { useEffect, useMemo } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import CameraRig from './CameraRig.jsx';
import Tower, { floorY } from './Tower.jsx';
import UnitModel from './UnitModel.jsx';
import { Forest } from './Landscape.jsx';
import { geo, mat } from './materials.js';
import { canopyHouse } from '../../buildings/data/canopyHouse.js';
import { layouts } from '../../buildings/data/layouts.js';

function Lighting({ night, far }) {
  const sky = night ? '#101a2c' : '#b9cdd0';
  // Lamps and lit windows are shared materials, so they follow the time of day here.
  useEffect(() => { mat.glow.emissiveIntensity = night ? 1.1 : 0.15; }, [night]);
  return <>
    <color attach="background" args={[sky]} />
    <fog attach="fog" args={[sky, far * 0.55, far * 1.7]} />
    <hemisphereLight args={[night ? '#5d6f9e' : '#eef4f2', night ? '#1c2420' : '#66705a', night ? 0.75 : 1.5]} />
    <ambientLight intensity={night ? 0.28 : 0.55} color={night ? '#90a3cf' : '#fff3df'} />
    <directionalLight
      position={night ? [-18, 26, -10] : [18, 30, 14]} intensity={night ? 0.55 : 2.1} color={night ? '#a9bfff' : '#ffe2b4'}
      castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-normalBias={0.03}
      shadow-camera-left={-22} shadow-camera-right={22} shadow-camera-top={30} shadow-camera-bottom={-14} shadow-camera-far={90}
    />
  </>;
}

/** Reports a lost WebGL context so the page can fall back to the 2D views. */
function ContextGuard({ onLost }) {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    const lost = (event) => { event.preventDefault(); onLost(); };
    gl.domElement.addEventListener('webglcontextlost', lost);
    return () => gl.domElement.removeEventListener('webglcontextlost', lost);
  }, [gl, onLost]);
  return null;
}

function ArrivalGrounds({ layout, rooms }) {
  return <group>
    <UnitModel layout={layout} rooms={rooms} cutaway={false} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 4]} receiveShadow material={mat.paving}><circleGeometry args={[12.5, 64]} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 4]} material={mat.concrete}><ringGeometry args={[10.4, 10.7, 64]} /></mesh>
    {/* tower rising behind the lobby */}
    {Array.from({ length: 18 }, (_, i) => <group key={i} position={[0, 4 + i * 1.2, -4]} rotation={[0, i * 0.012, 0]}>
      <mesh geometry={geo.box} material={mat.water} scale={[10, 0.9, 5]} />
      <mesh geometry={geo.box} material={mat.concrete} position={[0, 0.6, 0]} scale={[10.7, 0.28, 5.7]} castShadow />
    </group>)}
    <mesh geometry={geo.box} material={mat.concrete} position={[0, 3.45, -1.6]} scale={[19.4, 0.3, 10]} castShadow receiveShadow />
    <mesh geometry={geo.box} material={mat.brass} position={[0, 3.25, 3.4]} scale={[19.4, 0.12, 0.12]} />
    <Forest inner={16} outer={46} count={360} y={-0.2} size={1.5} />
  </group>;
}

export default function CanopyScene({ screen, mode, floor, roomId, night, insets, markerRefs, anchors, onHeading, onPickFloor, onPickRoom, onReady, onLost }) {
  const room = floor.rooms.find((item) => item.id === roomId);
  const layout = layouts[floor.layoutId];
  const isRoom = screen === 'room' && room;
  const isPlan = screen === 'plan' || screen === 'destination';
  const arrivalExterior = !isRoom && !isPlan && mode === 'arrival';
  const number = floor.number;

  const view = useMemo(() => {
    if (isRoom) return { eye: [room.view.at[0], 1.65, room.view.at[1]], heading: room.view.heading };
    if (isPlan) return { target: [0, 0, floor.layoutId === 'arrival' ? 0.5 : 0], theta: 0, phi: 0.62, width: 19.5, height: 13 };
    if (mode === 'arrival') return { target: [0, 2.2, 1], theta: 0.3, phi: 1.22, width: 21, height: 12 };
    if (screen === 'zone') return { target: [0, floorY(number), 0], theta: 0.62, phi: 1.22, width: 8, height: 8 };
    if (mode === 'penthouse') return { target: [0, floorY(85), 0], theta: 0.68, phi: 1.08, width: 6, height: 7.5 };
    return { target: [0, 12.2, 0], theta: 0.68, phi: 1.42, width: 9, height: 26 };
  }, [isRoom, isPlan, mode, screen, number, floor.layoutId, room?.id]);

  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 1.6]}
      camera={{ position: [30, 20, 34], fov: 35, near: 0.1, far: 600 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      onCreated={onReady}
      aria-label="Interactive 3D scene. Drag to rotate, scroll or pinch to zoom. Every destination is also listed as a button."
      role="img"
    >
      <ContextGuard onLost={onLost} />
      <Lighting night={night} far={isRoom ? 90 : 240} />
      <CameraRig view={view} insets={insets} onHeading={onHeading} anchors={anchors} markerRefs={markerRefs} />
      {isRoom ? <>
        <UnitModel layout={layout} rooms={floor.rooms} cutaway={false} />
        {/* Upper levels look down on the canopy; the entry level stands among it. */}
        <Forest inner={17} outer={60} count={420} y={floor.layoutId === 'arrival' ? -0.2 : -16} size={floor.layoutId === 'arrival' ? 1.6 : 2.4} />
        {[...floor.rooms].filter((r) => !r.outdoor).map((r) => <pointLight key={r.id} position={[r.bounds[0] + r.bounds[2] / 2, 2.6, r.bounds[1] + r.bounds[3] / 2]} intensity={night ? 14 : 5} distance={9} color="#ffd9a0" />)}
      </> : isPlan ? <>
        <UnitModel layout={layout} rooms={floor.rooms} cutaway selectedRoomId={roomId} onPick={onPickRoom} />
        <mesh geometry={geo.box} material={mat.trim} position={[0, -0.45, floor.layoutId === 'arrival' ? 0.5 : 0]} scale={floor.layoutId === 'arrival' ? [18.6, 0.4, 13.6] : [floor.layoutId === 'penthouse' ? 18.6 : 16.6, 0.4, 12.6]} />
      </> : arrivalExterior ? (
        <ArrivalGrounds layout={layouts.arrival} rooms={canopyHouse.floors[0].rooms} />
      ) : <>
        <Tower collections={canopyHouse.collections} selected={number} highlightZone night={night} onPick={onPickFloor} />
        <Forest inner={6} outer={38} count={520} size={0.85} />
      </>}
    </Canvas>
  );
}
