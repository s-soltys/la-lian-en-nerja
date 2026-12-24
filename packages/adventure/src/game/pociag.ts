import * as THREE from 'three';
import type { Player } from '../actors/player';
import { audio } from '../core/audio';
import { FROM, OTHER, POL } from '../core/level';
import { clamp, damp, rand } from '../core/model';
import { STEP } from '../core/physics';
import { CARS, FLOOR, JOB, ROOF, PociagVillage } from '../world/pociag';
import type { Prop } from '../world/props';
import type { Extra } from './extra';
import { fx } from './fx';
import type { Game } from './game';
import type { Use } from './toys';

const V = new THREE.Vector3();
/** Metres from one town to the other. */
const WAY = 1250, CRUISE = 13;
/** The ride itself: the engine wants coal, the whistle wants pulling, and the roofs want running along. */
export class TrainRide implements Extra {
  speed = 0; gone = 0; private coal = 0; private boost = 0; private whistled = -9; private chuffAt = 0; private clackAt = 0; private roofs = [new Set<number>(), new Set<number>()]; private stowed = 0; private stop = 0; private tunnel = 0; private falling = new Map<Player, number>(); private toldRoof = 0; private v: PociagVillage;
  constructor(private g: Game) {
    this.v = g.village as PociagVillage; let last = 0; this.v.next = () => {
      const u = this.gone / WAY; if (u > 0.93) return OTHER === 'pila' ? 'st_pila' : 'st_nerja'; const north = FROM === 'nerja' ? u : 1 - u; if (u > 0.44 && u < 0.56) return 'tunel'; last++; return north < 0.24 ? (last % 4 === 3 ? 'campo' : 'costa') : north < 0.42 ? 'campo' : north < 0.5 ? 'medio' : north < 0.62 ? 'medio' : north < 0.8 ? 'zima' : last % 3 ? 'las' : 'zima';
    };
  }
  /** Back on board after falling off: on the flat wagon at the tail. */
  back(_x: number): [number, number, number] { return [CARS.flat - 3.6 + rand(-0.4, 0.4), FLOOR + 1.6, 0.5]; }
  uses(p: Player, out: Use[]) {
    const at = (q: { x: number; y: number; z: number }, r: number, use: (k: Player) => void) => { if (p.dist(q.x, q.z) < 3) out.push({ ...q, r, use }); };
    at(JOB.coal, 0.7, q => { const c = this.g.village.add('wegiel', q.pos.x, q.pos.z, { y: q.pos.y + 0.6, temp: true }); c.take(q); q.held = c; c.touchedBy = q.slot; audio.impact('stone', 4); });
    at(JOB.rope, 0.5, () => this.whistle()); if (this.g.players.every(q => q !== p || !q.held)) at(JOB.fire, 0.3, q => fx.say(q.rig.head, 0.6, '🔥❓⚫', { life: 1.3 }));
  }
  private whistle() { if (this.g.time - this.whistled < 1.4) return; this.whistled = this.g.time; audio.steam(1); this.g.tasks.done('gwizd', V.set(JOB.rope.x, 2, 0).clone()); for (let i = 0; i < 26; i++) fx.bit(CARS.loco + 1.7 + rand(-0.2, 0.2), 3.7, rand(-0.3, 0.3), rand(-2, 0), rand(2, 4.5), rand(-1, 1), 0xffffff, rand(0.12, 0.3), rand(0.6, 1.3), -0.5); this.g.noise(CARS.loco - 2, 0, 9); }
  accept(p: Player, o: Prop) {
    if (o.id === 'wegiel' && p.dist(JOB.fire.x, JOB.fire.z) < 1.9) { p.held = null; this.g.village.remove(o); this.coal++; this.boost = Math.min(3, this.boost + 1); audio.rec.fx('oven', 0.7) || audio.impact('stone', 7); this.g.tasks.more('wegiel', V.set(JOB.fire.x, 1.6, 0).clone()); fx.say(p.rig.head, 0.6, '🔥'.repeat(Math.min(3, Math.ceil(this.boost))), { life: 1 }); for (let i = 0; i < 18; i++) fx.bit(JOB.fire.x - 0.1, 1.8, rand(-0.3, 0.3), rand(-2.4, -0.4), rand(0.6, 2.6), rand(-1, 1), i % 2 ? 0xffc83e : 0xff7a2e, rand(0.04, 0.11), 0.7, 3); return true; }
    if (o.id === 'bilet') { const n = this.g.npcs[0]; if (!n.busy && n.dist(p.pos.x, p.pos.z) < 2.1) { p.held = null; this.g.swallow(o); audio.tock(1); audio.chime(); this.g.tasks.done('bilet', n.pos); n.react([{ anim: 'read', for: 1, say: '🎫🤓', face: p }, { anim: 'cheer', for: 1.6, say: POL ? 'Miłej podróży! 🚂' : '¡Buen viaje! 🚂', voice: 'gracias', face: p }]); return true; } }
    if (o.def.food) { const n = this.g.npcs.find(q => !q.busy && q.dist(p.pos.x, p.pos.z) < 1.7); if (n) this.g.tasks.more('bufet', n.pos); } return false;
  }
  fixed() {
    const g = this.g, t = g.time, kids = g.players.filter(p => p.active), left = WAY - this.gone; if (!kids.length) return;
    this.boost = Math.max(0, this.boost - STEP * 0.12); const st = left < 190 ? this.v.stationAt() : null; let want = this.stop ? 0 : Math.min(CRUISE + this.boost * 4, 1.5 + t * 2.2); if (st !== null) want = Math.min(want, Math.max(0.5, (st + 1) * 0.42)); else if (left < 0) want = 9;
    this.speed = damp(this.speed, want, 0.9, STEP); if (st !== null && st < 1.4 && !this.stop) { this.stop = t; this.speed = 0; audio.rec.fx('train', 0.5); audio.chime(); for (const p of kids) { p.cry('bien', 0); fx.confetti(p.pos.x, p.pos.y + 1.4, p.pos.z, 30); } } const d = this.speed * STEP; this.gone += d; this.v.roll(d); if (this.stop && t - this.stop > 2.2) g.travel.leave(OTHER, 'pociag');
    this.tunnel = damp(this.tunnel, this.v.landAt(4) === 'tunel' ? 0.9 : 0, 3.4, STEP); g.night.hush = this.tunnel < 0.03 ? 0 : this.tunnel;
    // Sounds keep time with the wheels.
    if (this.speed > 0.4) { this.chuffAt -= d; if (this.chuffAt < 0) { this.chuffAt = 2.6; const near = clamp(1 - Math.min(...kids.map(p => p.dist(CARS.loco, 0))) / 34); audio.chuff(0.12 + near * 0.6); } this.clackAt -= d; if (this.clackAt < 0) { this.clackAt = 12; audio.clack(0.5 + this.tunnel * 0.5); } }
    // Off the train? The country runs away under their feet, and then they are back on the last wagon.
    for (const p of kids) {
      if (!p.ride && (p.pos.y < 0.45 || this.falling.has(p)) && !(p.grounded && p.pos.y > 0.9 && Math.abs(p.pos.z) < 1.9)) { const f = (this.falling.get(p) ?? 0) + STEP; this.falling.set(p, f); const v = p.body.linvel(); p.body.setLinvel({ x: v.x - this.speed * 0.2, y: v.y, z: v.z }, true); if (f < 0.03) { p.cry('aaa', 1, '', true); fx.dust(p.pos.x, 0.1, p.pos.z, 12); } if (f > 0.75 || this.speed < 0.5 || Math.abs(p.pos.x) > 34) { this.falling.delete(p); p.drop(); p.teleport(...this.back(0)); audio.boing(); fx.say(p.rig.head, 0.6, '😵‍💫🚂', { life: 1.4 }); } } else this.falling.delete(p);
      if (p.pos.y > ROOF - 0.3 && p.grounded) { [CARS.bag, CARS.bar, CARS.seat].forEach((x, i) => { if (Math.abs(p.pos.x - x) < 4.4) this.roofs[p.slot].add(i); }); if (this.roofs[p.slot].size === 3) g.tasks.done('dach', p.pos); if (t > this.toldRoof) { this.toldRoof = t + 9; p.cry('yuju', 3); } }
    }
    for (const n of g.npcs) if (n.pos.y < 0.45 && n.rest !== 'bed') { n.teleport(n.cast.at[0], FLOOR + 0.1, 0.4); }
    let k = 0; for (const o of g.village.props) { if (o.holder) continue; const { x, y, z } = o.pos; if (y < 0.42 + o.half && Math.abs(z) < 60 && (y < 0.6 || Math.abs(z) > 1.8)) { const v = o.body.linvel(); o.body.setLinvel({ x: v.x + (-this.speed - v.x) * 0.2, y: v.y, z: v.z }, true); if (x < -36 || o.idle > 3) { if (o.temp) { g.village.remove(o); break; } o.goHome(); } } else if (y > ROOF - 0.4 && o.speed < 0.2 && this.speed > 15 && Math.random() < 0.002) o.body.applyImpulse({ x: -0.6 * o.body.mass(), y: 0.6 * o.body.mass(), z: 0 }, true); }
    for (const c of this.v.cases) if (!c.dead && !c.holder && c.pos.x > JOB.hold.x0 && c.pos.x < JOB.hold.x1 && c.pos.y > 0.9 && c.pos.y < 2.8) k++; if (k > this.stowed) { this.stowed = k; g.tasks.progress('walizki', k, V.set(CARS.bag, 1.4, 0.4).clone()); }
  }
  frame(dt: number) {
    const v = this.speed; if (Math.random() < dt * (6 + v * 2)) fx.bit(CARS.loco + 3.4 + rand(-0.15, 0.15), 4.4, rand(-0.15, 0.15), -v * 0.75 + rand(-0.6, 0.6), rand(1.6, 3), rand(-0.4, 0.9), Math.random() < 0.2 + this.boost * 0.1 ? 0x8f8a92 : 0xe4dfda, rand(0.2, 0.5), rand(1.2, 2.4), -0.3);
    if (this.boost > 0.5 && Math.random() < dt * 20) fx.bit(CARS.loco + 3.4, 4.4, 0, -v * 0.6 + rand(-1, 1), rand(2, 4), rand(-1, 1), 0xffa53e, rand(0.03, 0.07), 1, 2); if (v > 2 && Math.random() < dt * v) { const land = this.v.landAt(0); if (land === 'zima' || land === 'las') fx.bit(rand(-16, 26), rand(3, 6), rand(-6, 4), -v, rand(-1, -0.4), rand(-0.4, 0.4), 0xffffff, rand(0.03, 0.07), 2, 0.3); }
    const sway = clamp(v / 14); for (const p of this.g.players) if (p.active && !p.ride) p.rig.inner.rotation.z = Math.sin(this.g.time * 2.1 + p.slot) * 0.025 * sway;
  }
  /** How far along the way, for the little map. */
  get part() { return clamp(this.gone / WAY); }
}
