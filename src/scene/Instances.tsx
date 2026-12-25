import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { useThree, type ThreeElements } from '@react-three/fiber';
import { Color, InstancedMesh, Matrix4, type BufferGeometry, type Material } from 'three';

type Props = Omit<ThreeElements['instancedMesh'], 'args'> & {
  geometry: BufferGeometry;
  material?: Material;
  matrices: Matrix4[];
  colors?: Color[];
  children?: ReactNode;
};

/** A static instanced batch: one draw call regardless of count. */
export default function Instances({ geometry, material, matrices, colors, children, ...rest }: Props) {
  const ref = useRef<InstancedMesh>(null);
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    const mesh = ref.current!;
    matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
    colors?.forEach((c, i) => mesh.setColorAt(i, c));
    mesh.count = matrices.length;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    invalidate();
  }, [matrices, colors, invalidate]);
  return <instancedMesh ref={ref} args={[geometry, material, matrices.length]} {...rest}>{children}</instancedMesh>;
}
