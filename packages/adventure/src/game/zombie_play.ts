import * as THREE from 'three';
import type { Player } from '../actors/player';
import type { Ride } from '../actors/rides';
import { Rig } from '../actors/person';
import { audio } from '../core/audio';
import type { Controls } from '../core/input';
import { angDiff, clamp, damp, pick, rand } from '../core/model';
import { STEP } from '../core/physics';
import { part } from '../world/assets';
import { PIANO, PIER } from '../world/map';
import { walkable } from '../world/nav';
import type { Prop } from '../world/props';
import { heightAt } from '../world/terrain';
import { ZombieVillage } from '../world/zombie';
import {
  Z_ALARM_PADS,
  Z_BOAT_SPAWN,
  Z_DISCO,
  Z_GARDEN_BEDS,
  Z_LAB,
  Z_LANTERNS,
  Z_PUMPS,
  Z_SAFE_ZONES,
  Z_SEA,
  Z_SHIP,
  Z_SHROOMS,
  Z_SIRENS,
  Z_TOMB,
  Z_TOWER,
  inSafeZone,
  safePush
} from '../world/zombie_ziemia';
import type { Extra } from './extra';
import { fx } from './fx';
import type { Game } from './game';
import type { Use } from './toys';

export type ZombieState = 'roam' | 'chase' | 'chomp' | 'bubbled' | 'dizzy' | 'munch' | 'flee' | 'dance' | 'retreat';

const LOOKS = ['z_bert', 'z_lola', 'z_chef', 'z_pirate', 'z_punk', 'z_grandpa'] as const;
const PARENT_IDS = new Set(['papa_safe', 'mama_safe', 'hektor', 'marta', 'abuela', 'dziadek']);
const SAFE_PUSH_LINES = ['¡Uy, los papás! 🛡️', '¡Ajo! 🧄', '¡No paso! 😅'];
const BUBBLE_GEO = new THREE.SphereGeometry(1, 18, 12);
const BOAT_OFFSETS: [number, number, number][] = [[-0.31, 0.48, -0.20], [0.31, 0.48, -0.20]];
const V = new THREE.Vector3();

const BUBBLE_MAT = new THREE.MeshPhongMaterial({
  color: 0xc2f6ff,
  emissive: 0x62cbff,
  emissiveIntensity: 0.35,
  specular: 0xffffff,
  shininess: 120,
  transparent: true,
  opacity: 0.48,
  depthWrite: false
});

function pickRoamTarget(x: number, z: number): [number, number] {
  for (let i = 0; i < 16; i++) {
    const tx = clamp(x + rand(-18, 18), -62, 62);
    const tz = clamp(z + rand(-16, 16), -48, 26.8);
    if (!inSafeZone(tx, tz)) return [tx, tz];
  }
  return [0, -14];
}

function clampBoat(x: number, z: number, vx: number): [number, number, number] {
  const cx = clamp(x, -62, 62);
  let cz = clamp(z, 30.0, 46.0);
  let nvx = vx;
  const px0 = PIER.x - PIER.w / 2 - 1.55;
  const px1 = PIER.x + PIER.w / 2 + 1.55;
  const pz1 = PIER.z1 + 1.45;
  if (cx > px0 && cx < px1 && cz < pz1) {
    if (cz > pz1 - 1.8) {
      cz = pz1;
    } else {
      const to = cx < PIER.x ? px0 : px1;
      nvx *= -0.2;
      return [to, cz, nvx];
    }
  }
  return [cx, cz, nvx];
}

interface ShotBubble {
  mesh: THREE.Mesh;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  age: number;
  maxAge: number;
  slot: number;
  big: boolean;
}

/** A silly, kid-friendly zombie actor with simple steering and zero heavy pathfinding or physics. */
export class Zombie {
  readonly rig: Rig;
  x: number;
  z: number;
  y: number;
  yaw: number;
  vx = 0;
  vz = 0;
  homeX: number;
  homeZ: number;
  tx: number;
  tz: number;
  wait = 0;
  active: boolean;
  state: ZombieState = 'roam';
  stateFor = 0;
  calmFor = 0;
  bubbleMesh: THREE.Mesh | null = null;
  bubbleY = 0;
  garlicCool = 0;
  shoutAt = rand(0.5, 2.2);
  munchProp: Prop | null = null;
  munchFor = 0;
  private sayAt = -99;

  constructor(
    private g: Game,
    readonly id: string,
    readonly look: string,
    readonly speaker: string,
    x: number,
    z: number,
    readonly waveOnly: boolean,
    readonly speed: number
  ) {
    const push = safePush(x, z, 1.4);
    const sx = push ? push.x : x;
    const sz = push ? push.z : z;
    this.x = sx;
    this.z = sz;
    this.homeX = sx;
    this.homeZ = sz;
    this.y = heightAt(sx, sz);
    this.yaw = rand(Math.PI * 2);
    [this.tx, this.tz] = pickRoamTarget(sx, sz);
    this.active = !waveOnly;
    this.rig = new Rig(look);
    this.rig.anim = 'zombie';
    this.rig.root.position.set(this.x, this.y, this.z);
    this.rig.root.rotation.y = this.yaw;
    this.rig.root.visible = this.active;
    this.rig.snap();
    g.scene.add(this.rig.root);
  }

  /** Speaks using recorded voice samples + comic bubble only (never synth audio.mumble). */
  say(text: string, kind = 'own', life = 1.6, minVol = 0) {
    if (this.g.time - this.sayAt < 0.9 && kind !== 'own' && !kind.startsWith('chase')) return;
    this.sayAt = this.g.time;
    audio.rec.prime(this.speaker);
    const kids = this.g.players.filter(p => p.active);
    const d = kids.length
      ? Math.min(...kids.map(p => Math.hypot(this.x - p.pos.x, this.z - p.pos.z)))
      : Math.hypot(this.x - this.g.focus.x, this.z - this.g.focus.z);
    const raw = clamp(1 - d / 34) ** 0.85;
    const floor = kind.startsWith('chase') && d < 28 ? Math.max(minVol, 0.68) : minVol;
    const vol = Math.max(floor, raw > 0.06 ? raw : 0);
    const pan = (this.x - this.g.focus.x) / 14;
    const said = audio.rec.say(this.speaker, text, kind, vol, pan);
    fx.say(this.rig.head, this.rig.hatSpot.position.y + 0.18, said?.text ?? text, {
      life: Math.max(life, (said?.len ?? 0) + 0.35),
      bg: '#dff7d4',
      fg: '#233b1e'
    });
    this.rig.talk = said?.len ?? 0.65;
  }

  showBubble(on: boolean) {
    if (on) {
      if (!this.bubbleMesh) {
        const m = new THREE.Mesh(BUBBLE_GEO, BUBBLE_MAT);
        m.scale.setScalar(Math.max(0.88, this.rig.height * 0.62));
        this.g.scene.add(m);
        this.bubbleMesh = m;
      }
      this.bubbleMesh.visible = true;
      this.bubbleMesh.position.set(this.x, this.y + this.bubbleY + this.rig.height * 0.52, this.z);
    } else if (this.bubbleMesh) {
      this.g.scene.remove(this.bubbleMesh);
      this.bubbleMesh = null;
    }
  }
}

