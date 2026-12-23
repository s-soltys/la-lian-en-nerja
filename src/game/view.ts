import * as THREE from 'three';
import { clamp, damp } from '../core/model';
import type { Game } from './game';

const PITCH = 0.7, SUN = new THREE.Vector3(-0.42, 0.78, 0.46).normalize();
/** One shared camera while the children are close; it opens into split screen when they wander apart. */
export class View {
  readonly renderer: THREE.WebGLRenderer; private cams = [this.cam(), this.cam()]; private at = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, 0)]; private mid = new THREE.Vector3(); private dist = 21; split = 0; private apart = false; private leftIs = 0; private sun: THREE.DirectionalLight; private fresh = true;
  private cam() { return new THREE.PerspectiveCamera(30, 1, 1, 260); }
  constructor(canvas: HTMLCanvasElement, private scene: THREE.Scene) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFShadowMap; this.renderer.setClearColor(0xcfe6e6);
    scene.fog = new THREE.Fog(0xcfe6e6, 62, 150); scene.background = new THREE.Color(0xcfe6e6);
    scene.add(new THREE.HemisphereLight(0xf4f1ff, 0xd9c6a4, 1.75)); this.sun = new THREE.DirectionalLight(0xfff0d2, 2.15); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.035; scene.add(this.sun, this.sun.target);
    this.resize(); addEventListener('resize', () => this.resize());
  }
  resize() { this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); this.renderer.setSize(innerWidth, innerHeight, false); }
  cut() { this.fresh = true; }
  private aim(c: THREE.PerspectiveCamera, p: THREE.Vector3, d: number) { c.position.set(p.x, p.y + 0.7 + Math.sin(PITCH) * d, p.z + Math.cos(PITCH) * d); c.lookAt(p.x, p.y + 0.7, p.z); }
  private light(p: THREE.Vector3, r: number) {
    // Snap to whole shadow texels, otherwise edges shimmer while the camera moves.
    const s = this.sun.shadow.camera; if (s.right !== r) { s.left = s.bottom = -r; s.right = s.top = r; s.near = 1; s.far = 130; s.updateProjectionMatrix(); }
    const right = new THREE.Vector3(0, 1, 0).cross(SUN).normalize(), up = SUN.clone().cross(right), px = (2 * r) / 2048, a = Math.round(p.dot(right) / px) * px, b = Math.round(p.dot(up) / px) * px;
    const q = right.multiplyScalar(a).add(up.multiplyScalar(b)).addScaledVector(SUN, p.dot(SUN)); this.sun.target.position.copy(q); this.sun.position.copy(q).addScaledVector(SUN, 60);
  }
  private fade(g: Game, dt: number) {
    const ps = g.players.filter(p => p.active), ray = new THREE.Ray(), hit = new THREE.Vector3();
    for (const b of g.village.scenery.buildings) {
      let hide = false;
      for (const p of ps) { const cam = this.cams[this.split > 0.5 && ps.length > 1 ? p.slot : 0].position; ray.origin.set(p.pos.x, p.pos.y + 0.6, p.pos.z); ray.direction.copy(cam).sub(ray.origin); const far = ray.direction.length(); ray.direction.normalize(); if (ray.intersectBox(b.box, hit) && hit.distanceTo(ray.origin) < far) hide = true; }
      b.fade = damp(b.fade, hide ? 0.28 : 1, 9, dt); const m = b.mesh.material as THREE.MeshLambertMaterial, clear = b.fade < 0.985; if (m.transparent !== clear) { m.transparent = clear; m.needsUpdate = true; } m.opacity = clear ? b.fade : 1;
    }
  }
  render(g: Game, dt: number, title: boolean) {
    const W = innerWidth, H = innerHeight, r = this.renderer, ps = g.players.filter(p => p.active), k = this.fresh ? 999 : 5.5;
    if (title || !ps.length) {
      const t = performance.now() / 1000, p = new THREE.Vector3(3 + Math.sin(t * 0.07) * 5, 1.6, -13 + Math.sin(t * 0.05) * 1.5); this.aim(this.cams[0], p, 25); this.light(p, 26); this.split = 0; this.draw(this.cams[0], 0, 0, W, H, W, H, 0); this.fresh = true; return;
    }
    const a = ps[0].pos, b = (ps[1] ?? ps[0]).pos, wide = W / H, sep = Math.hypot((a.x - b.x) / Math.max(1, wide * 0.72), (a.z - b.z) * 1.05);
    if (this.apart ? sep < 9.5 : sep > 13) { this.apart = !this.apart; if (this.apart) this.leftIs = g.players[0].pos.x <= g.players[1].pos.x ? 0 : 1; }
    if (ps.length < 2) this.apart = false;
    this.split = this.fresh ? +this.apart : clamp(this.split + (this.apart ? 1 : -1) * dt * 1.7);
    const s = this.split * this.split * (3 - 2 * this.split), want = 15.5 + clamp(sep - 3, 0, 11) * 1.25; this.dist = damp(this.dist, want, this.fresh ? 999 : 2.6, dt);
    this.mid.lerp(new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5), 1 - Math.exp(-k * dt)); for (const p of ps) this.at[p.slot].lerp(p.pos, 1 - Math.exp(-k * dt)); this.fresh = false; this.fade(g, dt);
    r.setScissorTest(false);
    if (s <= 0.001) { this.aim(this.cams[0], this.mid, this.dist); this.cams[1].position.copy(this.cams[0].position); this.light(this.mid, 15 + this.dist * 0.42); this.draw(this.cams[0], 0, 0, W, H, W, H, 0); return; }
    const d = this.dist + (15.5 - this.dist) * s;
    for (const side of [0, 1]) {
      const slot = side === 0 ? this.leftIs : 1 - this.leftIs, c = this.cams[slot], p = this.mid.clone().lerp(this.at[slot], s); this.aim(c, p, d); this.light(p, 15 + d * 0.42);
      this.draw(c, side * (W / 2), 0, W / 2, H, W, H, side === 0 ? (W / 4) * s : W / 2 - (W / 4) * s);
    }
  }
  /** Each half starts as a crop of the shared picture, so splitting never jumps. */
  private draw(c: THREE.PerspectiveCamera, x: number, y: number, w: number, h: number, W: number, H: number, off: number) {
    c.aspect = W / H; c.fov = W < H ? 46 : 30; if (w < W) c.setViewOffset(W, H, off, 0, w, h); else c.clearViewOffset(); c.updateProjectionMatrix();
    const r = this.renderer; r.setViewport(x, y, w, h); r.setScissor(x, y, w, h); r.setScissorTest(w < W); r.render(this.scene, c);
  }
}
