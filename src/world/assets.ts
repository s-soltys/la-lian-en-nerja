import * as THREE from 'three';
import { MAT } from '../core/look';
import { PL } from '../core/level';
import { loadPak, type Pak } from '../core/pak';

/** Everything baked by the scripts in /art, loaded once before the village is built. */
export const PAK = {} as Record<'props' | 'kit' | 'nature' | 'town' | 'people' | 'extra' | 'pila', Pak>;
export const GROUND = {} as { heights: Int16Array; paving: THREE.Texture[] };
export async function loadAssets(progress: (done: number) => void) {
  if (PL) return loadPila(progress);
  const base = import.meta.env.BASE_URL + 'assets/', paks = ['props', 'kit', 'nature', 'town', 'people', 'extra'] as const; let n = 0;
  const tick = <T>(v: T) => { progress(++n / 10); return v; }, tl = new THREE.TextureLoader();
  await Promise.all([
    ...paks.map(async k => { PAK[k] = tick(await loadPak(k)); }),
    fetch(base + 'height.bin').then(r => r.arrayBuffer()).then(b => { GROUND.heights = tick(new Int16Array(b)); }),
    Promise.all([0, 1, 2].map(async i => { const t = tick(await tl.loadAsync(`${base}paving${i}.png`)); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.colorSpace = THREE.NoColorSpace; return t; })).then(t => { GROUND.paving = t; })
  ]);
}
/** The winter level needs no sea, no town and no recorded ground, but has a pack of its own. */
async function loadPila(progress: (done: number) => void) {
  let n = 0; const get = async (k: string) => { const p = await loadPak(k); progress(++n / 7); return p; }, none = { models: {}, meta: {}, extra: {} } as unknown as Pak;
  const [props, kit, nature, extra, people, pila, more] = await Promise.all(['props', 'kit', 'nature', 'extra', 'people', 'pila', 'pila_people'].map(get));
  Object.assign(PAK, { props, kit, nature, extra, pila, town: { ...none, extra: { mish: { x: 9999, z: 9999, y: 0, ry: 0, w: 0, d: 0 } } }, people: { ...people, models: { ...people.models, ...more.models }, meta: { ...people.meta, ...more.meta } } });
}
/** Where models are looked up; the winter level has one more place. */
const SHELVES = PL ? (['pila', 'props', 'kit', 'nature', 'extra', 'town'] as const) : (['props', 'kit', 'nature', 'extra', 'town'] as const);
const spare = new Map<string, THREE.BufferGeometry>();
/** Shape of a baked model. A missing one becomes a small box so a typo never stops the game. */
export function geo(id: string): THREE.BufferGeometry {
  for (const k of SHELVES) { const g = PAK[k].models[id]; if (g) return g; }
  let g = spare.get(id);
  if (!g) { console.info('no model yet:', id); g = new THREE.BoxGeometry(0.4, 0.4, 0.4).translate(0, 0.2, 0); const n = g.attributes.position.count; g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 4).fill(0.8), 4)); g.computeBoundingBox(); g.computeBoundingSphere(); spare.set(id, g); }
  return g;
}
export const has = (id: string) => SHELVES.some(k => PAK[k].models[id]);
export const meta = (id: string): any => { for (const k of SHELVES) if (PAK[k].models[id]) return PAK[k].meta[id] ?? {}; return {}; };
export function part(id: string, mat: THREE.Material = MAT) { const m = new THREE.Mesh(geo(id), mat); m.castShadow = m.receiveShadow = true; return m; }
/** Repaint every vertex of one colour, for cars and clothes that come in several paints. */
export function repaint(g: THREE.BufferGeometry, from: number, to: number) {
  const out = g.clone(), a = out.attributes.color as THREE.BufferAttribute, f = new THREE.Color(from), t = new THREE.Color(to), arr = (a.array as Uint16Array).slice();
  for (let i = 0; i < a.count; i++) { const r = arr[i * 4] / 65535, gg = arr[i * 4 + 1] / 65535, b = arr[i * 4 + 2] / 65535; if (Math.abs(r - f.r) + Math.abs(gg - f.g) + Math.abs(b - f.b) < 0.03) { arr[i * 4] = t.r * 65535; arr[i * 4 + 1] = t.g * 65535; arr[i * 4 + 2] = t.b * 65535; } }
  out.setAttribute('color', new THREE.BufferAttribute(arr, 4, true)); return out;
}
