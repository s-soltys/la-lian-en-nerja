import * as THREE from 'three';
import { angDiff, clamp, damp, pick, rand } from '../core/model';
import { audio } from '../core/audio';
import { STEP } from '../core/physics';
import { fx } from '../game/fx';
import type { Game } from '../game/game';
import type { Prop } from '../world/props';
import { findPath, walkable } from '../world/nav';
import { BERLIN, PL, ZOMBIE } from '../core/level';
import { SPREE, inMetro } from '../world/berlin_ziemia';
import { PIER, SLEIGH } from '../world/map';
import { geo, meta, part, repaint } from '../world/assets';
import { MAT } from '../core/look';
import { POND, SEA, heightAt } from '../world/terrain';
import { STEPS } from '../world/ziemia';
import type { Controls } from '../core/input';
import type { Player } from './player';
import type { Ride } from './rides';

class Quad {
  root = new THREE.Group(); head: THREE.Object3D; tail: THREE.Object3D; legs: THREE.Object3D[] = []; private ph = 0; body = new THREE.Group(); mouth = new THREE.Object3D(); sit = 0; wagAt = 0; private low = 0;
  constructor(id: string, reach = 0.24, dye?: [number, number][], long = 1, leg = 1, big = 1) {
    const paint = (n: string) => { const o = part(id + n); for (const [a, b] of dye ?? []) o.geometry = repaint(o.geometry, a, b); return o; };
    const m = structuredClone(meta(id + '_body')) as { head: number[]; tail: number[]; legs: number[][] }, trunk = paint('_body'); this.body.add(trunk); this.head = paint('_head'); this.tail = paint('_tail'); trunk.scale.z = long; for (const q of [m.head, m.tail, ...m.legs]) q[2] *= long; this.root.scale.setScalar(big); const drop = m.legs[0][1] * (1 - leg); this.low = drop;
    this.head.position.set(m.head[0], m.head[1], m.head[2]); this.tail.position.set(m.tail[0], m.tail[1], m.tail[2]); this.head.add(this.mouth); this.mouth.position.set(0, 0.02, reach); this.body.add(this.head, this.tail);
    for (const p of m.legs) { const l = paint('_leg'); l.scale.y = leg; l.position.set(p[0], p[1], p[2]); this.body.add(l); this.legs.push(l); } this.root.add(this.body);
  }
  pose(dt: number, speed: number, wag: number) { this.ph += dt * speed * 4.2; const a = clamp(speed / 4, 0, 1) * 0.8; this.legs.forEach((l, i) => (l.rotation.x = Math.sin(this.ph + (i === 0 || i === 3 ? 0 : Math.PI)) * a - (i > 1 ? this.sit * 1.1 : 0))); this.tail.rotation.y = Math.sin(performance.now() / 60) * wag * 0.7; this.body.rotation.x = Math.sin(this.ph * 2) * a * 0.05 - this.sit * 0.42; this.body.position.y = -this.sit * 0.03 - this.low; }
}

