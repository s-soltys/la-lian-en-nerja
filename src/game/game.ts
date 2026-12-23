import * as THREE from 'three';
import { clamp, damp, rand } from '../core/model';
import { audio } from '../core/audio';
import { input } from '../core/input';
import { STEP, world } from '../core/physics';
import type { Actor } from '../actors/actor';
import { Bird, Dog, Reindeer } from '../actors/animals';
import { villagers } from '../actors/cast';
import { Npc } from '../actors/npc';
import { Player } from '../actors/player';
import { CART, GOAL, LAIR, PICNIC, ROPE, SLEIGH, SPRINKLER, TREE, VALVE, Village } from '../world/map';
import { buildNav } from '../world/nav';
import type { Prop } from '../world/props';
import { FOUNTAIN, POND, buildTerrain, buildWater, heightAt, swell } from '../world/terrain';
import { fx } from './fx';
import { Tasks } from './tasks';

interface Use { x: number; y: number; z: number; use: (p: Player) => void }
export class Game {
  time = 0; chased = -99; party = false; private partyLeft = 0; partied = false;
  readonly village: Village; readonly players: [Player, Player]; readonly npcs: Npc[]; readonly dog: Dog; readonly birds: Bird[] = []; private deer: Reindeer; readonly tasks = new Tasks();
  private water: (t: number) => void; private sprinkle = 0; private wheel = 0; private bellSwing = 0; private bellHit = 0; private uses_: Use[]; private respawn: { p: Prop; at: number }[] = []; private pins = new Set<Prop>(); private sleighGifts: Prop[]; private delivered = new Set<Prop>(); private cans: Prop[]; private radio: Prop; private tidyAt = 0; private goalAt = -9; private iceAt = -9; private vol = 0;
  onParty: () => void = () => {};
  constructor(readonly scene: THREE.Scene) {
    fx.init(scene); buildTerrain(scene); this.water = buildWater(scene);
    this.village = new Village(scene); this.village.build(); const props = this.village.props;
    for (const p of props) if (p.pinned) this.pins.add(p);
    this.sleighGifts = props.filter(p => p.def.gift && Math.hypot(p.home.p.x - SLEIGH.x, p.home.p.z - SLEIGH.z) < 2); this.cans = props.filter(p => p.id === 'can'); this.radio = props.find(p => p.id === 'radio')!;
    buildNav();
    this.players = [new Player(this, 0, -1.2, 0.5), new Player(this, 1, 1.2, 0.5)];
    this.npcs = villagers(this).map(c => new Npc(this, c)); this.dog = new Dog(this); this.deer = new Reindeer(this);
    for (let i = 0; i < 9; i++) this.birds.push(new Bird(this, 'pigeon', -5 + rand(-2.4, 2.4), -4.6 + rand(-1.4, 1.2)));
    for (let i = 0; i < 7; i++) this.birds.push(new Bird(this, 'gull', rand(-30, 40), rand(27, 29.4)));
    for (let i = 0; i < 5; i++) this.birds.push(new Bird(this, 'duck', POND.x + rand(-3, 3), POND.z + rand(-2, 2)));
    const swings: Use[] = this.village.swings.map(b => ({ x: 0, y: 0, z: 0, use: p => { if (!this.players.some(q => q.swing === b)) p.sit(b); } }));
    this.uses_ = [
      { ...VALVE, y: 0.8, use: () => { this.sprinkle = 11; audio.spray(); } },
      { ...ROPE, y: 1, use: () => this.ring() },
      { ...CART, y: 1.1, use: p => this.iceCream(p) }, ...swings
    ];
  }
  uses() { this.village.swings.forEach((b, i) => { const t = b.translation(), u = this.uses_[3 + i]; u.x = t.x; u.y = t.y; u.z = t.z; }); return this.uses_; }
  nearness(p: THREE.Vector3) { let n = 0; for (const q of this.players) if (q.active) n = Math.max(n, 1 - q.dist(p.x, p.z) / 24); return clamp(n); }
  private near(x: number, z: number, r: number) { return this.players.some(p => p.active && p.dist(x, z) < r); }

