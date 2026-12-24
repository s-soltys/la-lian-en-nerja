import * as THREE from 'three';
import { audio } from '../core/audio';
import { angDiff, clamp, damp, pick, rand } from '../core/model';
import { G, STEP, ray } from '../core/physics';
import { fx } from '../game/fx';
import type { Game } from '../game/game';
import { meta, part } from '../world/assets';
import { findPath, walkable } from '../world/nav';
import type { Prop } from '../world/props';
import { heightAt, waterAt } from '../world/terrain';
import type { Player } from './player';

export type Kind = 'zolnierz' | 'myszka' | 'zabka' | 'pingwin' | 'kurzak' | 'piesek' | 'lala' | 'misio' | 'robocik' | 'dinek' | 'kaczka' | 'kaczka_b' | 'osmiornica';
interface Nature { pic: string; hi: string[]; speed: number; /** Gets about by hopping. */ hop?: number; voice: string; metal?: boolean }
export const NATURE: Record<Kind, Nature> = {
  zolnierz: { pic: '💂', hi: ['🫡', 'Rataplán! 🥁'], speed: 1.7, voice: 'drum', metal: true }, myszka: { pic: '🐭', hi: ['¡Iiiik!', '🐭💛'], speed: 2.7, voice: 'mouse', metal: true }, zabka: { pic: '🐸', hi: ['¡Croac!', '🐸👋'], speed: 1.9, hop: 4.2, voice: 'frog', metal: true },
  pingwin: { pic: '🐧', hi: ['🐧👋', '¡Noot!'], speed: 1.3, voice: 'penguin', metal: true }, kurzak: { pic: '🌫️', hi: ['🌫️👀'], speed: 2.4, hop: 1.6, voice: 'puff' }, piesek: { pic: '🎈', hi: ['¡Guau! 🎈', '🐶💛'], speed: 2.4, hop: 2.4, voice: 'balloon' },
  lala: { pic: '👧', hi: ['¡Mamá!', '💃👋'], speed: 1.7, voice: 'doll' }, misio: { pic: '🧸', hi: ['🧸💛', '🤗'], speed: 1.4, voice: 'bear' }, robocik: { pic: '🤖', hi: ['Bip, bip!', '🤖👋'], speed: 1.6, voice: 'robot', metal: true },
  dinek: { pic: '🦖', hi: ['¡Rrraaa!', '🦖👋'], speed: 2, voice: 'dino' }, kaczka: { pic: '🐥', hi: ['¡Pío!', '🐥💛'], speed: 1.8, voice: 'duckling' }, kaczka_b: { pic: '🦆', hi: ['¡Cua, cua!', '🦆👋'], speed: 1.6, voice: 'duck' }, osmiornica: { pic: '🐙', hi: ['🐙👋👋👋', '¡Blub!'], speed: 1.2, voice: 'octopus' }
};
type Mood = 'idle' | 'dance' | 'cheer' | 'laugh' | 'shiver' | 'sleep' | 'wave' | 'hug' | 'march' | 'roar' | 'slide' | 'spin' | 'salute' | 'off';
/** A little play is written as a generator: every `yield` is one step of time. */
export type Act = Generator<void, void, void>;
const V = new THREE.Vector3(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), RX = new THREE.Vector3(1, 0, 0), RZ = new THREE.Vector3(0, 0, 1), NOBODY = { isPlayer: false };
export const AIR = NOBODY;