/** Two-seater pedal-driven cove boat mirroring SwanBoat from BerlinPlay. */
export class BeachBoat {
  readonly mesh: THREE.Object3D;
  readonly seats: Ride[];
  x: number;
  z: number;
  yaw: number;
  vx = 0;
  vz = 0;
  speed = 0;
  private phase: number;
  private honkAt = -9;
  private paddleTime = 0;
  private wakeAt = 0;
  private inputs: [number, number][] = [[0, 0], [0, 0]];

  constructor(private g: Game, x: number, z: number, yaw: number, phase = 0) {
    this.x = x;
    this.z = z;
    this.yaw = yaw;
    this.phase = phase;
    this.mesh = part('swan_boat');
    this.mesh.rotation.order = 'YXZ';
    this.pose(0);
    g.scene.add(this.mesh);
    const self = this;
    this.seats = BOAT_OFFSETS.map((off, idx) => {
      const at = { x: 0, y: 0, z: 0 };
      const updateSeat = () => {
        const c = Math.cos(self.yaw), s = Math.sin(self.yaw);
        at.x = self.x + off[0] * c + off[2] * s;
        at.y = self.mesh.position.y + off[1];
        at.z = self.z - off[0] * s + off[2] * c;
      };
      updateSeat();
      return {
        who: null,
        at,
        r: 1.5,
        jumpIn: true,
        start(p: Player) {
          audio.splash(0.35);
          fx.say(p.rig.head, 0.6, '⛵✨', { life: 1.3 });
          self.inputs[idx] = [0, 0];
        },
        tick(p: Player, c: Controls) {
          self.inputs[idx] = [c.x, c.y];
          if (c.hit.ola && self.g.time - self.honkAt > 0.7) {
            self.honkAt = self.g.time;
            audio.quack();
            fx.say(p.rig.head, 0.65, '⛵🎶', { life: 1.1 });
          }
          const pilot = self.seats[0].who ?? self.seats[1].who;
          if (pilot === p) self.drive();
          updateSeat();
          p.yaw = self.yaw;
          p.place(at.x, at.y - p.rig.legLen * 0.54, at.z);
          p.rig.anim = self.speed > 2.4 ? 'cheer' : 'drive';
        },
        thrill: () => self.speed > 3.6,
        leave() {
          self.inputs[idx] = [0, 0];
          if (self.z < 32.8) return new THREE.Vector3(0, 4.8, -3.6);
          return new THREE.Vector3(self.vx * 0.4, 4.6, self.vz * 0.4);
        }
      } as Ride;
    });
  }

  private drive() {
    const riders = this.seats.filter(s => s.who).length;
    let ix = 0, iy = 0;
    this.seats.forEach((s, i) => {
      if (s.who) { ix += this.inputs[i][0]; iy += this.inputs[i][1]; }
    });
    const mag = Math.min(1, Math.hypot(ix, iy));
    const maxSpd = riders >= 2 ? 6.4 : 5.4;
    if (mag > 0.14) {
      const to = Math.atan2(ix, iy);
      this.yaw += clamp(angDiff(this.yaw, to), -2.8 * STEP, 2.8 * STEP);
      const wantX = Math.sin(this.yaw) * maxSpd * mag;
      const wantZ = Math.cos(this.yaw) * maxSpd * mag;
      this.vx = damp(this.vx, wantX, 2.4, STEP);
      this.vz = damp(this.vz, wantZ, 2.4, STEP);
      this.paddleTime += STEP;
      if (this.paddleTime >= 1.0) this.g.tasks.done('z_boat', V.set(this.x, Z_SEA + 0.6, this.z).clone());
    } else {
      this.vx = damp(this.vx, 0, 1.8, STEP);
      this.vz = damp(this.vz, 0, 1.8, STEP);
    }
    const [nx, nz, nvx] = clampBoat(this.x + this.vx * STEP, this.z + this.vz * STEP, this.vx);
    this.x = nx;
    this.z = nz;
    this.vx = nvx;
    this.speed = Math.hypot(this.vx, this.vz);
    if (this.speed > 0.8 && this.g.time > this.wakeAt) {
      this.wakeAt = this.g.time + 0.1;
      const sx = this.x - Math.sin(this.yaw) * 1.4, sz = this.z - Math.cos(this.yaw) * 1.4;
      fx.bit(sx + rand(-0.35, 0.35), Z_SEA + 0.08, sz + rand(-0.35, 0.35), rand(-0.4, 0.4), rand(0.25, 0.65), rand(-0.4, 0.4), 0xf4fcff, rand(0.06, 0.13), 0.7, 1.2);
      if (Math.random() < 0.25) audio.splash(0.08);
    }
  }

  fixed() {
    if (this.seats.every(s => !s.who)) {
      this.vx = damp(this.vx, 0, 2.2, STEP);
      this.vz = damp(this.vz, 0, 2.2, STEP);
      const [nx, nz, nvx] = clampBoat(this.x + this.vx * STEP, this.z + this.vz * STEP, this.vx);
      this.x = nx;
      this.z = nz;
      this.vx = nvx;
      this.speed = Math.hypot(this.vx, this.vz);
    }
    this.pose(this.g.time);
    const c = Math.cos(this.yaw), s = Math.sin(this.yaw);
    this.seats.forEach((seat, idx) => {
      if (seat.who) return;
      const off = BOAT_OFFSETS[idx];
      seat.at.x = this.x + off[0] * c + off[2] * s;
      seat.at.y = this.mesh.position.y + off[1];
      seat.at.z = this.z - off[0] * s + off[2] * c;
    });
  }

  private pose(t: number) {
    const bob = Math.sin(t * 2.2 + this.phase) * 0.035;
    this.mesh.position.set(this.x, Z_SEA + 0.08 + bob, this.z);
    this.mesh.rotation.y = this.yaw;
    this.mesh.rotation.x = -Math.min(0.07, this.speed * 0.01) + Math.sin(t * 1.7 + this.phase) * 0.018;
    this.mesh.rotation.z = Math.cos(t * 1.9 + this.phase) * 0.02;
  }
}

/** All kid-friendly Zombie World gameplay: 12 goofy zombies, hard Safe Zone barriers, wave director,
 *  slime-tickle catches, rideable cove boats, and all 17 thematic interactive activities. */
export class ZombiePlay implements Extra {
  readonly zombies: Zombie[] = [];
  readonly boats: BeachBoat[] = [];
  readonly inSafeZone = inSafeZone;

  waveLeft = 0;
  waveCount = 0;
  waveBubbled = 0;
  discoFor = 0;
  tombPopped = false;
  litLanterns = new Set<number>();
  wateredBeds = new Set<number>();
  bouncedShrooms = new Set<number>();
  labBurstAt = -99;