  private ring() {
    if (this.time - this.bellHit < 0.8) return; this.bellHit = this.time; this.bellSwing = 1; audio.bell(); this.tasks.done('bell', new THREE.Vector3(ROPE.x, 0.5, ROPE.z + 0.6));
    for (const b of this.birds) b.scare(ROPE.x, ROPE.z, 34); for (const n of this.npcs) if (!n.busy && !n.quest && n.dist(ROPE.x, ROPE.z) < 30) n.say('🔔❗');
  }
  private iceCream(p: Player) {
    const nina = this.npcs.find(n => n.id === 'nina')!; if (this.time - this.iceAt < 2.5) return; this.iceAt = this.time;
    const c = this.village.add('icecream', p.pos.x, p.pos.z, { y: 1, temp: true }); c.touchedBy = p.slot; c.take(p); p.held = c; audio.chime(); if (!nina.busy) nina.react([{ anim: 'wave', for: 0.9, say: '¡Toma! 🍦', voice: 'ola', face: p }]);
  }
  stolen(p: Prop, by: Player) {
    const h = p.holder as Actor | null; if (!h) return;
    if (h.hat === p) h.hat = null; if (h.held === p) h.held = null; if (h instanceof Npc) { h.noticeNow(); void by; }
  }
  /** Kicking a trunk shakes the fruit loose. */
  shake(x: number, z: number) {
    const t = this.village.scenery.trees.find(q => Math.hypot(q.x - x, q.z - z) < 0.75); if (!t) return false;
    const y = heightAt(t.x, t.z); for (let i = 0; i < 14; i++) fx.bit(t.x + rand(-1, 1), y + rand(1.8, 2.8), t.z + rand(-1, 1), rand(-0.6, 0.6), 0, rand(-0.6, 0.6), 0x86a35a, 0.05, rand(1, 1.8), 3);
    let n = 0; for (const p of this.village.props) if (p.pinned && n < 3 && Math.hypot(p.pos.x - t.x, p.pos.z - t.z) < 1.5 && p.pos.y > y + 1) { n++; p.unpin(new THREE.Vector3(rand(-1, 1), 0.6, rand(-1, 1))); p.idle = 0; }
    return true;
  }
  shout(p: Player, solo: boolean): boolean {
    const other = this.players[p.slot ? 0 : 1], together = other.active && this.time - other.olaAt < 0.45 && other.dist(p.pos.x, p.pos.z) < 14, mega = together || (solo && !other.active), r = mega ? 15 : 6.5;
    if (mega) {
      const c = together ? p.pos.clone().add(other.pos).multiplyScalar(0.5) : p.pos.clone(); audio.ola(p.slot, true); audio.boom(); p.olaAt = -9; other.olaAt = -9;
      fx.say(p.rig.head, 0.75, '¡¡OLAAAA!!', { life: 1.5, size: 1.9, bg: '#eebf45' }); for (const k of [5, 9, 14]) fx.ring(c.x, c.y + 0.05, c.z, k, 0xeebf45);
      for (const q of this.village.props) { const dx = q.pos.x - c.x, dz = q.pos.z - c.z, d = Math.hypot(dx, dz); if (q.holder || q.pinned || d > 6.5 || d < 0.1) continue; const m = q.body.mass(), k = (1 - d / 7) * clamp(7 - m * 0.55, 1, 7) * m; q.body.applyImpulse({ x: (dx / d) * k, y: k * 0.8, z: (dz / d) * k }, true); q.touchedBy = p.slot; q.idle = 0; }
      if (c.z > 8) swell.t = 7.5; this.shakeAll(c); this.tasks.done('mega', c);
    }
    for (const n of this.npcs) { const d = n.dist(p.pos.x, p.pos.z); if (d < r) n.hear(p, d, mega); }
    for (const b of this.birds) b.scare(p.pos.x, p.pos.z, mega ? 14 : 4.6);
    this.dog.hear(p, Math.hypot(this.dog.pos.x - p.pos.x, this.dog.pos.z - p.pos.z)); this.deer.hear(Math.hypot(this.deer.at.x - p.pos.x, this.deer.at.z - p.pos.z)); return mega;
  }
  private shakeAll(c: THREE.Vector3) { for (const t of this.village.scenery.trees) if (Math.hypot(t.x - c.x, t.z - c.z) < 8) this.shake(t.x, t.z); }
  radioOn() { return !!this.radio.holder && (this.radio.holder as Actor).isPlayer || (this.radio.touchedBy >= 0 && this.radio.idle < 75); }
  radioNear(p: THREE.Vector3) { return this.radioOn() && Math.hypot(p.x - this.radio.pos.x, p.z - this.radio.pos.z) < 5.5; }
  partySpot(n: Npc): [number, number] { const i = this.npcs.indexOf(n), a = -1.9 + (i / this.npcs.length) * 3.8; return [TREE.x - 1.5 + Math.sin(a) * 5.6, TREE.z + 1.5 + Math.cos(a) * 5]; }

