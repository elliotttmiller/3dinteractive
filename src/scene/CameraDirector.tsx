import { useEffect, useLayoutEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { CameraControls, CameraControlsImpl } from '@react-three/drei';
import { MathUtils, PerspectiveCamera } from 'three';
import { commands } from './commands';

const { ACTION } = CameraControlsImpl;

/** Either an orbit around a target, or a first-person look from a point. */
export type View =
  | { kind: 'orbit'; target: [number, number, number]; theta: number; phi: number; width: number; height: number }
  | { kind: 'room'; eye: [number, number, number]; heading: number };

export interface Insets { top: number; right: number; bottom: number; left: number }

interface Props { view: View; insets: Insets; onHeading: (degrees: number) => void }

const EYE = 0.01;
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Drives camera-controls. `insets` are the pixels covered by overlays: the
 * subject is framed, and its projection centred, in what remains.
 */
export default function CameraDirector({ view, insets, onHeading }: Props) {
  const controls = useRef<CameraControlsImpl>(null);
  const { camera, size, gl, invalidate } = useThree();
  const offset = useRef<{ x: number; y: number } | null>(null);
  const previous = useRef<View | null>(null);
  const home = useRef<() => void>(() => {});
  const interior = view.kind === 'room';

  useLayoutEffect(() => {
    const c = controls.current!;
    const lens = camera as PerspectiveCamera;
    const smooth = !reducedMotion() && previous.current?.kind === 'orbit' && view.kind === 'orbit';
    const sameRoom = previous.current === view;
    previous.current = view;

    if (view.kind === 'room') {
      lens.fov = size.width < size.height ? 82 : 68;
      c.minDistance = c.maxDistance = EYE;
      c.minPolarAngle = 1.05;
      c.maxPolarAngle = 2.25;
      c.azimuthRotateSpeed = c.polarRotateSpeed = -0.35;
      const yaw = (view.heading * Math.PI) / 180;
      const [x, y, z] = view.eye;
      home.current = () => { void c.setLookAt(x, y, z, x + Math.sin(yaw) * EYE, y - 0.0014, z - Math.cos(yaw) * EYE, false); };
      if (!sameRoom) home.current();
    } else {
      lens.fov = 35;
      c.azimuthRotateSpeed = c.polarRotateSpeed = 1;
      c.minPolarAngle = 0.12;
      c.maxPolarAngle = 1.52;
      const freeW = Math.max(160, size.width - insets.left - insets.right);
      const freeH = Math.max(160, size.height - insets.top - insets.bottom);
      const tan = Math.tan(MathUtils.degToRad(35) / 2);
      const distance = Math.max(
        view.height / 2 / (tan * (freeH / size.height)),
        view.width / 2 / (tan * (size.width / size.height) * (freeW / size.width)),
      );
      c.minDistance = distance * 0.4;
      c.maxDistance = distance * 1.7;
      const [tx, ty, tz] = view.target;
      const s = distance * Math.sin(view.phi);
      home.current = () => {
        void c.normalizeRotations();
        void c.setLookAt(tx + s * Math.sin(view.theta), ty + distance * Math.cos(view.phi), tz + s * Math.cos(view.theta), tx, ty, tz, smooth);
      };
      home.current();
    }
    lens.updateProjectionMatrix();
    invalidate();
  }, [view, insets, size.width, size.height, camera, invalidate]);

  useEffect(() => {
    const canvas = gl.domElement;
    const lens = camera as PerspectiveCamera;
    const zoom = (factor: number) => {
      if (previous.current?.kind === 'room') {
        lens.fov = MathUtils.clamp(lens.fov * factor, 40, 92);
        lens.updateProjectionMatrix();
      } else {
        void controls.current!.dollyTo(controls.current!.distance * factor, !reducedMotion());
      }
      invalidate();
    };
    // Inside a room, the wheel and pinch change the lens instead of moving through walls.
    const wheel = (e: WheelEvent) => { if (previous.current?.kind === 'room') { e.preventDefault(); zoom(e.deltaY > 0 ? 1.07 : 0.93); } };
    let pinch = 0;
    const touch = (e: TouchEvent) => {
      if (previous.current?.kind !== 'room' || e.touches.length !== 2) { pinch = 0; return; }
      const next = Math.hypot(e.touches[0]!.clientX - e.touches[1]!.clientX, e.touches[0]!.clientY - e.touches[1]!.clientY);
      if (pinch && next) zoom(pinch / next);
      pinch = next;
    };
    canvas.addEventListener('wheel', wheel, { passive: false });
    canvas.addEventListener('touchmove', touch, { passive: true });
    commands.zoom = zoom;
    commands.rotate = (steps) => { void controls.current!.rotate(steps * 0.3, 0, !reducedMotion()); invalidate(); };
    commands.reset = () => { home.current(); invalidate(); };
    return () => {
      canvas.removeEventListener('wheel', wheel);
      canvas.removeEventListener('touchmove', touch);
    };
  }, [gl, camera, invalidate]);

  useFrame((_, delta) => {
    // Ease the projection centre toward the middle of the uncovered screen area.
    const x = interior ? 0 : (insets.right - insets.left) / 2;
    const y = interior ? 0 : (insets.bottom - insets.top) / 2;
    const k = offset.current && !reducedMotion() ? 1 - Math.exp(-Math.min(delta, 0.05) * 6) : 1;
    const current = (offset.current ??= { x, y });
    current.x += (x - current.x) * k;
    current.y += (y - current.y) * k;
    (camera as PerspectiveCamera).setViewOffset(size.width, size.height, current.x, current.y, size.width, size.height);
    if (Math.abs(x - current.x) + Math.abs(y - current.y) > 0.5) invalidate();
    if (interior && controls.current) {
      onHeading((Math.round(MathUtils.radToDeg(-controls.current.azimuthAngle)) % 360 + 360) % 360);
    }
  });

  return (
    <CameraControls
      ref={controls} makeDefault smoothTime={0.45} draggingSmoothTime={0.1}
      mouseButtons={{ left: ACTION.ROTATE, middle: ACTION.DOLLY, right: ACTION.NONE, wheel: interior ? ACTION.NONE : ACTION.DOLLY }}
      touches={{ one: ACTION.TOUCH_ROTATE, two: interior ? ACTION.NONE : ACTION.TOUCH_DOLLY, three: ACTION.NONE }}
    />
  );
}
