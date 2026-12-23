import * as THREE from 'three';
import { P, clamp, seeded, smooth } from '../core/model';
import { G, RAPIER, world } from '../core/physics';

/** The playable rectangle, in metres. +x is east, +z is south towards the sea and the camera. */
export const B = { x0: -69, x1: 69, z0: -45, z1: 43 };
export const SEA = -3.2;
export const POND = { x: 56, z: -26, rx: 7, rz: 5, y: -0.28 };
export const FOUNTAIN = { x: 0, z: -9, r: 2.3, y: 0.42 };
export const RAMPS: [number, number][] = [[-24, -17], [22, 29]];
export const HILL = { x: -30, z: -37, r: 13, h: 2.6 };

const beach = (z: number) => -2 - Math.max(0, z - 17) * 0.092;
export function heightAt(x: number, z: number): number {
  let h = 0;
  const hill = Math.hypot(x - HILL.x, (z - HILL.z) * 1.1) / HILL.r;
  h += HILL.h * (1 - smooth(0.3, 1, hill));
  h += 1.2 * (1 - smooth(0, 9, Math.hypot(x - 64, z + 38)));
  const pond = Math.hypot((x - POND.x) / POND.rx, (z - POND.z) / POND.rz);
  h -= 0.95 * (1 - smooth(0.55, 1.05, pond));
  if (z > 14.5) {
    const onBalcony = Math.hypot(x, z - 13) < 7;
    const ramp = RAMPS.some(([a, b]) => x >= a && x <= b);
    if (ramp) h = z < 26 ? THREE.MathUtils.lerp(0, beach(26), clamp((z - 14.5) / 11.5)) : beach(z);
    else if (!onBalcony) h = z < 15.5 ? THREE.MathUtils.lerp(0, beach(17), clamp(z - 14.5)) : beach(z);
  }
  return h;
}

/** Extra height the sea gets for a few seconds after a MEGA OLA. */
export const swell = { v: 0, t: 0 };
export const seaLevel = (x: number, t: number) => SEA + Math.sin(t * 0.8 + x * 0.05) * 0.05 + swell.v * (0.75 + 0.25 * Math.sin(x * 0.12 + t));
/** Surface height of any water at this spot, or null on dry land. */
export function waterAt(x: number, z: number, t: number): number | null {
  if (z > 17) return seaLevel(x, t);
  if (Math.hypot((x - POND.x) / POND.rx, (z - POND.z) / POND.rz) < 1) return POND.y;
  if (Math.hypot(x - FOUNTAIN.x, z - FOUNTAIN.z) < FOUNTAIN.r) return FOUNTAIN.y;
  return null;
}

const GX0 = -75, GX1 = 75, GZ0 = -50, GZ1 = 50, CELL = 0.5;

