import * as THREE from 'three';
import type { Actor } from '../actors/actor';
import type { Player } from '../actors/player';
import { Board, Cart, Horse, Mill, Parked, PedalCar, Roundabout, Seesaw, Swing, Traffic, type Ride } from '../actors/rides';
import { Rig } from '../actors/person';
import { audio } from '../core/audio';
import { clamp, damp, rand } from '../core/model';
import { STEP } from '../core/physics';
import { meta, part } from '../world/assets';
import { PIANO, STATUE, TRACK } from '../world/map';
import type { Prop } from '../world/props';
import { BERLIN, PL, TOY, TRAIN, ZOMBIE } from '../core/level';
import { METRO, METRO_STATIONS, UBAHN_LOOP } from '../world/berlin_ziemia';
import { RAILS } from '../world/zabawki';
import { FOUNTAIN, SEA, heightAt } from '../world/terrain';
import { fx } from './fx';
import type { Game } from './game';

export interface Use { x: number; y: number; z: number; use: (p: Player) => void; r?: number }
const PAINTS = [0xd64a40, 0x3f73a8, 0xeebf45, 0x5f8f4e, 0xf3ecdd, 0xe08433, 0x7a6aa8, 0x3fb1a7, 0xec8fb4, 0x8a9096], CARS = ['car_hatch', 'car_van', 'car_round', 'car_sedan', 'car_jeep', 'car_taxi', 'car_pickup', 'car_police'];
const IGLOOS: [number, number][] = TOY || TRAIN ? [] : BERLIN ? [[46, -10.2], [47.8, -10.2], [49.6, -10.2]] : PL ? [[-43.4, 5.2], [-43.4, 6.9], [-43.4, 8.6]] : [[11.4, -6.8], [13.1, -6.8], [14.8, -6.8]], NOBODY = { isPlayer: false };

