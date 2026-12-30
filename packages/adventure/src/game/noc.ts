import * as THREE from 'three';
import type { Player } from '../actors/player';
import { audio } from '../core/audio';
import { PL, TOY, TRAIN, TRIP, here } from '../core/level';
import { NIGHT, SKIES, paintSky } from '../core/look';
import { Model, clamp, damp, pick, rand, smooth } from '../core/model';
import { STEP, solid } from '../core/physics';
import { part } from '../world/assets';
import { SPOT, type ZabawkiVillage } from '../world/zabawki';
import { heightAt } from '../world/terrain';
import { walkable } from '../world/nav';
import type { Extra } from './extra';
import { fx } from './fx';
import type { Game } from './game';
import type { Use } from './toys';

/** Seconds of day, of sunset, of night and of dawn. */
const DAY = 270, FADE = 30, DARK = 150, ALL = DAY + FADE + DARK + FADE;
/** Who stays up: the family, those with a job to do at night, and the ones children come to see. */
const AWAKE = new Set(['santa', 'refunfuno', 'hektor', 'marta', 'agente', 'dziadek', 'babcia', 'szymon', 'tomek', 'sylwia', 'natalia', 'zbyszek', 'abuela', 'luis', 'nina', 'lesniczy', 'ramon', 'manolo', 'yusuf', 'bruno', 'uwe', 'emil', 'kalle', 'mia', 'lotte', 'bear', 'prof_z', 'capitana']);
/** Where the box of fireworks stands. */
const BATTERY = here<[number, number] | null>(null, { nerja: [-30.4, 20.4], pila: [-10.6, 30.4], berlin: [35.4, 37.8], zombie: [20.5, 25.5] });
const COLORS = [0xff6a5a, 0xffd75e, 0x6fe08a, 0x6cc5ff, 0xff8fd0, 0xffffff, 0xc79bff];
const V = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), C = new THREE.Color();
/** A small thing that shines: a firefly, or a star that has come down. */
interface Spark { p: THREE.Vector3; v: THREE.Vector3; on: boolean; fall: number; age: number; hue: number; seed: number }

