import * as THREE from 'three';
import { AIR, PLAYS, Show, Toy, drill, playFor, pyramid, type Kind } from '../actors/zabawki';
import type { Actor } from '../actors/actor';
import type { Player } from '../actors/player';
import type { Ride } from '../actors/rides';
import { audio } from '../core/audio';
import type { Controls } from '../core/input';
import { clamp, damp, pick, rand } from '../core/model';
import { STEP } from '../core/physics';
import { meta, part } from '../world/assets';
import { BED, PAPER, TUB, VOLCANO } from '../world/pokoj';
import type { Prop, PropId } from '../world/props';
import { heightAt } from '../world/terrain';
import { RUN, SPOT, ZabawkiVillage } from '../world/zabawki';
import type { Extra } from './extra';
import { fx } from './fx';
import type { Game } from './game';
import type { Use } from './toys';

const V = new THREE.Vector3(), W = new THREE.Vector3(), KINDS = new Set(PLAYS.map(p => p[0])), TUNE = [0, 4, 7, 4, 5, 9, 7, 7, 4, 7, 12, 7, 9, 5, 7, 7];
/** The children's room: some fifty toys who play with each other, and everything there is to play with. */
export class ToyLand implements Extra {
  readonly toys: Toy[] = []; private v: ZabawkiVillage; private shows: Show[] = []; private byId = new Map<PropId, number>(); private friends = new Set<string>(); private directAt = 2; private trails: THREE.Vector3[][] = [[], []];
  /** The big light is off. */ dark = false; private pressed = false; private musicTill = 0; private tuneAt = 0; private tuneN = 0; private cranked = 0; private wakeTill = -9; private wakeAt = -9; private erupt = 0; private eruptAt = -9; private popped = [0, 0]; private marbles: { m: THREE.Object3D; s: number }[] = []; private runAt = -9; private hatch = new Map<Prop, number>(); private floats: { t: Toy; o: Prop; y: number; left: number }[] = []; private pulled = new Set<object>(); private bunnies = new Set<Toy>(); private swimmers = new Set<Toy>(); private guests: { t: Toy; seat: number }[] = []; private boarded = false; private drawn = 0; private stamped = 0; private pens = new Map<object, [number, number]>(); private inks = new Map<Actor, { c: number; left: number }>(); private drillAt = 14; private pyramidAt = 30; private wounds = new Set<Toy>(); private spun = 0; private flat: Path; private planeRide: Plane; private felled = -1;
  onLight: (on: boolean) => void = () => {};
  constructor(private g: Game) {
    this.v = g.village as ZabawkiVillage; for (const [id, x, z, ry] of this.v.folk) this.birth(id, x, z, ry); this.flat = new Path(RUN);
    const all = g.toys.all; for (const k of [0, 1]) all.push(new Zip(g, this.v.hook[k], k)); for (const [x, z, r] of [[-42.4, 5.6, 0.6], [-38.8, 7.8, 0.3]]) all.push(new Dino(g, this, x, z, r)); this.planeRide = new Plane(g, this.v.plane, this.v.propeller); all.push(...this.planeRide.seats);
  }
  private birth(id: PropId, x: number, z: number, ry: number, temp = false) { const n = (this.byId.get(id) ?? 0) + 1; this.byId.set(id, n); const p = this.g.village.add(id, x, z, { ry, temp }), t = new Toy(this.g, p, id as Kind, id + n, ry); this.toys.push(t); return t; }
  /** The toy behind a loose thing. */
  of(p: Prop | null) { return (p?.alive as Toy | null) ?? null; }
  private near(x: number, z: number, r: number) { return this.toys.filter(t => t.dist(x, z) < r); }

  // ---------------------------------------------------------------- what the toys ask about the room
  music(x: number, z: number) { return this.g.time < this.musicTill && Math.hypot(x - SPOT.box.x, z - SPOT.box.z) < 15 || this.g.radios.dance(x, z); }
  trail(p: Player, d: number) { const t = this.trails[p.slot]; let left = d; for (let i = t.length - 1; i > 0; i--) { const l = t[i].distanceTo(t[i - 1]); if (l >= left) return W.copy(t[i]).lerp(t[i - 1], left / l); left -= l; } return W.copy(t[0] ?? p.pos); }
  /** A child has put one toy down next to another: they play at once. */
  friend(a: Toy) {
    const b = this.toys.filter(q => q !== a && q.mode === 'free' && !q.show && q.to(a) < 2.6 && Math.abs(q.pos.y - a.pos.y) < 1.5).sort((p, q) => p.to(a) - q.to(a))[0]; if (!b) return; for (const t of [a, b]) { t.follow = null; t.asleep = false; t.busyTill = 0; }
    const f = this.play(a, b); if (!f || a.prop.touchedBy < 0) return; this.friends.add(f); this.g.tasks.progress('amigos', this.friends.size, a.pos); fx.ring(a.x, a.floor, a.z, 2, 0xf5c83e); audio.chime();
  }
  private play(a: Toy, b: Toy) { if (!KINDS.has(a.kind)) return null; const { cast, act, name } = playFor(a, b); this.shows.push(new Show(cast, act(...cast), name)); return name; }