/** Four legs that find their own way about. */
abstract class Beast {
  pos: THREE.Vector3; yaw = 0; protected vel = new THREE.Vector2(); q: Quad; readonly isPlayer = false; protected path: [number, number][] | null = null; private goal = ''; private repath = 0; protected hop = 0;
  constructor(protected g: Game, id: string, reach: number, x: number, z: number, dye?: [number, number][]) { this.q = new Quad(id, reach, dye); this.pos = new THREE.Vector3(x, heightAt(x, z), z); g.scene.add(this.q.root); }
  protected run(x: number, z: number, sp: number, near: number) {
    const d = Math.hypot(this.pos.x - x, this.pos.z - z); let wx = 0, wz = 0;
    if (d > near) {
      this.repath -= STEP; const key = `${Math.round(x)},${Math.round(z)}`;
      if (this.repath < 0 && (!this.path || key !== this.goal || this.repath < -1)) { this.path = findPath(this.pos.x, this.pos.z, x, z); this.goal = key; this.repath = 0.35; }
      while (this.path && this.path.length > 1 && Math.hypot(this.pos.x - this.path[0][0], this.pos.z - this.path[0][1]) < 0.6) this.path.shift();
      if (this.path?.length) { const [tx, tz] = this.path[0], l = Math.hypot(tx - this.pos.x, tz - this.pos.z) || 1; wx = ((tx - this.pos.x) / l) * sp; wz = ((tz - this.pos.z) / l) * sp; if (l < 0.25) wx = wz = 0; }
    }
    this.vel.x = damp(this.vel.x, wx, 8, STEP); this.vel.y = damp(this.vel.y, wz, 8, STEP); return d <= near;
  }
  protected move(turn = 9) {
    this.pos.x += this.vel.x * STEP; this.pos.z += this.vel.y * STEP; this.pos.y = BERLIN && inMetro(this.pos.x, this.pos.z) ? 0 : heightAt(this.pos.x, this.pos.z); if (PL && this.pos.x > STEPS.x0 && this.pos.x < -9.9 && this.pos.z > STEPS.z0 && this.pos.z < STEPS.z2) this.pos.y = Math.max(this.pos.y, Math.min(0.62, (STEPS.z2 - this.pos.z) * 0.24)); if (Math.abs(this.pos.x - PIER.x) < PIER.w / 2 && this.pos.z > PIER.z0) this.pos.y = Math.max(this.pos.y, PIER.y);
    if (this.vel.length() > 0.3) this.yaw += clamp(angDiff(this.yaw, Math.atan2(this.vel.x, this.vel.y)), -turn * STEP, turn * STEP); this.hop = Math.max(0, this.hop - STEP);
  }
  frame(dt: number, wag = 1) { const r = this.q.root; r.visible = this.g.seen(this.pos); if (!r.visible) return; r.position.lerp(V.set(this.pos.x, this.pos.y + Math.sin(this.hop * 12.5) * 0.18, this.pos.z), r.position.distanceTo(this.pos) > 4 ? 1 : Math.min(1, dt * 30)); r.rotation.y = this.yaw; this.q.pose(dt, this.vel.length(), wag); r.updateMatrixWorld(true); }
}
const FISHY = new Set(['fish', 'espeto']);
/** Sardina the cat: naps in the sun, trots after anybody with fish, and does not care for shouting. */
export class Cat extends Beast {
  /** Frózia is as black as coal and at home both by the stove and among the cabbages. */
  static readonly BLACK: [number, number][] = [[0xf09a42, 0x2d2a35], [0xd0702c, 0x1d1b23], [0xf7f1e4, 0x3a3644]];
  private stay = 0;
  private rest = 3; private spot: [number, number]; private eat = 0; private mew = 4;
  constructor(g: Game, private home: [number, number], readonly name = '', private homes: [number, number][] = []) { super(g, 'cat', 0.2, ...home, name ? Cat.BLACK : undefined); this.spot = home; }
  hear(d: number, x: number, z: number) { if (d > 4) return; this.hop = 0.25; const a = Math.atan2(this.pos.x - x, this.pos.z - z); this.spot = [this.pos.x + Math.sin(a) * 6, this.pos.z + Math.cos(a) * 6]; this.rest = 3; this.eat = 0; if (this.g.nearness(this.pos) > 0.1) audio.meow(1); fx.say(this.q.head, 0.3, '¡MIAU! 🙀', { life: 1, size: 0.85 }); }
  pet(p: Player) { this.vel.set(0, 0); this.rest = 4; this.spot = [this.pos.x, this.pos.z]; this.yaw = Math.atan2(p.pos.x - this.pos.x, p.pos.z - this.pos.z); audio.purr(); fx.say(this.q.head, 0.3, this.name ? `😻 ${this.name}` : '😻 Rrrr…', { life: 1.6, size: 0.9 }); }
  fixed() {
    const g = this.g; this.mew -= STEP; if (this.eat > 0) { this.eat -= STEP; this.vel.set(0, 0); this.q.sit = 0.6; this.move(); return; } this.q.sit = damp(this.q.sit, this.rest > 0 && this.vel.length() < 0.2 ? 1 : 0, 5, STEP);
    const kid = g.players.find(p => p.active && p.held && FISHY.has(p.held.id) && Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z) < 13);
    if (kid) { this.run(kid.pos.x, kid.pos.z, 4.6, 1); this.rest = 1; if (this.mew < 0) { this.mew = 3.4; if (g.nearness(this.pos) > 0.1) audio.meow(0.8); fx.say(this.q.head, 0.3, '🐟❗', { life: 1.2, size: 0.85 }); } }
    else {
      const f = g.village.props.find(p => FISHY.has(p.id) && !p.holder && p.touchedBy >= 0 && p.speed < 1 && p.pos.y - heightAt(p.pos.x, p.pos.z) < 0.5 && Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z) < 11);
      if (f) { if (this.run(f.pos.x, f.pos.z, 4, 0.45)) { this.eat = 2.2; audio.munch(); fx.say(this.q.head, 0.3, '😋 ñam', { life: 1.6, size: 0.9 }); g.swallow(f); } }
      else if (this.run(...this.spot, 1.6, 0.4) || !this.path) { this.rest -= STEP; if (this.rest < 0) { this.rest = rand(5, 14); if (this.homes.length && ++this.stay > 2) { this.stay = 0; this.home = pick(this.homes.filter(h => h !== this.home)); } for (let i = 0; i < 6; i++) { const x = this.home[0] + rand(-6, 6), z = this.home[1] + rand(-4, 4); if (walkable(x, z)) { this.spot = [x, z]; break; } } } }
    } this.move();
  }
}
/** Rociera the donkey, on duty beside the nativity scene, and her brother Platero at the windmill. They carry children and are paid in carrots. */
export class Donkey extends Beast implements Ride {
  who: Player | null = null; readonly at = { x: 0, y: 0, z: 0 }; readonly r = 0.75; private stop = 0; private keen = 0; private next = 14; private step = 0;
  constructor(g: Game, private home: [number, number]) { super(g, 'donkey', 0.45, home[0], home[1]); this.yaw = 0.4; }
  private bray(s = '¡Iii-aaah! 🫏') { if (this.g.nearness(this.pos) > 0.05) audio.bray(this.g.nearness(this.pos)); fx.say(this.q.head, 0.8, s, { life: 1.4 }); this.hop = 0.2; }
  start(p: Player) { p.setGhost(false); p.teleport(this.pos.x, this.pos.y, this.pos.z); p.yaw = this.yaw; this.bray(); }
  feed(p: Player, o: Prop) { p.held = null; audio.munch(); this.keen = 24; this.stop = 0; this.g.tasks.more('kind', this.pos); fx.say(this.q.head, 0.8, '🥕😋💛', { life: 1.8 }); this.g.swallow(o); }
  thrill() { return this.keen > 0 && this.vel.length() > 4; }
  hear(d: number) { if (d < 6 && !this.who) this.bray(); }
  tick(p: Player, c: Controls) {
    const m = Math.min(1, Math.hypot(c.x, c.y)), top = this.keen > 0 ? 7.6 : 4.4; this.keen -= STEP; this.next -= STEP; if (this.next < 0) { this.next = rand(14, 26); if (this.keen <= 0) { this.stop = 2.2; this.bray(Math.random() < 0.6 ? '🥕❓' : '😤'); } } this.stop -= STEP;
    if (m > 0.15) { const d = angDiff(p.yaw, Math.atan2(c.x, c.y)); p.yaw += clamp(d, -3 * STEP, 3 * STEP); } const v = this.stop > 0 ? 0 : m * top, now = this.vel.length(), s = damp(now, v, 3, STEP); this.vel.set(Math.sin(p.yaw) * s, Math.cos(p.yaw) * s); p.push(this.vel.x, this.vel.y); const real = Math.hypot(p.vel.x, p.vel.z); if (real < s * 0.5) this.vel.multiplyScalar(0.9);
    this.yaw = p.yaw; this.pos.copy(p.pos); p.rig.anim = this.keen > 0 && s > 4 ? 'cheer' : 'drive'; this.step += s * STEP; if (this.step > 0.9) { this.step = 0; audio.tock(0.7); } if (c.hit.ola) this.bray(); p.lift = 0.78 + Math.abs(Math.sin(this.step * 3.5)) * 0.03 * s;
  }
  leave(p: Player) { this.vel.set(0, 0); p.lift = 0; p.pos.x += Math.cos(p.yaw) * 0.8; p.pos.z -= Math.sin(p.yaw) * 0.8; return new THREE.Vector3(Math.cos(p.yaw) * 1.6, 3, -Math.sin(p.yaw) * 1.6); }
  fixed() { this.at.x = this.pos.x; this.at.y = this.pos.y + 0.8; this.at.z = this.pos.z; if (this.who) return; if (!this.g.players.some(p => p.active && Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z) < 26)) this.run(...this.home, 1.6, 0.5); else this.vel.multiplyScalar(0.9); this.move(4); }
  override frame(dt: number) { super.frame(dt, 0.35); if (this.who) { this.q.root.position.copy(this.who.rig.root.position); this.q.root.position.y -= this.who.lift; this.q.root.rotation.y = this.who.rig.root.rotation.y; } }
}

