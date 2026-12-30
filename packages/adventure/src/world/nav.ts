import { G, RAPIER, ray, world } from '../core/physics';
import { BERLIN, ZOMBIE, here } from '../core/level';
import { B, SEA, heightAt, waterAt } from './terrain';

const W = B.x1 - B.x0, H = B.z1 - B.z0;
const surf = new Float32Array(W * H).fill(NaN), near = new Uint8Array(W * H);
const cx = (i: number) => B.x0 + 0.5 + (i % W), cz = (i: number) => B.z0 + 0.5 + Math.floor(i / W);
const cell = (x: number, z: number) => { const i = Math.floor(x - B.x0), j = Math.floor(z - B.z0); return i < 0 || j < 0 || i >= W || j >= H ? -1 : j * W + i; };
const open = (i: number) => i >= 0 && surf[i] === surf[i];

/** Work out where villagers can walk by probing the finished village. */
export function buildNav() {
  world.step();
  const probe = new RAPIER.Ball(0.36);
  for (let i = 0; i < W * H; i++) {
    // Off-centre on purpose: a ray exactly on a terrain seam can slip through it.
    const x = cx(i) + 0.087, z = cz(i) + 0.061, top = Math.max(heightAt(x, z), BERLIN ? 0 : SEA) + 2.6, d = ray(x, top, z, 0, -1, 0, 6);
    if (d === null || d < 0.01) continue;
    const y = top - d;
    const w = BERLIN || ZOMBIE ? waterAt(x, z, 0) : null;
    if (y < SEA - 0.25 || (w !== null && y < w - 0.25) || world.intersectionWithShape({ x, y: y + 0.66, z }, { x: 0, y: 0, z: 0, w: 1 }, probe, undefined, G.rayWorld)) continue;
    surf[i] = y;
  }
  // Keep only what can be reached on foot: bench tops and fountain rims are not places to stand.
  const reach = new Uint8Array(W * H), todo = [here(cell(1.5, -43.5), { pila: cell(-15, -2.7), zabawki: cell(20, 24), pociag: cell(-1, 0.5), berlin: cell(-2, 12), zombie: cell(0, -14) })]; reach[todo[0]] = 1;
  while (todo.length) { const c = todo.pop()!; for (const d of [1, -1, W, -W]) { const n = c + d; if (n >= 0 && n < W * H && !reach[n] && open(n) && Math.abs(surf[c] - surf[n]) < 0.6) { reach[n] = 1; todo.push(n); } } }
  for (let i = 0; i < W * H; i++) if (!reach[i]) surf[i] = NaN;
  for (let i = 0; i < W * H; i++) for (const d of [1, -1, W, -W]) if (!open(i + d)) near[i] = 1;
}
export const walkable = (x: number, z: number) => open(cell(x, z));

function nearestOpen(x: number, z: number, max = 4): number {
  const c = cell(x, z);
  if (open(c)) return c;
  let best = -1, bd = 1e9;
  for (let dz = -max; dz <= max; dz++) for (let dx = -max; dx <= max; dx++) { const k = cell(x + dx, z + dz), d = dx * dx + dz * dz; if (open(k) && d < bd) { bd = d; best = k; } }
  return best;
}
const step = (a: number, b: number) => open(b) && Math.abs(surf[a] - surf[b]) < 0.6;
function clear(ax: number, az: number, bx: number, bz: number) {
  const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.4);
  let last = cell(ax, az);
  for (let i = 1; i <= n; i++) { const k = cell(ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n); if (!step(last, k) || (near[k] && i < n && i > 1)) return false; last = k; }
  return true;
}

// Costs must be 64-bit: rounding them made a cell look cheaper than itself and the search never ended.
const g = new Float64Array(W * H), from = new Int32Array(W * H), seen = new Int32Array(W * H), closed = new Int32Array(W * H); let stamp = 0;
/** A* with a small detour cost near walls, then straightened. Null when there is no way there. */
export function findPath(x0: number, z0: number, x1: number, z1: number): [number, number][] | null {
  const s = nearestOpen(x0, z0), e = nearestOpen(x1, z1);
  if (s < 0 || e < 0) return null;
  stamp++;
  const heap: [number, number][] = [[0, s]]; g[s] = 0; from[s] = -1; seen[s] = stamp;
  const ex = cx(e), ez = cz(e); let done = false;
  while (heap.length) {
    const [, c] = heap[0], tail = heap.pop()!;
    if (heap.length) { heap[0] = tail; let i = 0; for (;;) { const l = i * 2 + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[i], heap[m]] = [heap[m], heap[i]]; i = m; } }
    if (c === e) { done = true; break; }
    if (closed[c] === stamp) continue;
    closed[c] = stamp;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const n = cell(cx(c) + dx, cz(c) + dz);
      if (n < 0 || closed[n] === stamp || !step(c, n) || (dx && dz && (!step(c, c + dx) || !step(c, c + dz * W)))) continue;
      const cost = g[c] + (dx && dz ? 1.414 : 1) + near[n] * 1.6;
      if (seen[n] === stamp && cost >= g[n]) continue;
      seen[n] = stamp; g[n] = cost; from[n] = c;
      heap.push([cost + Math.hypot(cx(n) - ex, cz(n) - ez), n]);
      let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[i], heap[p]] = [heap[p], heap[i]]; i = p; }
    }
  }
  if (!done) return null;
  const raw: [number, number][] = [];
  for (let c = e; c >= 0; c = from[c]) raw.push([cx(c), cz(c)]);
  raw.reverse();
  if (open(cell(x1, z1))) raw.push([x1, z1]);
  const out: [number, number][] = []; let ax = x0, az = z0, i = 0;
  while (i < raw.length) { let j = Math.min(raw.length - 1, i + 14); while (j > i && !clear(ax, az, raw[j][0], raw[j][1])) j--; out.push(raw[j]); [ax, az] = raw[j]; i = j + 1; }
  return out;
}