  // ---------------------------------------------------------------- the director
  private direct(t: number) {
    this.shows = this.shows.filter(s => !s.done); if (t < this.directAt) return; this.directAt = t + 1.1; const kids = this.g.players.filter(p => p.active); if (!kids.length || this.dark) return;
    const here = this.toys.filter(a => a.idle && kids.some(p => p.dist(a.x, a.z) < 17)), busy = this.shows.filter(s => kids.some(p => p.dist(s.cast[0].x, s.cast[0].z) < 18)).length; if (busy >= 3) return;
    const men = here.filter(a => a.kind === 'zolnierz'); if (t > this.drillAt && men.length >= 4) { this.drillAt = t + 50; this.shows.push(new Show(men, drill(men), 'musztra')); return; }
    if (t > this.pyramidAt && here.length >= 4) { const big = here.filter(a => ['misio', 'dinek', 'robocik'].includes(a.kind))[0], up = big && here.filter(a => a !== big && a.to(big) < 8 && a.kind !== 'dinek' && a.kind !== 'osmiornica').slice(0, 3); if (up && up.length >= 2) { this.pyramidAt = t + 45; this.shows.push(new Show([big, ...up], pyramid([big, ...up]), 'piramida')); return; } }
    const pairs: [Toy, Toy, number][] = []; for (let i = 0; i < here.length; i++) for (let j = i + 1; j < here.length; j++) { const d = here[i].to(here[j]); if (d < 8) pairs.push([here[i], here[j], d + rand(5) + (here[i].met.has(here[j]) ? 7 : 0)]); } const p = pairs.sort((a, b) => a[2] - b[2])[0]; if (!p) return; p[0].met.add(p[1]); p[1].met.add(p[0]); this.play(p[0], p[1]);
  }

  // ---------------------------------------------------------------- shouts, gifts, kicks
  shout(p: Player, r: number, mega: boolean) {
    const g = this.g; for (const t of this.near(p.pos.x, p.pos.z, r)) {
      const d = p.dist(t.x, t.z); if (Math.abs(t.pos.y - p.pos.y) > 3.4 || t.mode === 'air') continue; g.tasks.greet(t.id); if (t.asleep) { t.asleep = false; t.mood = 'cheer'; t.busyTill = g.time + 1.5; t.restTill = g.time + 30; t.say('😲'); t.hop(4); continue; }
      if (t.kind === 'kurzak') { t.show?.stop(t); this.bunnies.add(t); g.tasks.progress('pelusas', this.bunnies.size, t.pos); t.say(pick(['¡Achís! 🤧', '😱💨'])); t.chirp(); t.yaw = Math.atan2(t.x - p.pos.x, t.z - p.pos.z); t.turbo = 0.9; for (let i = 0; i < 14; i++) fx.bit(t.x, t.floor + 0.3, t.z, rand(-1.6, 1.6), rand(0.4, 2), rand(-1.6, 1.6), 0xcfc6c4, rand(0.05, 0.13), 1.1, 0.8); continue; }
      if (t.show && !mega) continue; t.show?.stop(t); if (t.mode !== 'free') { t.say(pick(t.n.hi)); continue; } t.look(p.pos, 99); t.mood = 'wave'; t.busyTill = g.time + 0.9 + d * 0.05; if (mega) t.hop(4.4); setTimeout(() => { if (!t.prop.dead) { t.say(pick(t.n.hi)); t.chirp(); } }, d * 60); if (d < 7.5 || mega) t.follow = { p, till: g.time + 17 };
    }
    const G0 = SPOT.giant; if (Math.hypot(p.pos.x - G0.x, p.pos.z - G0.z) < (mega ? 19 : p.pos.y > 4 ? 11 : 0)) this.wake(p); for (const [e, n] of this.hatch) if (Math.hypot(e.pos.x - p.pos.x, e.pos.z - p.pos.z) < 3) this.hatch.set(e, n + 1); if (mega && Math.hypot(p.pos.x - VOLCANO.x, p.pos.z - VOLCANO.z) < 11) this.blow();
  }
  /** Shouting while holding a toy winds it up. */
  call(p: Player) { const t = this.of(p.held); if (!t?.key) return false; if (t.wound < 5) t.wound++; audio.tock(1); audio.tock(0.6); t.say('🔑'.repeat(Math.min(3, t.wound)) + (t.wound >= 3 ? '⚡' : ''), 0.9); this.wounds.add(t); this.g.tasks.progress('cuerda', this.wounds.size, t.pos); return true; }
  accept(p: Player, o: Prop) {
    const s = Math.sin(p.yaw), c = Math.cos(p.yaw), t = this.toys.filter(q => q.prop !== o && q.mode === 'free' && Math.abs(q.floor - p.pos.y) < 1.4).map(q => ({ q, d: p.dist(q.x, q.z), f: ((q.x - p.pos.x) * s + (q.z - p.pos.z) * c) / (p.dist(q.x, q.z) || 1) })).filter(k => k.d < 1.5 && k.f > 0.4).sort((a, b) => a.d - b.d)[0]?.q; if (!t || o.alive || o.def.kind === 'drag') return false;
    t.show?.stop(t); t.asleep = false; t.look(p.pos, 99); p.held = null; const g = this.g; g.tasks.more('kind', t.pos);
    if (o.id === 'balloon') { o.take(AIR); this.floats.push({ t, o, y: t.floor, left: 7 }); t.say('🎈😮'); t.chirp(); audio.rise(); g.tasks.done('globo', t.pos); return true; }
    const loves = (t.kind === 'piesek' && o.id === 'kosc') || (t.kind === 'myszka' && o.id === 'cheese') || (t.kind === 'dinek' && o.id === 'kosc') || (t.kind === 'robocik' && o.id === 'kluczyk') || (t.kind === 'lala' && ['cup', 'cake', 'flowercrown'].includes(o.id));
    if (o.def.food || loves) { audio.munch(); g.swallow(o); t.cheer(loves ? '😍💛' : '😋', 1.8); if (loves) { fx.confetti(t.x, t.floor + 1, t.z, 30); t.follow = { p, till: g.time + 40 }; } } else { o.release(V.set(s * 1.2, 3, c * 1.2), 3); t.cheer(o.def.plays ? '🎶🤩' : '🎁💛', 1.6); if (o.def.plays && o.def.plays !== 'gadget') audio.toy(o.def.plays); }
    return true;
  }
  kick(p: Player, x: number, z: number) { for (const t of this.near(x, z, 0.9)) if (t.mode === 'free' && Math.abs(t.floor - p.pos.y) < 1) { t.tumble(p.pos, 4.6); audio.impact('soft', 6); return true; } return false; }
  noise(x: number, z: number, r: number) { for (const t of this.near(x, z, r)) if (t.idle) { t.hop(3.6); t.say('❗'); t.look({ x, z }, 99); t.busyTill = this.g.time + 1; } }
  uses(p: Player, out: Use[]) {
    const at = (x: number, z: number, y: number, r: number, use: (q: Player) => void) => { if (p.dist(x, z) < r + 2.4) out.push({ x, y, z, r, use }); };
    at(SPOT.box.x, SPOT.box.z, 1.1, 3, q => this.crank(q)); SPOT.jacks.forEach(([x, z], i) => at(x, z, 0.9, 0.9, q => this.jack(i, q))); at(SPOT.run.x, -31.2, 1.4, 1, q => this.pour(q));
  }