function paintGround(): THREE.CanvasTexture {
  const S = 26, c = document.createElement('canvas');
  c.width = (GX1 - GX0) * S; c.height = (GZ1 - GZ0) * S;
  const g = c.getContext('2d')!;
  g.scale(S, S); g.translate(-GX0, -GZ0);
  const css = (n: number) => '#' + n.toString(16).padStart(6, '0');
  const r = seeded(7);
  const fill = (col: number, f: () => void) => { g.fillStyle = css(col); g.beginPath(); f(); g.fill(); };
  const rr = (x: number, z: number, w: number, d: number, rad = 1) => g.roundRect(x, z, w, d, rad);
  /** Soft organic patch made of overlapping circles. */
  const patch = (col: number, x: number, z: number, rx: number, rz: number, n = 14) => fill(col, () => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, k = 0.62 + r() * 0.3;
      const cx = x + Math.cos(a) * rx * k * 0.7, cz = z + Math.sin(a) * rz * k * 0.7;
      g.moveTo(cx + rx * 0.45, cz); g.ellipse(cx, cz, rx * 0.45, rz * 0.45, 0, 0, 7);
    }
    g.moveTo(x + rx * 0.7, z); g.ellipse(x, z, rx * 0.7, rz * 0.7, 0, 0, 7);
  });

  g.fillStyle = css(0xa9b46c); g.fillRect(GX0, GZ0, 150, 100);
  for (let i = 0; i < 90; i++) patch(i % 2 ? 0xb3bd76 : 0x9fab63, GX0 + r() * 150, GZ0 + r() * 62, 2 + r() * 5, 1.5 + r() * 3, 9);
  // Beach.
  g.fillStyle = css(P.sand); g.fillRect(GX0, 14.6, 150, 40);
  for (let i = 0; i < 60; i++) patch(i % 2 ? 0xebdab2 : 0xdfca9b, GX0 + r() * 150, 18 + r() * 12, 2 + r() * 4, 0.7 + r() * 1.5, 8);
  fill(0xcdb584, () => { g.rect(GX0, 29.2, 150, 30); });
  // Lanes and streets.
  const lane = 0xdccdb0, laneDark = 0xcdbc9c;
  fill(lane, () => { rr(-40, -4.5, 84, 6.6, 2); rr(-36.5, -34, 5, 32, 2); rr(-33, 0, 4.5, 10, 1.5); rr(27, 0, 4.5, 10, 1.5); rr(-5, -2, 10, 12, 1); });
  fill(lane, () => { rr(15, -21, 26, 18, 2.5); rr(-29, -16, 16, 13, 2); rr(40, -12, 5, 13, 2); });
  for (let i = 0; i < 260; i++) {
    const x = -39 + r() * 80, z = -4.2 + r() * 6; fill(laneDark, () => rr(x, z, 0.5 + r() * 0.6, 0.35, 0.15));
  }
  for (let i = 0; i < 150; i++) { const x = 15.5 + r() * 24.5, z = -20.5 + r() * 16; fill(laneDark, () => rr(x, z, 0.5 + r() * 0.6, 0.35, 0.15)); }
  // Plaza: warm tiles in rings around the fountain.
  fill(0xe4d6bb, () => rr(-14, -26, 28, 30, 2));
  g.save(); g.beginPath(); rr(-13.5, -25.5, 27, 29, 1.7); g.clip();
  for (let k = 12; k > 0; k--) fill(k % 2 ? 0xd9a988 : 0xe7dac1, () => g.ellipse(FOUNTAIN.x, FOUNTAIN.z, k * 1.75, k * 1.75, 0, 0, 7));
  g.strokeStyle = 'rgba(120,80,60,.16)'; g.lineWidth = 0.05;
  for (let a = 0; a < 40; a++) { g.beginPath(); g.moveTo(0, -9); g.lineTo(Math.cos((a / 40) * 6.2832) * 26, -9 + Math.sin((a / 40) * 6.2832) * 26); g.stroke(); }
  g.restore();
  // Promenade with waves, because "ola" also means wave.
  fill(0xe9dfc9, () => g.rect(GX0, 7, 150, 7.7));
  fill(0xe9dfc9, () => g.ellipse(0, 13, 7.6, 7.6, 0, 0, 7));
  g.save(); g.beginPath(); g.rect(GX0, 7.3, 150, 7.1); g.clip();
  g.strokeStyle = css(0xc9b795); g.lineWidth = 0.42;
  for (let k = 0; k < 6; k++) { g.beginPath(); for (let x = GX0; x <= GX1; x += 0.25) g.lineTo(x, 7.6 + k * 1.35 + Math.sin(x * 0.9) * 0.42); g.stroke(); }
  g.restore();
  fill(0xc9b795, () => { g.arc(0, 13.6, 3.4, 0, 7); }); fill(0xe9dfc9, () => g.arc(0, 13.6, 2.9, 0, 7));
  g.save(); g.translate(0, 13.6); g.fillStyle = css(0xc8714e); g.beginPath();
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.2832, k = i % 2 ? 1 : 2.6; g.lineTo(Math.cos(a) * k, Math.sin(a) * k); } g.fill(); g.restore();
  // Home garden.
  fill(0x9db35f, () => rr(-62, -30, 24, 24, 1)); fill(0xdfcfb2, () => { rr(-60, -23.5, 16, 3.4, 0.6); rr(-45.2, -23, 2.6, 18, 0.8); });
  fill(0x8a6549, () => rr(-60.6, -17, 6.4, 7.4, 0.7)); fill(0x7a583f, () => { for (let i = 0; i < 4; i++) rr(-60.2, -16.5 + i * 1.75, 5.6, 0.95, 0.4); });
  // Camper pitch.
  patch(0xcdb887, -55, 1, 11, 5.4); patch(0xc2ab79, -52, 2, 4.6, 2.8);
  // Orchard.
  patch(0x93a557, HILL.x, HILL.z, 12, 8); fill(lane, () => g.ellipse(HILL.x, HILL.z - 1.5, 3.2, 2.4, 0, 0, 7));
  // Park.
  fill(0x9cb760, () => rr(43, -34, 27, 39, 3)); patch(0xe0cda0, 50, -16, 8.5, 5.4);
  patch(0xc7b98a, POND.x, POND.z, POND.rx * 1.35, POND.rz * 1.4, 18); fill(0x6f9b8c, () => g.ellipse(POND.x, POND.z, POND.rx * 0.95, POND.rz * 0.95, 0, 0, 7));
  for (let i = 0; i < 5; i++) fill(i % 2 ? 0x93b058 : 0xa6c069, () => g.rect(49.5 + i * 3.4, -9, 3.4, 10));
  g.strokeStyle = '#f3ecdd'; g.lineWidth = 0.16; g.strokeRect(49.5, -9, 17, 10); g.beginPath(); g.arc(49.5, -4, 2, -1.57, 1.57); g.stroke(); g.strokeRect(63, -7, 3.5, 6);
  // Flowers and tufts.
  for (let i = 0; i < 900; i++) {
    const x = GX0 + r() * 150, z = GZ0 + r() * 57;
    if ((x > -42 && x < 42 && z > -27) || z > 6.6) continue;
    if (i % 3) fill(i % 2 ? 0x8fa054 : 0xbcc782, () => { g.ellipse(x, z, 0.13, 0.05, r() * 3, 0, 7); });
    else fill([0xf6efe0, 0xeec35a, 0xd98aa8][i % 9 / 3 | 0], () => g.arc(x, z, 0.07, 0, 7));
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

export function buildTerrain(scene: THREE.Scene) {
  const nx = (GX1 - GX0) / CELL, nz = (GZ1 - GZ0) / CELL;
  const pos = new Float32Array((nx + 1) * (nz + 1) * 3), uv = new Float32Array((nx + 1) * (nz + 1) * 2), idx: number[] = [];
  const heights = new Float32Array((nx + 1) * (nz + 1));
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const k = j * (nx + 1) + i, x = GX0 + i * CELL, z = GZ0 + j * CELL, h = heightAt(x, z);
    pos.set([x, h, z], k * 3); uv.set([i / nx, 1 - j / nz], k * 2);
    heights[i * (nz + 1) + j] = h;
    if (i < nx && j < nz) idx.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: paintGround() }));
  ground.receiveShadow = true; scene.add(ground);
  world.createCollider(RAPIER.ColliderDesc.heightfield(nz, nx, heights, { x: GX1 - GX0, y: 1, z: GZ1 - GZ0 })
    .setTranslation((GX0 + GX1) / 2, 0, (GZ0 + GZ1) / 2).setFriction(0.9).setCollisionGroups(G.world));
  // Nobody and nothing leaves the village.
  for (const [x, z, w, d] of [[B.x0 - 1, 0, 2, 120], [B.x1 + 1, 0, 2, 120], [0, B.z0 - 1, 160, 2], [0, B.z1 + 1, 160, 2]] as const)
    world.createCollider(RAPIER.ColliderDesc.cuboid(w / 2, 15, d / 2).setTranslation(x, 8, z).setCollisionGroups(G.world));
}