/** Day and night. Lamps and windows light up, most people go to bed, the children carry lanterns, and small lights come out to be caught. */
export class Night implements Extra {
  /** How dark it is. */ n = 0; hour: number; private shown = -1; private lamps: { light: THREE.PointLight; mesh: THREE.Object3D | null }[] = []; private near: THREE.PointLight[] = []; private pools: THREE.InstancedMesh | null = null; private halos: THREE.InstancedMesh | null = null; private sparks: Spark[] = []; private glow: THREE.InstancedMesh; private nextSpark = 0; private caught = 0; private voiceAt = 0; private show: { at: number; next: number; x: number; z: number; left: number } | null = null; private shells: { p: THREE.Vector3; v: THREE.Vector3; fuse: number; c: number }[] = []; private stars: THREE.Points; private flash = 0; private bulb: THREE.PointLight | null = null; private tuned = 0;
  /** Extra darkness, such as a tunnel. */ hush = 0; private readonly fuse: THREE.Object3D | null = null;
  constructor(private g: Game) {
    this.hour = TRIP?.hour ?? 0; const scene = g.scene;
    // Two lanterns for the children and two for the street lamps nearest to them. They are always there, so nothing has to be prepared at sunset.
    for (const p of g.players) { const light = new THREE.PointLight(0xffc56e, 0, 11, 1); light.position.set(0.2, 2.1, 0.8); p.rig.root.add(light); this.lamps.push({ light, mesh: null }); }
    for (let i = 0; i < 2; i++) { const l = new THREE.PointLight(0xffbe66, 0, 12, 1.2); scene.add(l); this.near.push(l); }
    if (TOY) { this.bulb = this.near[0]; this.bulb.distance = 60; this.bulb.decay = 0.55; this.bulb.position.set(SPOT.lamp.x - 4, 13, SPOT.lamp.z + 14); }
    const L = TOY ? [] : g.village.scenery.lamps; if (L.length) {
      const spot = new THREE.CanvasTexture(soft()), mat = () => new THREE.MeshBasicMaterial({ map: spot, color: 0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); this.pools = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), mat(), L.length); this.halos = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-0.7), mat(), L.length);
      L.forEach((l, i) => { this.pools!.setMatrixAt(i, M.compose(V.set(l.x, l.floor + 0.05, l.z), Q.identity(), S.set(l.r, 1, l.r))); this.halos!.setMatrixAt(i, M.compose(V.set(l.x, l.y, l.z + 0.12), Q.identity(), S.setScalar(0.95))); }); for (const m of [this.pools, this.halos]) { m.frustumCulled = false; m.visible = false; m.renderOrder = 2; scene.add(m); }
    }
    this.glow = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial(), 26); this.glow.frustumCulled = false; this.glow.count = 0; scene.add(this.glow); for (let i = 0; i < 12; i++) this.sparks.push({ p: new THREE.Vector3(), v: new THREE.Vector3(), on: false, fall: 0, age: 0, hue: i % 3, seed: rand(9) });
    // A sky for the moments when the camera looks up.
    const n = 420, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = rand(-1.3, 1.3), h = rand(0.02, 0.75); V.set(Math.sin(a) * Math.cos(h), Math.sin(h), -Math.cos(a) * Math.cos(h)).multiplyScalar(260); pos.set([V.x, V.y, V.z], i * 3); } const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0, depthWrite: false })); this.stars.frustumCulled = false; scene.add(this.stars);
    if (BATTERY) { const [x, z] = BATTERY, m = new Model().box(0.8, 0.44, 0.6, 0xd8483f, 0, 0.22).box(0.84, 0.08, 0.64, 0xf5c83e, 0, 0.4).cyl(0.07, 0.07, 0.3, 0x4f8fd6, -0.24, 0.56, -0.12).cyl(0.07, 0.07, 0.3, 0x6bb35a, 0, 0.56, -0.12).cyl(0.07, 0.07, 0.3, 0xf08fb8, 0.24, 0.56, -0.12).cyl(0.07, 0.07, 0.26, 0xf5c83e, -0.12, 0.54, 0.12).cyl(0.07, 0.07, 0.26, 0xf3ecdd, 0.12, 0.54, 0.12).ball(0.12, 0xf5c83e, 0, 0.22, 0.31, 1, 1, 0.2).mesh(); m.position.set(x, heightAt(x, z), z); scene.add(m); solid(x, heightAt(x, z) + 0.25, z, 0.8, 0.5, 0.6); this.fuse = m; }
    if (!TOY && !TRAIN) { let i = 0; for (const q of g.npcs) if (!AWAKE.has(q.id) && ++i % 5 < 3) q.sleeps = true; if (!g.village.homes.length) g.village.homes.push(...g.village.doors.map(d => [d.x, d.z + 0.9] as [number, number])); }
    this.count(0);
  }
  get day() { return this.hour < DAY || this.hour > ALL - FADE; }
  /** From the menu: on to sunset, or on to sunrise. */
  skip() { this.hour = this.day ? DAY + FADE * 0.4 : ALL - FADE * 0.7; }
  private count(dt: number) {
    this.hour = (this.hour + dt) % ALL; const h = this.hour, k = h < DAY ? 0 : h < DAY + FADE ? (h - DAY) / FADE : h < DAY + FADE + DARK ? 1 : 1 - (h - DAY - FADE - DARK) / FADE; const lit = this.g.land ? !this.g.land.dark : true;
    const was = this.n; this.n = smooth(0.25, 0.9, k); if (this.hush > 0) this.n = Math.max(this.n, this.hush); if (was < 0.5 !== this.n < 0.5 && dt > 0 && dt < 1 && this.hush <= 0) this.turn();
    const goal = lit ? 0 : 1; this.tuned = dt > 1 ? goal : damp(this.tuned, goal, 6, dt); const dark = TOY ? Math.max(this.n * 0.62, this.tuned) : this.n, sig = Math.round(dark * 200) + Math.round(k * 200) * 1000 + Math.round(this.tuned * 200) * 1e6 + Math.round(this.hush * 100) * 1e9; if (sig === this.shown) return; this.shown = sig; NIGHT.value = dark;
    // Day turns to sunset and sunset to night.
    if (TOY) { if (this.tuned > 0.01) paintSky(this.n > 0.5 ? SKIES.lamp : SKIES.day, SKIES.dark, this.tuned, this.g.scene); else paintSky(SKIES.day, SKIES.lamp, this.n, this.g.scene); } else if (this.hush > 0 && k < 0.5) paintSky(SKIES.day, SKIES.night, this.hush, this.g.scene); else if (k < 0.5) paintSky(SKIES.day, SKIES.dusk, smooth(0, 1, k * 2), this.g.scene); else paintSky(SKIES.dusk, SKIES.night, smooth(0, 1, k * 2 - 1), this.g.scene);
    fx.dim(dark); for (const m of [this.pools, this.halos]) if (m) { m.visible = this.n > 0.02; (m.material as THREE.MeshBasicMaterial).color.set(m === this.pools ? 0xffa94a : 0xffcf80).multiplyScalar(this.n * (m === this.pools ? (PL ? 0.34 : 0.4) : 0.6)); }
    (this.stars.material as THREE.PointsMaterial).opacity = TOY ? 0 : this.n; if (TOY) { const w = (this.g.village as ZabawkiVillage).glow?.material as THREE.MeshBasicMaterial | undefined; w?.color.set(0xcfe9ee).lerp(C.set(0xf6b98e), clamp(k * 2)).lerp(C.set(0x202858), clamp(k * 2 - 1)); }
  }
  /** The sun has just gone down, or come up. */
  private turn() { const dusk = this.n >= 0.5; for (const p of this.g.players) if (p.active) fx.say(p.rig.head, 0.6, dusk ? '🌙✨' : '☀️😃', { life: 1.8 }); if (dusk) audio.chime(); else if (!TOY && !TRAIN) audio.rec.fx('hen', 0.4); }
  fixed() {
    this.count(STEP); const g = this.g, t = g.time, kids = g.players.filter(p => p.active), dark = NIGHT.value > 0.55; if (!kids.length) return;
    // Something small to catch, never far away.
    if (dark && t > this.nextSpark && this.hush <= 0) { this.nextSpark = t + rand(0.8, 2.4); const s = this.sparks.find(q => !q.on), p = pick(kids); if (s && this.sparks.filter(q => q.on).length < 9) for (let i = 0; i < 8; i++) { const a = rand(6.28), d = rand(3.5, 11), x = p.pos.x + Math.cos(a) * d, z = p.pos.z + Math.sin(a) * d * 0.7; if (!TRAIN && !walkable(x, z)) continue; const y = TRAIN ? 1 : heightAt(x, z); s.on = true; s.age = 0; s.seed = rand(9); s.hue = Math.floor(rand(3)); s.fall = FALLS ? 1 : 0; s.p.set(x, FALLS ? y + 11 : y + rand(0.5, 1.2), z); s.v.set(FALLS ? rand(-2.4, 2.4) : 0, 0, 0); break; } }
    for (const s of this.sparks) { if (!s.on) continue; s.age += STEP; const y = TRAIN ? 1 : heightAt(s.p.x, s.p.z); if (s.fall > 0) { s.p.y -= STEP * 8; s.p.x += s.v.x * STEP; if (Math.random() < 0.7) fx.bit(s.p.x, s.p.y, s.p.z, 0, 0.4, 0, 0xfff2b0, rand(0.03, 0.07), 0.6, 0); if (s.p.y < y + 0.4) { s.fall = 0; s.p.y = y + 0.4; fx.ring(s.p.x, y, s.p.z, 1.1, 0xfff2b0); if (g.nearness(s.p) > 0.3) audio.tinkle(pick([0, 4, 7, 12]), 0.16); } } else { const k = FALLS ? 0.12 : 0.9; s.p.x += Math.sin(s.age * 0.9 + s.seed * 7) * STEP * k; s.p.z += Math.cos(s.age * 0.7 + s.seed * 3) * STEP * k; s.p.y += Math.sin(s.age * 1.7 + s.seed) * STEP * 0.25; }
      const p = kids.find(q => Math.hypot(q.pos.x - s.p.x, q.pos.z - s.p.z) < 0.85 && s.p.y > q.pos.y - 0.3 && s.p.y < q.pos.y + 1.9); if (p && s.age > 0.3) { s.on = false; this.caught++; audio.tinkle([0, 2, 4, 7, 9, 12][this.caught % 6], 0.55); fx.say(p.rig.head, 0.55, FALLS ? '🌟' : '✨', { life: 0.9 }); for (let i = 0; i < 10; i++) fx.bit(s.p.x, s.p.y, s.p.z, rand(-1.5, 1.5), rand(0.6, 2.4), rand(-1.5, 1.5), HUES[s.hue], rand(0.03, 0.07), 0.9, 2); g.tasks.more('swietlik', s.p); if (this.caught % 5 === 0) p.cry('mira', 5); } else if (s.age > 34 || !kids.some(q => q.dist(s.p.x, s.p.z) < 22) || (!dark && s.age > 1)) s.on = false; }
    if (dark && t > this.voiceAt) { this.voiceAt = t + (TOY ? 1 : PL ? rand(9, 18) : rand(0.5, 1.6)); audio.night(TOY ? 'clock' : PL ? 'owl' : 'cricket', rand(0.4, 0.9)); }
    this.rockets(t);
  }
  // ---------------------------------------------------------------- fireworks
  uses(p: Player, out: Use[]) { if (BATTERY && !this.show && p.dist(...BATTERY) < 3) out.push({ x: BATTERY[0], y: heightAt(...BATTERY) + 0.4, z: BATTERY[1], r: 0.5, use: q => this.light(q) }); }
  private light(p: Player) { this.show = { at: this.g.time, next: this.g.time + 1.6, x: BATTERY![0], z: BATTERY![1], left: 15 }; audio.rec.fx('fizz', 0.8); fx.say(p.rig.head, 0.6, '🎆 3… 2… 1…', { life: 1.5 }); p.cry('mira', 1); if (this.n > 0.5) this.g.tasks.done('fuegos', p.pos); }
  /** Raise the camera for this. */
  get sky() { const s = this.show; return s ? smooth(0.2, 1.8, this.g.time - s.at) * (s.left > 0 ? 1 : smooth(2.6, 0.8, this.g.time - s.next)) : 0; }
  private rockets(t: number) {
    const s = this.show; if (s) { if (s.left > 0 && t > s.next) { s.next = t + rand(0.35, 0.9); s.left--; const y = heightAt(s.x, s.z); this.shells.push({ p: new THREE.Vector3(s.x + rand(-0.2, 0.2), y + 0.5, s.z), v: new THREE.Vector3(rand(-3.4, 3.4), rand(12.5, 15.5), rand(-7, -4)), fuse: rand(0.95, 1.25), c: pick(COLORS) }); audio.rec.fx('foam', 0.25, 1.6); if (s.left === 0) { s.next = t; for (const n of this.g.npcs) if (n.dist(s.x, s.z) < 20) n.react([{ anim: 'clap', for: 2, say: '🎆🤩', voice: 'wow' }]); } } else if (s.left === 0 && t > s.next + 2.8) this.show = null;
      if (Math.random() < 0.03) for (const n of this.g.npcs) if (!n.busy && !n.quest && n.dist(s.x, s.z) < 16) { n.react([{ anim: 'cheer', for: 1.6, say: pick(['🎆😮', '🤩', '🎇❗']), voice: 'wow' }]); break; } if (this.fuse && Math.random() < 0.6 && s.left > 0) fx.bit(s.x, heightAt(s.x, s.z) + 0.55, s.z, rand(-1, 1), rand(2, 4), rand(-1, 1), pick([0xffd75e, 0xffffff]), 0.04, 0.5, 9); }
    for (const q of [...this.shells]) { q.v.y -= 3 * STEP; q.p.addScaledVector(q.v, STEP); q.fuse -= STEP; this.burstBit(q.p, 0, 0.2, 0, 0xffe2a0, 0.09, 0.45); if (q.fuse > 0) continue; this.shells.splice(this.shells.indexOf(q), 1); this.flash = 1; audio.firework(0.6); const ring = Math.random() < 0.3, c2 = pick(COLORS); for (let i = 0; i < 46; i++) { const a = rand(6.28), b = ring ? 0.1 : Math.acos(rand(-1, 1)) - Math.PI / 2, k = ring ? 6.5 : rand(4.6, 6.4); this.burstBit(q.p, Math.cos(a) * Math.cos(b) * k, (ring ? Math.sin(a) : Math.sin(b)) * k, ring ? 0 : Math.sin(a) * Math.cos(b) * k, i % 3 ? q.c : c2, rand(0.14, 0.25), rand(1.2, 2.1)); } }
  }
  /** Burning specks glow whatever the light is, so they have their own cloud. */
  private specks: { p: THREE.Vector3; v: THREE.Vector3; life: number; max: number; size: number; c: number }[] = []; private cloud: THREE.InstancedMesh | null = null;
  private burstBit(p: THREE.Vector3, x: number, y: number, z: number, c: number, size: number, life: number) { if (this.specks.length < 420) this.specks.push({ p: p.clone(), v: new THREE.Vector3(x, y, z), life, max: life, size, c }); }
  frame(dt: number) {
    const g = this.g, t = g.time, dark = NIGHT.value, [a, b] = g.players, both = a.active && b.active ? 1 - smooth(6, 1, a.dist(b.pos.x, b.pos.z)) * 0.42 : 1; this.flash = Math.max(0, this.flash - dt * 2.4);
    this.lamps.forEach((l, i) => { const p = g.players[i], on = p.active ? smooth(0.3, 0.8, dark) : 0; l.light.intensity = on * both * (6.4 + Math.sin(t * 9 + i * 2) * 0.25) * (TOY ? 0.4 + this.tuned * 0.6 : 1); if (on > 0.05 && !l.mesh) { l.mesh = part('lantern'); l.mesh.scale.setScalar(0.62); l.mesh.position.set(0.27, 0.42, 0.08); l.mesh.castShadow = false; p.rig.root.add(l.mesh); } if (l.mesh) { l.mesh.visible = on > 0.05; l.mesh.rotation.x = Math.sin(t * 5 + i) * 0.12 * clamp(p.rig.speed / 3); } });
    if (this.bulb) { this.bulb.intensity = (1 - this.tuned) * this.n * 9; this.near[1].intensity = 0; }
    else { const f = g.focus, best = dark > 0.05 ? [...g.village.scenery.lamps].sort((a, b) => Math.hypot(a.x - f.x, a.z - f.z) - Math.hypot(b.x - f.x, b.z - f.z)) : []; this.near.forEach((l, i) => { const b = best[i]; if (!b) { l.intensity = 0; return; } l.position.set(b.x, b.y - 0.15, b.z + 0.2); l.intensity = this.n * 8 * smooth(24, 12, Math.hypot(b.x - f.x, b.z - f.z)); }); if (this.flash > 0 && this.show) { const l = this.near[0]; l.position.set(this.show.x, 9, this.show.z - 3); l.intensity = 34 * this.flash; } }
    let k = 0; for (const s of this.sparks) { if (!s.on) continue; const pulse = FALLS ? 0.85 + Math.sin(t * 5 + s.seed) * 0.15 : 0.45 + 0.55 * Math.abs(Math.sin(t * 1.9 + s.seed)); this.glow.setMatrixAt(k, M.compose(s.p, Q.identity(), S.setScalar((FALLS ? 0.13 : 0.075) * pulse))); this.glow.setColorAt(k++, C.set(HUES[s.hue])); this.glow.setMatrixAt(k, M.compose(V.copy(s.p).setY(s.p.y - 0.001), Q.identity(), S.setScalar((FALLS ? 0.07 : 0.045) * pulse + 0.01))); this.glow.setColorAt(k++, C.set(0xffffff)); } this.glow.count = k; this.glow.instanceMatrix.needsUpdate = true; if (this.glow.instanceColor) this.glow.instanceColor.needsUpdate = true;
    if (this.specks.length || this.cloud?.count) { const m = (this.cloud ??= (() => { const c = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ fog: false }), 420); c.frustumCulled = false; g.scene.add(c); return c; })()); this.specks = this.specks.filter(s => (s.life -= dt) > 0); this.specks.forEach((s, i) => { s.v.multiplyScalar(1 - 1.5 * dt); s.v.y -= 2.2 * dt; s.p.addScaledVector(s.v, dt); m.setMatrixAt(i, M.compose(s.p, Q.identity(), S.setScalar(s.size * Math.min(1, (s.life / s.max) * 2)))); m.setColorAt(i, C.set(s.c)); }); m.count = this.specks.length; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    if (this.stars.visible) this.stars.position.set(g.focus.x, 0, g.focus.z);
  }
}
const FALLS = PL || TOY || TRAIN, HUES = FALLS ? [0xffe27a, 0xfff2b0, 0xffd060] : [0xd8ff6a, 0xf4ff8a, 0xffe66a];
/** A soft round patch of light. */
function soft() { const c = document.createElement('canvas'); c.width = c.height = 128; const k = c.getContext('2d')!, g = k.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.55)'); g.addColorStop(0.75, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = g; k.fillRect(0, 0, 128, 128); return c; }
