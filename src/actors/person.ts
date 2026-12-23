import * as THREE from 'three';
import { Model, P, damp, seeded } from '../core/model';

const PI = Math.PI;
/** Joint targets. Arms and legs use "forward/up is positive" so poses read naturally. */
const REST = {
  y: 0, lean: 0, roll: 0, twist: 0, tilt: 0, hx: 0, hy: 0, hz: 0,
  lx: 0, lz: 0.12, le: 0.15, rx: 0, rz: 0.12, re: 0.15, Lx: 0, Lz: 0.03, Lk: 0, Rx: 0, Rz: 0.03, Rk: 0, mouth: 0
};
type Pose = Partial<typeof REST>;
export type Anim = 'idle' | 'carry' | 'ola' | 'wave' | 'throw' | 'windup' | 'kick' | 'sit' | 'fall' | 'lie' | 'sweep' | 'water' | 'read' | 'fish' | 'guitar' | 'dance' | 'tray'
  | 'startle' | 'shrug' | 'reach' | 'grabby' | 'drag' | 'cheer' | 'call' | 'cook' | 'sneak' | 'swim' | 'hang' | 'laugh' | 'knit' | 'cold';

const ANIM: Record<Anim, (t: number) => Pose> = {
  idle: t => ({ y: Math.sin(t * 2) * 0.006, lz: 0.12 + Math.sin(t * 2) * 0.02, rz: 0.12 + Math.sin(t * 2) * 0.02, hy: Math.sin(t * 0.7) * 0.18, hz: Math.sin(t * 0.9) * 0.04 }),
  carry: () => ({ lx: 1.15, rx: 1.15, lz: -0.12, rz: -0.12, le: 0.45, re: 0.45, lean: -0.05 }),
  ola: t => ({ lx: 2.2, rx: 2.2, lz: 0.75, rz: 0.75, le: 0.15, re: 0.15, lean: -0.2, hx: -0.28, y: Math.abs(Math.sin(t * 14)) * 0.05, mouth: 1 }),
  wave: t => ({ rx: 2.5, rz: 0.55 + Math.sin(t * 11) * 0.35, re: 0.3, lx: 0.1, hz: 0.12, mouth: 0.6 }),
  throw: () => ({ rx: 0.7, lx: 0.5, re: 0.05, le: 0.1, lean: 0.35, twist: 0.3 }),
  windup: t => ({ rx: 2.9, lx: 2.9, re: 0.9, le: 0.9, lean: -0.22 + Math.sin(t * 30) * 0.012, mouth: 0.25 }),
  kick: () => ({ Rx: 1.25, Rk: 0.1, Lx: -0.1, lean: -0.3, lz: 0.8, rz: 0.8 }),
  sit: t => ({ y: -1, Lx: 1.5, Rx: 1.5, Lk: 1.45, Rk: 1.45, lx: 0.5, rx: 0.5, le: 0.6, re: 0.6, hy: Math.sin(t * 0.6) * 0.2 }),
  fall: t => ({ y: -2, Lx: 1.45, Rx: 1.45, Lz: 0.35, Rz: 0.35, lean: -0.3, lx: -0.6, rx: -0.6, lz: 0.4, rz: 0.4, hx: -0.1, hz: Math.sin(t * 9) * 0.1, mouth: 0.8 }),
  lie: t => ({ tilt: -PI / 2, lx: 2.6, rx: 2.6, lz: 0.5, rz: 0.5, le: 1.7, re: 1.7, Lx: 0.12, Rx: 0.35, Rk: 0.5 + Math.sin(t * 1.5) * 0.15 }),
  sweep: t => ({ lx: 0.9 + Math.sin(t * 4) * 0.25, rx: 0.7 + Math.sin(t * 4) * 0.25, lz: -0.25, rz: -0.1, le: 0.5, re: 0.7, lean: 0.18, twist: Math.sin(t * 4) * 0.32, hx: 0.25 }),
  water: t => ({ rx: 1.05 + Math.sin(t * 2) * 0.08, lx: 0.9, lz: -0.25, le: 0.4, re: 0.15, lean: 0.14, hx: 0.3, twist: Math.sin(t * 1.1) * 0.3 }),
  read: t => ({ y: -1, Lx: 1.5, Rx: 1.5, Lk: 1.45, Rk: 1.45, lx: 1.05, rx: 1.05, lz: -0.1, rz: -0.1, le: 0.85, re: 0.85, hx: 0.28, hy: Math.sin(t * 1.3) * 0.12 }),
  fish: t => ({ rx: 0.95 + Math.sin(t * 1.2) * 0.05, lx: 0.85, lz: -0.3, re: 0.45, le: 0.6, lean: 0.08, hx: 0.22 }),
  guitar: t => ({ y: -1, Lx: 1.5, Rx: 1.5, Lk: 1.45, Rk: 1.45, rx: 0.6 + Math.sin(t * 9) * 0.1, re: 1.25, rz: 0.2, lx: 0.8, lz: 0.5, le: 1.4, hz: Math.sin(t * 2.4) * 0.12, hx: 0.12, lean: Math.sin(t * 2.4) * 0.05 }),
  dance: t => { const s = Math.sin(t * 8.6), c = Math.abs(s); return { y: c * 0.06, roll: s * 0.09, twist: s * 0.3, lx: 2.35 + s * 0.35, rx: 2.35 - s * 0.35, lz: 0.5, rz: 0.5, le: 0.35, re: 0.35, Lx: s > 0 ? s * 0.6 : 0, Lk: s > 0 ? s * 0.9 : 0, Rx: s < 0 ? -s * 0.6 : 0, Rk: s < 0 ? -s * 0.9 : 0, hz: s * 0.14, mouth: 0.5 }; },
  tray: () => ({ rx: 1.2, re: 1.2, rz: 0.25, lx: -0.25, le: 0.5, lean: -0.04 }),
  startle: t => ({ y: 0.13, lx: 1.7, rx: 1.7, lz: 0.9, rz: 0.9, le: 0.8, re: 0.8, hx: -0.22, lean: -0.18 + Math.sin(t * 40) * 0.03, Lz: 0.25, Rz: 0.25, mouth: 1 }),
  shrug: () => ({ lx: 0.6, rx: 0.6, lz: 0.65, rz: 0.65, le: 1.2, re: 1.2, hz: 0.2, y: 0.015 }),
  reach: () => ({ lean: 0.85, lx: 1.4, rx: 1.4, le: 0.05, re: 0.05, Lk: 0.5, Rk: 0.5, Lx: 0.35, Rx: 0.35, y: -0.07, hx: -0.2 }),
  grabby: t => ({ lx: 1.5 + Math.sin(t * 13) * 0.16, rx: 1.5 - Math.sin(t * 13) * 0.16, lz: 0.04, rz: 0.04, le: 0.1, re: 0.1, lean: 0.16, mouth: 0.7 }),
  drag: () => ({ lx: 0.85, rx: 0.85, le: 0.1, re: 0.1, lz: -0.05, rz: -0.05, lean: -0.3 }),
  cheer: t => ({ lx: 2.9, rx: 2.9, lz: 0.4, rz: 0.4, y: Math.abs(Math.sin(t * 9)) * 0.14, hx: -0.18, mouth: 1 }),
  call: t => ({ rx: 2.1, re: 1.6, rz: 0.1, lx: 0.2, lz: 0.6, le: 1.5, lean: 0.04, hx: -0.1, mouth: 0.5 + Math.sin(t * 9) * 0.5 }),
  cook: t => ({ rx: 1 + Math.sin(t * 6) * 0.15, re: 0.5, lx: 0.2, lz: 0.55, le: 1.5, lean: 0.1, hx: 0.25 }),
  sneak: t => ({ lean: 0.42, lx: 1.2, rx: 1.2, le: 1.5, re: 1.5, lz: 0.1, rz: 0.1, hy: Math.sin(t * 2.6) * 0.65, hx: -0.2, y: -0.03 }),
  swim: t => ({ lx: 1.6 + Math.sin(t * 7) * 1.2, rx: 1.6 - Math.sin(t * 7) * 1.2, lz: 0.3, rz: 0.3, lean: 0.3, hx: -0.3, mouth: 0.5 }),
  hang: t => ({ lx: 2.7, rx: 2.7, lz: 0.25 + Math.sin(t * 2) * 0.2, rz: 0.25 + Math.sin(t * 2) * 0.2, hx: -0.3 }),
  laugh: t => ({ lx: 0.75, rx: 0.75, lz: 0.35, rz: 0.35, le: 1.5, re: 1.5, lean: -0.14 + Math.sin(t * 16) * 0.05, hx: -0.15, y: Math.abs(Math.sin(t * 16)) * 0.025, mouth: 1 }),
  knit: t => ({ y: -1, Lx: 1.5, Rx: 1.5, Lk: 1.45, Rk: 1.45, lx: 0.75 + Math.sin(t * 8) * 0.07, rx: 0.75 - Math.sin(t * 8) * 0.07, le: 1.1, re: 1.1, lz: -0.2, rz: -0.2, hx: 0.3 }),
  cold: t => ({ lx: 0.7, rx: 0.7, le: 1.9, re: 1.9, lz: -0.25, rz: -0.25, hz: Math.sin(t * 34) * 0.05, y: Math.sin(t * 34) * 0.006 })
};

