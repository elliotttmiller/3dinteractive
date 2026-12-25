import { BoxGeometry, CylinderGeometry, MeshStandardMaterial, SphereGeometry, ConeGeometry } from 'three';

const std = (color, roughness = 0.85, extra = {}) => new MeshStandardMaterial({ color, roughness, ...extra });

/** Shared so ninety-two floors and repeated furniture do not allocate per mesh. */
export const geo = {
  box: new BoxGeometry(1, 1, 1),
  cylinder: new CylinderGeometry(0.5, 0.5, 1, 20),
  sphere: new SphereGeometry(0.5, 12, 9),
  cone: new ConeGeometry(0.5, 1, 8),
};

export const mat = {
  oak: std('#b39472'),
  walnut: std('#7d6049'),
  stone: std('#c9c2b4', 0.55),
  deck: std('#98755a'),
  paving: std('#a8a397', 0.95),
  wall: std('#e8e2d5', 0.95),
  trim: std('#3b463f', 0.5, { metalness: 0.3 }),
  fabric: std('#cbbda4', 1),
  fabricDark: std('#6f7f6c', 1),
  linen: std('#f2eee4', 1),
  wood: std('#66503c', 0.6),
  leaf: std('#557a4c', 1),
  leafLight: std('#7e9b62', 1),
  trunk: std('#6d5645', 1),
  pot: std('#4d5a53', 0.8),
  brass: std('#c2a064', 0.35, { metalness: 0.6 }),
  dark: std('#242b28', 0.4, { metalness: 0.2 }),
  water: std('#4fa7ad', 0.08, { metalness: 0.35, emissive: '#164e55', emissiveIntensity: 0.35 }),
  glass: std('#a9cfd0', 0.05, { metalness: 0.4, transparent: true, opacity: 0.22, depthWrite: false }),
  glow: std('#ffe2a8', 0.6, { emissive: '#ffc96b', emissiveIntensity: 0.15 }),
  flame: std('#ffb35c', 0.6, { emissive: '#ff8a2a', emissiveIntensity: 1.4 }),
  concrete: std('#d8d2c4', 0.8),
  ground: std('#41573f', 1),
};