/** A toy that walks about by itself. Its body is an ordinary loose thing, so it can be picked up, thrown, kicked or fired from a cannon. */
export class Toy {
  readonly n: Nature; readonly foot: number; readonly top: number; readonly key: boolean; yaw: number; mode: 'free' | 'held' | 'air' | 'seat' = 'free'; mood: Mood = 'idle'; show: Show | null = null; follow: { p: Player; till: number } | null = null; grounded = true;
  /** Turns of the key still to run off. */ wound = 0; turbo = 0; busyTill = 0; asleep = false; met = new Set<Toy>(); ink: { c: number; left: number } | null = null; swum = false; far = false; restTill: number;
  private vx = 0; private vz = 0; private path: [number, number][] | null = null; private goal: [number, number] | null = null; private stuck = 0; private lost = 0; private downFor = 0; private walked = rand(9); private legs: THREE.Mesh[] = []; private handle: THREE.Mesh | null = null; private lean = 0; private squash = 0; private hopAt = 0; /** How fast it meant to go. */ private pace = 0; private roam: [number, number] | null = null; private chirpAt = 0; private step = 0;
  constructor(readonly g: Game, readonly prop: Prop, readonly kind: Kind, readonly id: string, yaw: number) {
    this.n = NATURE[kind]; const m = meta(kind); this.foot = -m.foot; this.top = prop.mesh.geometry.boundingBox!.max.y; this.yaw = yaw; this.restTill = rand(4); prop.alive = this;
    for (const l of (m.legs ?? []) as number[][]) { const o = part(`${kind}_noga`); o.position.set(l[0], l[1], l[2]); prop.mesh.add(o); this.legs.push(o); } this.key = !!m.key && kind !== 'zabka'; if (m.key && this.key) { this.handle = part('kluczyk'); this.handle.position.set(m.key[0], m.key[1], m.key[2]); prop.mesh.add(this.handle); }
    this.stand();
  }
  /** Stands in for a person where only feet matter. */
  readonly shoes = (() => { const me = this; return { isPlayer: false, get pos() { return { x: me.x, y: me.floor, z: me.z }; }, get grounded() { return me.grounded; } }; })();
  get pos() { return this.prop.pos; } get x() { return this.prop.pos.x; } get z() { return this.prop.pos.z; } get floor() { return this.prop.pos.y - this.foot; }
  dist(x: number, z: number) { return Math.hypot(this.x - x, this.z - z); }
  to(o: Toy) { return this.dist(o.x, o.z); }
  /** Ready to play. */
  get idle() { return this.mode === 'free' && !this.show && !this.follow && this.turbo <= 0 && this.g.time > this.busyTill && !this.asleep; }
  say(text: string, life = 1.3, size = 0.85) { if (this.g.nearness(this.pos) > 0.15) fx.say(this.prop.mesh, this.top + 0.18, text, { life, size }); }
  chirp(v = 1) { const t = this.g.time; if (t < this.chirpAt) return; this.chirpAt = t + 0.35; const k = this.g.nearness(this.pos); if (k > 0.08) audio.chirp(this.n.voice, k * v); }
  hop(v = 3.4) { if (!this.grounded || this.mode !== 'free') return; const l = this.prop.body.linvel(); this.prop.body.setLinvel({ x: l.x, y: v, z: l.z }, true); this.squash = -0.5; this.grounded = false; }
  face(x: number, z: number, rate = 9) { this.turn(Math.atan2(x - this.x, z - this.z), rate); }
  look(o: { x: number; z: number }, rate = 9) { this.face(o.x, o.z, rate); }
  turn(to: number, rate: number) { this.yaw += clamp(angDiff(this.yaw, to), -rate * STEP, rate * STEP); }
  stop() { this.vx = this.vz = 0; this.path = null; this.goal = null; }
  /** Straight ahead at this speed. */
  run(v: number) { this.vx = Math.sin(this.yaw) * v; this.vz = Math.cos(this.yaw) * v; }
  steer(x: number, z: number, v: number) { const dx = x - this.x, dz = z - this.z; this.turn(Math.atan2(dx, dz), 10); const k = v * clamp(1.2 - Math.abs(angDiff(this.yaw, Math.atan2(dx, dz))) * 0.6, 0.2, 1); this.run(k); }
  /** Walk to a spot, round whatever is in the way. True once there. */
  goTo(x: number, z: number, v: number, near = 0.5): boolean {
    const d = this.dist(x, z); if (d < near) { this.stop(); return true; }
    if (!this.goal || Math.hypot(this.goal[0] - x, this.goal[1] - z) > 1 || !this.path) { if (this.g.time < this.lost) { this.vx = this.vz = 0; return false; } this.path = d < 3 ? [[x, z]] : findPath(this.x, this.z, x, z); this.goal = [x, z]; if (!this.path) { this.lost = this.g.time + 2; return false; } }
    while (this.path.length > 1 && this.dist(...this.path[0]) < 0.6) this.path.shift(); const [tx, tz] = this.path[0]; if (this.path.length === 1 && this.dist(tx, tz) < near) { this.stop(); return true; } this.steer(tx, tz, v);
    const l = this.prop.body.linvel(); if (Math.hypot(l.x, l.z) < v * 0.3) { this.stuck += STEP; if (this.stuck > 0.7) { this.hop(4.4); this.path = null; this.stuck = 0; } } else this.stuck = 0; return false;
  }
  /** Upright again, and in charge of its own feet. */
  stand() { this.pace = 9; const b = this.prop.body; this.mode = 'free'; b.setEnabledRotations(false, false, false, true); b.setRotation(Q.setFromAxisAngle(UP, this.yaw), true); b.setAngvel({ x: 0, y: 0, z: 0 }, true); this.prop.knock = 0; }
  /** Knocked off its feet. */
  tumble(from?: { x: number; z: number }, k = 3) { if (this.mode !== 'free') return; this.show?.stop(this); this.mode = 'air'; this.downFor = 0; this.follow = null; this.stop(); const b = this.prop.body; b.setEnabledRotations(true, true, true, true); if (from) { const dx = this.x - from.x, dz = this.z - from.z, l = Math.hypot(dx, dz) || 1; b.setLinvel({ x: (dx / l) * k, y: 2.6, z: (dz / l) * k }, true); b.setAngvel({ x: (dz / l) * 7, y: rand(-3, 3), z: (-dx / l) * 7 }, true); } this.say('💥'); this.chirp(); }
  /** Sit on something that moves; `at` is where the feet go. */
  sit(x: number, y: number, z: number, yaw: number) { if (this.prop.holder !== AIR) { this.prop.take(AIR); this.mode = 'seat'; this.stop(); } this.yaw = yaw; this.prop.body.setNextKinematicTranslation({ x, y: y + this.foot, z }); this.prop.body.setNextKinematicRotation(Q.setFromAxisAngle(UP, yaw)); }
  leave(vx = 0, vy = 3, vz = 0) { if (this.mode !== 'seat') return; this.prop.release(V.set(vx, vy, vz)); this.stand(); }
  /** Something nice happened. */
  cheer(text: string, secs = 1.4) { this.mood = 'cheer'; this.busyTill = this.g.time + secs; this.stop(); this.say(text, secs + 0.3); this.chirp(); this.hop(3); }

