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
import { heightAt, waterAt } from '../world/terrain';
import { Actor } from './actor';
import type { Ride } from './rides';

const RUN = 5.1;
export const TINT = [0xec5ea6, 0x35b5ab];

export class Player extends Actor {
  readonly isPlayer = true; active = false;
  private act: { anim: 'ola' | 'throw' | 'kick' | 'reach' | 'cold' | 'startle'; until: number } | null = null;
  private charge = 0; private joint: RAPIER.ImpulseJoint | null = null; private coyote = 0; private jumpWish = 0;
  olaAt = -9; private olaTimes: number[] = []; ride: Ride | null = null; dizzy = 0; busyAt = -99; pull = 0;
  target: Prop | null = null; private marker: THREE.Mesh; use: { x: number; y: number; z: number; r?: number; use: (p: Player) => void } | null = null;
  constructor(readonly game: Game, readonly slot: 0 | 1, x: number, z: number) {
    super(game.scene, slot === 0 ? 'gaia' : 'elian', x, 0, z, 0.25, 26);
    this.marker = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.17, 4).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: TINT[slot], depthTest: false, transparent: true }));
    this.marker.renderOrder = 9; this.marker.visible = false; game.scene.add(this.marker);
    this.setActive(false);
  }
  setActive(on: boolean) { this.active = on; this.rig.root.visible = on; if (!on) { this.hop(); this.drop(); this.marker.visible = false; } this.setGhost(!on); if (!on) this.teleport(0, -40, -44); }

  fixed(c: Controls) {
    if (!this.active) return;
    const now = this.game.time, mag = Math.min(1, Math.hypot(c.x, c.y));
    if (mag > 0.2 || c.hit.grab || c.hit.ola || c.hit.throw || c.hit.jump) this.busyAt = now;
    if (this.ride) { this.riding(c); return; }
    if (this.slipping > 0) { this.slipping -= STEP; this.wantX *= 0.97; this.wantZ *= 0.97; this.drive(2); this.rig.anim = this.slipping > 0.35 ? 'slip' : 'fall'; if (c.hit.ola) this.ola(); return; }
    if (this.dizzy > 0) { this.dizzy -= STEP; const a = Math.sin(now * 7) * 1.1; c = { ...c, x: c.x * Math.cos(a) - c.y * Math.sin(a), y: c.x * Math.sin(a) + c.y * Math.cos(a) }; if (Math.random() < 0.06) fx.say(this.rig.head, 0.5, '💫', { life: 0.5, size: 0.8 }); }
    let speed = RUN;
    if (this.held) speed *= this.held.def.kind === 'drag' ? 0.62 - Math.min(0.2, this.held.def.mass * 0.014) : this.held.def.mass > 2.5 ? 0.74 : 0.95;
    if (this.wading > 0.12) speed *= 0.62;
    if (this.charge > 0) speed *= 0.45;
    this.wantX = c.x * speed; this.wantZ = c.y * speed; this.tether();
    // Out of their depth they float, and the current brings them back from the open sea.
    if (this.pos.z > 44) this.wantZ = Math.min(this.wantZ, (44 - this.pos.z) * 1.5);
    this.drive(); if (this.wading > 0.8) this.body.setLinvel({ x: this.vel.x, y: Math.max(this.vel.y, clamp((this.wading - 0.8) * 5, 0, 3)), z: this.vel.z }, true);
    const dragging = this.held?.def.kind === 'drag';
    // Balloons and umbrellas let you drift down.
    const airy = this.held?.id === 'balloon' || this.held?.id === 'umbrella'; if (airy && this.vel.y < -1.5) this.body.setLinvel({ x: this.vel.x, y: -1.5, z: this.vel.z }, true);
    if (dragging) { const p = this.held!.pos; this.turn(Math.atan2(p.x - this.pos.x, p.z - this.pos.z), 9); if (this.dist(p.x, p.z) > 2.6) this.drop(); }
    else if (mag > 0.1) this.turn(Math.atan2(c.x, c.y), 15);

    // Jump, with a little forgiveness on both sides.
    this.coyote = this.grounded ? 0.12 : this.coyote - STEP; this.jumpWish = c.hit.jump ? 0.13 : this.jumpWish - STEP;
    if (this.jumpWish > 0 && (this.held?.id === 'skateboard' || this.held?.id === 'scooter')) { const o = this.held; this.jumpWish = 0; this.held = null; this.charge = 0; if (this.game.toys.board(this, o)) return; this.held = o; }
    if (this.jumpWish > 0 && this.coyote > 0) { this.leap(this.held?.id === 'balloon' ? 6.6 : 5.3); audio.jump(); this.jumpWish = 0; }
    if (this.grounded && this.vel.y < 0.5 && Math.hypot(this.pos.x - TRAMPOLINE.x, this.pos.z - TRAMPOLINE.z) < TRAMPOLINE.r && Math.abs(this.pos.y - TRAMPOLINE.y) < 0.25) { this.leap(c.jump ? 9.6 : 6.6); audio.boing(); }

    if (!this.grounded && this.vel.y < -0.4 && !this.held && this.game.toys.hopOn(this)) return;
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
      for (const u of this.game.uses(this)) { const s = score(u.x, u.y, u.z, u.r ?? 0.35) - 0.12; if (s < best) { best = s; this.use = u; this.target = null; } }
    }
  }
  private grabOrDrop() {
    if (this.held) { if (!this.game.accept(this, this.held)) this.drop(true); return; }
    if (this.use) { this.use.use(this); this.act = { anim: 'reach', until: this.game.time + 0.22 }; return; }
    const p = this.target;
    if (!p) { if (this.hat) { this.doffHat(); return; } this.act = { anim: 'reach', until: this.game.time + 0.2 }; return; }
    this.game.stolen(p, this);
    p.touchedBy = this.slot; p.idle = 0; audio.grab(); input.rumble(this.slot, 0.25, 50);
    if (p.def.kind === 'hat') { this.doffHat(); p.take(this); p.worn = true; this.hat = p; this.game.tasks.hat(p); return; }
    this.held = p; this.act = { anim: 'reach', until: this.game.time + 0.12 };
    if (p.def.kind === 'drag') {
      p.unpin(); p.steady(true); p.idle = 0;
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
    if (p.def.kind === 'drag') { p.steady(false); return; }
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
    const at = p.body.translation(); p.release(this.game.aim(at, this.yaw, p, k) ?? new THREE.Vector3(s * f + this.vel.x * 0.5, (2.7 + k * 3.1) * heavy, c * f + this.vel.z * 0.5), 5);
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
    if (this.held?.def.plays) this.game.playToy(this, this.held);
    const mega = this.game.shout(this, this.olaTimes.length >= 4);
    if (!mega) { audio.ola(this.slot); fx.say(this.rig.head, 0.5, '¡OLA!', { life: 0.75, size: 1.1, bg: this.slot ? '#35b5ab' : '#ec5ea6', fg: '#fffaf0' }); fx.ring(this.pos.x, this.pos.y, this.pos.z, 3.4, TINT[this.slot]); }
    input.rumble(this.slot, mega ? 1 : 0.3, mega ? 260 : 80);
  }
  slipping = 0;
  /** How high the seat is, for things that walk underneath. */
  lift = 0;
  /** Somebody threw something back. */
  hit() { audio.impact('soft', 6); this.act = { anim: 'startle', until: this.game.time + 0.5 }; fx.say(this.rig.head, 0.6, '¡Ay! 😆', { life: 1 }); input.rumble(this.slot, 0.6, 120); this.body.applyImpulse({ x: 0, y: 26 * 1.6, z: 0 }, true); }
  soaked() { this.act = { anim: 'cold', until: this.game.time + 1.1 }; fx.say(this.rig.head, 0.6, '🥶💦', { life: 1 }); input.rumble(this.slot, 0.5, 120); }
  /** A banana skin: feet up, a slide, and back on your feet. */
  slip() { if (this.slipping > 0 || this.ride) return; this.slipping = 1.15; const k = Math.max(3.4, Math.hypot(this.vel.x, this.vel.z) * 1.25); this.wantX = Math.sin(this.yaw) * k; this.wantZ = Math.cos(this.yaw) * k; this.drop(); this.leap(2.4); audio.slide(); fx.say(this.rig.head, 0.6, '¡Uaaa!', { life: 0.9 }); input.rumble(this.slot, 0.7, 160); }
  /** Set the speed directly, for things with wheels. */
  push(x: number, z: number) { this.wantX = x; this.wantZ = z; this.tether(); this.drive(9); }
  /** The children share one picture, so nobody can walk out of it. */
  private tether() {
    const o = this.game.players[this.slot ? 0 : 1]; if (!o.active) return;
    const dx = (this.pos.x - o.pos.x) / 1.3, dz = this.pos.z - o.pos.z, d = Math.hypot(dx, dz); this.pull = 0; if (d < 7.6) return;
    const l = Math.hypot(dx / 1.3, dz) || 1, nx = dx / 1.3 / l, nz = dz / l, out = this.wantX * nx + this.wantZ * nz; if (out <= 0) return;
    const f = 1 - clamp((d - 7.6) / 1.8); this.wantX -= nx * out * (1 - f); this.wantZ -= nz * out * (1 - f); this.pull = d > 9 ? out : 0;
  }
  mount(r: Ride) { this.drop(); this.ride = r; r.who = this; this.setGhost(true); r.start?.(this); audio.grab(); }
  hop() { const r = this.ride; if (!r) return; this.game.toys.hoppedOff(this); const v = r.leave(this); r.who = null; this.ride = null; this.rig.inner.rotation.x = 0; this.setGhost(false); this.teleport(this.pos.x, this.pos.y + 0.12, this.pos.z); this.body.setLinvel(v, true); audio.jump(); }
  private riding(c: Controls) {
    this.rig.anim = 'sit'; this.ride!.tick(this, c); if (this.act && this.game.time < this.act.until) this.rig.anim = this.act.anim;
    if (c.hit.ola) this.ola(); if (c.hit.jump || c.hit.grab) this.hop();
  }
  override frame(dt: number, alpha: number) {
    if (!this.active) return; super.frame(dt, alpha); if (this.lift) { this.rig.root.position.y += this.lift; this.rig.root.updateMatrixWorld(true); }
    const o = this.target ?? this.use, m = this.marker; m.visible = !!o && !this.held;
    if (o) { const p = o instanceof Object && 'pos' in o ? (o as Prop).pos : (o as { x: number; y: number; z: number }), lift = this.target ? Math.max(this.target.half, 0.12) : 0.35; m.position.set(p.x, p.y + lift + 0.24 + Math.sin(this.game.time * 7) * 0.05, p.z); m.rotation.y = this.game.time * 2.4; }
    // Glance at whatever is within reach.
    this.rig.look.yaw = this.target ? clamp(angDiff(this.yaw, Math.atan2(this.target.pos.x - this.pos.x, this.target.pos.z - this.pos.z)), -0.8, 0.8) : 0; this.rig.look.pitch = this.target && this.target.pos.y < this.pos.y + 0.7 ? 0.25 : 0;
  }
  rescue(t: number) { if (this.active && !this.ride && (this.pos.y < -10 || (waterAt(this.pos.x, this.pos.z, t) ?? -99) - this.pos.y > 1.9)) { this.drop(); const x = clamp(this.pos.x, 3, 78); this.teleport(x, heightAt(x, 28) + 0.4, 28); fx.splash(x, heightAt(x, 28), 28, 0.6); } }
}
