import * as THREE from 'three';
import { clamp, damp, rand } from '../core/model';
import { audio } from '../core/audio';
import { input } from '../core/input';
import { STEP, world } from '../core/physics';
import type { Actor } from '../actors/actor';
import { Bird, Cat, DOGS, Dog, Dolphins, Donkey, Reindeer } from '../actors/animals';
import { villagers } from '../actors/cast';
import { PIC } from '../actors/mind';
import { Npc } from '../actors/npc';
import { Rig } from '../actors/person';
import { Player } from '../actors/player';
import { PAK, has } from '../world/assets';
import { PilaVillage } from '../world/pila';
import { BERLIN, PL, TOY, TRAIN, ZOMBIE, here } from '../core/level';
import { BerlinVillage } from '../world/berlin';
import { BerlinPlay } from './berlin_play';
import { ZombieVillage } from '../world/zombie';
import { ZombiePlay } from './zombie_play';
import { ZabawkiVillage } from '../world/zabawki';
import { PociagVillage } from '../world/pociag';
import { START_TOY } from '../world/pokoj';
import { ToyLand } from './zabawki';
import { TrainRide } from './pociag';
import { Night } from './noc';
import { Travel } from './podroz';
import type { Extra } from './extra';
import { BAR, CART, COOP, GOALS, LOFT, LAIR, PICNIC, ROPE, SLEIGH, SPRINKLER, TREE, VALVE, Village } from '../world/map';
import { buildNav } from '../world/nav';
import type { News } from '../actors/mind';
import type { Prop, PropId } from '../world/props';
import { Board } from '../actors/rides';
import { BALCON, FOUNTAIN, HU, POND, buildSpree, buildTerrain, buildWater, heightAt, swell } from '../world/terrain';
import { fx } from './fx';
import { Tasks } from './tasks';
import { Mischief } from './mischief';
import { Radios } from './radios';
import { Toys, hoopShot, type Use } from './toys';