  private waveCool = 0;
  private nextAutoWave = 95;
  private padCool = 0;
  private immune: [number, number] = [0, 0];
  private pumpedAt: [number, number] = [-999, -999];
  private bubbleCount = 0;
  private splashCount = 0;
  private jellyCount = 0;
  private garlicCount = 0;
  private eatenBy = new WeakMap<Prop, Set<string>>();
  private jellyMunch = new WeakMap<Prop, number>();
  private shots: ShotBubble[] = [];
  private tombRig: Rig;
  private tombFor = 0;
  private bellSwing = 0;
  private bellHit = -99;
  private lastDiscoPropAt = -99;
  private cannonCool = 0;
  private labCool = 0;
  private safeCheerAt = -99;
  private globalShoutAt = -99;
  private pill: HTMLDivElement | null = null;
  private pillKey = '';

  constructor(private g: Game) {
    // Keep all 6 zombie voice banks pre-fetched, decoded, and permanently pinned in memory
    audio.rec.pin(...LOOKS);
    // 6 calm always-active zombies roaming plaza, road, forest edge, beach promenade & west park (all outside safe zones!)
    const calmSpawns: [number, number, number][] = [
      [18, -14, 1.05],     // plaza east
      [-14, -5, 1.15],     // road west
      [20, 4, 1.0],        // road east
      [18, 22, 1.2],       // beach promenade
      [-34, 18, 1.25],     // west park / promenade edge
      [42, -16, 0.95]      // forest / east edge
    ];
    // 6 wave-reinforcement zombies emerging near outer plaza/forest/beach edges during waves
    const waveSpawns: [number, number, number][] = [
      [-46, -12, 2.05],
      [52, -8, 2.15],
      [-52, 8, 2.2],
      [50, 21, 2.25],
      [10, -44, 2.35],
      [-28, -44, 2.45]
    ];

    calmSpawns.forEach(([x, z, spd], i) => {
      const look = LOOKS[i % LOOKS.length];
      this.zombies.push(new Zombie(g, `z_calm_${i}`, look, look, x, z, false, spd));
    });
    waveSpawns.forEach(([x, z, spd], i) => {
      const look = LOOKS[i % LOOKS.length];
      this.zombies.push(new Zombie(g, `z_wave_${i}`, look, look, x, z, true, spd));
    });

    // Two rideable 2-seater cove boats moored by the beach
    Z_BOAT_SPAWN.slice(0, 2).forEach(([bx, bz, byaw], i) => {
      const boat = new BeachBoat(g, bx, bz, byaw, i * 2.1);
      this.boats.push(boat);
      g.toys.all.push(...boat.seats);
    });

    // Pop-up goofy graveyard zombie hidden inside Z_TOMB until shouted awake
    this.tombRig = new Rig('z_grandpa');
    this.tombRig.root.position.set(Z_TOMB.x, heightAt(Z_TOMB.x, Z_TOMB.z) - 1.4, Z_TOMB.z);
    this.tombRig.root.visible = false;
    this.tombRig.anim = 'dance';
    this.tombRig.snap();
    g.scene.add(this.tombRig.root);

    // Lightweight floating #wave-pill DOM overlay appended to #ui
    this.mountPill();
  }

  private mountPill() {
    const host = document.querySelector('#ui') ?? document.body;
    if (!host) return;
    host.querySelector('#wave-pill')?.remove();
    const pill = document.createElement('div');
    pill.id = 'wave-pill';
    pill.style.cssText = 'position:fixed;top:16px;left:76px;z-index:20;pointer-events:none;padding:8px 18px;border-radius:999px;background:rgba(255,78,66,0.92);color:#fffaf0;font:800 20px "Baloo 2",sans-serif;box-shadow:0 6px 18px rgba(0,0,0,0.22);border:3px solid #fffaf0;letter-spacing:0.3px;display:none;white-space:nowrap;';
    host.appendChild(pill);
    this.pill = pill;
    this.pillKey = '';
  }

  private get village(): ZombieVillage | null {
    return this.g.village instanceof ZombieVillage ? this.g.village : null;
  }

  private shipCoords(): [number, number] {
    const s = Z_SHIP as unknown as { cx?: number; cz?: number; x?: number; z?: number };
    return [s.cx ?? s.x ?? -47, s.cz ?? s.z ?? 29];
  }

  private labCoords(): [number, number] {
    const l = Z_LAB as unknown as { cx?: number; cz?: number; x?: number; z?: number };
    return [l.cx ?? l.x ?? 29.95, l.cz ?? l.z ?? -28.55];
  }

  private cheerParents(text = '¡Rápido, al refugio! 🛡️', atX?: number, atZ?: number) {
    for (const n of this.g.npcs) {
      if (!PARENT_IDS.has(n.id) || n.busy) continue;
      if (atX !== undefined && atZ !== undefined && n.dist(atX, atZ) > 22) continue;
      n.react([{ anim: 'cheer', for: 1.8, say: text, voice: 'ola' }]);
    }
  }

  /** Starts a goofy 22-second zombie wave if none is active and cooldown has expired. */
  triggerWave(source = 'alarm'): boolean {
    if (this.waveLeft > 0 || this.waveCool > 0) return false;
    this.waveLeft = 22;
    this.waveCount++;
    this.waveBubbled = 0;
    this.nextAutoWave = 95;
    audio.waveSiren();
    const activeKids = this.g.players.filter(p => p.active);
    let shouter: Zombie | null = null;
    let bestD = Infinity;
    for (const z of this.zombies) {
      if (z.waveOnly) {
        const push = safePush(z.homeX, z.homeZ, 1.4);
        z.x = push ? push.x : z.homeX;
        z.z = push ? push.z : z.homeZ;
        z.y = heightAt(z.x, z.z);
        z.active = true;
        z.rig.root.visible = true;
      }
      z.calmFor = 0;
      if (z.state !== 'bubbled' && z.state !== 'dizzy') {
        z.state = 'chase';
        const d = activeKids.length
          ? Math.min(...activeKids.map(p => Math.hypot(z.x - p.pos.x, z.z - p.pos.z)))
          : Math.hypot(z.x - this.g.focus.x, z.z - this.g.focus.z);
        if (d < bestD) { bestD = d; shouter = z; }
      }
    }
    if (shouter) {
      shouter.say('¡Gaia y Elian, os vamos a comeeer! 🧟😋', 'chase', 2.4, 0.82);
      this.globalShoutAt = this.g.time + rand(3.8, 5.8);
      shouter.shoutAt = this.g.time + rand(6.5, 10.5);
    }
    const label = source === 'cannon' ? '🏴‍☠️ ¡Ola pirata!' : source === 'tower' ? '🔔 ¡Ola del reloj!' : '🚨 ¡Ola zombi!';
    for (const p of this.g.players) {
      if (p.active) fx.say(p.rig.head, 0.72, label, { life: 1.8, bg: '#ff5d4e', fg: '#fffaf0' });
    }
    this.cheerParents('¡Rápido, al refugio! 🛡️');
    return true;
  }

