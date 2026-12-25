import * as THREE from 'three';
import { audio } from '@kids/core/audio';
import type { Controls } from '@kids/core/input';
import { toon } from '@kids/core/look';
import { angDiff, clamp, damp, rand } from '@kids/core/model';
import { kPart } from './assets';
import type { KartKey } from './i18n';
import { DRIVERS, KARTS, buildKartMesh, type DriverDef, type KartDef, type KartMesh } from './roster';
import type { KartSound } from './sound';
import { RaceTrack, STAGES, type StageDef } from './tracks';

export type ItemId = 'banana' | 'shell' | 'boost' | 'star' | 'cream' | 'hola';

export const ITEM_ICON: Record<ItemId, string> = {
  banana: '🍌',
  shell: '💧',
  boost: '⚡',
  star: '⭐',
  cream: '🍰',
  hola: '📣'
};

const ALL_ITEMS: ItemId[] = ['banana', 'shell', 'boost', 'star', 'cream', 'hola'];

/** Weighted Mario Kart style item roll: racers further back get bigger comeback power-ups. */
function rollItem(place: number): ItemId {
  const weights: Record<number, [ItemId, number][]> = {
    1: [['banana', 40], ['boost', 24], ['shell', 22], ['cream', 10], ['hola', 4]],
    2: [['shell', 28], ['boost', 28], ['banana', 18], ['cream', 14], ['hola', 10], ['star', 2]],
    3: [['boost', 26], ['shell', 22], ['hola', 20], ['cream', 16], ['star', 14], ['banana', 2]],
    4: [['star', 30], ['hola', 26], ['boost', 24], ['cream', 12], ['shell', 8]]
  };
  const table = weights[clamp(place, 1, 4)] ?? weights[2];
  const total = table.reduce((s, [, w]) => s + w, 0);
  let r = Math.random() * total;
  for (const [id, w] of table) {
    if ((r -= w) <= 0) return id;
  }
  return 'boost';
}

export const LAPS = { gentle: 2, classic: 3 } as const;
export type RacePace = keyof typeof LAPS;
export const GIFT_GOAL = 3;
export const CUP_POINTS = [10, 6, 4, 2];

export interface RacerConfig {
  driverIdx: number;
  kartIdx: number;
  humanSlot: -1 | 0 | 1;
  autoGas: boolean;
}

export interface Racer {
  index: number;
  driver: DriverDef;
  kart: KartDef;
  mesh: KartMesh;
  humanSlot: -1 | 0 | 1;
  autoGas: boolean;

  x: number;
  y: number;
  z: number;
  prevX: number;
  prevY: number;
  prevZ: number;
  visX: number;
  visY: number;
  visZ: number;
  groundY: number;
  vy: number;
  yaw: number;
  prevYaw: number;
  visYaw: number;
  curPitch: number;
  prevPitch: number;
  curBank: number;
  prevBank: number;
  speed: number;
  steer: number;
  wheelRoll: number;
  prevWheelRoll: number;
  grounded: boolean;
  airTime: number;

  squashY: number;
  squashV: number;
  accelTilt: number;
  revAmount: number;

  driftDir: -1 | 0 | 1;
  driftCharge: number;
  prevDriftTier: 0 | 1 | 2;

  trackS: number;
  trackLat: number;
  trackIdx: number;
  lap: number;
  checkpoint: number;
  progress: number;
  place: number;
  prevPlace: number;
  finished: boolean;
  finishTime: number;

  wrongWay: boolean;
  wrongTimer: number;
  stuckTimer: number;
  rescueFx: number;
  sharpTurnDir: -1 | 0 | 1;

  giftStars: number;
  item: ItemId | null;
  roulette: number;
  rouletteIcon: string;

  boostTime: number;
  boostPower: number;
  starTime: number;
  spinTime: number;
  creamTime: number;
  bannerText: string;
  bannerTime: number;

  honkCd: number;
  voiceCd: number;
  rampCd: number;
  padCd: number;
  aiLane: number;
  aiLaneTimer: number;
  aiItemDelay: number;
  aiSkill: number;
}

interface Hazard {
  kind: 'banana' | 'shell';
  owner: number;
  s: number;
  lat: number;
  x: number;
  y: number;
  z: number;
  speed: number;
  life: number;
  mesh: THREE.Object3D;
}

interface Spark {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  grav: number;
  baseScale: number;
  isPuff: boolean;
}

interface RingFx {
  mesh: THREE.Mesh;
  age: number;
  maxAge: number;
  maxRadius: number;
}

interface SkidDecal {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
}

const STEP = 1 / 60;
const SPARK_GEO = new THREE.BoxGeometry(0.11, 0.11, 0.11);
const PUFF_GEO = new THREE.SphereGeometry(0.16, 6, 5);
const SKID_GEO = new THREE.PlaneGeometry(0.24, 0.62);
SKID_GEO.rotateX(-Math.PI / 2);
const RING_GEO = new THREE.RingGeometry(0.76, 1.0, 28);
RING_GEO.rotateX(-Math.PI / 2);

export class RaceWorld {
  readonly scene = new THREE.Scene();
  readonly root = new THREE.Group();
  track: RaceTrack;
  racers: Racer[] = [];
  hazards: Hazard[] = [];
  private sparks: Spark[] = [];
  private rings: RingFx[] = [];
  private skids: SkidDecal[] = [];
  private podiumGrp: THREE.Group | null = null;

  phase: 'lobby' | 'countdown' | 'race' | 'finish' | 'podium' = 'lobby';
  time = 0;
  raceTime = 0;
  countdown = 3.0;
  private lastBeep = 4;

  pace: RacePace = 'gentle';
  get gentle() { return this.pace === 'gentle'; }
  get laps() { return LAPS[this.pace]; }

  smartSteer = true;
  sound: KartSound | null = null;

  cupMode = false;
  stageIdx = 0;
  cupStage = 0;
  cupScores: number[] = [0, 0, 0, 0];

  onFinishRace: () => void = () => {};
  onFinalLap: (slot: 0 | 1) => void = () => {};
  onCallout: (slot: 0 | 1, key: KartKey) => void = () => {};
  onBoostPunch: (slot: 0 | 1, strength: number) => void = () => {};
  onOvertake: (slot: 0 | 1) => void = () => {};

  constructor(stageIdx = 0) {
    this.stageIdx = stageIdx;
    this.scene.add(this.root);
    this.track = new RaceTrack(STAGES[stageIdx]);
    this.root.add(this.track.group);
  }

  get stage(): StageDef {
    return this.track.def;
  }