/** Outside the children's own front gate, or in their own room. */
export const START: [number, number][] = here<[number, number][]>([[0.6, -44.9], [2.6, -44.6]], { pila: [[6.5, 5.6], [8.1, 6]], zabawki: START_TOY as [number, number][], pociag: [[0.2, 0.3], [1.6, -0.3]], berlin: [[-3, 11.8], [-1, 11.8]], zombie: [[-1.5, -13.5], [1.5, -13.5]] });
/** Where everybody gathers for the party. */
const HUB = here(TREE, { pila: { x: -8, z: 25.6 }, zabawki: { x: 0, z: 2 }, pociag: { x: 0, z: 0 }, berlin: { x: 24, z: 39.2 }, zombie: { x: 0, z: -13.5 } });
const V = new THREE.Vector3();
export class Game {
  time = 0; chased = -99; playing = false; party = false; private partyLeft = 0; private partied = false; readonly focus = new THREE.Vector3(-26, 0, 11); readonly mishYaw = (PAK.town.extra.mish as { ry: number }).ry;
  readonly village: Village; readonly players: [Player, Player]; readonly npcs: Npc[] = []; readonly dog: Dog | undefined; readonly dogs: Dog[] = []; readonly birds: Bird[] = []; readonly dolphins: Dolphins | null; readonly baby = new Rig('dafne'); private babyFor = 0; readonly toys: Toys; readonly cats: Cat[] = []; readonly donkeys: Donkey[] = []; private deer: Reindeer | null = null; /** What only this world has. */ readonly extras: Extra[] = []; readonly land: ToyLand | null = null; readonly ride: TrainRide | null = null; readonly night: Night; readonly travel: Travel; readonly tasks = new Tasks(); readonly mischief = new Mischief(this); readonly radios = new Radios(this);
  private water: (t: number) => void; private sprinkle = 0; private wheel = 0; private bellSwing = 0; private bellHit = 0; private fixedUses: Use[]; private respawn: { p: Prop; at: number }[] = []; private pins = new Set<Prop>(); private sleighGifts: Prop[]; private delivered = new Set<Prop>(); private cans: Prop[]; private tidyAt = 0; private goalAt = -9; private iceAt = -9;
  onParty: () => void = () => {};
  constructor(readonly scene: THREE.Scene) {
    fx.init(scene); buildTerrain(scene); this.water = BERLIN ? buildSpree(scene) : PL || TOY || TRAIN ? () => {} : buildWater(scene);
    this.village = new (ZOMBIE ? ZombieVillage : BERLIN ? BerlinVillage : TOY ? ZabawkiVillage : TRAIN ? PociagVillage : PL ? PilaVillage : Village)(scene); this.village.build(); const props = this.village.props;
    for (const p of props) if (p.pinned) this.pins.add(p);
    this.sleighGifts = props.filter(p => p.def.gift && Math.hypot(p.home.p.x - SLEIGH.x, p.home.p.z - SLEIGH.z) < 2); this.cans = props.filter(p => p.id === 'can' && (ZOMBIE ? Math.hypot(p.home.p.x - 66, p.home.p.z - 2) < 1.5 : !BERLIN || Math.hypot(p.home.p.x - 60, p.home.p.z - 11) < 1.5));
    buildNav(); this.tasks.onCheer = () => { const p = this.players.filter(q => q.active); if (p.length) setTimeout(() => p[Math.floor(rand(p.length))].cry('bien', 7), 900); };
    this.players = [new Player(this, 0, ...START[0]), new Player(this, 1, ...START[1])]; this.dolphins = PL || TOY || TRAIN || BERLIN ? null : new Dolphins(this); this.toys = new Toys(this, has);
    for (const c of villagers(this)) this.npcs.push(new Npc(this, c)); if (!TOY && !TRAIN) this.dogs.push(...DOGS.map(d => new Dog(this, d))); this.dog = this.dogs[0]; if (!TOY && !TRAIN) this.cats.push(...(ZOMBIE ? [new Cat(this, [-6, -15], 'Sombra', [[-6, -15], [6, -15], [0, -12], [-10, -10]]), new Cat(this, [28, 22], 'Sol', [[28, 22], [38, 24], [18, 24]]), new Cat(this, [-44, -34], 'Nube', [[-44, -34], [-52, -32], [-36, -40]])] : BERLIN ? [new Cat(this, [-22, -8.5], 'Koko', [[-22, -8.5], [-16, -8.5], [-26, -8.5], [-14, -6.5], [-24, -12]]), new Cat(this, [32, 38], 'Minka', [[32, 38], [24, 39], [18, 37.5], [38, 38.5]]), new Cat(this, [-44, 37.5], 'Susi', [[-44, 37.5], [-52, 38], [-34, 38], [-40, 41]])] : PL ? [new Cat(this, [4.5, 9.4], 'Frózia', [[4.5, 9.4], [0.5, 15], [-1.1, 4.4], [7.5, 4.6], [-6.5, 14.4], [-14.6, 10], [-8, 27], [19, 36.6], [22, 40], [1, 35]]), new Cat(this, [-31, 10])] : [[-23, 16], [43.4, 24.6], [-3, -20]].map(([x, z]) => new Cat(this, [x, z])))); if (!PL && !TOY && !TRAIN && !BERLIN && !ZOMBIE) this.donkeys.push(new Donkey(this, [-66.5, -45.2]), new Donkey(this, [71.6, -54.6])); this.toys.all.push(...this.donkeys); if (!TOY && !TRAIN && !BERLIN && !ZOMBIE) this.deer = new Reindeer(this);
    // Marta carries the baby everywhere.
    const arms = this.npcs.find(n => n.id === 'marta')?.rig.crook; this.baby.anim = 'sit'; this.baby.root.position.set(-0.03, -0.12, 0.1); this.baby.root.rotation.set(-0.12, -0.5, 0.12); arms?.add(this.baby.root);
    const flock = (kind: 'pigeon' | 'gull' | 'duck' | 'hen', n: number, x: number, z: number, rx: number, rz: number) => { for (let i = 0; i < n; i++) this.birds.push(new Bird(this, kind, x + rand(-rx, rx), z + rand(-rz, rz))); };
    if (TOY || TRAIN) { /* nobody with feathers */ } else if (ZOMBIE) { flock('pigeon', 8, 26, -10, 6, 4); flock('pigeon', 6, 0, -14, 5, 2.5); flock('gull', 6, 12, 26, 9, 2); flock('gull', 4, -36, 26, 8, 2); flock('duck', 6, POND.x, POND.z, 2.8, 1.8); flock('hen', 6, COOP.x, COOP.z + 2.4, 2.4, 1.2); } else if (BERLIN) { flock('pigeon', 12, -2, -32, 8, 5); flock('pigeon', 9, 34, -30, 8, 4); flock('pigeon', 6, -10, -7, 8, 2); flock('duck', 7, 14, 29, 7, 2.5); flock('duck', 5, -22, 29, 6, 2.5); } else if (PL) { flock('pigeon', 14, LOFT.x - 1, LOFT.z + 3.4, 3.4, 1); flock('pigeon', 6, -30, -1, 4, 0.6); flock('hen', 8, COOP.x, COOP.z + 2.7, 3, 1.2); }
    else { flock('pigeon', 7, -26, 17, 3, 1.4); flock('pigeon', 5, -68, -43, 3, 2); flock('pigeon', 5, 8, -30.6, 5, 1); flock('gull', 4, 16, 33, 9, 1.4); flock('gull', 4, 62, 33, 9, 1.4); flock('gull', 3, BALCON.x, 39, 4, 1); flock('duck', 6, POND.x, POND.z, 3, 2); flock('hen', 7, COOP.x, COOP.z + 2.6, 2.6, 1.2); }
    this.fixedUses = TOY || TRAIN || BERLIN || ZOMBIE ? [] : PL ? [{ x: LOFT.x + 1.7, y: 1.2, z: LOFT.z + 1.7, r: 0.7, use: p => this.release(p) }] : [{ ...VALVE, y: HU + 0.8, use: () => { this.sprinkle = 11; audio.spray(); } }, { ...ROPE, y: 1, use: () => this.ring() }, { ...CART, y: 1.1, r: 0.6, use: p => this.iceCream(p) }];
    if (ZOMBIE) { audio.soundtrack({ base: ['z_wander', 'z_cove', 'z_disco'], chase: ['z_chase1', 'z_chase2'], fiesta: 'z_disco' }); this.extras.push(new ZombiePlay(this)); } if (BERLIN) this.extras.push(new BerlinPlay(this)); if (TOY) this.extras.push((this.land = new ToyLand(this))); if (TRAIN) this.extras.push((this.ride = new TrainRide(this))); this.extras.push((this.night = new Night(this)), (this.travel = new Travel(this)));
    if (this.land) for (const p of this.players) p.onPrint = (x, z, yaw, c) => this.land!.tread(p, x, z, yaw, c);
  }
  /** Where somebody who fell off the train climbs back on. */
  backAboard(x: number): [number, number, number] { return this.ride?.back(x) ?? [0, 1.2, 0]; }
  get traffic() { return this.toys.traffic; }
  uses(p: Player) { const out = this.toys.uses(p); for (const u of this.fixedUses) if (p.dist(u.x, u.z) < 3) out.push(u); for (const c of this.cats) if (p.dist(c.pos.x, c.pos.z) < 1.6) out.push({ x: c.pos.x, y: c.pos.y + 0.3, z: c.pos.z, r: 0.55, use: q => c.pet(q) }); for (const e of this.extras) e.uses?.(p, out); return out; }
  nearness(p: { x: number; y: number; z: number }) { let n = 0; for (const q of this.players) if (q.active) n = Math.max(n, 1 - q.dist(p.x, p.z) / 24); return clamp(n); }
  /** Whether a spot could be in the picture. */
  seen(p: THREE.Vector3) { return Math.hypot(p.x - this.focus.x, p.z - this.focus.z) < 40; }
  private near(x: number, z: number, r: number) { return this.players.some(p => p.active && p.dist(x, z) < r); }

