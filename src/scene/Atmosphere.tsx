import { useEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import { BackSide, DirectionalLight, ShaderMaterial } from 'three';
import type { Daylight } from './daylight';

const vertexShader = /* glsl */ `
varying vec3 vDirection;
void main() {
  vDirection = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const fragmentShader = /* glsl */ `
uniform vec3 zenith, horizon, ground, sunColor, sun;
uniform float night;
varying vec3 vDirection;
float hash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
void main() {
  vec3 d = normalize(vDirection);
  vec3 sky = mix(horizon, zenith, pow(clamp(d.y, 0.0, 1.0), 0.55));
  sky = mix(sky, ground, smoothstep(0.0, -0.18, d.y));
  float facing = max(dot(d, sun), 0.0);
  sky += sunColor * (pow(facing, 900.0) * 9.0 + pow(facing, 12.0) * 0.18) * (1.0 - night * 0.85);
  float star = step(0.9975, hash(floor(d * 260.0))) * night * smoothstep(0.05, 0.35, d.y);
  gl_FragColor = vec4(sky + star * 0.9, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

function useSkyMaterial(light: Daylight) {
  const material = useMemo(() => new ShaderMaterial({
    vertexShader, fragmentShader, side: BackSide, depthWrite: false, fog: false,
    uniforms: { zenith: { value: null }, horizon: { value: null }, ground: { value: null }, sunColor: { value: null }, sun: { value: null }, night: { value: 0 } },
  }), []);
  material.uniforms.zenith!.value = light.zenith;
  material.uniforms.horizon!.value = light.horizon;
  material.uniforms.ground!.value = light.ground;
  material.uniforms.sunColor!.value = light.sunColor;
  material.uniforms.sun!.value = light.sun;
  material.uniforms.night!.value = light.night;
  return material;
}

interface Props { light: Daylight; hour: number; interior: boolean; shadowSize: number }

/** Sky, image-based lighting rendered from that same sky, sun and haze. */
export default function Atmosphere({ light, hour, interior, shadowSize }: Props) {
  const material = useSkyMaterial(light);
  const invalidate = useThree((s) => s.invalidate);
  const gl = useThree((s) => s.gl);
  const sun = useRef<DirectionalLight>(null);

  useEffect(() => {
    const shadow = sun.current?.shadow;
    if (shadow) { shadow.map?.dispose(); shadow.map = null; shadow.mapSize.setScalar(shadowSize); }
    gl.shadowMap.needsUpdate = true;
    invalidate();
  }, [hour, shadowSize, interior, gl, invalidate]);

  const reach = interior ? 16 : 24;
  return <>
    <mesh material={material} scale={450} renderOrder={-1} frustumCulled={false}><sphereGeometry args={[1, 32, 20]} /></mesh>
    <fog attach="fog" args={[light.horizon, interior ? 60 : 120, interior ? 220 : 390]} />
    <Environment key={hour} frames={1} resolution={128} environmentIntensity={interior ? 0.55 : 0.85}>
      <mesh material={material} scale={50}><sphereGeometry args={[1, 32, 20]} /></mesh>
    </Environment>
    <hemisphereLight args={[light.horizon, light.ground, light.ambient]} />
    <directionalLight
      ref={sun} position={[light.sun.x * 45, light.sun.y * 45, light.sun.z * 45]} color={light.sunColor} intensity={light.sunIntensity}
      castShadow shadow-bias={-0.0003} shadow-normalBias={0.035} shadow-radius={3}
      shadow-camera-left={-reach} shadow-camera-right={reach} shadow-camera-top={interior ? reach : 34} shadow-camera-bottom={-reach}
      shadow-camera-near={1} shadow-camera-far={110}
    />
  </>;
}
