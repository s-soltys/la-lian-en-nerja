import * as THREE from 'three';
import { clamp } from '../core/model';
import { HAZE, NIGHT, toon } from '../core/look';
import { G, RAPIER, world } from '../core/physics';
import { BERLIN, PL, TOY, TRAIN, ZOMBIE } from '../core/level';
import { GROUND, PAK } from './assets';
import { SPREE, berlinGround, berlinHeights, berlinMasks, inMetro } from './berlin_ziemia';
import { Z_POND, Z_SEA, zombieGround, zombieHeights, zombieMasks } from './zombie_ziemia';
import { TUB, carpet, floorHeights } from './pokoj';
import { groundHeights, groundMasks, winter } from './ziemia';

/** The playable rectangle, in metres. +x is east, +z is south towards the sea and the camera. */
export const B = ZOMBIE ? { x0: -76, x1: 76, z0: -60, z1: 48 } : TOY ? { x0: -56, x1: 56, z0: -40, z1: 37 } : TRAIN ? { x0: -40, x1: 40, z0: -14, z1: 14 } : BERLIN ? { x0: -65, x1: 65, z0: -62, z1: 44 } : PL ? { x0: -66, x1: 54, z0: -60, z1: 47 } : { x0: -82, x1: 83, z0: -64, z1: 47 };
/** Only Nerja and Zombie World have a sea; elsewhere it lies far below everything. */
const DRY = PL || TOY || TRAIN || BERLIN;
export const SEA = ZOMBIE ? Z_SEA : DRY ? -50 : -5.4;
/** Height of the car park terrace, and of Calle Huertos above it. */
export const CP = 1.5, HU = 3;
const AWAY = 9999;
export const POND = ZOMBIE ? Z_POND : { x: DRY ? AWAY : 74, z: -29.5, rx: 6, rz: 4.4, y: CP - 0.27 };
export const FOUNTAIN = ZOMBIE ? { x: 26, z: 6, r: 2.0, y: 0.4 } : BERLIN ? { x: -13.5, z: -22, r: 1.9, y: 0.38 } : { x: DRY ? AWAY : -28, z: 13.4, r: 2.1, y: 0.42 };
export const BALCON = { x: DRY ? AWAY : -14, hw: 10, z: 36 };

