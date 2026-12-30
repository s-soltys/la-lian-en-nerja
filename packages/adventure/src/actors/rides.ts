import * as THREE from 'three';
import { angDiff, clamp, damp, rand } from '../core/model';
import { audio } from '../core/audio';
import type { Controls } from '../core/input';
import { G, RAPIER, STEP, world } from '../core/physics';
import { fx } from '../game/fx';
import type { Game } from '../game/game';
import { geo, meta, part, repaint } from '../world/assets';
import { groundY, heightAt } from '../world/terrain';
import { BERLIN, PL } from '../core/level';
import { onIce, snowAt } from '../world/ziemia';
import type { Prop } from '../world/props';
import type { Actor } from './actor';
import type { Player } from './player';

/** Anything a child can climb onto. The ride moves the child until they jump off. */
export interface Ride {
  who: Player | null; readonly at: { x: number; y: number; z: number }; readonly r?: number; readonly jumpIn?: boolean;
  /** Runs every step while somebody is on it. */
  tick(p: Player, c: Controls): void;
  /** Speed the child leaves with. */
  leave(p: Player): THREE.Vector3;
  start?(p: Player): void;
  /** The jump button; true if the ride used it, otherwise the child gets off. */
  jump?(p: Player): boolean;
  /** Worth shouting about. */
  thrill?(p: Player): boolean;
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
  thrill() { return Math.abs(this.body.linvel().z) > 2.8; }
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
  constructor(readonly mesh: THREE.Object3D, r = 0.86, h = 0.31) {
    this.seats = [0, 1, 2, 3].map(i => { const me = this, at = { x: 0, y: mesh.position.y + 0.5, z: 0 }; return { who: null, at, tick(p, c) { me.push(c); const q = me.a + i * Math.PI / 2 + Math.PI / 4; p.yaw = q + Math.PI; p.place(mesh.position.x + Math.sin(q) * r, mesh.position.y + h, mesh.position.z + Math.cos(q) * r); p.rig.anim = Math.abs(me.w) > 4 ? 'cheer' : 'reach'; }, leave(p) { const f = me.w * 0.7; if (Math.abs(me.w) > 3.4) p.dizzy = 1.8; return new THREE.Vector3(Math.sin(p.yaw + Math.PI) * 2.2 + Math.cos(p.yaw) * f, 3, Math.cos(p.yaw + Math.PI) * 2.2 - Math.sin(p.yaw) * f); }, thrill: () => Math.abs(me.w) > 5 } as Ride; });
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
  leave(p: Player) { this.speed = 0; const y = groundY(this.at.x, this.at.z, p.pos.y); this.at.y = Math.max(y, p.pos.y) + 0.3; this.col.setTranslation({ x: this.at.x, y: this.at.y + 0.02, z: this.at.z }); this.col.setRotation(new THREE.Quaternion().setFromAxisAngle(V.set(0, 1, 0), this.yaw)); this.col.setEnabled(true); p.pos.x += Math.cos(p.yaw) * 0.8; p.pos.z -= Math.sin(p.yaw) * 0.8; return new THREE.Vector3(Math.cos(p.yaw) * 2, 3.2, -Math.sin(p.yaw) * 2); }
  reset() { if (this.who) return; const [x, z, r] = this.home; this.yaw = r; this.at.x = x; this.at.z = z; this.at.y = groundY(x, z, this.at.y) + 0.3; this.col.setTranslation({ x, y: this.at.y + 0.02, z }); this.col.setRotation(new THREE.Quaternion().setFromAxisAngle(V.set(0, 1, 0), r)); this.show(); }
  show() { const p = this.who, f = p ? p.rig.root.position : V.set(this.at.x, this.at.y - 0.3, this.at.z), a = groundY(f.x + Math.sin(this.yaw) * 0.5, f.z + Math.cos(this.yaw) * 0.5, f.y), b = groundY(f.x - Math.sin(this.yaw) * 0.5, f.z - Math.cos(this.yaw) * 0.5, f.y); this.root.position.copy(f); this.root.rotation.set(-clamp(a - b, -0.4, 0.4), p ? p.rig.root.rotation.y : this.yaw, 0, 'YXZ'); for (const w of this.wheels) w.rotation.x = this.roll; }
}

/** Jump into a cart, a wheelbarrow or a flamingo and let somebody pull, or paddle along yourself. */
export class Cart implements Ride {
  who: Player | null = null; readonly at: { x: number; y: number; z: number };
  constructor(readonly game: Game, readonly prop: Prop, private seat: number, private paddle: number) { this.at = prop.pos; }
  start(p: Player) { this.prop.unpin(); this.prop.steady(true); this.prop.touchedBy = p.slot; audio.impact(this.prop.def.snd, 5); }
  tick(p: Player, c: Controls) {
    const o = this.prop; if (o.dead || (o.holder as object | null) === p) { p.hop(); return; } const q = o.body.rotation(), v = o.body.linvel(); Q.set(q.x, q.y, q.z, q.w); V.set(0, 1, 0).applyQuaternion(Q); if (V.y < 0.45) { p.hop(); return; }
    o.idle = 0; const wet = o.wetFor > 0, m = Math.hypot(c.x, c.y), top = this.paddle * (wet ? 1.25 : 1), out = !BERLIN && o.pos.z > 43 ? (43 - o.pos.z) * 0.12 : 0;
    const [tx, tz] = p.clampOutward(c.x * top, c.y * top), [vx, vz] = p.clampOutward(v.x, v.z);
    if (m > 0.2 || out || vx !== v.x || vz !== v.z) o.body.setLinvel({ x: vx + (tx - vx) * (m > 0.2 ? 0.16 : 0), y: v.y, z: vz + (tz - vz) * (m > 0.2 ? 0.16 : 0) + out }, true);
    E.setFromQuaternion(Q, 'YXZ'); p.yaw = m > 0.2 ? Math.atan2(c.x, c.y) : p.yaw; const s = Math.hypot(v.x, v.z); p.place(o.pos.x, o.pos.y - o.half + this.seat - p.rig.legLen * 0.5, o.pos.z); p.rig.anim = s > 2.6 ? 'cheer' : 'sit';
  }
  leave() { this.prop.steady(this.game.players.some(q => q.held === this.prop)); const v = this.prop.body.linvel(); return new THREE.Vector3(v.x + 0.6, 4.2, v.z + 1.4); }
}
/** How each thing with wheels (or a spring) feels: top speed, seat height (0 stands), turning, and which way the model faces. */
const FEEL: Record<string, [push: number, seat: number, turn: number, side: number, bounce?: number]> = { skateboard: [7, 0, 3.6, 1], scooter: [6.6, 0, 4, 1], bici_a: [8, 0.56, 3.2, 0], bici_b: [8, 0.56, 3.2, 0], salta_a: [4.6, 0.6, 5, 0, 5], salta_b: [4.6, 0.6, 5, 0, 5], sanki: [4.4, 0.3, 2.8, 0], jabluszko: [4.2, 0.2, 4.4, 0] };
const SLEDS = new Set(['sanki', 'jabluszko']);
/** Skateboard, scooter, bicycle and space hopper: hop on, lean, roll. The jump button jumps; the grab button gets off. */
export class Board implements Ride {
  who: Player | null = null; readonly at: { x: number; y: number; z: number }; v = 0; private q = new THREE.Quaternion(); private f: (typeof FEEL)[string]; private rung = -9; private squash = 0;
  constructor(readonly game: Game, readonly prop: Prop) { this.at = prop.pos; this.f = FEEL[prop.id] ?? FEEL.skateboard; }
  start(p: Player) { this.v = 2.5; this.climb = 0; this.prop.unpin(); this.prop.touchedBy = p.slot; this.prop.take(this); p.setGhost(false); p.teleport(this.prop.pos.x, groundY(this.prop.pos.x, this.prop.pos.z, this.prop.pos.y) + 0.05, this.prop.pos.z); if (this.f[1]) p.yaw = E.setFromQuaternion(this.prop.mesh.quaternion, 'YXZ').y; }
  thrill(p: Player) { return this.v > 5.6 || (!this.f[4] && !p.grounded); }
  jump(p: Player) { if (this.f[4]) { if (p.grounded || p.vel.y < 0) this.big = true; return true; } p.ollie(5.6); return true; }
  private big = false; private y = 0; private climb = 0;
  tick(p: Player, c: Controls) {
    const [push0, seat, turn, side, bounce] = this.f, sled = SLEDS.has(this.prop.id), slick = sled && PL && (snowAt(p.pos.x, p.pos.z) || onIce(p.pos.x, p.pos.z)), push = push0 * (sled ? (slick ? 1.5 : 0.8) : 1), m = Math.min(1, Math.hypot(c.x, c.y)), g = groundY(p.pos.x, p.pos.z, p.pos.y), a = groundY(p.pos.x + Math.sin(p.yaw), p.pos.z + Math.cos(p.yaw), p.pos.y); if (m > 0.15) { const quick = turn * (1 + clamp(1 - this.v / 4) * 2.2) * STEP; p.yaw += clamp(angDiff(p.yaw, Math.atan2(c.x, c.y)), -quick, quick); }
    this.v = clamp(this.v + (m * push * (1 + clamp(1 - this.v / 4) * 1.4) - this.v * (slick ? 0.75 : 0.9) + (g - a) * (bounce ? 0 : 16)) * STEP, 0, bounce ? 5.4 : 9.5); p.push(Math.sin(p.yaw) * this.v, Math.cos(p.yaw) * this.v); if (Math.hypot(p.vel.x, p.vel.z) < this.v * 0.4 && this.v > 2.2) this.v *= 0.88;
    if (bounce) { if (p.grounded && p.vel.y < 1) { this.squash = 1; if (m > 0.2 || this.big) { p.ollie(this.big ? 8.4 : bounce); audio.boing(); } this.big = false; } this.squash = damp(this.squash, 0, 7, STEP); this.prop.mesh.scale.set(1 + this.squash * 0.18, 1 - this.squash * 0.3, 1 + this.squash * 0.18); }
    // Shooting off the top of a ramp.
    const rise = (p.pos.y - this.y) / STEP; this.y = p.pos.y; if (p.grounded) this.climb = damp(this.climb, clamp(rise, -3, 5), 14, STEP); else { if (!bounce && this.climb > 0.9 && this.v > 3.4) { p.launch(Math.min(7.4, 1.6 + this.v * 0.72)); this.v = Math.min(9.5, this.v + 0.8); } this.climb = 0; }
    if (sled) { if (this.v > 6.2) this.game.tasks.done('sanki', p.pos); if (slick && this.v > 2 && Math.random() < 0.5) fx.bit(p.pos.x - Math.sin(p.yaw) * 0.6, p.pos.y + 0.08, p.pos.z - Math.cos(p.yaw) * 0.6, rand(-0.8, 0.8), rand(0.4, 1.4), rand(-0.8, 0.8), 0xffffff, rand(0.04, 0.09), 0.5); }
    p.rig.anim = seat && this.v > 6 && sled ? 'cheer' : seat ? 'drive' : this.v > 6 || !p.grounded ? 'cheer' : 'spin'; p.lift = seat ? seat - p.rig.legLen * 0.58 : 0.12; if (!bounce && !p.grounded && p.pos.y - g > 1.4) this.game.tasks.done('salto', p.pos);
    this.prop.body.setNextKinematicTranslation({ x: p.pos.x, y: p.pos.y + this.prop.half, z: p.pos.z }); this.prop.body.setNextKinematicRotation(this.q.setFromEuler(E.set(0, p.yaw - (side * Math.PI) / 2, 0))); if (!bounce && !sled && this.v > 2 && Math.random() < 0.12) audio.tock(0.35); if (p.wading > 0.45) p.hop();
    if (seat && !bounce && c.hit.ola && this.game.time - this.rung > 0.8) { this.rung = this.game.time; if (sled) audio.chime(); else audio.honk(1.5, 0.8); }
  }
  leave(p: Player) { p.lift = 0; this.prop.mesh.scale.setScalar(1); if (this.prop.holder === (this as object)) this.prop.release(new THREE.Vector3(Math.sin(p.yaw) * this.v * (this.f[1] ? 0.2 : 0.7), 0.4, Math.cos(p.yaw) * this.v * (this.f[1] ? 0.2 : 0.7))); p.pos.x += Math.cos(p.yaw) * 0.45; p.pos.z -= Math.sin(p.yaw) * 0.45; return new THREE.Vector3(Math.sin(p.yaw) * this.v * 0.6 + Math.cos(p.yaw), 4, Math.cos(p.yaw) * this.v * 0.6 - Math.sin(p.yaw)); }
  readonly isPlayer = false;
}

/** The windmill: four sails to hang on to, slowly going round. Leaning left or right hurries it along. */
export class Mill {
  a = 0.4; w = 0.42; readonly seats: Ride[] = []; private creakAt = 0;
  constructor(readonly game: Game, readonly mesh: THREE.Object3D, readonly c: { x: number; y: number; z: number }) {
    for (let i = 0; i < 4; i++) { const at = { x: 0, y: 0, z: 0 }, mill = this; let turned = 0; this.seats.push({ who: null, at, r: 0.9, start() { turned = 0; }, tick(p: Player, k: Controls) { const push = Math.abs(k.x) > 0.3 ? -Math.sign(k.x) : 0; mill.w = clamp(mill.w + push * STEP * 0.7, -1.3, 1.3); if (!push && Math.abs(mill.w) < 0.4) mill.w = damp(mill.w, mill.w < 0 ? -0.42 : 0.42, 1, STEP); mill.aim(i); turned += Math.abs(mill.w) * STEP; p.yaw = damp(p.yaw, 0, 6, STEP); p.place(at.x, at.y - 0.62 * p.rig.height - 0.2, at.z + 0.22); p.rig.inner.rotation.z = clamp(mill.w * 0.35, -0.4, 0.4); p.rig.anim = 'cheer'; if (turned > Math.PI * 2) { turned = 0; mill.game.tasks.done('molino', p.pos); p.cry('yuju', 4); } },
      thrill: () => at.y > mill.c.y + 1.2, leave: (p: Player) => { p.rig.inner.rotation.z = 0; const a = mill.a + i * Math.PI / 2, v = mill.w * 3.1 * 1.3; p.pos.z += 0.3; return new THREE.Vector3(-Math.cos(a) * v, 2.4 - Math.sin(a) * v, 2.4); } }); }
  }
  /** Where the tip of a sail is now: sail 0 points up when the angle is 0. */
  private aim(i: number) { const a = this.a + i * Math.PI / 2, o = this.seats[i].at; o.x = this.c.x - Math.sin(a) * 3.1; o.y = this.c.y + Math.cos(a) * 3.1; o.z = this.c.z; }
  fixed() { if (this.seats.every(s => !s.who)) this.w = damp(this.w, 0.42, 0.5, STEP); const was = Math.floor(this.a / 1.57); this.a += this.w * STEP; for (let i = 0; i < 4; i++) this.aim(i); if (Math.floor(this.a / 1.57) !== was && this.game.time > this.creakAt) { this.creakAt = this.game.time + 3; const v = this.game.nearness(this.mesh.position); if (v > 0.15) audio.rec.fx('creak', 0.35 * v, rand(0.85, 1.1)); } this.mesh.rotation.z = this.a; }
}

/** A closed loop sampled by distance, so everything on it moves at an even speed. */
class Loop {
  private c: THREE.CatmullRomCurve3; readonly length: number;
  constructor(pts: [number, number][], tension = 0.35, private fixedY?: number) { this.c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], 0, p[1])), true, 'catmullrom', tension); this.c.arcLengthDivisions = 400; this.length = this.c.getLength(); }
  at(s: number, out: THREE.Vector3) { const u = (((s / this.length) % 1) + 1) % 1; this.c.getPointAt(u, out); out.y = this.fixedY ?? heightAt(out.x, out.z); return out; }
}
interface Unit { root: THREE.Group; body: RAPIER.RigidBody; wheels: THREE.Object3D[]; back: number; wr: number; len: number; yaw: number }
const A = new THREE.Vector3(), Z = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler();

