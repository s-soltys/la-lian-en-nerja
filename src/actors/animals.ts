import * as THREE from 'three';
import { MAT, Model, P, angDiff, clamp, damp, rand } from '../core/model';
import { audio } from '../core/audio';
import { STEP } from '../core/physics';
import { fx } from '../game/fx';
import type { Game } from '../game/game';
import type { Prop } from '../world/props';
import { findPath, walkable } from '../world/nav';
import { SLEIGH } from '../world/map';
import { POND, heightAt } from '../world/terrain';
import type { Player } from './player';

class Quad {
  root = new THREE.Group(); head = new THREE.Group(); tail = new THREE.Group(); legs: THREE.Mesh[] = []; private ph = 0; body = new THREE.Group(); mouth = new THREE.Object3D();
  constructor(o: { len: number; h: number; w: number; c: number; c2: number; head: (m: Model) => void; tail: (m: Model) => void; neck: [number, number] }) {
    const b = new Model().cap(o.w, o.len, o.c, 0, 0, 0, Math.PI / 2).ball(o.w * 1.05, o.c2, 0, -o.w * 0.12, o.len * 0.42, 0.95, 0.95, 0.9).cap(o.w * 0.55, o.neck[0] * 0.7, o.c, 0, o.neck[0] * 0.4, o.len * 0.62, 0.6);
    this.body.add(b.mesh()); this.body.position.y = o.h; const h = new Model(); o.head(h); this.head.add(h.mesh(), this.mouth); this.head.position.set(0, o.neck[0], o.len / 2 + o.neck[1]); this.mouth.position.set(0, -0.03, 0.26);
    const t = new Model(); o.tail(t); this.tail.add(t.mesh()); this.tail.position.set(0, o.w * 0.5, -o.len / 2 - o.w * 0.75); this.body.add(this.head, this.tail);
    const leg = new Model().cap(o.w * 0.3, o.h * 0.72, o.c, 0, -o.h * 0.5, 0).ball(o.w * 0.36, o.c2, 0, -o.h * 0.94, o.w * 0.12, 1, 0.7, 1.3).geo();
    for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const m = new THREE.Mesh(leg, MAT); m.castShadow = true; m.position.set(x * o.w * 0.55, 0, z * o.len * 0.5); this.body.add(m); this.legs.push(m); }
    this.root.add(this.body);
  }
  pose(dt: number, speed: number, wag: number) { this.ph += dt * speed * 4.2; const a = clamp(speed / 4, 0, 1) * 0.8; this.legs.forEach((l, i) => (l.rotation.x = Math.sin(this.ph + (i === 0 || i === 3 ? 0 : Math.PI)) * a)); this.tail.rotation.y = Math.sin(performance.now() / 60) * wag * 0.7; this.body.rotation.x = Math.sin(this.ph * 2) * a * 0.05; }
}

