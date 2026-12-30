import * as THREE from 'three';
import type { Player } from '../actors/player';
import type { Ride } from '../actors/rides';
import { audio } from '../core/audio';
import type { Controls } from '../core/input';
import { angDiff, clamp, damp, pick, rand, smooth } from '../core/model';
import { STEP } from '../core/physics';
import { part } from '../world/assets';
import { AMPEL, BerlinVillage, MURAL_X, MURAL_Z, PFAND, STAGE, TOWER } from '../world/berlin';
import { BRIDGE, SPREE } from '../world/berlin_ziemia';
import { PICNIC } from '../world/map';
import type { Prop } from '../world/props';
import { heightAt } from '../world/terrain';
import type { Extra } from './extra';
import { fx } from './fx';
import type { Game } from './game';
import type { Use } from './toys';

const PFAND_OK = new Set(['pfandflasche', 'fizz', 'can', 'juice']);
const PAINT_TRAYS: [number, string][] = [
  [17.5, '#e64545'],
  [23.0, '#f08f35'],
  [29.0, '#f2c12e'],
  [35.0, '#35b5ab'],
  [41.0, '#3f7fb8'],
  [47.0, '#ec5ea6']
];
const PAINT_COLS = PAINT_TRAYS.map(t => t[1]);
const V = new THREE.Vector3();

/** Two-seater pedal-driven Spree swan boat that children can jump or grab straight into! */
export class SwanBoat {
  readonly mesh: THREE.Object3D;
  readonly seats: Ride[];
  x: number; z: number; yaw: number;
  vx = 0; vz = 0; speed = 0;
  private phase: number;
  private honkAt = -9;
  private paddleTime = 0;
  private wakeAt = 0;
  private inputs: [number, number][] = [[0, 0], [0, 0]];

  constructor(private g: Game, x: number, z: number, yaw: number, phase = 0) {
    this.x = x; this.z = z; this.yaw = yaw; this.phase = phase;
    this.mesh = part('swan_boat');
    this.mesh.rotation.order = 'YXZ';
    this.pose(0);
    g.scene.add(this.mesh);
    const self = this;
    const offsets: [number, number, number][] = [[-0.31, 0.48, -0.20], [0.31, 0.48, -0.20]];
    this.seats = offsets.map((off, idx) => {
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
          fx.say(p.rig.head, 0.6, '🦢✨', { life: 1.3 });
          self.inputs[idx] = [0, 0];
        },
        tick(p: Player, c: Controls) {
          self.inputs[idx] = [c.x, c.y];
          if (c.hit.ola && self.g.time - self.honkAt > 0.7) {
            self.honkAt = self.g.time;
            audio.quack();
            fx.say(p.rig.head, 0.65, '🦢🎶', { life: 1.1 });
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
          // Hop cleanly toward the nearest bank/jetty when close to shore, or up out of mid-river.
          if (self.z < SPREE.z0 + 2.6) return new THREE.Vector3(0, 4.8, -3.4);
          if (self.z > SPREE.z1 - 2.6) return new THREE.Vector3(0, 4.8, 3.4);
          return new THREE.Vector3(self.vx * 0.4, 4.6, self.vz * 0.4);
        }
      } as Ride;
    });
  }

  private drive() {
    const riders = this.seats.filter(s => s.who).length;
    let ix = 0, iy = 0;
    this.seats.forEach((s, i) => { if (s.who) { ix += this.inputs[i][0]; iy += this.inputs[i][1]; } });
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
      if (this.paddleTime >= 1.0) this.g.tasks.done('swan', V.set(this.x, SPREE.y + 0.6, this.z).clone());
    } else {
      this.vx = damp(this.vx, 0, 1.8, STEP);
      this.vz = damp(this.vz, 0, 1.8, STEP);
    }
    this.x += this.vx * STEP;
    this.z += this.vz * STEP;
    this.speed = Math.hypot(this.vx, this.vz);
    // Keep smoothly inside the Spree river channel and clear of the Oberbaumbrücke piers.
    this.z = clamp(this.z, SPREE.z0 + 1.15, SPREE.z1 - 1.15);
    this.x = clamp(this.x, -61, 61);
    const minX = BRIDGE.x - BRIDGE.hw - 1.45, maxX = BRIDGE.x + BRIDGE.hw + 1.45;
    if (this.x > minX && this.x < maxX) {
      this.x = this.x < BRIDGE.x ? minX : maxX;
      this.vx *= -0.2;
    }
    // Gentle foamy wake behind the swan stern
    if (this.speed > 0.8 && this.g.time > this.wakeAt) {
      this.wakeAt = this.g.time + 0.1;
      const sx = this.x - Math.sin(this.yaw) * 1.4, sz = this.z - Math.cos(this.yaw) * 1.4;
      fx.bit(sx + rand(-0.35, 0.35), SPREE.y + 0.04, sz + rand(-0.35, 0.35), rand(-0.4, 0.4), rand(0.25, 0.65), rand(-0.4, 0.4), 0xf4fcff, rand(0.06, 0.13), 0.7, 1.2);
      if (Math.random() < 0.25) audio.splash(0.08);
    }
  }

  fixed() {
    if (this.seats.every(s => !s.who)) {
      this.vx = damp(this.vx, 0, 2.2, STEP);
      this.vz = damp(this.vz, 0, 2.2, STEP);
      this.x = clamp(this.x + this.vx * STEP, -61, 61);
      this.z = clamp(this.z + this.vz * STEP, SPREE.z0 + 1.15, SPREE.z1 - 1.15);
      this.speed = Math.hypot(this.vx, this.vz);
    }
    this.pose(this.g.time);
    const offsets: [number, number, number][] = [[-0.31, 0.48, -0.20], [0.31, 0.48, -0.20]];
    const c = Math.cos(this.yaw), s = Math.sin(this.yaw);
    this.seats.forEach((seat, idx) => {
      if (seat.who) return;
      const off = offsets[idx];
      seat.at.x = this.x + off[0] * c + off[2] * s;
      seat.at.y = this.mesh.position.y + off[1];
      seat.at.z = this.z - off[0] * s + off[2] * c;
    });
  }

  private pose(t: number) {
    const bob = Math.sin(t * 2.2 + this.phase) * 0.035;
    this.mesh.position.set(this.x, SPREE.y - 0.14 + bob, this.z);
    this.mesh.rotation.y = this.yaw;
    this.mesh.rotation.x = -Math.min(0.07, this.speed * 0.01) + Math.sin(t * 1.7 + this.phase) * 0.018;
    this.mesh.rotation.z = Math.cos(t * 1.9 + this.phase) * 0.02;
  }
}