  // ---------------------------------------------------------------- big things
  private crank(p: Player) { if (this.g.time < this.musicTill - 3) return; this.musicTill = this.g.time + 15; this.tuneAt = this.g.time; this.tuneN = 0; audio.tock(1); fx.say(this.v.ballerina, 2.9, '🎶💃', { life: 2 }); p.cry('mira', 6); this.cranked = 1; for (const t of this.near(SPOT.box.x, SPOT.box.z, 15)) if (!t.show) { t.asleep = false; t.busyTill = 0; } }
  private jack(i: number, p: Player | null) { if (this.popped[i] > 0) return; this.popped[i] = 3.2; const j = this.v.jacks[i]; audio.boing(); audio.rec.fx('popper', 0.6); fx.confetti(j.x, 1.4, j.z, 34); fx.say(j.man, 2.3, pick(['¡Sorpresa! 🤡', '¡Uaaa! 🤪']), { life: 1.6 }); this.g.tasks.done('pajac', V.set(j.x, 1, j.z).clone()); for (const q of this.g.players) if (q.active && !q.ride && q.dist(j.x, j.z) < 1.7) { q.launch(q.pos.y > 0.8 ? 11.5 : 7.4); q.cry('yuju', 2); } for (const t of this.near(j.x, j.z, 3.6)) if (t.mode === 'free') { t.show?.stop(t); if (t.dist(j.x, j.z) < 1.9) t.tumble(V.set(j.x, 0, j.z), 4); else { t.hop(4); t.say('😱'); t.busyTill = this.g.time + 1.2; } } void p; }
  private pour(p: Player) { if (this.g.time - this.runAt < 5) return; this.runAt = this.g.time; audio.rec.fx('marbles', 0.7); for (let i = 0; i < 4; i++) { const m = part((['kulka_r', 'kulka_b', 'kulka_y', 'kulka_g'] as const)[i]); this.g.scene.add(m); this.marbles.push({ m, s: -i * 1.3 }); } p.cry('mira', 5); }
  private wake(p: Player) { const t = this.g.time; if (t < this.wakeTill) return; this.wakeAt = t; this.wakeTill = t + 9; const G0 = SPOT.giant; audio.hum(120, 0.9, 0.5, 1.6); fx.say(this.v.giant, 6.9, '¡Uaaah! 🥱🧸', { life: 2.6, size: 2 }); this.g.tasks.done('oso', V.set(G0.x + 3, BED.top, G0.z + 4).clone()); for (const q of this.g.players) if (q.active && !q.ride && q.pos.y > BED.top - 0.5 && Math.abs(q.pos.x - BED.x) < BED.w / 2) { q.launch(9); q.cry('yuju', 2); } setTimeout(() => { fx.say(this.v.giant, 6.9, '🤗💛', { life: 2.4, size: 2 }); fx.confetti(G0.x, BED.top + 6, G0.z + 1, 60); }, 2300); void p; }
  private blow() { const t = this.g.time; if (t - this.eruptAt < 9) return; this.eruptAt = t; this.erupt = 3; const y = this.v.lava.position.y; audio.boom(); this.g.noise(VOLCANO.x, VOLCANO.z, 15); this.g.tasks.done('volcan', V.set(VOLCANO.x, y, VOLCANO.z).clone()); for (const q of this.g.players) if (q.active && !q.ride && q.dist(VOLCANO.x, VOLCANO.z) < 1.9 && q.pos.y > y - 0.9) { q.launch(13.5); q.cry('yuju', 1); } for (const a of this.near(VOLCANO.x, VOLCANO.z, 1.9)) if (a.pos.y > y - 0.6) { a.tumble(V.set(VOLCANO.x + rand(-1, 1), 0, VOLCANO.z), 5); const l = a.prop.body.linvel(); a.prop.body.setLinvel({ x: l.x, y: 13, z: l.z }, true); }
    for (let i = 0; i < 6; i++) { const o = this.g.village.add((['kulka_r', 'kulka_y'] as PropId[])[i % 2], VOLCANO.x, VOLCANO.z, { y: y + 0.3 + i * 0.1, temp: true }), a = i * 1.05 + rand(0.5); o.body.setLinvel({ x: Math.cos(a) * rand(3, 6), y: rand(8, 12), z: Math.sin(a) * rand(3, 6) }, true); o.touchedBy = 0; } }
  private ink(a: Actor, on: boolean) {
    if (!on) return; const x = a.pos.x, z = a.pos.z; for (const [px, pz, c] of SPOT.pots) if (Math.hypot(px - x, pz - z) < 2 && a.pos.y < 0.2) { if (this.inks.get(a)?.c !== c || this.inks.get(a)!.left < 20) { this.inks.set(a, { c, left: 34 }); a.dip(c, 34); if (Math.random() < 0.3) audio.impact('soft', 3); } return; }
  }
  /** Crayons and painted feet both leave their mark on the paper. */
  private sheet(x: number, z: number): [number, number] | null { const u = (x - PAPER.x) / (PAPER.hx * 2) + 0.5, v = (z - PAPER.z) / (PAPER.hz * 2) + 0.5; return u > 0.01 && u < 0.99 && v > 0.01 && v < 0.99 ? [u * 1280, v * 800] : null; }
  private draw(p: Player) {
    const o = p.held, c = o?.def.draws; if (!c || !p.grounded || p.pos.y > heightAt(p.pos.x, p.pos.z) + 0.2) { this.pens.delete(p); return; } const x = p.pos.x + Math.sin(p.yaw) * 0.5, z = p.pos.z + Math.cos(p.yaw) * 0.5, at = this.sheet(x, z), was = this.pens.get(p);
    if (!at) { this.pens.delete(p); if (p.rig.speed > 1 && Math.random() < 0.35) fx.mark(x, z, 0.09, 0.09, 0, c, 60); return; } if (!was) { this.pens.set(p, at); return; } const d = Math.hypot(at[0] - was[0], at[1] - was[1]); if (d < 7) return; const k = this.v.paper.getContext('2d')!; k.strokeStyle = `#${c.toString(16).padStart(6, '0')}`; k.lineCap = 'round'; k.lineWidth = 13; k.globalAlpha = 0.88; k.beginPath(); k.moveTo(...was); k.lineTo(...at); k.stroke(); this.v.sheet.needsUpdate = true; this.pens.set(p, at); this.drawn += d / 64; this.g.tasks.progress('dibujo', Math.floor(this.drawn / 6), p.pos); if (Math.random() < 0.12) audio.scribble();
  }
  /** A foot with paint on it comes down. */
  tread(a: Actor, x: number, z: number, yaw: number, c: number) { const at = this.sheet(x, z); if (!at) return; const k = this.v.paper.getContext('2d')!; k.save(); k.translate(...at); k.rotate(-yaw); k.fillStyle = `#${c.toString(16).padStart(6, '0')}`; k.globalAlpha = 0.9; k.beginPath(); k.ellipse(0, 1, 6, 9.5, 0, 0, 7); k.fill(); k.beginPath(); k.ellipse(0, -10, 5, 5, 0, 0, 7); k.fill(); k.restore(); this.v.sheet.needsUpdate = true; if (a.isPlayer) { this.stamped++; this.g.tasks.progress('huellas', Math.floor(this.stamped / 3), a.pos); } }

