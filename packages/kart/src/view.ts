import * as THREE from 'three';
import { NIGHT, SUN } from '@kids/core/look';
import { angDiff, clamp, damp } from '@kids/core/model';
import type { RaceWorld, Racer } from './race';

interface ChaseState {
  yaw: number;
  dist: number;
  height: number;
  latShift: number;
  roll: number;
  fov: number;
  punch: number;
  fresh: boolean;
}

const mkChase = (): ChaseState => ({
  yaw: 0,
  dist: 6.1,
  height: 2.95,
  latShift: 0,
  roll: 0,
  fov: 57,
  punch: 0,
  fresh: true
});

export type LobbyStep = 'driver' | 'kart' | 'stage';

export class KartView {
  readonly renderer: THREE.WebGLRenderer;
  readonly cams: [THREE.PerspectiveCamera, THREE.PerspectiveCamera];
  private chase: [ChaseState, ChaseState] = [mkChase(), mkChase()];
  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;
  private orbitAngle = 0.55;
  private showTime = 0;

  lobbyStep: LobbyStep = 'driver';
  showroomPlayers: 1 | 2 = 1;

  constructor(canvas: HTMLCanvasElement, private world: RaceWorld) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    const PI = Math.PI;
    this.hemi = new THREE.HemisphereLight(0xe4e1f6, 0xf0dfd2, 0.78 * PI);
    this.sun = new THREE.DirectionalLight(0xfff3da, 0.44 * PI);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1536, 1536);
    this.sun.shadow.bias = -0.0005;
    this.sun.shadow.normalBias = 0.04;
    const sc = this.sun.shadow.camera;
    sc.left = sc.bottom = -55;
    sc.right = sc.top = 55;
    sc.near = 1;
    sc.far = 190;
    this.world.scene.add(this.hemi, this.sun, this.sun.target);
    this.world.scene.fog = new THREE.Fog(0xcfe9ee, 82, 260);
    this.world.scene.background = new THREE.Color(0xcfe9ee);

    this.cams = [
      new THREE.PerspectiveCamera(57, 1, 0.35, 420),
      new THREE.PerspectiveCamera(57, 1, 0.35, 420)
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

  punch(slot: 0 | 1, strength: number) {
    if (this.world.gentle) return;
    this.chase[slot].punch = Math.max(this.chase[slot].punch, clamp(strength, 0.2, 1.0));
  }

  /** Snap directional sun target to exact shadow-map texel grid so shadows never shimmer! */
  private updateSun(focus: THREE.Vector3) {
    const texelSize = 110 / 1536;
    const sx = Math.round(focus.x / texelSize) * texelSize;
    const sy = Math.round(focus.y / texelSize) * texelSize;
    const sz = Math.round(focus.z / texelSize) * texelSize;
    this.sun.target.position.set(sx, sy, sz);
    this.sun.position.set(sx + SUN.x * 78, sy + SUN.y * 78, sz + SUN.z * 78);
    this.sun.target.updateMatrixWorld();
  }

  /** Locked-offset polar chase camera anchored strictly to interpolated (visX, visY, visZ, visYaw) — zero lag oscillation! */
  private aimChase(cam: THREE.PerspectiveCamera, st: ChaseState, r: Racer, dt: number, split: boolean) {
    const boostOn = !this.world.gentle && (r.boostTime > 0 || r.starTime > 0);
    const speedFrac = clamp(Math.abs(r.speed) / 26, 0, 1.25);
    const baseFov = split ? 61 : 56;
    const targetFov = baseFov + speedFrac * 6 + (boostOn ? 8 : 0) + st.punch * 5;
    st.fov = damp(st.fov, targetFov, 7, dt);
    if (Math.abs(cam.fov - st.fov) > 0.04) {
      cam.fov = st.fov;
      cam.updateProjectionMatrix();
    }

    st.punch = Math.max(0, st.punch - dt * 3.8);

    // Smooth countdown camera swoop from elevated grid hero shot down into locked chase view
    const cdFrac = this.world.phase === 'countdown' ? clamp(this.world.countdown / 3.0, 0, 1) : 0;
    const cdEase = cdFrac * cdFrac;
    const cdYawOff = cdEase * (r.humanSlot === 1 ? -0.44 : 0.44);

    // Tunnel-safe chase camera: tighten & keep strictly inside the vaulted tunnel walls on curved exits!
    const track = this.world.track;
    const uNow = r.trackS / track.length;
    const inTunnel = track.isInTunnel(uNow, 0.036);

    const followYaw = (r.finished ? r.visYaw + Math.PI * 0.78 : r.visYaw) + cdYawOff;
    if (st.fresh) {
      st.yaw = followYaw;
      st.dist = (split ? 6.4 : 6.0) + cdEase * 2.5;
      st.height = 2.95 + cdEase * 3.2;
      st.latShift = 0;
      st.roll = 0;
      st.fresh = false;
    } else {
      const diff = angDiff(st.yaw, followYaw);
      const yawRate = r.finished ? 2.8 : (inTunnel ? 13.5 : 9.2);
      st.yaw += diff * (1 - Math.exp(-yawRate * Math.max(0.001, dt)));
    }

    let wantDist = r.finished
      ? 6.2
      : (split ? 6.5 : 6.0) + (r.grounded ? 0 : 0.75) - (boostOn ? 0.35 : 0) - st.punch * 0.3 + cdEase * 2.5;
    let wantHeight = r.finished
      ? 2.5
      : (split ? 3.1 : 2.9) + (r.grounded ? 0 : 0.35) + cdEase * 3.2;
    let wantLat = r.finished ? 0 : clamp(-r.steer * 0.55 - r.driftDir * 0.35, -0.75, 0.75);
    const wantRoll = (this.world.gentle || r.finished || inTunnel) ? 0 : clamp(-r.steer * 0.028, -0.035, 0.035);

    if (inTunnel) {
      wantDist = Math.min(wantDist, split ? 5.05 : 4.7);
      wantHeight = Math.min(wantHeight, 2.35);
      wantLat = 0;
    }

    st.dist = damp(st.dist, wantDist, inTunnel ? 11 : 8, dt);
    st.height = damp(st.height, wantHeight, inTunnel ? 11 : 7, dt);
    st.latShift = damp(st.latShift, wantLat, 8, dt);
    st.roll = damp(st.roll, wantRoll, 7, dt);

    const sinY = Math.sin(st.yaw), cosY = Math.cos(st.yaw);
    const rx = cosY, rz = -sinY;

    let tx = r.visX - sinY * st.dist + rx * st.latShift;
    let ty = Math.max(r.visY + 1.9, r.visY + st.height);
    let tz = r.visZ - cosY * st.dist + rz * st.latShift;

    // Clamp camera position strictly inside curved tunnel interior walls & ceiling!
    const camProj = track.project(tx, tz, r.trackIdx);
    if (inTunnel || track.isInTunnel(camProj.s / track.length, 0.036)) {
      const maxLat = track.def.halfWidth - 0.15;
      if (Math.abs(camProj.lat) > maxLat) {
        const cl = clamp(camProj.lat, -maxLat, maxLat);
        tx = camProj.center.x + camProj.right.x * cl;
        tz = camProj.center.z + camProj.right.z * cl;
      }
      ty = clamp(ty, camProj.y + 1.55, camProj.y + 3.55);
    }

    const lx = r.visX + Math.sin(r.visYaw) * 3.8;
    const ly = r.visY + 1.1;
    const lz = r.visZ + Math.cos(r.visYaw) * 3.8;

    cam.position.set(tx, ty, tz);
    cam.lookAt(lx, ly, lz);
    if (Math.abs(st.roll) > 0.0005) {
      cam.rotateZ(st.roll);
    }
  }

  private renderHeroTurntable(cam: THREE.PerspectiveCamera, r: Racer, aspect: number, closeDriver: boolean) {
    cam.aspect = aspect;
    cam.fov = closeDriver ? 42 : 44;
    cam.updateProjectionMatrix();

    // Gentle front 3/4 turntable sweep so player sees smiling driver face AND whole vehicle!
    const sweep = Math.sin(this.showTime * (closeDriver ? 0.55 : 0.72)) * (closeDriver ? 0.42 : 0.68);
    const ang = r.yaw + (closeDriver ? 0.36 : 0.72) + sweep;
    const dist = closeDriver ? 4.25 : 4.95;
    const elev = closeDriver ? 1.55 : 1.85;
    const lookY = closeDriver ? 1.0 : 0.72;
    const dropShift = closeDriver ? 0.32 : 0.42;

    cam.position.set(
      r.x + Math.sin(ang) * dist,
      r.y + elev,
      r.z + Math.cos(ang) * dist
    );
    cam.lookAt(r.x, r.y + lookY - dropShift, r.z);
  }

  render(dt: number) {
    const w = innerWidth, h = innerHeight;
    this.showTime += dt;

    // LOBBY: Live 3D Showroom on steps 'driver' & 'kart', scenic track orbit on step 'stage'!
    if (this.world.phase === 'lobby') {
      if ((this.lobbyStep === 'driver' || this.lobbyStep === 'kart') && this.world.racers.length >= 1) {
        const closeDriver = this.lobbyStep === 'driver';
        if (this.showroomPlayers === 2 && this.world.racers.length >= 2) {
          const halfW = Math.floor(w / 2);
          const mid = this.world.racers[0].mesh.root.position.clone().add(this.world.racers[1].mesh.root.position).multiplyScalar(0.5);
          this.updateSun(mid);
          this.renderer.setScissorTest(true);
          for (let i = 0; i < 2; i++) {
            const vx = i === 0 ? 0 : halfW;
            const vw = i === 0 ? halfW : w - halfW;
            this.renderHeroTurntable(this.cams[i], this.world.racers[i], vw / h, closeDriver);
            this.renderer.setViewport(vx, 0, vw, h);
            this.renderer.setScissor(vx, 0, vw, h);
            this.renderer.render(this.world.scene, this.cams[i]);
          }
          this.renderer.setScissorTest(false);
          return;
        }
        this.renderHeroTurntable(this.cams[0], this.world.racers[0], w / h, closeDriver);
        this.updateSun(this.world.racers[0].mesh.root.position);
        this.renderer.setScissorTest(false);
        this.renderer.setViewport(0, 0, w, h);
        this.renderer.render(this.world.scene, this.cams[0]);
        return;
      }

      // Scenic elevated track flyover for Stage Select step
      this.orbitAngle += dt * 0.16;
      const cam = this.cams[0];
      cam.aspect = w / h;
      cam.fov = 50;
      cam.updateProjectionMatrix();
      const b = this.world.track.bounds;
      const dist = 56;
      cam.position.set(b.cx + Math.sin(this.orbitAngle) * dist, 28, b.cz + Math.cos(this.orbitAngle) * dist);
      cam.lookAt(b.cx, 4.5, b.cz);
      this.updateSun(new THREE.Vector3(b.cx, 4, b.cz));
      this.renderer.setScissorTest(false);
      this.renderer.setViewport(0, 0, w, h);
      this.renderer.render(this.world.scene, cam);
      return;
    }

    // PODIUM: Celebratory heroic low-angle arc framing all 3 podium winners clearly left of the scoreboard!
    if (this.world.phase === 'podium') {
      this.orbitAngle += dt * 0.2;
      const cam = this.cams[0];
      cam.aspect = w / h;
      cam.fov = 48;
      cam.updateProjectionMatrix();
      const ref = this.world.track.sampleAt(12);
      const ang = ref.yaw + Math.PI + Math.sin(this.orbitAngle) * 0.28;
      const right = ref.right;
      cam.position.set(
        ref.p.x + Math.sin(ang) * 12.6 + right.x * 2.1,
        ref.p.y + 3.4,
        ref.p.z + Math.cos(ang) * 12.6 + right.z * 2.1
      );
      cam.lookAt(ref.p.x + right.x * 2.1, ref.p.y + 1.55, ref.p.z + right.z * 2.1);
      this.updateSun(ref.p);
      this.renderer.setScissorTest(false);
      this.renderer.setViewport(0, 0, w, h);
      this.renderer.render(this.world.scene, cam);
      return;
    }

    const humans = this.world.racers.filter(r => r.humanSlot >= 0).sort((a, b) => a.humanSlot - b.humanSlot);
    if (humans.length === 0) return;

    if (humans.length === 1) {
      const cam = this.cams[0];
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
      this.aimChase(cam, this.chase[0], humans[0], dt, false);
      this.updateSun(new THREE.Vector3(humans[0].visX, humans[0].visY, humans[0].visZ));
      this.renderer.setScissorTest(false);
      this.renderer.setViewport(0, 0, w, h);
      this.renderer.render(this.world.scene, cam);
      return;
    }

    // 2-Player side-by-side split screen!
    const halfW = Math.floor(w / 2);
    const mid = new THREE.Vector3(
      (humans[0].visX + humans[1].visX) * 0.5,
      (humans[0].visY + humans[1].visY) * 0.5,
      (humans[0].visZ + humans[1].visZ) * 0.5
    );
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