/** All Berlin-specific interactive activities:
 *  - Dancing Ampelmännchen crosswalk light (stops ALL road cars!)
 *  - 4 high-res (512x160) East Side Gallery paintable panels with 4 painting modes & 6 dip trays
 *  - Späti Pfand bottle-return machine
 *  - Fernsehturm spiral slide into a bouncy ball pit
 *  - Mauerpark karaoke stage
 *  - Friendly Tiergarten wild boar family
 *  - Three rideable 2-seater Spree swan boats
 *  - Cutaway metro glass skylight opacity sync
 */
export class BerlinPlay implements Extra {
  // ---- Ampelmännchen state
  private ampelGroup = new THREE.Group();
  private ampelCanvas: HTMLCanvasElement;
  private ampelTex: THREE.CanvasTexture;
  private greenFor = 0;
  private danceFor = 0;
  private danceCount = 0;

  // ---- Paintable mural panels
  private panels: { x: number; canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; tex: THREE.CanvasTexture; mat: THREE.MeshBasicMaterial; painted: number; done: boolean }[] = [];
  private muralsDone = 0;
  private brushColor = new Map<Player, string>();
  private prevStroke = new Map<Player, { idx: number; x: number; y: number }>();
  private lastScribble = -9;

  // ---- Pfand machine
  private pfandCount = 0;

  // ---- TV tower spiral slide ride
  private towerRide: Ride;
  private riding: { p: Player; t: number } | null = null;
  private beacon: THREE.Mesh;

  // ---- Karaoke
  private karaokeAt = -99;

  // ---- Friendly Tiergarten boar family
  private boars: { mesh: THREE.Object3D; x: number; z: number; yaw: number; tx: number; tz: number; run: number; phase: number; mom: boolean }[] = [];
  private boarTagged = false;

  // ---- Rideable 2-seater Spree swan boats
  readonly boats: SwanBoat[] = [];