/** Sea, foam line and ponds. Returns the per-frame update. */
export function buildWater(scene: THREE.Scene) {
  const seaGeo = new THREE.PlaneGeometry(260, 90, 90, 24).rotateX(-Math.PI / 2).translate(0, 0, 70);
  const sea = new THREE.Mesh(seaGeo, new THREE.MeshLambertMaterial({ color: P.sea, transparent: true, opacity: 0.86 }));
  sea.receiveShadow = true; scene.add(sea);
  const foamGeo = new THREE.PlaneGeometry(150, 1, 150, 1).rotateX(-Math.PI / 2);
  const foam = new THREE.Mesh(foamGeo, new THREE.MeshBasicMaterial({ color: 0xf6f4ea, transparent: true, opacity: 0.85 }));
  scene.add(foam);
  const flat = new THREE.MeshLambertMaterial({ color: 0x74b5ae, transparent: true, opacity: 0.85 });
  const pond = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), flat);
  pond.scale.set(POND.rx, 1, POND.rz); pond.position.set(POND.x, POND.y, POND.z); scene.add(pond);
  const basin = new THREE.Mesh(new THREE.CircleGeometry(FOUNTAIN.r, 32).rotateX(-Math.PI / 2), flat);
  basin.position.set(FOUNTAIN.x, FOUNTAIN.y, FOUNTAIN.z); scene.add(basin);
  const p = seaGeo.attributes.position, f = foamGeo.attributes.position;
  return (t: number) => {
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      p.setY(i, seaLevel(x, t) + (z > 34 ? Math.sin(z * 0.7 - t * 1.1 + Math.sin(x * 0.2)) * 0.05 : 0));
    }
    p.needsUpdate = true; seaGeo.computeVertexNormals();
    for (let i = 0; i <= 150; i++) {
      const x = -75 + i, y = seaLevel(x, t) , shore = 17 + (-2 - y) / 0.092 + Math.sin(x * 0.7 + t * 0.5) * 0.18;
      f.setXYZ(i, x, y + 0.03, shore - 0.1); f.setXYZ(i + 151, x, y + 0.03, shore + 0.32 + Math.sin(x * 1.3 - t * 0.7) * 0.16);
    }
    f.needsUpdate = true;
  };
}