  fixed() {
    this.time += STEP; const t = this.time;
    for (const p of this.players) p.fixed(input.state[p.slot]);
    for (const n of this.npcs) n.fixed(); this.dog.fixed();
    if (swell.t > 0) { swell.t = Math.max(0, swell.t - STEP); swell.v = Math.sin((swell.t / 7.5) * Math.PI) ** 2 * 0.62; } else swell.v = 0;
    world.step();
    for (const p of this.players) if (p.active) { p.settle(t); p.rescue(t); } for (const n of this.npcs) n.settle(t);
    for (const p of [...this.village.props]) if (p.after(t)) this.smash(p);
    this.rules();
  }
  private smash(p: Prop) {
    const { x, y, z } = p.pos; audio.smash(!!p.def.wet); fx.shards(x, y, z, p.def.shards ?? 0xffffff, p.def.wet);
    if (p.id === 'watermelon' && p.touchedBy >= 0) this.tasks.done('melon', p.pos);
    if (p.def.into) for (const s of [1, -1]) { const h = this.village.add(p.def.into as 'melonHalf', x + s * 0.2, z, { y: Math.max(0, y - heightAt(x, z)) + heightAt(x, z), temp: true }); h.body.setLinvel({ x: s * 1.6, y: 2, z: rand(-1, 1) }, true); }
    const who = this.npcs.find(n => n.id === p.owner); if (who && !who.busy && who.dist(x, z) < 11) who.react([{ anim: 'startle', for: 0.7, say: '¡Nooo!', voice: 'jo' }]);
    if (!p.temp) this.respawn.push({ p, at: this.time + 45 }); this.village.remove(p);
  }
  /** Everything the to-do list watches for. */
  private rules() {
    const T = this.tasks, t = this.time;
    for (const p of this.village.props) {
      if (p.holder) continue; const { x, y, z } = p.pos;
      if (t - p.thrownAt < 1.6 && p.touchedBy >= 0 && p.speed > 2.6) for (const n of this.npcs) if (n.dist(x, z) < 0.5 + p.radius && y > n.pos.y && y < n.pos.y + n.rig.height + 0.2) { n.bonk(p); p.thrownAt = -99; }
      if (p.id === 'duck' && Math.hypot(x - FOUNTAIN.x, z - FOUNTAIN.z) < FOUNTAIN.r && y < 0.9) T.done('duck', p.pos);
      if (p.def.ball && t - this.goalAt > 3 && x > GOAL.x + p.radius * 0.6 && x < GOAL.x + 1.2 && Math.abs(z - GOAL.z) < GOAL.w / 2 && y < 2) { this.goalAt = t; audio.whistle(); fx.confetti(x, y + 0.5, z, 60); T.done('goal'); p.idle = 0; this.back = p; }
    }
    if (this.back && t - this.goalAt > 2.2) { if (!this.back.holder && !this.back.dead) { this.back.body.setTranslation({ x: 57, y: 2.5, z: -4 }, true); this.back.body.setLinvel({ x: 0, y: 0, z: 0 }, true); this.back.snap(); } this.back = null; }
    if (Math.floor(t * 4) === Math.floor((t - STEP) * 4)) return;
    if (this.cans.every(c => c.away > 0.4)) T.done('cans', this.cans[0].home.p);
    const foods = new Set(this.village.props.filter(p => p.def.food && !p.holder && Math.hypot(p.pos.x - PICNIC.x, p.pos.z - PICNIC.z) < PICNIC.r + 0.3).map(p => p.id)); if (foods.size) T.progress('picnic', foods.size, new THREE.Vector3(PICNIC.x, 0, PICNIC.z));
    for (const p of this.sleighGifts) if (!p.holder && Math.hypot(p.pos.x - TREE.x, p.pos.z - TREE.z) < 4.2) this.delivered.add(p); if (this.delivered.size) T.progress('tree', this.delivered.size, new THREE.Vector3(TREE.x, 0, TREE.z + 2));
    if (T.complete && !this.partied && !this.party) { this.party = this.partied = true; this.partyLeft = 75; this.onParty(); }
    if (this.party && (this.partyLeft -= 0.25) < 0) this.party = false;
    if (t > this.tidyAt) { this.tidyAt = t + 2; this.tidy(); }
  }
  private back: Prop | null = null;
  /** Quietly put forgotten things back while nobody is looking. */
  private tidy() {
    for (const p of [...this.village.props]) {
      if (p.holder || p.pinned || p.idle < 70 || this.near(p.pos.x, p.pos.z, 17)) continue;
      if (p.temp) { this.village.remove(p); continue; }
      if (p.away < 1.2 || this.near(p.home.p.x, p.home.p.z, 17) || (p.def.gift && Math.hypot(p.pos.x - TREE.x, p.pos.z - TREE.z) < 5) || (p.def.gift && Math.hypot(p.pos.x - LAIR.x, p.pos.z - LAIR.z) < 4 && p.idle < 200)) continue;
      p.goHome(); if (this.pins.has(p)) { p.pin(); p.show(1); }
    }
    this.respawn = this.respawn.filter(({ p, at }) => {
      if (this.time < at || this.near(p.home.p.x, p.home.p.z, 13)) return true;
      const n = this.village.add(p.id, p.home.p.x, p.home.p.z, { y: p.home.p.y - p.half, owner: p.owner }); n.home.p.copy(p.home.p); n.home.q.copy(p.home.q); n.goHome(); if (this.pins.has(p)) { this.pins.delete(p); this.pins.add(n); n.pin(); n.show(1); } return false;
    });
  }