  // ---------------------------------------------------------------- every step
  fixed() {
    const g = this.g, t = g.time, kids = g.players.filter(p => p.active); for (const p of g.players) { const T = this.trails[p.slot]; if (!p.active) { T.length = 0; continue; } if (!T.length || T[T.length - 1].distanceTo(p.pos) > 0.3) { T.push(p.pos.clone()); if (T.length > 90) T.shift(); } }
    this.direct(t); const line = [0, 0]; for (const a of this.toys) { a.far = !kids.some(p => p.dist(a.x, a.z) < 32) && !a.show; if (a.follow && a.mode === 'free') { const p = a.follow.p, n = ++line[p.slot], to = this.trail(p, 0.5 + n * 0.85), d = a.dist(to.x, to.z); if (d > 0.45) a.steer(to.x, to.z, Math.min(6, a.n.speed * 0.9 + d * 1.6)); else { a.stop(); a.look(p.pos, 5); } if (d > 1.2 && Math.random() < 0.02) a.hop(4.4); if (d > 14) a.follow = null; } a.fixed(this); }
    for (const n of line) if (n >= 5) g.tasks.done('desfile', kids[0].pos); for (const s of this.shows) s.fixed();
    if (this.toys.some(a => a.prop.dead)) { for (let i = this.toys.length - 1; i >= 0; i--) if (this.toys[i].prop.dead) this.toys.splice(i, 1); }
    // The light switch on the floor answers to anybody's weight.
    { const S = SPOT.switch, on = kids.some(p => !p.ride && p.dist(S.x, S.z) < 1.05 && p.pos.y > 0.15 && p.grounded) || this.toys.some(a => a.mode === 'free' && a.dist(S.x, S.z) < 0.9 && a.floor > 0.15); if (on && !this.pressed) { this.dark = !this.dark; audio.tock(1.4); audio.impact('wood', 7); this.onLight(!this.dark); if (this.dark) g.tasks.done('luz', V.set(S.x, 0.5, S.z).clone()); for (const a of this.toys) { a.restTill = t + rand(0.5, 6); if (!this.dark && a.asleep) { a.asleep = false; a.busyTill = t + 0.8; } } } this.pressed = on; this.v.button.position.y = damp(this.v.button.position.y, on ? -0.05 : 0.1, 18, STEP); }
    // Music box.
    if (t < this.musicTill) { if (t > this.tuneAt) { this.tuneAt = t + 0.27; const v = g.nearness(V.set(SPOT.box.x, 0, SPOT.box.z)); if (v > 0.05) audio.tinkle(TUNE[this.tuneN % 16] + (this.tuneN % 32 > 15 ? 2 : 0), v * 0.5); this.tuneN++; } if (this.toys.filter(a => a.mood === 'dance' && a.dist(SPOT.box.x, SPOT.box.z) < 16).length >= 3) g.tasks.done('caja', V.set(SPOT.box.x, 1.4, SPOT.box.z).clone()); }
    for (const i of [0, 1]) { this.popped[i] = Math.max(0, this.popped[i] - STEP); const j = this.v.jacks[i]; if (!this.popped[i]) for (const p of kids) if (!p.ride && p.dist(j.x, j.z) < 0.75 && p.pos.y > 0.95 && p.grounded) this.jack(i, p); }
    if (g.toys.round.seats.some(s => s.who) && Math.abs(g.toys.round.w) > 5.4) { this.spun += STEP; if (this.spun > 0.6) g.tasks.done('peonza', g.toys.round.mesh.position); } else this.spun = 0;
    // The volcano minds being stood on.
    { const y = this.v.lava.position.y; if (t - this.eruptAt > 6 && (kids.some(p => !p.ride && p.grounded && p.dist(VOLCANO.x, VOLCANO.z) < 1.3 && p.pos.y > y - 0.4) || g.village.props.some(o => !o.holder && o.touchedBy >= 0 && t - o.thrownAt < 3 && o.pos.y > y - 0.5 && Math.hypot(o.pos.x - VOLCANO.x, o.pos.z - VOLCANO.z) < 1.3))) this.blow(); this.erupt = Math.max(0, this.erupt - STEP); }
    // The tower: knocked over by any means at all, and built up again when nobody is looking.
    { const T = this.v.tower, down = T.filter(o => o.away > 0.6).length; if (this.felled < 0 && down >= T.length * 0.45) { this.felled = t; const c = T[0].home.p; g.tasks.done('torre', V.set(c.x, 1.5, c.z).clone()); fx.confetti(c.x, 2, c.z, 60); audio.boom(); for (const a of this.near(c.x, c.z, 11)) if (a.mode === 'free') { a.show?.stop(a); a.hop(4); a.say(pick(['😱', '🙌', '🤣', '🧱💥'])); a.busyTill = t + 1.4; } } else if (this.felled >= 0 && t - this.felled > 14 && !kids.some(p => p.dist(T[0].home.p.x, T[0].home.p.z) < 4.5)) { this.felled = -1; for (const o of T) if (!o.holder && !o.dead) { o.goHome(); o.body.sleep(); fx.dust(o.pos.x, o.pos.y, o.pos.z, 2); } audio.boing(); } }
    // Eggs: three good knocks, or a few shouts, and somebody comes out.
    for (const o of g.village.props) if (o.id === 'jajo') { let n = this.hatch.get(o) ?? 0; if (o.knock > 2.2) { o.knock = 0; n++; fx.say(o.mesh, 0.4, ['🥚❗', '🥚💥', '🐣'][Math.min(2, n - 1)], { life: 0.9 }); } this.hatch.set(o, n); if (n >= 3 && !o.holder) { this.hatch.delete(o); const { x, z } = o.pos; fx.shards(x, o.pos.y, z, 0xf6ead2); audio.smash(false); g.swallow(o); const b = this.birth('dinek', x, z, 0, true); b.prop.mesh.scale.setScalar(0.7); b.cheer('🐣🦖', 1.6); const p = kids.sort((a, c) => a.dist(x, z) - c.dist(x, z))[0]; if (p) b.follow = { p, till: t + 40 }; g.tasks.done('huevo', b.pos); break; } }
    for (const a of kids) { this.ink(a, true); this.draw(a); }
    this.magnet(kids); this.balloons(); this.railway();
    // Ducks who followed a child into the water.
    for (const a of this.toys) if ((a.kind === 'kaczka' || a.kind === 'kaczka_b') && a.prop.wetFor > 0 && Math.hypot(a.x - TUB.x, a.z - TUB.z) < TUB.r && !this.swimmers.has(a)) { this.swimmers.add(a); a.say('💦💛'); a.chirp(); g.tasks.progress('patitos', this.swimmers.size, a.pos); }
    this.planeRide.fixed();
  }
  private magnet(kids: Player[]) { for (const p of kids) { if (p.held?.id !== 'magnes') continue; const x = p.held.pos.x, y = p.held.pos.y, z = p.held.pos.z; for (const o of this.g.village.props) { if (o === p.held || o.holder || o.pinned || o.def.snd !== 'metal') continue; const dx = x - o.pos.x, dy = y - o.pos.y, dz = z - o.pos.z, d = Math.hypot(dx, dy, dz); if (d > 5 || d < 0.75) { if (d < 1 && !this.pulled.has(o)) { this.pulled.add(o); audio.impact('metal', 4); this.g.tasks.progress('iman', this.pulled.size, o.pos); } continue; } const a = this.of(o); if (a && a.mode === 'free') { a.show?.stop(a); a.tumble(); a.say('🧲😱'); } const v = o.body.linvel(), k = 7 * (1 - d / 6); o.body.setLinvel({ x: v.x + ((dx / d) * k - v.x) * 0.16, y: v.y + ((dy / d) * k - v.y) * 0.16, z: v.z + ((dz / d) * k - v.z) * 0.16 }, true); o.touchedBy = p.slot; o.idle = 0; } } }
  private balloons() {
    for (const f of [...this.floats]) { const { t, o } = f; f.left -= STEP; if (t.prop.dead || o.dead || f.left <= 0 || (t.prop.holder && t.prop.holder !== AIR)) { this.floats.splice(this.floats.indexOf(f), 1); if (!o.dead) { audio.pop(); fx.shards(o.pos.x, o.pos.y, o.pos.z, 0xf08fb8); this.g.swallow(o); } if (!t.prop.dead && t.mode === 'seat') { t.leave(rand(-1, 1), 0, rand(-1, 1)); t.tumble(V.set(t.x + 1, 0, t.z), 1); } continue; }
      f.y += STEP * clamp(f.left - 1.5, 0, 1) * 1.25; const x = t.x + Math.sin(this.g.time * 0.9 + t.top) * 0.012, z = t.z + Math.cos(this.g.time * 0.7) * 0.01; t.sit(x, f.y, z, t.yaw + STEP * 1.1); o.body.setNextKinematicTranslation({ x: x + Math.sin(this.g.time * 2) * 0.08, y: f.y + t.foot + t.top + 0.7, z }); if (Math.random() < 0.008) t.say(pick(['🤩', '¡Yujuuu!', '🎈☁️'])); }
  }
  /** Toys take the train too: they get on when it stops and off at the next stop. */
  private railway() {
    const T = this.g.toys.train, stop = T.stopFor > 0; if (stop && !this.boarded) { this.boarded = true; for (const q of this.guests) if (q.t.mode === 'seat') { const u = T.units[1 + (q.seat >> 1)]; q.t.leave(Math.cos(u.yaw) * 2.6, 3, -Math.sin(u.yaw) * 2.6); q.t.busyTill = this.g.time + 1; } this.guests = []; }
    if (stop && T.stopFor < 5.5 && this.guests.length < 4) { const n = this.guests.length, u = T.units[1 + (n >> 1)].root.position, c = this.toys.filter(a => a.idle && a.kind !== 'osmiornica' && a.kind !== 'dinek' && a.dist(u.x, u.z) < 9 && !this.guests.some(q => q.t === a)).sort((a, b) => a.dist(u.x, u.z) - b.dist(u.x, u.z))[0]; if (c) { c.steer(u.x, u.z, 3); this.guests.push({ t: c, seat: n }); c.say('🚂❗'); } }
    if (!stop) this.boarded = false; for (const q of [...this.guests]) { const a = q.t, u = T.units[1 + (q.seat >> 1)], x = q.seat % 2 ? 0.3 : -0.3; if (a.prop.dead || (a.prop.holder && a.prop.holder !== AIR) || a.mode === 'air') { this.guests.splice(this.guests.indexOf(q), 1); continue; } V.set(x, 0.62, -0.62).applyQuaternion(u.root.quaternion).add(u.root.position); if (a.mode === 'seat' || a.dist(V.x, V.z) < 1.5) { a.show?.stop(a); a.sit(V.x, V.y, V.z, u.yaw); a.follow = null; if (Math.random() < 0.002) a.say(pick(['🚂💨', '👋', '🎶'])); } else if (stop && !a.show && a.mode === 'free') { a.busyTill = 0; a.goTo(V.x, V.z, 3.4, 0.4); a.restTill = this.g.time + 1; } else { this.guests.splice(this.guests.indexOf(q), 1); } }
  }

