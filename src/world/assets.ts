import * as THREE from 'three';
import { MAT } from '../core/look';
import { PL, TOY, TRAIN } from '../core/level';
import { Model } from '../core/model';
import { loadPak, type Pak } from '../core/pak';

/** Toys are baked at one size; next to a child some are smaller. */
const SIZE: Record<string, number> = { zolnierz: 0.6, myszka: 0.72, zabka: 0.92, pingwin: 0.82, kurzak: 0.8, piesek: 0.8, lala: 0.72, misio: 0.86, robocik: 0.74, dinek: 0.55, kaczka: 0.62, kaczka_b: 0.72, osmiornica: 0.72, guzik: 0.75, kluczyk: 0.8 };
function fit(p: Pak) {
  for (const k in SIZE) for (const id of [k, `${k}_noga`]) { const g = p.models[id], m = p.meta[id], s = SIZE[k]; if (!g) continue; g.scale(s, s, s); g.computeBoundingBox(); g.computeBoundingSphere(); if (!m) continue; if (m.foot) m.foot *= s; if (m.key) m.key = m.key.map((v: number) => v * s); if (m.legs) m.legs = m.legs.map((l: number[]) => l.map(v => v * s)); }
  return p;
}
/** Everything baked by the scripts in /art, loaded once before the village is built. */
export const PAK = {} as Record<'props' | 'kit' | 'nature' | 'town' | 'people' | 'extra' | 'pila' | 'zabawki', Pak>;
export const GROUND = {} as { heights: Int16Array; paving: THREE.Texture[] };
export async function loadAssets(progress: (done: number) => void) {
  if (PL || TOY || TRAIN) return loadOther(progress);
  const base = import.meta.env.BASE_URL + 'assets/', paks = ['props', 'kit', 'nature', 'town', 'people', 'extra', 'zabawki'] as const; let n = 0;
  const tick = <T>(v: T) => { progress(++n / 11); return v; }, tl = new THREE.TextureLoader();
  await Promise.all([
    ...paks.map(async k => { PAK[k] = tick(await loadPak(k)); }),
    fetch(base + 'height.bin').then(r => r.arrayBuffer()).then(b => { GROUND.heights = tick(new Int16Array(b)); }),
    Promise.all([0, 1, 2].map(async i => { const t = tick(await tl.loadAsync(`${base}paving${i}.png`)); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.colorSpace = THREE.NoColorSpace; return t; })).then(t => { GROUND.paving = t; })
  ]);
}
/** The other levels need no sea, no town and no recorded ground, but have packs of their own. */
async function loadOther(progress: (done: number) => void) {
  const names = ['props', 'kit', 'nature', 'extra', 'people', 'pila', 'zabawki', ...(TOY ? [] : ['pila_people'])]; let n = 0; const get = async (k: string) => { const p = await loadPak(k); progress(++n / names.length); return p; }, none = { models: {}, meta: {}, extra: {} } as unknown as Pak;
  const [props, kit, nature, extra, people, pila, zabawki, more = none] = await Promise.all(names.map(get)); if (TOY) balls(fit(zabawki)); paper(zabawki);
  Object.assign(PAK, { props, kit, nature, extra, pila, zabawki, town: { ...none, extra: { mish: { x: 9999, z: 9999, y: 0, ry: 0, w: 0, d: 0 } } }, people: { ...people, models: { ...people.models, ...more.models }, meta: { ...people.meta, ...more.meta } } });
}
/** Plain shiny marbles and pit balls, too simple to bake. */
function balls(p: Pak) { for (const [k, c] of Object.entries({ kulka_r: 0xe2564b, kulka_b: 0x4f8fd6, kulka_y: 0xf5c83e, kulka_g: 0x6bb35a })) { const g = new Model().ball(0.3, c).geo(); g.computeBoundingBox(); p.models[k] = g; } }
/** A railway ticket. */
function paper(p: Pak) { const g = new Model().box(0.46, 0.03, 0.24, 0xf7e6b8).box(0.08, 0.034, 0.2, 0xd8483f, -0.15).box(0.2, 0.034, 0.03, 0x5a4b57, 0.06, 0, -0.05).box(0.2, 0.034, 0.03, 0x5a4b57, 0.06, 0, 0.03).geo(); g.computeBoundingBox(); p.models.bilet = g; }
/** Where models are looked up; away from Nerja there is one more place. */
const SHELVES = PL || TOY || TRAIN ? (['pila', 'zabawki', 'props', 'kit', 'nature', 'extra', 'town'] as const) : (['props', 'kit', 'nature', 'extra', 'zabawki', 'town'] as const);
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