/** Road vehicle on a loop. It brakes for people, honks at them, and never runs anyone over. */
export class Traffic {
  s: number; speed = 0; units: Unit[] = []; loop: Loop; private wait = 0; private honkAt = -9; seats: Ride[] = []; stopFor = 0; alarm = 0; readonly pos = new THREE.Vector3(); yaw = 0; private roll = 0; stopsAt: number[] = []; private nextStop = 0;
  constructor(readonly game: Game, path: [number, number][], readonly cruise: number, start: number, readonly horn: number, readonly fixedY?: number) { this.loop = new Loop(path, 0.35, fixedY); this.s = start; }
  setStops(stops: number[]) { this.stopsAt = stops.slice().sort((a, b) => a - b); const u = ((this.s % this.loop.length) + this.loop.length) % this.loop.length, idx = this.stopsAt.findIndex(v => v >= u); this.nextStop = idx >= 0 ? idx : 0; }
  add(id: string, back: number, len: number, w: number, h: number, paint?: number, wheel = 'wheel_car') {
    const root = new THREE.Group(), m = meta(id), b = part(id); if (paint) b.geometry = repaint(geo(id), 0xd64a40, paint); root.add(b); const wheels: THREE.Object3D[] = [];
    for (const p of m.wheels ?? []) { const o = part(wheel); o.position.set(p[0], p[1], p[2]); root.add(o); wheels.push(o); } this.game.scene.add(root);
    const body = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased()); world.createCollider(RAPIER.ColliderDesc.cuboid(w / 2, h / 2, len / 2).setTranslation(0, h / 2 + 0.08, 0).setCollisionGroups(G.world), body);
    const u: Unit = { root, body, wheels, back, wr: m.wr ?? 0.3, len, yaw: 0 }; this.units.push(u); this.pose(u, true); return u;
  }
  /** How far along the loop this spot is. */
  near(x: number, z: number) { let best = 0, bd = 1e9; for (let s = 0; s < this.loop.length; s += 0.5) { this.loop.at(s, A); const d = Math.hypot(A.x - x, A.z - z); if (d < bd) { bd = d; best = s; } } return best; }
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
    const u = this.units[i], metro = this.fixedY !== undefined;
    for (const [x, y, z] of spots) {
      const at = { x: 0, y: 0, z: 0 }, w = (o: { x: number; y: number; z: number }) => { V.set(x, y, z).applyQuaternion(u.root.quaternion).add(u.root.position); o.x = V.x; o.y = V.y; o.z = V.z; };
      this.seats.push({ who: null, at, r: metro ? 0.9 : undefined, jumpIn: metro, move: () => w(at), tick(p: Player) { w(at); p.yaw = u.yaw; p.place(at.x, at.y - p.rig.legLen * 0.56, at.z); p.rig.anim = 'sit'; }, leave: () => { if (metro) return new THREE.Vector3(0, 4.2, Math.sign(7 - at.z) * 3.1); const q = x < 0 ? -1 : 1; return new THREE.Vector3(Math.cos(u.yaw) * 3.2 * q, 3, -Math.sin(u.yaw) * 3.2 * q); } } as Ride & { move: () => void });
    }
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