  frame(dt: number) {
    const g = this.g, t = g.time, v = this.v; for (const a of this.toys) a.frame(dt); const on = t < this.musicTill; this.cranked = damp(this.cranked, on ? 1 : 0, 2, dt); v.ballerina.rotation.y += dt * this.cranked * 3.4; if (on && Math.random() < dt * 2.4) fx.say(v.ballerina, 2.7, pick(['🎵', '🎶']), { life: 0.7, size: 0.9 });
    // The giant breathes, and stretches when somebody wakes it.
    { const k = t < this.wakeTill ? clamp(Math.min((t - this.wakeAt) * 2, (this.wakeTill - t) * 1.2)) : 0, b = Math.sin(t * (k ? 5 : 1.5)) * (k ? 0.03 : 0.02); v.giant.scale.set(1 - b * 0.4, 1 + b + k * 0.09, 1 - b * 0.4); v.giant.rotation.z = Math.sin(t * 2.6) * 0.06 * k + (1 - k) * 0.05; if (!k && Math.random() < dt * 0.3 && g.nearness(V.set(SPOT.giant.x, 0, SPOT.giant.z)) > 0.15) fx.say(v.giant, 6.7, '💤', { life: 1.8, size: 1.5 }); }
    v.jacks.forEach((j, i) => { const u = this.popped[i], k = u > 2.9 ? (3.2 - u) / 0.3 : u > 0.5 ? 1 + Math.sin(t * 13) * 0.07 * clamp((u - 0.5) / 2) : u / 0.5; j.man.visible = u > 0; j.man.scale.set(1, Math.max(0.05, k), 1); j.man.rotation.z = Math.sin(t * 6) * 0.14 * clamp(u); j.lid.rotation.x = damp(j.lid.rotation.x, u > 0 ? -2.1 : 0, 16, dt); });
    for (const q of [...this.marbles]) { q.s += dt * (3.2 + Math.max(0, q.s) * 0.12); if (q.s > this.flat.length) { this.marbles.splice(this.marbles.indexOf(q), 1); g.scene.remove(q.m); audio.bellSmall(g.nearness(q.m.position)); const o = g.village.add('kulka_r', RUN[RUN.length - 1][0], RUN[RUN.length - 1][2], { y: 0.5, temp: true }); o.mesh.geometry = (q.m as THREE.Mesh).geometry; o.body.setLinvel({ x: rand(-1.4, 1), y: 1.4, z: rand(4, 7) }, true); o.touchedBy = 0; o.thrownAt = t; g.tasks.more('canicas', q.m.position); continue; } q.m.visible = q.s > 0; this.flat.at(Math.max(0, q.s), q.m.position); q.m.position.y += 0.28; q.m.rotation.x += dt * 9; }
    if (this.erupt > 0) for (let i = 0; i < 7; i++) { const a = rand(6.3), s = rand(0.5, 3.4); fx.bit(VOLCANO.x + rand(-0.7, 0.7), v.lava.position.y, VOLCANO.z + rand(-0.7, 0.7), Math.cos(a) * s, rand(6, 12) * clamp(this.erupt / 2, 0.3, 1), Math.sin(a) * s, [0xff8a3c, 0xffc83e, 0xe2453c][i % 3], rand(0.08, 0.2), rand(0.9, 1.7), 12); } else if (Math.random() < dt * 5) fx.bit(VOLCANO.x + rand(-0.8, 0.8), v.lava.position.y, VOLCANO.z + rand(-0.8, 0.8), 0, rand(0.4, 1.4), 0, 0xffc83e, rand(0.05, 0.12), 0.8, 1); (v.lava.material as THREE.MeshBasicMaterial).color.setHex(Math.sin(t * 3) > 0 ? 0xff8a3c : 0xff7a2e);
    this.planeRide.frame(dt);
  }
  /** Roar: everybody small runs. */
  roar(x: number, z: number) { for (const a of this.near(x, z, 6.5)) if (a.mode === 'free') { a.show?.stop(a); a.asleep = false; a.yaw = Math.atan2(a.x - x, a.z - z); if (a.key || a.kind === 'lala') a.turbo = 0.7; else a.hop(3.4); a.say(pick(['😱', '🙀', '🦖❗'])); a.chirp(); a.busyTill = this.g.time + 1; } this.noise(x, z, 9); }
}

