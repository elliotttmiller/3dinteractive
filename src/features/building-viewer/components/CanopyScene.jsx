import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { MathUtils, Vector3 } from 'three';

const floorStep = 0.25;
const floorBase = 0.42;

function Tree({ position, scale = 1, color = '#667f59' }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.48, 0]} castShadow><cylinderGeometry args={[0.055, 0.08, 0.98, 7]} /><meshStandardMaterial color="#725b48" roughness={1} /></mesh>
      <mesh position={[0, 1.12, 0]} castShadow><coneGeometry args={[0.58, 1.28, 9]} /><meshStandardMaterial color={color} roughness={0.95} /></mesh>
      <mesh position={[0, 1.55, 0]} castShadow><coneGeometry args={[0.39, 1.08, 9]} /><meshStandardMaterial color={color} roughness={0.95} /></mesh>
    </group>
  );
}

function Forest() {
  const trees = useMemo(() => Array.from({ length: 42 }, (_, index) => {
    const angle = index * 2.399;
    const radius = 5.1 + (index % 5) * 1.15;
    return {
      key: index,
      position: [Math.cos(angle) * radius, 0, Math.sin(angle) * radius],
      scale: 0.78 + (index % 4) * 0.16,
      color: ['#536f50', '#67855f', '#71865d', '#4e6e58'][index % 4],
    };
  }), []);
  return <>{trees.map((tree) => <Tree {...tree} key={tree.key} />)}</>;
}

function TowerFloors({ selectedFloor, mode, screen }) {
  const zones = useMemo(() => [
    { min: 1, max: 20, color: '#7f9f65' },
    { min: 21, max: 39, color: '#83ad79' },
    { min: 40, max: 58, color: '#69a88c' },
    { min: 59, max: 76, color: '#6c9eaa' },
    { min: 77, max: 92, color: '#b49a70' },
  ], []);
  const activeZone = zones.find((zone) => selectedFloor.number >= zone.min && selectedFloor.number <= zone.max);
  const floorViews = useMemo(() => Array.from({ length: 92 }, (_, index) => index + 1), []);
  const fadeOtherFloors = screen === 'plan' && mode === 'penthouse';

  return (
    <group>
      {/* podium */}
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow><boxGeometry args={[5.2, 0.4, 4.1]} /><meshStandardMaterial color="#35483f" roughness={0.9} /></mesh>
      {floorViews.map((number) => {
        const y = floorBase + (number - 1) * floorStep;
        const zone = zones.find((item) => number >= item.min && number <= item.max);
        const isSelected = number === selectedFloor.number;
        const isInZone = number >= activeZone.min && number <= activeZone.max;
        const penthouse = number >= 77;
        const hiddenInMode = (mode === 'arrival' && number > 4) || (mode === 'penthouse' && number < 77);
        const emphasis = isSelected || (screen === 'building' && isInZone);
        return (
          <group key={number} visible={!hiddenInMode} userData={{ floorId: `canopy-floor-${number}` }}>
            <mesh position={[0, y, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.35 + (penthouse ? 0.18 : 0), 0.052, 1.75 + (penthouse ? 0.2 : 0)]} />
              <meshStandardMaterial color={emphasis ? '#d5c59f' : '#596d67'} roughness={0.72} metalness={0.12} emissive={emphasis ? zone.color : '#000000'} emissiveIntensity={isSelected ? 0.42 : 0.13} transparent={fadeOtherFloors && !isSelected} opacity={fadeOtherFloors && !isSelected ? 0.3 : 1} />
            </mesh>
            <mesh position={[0, y + 0.1, -0.63]} castShadow>
              <boxGeometry args={[2.0, 0.13, 0.035]} />
              <meshStandardMaterial color={emphasis ? '#cad8cb' : '#758a81'} roughness={0.3} metalness={0.24} transparent opacity={0.84} emissive={isSelected ? zone.color : '#111712'} emissiveIntensity={isSelected ? 0.28 : 0.05} />
            </mesh>
            <mesh position={[0, y + 0.11, 0.83]} castShadow>
              <boxGeometry args={[2.6, 0.1, 0.24]} />
              <meshStandardMaterial color={emphasis ? '#899f76' : '#586d57'} roughness={0.82} />
            </mesh>
            {number % 5 === 0 && (
              <group position={[0, y + 0.2, 0.9]}>
                <mesh position={[-0.65, 0.1, 0]} castShadow><sphereGeometry args={[0.15, 7, 5]} /><meshStandardMaterial color="#5f7e50" roughness={1} /></mesh>
                <mesh position={[0.65, 0.08, 0]} castShadow><sphereGeometry args={[0.13, 7, 5]} /><meshStandardMaterial color="#78945d" roughness={1} /></mesh>
              </group>
            )}
            {isSelected && <mesh position={[0, y + 0.23, 0]}><boxGeometry args={[2.85, 0.026, 2.0]} /><meshBasicMaterial color="#e3c881" transparent opacity={0.94} /></mesh>}
          </group>
        );
      })}
      {/* core, rooftop canopy and lift */}
      <mesh position={[0, 12.0, -0.34]} castShadow><boxGeometry args={[1.05, 23.5, 0.54]} /><meshStandardMaterial color="#253b37" roughness={0.82} /></mesh>
      <mesh position={[0, 23.56, 0]} castShadow><boxGeometry args={[2.95, 0.22, 2.2]} /><meshStandardMaterial color="#d1b47e" roughness={0.55} metalness={0.16} /></mesh>
      <mesh position={[0, 23.78, 0]}><boxGeometry args={[1.28, 0.2, 1.2]} /><meshStandardMaterial color="#8eb6a8" roughness={0.28} metalness={0.12} /></mesh>
    </group>
  );
}

