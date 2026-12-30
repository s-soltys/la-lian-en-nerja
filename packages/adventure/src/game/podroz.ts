import * as THREE from 'three';
import type { Player } from '../actors/player';
import type { Ride } from '../actors/rides';
import { audio } from '../core/audio';
import { input } from '../core/input';
import { LEVEL, TOY, TRIP, goLevel, here, type How, type Level } from '../core/level';
import { seeThrough } from '../core/look';
import { clamp, rand, smooth } from '../core/model';
import { STEP, solid } from '../core/physics';
import { part } from '../world/assets';
import { STATION } from '../world/map';
import { heightAt } from '../world/terrain';
import { indoors } from '../world/ziemia';
import { SPOT } from '../world/zabawki';
import type { Extra } from './extra';
import { fx } from './fx';
import type { Game } from './game';

/** The magic box. */
export const BOX = here<[number, number] | null>(null, { nerja: [4.4, -50.9], pila: indoors(10.4, 2.2), berlin: [-14, -10], zombie: [-3.3, -20.5] });
const V = new THREE.Vector3(), NAMES: Record<Level, string> = { nerja: '🌊 Nerja', pila: '⛄ Piła', zabawki: '🧸', pociag: '🚂', berlin: '🐻 Berlin', zombie: '🧟 Zombies' };

/** Somewhere to climb into that leaves once every child is inside. */
class Gate {
  readonly seats: Ride[]; private full = 0; gone = 0;
  constructor(private t: Travel, readonly x: number, readonly z: number, y: number, places: [number, number, number][], r: number, private pose: (p: Player, i: number, u: number) => void, readonly to: Level, readonly how: How, private secs: number, private off: THREE.Vector3) {
    const me = this; this.seats = places.map((q, i) => ({ who: null as Player | null, at: { x: x + q[0], y, z: z + q[2] }, r, start(p: Player) { fx.say(p.rig.head, 0.6, me.how === 'pociag' ? '🚂❗' : '🪄✨', { life: 1.4 }); }, tick(p: Player) { p.rig.anim = me.gone ? 'cheer' : 'wave'; me.pose(p, i, me.gone); }, leave: () => me.off.clone() }));
  }
  get aboard() { return this.seats.filter(s => s.who); }
  fixed() {
    const kids = this.t.g.players.filter(p => p.active), on = this.aboard.length; if (this.gone) { const was = this.gone; this.gone = Math.min(1, this.gone + STEP / this.secs); if (was < 0.55 && this.gone >= 0.55) this.t.leave(this.to, this.how); for (const s of this.seats) if (s.who && !s.who.active) this.gone = 0; return; }
    if (on && on === kids.length) { this.full += STEP; if (this.full > 1.3) { this.gone = 0.001; this.t.off(this); } } else { if (on && this.full === 0 && this.t.g.time > this.askAt) { this.askAt = this.t.g.time + 4; fx.say(this.aboard[0].who!.rig.head, 0.6, '👋❗', { life: 1.4 }); } this.full = 0; }
  }
  private askAt = 0;
}