const GX0 = -84, GX1 = 84, GZ0 = -66, GZ1 = 60, CELL = 0.5, NX = (GX1 - GX0) / CELL, NZ = (GZ1 - GZ0) / CELL;
if (PL) GROUND.heights = groundHeights(GX0, GZ0, CELL, NX, NZ); else if (ZOMBIE) GROUND.heights = zombieHeights(GX0, GZ0, CELL, NX, NZ); else if (BERLIN) GROUND.heights = berlinHeights(GX0, GZ0, CELL, NX, NZ); else if (DRY) GROUND.heights = floorHeights(GX0, GZ0, CELL, NX, NZ, TRAIN);
export function heightAt(x: number, z: number): number {
  const u = clamp((x - GX0) / CELL, 0, NX - 0.001), v = clamp((z - GZ0) / CELL, 0, NZ - 0.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, h = GROUND.heights, k = j * (NX + 1) + i;
  // Same two triangles as the mesh and the collider.
  const p = h[k], q = h[k + 1], r = h[k + NX + 1], s = h[k + NX + 2];
  return (a + b < 1 ? p + (q - p) * a + (r - p) * b : s + (r - s) * (1 - a) + (q - s) * (1 - b)) / 1000;
}
/** Surface height respecting the boulevard roof over Berlin's underground U-Bahn metro. */
export const groundY = (x: number, z: number, curY = 0) => (BERLIN && curY > -1.4 && inMetro(x, z) ? 0 : heightAt(x, z));

/** Extra height the sea gets for a few seconds after a MEGA OLA. */
export const swell = { v: 0, t: 0 };
export const seaLevel = (x: number, t: number) => SEA + Math.sin(t * 0.8 + x * 0.05) * 0.05 + swell.v * (0.75 + 0.25 * Math.sin(x * 0.12 + t));
/** Surface height of any water at this spot, or null on dry land. */
export function waterAt(x: number, z: number, t: number): number | null {
  if (TOY && Math.hypot(x - TUB.x, z - TUB.z) < TUB.r) return TUB.y + Math.sin(t * 1.4 + x) * 0.02;
  if (BERLIN) {
    if (Math.hypot(x - FOUNTAIN.x, z - FOUNTAIN.z) < FOUNTAIN.r) return FOUNTAIN.y;
    const bend = Math.sin(x * 0.032) * 0.45;
    return z > SPREE.z0 + bend && z < SPREE.z1 + bend ? SPREE.y + Math.sin(t * 1.2 + x * 0.14) * 0.03 : null;
  }
  if (ZOMBIE) {
    if (z > 24) return seaLevel(x, t);
    if (Math.hypot((x - POND.x) / POND.rx, (z - POND.z) / POND.rz) < 1) return POND.y;
    return null;
  }
  if (DRY) return null;
  if (z > 19.5) return seaLevel(x, t);
  if (Math.hypot((x - POND.x) / POND.rx, (z - POND.z) / POND.rz) < 1) return POND.y;
  if (Math.hypot(x - FOUNTAIN.x, z - FOUNTAIN.z) < FOUNTAIN.r) return FOUNTAIN.y;
  return null;
}

const C = new THREE.Color();
/** A colour as linear GLSL. */
const c = (hex: number) => { C.set(hex); return `vec3(${C.r.toFixed(4)}, ${C.g.toFixed(4)}, ${C.b.toFixed(4)})`; };

function groundMaterial() {
  const m = toon({ color: 0xffffff });
  m.onBeforeCompile = s => {
    GROUND.paving?.forEach((t, i) => (s.uniforms['uP' + i] = { value: t }));
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP = transformed;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vWP; uniform sampler2D uP0, uP1, uP2;
float h1(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { return vn(p) * 0.6 + vn(p * 2.3 + 7.0) * 0.28 + vn(p * 5.1 + 3.0) * 0.12; }
/** Crisp blob mask from noise. */
float blot(vec2 p, float k) { float n = fbm(p), w = fwidth(n) + 0.012; return smoothstep(k - w, k + w, n); }
/** 1 on the tile, 0 in the joint; the joint fades out when it gets thinner than a pixel. */
float tile(vec2 p, vec2 size, float joint, float bond, out vec2 id) {
  vec2 q = p / size; float row = floor(q.y); q.x += bond * mod(row, 2.0); id = floor(q); vec2 f = (fract(q) - 0.5) * size, e = size * 0.5 - abs(f); float d = min(e.x, e.y), w = max(fwidth(p.x), fwidth(p.y)) * 0.75;
  return mix(1.0, smoothstep(joint - w, joint + w, d), clamp(joint * 2.5 / w, 0.0, 1.0));
}
vec2 rot45(vec2 p) { return vec2(p.x - p.y, p.x + p.y) * 0.70711; }
float edge(float v) { float d = (v - 0.5) * 3.2, w = fwidth(d) * 0.8 + 0.004; return smoothstep(-w, w, d); }
float band(float v, float width) { float d = (v - 0.5) * 3.2, w = fwidth(d) * 0.8 + 0.004; return smoothstep(-w, w, d) * (1.0 - smoothstep(width - w, width + w, d)); }
vec3 brick(vec2 p, bool diag) {
  vec2 id; if (diag) p = rot45(p); float t = tile(p, vec2(0.46, 0.21), 0.012, 0.5, id), n = h1(id + 5.0);
  vec3 col = n < 0.3 ? ${c(0xdf9f7c)} : n < 0.62 ? ${c(0xd68f6d)} : n < 0.86 ? ${c(0xe3ab88)} : ${c(0xcb8465)}; return mix(${c(0xb9785c)}, col, t);
}
vec3 slabs(vec2 p, bool diag) {
  vec2 id; if (diag) p = rot45(p); float t = tile(p, vec2(0.95, 0.62), 0.016, 0.5, id), n = h1(id + 9.0);
  vec3 col = n < 0.35 ? ${c(0xbfb8b0)} : n < 0.7 ? ${c(0xb4ada6)} : ${c(0xcac3ba)}; return mix(${c(0x9a938c)}, col, t);
}
vec3 plaza(vec2 p) {
  // Terracotta squares crossed by green and grey bands; white tiles cut corner to corner where they meet.
  vec2 q = mod(p, 2.4), id; float w = max(fwidth(p.x), fwidth(p.y)); bool bx = q.x < 0.44, bz = q.y < 0.44;
  vec3 col; float t;
  if (bx && bz) { float d = (q.x - q.y); col = mix(${c(0xf6eee0)}, ${c(0x55656b)}, smoothstep(-w, w, d)); t = tile(p, vec2(2.4), 0.0, 0.0, id); t = 1.0; }
  else if (bx || bz) { float a = bx ? q.y - 0.44 : q.x - 0.44; bool green = mod(floor(a / 0.49), 2.0) < 0.5; col = green ? ${c(0x6f9b83)} : ${c(0xa9aca8)}; t = tile(bx ? vec2(q.y - 0.44, q.x) : vec2(q.x - 0.44, q.y), vec2(0.49, 0.44), 0.012, 0.0, id); }
  else { t = tile(q - 0.44, vec2(0.49), 0.012, 0.0, id); float n = h1(id + floor(p / 2.4) * 7.0); col = n < 0.4 ? ${c(0xdc8f68)} : n < 0.75 ? ${c(0xd38460)} : ${c(0xe39d76)}; }
  return mix(${c(0xc9b39a)}, col, t);
}
vec3 patio(vec2 p) { vec2 id; float t = tile(p, vec2(0.42), 0.013, 0.0, id), n = h1(id); return mix(${c(0xc99a7b)}, n < 0.5 ? ${c(0xe0946b)} : n < 0.8 ? ${c(0xd98a62)} : ${c(0xe7a37c)}, t); }
vec3 groundColour(vec3 w) {
  vec2 p = w.xz, uv = (p - vec2(${GX0}.0, ${GZ0}.0)) / vec2(${GX1 - GX0}.0, ${GZ1 - GZ0}.0); ${PL || TOY || BERLIN || ZOMBIE ? (TOY ? carpet : ZOMBIE ? zombieGround : BERLIN ? berlinGround : winter)(c) + '}\nvec3 summer(vec3 w, vec2 p, vec2 uv) {' : ''} vec3 a = texture2D(uP0, uv).rgb, b = texture2D(uP1, uv).rgb, d = texture2D(uP2, uv).rgb;
  vec3 col = mix(${c(0xbcc07a)}, ${c(0xadb56c)}, blot(p * 0.16, 0.52)); col = mix(col, ${c(0xcdc68c)}, blot(p * 0.22 + 40.0, 0.66));
  vec3 lawn = mix(${c(0xa3c46a)}, ${c(0x97ba60)}, blot(p * 0.2, 0.5)); lawn = mix(lawn, ${c(0xb1cf77)}, blot(p * 0.31 + 11.0, 0.66));
  float tuft = step(0.93, h1(floor(p * 3.1))) * step(length(fract(p * 3.1) - 0.5), 0.16); lawn = mix(lawn, ${c(0x86ab54)}, tuft); col = mix(col, ${c(0x9fa85f)}, tuft);
  col = mix(col, lawn, edge(a.r)); col = mix(col, ${c(0x8bad58)}, band(a.r, 0.09));
  vec3 sand = mix(${c(0xf0dcae)}, ${c(0xe9d2a0)}, blot(p * vec2(0.22, 0.5), 0.52)); sand = mix(sand, ${c(0xf6e6c0)}, blot(p * vec2(0.3, 0.7) + 21.0, 0.68)); sand = mix(sand, ${c(0xd9bd8a)}, step(0.965, h1(floor(p * 7.0))));
  if (w.z > 20.0) { float wet = smoothstep(0.0, 0.03 + fwidth(w.y), ${(SEA + 0.24).toFixed(2)} + 0.1 * sin(p.x * 0.55) + 0.06 * sin(p.x * 1.7) - w.y); sand = mix(sand, ${c(0xcdb081)}, wet); }
  col = mix(col, sand, edge(a.g));
  vec3 soil = mix(${c(0x9a7150)}, ${c(0x85603f)}, smoothstep(-0.15, 0.15, sin(p.y * 3.59 + 0.4 * sin(p.x * 1.3)))); soil = mix(soil, ${c(0xb08a66)}, step(0.94, h1(floor(p * 5.0)))); col = mix(col, soil, edge(a.b)); col = mix(col, ${c(0x74543a)}, band(a.b, 0.07));
  bool diag = p.x < -22.0 && p.y > -40.0; vec3 br = brick(p, diag), sl = slabs(p, diag);
  col = mix(col, br, edge(b.r)); col = mix(col, ${c(0xc9beb0)}, band(b.r, 0.16));
  float inside = edge(b.r); col = mix(col, sl, edge(b.g)); col = mix(col, ${c(0x8f8881)}, band(b.g, 0.07));
  vec3 as = mix(${c(0xa49da6)}, ${c(0x9992a0)}, blot(p * 0.12 + 3.0, 0.5)); as = mix(as, ${c(0xb3acb3)}, step(0.95, h1(floor(p * 9.0)))); as = mix(as, ${c(0x8c8593)}, step(0.965, h1(floor(p * 8.0) + 50.0)));
  col = mix(col, as, edge(b.b)); col = mix(col, ${c(0xd8d0c5)}, band(b.b, 0.14));
  col = mix(col, patio(p), edge(d.r)); col = mix(col, ${c(0xc77d56)}, band(d.r, 0.12));
  col = mix(col, plaza(p + vec2(1.2, 0.0)), edge(d.g)); col = mix(col, ${c(0xeee4d2)}, band(d.g, 0.2));
  vec3 path = mix(${c(0xe6d2a8)}, ${c(0xdcc698)}, blot(p * 0.5, 0.55)); path = mix(path, ${c(0xc9b184)}, step(0.95, h1(floor(p * 6.0)))); col = mix(col, path, edge(d.b)); col = mix(col, ${c(0xcdb583)}, band(d.b, 0.07));
  return col;
}`).replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = groundColour(vWP);');
  };
  return m;
}

/** Level the ground under the shop and around the trees on the hill, so floors and flower beds sit flat. */
function level() {
  const H = GROUND.heights, set = (x0: number, x1: number, z0: number, z1: number, f: (x: number, z: number, h: number) => number) => { for (let j = Math.floor((z0 - GZ0) / CELL); j <= (z1 - GZ0) / CELL; j++) for (let i = Math.floor((x0 - GX0) / CELL); i <= (x1 - GX0) / CELL; i++) { const k = j * (NX + 1) + i; H[k] = Math.round(f(GX0 + i * CELL, GZ0 + j * CELL, H[k] / 1000) * 1000); } };
  const M = PAK.town.extra.mish as { x: number; z: number; y: number; ry: number; w: number; d: number }, C0 = Math.cos(M.ry), S0 = Math.sin(M.ry);
  set(M.x - 12, M.x + 12, M.z - 12, M.z + 12, (x, z, h) => { const dx = x - M.x, dz = z - M.z, lx = dx * C0 - dz * S0, lz = dx * S0 + dz * C0, out = Math.max(Math.abs(lx) - M.w / 2, -lz - M.d, lz - 0.15), k = clamp(1 - (out - 0.1) / (lz > 0 ? 1.5 : 0.5)); return h + (M.y - 0.04 - h) * k; });
  for (const [cx, cz] of [[57, -52], [74.5, -51.5], [59.5, -60.5], [78, -58], [70.5, -62.4], [51, -58], [52, -50.5], [54.8, -48.4], [69.2, -50.8], [80.8, -51.2], [74.2, -60], [81.6, -62], [48.6, -54], [54.6, -62.6], [63, -62.6], [55.4, -55.8], [66, -59]]) { const y = heightAt(cx, cz); set(cx - 3, cx + 3, cz - 3, cz + 3, (x, z, h) => h + (y - h) * clamp(1 - (Math.hypot(x - cx, z - cz) - 1.2) / 1.5)); }
}

export function buildTerrain(scene: THREE.Scene) {
  if (PL) { const [a, b] = groundMasks(GX0, GZ0, GX1 - GX0, GZ1 - GZ0); GROUND.paving = [a, b, b]; } else if (ZOMBIE) { const [a, b] = zombieMasks(GX0, GZ0, GX1 - GX0, GZ1 - GZ0); GROUND.paving = [a, b, b]; } else if (BERLIN) { const [a, b] = berlinMasks(GX0, GZ0, GX1 - GX0, GZ1 - GZ0); GROUND.paving = [a, b, b]; } else if (!DRY) level();
  const pos = new Float32Array((NX + 1) * (NZ + 1) * 3), idx = new Uint32Array(NX * NZ * 6), heights = new Float32Array((NX + 1) * (NZ + 1)); let n = 0;
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
    const k = j * (NX + 1) + i, h = GROUND.heights[k] / 1000; pos[k * 3] = GX0 + i * CELL; pos[k * 3 + 1] = h; pos[k * 3 + 2] = GZ0 + j * CELL; heights[i * (NZ + 1) + j] = h;
    if (i < NX && j < NZ) { idx.set([k, k + NX + 1, k + 1, k + 1, k + NX + 1, k + NX + 2], n); n += 6; }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals();
  const mat = TRAIN ? null : groundMaterial(); if (mat) { const ground = new THREE.Mesh(g, mat); ground.receiveShadow = true; scene.add(ground); }
  // The land goes on past the border, so there is never a hole at the edge of the picture.
  if (!mat) { /* the train draws its own */ } else if (DRY || ZOMBIE) for (const [x0, x1, z0, z1] of [[GX0 - 90, GX1 + 90, GZ0 - 120, GZ0], [GX0 - 90, GX1 + 90, GZ1, GZ1 + 60], [GX0 - 90, GX0, GZ0, GZ1], [GX1, GX1 + 90, GZ0, GZ1]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, ZOMBIE && z0 >= GZ1 ? -3.8 : 0, (z0 + z1) / 2), mat); m.receiveShadow = true; scene.add(m); }
  else for (const [x0, x1] of [[GX0 - 70, GX0 + 0.02], [GX1 - 0.02, GX1 + 70]]) {
    const nx = 14, nz = NZ, q = new THREE.PlaneGeometry(1, 1, nx, nz).rotateX(-Math.PI / 2), a = q.attributes.position as THREE.BufferAttribute; for (let i = 0; i < a.count; i++) { const x = x0 + (a.getX(i) + 0.5) * (x1 - x0), z = GZ0 + (a.getZ(i) + 0.5) * (GZ1 - GZ0); a.setXYZ(i, x, heightAt(x < 0 ? GX0 + 0.01 : GX1 - 0.01, Math.min(z, GZ1 - 0.01)), z); } q.computeVertexNormals(); const m = new THREE.Mesh(q, mat); m.receiveShadow = true; scene.add(m);
  }
  world.createCollider(RAPIER.ColliderDesc.heightfield(NZ, NX, heights, { x: GX1 - GX0, y: 1, z: GZ1 - GZ0 }).setTranslation((GX0 + GX1) / 2, 0, (GZ0 + GZ1) / 2).setFriction(0.9).setCollisionGroups(G.world));
  // Nobody and nothing leaves the village.
  for (const [x, z, w, d] of [[B.x0 - 1, 0, 2, 140], [B.x1 + 1, 0, 2, 140], [0, B.z0 - 1, 180, 2], [0, B.z1 + 1, 180, 2]] as const)
    world.createCollider(RAPIER.ColliderDesc.cuboid(w / 2, 15, d / 2).setTranslation(x, 5, z).setCollisionGroups(G.world));
}

/** Sea with foam that follows the shore and the rocks, plus the pond and the fountain. Returns the per-frame update. */
export function buildWater(scene: THREE.Scene) {
  const half = new Uint16Array(GROUND.heights.length); GROUND.heights.forEach((h, i) => (half[i] = THREE.DataUtils.toHalfFloat(h / 1000 - SEA)));
  const depth = new THREE.DataTexture(half, NX + 1, NZ + 1, THREE.RedFormat, THREE.HalfFloatType); depth.minFilter = depth.magFilter = THREE.LinearFilter; depth.needsUpdate = true;
  const u = { uT: { value: 0 }, uSwell: { value: 0 }, uH: { value: depth }, uCalm: { value: 0 }, uFog: { value: HAZE }, uNight: NIGHT };
  const make = (calm: number) => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...u, uCalm: { value: calm } },
    vertexShader: `uniform float uT, uSwell, uCalm; varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); if (uCalm < 0.5) w.y = ${SEA.toFixed(2)} + sin(uT * 0.8 + w.x * 0.05) * 0.05 + uSwell * (0.75 + 0.25 * sin(w.x * 0.12 + uT)); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uT, uCalm, uNight; uniform sampler2D uH; uniform vec3 uFog; varying vec3 vW;
      float h1(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
      void main() {
        vec2 uv = ((vW.xz - vec2(${GX0}.0, ${GZ0}.0)) / ${CELL} + 0.5) / vec2(${NX + 1}.0, ${NZ + 1}.0); float d = vW.y - (${SEA.toFixed(2)}) - texture2D(uH, uv).r; if (vW.z > ${GZ1 - 1}.0 || abs(vW.x) > ${GX1 - 1}.0) d = 4.0;
        if (uCalm > 0.5) d = max(d, 0.25);
        float n = vn(vW.xz * 0.9 + vec2(uT * 0.25, uT * 0.12)), n2 = vn(vW.xz * vec2(0.35, 1.5) + vec2(uT * 0.3, -uT * 0.2)), aa = fwidth(d) + 0.01;
        vec3 deep = ${c(0x3f9fb4)}, mid = ${c(0x5cb9c0)}, shallow = ${c(0x9adbd0)}; float e = d + (n - 0.5) * 0.5;
        vec3 col = mix(shallow, mid, smoothstep(0.42 - aa, 0.42 + aa, e)); col = mix(col, deep, smoothstep(1.35 - aa, 1.35 + aa, e));
        float w2 = fwidth(n2) + 0.01; col = mix(col, vec3(1.0), smoothstep(0.83 - w2, 0.83 + w2, n2) * (uCalm > 0.5 ? 0.18 : 0.3));
        // The edge of the water runs up and down the sand, with a white lip.
        float lap = 0.1 + 0.055 * sin(uT * 0.9 + vW.x * 0.35) + 0.04 * sin(uT * 0.5 - vW.x * 1.1) + 0.16 * (n - 0.5), f = 1.0 - smoothstep(0.07 - aa, 0.07 + aa, d - lap), l2 = lap + 0.3 + 0.1 * sin(uT * 0.7 + vW.x * 0.2); f = max(f, (1.0 - smoothstep(0.02, 0.02 + aa, abs(d - l2) - 0.03 * n)) * 0.65); if (uCalm > 0.5) { f = 0.0; lap = -1.0; }
        col = mix(col, vec3(0.97, 0.98, 0.95), f); col = mix(col, col * vec3(0.17, 0.25, 0.5) + vec3(0.35, 0.4, 0.5) * step(0.86, n2) * 0.5, uNight); float dist = length(vW - cameraPosition); col = mix(col, uFog, smoothstep(70.0, 190.0, dist));
        gl_FragColor = vec4(col, max(f, mix(0.72, 0.97, smoothstep(0.0, 1.4, d))) * smoothstep(-aa, aa, d - lap));
        #include <colorspace_fragment>
      }`
  });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(420, 220, 160, 40).rotateX(-Math.PI / 2).translate(0, SEA, 126), make(0)); sea.frustumCulled = false; sea.renderOrder = 1; scene.add(sea);
  const calm = make(1), disc = new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2);
  const pond = new THREE.Mesh(disc, calm); pond.scale.set(POND.rx * 1.02, 1, POND.rz * 1.02); pond.position.set(POND.x, POND.y, POND.z); scene.add(pond);
  const basin = new THREE.Mesh(disc, calm); basin.scale.set(FOUNTAIN.r + 0.08, 1, FOUNTAIN.r + 0.08); basin.position.set(FOUNTAIN.x, FOUNTAIN.y, FOUNTAIN.z); scene.add(basin);
  return (t: number) => { u.uT.value = t; u.uSwell.value = swell.v; };
}

/** Calm shimmering Spree river surface with bank foam, sunlit glints, and warm bridge/beach-bar night reflections. */
export function buildSpree(scene: THREE.Scene) {
  const u = { uT: { value: 0 }, uFog: { value: HAZE }, uNight: NIGHT };
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: u,
    vertexShader: `uniform float uT; varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); w.y = ${SPREE.y.toFixed(2)} + sin(uT * 1.2 + w.x * 0.14) * 0.03; vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uT, uNight; uniform vec3 uFog; varying vec3 vW;
      float h1(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
      void main() {
        float bend = sin(vW.x * 0.032) * 0.45;
        float bankDist = min(vW.z - (${SPREE.z0.toFixed(1)} + bend), (${SPREE.z1.toFixed(1)} + bend) - vW.z);
        float n = vn(vW.xz * vec2(0.46, 1.25) + vec2(uT * 0.42, uT * 0.04));
        float n2 = vn(vW.xz * vec2(0.95, 2.3) - vec2(uT * 0.34, 0.0));
        vec3 deep = ${c(0x2d7d96)}, mid = ${c(0x47a9b8)}, shallow = ${c(0x88d4d4)};
        vec3 col = mix(shallow, mid, smoothstep(0.0, 2.0, bankDist));
        col = mix(col, deep, smoothstep(1.8, 5.2, bankDist) * smoothstep(0.28, 0.72, n));
        // Gentle sparkling ripples + shoreline foam ribbon
        col = mix(col, vec3(0.96, 0.99, 1.0), smoothstep(0.83, 0.89, n2) * 0.36);
        float foam = (1.0 - smoothstep(0.08, 0.55 + 0.16 * n, bankDist));
        col = mix(col, vec3(0.95, 0.97, 0.95), foam * 0.72);
        // Warm shimmering reflections under the Oberbaumbrücke lamps & south-bank beach bar string lights at night
        float bridgeGlow = exp(-pow((vW.x + 2.0) / 6.0, 2.0)) * (0.68 + 0.32 * sin(uT * 2.5 + vW.z * 2.1));
        float barGlow = exp(-pow((vW.x - 24.0) / 14.0, 2.0)) * smoothstep(28.0, 34.8, vW.z) * (0.7 + 0.3 * sin(uT * 2.0 + vW.x * 1.4));
        vec3 nightCol = col * vec3(0.18, 0.28, 0.54) + vec3(0.98, 0.74, 0.34) * bridgeGlow * 0.65 + vec3(0.95, 0.62, 0.72) * barGlow * 0.28;
        col = mix(col, nightCol, uNight);
        float dist = length(vW - cameraPosition); col = mix(col, uFog, smoothstep(70.0, 190.0, dist));
        gl_FragColor = vec4(col, mix(0.76, 0.92, smoothstep(0.0, 2.2, bankDist)));
        #include <colorspace_fragment>
      }`
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(240, 16, 120, 8).rotateX(-Math.PI / 2).translate(0, SPREE.y, (SPREE.z0 + SPREE.z1) / 2), mat);
  mesh.frustumCulled = false; mesh.renderOrder = 1; scene.add(mesh);
  // Shimmering water disc inside the Pariser Platz fountain
  const fMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: u,
    vertexShader: `varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uT, uNight; varying vec3 vW;
      void main() {
        float r = length(vW.xz - vec2(${FOUNTAIN.x.toFixed(1)}, ${FOUNTAIN.z.toFixed(1)}));
        float ring = 0.5 + 0.5 * sin(r * 10.0 - uT * 3.8);
        vec3 col = mix(${c(0x52b6c2)}, ${c(0x9ce2e2)}, ring * 0.45 + 0.15);
        col = mix(col, col * vec3(0.28, 0.36, 0.62) + vec3(0.2, 0.16, 0.08) * ring, uNight);
        gl_FragColor = vec4(col, 0.86);
        #include <colorspace_fragment>
      }`
  });
  const basin = new THREE.Mesh(new THREE.CircleGeometry(FOUNTAIN.r + 0.05, 36).rotateX(-Math.PI / 2), fMat);
  basin.position.set(FOUNTAIN.x, FOUNTAIN.y, FOUNTAIN.z); basin.renderOrder = 1; scene.add(basin);
  return (t: number) => { u.uT.value = t; };
}