function Site({ selectedFloor, mode }) {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.07, 0]} receiveShadow><circleGeometry args={[13, 72]} /><meshStandardMaterial color="#263b32" roughness={1} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.045, 0]}><ringGeometry args={[3.0, 3.18, 64]} /><meshBasicMaterial color="#aa9a6a" transparent opacity={0.7} /></mesh>
      <Forest />
      <TowerFloors selectedFloor={selectedFloor} mode={mode} screen="building" />
      {mode === 'arrival' && <mesh position={[0, 1.4, 1.5]}><boxGeometry args={[0.4, 1.5, 0.12]} /><meshStandardMaterial color="#d2b886" emissive="#725c31" emissiveIntensity={0.35} /></mesh>}
    </group>
  );
}

function Interior({ room, night }) {
  const warmth = room?.type === 'Terrace' || room?.id === 'pool' ? '#b8d1c1' : '#d6c4a7';
  const isBedroom = room?.scene === 'bedroom';
  const isPool = room?.scene === 'pool';
  const isOutdoor = room?.scene === 'terrace' || room?.scene === 'arrival-court';
  const isLobby = room?.scene === 'lobby' || room?.scene === 'arrival';
  return (
    <group>
      <mesh position={[0, -0.08, -5]} receiveShadow><boxGeometry args={[12, 0.16, 13]} /><meshStandardMaterial color="#796f60" roughness={0.8} /></mesh>
      <mesh position={[0, 3.1, -10]}><boxGeometry args={[12, 6.3, 0.18]} /><meshStandardMaterial color="#b8b2a4" roughness={0.92} /></mesh>
      <mesh position={[-5.9, 2.9, -5]}><boxGeometry args={[0.18, 5.8, 10]} /><meshStandardMaterial color="#c8c1b3" roughness={0.9} /></mesh>
      <mesh position={[5.9, 2.9, -5]}><boxGeometry args={[0.18, 5.8, 10]} /><meshStandardMaterial color="#c8c1b3" roughness={0.9} /></mesh>
      <mesh position={[0, 1.95, -9.84]}><boxGeometry args={[4.6, 3.5, 0.06]} /><meshStandardMaterial color={night ? '#17252f' : '#70928c'} emissive={night ? '#53647a' : '#304f4d'} emissiveIntensity={night ? 0.48 : 0.18} metalness={0.15} roughness={0.22} /></mesh>
      {[-1.52, 0, 1.52].map((x) => <mesh key={x} position={[x, 1.95, -9.76]}><boxGeometry args={[0.045, 3.5, 0.06]} /><meshStandardMaterial color="#d2c4a5" /></mesh>)}
      {!isPool && !isOutdoor && <mesh position={[0, 0.035, -3.9]} castShadow><boxGeometry args={[4.3, 0.12, 2.2]} /><meshStandardMaterial color="#aa8f6c" roughness={0.76} /></mesh>}
      {isBedroom ? <>
        <mesh position={[0, 0.52, -4.45]} castShadow><boxGeometry args={[3.2, 0.78, 2.15]} /><meshStandardMaterial color="#c6b59c" roughness={0.9} /></mesh>
        <mesh position={[0, 0.98, -5.1]} castShadow><boxGeometry args={[3.25, 0.32, 0.82]} /><meshStandardMaterial color="#e4dfd1" roughness={1} /></mesh>
        <mesh position={[-0.95, 0.98, -5.2]}><boxGeometry args={[0.68, 0.2, 0.5]} /><meshStandardMaterial color="#f1eee3" roughness={1} /></mesh>
      </> : isPool ? <>
        <mesh position={[0, 0.02, -4.3]}><boxGeometry args={[5.5, 0.12, 4.3]} /><meshStandardMaterial color="#b19f82" roughness={0.72} /></mesh>
        <mesh position={[0, 0.1, -4.55]}><boxGeometry args={[3.5, 0.08, 3]} /><meshStandardMaterial color="#66a9a7" metalness={0.3} roughness={0.18} emissive="#255d5c" emissiveIntensity={0.18} /></mesh>
        <mesh position={[-2.25, 0.36, -4]} castShadow><boxGeometry args={[0.48, 0.48, 1.3]} /><meshStandardMaterial color="#c9b898" roughness={0.8} /></mesh>
      </> : isOutdoor ? <>
        <mesh position={[-2.15, 0.32, -4]} castShadow><boxGeometry args={[0.6, 0.42, 1.55]} /><meshStandardMaterial color="#aa8f6c" roughness={0.76} /></mesh>
        <mesh position={[2.05, 0.33, -5]} castShadow><boxGeometry args={[0.65, 0.43, 1.55]} /><meshStandardMaterial color="#aa8f6c" roughness={0.76} /></mesh>
      </> : <>
        <mesh position={[0, 0.8, -4.35]} castShadow><boxGeometry args={[3.15, 1.25, 1.05]} /><meshStandardMaterial color={warmth} roughness={0.88} /></mesh>
        <mesh position={[-1.25, 0.88, -3.88]} castShadow><boxGeometry args={[0.45, 1.45, 1.72]} /><meshStandardMaterial color={warmth} roughness={0.9} /></mesh>
        <mesh position={[1.25, 0.88, -3.88]} castShadow><boxGeometry args={[0.45, 1.45, 1.72]} /><meshStandardMaterial color={warmth} roughness={0.9} /></mesh>
      </>}
      <mesh position={[0, 0.45, -1.7]} castShadow><boxGeometry args={[1.65, 0.12, 0.82]} /><meshStandardMaterial color="#675442" roughness={0.6} /></mesh>
      <mesh position={[0, 0.17, -1.7]} castShadow><boxGeometry args={[0.12, 0.45, 0.12]} /><meshStandardMaterial color="#675442" /></mesh>
      <mesh position={[-4.35, 0.95, -7]} castShadow><cylinderGeometry args={[0.1, 0.15, 1.8, 7]} /><meshStandardMaterial color="#7b6449" /></mesh>
      <mesh position={[-4.35, 2.15, -7]} castShadow><sphereGeometry args={[0.88, 10, 8]} /><meshStandardMaterial color="#547958" roughness={1} /></mesh>
      <mesh position={[3.9, 0.68, -7.2]} castShadow><cylinderGeometry args={[0.38, 0.3, 0.7, 8]} /><meshStandardMaterial color="#53675c" roughness={1} /></mesh>
      <mesh position={[3.9, 1.38, -7.2]} castShadow><sphereGeometry args={[0.68, 9, 7]} /><meshStandardMaterial color="#789368" roughness={1} /></mesh>
    </group>
  );
}