const CARAMEL = 0xcd8b4e, CARAMEL_D = 0x9c6238;
/** Where each dog lives, how it looks and how it barks. */
interface Breed { name: string; area: [number, number, number, number]; dye?: [number, number][]; long?: number; leg?: number; big?: number; bark: number }
export const DOGS: Breed[] = ZOMBIE ? [
  { name: 'Churro', area: [-12, 12, -16, -9], bark: 1 },
  { name: 'Toby', area: [-54, -26, -42, -22], dye: [[CARAMEL, 0xe9dfcf], [CARAMEL_D, 0x6b4a36]], bark: 1.05 },
  { name: 'Salchicha', area: [18, 48, -24, -6], dye: [[CARAMEL, 0xb4552f], [CARAMEL_D, 0x7c3a22]], long: 1.5, leg: 0.62, big: 0.95, bark: 1.35 }
] : BERLIN ? [
  { name: 'Wurst', area: [-58, -28, -48, -22], dye: [[CARAMEL, 0xb4552f], [CARAMEL_D, 0x7c3a22]], long: 1.5, leg: 0.62, big: 0.95, bark: 1.35 },
  { name: 'Keks', area: [-56, -26, 14, 21], dye: [[CARAMEL, 0xe9dfcf], [CARAMEL_D, 0x6b4a36]], bark: 1 },
  { name: 'Bruno', area: [18, 52, -38, -18], dye: [[CARAMEL, 0x6a513d], [CARAMEL_D, 0x3b2c20]], big: 1.2, bark: 0.85 }
] : PL ? [
  { name: 'Łatek', area: [-19, 0, 22, 34], dye: [[CARAMEL, 0xe9dfcf], [CARAMEL_D, 0x6b4a36]], bark: 1 },
  { name: 'Burek', area: [-18, 40, -52, -20], dye: [[CARAMEL, 0x8a6a4c], [CARAMEL_D, 0x4c382a]], big: 1.22, bark: 0.85 },
  { name: 'Parówka', area: [-42, -25, -2.5, 16], dye: [[CARAMEL, 0xb4552f], [CARAMEL_D, 0x7c3a22]], long: 1.5, leg: 0.62, big: 0.95, bark: 1.35 }
] : [
  { name: 'Churro', area: [52, 72, -24, -8], bark: 1 },
  { name: 'Trufa', area: [-6, 14, 27, 34], dye: [[CARAMEL, 0x3a3436], [CARAMEL_D, 0x2b2629]], big: 1.22, bark: 0.85 },
  { name: 'Salchicha', area: [-34, -18, -46, -41], dye: [[CARAMEL, 0xb4552f], [CARAMEL_D, 0x7c3a22]], long: 1.5, leg: 0.62, big: 0.95, bark: 1.35 }
];
/** Dogs fetch whatever the children throw and bring it back to them. */
export class Dog {
  pos = new THREE.Vector3(); yaw = 0; private vel = new THREE.Vector2(); q: Quad; readonly isPlayer = false; readonly name: string;
  private path: [number, number][] | null = null; private goal = ''; private repath = 0; prey: Prop | null = null; carrying: Prop | null = null; private to: Player | null = null; private rest = 2; private spot: [number, number]; private giveUp = 0; private bark = 0; private hop = 0;
  constructor(private g: Game, private b: Breed) {
    const [x0, x1, z0, z1] = b.area; this.name = b.name; this.spot = [(x0 + x1) / 2, (z0 + z1) / 2]; this.pos.set(this.spot[0], heightAt(...this.spot), this.spot[1]);
    this.q = new Quad('dog', 0.3, b.dye, b.long, b.leg, b.big); g.scene.add(this.q.root);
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
    const g = this.g; if (this.bark > 0 && (this.bark -= STEP) <= 0) { if (g.nearness(this.pos) > 0.15) audio.bark(this.b.bark); fx.say(this.q.head, 0.35, '¡Guau!', { life: 0.8, size: 0.85 }); this.hop = 0.25; }
    if (!this.carrying && !this.prey) {
      for (const p of g.village.props) if (p.touchedBy >= 0 && !p.holder && g.time - p.thrownAt < 0.7 && p.radius < 0.42 && p.def.kind === 'hold' && p.def.mass < 1.6 && !p.def.breaks && !p.def.gift && Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z) < 13 && !g.dogs.some(d => d !== this && (d.prey === p || d.carrying === p))) { this.prey = p; this.giveUp = 9; this.bark = 0.05; this.to = g.players[p.touchedBy as 0 | 1]; break; }
    }
    if (this.prey) {
      const p = this.prey; this.giveUp -= STEP; if (p.dead || p.holder || this.giveUp < 0) this.prey = null;
      else if ((this.run(p.pos.x, p.pos.z, 6, 0.5) || Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z) < 0.62) && p.pos.y - this.pos.y < 0.8) { p.take(this); this.carrying = p; this.prey = null; this.giveUp = 14; }
    } else if (this.carrying) {
      const p = this.carrying, t = this.to?.active ? this.to : g.players.find(q => q.active); this.giveUp -= STEP;
      if (p.holder !== this) this.carrying = null;
      else if (!t || this.giveUp < 0 || this.run(t.pos.x, t.pos.z, 5, 1.25)) { this.carrying = null; p.release(new THREE.Vector3(Math.sin(this.yaw) * 1.4, 1.6, Math.cos(this.yaw) * 1.4), 1); p.touchedBy = -1; this.bark = 0.25; this.rest = 4; this.spot = [this.pos.x, this.pos.z]; if (t) g.tasks.done('fetch', this.pos); }
      else { this.q.mouth.getWorldPosition(V); p.body.setNextKinematicTranslation(V); p.body.setNextKinematicRotation({ x: 0, y: Math.sin(this.yaw / 2), z: 0, w: Math.cos(this.yaw / 2) }); }
    } else if (this.run(...this.spot, this.rest > 4 ? 4.6 : 2, 0.5) || !this.path) { this.rest -= STEP; if (this.rest < 0) { this.rest = rand(2, 5); for (let i = 0; i < 8; i++) { const [x0, x1, z0, z1] = this.b.area, x = rand(x0, x1), z = rand(z0, z1); if (walkable(x, z)) { this.spot = [x, z]; break; } } } }
    const s = this.vel.length(); this.pos.x += this.vel.x * STEP; this.pos.z += this.vel.y * STEP; this.pos.y = BERLIN && inMetro(this.pos.x, this.pos.z) ? 0 : heightAt(this.pos.x, this.pos.z); if (Math.abs(this.pos.x - PIER.x) < PIER.w / 2 && this.pos.z > PIER.z0) this.pos.y = Math.max(this.pos.y, PIER.y);
    if (s > 0.3) this.yaw += clamp(angDiff(this.yaw, Math.atan2(this.vel.x, this.vel.y)), -9 * STEP, 9 * STEP); this.hop = Math.max(0, this.hop - STEP);
  }
  frame(dt: number) { const r = this.q.root; r.visible = !!this.carrying || this.g.seen(this.pos); if (!r.visible) return; r.position.lerp(V.set(this.pos.x, this.pos.y + Math.sin(this.hop * 12.5) * 0.18, this.pos.z), Math.min(1, dt * 30)); r.rotation.y = this.yaw; this.q.pose(dt, this.vel.length(), 1); r.updateMatrixWorld(true); }
}
const V = new THREE.Vector3(); let tint: typeof MAT | undefined;