  private endWave(wonEarly = false) {
    this.waveLeft = 0;
    this.waveCool = 30;
    this.nextAutoWave = 95;
    this.g.tasks.done('z_wave', this.g.players[0].active ? this.g.players[0].pos : undefined);
    audio.chime();
    for (const z of this.zombies) {
      if (z.waveOnly) {
        z.state = 'retreat';
        z.stateFor = 4.5;
        z.tx = z.homeX;
        z.tz = z.homeZ;
      } else if (z.state === 'chase') {
        z.state = 'roam';
        [z.tx, z.tz] = pickRoamTarget(z.x, z.z);
      }
    }
    for (const p of this.g.players) {
      if (p.active) {
        fx.say(p.rig.head, 0.7, wonEarly ? '🫧🎉 ¡5 burbujas!' : '🎉 ¡Ola superada!', { life: 1.9, bg: '#4be079', fg: '#14301d' });
        fx.confetti(p.pos.x, p.pos.y + 1.4, p.pos.z, 26);
      }
    }
  }

  private spawnBubble(x: number, y: number, z: number, vx: number, vy: number, vz: number, slot: number, big = false, range = 8.5) {
    const mesh = new THREE.Mesh(BUBBLE_GEO, BUBBLE_MAT);
    mesh.scale.setScalar(big ? 0.44 : 0.24);
    mesh.position.set(x, y, z);
    this.g.scene.add(mesh);
    const spd = Math.hypot(vx, vy, vz) || 1;
    this.shots.push({ mesh, x, y, z, vx, vy, vz, age: 0, maxAge: clamp(range / spd, 0.7, 2.6), slot, big });
  }

  private trapZombie(z: Zombie, slot = -1) {
    if (z.state === 'bubbled') return;
    z.state = 'bubbled';
    z.stateFor = 5.5;
    z.bubbleY = 0;
    z.vx = 0;
    z.vz = 0;
    z.showBubble(true);
    audio.bubble();
    z.say('¡Burbujas nooo! 🫧', 'own');
    this.bubbleCount++;
    this.g.tasks.progress('z_bubble', this.bubbleCount, V.set(z.x, z.y + 1.2, z.z).clone());
    if (this.waveLeft > 0) {
      this.waveBubbled++;
      if (this.waveBubbled >= 5) this.endWave(true);
    }
    void slot;
  }

  private cleanPlayer(p: Player, reason: 'safe' | 'water' | 'bubble') {
    if (!p.rig.dirty && p.zombiedFor <= 0) return;
    p.rig.wash();
    p.zombiedFor = 0;
    audio.splash(0.35);
    fx.confetti(p.pos.x, p.pos.y + 1.1, p.pos.z, 18);
    fx.say(p.rig.head, 0.65, reason === 'bubble' ? '🫧✨ ¡Limpito!' : '🧼✨ ¡Reluciente!', { life: 1.4 });
    this.g.tasks.done('z_clean', p.pos.clone());
    this.cheerParents('¡Bien limpio! ✨', p.pos.x, p.pos.z);
  }

  private triggerDisco(x: number, z: number, by?: Player) {
    this.discoFor = 10;
    audio.chime();
    fx.ring(x, heightAt(x, z) + 0.1, z, 14, 0xec5ea6);
    fx.confetti(x, heightAt(x, z) + 2.4, z, 38);
    let any = false;
    for (const zm of this.zombies) {
      if (!zm.active || zm.state === 'bubbled') continue;
      if (Math.hypot(zm.x - x, zm.z - z) <= 16) {
        zm.state = 'dance';
        zm.stateFor = 10;
        zm.vx = 0;
        zm.vz = 0;
        zm.say('¡A bailar! 🪩', 'baile');
        any = true;
      }
    }
    if (by) fx.say(by.rig.head, 0.65, '🪩💃 ¡Flashmob!', { life: 1.5 });
    if (any || Math.hypot(x - Z_DISCO.x, z - Z_DISCO.z) < 6) {
      this.g.tasks.done('z_disco', V.set(x, heightAt(x, z) + 1.2, z).clone());
    }
  }

  private waterBed(i: number, p: Player) {
    const [bx, bz] = Z_GARDEN_BEDS[i];
    const y = heightAt(bx, bz);
    audio.spray();
    fx.splash(bx, y + 0.4, bz, 0.6);
    this.wateredBeds.add(i);
    const bloom = this.village?.gardenBlooms?.[i];
    if (bloom) {
      bloom.visible = true;
      bloom.scale.setScalar(1.35);
    }
    // Keep temp spawns capped so kids can always grab garlic bread & balloons without lagging the world
    if (this.g.village.props.filter(o => o.id === 'garlic_bread' && o.temp).length < 10) {
      this.g.village.add('garlic_bread', bx + rand(-0.6, 0.6), bz + rand(-0.6, 0.6), { y: y + 0.45, temp: true });
    }
    if (this.g.village.props.filter(o => o.id === 'balloonWater' && o.temp).length < 12) {
      this.g.village.add('balloonWater', bx + rand(-0.7, 0.7), bz + rand(-0.7, 0.7), { y: y + 0.55, temp: true });
    }
    fx.say(p.rig.head, 0.65, `🧄🌻 (${this.wateredBeds.size}/3)`, { life: 1.3 });
    this.g.tasks.progress('z_garden', this.wateredBeds.size, V.set(bx, y + 1.1, bz).clone());
  }

  private lightLantern(i: number) {
    if (this.litLanterns.has(i)) return;
    const [lx, lz] = Z_LANTERNS[i];
    const y = heightAt(lx, lz);
    this.litLanterns.add(i);
    const glow = this.village?.lanternGlows?.[i];
    if (glow) {
      glow.visible = true;
      if (glow instanceof THREE.Mesh && glow.material instanceof THREE.Material) {
        const mat = glow.material as THREE.MeshBasicMaterial;
        if ('emissiveIntensity' in mat) (mat as unknown as { emissiveIntensity: number }).emissiveIntensity = 1.6;
        if ('opacity' in mat && mat.transparent) mat.opacity = 1;
      }
    }
    audio.bellSmall(0.65);
    for (let k = 0; k < 14; k++) {
      fx.bit(lx, y + 0.7, lz, rand(-1.2, 1.2), rand(1.4, 3.2), rand(-1.2, 1.2), k % 2 ? 0xffd75e : 0xff9f38, rand(0.05, 0.1), 0.75, 4);
    }
    this.g.tasks.progress('z_pump', this.litLanterns.size, V.set(lx, y + 1.0, lz).clone());
  }