export interface Look {
  h: number; skin: number; top: number; legs: number; shoes: number; leg?: number; torso?: number; w?: number; head?: number; belly?: number;
  sleeves?: 'short' | 'long'; nose?: number; hat?: number;
  /** Extra detail drawn onto a part, in that part's own space. */
  onHead?: (m: Model, r: number) => void; onBody?: (m: Model, h: number, w: number) => void; onLeg?: (m: Model, len: number, side: 1 | -1) => void; onShin?: (m: Model, len: number, side: 1 | -1) => void; onHand?: (m: Model, len: number, side: 1 | -1) => void;
  face?: 'kid' | 'grin' | 'plain'; fur?: boolean;
}

export class Rig {
  readonly root = new THREE.Group(); readonly inner = new THREE.Group(); readonly body = new THREE.Group(); readonly head = new THREE.Group();
  readonly hold = new THREE.Object3D(); readonly hatSpot = new THREE.Object3D();
  private arms: THREE.Group[] = []; private fore: THREE.Group[] = []; private legs: THREE.Group[] = []; private shins: THREE.Group[] = []; private mouth: THREE.Mesh;
  private cur = { ...REST }; readonly legLen: number; readonly height: number; private phase = 0; private t = Math.random() * 9;
  anim: Anim = 'idle'; speed = 0; air = false;
  /** Extra head turn so people look at what interests them. */
  look = { yaw: 0, pitch: 0 }; private lookNow = { yaw: 0, pitch: 0 };
  onStep: () => void = () => {};
  constructor(l: Look) {
    const L = l.h * (l.leg ?? 0.42), T = l.h * (l.torso ?? 0.32), W = l.h * (l.w ?? 0.13), R = l.h * (l.head ?? 0.115), A = l.h * 0.34, a = l.h * 0.031;
    this.legLen = L; this.height = l.h;
    this.root.add(this.inner); this.inner.add(this.body); this.body.position.y = L;
    const b = new Model(), waist = W * 0.86;
    b.cyl(W * 0.92, waist, T * 0.86, l.top, 0, T * 0.47, 0, 0, 0, 0, 14).ball(W * 0.93, l.top, 0, T * 0.86, 0, 1, 0.55, 0.85).ball(waist, l.legs, 0, T * 0.04, 0, 1, 0.62, 0.9);
    if (l.belly) b.ball(W * (0.9 + l.belly), l.top, 0, T * 0.34, W * 0.18, 1, 0.9, 1);
    b.cyl(R * 0.34, R * 0.4, R * 0.9, l.skin, 0, T * 1.02, 0);
    l.onBody?.(b, T, W);
    const bm = b.mesh(); bm.scale.z = l.belly ? 1 : 0.82; this.body.add(bm);
    this.head.position.y = T * 1.07; this.body.add(this.head);
    const h = new Model(), cy = R * 0.95;
    h.ball(R, l.skin, 0, cy, 0, 0.95, 1.06, 0.95);
    if (!l.fur) h.ball(R * 0.2, l.skin, R * 0.93, cy, 0, 0.5, 1, 1).ball(R * 0.2, l.skin, -R * 0.93, cy, 0, 0.5, 1, 1);
    const kid = l.face === 'kid' || l.face === 'grin';
    for (const s of [1, -1]) {
      h.ball(R * (kid ? 0.115 : 0.09), P.black, s * R * 0.36, cy + R * 0.12, R * (kid ? 0.86 : 0.86), 0.85, 1.25, 0.5);
      if (kid) h.ball(R * 0.035, 0xffffff, s * R * 0.36 + R * 0.04, cy + R * 0.19, R * 0.925).ball(R * 0.16, 0xe99a86, s * R * 0.56, cy - R * 0.2, R * 0.72, 1, 0.6, 0.35);
    }
    h.ball(R * (l.nose ?? 0.2), kid ? l.skin : darker(l.skin), 0, cy - R * 0.08, R * 0.96, 0.8, 0.9, 1);
    if (l.face === 'kid') h.torus(R * 0.24, R * 0.035, 0xa5493f, 0, cy - R * 0.26, R * 0.83, 0.25, 0, PI * 1.15, PI * 0.7);
    if (l.face === 'grin') h.slab([[-0.3, 0.05], [0.3, 0.05], [0.2, -0.14], [0, -0.2], [-0.2, -0.14]].map(p => [p[0] * R, p[1] * R] as [number, number]), R * 0.1, 0xffffff, 0, cy - R * 0.36, R * 0.84, 0.25).box(R * 0.62, R * 0.035, R * 0.06, 0xa5493f, 0, cy - R * 0.31, R * 0.89);
    l.onHead?.(h, R); this.head.add(h.mesh());
    this.mouth = new Model().ball(R * 0.25, 0x7a2f30, 0, 0, 0, 1, 1, 0.45).ball(R * 0.13, 0xd9716b, 0, -R * 0.1, R * 0.05, 1, 0.6, 0.5).mesh();
    this.mouth.position.set(0, cy - R * 0.46, R * 0.8); this.mouth.scale.setScalar(0.001); this.mouth.castShadow = false; this.head.add(this.mouth);
    this.hatSpot.position.y = cy + R * 0.72 + (l.hat ?? 0); this.head.add(this.hatSpot);
    for (const s of [1, -1] as const) {
      const arm = new THREE.Group(), fore = new THREE.Group(), leg = new THREE.Group(), shin = new THREE.Group(), sl = l.sleeves ?? 'long', u = A * 0.46, th = L * 0.5;
      arm.position.set(s * W * 0.98, T * 0.86, 0); fore.position.y = -u;
      arm.add(new Model().cap(a * 1.12, u * 0.8, sl === 'short' ? l.skin : l.top, 0, -u / 2, 0).cyl(a * 1.25, a * 1.55, u * 0.65, l.top, 0, -u * 0.27, 0).ball(a * 1.3, l.top).mesh());
      const f = new Model().cap(a, u * 0.8, sl === 'long' ? l.top : l.skin, 0, -u / 2, 0).ball(a * 1.45, l.fur ? l.top : l.skin, 0, -u * 1.08, 0, 0.85, 1.1, 1).cap(a * 0.42, a * 0.9, l.fur ? l.top : l.skin, -s * a * 0.3, -u * 1.05, a * 1.2, 0.5);
      l.onHand?.(f, u, s); fore.add(f.mesh()); arm.add(fore); this.body.add(arm); this.arms.push(arm); this.fore.push(fore);
      leg.position.set(s * W * 0.48, 0, 0); shin.position.y = -th;
      const lm = new Model().cap(a * 1.42, th * 0.86, l.legs, 0, -th / 2, 0); l.onLeg?.(lm, th, s); leg.add(lm.mesh());
      const sm = new Model().cap(a * 1.2, th * 0.72, l.legs, 0, -th * 0.45, 0); l.onShin?.(sm, th, s);
      sm.ball(a * 1.7, l.shoes, 0, -th + a * 1.2, a * 1.1, 0.95, 0.72, 1.65).box(a * 3, a * 0.55, a * 5.2, kid ? P.white : darker(l.shoes), 0, -th + a * 0.28, a * 1.05); shin.add(sm.mesh());
      leg.add(shin); this.body.add(leg); this.legs.push(leg); this.shins.push(shin);
    }
    this.hold.position.set(0, T * 0.52, A * 0.92); this.body.add(this.hold);
    this.root.traverse(o => { if (o instanceof THREE.Mesh && o !== this.mouth) o.castShadow = true; });
  }
  update(dt: number) {
    this.t += dt;
    const t = this.t, p: typeof REST = { ...REST, ...ANIM[this.anim](t) }, L = this.legLen, v = this.speed;
    if (v > 0.25 && p.y > -0.9 && !p.tilt) {
      const before = this.phase, run = Math.min(1, v / 5), amp = 0.35 + run * 0.6;
      this.phase += (dt * v * 2.1) / (L * (0.75 + run * 0.75)) * 0.62;
      if (Math.floor(before / PI) !== Math.floor(this.phase / PI)) this.onStep();
      const s = Math.sin(this.phase), c = Math.cos(this.phase);
      p.Lx = s * amp; p.Rx = -s * amp; p.Lk = Math.max(0, c) * (0.45 + run * 0.95); p.Rk = Math.max(0, -c) * (0.45 + run * 0.95);
      p.y += Math.abs(c) * 0.035 * (0.5 + run) * (L / 0.5) - 0.01; p.roll += s * 0.045; p.twist += -s * 0.1; p.lean += run * 0.17;
      if (this.anim === 'idle' || this.anim === 'sneak') { const k = this.anim === 'idle' ? 1 : 0.2; p.lx += -s * amp * 0.95 * k; p.rx += s * amp * 0.95 * k; p.le += (0.25 + run * 0.9) * k; p.re += (0.25 + run * 0.9) * k; p.hy *= 0.2; }
    }
    if (this.air && this.anim === 'idle') { p.Lx = 0.75; p.Lk = 1.1; p.Rx = -0.25; p.Rk = 0.6; p.lz = 0.95; p.rz = 0.95; p.lx = 0.5; p.rx = 0.5; }
    const c = this.cur, k = this.anim === 'startle' || this.anim === 'kick' || this.anim === 'throw' || this.anim === 'ola' ? 26 : 14;
    for (const j in c) c[j as keyof Pose] = damp(c[j as keyof Pose], p[j as keyof Pose]!, k, dt);
    // y of -1 sits on a chair, -2 sits on the floor.
    const drop = c.y < -0.2 ? (c.y <= -1 ? -(L * 0.42) * (2 + c.y) - (L * 0.84) * (-1 - c.y) : L * 0.42 * c.y) : c.y;
    this.inner.rotation.x = c.tilt; this.inner.position.y = c.tilt < 0 ? -c.tilt * this.height * 0.07 : 0; this.inner.position.z = c.tilt < 0 ? -c.tilt * this.height * 0.3 : 0;
    this.body.position.y = L + drop; this.body.rotation.set(c.lean, c.twist, c.roll);
    this.lookNow.yaw = damp(this.lookNow.yaw, this.look.yaw, 9, dt); this.lookNow.pitch = damp(this.lookNow.pitch, this.look.pitch, 9, dt);
    this.head.rotation.set(c.hx - c.lean * 0.6 + this.lookNow.pitch, c.hy + this.lookNow.yaw - c.twist * 0.7, c.hz);
    this.arms[0].rotation.set(-c.lx, 0, c.lz); this.arms[1].rotation.set(-c.rx, 0, -c.rz); this.fore[0].rotation.x = -c.le; this.fore[1].rotation.x = -c.re;
    this.legs[0].rotation.set(-c.Lx - c.lean * 0.9, 0, c.Lz); this.legs[1].rotation.set(-c.Rx - c.lean * 0.9, 0, -c.Rz); this.shins[0].rotation.x = c.Lk; this.shins[1].rotation.x = c.Rk;
    const mo = Math.max(0.001, c.mouth); this.mouth.scale.set(0.5 + mo * 0.5, mo, mo);
    this.mouth.visible = c.mouth > 0.06;
  }
}
const col = new THREE.Color();
const darker = (c: number, k = 0.88) => col.set(c).multiplyScalar(k).getHex();

