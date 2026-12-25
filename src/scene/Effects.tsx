import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';

/** High tier only: ambient occlusion, bloom on emitters, filmic tone map, antialiasing. */
export default function Effects({ night, interior }: { night: number; interior: boolean }) {
  return (
    <EffectComposer multisampling={0}>
      <N8AO halfRes aoRadius={interior ? 0.9 : 1.1} distanceFalloff={0.8} intensity={interior ? 2.4 : 2} quality="medium" />
      <Bloom mipmapBlur luminanceThreshold={1.05} intensity={0.25 + night * 0.7} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.3} darkness={0.42} />
      <SMAA />
    </EffectComposer>
  );
}