  private eruptLab(by?: Player) {
    if (this.g.time - this.labCool < 1.8) return;
    this.labCool = this.g.time;
    this.labBurstAt = this.g.time;
    const [lx, lz] = this.labCoords();
    const ly = heightAt(lx, lz) + 1.05;
    audio.bubble();
    audio.chime();
    fx.confetti(lx, ly + 0.8, lz, 44);
    fx.ring(lx, ly - 0.8, lz, 10, 0x6ce5dc);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + rand(-0.15, 0.15);
      const spd = rand(4.5, 8.5);
      this.spawnBubble(lx, ly, lz, Math.cos(a) * spd, rand(2.2, 4.4), Math.sin(a) * spd, by?.slot ?? -1, true, 12);
    }
    for (const z of this.zombies) {
      if (z.active && Math.hypot(z.x - lx, z.z - lz) <= 10) this.trapZombie(z, by?.slot ?? -1);
    }
    if (by) fx.say(by.rig.head, 0.7, '🧪🫧 ¡Burbujas arcoíris!', { life: 1.6 });
    this.g.tasks.done('z_lab', V.set(lx, ly, lz).clone());
  }

  private fireCannon(p: Player) {
    if (this.g.time - this.cannonCool < 1.6) return;
    this.cannonCool = this.g.time;
    const [sx, sz] = this.shipCoords();
    const sy = heightAt(sx, sz) + 1.5;
    audio.boom();
    audio.bubble();
    fx.confetti(sx, sy + 0.5, sz, 36);
    for (let i = 0; i < 6; i++) {
      const a = -0.35 + i * 0.14;
      this.spawnBubble(sx + 1.2, sy, sz, Math.cos(a) * 11, rand(1.4, 2.8), Math.sin(a) * 11, p.slot, true, 15);
    }
    for (const z of this.zombies) {
      if (z.active && z.x > sx - 2 && z.x < sx + 22 && Math.abs(z.z - sz) < 10) this.trapZombie(z, p.slot);
    }
    fx.say(p.rig.head, 0.7, '🏴‍☠️🫧 ¡Bum burbuja!', { life: 1.6 });
    this.g.tasks.done('z_cannon', V.set(sx, sy, sz).clone());
    this.triggerWave('cannon');
  }

  private ringTower(p: Player) {
    if (this.g.time - this.bellHit < 1.2) return;
    this.bellHit = this.g.time;
    this.bellSwing = 1;
    audio.bell();
    fx.ring(Z_TOWER.x, heightAt(Z_TOWER.x, Z_TOWER.z) + 0.2, Z_TOWER.z, 16, 0xf2c12e);
    fx.say(p.rig.head, 0.7, '🔔 ¡Tolón, tolón!', { life: 1.5 });
    this.g.tasks.done('z_tower', V.set(Z_TOWER.x, heightAt(Z_TOWER.x, Z_TOWER.z) + 2, Z_TOWER.z).clone());
    this.triggerWave('tower');
  }

  private refillPump(i: number, p: Player) {
    const pump = Z_PUMPS[i];
    const b = this.g.village.add('balloonWater', p.pos.x, p.pos.z, { y: p.pos.y + 0.7, temp: true });
    b.touchedBy = p.slot;
    b.take(p);
    p.held = b;
    this.pumpedAt[p.slot] = this.g.time;
    audio.splash(0.3);
    fx.say(p.rig.head, 0.65, '🎈💧 ¡Listo!', { life: 1.2 });
    void pump;
  }

  uses(p: Player, out: Use[]) {
    for (const [sx0, sz0] of Z_SIRENS) {
      if (p.dist(sx0, sz0) < 2.6) {
        out.push({ x: sx0, y: heightAt(sx0, sz0) + 1.1, z: sz0, r: 0.7, use: () => this.triggerWave('siren') });
      }
    }
    if (p.dist(Z_DISCO.x, Z_DISCO.z) < 3.0) {
      out.push({ x: Z_DISCO.x, y: heightAt(Z_DISCO.x, Z_DISCO.z) + 1.0, z: Z_DISCO.z, r: 1.0, use: q => this.triggerDisco(Z_DISCO.x, Z_DISCO.z, q) });
    }
    Z_GARDEN_BEDS.forEach(([bx, bz], i) => {
      if (p.dist(bx, bz) < 2.8) {
        out.push({ x: bx, y: heightAt(bx, bz) + 0.6, z: bz, r: 0.9, use: q => this.waterBed(i, q) });
      }
    });
    Z_PUMPS.forEach(([px, pz], i) => {
      if (!p.held && p.dist(px, pz) < 2.6) {
        out.push({ x: px, y: heightAt(px, pz) + 0.9, z: pz, r: 0.7, use: q => this.refillPump(i, q) });
      }
    });
    Z_LANTERNS.forEach(([lx0, lz0], i) => {
      if (p.dist(lx0, lz0) < 2.4) {
        out.push({ x: lx0, y: heightAt(lx0, lz0) + 0.7, z: lz0, r: 0.7, use: () => this.lightLantern(i) });
      }
    });
    const [sx, sz] = this.shipCoords();
    if (p.dist(sx, sz) < 3.2) {
      out.push({ x: sx, y: heightAt(sx, sz) + 1.3, z: sz, r: 1.1, use: q => this.fireCannon(q) });
    }
    if (p.dist(Z_TOWER.x, Z_TOWER.z + 2.15) < 2.8) {
      out.push({ x: Z_TOWER.x, y: heightAt(Z_TOWER.x, Z_TOWER.z + 2.15) + 1.0, z: Z_TOWER.z + 2.15, r: 0.9, use: q => this.ringTower(q) });
    }
    const [lx, lz] = this.labCoords();
    if (p.dist(lx, lz) < 3.0) {
      out.push({ x: lx, y: heightAt(lx, lz) + 1.1, z: lz, r: 0.9, use: q => this.eruptLab(q) });
    }
  }

  accept(p: Player, o: Prop): boolean {
    const [lx, lz] = this.labCoords();
    if ((o.id === 'potion_jar' || o.id === 'soap') && p.dist(lx, lz) < 3.2) {
      p.held = null;
      this.g.swallow(o);
      this.eruptLab(p);
      return true;
    }
    if (o.id === 'wateringcan') {
      const idx = Z_GARDEN_BEDS.findIndex(([bx, bz]) => p.dist(bx, bz) < 3.0);
      if (idx >= 0) {
        this.waterBed(idx, p);
        return true;
      }
    }
    return false;
  }

  call(p: Player): boolean {
    if (p.held?.id !== 'bubblegun') return false;
    const fx0 = Math.sin(p.yaw), fz0 = Math.cos(p.yaw);
    const rx0 = Math.cos(p.yaw), rz0 = -Math.sin(p.yaw);
    audio.bubble();
    for (let i = -1; i <= 1; i++) {
      const spread = i * 0.17;
      const dx = fx0 * Math.cos(spread) + rx0 * Math.sin(spread);
      const dz = fz0 * Math.cos(spread) + rz0 * Math.sin(spread);
      this.spawnBubble(
        p.pos.x + fx0 * 0.65 + rx0 * i * 0.18,
        p.pos.y + 0.92,
        p.pos.z + fz0 * 0.65 + rz0 * i * 0.18,
        dx * 11,
        rand(0.45, 0.95),
        dz * 11,
        p.slot,
        false,
        8.5
      );
    }
    return true;
  }

  shout(p: Player, r: number, mega: boolean) {
    if (p.dist(Z_TOMB.x, Z_TOMB.z) < r + 2.8) {
      this.tombPopped = true;
      this.tombFor = 7.5;
      this.tombRig.root.visible = true;
      this.tombRig.anim = 'dance';
      audio.chime();
      fx.confetti(Z_TOMB.x, heightAt(Z_TOMB.x, Z_TOMB.z) + 1.4, Z_TOMB.z, mega ? 50 : 28);
      const said = audio.rec.say('z_grandpa', '¡Je, je, qué sueños! 🪩💀', 'hoho', 0.95, 0);
      fx.say(this.tombRig.head, 0.65, said?.text ?? '🪩💀 ¡Yuju!', { life: Math.max(2.0, (said?.len ?? 0) + 0.35) });
      this.g.tasks.done('z_tomb', V.set(Z_TOMB.x, heightAt(Z_TOMB.x, Z_TOMB.z) + 1.2, Z_TOMB.z).clone());
    }
    // Check if shouting near the floor piano wakes a zombie flashmob
    if (p.dist(PIANO.x, PIANO.z) < 7) this.triggerDisco(PIANO.x, PIANO.z);
  }

  noise(_x: number, _z: number, r: number) {
    if (r >= 10) this.triggerWave('noise');
  }

  splash(x: number, y: number, z: number, slot: number) {
    const pos = V.set(x, y, z);
    let hitZombie = false;
    for (const zm of this.zombies) {
      if (!zm.active || zm.state === 'bubbled') continue;
      if (Math.hypot(zm.x - x, zm.z - z) <= 2.7) {
        zm.state = 'dizzy';
        zm.stateFor = 4.2;
        zm.vx = 0;
        zm.vz = 0;
        zm.say('¡Ay, qué fresquita! 💦', 'agua');
        this.splashCount++;
        hitZombie = true;
        this.g.tasks.progress('z_splash', this.splashCount, pos.clone());
      }
    }
    if (hitZombie && slot >= 0 && this.g.time - this.pumpedAt[slot] < 90) {
      this.g.tasks.done('z_hose', pos.clone());
    }
    // Clean any slimed player hit by splash
    for (const p of this.g.players) {
      if (p.active && p.dist(x, z) < 2.2) this.cleanPlayer(p, 'bubble');
    }
  }

  private stepShots() {
    this.shots = this.shots.filter(b => {
      b.age += STEP;
      b.x += b.vx * STEP;
      b.y += b.vy * STEP;
      b.z += b.vz * STEP;
      b.vy += (0.5 - b.vy) * STEP * 1.4;
      b.mesh.position.set(b.x, b.y, b.z);
      const pop = () => {
        for (let i = 0; i < 6; i++) fx.bit(b.x, b.y, b.z, rand(-1.4, 1.4), rand(0.4, 2), rand(-1.4, 1.4), i % 2 ? 0xc2f6ff : 0xffaef0, 0.05, 0.45, 2);
        this.g.scene.remove(b.mesh);
      };
      for (const zm of this.zombies) {
        if (!zm.active || zm.state === 'bubbled') continue;
        if (Math.hypot(zm.x - b.x, zm.z - b.z) < (b.big ? 1.15 : 0.9) && Math.abs(b.y - (zm.y + 0.9)) < 1.35) {
          this.trapZombie(zm, b.slot);
          pop();
          return false;
        }
      }
      for (const p of this.g.players) {
        if (p.active && p.slot !== b.slot && (p.rig.dirty || p.zombiedFor > 0) && p.dist(b.x, b.z) < 0.85 && Math.abs(b.y - (p.pos.y + 0.7)) < 1.2) {
          this.cleanPlayer(p, 'bubble');
          pop();
          return false;
        }
      }
      if (b.age >= b.maxAge) {
        pop();
        return false;
      }
      return true;
    });
  }

  private stepZombies() {
    const kids = this.g.players.filter(p => p.active);
    const jellies = kids.length ? this.g.village.props.filter(o => o.id === 'brain_jelly' && !o.holder && !o.dead && o.touchedBy >= 0) : [];
    const garlics = kids.length ? this.g.village.props.filter(o => o.id === 'garlic_bread' && !o.dead && (!!o.holder?.isPlayer || o.touchedBy >= 0)) : [];
    const wave = this.waveLeft > 0;

    for (const z of this.zombies) {
      if (!z.active) continue;
      z.calmFor = Math.max(0, z.calmFor - STEP);
      z.garlicCool = Math.max(0, z.garlicCool - STEP);
      z.wait -= STEP;

      if (z.state === 'bubbled') {
        z.stateFor -= STEP;
        z.bubbleY = Math.min(1.5, z.bubbleY + STEP * 1.4);
        let bx = clamp(z.x + Math.sin(this.g.time * 1.7 + z.homeX) * 0.28 * STEP, -68, 68);
        let bz = clamp(z.z + Math.cos(this.g.time * 1.4 + z.homeZ) * 0.28 * STEP, -54, 28.0);
        const bp = safePush(bx, bz, 0.85);
        if (bp) { bx = clamp(bp.x, -68, 68); bz = clamp(bp.z, -54, 28.0); }
        z.x = bx;
        z.z = bz;
        z.y = heightAt(z.x, z.z);
        z.rig.anim = 'bubble';
        z.showBubble(true);
        if (z.stateFor <= 0) {
          z.showBubble(false);
          for (let i = 0; i < 14; i++) fx.bit(z.x, z.y + z.bubbleY + 0.8, z.z, rand(-2, 2), rand(0.6, 2.8), rand(-2, 2), i % 2 ? 0xc2f6ff : 0xffd75e, 0.06, 0.7, 3);
          audio.pop();
          z.bubbleY = 0;
          z.calmFor = 9;
          z.state = z.waveOnly && !wave ? 'retreat' : 'roam';
          z.stateFor = 4.5;
        }
        continue;
      }

      if (z.state === 'dizzy') {
        z.stateFor -= STEP;
        z.yaw += STEP * 9;
        z.rig.anim = 'startle';
        z.vx = 0;
        z.vz = 0;
        if (z.stateFor <= 0) {
          z.calmFor = 10;
          z.state = z.waveOnly && !wave ? 'retreat' : 'roam';
          z.stateFor = 4.5;
        }
        continue;
      }

      if (z.state === 'chomp') {
        z.stateFor -= STEP;
        z.vx = 0;
        z.vz = 0;
        z.rig.anim = 'chomp';
        if (z.stateFor <= 0) {
          z.calmFor = 4;
          z.state = z.waveOnly && !wave ? 'retreat' : 'roam';
          z.stateFor = 4.5;
        }
        continue;
      }

      if (z.state === 'dance') {
        z.stateFor -= STEP;
        z.vx = 0;
        z.vz = 0;
        z.rig.anim = 'dance';
        if (z.stateFor <= 0) {
          z.state = z.waveOnly && !wave ? 'retreat' : 'roam';
          z.stateFor = 4.5;
        }
        continue;
      }

      if (z.state === 'retreat') {
        z.stateFor -= STEP;
        const dx = z.homeX - z.x, dz = z.homeZ - z.z, d = Math.hypot(dx, dz);
        if (d < 1.2 || z.stateFor <= 0) {
          z.active = false;
          z.rig.root.visible = false;
          z.state = 'roam';
          continue;
        }
        const spd = 2.0;
        z.vx = (dx / d) * spd;
        z.vz = (dz / d) * spd;
        z.yaw = Math.atan2(z.vx, z.vz);
        z.rig.anim = 'zombie';
      } else {
        // Priority checks: garlic bread scare -> brain jelly munch -> chase -> roam
        const garlic = garlics.find(o => !o.dead && Math.hypot(o.pos.x - z.x, o.pos.z - z.z) < 8);
        const jelly = !garlic ? jellies.find(o => !o.dead && !o.holder && Math.hypot(o.pos.x - z.x, o.pos.z - z.z) < 14) : undefined;
        let chaseKid: Player | null = null;
        if (!garlic && !jelly && z.calmFor <= 0) {
          let best = wave ? 999 : 9.5;
          for (const p of kids) {
            if (p.ride || inSafeZone(p.pos.x, p.pos.z) || this.immune[p.slot] > 0) continue;
            const d = p.dist(z.x, z.z);
            if (d < best) { best = d; chaseKid = p; }
          }
        }

        let moveSpd = wave ? clamp(z.speed + 0.95, 1.95, 2.45) : z.speed;
        if (garlic) {
          z.state = 'flee';
          const dx = z.x - garlic.pos.x, dz = z.z - garlic.pos.z, d = Math.hypot(dx, dz) || 1;
          z.vx = (dx / d) * 2.4;
          z.vz = (dz / d) * 2.4;
          z.yaw = Math.atan2(z.vx, z.vz);
          if (z.garlicCool <= 0 && kids.length) {
            z.garlicCool = 6;
            z.say('¡Ajo nooo! 🧄', 'own');
            this.garlicCount++;
            this.g.tasks.progress('z_garlic', this.garlicCount, V.set(z.x, z.y + 1.0, z.z).clone());
          }
          z.rig.anim = 'startle';
        } else if (jelly) {
          z.state = 'munch';
          const dx = jelly.pos.x - z.x, dz = jelly.pos.z - z.z, d = Math.hypot(dx, dz);
          if (d < 1.2) {
            z.vx = 0;
            z.vz = 0;
            z.yaw = Math.atan2(dx, dz);
            z.rig.anim = 'chomp';
            let set = this.eatenBy.get(jelly);
            if (!set) { set = new Set(); this.eatenBy.set(jelly, set); }
            if (!set.has(z.id)) {
              set.add(z.id);
              audio.munch();
              z.say('¡Gelatina! 🍮', 'own');
              this.jellyCount++;
              this.g.tasks.progress('z_jelly', this.jellyCount, jelly.pos.clone());
            }
            const t = (this.jellyMunch.get(jelly) ?? 0) + STEP;
            this.jellyMunch.set(jelly, t);
            if (t >= 4.0) {
              this.g.swallow(jelly);
            }
          } else {
            moveSpd = Math.max(moveSpd, 1.6);
            z.vx = (dx / d) * moveSpd;
            z.vz = (dz / d) * moveSpd;
            z.yaw = Math.atan2(dx, dz);
            z.rig.anim = 'zombie';
          }
        } else if (chaseKid) {
          z.state = 'chase';
          const dx = chaseKid.pos.x - z.x, dz = chaseKid.pos.z - z.z, d = Math.hypot(dx, dz) || 1;
          if (d < 10) this.g.chased = this.g.time;
          z.vx = (dx / d) * moveSpd;
          z.vz = (dz / d) * moveSpd;
          z.yaw = Math.atan2(dx, dz);
          z.rig.anim = 'zombie';
          if (this.g.time >= this.globalShoutAt && this.g.time >= z.shoutAt) {
            const bothNear = kids.length >= 2 && kids[0].dist(kids[1].pos.x, kids[1].pos.z) <= 11;
            const kind = bothNear ? 'chase' : chaseKid.slot === 0 ? 'chaseG' : 'chaseE';
            const fallback = bothNear
              ? '¡Gaia y Elian, os vamos a comeeer! 🧟😋'
              : chaseKid.slot === 0
                ? '¡Gaaiaaa, ñam ñam! 🧟😋'
                : '¡Eliaaan, ñam ñam! 🧟😋';
            z.say(fallback, kind, 2.0);
            this.globalShoutAt = this.g.time + rand(3.8, 5.8);
            z.shoutAt = this.g.time + rand(6.5, 10.5);
          }
        } else {
          z.state = 'roam';
          const dx = z.tx - z.x, dz = z.tz - z.z, d = Math.hypot(dx, dz);
          if (d < 1.2 || z.wait <= 0) {
            [z.tx, z.tz] = pickRoamTarget(z.homeX, z.homeZ);
            z.wait = rand(5, 11);
          }
          const l = Math.hypot(z.tx - z.x, z.tz - z.z) || 1;
          z.vx = ((z.tx - z.x) / l) * z.speed * 0.75;
          z.vz = ((z.tz - z.z) / l) * z.speed * 0.75;
          z.yaw = Math.atan2(z.vx, z.vz);
          z.rig.anim = 'zombie';
        }
      }

      // Soft separation so zombies fan out cleanly
      for (const o of this.zombies) {
        if (o === z || !o.active || o.state === 'bubbled') continue;
        const dx = z.x - o.x, dz = z.z - o.z, d = Math.hypot(dx, dz);
        if (d > 0.01 && d < 1.1) {
          const push = (1.1 - d) * 1.4;
          z.vx += (dx / d) * push;
          z.vz += (dz / d) * push;
        }
      }

      // Simple ground & obstacle slide
      let nx = clamp(z.x + z.vx * STEP, -68, 68);
      let nz = clamp(z.z + z.vz * STEP, -54, 28.0);
      if (!walkable(nx, nz)) {
        if (walkable(nx, z.z)) nz = z.z;
        else if (walkable(z.x, nz)) nx = z.x;
        else {
          const tx = -z.vz * 0.5, tz = z.vx * 0.5;
          const ax = clamp(z.x + tx * STEP, -68, 68), az = clamp(z.z + tz * STEP, -54, 28.0);
          if (walkable(ax, az)) { nx = ax; nz = az; }
          else { nx = z.x; nz = z.z; [z.tx, z.tz] = pickRoamTarget(z.x, z.z); }
        }
      }

      // HARD Safe Zone barrier — zombies can NEVER enter camp, beach gazebo, or forest treehouse!
      const push = safePush(nx, nz, 0.85);
      if (push) {
        nx = clamp(push.x, -68, 68);
        nz = clamp(push.z, -54, 28.0);
        z.vx = 0;
        z.vz = 0;
        if (z.state === 'chase') {
          z.state = 'roam';
          const outA = Math.atan2(nx - z.x, nz - z.z);
          z.tx = clamp(nx + Math.sin(outA) * 10, -62, 62);
          z.tz = clamp(nz + Math.cos(outA) * 10, -48, 26.5);
          z.say(pick(SAFE_PUSH_LINES), 'oye', 1.6);
          z.calmFor = Math.max(z.calmFor, 4);
        }
      }

      z.x = nx;
      z.z = nz;
      z.y = heightAt(z.x, z.z);

      // Silly "Om nom nom!" tickle-catch (zero harm!)
      if ((z.state === 'roam' || z.state === 'chase') && z.calmFor <= 0) {
        for (const p of kids) {
          if (p.ride || inSafeZone(p.pos.x, p.pos.z) || this.immune[p.slot] > 0) continue;
          const dx = p.pos.x - z.x, dz = p.pos.z - z.z, d = Math.hypot(dx, dz);
          if (d < 0.9 && Math.abs(p.pos.y - z.y) < 1.3) {
            const len = d || 1;
            z.state = 'chomp';
            z.stateFor = 1.2;
            z.vx = 0;
            z.vz = 0;
            audio.munch();
            z.say('¡Om nom nom! 😋', 'own');
            for (let i = 0; i < 12; i++) fx.bit(p.pos.x, p.pos.y + 0.8, p.pos.z, rand(-1.8, 1.8), rand(0.8, 2.8), rand(-1.8, 1.8), 0x7be06b, 0.06, 0.7, 5);
            p.rig.coat(0x7be06b, 6.5);
            p.body.setLinvel({ x: (dx / len) * 3.8, y: 3.4, z: (dz / len) * 3.8 }, true);
            this.immune[p.slot] = 5.5;
            p.zombiedFor = 4.0;
            fx.say(p.rig.head, 0.65, '😋 ¡Cosquillas zombi! 🧟😆', { life: 1.8 });
            break;
          }
        }
      }
    }
  }

  fixed() {
    this.immune[0] = Math.max(0, this.immune[0] - STEP);
    this.immune[1] = Math.max(0, this.immune[1] - STEP);
    this.waveCool = Math.max(0, this.waveCool - STEP);
    this.padCool = Math.max(0, this.padCool - STEP);
    this.discoFor = Math.max(0, this.discoFor - STEP);

    // Keep upbeat chase music running during active wave
    if (this.waveLeft > 0) {
      this.g.chased = this.g.time;
      this.waveLeft = Math.max(0, this.waveLeft - STEP);
      if (this.waveLeft === 0) this.endWave(false);
    } else {
      const anyOutside = this.g.players.some(p => p.active && !inSafeZone(p.pos.x, p.pos.z));
      if (anyOutside) {
        this.nextAutoWave -= STEP;
        if (this.nextAutoWave <= 0) this.triggerWave('auto');
      }
    }

    // Alarm pads, safe zones, cleaning, lanterns, mushrooms
    for (const p of this.g.players) {
      if (!p.active) continue;
      const safe = inSafeZone(p.pos.x, p.pos.z);

      if (this.padCool <= 0 && Z_ALARM_PADS.some(([ax, az]) => p.dist(ax, az) < 1.15)) {
        this.padCool = 2.0;
        this.triggerWave('pad');
      }
      if (this.waveLeft > 0 && safe) {
        this.g.tasks.done('z_safe', p.pos.clone());
        if (this.g.time - this.safeCheerAt > 5) {
          this.safeCheerAt = this.g.time;
          this.cheerParents('¡Aquí estáis a salvo! 💛', p.pos.x, p.pos.z);
        }
      }
      if ((p.rig.dirty || p.zombiedFor > 0) && (safe || p.wading > 0.15)) {
        this.cleanPlayer(p, safe ? 'safe' : 'water');
      }
      Z_LANTERNS.forEach(([lx0, lz0], i) => {
        if (!this.litLanterns.has(i) && p.dist(lx0, lz0) < 1.35) this.lightLantern(i);
      });
      Z_SHROOMS.forEach(([sx0, sz0], i) => {
        const sy = heightAt(sx0, sz0);
        if (p.dist(sx0, sz0) < 1.35 && p.pos.y > sy + 0.9 && p.vel.y > 0.4 && !this.bouncedShrooms.has(i)) {
          this.bouncedShrooms.add(i);
          audio.boing();
          for (let k = 0; k < 12; k++) fx.bit(sx0, sy + 1.0, sz0, rand(-1.6, 1.6), rand(1.4, 3.2), rand(-1.6, 1.6), k % 2 ? 0xff8fd0 : 0xffd75e, 0.06, 0.65, 3);
          this.g.tasks.progress('z_shroom', this.bouncedShrooms.size, V.set(sx0, sy + 1.4, sz0).clone());
        }
      });
    }

    // Radio / boombox newly tuned near zombies triggers disco flashmob
    for (const o of this.g.village.props) {
      if ((o.id === 'radio' || o.id === 'boombox') && o.song && o.tunedAt > this.lastDiscoPropAt && this.g.time - o.tunedAt < 1.0) {
        this.lastDiscoPropAt = o.tunedAt;
        this.triggerDisco(o.pos.x, o.pos.z);
        break;
      }
    }
    // Stepping on the floor piano keys wakes nearby zombies for a flashmob
    if (this.discoFor <= 0 && this.g.players.some(p => p.active && p.rig.speed > 0.6 && Math.abs(p.pos.x - PIANO.x) < 2.8 && Math.abs(p.pos.z - PIANO.z) < 1.2 && p.pos.y < heightAt(PIANO.x, PIANO.z) + 0.5)) {
      this.triggerDisco(PIANO.x, PIANO.z);
    }

    // Pop-up graveyard zombie animation
    if (this.tombFor > 0) {
      this.tombFor = Math.max(0, this.tombFor - STEP);
      const gy = heightAt(Z_TOMB.x, Z_TOMB.z);
      this.tombRig.root.position.y = damp(this.tombRig.root.position.y, gy + 0.25, 8, STEP);
      this.tombRig.root.rotation.y += STEP * 1.4;
      if (this.tombFor === 0) this.tombRig.root.visible = false;
    }

    this.stepShots();
    this.stepZombies();
    for (const b of this.boats) b.fixed();
    void Z_SAFE_ZONES;
  }

  frame(dt: number) {
    for (const z of this.zombies) {
      if (!z.active) continue;
      z.rig.speed = z.state === 'bubbled' || z.state === 'dizzy' || z.state === 'chomp' || z.state === 'dance' ? 0 : Math.hypot(z.vx, z.vz);
      z.rig.root.position.set(z.x, z.y + (z.state === 'bubbled' ? z.bubbleY : 0), z.z);
      z.rig.root.rotation.y += angDiff(z.rig.root.rotation.y, z.yaw) * Math.min(1, dt * 14);
      z.rig.update(dt);
      if (z.bubbleMesh) {
        const wob = 1 + Math.sin(this.g.time * 6 + z.homeX) * 0.04;
        const base = Math.max(0.88, z.rig.height * 0.62);
        z.bubbleMesh.scale.set(base * wob, base / wob, base * wob);
        z.bubbleMesh.position.set(z.x, z.y + z.bubbleY + z.rig.height * 0.52, z.z);
      }
    }
    if (this.tombRig.root.visible) this.tombRig.update(dt);

    // Clocktower bell swing
    this.bellSwing = damp(this.bellSwing, 0, 0.9, dt);
    const bell = this.village?.bellMesh;
    if (bell) bell.rotation.z = Math.sin((this.g.time - this.bellHit) * 6) * this.bellSwing * 0.75;

    // Update #wave-pill DOM element (re-mount if UI constructor replaced #ui innerHTML)
    if (!this.pill || !this.pill.isConnected) this.mountPill();
    if (this.pill) {
      const secs = Math.ceil(this.waveLeft);
      const key = secs > 0 ? `${secs}:${this.waveBubbled}` : '';
      if (key !== this.pillKey) {
        this.pillKey = key;
        if (secs > 0) {
          this.pill.textContent = `🚨 ¡OLA ZOMBI! ${secs}s • 🫧 ${this.waveBubbled}/5`;
          this.pill.style.display = 'block';
        } else {
          this.pill.style.display = 'none';
        }
      }
    }
  }
}