// ---------- looks ----------
const curls = (m: Model, r: number, cs: number[], spots: [number, number, number, number][]) => spots.forEach((s, i) => m.blob(r * s[3], cs[i % cs.length], r * s[0], r * s[1], r * s[2]));
const beard = (m: Model, r: number, c: number, long = 0) => m.ball(r * 0.78, c, 0, r * (0.42 - long * 0.3), r * 0.3, 1, 0.7 + long, 0.85).box(r * 0.62, r * 0.13, r * 0.14, c, 0, r * 0.67, r * 0.92);
const glasses = (m: Model, r: number, c: number = P.dark) => { for (const s of [1, -1]) m.torus(r * 0.2, r * 0.035, c, s * r * 0.36, r * 1.07, r * 0.96); m.box(r * 0.3, r * 0.05, r * 0.05, c, 0, r * 1.07, r * 0.99); };
const shortHair = (m: Model, r: number, c: number) => m.add(new THREE.SphereGeometry(r * 1.05, 14, 8, 0, PI * 2, 0, PI * 0.52), c, 0, r * 1.02, -r * 0.06, -0.35);
const bun = (m: Model, r: number, c: number) => shortHair(m, r, c).ball(r * 0.42, c, 0, r * 1.85, -r * 0.5);
const skirt = (m: Model, top: number, bottom: number, len: number, c: number, seg = 12) => m.add(new THREE.CylinderGeometry(top, bottom, len, seg).toNonIndexed(), c, 0, -len * 0.42, 0);

