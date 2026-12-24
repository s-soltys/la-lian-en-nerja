import * as THREE from 'three';
import { NIGHT, SUN } from '@kids/core/look';
import { angDiff, damp } from '@kids/core/model';
import type { RaceWorld, Racer } from './race';

interface ChaseState {
  yaw: number;
  pos: THREE.Vector3;
  look: THREE.Vector3;
  fov: number;
  fresh: boolean;
}

const mkChase = (): ChaseState => ({
  yaw: 0,
  pos: new THREE.Vector3(),
  look: new THREE.Vector3(),
  fov: 58,
  fresh: true
});

export class KartView {
  readonly renderer: THREE.WebGLRenderer;
  private cams: [THREE.PerspectiveCamera, THREE.PerspectiveCamera];
  private chase: [ChaseState, ChaseState] = [mkChase(), mkChase()];
  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;
  private orbitAngle = 2.65;

  constructor(canvas: HTMLCanvasElement, private world: RaceWorld) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    const PI = Math.PI;
    this.hemi = new THREE.HemisphereLight(0xe4e1f6, 0xf0dfd2, 0.78 * PI);
    this.sun = new THREE.DirectionalLight(0xfff3da, 0.42 * PI);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1536, 1536);
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.04;
    const sc = this.sun.shadow.camera;
    sc.left = sc.bottom = -55;
    sc.right = sc.top = 55;
    sc.near = 1;
    sc.far = 180;
    this.world.scene.add(this.hemi, this.sun, this.sun.target);
    this.world.scene.fog = new THREE.Fog(0xcfe9ee, 65, 225);
    this.world.scene.background = new THREE.Color(0xcfe9ee);

    this.cams = [
      new THREE.PerspectiveCamera(58, 1, 0.4, 340),
      new THREE.PerspectiveCamera(58, 1, 0.4, 340)
    ];

    this.resize();
    addEventListener('resize', () => this.resize());
    this.applySky();
  }

  resize() {
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    this.renderer.setSize(innerWidth, innerHeight, false);
  }

  applySky() {
    const s = this.world.stage.sky;
    const PI = Math.PI;
    this.hemi.color.setHex(s.up);
    this.hemi.groundColor.setHex(s.down);
    this.hemi.intensity = (s.night ? 0.56 : 0.78) * PI;
    this.sun.color.setHex(s.sun);
    this.sun.intensity = (s.night ? 0.34 : 0.44) * PI;
    NIGHT.value = s.night ?? 0;
    (this.world.scene.background as THREE.Color).setHex(s.fog);
    (this.world.scene.fog as THREE.Fog).color.setHex(s.fog);
  }

  snap() {
    this.chase[0].fresh = true;
    this.chase[1].fresh = true;
    this.applySky();
  }

  private updateSun(focus: THREE.Vector3) {
    this.sun.target.position.copy(focus);
    this.sun.position.copy(focus).addScaledVector(SUN, 75);
  }

  private aimChase(cam: THREE.PerspectiveCamera, st: ChaseState, r: Racer, dt: number, split: boolean) {
    const baseFov = split ? 64 : 58;
    const boostFov = (r.boostTime > 0 || r.starTime > 0) ? 11 : 0;
    st.fov = damp(st.fov, baseFov + boostFov, 6, dt);
    if (Math.abs(cam.fov - st.fov) > 0.05) {
      cam.fov = st.fov;
      cam.updateProjectionMatrix();
    }

    const followYaw = r.finished ? r.yaw + Math.PI * 0.78 : r.yaw;
    if (st.fresh) {
      st.yaw = followYaw;
    } else {
      const diff = angDiff(st.yaw, followYaw);
      st.yaw += diff * (1 - Math.exp(-(r.finished ? 2.5 : 7.5) * dt));
    }

    const dist = r.finished ? 6.4 : split ? 6.9 : 6.5;
    const height = r.finished ? 2.6 : 3.2;
    const tx = r.x - Math.sin(st.yaw) * dist;
    const ty = r.y + height;
    const tz = r.z - Math.cos(st.yaw) * dist;

    const lx = r.x + Math.sin(r.yaw) * 3.4;
    const ly = r.y + 1.15;
    const lz = r.z + Math.cos(r.yaw) * 3.4;

    if (st.fresh) {
      st.pos.set(tx, ty, tz);
      st.look.set(lx, ly, lz);
      st.fresh = false;
    } else {
      const k = 1 - Math.exp(-12 * dt);
      st.pos.lerp(new THREE.Vector3(tx, ty, tz), k);
      st.look.lerp(new THREE.Vector3(lx, ly, lz), k);
    }

    cam.position.copy(st.pos);
    cam.lookAt(st.look);
  }

  render(dt: number) {
    const w = innerWidth, h = innerHeight;
    const humans = this.world.racers.filter(r => r.humanSlot >= 0).sort((a, b) => a.humanSlot - b.humanSlot);

    if (this.world.phase === 'lobby' || this.world.phase === 'podium' || humans.length === 0) {
      this.orbitAngle += dt * (this.world.phase === 'podium' ? 0.35 : 0.22);
      const cam = this.cams[0];
      cam.aspect = w / h;
      cam.fov = 46;
      cam.updateProjectionMatrix();

      const target = new THREE.Vector3();
      if (this.world.racers.length) {
        for (const r of this.world.racers) target.add(r.mesh.root.position);
        target.divideScalar(this.world.racers.length);
      } else {
        target.copy(this.world.track.samples[0].p);
      }

      const dist = this.world.phase === 'podium' ? 10.5 : 14.5;
      const elev = this.world.phase === 'podium' ? 3.8 : 5.2;
      cam.position.set(
        target.x + Math.sin(this.orbitAngle) * dist,
        target.y + elev,
        target.z + Math.cos(this.orbitAngle) * dist
      );
      cam.lookAt(target.x, target.y + 1.0, target.z);
      this.updateSun(target);

      this.renderer.setScissorTest(false);
      this.renderer.setViewport(0, 0, w, h);
      this.renderer.render(this.world.scene, cam);
      return;
    }

    if (humans.length === 1) {
      const cam = this.cams[0];
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
      this.aimChase(cam, this.chase[0], humans[0], dt, false);
      this.updateSun(humans[0].mesh.root.position);
      this.renderer.setScissorTest(false);
      this.renderer.setViewport(0, 0, w, h);
      this.renderer.render(this.world.scene, cam);
      return;
    }

    // 2-Player side-by-side split screen!
    const halfW = Math.floor(w / 2);
    const mid = humans[0].mesh.root.position.clone().add(humans[1].mesh.root.position).multiplyScalar(0.5);
    this.updateSun(mid);
    this.renderer.setScissorTest(true);

    for (let i = 0; i < 2; i++) {
      const cam = this.cams[i];
      const vx = i === 0 ? 0 : halfW;
      const vw = i === 0 ? halfW : w - halfW;
      cam.aspect = vw / h;
      cam.updateProjectionMatrix();
      this.aimChase(cam, this.chase[i], humans[i], dt, true);
      this.renderer.setViewport(vx, 0, vw, h);
      this.renderer.setScissor(vx, 0, vw, h);
      this.renderer.render(this.world.scene, cam);
    }
    this.renderer.setScissorTest(false);
  }
}
