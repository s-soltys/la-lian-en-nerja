import * as THREE from 'three';
import { angDiff, clamp, damp, rand } from '../core/model';
import { audio } from '../core/audio';
import type { Controls } from '../core/input';
import { G, RAPIER, STEP, world } from '../core/physics';
import { fx } from '../game/fx';
import type { Game } from '../game/game';
import { geo, meta, part, repaint } from '../world/assets';
import { heightAt } from '../world/terrain';
import type { Prop } from '../world/props';
import type { Actor } from './actor';
import type { Player } from './player';

/** Anything a child can climb onto. The ride moves the child until they jump off. */
export interface Ride {
  who: Player | null; readonly at: { x: number; y: number; z: number }; readonly r?: number;
  /** Runs every step while somebody is on it. */
  tick(p: Player, c: Controls): void;
  /** Speed the child leaves with. */
  leave(p: Player): THREE.Vector3;
  start?(p: Player): void;
}
const V = new THREE.Vector3();

export class Swing implements Ride {
  who: Player | null = null; at = { x: 0, y: 0, z: 0 };
  constructor(readonly body: RAPIER.RigidBody) {}
  move() { const t = this.body.translation(); this.at.x = t.x; this.at.y = t.y; this.at.z = t.z; }
  tick(p: Player, c: Controls) {
    const b = this.body, t = b.translation(), v = b.linvel(), q = b.rotation(), pitch = 2 * Math.atan2(q.x, q.w), push = Math.abs(c.y) > Math.abs(c.x) ? c.y : c.x;
    p.yaw = 0; p.rig.inner.rotation.x = pitch; p.place(t.x, t.y - p.rig.legLen * 0.52, t.z);
    if (Math.abs(push) > 0.3) b.applyImpulse({ x: 0, y: 0, z: Math.sign(push) * (Math.sign(v.z) === Math.sign(push) || Math.abs(v.z) < 0.4 ? 0.62 : 0.04) }, true); p.rig.anim = 'sit'; if (Math.abs(v.z) > 3.4 && Math.random() < 0.01) audio.whoosh();
  }
  leave() { const v = this.body.linvel(); return new THREE.Vector3(v.x, Math.max(2.8, v.y + 3.6), v.z * 1.35 || 1.5); }
}
export class Seesaw implements Ride {
  who: Player | null = null; at = { x: 0, y: 0, z: 0 };
  constructor(readonly body: RAPIER.RigidBody, readonly side: 1 | -1) {}
  move() { const t = this.body.translation(), q = this.body.rotation(), a = 2 * Math.atan2(q.z, q.w); this.at.x = t.x + Math.cos(a) * 1.45 * this.side; this.at.y = t.y + Math.sin(a) * 1.45 * this.side; this.at.z = t.z; }
  tick(p: Player, c: Controls) {
    this.move(); const b = this.body, low = this.at.y < b.translation().y - 0.2, push = c.hit.ola || Math.abs(c.y) > 0.5;
    b.applyImpulseAtPoint({ x: 0, y: -2.6 * (26 / 60), z: 0 }, this.at, true); if (low && push) { b.applyImpulseAtPoint({ x: 0, y: 14, z: 0 }, this.at, true); audio.jump(); } p.yaw = -this.side * Math.PI / 2; p.place(this.at.x, this.at.y + 0.08 - p.rig.legLen * 0.5, this.at.z); p.rig.anim = 'sit';
  }
  leave() { return new THREE.Vector3(this.side * 1.5, 3, 1); }
}
export class Roundabout {
  a = 0; w = 0; seats: Ride[]; private click = 0;
  constructor(readonly mesh: THREE.Object3D) {
    this.seats = [0, 1, 2, 3].map(i => { const me = this, at = { x: 0, y: mesh.position.y + 0.5, z: 0 }; return { who: null, at, tick(p, c) { me.push(c); const q = me.a + i * Math.PI / 2 + Math.PI / 4; p.yaw = q + Math.PI; p.place(mesh.position.x + Math.sin(q) * 0.86, mesh.position.y + 0.31, mesh.position.z + Math.cos(q) * 0.86); p.rig.anim = Math.abs(me.w) > 4 ? 'cheer' : 'reach'; }, leave(p) { const f = me.w * 0.7; if (Math.abs(me.w) > 3.4) p.dizzy = 1.8; return new THREE.Vector3(Math.sin(p.yaw + Math.PI) * 2.2 + Math.cos(p.yaw) * f, 3, Math.cos(p.yaw + Math.PI) * 2.2 - Math.sin(p.yaw) * f); } } as Ride; });
  }
  private push(c: Controls) { const m = Math.hypot(c.x, c.y); if (m > 0.3) this.w = clamp(this.w + (this.w < 0 ? -1 : 1) * m * STEP * 3.2, -8, 8); }
  kick(k: number) { this.w = clamp(this.w + k, -8, 8); }
  fixed() { this.w *= 1 - STEP * 0.42; this.a += this.w * STEP; this.mesh.rotation.y = this.a; this.seats.forEach((s, i) => { const q = this.a + i * Math.PI / 2 + Math.PI / 4; s.at.x = this.mesh.position.x + Math.sin(q) * 1.1; s.at.z = this.mesh.position.z + Math.cos(q) * 1.1; }); this.click += Math.abs(this.w) * STEP; if (this.click > 1.57 && Math.abs(this.w) > 1) { this.click = 0; audio.tock(clamp(Math.abs(this.w) / 8)); } }
}
export class Horse implements Ride {
  who: Player | null = null; at: { x: number; y: number; z: number }; private t = 0; private k = 0;
  constructor(readonly mesh: THREE.Object3D) { this.mesh.rotation.order = 'YXZ'; this.at = { x: mesh.position.x, y: mesh.position.y + 0.8, z: mesh.position.z }; }
  tick(p: Player, c: Controls) { this.k = damp(this.k, 0.12 + Math.hypot(c.x, c.y) * 0.4, 3, STEP); p.yaw = this.mesh.rotation.y; p.rig.anim = this.k > 0.4 ? 'cheer' : 'drive'; const s = Math.sin(this.t) * this.k; p.rig.inner.rotation.x = s; p.place(this.at.x + Math.sin(p.yaw) * s * 0.6, this.at.y - 0.02 - p.rig.legLen * 0.55, this.at.z + Math.cos(p.yaw) * s * 0.6); }
  move() { this.t += STEP * 7; if (!this.who) this.k *= 1 - STEP * 1.4; this.mesh.rotation.x = Math.sin(this.t) * this.k; }
  leave(p: Player) { return new THREE.Vector3(Math.cos(p.yaw) * 1.8, 3, -Math.sin(p.yaw) * 1.8); }
}
/** Pedal car: the child is still walking underneath, only faster and with a wider turn. */
export class PedalCar implements Ride {
  who: Player | null = null; at: { x: number; y: number; z: number }; root = new THREE.Group(); yaw: number; private wheels: THREE.Object3D[] = []; private col: RAPIER.Collider; private speed = 0; private roll = 0; private honked = -9; readonly home: [number, number, number];
  constructor(readonly game: Game, id: string, x: number, z: number, ry: number) {
    this.home = [x, z, ry]; this.root.add(part(id)); const m = meta(id); for (const w of m.wheels ?? []) { const o = part('wheel_small'); o.position.set(w[0], w[1], w[2]); this.root.add(o); this.wheels.push(o); }
    this.at = { x, y: heightAt(x, z) + 0.3, z }; this.yaw = ry; game.scene.add(this.root); const y = heightAt(x, z); this.col = world.createCollider(RAPIER.ColliderDesc.cuboid(0.42, 0.28, 0.7).setTranslation(x, y + 0.32, z).setRotation(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry)).setCollisionGroups(G.world)); this.show();
  }
  start(p: Player) { this.col.setEnabled(false); p.setGhost(false); p.teleport(this.at.x, this.at.y - 0.25, this.at.z); p.yaw = this.yaw; }
  tick(p: Player, c: Controls) {
    const m = Math.min(1, Math.hypot(c.x, c.y)); if (m > 0.15) { const to = Math.atan2(c.x, c.y), d = angDiff(p.yaw, to); p.yaw += clamp(d, -3.4 * STEP, 3.4 * STEP) * clamp(Math.abs(this.speed) / 2 + 0.25); this.speed = damp(this.speed, m * 8.4 * clamp(1.2 - Math.abs(d) * 0.4, 0.35, 1), 1.6, STEP); } else this.speed = damp(this.speed, 0, 1.8, STEP);
    p.push(Math.sin(p.yaw) * this.speed, Math.cos(p.yaw) * this.speed); this.speed = Math.min(this.speed, Math.hypot(p.vel.x, p.vel.z) + 0.8); p.rig.anim = 'drive'; this.at.x = p.pos.x; this.at.y = p.pos.y + 0.3; this.at.z = p.pos.z; this.yaw = p.yaw; this.roll += this.speed * STEP / 0.17;
    if (c.hit.ola && this.game.time - this.honked > 0.3) { this.honked = this.game.time; audio.honk(1.5); } if (this.speed > 5 && Math.random() < 0.15) fx.dust(p.pos.x - Math.sin(p.yaw) * 0.8, p.pos.y, p.pos.z - Math.cos(p.yaw) * 0.8, 1);
  }
  leave(p: Player) { this.speed = 0; const y = heightAt(this.at.x, this.at.z); this.at.y = Math.max(y, p.pos.y) + 0.3; this.col.setTranslation({ x: this.at.x, y: this.at.y + 0.02, z: this.at.z }); this.col.setRotation(new THREE.Quaternion().setFromAxisAngle(V.set(0, 1, 0), this.yaw)); this.col.setEnabled(true); p.pos.x += Math.cos(p.yaw) * 0.8; p.pos.z -= Math.sin(p.yaw) * 0.8; return new THREE.Vector3(Math.cos(p.yaw) * 2, 3.2, -Math.sin(p.yaw) * 2); }
  reset() { if (this.who) return; const [x, z, r] = this.home; this.yaw = r; this.at.x = x; this.at.z = z; this.at.y = heightAt(x, z) + 0.3; this.col.setTranslation({ x, y: this.at.y + 0.02, z }); this.col.setRotation(new THREE.Quaternion().setFromAxisAngle(V.set(0, 1, 0), r)); this.show(); }
  show() { const p = this.who, f = p ? p.rig.root.position : V.set(this.at.x, this.at.y - 0.3, this.at.z), a = heightAt(f.x + Math.sin(this.yaw) * 0.5, f.z + Math.cos(this.yaw) * 0.5), b = heightAt(f.x - Math.sin(this.yaw) * 0.5, f.z - Math.cos(this.yaw) * 0.5); this.root.position.copy(f); this.root.rotation.set(-clamp(a - b, -0.4, 0.4), p ? p.rig.root.rotation.y : this.yaw, 0, 'YXZ'); for (const w of this.wheels) w.rotation.x = this.roll; }
}