/** Canela the reindeer, sunbathing beside the sleigh. */
export class Reindeer {
  q: Quad; private nod = 0; at = new THREE.Vector3(SLEIGH.x + 3.6, heightAt(SLEIGH.x + 3.6, SLEIGH.z), SLEIGH.z);
  constructor(private g: Game) {
    this.q = new Quad('deer');
    this.q.root.position.copy(this.at); this.q.root.rotation.y = -0.6; g.scene.add(this.q.root);
  }
  hear(d: number) { if (d < 7) { this.nod = 1.2; fx.say(this.q.head, 0.75, '🔔🔔', { life: 1 }); audio.chime(); } }
  frame(dt: number) { this.nod = Math.max(0, this.nod - dt); this.q.pose(dt, 0, 0.3); this.q.head.rotation.x = Math.sin(this.g.time * 0.8) * 0.12 + Math.sin(this.nod * 20) * 0.3 * Math.min(1, this.nod); }
}

/** Pigeons, gulls and ducks: peck about, then take off when somebody shouts or runs at them. */
export class Bird {
  readonly isPlayer = false; private feastAt: [number, number] = [0, 0];
  private m = new THREE.Group(); private wings: THREE.Object3D[] = []; pos: THREE.Vector3; private home: THREE.Vector3; private yaw = rand(6.3); private wait = rand(3); private fly = 0; private v = new THREE.Vector3(); private hop: [number, number] | null = null; private t = rand(9); private land = new THREE.Vector3(); private from = new THREE.Vector3(); private gone = 1;
  private duckY = BERLIN ? SPREE.y : POND.y;
  constructor(private g: Game, readonly kind: 'pigeon' | 'gull' | 'duck' | 'hen', x: number, z: number) {
    const id = kind === 'duck' ? (Math.random() < 0.5 ? 'duck_white' : 'duck_brown') : kind, m = meta(id), sh = m.shoulder as number[]; this.m.add(part(id));
    for (const q of [1, -1]) { const w = part('wing_' + kind), arm = new THREE.Group(); if (m.wingTint) w.material = (tint ??= Object.assign(MAT.clone(), { color: new THREE.Color(m.wingTint) })); arm.add(w); arm.position.set(sh[0] * q, sh[1], sh[2]); if (q < 0) arm.scale.x = -1; this.m.add(arm); this.wings.push(arm); }
    this.pos = new THREE.Vector3(x, kind === 'duck' ? this.duckY : heightAt(x, z), z); this.home = this.pos.clone(); g.scene.add(this.m);
  }
  private lap = 0; private ring = { x: 0, z: 0, r: 9, h: 8, a: 0 };
  /** Out of the loft, round over the roofs in a bunch, and home again. */
  race(x: number, z: number) { if (this.lap > 0 || this.aim) return; this.fly = 0; this.lap = 13 + rand(0, 1.2); this.gone = this.lap; this.from.copy(this.pos); this.land.copy(this.home); this.ring = { x: x - 5, z: z - 4, r: rand(8.5, 11.5), h: rand(5.5, 7.5), a: rand(-0.35, 0.35) }; }
  private circle(dt: number) {
    this.lap = Math.max(0, this.lap - dt); const u = 1 - this.lap / this.gone, o = V.copy(this.pos), a = this.ring.a + u * Math.PI * 6, k = clamp(u * 7) * clamp((1 - u) * 7), s = k * k * (3 - 2 * k), base = u < 0.5 ? this.from : this.land;
    this.pos.set(base.x + (this.ring.x + Math.sin(a) * this.ring.r - base.x) * s, base.y + (this.ring.h + Math.sin(a * 2 + this.t) * 0.5) * s, base.z + (this.ring.z + Math.cos(a) * this.ring.r * 0.7 - base.z) * s); this.yaw = Math.atan2(this.pos.x - o.x, this.pos.z - o.z);
  }
  private laid = -30;
  /** Hens only flap about, and a good fright shakes an egg out of them. */
  private panic(dx: number, dz: number, r: number) {
    const a = Math.atan2(dx, dz) + rand(-0.8, 0.8), t = this.g.time; if (this.g.nearness(this.pos) > 0.2 && Math.random() < 0.6) audio.rec.fx('hen', 0.5 * this.g.nearness(this.pos), rand(0.9, 1.25)); fx.say(this.m, 0.7, ['¡Cocó! 🐔', '¡COO! ❗', '🐔💨'][Math.floor(rand(3))], { life: 0.9, size: 0.8 }); for (let i = 0; i < 5; i++) fx.bit(this.pos.x, this.pos.y + 0.3, this.pos.z, rand(-1, 1), rand(0.8, 1.8), rand(-1, 1), 0xffffff, rand(0.03, 0.07), rand(0.8, 1.5), 1);
    this.gone = this.fly = rand(0.7, 1); this.from.copy(this.pos); this.v.set(0, rand(0.5, 1), 0); const k = rand(1.4, 2.4); this.land.set(clamp(this.pos.x + Math.sin(a) * k, this.home.x - 4, this.home.x + 4), 0, clamp(this.pos.z + Math.cos(a) * k, this.home.z - 2.6, this.home.z + 2.6)); this.land.y = heightAt(this.land.x, this.land.z); this.hop = null;
    if (r > 2.5 && t - this.laid > 16 && Math.random() < 0.6 && this.g.village.props.filter(p => p.id === 'egg' && p.temp).length < 9) { this.laid = t; const e = this.g.village.add('egg', this.pos.x, this.pos.z, { y: this.pos.y + 0.12, temp: true }); e.body.setLinvel({ x: rand(-0.5, 0.5), y: 1.2, z: rand(0, 0.8) }, true); audio.pop(); fx.say(this.m, 1, '🥚❗', { life: 1.4 }); this.g.tasks.done('huevo', this.pos); }
  }
  scare(x: number, z: number, r: number) {
    if (this.aim || this.loot) { if (Math.hypot(this.pos.x - x, this.pos.z - z) < Math.max(r, 7)) this.shoo(); return; } if (this.fly > 0 || this.lap > 0) return; const dx = this.pos.x - x, dz = this.pos.z - z, d = Math.hypot(dx, dz); if (d > r) return; if (this.kind === 'hen') { this.panic(dx, dz, r); return; }
    if (this.g.nearness(this.pos) > 0.2) { this.kind === 'duck' ? audio.quack() : audio.flap(); } const a = Math.atan2(dx, dz) + rand(-0.6, 0.6), k = this.kind === 'duck' ? 2 : rand(8, 13);
    this.gone = this.fly = this.kind === 'duck' ? 1.4 : rand(5, 8); this.from.copy(this.pos); this.v.set(Math.sin(a) * k, this.kind === 'duck' ? 0.6 : rand(5, 8), Math.cos(a) * k); this.land.copy(this.home); if (this.kind !== 'duck') { this.land.x += rand(-2, 2); this.land.z += rand(-2, 2); this.land.y = heightAt(this.land.x, this.land.z); }
  }
  /** Gulls love a snack that belongs to somebody else. */
  loot: Prop | null = null; private aim: Prop | null = null;
  raid(p: Prop) { if (this.fly > 0 || this.aim) return false; this.aim = p; this.t = 0; return true; }
  shoo() { this.aim = null; if (this.loot) { const p = this.loot; this.loot = null; p.release(new THREE.Vector3(0, 0, 0), 3); p.touchedBy = -1; } }
  private hunt(dt: number) {
    const p = this.aim!; this.t += dt; if (p.dead || this.t > 7 || (p.holder && !(p.holder as Player).isPlayer)) { this.aim = null; this.from.copy(this.pos); this.v.set(0, 3, 0); this.land.copy(this.home); this.gone = this.fly = 3; return; }
    V.copy(p.pos).sub(this.pos); const d = V.length(); this.yaw = Math.atan2(V.x, V.z); this.pos.addScaledVector(V.normalize(), Math.min(d, dt * 9)); this.pos.y += Math.sin(Math.min(1, d / 8) * Math.PI) * dt * 3;
    if (d < 0.35) { const h = p.holder as Player | null; if (h) { if (h.held !== p) { this.aim = null; return; } h.held = null; fx.say(h.rig.head, 0.6, '¡¡Eh!! 😱', { life: 1.4 }); } p.take(this); this.loot = p; this.aim = null; audio.gull(1); this.from.copy(this.pos); this.v.set(rand(-8, 8), 8, rand(6, 12)); this.land.copy(this.home); this.gone = this.fly = 6; }
  }
  /** Crumbs bring the whole flock over. */
  feast(x: number, z: number) { if (this.fly > 0 || this.crumbs > 0) return; this.crumbs = 9; this.feastAt = [x, z]; this.hop = [x + rand(-0.8, 0.8), z + rand(-0.8, 0.8)]; this.wait = 2; }
  private crumbs = 0;
  frame(dt: number) {
    this.m.visible = this.g.seen(this.pos) || !!this.loot; this.crumbs -= dt;
    if (this.aim) { this.hunt(dt); this.m.position.copy(this.pos); this.m.rotation.set(0.3, this.yaw, 0); for (const [i, w] of this.wings.entries()) { w.rotation.z = (i ? -1 : 1) * Math.sin(this.t * 26) * 0.8; w.children[0].rotation.y = 0; w.children[0].position.z = 0; } return; }
    if (this.loot) { const p = this.loot; if (p.dead || p.holder !== this) this.loot = null; else { p.body.setNextKinematicTranslation({ x: this.pos.x, y: this.pos.y - 0.12, z: this.pos.z }); if (this.fly > 0 && this.fly < 0.4) { this.loot = null; this.g.swallow(p); } } }
    this.t += dt; const m = this.m; let flap = 0;
    if (this.lap > 0) { this.circle(dt); flap = 1; }
    else if (this.fly > 0) {
      this.fly = Math.max(0, this.fly - dt); const u = 1 - this.fly / this.gone, o = V.copy(this.pos); // out in an arc, back in a glide
      this.pos.lerpVectors(this.from, this.land, u); const s = Math.sin(u * Math.PI); this.pos.x += this.v.x * s; this.pos.z += this.v.z * s; this.pos.y += this.v.y * s; this.yaw = Math.atan2(this.pos.x - o.x, this.pos.z - o.z); flap = 1; if (this.fly === 0 && this.kind === 'duck') { fx.splash(this.pos.x, this.duckY, this.pos.z, 0.15); }
    } else {
      for (const p of this.g.players) if (p.active && p.rig.speed > 2.6) this.scare(p.pos.x, p.pos.z, 1.9);
      this.wait -= dt; if (this.wait < 0) { this.wait = rand(0.8, 3.5); const a = rand(6.3), r = rand(this.kind === 'duck' ? 2.4 : 1.4); this.hop = [this.home.x + Math.cos(a) * r * (this.kind === 'duck' ? 1.6 : 1), this.home.z + Math.sin(a) * r]; }
      if (this.crumbs > 0 && this.wait > 0.75) { this.wait = rand(0.2, 0.7); this.hop = [this.feastAt[0] + rand(-0.7, 0.7), this.feastAt[1] + rand(-0.7, 0.7)]; }
      if (this.hop) { const dx = this.hop[0] - this.pos.x, dz = this.hop[1] - this.pos.z, d = Math.hypot(dx, dz); if (d < 0.08) this.hop = null; else { const k = Math.min(d, dt * (this.crumbs > 0 ? 1.9 : 0.7)); this.pos.x += (dx / d) * k; this.pos.z += (dz / d) * k; this.yaw += angDiff(this.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 6); } }
      this.pos.y = this.kind === 'duck' ? this.duckY - 0.05 + Math.sin(this.t * 2) * 0.012 : heightAt(this.pos.x, this.pos.z);
    }
    m.position.copy(this.pos); m.rotation.set(!flap && this.kind !== 'duck' && !this.hop ? Math.max(0, Math.sin(this.t * 5)) * 0.5 : 0, this.yaw, 0);
    for (const [i, w] of this.wings.entries()) { const c = w.children[0]; if (flap) { w.rotation.z = (i ? -1 : 1) * Math.sin(this.t * 32) * 0.9; c.rotation.y = 0; c.position.z = 0; } else { w.rotation.z = 0; c.rotation.y = Math.PI / 2; c.position.z = -0.12; } }
  }
}