  frame(dt: number, alpha: number) {
    const t = this.time; this.water(t); this.village.twinkle(t);
    for (const p of this.village.props) p.show(alpha);
    for (const s of this.village.swingers) { const p = s.body.translation(), q = s.body.rotation(); s.mesh.position.set(p.x, p.y, p.z); s.mesh.quaternion.set(q.x, q.y, q.z, q.w); }
    for (const p of this.players) p.frame(dt, alpha); for (const n of this.npcs) n.frame(dt, alpha);
    this.dog.frame(dt); this.deer.frame(dt); for (const b of this.birds) b.frame(dt);
    // Fountain, sprinkler and bell.
    if (this.nearness(new THREE.Vector3(FOUNTAIN.x, 0, FOUNTAIN.z)) > 0.05) for (let i = 0; i < 2; i++) { const a = rand(6.3); fx.bit(FOUNTAIN.x, 2.4, FOUNTAIN.z, Math.cos(a) * 1.25, 2.7, Math.sin(a) * 1.25, i ? 0xd3eeea : 0x8fccc8, 0.05, 0.95); }
    if (this.sprinkle > 0) {
      this.sprinkle -= dt; this.wheel += dt * 5; if (Math.random() < 0.12) audio.spray();
      for (let k = 0; k < 4; k++) { const a = this.wheel + k * 1.57, s = rand(1.6, 5); fx.bit(SPRINKLER.x, 0.4, SPRINKLER.z, Math.cos(a) * s, 4.1, Math.sin(a) * s, k % 2 ? 0xd3eeea : 0x8fccc8, 0.045, 0.78); }
      for (const n of this.npcs) if (n.dist(SPRINKLER.x, SPRINKLER.z) < SPRINKLER.r - 0.3 && n.soak() && n.id === 'abuela') this.tasks.done('soak', n.pos);
    }
    this.bellSwing = damp(this.bellSwing, 0, 0.9, dt); this.village.bell.rotation.z = Math.sin((t - this.bellHit) * 6) * this.bellSwing * 0.8;
    if (this.party && Math.random() < dt * 5) fx.confetti(TREE.x + rand(-6, 6), rand(3, 6), TREE.z + rand(1, 7), 14);
    fx.update(dt);
    const sea = Math.max(...this.players.map(p => (p.active ? clamp((p.pos.z - 4) / 22) : 0))); this.vol = this.radioOn() ? this.nearness(this.radio.pos) ** 1.6 : 0; audio.ambience(sea, this.vol);
    audio.mood = this.party ? 2 : t - this.chased < 1.2 ? 1 : 0; audio.tick();
  }
}