  fixed(land: { dark: boolean; music(x: number, z: number): boolean; trail(p: Player, d: number): THREE.Vector3; friend(t: Toy): void }) {
    const p = this.prop, b = p.body, t = this.g.time;
    if (p.dead) return;
    if (this.mode === 'seat') { if (p.holder !== AIR) { this.mode = 'held'; } else return; }
    if (p.holder) { if (this.mode !== 'held') { this.show?.stop(this); this.follow = null; this.stop(); this.mode = 'held'; this.mood = 'idle'; this.asleep = false; if ((p.holder as { isPlayer: boolean }).isPlayer) { this.say(pick(['😮', '🤩', '😆'])); this.chirp(); } } return; }
    if (this.mode === 'held') {
      const l = b.linvel(), fast = Math.hypot(l.x, l.y, l.z) > 3.2; const e = new THREE.Euler().setFromQuaternion(p.mesh.quaternion, 'YXZ'); this.yaw = e.y;
      if (this.wound > 0 && !fast) { this.stand(); this.turbo = 1.6 + this.wound * 0.9; this.wound = 0; this.say('💨💨', 1); audio.rise(); }
      else if (fast) { this.mode = 'air'; this.downFor = 0; b.setEnabledRotations(true, true, true, true); this.say(pick(['¡Yujuuu!', '🤸', '¡Uaaa!'])); this.chirp(); }
      else { this.stand(); this.busyTill = t + 0.6; land.friend(this); }
    }
    if (this.mode === 'air') {
      this.downFor += STEP; const l = b.linvel(), v = Math.hypot(l.x, l.y, l.z), wet = p.wetFor > 0; if ((v < 0.8 && this.downFor > 0.7) || this.downFor > 5 || (wet && this.downFor > 0.8)) { Q.setFromEuler(new THREE.Euler(0, 0, 0)); this.stand(); this.grounded = true; if (!wet) this.hop(3.2); this.busyTill = t + 1.3; this.mood = 'idle'; this.say(pick(['😵‍💫', '⭐💫', '😤', '😂'])); }
      return;
    }
    // On its own feet.
    const at = b.translation(), l = b.linvel(), w = waterAt(at.x, at.z, t), swim = w !== null && at.y - this.foot < w - 0.1; const d = ray(at.x, at.y, at.z, 0, -1, 0, this.foot + 0.3, G.rayWorld); const was = this.grounded; this.grounded = swim || (l.y < 1 && d !== null && d < this.foot + 0.1); if (this.grounded && !was) this.squash = 0.6;
    p.knock = 0; if (this.turbo <= 0 && Math.hypot(l.x, l.z) > this.pace + 2.4) { this.tumble(); return; } // hit by something if (t - p.thrownAt < 0.1 && Math.hypot(l.x, l.z) > 2.5) { this.tumble(); return; }
    if (this.far) { b.setLinvel({ x: 0, y: l.y, z: 0 }, false); return; }
    if (this.turbo > 0) { this.turbo -= STEP; this.run(7); if (Math.hypot(l.x, l.z) < 1.6 && this.turbo < 1.5) this.yaw += rand(1.6, 3); if (Math.random() < 0.3) fx.dust(this.x, this.floor, this.z, 1); if (this.turbo <= 0) { this.stop(); this.mood = 'spin'; this.busyTill = t + 1.2; this.say('😵‍💫'); } }
    else if (this.show) { /* the play moves its actors */ }
    else if (this.asleep) { this.stop(); this.mood = 'sleep'; if (!land.dark) { this.asleep = false; this.mood = 'idle'; this.say('🥱'); } else if (Math.random() < 0.004) this.say('💤', 1.4, 0.7); }
    else if (this.follow) { const f = this.follow; if (t > f.till || !f.p.active) { this.follow = null; this.stop(); this.mood = 'wave'; this.busyTill = t + 1; } else { this.mood = 'idle'; } }
    else if (t < this.busyTill) this.stop();
    else if (land.music(this.x, this.z)) { this.stop(); this.mood = 'dance'; this.yaw += STEP * 1.5 * (this.id.charCodeAt(this.id.length - 1) % 2 ? 1 : -1); if (this.grounded && Math.floor(t * 2.2) !== Math.floor((t - STEP) * 2.2)) this.hop(2.2); }
    else this.wander(t, land.dark);
    // Hoppers hop, everybody else walks.
    let vx = this.vx, vz = this.vz; const go = Math.hypot(vx, vz); if (this.n.hop && go > 0.3 && !swim) { if (this.grounded) { if (t > this.hopAt) { this.hop(this.n.hop); this.hopAt = t + 0.42; } else vx = vz = 0; } }
    const k = this.grounded ? 12 : 3; b.setLinvel({ x: damp(l.x, vx, k, STEP), y: this.grounded && this.squash === -0.5 ? Math.max(l.y, b.linvel().y) : b.linvel().y, z: damp(l.z, vz, k, STEP) }, true); { const v = b.linvel(); this.pace = Math.hypot(v.x, v.z); } b.setRotation(Q.setFromAxisAngle(UP, this.yaw), true);
    this.walked += go * STEP; this.step += go * STEP; if (go > 0.4) p.idle = 0;
    // Paint sticks to small feet too.
    if (this.step > 0.42 && this.grounded) { this.step = 0; const c = fx.paintAt(this.x, this.z); if (c !== null) this.ink = { c, left: 16 }; if (this.ink) { fx.mark(this.x, this.z, 0.07, 0.1, this.yaw, this.ink.c, 40); if (--this.ink.left <= 0) this.ink = null; } }
  }
  private wander(t: number, dark: boolean) {
    this.mood = 'idle'; if (dark && t > this.restTill) { this.asleep = true; this.stop(); this.say('🥱💤'); return; }
    if (this.roam) { if (this.goTo(this.roam[0], this.roam[1], this.n.speed * 0.6, 0.7) || t > this.restTill + 9) { this.roam = null; this.restTill = t + rand(1.5, 6); this.stop(); } return; }
    if (t < this.restTill) { this.stop(); if (Math.random() < 0.004) this.yaw += rand(-1, 1); return; }
    // Nobody strays far from the place where they belong.
    const h = this.prop.home.p; for (let i = 0; i < 5; i++) { const x = h.x + rand(-6, 6), z = h.z + rand(-5, 5); if (walkable(x, z)) { this.roam = [x, z]; this.restTill = t; return; } } this.restTill = t + 3;
  }
  frame(dt: number) {
    const m = this.prop.mesh, t = this.g.time, w = this.walked * 5.4, going = this.mode === 'free' && Math.hypot(this.vx, this.vz) > 0.25 && this.grounded; if (this.far) return;
    let lift = 0, pitch = 0, roll = 0, sq = this.squash = damp(this.squash, 0, 9, dt), yaw = 0; const mood = this.mode === 'free' ? this.mood : this.mode === 'held' ? 'shiver' : this.mode === 'seat' ? 'wave' : 'idle';
    if (going) { roll = Math.sin(w) * (this.n.hop ? 0 : 0.09); lift = this.n.hop ? 0 : Math.abs(Math.cos(w)) * 0.05; pitch = 0.05; }
    if (this.mode === 'air') { this.legs.forEach((o, i) => (o.rotation.x = Math.sin(t * 22 + i * 3) * 0.9)); if (this.handle) this.handle.rotation.z += dt * 9; m.scale.setScalar(1); return; }
    switch (mood) {
      case 'dance': { const s = Math.sin(t * 7.2 + this.top * 9); roll += s * 0.2; lift += Math.abs(s) * 0.07; sq += Math.cos(t * 14.4) * 0.12; break; }
      case 'cheer': roll += Math.sin(t * 18) * 0.12; sq += Math.sin(t * 16) * 0.1; break; case 'laugh': pitch -= 0.15 + Math.sin(t * 22) * 0.06; sq += Math.sin(t * 22) * 0.08; break; case 'shiver': roll += Math.sin(t * 38) * 0.06; break;
      case 'sleep': roll = 1.35; lift = -this.foot * 0.55; sq += Math.sin(t * 2.2) * 0.06; break; case 'wave': roll += Math.sin(t * 7) * 0.14; break; case 'hug': pitch += 0.18; roll += Math.sin(t * 4) * 0.08; break; case 'march': pitch -= 0.04; break;
      case 'roar': pitch -= 0.3 + Math.sin(t * 34) * 0.03; sq -= 0.12; break; case 'slide': pitch = 1.45; lift = -this.foot * 0.62; break; case 'spin': yaw = t * 13; break; case 'salute': pitch -= 0.08; sq -= 0.06; break; case 'off': pitch = 0.35; break;
    }
    this.lean = damp(this.lean, pitch, 12, dt); m.position.y += lift; m.quaternion.multiply(Q.setFromAxisAngle(UP, yaw)).multiply(Q.setFromAxisAngle(RX, this.lean)).multiply(Q.setFromAxisAngle(RZ, roll)); m.scale.set(1 + sq * 0.3, 1 - sq * 0.4, 1 + sq * 0.3); if (sq > 0) m.position.y -= sq * 0.3 * this.foot * 0.8;
    const k = mood === 'march' ? 0.95 : 0.55; this.legs.forEach((o, i) => (o.rotation.x = damp(o.rotation.x, going || mood === 'march' ? Math.sin((mood === 'march' ? t * 9 : w) + i * Math.PI) * k : this.mode === 'held' ? Math.sin(t * 16 + i * 3) * 0.8 : this.mode === 'seat' ? -1.3 : 0, 20, dt)));
    if (this.handle) this.handle.rotation.z += dt * (mood === 'off' ? 0 : this.turbo > 0 ? 30 : going ? 7 : 1.6);
  }
}