export const LOOKS = {
  /** Honey curls, star headband, navy star dress, pink watch, white tights, leopard high-tops. */
  gaia: { h: 1.24, skin: 0xe6ae86, top: 0x34335a, legs: 0xf2ede6, shoes: 0xcd9f52, head: 0.165, torso: 0.27, leg: 0.38, w: 0.115, nose: 0.12, face: 'kid', hat: -0.02,
    onHead: (m, r) => {
      const cs = [0xbe8a48, 0xd3a05a, 0xa9773a, 0xdcae6a];
      m.add(new THREE.SphereGeometry(r * 1.08, 16, 9, 0, PI * 2, 0, PI * 0.5), cs[0], 0, r * 1.0, -r * 0.08, -0.32);
      const s: [number, number, number, number][] = [];
      for (let i = 0; i < 9; i++) { const a = PI * 0.12 + (i / 8) * PI * 0.76, x = Math.cos(a), z = -Math.sin(a); for (let k = 0; k < 4; k++) s.push([x * (0.92 + k * 0.1), 1.25 - k * 0.42 + (i % 2) * 0.14, z * (0.8 + k * 0.07) + 0.1, 0.34 - k * 0.025]); }
      for (let i = 0; i < 9; i++) { const a = i * 2.4; s.push([Math.cos(a) * 0.36, 2.02 + (i % 3) * 0.13, Math.sin(a) * 0.3 - 0.42, 0.33]); }
      curls(m, r, cs, s);
      m.torus(r * 1.02, r * 0.085, 0x26242f, 0, r * 1.12, r * 0.02, -0.12, 0, 0, PI).star(r * 0.34, r * 0.12, P.yellow, r * 0.62, r * 1.78, r * 0.5, -0.35, 0.45, 0.2);
    },
    onBody: (m, h, w) => {
      skirt(m, w * 0.95, w * 1.85, h * 0.5, 0x34335a, 13);
      const r = seeded(4); for (let i = 0; i < 22; i++) { const a = r() * 6.3, y = h * (0.2 + r() * 0.62); m.ball(0.0085, P.lemon, Math.sin(a) * w * 0.94, y, Math.cos(a) * w * 0.94); }
      for (let i = 0; i < 16; i++) { const a = r() * 6.3, u = r(); m.ball(0.0085, P.lemon, Math.sin(a) * w * (1.05 + u * 0.8), -h * u * 0.42, Math.cos(a) * w * (1.05 + u * 0.8)); }
    },
    onLeg: (m, l, s) => { if (s < 0) m.ball(0.022, P.white, 0.016, -l * 0.86, 0.055, 1.3, 0.9, 0.5).ball(0.022, P.white, -0.022, -l * 0.86, 0.055, 1.3, 0.9, 0.5); },
    onShin: (m, l) => { m.cyl(0.055, 0.058, l * 0.42, 0xcd9f52, 0, -l * 0.72, 0); for (let i = 0; i < 12; i++) { const a = i * 2.4; m.ball(0.012, 0x4a3424, Math.sin(a) * 0.054, -l * (0.56 + (i % 4) * 0.1), Math.cos(a) * 0.054); } },
    onHand: (m, l, s) => { if (s < 0) m.cyl(0.049, 0.049, 0.035, 0xec5ea6, 0, -l * 0.78, 0).box(0.03, 0.045, 0.05, 0xec5ea6, -0.045, -l * 0.78, 0); }
  },
  /** Pale blond fringe, wave tee, red and white striped shorts, turquoise trainers. */
  elian: { h: 1.12, skin: 0xeab891, top: 0x4a4852, legs: 0xeab891, shoes: 0x35b5ab, head: 0.178, torso: 0.27, leg: 0.36, w: 0.122, sleeves: 'short', nose: 0.12, face: 'grin', hat: -0.02,
    onHead: (m, r) => {
      const cs = [0xe9cd84, 0xf3dd9f, 0xd9b767];
      m.add(new THREE.SphereGeometry(r * 1.1, 16, 9, 0, PI * 2, 0, PI * 0.5), cs[0], 0, r * 1.0, -r * 0.08, -0.25);
      const s: [number, number, number, number][] = [];
      for (let i = 0; i < 10; i++) { const a = -0.12 + (i / 9) * (PI + 0.24), x = Math.cos(a), z = -Math.sin(a); for (let k = 0; k < 4; k++) s.push([x * (0.98 + (k === 3 ? 0.1 : 0)), 1.3 - k * 0.4, z * 0.88 + 0.08, 0.31 - k * 0.03]); }
      for (let i = 0; i < 7; i++) { const u = i / 6 - 0.5; s.push([u * 1.35 + Math.sign(u) * 0.08, 1.5 - Math.abs(u) * 0.32, 0.86 - Math.abs(u) * 0.42, 0.21]); }
      curls(m, r, cs, s);
    },
    onBody: (m, h, w) => {
      for (let i = 0; i < 3; i++) m.torus(w * 0.17, w * 0.05, 0x46c4b8, (i - 1) * w * 0.34, h * 0.58, w * 0.97, 0, (i - 1) * 0.35, 0, PI);
      m.cyl(w * 0.92, w, h * 0.16, P.red, 0, h * 0.02, 0);
    },
    onLeg: (m, l) => { for (let i = 0; i < 10; i++) m.add(new THREE.CylinderGeometry(0.066, 0.08, l * 0.95, 2, 1, false, (i / 10) * PI * 2, PI / 5), i % 2 ? P.red : P.white, 0, -l * 0.42, 0); },
    onShin: (m, l) => m.cyl(0.043, 0.043, l * 0.2, P.white, 0, -l * 0.7, 0)
  },
  abuela: { h: 1.52, skin: P.skin, top: 0x8f7bb0, legs: 0xd8b89f, shoes: P.dark, head: 0.13, w: 0.15, belly: 0.12, leg: 0.36,
    onHead: (m, r) => { bun(m, r, 0xdcd8d2); glasses(m, r); }, onBody: (m, h, w) => { skirt(m, w * 1, w * 1.55, h * 1.05, 0x8f7bb0).add(new THREE.CylinderGeometry(w * 1.06, w * 1.6, h * 1, 8, 1, true, -0.75, 1.5), P.white, 0, -h * 0.4, 0.012).box(w * 1.1, h * 0.5, 0.03, P.white, 0, h * 0.42, w * 1.08); } },
  paco: { h: 1.72, skin: P.skinTan, top: P.white, legs: 0x5d5a57, shoes: P.woodDark, belly: 0.35, w: 0.15, sleeves: 'short', nose: 0.27,
    onHead: (m, r) => { shortHair(m, r, P.dark); m.cap(r * 0.12, r * 0.6, P.dark, 0, r * 0.68, r * 0.93, 0, 0, PI / 2); }, onBody: (m, h, w) => m.ball(w * 1.29, P.green, 0, h * 0.32, w * 0.2, 0.86, 0.95, 1.02).box(w * 1.1, h * 0.35, 0.05, P.green, 0, h * 0.68, w * 0.93) },
  luis: { h: 1.86, skin: P.skin, top: P.white, legs: P.dark, shoes: P.black, w: 0.108, nose: 0.3,
    onHead: (m, r) => shortHair(m, r, 0x4a3327), onBody: (m, h, w) => m.cyl(w * 0.97, w * 0.93, h * 0.62, 0x9c3d38, 0, h * 0.42, 0).box(w * 0.5, h * 0.62, 0.03, P.white, 0, h * 0.44, w * 0.95).box(w * 0.42, w * 0.17, 0.05, P.black, 0, h * 0.86, w * 0.86) },
  ramon: { h: 1.66, skin: P.skinPale, top: 0x7e8f64, legs: 0x8b7860, shoes: P.woodDark, w: 0.13, belly: 0.14, nose: 0.32,
    onHead: (m, r) => { m.torus(r * 0.85, r * 0.22, 0xe6e2da, 0, r * 0.98, -r * 0.18, PI / 2 - 0.2); glasses(m, r); m.cap(r * 0.12, r * 0.5, 0xe6e2da, 0, r * 0.68, r * 0.93, 0, 0, PI / 2); } },
  manolo: { h: 1.74, skin: P.skinTan, top: P.white, legs: 0x3f6d8c, shoes: P.yellow, w: 0.128, belly: 0.1, nose: 0.25,
    onHead: (m, r) => { shortHair(m, r, 0x8f8b86); beard(m, r, 0xa09b94); }, onBody: (m, h, w) => { for (let i = 0; i < 5; i++) m.cyl(w * 1.06, w * 1.06, h * 0.075, P.blue, 0, h * (0.14 + i * 0.15), w * 0.03); } },
  olga: { h: 1.7, skin: 0xe89a83, top: P.teal, legs: 0xe89a83, shoes: P.pink, w: 0.12, sleeves: 'short',
    onHead: (m, r) => { shortHair(m, r, 0xe5c46f).ball(r * 0.4, 0xe5c46f, 0, r * 0.85, -r * 0.95, 0.8, 1.5, 0.7); m.box(r * 1.5, r * 0.3, r * 0.12, P.black, 0, r * 1.07, r * 0.96); }, onBody: (m, h, w) => skirt(m, w * 0.95, w * 1.35, h * 0.55, P.yellow) },
  lucia: { h: 1.66, skin: P.skinDark, top: 0x3f73a8, legs: P.blueDark, shoes: P.dark, w: 0.116, sleeves: 'short',
    onHead: (m, r) => { shortHair(m, r, P.black).ball(r * 0.35, P.black, 0, r * 0.7, -r * 1, 0.8, 1.7, 0.7); }, onBody: (m, h, w) => m.box(w * 0.55, h * 0.55, w * 1.5, P.yellow, -w * 1.15, h * 0.08, 0).box(0.03, h * 1.02, 0.04, P.yellow, 0, h * 0.52, w * 0.98, 0, 0, -0.85) },
  nina: { h: 1.62, skin: P.skin, top: P.pinkLight, legs: P.white, shoes: P.white, w: 0.118, sleeves: 'short',
    onHead: (m, r) => { bun(m, r, 0x93442f).box(r * 1.1, r * 0.4, r * 0.9, P.white, 0, r * 1.98, r * 0.12); }, onBody: (m, h, w) => m.box(w * 1.2, h * 0.9, 0.04, P.white, 0, h * 0.3, w * 0.95) },
  /** On holiday: red coat, but shorts and flip-flops. */
  santa: { h: 1.78, skin: P.skinPale, top: 0xc53b36, legs: P.skinPale, shoes: P.teal, w: 0.158, belly: 0.42, nose: 0.27, head: 0.122, hat: 0,
    onHead: (m, r) => { beard(m, r, 0xf7f4ee, 0.5).ball(r * 0.55, 0xf7f4ee, 0, r * 0.05, r * 0.5, 1, 1.1, 0.7); m.torus(r * 0.9, r * 0.2, 0xf7f4ee, 0, r * 1.05, -r * 0.2, PI / 2 - 0.2); },
    onBody: (m, h, w) => { m.torus(w * 1.2, 0.045, P.black, 0, h * 0.24, w * 0.14, PI / 2).box(0.12, 0.1, 0.05, P.yellow, 0, h * 0.24, w * 1.38).box(0.09, h * 0.7, 0.06, 0xf7f4ee, 0, h * 0.55, w * 1.28, -0.2); },
    onLeg: (m, l, s) => { m.cyl(0.1, 0.12, l * 0.95, P.yellow, 0, -l * 0.42, 0); for (let i = 0; i < 5; i++) m.ball(0.022, P.red, s * 0.02 + Math.sin(i * 2) * 0.09, -l * (0.2 + i * 0.13), 0.1); } },
  /** Our own grump: a round purple ball of wool wearing half an orange peel. */
  refunfuno: { h: 1.18, skin: 0x7b5b9e, top: 0x6f5192, legs: 0x5f447f, shoes: 0x4b3567, fur: true, w: 0.26, torso: 0.42, leg: 0.2, head: 0.17, belly: 0.25, nose: 0.34, hat: 0.02,
    onHead: (m, r) => {
      for (let i = 0; i < 16; i++) { const a = i * 2.4; m.blob(r * 0.36, i % 2 ? 0x8a69ad : 0x6f5192, Math.cos(a) * r * 0.8, r * (0.55 + (i % 4) * 0.25), Math.sin(a) * r * 0.55 - r * 0.42); }
      for (const s of [1, -1]) m.box(r * 0.62, r * 0.2, r * 0.2, 0x33264a, s * r * 0.4, r * 1.42, r * 0.86, 0, 0, s * 0.35);
      m.torus(r * 0.3, r * 0.05, 0x33264a, 0, r * 0.3, r * 0.86, 0.1, 0, 0, PI).add(new THREE.SphereGeometry(r * 0.95, 14, 7, 0, PI * 2, 0, PI * 0.42), P.orange, 0, r * 1.22, -r * 0.05, -0.12).cyl(r * 0.03, r * 0.05, r * 0.25, P.greenDark, 0, r * 2.22, -r * 0.16).box(r * 0.4, r * 0.05, r * 0.2, P.green, r * 0.2, r * 2.25, -r * 0.16, 0, 0, 0.3);
    },
    onBody: (m, h, w) => { const r = seeded(9); for (let i = 0; i < 44; i++) { const a = r() * 6.3, y = r(); m.blob(w * (0.24 + r() * 0.12), i % 3 ? 0x7b5b9e : 0x8a69ad, Math.sin(a) * w * (1.02 - Math.abs(y - 0.4) * 0.5), h * y * 0.95, Math.cos(a) * w * (1.02 - Math.abs(y - 0.4) * 0.5)); } for (let i = 0; i < 12; i++) m.add(new THREE.TorusGeometry(w * 0.72, w * 0.15, 6, 4, PI / 6), i % 2 ? P.teal : P.yellow, 0, h * 0.99, 0, PI / 2, 0, (i / 12) * PI * 2); } }
} satisfies Record<string, Look>;
export type LookId = keyof typeof LOOKS;
