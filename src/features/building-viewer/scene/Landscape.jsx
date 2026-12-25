import { useLayoutEffect, useMemo, useRef } from 'react';
import { Object3D, Color } from 'three';
import { geo, mat } from './materials.js';

/** Instanced forest: two draw calls for the whole treeline. */
export function Forest({ inner = 6, outer = 40, count = 420, y = 0, size = 1 }) {
  const crowns = useRef();
  const trunks = useRef();
  const trees = useMemo(() => Array.from({ length: count }, (_, i) => {
    const angle = i * 2.399963;
    const radius = Math.sqrt(inner ** 2 + ((i + 0.5) / count) * (outer ** 2 - inner ** 2));
    const scale = (0.65 + ((i * 37) % 17) / 24) * size;
    return { x: Math.cos(angle) * radius, z: Math.sin(angle) * radius, scale };
  }), [inner, outer, count, size]);

  useLayoutEffect(() => {
    const dummy = new Object3D();
    const palette = ['#40684a', '#567d50', '#6a8a57', '#35594a', '#7c925b'].map((c) => new Color(c));
    trees.forEach((tree, i) => {
      dummy.position.set(tree.x, y + 1.25 * tree.scale, tree.z);
      dummy.scale.set(1.25 * tree.scale, 2.1 * tree.scale, 1.25 * tree.scale);
      dummy.updateMatrix();
      crowns.current.setMatrixAt(i, dummy.matrix);
      crowns.current.setColorAt(i, palette[i % palette.length]);
      dummy.position.set(tree.x, y + 0.15 * tree.scale, tree.z);
      dummy.scale.set(0.16 * tree.scale, 0.45 * tree.scale, 0.16 * tree.scale);
      dummy.updateMatrix();
      trunks.current.setMatrixAt(i, dummy.matrix);
    });
    crowns.current.instanceMatrix.needsUpdate = true;
    crowns.current.instanceColor.needsUpdate = true;
    trunks.current.instanceMatrix.needsUpdate = true;
  }, [trees, y]);

  return <>
    <instancedMesh ref={crowns} args={[geo.cone, undefined, count]} castShadow receiveShadow><meshStandardMaterial roughness={1} flatShading /></instancedMesh>
    <instancedMesh ref={trunks} args={[geo.cylinder, mat.trunk, count]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y - 0.1, 0]} material={mat.ground} receiveShadow><circleGeometry args={[outer + 30, 64]} /></mesh>
  </>;
}
