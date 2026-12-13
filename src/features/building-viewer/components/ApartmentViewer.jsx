import { Component, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Canvas, useLoader, useThree } from '@react-three/fiber';
import { Box3, DoubleSide, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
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
    const controls = new OrbitControls(camera, gl.domElement);
    controls.target.set(0, 0.4, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.075;
    controls.minDistance = 18;
    controls.maxDistance = 42;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    const reset = () => {
      camera.position.set(25, 17, 25);
      controls.target.set(0, 0.4, 0);
      controls.update();
    };
    window.addEventListener('viewer:reset', reset);

    return () => {
      window.removeEventListener('viewer:reset', reset);
      controls.dispose();
    };
  }, [camera, gl]);

  return null;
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
  const handleReady = useCallback(() => setLoaded(true), []);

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
          <BuildingModel modelUrl={modelUrl} selectedFloor={selectedFloor} onReady={handleReady} />
        </Suspense>
      </Canvas>
      {!loaded && <div className="viewer-loading" role="status"><span className="loading-mark" />Loading building model…</div>}
    </SceneErrorBoundary>
  );
}
