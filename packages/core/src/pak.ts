import * as THREE from 'three';
import { MAT } from './look';
import { ASSET_BASE } from './paths';

/** Models baked by the Blender scripts in /art: quantised positions, normals and colours in one file. */
interface Entry { n: number; i: number; lo: number[]; ext: number[]; p: number; m: number; c: number; t: number; w32?: 1; j?: number; w?: number; meta?: any }
export interface Pak { models: Record<string, THREE.BufferGeometry>; meta: Record<string, any>; extra: any }

const lin = new Float32Array(256).map((_, i) => { const c = i / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });

/** What shines after dark: window panes (most of them), and whole lamps. Kept in the spare fourth number of each colour. */
const PANES = [0x5f8796, 0x5e8b9b, 0xffe2a0], LAMPS = [0xffe2a0, 0xffefb0, 0xfff0b8, 0xf7d98a, 0xf7e067], LIT = new Set(['lamp', 'lantern_wall', 'latarnia', 'lantern', 'lampa_stojaca', 'grzybek', 'zegar_st', 'lokomotywa', 'jupiter', 'loko_z']);
function shine(id: string, c: Uint8Array, col: Uint16Array) {
  if (id.startsWith('car') || id.startsWith('pedal')) return; const own = LIT.has(id), list = own ? LAMPS : PANES; let was = -1, on = false, run = id.length * 7;
  for (let i = 0; i < c.length; i += 4) { const h = (c[i] << 16) | (c[i + 1] << 8) | c[i + 2], hit = list.findIndex(q => Math.abs((q >> 16) - c[i]) + Math.abs(((q >> 8) & 255) - c[i + 1]) + Math.abs((q & 255) - c[i + 2]) < 9); if (hit < 0) { was = -1; continue; } if (h !== was) { was = h; run++; const r = Math.sin(run * 127.1) * 43758.5453; on = own || hit === 2 || r - Math.floor(r) < 0.62; } if (on) col[i + 3] = own ? 0 : 32768; }
}
export function unpack(buf: ArrayBuffer, name = ''): Pak {
  const len = new DataView(buf).getUint32(0, true), base = 4 + len;
  const { models, ...extra } = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, len))) as { models: Record<string, Entry> };
  const out: Pak = { models: {}, meta: {}, extra };
  for (const k in models) {
    const e = models[k], g = new THREE.BufferGeometry(), q = new Uint16Array(buf, base + e.p, e.n * 4), pos = new Float32Array(e.n * 3), c8 = new Uint8Array(buf, base + e.c, e.n * 4), col = new Uint16Array(e.n * 4);
    for (let i = 0; i < e.n; i++) for (let a = 0; a < 3; a++) { pos[i * 3 + a] = e.lo[a] + (q[i * 4 + a] / 65535) * e.ext[a]; col[i * 4 + a] = lin[c8[i * 4 + a]] * 65535; }
    for (let i = 3; i < col.length; i += 4) col[i] = 65535;
    if (name !== 'people' && name !== 'pila_people') shine(k, c8, col);
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(buf, base + e.m, e.n * 4), 4, true));
    g.setAttribute('color', new THREE.BufferAttribute(col, 4, true));
    if (e.j !== undefined) { g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(buf, base + e.j, e.n * 4), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(buf, base + e.w!, e.n * 4), 4, true)); }
    g.setIndex(new THREE.BufferAttribute(e.w32 ? new Uint32Array(buf, base + e.t, e.i) : new Uint16Array(buf, base + e.t, e.i), 1));
    g.boundingBox = new THREE.Box3(new THREE.Vector3(...e.lo), new THREE.Vector3(e.lo[0] + e.ext[0], e.lo[1] + e.ext[1], e.lo[2] + e.ext[2])); g.computeBoundingSphere();
    out.models[k] = g; out.meta[k] = e.meta;
  }
  return out;
}
/** Packs travel gzipped, because GitHub Pages does not compress binary files itself. */
export async function loadPak(name: string, base = ASSET_BASE): Promise<Pak> {
  const r = await fetch(`${base}assets/${name}.pakz`); if (!r.ok) throw new Error(`${name}: ${r.status}`);
  return unpack(await new Response(r.body!.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), name);
}

export function solidMesh(g: THREE.BufferGeometry, mat: THREE.Material = MAT) { const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; }
