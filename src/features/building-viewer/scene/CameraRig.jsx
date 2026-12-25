import { useEffect, useLayoutEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MathUtils, Vector3 } from 'three';

const clamp = MathUtils.clamp;
const TAU = Math.PI * 2;
const wrap = (angle) => ((((angle + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * `view` is either an orbit around a target ({ target, theta, phi, width, height })
 * or a first-person look ({ eye, heading }). `insets` are the pixel margins covered
 * by overlays; the subject is framed inside what remains.
 */
export default function CameraRig({ view, insets, onHeading, anchors, markerRefs }) {
  const { camera, gl, size } = useThree();
  const state = useRef(null);
  const goal = useRef(null);
  const moving = useRef(true);
  const offset = useRef({ x: 0, y: 0 });
  const lastHeading = useRef(null);
  const interior = Boolean(view.eye);
  const interiorRef = useRef(interior);
  interiorRef.current = interior;
  const tmp = useRef(new Vector3());

  useLayoutEffect(() => {
    let next;
    if (view.eye) {
      next = { eye: new Vector3(...view.eye), yaw: (view.heading * Math.PI) / 180, pitch: -0.14, fov: size.width < size.height ? 82 : 66 };
    } else {
      const freeW = Math.max(160, size.width - insets.left - insets.right);
      const freeH = Math.max(160, size.height - insets.top - insets.bottom);
      const tan = Math.tan(MathUtils.degToRad(35) / 2);
      const distance = Math.max(
        (view.height / 2) / (tan * (freeH / size.height)),
        (view.width / 2) / (tan * (size.width / size.height) * (freeW / size.width)),
      );
      next = { target: new Vector3(...view.target), theta: view.theta, phi: view.phi, distance, min: distance * 0.45, max: distance * 1.7, fov: 35 };
    }
    goal.current = next;
    const sameRoom = next.eye && state.current?.eye && goal.current.eye.distanceTo(state.current.eye) < 0.01;
    // A resize inside a room must not undo where the visitor is looking.
    if (sameRoom) { next.yaw = state.current.yaw; next.pitch = state.current.pitch; }
    // Cut (don't fly) into, out of and between rooms, so the camera never passes through walls.
    if (!state.current || Boolean(state.current.eye) !== Boolean(next.eye) || (next.eye && !sameRoom) || reducedMotion()) {
      state.current = { ...next, eye: next.eye?.clone(), target: next.target?.clone() };
    }
    moving.current = true;
  }, [view, insets.left, insets.right, insets.top, insets.bottom, size.width, size.height]);

  useEffect(() => {
    const canvas = gl.domElement;
    const pointers = new Map();
    let span = 0;
    const zoom = (factor) => {
      const s = state.current;
      moving.current = false;
      if (s.eye) s.fov = clamp(s.fov * factor, 40, 92);
      else s.distance = clamp(s.distance * factor, s.min, s.max);
    };
    const turn = (yaw, tilt) => {
      const s = state.current;
      moving.current = false;
      if (s.eye) { s.yaw -= yaw; s.pitch = clamp(s.pitch + tilt, -0.7, 0.5); } else { s.theta += yaw; s.phi = clamp(s.phi - tilt, 0.12, 1.5); }
    };
    const down = (e) => {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) { const [a, b] = [...pointers.values()]; span = Math.hypot(a.x - b.x, a.y - b.y); }
    };
    const move = (e) => {
      const prev = pointers.get(e.pointerId);
      if (!prev) return;
      // Capture only once it is clearly a drag, so plain clicks still reach meshes.
      if (!canvas.hasPointerCapture(e.pointerId) && Math.hypot(e.clientX - prev.x, e.clientY - prev.y) < 3) return;
      canvas.setPointerCapture(e.pointerId);
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size > 1) {
        const [a, b] = [...pointers.values()];
        const next = Math.hypot(a.x - b.x, a.y - b.y);
        if (span && next) zoom(span / next);
        span = next;
      } else turn(-dx * 0.006, dy * 0.005);
    };
    const up = (e) => { pointers.delete(e.pointerId); span = 0; };
    const wheel = (e) => { e.preventDefault(); zoom(e.deltaY > 0 ? 1.08 : 0.92); };
    const onZoom = (e) => zoom(e.detail);
    const onRotate = (e) => turn(e.detail * 0.2, 0);
    const onReset = () => { state.current = { ...goal.current, eye: goal.current.eye?.clone(), target: goal.current.target?.clone() }; };
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('viewer:zoom', onZoom);
    window.addEventListener('viewer:rotate', onRotate);
    window.addEventListener('viewer:reset', onReset);
    return () => {
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      canvas.removeEventListener('wheel', wheel);
      window.removeEventListener('viewer:zoom', onZoom);
      window.removeEventListener('viewer:rotate', onRotate);
      window.removeEventListener('viewer:reset', onReset);
    };
  }, [gl]);

  useFrame((_, delta) => {
    const s = state.current;
    const g = goal.current;
    if (!s) return;
    const dt = Math.min(delta, 0.1);
    const k = reducedMotion() ? 1 : 1 - Math.exp(-dt * 3.4);
    if (moving.current) {
      if (s.eye) {
        s.eye.lerp(g.eye, k);
        s.yaw += wrap(g.yaw - s.yaw) * k;
        s.pitch += (g.pitch - s.pitch) * k;
      } else {
        s.target.lerp(g.target, k);
        s.theta += wrap(g.theta - s.theta) * k;
        s.phi += (g.phi - s.phi) * k;
        s.distance += (g.distance - s.distance) * k;
        s.min = g.min; s.max = g.max;
      }
      s.fov += (g.fov - s.fov) * k;
    }

    // Shift the projection so the subject sits in the uncovered part of the screen.
    const ox = interiorRef.current ? 0 : (insets.right - insets.left) / 2;
    const oy = interiorRef.current ? 0 : (insets.bottom - insets.top) / 2;
    offset.current.x += (ox - offset.current.x) * k;
    offset.current.y += (oy - offset.current.y) * k;
    camera.fov = s.fov;
    camera.setViewOffset(size.width, size.height, offset.current.x, offset.current.y, size.width, size.height);

    if (s.eye) {
      camera.position.copy(s.eye);
      camera.rotation.set(s.pitch, -s.yaw, 0, 'YXZ');
      const heading = Math.round(MathUtils.radToDeg(((s.yaw % TAU) + TAU) % TAU)) % 360;
      if (heading !== lastHeading.current) { lastHeading.current = heading; onHeading(heading); }
    } else {
      camera.position.setFromSphericalCoords(s.distance, s.phi, s.theta).add(s.target);
      camera.lookAt(s.target);
      lastHeading.current = null;
    }
    camera.updateMatrixWorld();

    anchors?.forEach(({ id, position }) => {
      const node = markerRefs.current.get(id);
      if (!node) return;
      tmp.current.set(...position).project(camera);
      const x = (tmp.current.x * 0.5 + 0.5) * size.width;
      const y = (-tmp.current.y * 0.5 + 0.5) * size.height;
      node.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      node.style.visibility = tmp.current.z < 1 ? 'visible' : 'hidden';
    });
  });

  return null;
}