/** Jump into a cart, a wheelbarrow or a flamingo and let somebody pull, or paddle along yourself. */
export class Cart implements Ride {
  who: Player | null = null; readonly at: { x: number; y: number; z: number };
  constructor(readonly game: Game, readonly prop: Prop, private seat: number, private paddle: number) { this.at = prop.pos; }
  start(p: Player) { this.prop.unpin(); this.prop.steady(true); this.prop.touchedBy = p.slot; audio.impact(this.prop.def.snd, 5); }
  tick(p: Player, c: Controls) {
    const o = this.prop; if (o.dead || (o.holder as object | null) === p) { p.hop(); return; } const q = o.body.rotation(), v = o.body.linvel(); Q.set(q.x, q.y, q.z, q.w); V.set(0, 1, 0).applyQuaternion(Q); if (V.y < 0.45) { p.hop(); return; }
    o.idle = 0; const wet = o.wetFor > 0, m = Math.hypot(c.x, c.y), top = this.paddle * (wet ? 1.25 : 1), out = o.pos.z > 43 ? (43 - o.pos.z) * 0.12 : 0;
    if (m > 0.2 || out) o.body.setLinvel({ x: v.x + (c.x * top - v.x) * (m > 0.2 ? 0.16 : 0), y: v.y, z: v.z + (c.y * top - v.z) * (m > 0.2 ? 0.16 : 0) + out }, true);
    E.setFromQuaternion(Q, 'YXZ'); p.yaw = m > 0.2 ? Math.atan2(c.x, c.y) : p.yaw; const s = Math.hypot(v.x, v.z); p.place(o.pos.x, o.pos.y - o.half + this.seat - p.rig.legLen * 0.5, o.pos.z); p.rig.anim = s > 2.6 ? 'cheer' : 'sit';
  }
  leave() { this.prop.steady(this.game.players.some(q => q.held === this.prop)); const v = this.prop.body.linvel(); return new THREE.Vector3(v.x + 0.6, 4.2, v.z + 1.4); }
}
/** Skateboard and scooter: push off, lean, roll. */
export class Board implements Ride {
  who: Player | null = null; readonly at: { x: number; y: number; z: number }; private v = 0; private q = new THREE.Quaternion();
  constructor(readonly game: Game, readonly prop: Prop) { this.at = prop.pos; }
  start(p: Player) { this.v = 3; this.prop.unpin(); this.prop.touchedBy = p.slot; this.prop.take(this); p.setGhost(false); p.teleport(this.prop.pos.x, heightAt(this.prop.pos.x, this.prop.pos.z) + 0.05, this.prop.pos.z); }
  tick(p: Player, c: Controls) {
    const m = Math.min(1, Math.hypot(c.x, c.y)), g = heightAt(p.pos.x, p.pos.z), a = heightAt(p.pos.x + Math.sin(p.yaw), p.pos.z + Math.cos(p.yaw)); if (m > 0.15) p.yaw += clamp(angDiff(p.yaw, Math.atan2(c.x, c.y)), -3.6 * STEP, 3.6 * STEP);
    this.v = clamp(this.v + (m * 7 - this.v * 0.9 + (g - a) * 16) * STEP, 0, 9.5); p.push(Math.sin(p.yaw) * this.v, Math.cos(p.yaw) * this.v); if (Math.hypot(p.vel.x, p.vel.z) < this.v * 0.4) this.v *= 0.86; p.rig.anim = this.v > 6 ? 'cheer' : 'spin'; p.lift = 0.12;
    this.prop.body.setNextKinematicTranslation({ x: p.pos.x, y: p.pos.y + this.prop.half, z: p.pos.z }); this.prop.body.setNextKinematicRotation(this.q.setFromEuler(E.set(0, p.yaw - Math.PI / 2, 0))); if (this.v > 2 && Math.random() < 0.12) audio.tock(0.5); if (p.wading > 0.3) p.hop();
  }
  leave(p: Player) { p.lift = 0; if (this.prop.holder === (this as object)) this.prop.release(new THREE.Vector3(Math.sin(p.yaw) * this.v * 0.7, 0.4, Math.cos(p.yaw) * this.v * 0.7)); return new THREE.Vector3(Math.sin(p.yaw) * this.v * 0.6, 4, Math.cos(p.yaw) * this.v * 0.6); }
  readonly isPlayer = false;
}

