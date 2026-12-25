import { Component, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Canvas, useLoader, useThree } from '@react-three/fiber';
import { Box3, DoubleSide, MathUtils, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import './viewer.css';

class SceneErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <div className="viewer-fallback" role="status">The 3D model could not be loaded. The floor plans remain available.</div>;
    }
    return this.props.children;
  }
}

function CameraControls() {
  const { camera, gl } = useThree();

  useEffect(() => {
    const canvas = gl.domElement;
    const target = new Vector3(0, 0.4, 0);
    const offset = camera.position.clone().sub(target);
    const orbit = { theta: Math.atan2(offset.x, offset.z), phi: Math.acos(MathUtils.clamp(offset.y / offset.length(), -1, 1)), distance: offset.length() };
    const pointers = new Map();
    let pinchSpan = 0;
    const zoomBy = (factor) => { orbit.distance = MathUtils.clamp(orbit.distance * factor, 18, 42); };
    const point = (event) => pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const update = () => {
      camera.position.setFromSphericalCoords(orbit.distance, orbit.phi, orbit.theta).add(target);
      camera.lookAt(target);
    };
    const down = (event) => {
      canvas.setPointerCapture?.(event.pointerId); point(event);
      if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinchSpan = Math.hypot(a.x - b.x, a.y - b.y); }
    };
    const move = (event) => {
      const previous = pointers.get(event.pointerId);
      if (!previous) return;
      const dx = event.clientX - previous.x; const dy = event.clientY - previous.y;
      if (pointers.size > 1) {
        point(event); const [a, b] = [...pointers.values()]; const span = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchSpan > 0 && span > 0) zoomBy(pinchSpan / span); pinchSpan = span;
      } else {
        orbit.theta -= dx * 0.006;
        orbit.phi = MathUtils.clamp(orbit.phi + dy * 0.005, 0.12, Math.PI * 0.49);
        point(event);
      }
      update(); event.preventDefault();
    };
    const up = (event) => { pointers.delete(event.pointerId); if (pointers.size < 2) pinchSpan = 0; };
    const wheel = (event) => { event.preventDefault(); zoomBy(event.deltaY > 0 ? 1.08 : 0.92); update(); };
    const reset = () => {
      camera.position.set(25, 17, 25); orbit.theta = Math.atan2(25, 25); orbit.phi = Math.acos(16.6 / camera.position.clone().sub(target).length()); orbit.distance = camera.position.distanceTo(target); update();
    };
    canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('viewer:reset', reset);

    return () => {
      canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', up);
      canvas.removeEventListener('wheel', wheel);
      window.removeEventListener('viewer:reset', reset);
    };
  }, [camera, gl]);

  return null;
}

/** Generic 20 × 14 m, four-storey massing, drawn only while the sourced GLB is unreadable. */
function StandInModel({ selectedFloor, onReady }) {
  useEffect(() => onReady(), [onReady]);
  return (
    <group position={[0, -6, 0]}>
      {[1, 2, 3, 4].map((n) => (
        <group key={n} position={[0, (n - 0.5) * 3, 0]}>
          <mesh><boxGeometry args={[20, 2.75, 14]} /><meshStandardMaterial color={n === selectedFloor.number ? '#6f92ff' : '#d9d3c7'} /></mesh>
          {[-7.5, -4.5, -1.5, 1.5, 4.5, 7.5].flatMap((x) => [7.02, -7.02].map((z) => (
            <mesh key={`${x}${z}`} position={[x, 0, z]}><boxGeometry args={[1.6, 1.5, 0.08]} /><meshStandardMaterial color="#4c6478" metalness={0.4} roughness={0.2} /></mesh>
          )))}
        </group>
      ))}
      <mesh position={[0, 12.2, 0]}><boxGeometry args={[20.4, 0.4, 14.4]} /><meshStandardMaterial color="#6b6f76" /></mesh>
    </group>
  );
}

/** A binary glTF starts with the ASCII bytes "glTF". */
async function isReadableGlb(url) {
  const response = await fetch(url);
  if (!response.ok) return false;
  const head = new Uint8Array(await response.arrayBuffer(), 0, 4);
  return String.fromCharCode(...head) === 'glTF';
}

function BuildingModel({ modelUrl, selectedFloor, onReady }) {
  const gltf = useLoader(GLTFLoader, modelUrl);
  const model = useMemo(() => gltf.scene.clone(true), [gltf.scene]);
  const bounds = useMemo(() => new Box3().setFromObject(model), [model]);
  const center = useMemo(() => bounds.getCenter(new Vector3()), [bounds]);
  const width = bounds.max.x - bounds.min.x;
  const depth = bounds.max.z - bounds.min.z;
  const floorY = bounds.min.y + (selectedFloor.number - 0.5) * selectedFloor.levelHeight - center.y;

  useEffect(() => onReady(), [onReady]);

  return (
    <group position={[-center.x, -center.y, -center.z]}>
      <primitive object={model} />
      <mesh position={[0, floorY, 0]} renderOrder={3}>
        <boxGeometry args={[width + 0.18, 0.035, depth + 0.18]} />
        <meshBasicMaterial color="#4b79ff" transparent opacity={0.38} depthWrite={false} side={DoubleSide} />
      </mesh>
      <mesh position={[0, bounds.min.y - center.y - 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[Math.max(width, depth) * 0.92, 64]} />
        <meshBasicMaterial color="#1c2637" transparent opacity={0.26} />
      </mesh>
    </group>
  );
}

export default function ApartmentViewer({ modelUrl, selectedFloor }) {
  const [loaded, setLoaded] = useState(false);
  const [source, setSource] = useState('checking');
  const handleReady = useCallback(() => setLoaded(true), []);
  useEffect(() => {
    let live = true;
    isReadableGlb(modelUrl).catch(() => false).then((ok) => { if (live) setSource(ok ? 'glb' : 'stand-in'); });
    return () => { live = false; };
  }, [modelUrl]);

  return (
    <SceneErrorBoundary>
      <Canvas
        className="building-canvas"
        camera={{ position: [25, 17, 25], fov: 38, near: 0.1, far: 120 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.setClearColor('#dce5f2', 1);
        }}
      >
        <ambientLight intensity={1.65} />
        <hemisphereLight args={['#ffffff', '#aeb9c9', 1.25]} />
        <directionalLight position={[18, 28, 14]} intensity={2.2} castShadow />
        <CameraControls />
        <Suspense fallback={null}>
          {source === 'glb' && <BuildingModel modelUrl={modelUrl} selectedFloor={selectedFloor} onReady={handleReady} />}
          {source === 'stand-in' && <StandInModel selectedFloor={selectedFloor} onReady={handleReady} />}
        </Suspense>
      </Canvas>
      {source === 'stand-in' && <p className="viewer-standin" role="status">Stand-in massing: the sourced model file is damaged.</p>}
      {!loaded && <div className="viewer-loading" role="status"><span className="loading-mark" />Loading building model…</div>}
    </SceneErrorBoundary>
  );
}