  /** Build a new stage and place all 4 racers on the starting grid. */
  loadStage(stageIdx: number, configs: RacerConfig[], startCountdown = true) {
    this.clearDynamic();
    this.root.remove(this.track.group);
    this.track.dispose();

    this.stageIdx = ((stageIdx % STAGES.length) + STAGES.length) % STAGES.length;
    this.track = new RaceTrack(STAGES[this.stageIdx]);
    this.root.add(this.track.group);

    this.racers = [];
    this.raceTime = 0;
    this.countdown = 3.0;
    this.lastBeep = 4;
    this.phase = startCountdown ? 'countdown' : 'lobby';

    // Starting grid just behind the start line in staggered 2x2 formation
    const gridSlots: [number, number][] = [
      [-4.6, -2.2],
      [-6.0, 2.2],
      [-9.6, -2.2],
      [-11.0, 2.2]
    ];

    configs.forEach((cfg, i) => {
      const driver = DRIVERS[cfg.driverIdx];
      const kart = KARTS[cfg.kartIdx];
      const mesh = buildKartMesh(driver, kart);
      mesh.headGlow.visible = (this.stage.sky.night ?? 0) >= 0.6;
      this.root.add(mesh.root);
      this.root.add(mesh.shadowBlob);

      const [sOff, lat] = gridSlots[i];
      const startS = this.track.length + sOff;
      const ref = this.track.sampleAt(startS);
      const x = ref.p.x + ref.right.x * lat;
      const z = ref.p.z + ref.right.z * lat;
      const y = ref.p.y;

      const r: Racer = {
        index: i,
        driver,
        kart,
        mesh,
        humanSlot: cfg.humanSlot,
        autoGas: cfg.autoGas,
        x, y, z,
        prevX: x, prevY: y, prevZ: z,
        visX: x, visY: y, visZ: z,
        groundY: y,
        vy: 0,
        yaw: ref.yaw,
        prevYaw: ref.yaw,
        visYaw: ref.yaw,
        curPitch: 0, prevPitch: 0,
        curBank: 0, prevBank: 0,
        speed: 0,
        steer: 0,
        wheelRoll: 0, prevWheelRoll: 0,
        grounded: true,
        airTime: 0,
        squashY: 1,
        squashV: 0,
        accelTilt: 0,
        revAmount: 0,
        driftDir: 0,
        driftCharge: 0,
        prevDriftTier: 0,
        trackS: startS,
        trackLat: lat,
        trackIdx: ref.idx,
        lap: 1,
        checkpoint: 0,
        progress: sOff,
        place: i + 1,
        prevPlace: i + 1,
        finished: false,
        finishTime: 0,
        wrongWay: false,
        wrongTimer: 0,
        stuckTimer: 0,
        rescueFx: 0,
        sharpTurnDir: 0,
        giftStars: 0,
        item: null,
        roulette: 0,
        rouletteIcon: '',
        boostTime: 0,
        boostPower: 0,
        starTime: 0,
        spinTime: 0,
        creamTime: 0,
        bannerText: '',
        bannerTime: 0,
        honkCd: 0,
        voiceCd: 0,
        rampCd: 0,
        padCd: 0,
        aiLane: (i - 1.5) * 1.4,
        aiLaneTimer: rand(1.5, 4),
        aiItemDelay: rand(1.2, 2.8),
        aiSkill: 0.86 + i * 0.022
      };

      mesh.root.position.set(x, y, z);
      mesh.root.rotation.y = ref.yaw;
      mesh.shadowBlob.position.set(x, y + 0.07, z);
      mesh.shadowBlob.rotation.y = ref.yaw;
      this.racers.push(r);
    });

    // Prime all 4 family voices
    for (const d of DRIVERS) audio.rec.prime(d.id);
  }