/** A closed loop sampled by distance, so everything on it moves at an even speed. */
class Loop {
  private c: THREE.CatmullRomCurve3; readonly length: number;
  constructor(pts: [number, number][], tension = 0.35) { this.c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], 0, p[1])), true, 'catmullrom', tension); this.c.arcLengthDivisions = 400; this.length = this.c.getLength(); }
  at(s: number, out: THREE.Vector3) { const u = (((s / this.length) % 1) + 1) % 1; this.c.getPointAt(u, out); out.y = heightAt(out.x, out.z); return out; }
}
interface Unit { root: THREE.Group; body: RAPIER.RigidBody; wheels: THREE.Object3D[]; back: number; wr: number; len: number; yaw: number }
const A = new THREE.Vector3(), Z = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler();

/** Road vehicle on a loop. It brakes for people, honks at them, and never runs anyone over. */
export class Traffic {
  s: number; speed = 0; units: Unit[] = []; loop: Loop; private wait = 0; private honkAt = -9; seats: Ride[] = []; stopFor = 0; alarm = 0; readonly pos = new THREE.Vector3(); yaw = 0; private roll = 0; stopsAt: number[] = []; private nextStop = 0;
  constructor(readonly game: Game, path: [number, number][], readonly cruise: number, start: number, readonly horn: number) { this.loop = new Loop(path); this.s = start; }
  add(id: string, back: number, len: number, w: number, h: number, paint?: number) {
    const root = new THREE.Group(), m = meta(id), b = part(id); if (paint) b.geometry = repaint(geo(id), 0xd64a40, paint); root.add(b); const wheels: THREE.Object3D[] = [];
    for (const p of m.wheels ?? []) { const o = part('wheel_car'); o.position.set(p[0], p[1], p[2]); root.add(o); wheels.push(o); } this.game.scene.add(root);
    const body = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased()); world.createCollider(RAPIER.ColliderDesc.cuboid(w / 2, h / 2, len / 2).setTranslation(0, h / 2 + 0.08, 0).setCollisionGroups(G.world), body);
    const u: Unit = { root, body, wheels, back, wr: m.wr ?? 0.3, len, yaw: 0 }; this.units.push(u); this.pose(u, true); return u;
  }
  private pose(u: Unit, snap = false) { this.loop.at(this.s - u.back + u.len * 0.3, A); this.loop.at(this.s - u.back - u.len * 0.3, Z); u.yaw = Math.atan2(A.x - Z.x, A.z - Z.z); const x = (A.x + Z.x) / 2, y = (A.y + Z.y) / 2, z = (A.z + Z.z) / 2, p = -Math.atan2(A.y - Z.y, u.len * 0.6); Q.setFromEuler(E.set(p, u.yaw, 0, 'YXZ')); if (snap) { u.body.setTranslation({ x, y, z }, true); u.body.setRotation(Q, true); } else { u.body.setNextKinematicTranslation({ x, y, z }); u.body.setNextKinematicRotation(Q); } u.root.position.set(x, y, z); u.root.quaternion.copy(Q); }
  fixed() {
    const g = this.game, f = this.units[0], x = f.root.position.x, z = f.root.position.z, sx = Math.sin(f.yaw), cz = Math.cos(f.yaw); let clear = 9; this.pos.set(x, f.root.position.y, z); this.yaw = f.yaw;
    const see = (a: { pos: THREE.Vector3 }, wide: number) => { const dx = a.pos.x - x, dz = a.pos.z - z, ahead = dx * sx + dz * cz - f.len / 2, side = Math.abs(dx * cz - dz * sx); if (ahead > -0.6 && ahead < 5 && side < wide && Math.abs(a.pos.y - this.pos.y) < 1.8) clear = Math.min(clear, ahead); };
    for (const p of g.players) if (p.active && !p.ride) see(p, 1.25); for (const n of g.npcs) if (!n.ghost) see(n, 1.05); if (g.dog) see(g.dog, 0.9); for (const t of g.traffic) if (t !== this) for (const u of t.units) see({ pos: u.root.position }, 1.6);
    if (this.stopFor > 0) { this.stopFor -= STEP; clear = Math.min(clear, 0); } else if (this.stopsAt.length) { const d = (((this.stopsAt[this.nextStop] - this.s) % this.loop.length) + this.loop.length) % this.loop.length; if (d < 0.4) { this.stopFor = 7; this.nextStop = (this.nextStop + 1) % this.stopsAt.length; audio.bellSmall(g.nearness(this.pos)); } else if (d < 4) clear = Math.min(clear, d + 0.6); }
    const want = clear < 0.9 ? 0 : Math.min(this.cruise, (clear - 0.5) * 1.1); this.speed = damp(this.speed, want, want < this.speed ? 7 : 1.4, STEP); if (this.speed < 0.03) this.speed = 0; this.s += this.speed * STEP; this.roll += this.speed * STEP / f.wr; for (const u of this.units) { this.pose(u); for (const w of u.wheels) w.rotation.x = this.roll; }
    if (want === 0 && this.stopFor <= 0) { this.wait += STEP; if (this.wait > 1.6 && g.time - this.honkAt > 2.6) { this.honkAt = g.time; if (g.nearness(this.pos) > 0.1) audio.honk(this.horn, g.nearness(this.pos)); fx.say(f.root, 2.1, pick3(), { life: 1.2 }); } } else this.wait = 0;
  }
  /** Bench places in wagon `i`; they count as rides. */
  bench(i: number, spots: [number, number, number][]) {
    const u = this.units[i]; for (const [x, y, z] of spots) { const at = { x: 0, y: 0, z: 0 }, w = (o: { x: number; y: number; z: number }) => { V.set(x, y, z).applyQuaternion(u.root.quaternion).add(u.root.position); o.x = V.x; o.y = V.y; o.z = V.z; };
      this.seats.push({ who: null, at, move: () => w(at), tick(p: Player) { w(at); p.yaw = u.yaw; p.place(at.x, at.y - p.rig.legLen * 0.56, at.z); p.rig.anim = 'sit'; }, leave: () => { const q = x < 0 ? -1 : 1; return new THREE.Vector3(Math.cos(u.yaw) * 3.2 * q, 3, -Math.sin(u.yaw) * 3.2 * q); } } as Ride & { move: () => void }); }
  }
  move() { for (const s of this.seats) (s as unknown as { move: () => void }).move(); }
}
const pick3 = () => ['¡Piiii!', '¡Pi, pi! 🚗', '📯❗'][Math.floor(rand(3))];

