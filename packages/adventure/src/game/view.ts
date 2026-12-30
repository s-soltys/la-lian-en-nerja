import * as THREE from 'three';
import { KIDS, SUN, addLights } from '../core/look';
import { clamp, damp } from '../core/model';
import { heightAt } from '../world/terrain';
import { SIGHTS } from '../world/map';
import { here } from '../core/level';
import type { Game } from './game';

const PITCH = 0.7, SKY = 0xcfe9ee;
/** One camera for both children. They cannot walk out of each other's picture, so it never splits. */
export class View {
  readonly renderer: THREE.WebGLRenderer; private cam = new THREE.PerspectiveCamera(30, 1, 1, 340); private mid = new THREE.Vector3(); private dist = 20; private sun: THREE.DirectionalLight; private fresh = true;
  private up = 0;
  /** Where the camera looks. */
  readonly focus = this.mid;
  constructor(canvas: HTMLCanvasElement, private scene: THREE.Scene) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFShadowMap;
    scene.fog = new THREE.Fog(SKY, 60, 190); scene.background = new THREE.Color(SKY);
    this.sun = addLights(scene); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.035;
    this.resize(); addEventListener('resize', () => this.resize());
  }
  /** Sharpness, shadow size, and how often shadows are redrawn. Slow computers move down this list. */
  private static LEVELS: [ratio: number, shadow: number, every: number][] = [[1.75, 2048, 1], [1.25, 2048, 1], [1, 1536, 2], [0.8, 1024, 2], [0.62, 1024, 3]];
  level = 0; private took = 0; private frames = 0; private before = 0; private from = 0; private slow = 0; private settled = false; private tick = 0;
  private quality(n: number) {
    this.level = n; const [, size, every] = View.LEVELS[n], sh = this.sun.shadow; this.renderer.shadowMap.autoUpdate = every === 1; if (sh.mapSize.x !== size) { sh.mapSize.set(size, size); sh.map?.dispose(); sh.map = null; } this.resize();
  }
  /** Watch the frame rate for two seconds at a time. A step down that does not help is taken back: then the picture was not the problem. */
  private watch(dt: number) {
    if (this.settled || document.hidden || dt <= 0) { this.took = this.frames = 0; return; } this.took += dt; this.frames++; if (this.took < 2 || this.frames < 12) return;
    const ms = (this.took / this.frames) * 1000; this.took = this.frames = 0; if (this.tick < 200) return; // still loading
    if (this.before && ms > this.before * 0.93) { this.quality(this.from); this.settled = true; return; }
    this.before = 0; this.slow = ms > 21.5 ? this.slow + 1 : 0; if (this.slow < 2 || this.level === View.LEVELS.length - 1) return;
    let n = this.level + 1; if (n === 1 && devicePixelRatio <= View.LEVELS[1][0]) n = 2; this.before = ms; this.from = this.level; this.slow = 0; this.quality(n);
  }
  resize() { this.renderer.setPixelRatio(Math.min(devicePixelRatio, View.LEVELS[this.level][0])); this.renderer.setSize(innerWidth, innerHeight, false); this.cam.aspect = innerWidth / innerHeight; this.cam.fov = innerWidth < innerHeight ? 46 : 30; this.cam.updateProjectionMatrix(); }
  cut() { this.fresh = true; }
  private aim(p: THREE.Vector3, d: number, pitch = PITCH) { this.cam.position.set(p.x, p.y + 0.7 + Math.sin(pitch) * d, p.z + Math.cos(pitch) * d); this.cam.lookAt(p.x, p.y + 0.7, p.z); }
  private light(p: THREE.Vector3, r: number) {
    // Snap to whole shadow texels, otherwise edges shimmer while the camera moves.
    const s = this.sun.shadow.camera; if (Math.abs(s.right - r) > 0.4) { s.left = s.bottom = -r; s.right = s.top = r; s.near = 1; s.far = 150; s.updateProjectionMatrix(); } r = s.right;
    const right = new THREE.Vector3(0, 1, 0).cross(SUN).normalize(), up = SUN.clone().cross(right), px = (2 * r) / this.sun.shadow.mapSize.x, a = Math.round(p.dot(right) / px) * px, b = Math.round(p.dot(up) / px) * px;
    const q = right.multiplyScalar(a).add(up.multiplyScalar(b)).addScaledVector(SUN, p.dot(SUN)); this.sun.target.position.copy(q); this.sun.position.copy(q).addScaledVector(SUN, 70);
  }
  render(g: Game, dt: number, title: boolean) {
    const ps = g.players.filter(p => p.active), k = this.fresh ? 999 : 5.5, v = new THREE.Vector3();
    if (title || !ps.length) {
      const t = performance.now() / 1000; const [x, y, z, sx, d, pitch] = here([-26, 1.4, 11, 5, 27, 0.5], { pila: [-3, 1, 22, 4, 32, 0.5], zabawki: [24, 2, 8, 9, 46, 0.46], pociag: [6, 2, 0, 8, 26, 0.34], berlin: [-2, 1.5, -14, 5, 38, 0.44], zombie: [0, 1.6, -12, 6, 36, 0.46] }); this.mid.set(x + Math.sin(t * 0.07) * sx, y, z + Math.sin(t * 0.05) * 2); this.aim(this.mid, d, pitch); this.light(this.mid, 32); for (const q of KIDS.value) q.w = 0; this.fresh = true;
    } else {
      const a = ps[0].pos, b = (ps[1] ?? ps[0]).pos, wide = this.cam.aspect, sep = Math.hypot((a.x - b.x) / Math.max(1, wide * 0.72), (a.z - b.z) * 1.05), high = Math.max(0, Math.max(a.y - heightAt(a.x, a.z), b.y - heightAt(b.x, b.z)) - 2.5);
      let back = 0; const lean = new THREE.Vector3(); for (const s of SIGHTS) { const u = Math.max(...ps.map(p => clamp((s.r - p.dist(s.x, s.z)) / 3))), w = u * u * (3 - 2 * u); back += s.back * w; lean.x += s.dx * w; lean.z += s.dz * w; }
      this.dist = damp(this.dist, 15.5 + back + clamp(sep - 3, 0, 12) * 1.25 + Math.min(high, 12) * 1.1, this.fresh ? 999 : 2.6, dt); this.mid.lerp(v.addVectors(a, b).multiplyScalar(0.5).add(lean), 1 - Math.exp(-k * dt)); if (dt > 0) this.fresh = false;
      // Looking up at the fireworks.
      this.up = damp(this.up, g.night.sky, 3, dt); if (this.up > 0.002) { const u = this.up; this.aim(v.copy(this.mid).setY(this.mid.y + u * 4.6), this.dist + u * 9, PITCH + (0.13 - PITCH) * u); } else this.aim(this.mid, this.dist); this.light(v.copy(this.mid).setZ(this.mid.z - 3), Math.round((16 + this.dist * 0.46) / 2) * 2);
      g.players.forEach((p, i) => { const q = KIDS.value[i]; if (p.active) { const r = p.rig.root.position; q.set(r.x, r.y + 0.6, r.z, 2.25); } else q.w = 0; });
    }
    this.watch(dt); const every = View.LEVELS[this.level][2]; if (every > 1) this.renderer.shadowMap.needsUpdate = this.tick % every === 0; this.tick++;
    g.village.scenery.melt(ps.map(p => p.pos), dt); this.renderer.render(this.scene, this.cam);
  }
}