  constructor(private g: Game) {
    const s = g.scene;

    // 1. Dancing Ampelmännchen screen attached to the crossing post housing
    this.ampelCanvas = document.createElement('canvas');
    this.ampelCanvas.width = 128; this.ampelCanvas.height = 192;
    this.ampelTex = new THREE.CanvasTexture(this.ampelCanvas);
    this.ampelTex.colorSpace = THREE.SRGBColorSpace;
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.76, 1.18),
      new THREE.MeshBasicMaterial({ map: this.ampelTex })
    );
    screen.position.set(0, 3.25, 0.39);
    this.ampelGroup.add(screen);
    this.ampelGroup.position.set(AMPEL.x, 0, AMPEL.z);
    s.add(this.ampelGroup);
    this.drawAmpel(false, false, 0);

    // 2. Four high-res (512x160) East Side Gallery paintable wall panels with pastel line-art templates
    MURAL_X.forEach((x, idx) => {
      const canvas = document.createElement('canvas');
      canvas.width = 512; canvas.height = 160;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#f8f3ea';
      ctx.fillRect(0, 0, 512, 160);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (idx === 0) {
        // Brandenburg Gate & Sun
        ctx.fillStyle = 'rgba(242, 193, 46, 0.25)';
        ctx.beginPath(); ctx.arc(92, 54, 30, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(63, 127, 184, 0.24)'; ctx.lineWidth = 6;
        ctx.strokeRect(18, 16, 476, 128);
        ctx.strokeStyle = 'rgba(130, 120, 108, 0.28)'; ctx.lineWidth = 6;
        ctx.strokeRect(190, 58, 160, 18);
        for (const cx of [205, 238, 270, 302, 335]) {
          ctx.beginPath(); ctx.moveTo(cx, 76); ctx.lineTo(cx, 134); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(92, 155, 136, 0.22)';
        ctx.beginPath(); ctx.arc(270, 46, 18, Math.PI, 0); ctx.fill();
      } else if (idx === 1) {
        // Rainbow & Spree Swan
        const cols = ['rgba(230,69,69,0.2)', 'rgba(242,193,46,0.22)', 'rgba(53,181,171,0.22)', 'rgba(63,127,184,0.2)'];
        cols.forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(256, 146, 118 - i * 18, Math.PI, 0); ctx.stroke(); });
        ctx.strokeStyle = 'rgba(71, 169, 184, 0.30)'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(110, 134); ctx.bezierCurveTo(180, 122, 330, 148, 402, 132); ctx.stroke();
        ctx.strokeStyle = 'rgba(100, 110, 125, 0.28)'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.ellipse(256, 118, 28, 16, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(278, 110); ctx.quadraticCurveTo(295, 86, 282, 74); ctx.stroke();
      } else if (idx === 2) {
        // Hearts, Balloons & Stars
        ctx.strokeStyle = 'rgba(236, 94, 166, 0.28)'; ctx.lineWidth = 6;
        for (const bx of [120, 256, 392]) {
          ctx.beginPath(); ctx.arc(bx, 64, 28, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(bx, 92); ctx.lineTo(bx, 138); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(242, 193, 46, 0.24)';
        for (const sx of [188, 324]) this.drawStarShape(ctx, sx, 54, 16);
      } else {
        // Berlin Bear & TV Tower
        ctx.strokeStyle = 'rgba(90, 90, 110, 0.26)'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(196, 86, 40, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(166, 48, 15, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(226, 48, 15, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(196, 96, 14, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(356, 142); ctx.lineTo(356, 22); ctx.stroke();
        ctx.fillStyle = 'rgba(63, 127, 184, 0.22)';
        ctx.beginPath(); ctx.arc(356, 60, 20, 0, Math.PI * 2); ctx.fill();
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(8.9, 2.55), mat);
      mesh.position.set(x, 1.56, MURAL_Z + 0.25);
      s.add(mesh);
      this.panels.push({ x, canvas, ctx, tex, mat, painted: 0, done: false });
    });

    // 6 shallow colorful paint dipping trays along z = 16.4 (no blocking collider!)
    for (const [tx, hex] of PAINT_TRAYS) {
      const tray = new THREE.Group();
      const rim = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 0.56), new THREE.MeshToonMaterial({ color: 0xe6e0d4 }));
      rim.position.y = 0.04;
      const pool = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.09, 0.42), new THREE.MeshBasicMaterial({ color: hex }));
      pool.position.y = 0.05;
      tray.add(rim, pool);
      tray.position.set(tx, 0, 16.4);
      s.add(tray);
    }

    // 3. Three rideable 2-seater Spree swan boats moored right beside the 3 wooden boat jetties!
    this.boats.push(
      new SwanBoat(g, 14.2, 25.4, -Math.PI / 2, 0),
      new SwanBoat(g, 28.2, 32.4, Math.PI / 2, 2.1),
      new SwanBoat(g, -16.2, 25.4, Math.PI / 2, 4.2)
    );
    for (const b of this.boats) g.toys.all.push(...b.seats);

    // 4. Fernsehturm blinking red beacon at the tip
    this.beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xff3b30 })
    );
    this.beacon.position.set(TOWER.x, 30.1, TOWER.z);
    s.add(this.beacon);

    // 5. Spiral slide chute wrapped smoothly around the tower, ending straight inside the bouncy ball pit!
    const pitAngle = Math.atan2(3.2, -5.4), pitR = Math.hypot(-5.4, 3.2);
    const slidePts: THREE.Vector3[] = [];
    for (let i = 0; i <= 44; i++) {
      const u = i / 44, a = pitAngle - (1 - u) * Math.PI * 3.6, r = 1.85 + u * (pitR - 1.85), y = 11.4 - u * 10.6;
      slidePts.push(new THREE.Vector3(TOWER.x + Math.cos(a) * r, Math.max(0.55, y), TOWER.z + Math.sin(a) * r));
    }
    const curve = new THREE.CatmullRomCurve3(slidePts);
    const chute = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 64, 0.42, 8, false),
      new THREE.MeshToonMaterial({ color: 0xf2c12e })
    );
    chute.castShadow = true; chute.receiveShadow = true;
    s.add(chute);
    const strutMat = new THREE.MeshToonMaterial({ color: 0x6d6c70 });
    for (const u of [0.74, 0.86, 0.94]) {
      const pt = curve.getPointAt(u);
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, pt.y, 8), strutMat);
      strut.position.set(pt.x, pt.y / 2, pt.z);
      strut.castShadow = true;
      s.add(strut);
    }
    const pad = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.35, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf2c12e }));
    pad.position.set(TOWER.x, 0.04, TOWER.z + 4.8);
    s.add(pad);

    const self = this;
    this.towerRide = {
      who: null,
      at: { x: TOWER.x, y: 0.9, z: TOWER.z + 4.8 },
      r: 2.0,
      start(p: Player) {
        self.riding = { p, t: 0 };
        audio.rise();
        p.cry('yuju', 0, '', true);
        fx.say(p.rig.head, 0.6, '🗼⬆️', { life: 1.4 });
      },
      tick(p: Player) {
        if (!self.riding || self.riding.p !== p) return;
        self.riding.t += STEP;
        const t = self.riding.t;
        if (t < 1.3) {
          const u = smooth(0, 1.3, t);
          p.place(TOWER.x, 0.5 + u * 10.9, TOWER.z + 2.2);
          p.rig.anim = 'cheer';
        } else if (t < 4.2) {
          const u = clamp((t - 1.3) / 2.9);
          const pos = curve.getPointAt(u);
          const tan = curve.getTangentAt(u);
          p.yaw = Math.atan2(tan.x, tan.z);
          p.place(pos.x, pos.y + 0.15, pos.z);
          p.rig.anim = 'sit';
          if (Math.random() < 0.35) fx.bit(pos.x, pos.y + 0.4, pos.z, rand(-0.6, 0.6), rand(0.4, 1.2), rand(-0.6, 0.6), pick([0xffd75e, 0xff8fd0, 0x6cc5ff]), 0.08, 0.7, 1);
        } else {
          self.riding = null;
          fx.confetti(TOWER.x - 5.4, 1.2, TOWER.z + 3.2, 42);
          audio.boing();
          self.g.tasks.done('torre_tv', p.pos);
          p.hop();
        }
      },
      leave: () => new THREE.Vector3(0, 2.8, 0.8)
    };
    g.toys.all.push(this.towerRide);

    // 6. Friendly Tiergarten boar family (1 mum + 3 striped piglets)
    for (let i = 0; i < 4; i++) {
      const mom = i === 0;
      const mesh = part(mom ? 'boar' : 'boar_piglet');
      const x = PICNIC.x - 4 + i * 1.4, z = PICNIC.z - 5 + (i % 2) * 1.6;
      mesh.position.set(x, 0, z);
      s.add(mesh);
      this.boars.push({ mesh, x, z, yaw: rand(6.28), tx: x, tz: z, run: 0, phase: rand(6.28), mom });
    }
  }

  private drawStarShape(k: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
    k.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 === 0 ? r : r * 0.45;
      const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
      if (i === 0) k.moveTo(x, y); else k.lineTo(x, y);
    }
    k.closePath(); k.fill();
  }

  private drawAmpel(green: boolean, dancing: boolean, t: number) {
    const k = this.ampelCanvas.getContext('2d')!;
    k.fillStyle = '#1b1d24';
    k.fillRect(0, 0, 128, 192);
    k.fillStyle = '#301a1a';
    k.beginPath(); k.arc(64, 52, 40, 0, Math.PI * 2); k.fill();
    k.fillStyle = '#183024';
    k.beginPath(); k.arc(64, 140, 40, 0, Math.PI * 2); k.fill();
    const man = (cx: number, cy: number, col: string, move: boolean, dance: boolean) => {
      k.save();
      k.translate(cx, cy);
      if (dance) k.rotate(Math.sin(t * 14) * 0.25);
      k.fillStyle = col;
      k.fillRect(-14, -30, 28, 5);
      k.fillRect(-9, -37, 18, 8);
      k.beginPath(); k.arc(0, -17, 9, 0, Math.PI * 2); k.fill();
      k.fillRect(-8, -7, 16, 20);
      const sw = dance ? Math.sin(t * 18) * 14 : move ? 8 : 0;
      k.strokeStyle = col; k.lineWidth = 7; k.lineCap = 'round';
      k.beginPath();
      k.moveTo(-8, -2); k.lineTo(-19, dance ? -14 + sw * 0.5 : move ? 4 : 10);
      k.moveTo(8, -2); k.lineTo(19, dance ? -14 - sw * 0.5 : move ? -8 : 10);
      k.moveTo(-4, 12); k.lineTo(-9 - (move ? sw * 0.4 : 0), 29);
      k.moveTo(4, 12); k.lineTo(9 + (move ? sw * 0.4 : 0), 29);
      k.stroke();
      k.restore();
    };
    if (!green) {
      k.fillStyle = '#ff4b3e';
      k.beginPath(); k.arc(64, 52, 36, 0, Math.PI * 2); k.fill();
      man(64, 55, '#1b1d24', false, false);
    } else {
      k.fillStyle = '#4be079';
      k.beginPath(); k.arc(64, 140, 36, 0, Math.PI * 2); k.fill();
      man(64, 143, '#112618', true, dancing);
    }
    this.ampelTex.needsUpdate = true;
  }

  private worldToPanel(idx: number, wx: number, wy: number): [number, number] {
    const p = this.panels[idx];
    const u = clamp((wx - (p.x - 4.45)) / 8.9);
    const v = clamp(1 - (wy - 0.28) / 2.55);
    return [u * 512, v * 160];
  }

  private addPaintProgress(idx: number, amount: number) {
    const p = this.panels[idx];
    p.painted += amount;
    if (!p.done && p.painted >= 0.52) {
      p.done = true;
      this.muralsDone++;
      // Golden corner celebration stars painted right onto the finished panel
      p.ctx.fillStyle = '#f2c12e';
      for (const [sx, sy] of [[28, 28], [484, 28], [28, 132], [484, 132]] as const) this.drawStarShape(p.ctx, sx, sy, 14);
      p.tex.needsUpdate = true;
      fx.confetti(p.x, 2.4, MURAL_Z + 0.8, 44);
      audio.chime();
      this.g.tasks.progress('mural', this.muralsDone, new THREE.Vector3(p.x, 2, MURAL_Z + 0.8));
      const mia = this.g.npcs.find(n => n.id === 'mia');
      if (mia && !mia.busy && mia.dist(p.x, MURAL_Z) < 18) {
        mia.react([{ anim: 'cheer', for: 2.0, say: 'Wunderbar! 🎨🌟' }]);
      }
    }
  }

  private paintPanel(idx: number, wx: number, wy: number, col: string, big = false, stamp = false) {
    const p = this.panels[idx];
    const [cx, cy] = this.worldToPanel(idx, wx, wy);
    const r = big ? 48 : 28;
    const k = p.ctx;
    k.fillStyle = col;
    k.beginPath(); k.arc(cx, cy, r, 0, Math.PI * 2); k.fill();
    for (let i = 0; i < 8; i++) {
      const a = rand(6.28), d = rand(r * 0.65, r * 1.45);
      k.beginPath(); k.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, rand(5, 13), 0, Math.PI * 2); k.fill();
    }
    if (stamp) {
      k.fillStyle = '#fffaf0';
      if (Math.random() < 0.5) {
        this.drawStarShape(k, cx, cy, r * 0.56);
      } else {
        k.beginPath(); k.arc(cx - 8, cy - 4, 10, 0, Math.PI * 2); k.arc(cx + 8, cy - 4, 10, 0, Math.PI * 2);
        k.moveTo(cx - 17, cy); k.lineTo(cx, cy + 18); k.lineTo(cx + 17, cy); k.fill();
      }
    }
    p.tex.needsUpdate = true;
    this.addPaintProgress(idx, big ? 0.24 : 0.14);
  }

  private strokePanel(idx: number, ax: number, ay: number, bx: number, by: number, col: string) {
    const p = this.panels[idx];
    const [x0, y0] = this.worldToPanel(idx, ax, ay);
    const [x1, y1] = this.worldToPanel(idx, bx, by);
    const k = p.ctx;
    k.strokeStyle = col;
    k.lineWidth = 22;
    k.lineCap = 'round';
    k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1, y1); k.stroke();
    p.tex.needsUpdate = true;
    const dist = Math.hypot(bx - ax, by - ay);
    this.addPaintProgress(idx, (dist / 0.15) * 0.025);
    if (this.g.time - this.lastScribble > 0.28) {
      this.lastScribble = this.g.time;
      audio.scribble();
    }
    fx.bit(bx, by, MURAL_Z + 0.45, rand(-0.4, 0.4), rand(0.1, 0.8), 0.5, new THREE.Color(col).getHex(), 0.06, 0.45, 2);
  }

  private activePaintColor(p: Player): string {
    const o = p.held;
    if (o?.def.paint) return '#' + o.def.paint.toString(16).padStart(6, '0');
    return this.brushColor.get(p) ?? pick(PAINT_COLS);
  }

  uses(p: Player, out: Use[]) {
    if (p.dist(AMPEL.x, AMPEL.z) < 2.6) {
      out.push({ x: AMPEL.x, y: 1.2, z: AMPEL.z + 0.4, r: 0.7, use: q => this.pressAmpel(q) });
    }
  }

  private pressAmpel(p: Player) {
    this.greenFor = 11;
    this.g.toys.stopRoad(11);
    audio.bellSmall(0.8);
    fx.say(p.rig.head, 0.6, '🚦💚', { life: 1.4 });
    fx.ring(AMPEL.x, 0.2, AMPEL.z, 2.6, 0x4be079);
  }

  private brushWall(idx: number, p: Player) {
    const col = this.activePaintColor(p);
    this.paintPanel(idx, p.pos.x, clamp(p.pos.y + 1.15, 0.35, 2.75), col, false, true);
    audio.spray();
    fx.bit(p.pos.x, 1.4, MURAL_Z + 0.5, rand(-0.6, 0.6), rand(0.2, 1.2), 0.6, new THREE.Color(col).getHex(), 0.08, 0.6, 1);
  }

  /** Way 3: HOLA while holding a brush or paint can sprays a rainbow stream onto the wall or an actor! */
  call(p: Player): boolean {
    const o = p.held;
    if (!o || (o.id !== 'brush' && !o.def.paint)) return false;
    const col = this.activePaintColor(p), hex = new THREE.Color(col).getHex();
    const s = Math.sin(p.yaw), c = Math.cos(p.yaw);
    audio.spray();
    for (let i = 0; i < 14; i++) {
      fx.bit(p.pos.x + s * 0.5, p.pos.y + 0.9, p.pos.z + c * 0.5, s * rand(4, 8) + rand(-0.8, 0.8), rand(0.2, 1.6), c * rand(4, 8) + rand(-0.8, 0.8), hex, rand(0.05, 0.1), 0.55, 6);
    }
    // Check mural wall up to 4.5 m ahead along player facing direction
    if (c < -0.25 && p.pos.z > MURAL_Z && p.pos.z - MURAL_Z <= 4.5) {
      const hitX = p.pos.x + (s / -c) * (p.pos.z - MURAL_Z);
      const idx = this.panels.findIndex(q => Math.abs(hitX - q.x) < 4.7);
      if (idx >= 0) {
        this.paintPanel(idx, hitX, clamp(p.pos.y + 1.25, 0.35, 2.75), col, true, false);
        return true;
      }
    }
    // Otherwise check NPC or sibling ahead to playfully coat in colorful paint!
    const targets: (Player | typeof this.g.npcs[number])[] = [...this.g.npcs, ...this.g.players.filter(q => q.active && q !== p)];
    for (const a of targets) {
      const dx = a.pos.x - p.pos.x, dz = a.pos.z - p.pos.z, d = Math.hypot(dx, dz);
      if (d < 4.2 && (d < 0.6 || (dx * s + dz * c) / d > 0.65) && Math.abs(a.pos.y - p.pos.y) < 1.5) {
        a.rig.coat(hex, 12);
        this.g.mischief.messy(a, p.slot, '🎨');
        fx.splat(a.pos.x, a.pos.z, hex, 0.4);
        return true;
      }
    }
    return true;
  }

  accept(p: Player, o: Prop): boolean {
    if (o.def.kind === 'drag') return false;
    // Way 2: Brush or paint can pressed directly against the painted wall (generous reach, keeps brush in hand!)
    if ((o.id === 'brush' || o.def.paint) && Math.abs(p.pos.z - (MURAL_Z + 1.2)) < 2.6) {
      const idx = this.panels.findIndex(q => Math.abs(p.pos.x - q.x) < 4.7);
      if (idx >= 0) {
        this.brushWall(idx, p);
        return true;
      }
    }
    // Späti Pfand bottle-return machine
    if (p.dist(PFAND.x, PFAND.z) > 2.4) return false;
    p.held = null;
    if (!PFAND_OK.has(o.id)) {
      audio.burp();
      o.release(new THREE.Vector3(rand(-1, 1), 3.6, 3.8));
      fx.say(p.rig.head, 0.6, '🤪♻️❌', { life: 1.4 });
      return true;
    }
    audio.bellSmall(0.9);
    this.pfandCount++;
    fx.confetti(PFAND.x, 1.8, PFAND.z + 0.8, 18);
    fx.say(p.rig.head, 0.6, `♻️ +1 (${this.pfandCount}/5)`, { life: 1.3 });
    this.g.swallow(o);
    this.g.tasks.progress('pfand', this.pfandCount, new THREE.Vector3(PFAND.x, 1.4, PFAND.z + 0.6));
    if (this.pfandCount % 5 === 0) {
      this.g.handTo(p, 'brezel');
      fx.say(p.rig.head, 0.8, '🥨🎉', { life: 1.8 });
    }
    return true;
  }

  shout(p: Player, r: number, mega: boolean) {
    if (this.greenFor > 0 && p.dist(AMPEL.x, AMPEL.z) < r + 2.5) {
      this.danceFor = 5.5;
      this.danceCount++;
      audio.chime();
      fx.confetti(AMPEL.x, 3.6, AMPEL.z + 0.5, 24);
      this.g.tasks.progress('ampel', this.danceCount, new THREE.Vector3(AMPEL.x, 2, AMPEL.z));
      for (const n of this.g.npcs) if (n.dist(AMPEL.x, AMPEL.z) < 12) n.react([{ anim: 'dance', for: 3.4, say: '💃💚' }]);
    }
    if (p.dist(STAGE.x, STAGE.z + 2.6) < 6.4 && this.g.time - this.karaokeAt > 1.2) {
      this.karaokeAt = this.g.time;
      fx.ring(STAGE.x, 0.3, STAGE.z + 2.2, mega ? 12 : 7.5, 0xec5ea6);
      fx.confetti(STAGE.x, 3.2, STAGE.z + 2.2, mega ? 55 : 22);
      audio.chime();
      this.g.tasks.done('karaoke', p.pos);
      for (const n of this.g.npcs) if (n.dist(STAGE.x, STAGE.z) < 16) n.react([{ anim: 'dance', for: 3.8, say: pick(['🎤🤩', '🎶👏', '🕺']) }]);
    }
    for (const b of this.boars) {
      const d = Math.hypot(b.x - p.pos.x, b.z - p.pos.z);
      if (d < r + 2) {
        const a = Math.atan2(b.x - p.pos.x, b.z - p.pos.z);
        b.tx = clamp(b.x + Math.sin(a) * 8, -58, -28);
        b.tz = clamp(b.z + Math.cos(a) * 8, -54, -22);
        b.run = 3.5;
        if (!this.boarTagged) {
          this.boarTagged = true;
          this.g.tasks.done('jabali', new THREE.Vector3(b.x, 1, b.z));
        }
        fx.say(b.mesh, b.mom ? 1.1 : 0.7, '🐗💨', { life: 1.2 });
      }
    }
  }

  fixed() {
    if (this.greenFor > 0) this.greenFor = Math.max(0, this.greenFor - STEP);
    if (this.danceFor > 0) this.danceFor = Math.max(0, this.danceFor - STEP);

    // Paint tray dipping & Way 1: smooth continuous walk-and-paint strokes along the mural!
    for (const p of this.g.players) {
      if (!p.active) { this.prevStroke.delete(p); continue; }
      const holdingPaint = !!p.held && (p.held.id === 'brush' || !!p.held.def.paint);
      if (!holdingPaint) { this.prevStroke.delete(p); continue; }
      // Check shallow paint dipping trays
      for (const [tx, hex] of PAINT_TRAYS) {
        if (Math.hypot(p.pos.x - tx, p.pos.z - 16.4) < 0.85 && p.pos.y < 0.5) {
          if (this.brushColor.get(p) !== hex) {
            this.brushColor.set(p, hex);
            p.dip(new THREE.Color(hex).getHex(), 18);
            audio.impact('soft', 3);
            fx.say(p.rig.head, 0.55, '🎨', { life: 0.9, bg: hex, fg: '#fffaf0' });
          }
        }
      }
      // Continuous walk-and-paint stroke ribbon along the south-facing mural wall
      if (p.pos.z > MURAL_Z + 0.25 && p.pos.z < MURAL_Z + 2.7 && p.pos.y < 2.8) {
        const idx = this.panels.findIndex(q => Math.abs(p.pos.x - q.x) < 4.55);
        if (idx >= 0) {
          const sy = clamp(p.pos.y + 1.15, 0.35, 2.75);
          const prev = this.prevStroke.get(p);
          if (prev && prev.idx === idx) {
            if (Math.hypot(p.pos.x - prev.x, sy - prev.y) >= 0.08) {
              this.strokePanel(idx, prev.x, prev.y, p.pos.x, sy, this.activePaintColor(p));
              this.prevStroke.set(p, { idx, x: p.pos.x, y: sy });
            }
          } else {
            this.prevStroke.set(p, { idx, x: p.pos.x, y: sy });
          }
        } else {
          this.prevStroke.delete(p);
        }
      } else {
        this.prevStroke.delete(p);
      }
    }

    // Way 4: Reliable thrown paint cans / cream splashes at the East Side Gallery wall!
    for (const o of this.g.village.props) {
      if (o.holder || (!o.def.paint && !o.def.messy)) continue;
      if (this.g.time - o.thrownAt >= 1.8) continue;
      if (o.pos.z < MURAL_Z + 1.5 && o.pos.z > MURAL_Z - 0.8 && o.pos.y > 0.15 && o.pos.y < 3.2 && (o.speed > 1.2 || o.knock > 1.2)) {
        const idx = this.panels.findIndex(q => Math.abs(o.pos.x - q.x) < 4.65);
        if (idx >= 0) {
          const col = o.def.paint ? '#' + o.def.paint.toString(16).padStart(6, '0') : '#ff8fd0';
          this.paintPanel(idx, o.pos.x, o.pos.y, col, true, false);
          fx.shards(o.pos.x, o.pos.y, MURAL_Z + 0.5, o.def.paint ?? 0xff8fd0, true);
          audio.smash(true);
          o.thrownAt = -99;
          o.knock = 0;
          o.body.setLinvel({ x: rand(-1, 1), y: 1.2, z: 2.2 }, true);
        }
      }
    }

    // Update rideable 2-seater Spree swan boats
    for (const b of this.boats) b.fixed();

    // Friendly boar family wandering around Tiergarten
    for (const b of this.boars) {
      b.run = Math.max(0, b.run - STEP);
      const dx = b.tx - b.x, dz = b.tz - b.z, d = Math.hypot(dx, dz);
      if (d < 0.8) {
        if (b.mom || Math.random() < 0.3) {
          b.tx = -44 + rand(-11, 11);
          b.tz = -36 + rand(-11, 11);
        } else {
          const mom = this.boars[0];
          b.tx = mom.x + rand(-2.2, 2.2);
          b.tz = mom.z + rand(-2.2, 2.2);
        }
      } else {
        const spd = b.run > 0 ? 4.4 : b.mom ? 1.15 : 1.55;
        b.x += (dx / d) * spd * STEP;
        b.z += (dz / d) * spd * STEP;
        b.yaw = Math.atan2(dx, dz);
        b.phase += spd * STEP * 5;
      }
      b.mesh.position.set(b.x, heightAt(b.x, b.z) + Math.abs(Math.sin(b.phase)) * 0.08, b.z);
      b.mesh.rotation.y = b.yaw;
    }

    // Rescue any NPC bumped into the Spree river onto the nearest dry bank.
    for (const n of this.g.npcs) {
      if (!n.ghost && n.pos.y < -0.9 && n.pos.z > 22.5 && n.pos.z < 35.5) {
        const south = n.pos.z > 29;
        n.teleport(clamp(n.pos.x, -60, 60), 0.35, south ? 36.4 : 21.6);
      }
    }

    // Keep inflatable flamingos clear of the Oberbaumbrücke piers and inside the Spree channel.
    const minX = BRIDGE.x - BRIDGE.hw - 1.7, maxX = BRIDGE.x + BRIDGE.hw + 1.7;
    for (const o of this.g.village.props) {
      if (o.id !== 'flamingo') continue;
      if (o.pos.z < SPREE.z0 - 0.2 || o.pos.z > SPREE.z1 + 0.2) continue;
      let cx = o.pos.x, cz = clamp(o.pos.z, SPREE.z0 + 1.65, SPREE.z1 - 1.65), nudged = cz !== o.pos.z;
      if (cx > minX && cx < maxX) {
        cx = cx < BRIDGE.x ? minX : maxX;
        nudged = true;
      }
      if (nudged) {
        const v = o.body.linvel();
        o.body.setTranslation({ x: cx, y: Math.max(o.pos.y, SPREE.y + 0.08), z: cz }, true);
        o.body.setLinvel({ x: cx === minX ? -Math.abs(v.x) * 0.35 : cx === maxX ? Math.abs(v.x) * 0.35 : v.x, y: v.y * 0.3, z: -v.z * 0.35 }, true);
      }
    }
  }

  frame() {
    this.drawAmpel(this.greenFor > 0, this.danceFor > 0, this.g.time);
    // Fade painted wall canvases when a child stands behind them so nobody disappears!
    const kids = this.g.players.filter(p => p.active);
    for (const q of this.panels) {
      const behind = kids.some(p => Math.abs(p.pos.x - q.x) < 5.0 && p.pos.z > MURAL_Z - 3.8 && p.pos.z < MURAL_Z - 0.1);
      const target = behind ? 0.24 : 1;
      q.mat.opacity += (target - q.mat.opacity) * 0.18;
    }
    // Sync metro skylight glass opacity and portal visibility with cutaway boulevard roof dissolve!
    if (this.g.village instanceof BerlinVillage && this.g.village.metroGone) {
      const gone = clamp(this.g.village.metroGone.value);
      const op = 0.28 * (1 - gone);
      for (const gm of this.g.village.metroGlass) {
        gm.opacity = op;
        gm.visible = op > 0.01;
      }
      for (const m of this.g.village.metroPortals) m.visible = gone < 0.35;
    }
    // Slow pulsing red TV tower aviation beacon
    const pulse = 0.7 + 0.6 * (Math.sin(this.g.time * 2.8) > 0.2 ? 1 : 0);
    this.beacon.scale.setScalar(pulse);
  }
}
