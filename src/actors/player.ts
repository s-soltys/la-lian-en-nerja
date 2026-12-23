import * as THREE from 'three';
import { angDiff, clamp, rand } from '../core/model';
import { audio } from '../core/audio';
import { RAPIER, STEP, ray, world } from '../core/physics';
import type { Controls } from '../core/input';
import { input } from '../core/input';
import { fx } from '../game/fx';
import type { Game } from '../game/game';
import type { Prop } from '../world/props';
import { TRAMPOLINE } from '../world/map';
import { waterAt } from '../world/terrain';
import { Actor } from './actor';
import { LOOKS } from './person';

const RUN = 5.1;
export const TINT = [0xec5ea6, 0x35b5ab];

export class Player extends Actor {
  readonly isPlayer = true; active = false;
  private act: { anim: 'ola' | 'throw' | 'kick' | 'reach'; until: number } | null = null;
  private charge = 0; private joint: RAPIER.ImpulseJoint | null = null; private coyote = 0; private jumpWish = 0;
  olaAt = -9; private olaTimes: number[] = []; swing: RAPIER.RigidBody | null = null;
  target: Prop | null = null; private marker: THREE.Mesh; use: { x: number; y: number; z: number; use: (p: Player) => void } | null = null;
  constructor(readonly game: Game, readonly slot: 0 | 1, x: number, z: number) {
    super(game.scene, slot === 0 ? LOOKS.gaia : LOOKS.elian, x, 0, z, 0.25, 26);
    this.marker = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.16, 4).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: TINT[slot], depthTest: false, transparent: true }));
    this.marker.renderOrder = 9; this.marker.visible = false; game.scene.add(this.marker);
    this.setActive(false);
  }
  setActive(on: boolean) { this.active = on; this.rig.root.visible = on; if (!on) { this.drop(); this.marker.visible = false; } this.setGhost(!on); if (!on) this.teleport(this.pos.x, -40, this.pos.z); }

  fixed(c: Controls) {
    if (!this.active) return;
    const now = this.game.time, mag = Math.min(1, Math.hypot(c.x, c.y));
    if (this.swing) { this.ride(c); return; }
    let speed = RUN;
    if (this.held) speed *= this.held.def.kind === 'drag' ? 0.62 - Math.min(0.2, this.held.def.mass * 0.014) : this.held.def.mass > 2.5 ? 0.74 : 0.95;
    if (this.wading > 0.12) speed *= 0.62;
    if (this.charge > 0) speed *= 0.45;
    this.wantX = c.x * speed; this.wantZ = c.y * speed;
    this.drive();
    const dragging = this.held?.def.kind === 'drag';
    if (dragging) { const p = this.held!.pos; this.turn(Math.atan2(p.x - this.pos.x, p.z - this.pos.z), 9); if (this.dist(p.x, p.z) > 2.6) this.drop(); }
    else if (mag > 0.1) this.turn(Math.atan2(c.x, c.y), 15);

    // Jump, with a little forgiveness on both sides.
    this.coyote = this.grounded ? 0.12 : this.coyote - STEP; this.jumpWish = c.hit.jump ? 0.13 : this.jumpWish - STEP;
    if (this.jumpWish > 0 && this.coyote > 0) { this.leap(5.3); audio.jump(); this.jumpWish = 0; }
    if (this.grounded && this.vel.y < 0.5 && Math.hypot(this.pos.x - TRAMPOLINE.x, this.pos.z - TRAMPOLINE.z) < TRAMPOLINE.r && Math.abs(this.pos.y - TRAMPOLINE.y) < 0.2) { this.leap(c.jump ? 9.6 : 6.6); audio.boing(); }

    this.look(); if (c.hit.grab) this.grabOrDrop(); if (c.hit.ola) this.ola();
    // Hold to throw further; empty hands kick instead.
    if (this.held && !dragging) { if (c.throw && (this.charge > 0 || c.hit.throw)) this.charge = Math.min(1, this.charge + STEP * 1.5); else if (this.charge > 0) this.toss(); }
    else { if (c.hit.throw) { if (dragging) this.drop(); this.kick(); } this.charge = 0; }
    if (this.act && now > this.act.until) this.act = null;
    this.rig.anim = this.act?.anim ?? (this.charge > 0 ? 'windup' : dragging ? 'drag' : this.held ? 'carry' : this.wading > 0.75 ? 'swim' : 'idle');
    this.scuff(mag);
  }
  private leap(v: number) { this.coyote = 0; this.grounded = false; this.body.setLinvel({ x: this.vel.x, y: v, z: this.vel.z }, true); }
  /** Running into a ball dribbles it instead of just shoving it. */
  private scuff(mag: number) {
    if (mag < 0.5 || !this.grounded) return;
    for (const p of this.game.village.props) if (p.def.ball && !p.holder && this.dist(p.pos.x, p.pos.z) < this.r + p.radius + 0.12 && Math.abs(p.pos.y - this.pos.y) < 0.7 && p.speed < 4) {
      const k = 6.2 * mag; p.body.setLinvel({ x: Math.sin(this.yaw) * k, y: 1.3, z: Math.cos(this.yaw) * k }, true); p.touchedBy = this.slot; p.idle = 0; audio.impact('ball', 3);
    }
  }
  /** Find what the grab button would do right now. */
  private look() {
    this.target = null; this.use = null; let best = 1.75; const fx0 = Math.sin(this.yaw), fz0 = Math.cos(this.yaw);
    const score = (x: number, y: number, z: number, r: number, up = 1.5) => {
      const dx = x - this.pos.x, dz = z - this.pos.z, d = Math.hypot(dx, dz), dy = y - this.pos.y;
      if (d - r > 1.05 || dy < -0.7 || dy > up) return 99;
      const facing = d < 0.3 ? 1 : (dx * fx0 + dz * fz0) / d;
      return facing < -0.15 ? 99 : Math.max(0, d - r) + (1 - facing) * 0.75 + Math.max(0, dy - 1.1) * 0.3;
    };
    if (!this.held) {
      for (const p of this.game.village.props) {
        if (p.holder && (p.holder === this || (p.holder as Actor).isPlayer || !p.worn)) continue;
        const s = score(p.pos.x, p.pos.y, p.pos.z, p.radius, p.worn ? 2.1 : 1.75) + (p.def.kind === 'drag' ? 0.16 : 0);
        if (s < best) { best = s; this.target = p; }
      }
      for (const u of this.game.uses()) { const s = score(u.x, u.y, u.z, 0.35) - 0.12; if (s < best) { best = s; this.use = u; this.target = null; } }
    }
  }
  private grabOrDrop() {
    if (this.held) { this.drop(true); return; }
    if (this.use) { this.use.use(this); this.act = { anim: 'reach', until: this.game.time + 0.22 }; return; }
    const p = this.target;
    if (!p) { if (this.hat) { this.doffHat(); return; } this.act = { anim: 'reach', until: this.game.time + 0.2 }; return; }
    this.game.stolen(p, this);
    p.touchedBy = this.slot; p.idle = 0; audio.grab(); input.rumble(this.slot, 0.25, 50);
    if (p.def.kind === 'hat') { this.doffHat(); p.take(this); p.worn = true; this.hat = p; this.game.tasks.hat(p); return; }
    this.held = p; this.act = { anim: 'reach', until: this.game.time + 0.12 };
    if (p.def.kind === 'drag') {
      p.unpin(); p.idle = 0;
      // Hold the nearest edge with a short rope, so it swings and trails like the real thing.
      const dx = this.pos.x - p.pos.x, dz = this.pos.z - p.pos.z, d = Math.hypot(dx, dz) || 1, k = Math.min(p.radius * 0.9, d);
      const q = p.body.rotation(), inv = new THREE.Quaternion(q.x, q.y, q.z, q.w).invert(), a = new THREE.Vector3((dx / d) * k, 0, (dz / d) * k).applyQuaternion(inv);
      this.joint = world.createImpulseJoint(RAPIER.JointData.rope(Math.max(0.42, Math.min(0.62, d - k)), { x: 0, y: -this.half * 0.35, z: 0 }, a), this.body, p.body, true);
    } else p.take(this);
  }
  private doffHat() { const h = this.hat; if (!h) return; this.hat = null; h.release(new THREE.Vector3(-Math.sin(this.yaw) * 1.2, 2.6, -Math.cos(this.yaw) * 1.2), 3); }
  /** Let go. A deliberate drop sets the thing down in front. */
  drop(gentle = false) {
    if (this.joint) { world.removeImpulseJoint(this.joint, true); this.joint = null; }
    const p = this.held; if (!p) return; this.held = null; this.charge = 0; p.idle = 0;
    if (p.def.kind === 'drag') return;
    this.putOut(p); p.release(new THREE.Vector3(this.vel.x * 0.4, gentle ? 0.4 : 1.6, this.vel.z * 0.4), 1); if (gentle) audio.drop();
  }
  /** Never let go of something inside a wall. */
  private putOut(p: Prop, lift = 0.7) {
    const s = Math.sin(this.yaw), c = Math.cos(this.yaw), y = this.pos.y + lift, want = this.r + p.radius + 0.12;
    const d = ray(this.pos.x, y, this.pos.z, s, 0, c, want + p.radius), k = d === null ? want : Math.max(0, d - p.radius - 0.05);
    p.body.setTranslation({ x: this.pos.x + s * k, y, z: this.pos.z + c * k }, true);
  }
  private toss() {
    const p = this.held!; this.held = null; const k = this.charge, heavy = clamp(1.15 - p.def.mass * 0.075, 0.6, 1.1); this.charge = 0;
    this.putOut(p, 1.05); const s = Math.sin(this.yaw), c = Math.cos(this.yaw), f = (4.4 + k * 8.4) * heavy;
    p.release(new THREE.Vector3(s * f + this.vel.x * 0.5, (2.7 + k * 3.1) * heavy, c * f + this.vel.z * 0.5), 5);
    p.touchedBy = this.slot; p.thrownAt = this.game.time; audio.whoosh(); input.rumble(this.slot, 0.4, 70); this.act = { anim: 'throw', until: this.game.time + 0.26 };
  }
  private kick() {
    this.act = { anim: 'kick', until: this.game.time + 0.24 }; audio.whoosh();
    const s = Math.sin(this.yaw), c = Math.cos(this.yaw); let hit = false;
    for (const p of this.game.village.props) {
      const dx = p.pos.x - this.pos.x, dz = p.pos.z - this.pos.z, d = Math.hypot(dx, dz);
      if (p.holder || p.pinned || d > 1.25 + p.radius || Math.abs(p.pos.y - this.pos.y - 0.3) > 0.75 || (d > 0.35 && (dx * s + dz * c) / d < 0.25)) continue;
      const m = p.body.mass(), v = p.def.ball ? 11 : clamp(9.5 - m, 2.4, 7.5);
      p.body.applyImpulse({ x: s * v * m, y: (p.def.ball ? 3.4 : 2.2) * m, z: c * v * m }, true); p.body.applyTorqueImpulse({ x: rand(-0.1, 0.1) * m, y: rand(-0.1, 0.1) * m, z: rand(-0.1, 0.1) * m }, true);
      p.touchedBy = this.slot; p.thrownAt = this.game.time; p.idle = 0; hit = true;
    }
    if (this.game.shake(this.pos.x + s * 0.5, this.pos.z + c * 0.5)) hit = true;
    if (hit) { audio.impact('soft', 6); input.rumble(this.slot, 0.5, 80); }
  }
  ola() {
    const now = this.game.time; if (now - this.olaAt < 0.24) return;
    this.olaAt = now; this.olaTimes = [...this.olaTimes.filter(t => now - t < 1.1), now]; this.act = { anim: 'ola', until: now + 0.42 };
    const mega = this.game.shout(this, this.olaTimes.length >= 4);
    if (!mega) { audio.ola(this.slot); fx.say(this.rig.head, 0.62, '¡OLA!', { life: 0.75, size: 1.1, bg: this.slot ? '#35b5ab' : '#ec5ea6', fg: '#fffaf0' }); fx.ring(this.pos.x, this.pos.y, this.pos.z, 3.4, TINT[this.slot]); }
    input.rumble(this.slot, mega ? 1 : 0.3, mega ? 260 : 80);
  }
  sit(seat: RAPIER.RigidBody) { this.drop(); this.swing = seat; this.setGhost(true); }
  private ride(c: Controls) {
    const b = this.swing!, p = b.translation(), v = b.linvel(), q = b.rotation(), roll = 2 * Math.atan2(q.z, q.w);
    this.yaw = Math.PI / 2; this.place(p.x + Math.sin(roll) * 0.05, p.y - this.rig.legLen * 0.52, p.z);
    if (Math.abs(c.x) > 0.3) b.applyImpulse({ x: Math.sign(c.x) * (Math.sign(v.x) === Math.sign(c.x) || Math.abs(v.x) < 0.4 ? 0.62 : 0.05), y: 0, z: 0 }, true);
    this.rig.anim = this.act && this.game.time < this.act.until ? this.act.anim : 'sit'; if (c.hit.ola) this.ola();
    if (c.hit.jump || c.hit.grab) { this.swing = null; this.setGhost(false); this.teleport(p.x + Math.sign(v.x || 1) * 0.3, p.y + 0.1, p.z); this.body.setLinvel({ x: v.x * 1.25, y: Math.max(2.6, v.y + 3.4), z: 0 }, true); audio.jump(); }
  }
  override frame(dt: number, alpha: number) {
    if (!this.active) return; super.frame(dt, alpha);
    const o = this.target ?? this.use, m = this.marker; m.visible = !!o && !this.held;
    if (o) { const p = o instanceof Object && 'pos' in o ? (o as Prop).pos : (o as { x: number; y: number; z: number }), lift = this.target ? Math.max(this.target.half, 0.12) : 0.35; m.position.set(p.x, p.y + lift + 0.24 + Math.sin(this.game.time * 7) * 0.05, p.z); m.rotation.y = this.game.time * 2.4; }
    // Glance at whatever is within reach.
    this.rig.look.yaw = this.target ? clamp(angDiff(this.yaw, Math.atan2(this.target.pos.x - this.pos.x, this.target.pos.z - this.pos.z)), -0.8, 0.8) : 0; this.rig.look.pitch = this.target && this.target.pos.y < this.pos.y + 0.7 ? 0.25 : 0;
  }
  rescue(t: number) { if (this.active && (this.pos.y < -8 || (waterAt(this.pos.x, this.pos.z, t) ?? -99) - this.pos.y > 1.9)) { this.drop(); this.teleport(this.pos.x, 0.5, 11); } }
}