/** Dolphins leap past the Balcón now and then, and whenever somebody looks for them. */
export class Dolphins {
  private m = [0, 1].map(() => part('dolphin')); private t = 9; private x = 0; private next = 14;
  constructor(private g: Game) { this.m.forEach(m => { m.visible = false; m.rotation.order = 'YXZ'; g.scene.add(m); }); }
  leap(x = rand(-24, 10)) { if (this.t < 2.6) return; this.t = 0; this.x = x; }
  frame(dt: number) {
    if (PL || BERLIN) return; this.next -= dt; if (this.next < 0) { this.next = rand(16, 34); this.leap(); } const was = this.t; this.t += dt;
    this.m.forEach((m, i) => { const u = (this.t - i * 0.55) / 1.5, w = (was - i * 0.55) / 1.5; m.visible = u > 0 && u < 1; if (!m.visible) { if (w < 1 && w > 0) { fx.splash(m.position.x, SEA, m.position.z, 1); if (this.g.nearness(m.position) > 0.02) audio.splash(0.35); } return; } if (w <= 0) fx.splash(this.x - 2.6 + i, SEA, 52 + i * 2, 0.8); m.position.set(this.x - 2.6 + i + u * 5.6, SEA - 0.6 + Math.sin(u * Math.PI) * 2.7, 52 + i * 2); m.rotation.set(-Math.cos(u * Math.PI) * 1.1, Math.PI / 2, 0); });
  }
}
void geo;