  private ring() {
    if (this.time - this.bellHit < 0.8) return; this.bellHit = this.time; this.bellSwing = 1; audio.bell(); this.tasks.done('bell', V.set(ROPE.x, 0.5, ROPE.z + 0.6).clone());
    for (const b of this.birds) b.scare(ROPE.x, ROPE.z, 34); for (const n of this.npcs) if (!n.busy && !n.quest && n.dist(ROPE.x, ROPE.z) < 30) n.say('🔔❗');
  }
  /** Grandpa's racing pigeons go for a lap over the roofs and come home by themselves. */
  private release(p: Player) {
    if (this.time - this.bellHit < 14) return; this.bellHit = this.time; audio.impact('wood', 6); audio.flap(); for (const b of this.birds) if (b.kind === 'pigeon' && Math.hypot(b.pos.x - LOFT.x, b.pos.z - LOFT.z) < 14) b.race(LOFT.x, LOFT.z); this.tasks.done('golebie', V.set(LOFT.x, 1, LOFT.z + 2.4).clone()); p.cry('mira', 2);
    const d = this.npcs.find(n => n.id === 'dziadek'); if (d && !d.busy && d.dist(LOFT.x, LOFT.z) < 22) d.react([{ anim: 'cheer', for: 1.6, say: 'Lećcie, gołąbki! 🕊️', voice: 'wow' }, { anim: 'clap', for: 1.6, say: '🕊️💨' }]);
  }
  private balls = 0;
  /** Scoop up a snowball. */
  snowball(p: Player) { const all = this.village.props.filter(o => o.id === 'sniezka' && o.temp && !o.holder); if (all.length > 24) this.village.remove(all[0]); const c = this.village.add('sniezka', p.pos.x, p.pos.z, { y: p.pos.y + 0.6, temp: true }); c.take(p); p.held = c; c.touchedBy = p.slot; this.balls++; audio.impact('soft', 4); for (let i = 0; i < 6; i++) fx.bit(p.pos.x + Math.sin(p.yaw) * 0.4, p.pos.y + 0.1, p.pos.z + Math.cos(p.yaw) * 0.4, rand(-0.8, 0.8), rand(0.5, 1.4), rand(-0.8, 0.8), 0xffffff, rand(0.03, 0.07), 0.6); }
  private iceCream(p: Player) {
    const nina = this.npcs.find(n => n.id === 'nina')!; if (this.time - this.iceAt < 2.5) return; this.iceAt = this.time;
    const c = this.village.add('icecream', p.pos.x, p.pos.z, { y: 1, temp: true }); c.touchedBy = p.slot; c.take(p); p.held = c; audio.chime(); if (!nina.busy) nina.react([{ anim: 'wave', for: 0.9, say: '¡Toma! 🍦', voice: 'ola', face: p }]);
  }
  /** The grab button while carrying something. True if somebody or something took it. */
  accept(p: Player, o: Prop): boolean {
    if (this.toys.accept(p, o) || this.extras.some(e => e.accept?.(p, o))) return true; const burro = o.def.food && this.donkeys.find(d => p.dist(d.pos.x, d.pos.z) < 2); if (burro) { burro.feed(p, o); return true; } if (o.def.kind === 'drag') return false;
    const s = Math.sin(p.yaw), c = Math.cos(p.yaw); let best: Npc | null = null, bd = 1.7;
    for (const n of this.npcs) { const dx = n.pos.x - p.pos.x, dz = n.pos.z - p.pos.z, d = Math.hypot(dx, dz); if (d < bd && (d < 0.6 || (dx * s + dz * c) / d > 0.45) && Math.abs(n.pos.y - p.pos.y) < 1.2) { bd = d; best = n; } }
    return best ? best.offer(p, o) : false;
  }
  /** Something is eaten or tidied away; it comes back to its place later. */
  swallow(p: Prop) { p.holder = null; if (!p.temp) this.respawn.push({ p, at: this.time + 40 }); this.village.remove(p); }
  aim(at: { x: number; y: number; z: number }, yaw: number, o: Prop, charge: number) { return o.def.ball ? hoopShot(at.x, at.y, at.z, yaw, charge) : null; }
  /** Dafne loves a friendly shout and hates a bang. */
  coo(happy: boolean, at: THREE.Vector3) { if (this.babyFor > 0) return; this.babyFor = 2.4; this.baby.anim = happy ? 'cheer' : 'cry'; this.baby.mood = happy ? 'happy' : 'sad'; audio.baby(happy, this.nearness(at)); fx.say(this.baby.head, 0.25, happy ? '😄' : '😭', { life: 1.8, size: 0.9 }); if (happy) this.tasks.done('baby', at); }
  playToy(p: Player, o: Prop) {
    if (o.def.plays === 'gadget') { this.mischief.use(p, o); return; }
    if (o.def.plays === 'camera') { audio.shutter(); document.querySelector('#flash')!.animate([{ opacity: 0.85 }, { opacity: 0 }], 380); for (const n of this.npcs) if (!n.busy && !n.quest && n.dist(p.pos.x, p.pos.z) < 7) n.react([{ anim: 'cheer', for: 1.7, say: ['¡Patata! 📸', '✌️😁', '😎'][Math.floor(rand(3))], voice: 'ola', face: p }]); return; }
    if (o.def.plays === 'megaphone') { audio.honk(0.6); fx.ring(p.pos.x, p.pos.y, p.pos.z, 13, 0xeebf45); for (const n of this.npcs) { const d = n.dist(p.pos.x, p.pos.z); if (d > 6.5 && d < 14) n.hear(p, d, false); } return; }
    audio.toy(o.def.plays!); fx.say(o.mesh, 0.3, ['🎵', '🎶', '🎵🎶'][Math.floor(rand(3))], { life: 0.7, size: 0.8 }); if (o.def.plays === 'squeak') return;
    for (const n of this.npcs) if (!n.busy && !n.quest && n.dist(p.pos.x, p.pos.z) < 5 && Math.random() < 0.5) n.react([{ anim: Math.random() < 0.5 ? 'dance' : 'clap', for: 1.6, face: p }]);
  }
  /** A loud bang or alarm: birds leave and people turn round. */
  noise(x: number, z: number, r: number) { for (const e of this.extras) e.noise?.(x, z, r); for (const b of this.birds) b.scare(x, z, r); for (const n of this.npcs) if (n.dist(x, z) < r) n.startled(x, z); }
  alarm(x: number, y: number, z: number) { fx.ring(x, y, z, 4, 0xf5a94e); for (const b of this.birds) b.scare(x, z, 9); if (ZOMBIE) this.noise(x, z, 18); this.npcs.find(n => n.id === (BERLIN ? 'lotte' : PL ? 'zbyszek' : 'agente'))?.inspect(x, z + 3); }
  /** People watch their step for a while after falling over something nobody put there on purpose. */
  private slipped = new WeakMap<object, number>();
  /** Recent mischief, for people to gossip about. */
  readonly news: News[] = []; sweepTill = 0;
  tell(kind: 'steal' | 'smash' | 'fall' | 'bang', x: number, z: number, o: { slot?: number; who?: Npc; pic?: string } = {}) {
    if (o.slot !== undefined && o.slot >= 0) { this.news.push({ pic: o.pic ?? '💥', slot: o.slot, t: this.time, about: o.who?.id ?? '' }); if (this.news.length > 12) this.news.shift(); }
    let n = 0; for (const q of [...this.npcs].sort((a, b) => a.dist(x, z) - b.dist(x, z))) if (n < 2 && q.mind.witness(kind, x, z, o)) n++;
  }
  /** Put a small present into a child's hands. */
  handTo(p: Player, id: PropId) { const c = this.village.add(id, p.pos.x, p.pos.z, { y: p.pos.y + 1, temp: true }); if (c.def.kind === 'hat') { if (p.hat) { c.release(new THREE.Vector3(0, 2, 0)); } else { c.take(p); c.worn = true; p.hat = c; } } else { c.take(p); p.held = c; } c.touchedBy = p.slot; audio.chime(); fx.confetti(p.pos.x, p.pos.y + 1, p.pos.z, 12); setTimeout(() => p.cry('gracias', 4), 500); }
  /** Throw something in an arc so it lands on a person. */
  lob(p: Prop, to: THREE.Vector3, time: number) { const a = p.body.translation(); p.body.setLinvel({ x: (to.x - a.x) / time, y: (to.y + 0.7 - a.y) / time + 6.5 * time, z: (to.z - a.z) / time }, true); p.idle = 0; }
  stolen(p: Prop, by: Player) {
    const h = p.holder as Actor | null; if (!h) return;
    if (h.hat === p) h.hat = null; if (h.held === p) h.held = null; if (h instanceof Npc) { h.noticeNow(); void by; }
  }
  /** Kicking a trunk shakes the fruit loose; kicking a car wakes its alarm. */
  shake(x: number, z: number) {
    if (this.toys.bump(x, heightAt(x, z) + 0.6, z)) return true; const R = this.village.roundabout?.position; if (R && Math.hypot(x - R.x, z - R.z) < 1.7) { this.toys.round.kick(4); return true; }
    const t = this.village.scenery.trees.find(q => Math.hypot(q.x - x, q.z - z) < 0.75); if (!t) return false;
    const y = heightAt(t.x, t.z); for (let i = 0; i < 14; i++) fx.bit(t.x + rand(-1, 1), y + rand(1.8, 2.8), t.z + rand(-1, 1), rand(-0.6, 0.6), 0, rand(-0.6, 0.6), 0x86a35a, 0.05, rand(1, 1.8), 3);
    let n = 0; for (const p of this.village.props) if (p.pinned && n < 3 && Math.hypot(p.pos.x - t.x, p.pos.z - t.z) < 1.5 && p.pos.y > y + 1) { n++; p.unpin(new THREE.Vector3(rand(-1, 1), 0.6, rand(-1, 1))); p.idle = 0; }
    return true;
  }
  /** The big one needs a brief rest afterwards. */
  private readonly rest = 25; private megaAt = -99;
  get megaReady() { return clamp((this.time - this.megaAt) / this.rest); }
  /** Both children shouting together, or three fast presses by either child. True if it fired. */
  together(p: Player, fast = false): boolean {
    if (this.megaReady < 1) return false;
    const o = fast ? p : this.players[p.slot ? 0 : 1]; if (!o.active || (!fast && (Math.abs(this.time - o.askAt) > 0.38 || o.dist(p.pos.x, p.pos.z) > 10))) return false;
    const c = p.pos.clone().add(o.pos).multiplyScalar(0.5); this.megaAt = this.time; for (const q of new Set([p, o])) { audio.ola(q.slot, true); q.spent(4); q.rig.talk = 1.6; fx.say(q.rig.head, 0.75, '¡¡HOLAAAA!!', { life: 1.7, size: 1.6, bg: '#eebf45' }); } audio.boom(); for (const k of [5, 9, 14]) fx.ring(c.x, c.y + 0.05, c.z, k, 0xeebf45);
    for (const q of this.village.props) { const dx = q.pos.x - c.x, dz = q.pos.z - c.z, d = Math.hypot(dx, dz); if (q.holder || q.pinned || d > 6.5 || d < 0.1) continue; const m = q.body.mass(), k = (1 - d / 7) * clamp(7 - m * 0.55, 1, 7) * m; q.body.applyImpulse({ x: (dx / d) * k, y: k * 0.8, z: (dz / d) * k }, true); q.touchedBy = p.slot; q.idle = 0; }
    if (!PL && !TOY && !TRAIN && !BERLIN && c.z > 18) swell.t = 7.5; this.shakeAll(c); this.tasks.done('mega', c); this.carry(p, true, 15); return true;
  }
  /** An ordinary shout. */
  shout(p: Player) { this.carry(p, false, 6.5); }
  private carry(p: Player, mega: boolean, r: number) { for (const e of this.extras) e.shout?.(p, r, mega);
    for (const n of this.npcs) { const d = n.dist(p.pos.x, p.pos.z); if (d < r) n.hear(p, d, mega); }
    for (const b of this.birds) b.scare(p.pos.x, p.pos.z, mega ? 14 : 4.6);
    for (const d of this.dogs) d.hear(p, Math.hypot(d.pos.x - p.pos.x, d.pos.z - p.pos.z)); if (this.deer) this.deer.hear(Math.hypot(this.deer.at.x - p.pos.x, this.deer.at.z - p.pos.z)); for (const c of this.cats) c.hear(Math.hypot(c.pos.x - p.pos.x, c.pos.z - p.pos.z), p.pos.x, p.pos.z); for (const b of this.donkeys) b.hear(p.dist(b.pos.x, b.pos.z));
  }
  /** What a child would call out right here and now. */
  words(p: Player): [kind: string, exact?: string] {
    const o = this.players[p.slot ? 0 : 1], both = o.active && o.dist(p.pos.x, p.pos.z) < 14, near = (q: { x: number; z: number }, r: number) => p.dist(q.x, q.z) < r, held = p.held, maybe = (k: number) => Math.random() < k;
    if (this.time - this.chased < 1.4 && this.npcs.some(n => n.quest?.phase === 'chase' && n.quest.from === p)) return ['corre'];
    if (p.wild) return maybe(both ? 0.62 : 0.25) ? ['mira'] : ['yuju'];
    if (both && o.wild && !p.ride && maybe(0.5)) return ['sube', '¡Ahora yo, ahora yo!'];
    if (this.donkeys.some(b => b.who === p)) return ['burro'];
    const marta = this.npcs.find(n => n.id === 'marta'); if (marta && near(marta.pos, 4) && Math.abs(marta.pos.y - p.pos.y) < 2) return ['bebe'];
    const who = this.npcs.filter(n => n.id !== 'refunfuno' && Math.abs(n.pos.y - p.pos.y) < 1.5).sort((a, b) => p.dist(a.pos.x, a.pos.z) - p.dist(b.pos.x, b.pos.z))[0], d = who ? p.dist(who.pos.x, who.pos.z) : 99;
    if (d < 2.4 && Math.abs(Math.atan2(Math.sin(Math.atan2(p.pos.x - who.pos.x, p.pos.z - who.pos.z) - who.yaw), Math.cos(Math.atan2(p.pos.x - who.pos.x, p.pos.z - who.pos.z) - who.yaw))) > 1.9 && !who.busy) return ['bu'];
    if (d < 6 && (!who.greeted || maybe(0.7))) return ['ola'];
    for (const q of this.dogs) if (near(q.pos, 7) && maybe(0.8)) return ['perro']; for (const c of this.cats) if (near(c.pos, 6)) return ['gato']; if (this.donkeys.some(b => near(b.pos, 7))) return ['burro'];
    if (held?.def.ball) return [both && maybe(0.6) ? 'toma' : 'gol', both ? undefined : '¡Goool!']; if (held?.def.gift || held?.id === 'giftbag') return ['regalo']; if (held?.def.food && maybe(0.8)) return ['rico'];
    if (p.wading > 0.15) return ['agua']; if (p.ride && both && !o.ride && maybe(0.6)) return ['sube', `¡Súbete, ${p.slot ? 'Gaia' : 'Eli'}!`]; if ((p.hat || p.rig.dirty) && maybe(0.5)) return ['mira'];
    if (this.news.some(n => this.time - n.t < 8)) return [maybe(0.5) ? 'risa' : 'uy']; if (d < 11) return ['ola']; return both && maybe(0.25) ? ['mira'] : ['ola'];
  }
  /** Grown-ups gasp when a child flies past. */
  private wowAt = 0; private showing = [0, 0];
  private marvel() {
    for (const p of this.players) {
      if (!p.active || !p.wild) { this.showing[p.slot] = 0; continue; } this.showing[p.slot] += STEP; if (this.showing[p.slot] < 0.35) continue;
      const o = this.players[p.slot ? 0 : 1]; if (o.active && o.dist(p.pos.x, p.pos.z) < 13) p.cry(Math.random() < 0.7 ? 'mira' : 'yuju', 11); else p.cry('yuju', 14);
      if (this.time < this.wowAt) continue; const n = this.npcs.filter(q => !q.busy && !q.quest && !q.errand && q.id !== 'refunfuno' && q.dist(p.pos.x, p.pos.z) < 9).sort((a, b) => a.dist(p.pos.x, p.pos.z) - b.dist(p.pos.x, p.pos.z))[0]; if (!n) continue;
      this.wowAt = this.time + 5; n.mind.feel(p.slot, 0.15); n.react([{ anim: 'startle', for: 0.5, say: '😮', voice: 'wow', face: p }, { anim: Math.random() < 0.5 ? 'clap' : 'cheer', for: 1.5, say: ['👏', '🤩', '😍'][Math.floor(rand(3))], face: p }]);
    }
  }
  private shakeAll(c: THREE.Vector3) { for (const t of this.village.scenery.trees) if (Math.hypot(t.x - c.x, t.z - c.z) < 8) this.shake(t.x, t.z); }
  radioNear(p: THREE.Vector3) { return this.radios.dance(p.x, p.z); }
  partySpot(n: Npc): [number, number] { const i = this.npcs.indexOf(n), a = (i / this.npcs.length) * Math.PI * 2, r = i % 2 ? 6.2 : 4.6; return [HUB.x + Math.sin(a) * r, HUB.z + Math.cos(a) * r * 0.62]; }