/** Churro fetches whatever the children throw and brings it back to them. */
export class Dog {
  pos = new THREE.Vector3(52, 0, -9); yaw = 0; private vel = new THREE.Vector2(); q: Quad; readonly isPlayer = false;
  private path: [number, number][] | null = null; private goal = ''; private repath = 0; prey: Prop | null = null; carrying: Prop | null = null; private to: Player | null = null; private rest = 2; private spot: [number, number] = [52, -9]; private giveUp = 0; private bark = 0; private hop = 0;
  constructor(private g: Game) {
    this.q = new Quad({ len: 0.42, h: 0.3, w: 0.145, c: 0xc99559, c2: 0xeedcbd, neck: [0.2, 0.12],
      head: m => m.ball(0.135, 0xc99559, 0, 0, 0, 1, 1, 1.05).ball(0.075, 0xeedcbd, 0, -0.035, 0.13, 1, 0.85, 1.2).ball(0.032, P.black, 0, 0, 0.21).ball(0.018, P.black, 0.055, 0.045, 0.115).ball(0.018, P.black, -0.055, 0.045, 0.115).ball(0.06, 0x9a6a38, 0.125, 0.02, -0.02, 0.45, 1.5, 0.9).ball(0.06, 0x9a6a38, -0.125, 0.02, -0.02, 0.45, 1.5, 0.9).torus(0.1, 0.022, P.red, 0, -0.11, -0.07, 1.2),
      tail: m => m.cap(0.032, 0.2, 0xeedcbd, 0, 0.1, -0.04, -0.4) }); g.scene.add(this.q.root);
  }
  hear(p: Player, d: number) { if (d < 9 && !this.prey && !this.carrying) { this.spot = [p.pos.x + rand(-1, 1), p.pos.z + rand(0.8, 1.4)]; this.rest = 5; this.bark = 0.35; } }
  private run(x: number, z: number, sp: number, near: number) {
    const d = Math.hypot(this.pos.x - x, this.pos.z - z); let wx = 0, wz = 0;
    if (d > near) {
      this.repath -= STEP; const key = `${Math.round(x)},${Math.round(z)}`;
      if (!this.path || key !== this.goal || this.repath < 0) { this.path = findPath(this.pos.x, this.pos.z, x, z); this.goal = key; this.repath = 1.2; }
      while (this.path && this.path.length > 1 && Math.hypot(this.pos.x - this.path[0][0], this.pos.z - this.path[0][1]) < 0.6) this.path.shift();
      if (this.path?.length) { const [tx, tz] = this.path[0], l = Math.hypot(tx - this.pos.x, tz - this.pos.z) || 1; wx = ((tx - this.pos.x) / l) * sp; wz = ((tz - this.pos.z) / l) * sp; if (l < 0.25) wx = wz = 0; }
    }
    this.vel.x = damp(this.vel.x, wx, 8, STEP); this.vel.y = damp(this.vel.y, wz, 8, STEP); return d <= near;
  }
  fixed() {
    const g = this.g; if (this.bark > 0 && (this.bark -= STEP) <= 0) { if (g.nearness(this.pos) > 0.15) audio.bark(); fx.say(this.q.head, 0.35, '¡Guau!', { life: 0.8, size: 0.85 }); this.hop = 0.25; }
    if (!this.carrying && !this.prey) {
      for (const p of g.village.props) if (p.touchedBy >= 0 && !p.holder && g.time - p.thrownAt < 0.7 && p.radius < 0.42 && p.def.kind === 'hold' && p.def.mass < 1.6 && !p.def.breaks && !p.def.gift && Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z) < 13) { this.prey = p; this.giveUp = 9; this.bark = 0.05; this.to = g.players[p.touchedBy as 0 | 1]; break; }
    }
    if (this.prey) {
      const p = this.prey; this.giveUp -= STEP; if (p.dead || p.holder || this.giveUp < 0) this.prey = null;
      else if ((this.run(p.pos.x, p.pos.z, 6, 0.5) || Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z) < 0.62) && p.pos.y - this.pos.y < 0.8) { p.take(this); this.carrying = p; this.prey = null; this.giveUp = 14; }
    } else if (this.carrying) {
      const p = this.carrying, t = this.to?.active ? this.to : g.players.find(q => q.active); this.giveUp -= STEP;
      if (p.holder !== this) this.carrying = null;
      else if (!t || this.giveUp < 0 || this.run(t.pos.x, t.pos.z, 5, 1.25)) { this.carrying = null; p.release(new THREE.Vector3(Math.sin(this.yaw) * 1.4, 1.6, Math.cos(this.yaw) * 1.4), 1); p.touchedBy = -1; this.bark = 0.25; this.rest = 4; this.spot = [this.pos.x, this.pos.z]; if (t) g.tasks.done('fetch', this.pos); }
      else { this.q.mouth.getWorldPosition(V); p.body.setNextKinematicTranslation(V); p.body.setNextKinematicRotation({ x: 0, y: Math.sin(this.yaw / 2), z: 0, w: Math.cos(this.yaw / 2) }); }
    } else if (this.run(...this.spot, this.rest > 4 ? 4.6 : 2, 0.5) || !this.path) { this.rest -= STEP; if (this.rest < 0) { this.rest = rand(2, 5); for (let i = 0; i < 8; i++) { const x = rand(43, 66), z = rand(-22, 4); if (walkable(x, z)) { this.spot = [x, z]; break; } } } }
    const s = this.vel.length(); this.pos.x += this.vel.x * STEP; this.pos.z += this.vel.y * STEP; this.pos.y = heightAt(this.pos.x, this.pos.z); if (this.pos.x > 44 && this.pos.x < 48 && this.pos.z > 17.8) this.pos.y = Math.max(this.pos.y, -2);
    if (s > 0.3) this.yaw += clamp(angDiff(this.yaw, Math.atan2(this.vel.x, this.vel.y)), -9 * STEP, 9 * STEP); this.hop = Math.max(0, this.hop - STEP);
  }
  frame(dt: number) { const r = this.q.root; r.position.lerp(V.set(this.pos.x, this.pos.y + Math.sin(this.hop * 12.5) * 0.18, this.pos.z), Math.min(1, dt * 30)); r.rotation.y = this.yaw; this.q.pose(dt, this.vel.length(), 1); r.updateMatrixWorld(true); }
}
const V = new THREE.Vector3();

