import { MeshPhysicalMaterial, MeshStandardMaterial, type MeshStandardMaterialParameters } from 'three';
import { grain, planks, tiles, weave } from './textures';

const std = (parameters: MeshStandardMaterialParameters) => new MeshStandardMaterial(parameters);

function createMaterials() {
  const cloth = weave();
  const plaster = grain(1.5);
  const fabric = (color: string) => std({ color, roughness: 0.95, bumpMap: cloth, bumpScale: 1.5 });
  return {
    oak: std({ map: planks([178, 143, 106]), roughness: 0.55 }),
    walnut: std({ map: planks([112, 82, 60]), roughness: 0.5 }),
    deck: std({ map: planks([138, 106, 82]), roughness: 0.8 }),
    stone: std({ map: tiles('#cbc4b6', '#a59d8f', 3, 3.6), roughness: 0.28 }),
    paving: std({ map: tiles('#aaa598', '#7f7a70', 4, 3.2), roughness: 0.9 }),
    concrete: std({ color: '#ddd7ca', roughness: 0.75, bumpMap: plaster, bumpScale: 0.8 }),
    wall: std({ color: '#ebe6da', roughness: 0.92, bumpMap: plaster, bumpScale: 0.6 }),
    // Lifted slightly so forest bounce light does not tint it olive.
    ceiling: std({ color: '#e4e2dd', roughness: 0.95, emissive: '#8d877c', emissiveIntensity: 0.45 }),
    fabric: fabric('#cdbfa6'),
    fabricDark: fabric('#66786a'),
    linen: fabric('#f1ece1'),
    wood: std({ color: '#5f4632', roughness: 0.4 }),
    trim: std({ color: '#35403a', roughness: 0.35, metalness: 0.7 }),
    dark: std({ color: '#1d2321', roughness: 0.25, metalness: 0.4 }),
    brass: std({ color: '#c9a562', roughness: 0.25, metalness: 0.9 }),
    pot: std({ color: '#4a5750', roughness: 0.7 }),
    leaf: std({ color: '#4f7445', roughness: 0.85, flatShading: true }),
    leafLight: std({ color: '#7f9e5c', roughness: 0.85, flatShading: true }),
    trunk: std({ color: '#66503f', roughness: 1 }),
    water: new MeshPhysicalMaterial({ color: '#2f98a3', roughness: 0.04, metalness: 0.2, clearcoat: 1, envMapIntensity: 1.6, emissive: '#0e4750', emissiveIntensity: 0.4 }),
    glass: new MeshPhysicalMaterial({ color: '#bfe0e2', roughness: 0.03, metalness: 0.1, transparent: true, opacity: 0.16, depthWrite: false, envMapIntensity: 2.2 }),
    glow: std({ color: '#fff0cf', roughness: 0.5, emissive: '#ffc56a', emissiveIntensity: 0.2 }),
    flame: std({ color: '#ffb35c', emissive: '#ff7a1a', emissiveIntensity: 4 }),
  };
}

export type MaterialKey = keyof ReturnType<typeof createMaterials>;

let cache: ReturnType<typeof createMaterials> | null = null;
/** Created on first use: textures need a DOM canvas. */
export const materials = () => (cache ??= createMaterials());