function CameraRig({ screen, mode, selectedFloor, roomId }) {
  const { camera, gl } = useThree();
  const reducedMotion = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  const screenRef = useRef(screen);
  screenRef.current = screen;
  const orbit = useRef({ theta: 0.68, phi: 1.25, distance: 41, target: new Vector3(0, 11.8, 0) });
  const goal = useRef({ theta: 0.68, phi: 1.25, distance: 41, target: new Vector3(0, 11.8, 0) });
  const transitioning = useRef(true);

  useEffect(() => {
    const canvas = gl.domElement;
    const pointers = new Map();
    let pinchSpan = 0;
    const clamp = (value, min, max) => MathUtils.clamp(value, min, max);
    const zoomBy = (factor) => { orbit.current.distance = clamp(orbit.current.distance * factor, screenRef.current === 'room' ? 4.8 : 7.5, screenRef.current === 'room' ? 7.2 : 48); };
    const point = (event) => pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const down = (event) => {
      canvas.setPointerCapture?.(event.pointerId); point(event);
      if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinchSpan = Math.hypot(a.x - b.x, a.y - b.y); }
    };
    const move = (event) => {
      const previous = pointers.get(event.pointerId);
      if (!previous) return;
      const dx = event.clientX - previous.x; const dy = event.clientY - previous.y;
      if (pointers.size > 1) {
        point(event);
        const [a, b] = [...pointers.values()]; const span = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchSpan > 0 && span > 0) zoomBy(pinchSpan / span);
        pinchSpan = span;
      } else {
        orbit.current.theta -= dx * 0.006;
        orbit.current.phi = clamp(orbit.current.phi + dy * 0.0055, 0.14, 1.48);
        point(event);
        window.dispatchEvent(new CustomEvent('viewer:angle', { detail: Math.round((orbit.current.theta * 180 / Math.PI + 360) % 360) }));
      }
      transitioning.current = false; event.preventDefault();
    };
    const up = (event) => { pointers.delete(event.pointerId); if (pointers.size < 2) pinchSpan = 0; };
    const wheel = (event) => { event.preventDefault(); zoomBy(event.deltaY > 0 ? 1.08 : 0.92); };
    const zoom = (event) => zoomBy(event.detail);
    const rotate = (event) => {
      orbit.current.theta += event.detail * 0.12;
      window.dispatchEvent(new CustomEvent('viewer:angle', { detail: Math.round((orbit.current.theta * 180 / Math.PI + 360) % 360) }));
    };
    const reset = () => { orbit.current.theta = 0.68; orbit.current.phi = 1.25; orbit.current.distance = 41; orbit.current.target.set(0, 11.8, 0); transitioning.current = true; };
    canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('viewer:zoom', zoom); window.addEventListener('viewer:rotate', rotate); window.addEventListener('viewer:reset', reset);
    return () => {
      canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', up);
      canvas.removeEventListener('wheel', wheel); window.removeEventListener('viewer:zoom', zoom);
      window.removeEventListener('viewer:rotate', rotate); window.removeEventListener('viewer:reset', reset);
    };
  }, [gl]);

  useEffect(() => {
    const state = { screen, mode, selectedFloor };
    if (screen === 'room') {
      goal.current.theta = 0; goal.current.phi = Math.PI / 2; goal.current.distance = 5.7;
      goal.current.target.set(0, 1.7, -5.7);
    } else {
      const floorY = floorBase + (selectedFloor.number - 1) * floorStep;
      const focusFloor = state.screen === 'plan' || state.screen === 'zone' || state.mode === 'arrival' || state.mode === 'penthouse';
      goal.current.theta = 0.68;
      goal.current.phi = mode === 'arrival' ? 0.93 : mode === 'penthouse' ? 1.15 : focusFloor ? 1.0 : 1.25;
      goal.current.distance = screen === 'zone' ? 22 : mode === 'arrival' ? 16 : mode === 'penthouse' ? 18 : focusFloor ? 11.5 : 41;
      goal.current.target.set(0, focusFloor ? (mode === 'penthouse' ? 22.4 : floorY) : 11.8, 0);
    }
    transitioning.current = true;
  }, [mode, roomId, screen, selectedFloor.number]);

  useFrame((_, delta) => {
    const current = orbit.current; const destination = goal.current;
    const blend = reducedMotion ? 1 : 1 - Math.exp(-Math.min(delta, 0.05) * 2.3);
    if (transitioning.current) {
      let angleDelta = destination.theta - current.theta;
      angleDelta = ((angleDelta + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      current.theta += angleDelta * blend;
      current.phi = MathUtils.damp(current.phi, destination.phi, 2.3, delta);
      current.distance = MathUtils.damp(current.distance, destination.distance, 2.3, delta);
      current.target.lerp(destination.target, blend);
      if (Math.abs(angleDelta) < 0.002 && Math.abs(current.phi - destination.phi) < 0.003 && Math.abs(current.distance - destination.distance) < 0.03 && current.target.distanceTo(destination.target) < 0.03) transitioning.current = false;
    }
    camera.position.setFromSphericalCoords(current.distance, current.phi, current.theta).add(current.target);
    camera.lookAt(current.target);
  });

  return <>
    <color attach="background" args={[night ? '#111b25' : '#b4c1bc']} />
    <fog attach="fog" args={[night ? '#111b25' : '#a5b5ae', 22, 70]} />
    <ambientLight intensity={night ? 0.38 : 1.05} color={night ? '#8aa1c7' : '#f0eadb'} />
    <hemisphereLight args={[night ? '#576785' : '#dfe9e3', '#384437', night ? 0.55 : 1.1]} />
    <directionalLight position={[16, 30, 16]} intensity={night ? 0.52 : 2.15} color={night ? '#9eb6ed' : '#ffe8bd'} castShadow />
    <pointLight position={[0, 0.9, 1.8]} intensity={night ? 5 : 1.4} color={night ? '#f2c98c' : '#f5d9a0'} distance={9} />
  </>;
}

function ProceduralScene({ mode, screen, selectedFloor, room, night }) {
  return (
    <>
      <CameraRig screen={screen} mode={mode} selectedFloor={selectedFloor} roomId={room?.id} />
      <Suspense fallback={null}>
        {screen === 'room' ? <Interior room={room} night={night} /> : <Site selectedFloor={selectedFloor} mode={mode} />}
      </Suspense>
    </>
  );
}

export default function CanopyScene({ mode, screen, selectedFloor, room, night, onReady }) {
  return (
    <Canvas
      camera={{ position: [22, 18, 27], fov: 35, near: 0.1, far: 120 }}
      dpr={[1, 1.5]}
      shadows
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      onCreated={onReady}
    >
      <ProceduralScene mode={mode} screen={screen} selectedFloor={selectedFloor} room={room} night={night} />
    </Canvas>
  );
}