/** Canela the reindeer, sunbathing beside the sleigh. */
export class Reindeer {
  q: Quad; private nod = 0; at = new THREE.Vector3(SLEIGH.x + 3.6, heightAt(SLEIGH.x + 3.6, SLEIGH.z), SLEIGH.z);
  constructor(private g: Game) {
    this.q = new Quad({ len: 0.85, h: 0.78, w: 0.26, c: 0x9c6b43, c2: 0xd9bd97, neck: [0.62, 0.3], tail: m => m.ball(0.09, 0xf3ecdd),
      head: m => { m.ball(0.17, 0x9c6b43, 0, 0, 0, 0.95, 1, 1.1).ball(0.115, 0xd9bd97, 0, -0.05, 0.2, 1, 0.85, 1.3).ball(0.045, P.dark, 0, -0.01, 0.35); m.box(0.32, 0.09, 0.04, P.black, 0, 0.06, 0.17).torus(0.2, 0.05, P.teal, 0, -0.24, -0.1, 1); for (const s of [1, -1]) m.ball(0.07, 0x9c6b43, s * 0.2, 0.08, -0.03, 1.5, 0.6, 0.5).cyl(0.02, 0.028, 0.42, 0xd6b98c, s * 0.15, 0.34, -0.03, 0, 0, -s * 0.4).cyl(0.016, 0.02, 0.22, 0xd6b98c, s * 0.3, 0.42, -0.03, 0, 0, -s * 1.2).cyl(0.016, 0.02, 0.2, 0xd6b98c, s * 0.16, 0.5, 0, 0, 0, s * 0.4); } });
    this.q.root.position.copy(this.at); this.q.root.rotation.y = -0.6; g.scene.add(this.q.root);
  }
  hear(d: number) { if (d < 7) { this.nod = 1.2; fx.say(this.q.head, 0.75, '🔔🔔', { life: 1 }); audio.chime(); } }
  frame(dt: number) { this.nod = Math.max(0, this.nod - dt); this.q.pose(dt, 0, 0.3); this.q.head.rotation.x = Math.sin(this.g.time * 0.8) * 0.12 + Math.sin(this.nod * 20) * 0.3 * Math.min(1, this.nod); }
}