  fixed() {
    this.time += STEP; const t = this.time;
    for (const p of this.players) p.fixed(input.state[p.slot]);
    for (const n of this.npcs) n.fixed(); for (const d of this.dogs) d.fixed(); for (const c of this.cats) c.fixed(); for (const b of this.donkeys) b.fixed(); this.toys.fixed(); for (const e of this.extras) e.fixed(); this.mischief.fixed(); this.marvel();
    if (swell.t > 0) { swell.t = Math.max(0, swell.t - STEP); swell.v = Math.sin((swell.t / 7.5) * Math.PI) ** 2 * 0.62; } else swell.v = 0;
    world.step();
    for (const p of this.players) if (p.active) { p.settle(t); p.rescue(t); } for (const n of this.npcs) n.settle(t);
    for (const p of [...this.village.props]) if (p.after(t)) this.smash(p);
    this.rules();
  }
  private smash(p: Prop) {
    const { x, y, z } = p.pos; if (p.def.messy) this.mischief.burst(p); else if (p.id === 'balloon') audio.pop(); else audio.smash(!!p.def.wet); if (!p.def.messy) fx.shards(x, y, z, p.def.shards ?? 0xffffff, p.def.wet); const kid = this.players[p.touchedBy as 0 | 1]; if (kid?.active && !p.def.messy && !p.def.splash) kid.cry(Math.random() < 0.6 ? 'uy' : 'risa', 9);
    if (p.id === 'watermelon' && p.touchedBy >= 0) this.tasks.done('melon', p.pos); if (p.def.wet) fx.splat(x, z, p.def.shards ?? 0xffffff, p.def.splash ? 1.1 : 0.55);
    if (p.def.into) for (const s of [1, -1]) { const h = this.village.add(p.def.into as 'melonHalf', x + s * 0.2, z, { y: Math.max(0, y - heightAt(x, z)) + heightAt(x, z), temp: true }); h.body.setLinvel({ x: s * 1.6, y: 2, z: rand(-1, 1) }, true); }
    if (p.def.splash) { audio.splash(0.5); fx.splash(x, y, z, 0.9); for (const e of this.extras) e.splash?.(x, y, z, p.touchedBy); for (const n of this.npcs) if (n.dist(x, z) < 1.5 && Math.abs(n.pos.y - y) < 2.2) this.wet(n, p.touchedBy); for (const q of this.players) if (q.active && q.dist(x, z) < 1.2) q.soaked(); }
    if (p.id !== 'balloon' && !p.def.splash && !p.def.messy) this.tell('smash', x, z, { slot: p.touchedBy, pic: `${PIC[p.id] ?? ''}💥` });
    const who = this.npcs.find(n => n.id === p.owner); if (who && !who.busy && who.dist(x, z) < 11) who.react([{ anim: 'startle', for: 0.7, say: '¡Nooo!', voice: 'jo' }]); if (who && who.dist(x, z) < 11) who.mind.feel(p.touchedBy, -0.7);
    if (!p.temp) this.respawn.push({ p, at: this.time + 45 }); this.village.remove(p);
  }
  private wet(n: Npc, slot = -1) { if (n.soak(slot) && (n.id === 'abuela' || n.id === 'babcia')) this.tasks.done('soak', n.pos); }
  /** Everything the to-do list watches for. */
  private rules() {
    const T = this.tasks, t = this.time;
    for (const p of this.village.props) {
      if (p.holder) continue; const { x, y, z } = p.pos;
      if (t - p.thrownAt < 1.6 && p.touchedBy >= 0 && p.speed > 2.6) for (const n of this.npcs) if (n.dist(x, z) < 0.5 + p.radius && y > n.pos.y && y < n.pos.y + n.rig.height + 0.2) { if (p.flungBy === n) continue; if (p.def.splash || p.def.messy) { this.smash(p); break; } if (p.def.paint) { n.rig.coat(p.def.paint, 14); fx.splat(n.pos.x, n.pos.z, p.def.paint, 0.5); this.mischief.messy(n, p.touchedBy, '🎨'); p.thrownAt = -99; break; } n.bonk(p); p.thrownAt = -99; break; }
      if (p.flungBy && t - p.thrownAt < 1.6) for (const q of this.players) if (q.active && q.dist(x, z) < 0.5 + p.radius && y > q.pos.y && y < q.pos.y + 1.5) { p.flungBy = null; if (p.def.splash) this.smash(p); else q.hit(); break; }
      if (p.dead) return;
      // Brothers and sisters are fair game too.
      if ((p.def.splash || p.def.messy || p.def.paint) && !p.flungBy && t - p.thrownAt < 1.4 && p.speed > 2.4) for (const q of this.players) if (q.active && q.slot !== p.touchedBy && q.dist(x, z) < 0.5 + p.radius && y > q.pos.y && y < q.pos.y + 1.4) { if (p.def.paint) { q.rig.coat(p.def.paint, 14); this.mischief.messy(q, p.touchedBy, '🎨'); p.thrownAt = -99; } else this.smash(p); break; }
      if (p.dead) return;
      if (p.def.slip && !p.pinned) for (const a of [...this.players, ...this.npcs]) if ((!a.isPlayer || (a as Player).active) && !a.ghost && a.rig.speed > 1 && a.dist(x, z) < 0.4 && Math.abs(a.pos.y - y) < 0.4 && (a.isPlayer || p.touchedBy >= 0 || p.temp || t - (this.slipped.get(a) ?? -99) > 80)) { this.slipped.set(a, t); p.body.setLinvel({ x: Math.sin(a.yaw) * 4, y: 3, z: Math.cos(a.yaw) * 4 }, true); (a as Player | Npc).slip(); if (a.isPlayer || p.touchedBy >= 0 || p.temp) T.done('slip', a.pos); if (!a.isPlayer) for (const q of this.players) if (q.active && q.dist(x, z) < 9) q.cry('risa', 5); break; }
      if (p.def.paint && p.speed > 2 && !p.pinned && Math.random() < 0.3) fx.splat(x, z, p.def.paint, 0.35);
      const goal = p.def.ball && t - this.goalAt > 3 ? GOALS.find(q => { const over = (x - q.x) * q.dir; return over > p.radius * 0.6 && over < 1.2 && Math.abs(z - q.z) < q.w / 2 && y < q.y + 2 && y > q.y - 0.5; }) : undefined;
      if (goal) { this.spot = goal.spot; this.goalAt = t; audio.whistle(); this.players[p.touchedBy as 0 | 1]?.cry('gol', 0, '¡Goool!', true); fx.confetti(x, y + 0.5, z, 60); if (p.touchedBy >= 0) T.done('goal'); p.idle = 0; this.back = p; for (const n of this.npcs) if (n.dist(x, z) < 14 && !n.busy) n.react([{ anim: 'cheer', for: 1.6, say: '¡GOOOL!', voice: 'ola' }]); }
    }
    if (this.back && t - this.goalAt > 2.2) { if (!this.back.holder && !this.back.dead) { this.back.body.setTranslation({ x: this.spot[0], y: this.spot[1], z: this.spot[2] }, true); this.back.body.setLinvel({ x: 0, y: 0, z: 0 }, true); this.back.snap(); this.back.touchedBy = -1; } this.back = null; }
    if (Math.floor(t * 4) === Math.floor((t - STEP) * 4)) return;
    if (this.cans.length && this.cans.every(c => c.away > 0.4)) T.done('cans', this.cans[0].home.p);
    const foods = new Set(this.village.props.filter(p => p.def.food && !p.holder && p.touchedBy >= 0 && Math.hypot(p.pos.x - PICNIC.x, p.pos.z - PICNIC.z) < PICNIC.r + 0.3).map(p => p.id)); if (foods.size) T.progress('picnic', foods.size, new THREE.Vector3(PICNIC.x, 1.5, PICNIC.z));
    for (const p of this.sleighGifts) if (!p.holder && Math.hypot(p.pos.x - TREE.x, p.pos.z - TREE.z) < 4.2) this.delivered.add(p); for (const p of this.village.props) if (p.def.gift && p.touchedBy >= 0 && !p.holder && Math.hypot(p.home.p.x - TREE.x, p.home.p.z - TREE.z) > 5 && Math.hypot(p.pos.x - TREE.x, p.pos.z - TREE.z) < 4.2) this.delivered.add(p); if (this.delivered.size) T.progress('tree', this.delivered.size, new THREE.Vector3(TREE.x, 0, TREE.z + 2));
    if (T.complete && !this.partied && !this.party) { this.party = this.partied = true; this.partyLeft = 75; this.onParty(); }
    if (this.party && (this.partyLeft -= 0.25) < 0) this.party = false;
    this.snacks(t); if (t > this.primeAt) { this.primeAt = t + 0.75; [...this.npcs].map(n => ({ n, d: Math.min(...this.players.map(p => (p.active ? n.dist(p.pos.x, p.pos.z) : 999))) })).filter(q => q.d < 26).sort((a, b) => a.d - b.d).slice(0, 10).reverse().forEach(q => audio.rec.prime(q.n.spk)); }
    if (t > this.tidyAt) { this.tidyAt = t + 2; this.tidy(); }
  }
  private primeAt = 0; private raidAt = 20;
  /** Food left lying about, or held too long, does not stay unnoticed. */
  private snacks(t: number) {
    for (const p of this.village.props) if ((p.id === 'bread' || p.id === 'popcorn' || p.id === 'churros' || p.id === 'sandwich') && !p.holder && p.touchedBy >= 0 && p.speed < 0.5) for (const b of this.birds) if (b.kind !== 'gull' && Math.hypot(b.pos.x - p.pos.x, b.pos.z - p.pos.z) < (b.kind === 'duck' ? 5 : 9)) b.feast(p.pos.x, p.pos.z);
    if (t < this.raidAt) return; this.raidAt = t + 3; const tasty = (id: string) => ['fish', 'churros', 'icecream', 'sandwich', 'bread', 'espeto', 'sausages'].includes(id);
    for (const q of this.players) { if (!q.active || q.ride || q.pos.z < 4) continue; const p = q.held && tasty(q.held.id) ? q.held : this.village.props.find(o => tasty(o.id) && !o.holder && o.touchedBy === q.slot && o.idle > 3 && o.idle < 30 && q.dist(o.pos.x, o.pos.z) < 9); if (!p || Math.random() < 0.5) continue; const g = this.birds.filter(b => b.kind === 'gull').sort((a, b) => a.pos.distanceTo(q.pos) - b.pos.distanceTo(q.pos))[0]; if (g && g.pos.distanceTo(q.pos) < 34 && g.raid(p)) { this.raidAt = t + 35; audio.gull(0.6); return; } }
  }
  private back: Prop | null = null; private spot: [number, number, number] = GOALS[0].spot;
  /** Quietly put forgotten things back while nobody is looking. */
  private tidy() {
    for (const p of [...this.village.props]) {
      if (p.holder || p.pinned || p.idle < 70 || this.near(p.pos.x, p.pos.z, 22)) continue;
      if (p.temp) { this.village.remove(p); continue; }
      if (p.away < 1.2 || this.near(p.home.p.x, p.home.p.z, 22) || (p.def.gift && Math.hypot(p.pos.x - TREE.x, p.pos.z - TREE.z) < 5) || (p.def.gift && Math.hypot(p.pos.x - LAIR.x, p.pos.z - LAIR.z) < 4 && p.idle < 200)) continue;
      p.goHome(); if (this.pins.has(p)) { p.pin(); p.show(1); }
    }
    this.respawn = this.respawn.filter(({ p, at }) => {
      if (this.time < at || this.near(p.home.p.x, p.home.p.z, 13)) return true;
      const n = this.village.add(p.id, p.home.p.x, p.home.p.z, { y: p.home.p.y - p.half, owner: p.owner }); n.song = p.song; n.home.p.copy(p.home.p); n.home.q.copy(p.home.q); n.goHome(); if (this.pins.has(p)) { this.pins.delete(p); this.pins.add(n); n.pin(); n.show(1); } return false;
    });
  }

