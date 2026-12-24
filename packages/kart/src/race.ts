import * as THREE from 'three';
import { audio } from '@kids/core/audio';
import type { Controls } from '@kids/core/input';
import { angDiff, clamp, damp, rand } from '@kids/core/model';
import { kPart } from './assets';
import { DRIVERS, KARTS, buildKartMesh, type DriverDef, type KartDef, type KartMesh } from './roster';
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

export const LAPS = 3;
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
  vy: number;
  yaw: number;
  speed: number;
  steer: number;
  wheelRoll: number;
  grounded: boolean;

  driftDir: -1 | 0 | 1;
  driftCharge: number;

  trackS: number;
  trackLat: number;
  trackIdx: number;
  lap: number;
  checkpoint: number;
  progress: number;
  place: number;
  finished: boolean;
  finishTime: number;

  wrongWay: boolean;
  wrongTimer: number;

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
}

interface RingFx {
  mesh: THREE.Mesh;
  age: number;
  maxAge: number;
  maxRadius: number;
}

const STEP = 1 / 60;
const SPARK_GEO = new THREE.BoxGeometry(0.22, 0.22, 0.22);
const RING_GEO = new THREE.RingGeometry(0.75, 1.0, 28);
RING_GEO.rotateX(-Math.PI / 2);

export class RaceWorld {
  readonly scene = new THREE.Scene();
  readonly root = new THREE.Group();
  track: RaceTrack;
  racers: Racer[] = [];
  hazards: Hazard[] = [];
  private sparks: Spark[] = [];
  private rings: RingFx[] = [];

  phase: 'lobby' | 'countdown' | 'race' | 'finish' | 'podium' = 'lobby';
  time = 0;
  raceTime = 0;
  countdown = 3.2;
  private lastBeep = 4;

  cupMode = false;
  stageIdx = 0;
  cupStage = 0;
  cupScores: number[] = [0, 0, 0, 0];

  onFinishRace: () => void = () => {};
  onFinalLap: (slot: 0 | 1) => void = () => {};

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
    this.countdown = 3.2;
    this.lastBeep = 4;
    this.phase = startCountdown ? 'countdown' : 'lobby';

    // Starting grid just behind the start line in staggered 2x2 formation
    const gridSlots: [number, number][] = [
      [-4.2, -2.2],
      [-5.6, 2.2],
      [-9.2, -2.2],
      [-10.6, 2.2]
    ];