  /** Arrange all 4 racers on a physical 3D trophy podium after finishing a Grand Prix cup. */
  setupPodium() {
    this.phase = 'podium';
    this.clearHazards();
    if (this.podiumGrp) { this.root.remove(this.podiumGrp); this.podiumGrp = null; }

    const order = [...this.racers].sort((a, b) => this.cupScores[DRIVERS.indexOf(b.driver)] - this.cupScores[DRIVERS.indexOf(a.driver)]);
    const ref = this.track.sampleAt(12);

    // Physical 3D stepped podium blocks + golden trophy cup + glowing star pillars
    const pg = new THREE.Group();
    pg.position.set(ref.p.x, ref.p.y, ref.p.z);
    pg.rotation.y = ref.yaw + Math.PI;

    const goldMat = toon({ color: 0xf6c445 });
    const silverMat = toon({ color: 0xc2d0dc });
    const bronzeMat = toon({ color: 0xd98752 });
    const darkMat = toon({ color: 0x2c344a });

    const steps: [number, number, number, THREE.Material][] = [
      [0, 1.35, 3.0, goldMat],
      [-3.1, 0.85, 2.7, silverMat],
      [3.1, 0.55, 2.7, bronzeMat]
    ];
    for (const [lx, h, w, mat] of steps) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, 3.2), mat);
      box.position.set(lx, h * 0.5, 0);
      box.castShadow = box.receiveShadow = true;
      pg.add(box);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.14, 3.36), darkMat);
      trim.position.set(lx, h - 0.04, 0);
      pg.add(trim);
    }

    // Golden Champion Cup seated cleanly on the road deck in front of the 1st place block (never hides the winning kart!)
    const cup = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.68, 0.25, 12), darkMat);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.24, 0.62, 10), goldMat);
    stem.position.y = 0.43;
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.3, 0.74, 14), goldMat);
    bowl.position.y = 1.05;
    cup.add(base, stem, bowl);
    cup.position.set(0, 0.125, 2.35);
    pg.add(cup);

    // Flanking glowing star pillars
    for (const sx of [-5.2, 5.2]) {
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 3.2, 10), darkMat);
      pil.position.set(sx, 1.6, -1.6);
      pg.add(pil);
      const star = kPart('star_big');
      star.scale.setScalar(1.0);
      star.position.set(sx, 3.7, -1.6);
      pg.add(star);
    }
    this.podiumGrp = pg;
    this.root.add(pg);

    const offsets: [number, number, number][] = [
      [0, 1.38, -0.25],     // 1st center elevated
      [-3.1, 0.88, -0.25],  // 2nd left
      [3.1, 0.58, -0.25],   // 3rd right
      [5.9, 0.0, -0.6]      // 4th side cheering
    ];
    order.forEach((r, idx) => {
      const [lat, h, fwd] = offsets[idx] ?? [0, 0, 0];
      const worldOffset = new THREE.Vector3(lat, h, fwd).applyAxisAngle(new THREE.Vector3(0, 1, 0), ref.yaw + Math.PI);
      r.x = r.prevX = r.visX = ref.p.x + worldOffset.x;
      r.z = r.prevZ = r.visZ = ref.p.z + worldOffset.z;
      r.y = r.prevY = r.visY = r.groundY = ref.p.y + worldOffset.y;
      r.yaw = r.prevYaw = r.visYaw = ref.yaw + Math.PI;
      r.speed = 0;
      r.mesh.root.position.set(r.x, r.y, r.z);
      r.mesh.root.rotation.set(0, r.yaw, 0);
      r.mesh.tilt.rotation.set(0, 0, 0);
      r.mesh.tilt.scale.set(1, 1, 1);
      r.mesh.tilt.position.set(0, 0, 0);
      r.mesh.shadowBlob.position.set(r.x, r.y + 0.06, r.z);
      r.mesh.shadowBlob.scale.setScalar(0.95);
      r.mesh.rig.anim = idx === 0 ? 'cheer' : idx < 3 ? 'wave' : 'clap';
      r.mesh.rig.mood = 'happy';
      r.mesh.rig.speed = 0; r.mesh.rig.steer = 0; r.mesh.rig.look.yaw = 0; r.mesh.rig.air = false; r.mesh.rig.vy = 0;
      r.mesh.rig.snap();
    });
    audio.raceMusic('tema', 0.5);
    this.sound?.finishFanfare(1);
    this.burstConfetti(ref.p.x, ref.p.y + 4.4, ref.p.z, 55);
  }

  private clearHazards() {
    for (const h of this.hazards) this.root.remove(h.mesh);
    this.hazards = [];
  }

  private clearDynamic() {
    this.clearHazards();
    if (this.podiumGrp) { this.root.remove(this.podiumGrp); this.podiumGrp = null; }
    for (const r of this.racers) {
      this.root.remove(r.mesh.root);
      this.root.remove(r.mesh.shadowBlob);
    }
    this.racers = [];
    for (const s of this.sparks) this.root.remove(s.mesh);
    this.sparks = [];
    for (const r of this.rings) this.root.remove(r.mesh);
    this.rings = [];
    for (const sk of this.skids) this.root.remove(sk.mesh);
    this.skids = [];
  }

  private speak(r: Racer, kind: 'ola' | 'yuju' | 'ay' | 'bien' | 'mega' | 'hoho') {
    if (r.voiceCd > 0) return;
    r.voiceCd = 1.6;
    const isKid = r.driver.id === 'gaia' || r.driver.id === 'elian';
    const mapped = isKid
      ? (kind === 'hoho' ? 'risa' : kind === 'ay' ? 'uy' : kind)
      : (kind === 'yuju' ? 'wow' : kind === 'mega' ? 'ola' : kind === 'bien' ? 'hoho' : kind);
    const vol = r.humanSlot >= 0 ? 0.95 : 0.45;
    if (!audio.rec.say(r.driver.id, '', mapped, vol, 0)) {
      if (r.humanSlot >= 0) audio.mumble(r.driver.voicePitch[0], r.driver.voicePitch[1], kind === 'ay' ? 'ay' : 'ola');
    }
  }

  private surfaceParticleColor(): number {
    switch (this.stage.id) {
      case 'beach': return 0xf7e0a8;
      case 'forest': return 0xf4f9ff;
      case 'stadium': return 0x9ce2ff;
      case 'toys': return 0xffe066;
      case 'plaza': return 0xe8d8be;
      default: return 0xd29c6e;
    }
  }

  /** Step simulation at 60Hz. */
  fixed(controls: [Controls, Controls]) {
    this.time += STEP;

    if (this.phase === 'lobby' || this.phase === 'podium') {
      if (this.phase === 'podium' && Math.random() < 0.1 && this.racers[0]) {
        const p = this.racers[0];
        this.burstConfetti(p.x + rand(-5, 5), p.y + 4.5, p.z + rand(-3, 3), 5);
      }
      this.updateFx(STEP);
      return;
    }

    // Snapshot previous poses for jitter-free 60/120Hz interpolation
    for (const r of this.racers) {
      r.prevX = r.x;
      r.prevY = r.y;
      r.prevZ = r.z;
      r.prevYaw = r.yaw;
      r.prevPitch = r.curPitch;
      r.prevBank = r.curBank;
      r.prevWheelRoll = r.wheelRoll;
    }

    if (this.phase === 'countdown') {
      this.countdown -= STEP;
      const sec = Math.ceil(this.countdown);
      if (sec < this.lastBeep && sec >= 0) {
        this.lastBeep = sec;
        audio.beep(sec === 0);
        if (sec === 0) {
          this.phase = 'race';
          audio.raceMusic(this.stage.song, 0.44);
          // Rocket start bonus if revving right on GO!
          for (const r of this.racers) {
            if (r.humanSlot === 0 || r.humanSlot === 1) {
              const c = controls[r.humanSlot];
              if (c.jump || c.ola) {
                this.giveBoost(r, 1.0, 9.5, true);
                this.onCallout(r.humanSlot, 'rocketStart');
              }
            }
          }
        }
      }
      // Subtle exhaust rev puffs & engine anticipation during countdown (no jittery rattle!)
      for (const r of this.racers) {
        const c = (r.humanSlot === 0 || r.humanSlot === 1) ? controls[r.humanSlot] : null;
        const revving = c ? (c.jump || c.ola ? 1 : 0) : 0;
        r.revAmount = damp(r.revAmount, revving, 10, STEP);
        r.mesh.rig.anim = revving ? 'cheer' : 'drive';
        r.mesh.rig.speed = Math.abs(r.speed); r.mesh.rig.steer = clamp(r.steer, -1, 1);
        r.mesh.rig.update(STEP);
        r.mesh.tilt.rotation.x = damp(r.mesh.tilt.rotation.x, -r.revAmount * 0.04, 12, STEP);
        if (Math.random() < (revving ? 0.38 : 0.08)) {
          this.spawnPuff(
            r.x - Math.sin(r.yaw) * 1.15 + rand(-0.22, 0.22),
            r.y + 0.3,
            r.z - Math.cos(r.yaw) * 1.15 + rand(-0.22, 0.22),
            -Math.sin(r.yaw) * (revving ? 3.2 : 1.4),
            rand(0.5, 1.4),
            -Math.cos(r.yaw) * (revving ? 3.2 : 1.4),
            revving ? 0xffc857 : 0xf2f4f8,
            0.35, 0.9
          );
        }
      }
      this.updateFx(STEP);
      return;
    }

    this.raceTime += STEP;

    if (this.phase === 'finish' && Math.random() < 0.14) {
      const hero = this.racers.find(q => q.humanSlot >= 0 && q.place <= 3) ?? this.racers[0];
      if (hero) this.burstConfetti(hero.x + rand(-4, 4), hero.y + 3.6, hero.z + rand(-3, 3), 4);
    }

    for (const r of this.racers) {
      this.stepRacer(r, r.humanSlot === 0 || r.humanSlot === 1 ? controls[r.humanSlot] : null);
    }
    this.collideRacers();
    this.stepHazards();
    this.updateStandings();
    this.updateFx(STEP);
  }

  private stepRacer(r: Racer, c: Controls | null) {
    r.revAmount = 0;
    r.boostTime = Math.max(0, r.boostTime - STEP);
    r.starTime = Math.max(0, r.starTime - STEP);
    r.spinTime = Math.max(0, r.spinTime - STEP);
    r.creamTime = Math.max(0, r.creamTime - STEP);
    r.bannerTime = Math.max(0, r.bannerTime - STEP);
    r.honkCd = Math.max(0, r.honkCd - STEP);
    r.voiceCd = Math.max(0, r.voiceCd - STEP);
    r.rampCd = Math.max(0, r.rampCd - STEP);
    r.padCd = Math.max(0, r.padCd - STEP);
    r.rescueFx = Math.max(0, r.rescueFx - STEP);

    // Spring suspension squash & stretch integration (replaces fake sinusoidal rattle!)
    r.squashV += (1 - r.squashY) * 145 * STEP;
    r.squashV *= Math.exp(-11 * STEP);
    r.squashY = clamp(r.squashY + r.squashV * STEP, 0.72, 1.24);

    // Roulette item reveal with arcade ticks + reveal DING!
    if (r.roulette > 0) {
      r.roulette = Math.max(0, r.roulette - STEP);
      const stepIdx = Math.floor(this.time * (this.gentle ? 6 : 16) + r.index);
      r.rouletteIcon = ITEM_ICON[ALL_ITEMS[stepIdx % ALL_ITEMS.length]];
      if (r.humanSlot >= 0) this.sound?.rouletteTick(stepIdx);
      if (r.roulette === 0) {
        r.item = rollItem(r.place);
        r.rouletteIcon = ITEM_ICON[r.item];
        if (r.humanSlot >= 0) this.sound?.rouletteWin();
      }
    }

    let steerIn = 0;
    let gasIn = 0;
    let brakeIn = false;
    let hopHeld = false;
    let hopHit = false;
    let useItem = false;

    const proj = this.track.project(r.x, r.z, r.trackIdx);
    r.trackIdx = proj.idx;
    r.trackLat = proj.lat;

    // Look ahead for upcoming sharp hairpin signifier arrow (↪ / ↩)
    const curRef = this.track.sampleAt(proj.s + 6);
    const farRef = this.track.sampleAt(proj.s + 32);
    const turnAhead = angDiff(curRef.yaw, farRef.yaw);
    r.sharpTurnDir = Math.abs(turnAhead) > 0.72 && r.speed > 10 ? (turnAhead > 0 ? -1 : 1) : 0;

    if (c && !r.finished) {
      steerIn = -clamp(c.x, -1, 1);
      if (r.autoGas) {
        brakeIn = c.grab;
        gasIn = brakeIn ? 0 : 1;
        hopHeld = c.jump;
        hopHit = c.hit.jump;
        useItem = c.hit.ola || c.hit.throw;
      } else {
        gasIn = c.jump ? 1 : 0;
        brakeIn = c.grab;
        hopHeld = c.throw;
        hopHit = c.hit.throw;
        useItem = c.hit.ola;
      }
    } else {
      const ai = this.computeAI(r, proj);
      steerIn = ai.steer;
      gasIn = ai.gas;
      useItem = ai.useItem;
    }

    if (useItem && r.spinTime <= 0 && !r.finished) {
      if (r.item && r.roulette <= 0) {
        this.activateItem(r, r.item);
        r.item = null;
        // A personal goal independent of finishing position and cup points.
        if (this.gentle && c && r.giftStars < GIFT_GOAL) {
          r.giftStars++;
          if (r.giftStars === GIFT_GOAL) {
            this.burstConfetti(r.x, r.y + 2.2, r.z, 16);
            audio.chime();
          }
        }
      } else if (r.humanSlot >= 0 && r.honkCd <= 0) {
        r.honkCd = 0.65;
        audio.honk(1.35 + r.index * 0.08, 0.7);
        this.speak(r, 'ola');
      }
    }

    const guided = this.gentle && this.smartSteer && !!c && !r.finished;
    const baseTop = 21.8 + r.kart.stats.speed * 1.15;
    const baseTurn = 1.75 + r.kart.stats.turn * 0.16;
    const baseBoost = 1.0 + r.kart.stats.boost * 0.07;

    let aiPace = 1.0;
    if (r.humanSlot < 0) {
      const leadHuman = this.racers.filter(q => q.humanSlot >= 0).reduce((m, q) => Math.max(m, q.progress), -1e9);
      if (leadHuman > -1e8) {
        const diff = r.progress - leadHuman;
        if (diff > 16) aiPace = clamp(1 - (diff - 16) * 0.008, 0.78, 1);
        else if (diff < -22) aiPace = clamp(1 + (-22 - diff) * 0.0038, 1, 1.05);
      }
      aiPace *= r.aiSkill;
    }

    const uNow = proj.s / this.track.length;
    const inShortcut =
      (proj.lat < -this.stage.halfWidth && this.track.shortcutExtraAt(uNow, -1) > 0.2) ||
      (proj.lat > this.stage.halfWidth && this.track.shortcutExtraAt(uNow, 1) > 0.2);

    const offroad = !inShortcut && Math.abs(proj.lat) > this.stage.halfWidth + 0.3;
    const offMult = offroad && r.starTime <= 0 ? this.stage.offroadDrag : 1.0;
    const starBonus = r.starTime > 0 ? 7.8 : 0;
    const boostBonus = r.boostTime > 0 ? r.boostPower * baseBoost : 0;
    const cruise = baseTop * aiPace * offMult;
    // Give everyone time to react to the same bend shown by the turn arrow.
    // Cap combined star + turbo gains so a pickup can't undo the slowdown.
    const bend = clamp((Math.abs(turnAhead) - 0.35) / 0.9, 0, 1);
    const bonus = starBonus + boostBonus;
    const maxSpeed = this.gentle
      ? (cruise * 0.65 + Math.min(4, bonus * 0.32)) * (1 - 0.24 * bend)
      : cruise + bonus;

    const prevSpeed = r.speed;

    if (r.spinTime > 0 && !this.gentle) {
      r.speed = damp(r.speed, 4.5, 4.5, STEP);
      r.driftDir = 0;
      r.driftCharge = 0;
      r.prevDriftTier = 0;
    } else {
      // Hop & Drift with tier chimes!
      if (hopHit && r.grounded && r.speed > 7) {
        r.vy = 4.9;
        r.grounded = false;
        r.squashV = 2.6;
        audio.jump();
        if (Math.abs(steerIn) > 0.22) {
          r.driftDir = steerIn > 0 ? 1 : -1;
          r.driftCharge = 0;
          r.prevDriftTier = 0;
        }
      }
      if (r.driftDir !== 0) {
        if (!hopHeld || r.speed < 6.5) {
          if (r.driftCharge > 0.55) {
            const lvl = r.driftCharge > 1.15 ? 2 : 1;
            this.giveBoost(r, lvl === 2 ? 1.25 : 0.78, lvl === 2 ? 11.2 : 8.2, lvl === 2);
            if (r.humanSlot === 0 || r.humanSlot === 1) {
              this.speak(r, 'yuju');
              if (lvl === 2) this.onCallout(r.humanSlot, 'turbo');
            }
          }
          r.driftDir = 0;
          r.driftCharge = 0;
          r.prevDriftTier = 0;
        } else {
          r.driftCharge += STEP * (0.9 + Math.abs(steerIn) * 0.55);
          const tier: 0 | 1 | 2 = r.driftCharge > 1.15 ? 2 : r.driftCharge > 0.55 ? 1 : 0;
          if (tier > r.prevDriftTier) {
            r.prevDriftTier = tier;
            if (r.humanSlot >= 0) this.sound?.driftTier(tier as 1 | 2);
          }
          if (r.grounded) {
            const col = tier === 2 ? 0xff922b : tier === 1 ? 0x3bc9db : 0xffffff;
            const backX = r.x - Math.sin(r.yaw) * 0.85;
            const backZ = r.z - Math.cos(r.yaw) * 0.85;
            const rx = Math.cos(r.yaw) * 0.48;
            const rz = -Math.sin(r.yaw) * 0.48;
            if (Math.random() < 0.78) {
              this.spawnSpark(
                backX + (Math.random() < 0.5 ? rx : -rx),
                r.y + 0.14,
                backZ + (Math.random() < 0.5 ? rz : -rz),
                rand(-2.0, 2.0), rand(1.4, 3.2), rand(-2.0, 2.0), col, 0.28, 12, 1.0
              );
            }
            if (Math.random() < 0.35) {
              this.spawnPuff(backX + rx, r.y + 0.12, backZ + rz, rand(-0.4, 0.4), rand(0.3, 0.7), rand(-0.4, 0.4), 0x3b3f4a, 0.32, 0.65);
              this.spawnPuff(backX - rx, r.y + 0.12, backZ - rz, rand(-0.4, 0.4), rand(0.3, 0.7), rand(-0.4, 0.4), 0x3b3f4a, 0.32, 0.65);
            }
            // Persistent drifting skid-mark ribbons on the road deck (tinted cyan/orange when charged!)
            if (Math.random() < 0.65) {
              const skCol = tier === 2 ? 0xff922b : tier === 1 ? 0x3bc9db : 0x222633;
              this.spawnSkid(backX + rx, r.groundY + 0.085, backZ + rz, r.yaw, skCol);
              this.spawnSkid(backX - rx, r.groundY + 0.085, backZ - rz, r.yaw, skCol);
            }
          }
        }
      }

      // Aim ahead on the road. In Gentle, holding a direction picks a lane
      // instead of continually turning, and releasing follows the next bend.
      if (c && this.smartSteer && !r.finished) {
        const edge = this.stage.halfWidth * 0.76;
        const aimS = proj.s + (this.gentle ? 11 : 14);
        const aimRef = this.track.sampleAt(aimS);
        let targetLat: number;
        if (this.gentle) {
          // Leave passing room when both children let go of the wheel.
          const split = this.racers.some(other => other !== r && other.humanSlot >= 0);
          const lane = split ? (r.humanSlot === 0 ? -1.3 : 1.3) : 0;
          const side = steerIn > 0 ? -1 : 1;
          const extra = this.track.shortcutExtraAt((aimS % this.track.length) / this.track.length, side);
          targetLat = lane * (1 - Math.abs(steerIn)) - steerIn * (edge + extra);
        } else {
          targetLat = inShortcut
            ? proj.lat
            : clamp(proj.lat * 0.35, -this.stage.halfWidth * 0.55, this.stage.halfWidth * 0.55);
        }
        const tx = aimRef.p.x + aimRef.right.x * targetLat;
        const tz = aimRef.p.z + aimRef.right.z * targetLat;
        const wantYaw = Math.atan2(tx - r.x, tz - r.z);
        const guide = clamp(angDiff(r.yaw, wantYaw) * 1.65, -1, 1);
        const headingErr = Math.abs(angDiff(r.yaw, aimRef.yaw));

        const nearEdge = Math.abs(proj.lat) > edge;
        const handsOff = Math.abs(steerIn) < 0.08;
        const playerAgrees = Math.sign(steerIn) === Math.sign(guide);

        if (this.gentle) {
          steerIn = guide;
        } else if (nearEdge && !playerAgrees) {
          const edgeBlend = clamp((Math.abs(proj.lat) - edge) / (this.stage.halfWidth * 0.32), 0, 0.55);
          steerIn = steerIn * (1 - edgeBlend) + guide * edgeBlend;
        } else if (handsOff && headingErr > 0.45) {
          const turnBlend = clamp((headingErr - 0.45) / 0.85, 0, 0.55);
          steerIn = steerIn * (1 - turnBlend) + guide * turnBlend;
        }
      }

      const grip = this.stage.grip;
      // Keep drift rewards and animation without forcing a guided kart into a wall.
      const targetSteer = r.driftDir !== 0 && !guided
        ? r.driftDir * 0.82 + steerIn * 0.48
        : steerIn;
      const steerRate = Math.abs(targetSteer) < 0.05 ? 16 : (9.5 * grip + 2.5);
      r.steer = damp(r.steer, targetSteer, steerRate, STEP);

      if (brakeIn) {
        if (r.speed > 0.5 || (this.gentle && r.autoGas)) r.speed = damp(r.speed, 0, 5.5, STEP);
        else r.speed = damp(r.speed, -6.5, 4.0, STEP);
      } else if (gasIn > 0) {
        const boosted = r.boostTime > 0 || r.starTime > 0;
        const accel = this.gentle ? (boosted ? 2.4 : 1.45) : (boosted ? 7.2 : 2.65);
        r.speed = damp(r.speed, maxSpeed * gasIn, accel, STEP);
      } else {
        r.speed = damp(r.speed, 0, 1.6, STEP);
      }

      const speedTurn = clamp(Math.abs(r.speed) / 7.2, this.gentle ? 0 : 0.3, 1.0);
      const revSign = r.speed < -0.2 ? -1 : 1;
      const turnRate = this.gentle ? baseTurn * 0.72 : baseTurn;
      r.yaw += r.steer * turnRate * speedTurn * revSign * STEP;
    }

    // Track squat/dive tilt from acceleration!
    const accelVal = clamp((r.speed - prevSpeed) / STEP, -18, 22);
    r.accelTilt = damp(r.accelTilt, -accelVal * 0.0042, 8, STEP);

    // Move horizontally
    const slipAngle = guided ? 0 : r.driftDir * 0.22;
    const moveYaw = r.yaw - slipAngle;
    r.x += Math.sin(moveYaw) * r.speed * STEP;
    r.z += Math.cos(moveYaw) * r.speed * STEP;

    // Strict kid-safe barrier clamping (allow only marked legitimate shortcuts!)
    const after = this.track.project(r.x, r.z, r.trackIdx);
    const uAfter = after.s / this.track.length;
    const baseWall = Math.min(0.45, this.stage.wallMargin);
    const leftLimit = this.stage.halfWidth + baseWall + this.track.shortcutExtraAt(uAfter, -1);
    const rightLimit = this.stage.halfWidth + baseWall + this.track.shortcutExtraAt(uAfter, 1);

    if (after.lat < -leftLimit || after.lat > rightLimit) {
      const clampedLat = after.lat < -leftLimit ? -leftLimit : rightLimit;
      r.x = after.center.x + after.right.x * clampedLat;
      r.z = after.center.z + after.right.z * clampedLat;
      // Clean rubbery wall glance: never stay pointed into the barrier!
      let diff = angDiff(after.yaw, r.yaw);
      if (clampedLat < 0) {
        if (diff > -0.04) diff = -0.04;
        else diff = Math.max(diff, -0.82);
      } else {
        if (diff < 0.04) diff = 0.04;
        else diff = Math.min(diff, 0.82);
      }
      r.yaw = after.yaw + diff;
      if (r.speed > 5) r.speed = Math.max(r.speed * 0.88, Math.min(r.speed, 14));
      r.trackLat = clampedLat;
      r.squashV = -1.6;
      if (r.humanSlot >= 0 && r.speed > 4) {
        this.sound?.wallBoing();
        this.spawnSpark(
          r.x + after.right.x * Math.sign(clampedLat) * 0.65,
          r.y + 0.35,
          r.z + after.right.z * Math.sign(clampedLat) * 0.65,
          -after.right.x * Math.sign(clampedLat) * rand(2, 4),
          rand(1.5, 3.2),
          -after.right.z * Math.sign(clampedLat) * rand(2, 4),
          0xffe066, 0.25, 11, 0.9
        );
      }
    } else {
      r.trackLat = after.lat;
    }

    // Vertical physics (ramps & hops)
    const groundY = after.y;
    r.groundY = groundY;
    r.vy -= 26 * STEP;
    r.y += r.vy * STEP;
    if (r.y <= groundY) {
      if (!r.grounded) {
        if (r.vy < -6.2) {
          // Juicy landing mini-turbo + squash + dust ring!
          r.squashV = -3.4;
          this.giveBoost(r, 0.5, 6.2, false);
          if (r.airTime > 0.65 && (r.humanSlot === 0 || r.humanSlot === 1)) {
            this.onCallout(r.humanSlot, 'bigAir');
            this.onBoostPunch(r.humanSlot, 0.65);
          }
          for (let k = 0; k < 6; k++) {
            this.spawnPuff(r.x + rand(-0.6, 0.6), groundY + 0.16, r.z + rand(-0.6, 0.6), rand(-2.4, 2.4), rand(0.9, 2.2), rand(-2.4, 2.4), 0xfffaf0, 0.4, 1.0);
          }
        } else if (r.vy < -2.5) {
          r.squashV = -1.6;
        }
      }
      r.y = groundY;
      r.vy = 0;
      r.grounded = true;
      r.airTime = 0;
    } else {
      r.grounded = false;
      r.airTime += STEP;
    }

    this.checkTrackFeatures(r, after.s, r.trackLat);

    // Checkpoint & Lap tracking
    const u = after.s / this.track.length;
    if (r.checkpoint === 0 && u > 0.2 && u < 0.45) r.checkpoint = 1;
    else if (r.checkpoint === 1 && u > 0.45 && u < 0.72) r.checkpoint = 2;
    else if (r.checkpoint === 2 && u > 0.72) r.checkpoint = 3;
    else if (r.checkpoint === 3 && u < 0.18) {
      r.checkpoint = 0;
      if (!r.finished) {
        if (r.lap >= this.laps) {
          r.finished = true;
          r.finishTime = this.raceTime;
          r.mesh.rig.anim = 'cheer';
          if (r.humanSlot >= 0) {
            this.sound?.finishFanfare(r.place);
            this.speak(r, 'bien');
            this.burstConfetti(r.x, r.y + 2.2, r.z, 34);
          }
          this.checkRaceEnd();
        } else {
          r.lap++;
          if (r.humanSlot === 0 || r.humanSlot === 1) {
            this.sound?.lapFanfare(r.lap === this.laps);
            if (r.lap === this.laps) {
              this.onFinalLap(r.humanSlot);
              this.speak(r, 'yuju');
            }
          }
        }
      }
    }

    // Wrong way & stuck Lakitu auto-rescue!
    const headDiff = Math.abs(angDiff(r.yaw, after.yaw));
    if (headDiff > 2.05 && r.speed > 2 && !r.finished) {
      r.wrongTimer += STEP;
      r.wrongWay = r.wrongTimer > 0.65;
    } else {
      r.wrongTimer = 0;
      r.wrongWay = false;
    }

    if (r.humanSlot >= 0 && !r.finished && !brakeIn && r.spinTime <= 0) {
      if (Math.abs(r.speed) < 2.2 && (!this.gentle || gasIn > 0)) r.stuckTimer += STEP;
      else r.stuckTimer = 0;
      if (r.stuckTimer > 1.8 || r.wrongTimer > 2.6) {
        this.rescueRacer(r, after);
      }
    } else {
      r.stuckTimer = 0;
    }

    r.trackS = after.s;
    r.trackIdx = after.idx;
    const lapFrac = r.checkpoint === 0 && u > 0.85 ? u - 1 : u;
    r.progress = (r.lap - 1 + lapFrac) * this.track.length;

    // Rich dynamic driving particles!
    const backX = r.x - Math.sin(r.yaw) * 1.05;
    const backZ = r.z - Math.cos(r.yaw) * 1.05;
    if (r.grounded && r.speed > 18 && Math.random() < (offroad ? 0.45 : 0.16)) {
      const col = this.surfaceParticleColor();
      this.spawnPuff(backX + rand(-0.45, 0.45), r.y + 0.14, backZ + rand(-0.45, 0.45), rand(-1.2, 1.2), rand(0.6, 1.5), rand(-1.2, 1.2), col, 0.36, 0.85);
    }
    if ((r.boostTime > 0 || r.starTime > 0) && Math.random() < 0.7) {
      const col = r.starTime > 0 ? [0xff595e, 0xffca3a, 0x8ac926, 0x1982c4, 0xec5ea6][Math.floor(Math.random() * 5)] : 0xffb703;
      this.spawnSpark(
        backX + rand(-0.25, 0.25), r.y + 0.32, backZ + rand(-0.25, 0.25),
        -Math.sin(r.yaw) * rand(2, 5) + rand(-0.8, 0.8),
        rand(0.5, 2.0),
        -Math.cos(r.yaw) * rand(2, 5) + rand(-0.8, 0.8),
        col, 0.32, 8, 1.25
      );
    }

    // Slipstream draft: riding closely behind a rival spawns wind streaks & gives a gentle catch-up surge!
    let drafting = false;
    if (!r.finished && r.grounded && r.speed > 12) {
      for (const o of this.racers) {
        if (o === r || o.finished) continue;
        const ahead = this.aheadDist(after.s, o.trackS);
        if (ahead > 2.8 && ahead < 10.5 && Math.abs(o.trackLat - r.trackLat) < 1.9) {
          drafting = true;
          const draft = this.gentle ? 1.2 : 4.5;
          r.speed = Math.min(r.speed + draft * STEP, maxSpeed + draft);
          if (Math.random() < 0.35) {
            this.spawnPuff(
              r.x + Math.sin(r.yaw) * 1.6 + rand(-0.6, 0.6),
              r.y + 0.65 + rand(-0.2, 0.3),
              r.z + Math.cos(r.yaw) * 1.6 + rand(-0.6, 0.6),
              -Math.sin(r.yaw) * 6.5, 0.3, -Math.cos(r.yaw) * 6.5,
              0xe8f9ff, 0.24, 0.55
            );
          }
          break;
        }
      }
    }
    if (drafting && r.humanSlot >= 0 && Math.random() < 0.08) {
      this.spawnRing(r.x, r.y + 0.3, r.z, 2.2, 0xe8f9ff);
    }

    // Smooth damped pitch & bank targets aligned strictly to road banking (eliminates slope/bank snapping jitter!)
    r.curPitch = damp(r.curPitch, -clamp(after.slope * 0.65, -0.4, 0.4), 10, STEP);
    r.curBank = damp(r.curBank, after.bank * 0.85, 10, STEP);
    r.wheelRoll += (r.speed * STEP) / Math.max(0.14, r.mesh.wr);

    // Driver pose & expressions!
    if (r.finished) {
      r.mesh.rig.anim = 'cheer';
      r.mesh.rig.mood = 'happy';
    } else if (r.spinTime > 0) {
      r.mesh.rig.anim = 'startle';
      r.mesh.rig.mood = 'shock';
    } else if (!r.grounded || r.boostTime > 0 || r.starTime > 0) {
      r.mesh.rig.anim = 'cheer';
      r.mesh.rig.mood = 'happy';
    } else {
      r.mesh.rig.anim = 'drive';
      r.mesh.rig.mood = 'calm';
    }
    r.mesh.rig.look.yaw = clamp(r.steer * 0.45, -0.5, 0.5);
    r.mesh.rig.speed = Math.abs(r.speed); r.mesh.rig.steer = clamp(r.steer, -1, 1);
    r.mesh.rig.update(STEP);
  }

  private rescueRacer(r: Racer, ref: ReturnType<RaceTrack['project']>) {
    r.stuckTimer = 0;
    r.wrongTimer = 0;
    r.wrongWay = false;
    r.rescueFx = 1.0;
    r.x = r.prevX = ref.center.x;
    r.z = r.prevZ = ref.center.z;
    r.y = r.prevY = ref.y + 0.9;
    r.vy = 0;
    r.yaw = r.prevYaw = ref.yaw;
    r.speed = 11;
    r.trackLat = 0;
    r.squashV = 2.2;
    this.spawnRing(r.x, ref.y + 0.25, r.z, 3.8, 0x35e6c8);
    if (r.humanSlot === 0 || r.humanSlot === 1) {
      this.sound?.rescue();
      this.onCallout(r.humanSlot, 'rescued');
    }
  }

  private computeAI(r: Racer, proj: ReturnType<RaceTrack['project']>) {
    r.aiLaneTimer -= STEP;
    if (r.aiLaneTimer <= 0) {
      r.aiLaneTimer = rand(1.8, 4.2);
      r.aiLane = rand(-this.stage.halfWidth * 0.52, this.stage.halfWidth * 0.52);
    }

    let targetLat = r.aiLane;
    if (!r.item && r.roulette <= 0) {
      const box = this.track.items.find(b => b.cooldown <= 0 && this.aheadDist(proj.s, b.s) > 2 && this.aheadDist(proj.s, b.s) < 22);
      if (box) targetLat = box.lat;
    }
    for (const h of this.hazards) {
      if (h.kind === 'banana') {
        const d = this.aheadDist(proj.s, h.s);
        if (d > 1 && d < 14 && Math.abs(h.lat - targetLat) < 1.8) {
          targetLat = h.lat > 0 ? h.lat - 2.6 : h.lat + 2.6;
        }
      }
    }

    const lookAhead = 13 + r.speed * 0.22;
    const aimRef = this.track.sampleAt(proj.s + lookAhead);
    const tx = aimRef.p.x + aimRef.right.x * clamp(targetLat, -this.stage.halfWidth * 0.72, this.stage.halfWidth * 0.72);
    const tz = aimRef.p.z + aimRef.right.z * clamp(targetLat, -this.stage.halfWidth * 0.72, this.stage.halfWidth * 0.72);
    const wantYaw = Math.atan2(tx - r.x, tz - r.z);
    const diff = angDiff(r.yaw, wantYaw);
    const steer = clamp(diff * 2.1, -1, 1);

    let useItem = false;
    if (r.item && r.roulette <= 0) {
      r.aiItemDelay -= STEP;
      if (r.aiItemDelay <= 0) {
        useItem = true;
        r.aiItemDelay = rand(1.5, 3.4);
      }
    }
    return { steer, gas: 1, useItem };
  }

  private aheadDist(fromS: number, toS: number): number {
    return ((toS - fromS) % this.track.length + this.track.length) % this.track.length;
  }

  private wrapDiff(a: number, b: number): number {
    const len = this.track.length;
    let d = ((a - b) % len + len) % len;
    if (d > len / 2) d -= len;
    return d;
  }

  private checkTrackFeatures(r: Racer, s: number, lat: number) {
    if (r.padCd <= 0 && r.grounded) {
      for (const b of this.track.boosts) {
        if (Math.abs(this.wrapDiff(s, b.s)) < b.len * 0.5 && Math.abs(lat - b.lat) < b.w * 0.55) {
          r.padCd = 0.75;
          this.giveBoost(r, 1.15, 10.2, true);
          this.spawnRing(r.x, r.y + 0.25, r.z, 3.4, 0x35e6c8);
          if (r.humanSlot >= 0) this.sound?.boostPad();
          break;
        }
      }
    }

    if (r.rampCd <= 0 && r.grounded && r.speed > 8) {
      for (const rm of this.track.ramps) {
        if (Math.abs(this.wrapDiff(s, rm.s)) < rm.len * 0.45 && Math.abs(lat - rm.lat) < rm.w * 0.55) {
          r.rampCd = 1.1;
          r.vy = rm.power;
          r.grounded = false;
          r.squashV = 3.2;
          this.spawnRing(r.x, r.y + 0.25, r.z, 3.8, 0xffd23f);
          audio.boing();
          this.speak(r, 'yuju');
          break;
        }
      }
    }

    if (!r.item && r.roulette <= 0 && !r.finished) {
      const reach = this.gentle && r.humanSlot >= 0 ? 2.2 : 1.68;
      for (const box of this.track.items) {
        if (box.cooldown > 0) continue;
        if (Math.hypot(r.x - box.pos.x, r.z - box.pos.z) < reach) {
          box.cooldown = 4.5;
          r.roulette = 1.15;
          if (r.humanSlot >= 0) audio.grab();
          // Push sparkles outward/forward away from chase camera so screen never flashes/blinds!
          this.burstPickupSparkles(box.pos.x, box.pos.y, box.pos.z, Math.sin(r.yaw), Math.cos(r.yaw));
          break;
        }
      }
    }
  }

  private giveBoost(r: Racer, dur: number, power: number, big = false) {
    r.boostTime = Math.max(r.boostTime, dur);
    r.boostPower = Math.max(r.boostPower, power);
    r.squashV = Math.max(r.squashV, big ? 2.4 : 1.4);
    if (r.humanSlot === 0 || r.humanSlot === 1) {
      this.sound?.turboBoost(big);
      if (big) this.onBoostPunch(r.humanSlot, 0.8);
    }
  }

  private hitRacer(r: Racer, heavy = false) {
    if (r.starTime > 0 || r.spinTime > 0 || r.finished) return;
    if (this.gentle) {
      // A brief wobble keeps the wheel responsive and blocks repeated hits.
      r.spinTime = 0.8;
      r.speed *= heavy ? 0.72 : 0.82;
      this.speak(r, 'ay');
      return;
    }
    r.spinTime = heavy ? 1.25 : 0.95;
    r.speed *= 0.45;
    r.vy = Math.max(r.vy, 3.8);
    r.grounded = false;
    r.squashV = -2.8;
    this.speak(r, 'ay');
  }

  private activateItem(r: Racer, item: ItemId) {
    if (item === 'boost') {
      this.giveBoost(r, 1.5, 11.8, true);
      this.speak(r, 'yuju');
      if (r.humanSlot === 0 || r.humanSlot === 1) this.onCallout(r.humanSlot, 'turbo');
    } else if (item === 'star') {
      r.starTime = 5.6;
      r.squashV = 2.8;
      this.spawnRing(r.x, r.y + 0.35, r.z, 5.0, 0xffe44d);
      audio.chime();
      this.speak(r, 'yuju');
      if (r.humanSlot === 0 || r.humanSlot === 1) this.onBoostPunch(r.humanSlot, 0.9);
    } else if (item === 'banana') {
      const s = ((r.trackS - 2.6) % this.track.length + this.track.length) % this.track.length;
      const ref = this.track.sampleAt(s);
      const bx = ref.p.x + ref.right.x * r.trackLat;
      const bz = ref.p.z + ref.right.z * r.trackLat;
      const m = kPart('bananaPeel');
      m.scale.setScalar(2.6);
      m.position.set(bx, ref.p.y + 0.12, bz);
      this.root.add(m);
      this.hazards.push({ kind: 'banana', owner: r.index, s, lat: r.trackLat, x: bx, y: ref.p.y + 0.12, z: bz, speed: 0, life: 26, mesh: m });
      if (r.humanSlot >= 0) audio.drop();
    } else if (item === 'shell') {
      const s = (r.trackS + 2.4) % this.track.length;
      const ref = this.track.sampleAt(s);
      const sx = ref.p.x + ref.right.x * r.trackLat;
      const sz = ref.p.z + ref.right.z * r.trackLat;
      const m = kPart('balloonWater');
      m.scale.setScalar(2.5);
      m.position.set(sx, ref.p.y + 0.55, sz);
      this.root.add(m);
      this.hazards.push({ kind: 'shell', owner: r.index, s, lat: r.trackLat, x: sx, y: ref.p.y + 0.55, z: sz, speed: Math.max(36, r.speed + 18), life: 6.5, mesh: m });
      if (r.humanSlot >= 0) audio.whoosh();
    } else if (item === 'cream') {
      audio.smash(true);
      this.speak(r, 'hoho');
      for (const o of this.racers) {
        if (o === r || o.finished || o.starTime > 0) continue;
        if (o.place < r.place || r.place === 1) {
          o.creamTime = this.gentle ? 0.8 : 2.8;
          if (o.humanSlot < 0) o.speed *= 0.72;
          this.spawnPuff(o.x, o.y + 1.4, o.z, rand(-1, 1), 2.5, rand(-1, 1), 0xfff8eb, 0.5, 1.3);
        }
      }
    } else if (item === 'hola') {
      audio.boom();
      this.speak(r, 'mega');
      this.spawnRing(r.x, r.y + 0.4, r.z, 13.5, 0xeebf45);
      this.giveBoost(r, 1.0, 9.2, true);
      if (r.humanSlot === 0 || r.humanSlot === 1) this.onBoostPunch(r.humanSlot, 1.0);
      for (const o of this.racers) {
        if (o === r || o.finished) continue;
        const d = Math.hypot(o.x - r.x, o.z - r.z);
        if (d < 13.5) this.hitRacer(o, true);
      }
    }
  }

  private collideRacers() {
    for (let i = 0; i < this.racers.length; i++) {
      for (let j = i + 1; j < this.racers.length; j++) {
        const a = this.racers[i], b = this.racers[j];
        const dx = b.x - a.x, dz = b.z - a.z;
        const d = Math.hypot(dx, dz);
        const minDist = 1.55;
        if (d > 0.001 && d < minDist) {
          const push = (minDist - d) * 0.5;
          const nx = dx / d, nz = dz / d;
          a.x -= nx * push; a.z -= nz * push;
          b.x += nx * push; b.z += nz * push;
          if (a.starTime > 0 && b.starTime <= 0) this.hitRacer(b, true);
          else if (b.starTime > 0 && a.starTime <= 0) this.hitRacer(a, true);
          else if (a.humanSlot >= 0 || b.humanSlot >= 0) {
            this.sound?.wallBoing();
          }
        }
      }
    }
  }

  private stepHazards() {
    for (let i = this.hazards.length - 1; i >= 0; i--) {
      const h = this.hazards[i];
      h.life -= STEP;
      if (h.life <= 0) {
        this.root.remove(h.mesh);
        this.hazards.splice(i, 1);
        continue;
      }
      if (h.kind === 'shell') {
        h.s = (h.s + h.speed * STEP) % this.track.length;
        let targetLat = h.lat;
        let bestAhead = 28;
        for (const r of this.racers) {
          if (r.index === h.owner || r.finished) continue;
          const d = this.aheadDist(h.s, r.trackS);
          if (d > 0.5 && d < bestAhead) { bestAhead = d; targetLat = r.trackLat; }
        }
        h.lat = damp(h.lat, targetLat, 4.2, STEP);
        const ref = this.track.sampleAt(h.s);
        h.x = ref.p.x + ref.right.x * h.lat;
        h.y = ref.p.y + 0.55;
        h.z = ref.p.z + ref.right.z * h.lat;
        h.mesh.position.set(h.x, h.y, h.z);
        h.mesh.rotation.x += STEP * 10;
      } else {
        h.mesh.rotation.y += STEP * 1.4;
      }

      let popped = false;
      for (const r of this.racers) {
        if (h.kind === 'shell' && r.index === h.owner && h.life > 6.1) continue;
        if (h.kind === 'banana' && r.index === h.owner && h.life > 25.2) continue;
        if (Math.hypot(r.x - h.x, r.z - h.z) < 1.35 && Math.abs(r.y - h.y) < 1.6) {
          if (h.kind === 'banana') audio.slide();
          else audio.splash(0.8);
          this.hitRacer(r, h.kind === 'shell');
          for (let k = 0; k < 10; k++) {
            this.spawnSpark(h.x, h.y + 0.3, h.z, rand(-3.4, 3.4), rand(2, 5.2), rand(-3.4, 3.4), h.kind === 'banana' ? 0xf4c645 : 0x56cfe1, 0.42, 12, 1.0);
          }
          popped = true;
          break;
        }
      }
      if (popped) {
        this.root.remove(h.mesh);
        this.hazards.splice(i, 1);
      }
    }
  }

  private updateStandings() {
    const sorted = [...this.racers].sort((a, b) => {
      if (a.finished && b.finished) return a.finishTime - b.finishTime;
      if (a.finished) return -1;
      if (b.finished) return 1;
      return b.progress - a.progress;
    });
    sorted.forEach((r, idx) => {
      r.prevPlace = r.place;
      r.place = idx + 1;
      if (this.raceTime > 1.2 && r.place < r.prevPlace && (r.humanSlot === 0 || r.humanSlot === 1)) {
        this.onOvertake(r.humanSlot);
      }
    });
  }

  private checkRaceEnd() {
    const humans = this.racers.filter(r => r.humanSlot >= 0);
    if (humans.length && humans.every(h => h.finished) && this.phase === 'race') {
      const still = this.racers.filter(r => !r.finished).sort((a, b) => b.progress - a.progress);
      still.forEach((r, idx) => {
        r.finished = true;
        r.finishTime = this.raceTime + 1 + idx * 0.8;
      });
      this.updateStandings();
      if (this.cupMode) {
        for (const r of this.racers) {
          const di = DRIVERS.indexOf(r.driver);
          this.cupScores[di] += CUP_POINTS[r.place - 1] ?? 2;
        }
      }
      this.phase = 'finish';
      this.onFinishRace();
    }
  }

  private spawnSpark(x: number, y: number, z: number, vx: number, vy: number, vz: number, color: number, life: number, grav = 12, baseScale = 1.0) {
    if (this.sparks.length > 160) return;
    const mat = new THREE.MeshBasicMaterial({ color });
    const mesh = new THREE.Mesh(SPARK_GEO, mat);
    mesh.position.set(x, y, z);
    mesh.scale.setScalar(baseScale);
    this.root.add(mesh);
    this.sparks.push({ mesh, vx, vy, vz, life, maxLife: life, grav, baseScale, isPuff: false });
  }

  private spawnPuff(x: number, y: number, z: number, vx: number, vy: number, vz: number, color: number, life: number, baseScale = 1.0) {
    if (this.sparks.length > 160) return;
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.62 });
    const mesh = new THREE.Mesh(PUFF_GEO, mat);
    mesh.position.set(x, y, z);
    mesh.scale.setScalar(baseScale * 0.6);
    this.root.add(mesh);
    this.sparks.push({ mesh, vx, vy, vz, life, maxLife: life, grav: -0.8, baseScale, isPuff: true });
  }

  private spawnRing(x: number, y: number, z: number, maxRadius: number, color: number) {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(RING_GEO, mat);
    mesh.position.set(x, y, z);
    this.root.add(mesh);
    this.rings.push({ mesh, age: 0, maxAge: 0.6, maxRadius });
  }

  private spawnSkid(x: number, y: number, z: number, yaw: number, color: number) {
    if (this.skids.length > 96) {
      const old = this.skids.shift()!;
      this.root.remove(old.mesh);
      (old.mesh.material as THREE.Material).dispose();
    }
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
    const mesh = new THREE.Mesh(SKID_GEO, mat);
    mesh.position.set(x, y, z);
    mesh.rotation.y = yaw;
    this.root.add(mesh);
    this.skids.push({ mesh, life: 1.4, maxLife: 1.4 });
  }

  /** Outward-forward gift box sparkle burst that never blinds the chase camera lens! */
  private burstPickupSparkles(x: number, y: number, z: number, fwdX: number, fwdZ: number) {
    const cols = [0xec5ea6, 0x35e6c8, 0xffe066, 0x6ea8fe, 0xffffff];
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const ox = Math.cos(ang) * 3.8 + fwdX * 2.2;
      const oz = Math.sin(ang) * 3.8 + fwdZ * 2.2;
      this.spawnSpark(
        x + fwdX * 0.8 + Math.cos(ang) * 0.35,
        y + 0.1,
        z + fwdZ * 0.8 + Math.sin(ang) * 0.35,
        ox, rand(2.2, 4.2), oz,
        cols[i % cols.length], 0.42, 10, 0.85
      );
    }
  }

  burstConfetti(x: number, y: number, z: number, n: number) {
    const cols = [0xec5ea6, 0x35b5ab, 0xeebf45, 0xf08f35, 0x6ea8fe, 0xffffff];
    for (let i = 0; i < n; i++) {
      this.spawnSpark(
        x + rand(-1, 1), y + rand(-0.3, 0.6), z + rand(-1, 1),
        rand(-4, 4), rand(3.5, 8.5), rand(-4, 4),
        cols[i % cols.length], rand(0.9, 1.6), 9, 1.35
      );
    }
  }

  private updateFx(dt: number) {
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        this.root.remove(s.mesh);
        (s.mesh.material as THREE.Material).dispose();
        this.sparks.splice(i, 1);
        continue;
      }
      s.vy -= s.grav * dt;
      s.mesh.position.x += s.vx * dt;
      s.mesh.position.y += s.vy * dt;
      s.mesh.position.z += s.vz * dt;
      const u = clamp(s.life / s.maxLife, 0.05, 1);
      if (s.isPuff) {
        s.mesh.scale.setScalar(s.baseScale * (1.4 - u * 0.8));
        (s.mesh.material as THREE.MeshBasicMaterial).opacity = u * 0.56;
      } else {
        s.mesh.rotation.x += dt * 7;
        s.mesh.rotation.y += dt * 5;
        s.mesh.scale.setScalar(s.baseScale * u);
      }
    }
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.age += dt;
      const u = r.age / r.maxAge;
      if (u >= 1) {
        this.root.remove(r.mesh);
        (r.mesh.material as THREE.Material).dispose();
        this.rings.splice(i, 1);
        continue;
      }
      r.mesh.scale.setScalar(0.5 + u * r.maxRadius);
      (r.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - u) * 0.85;
    }
    for (let i = this.skids.length - 1; i >= 0; i--) {
      const sk = this.skids[i];
      sk.life -= dt;
      if (sk.life <= 0) {
        this.root.remove(sk.mesh);
        (sk.mesh.material as THREE.Material).dispose();
        this.skids.splice(i, 1);
        continue;
      }
      (sk.mesh.material as THREE.MeshBasicMaterial).opacity = (sk.life / sk.maxLife) * 0.45;
    }
  }

  /** Interpolate physics poses between previous and current 60Hz ticks for silky 60/120Hz rendering! */
  interpolate(alpha: number) {
    const a = clamp(alpha, 0, 1);
    for (const r of this.racers) {
      if (this.phase === 'lobby' || this.phase === 'podium') {
        r.visX = r.x;
        r.visY = r.y;
        r.visZ = r.z;
        r.visYaw = r.yaw;
        continue;
      }

      r.visX = r.prevX + (r.x - r.prevX) * a;
      r.visY = r.prevY + (r.y - r.prevY) * a;
      r.visZ = r.prevZ + (r.z - r.prevZ) * a;
      r.visYaw = r.prevYaw + angDiff(r.prevYaw, r.yaw) * a;
      const visPitch = r.prevPitch + (r.curPitch - r.prevPitch) * a;
      const visBank = r.prevBank + (r.curBank - r.prevBank) * a;
      const visRoll = r.prevWheelRoll + (r.wheelRoll - r.prevWheelRoll) * a;

      r.mesh.root.position.set(r.visX, r.visY, r.visZ);
      const spinVisual = this.gentle
        ? 0.32 * r.spinTime * Math.sin(r.spinTime * Math.PI * 2.5)
        : r.spinTime * 11;
      const driftVisual = r.driftDir * 0.24;
      r.mesh.root.rotation.set(visPitch, r.visYaw + driftVisual + spinVisual, visBank, 'YXZ');

      // Dynamic squash/stretch + steering roll + acceleration squat!
      const sy = r.squashY;
      const sxz = 1 / Math.sqrt(Math.max(0.7, sy));
      r.mesh.tilt.scale.set(sxz, sy, sxz);
      r.mesh.tilt.rotation.z = -r.steer * 0.14;
      r.mesh.tilt.rotation.x = r.accelTilt;
      r.mesh.tilt.position.y = 0;

      // Expressive driver lean into corners!
      r.mesh.rig.root.rotation.z = -r.steer * 0.16;

      // Ground contact shadow oval glued cleanly to road surface below kart!
      const height = Math.max(0, r.visY - r.groundY);
      const shScale = clamp(1 - height * 0.08, 0.45, 1.0);
      r.mesh.shadowBlob.position.set(r.visX, r.groundY + 0.075, r.visZ);
      r.mesh.shadowBlob.rotation.set(visPitch, r.visYaw, visBank, 'YXZ');
      r.mesh.shadowBlob.scale.setScalar(shScale);
      (r.mesh.shadowBlob.material as THREE.MeshBasicMaterial).opacity = clamp(0.92 - height * 0.1, 0.2, 0.92);

      for (const w of r.mesh.wheels) w.rotation.x = visRoll;
      for (const fw of r.mesh.frontWheels) fw.rotation.y = clamp(r.steer * 0.45, -0.45, 0.45);
      if (r.mesh.propeller) r.mesh.propeller.rotation.z = this.time * (14 + Math.abs(r.speed) * 1.4);

      r.mesh.flame.visible = r.boostTime > 0 || r.starTime > 0;
      if (r.mesh.flame.visible) {
        const s = 0.85 + Math.sin(this.time * 42) * 0.22;
        r.mesh.flame.scale.set(s, s * 1.35, s);
      }
      r.mesh.shield.visible = r.starTime > 0;
      if (r.starTime > 0) {
        r.mesh.shield.rotation.y = this.time * 4.2;
        for (let gi = 0; gi < r.mesh.shield.children.length; gi++) {
          const ch = r.mesh.shield.children[gi] as THREE.Mesh;
          if (ch.name === 'aura') {
            (ch.material as THREE.MeshBasicMaterial).color.setHSL((this.time * 2.2) % 1, 0.95, 0.62);
          } else {
            ch.rotation.y = this.time * 5.0 + gi;
            ch.rotation.x = this.time * 3.5;
            ch.position.y = 0.05 + Math.sin(this.time * 5.5 + gi * 1.25) * 0.22;
          }
        }
      }
    }
  }

  frame(dt: number) {
    this.track.update(this.time, dt);
    if (this.phase === 'lobby' || this.phase === 'podium') {
      for (const r of this.racers) {
        r.mesh.rig.update(dt);
        if (r.mesh.propeller) r.mesh.propeller.rotation.z += dt * 10;
      }
    }
  }
}