/** A short play for two or more toys. If one of them is taken away, the others look puzzled and it ends. */
export class Show {
  done = false;
  constructor(readonly cast: Toy[], private act: Act, readonly name: string) { for (const a of cast) { a.stop(); a.show = this; } }
  fixed() { if (this.done) return; if (this.cast.some(a => a.prop.dead)) { this.stop(); return; } if (this.act.next().done) this.end(); }
  private end() { this.done = true; for (const a of this.cast) if (a.show === this) { a.show = null; if (a.mode === 'seat') a.leave(); a.stop(); a.mood = 'idle'; a.busyTill = a.g.time + rand(1, 4); } }
  stop(who?: Toy) { if (this.done) return; const rest = this.cast.filter(a => a !== who); this.end(); if (who) for (const a of rest.slice(0, 2)) a.say('❓', 0.9); }
}
// ---------------------------------------------------------------- the language of the plays
function* wait(s: number): Act { for (let t = 0; t < s; t += STEP) yield; }
function* go(a: Toy, x: number, z: number, v = a.n.speed, near = 0.5, limit = 5): Act { for (let t = 0; t < limit && !a.goTo(x, z, v, near); t += STEP) yield; a.stop(); }
function* both(...acts: Act[]): Act { let on = acts; while (on.length) { on = on.filter(a => !a.next().done); if (on.length) yield; } }
function* meet(a: Toy, b: Toy, gap = 1): Act { const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, dx = a.x - b.x, dz = a.z - b.z, l = Math.hypot(dx, dz) || 1, k = gap / 2 / l; yield* both(go(a, mx + dx * k, mz + dz * k, a.n.speed * 1.2, 0.25, 3), go(b, mx - dx * k, mz - dz * k, b.n.speed * 1.2, 0.25, 3)); for (let t = 0; t < 0.3; t += STEP) { a.look(b.pos); b.look(a.pos); yield; } }
function* act(a: Toy, mood: Mood, s: number, say = ''): Act { a.mood = mood; if (say) { a.say(say, Math.max(0.9, s)); a.chirp(); } yield* wait(s); a.mood = 'idle'; }
function* jumps(a: Toy, n: number, v = 3): Act { for (let i = 0; i < n; i++) { a.hop(v); yield* wait(0.25); while (!a.grounded) yield; yield* wait(0.08); } }
function* orbit(a: Toy, c: () => { x: number; z: number }, r: number, turns: number, v: number, from = 0): Act { let d = from; for (let t = 0; t < 12 && d < turns * Math.PI * 2 + from; t += STEP) { d += (v / r) * STEP; const q = c(); a.steer(q.x + Math.sin(d + 0.5) * r, q.z + Math.cos(d + 0.5) * r, v); yield; } a.stop(); }
/** Jump in an arc and land on a chosen spot. */
function* leap(a: Toy, x: number, y: number, z: number, high = 1): Act { const x0 = a.x, y0 = a.floor, z0 = a.z, yaw = Math.atan2(x - x0, z - z0); a.chirp(); for (let u = 0; u < 1; u += STEP / 0.55) { a.sit(x0 + (x - x0) * u, y0 + (y - y0) * u + 4 * high * u * (1 - u), z0 + (z - z0) * u, yaw); yield; } }

