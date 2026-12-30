import * as THREE from 'three';
import { toon } from '../core/look';
import { rand } from '../core/model';
import { BERLIN, PL, tr } from '../core/level';
import { inMetro } from '../world/berlin_ziemia';
import { heightAt } from '../world/terrain';
import { HOUSE } from '../world/ziemia';
/** What a mark lies on: the ground, or the boards of the winter house / Berlin boulevard deck just above it. */
const skin = (x: number, z: number) => (BERLIN && inMetro(x, z) ? 0 : heightAt(x, z)) + (PL && x > HOUSE.x0 && x < HOUSE.x1 && z > HOUSE.z0 && z < HOUSE.z1 ? 0.028 : 0);

const N = 700, M = 420;
interface Bit { on: boolean; p: THREE.Vector3; v: THREE.Vector3; life: number; max: number; size: number; g: number; spin: number; bounce: boolean }
/** Small coloured bits for water, crumbs, dust and confetti, plus comic speech bubbles. */
class Effects {
  private mesh!: THREE.InstancedMesh; private bits: Bit[] = []; private next = 0; private scene!: THREE.Scene;
  private bubbles: { s: THREE.Sprite; at: THREE.Object3D | null; h: number; age: number; life: number; size: number; ambient: boolean }[] = [];
  private rings: { m: THREE.Mesh; age: number; max: number; r: number }[] = [];
  private tex = new Map<string, { t: THREE.Texture; w: number; h: number }>();
  /** Flat marks on the ground: paint, footprints, puddles. */
  private prints!: THREE.InstancedMesh; private printAt = 0; private printEnd: number[] = [];
  /** A dark, see-through footprint for sand and wet feet. */
  print(x: number, z: number, ry: number, life: number, y = skin(x, z)) { const i = this.printAt; this.printAt = (i + 1) % M; this.prints.setMatrixAt(i, this.m.compose(new THREE.Vector3(x, y + 0.014, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(0.062, 1, 0.105))); this.prints.instanceMatrix.needsUpdate = true; this.printEnd[i] = this.clock + life; }
  private marks!: THREE.InstancedMesh; private markAt = 0; private markEnd: { t: number; m: THREE.Matrix4; wet?: number; color?: number }[] = []; private clock = 0;
  mark(x: number, z: number, w: number, d: number, ry: number, color: number, life = 25, wet = 0, y = skin(x, z)) {
    const i = this.markAt; this.markAt = (i + 1) % M; const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y + 0.012 + (i % 9) * 0.0012, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(w, 1, d));
    this.marks.setMatrixAt(i, m); this.marks.setColorAt(i, this.col.set(color)); this.marks.instanceMatrix.needsUpdate = true; this.marks.instanceColor!.needsUpdate = true; this.markEnd[i] = { t: this.clock + life, m, color, wet: wet ? this.clock + wet : 0 };
  }
  /** Wipe the ground clean. */
  clean(x: number, z: number, r: number) { let n = 0; const e = (m: THREE.Matrix4) => Math.hypot(m.elements[12] - x, m.elements[14] - z) < r; this.markEnd.forEach(k => { if (k && e(k.m) && k.t > this.clock) { k.t = this.clock; n++; } }); if (n) for (let i = 0; i < 8; i++) this.bit(x + rand(-r, r) * 0.7, heightAt(x, z) + 0.2, z + rand(-r, r) * 0.7, 0, rand(0.4, 1), 0, 0xffffff, 0.04, 0.6, 0.4); return n; }
  /** Colour of wet paint under somebody's shoes. */
  paintAt(x: number, z: number): number | null { for (let i = 0; i < this.markEnd.length; i++) { const k = this.markEnd[i]; if (k && k.wet && this.clock < k.wet && Math.hypot(k.m.elements[12] - x, k.m.elements[14] - z) < 0.45) return k.color!; } return null; }
  splat(x: number, z: number, color: number, size = 1) { for (let i = 0; i < 9; i++) { const a = i * 0.72 + rand(0.5), r = i ? rand(0.4, 1.1) * size : 0, k = i ? rand(0.12, 0.34) * size : 0.8 * size; this.mark(x + Math.cos(a) * r, z + Math.sin(a) * r, k, k * rand(0.8, 1.2), a, color, 90, 40); } }
  init(scene: THREE.Scene) {
    this.scene = scene; const nil = new THREE.Matrix4().makeScale(0, 0, 0); this.marks = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), M); this.marks.frustumCulled = false; for (let i = 0; i < M; i++) { this.marks.setMatrixAt(i, nil); this.marks.setColorAt(i, new THREE.Color(1, 1, 1)); } scene.add(this.marks); this.prints = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 10).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x4a3a34, transparent: true, opacity: 0.22, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), M); this.prints.frustumCulled = false; for (let i = 0; i < M; i++) this.prints.setMatrixAt(i, nil); scene.add(this.prints);
    this.mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), toon(), N);
    this.mesh.frustumCulled = false; scene.add(this.mesh);
    const m = new THREE.Matrix4().makeScale(0, 0, 0), c = new THREE.Color(1, 1, 1);
    for (let i = 0; i < N; i++) { this.mesh.setMatrixAt(i, m); this.mesh.setColorAt(i, c); this.bits.push({ on: false, p: new THREE.Vector3(), v: new THREE.Vector3(), life: 0, max: 1, size: 0, g: 0, spin: 0, bounce: false }); }
  }
  private col = new THREE.Color();
  bit(x: number, y: number, z: number, vx: number, vy: number, vz: number, color: number, size: number, life: number, g = 11, bounce = false) {
    const i = this.next; this.next = (i + 1) % N;
    const b = this.bits[i];
    b.on = true; b.p.set(x, y, z); b.v.set(vx, vy, vz); b.life = b.max = life; b.size = size; b.g = g; b.spin = rand(-6, 6); b.bounce = bounce;
    this.mesh.setColorAt(i, this.col.set(color)); this.mesh.instanceColor!.needsUpdate = true;
  }
  splash(x: number, y: number, z: number, big: number) { for (let i = 0; i < 8 + big * 26; i++) { const a = rand(6.3), s = rand(0.4, 1.6) * (0.6 + big); this.bit(x, y, z, Math.cos(a) * s, rand(1.5, 4) * (0.6 + big * 0.8), Math.sin(a) * s, i % 3 ? 0xd3eeea : 0x8fccc8, rand(0.03, 0.08), rand(0.4, 0.8)); } }
  dust(x: number, y: number, z: number, n = 3) { for (let i = 0; i < n; i++) this.bit(x + rand(-0.1, 0.1), y + 0.05, z + rand(-0.1, 0.1), rand(-0.5, 0.5), rand(0.3, 0.9), rand(-0.5, 0.5), 0xe9dcc0, rand(0.03, 0.07), rand(0.25, 0.5), 0.6); }
  shards(x: number, y: number, z: number, color: number, wet = false) { for (let i = 0; i < 24; i++) { const a = rand(6.3), s = rand(0.8, 3); this.bit(x, y + 0.1, z, Math.cos(a) * s, rand(1.4, 4.4), Math.sin(a) * s, wet && i % 4 === 0 ? 0xf3ecdd : color, rand(0.035, 0.085), rand(1, 2), 12, true); } }
  confetti(x: number, y: number, z: number, n = 40) { const c = [0xd3588f, 0xeebf45, 0x3fb1a7, 0xc9483f, 0xf3ecdd, 0x86a35a]; for (let i = 0; i < n; i++) this.bit(x, y, z, rand(-3.4, 3.4), rand(4, 8.5), rand(-3.4, 3.4), c[i % 6], rand(0.05, 0.1), rand(2, 3.6), 5); }
  ring(x: number, y: number, z: number, r: number, color = 0xffffff) {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false }));
    m.position.set(x, y + 0.08, z); this.scene.add(m); this.rings.push({ m, age: 0, max: 0.55, r });
  }
  /** Rounded comic bubble. Emoji keep the message clear for a child who cannot read yet. */
  private texture(text: string, bg: string, fg: string) {
    const key = text + bg, old = this.tex.get(key);
    if (old) return old;
    const c = document.createElement('canvas'); let g = c.getContext('2d')!;
    const font = '800 76px "Baloo 2", "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
    g.font = font;
    // Longer lines wrap at the space nearest the middle.
    const row = [text]; if (g.measureText(text).width > 980) { let at = -1; for (let i = 0; i < text.length; i++) if (text[i] === ' ' && Math.abs(i - text.length / 2) < Math.abs(at - text.length / 2)) at = i; if (at > 0) row.splice(0, 1, text.slice(0, at), text.slice(at + 1)); }
    const more = (row.length - 1) * 78, w = Math.ceil(Math.max(...row.map(q => g.measureText(q).width))) + 76, h = 156 + more;
    c.width = w; c.height = h; g = c.getContext('2d')!; g.font = font;
    g.fillStyle = bg; g.beginPath(); g.roundRect(6, 6, w - 12, 112 + more, 50); g.fill();
    g.beginPath(); g.moveTo(w / 2 - 20, 112 + more); g.lineTo(w / 2 + 6, 150 + more); g.lineTo(w / 2 + 24, 112 + more); g.fill();
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; row.forEach((q, i) => g.fillText(q, w / 2, 69 + i * 78));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const out = { t, w, h }; this.tex.set(key, out); return out;
  }
  /** Paint and footprints do not shine after dark. */
  dim(k: number) { for (const m of [this.marks, this.prints]) (m.material as THREE.MeshBasicMaterial).color.setRGB(1 - k * 0.68, 1 - k * 0.62, 1 - k * 0.36); }
  get ambientCount() { return this.bubbles.filter(b => b.ambient && b.age < b.life).length; }
  say(at: THREE.Object3D, h: number, text: string, opt: { life?: number; size?: number; bg?: string; fg?: string; ambient?: boolean } = {}) {
    text = tr(text);
    const ambient = !!opt.ambient;
    for (const b of this.bubbles) if (b.at === at) b.age = b.life;
    if (ambient && this.ambientCount >= 2) return;
    const { t, w, h: th } = this.texture(text, opt.bg ?? '#fffaf0', opt.fg ?? '#33313a'), k = 0.5 * (opt.size ?? (ambient ? 0.85 : 1));
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, opacity: ambient ? 0.9 : 1 }));
    s.center.set(0.5, 0); s.renderOrder = 10; s.userData.w = (w / 156) * k * 1.35; s.userData.h = (th / 156) * k * 1.35; this.scene.add(s);
    this.bubbles.push({ s, at, h, age: 0, life: opt.life ?? 1.5, size: 1, ambient });
  }
  private m = new THREE.Matrix4(); private q = new THREE.Quaternion(); private e = new THREE.Euler(); private s = new THREE.Vector3();
  update(dt: number) {
    this.clock += dt; for (let i = 0; i < this.markEnd.length; i++) { const k = this.markEnd[i]; if (k && this.clock > k.t) { this.marks.setMatrixAt(i, this.m.makeScale(0, 0, 0)); this.marks.instanceMatrix.needsUpdate = true; delete this.markEnd[i]; } } for (let i = 0; i < this.printEnd.length; i++) if (this.printEnd[i] && this.clock > this.printEnd[i]) { this.printEnd[i] = 0; this.prints.setMatrixAt(i, this.m.makeScale(0, 0, 0)); this.prints.instanceMatrix.needsUpdate = true; }
    for (let i = 0; i < N; i++) {
      const b = this.bits[i]; if (!b.on) continue;
      b.life -= dt; b.v.y -= b.g * dt; b.p.addScaledVector(b.v, dt);
      if (b.g < 6) b.v.multiplyScalar(1 - 1.4 * dt);
      if (b.bounce) { const g = heightAt(b.p.x, b.p.z) + b.size; if (b.p.y < g) { b.p.y = g; b.v.set(b.v.x * 0.5, -b.v.y * 0.3, b.v.z * 0.5); } }
      if (b.life <= 0) b.on = false;
      const k = b.on ? b.size * Math.min(1, (b.life / b.max) * 2.5) : 0;
      this.mesh.setMatrixAt(i, this.m.compose(b.p, this.q.setFromEuler(this.e.set(b.spin * b.life, b.spin * b.life * 0.7, 0)), this.s.set(k, k * 0.8, k)));
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    this.bubbles = this.bubbles.filter(b => {
      b.age += dt;
      if (b.age >= b.life) { this.scene.remove(b.s); b.s.material.dispose(); return false; }
      const u = Math.min(1, b.age / 0.16), pop = u < 1 ? u * 1.25 : 1 + Math.max(0, 0.25 - (b.age - 0.16) * 2.4), out = Math.min(1, (b.life - b.age) / 0.12);
      b.s.scale.set(b.s.userData.w * pop * out, b.s.userData.h * pop * out, 1);
      if (b.at) { b.at.getWorldPosition(b.s.position); b.s.position.y += b.h; }
      return true;
    });
    this.rings = this.rings.filter(r => {
      r.age += dt; const u = r.age / r.max;
      if (u >= 1) { this.scene.remove(r.m); r.m.geometry.dispose(); (r.m.material as THREE.Material).dispose(); return false; }
      const k = r.r * (1 - (1 - u) ** 2); r.m.scale.set(k, 1, k); (r.m.material as THREE.MeshBasicMaterial).opacity = 0.7 * (1 - u); return true;
    });
  }
}
export const fx = new Effects();