    configs.forEach((cfg, i) => {
      const driver = DRIVERS[cfg.driverIdx];
      const kart = KARTS[cfg.kartIdx];
      const mesh = buildKartMesh(driver, kart);
      this.root.add(mesh.root);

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
        x, y, z, vy: 0,
        yaw: ref.yaw,
        speed: 0,
        steer: 0,
        wheelRoll: 0,
        grounded: true,
        driftDir: 0,
        driftCharge: 0,
        trackS: startS,
        trackLat: lat,
        trackIdx: ref.idx,
        lap: 1,
        checkpoint: 0,
        progress: sOff,
        place: i + 1,
        finished: false,
        finishTime: 0,
        wrongWay: false,
        wrongTimer: 0,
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
        aiSkill: 0.94 + i * 0.025
      };

      mesh.root.position.set(x, y, z);
      mesh.root.rotation.y = ref.yaw;
      this.racers.push(r);
    });

    // Prime all 4 family voices
    for (const d of DRIVERS) audio.rec.prime(d.id);
  }

  /** Arrange all 4 racers on a festive podium after finishing a Grand Prix cup. */
  setupPodium() {
    this.phase = 'podium';
    this.clearHazards();
    const order = [...this.racers].sort((a, b) => this.cupScores[b.driver.id === DRIVERS[0].id ? 0 : DRIVERS.indexOf(b.driver)] - this.cupScores[DRIVERS.indexOf(a.driver)]);
    const ref = this.track.sampleAt(12);
    const offsets: [number, number, number][] = [
      [0, 0.9, 0],     // 1st center elevated
      [-2.8, 0.45, -1], // 2nd left
      [2.8, 0.2, -1],   // 3rd right
      [5.2, 0, -2]      // 4th side
    ];
    order.forEach((r, idx) => {
      const [lat, h, fwd] = offsets[idx] ?? [0, 0, 0];
      r.x = ref.p.x + ref.right.x * lat + ref.tan.x * fwd;
      r.z = ref.p.z + ref.right.z * lat + ref.tan.z * fwd;
      r.y = ref.p.y + h;
      r.yaw = ref.yaw + Math.PI; // face the celebration camera
      r.speed = 0;
      r.mesh.root.position.set(r.x, r.y, r.z);
      r.mesh.root.rotation.set(0, r.yaw, 0);
      r.mesh.rig.anim = idx === 0 ? 'cheer' : idx < 3 ? 'wave' : 'clap';
      r.mesh.rig.mood = 'happy';
    });
    audio.raceMusic('tema', 0.5);
    audio.chime();
    this.burstConfetti(ref.p.x, ref.p.y + 4, ref.p.z, 60);
  }

  private clearHazards() {
    for (const h of this.hazards) this.root.remove(h.mesh);
    this.hazards = [];
  }

  private clearDynamic() {
    this.clearHazards();
    for (const r of this.racers) this.root.remove(r.mesh.root);
    this.racers = [];
    for (const s of this.sparks) this.root.remove(s.mesh);
    this.sparks = [];
    for (const r of this.rings) this.root.remove(r.mesh);
    this.rings = [];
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

  /** Step simulation at 60Hz. */
  fixed(controls: [Controls, Controls]) {
    this.time += STEP;

    if (this.phase === 'lobby' || this.phase === 'podium') {
      if (this.phase === 'podium' && Math.random() < 0.08 && this.racers[0]) {
        const p = this.racers[0];
        this.burstConfetti(p.x + rand(-4, 4), p.y + 4, p.z + rand(-4, 4), 6);
      }
      this.updateFx(STEP);
      return;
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
          // Rocket start bonus if holding jump/gas right on GO!
          for (const r of this.racers) {
            if (r.humanSlot === 0 || r.humanSlot === 1) {
              const c = controls[r.humanSlot];
              if (c.jump || c.ola) this.giveBoost(r, 0.9, 8);
            }
          }
        }
      }
      // Rev engines gently during countdown
      for (const r of this.racers) {
        r.mesh.rig.anim = 'drive';
        r.mesh.tilt.position.y = Math.sin(this.time * 28 + r.index) * 0.015;
      }
      this.updateFx(STEP);
      return;
    }

    this.raceTime += STEP;

    for (const r of this.racers) {
      this.stepRacer(r, r.humanSlot === 0 || r.humanSlot === 1 ? controls[r.humanSlot] : null);
    }
    this.collideRacers();
    this.stepHazards();
    this.updateStandings();
    this.updateFx(STEP);
  }

  private stepRacer(r: Racer, c: Controls | null) {
    // Decrement timers
    r.boostTime = Math.max(0, r.boostTime - STEP);
    r.starTime = Math.max(0, r.starTime - STEP);
    r.spinTime = Math.max(0, r.spinTime - STEP);
    r.creamTime = Math.max(0, r.creamTime - STEP);
    r.bannerTime = Math.max(0, r.bannerTime - STEP);
    r.honkCd = Math.max(0, r.honkCd - STEP);
    r.voiceCd = Math.max(0, r.voiceCd - STEP);
    r.rampCd = Math.max(0, r.rampCd - STEP);
    r.padCd = Math.max(0, r.padCd - STEP);

    // Roulette item reveal
    if (r.roulette > 0) {
      r.roulette = Math.max(0, r.roulette - STEP);
      r.rouletteIcon = ITEM_ICON[ALL_ITEMS[Math.floor(this.time * 16 + r.index) % ALL_ITEMS.length]];
      if (r.roulette === 0) {
        r.item = rollItem(r.place);
        r.rouletteIcon = ITEM_ICON[r.item];
        if (r.humanSlot >= 0) audio.chime();
      }
    }

    // Decide input: human or AI (finished humans switch to victory AI cruise!)
    let steerIn = 0;
    let gasIn = 0;
    let brakeIn = false;
    let hopHeld = false;
    let hopHit = false;
    let useItem = false;

    const proj = this.track.project(r.x, r.z, r.trackIdx);
    r.trackIdx = proj.idx;
    r.trackLat = proj.lat;

    if (c && !r.finished) {
      steerIn = -clamp(c.x, -1, 1); // Three.js +Y yaw: left stick (-x) turns yaw positive (left)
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

    // Use item or honk!
    if (useItem && r.spinTime <= 0 && !r.finished) {
      if (r.item && r.roulette <= 0) {
        this.activateItem(r, r.item);
        r.item = null;
      } else if (r.humanSlot >= 0 && r.honkCd <= 0) {
        r.honkCd = 0.65;
        audio.honk(1.35 + r.index * 0.08, 0.7);
        this.speak(r, 'ola');
      }
    }

    // Vehicle stats tuning (kid-friendly pace, brisk and exciting!)
    const baseTop = 21.5 + r.kart.stats.speed * 1.15;
    const baseTurn = 2.05 + r.kart.stats.turn * 0.19;
    const baseBoost = 1.0 + r.kart.stats.boost * 0.07;

    // Gentle rubber-banding for AI so races stay close and fun for kids
    let aiPace = 1.0;
    if (r.humanSlot < 0) {
      const leadHuman = this.racers.filter(q => q.humanSlot >= 0).reduce((m, q) => Math.max(m, q.progress), -1e9);
      if (leadHuman > -1e8) {
        const diff = r.progress - leadHuman;
        if (diff > 20) aiPace = clamp(1 - (diff - 20) * 0.006, 0.84, 1);
        else if (diff < -18) aiPace = clamp(1 + (-18 - diff) * 0.0045, 1, 1.09);
      }
      aiPace *= r.aiSkill;
    }

    // Offroad drag (Star ignores offroad!)
    const offroad = Math.abs(proj.lat) > this.stage.halfWidth + 0.35;
    const offMult = offroad && r.starTime <= 0 ? this.stage.offroadDrag : 1.0;
    const starBonus = r.starTime > 0 ? 7.5 : 0;
    const boostBonus = r.boostTime > 0 ? r.boostPower * baseBoost : 0;
    const maxSpeed = (baseTop * aiPace * offMult) + starBonus + boostBonus;

    // Spinout handling
    if (r.spinTime > 0) {
      r.speed = damp(r.speed, 4.5, 4.5, STEP);
      r.driftDir = 0;
      r.driftCharge = 0;
    } else {
      // Hop & Drift
      if (hopHit && r.grounded && r.speed > 7) {
        r.vy = 4.6;
        r.grounded = false;
        audio.jump();
        if (Math.abs(steerIn) > 0.25) {
          r.driftDir = steerIn > 0 ? 1 : -1;
          r.driftCharge = 0;
        }
      }
      if (r.driftDir !== 0) {
        if (!hopHeld || r.speed < 6.5) {
          if (r.driftCharge > 0.55) {
            const lvl = r.driftCharge > 1.15 ? 2 : 1;
            this.giveBoost(r, lvl === 2 ? 1.15 : 0.7, lvl === 2 ? 10.5 : 7.5);
            if (r.humanSlot >= 0) this.speak(r, 'yuju');
          }
          r.driftDir = 0;
          r.driftCharge = 0;
        } else {
          r.driftCharge += STEP * (0.85 + Math.abs(steerIn) * 0.55);
          if (r.grounded && Math.random() < 0.6) {
            const col = r.driftCharge > 1.15 ? 0xff922b : r.driftCharge > 0.55 ? 0x3bc9db : 0xffffff;
            this.spawnSpark(
              r.x - Math.sin(r.yaw) * 0.9 + rand(-0.35, 0.35),
              r.y + 0.16,
              r.z - Math.cos(r.yaw) * 0.9 + rand(-0.35, 0.35),
              rand(-1.8, 1.8), rand(1.4, 3.0), rand(-1.8, 1.8), col, 0.32
            );
          }
        }
      }

      // Gentle stay-on-track assist for human players with auto-gas ON
      if (c && r.autoGas && !r.finished) {
        const edge = this.stage.halfWidth * 0.82;
        if (Math.abs(proj.lat) > edge) {
          const toCenter = -Math.sign(proj.lat);
          const headingErr = angDiff(r.yaw, proj.yaw);
          const nudge = clamp(headingErr * 0.55 + toCenter * 0.65, -0.75, 0.75);
          const blend = clamp((Math.abs(proj.lat) - edge) / (this.stage.wallMargin + 1.2), 0, 0.75);
          steerIn = steerIn * (1 - blend * 0.45) + nudge * blend;
        }
      }

      // Smooth steering
      const grip = this.stage.grip;
      const targetSteer = r.driftDir !== 0
        ? r.driftDir * 0.85 + steerIn * 0.45
        : steerIn;
      r.steer = damp(r.steer, targetSteer, 8 * grip + 2, STEP);

      // Acceleration / braking
      if (brakeIn) {
        if (r.speed > 0.5) r.speed = damp(r.speed, 0, 5.5, STEP);
        else r.speed = damp(r.speed, -6.5, 4.0, STEP);
      } else if (gasIn > 0) {
        const accel = (r.boostTime > 0 || r.starTime > 0) ? 6.5 : 2.35;
        r.speed = damp(r.speed, maxSpeed * gasIn, accel, STEP);
      } else {
        r.speed = damp(r.speed, 0, 1.5, STEP);
      }

      const speedTurn = clamp(Math.abs(r.speed) / 7.5, 0.28, 1.0);
      const revSign = r.speed < -0.2 ? -1 : 1;
      r.yaw += r.steer * baseTurn * speedTurn * revSign * STEP;
    }

    // Move horizontally
    const slipAngle = r.driftDir * 0.22;
    const moveYaw = r.yaw - slipAngle;
    r.x += Math.sin(moveYaw) * r.speed * STEP;
    r.z += Math.cos(moveYaw) * r.speed * STEP;

    // Re-project for height, soft track barriers, and lap progression
    const after = this.track.project(r.x, r.z, r.trackIdx);
    const maxLat = this.stage.halfWidth + this.stage.wallMargin;
    if (Math.abs(after.lat) > maxLat) {
      const clampedLat = Math.sign(after.lat) * maxLat;
      r.x = after.center.x + after.right.x * clampedLat;
      r.z = after.center.z + after.right.z * clampedLat;
      // Gently align heading along track so karts glide along barriers instead of sticking
      const diff = angDiff(r.yaw, after.yaw);
      r.yaw += diff * 0.14;
      r.speed *= 0.96;
      r.trackLat = clampedLat;
    } else {
      r.trackLat = after.lat;
    }

    // Vertical physics (ramps & hops)
    const groundY = after.y;
    r.vy -= 26 * STEP;
    r.y += r.vy * STEP;
    if (r.y <= groundY) {
      if (!r.grounded && r.vy < -6.5) {
        // Juicy landing mini-pop after a big ramp jump!
        this.giveBoost(r, 0.45, 5.5);
        for (let k = 0; k < 6; k++) {
          this.spawnSpark(r.x + rand(-0.6, 0.6), groundY + 0.15, r.z + rand(-0.6, 0.6), rand(-2, 2), rand(1, 2.5), rand(-2, 2), 0xfffaf0, 0.35);
        }
      }
      r.y = groundY;
      r.vy = 0;
      r.grounded = true;
    } else {
      r.grounded = false;
    }

    // Track features: Boost pads, Jump ramps, Gift item boxes
    this.checkTrackFeatures(r, after.s, r.trackLat);

    // Checkpoint & Lap tracking (4 quarter-track gates prevent cheating or false laps)
    const u = after.s / this.track.length;
    if (r.checkpoint === 0 && u > 0.2 && u < 0.45) r.checkpoint = 1;
    else if (r.checkpoint === 1 && u > 0.45 && u < 0.72) r.checkpoint = 2;
    else if (r.checkpoint === 2 && u > 0.72) r.checkpoint = 3;
    else if (r.checkpoint === 3 && u < 0.18) {
      r.checkpoint = 0;
      if (!r.finished) {
        if (r.lap >= LAPS) {
          r.finished = true;
          r.finishTime = this.raceTime;
          r.mesh.rig.anim = 'cheer';
          if (r.humanSlot >= 0) {
            audio.chime();
            this.speak(r, 'bien');
            this.burstConfetti(r.x, r.y + 2, r.z, 32);
          }
          this.checkRaceEnd();
        } else {
          r.lap++;
          if (r.humanSlot === 0 || r.humanSlot === 1) {
            audio.chime();
            if (r.lap === LAPS) {
              this.onFinalLap(r.humanSlot);
              this.speak(r, 'yuju');
            }
          }
        }
      }
    }

    // Wrong way check
    const headDiff = Math.abs(angDiff(r.yaw, after.yaw));
    if (headDiff > 2.05 && r.speed > 2 && !r.finished) {
      r.wrongTimer += STEP;
      r.wrongWay = r.wrongTimer > 0.65;
    } else {
      r.wrongTimer = 0;
      r.wrongWay = false;
    }

    // Monotonic race progress for real-time 1st/2nd/3rd/4th ranking
    r.trackS = after.s;
    r.trackIdx = after.idx;
    const lapFrac = r.checkpoint === 0 && u > 0.85 ? u - 1 : u;
    r.progress = (r.lap - 1 + lapFrac) * this.track.length;

    // Offroad dust & boost exhaust sparks
    if (offroad && r.grounded && r.speed > 7 && Math.random() < 0.25) {
      this.spawnSpark(r.x + rand(-0.4, 0.4), r.y + 0.15, r.z + rand(-0.4, 0.4), rand(-1, 1), rand(0.8, 1.8), rand(-1, 1), this.stage.ground, 0.4);
    }
    if ((r.boostTime > 0 || r.starTime > 0) && Math.random() < 0.5) {
      const col = r.starTime > 0 ? [0xff595e, 0xffca3a, 0x8ac926, 0x1982c4, 0xec5ea6][Math.floor(Math.random() * 5)] : 0xffb703;
      this.spawnSpark(r.x - Math.sin(r.yaw) * 1.1, r.y + 0.35, r.z - Math.cos(r.yaw) * 1.1, rand(-1.2, 1.2), rand(0.8, 2), rand(-1.2, 1.2), col, 0.3);
    }

    // Update 3D kart visuals
    r.wheelRoll += (r.speed * STEP) / Math.max(0.14, r.mesh.wr);
    r.mesh.root.position.set(r.x, r.y, r.z);
    const spinVisual = r.spinTime > 0 ? r.spinTime * 11 : 0;
    const driftVisual = r.driftDir * 0.24;
    r.mesh.root.rotation.set(-clamp(after.slope * 0.65, -0.45, 0.45), r.yaw + driftVisual + spinVisual, -after.bank * 0.85, 'YXZ');
    r.mesh.tilt.rotation.z = damp(r.mesh.tilt.rotation.z, -r.steer * 0.14, 10, STEP);
    r.mesh.tilt.position.y = r.grounded ? Math.sin(this.time * 24 + r.index) * Math.min(0.025, Math.abs(r.speed) * 0.001) : 0;

    for (const w of r.mesh.wheels) w.rotation.x = r.wheelRoll;
    for (const fw of r.mesh.frontWheels) fw.rotation.y = clamp(r.steer * 0.45, -0.45, 0.45);
    if (r.mesh.propeller) r.mesh.propeller.rotation.z += (12 + Math.abs(r.speed) * 1.4) * STEP;

    r.mesh.flame.visible = r.boostTime > 0 || r.starTime > 0;
    if (r.mesh.flame.visible) {
      const s = 0.8 + Math.sin(this.time * 40) * 0.25;
      r.mesh.flame.scale.set(s, s * 1.25, s);
    }
    r.mesh.shield.visible = r.starTime > 0;
    if (r.starTime > 0) {
      r.mesh.shield.rotation.y += STEP * 4;
      (r.mesh.shield.material as THREE.MeshBasicMaterial).color.setHSL((this.time * 2.4) % 1, 0.9, 0.6);
    }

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
    r.mesh.rig.update(STEP);
  }

  private computeAI(r: Racer, proj: ReturnType<RaceTrack['project']>) {
    r.aiLaneTimer -= STEP;
    if (r.aiLaneTimer <= 0) {
      r.aiLaneTimer = rand(1.8, 4.2);
      r.aiLane = rand(-this.stage.halfWidth * 0.52, this.stage.halfWidth * 0.52);
    }

    // Steer toward nearby gift box if empty, or boost pad
    let targetLat = r.aiLane;
    if (!r.item && r.roulette <= 0) {
      const box = this.track.items.find(b => b.cooldown <= 0 && this.aheadDist(proj.s, b.s) > 2 && this.aheadDist(proj.s, b.s) < 22);
      if (box) targetLat = box.lat;
    }
    // Dodge banana peels ahead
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
    // Boost pads
    if (r.padCd <= 0 && r.grounded) {
      for (const b of this.track.boosts) {
        if (Math.abs(this.wrapDiff(s, b.s)) < b.len * 0.5 && Math.abs(lat - b.lat) < b.w * 0.55) {
          r.padCd = 0.75;
          this.giveBoost(r, 1.05, 9.5);
          break;
        }
      }
    }

    // Jump ramps
    if (r.rampCd <= 0 && r.grounded && r.speed > 8) {
      for (const rm of this.track.ramps) {
        if (Math.abs(this.wrapDiff(s, rm.s)) < rm.len * 0.45 && Math.abs(lat - rm.lat) < rm.w * 0.55) {
          r.rampCd = 1.1;
          r.vy = rm.power;
          r.grounded = false;
          audio.boing();
          this.speak(r, 'yuju');
          break;
        }
      }
    }

    // Gift item boxes
    if (!r.item && r.roulette <= 0 && !r.finished) {
      for (const box of this.track.items) {
        if (box.cooldown > 0) continue;
        if (Math.hypot(r.x - box.pos.x, r.z - box.pos.z) < 1.65) {
          box.cooldown = 4.5;
          r.roulette = 1.15;
          if (r.humanSlot >= 0) audio.grab();
          this.burstConfetti(box.pos.x, box.pos.y, box.pos.z, 10);
          break;
        }
      }
    }
  }

  private giveBoost(r: Racer, dur: number, power: number) {
    r.boostTime = Math.max(r.boostTime, dur);
    r.boostPower = Math.max(r.boostPower, power);
    if (r.humanSlot >= 0) audio.whoosh();
  }

  private hitRacer(r: Racer, heavy = false) {
    if (r.starTime > 0 || r.spinTime > 0 || r.finished) return;
    r.spinTime = heavy ? 1.25 : 0.95;
    r.speed *= 0.42;
    r.vy = Math.max(r.vy, 3.6);
    r.grounded = false;
    this.speak(r, 'ay');
  }

  private activateItem(r: Racer, item: ItemId) {
    if (item === 'boost') {
      this.giveBoost(r, 1.45, 11.5);
      this.speak(r, 'yuju');
    } else if (item === 'star') {
      r.starTime = 5.5;
      audio.chime();
      this.speak(r, 'yuju');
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
          o.creamTime = 2.8;
          if (o.humanSlot < 0) o.speed *= 0.72;
          this.spawnSpark(o.x, o.y + 1.4, o.z, rand(-1, 1), 2.5, rand(-1, 1), 0xfff8eb, 0.5);
        }
      }
    } else if (item === 'hola') {
      audio.boom();
      this.speak(r, 'mega');
      this.spawnRing(r.x, r.y + 0.4, r.z, 13.5, 0xeebf45);
      this.giveBoost(r, 0.9, 8.5);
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
          else if (a.humanSlot >= 0 || b.humanSlot >= 0) audio.impact('soft', 3.5);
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
        // Mild homing toward closest target ahead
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

      // Hit check against racers
      let popped = false;
      for (const r of this.racers) {
        if (h.kind === 'shell' && r.index === h.owner && h.life > 6.1) continue;
        if (h.kind === 'banana' && r.index === h.owner && h.life > 25.2) continue;
        if (Math.hypot(r.x - h.x, r.z - h.z) < 1.35 && Math.abs(r.y - h.y) < 1.6) {
          if (h.kind === 'banana') audio.slide();
          else audio.splash(0.8);
          this.hitRacer(r, h.kind === 'shell');
          for (let k = 0; k < 10; k++) {
            this.spawnSpark(h.x, h.y + 0.3, h.z, rand(-3, 3), rand(2, 5), rand(-3, 3), h.kind === 'banana' ? 0xf4c645 : 0x56cfe1, 0.45);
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
    sorted.forEach((r, idx) => { r.place = idx + 1; });
  }

  private checkRaceEnd() {
    const humans = this.racers.filter(r => r.humanSlot >= 0);
    if (humans.length && humans.every(h => h.finished) && this.phase === 'race') {
      // Assign final finish order to any AI still on track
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

  private spawnSpark(x: number, y: number, z: number, vx: number, vy: number, vz: number, color: number, life: number, grav = 12) {
    if (this.sparks.length > 140) return;
    const mat = new THREE.MeshBasicMaterial({ color });
    const mesh = new THREE.Mesh(SPARK_GEO, mat);
    mesh.position.set(x, y, z);
    this.root.add(mesh);
    this.sparks.push({ mesh, vx, vy, vz, life, maxLife: life, grav });
  }

  private spawnRing(x: number, y: number, z: number, maxRadius: number, color: number) {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(RING_GEO, mat);
    mesh.position.set(x, y, z);
    this.root.add(mesh);
    this.rings.push({ mesh, age: 0, maxAge: 0.65, maxRadius });
  }

  burstConfetti(x: number, y: number, z: number, n: number) {
    const cols = [0xec5ea6, 0x35b5ab, 0xeebf45, 0xf08f35, 0x6ea8fe, 0xffffff];
    for (let i = 0; i < n; i++) {
      this.spawnSpark(
        x + rand(-1, 1), y + rand(-0.3, 0.6), z + rand(-1, 1),
        rand(-4, 4), rand(3.5, 8.5), rand(-4, 4),
        cols[i % cols.length], rand(0.9, 1.6), 9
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
      s.mesh.rotation.x += dt * 7;
      s.mesh.rotation.y += dt * 5;
      s.mesh.scale.setScalar(clamp(s.life / s.maxLife, 0.05, 1));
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