type Play = (a: Toy, b: Toy) => Act;
/** What happens when two of these meet. The order of the names is the order of the actors. */
export const PLAYS: [Kind, Kind | '*', Play][] = [
  ['robocik', 'myszka', function* (a, b) {
    a.look(b.pos, 99); yield* both(act(a, 'roar', 0.8, 'Bip? 🐭❗'), act(b, 'shiver', 0.8, '😱')); const c = { x: a.x, z: a.z }; const run = orbit(b, () => c, 2.6, 2, 3.4, Math.atan2(b.x - c.x, b.z - c.z)); let t = 0; while (!run.next().done && t < 9) { a.goTo(b.x, b.z, 2.5, 0.3); t += STEP; if (Math.random() < 0.02) b.chirp(); yield; }
    // The mouse creeps up from behind and turns the key off.
    a.stop(); yield* act(a, 'shiver', 0.5, '❓'); yield* go(b, a.x - Math.sin(a.yaw) * 0.8, a.z - Math.cos(a.yaw) * 0.8, 1.2, 0.3, 3); b.look(a.pos, 99); yield* act(b, 'cheer', 0.5, '🔑🤫'); audio.tock(1); a.mood = 'off'; a.say('🔋…', 1.6); yield* act(b, 'laugh', 1.6, '😹'); audio.tock(1); a.mood = 'idle'; yield* both(act(a, 'cheer', 1, 'Bip bop! 😄'), jumps(b, 2)); } ],
  ['dinek', 'zolnierz', function* (a, b) {
    yield* meet(a, b, 1.8); yield* both(act(a, 'roar', 1.1, '¡Rrraaa!'), act(b, 'shiver', 1.1, '😨')); const x = b.x, z = b.z; yield* go(b, x + (x - a.x) * 1.5, z + (z - a.z) * 1.5, 3.2, 0.5, 2); yield* act(b, 'salute', 0.8, '🫡❗'); audio.toy('brass'); b.mood = 'march'; const end = go(b, a.x, a.z, 2.6, 1.1, 4); while (!end.next().done) { a.look(b.pos); yield; } yield* both(act(b, 'cheer', 0.8, '⚔️😤'), act(a, 'shiver', 0.8, '😳')); yield* go(a, a.x * 2 - b.x, a.z * 2 - b.z, 3.2, 0.5, 2); a.look(b.pos, 99); yield* both(act(a, 'laugh', 1.2, '😂'), act(b, 'laugh', 1.2, '🫡')); } ],
  ['lala', 'robocik', function* (a, b) { yield* meet(a, b, 0.9); yield* both(act(a, 'salute', 0.7, '💃❓'), act(b, 'salute', 0.7, '🤖❤️')); const c = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }, from = Math.atan2(a.x - c.x, a.z - c.z); a.say('🎶', 1.6); let n = 0; const tune = function* (): Act { for (let i = 0; i < 12; i++) { if (a.g.nearness(a.pos) > 0.3) audio.toy('bells'); n++; yield* wait(0.3); } }; yield* both(orbit(a, () => c, 0.75, 1.6, 1.7, from), orbit(b, () => c, 0.75, 1.6, 1.7, from + Math.PI), tune()); a.look(b.pos, 99); b.look(a.pos, 99); yield* both(act(a, 'spin', 1), act(b, 'cheer', 1, '👏')); } ],
  ['zabka', 'zabka', function* (a, b) { for (let i = 0; i < 4; i++) { const [p, q] = i % 2 ? [b, a] : [a, b], dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz) || 1; if (l > 1.6) yield* go(p, q.x - (dx / l) * 1.1, q.z - (dz / l) * 1.1, 2, 0.4, 2.5); const x = q.x + (dx / l) * 1.2, z = q.z + (dz / l) * 1.2; q.mood = 'shiver'; yield* leap(p, walkable(x, z) ? x : p.x, q.floor, walkable(x, z) ? z : p.z, 1.3); p.leave(0, 0, 0); q.mood = 'idle'; yield* wait(0.2); } yield* both(act(a, 'cheer', 1, '¡Croac!'), act(b, 'cheer', 1, '🐸🐸')); } ],
  ['zabka', '*', function* (a, b) { yield* go(a, b.x - 1.1, b.z, 2.4, 0.4, 3); a.look(b.pos, 99); yield* act(a, 'salute', 0.4, '🐸⤴️'); b.mood = 'shiver'; yield* leap(a, b.x, b.floor + b.foot + b.top - 0.05, b.z, 1); b.say('😳'); for (let t = 0; t < 1.3; t += STEP) { a.sit(b.x, b.floor + b.foot + b.top - 0.05 + Math.abs(Math.sin(t * 9)) * 0.12, b.z, a.yaw + STEP * 3); yield; } yield* leap(a, b.x + 1.2, heightAt(b.x + 1.2, b.z), b.z, 0.8); a.leave(0, 0, 0); yield* both(act(a, 'laugh', 1, '😝'), act(b, 'laugh', 1, '😂')); } ],
  ['pingwin', 'pingwin', function* (a, b) { yield* meet(a, b, 1.2); yield* both(act(a, 'salute', 0.7, '🏁'), act(b, 'salute', 0.7, '3, 2, 1…')); const yaw = rand(6.28); a.yaw = b.yaw = yaw; a.mood = b.mood = 'slide'; audio.slide(); const va = rand(4, 5.4), vb = rand(4, 5.4); for (let t = 0; t < 1.6; t += STEP) { const k = 1 - t / 2.4; a.run(va * k); b.run(vb * k); if (Math.random() < 0.3) fx.dust(a.x, a.floor, a.z, 1); yield; } a.stop(); b.stop(); const w = va > vb ? a : b, l = w === a ? b : a; l.look(w.pos, 99); yield* both(act(w, 'cheer', 1.3, '🥇🐧'), act(l, 'laugh', 1.3, '👏')); } ],
  ['pingwin', '*', function* (a, b) { const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1; yield* go(a, b.x - (dx / l) * 3.4, b.z - (dz / l) * 3.4, 1.8, 0.5, 3); a.look(b.pos, 99); yield* act(a, 'salute', 0.7, '🐧👀'); a.mood = 'slide'; audio.slide(); let hit = false; for (let t = 0; t < 1.5; t += STEP) { a.run(5.4 * (1 - t / 2)); if (!hit && a.to(b) < 1) { hit = true; audio.impact('soft', 7); b.hop(5); b.mood = 'spin'; b.say('😵‍💫'); } yield; } a.stop(); yield* act(a, 'shiver', 0.7, '😅'); b.look(a.pos, 99); yield* both(act(b, 'laugh', 1.1, '🤣'), act(a, 'laugh', 1.1, '😂')); } ],
  ['osmiornica', '*', function* (a, b) { yield* meet(b, a, 1); yield* act(a, 'wave', 0.6, '🐙🪶'); const t0 = b.g.time; b.say('😂😂', 2); a.mood = 'dance'; b.mood = 'laugh'; while (b.g.time - t0 < 2) { if (Math.random() < 0.05) b.hop(2); if (Math.random() < 0.05) b.chirp(); yield; } b.mood = 'idle'; yield* both(act(a, 'cheer', 0.9, '😜'), act(b, 'cheer', 0.9, '🤣')); } ],
  ['zolnierz', 'zolnierz', function* (a, b) { yield* meet(a, b, 1.1); yield* both(act(a, 'salute', 0.6, '🫡'), act(b, 'salute', 0.6, '🫡')); audio.toy('drum'); a.mood = b.mood = 'march'; const yaw = Math.round(a.yaw / 1.57) * 1.57; for (let i = 0; i < 4; i++) { for (let t = 0; t < 1.1; t += STEP) { a.turn(yaw + i * 1.57, 9); b.turn(yaw + i * 1.57, 9); a.run(1.5); b.run(1.5); yield; } if (a.g.nearness(a.pos) > 0.3 && i % 2) audio.toy('drum'); } a.stop(); b.stop(); a.look(b.pos, 99); b.look(a.pos, 99); yield* both(act(a, 'salute', 0.9, '🥁'), act(b, 'cheer', 0.9, '👍')); } ],
  ['zolnierz', 'lala', function* (a, b) { yield* meet(a, b, 0.9); yield* act(a, 'salute', 0.9, '🌹🫡'); fx.confetti(b.x, b.floor + 1, b.z, 10); yield* act(b, 'cheer', 0.9, '😍'); const c = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }, from = Math.atan2(a.x - c.x, a.z - c.z); yield* both(orbit(a, () => c, 0.7, 1.2, 1.6, from), orbit(b, () => c, 0.7, 1.2, 1.6, from + Math.PI)); yield* act(a, 'laugh', 0.8, '☺️'); } ],
  ['zolnierz', 'pingwin', function* (a, b) { yield* meet(a, b, 1); yield* act(a, 'salute', 0.6, '👉🚶'); a.mood = 'march'; b.mood = 'march'; for (let t = 0; t < 3.4; t += STEP) { a.turn(a.yaw + 0.5, 0.7); a.run(1.4); b.steer(a.x - Math.sin(a.yaw) * 0.9, a.z - Math.cos(a.yaw) * 0.9, 1.7); yield; } a.stop(); b.stop(); b.hop(3); yield* both(act(b, 'salute', 0.9, '🐧🫡'), act(a, 'laugh', 0.9, '😄')); } ],
  ['dinek', 'dinek', function* (a, b) { yield* meet(a, b, 1.6); yield* act(a, 'roar', 0.8, '¡Rrraaa!'); yield* act(b, 'roar', 0.8, '¡RRRAAA!'); const c = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }, from = Math.atan2(a.x - c.x, a.z - c.z); yield* both(orbit(a, () => c, 1.4, 1.5, 3.2, from), orbit(b, () => c, 1.4, 1.5, 3.2, from + Math.PI)); a.look(b.pos, 99); b.look(a.pos, 99); yield* both(jumps(a, 3, 2.6), jumps(b, 3, 2.6)); yield* both(act(a, 'laugh', 0.9, '🦖💛'), act(b, 'laugh', 0.9, '🦕')); } ],
  ['dinek', '*', function* (a, b) { // Piggyback.
    yield* meet(a, b, 1.1); yield* act(b, 'cheer', 0.6, '🏇❓'); yield* leap(b, a.x, a.floor + 0.62, a.z, 0.8); a.say('🦖💨', 1.4); const h = [a.x + rand(-5, 5), a.z + rand(-4, 4)]; for (let t = 0; t < 4; t += STEP) { a.goTo(h[0], h[1], 2.6, 0.8); b.sit(a.x - Math.sin(a.yaw) * 0.12, a.floor + 0.6 + Math.abs(Math.sin(t * 9)) * 0.06, a.z - Math.cos(a.yaw) * 0.12, a.yaw); yield; } a.stop(); yield* leap(b, a.x + Math.cos(a.yaw) * 1.1, a.floor, a.z - Math.sin(a.yaw) * 1.1, 0.8); b.leave(0, 0, 0); yield* both(act(b, 'cheer', 1, '🤩'), act(a, 'laugh', 1, '😄')); } ],
  ['kaczka_b', 'kaczka', function* (a, b) { yield* act(a, 'wave', 0.7, '¡Cua, cua!'); yield* go(b, a.x - Math.sin(a.yaw) * 0.8, a.z - Math.cos(a.yaw) * 0.8, 2.4, 0.4, 4); b.say('¡Pío!'); b.chirp(); for (let t = 0; t < 4; t += STEP) { a.turn(a.yaw + 0.6, 0.5); a.run(1.3); b.steer(a.x - Math.sin(a.yaw) * 0.85, a.z - Math.cos(a.yaw) * 0.85, 1.7); yield; } a.stop(); b.stop(); a.look(b.pos, 99); yield* both(act(a, 'hug', 1.1, '💛'), act(b, 'cheer', 1.1, '🐥💛')); } ],
  ['piesek', 'piesek', function* (a, b) { const c = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }, from = Math.atan2(a.x - c.x, a.z - c.z); yield* act(a, 'cheer', 0.5, '¡Guau! 🎈'); yield* both(orbit(a, () => c, 1.7, 1.6, 3, from), orbit(b, () => c, 1.7, 1.6, 3, from - 1.2)); yield* meet(a, b, 0.8); for (let i = 0; i < 3; i++) { a.hop(3.4); b.hop(3.4); audio.boing(); yield* wait(0.6); } yield* act(b, 'cheer', 0.8, '😄'); } ],
  ['piesek', 'myszka', function* (a, b) { yield* act(b, 'cheer', 0.6, '🐭👉🎈'); const c = { x: b.x, z: b.z }, run = orbit(b, () => c, 2.2, 1.8, 3.2, 0); while (!run.next().done) { a.goTo(b.x, b.z, 3, 0.4); if (Math.random() < 0.02) a.chirp(); yield; } a.stop(); yield* leap(b, a.x, a.floor + a.foot + a.top - 0.1, a.z, 1.2); audio.boing(); yield* leap(b, a.x + 1.4, heightAt(a.x + 1.4, a.z), a.z, 1.8); b.leave(0, 0, 0); yield* both(act(a, 'laugh', 1, '😆'), act(b, 'laugh', 1, '🤣')); } ],
  ['robocik', 'robocik', function* (a, b) { yield* meet(a, b, 1.1); yield* act(a, 'salute', 0.7, '0110? 🤖'); yield* act(b, 'salute', 0.7, '1011! 🤖'); yield* act(a, 'laugh', 0.6, 'Bip bip!'); for (let i = 0; i < 6; i++) { a.yaw += 1.57; b.yaw -= 1.57; a.hop(2); b.hop(2); a.chirp(); yield* wait(0.45); } a.look(b.pos, 99); b.look(a.pos, 99); yield* both(act(a, 'cheer', 0.9, '🤖🪩'), act(b, 'cheer', 0.9, '⚡')); } ],
  ['lala', 'lala', function* (a, b) { yield* meet(a, b, 0.8); for (let i = 0; i < 4; i++) { a.hop(1.8); b.hop(1.8); audio.impact('wood', 2.6); yield* wait(0.36); } yield* both(act(a, 'spin', 0.7, '👏'), act(b, 'spin', 0.7)); a.look(b.pos, 99); b.look(a.pos, 99); yield* both(act(a, 'laugh', 0.9, '👭💛'), act(b, 'laugh', 0.9)); } ],
  ['misio', '*', function* (a, b) { yield* meet(b, a, 0.75); yield* act(a, 'wave', 0.5, '🤗❓'); fx.ring(a.x, a.floor, a.z, 1.4, 0xf08fb8); yield* both(act(a, 'hug', 1.6, '🧸💛'), act(b, 'hug', 1.6)); yield* both(act(b, 'cheer', 0.9, '🥰'), act(a, 'laugh', 0.9)); } ],
  ['kurzak', '*', function* (a, b) { yield* meet(a, b, 0.9); yield* act(b, 'shiver', 0.8, '🤧…'); audio.chirp('puff', a.g.nearness(a.pos)); b.say('¡Achís! 🤧'); b.hop(2); for (let i = 0; i < 12; i++) fx.bit(a.x, a.floor + 0.3, a.z, rand(-1.4, 1.4), rand(0.4, 1.8), rand(-1.4, 1.4), 0xcfc6c4, rand(0.05, 0.12), 1, 0.8); a.yaw = Math.atan2(a.x - b.x, a.z - b.z); a.mood = 'spin'; for (let t = 0; t < 0.8; t += STEP) { a.run(5 * (1 - t)); yield; } a.stop(); yield* both(act(a, 'laugh', 1, '🌫️😂'), act(b, 'laugh', 1, '😅')); } ],
  ['myszka', '*', function* (a, b) { yield* go(a, b.x - Math.sin(b.yaw) * 0.9, b.z - Math.cos(b.yaw) * 0.9, 1.2, 0.35, 3); a.look(b.pos, 99); yield* act(a, 'shiver', 0.5, '🤫'); a.hop(3); a.say('¡IIIIK!'); a.chirp(); b.hop(4); yield* act(b, 'shiver', 0.7, '😱'); b.look(a.pos, 99); yield* both(act(a, 'laugh', 1.1, '😹'), act(b, 'laugh', 1.1, '😅')); } ],
  ['lala', '*', function* (a, b) { yield* meet(a, b, 0.9); yield* act(a, 'cheer', 0.7, '☕❓'); yield* act(b, 'cheer', 0.7, '😋'); for (let i = 0; i < 2; i++) { a.mood = 'salute'; b.mood = 'salute'; yield* wait(0.4); audio.impact('clay', 2.5); a.mood = b.mood = 'idle'; yield* wait(0.3); } yield* both(act(a, 'laugh', 0.9, '🫖💛'), act(b, 'laugh', 0.9)); } ],
  ['robocik', '*', function* (a, b) { yield* meet(a, b, 1.1); yield* act(a, 'salute', 0.9, '🔍 Bip…'); yield* act(b, 'shiver', 0.6, '👀'); yield* act(a, 'cheer', 0.8, 'Bip! ✅💛'); yield* both(jumps(a, 2, 2.4), jumps(b, 2, 2.4)); } ],
  ['zolnierz', '*', function* (a, b) { yield* meet(a, b, 1.1); yield* act(a, 'salute', 0.7, '✋🛑'); yield* act(b, 'shiver', 0.7, '😶'); yield* act(a, 'laugh', 0.6, '😄👉'); yield* both(act(a, 'salute', 0.9, '🫡'), act(b, 'salute', 0.9, '🫡')); } ],
  ['kaczka', 'kaczka', function* (a, b) { yield* meet(a, b, 0.7); for (let i = 0; i < 3; i++) { const p = i % 2 ? b : a; p.say('¡Pío!', 0.6); p.chirp(); p.hop(2.4); yield* wait(0.45); } const yaw = rand(6.28); for (let t = 0; t < 2.2; t += STEP) { a.turn(yaw, 6); a.run(2.2); b.steer(a.x, a.z, 2.5); yield; } a.stop(); b.stop(); yield* both(act(a, 'laugh', 0.8, '🐥'), act(b, 'laugh', 0.8, '🐥')); } ],
  ['kaczka_b', '*', function* (a, b) { yield* meet(a, b, 1); yield* act(a, 'wave', 0.7, '¡Cua, cua!'); yield* act(b, 'wave', 0.7, '👋'); yield* both(jumps(a, 2, 2.6), jumps(b, 2, 2.6)); } ],
  ['kaczka', '*', function* (a, b) { yield* act(a, 'cheer', 0.5, '¡Pío!'); for (let t = 0; t < 3; t += STEP) { b.turn(b.yaw + 0.5, 0.6); b.run(1.2); a.steer(b.x - Math.sin(b.yaw) * 0.9, b.z - Math.cos(b.yaw) * 0.9, 1.9); yield; } a.stop(); b.stop(); b.look(a.pos, 99); yield* act(b, 'laugh', 0.8, '😄🐥'); } ],
  ['piesek', '*', function* (a, b) { yield* go(a, b.x, b.z, 2.8, 1, 3); yield* jumps(a, 3, 3.4); a.say('🎈💛'); audio.boing(); yield* act(b, 'cheer', 0.9, '😊'); } ],
  ['kaczka', 'kaczka_b', function* (a, b) { yield* go(a, b.x, b.z, 2.4, 0.8, 4); yield* both(act(a, 'hug', 1.2, '🐥💛'), act(b, 'hug', 1.2, '¡Cua!')); } ]
];
/** The best play for a pair, with its actors in the right order. */
export function playFor(a: Toy, b: Toy): { cast: [Toy, Toy]; act: Play; name: string } {
  const find = (p: Toy, q: Toy, any: boolean) => PLAYS.find(([k, l]) => k === p.kind && (any ? l === '*' : l === q.kind)), name = [a.kind, b.kind].sort().join('+');
  for (const any of [false, true]) for (const [p, q] of [[a, b], [b, a]] as const) { const f = find(p, q, any); if (f) return { cast: [p, q], act: f[2], name }; } return { cast: [a, b], act: PLAYS[PLAYS.length - 2][2], name };
}
/** All soldiers in rows of three, once round the yard. */
export function* drill(list: Toy[]): Act {
  const c = { x: list.reduce((s, a) => s + a.x, 0) / list.length, z: list.reduce((s, a) => s + a.z, 0) / list.length }, at = (i: number) => [((i % 3) - 1) * 1.15, Math.floor(i / 3) * 1.15] as const; list[0].say('🥁❗', 1.4); yield* both(...list.map((a, i) => go(a, c.x + at(i)[0], c.z - at(i)[1], 2.2, 0.3, 4))); for (const a of list) { a.yaw = 0; a.mood = 'salute'; } audio.toy('drum'); yield* wait(0.9);
  for (const a of list) a.mood = 'march'; for (let k = 0; k < 6; k++) { const yaw = k * 1.57; if (list[0].g.nearness(list[0].pos) > 0.25) audio.toy('drum'); for (let t = 0; t < 1.4; t += STEP) { for (const a of list) { a.turn(yaw, 8); a.run(1.3); } yield; } } for (const a of list) { a.stop(); a.mood = 'salute'; } list[0].say('🫡', 1.2); yield* wait(1.1);
}
/** Climb on each other's shoulders, look proud, fall down. */
export function* pyramid(list: Toy[]): Act {
  const [a, ...up] = list; a.say('🤸❗', 1.2); a.mood = 'salute'; let y = a.floor + a.foot + a.top - 0.06; const hold: [Toy, number][] = []; const keep = () => { for (const [q, h] of hold) q.sit(a.x + Math.sin(a.g.time * 3 + h) * 0.03 * h, h, a.z, q.yaw); };
  for (const b of up) { const r = go(b, a.x + 1, a.z + 0.2, 2.4, 0.5, 4); while (!r.next().done) { keep(); yield; } const j = leap(b, a.x, y, a.z, 1.2); while (!j.next().done) { keep(); yield; } audio.chime(); hold.push([b, y]); y += b.foot + b.top - 0.05; }
  hold[hold.length - 1]?.[0].say('¡Tachán! 🎉', 1.6); fx.confetti(a.x, y, a.z, 24); for (let t = 0; t < 2; t += STEP) { keep(); yield; } a.mood = 'shiver'; for (let t = 0; t < 0.7; t += STEP) { keep(); yield; } for (const [b] of hold) { const s = rand(6.28); b.leave(Math.sin(s) * 2.4, 2.4, Math.cos(s) * 2.4); } audio.impact('wood', 6); yield* wait(0.9); for (const b of list) { b.mood = 'laugh'; } a.say('🤣', 1.2); yield* wait(1.2);
}