/** Ways out of this world: a railway station in each town, a magic box in each home, snow globes in the children's room. */
export class Travel implements Extra {
  private gates: Gate[] = []; private train: THREE.Group | null = null; private rail: Gate | null = null; private lid: THREE.Object3D | null = null; private leaving = false; private steam = 0;
  constructor(readonly g: Game) {
    if (STATION) this.station(STATION); if (BOX) this.box(...BOX);
    if (TOY) for (const [q, to] of [[SPOT.nerja, 'nerja'], [SPOT.pila, 'pila']] as const) this.add(new Gate(this, q.x, q.z, 1.2, [[-0.4, 0, 0], [0.4, 0, 0]], 2.1, (p, i, u) => { const a = this.g.time * 2 + i * Math.PI + u * 14; p.yaw = a; p.place(q.x + Math.cos(a) * 0.95 * (1 - u), 1.05 + Math.sin(this.g.time * 3 + i) * 0.1 + u * 0.6, q.z + Math.sin(a) * 0.95 * (1 - u)); shrink(p, u); }, to, 'skrzynia', 1.9, new THREE.Vector3(0, 5, 4.6)));
  }
  private add(gate: Gate) { this.gates.push(gate); this.g.toys.all.push(...gate.seats); return gate; }
  // ---------------------------------------------------------------- the box
  private box(x: number, z: number) {
    const y = heightAt(x, z) + (LEVEL === 'pila' ? 0.03 : 0), m = part('skrzynia', seeThrough()), k = 0.3; m.scale.setScalar(k); m.position.set(x, y, z); this.g.scene.add(m); this.lid = m; for (const [dx, dz, w, d] of [[0, -0.62, 1.5, 0.14], [0, 0.62, 1.5, 0.14], [0.7, 0, 0.14, 1.2], [-0.7, 0, 0.14, 1.2]]) solid(x + dx, y + 0.32, z + dz, w, 0.64, d);
    this.add(new Gate(this, x, z, y + 0.6, [[-0.28, 0, 0.1], [0.28, 0, 0.1]], 0.8, (p, i, u) => { const a = i ? 0.3 : -0.3; p.yaw = a + u * 22; p.place(x + a * (1 - u), y + 0.1 + smooth(0, 0.35, u) * 0.9 - smooth(0.4, 0.8, u) * 1.2, z + 0.08); shrink(p, smooth(0.2, 0.75, u)); if (u && Math.random() < 0.6) sparkle(x, y + 0.7, z); }, 'zabawki', 'skrzynia', 1.9, new THREE.Vector3(0, 3.4, 2.8)));
  }
  // ---------------------------------------------------------------- the station
  private station(s: { x: number; z: number; dir: 1 | -1 }) {
    const { x, z, dir } = s, y = heightAt(x, z) + 0.1, T = new THREE.Group(), tz = z - 3.1, sc = this.g.scene; T.position.set(x, y, tz); sc.add(T); this.train = T; const put = (id: string, dx: number, ry = 0, see = false) => { const m = part(id, see ? seeThrough() : undefined); m.position.set(dx, 0, 0); m.rotation.y = ry; T.add(m); return m; };
    put('w_osob_dol', 0); put('w_osob_gora', 0, 0, true); put('lokomotywa', dir * 15.6, dir > 0 ? 0 : Math.PI); put('loko_dach', dir * 15.6, dir > 0 ? 0 : Math.PI); put('tender', dir * 8.4, dir > 0 ? 0 : Math.PI);
    solid(x, y + 1.9, tz - 0.4, 10.8, 3.8, 2.6); solid(x + dir * 12.6, y + 1.8, tz, 14.8, 3.6, 2.7);
    this.rail = this.add(new Gate(this, x, z - 1.4, y + 1.2, [[-0.75, 0, 0], [0.75, 0, 0]], 1.1, (p, i) => { p.yaw = 0; p.place(T.position.x + (i ? 0.8 : -0.8), y + 1.04, tz + 0.75); }, 'pociag', 'pociag', 5.2, new THREE.Vector3(0, 2.4, 2.4)));
  }
  /** Everybody is in. */
  off(q: Gate) { audio.chime(); if (q.how === 'pociag') { audio.steam(1); setTimeout(() => audio.steam(0.8), 1500); this.g.tasks.done('viaje', V.set(q.x, 1, q.z).clone()); } else { audio.rise(); audio.rec.fx('cheer2', 0.4); this.g.tasks.done('caja_magica', V.set(q.x, 1, q.z).clone()); } for (const s of q.seats) s.who?.cry('yuju', 0, '', true); }
  leave(to: Level, how: How) {
    if (this.leaving) return; this.leaving = true; curtain(to === 'pociag' ? '🚂💨' : NAMES[to], true); const kids = this.g.players.map(p => p.active); setTimeout(() => goLevel(to, { how, slots: input.slots, kids, hour: this.g.night.hour, hats: this.g.players.map(p => p.hat?.id ?? null) }), 900);
  }
  fixed() {
    for (const q of this.gates) q.fixed();
    if (this.train && this.rail) { const u = this.rail.gone, s = STATION!; if (u) { const d = u * u * 26; this.train.position.x = s.x + s.dir * d; if (Math.random() < 0.5) this.puff(0.8); this.steam += STEP; if (this.steam > 0.42 - u * 0.22) { this.steam = 0; audio.chuff(0.8); } } else if (this.g.nearness(V.set(s.x, 0, s.z)) > 0.2 && Math.random() < 0.05) this.puff(0.4); }
  }
  private puff(k: number) { const s = STATION!, x = this.train!.position.x + s.dir * (15.6 + 3.4), y = this.train!.position.y + 4.4; for (let i = 0; i < 2; i++) fx.bit(x + rand(-0.2, 0.2), y, s.z - 3.1, rand(-0.5, 0.5) - s.dir * k, rand(1.2, 2.4), rand(-0.3, 0.3), i ? 0xf3ecdd : 0xd9d2cc, rand(0.16, 0.34), rand(1, 1.8), -0.4); }
  frame() { const b = BOX; if (b && this.lid && this.g.nearness(V.set(b[0], 0, b[1])) > 0.25 && Math.random() < 0.12) sparkle(b[0], heightAt(...b) + 0.75, b[1]); if (TOY && Math.random() < 0.25) for (const q of [SPOT.nerja, SPOT.pila]) if (this.g.nearness(V.set(q.x, 0, q.z)) > 0.2) { const a = rand(6.28), r = rand(1.2); fx.bit(q.x + Math.cos(a) * r, 3.1, q.z + Math.sin(a) * r, 0, -0.3, 0, q === SPOT.pila ? 0xffffff : 0xffe27a, 0.05, 1.3, 0.2); } }
  /** Where a child who has just arrived stands, if they did not come from a menu. */
  static landing(i: number): [number, number, number] | null {
    if (!TRIP) return null; const k = i ? 0.8 : -0.8; if (TRIP.how === 'pociag' && STATION) return [STATION.x + k, heightAt(STATION.x, STATION.z) + 0.6, STATION.z + 0.4]; if (TRIP.how === 'skrzynia' && BOX) return [BOX[0] + k * 0.7, heightAt(...BOX) + 1.4, BOX[1] + 1.5]; if (TOY) return [SPOT.chest.x + k * 1.4, 0.6, SPOT.chest.z + 3.4]; return null;
  }
  /** Say hello to the new place. */
  arrive() { curtain('', false); if (!TRIP) return; for (const p of this.g.players) if (p.active) { fx.confetti(p.pos.x, p.pos.y + 1.4, p.pos.z, 24); if (TRIP.how === 'skrzynia') { p.rig.root.scale.setScalar(0.1); grow(p); } } audio.chime(); }
}
/** Smaller and smaller. */
function shrink(p: Player, u: number) { p.rig.root.scale.setScalar(Math.max(0.04, 1 - clamp(u) * 0.96)); }
function grow(p: Player) { const t0 = performance.now(), f = () => { const u = clamp((performance.now() - t0) / 700), k = 1 + Math.sin(u * Math.PI) * 0.25; p.rig.root.scale.setScalar(Math.max(0.1, u * k)); if (u < 1) requestAnimationFrame(f); else p.rig.root.scale.setScalar(1); }; f(); }
function sparkle(x: number, y: number, z: number) { const c = [0xff8fd0, 0xffd75e, 0x6cc5ff, 0xffffff]; fx.bit(x + rand(-0.6, 0.6), y, z + rand(-0.4, 0.4), rand(-0.4, 0.4), rand(0.7, 1.8), rand(-0.4, 0.4), c[Math.floor(rand(4))], rand(0.03, 0.07), 1.1, 0.4); }
/** The picture closes on the way out and opens on the way in. */
export function curtain(text: string, shut: boolean) { let d = document.querySelector<HTMLElement>('#curtain'); if (!d) { d = document.createElement('div'); d.id = 'curtain'; document.body.append(d); } d.textContent = text; void d.offsetWidth; d.classList.toggle('shut', shut); }