/** Parked cars. Bump or kick one and its alarm goes off. */
export class Parked {
  cars: { x: number; z: number; y: number; ry: number; mesh: THREE.Group; ring: number; next: number }[] = [];
  constructor(readonly game: Game) {}
  add(id: string, x: number, z: number, ry: number, paint?: number) {
    const mesh = new THREE.Group(), m = meta(id), b = part(id); if (paint) b.geometry = repaint(geo(id), 0xd64a40, paint); mesh.add(b); for (const p of m.wheels ?? []) { const o = part('wheel_car'); o.position.set(p[0], p[1], p[2]); mesh.add(o); }
    const y = heightAt(x, z), k = geo(id).boundingBox!; mesh.position.set(x, y, z); mesh.rotation.y = ry; this.game.scene.add(mesh); const tall = k.max.y > 1.95; const c = Math.cos(ry), s = Math.sin(ry), box = (h: number, w: number, d: number, cy: number, dz: number) => world.createCollider(RAPIER.ColliderDesc.cuboid(w / 2, h / 2, d / 2).setTranslation(x + s * dz, y + cy, z + c * dz).setRotation({ x: 0, y: Math.sin(ry / 2), z: 0, w: Math.cos(ry / 2) }).setFriction(0.6).setCollisionGroups(G.world));
    if (tall) box(1.9, 1.7, 3.3, 1.1, 0); else { box(0.75, 1.7, 3.3, 0.55, 0); if (id !== 'car_jeep' && id !== 'car_pickup') box(0.6, 1.4, 1.7, 1.15, -0.1); else if (id === 'car_pickup') box(0.7, 1.5, 1.2, 1.15, 0.35); } this.cars.push({ x, z, y, ry, mesh, ring: 0, next: 0 });
  }
  hit(x: number, z: number, y = 1.6) { const c = this.cars.find(q => { const dx = x - q.x, dz = z - q.z, c = Math.cos(q.ry), s = Math.sin(q.ry), lx = dx * c - dz * s, lz = dx * s + dz * c; return Math.abs(lx) < 1.35 && Math.abs(lz) < 2.15 && Math.abs(y - q.y - 0.8) < 1.6; }); if (!c || c.ring > 0) return false; c.ring = 5.5; c.next = 0; this.game.alarm(c.x, c.y, c.z); return true; }
  frame(dt: number, t: number) { for (const c of this.cars) if (c.ring > 0) { c.ring -= dt; c.next -= dt; if (c.next <= 0) { c.next = 0.42; const n = this.game.nearness(V.set(c.x, c.y, c.z)); if (n > 0.05) audio.alarm(n); fx.ring(c.x, c.y + 0.6, c.z, 2.2, 0xf5a94e); } const s = Math.max(0, c.ring) > 0 ? 1 : 0; c.mesh.rotation.z = Math.sin(t * 34) * 0.022 * s; c.mesh.position.y = c.y + Math.abs(Math.sin(t * 17)) * 0.035 * s; } else if (c.mesh.rotation.z) { c.mesh.rotation.z = 0; c.mesh.position.y = c.y; } }
}
export type AnyActor = Actor;
