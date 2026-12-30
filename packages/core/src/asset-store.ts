import * as THREE from 'three';
import { MAT } from './look';
import { loadPak, type Pak } from './pak';

export type PakKey = 'props' | 'kit' | 'nature' | 'town' | 'people' | 'extra' | 'pila' | 'zabawki' | 'berlin' | 'zombie' | 'zombie_people';

/** Shared asset pack registry populated by whichever packs the active game loads. */
export const PAK = {} as Record<PakKey, Pak>;

const spare = new Map<string, THREE.BufferGeometry>();

/** Center every geometry in a pack horizontally with bottom at y = 0 (helpful for town.pakz). */
export function centerPak(pak: Pak) {
  for (const g of Object.values(pak.models)) {
    const b = g.boundingBox;
    if (!b) continue;
    const cx = (b.min.x + b.max.x) * 0.5;
    const cz = (b.min.z + b.max.z) * 0.5;
    g.translate(-cx, -b.min.y, -cz);
    g.computeBoundingBox();
    g.computeBoundingSphere();
  }
}

/** Load a specific list of shared .pakz packs into PAK. */
export async function loadPaks(names: readonly PakKey[], progress?: (done: number) => void) {
  let n = 0;
  const entries = await Promise.all(names.map(async k => {
    const p = await loadPak(k);
    progress?.(++n / names.length);
    return [k, p] as const;
  }));
  for (const [k, p] of entries) PAK[k] = p;
  return PAK;
}

const DEFAULT_SHELVES: readonly PakKey[] = ['zombie', 'berlin', 'pila', 'zabawki', 'props', 'kit', 'nature', 'extra', 'town'];

export function geoFrom(id: string, shelves: readonly PakKey[] = DEFAULT_SHELVES): THREE.BufferGeometry {
  for (const k of shelves) {
    const g = PAK[k]?.models[id];
    if (g) return g;
  }
  let g = spare.get(id);
  if (!g) {
    g = new THREE.BoxGeometry(0.4, 0.4, 0.4).translate(0, 0.2, 0);
    const n = g.attributes.position.count;
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 4).fill(0.8), 4));
    g.computeBoundingBox();
    g.computeBoundingSphere();
    spare.set(id, g);
  }
  return g;
}

export function metaFrom(id: string, shelves: readonly PakKey[] = DEFAULT_SHELVES): Record<string, any> {
  for (const k of shelves) {
    if (PAK[k]?.models[id]) return PAK[k].meta[id] ?? {};
  }
  return {};
}

export function partFrom(id: string, mat: THREE.Material = MAT, shelves?: readonly PakKey[]): THREE.Mesh {
  const m = new THREE.Mesh(geoFrom(id, shelves), mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}

/** Repaint every vertex of one colour, for cars and clothes that come in several paints. */
export function repaint(g: THREE.BufferGeometry, from: number, to: number): THREE.BufferGeometry {
  const out = g.clone();
  const a = out.attributes.color as THREE.BufferAttribute;
  const f = new THREE.Color(from), t = new THREE.Color(to);
  const arr = (a.array as Uint16Array).slice();
  for (let i = 0; i < a.count; i++) {
    const r = arr[i * 4] / 65535, gg = arr[i * 4 + 1] / 65535, b = arr[i * 4 + 2] / 65535;
    if (Math.abs(r - f.r) + Math.abs(gg - f.g) + Math.abs(b - f.b) < 0.03) {
      arr[i * 4] = t.r * 65535;
      arr[i * 4 + 1] = t.g * 65535;
      arr[i * 4 + 2] = t.b * 65535;
    }
  }
  out.setAttribute('color', new THREE.BufferAttribute(arr, 4, true));
  return out;
}
