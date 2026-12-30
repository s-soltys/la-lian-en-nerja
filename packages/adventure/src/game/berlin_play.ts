import * as THREE from 'three';
import type { Player } from '../actors/player';
import type { Ride } from '../actors/rides';
import { audio } from '../core/audio';
import { clamp, pick, rand, smooth } from '../core/model';
import { STEP } from '../core/physics';
import { part } from '../world/assets';
import { AMPEL, MURAL_X, MURAL_Z, PFAND, STAGE, TOWER } from '../world/berlin';
import { BRIDGE, SPREE } from '../world/berlin_ziemia';
import { PICNIC } from '../world/map';
import type { Prop } from '../world/props';
import { heightAt } from '../world/terrain';
import type { Extra } from './extra';
import { fx } from './fx';
import type { Game } from './game';
import type { Use } from './toys';

const PFAND_OK = new Set(['pfandflasche', 'fizz', 'can', 'juice']);
const PAINT_COLS = ['#e64545', '#f2c12e', '#35b5ab', '#3f7fb8', '#ec5ea6', '#6fe08a', '#f08f35'];

/** All Berlin-specific interactive activities:
 *  - Dancing Ampelmännchen crosswalk light
 *  - 4 paintable East Side Gallery wall panels
 *  - Späti Pfand bottle-return machine
 *  - Fernsehturm spiral slide into a ball pit
 *  - Mauerpark karaoke stage
 *  - Friendly Tiergarten wild boar family
 *  - Glowing TV tower red beacon at night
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

    // 2. Four paintable south-facing wall panels along the Spree promenade
    MURAL_X.forEach((x, idx) => {
      const canvas = document.createElement('canvas');
      canvas.width = 256; canvas.height = 96;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#f8f3ea';
      ctx.fillRect(0, 0, 256, 96);
      // Charming pastel East Side Gallery kid-art starter motifs inviting kids to paint over them!
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (idx === 0) {
        // Sunny Berlin sky & puffy clouds
        ctx.fillStyle = 'rgba(242, 193, 46, 0.24)';
        ctx.beginPath(); ctx.arc(72, 34, 20, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(63, 127, 184, 0.25)'; ctx.lineWidth = 4;
        ctx.strokeRect(18, 12, 220, 72);
        ctx.fillStyle = 'rgba(130, 195, 220, 0.22)';
        ctx.beginPath(); ctx.arc(158, 52, 16, 0, Math.PI * 2); ctx.arc(178, 48, 20, 0, Math.PI * 2); ctx.arc(198, 54, 15, 0, Math.PI * 2); ctx.fill();
      } else if (idx === 1) {
        // Friendly rainbow arch
        const cols = ['rgba(230,69,69,0.18)', 'rgba(242,193,46,0.2)', 'rgba(53,181,171,0.2)', 'rgba(63,127,184,0.2)'];
        cols.forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(128, 84, 62 - i * 10, Math.PI, 0); ctx.stroke(); });
      } else if (idx === 2) {
        // Cheerful little hearts & balloons outline
        ctx.strokeStyle = 'rgba(236, 94, 166, 0.26)'; ctx.lineWidth = 4;
        for (const bx of [68, 128, 188]) { ctx.beginPath(); ctx.arc(bx, 40, 18, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(bx, 58); ctx.lineTo(bx, 82); ctx.stroke(); }
      } else {
        // Friendly Berlin bear head outline
        ctx.strokeStyle = 'rgba(90, 90, 110, 0.24)'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(128, 52, 26, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(106, 28, 10, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(150, 28, 10, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(128, 58, 9, 0, Math.PI * 2); ctx.stroke();
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(8.9, 2.55),
        mat
      );
      mesh.position.set(x, 1.56, MURAL_Z + 0.25);
      s.add(mesh);
      this.panels.push({ x, canvas, ctx, tex, mat, painted: 0, done: false });
    });

    // 3. Fernsehturm blinking red beacon at the tip
    this.beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xff3b30 })
    );
    this.beacon.position.set(TOWER.x, 30.1, TOWER.z);
    s.add(this.beacon);

    // 4. Spiral slide chute visual wrapped smoothly around the tower, ending straight inside the ball pit!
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
    // Grounded support struts under the outer sweep of the spiral chute + bright entrance ring on the south plaza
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

    // Ride trigger for the TV Tower elevator + spiral slide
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
          // Lift up the shaft
          const u = smooth(0, 1.3, t);
          p.place(TOWER.x, 0.5 + u * 10.9, TOWER.z + 2.2);
          p.rig.anim = 'cheer';
        } else if (t < 4.2) {
          // Whoosh down the gleaming spiral slide!
          const u = clamp((t - 1.3) / 2.9);
          const pos = curve.getPointAt(u);
          const tan = curve.getTangentAt(u);
          p.yaw = Math.atan2(tan.x, tan.z);
          p.place(pos.x, pos.y + 0.15, pos.z);
          p.rig.anim = 'sit';
          if (Math.random() < 0.35) fx.bit(pos.x, pos.y + 0.4, pos.z, rand(-0.6, 0.6), rand(0.4, 1.2), rand(-0.6, 0.6), pick([0xffd75e, 0xff8fd0, 0x6cc5ff]), 0.08, 0.7, 1);
        } else {
          // Splash into the colourful ball pit!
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

    // 5. Friendly Tiergarten boar family (1 mum + 3 striped piglets)
    for (let i = 0; i < 4; i++) {
      const mom = i === 0;
      const mesh = part(mom ? 'boar' : 'boar_piglet');
      const x = PICNIC.x - 4 + i * 1.4, z = PICNIC.z - 5 + (i % 2) * 1.6;
      mesh.position.set(x, 0, z);
      s.add(mesh);
      this.boars.push({ mesh, x, z, yaw: rand(6.28), tx: x, tz: z, run: 0, phase: rand(6.28), mom });
    }
  }

  private drawAmpel(green: boolean, dancing: boolean, t: number) {
    const k = this.ampelCanvas.getContext('2d')!;
    k.fillStyle = '#1b1d24';
    k.fillRect(0, 0, 128, 192);
    // Dark lamp circles
    k.fillStyle = '#301a1a';
    k.beginPath(); k.arc(64, 52, 40, 0, Math.PI * 2); k.fill();
    k.fillStyle = '#183024';
    k.beginPath(); k.arc(64, 140, 40, 0, Math.PI * 2); k.fill();
    // Draw hat-wearing crossing man silhouette (original stylized figure)
    const man = (cx: number, cy: number, col: string, move: boolean, dance: boolean) => {
      k.save();
      k.translate(cx, cy);
      if (dance) k.rotate(Math.sin(t * 14) * 0.25);
      k.fillStyle = col;
      // Hat + head
      k.fillRect(-14, -30, 28, 5);
      k.fillRect(-9, -37, 18, 8);
      k.beginPath(); k.arc(0, -17, 9, 0, Math.PI * 2); k.fill();
      // Torso
      k.fillRect(-8, -7, 16, 20);
      // Arms & legs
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

  private paintPanel(idx: number, wx: number, wy: number, col: string, big = false) {
    const p = this.panels[idx];
    const u = clamp((wx - (p.x - 4.45)) / 8.9);
    const v = clamp(1 - (wy - 0.28) / 2.55);
    const cx = u * 256, cy = v * 96, r = big ? 32 : 18;
    const k = p.ctx;
    k.fillStyle = col;
    k.beginPath(); k.arc(cx, cy, r, 0, Math.PI * 2); k.fill();
    for (let i = 0; i < 6; i++) {
      const a = rand(6.28), d = rand(r * 0.6, r * 1.45);
      k.beginPath(); k.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, rand(3, 8), 0, Math.PI * 2); k.fill();
    }
    p.tex.needsUpdate = true;
    p.painted += big ? 0.22 : 0.14;
    if (!p.done && p.painted >= 0.52) {
      p.done = true;
      this.muralsDone++;
      fx.confetti(p.x, 2.4, MURAL_Z + 0.8, 36);
      audio.chime();
      this.g.tasks.progress('mural', this.muralsDone, new THREE.Vector3(p.x, 2, MURAL_Z + 0.8));
    }
  }

  uses(p: Player, out: Use[]) {
    // Ampelmännchen button press
    if (p.dist(AMPEL.x, AMPEL.z) < 2.6) {
      out.push({ x: AMPEL.x, y: 1.2, z: AMPEL.z + 0.4, r: 0.7, use: q => this.pressAmpel(q) });
    }
  }

  private pressAmpel(p: Player) {
    this.greenFor = 11;
    if (this.g.toys.road) this.g.toys.road.stopFor = 11;
    audio.bellSmall(0.8);
    fx.say(p.rig.head, 0.6, '🚦💚', { life: 1.4 });
    fx.ring(AMPEL.x, 0.2, AMPEL.z, 2.6, 0x4be079);
  }

  private brushWall(idx: number, p: Player) {
    const col = p.held?.def.paint ? '#' + p.held.def.paint.toString(16).padStart(6, '0') : pick(PAINT_COLS);
    this.paintPanel(idx, p.pos.x, 1.3 + rand(-0.6, 0.8), col, false);
    audio.spray();
    fx.bit(p.pos.x, 1.4, MURAL_Z + 0.5, rand(-0.6, 0.6), rand(0.2, 1.2), 0.6, new THREE.Color(col).getHex(), 0.08, 0.6, 1);
  }

  accept(p: Player, o: Prop): boolean {
    if (o.def.kind === 'drag') return false;
    // 1. Brush or paint can pressed directly against the painted wall (keeps brush in hand!)
    if ((o.id === 'brush' || o.def.paint) && Math.abs(p.pos.z - (MURAL_Z + 1.2)) < 2.2) {
      const idx = this.panels.findIndex(q => Math.abs(p.pos.x - q.x) < 4.7);
      if (idx >= 0) {
        this.brushWall(idx, p);
        return true;
      }
    }
    // 2. Späti Pfand bottle-return machine
    if (p.dist(PFAND.x, PFAND.z) > 2.4) return false;
    p.held = null;
    if (!PFAND_OK.has(o.id)) {
      // Spits silly non-bottle items back out with a rude burp!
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
    // 1. Shout at green Ampelmännchen -> he dances!
    if (this.greenFor > 0 && p.dist(AMPEL.x, AMPEL.z) < r + 2.5) {
      this.danceFor = 5.5;
      this.danceCount++;
      audio.chime();
      fx.confetti(AMPEL.x, 3.6, AMPEL.z + 0.5, 24);
      this.g.tasks.progress('ampel', this.danceCount, new THREE.Vector3(AMPEL.x, 2, AMPEL.z));
      for (const n of this.g.npcs) if (n.dist(AMPEL.x, AMPEL.z) < 12) n.react([{ anim: 'dance', for: 3.4, say: '💃💚' }]);
    }
    // 2. Mauerpark karaoke stage!
    if (p.dist(STAGE.x, STAGE.z + 2.6) < 6.4 && this.g.time - this.karaokeAt > 1.2) {
      this.karaokeAt = this.g.time;
      fx.ring(STAGE.x, 0.3, STAGE.z + 2.2, mega ? 12 : 7.5, 0xec5ea6);
      fx.confetti(STAGE.x, 3.2, STAGE.z + 2.2, mega ? 55 : 22);
      audio.chime();
      this.g.tasks.done('karaoke', p.pos);
      for (const n of this.g.npcs) if (n.dist(STAGE.x, STAGE.z) < 16) n.react([{ anim: 'dance', for: 3.8, say: pick(['🎤🤩', '🎶👏', '🕺']) }]);
    }
    // 3. Cheerful wild boars in Tiergarten scatter & trot happily!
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
    // Ampelmännchen timer
    if (this.greenFor > 0) this.greenFor = Math.max(0, this.greenFor - STEP);
    if (this.danceFor > 0) this.danceFor = Math.max(0, this.danceFor - STEP);

    // Paint cans / cream thrown directly at the painted wall! (One hit per throw.)
    for (const o of this.g.village.props) {
      if (o.holder || (!o.def.paint && !o.def.messy)) continue;
      if (this.g.time - o.thrownAt >= 1.6) continue;
      if (o.pos.z < MURAL_Z + 1.0 && o.pos.z > MURAL_Z - 0.6 && o.pos.y > 0.2 && o.pos.y < 3.1 && o.speed > 1.8) {
        const idx = this.panels.findIndex(q => Math.abs(o.pos.x - q.x) < 4.5);
        if (idx >= 0) {
          const col = o.def.paint ? '#' + o.def.paint.toString(16).padStart(6, '0') : '#ff8fd0';
          this.paintPanel(idx, o.pos.x, o.pos.y, col, true);
          fx.shards(o.pos.x, o.pos.y, MURAL_Z + 0.5, o.def.paint ?? 0xff8fd0, true);
          audio.smash(true);
          o.thrownAt = -99;
          o.body.setLinvel({ x: rand(-1, 1), y: 1.2, z: 2.2 }, true);
        }
      }
    }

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

    // Gently keep swan boats & flamingos clear of the Oberbaumbrücke brick piers and inside the Spree channel.
    const minX = BRIDGE.x - BRIDGE.hw - 1.7, maxX = BRIDGE.x + BRIDGE.hw + 1.7;
    for (const o of this.g.village.props) {
      if (o.id !== 'swan_boat' && o.id !== 'flamingo') continue;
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
    // Slow pulsing red TV tower aviation beacon
    const pulse = 0.7 + 0.6 * (Math.sin(this.g.time * 2.8) > 0.2 ? 1 : 0);
    this.beacon.scale.setScalar(pulse);
  }
}