/** Pigeons, gulls and ducks: peck about, then take off when somebody shouts or runs at them. */
export class Bird {
  private m = new THREE.Group(); private wings: THREE.Mesh[] = []; pos: THREE.Vector3; private home: THREE.Vector3; private yaw = rand(6.3); private wait = rand(3); private fly = 0; private v = new THREE.Vector3(); private hop: [number, number] | null = null; private t = rand(9); private land = new THREE.Vector3(); private from = new THREE.Vector3(); private gone = 1;
  constructor(private g: Game, readonly kind: 'pigeon' | 'gull' | 'duck', x: number, z: number) {
    const c = kind === 'pigeon' ? 0x8d93a0 : kind === 'gull' ? 0xf3efe6 : [0xf1ead9, 0x8a6b48][Math.floor(rand(2))], b = new Model().ball(0.11, c, 0, 0.13, 0, 0.85, 0.85, 1.4).ball(0.062, kind === 'pigeon' ? 0x5f7f78 : c, 0, 0.26, 0.13).cyl(0.004, 0.022, 0.07, P.orange, 0, 0.255, 0.205, Math.PI / 2).ball(0.01, P.black, 0.04, 0.28, 0.17).ball(0.01, P.black, -0.04, 0.28, 0.17).box(0.09, 0.02, 0.13, kind === 'gull' ? 0x9aa0a8 : c, 0, 0.15, -0.18, -0.2);
    if (kind === 'duck') b.torus(0.05, 0.014, P.white, 0, 0.215, 0.1, 1.2); else b.cyl(0.008, 0.008, 0.1, P.orange, 0.03, 0.04, 0).cyl(0.008, 0.008, 0.1, P.orange, -0.03, 0.04, 0); this.m.add(b.mesh());
    for (const s of [1, -1]) { const w = new Model().box(0.24, 0.018, 0.15, kind === 'gull' ? 0x9aa0a8 : c, s * 0.12, 0, 0).mesh(); w.position.set(s * 0.07, 0.17, 0); this.m.add(w); this.wings.push(w); }
    this.pos = new THREE.Vector3(x, kind === 'duck' ? POND.y : heightAt(x, z), z); this.home = this.pos.clone(); g.scene.add(this.m);
  }
  scare(x: number, z: number, r: number) {
    if (this.fly > 0) return; const dx = this.pos.x - x, dz = this.pos.z - z, d = Math.hypot(dx, dz); if (d > r) return;
    if (this.g.nearness(this.pos) > 0.2) { this.kind === 'duck' ? audio.quack() : audio.flap(); } const a = Math.atan2(dx, dz) + rand(-0.6, 0.6), k = this.kind === 'duck' ? 2 : rand(8, 13);
    this.gone = this.fly = this.kind === 'duck' ? 1.4 : rand(5, 8); this.from.copy(this.pos); this.v.set(Math.sin(a) * k, this.kind === 'duck' ? 0.6 : rand(5, 8), Math.cos(a) * k); this.land.copy(this.home); if (this.kind !== 'duck') { this.land.x += rand(-2, 2); this.land.z += rand(-2, 2); this.land.y = heightAt(this.land.x, this.land.z); }
  }
  frame(dt: number) {
    this.t += dt; const m = this.m; let flap = 0;
    if (this.fly > 0) {
      this.fly = Math.max(0, this.fly - dt); const u = 1 - this.fly / this.gone, o = V.copy(this.pos); // out in an arc, back in a glide
      this.pos.lerpVectors(this.from, this.land, u); const s = Math.sin(u * Math.PI); this.pos.x += this.v.x * s; this.pos.z += this.v.z * s; this.pos.y += this.v.y * s; this.yaw = Math.atan2(this.pos.x - o.x, this.pos.z - o.z); flap = 1; if (this.fly === 0 && this.kind === 'duck') { fx.splash(this.pos.x, POND.y, this.pos.z, 0.15); }
    } else {
      for (const p of this.g.players) if (p.active && p.rig.speed > 2.6) this.scare(p.pos.x, p.pos.z, 1.9);
      this.wait -= dt; if (this.wait < 0) { this.wait = rand(0.8, 3.5); const a = rand(6.3), r = rand(this.kind === 'duck' ? 2.4 : 1.4); this.hop = [this.home.x + Math.cos(a) * r * (this.kind === 'duck' ? 1.6 : 1), this.home.z + Math.sin(a) * r]; }
      if (this.hop) { const dx = this.hop[0] - this.pos.x, dz = this.hop[1] - this.pos.z, d = Math.hypot(dx, dz); if (d < 0.08) this.hop = null; else { const k = Math.min(d, dt * 0.7); this.pos.x += (dx / d) * k; this.pos.z += (dz / d) * k; this.yaw += angDiff(this.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 6); } }
      this.pos.y = this.kind === 'duck' ? POND.y - 0.05 + Math.sin(this.t * 2) * 0.012 : heightAt(this.pos.x, this.pos.z);
    }
    m.position.copy(this.pos); m.rotation.set(!flap && this.kind !== 'duck' && !this.hop ? Math.max(0, Math.sin(this.t * 5)) * 0.5 : 0, this.yaw, 0);
    this.wings[0].rotation.z = flap ? Math.sin(this.t * 32) * 0.9 : -1.35; this.wings[1].rotation.z = flap ? -Math.sin(this.t * 32) * 0.9 : 1.35;
  }
}
