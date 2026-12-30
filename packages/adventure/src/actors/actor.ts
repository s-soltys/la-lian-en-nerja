import * as THREE from 'three';
import { angDiff, clamp, damp } from '../core/model';
import { G, RAPIER, STEP, ray, world } from '../core/physics';
import { audio } from '../core/audio';
import { fx } from '../game/fx';
import type { Prop } from '../world/props';
import { BERLIN, PL, TOY, TRAIN } from '../core/level';
import { snowAt } from '../world/ziemia';
import { groundY, waterAt } from '../world/terrain';
import { Rig, type LookId } from './person';

const FLIP = new THREE.Quaternion(1, 0, 0, 0);
/** Anyone with two legs: a capsule that is steered by velocity, with a rig on top. */
export abstract class Actor {
  abstract readonly isPlayer: boolean;
  readonly rig: Rig; readonly body: RAPIER.RigidBody; readonly col: RAPIER.Collider;
  readonly pos = new THREE.Vector3(); private prev = new THREE.Vector3();
  yaw = 0; vel = new THREE.Vector3(); grounded = true; wading = 0; held: Prop | null = null; hat: Prop | null = null;
  readonly r: number; readonly half: number; ghost = false; t = 0;
  protected wantX = 0; protected wantZ = 0;
  constructor(scene: THREE.Scene, look: LookId, x: number, y: number, z: number, r: number, mass: number) {
    this.rig = new Rig(look); scene.add(this.rig.root);
    this.r = r; this.half = Math.max(0.05, this.rig.height * 0.92 / 2 - r);
    this.pos.set(x, y, z); this.prev.copy(this.pos);
    this.body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, y + this.half + r + 0.02, z).lockRotations().setCanSleep(false));
    this.col = world.createCollider(RAPIER.ColliderDesc.capsule(this.half, r).setMass(mass).setFriction(0).setRestitution(0).setCollisionGroups(G.actor), this.body);
    this.rig.onStep = () => { if (!this.grounded) return; this.tread(); audio.step(this.wading > 0.05); if (this.wading > 0.05) fx.splash(this.pos.x, this.pos.y + this.wading, this.pos.z, 0.05); else if (this.rig.speed > 3.4) fx.dust(this.pos.x, this.pos.y, this.pos.z, 2); };
  }
  private foot = 1; private wetTill = 0; private ink: { c: number; left: number } | null = null; /** Told about every painted footprint. */ onPrint: ((x: number, z: number, yaw: number, c: number) => void) | null = null;
  /** Step into paint. */ dip(c: number, left = 14) { this.ink = { c, left }; }
  /** Sand, water and paint all leave tracks. */
  private tread() {
    const { x, y, z } = this.pos, g = groundY(x, z, y); if (this.wading > 0.05) { this.wetTill = this.t + 7; this.ink = null; return; } if (y > g + 0.12) return; this.foot = -this.foot; const px = x + Math.cos(this.yaw) * 0.09 * this.foot, pz = z - Math.sin(this.yaw) * 0.09 * this.foot;
    const c = fx.paintAt(x, z); if (c !== null) this.ink = { c, left: 14 }; if (this.ink) { fx.mark(px, pz, 0.065, 0.11, this.yaw, this.ink.c, 45); this.onPrint?.(px, pz, this.yaw, this.ink.c); if (--this.ink.left <= 0) this.ink = null; } else if (this.t < this.wetTill) fx.print(px, pz, this.yaw, 6); else if (PL ? snowAt(x, z) : TOY || TRAIN || BERLIN ? false : g < -3.2 && z > 22) fx.print(px, pz, this.yaw, 18);
  }
  /** Ghosts are moved by hand: sitting on something, falling into the sea. */
  setGhost(on: boolean) {
    if (this.ghost === on) return;
    this.ghost = on; this.body.setBodyType(on ? RAPIER.RigidBodyType.KinematicPositionBased : RAPIER.RigidBodyType.Dynamic, true);
    this.col.setEnabled(!on);
  }
  place(x: number, y: number, z: number) { this.body.setTranslation({ x, y: y + this.half + this.r, z }, true); this.pos.set(x, y, z); }
  teleport(x: number, y: number, z: number) { this.place(x, y, z); this.prev.copy(this.pos); this.vel.set(0, 0, 0); if (!this.ghost) this.body.setLinvel({ x: 0, y: 0, z: 0 }, true); }
  turn(to: number, rate: number) { this.yaw += clamp(angDiff(this.yaw, to), -rate * STEP, rate * STEP); }
  protected drive(accel = 11) {
    if (this.ghost) return;
    const v = this.body.linvel(), k = this.grounded ? accel : accel * 0.4;
    this.vel.x = damp(v.x, this.wantX, k, STEP); this.vel.z = damp(v.z, this.wantZ, k, STEP); this.vel.y = v.y;
    this.body.setLinvel(this.vel, true);
  }
  /** Runs after the physics step. */
  settle(t: number) {
    this.t += STEP; this.prev.copy(this.pos);
    if (!this.ghost) {
      const p = this.body.translation(), v = this.body.linvel(), foot = this.half + this.r;
      this.pos.set(p.x, p.y - foot, p.z); this.vel.set(v.x, v.y, v.z);
      const d = ray(p.x, p.y, p.z, 0, -1, 0, foot + 0.4, G.raySolid);
      this.grounded = d !== null && d < foot + 0.14 && v.y < 2.5;
    }
    const w = waterAt(this.pos.x, this.pos.z, t); this.wading = w === null ? 0 : Math.max(0, w - this.pos.y);
    this.rig.speed = this.ghost ? 0 : Math.hypot(this.vel.x, this.vel.z); this.rig.air = !this.grounded && !this.ghost;
    this.rig.vy = this.rig.air ? this.vel.y : 0;
    this.carry();
  }
  private hp = new THREE.Vector3(); private hq = new THREE.Quaternion(); private e = new THREE.Euler();
  /** Keep carried things in the hands and hats on heads. */
  protected carry() {
    this.rig.root.position.copy(this.pos); this.rig.root.rotation.y = this.yaw; this.rig.root.updateMatrixWorld(true);
    if (this.held && this.held.def.kind !== 'drag' || (this.held && !this.isPlayer)) {
      const h = this.held!;
      this.rig.hold.getWorldPosition(this.hp); this.hp.x += Math.sin(this.yaw) * h.radius * 0.6; this.hp.z += Math.cos(this.yaw) * h.radius * 0.6;
      const [a, b, c] = h.def.turn ?? [0, 0, 0];
      h.body.setNextKinematicTranslation(this.hp); h.body.setNextKinematicRotation(this.hq.setFromEuler(this.e.set(a, this.yaw + b, c, 'YXZ')));
    }
    if (this.hat) {
      this.rig.hatSpot.getWorldPosition(this.hp); this.rig.hatSpot.getWorldQuaternion(this.hq); this.hp.y += 0.05; if (this.hat.def.kind !== 'hat') { this.hq.multiply(FLIP); this.hp.y -= 0.02; }
      this.hat.body.setNextKinematicTranslation(this.hp); this.hat.body.setNextKinematicRotation(this.hq);
    }
  }
  frame(dt: number, alpha: number) {
    this.rig.root.position.lerpVectors(this.prev, this.pos, alpha); this.rig.root.rotation.y += angDiff(this.rig.root.rotation.y, this.yaw) * Math.min(1, dt * 24);
    this.rig.update(dt);
  }
  dist(x: number, z: number) { return Math.hypot(this.pos.x - x, this.pos.z - z); }
}