/** Everything in the village that does something when you climb on it, feed it, ring it or fire it. */
export class Toys {
  readonly swings: Swing[]; readonly seesaw: Seesaw[]; readonly round: Roundabout; readonly horses: Horse[]; readonly pedals: PedalCar[] = []; readonly parked: Parked; readonly traffic: Traffic[] = []; readonly train: Traffic; readonly train2: Traffic | null = null; readonly road: Traffic | null = null; readonly road2: Traffic | null = null;
  stopRoad(secs: number) { if (this.road) this.road.stopFor = secs; if (this.road2) this.road2.stopFor = secs; }
  private guns: { barrel: THREE.Object3D; x: number; z: number; ry: number; load: Prop | null; recoil: number; seat: Flight }[] = []; private king: Prop | null = null; private foam = 0; private keyDown: number[] = []; private keyLast = new Map<Actor, number>(); private played = new Set<number>(); private laps = new Map<Player, { a: number; sum: number }>(); private scopeTurn = [0, 0]; private hoopAt = -9; private bellAt = new Map<object, number>();
  constructor(private g: Game, have: (id: string) => boolean) {
    const v = g.village; this.swings = v.swings.map(b => new Swing(b)); this.seesaw = v.seesaw ? [new Seesaw(v.seesaw, 1), new Seesaw(v.seesaw, -1)] : []; this.round = v.roundabout ? new Roundabout(v.roundabout, TOY ? 0.92 : undefined, TOY ? 0.62 : undefined) : new Roundabout(new THREE.Object3D().translateY(-99)); this.horses = v.horses.map(h => new Horse(h));
    if (TOY || TRAIN) { this.parked = new Parked(g); this.train = new Traffic(g, TOY ? RAILS : [[900, 900], [910, 900], [910, 910], [900, 910]], 2.7, 4, 1.6); if (TOY) this.nursery(); return; }
    const cars = CARS.filter(have); if (ZOMBIE) { this.parked = new Parked(g); const roadLoop: [number, number][] = [[-58, -2.6], [58, -2.6], [60.5, -1.0], [58, 0.6], [-58, 0.6], [-60.5, -1.0]]; this.road = new Traffic(g, roadLoop, 3.2, 16, 1); this.road2 = new Traffic(g, roadLoop, 3.2, 134, 1.1); this.train = new Traffic(g, [[900, 900], [910, 900], [910, 910], [900, 910]], 2, 0, 1); this.zombie(cars); return; } if (BERLIN) { this.parked = new Parked(g); const roadLoop: [number, number][] = [[-60, -3.5], [60, -3.5], [62, -2.0], [60, -0.5], [-60, -0.5], [-62, -2.0]]; this.road = new Traffic(g, roadLoop, 3.6, 18, 1); this.road2 = new Traffic(g, roadLoop, 3.6, 142, 1.15); this.train = new Traffic(g, UBAHN_LOOP, 5.4, 0, 0.75, METRO.floor); this.train2 = new Traffic(g, UBAHN_LOOP, 5.4, 0, 0.85, METRO.floor); this.berlin(cars); return; } if (PL) { this.parked = new Parked(g); this.road = new Traffic(g, [[-64, -9.5], [-6, -9.5], [49, -9.5], [51.4, -7.75], [49, -6], [-6, -6], [-64, -6], [-65.6, -7.75]], 3.2, 40, 1); this.train = new Traffic(g, [[-26.6, 19], [-26.4, 30], [-28.4, 37.4], [-34, 39.6], [-46, 40], [-57, 39.6], [-61, 36], [-61.4, 27], [-61, 18.4], [-56, 14.8], [-46, 14.6], [-33, 16.2], [-29, 16.4]], 2.5, 6, 0.7); this.winter(cars); return; }
    this.parked = new Parked(g); let n = 3;
    for (let i = 0; i < 7; i++) { const x = -5 + i * 2.75; if (x > 15.4 || i === 3) continue; this.parked.add(cars[(n * 7) % cars.length], x, -34.9, i % 3 ? 0 : Math.PI, PAINTS[(n * 3) % 10]); n++; }
    for (let i = 0; i < 7; i++) { if (i === 5) continue; this.parked.add(cars[(n * 7) % cars.length], 24.2 + i * 2.85, -34.9, i % 3 === 1 ? Math.PI : 0, PAINTS[(n * 3) % 10]); n++; }
    // A driver going round and round looking for a space, and the little tourist train.
    this.road = new Traffic(g, [[-4, -30.2], [19, -30.2], [42, -30.2], [43.2, -28.8], [42, -27.4], [19, -27.4], [-4, -27.4], [-5.2, -28.8]], 2.7, 4, 1); this.road.add('car_round', 0, 3.4, 1.7, 1.4, 0xeebf45);
    this.train = new Traffic(g, [[-16.2, -24.4], [-15.2, -26], [3, -26.1], [21, -26], [22.6, -24.4], [22.6, -17.9], [22.6, -11], [21.2, -9.7], [3, -9.7], [-15, -9.7], [-16.2, -11], [-16.2, -17.9]], 2.4, 30, 0.7);
    this.train.add('train_engine', 0, 2.6, 1.3, 1.5); for (let i = 0; i < 2; i++) { this.train.add('train_wagon', 2.95 + i * 2.75, 2.4, 1.3, 0.55); this.train.bench(i + 1, [[-0.32, 0.62, 0.55], [0.32, 0.62, 0.55], [-0.32, 0.62, -0.45], [0.32, 0.62, -0.45]]); }
    const seat = (id: string, x: number, y: number, z: number, root: THREE.Object3D) => { const r = new Rig(id); r.anim = 'drive'; r.root.position.set(x, y - r.legLen * 0.52, z); r.snap(); root.add(r.root); this.drivers.push(r); }; seat('conductor', 0.36, 0.62, -0.1, this.road!.units[0].root); seat('maquinista', 0, 0.75, -0.55, this.train.units[0].root);
    this.train.stopsAt = [18, 64]; this.traffic.push(this.road, this.train);
    for (const [x, z, id, r] of [[30, -11.8, 'pedalcar_red', 1.57], [33, -11.8, 'pedalcar_blue', 1.57], [36, -11.8, 'pedalcar_red', 1.57]] as const) this.pedals.push(new PedalCar(g, id, x, z, r));
    this.guns = v.barrels.map(b => ({ barrel: b, x: b.position.x, z: b.position.z, ry: b.rotation.y, load: null, recoil: 0, seat: new Flight(b.position.x, b.position.z, b.rotation.y) })); this.keyDown = v.keys.map(() => 0);
    for (const q of [...this.round.seats]) this.all.push(q); for (const q of this.train.seats) this.all.push(q); this.all.push(...this.swings, ...this.seesaw, ...this.horses, ...this.pedals); if (v.mill) { this.mill = new Mill(g, v.mill.mesh, v.mill); this.all.push(...this.mill.seats); }
  }
  /** The little railway round the room, cannons on the castle and pedal cars on the rug. */
  private nursery() {
    const g = this.g, v = g.village, T = this.train; T.add('loko_z', 0, 2.75, 1.4, 1.5, undefined, 'kolo_z'); (['wagon_za', 'wagon_zb', 'wagon_za'] as const).forEach((id, i) => { T.add(id, 2.72 + i * 2.5, 2.34, 1.26, 0.7, undefined, 'kolo_z'); if (i < 2) T.bench(i + 1, [[-0.3, 0.62, 0.45], [0.3, 0.62, 0.45]]); else T.bench(3, [[-0.3, 0.62, 0.3], [0.3, 0.62, 0.3], [-0.3, 0.62, -0.5], [0.3, 0.62, -0.5]]); }); T.stopsAt = [T.near(5.4, 17.1), T.near(-27.4, -4.6)]; this.traffic.push(T);
    this.guns = v.barrels.map(b => ({ barrel: b, x: b.position.x, z: b.position.z, ry: b.rotation.y, load: null, recoil: 0, seat: new Flight(b.position.x, b.position.z, b.rotation.y) })); this.keyDown = v.keys.map(() => 0); for (const [x, id] of [[1.4, 'pedalcar_red'], [4.4, 'pedalcar_blue']] as const) this.pedals.push(new PedalCar(g, id, x, 9, Math.PI / 2));
    this.all.push(...this.round.seats, ...T.seats, ...this.swings, ...this.seesaw, ...this.horses, ...this.pedals);
  }
  /** Cars, a tractor with a string of sledges, and pedal cars on the running track. */
  private winter(cars: string[]) {
    const g = this.g; let n = 2; for (const [x, z, ry] of [[-18.5, 4.6, Math.PI], [-18.5, 10.4, Math.PI], [10.5, 21.3, 0], [-27, 1.2, Math.PI / 2], [-27, 4.2, Math.PI / 2], [-27, 7.2, -Math.PI / 2], [-47.2, -13.6, 0]]) { this.parked.add(cars[(n * 7) % cars.length], x, z, ry, PAINTS[(n * 3) % 10]); n++; }
    const road = this.road!; road.add('car_round', 0, 3.4, 1.7, 1.4, 0xeebf45); this.train.add('traktor', 0, 2.5, 1.5, 1.7); for (let i = 0; i < 2; i++) { this.train.add('kulig', 2.9 + i * 2.8, 2.4, 1.2, 0.5); this.train.bench(i + 1, [[-0.32, 0.66, 0.45], [0.32, 0.66, 0.45], [-0.32, 0.66, -0.55], [0.32, 0.66, -0.55]]); }
    const seat = (id: string, x: number, y: number, z: number, root: THREE.Object3D) => { const r = new Rig(id); r.anim = 'drive'; r.root.position.set(x, y - r.legLen * 0.52, z); r.snap(); root.add(r.root); this.drivers.push(r); }; seat('conductor', 0.36, 0.62, -0.1, this.road!.units[0].root); seat('traktorzysta', 0, 1, -0.5, this.train.units[0].root);
    this.train.stopsAt = [4, 62]; this.traffic.push(this.road!, this.train); for (const [x, id] of [[10, 'pedalcar_red'], [13, 'pedalcar_blue'], [16, 'pedalcar_red']] as const) this.pedals.push(new PedalCar(g, id, x, -23, Math.PI / 2));
    this.all.push(...this.round.seats, ...this.train.seats, ...this.swings, ...this.seesaw, ...this.horses, ...this.pedals);
  }
  /** Cars, twin yellow underground U-Bahn metro trains, and playground rides in late-summer Berlin. */
  private berlin(cars: string[]) {
    let n = 1;
    for (const [x, z, ry] of [
      [-55, -5.8, Math.PI / 2], [-45, -5.8, Math.PI / 2], [-34, -5.8, Math.PI / 2], [-27.5, -5.8, -Math.PI / 2],
      [22, -5.8, -Math.PI / 2], [31, -5.8, Math.PI / 2], [40, -5.8, -Math.PI / 2], [52, -5.8, -Math.PI / 2]
    ] as const) {
      this.parked.add(cars[(n * 5) % cars.length], x, z, ry, PAINTS[(n * 3) % 10]); n++;
    }
    for (const [x, id] of [[-13.5, 'pedalcar_red'], [-8.5, 'pedalcar_blue'], [20, 'pedalcar_red']] as const) this.pedals.push(new PedalCar(this.g, id, x, -31.5, Math.PI / 2));
    const road = this.road!, road2 = this.road2!;
    road.add('car_round', 0, 3.4, 1.7, 1.4, 0xeebf45);
    road2.add(cars.includes('car_taxi') ? 'car_taxi' : 'car_sedan', 0, 3.4, 1.7, 1.4, 0x3f73a8);
    const stops = [
      ...METRO_STATIONS.map(st => this.train.near(st.x, 9.55)),
      ...[...METRO_STATIONS].reverse().map(st => this.train.near(st.x, 4.45))
    ];
    const seat = (id: string, x: number, y: number, z: number, root: THREE.Object3D) => {
      const r = new Rig(id); r.anim = 'drive'; r.root.position.set(x, y - r.legLen * 0.52, z); r.snap(); root.add(r.root); this.drivers.push(r);
    };
    const buildTrain = (tr: Traffic, startS: number) => {
      tr.s = startS;
      tr.add('ubahn_front', 0, 4.4, 2.0, 2.3);
      tr.add('ubahn_car', 4.5, 3.8, 1.95, 0.9);
      tr.bench(1, [[-0.42, 0.72, 0.8], [0.42, 0.72, 0.8], [-0.42, 0.72, -0.8], [0.42, 0.72, -0.8]]);
      seat('maquinista', 0, 0.95, 0.6, tr.units[0].root);
      tr.setStops(stops);
    };
    buildTrain(this.train, this.train.near(-9, 9.55) - 5.5);
    buildTrain(this.train2!, this.train2!.near(-9, 4.45) - 5.5);
    seat('conductor', 0.36, 0.62, -0.1, road.units[0].root);
    seat('conductor', 0.36, 0.62, -0.1, road2.units[0].root);
    this.keyDown = this.g.village.keys.map(() => 0);
    this.traffic.push(road, road2, this.train, this.train2!);
    this.all.push(...this.round.seats, ...this.train.seats, ...this.train2!.seats, ...this.swings, ...this.seesaw, ...this.horses, ...this.pedals);
  }
  /** Zombie World traffic: parked alarm cars along the avenue, bubble-truck & rescue cruiser, and pedal cars on West Park track. */
  private zombie(cars: string[]) {
    let n = 2;
    for (const [x, z, ry] of [
      [-52, -5.4, Math.PI / 2], [-40, -5.4, Math.PI / 2], [-28, -5.4, -Math.PI / 2], [-18, -5.4, Math.PI / 2],
      [18, -5.4, -Math.PI / 2], [28, -5.4, Math.PI / 2], [40, -5.4, -Math.PI / 2], [52, -5.4, Math.PI / 2]
    ] as const) {
      this.parked.add(cars[(n * 5) % cars.length], x, z, ry, PAINTS[(n * 3) % 10]); n++;
    }
    for (const [x, id] of [[-49, 'pedalcar_red'], [-46, 'pedalcar_blue'], [-43, 'pedalcar_red']] as const) this.pedals.push(new PedalCar(this.g, id, x, 10.5, Math.PI / 2));
    const road = this.road!, road2 = this.road2!;
    road.add(cars.includes('car_van') ? 'car_van' : 'car_round', 0, 3.6, 1.8, 1.6, 0x35b5ab);
    road2.add(cars.includes('car_police') ? 'car_police' : 'car_sedan', 0, 3.4, 1.7, 1.4, 0x3f73a8);
    const seat = (id: string, x: number, y: number, z: number, root: THREE.Object3D) => {
      const r = new Rig(id); r.anim = 'drive'; r.root.position.set(x, y - r.legLen * 0.52, z); r.snap(); root.add(r.root); this.drivers.push(r);
    };
    seat('conductor', 0.36, 0.62, -0.1, road.units[0].root);
    seat('conductor', 0.36, 0.62, -0.1, road2.units[0].root);
    this.keyDown = this.g.village.keys.map(() => 0);
    this.traffic.push(road, road2);
    this.all.push(...this.round.seats, ...this.swings, ...this.seesaw, ...this.horses, ...this.pedals);
  }
  private mill: Mill | null = null; private carts = new Map<Prop, Ride>(); private hopAt = [-9, -9];
  /** Land in a cart, on a skateboard or on an inflatable flamingo and you are riding it. */
  hopOn(p: Player): boolean {
    if (this.g.time - this.hopAt[p.slot] < 0.7) return false;
    for (const o of this.g.village.props) {
      const k = SEATS[o.id]; if (!k || o.dead || (o.holder && o.def.kind !== 'drag') || p.dist(o.pos.x, o.pos.z) > k[2] * 1.35) continue; const top = o.pos.y - o.half + k[0], dy = p.pos.y - top; if (dy > Math.max(0.32, o.half * 2 - k[0] + 0.2) || dy < -0.45) continue;
      this.hopAt[p.slot] = this.g.time; return this.board(p, o);
    }
    for (const r of this.all) {
      if (!r.jumpIn || r.who || p.dist(r.at.x, r.at.z) > Math.min(r.r ?? 1.2, 1.15) || Math.abs(p.pos.y - r.at.y) > 1.4) continue;
      this.hopAt[p.slot] = this.g.time; p.mount(r);
      if (this.train.seats.includes(r) || this.train2?.seats.includes(r)) this.g.tasks.done('train', p.pos);
      return true;
    }
    return false;
  }
  /** Boards, bikes and hoppers are ridden, not carried. */
  rideable(o: Prop) { return !!SEATS[o.id] && !SEATS[o.id]![1]; }
  /** Jumping right beside a cart, a flamingo, a swan boat, a U-Bahn door or a surfboard is as good as landing in it. */
  climbIn(p: Player): boolean {
    if (this.g.time < this.hopAt[p.slot]) return false; const s = Math.sin(p.yaw), c = Math.cos(p.yaw); let best: Prop | null = null, bd = 0.75;
    for (const o of this.g.village.props) { const k = SEATS[o.id]; if (!k || o.dead || this.carts.get(o)?.who || (o.holder && o.def.kind !== 'drag') || Math.abs(o.pos.y - p.pos.y - 0.3) > 0.9) continue; const dx = o.pos.x - p.pos.x, dz = o.pos.z - p.pos.z, d = Math.hypot(dx, dz), gap = d - o.radius; if (gap < bd && (d < 0.5 || (dx * s + dz * c) / d > 0.55)) { bd = gap; best = o; } }
    if (best) { this.hopAt[p.slot] = this.g.time; return this.board(p, best); }
    for (const r of this.all) {
      if (!r.jumpIn || r.who || Math.abs(r.at.y - p.pos.y) > 1.8) continue;
      const dx = r.at.x - p.pos.x, dz = r.at.z - p.pos.z, d = Math.hypot(dx, dz);
      if (d > (r.r ?? 1.0) + 0.55 || (d >= 0.9 && (dx * s + dz * c) / d <= 0.35)) continue;
      this.hopAt[p.slot] = this.g.time; p.mount(r);
      if (this.train.seats.includes(r) || this.train2?.seats.includes(r)) this.g.tasks.done('train', p.pos);
      return true;
    }
    return false;
  }
  /** Sit or stand on a particular thing. */
  board(p: Player, o: Prop): boolean {
      const k = SEATS[o.id]; if (!k) return false; let r = this.carts.get(o); if (!r) this.carts.set(o, (r = k[1] ? new Cart(this.g, o, k[0], k[1]) : new Board(this.g, o))); if (r.who) return false; p.mount(r); return true;
  }
  hoppedOff(p: Player) { this.hopAt[p.slot] = this.g.time + 0.4; }
  private drivers: Rig[] = [];
  readonly all: Ride[] = [];
  private spot: Use[] = [];
  /** What the grab button can work from here, besides loose things. */
  uses(p: Player): Use[] {
    const out = this.spot; out.length = 0; const near = (x: number, z: number, r = 3) => p.dist(x, z) < r, v = this.g.village;
    for (const r of this.all) if (!r.who && near(r.at.x, r.at.z)) out.push({ ...r.at, r: r.r, use: q => { q.mount(r); if (this.train.seats.includes(r) || this.train2?.seats.includes(r)) this.g.tasks.done('train', q.pos); } });
    for (const [i, d] of v.doors.entries()) if (near(d.x, d.z)) out.push({ ...d, use: q => this.ding(i, q) });
    for (const [i, s] of v.scopes.entries()) if (near(s.position.x, s.position.z)) out.push({ x: s.position.x, y: 1.2, z: s.position.z - 0.3, use: q => this.look(i, q) });
    for (const c of this.guns) if (near(c.x, c.z)) out.push({ x: c.x, y: 0.7, z: c.z, r: 0.5, use: q => { if (c.load) this.fire(c, q); else { q.mount(c.seat); fx.say(q.rig.head, 0.6, '¡HOLA! = 💥', { life: 2 }); } } });
    if (near(STATUE.x, STATUE.z)) { if (p.hat && !this.king) out.push({ x: STATUE.x, y: 1, z: STATUE.z, r: 0.9, use: q => this.crown(q) }); }
    for (const a of v.wardrobe) if (near(a[0], a[1], 2)) out.push({ x: a[0], y: p.pos.y + 1, z: a[1], use: q => { q.rig.dress(); audio.whoosh(); fx.confetti(q.pos.x, q.pos.y + 0.8, q.pos.z, 14); this.g.tasks.done('dress', q.pos); const m = this.g.npcs.find(n => n.id === (Math.random() < 0.5 ? 'marta' : 'hektor')); if (m && !m.busy && m.dist(q.pos.x, q.pos.z) < 9) m.react([{ anim: 'clap', for: 1.3, say: '¡Qué guapo todo! 😍', voice: 'ola', face: q }]); } });
    return out;
  }
  private ding(i: number, p: Player) {
    const d = this.g.village.doors[i]; if (this.g.time - (this.bellAt.get(d) ?? -9) < 0.6) return; this.bellAt.set(d, this.g.time); audio.doorbell(); fx.say(p.rig.head, 0.6, '🔔 ¡Ding dong!', { life: 1 }); this.rung.add(i); this.g.tasks.progress('ring', this.rung.size, p.pos);
    const n = this.g.night.n > 0.6 ? this.g.npcs.filter(q => q.rest === 'bed').sort((a, b) => a.dist(d.x, d.z) - b.dist(d.x, d.z))[0] ?? this.g.npcs.find(q => q.id === d.who) : this.g.npcs.find(q => q.id === d.who); if (n && !n.busy && !n.quest) n.answer(d.x, d.z + 0.9);
  }
  private rung = new Set<number>();
  private look(i: number, p: Player) { this.scopeTurn[i] = 2.2; this.g.dolphins?.leap(-14 + rand(-6, 4)); audio.rise(); fx.say(p.rig.head, 0.6, '🐬❗', { life: 2 }); this.g.tasks.done('dolphin', p.pos); }
  private crown(p: Player) { const h = p.hat!; p.hat = null; h.take(NOBODY); h.worn = true; this.king = h; audio.grab(); this.g.tasks.done('king', new THREE.Vector3(STATUE.x, 1, STATUE.z)); for (const n of this.g.npcs) if (!n.busy && n.dist(STATUE.x, STATUE.z) < 9) n.react([{ anim: 'laugh', for: 1.8, say: '😂👑', voice: 'hoho' }]); }
  private fire(c: (typeof this.guns)[number], p: Player | null) {
    const dx = Math.sin(c.ry), dz = Math.cos(c.ry), x = c.x + dx * 1.2, z = c.z + dz * 1.2; c.recoil = 1; audio.boom(); audio.impact('stone', 9); fx.ring(x, 1.2, z, 3, 0xf3ecdd); for (let i = 0; i < 22; i++) fx.bit(x, 1.3, z, dx * rand(1, 5) + rand(-1, 1), rand(1, 3), dz * rand(1, 5) + rand(-1, 1), i % 2 ? 0xf3ecdd : 0xc9c4bb, rand(0.08, 0.2), rand(0.5, 1.2), 0.5);
    this.g.noise(c.x, c.z, 16); this.g.tasks.done('cannon', new THREE.Vector3(c.x, 1, c.z)); for (const b of this.g.birds) b.scare(c.x, c.z, 20);
    const o = c.load; c.load = null; if (o && !o.dead) { o.mesh.visible = true; o.body.setTranslation({ x: x + dx * 0.4, y: 1.5, z: z + dz * 0.4 }, true); o.release(TOY ? new THREE.Vector3(dx * 19, rand(0.4, 1.4), dz * 19) : new THREE.Vector3(dx * rand(13, 16), rand(9, 11), dz * rand(13, 16)), 8); o.touchedBy = p?.slot ?? 0; o.thrownAt = this.g.time; }
    if (c.seat.who) c.seat.go();
  }
  /** Shouting beside a loaded cannon lights the fuse. */
  ola(p: Player) { for (const c of this.guns) if (p.ride === c.seat ? !c.seat.flying : (c.load || (c.seat.who && !c.seat.flying)) && p.dist(c.x, c.z) < 4) { this.fire(c, p); return true; } return false; }
  /** Hand the carried thing to whatever is here. */
  accept(p: Player, o: Prop): boolean {
    const s = Math.sin(p.yaw), k = Math.cos(p.yaw), ahead = (x: number, z: number, r: number) => { const dx = x - p.pos.x, dz = z - p.pos.z, d = Math.hypot(dx, dz); return d < r && (d < 0.7 || (dx * s + dz * k) / d > 0.2); };
    if (o.def.kind === 'drag') return false;
    for (const c of this.guns) if (!c.load && !c.seat.who && ahead(c.x, c.z, 2)) { p.held = null; o.take(NOBODY); o.mesh.visible = false; o.body.setNextKinematicTranslation({ x: c.x, y: 0.9, z: c.z }); c.load = o; audio.impact('metal', 6); fx.say(p.rig.head, 0.6, '¡HOLA! = 💥', { life: 2 }); return true; }
    for (const [x, z] of IGLOOS) if (o.def.mass < 2.5 && ahead(x, z, 1.7)) { p.held = null; audio.burp(); fx.dust(x, 2.6, z, 8); fx.say(p.rig.head, 0.6, '¡Ñam! ♻️', { life: 1.2 }); this.g.swallow(o); return true; }
    return false;
  }
  private kv = new THREE.Vector3();
  fixed() {
    const g = this.g, v = g.village; for (const s of this.swings) s.move(); for (const s of this.seesaw) s.move(); this.round.fixed(); this.mill?.fixed(); for (const h of this.horses) h.move(); for (const t of this.traffic) { t.fixed(); t.move(); } for (const c of this.guns) c.recoil = Math.max(0, c.recoil - STEP * 1.6);
    if (this.king) { const m = TOY ? KING : BERLIN ? (meta('berliner_baer').head ?? [0, 2.6, 0]) : PL ? [0, 1.55, 0] : meta('statue').head ?? [0, 1.9, 0], q = this.king; if (q.holder !== NOBODY) this.king = null; else { q.body.setNextKinematicTranslation({ x: STATUE.x + m[0] * 1.12, y: m[1] * 1.12 + q.half * 0.5, z: STATUE.z + m[2] * 1.12 }); q.body.setNextKinematicRotation({ x: 0, y: 0, z: 0, w: 1 }); } }
    // The floor piano listens to every foot.
    this.keyDown.fill(0); const tread = (a: Actor) => { const u = (a.pos.x - PIANO.x) / PIANO.w + 0.5, i = u >= 0 && u < 1 && Math.abs(a.pos.z - PIANO.z) < PIANO.d / 2 && a.pos.y < 0.4 && a.grounded ? Math.floor(u * PIANO.keys) : -1; if (i >= 0) this.keyDown[i] = 1; if (i !== (this.keyLast.get(a) ?? -1)) { this.keyLast.set(a, i); if (i >= 0) this.strike(i, a.isPlayer); } };
    for (const p of g.players) if (p.active) tread(p); for (const n of g.npcs) if (Math.abs(n.pos.z - PIANO.z) < 3 && Math.abs(n.pos.x - PIANO.x) < 6) tread(n); if (g.land) for (const t of g.land.toys) if (Math.abs(t.z - PIANO.z) < 4 && Math.abs(t.x - PIANO.x) < 8) tread(t.shoes as unknown as Actor);
    // Laps of the pedal car circuit.
    for (const p of g.players) { const on = this.pedals.some(c => c.who === p); if (!on) { this.laps.delete(p); continue; } const a = Math.atan2((p.pos.z - TRACK.z) / TRACK.rz, (p.pos.x - TRACK.x) / TRACK.rx), l = this.laps.get(p) ?? { a, sum: 0 }; let d = a - l.a; if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; l.sum += d; l.a = a; if (Math.abs(l.sum) > Math.PI * 1.96) { l.sum = 0; audio.whistle(); g.tasks.done('lap', p.pos); fx.confetti(p.pos.x, p.pos.y + 1.4, p.pos.z, 30); } this.laps.set(p, l); }
    for (const o of v.props) {
      if (o.holder || o.pinned) continue; const { x, y, z } = o.pos;
      if (o.id === 'soap' && this.foam <= 0 && y < 1 && Math.hypot(x - FOUNTAIN.x, z - FOUNTAIN.z) < FOUNTAIN.r) { this.foam = 40; g.tasks.done('foam', o.pos); audio.splash(0.4); g.swallow(o); break; }
      if (o.def.ball && g.time - this.hoopAt > 1 && y > HOOP.y + 1.8 && y < HOOP.y + 2.12 && Math.hypot(x - HOOP.x, z - HOOP.z) < 0.36 && o.body.linvel().y < 0) { this.hoopAt = g.time; audio.whistle(); g.tasks.done('hoop', o.pos); fx.confetti(x, y, z, 40); }
      if (o.touchedBy >= 0 && g.time - o.thrownAt < 1.4 && o.speed > 3 && !TOY && !TRAIN && (PL || BERLIN || (x > -7.5 && x < 44 && z < -32 && z > -37.6))) this.bump(x, y, z);
    }
    for (const p of g.players) if (p.active && !p.ride && p.grounded && !TOY && !TRAIN && (PL || BERLIN ? p.pos.y > heightAt(p.pos.x, p.pos.z) + 0.8 : p.pos.y > 2.3 && p.pos.z < -32.6 && p.pos.z > -37.2 && p.pos.x > -7 && p.pos.x < 43.5)) this.bump(p.pos.x, p.pos.y, p.pos.z);
    if (this.foam > 0) this.foam -= STEP;
  }
  /** Kicks, jumps and flying oranges all count. */
  bump(x: number, y: number, z: number) { if (!this.parked.hit(x, z, y)) return false; this.rang++; this.g.tasks.progress('alarm', this.rang, this.kv.set(x, y, z)); return true; }
  private rang = 0;
  private strike(i: number, kid: boolean) { const n = this.g.nearness(this.kv.set(PIANO.x, 0, PIANO.z)); if (n > 0.05) audio.note(i, 0.6 * n + 0.1); const k = this.g.village.keys[i]; fx.ring(k.position.x, 0.08, k.position.z, 0.9, (k.material as THREE.MeshToonMaterial).color.getHex()); if (kid) { this.played.add(i); this.g.tasks.progress('piano', this.played.size, k.position); } }
  frame(dt: number) {
    const g = this.g, t = g.time, v = g.village; this.parked.frame(dt, t); for (const c of this.pedals) c.show();
    for (const c of this.guns) { const k = c.recoil * 0.3; c.barrel.position.set(c.x - Math.sin(c.ry) * k, c.barrel.position.y, c.z - Math.cos(c.ry) * k); if ((c.load || (c.seat.who && !c.seat.flying)) && Math.random() < dt * 14) fx.bit(c.x - Math.sin(c.ry) * 0.7, 1, c.z - Math.cos(c.ry) * 0.7, rand(-0.4, 0.4), rand(0.6, 1.4), rand(-0.4, 0.4), 0xeebf45, 0.03, 0.4, 2); }
    for (const d of this.drivers) d.update(dt);
    v.keys.forEach((k, i) => (k.position.y = damp(k.position.y, this.keyDown[i] ? -0.018 : 0, 24, dt)));
    v.scopes.forEach((s, i) => { this.scopeTurn[i] = Math.max(0, this.scopeTurn[i] - dt); s.rotation.y = Math.sin(this.scopeTurn[i] * 4) * 0.5 * clamp(this.scopeTurn[i]) + (i ? -0.2 : 0.2); });
    if (this.foam > 0 && g.nearness(this.kv.set(FOUNTAIN.x, 0, FOUNTAIN.z)) > 0.02) for (let i = 0; i < 5; i++) { const a = rand(6.3), r = rand(0.6, 2.8), u = clamp(this.foam / 4); fx.bit(FOUNTAIN.x + Math.cos(a) * r, 0.75 + rand(0.5), FOUNTAIN.z + Math.sin(a) * r, Math.cos(a) * 0.4, rand(0.2, 1), Math.sin(a) * 0.4, i % 4 ? 0xffffff : 0xd9f2f4, rand(0.1, 0.3) * u, rand(1.4, 2.4), 0.5); }
  }
}
/** The top of the general's head. */
const KING = [0, 2.42, 0];
const HOOP = TOY || TRAIN ? { x: 999, z: 999, y: 0 } : BERLIN ? { x: 53.25, z: -24, y: 0 } : PL ? { x: -16.55, z: 23.6, y: 0 } : { x: 53.35, z: -18.8, y: 1.5 };
/** Help a small child aim: a ball thrown roughly at the hoop is nudged onto a path that can score. */
export function hoopShot(x: number, y: number, z: number, yaw: number, charge: number): THREE.Vector3 | null {
  const dx = HOOP.x - x, dz = HOOP.z - z, d = Math.hypot(dx, dz); if (d > 6.5 || d < 0.9 || (dx * Math.sin(yaw) + dz * Math.cos(yaw)) / d < 0.82) return null;
  const top = HOOP.y + 2.05 + 0.75, up = Math.sqrt(2 * 13 * Math.max(0.5, top - y)), time = up / 13 + Math.sqrt((2 * (top - HOOP.y - 2.05)) / 13), off = (1 - clamp(charge * 1.6)) * 0.34 + rand(-0.05, 0.05), k = (1 - off) / time;
  return new THREE.Vector3(dx * k, up, dz * k);
}
/** Seat height, paddle speed (0 for boards) and reach. */
const SEATS: Partial<Record<string, [number, number, number]>> = { wagon: [0.42, 3, 0.55], trolley: [0.55, 3, 0.45], barrow: [0.5, 2.4, 0.5], flamingo: [0.42, 3, 0.6], swan_boat: [0.48, 3.6, 1.1], surfboard: [0.24, 3.4, 0.55], skateboard: [0.2, 0, 0.45], scooter: [0.2, 0, 0.45], bici_a: [0.6, 0, 0.5], bici_b: [0.6, 0, 0.5], salta_a: [0.6, 0, 0.5], salta_b: [0.6, 0, 0.5], sanki: [0.24, 0, 0.6], jabluszko: [0.2, 0, 0.5] };
/** Out of the cannon, over the sea, and home under a parasol. */
class Flight implements Ride {
  who: Player | null = null; at: { x: number; y: number; z: number }; flying = false; private t = 0; private chute: THREE.Object3D | null = null;
  constructor(private x: number, private z: number, private ry: number) { this.at = { x, y: 0.9, z }; }
  start() { this.flying = false; this.t = 0; }
  thrill() { return this.flying; }
  go() { this.flying = true; this.t = 0; audio.rise(); if (this.who) this.who.cry('yuju', 0, '¡Vuelooo!', true); }
  tick(p: Player) {
    const s = Math.sin(this.ry), c = Math.cos(this.ry);
    if (!this.flying) { p.yaw = this.ry; p.rig.anim = 'cheer'; p.place(this.x + s * 0.5, 0.75, this.z + c * 0.5); return; }
    this.t += STEP; const u = this.t / 4.6, a = Math.min(1, u / 0.3), b = clamp((u - 0.3) / 0.7), q = b * b * (3 - 2 * b), side = this.ry > 0 ? 1 : -1;
    const x0 = this.x + s * 1.4, z0 = this.z + c * 1.4, fx0 = x0 + s * 9, fz = z0 + c * 9, x1 = TOY ? this.x - 20 : this.x - side * 2.6, z1 = TOY ? this.z + 14 : 35.4;
    if (b <= 0) { const e = 1 - (1 - a) ** 2; p.place(x0 + (fx0 - x0) * e, 1.2 + 9 * e, z0 + (fz - z0) * e); p.yaw = this.ry; p.rig.inner.rotation.x = a * Math.PI * 2; p.rig.anim = 'cheer'; }
    else { if (!this.chute) { this.chute = part('umbrella'); this.chute.scale.setScalar(1.7); this.chute.position.set(0, p.rig.height + 0.1, 0); p.rig.root.add(this.chute); audio.pop(); } const swing = Math.sin(b * Math.PI * 4) * 0.9; p.place(fx0 + (x1 - fx0) * q + swing + side * Math.sin(q * Math.PI) * 4, 10.2 * (1 - b) + heightAt(x1, z1) * b, fz + (z1 - fz) * q); p.yaw = this.ry + Math.PI * q; p.rig.inner.rotation.x = 0; p.rig.inner.rotation.z = swing * 0.2; p.rig.anim = 'ola'; }
    if (u >= 1) { fx.dust(p.pos.x, p.pos.y, p.pos.z, 10); p.hop(); } else if (p.pos.y < SEA) p.hop();
  }
  leave(p: Player) { this.flying = false; p.rig.inner.rotation.z = 0; if (this.chute) { p.rig.root.remove(this.chute); this.chute = null; } return new THREE.Vector3(0, 2, -1); }
}