/** Points joined by straight pieces, walked at an even speed. */
class Path { readonly length: number; private p: THREE.Vector3[]; private l: number[] = []; constructor(pts: readonly (readonly [number, number, number])[]) { this.p = pts.map(q => new THREE.Vector3(...q)); let s = 0; for (let i = 1; i < pts.length; i++) { const d = this.p[i].distanceTo(this.p[i - 1]); this.l.push(d); s += d; } this.length = s; } at(s: number, out: THREE.Vector3) { for (let i = 0; i < this.l.length; i++) { if (s <= this.l[i]) return out.copy(this.p[i]).lerp(this.p[i + 1], s / this.l[i]); s -= this.l[i]; } return out.copy(this.p[this.p.length - 1]); } }

/** From the edge of the bed to the rug on a coat hanger. */
class Zip implements Ride {
  who: Player | null = null; readonly at: { x: number; y: number; z: number }; r = 0.7; private u = 0; private a: THREE.Vector3; private b: THREE.Vector3;
  constructor(private g: Game, private hook: THREE.Object3D, k: number) { const Z = SPOT.zip; this.a = new THREE.Vector3(Z.ax, Z.ay, Z.az + k * 1.1); this.b = new THREE.Vector3(Z.bx, Z.by, Z.bz + k * 1.1); this.at = { x: Z.ax - 0.6, y: BED.top + 1.1, z: Z.az + k * 1.1 }; }
  start() { this.u = 0.02; audio.whoosh(); }
  tick(p: Player) { const l = this.a.distanceTo(this.b); this.u += ((2.4 + this.u * 9) / l) * STEP; if (this.u >= 0.985) { this.g.tasks.done('tirolina', p.pos); p.hop(); return; } V.lerpVectors(this.a, this.b, this.u); this.hook.position.copy(V); this.hook.position.y -= 0.1; p.yaw = Math.PI / 2; p.place(V.x, V.y - p.rig.height - 0.42, V.z); p.rig.inner.rotation.x = -0.3 + Math.sin(this.u * 20) * 0.12; p.rig.anim = 'cheer'; if (Math.random() < 0.1) audio.tock(0.4); }
  thrill() { return this.u > 0.2; }
  leave() { setTimeout(() => this.hook.position.set(this.a.x, this.a.y - 0.1, this.a.z), 900); return new THREE.Vector3(3.4, 2, 0.4); }
}
/** A dinosaur big enough to ride. The shout button roars. */
class Dino implements Ride {
  who: Player | null = null; readonly at: { x: number; y: number; z: number }; r = 0.7; private m: THREE.Object3D; private legs: THREE.Object3D[] = []; private yaw: number; private v = 0; private walked = 0; private roarT = 0; private foot: number;
  constructor(private g: Game, private land: ToyLand, x: number, z: number, ry: number) { this.yaw = ry; this.m = part('dinek_f'); const k = meta('dinek_f'); this.foot = -k.foot; for (const l of k.legs as number[][]) { const o = part('dinek_f_noga'); o.position.set(l[0], l[1], l[2]); this.m.add(o); this.legs.push(o); } this.at = { x, y: heightAt(x, z) + 1, z }; g.scene.add(this.m); this.m.rotation.order = 'YXZ'; this.pose(0); }
  start(p: Player) { p.setGhost(false); p.teleport(this.at.x, this.at.y - 0.95, this.at.z); p.yaw = this.yaw; p.lift = 1.12 - p.rig.legLen * 0.55; }
  private pose(bob: number) { const y = this.who ? this.who.rig.root.position.y - this.who.lift : heightAt(this.at.x, this.at.z); this.m.position.set(this.at.x, y + this.foot + bob, this.at.z); this.m.rotation.y = this.yaw; }
  jump(p: Player) { p.ollie(6.6); return true; }
  tick(p: Player, c: Controls) {
    const m = Math.min(1, Math.hypot(c.x, c.y)); if (m > 0.15) p.turn(Math.atan2(c.x, c.y), 5); this.v = damp(this.v, m * 6.8, 3, STEP); p.push(Math.sin(p.yaw) * this.v, Math.cos(p.yaw) * this.v); this.yaw = p.yaw; this.at.x = p.pos.x; this.at.y = p.pos.y + 1; this.at.z = p.pos.z; p.rig.anim = this.v > 5 ? 'cheer' : 'drive'; this.walked += this.v * STEP; if (this.v > 5.8) this.g.tasks.done('dino', p.pos);
    if (c.hit.ola && this.roarT <= 0) { this.roarT = 0.9; audio.chirp('dino', 1.4); fx.ring(p.pos.x, p.pos.y, p.pos.z, 5, 0x6bb35a); this.land.roar(p.pos.x, p.pos.z); } this.roarT = Math.max(0, this.roarT - STEP); const k = Math.sin(this.walked * 3.2); this.legs.forEach((o, i) => (o.rotation.x = k * (i ? 0.7 : -0.7))); this.m.rotation.x = -this.roarT * 0.4 + Math.abs(k) * 0.05; this.pose(Math.abs(k) * 0.07 * clamp(this.v / 3)); if (this.v > 3 && Math.random() < 0.1) fx.dust(p.pos.x, p.pos.y, p.pos.z, 1);
  }
  thrill(p: Player) { return this.v > 5 || !p.grounded; }
  leave(p: Player) { p.lift = 0; this.v = 0; this.m.rotation.x = 0; this.legs.forEach(o => (o.rotation.x = 0)); this.at.y = heightAt(this.at.x, this.at.z) + 1; setTimeout(() => { if (!this.who) this.pose(0); }, 0); p.pos.x += Math.cos(p.yaw) * 0.7; p.pos.z -= Math.sin(p.yaw) * 0.7; return new THREE.Vector3(Math.cos(p.yaw) * 2, 3, -Math.sin(p.yaw) * 2); }
}
/** Two seats, one lap of the room under the ceiling. */
class Plane {
  readonly seats: (Ride & { i: number })[]; private s = 0; private wait = 0; private flying = false; private c: THREE.CatmullRomCurve3; private L: number; private q = new THREE.Quaternion(); private bank = 0; private v = 0;
  constructor(private g: Game, private m: THREE.Group, private prop: THREE.Object3D) {
    const P0 = SPOT.plane; this.c = new THREE.CatmullRomCurve3([[P0.x, 0.72, P0.z], [P0.x + 6, 0.8, P0.z], [14, 2.6, P0.z + 0.4], [25, 5.6, -11], [31, 6.4, 0], [28, 7, 12], [14, 7.4, 20], [-6, 7.2, 20], [-24, 7.4, 12], [-34, 8.2, -2], [-31, 8.4, -13], [-20, 6.4, -20], [-9, 2.8, P0.z - 1.6], [-3, 0.9, P0.z]].map(p => new THREE.Vector3(...p)), true, 'catmullrom', 0.45); this.c.arcLengthDivisions = 500; this.L = this.c.getLength(); m.rotation.order = 'YXZ'; this.pose();
    const me = this; this.seats = [0, 1].map(i => ({ who: null as Player | null, i, at: { x: 0, y: 1, z: 0 }, r: 0.8, start() { if (!me.flying && me.wait <= 0) me.wait = 2.4; }, tick(p: Player) { V.set(0, 0.28 - p.rig.legLen * 0.5, i ? -0.72 : 0.02).applyQuaternion(m.quaternion).add(m.position); p.yaw = m.rotation.y; p.place(V.x, V.y, V.z); p.rig.inner.rotation.x = 0; p.rig.anim = me.flying ? (Math.sin(g.time * 0.8 + i * 2) > 0.3 ? 'cheer' : 'drive') : 'wave'; }, thrill: () => me.flying && me.v > 6, leave(p: Player) { p.rig.inner.rotation.x = 0; return new THREE.Vector3(Math.cos(m.rotation.y) * 2, 2.6, -Math.sin(m.rotation.y) * 2); } }));
  }
  private pose() { const u = ((this.s / this.L) % 1 + 1) % 1, p = this.c.getPointAt(u, V), t = this.c.getTangentAt(u, W); this.m.position.copy(p); const yaw = Math.atan2(t.x, t.z); this.bank = damp(this.bank, clamp(Math.atan2(Math.sin(yaw - this.m.rotation.y), Math.cos(yaw - this.m.rotation.y)) * -26, -0.7, 0.7), 4, STEP); this.m.rotation.set(-Math.asin(clamp(t.y, -0.8, 0.8)), yaw, this.flying ? this.bank : 0); void this.q; }
  fixed() {
    const on = this.seats.filter(s => s.who); if (!this.flying && this.wait > 0) { this.wait -= STEP * (on.length > 1 ? 2.4 : 1); if (!on.length) this.wait = 0; else if (this.wait <= 0) { this.flying = true; audio.rise(); on.forEach(s => s.who!.cry('yuju', 0, '¡Vuelooo!', true)); } }
    if (this.flying) { const left = this.L - this.s; this.v = damp(this.v, left < 16 ? Math.max(1, left * 0.42) : this.s < 7 ? 2 + this.s * 0.9 : 8.4, 2.4, STEP); this.s += this.v * STEP; if (Math.random() < 0.05) audio.tock(0.25); if (Math.random() < 0.4) fx.bit(this.m.position.x, this.m.position.y, this.m.position.z, 0, 0, 0, 0xffffff, 0.09, 0.8, 0); if (this.s >= this.L - 0.12) { this.s = 0; this.flying = false; this.v = 0; for (const s of on) { this.g.tasks.done('avion', s.who!.pos); s.who!.hop(); } } } this.pose();
    this.seats.forEach(s => { V.set(0, 0.4, s.i ? -0.72 : 0.02).applyQuaternion(this.m.quaternion).add(this.m.position); s.at.x = V.x; s.at.y = V.y; s.at.z = V.z; });
  }
  frame(dt: number) { this.prop.rotation.z += dt * (this.flying ? 26 : this.wait > 0 ? 12 : 0.6); }
}