  frame(dt: number, alpha: number) {
    const t = this.time; this.water(t); this.village.twinkle(t);
    for (const p of this.village.props) p.show(alpha);
    for (const s of this.village.swingers) { const p = s.body.translation(), q = s.body.rotation(); s.mesh.position.set(p.x, p.y, p.z); s.mesh.quaternion.set(q.x, q.y, q.z, q.w); }
    for (const p of this.players) p.frame(dt, alpha); for (const n of this.npcs) n.frame(dt, alpha);
    for (const d of this.dogs) d.frame(dt); for (const c of this.cats) c.frame(dt); for (const b of this.donkeys) b.frame(dt); this.deer?.frame(dt); for (const b of this.birds) b.frame(dt); this.dolphins?.frame(dt); if (this.babyFor > 0 && (this.babyFor -= dt) <= 0) { this.baby.anim = 'sit'; this.baby.mood = null; } this.baby.update(dt); this.toys.frame(dt); for (const e of this.extras) e.frame(dt);
    // A broom in a child's hands really sweeps.
    for (const p of this.players) if (p.active && p.held?.id === 'broom' && p.rig.speed > 1) fx.clean(p.pos.x + Math.sin(p.yaw) * 0.6, p.pos.z + Math.cos(p.yaw) * 0.6, 0.6);
    // Fountain, sprinkler and bell.
    if (this.seen(V.set(FOUNTAIN.x, 0, FOUNTAIN.z))) for (let i = 0; i < 2; i++) { const a = rand(6.3); fx.bit(FOUNTAIN.x, 2.55, FOUNTAIN.z, Math.cos(a) * 1.25, 2.7, Math.sin(a) * 1.25, i ? 0xd3eeea : 0x8fccc8, 0.05, 0.95); }
    if (this.sprinkle > 0) {
      this.sprinkle -= dt; this.wheel += dt * 5; if (Math.random() < 0.12) audio.spray(); const y = heightAt(SPRINKLER.x, SPRINKLER.z) + 0.4;
      for (let k = 0; k < 4; k++) { const a = this.wheel + k * 1.57, s = rand(1.6, 5); fx.bit(SPRINKLER.x, y, SPRINKLER.z, Math.cos(a) * s, 4.1, Math.sin(a) * s, k % 2 ? 0xd3eeea : 0x8fccc8, 0.045, 0.78); }
      for (const n of this.npcs) if (n.dist(SPRINKLER.x, SPRINKLER.z) < SPRINKLER.r - 0.3) this.wet(n);
    }
    this.bellSwing = damp(this.bellSwing, 0, 0.9, dt); if (this.village.bell) this.village.bell.rotation.z = Math.sin((t - this.bellHit) * 6) * this.bellSwing * 0.8;
    if (this.party && Math.random() < dt * 5) fx.confetti(HUB.x + rand(-6, 6), rand(3, 6), HUB.z + rand(1, 7), 14);
    fx.update(dt);
    const sea = PL || TOY || TRAIN || BERLIN ? 0 : Math.max(...this.players.map(p => (p.active ? clamp((p.pos.z - 8) / 22) : 0))); this.radios.frame(dt); this.mischief.frame(); const on = this.players.find(p => p.active && p.ride instanceof Board && (p.ride.prop.id === 'skateboard' || p.ride.prop.id === 'scooter') && p.grounded); audio.ambience(sea, this.nearness(BAR) ** 2.4, this.radios.level, this.radios.near?.song ?? null, on ? clamp((on.ride as Board).v / 8) : 0);
    audio.mood = this.party ? 2 : t - this.chased < 1.2 ? 1 : 0; audio.tick();
  }
}
