import * as THREE from 'three';
import type { Actor } from '../actors/actor';
import type { Npc } from '../actors/npc';
import type { Player } from '../actors/player';
import { audio } from '../core/audio';
import { angDiff, clamp, pick, rand } from '../core/model';
import { RAPIER, STEP } from '../core/physics';
import { part } from '../world/assets';
import type { Prop, PropId } from '../world/props';
import { heightAt } from '../world/terrain';
import { fx } from './fx';
import type { Game } from './game';

/** Sandcastles, snowmen and other things that stand there asking for it. */
export interface Fragile { mesh: THREE.Object3D; col: RAPIER.Collider; x: number; y: number; z: number; r: number; color: number; back: number; wet?: boolean }
export interface Pinata { body: RAPIER.RigidBody; mesh: THREE.Object3D; rope: THREE.Object3D; x: number; y: number; z: number; hits: number; back: number; v: THREE.Vector3; hitAt: number }
const V = new THREE.Vector3(), W = new THREE.Vector3(), Q = new THREE.Quaternion(), NOBODY = { isPlayer: false };
const SWEETS: PropId[] = ['lollipop', 'cupcake', 'candyfloss', 'turron', 'lollipop', 'balloon', 'cupcake', 'banana'];

/** Slapstick: everything that squirts, spills, pops, topples or makes a rude noise. */
export class Mischief {
  private spills: { x: number; y: number; z: number; till: number; mesh: THREE.Object3D }[] = []; private jets: { x: number; y: number; z: number; till: number; wash: number }[] = []; private rockets = new Map<Prop, number>(); private kegs = new Map<Prop, number>(); private shaken = new WeakMap<Prop, number>(); private toots = new WeakMap<Prop, number>(); private rakes = new Map<Prop, { t: number; yaw: number; x: number; z: number; y: number }>();
  /** Grown-ups learn from a rake, for a while. */
  private struck = new WeakMap<Actor, number>(); private trod = new WeakMap<Actor, number>();
  constructor(private g: Game) {}
  private get v() { return this.g.village; }
  private *people(): Generator<Player | Npc> { for (const p of this.g.players) if (p.active) yield p; yield* this.g.npcs; }
  private loud(x: number, z: number) { return this.g.nearness({ x, y: 0, z }); }

  // ---------------------------------------------------------------- gadgets: shout while holding one
  use(p: Player, o: Prop): boolean {
    const g = this.g, s = Math.sin(p.yaw), c = Math.cos(p.yaw), y = p.pos.y + 0.75;
    if (o.id === 'ketchup' || o.id === 'mustard') {
      const color = o.id === 'ketchup' ? 0xd23b2f : 0xf0b92c; audio.rec.fx('fart2', 0.45, 1.5); for (let i = 0; i < 16; i++) { const k = rand(4, 7.5), a = p.yaw + rand(-0.14, 0.14); fx.bit(p.pos.x + s * 0.5, y, p.pos.z + c * 0.5, Math.sin(a) * k, rand(0.6, 2.2), Math.cos(a) * k, color, rand(0.04, 0.085), rand(0.4, 0.75), 12); }
      const hit = this.ahead(p, 2.9, 0.5); if (hit) { hit.rig.pie(color, 9, 0.8); this.messy(hit, p.slot, o.id === 'ketchup' ? '🍅' : '🌭'); fx.splat(hit.pos.x, hit.pos.z, color, 0.3); } else fx.splat(p.pos.x + s * rand(1.9, 2.8), p.pos.z + c * rand(1.9, 2.8), color, 0.45); return true;
    }
    if (o.id === 'extinguisher') {
      audio.rec.fx('foam', 0.6); this.foamFor[p.slot] = 0.75; for (const a of this.people()) if (a !== p && a.dist(p.pos.x + s * 1.8, p.pos.z + c * 1.8) < 1.6 && Math.abs(a.pos.y - p.pos.y) < 1.5) { a.rig.coat(0xffffff, 8); this.messy(a, p.slot, '☃️'); } return true;
    }
    if (o.id === 'fizz') {
      const n = (this.shaken.get(o) ?? 0) + 1; this.shaken.set(o, n); audio.rec.fx('fizz', 0.35 + n * 0.15, 0.9 + n * 0.12); for (let i = 0; i < n * 5; i++) fx.bit(o.pos.x, o.pos.y + 0.2, o.pos.z, rand(-1, 1), rand(1, 2.6), rand(-1, 1), 0xf6ead2, rand(0.03, 0.06), 0.5, 6);
      if (n >= 3) { p.held = null; o.release(new THREE.Vector3(s * 4, 6, c * 4), 6); o.touchedBy = p.slot; this.launch(o, 2.6); p.cry('yuju', 1); } else fx.say(p.rig.head, 0.55, ['🫧', '🫧🫧'][n - 1], { life: 0.7 }); return true;
    }
    if (o.id === 'marbles') { this.spill(o, p.pos.x + s * 1.5, p.pos.z + c * 1.5); return true; }
    if (o.id === 'whoopee') { this.toot(o); p.cry('risa', 5); return true; }
    if (g.radios.is(o)) { g.radios.next(o, p.slot); return true; }
    return false;
  }
  private foamFor = [0, 0];
  private ahead(p: Player, far: number, wide: number) { let best: Player | Npc | null = null, bd = far; for (const a of this.people()) { if (a === p || Math.abs(a.pos.y - p.pos.y) > 1.3) continue; const d = a.dist(p.pos.x, p.pos.z); if (d < bd && (d < 0.6 || Math.abs(angDiff(p.yaw, Math.atan2(a.pos.x - p.pos.x, a.pos.z - p.pos.z))) < wide)) { bd = d; best = a; } } return best; }
  /** Whoever got covered: grown-ups jump, look at themselves and mostly laugh. */
  messy(a: Player | Npc, slot: number, pic: string) { if (a.isPlayer) { const p = a as Player; p.oops(pic); p.cry('risa', 3); } else (a as Npc).messy(slot, pic); this.g.tasks.more('mess', a.pos); }

  // ---------------------------------------------------------------- things that go off
  private spill(o: Prop, x: number, z: number) {
    if (o.dead) return; const y = heightAt(x, z); audio.rec.fx('marbles', 0.7); const mesh = part('marble_spill'); mesh.position.set(x, y + 0.045, z); mesh.rotation.y = rand(6); mesh.scale.setScalar(1.35); this.g.scene.add(mesh); this.spills.push({ x, y, z, till: this.g.time + 20, mesh });
    if (o.holder?.isPlayer) (o.holder as Player).held = null; this.g.swallow(o);
  }
  private launch(o: Prop, secs: number) { this.rockets.set(o, secs); audio.rec.fx('foam', 0.7, 1.15); }
  toot(o: Prop) { const t = this.g.time; if (t - (this.toots.get(o) ?? -9) < 0.9) return false; this.toots.set(o, t); const v = this.loud(o.pos.x, o.pos.z); if (v > 0.05) audio.rec.fx(pick(['fart', 'fart2', 'fart']), 0.75 * v + 0.1, rand(0.8, 1.25)); fx.say(o.mesh, 0.3, pick(['💨', '💨💨', '¡Prrrt! 💨']), { life: 1.1 }); for (let i = 0; i < 6; i++) fx.bit(o.pos.x, o.pos.y, o.pos.z, rand(-1, 1), rand(0.3, 1), rand(-1, 1), 0xd7e8b0, rand(0.05, 0.1), 0.7, 0.3); return true; }
  /** Somebody trod or sat on the cushion. */
  private embarrass(o: Prop, a: Actor) {
    if (!this.toot(o)) return; const slot = o.touchedBy; if (a.isPlayer) { (a as Player).cry('risa', 2); return; }
    const n = a as Npc; n.react([{ anim: 'startle', for: 0.7, say: '😳💨', voice: 'ay' }, { anim: 'think', for: 1.1, say: '🙄' }, { anim: 'laugh', for: 1.2, say: '😂', voice: 'hoho' }]); if (slot >= 0 || !o.away) this.g.tasks.done('whoopee', n.pos);
    let k = 0; for (const q of this.g.npcs) if (q !== n && !q.busy && !q.quest && q.dist(n.pos.x, n.pos.z) < 7 && k++ < 3) q.react([{ anim: 'laugh', for: 1.8, say: '🤣', voice: k === 1 ? 'hoho' : undefined, face: n }]); for (const p of this.g.players) if (p.active && p.dist(n.pos.x, n.pos.z) < 9) p.cry('risa', 4);
  }
  sat(n: Npc) { const o = this.v.props.find(p => p.id === 'whoopee' && !p.holder && Math.hypot(p.pos.x - n.pos.x, p.pos.z - n.pos.z) < 0.75); if (!o) return; this.embarrass(o, n); o.unpin(); o.body.setLinvel({ x: rand(-2, 2), y: 4.5, z: rand(1.5, 3) }, true); }
  /** A prop broke: flour, cream and feathers get everywhere. */
  burst(o: Prop) {
    const { x, y, z } = o.pos, near = (r: number) => [...this.people()].filter(a => a.dist(x, z) < r && Math.abs(a.pos.y + 0.7 - y) < 1.5);
    if (o.id === 'sniezka') {
      audio.impact('soft', 5); for (let i = 0; i < 16; i++) fx.bit(x, y, z, rand(-2, 2), rand(0.4, 2.6), rand(-2, 2), 0xffffff, rand(0.04, 0.1), 0.7); fx.mark(x, z, rand(0.16, 0.26), rand(0.16, 0.24), rand(3), 0xf7fafd, 14);
      const a = near(1).sort((p, q) => p.dist(x, z) - q.dist(x, z))[0]; if (!a) return true; const slot = o.touchedBy; if (a.isPlayer) { if ((a as Player).slot !== slot) (a as Player).oops('❄️'); } else { (a as Npc).snowed(slot); if (slot >= 0) this.g.tasks.more('sniezka', a.pos); } return true;
    }
    if (o.id === 'flour') { audio.rec.fx('flour', 0.8); for (let i = 0; i < 46; i++) { const a = rand(6.3), k = rand(0.4, 2.4); fx.bit(x, y + 0.2, z, Math.cos(a) * k, rand(0.4, 2.6), Math.sin(a) * k, i % 3 ? 0xffffff : 0xf3ead8, rand(0.08, 0.2), rand(0.9, 2), 0.7); } fx.splat(x, z, 0xfaf5ea, 0.9); for (const a of near(1.7)) { a.rig.coat(0xffffff, 13); this.messy(a, o.touchedBy, '👻'); } return true; }
    if (o.id === 'cremosa') { audio.rec.fx('pie', 0.8); const a = near(1).sort((p, q) => p.dist(x, z) - q.dist(x, z))[0]; if (a && (a as unknown) !== this.g.players[o.touchedBy as 0 | 1]) { a.rig.pie(0xfff7ea, 11); this.messy(a, o.touchedBy, '🥧'); } else fx.splat(x, z, 0xfff7ea, 0.6); for (let i = 0; i < 16; i++) fx.bit(x, y, z, rand(-2, 2), rand(1, 3), rand(-2, 2), 0xfff7ea, rand(0.05, 0.1), 0.8); return true; }
    return false;
  }
  private feathers(x: number, y: number, z: number) { for (let i = 0; i < 16; i++) fx.bit(x, y + 0.2, z, rand(-1.4, 1.4), rand(1, 2.6), rand(-1.4, 1.4), 0xffffff, rand(0.05, 0.1), rand(1.6, 3), 0.9); const v = this.loud(x, z); if (v > 0.1) audio.rec.fx('flour', 0.35 * v, 1.4); }

  // ---------------------------------------------------------------- kicks
  /** Foot out: the piñata, hydrants and sandcastles all mind. */
  kick(p: Player, x: number, z: number): boolean {
    for (const f of this.v.fragile) if (f.back <= 0 && Math.hypot(f.x - x, f.z - z) < f.r + 0.55 && Math.abs(f.y - p.pos.y) < 1.2) { this.crumble(f, p.slot); return true; }
    for (const h of this.v.hydrants) if (Math.hypot(h.x - x, h.z - z) < 0.75) { this.geyser(h); return true; }
    for (const q of this.v.pinatas) { const t = q.body.translation(); if (q.back <= 0 && Math.hypot(t.x - x, t.z - z) < 1.05 && Math.abs(t.y - p.pos.y - 0.9) < 1.3) { const m = q.body.mass(); q.body.applyImpulse({ x: Math.sin(p.yaw) * 5 * m, y: 2 * m, z: Math.cos(p.yaw) * 5 * m }, true); this.whack(q, p.slot); return true; } }
    return false;
  }
  private geyser(h: { x: number; z: number }) { const y = heightAt(h.x, h.z); if (this.jets.some(j => j.x === h.x && j.z === h.z)) return; this.jets.push({ x: h.x, y, z: h.z, till: this.g.time + 7, wash: 0 }); audio.impact('metal', 8); audio.splash(1); fx.say(this.anchor(h.x, y + 0.6, h.z), 0.6, '⛲❗', { life: 1.2 }); this.g.noise(h.x, h.z, 7); }
  private posts = new THREE.Object3D(); private anchor(x: number, y: number, z: number) { if (!this.posts.parent) this.g.scene.add(this.posts); const o = new THREE.Object3D(); o.position.set(x, y, z); this.posts.add(o); setTimeout(() => this.posts.remove(o), 5000); return o; }
  private crumble(f: Fragile, slot: number) {
    f.back = 38; f.mesh.visible = false; f.col.setEnabled(false); audio.rec.fx(f.wet ? 'splash' : 'flour', 0.5, 0.8) || audio.impact('soft', 9); fx.shards(f.x, f.y + 0.3, f.z, f.color); fx.shards(f.x, f.y + 0.1, f.z, f.color); fx.splat(f.x, f.z, f.color, 0.8);
    const k = this.g.players[slot as 0 | 1]; if (k?.active) k.cry(Math.random() < 0.5 ? 'uy' : 'risa', 5); this.g.tell('smash', f.x, f.z, { slot, pic: '💥' });
  }
  private whack(q: Pinata, slot: number) {
    if (this.g.time - q.hitAt < 0.3) return; q.hitAt = this.g.time; q.hits++; audio.rec.fx('popper', 0.5) || audio.pop(); const t = q.body.translation(); for (let i = 0; i < 10; i++) fx.bit(t.x, t.y, t.z, rand(-2, 2), rand(0, 3), rand(-2, 2), pick([0xe0418c, 0xeebf45, 0x3fb1a7, 0xf08f35]), rand(0.05, 0.09), 1.4, 3);
    if (q.hits < 5) { fx.say(this.anchor(t.x, t.y, t.z), 0.7, `${'💥'.repeat(q.hits)}`, { life: 0.8 }); return; }
    q.back = 80; q.mesh.visible = q.rope.visible = false; q.body.setEnabled(false); audio.rec.fx('pinata', 0.9); setTimeout(() => audio.rec.fx('cheer', 0.7), 350); for (let i = 0; i < 3; i++) fx.confetti(t.x, t.y, t.z, 34);
    SWEETS.forEach((id, i) => { const a = i * 0.8, o = this.v.add(id, t.x + Math.cos(a) * 0.4, t.z + Math.sin(a) * 0.4, { y: t.y - 0.3, temp: true }); o.body.setLinvel({ x: Math.cos(a) * rand(1, 3), y: rand(2, 5), z: Math.sin(a) * rand(1, 3) }, true); o.touchedBy = slot; });
    this.g.tasks.done('pinata', new THREE.Vector3(t.x, t.y, t.z)); for (const n of this.g.npcs) if (!n.busy && !n.quest && n.dist(t.x, t.z) < 12) n.react([{ anim: 'cheer', for: 1.6, say: '🎉', voice: 'bien' }]);
  }
  private pop(a: Player | Npc, q: { t: number }) { void q; if (a.isPlayer) { const p = a as Player; p.clonk(); } else (a as Npc).clonk(); }

  // ---------------------------------------------------------------- every step
  fixed() {
    const g = this.g, t = g.time;
    for (const p of g.players) if (this.foamFor[p.slot] > 0) {
      this.foamFor[p.slot] -= STEP; const s = Math.sin(p.yaw), c = Math.cos(p.yaw); for (let i = 0; i < 2; i++) fx.bit(p.pos.x + s * 0.6, p.pos.y + 0.75, p.pos.z + c * 0.6, s * rand(3, 6) + rand(-1, 1), rand(-0.2, 1.4), c * rand(3, 6) + rand(-1, 1), 0xffffff, rand(0.08, 0.2), rand(0.5, 1.1), 0.8);
      const v = p.body.linvel(); if (!p.ghost) p.body.setLinvel({ x: v.x - s * 0.9, y: v.y, z: v.z - c * 0.9 }, true); if (this.foamFor[p.slot] <= 0) fx.splat(p.pos.x + s * 2, p.pos.z + c * 2, 0xffffff, 0.8);
    }
    // Rakes, cushions and spilt marbles under people's feet.
    for (const o of this.v.props) {
      if (o.id === 'whoopee' && !o.holder) { for (const a of this.people()) if (!a.ghost && a.grounded && a.rig.speed > 0.7 && a.dist(o.pos.x, o.pos.z) < (a.isPlayer ? 0.36 : 0.62) && Math.abs(a.pos.y - o.pos.y) < 0.5 && (a.isPlayer || t - (this.trod.get(a) ?? -99) > 25)) { this.trod.set(a, t); this.embarrass(o, a); break; } }
      else if (o.id === 'rake' && !o.holder && !this.rakes.has(o)) { const q = o.body.rotation(); Q.set(q.x, q.y, q.z, q.w); V.set(0.62, 0, 0).applyQuaternion(Q); const hx = o.pos.x + V.x, hz = o.pos.z + V.z; for (const a of this.people()) if (!a.ghost && a.grounded && a.rig.speed > 0.7 && t - (this.struck.get(a) ?? -99) > (a.isPlayer ? 1.2 : 30) && a.dist(hx, hz) < (a.isPlayer ? 0.36 : 0.6) && Math.abs(a.pos.y - o.pos.y) < 0.5) { this.struck.set(a, t); this.rakes.set(o, { t: 0, yaw: Math.atan2(-V.z, V.x), x: hx, z: hz, y: o.pos.y }); o.take(NOBODY); audio.rec.fx('rake', 0.9 * this.loud(hx, hz)); this.pop(a, { t: 0 }); if (!a.isPlayer && o.touchedBy >= 0) g.tasks.done('slip', a.pos); break; } }
      else if (o.knock > 0) {
        const k = o.knock; o.knock = 0; if (o.touchedBy < 0) continue;
        if (o.id === 'fizz' && k > 3 && !this.rockets.has(o)) this.launch(o, 1.8); else if (o.id === 'keg' && k > 3.4 && !(this.kegs.get(o)! > 0)) { this.kegs.set(o, 3); audio.rec.fx('clang', 0.7); audio.rec.fx('foam', 0.6); } else if (o.id === 'pillow' && k > 3) this.feathers(o.pos.x, o.pos.y, o.pos.z);
        else if (o.id === 'marbles' && k > 3) { this.spill(o, o.pos.x, o.pos.z); break; } else if (g.radios.is(o) && k > 3.6 && t - o.tunedAt > 1.2) g.radios.next(o, o.touchedBy); else if (o.id === 'domino' && k > 2 && this.loud(o.pos.x, o.pos.z) > 0.1) audio.rec.fx('domino', clamp(k / 7, 0.15, 0.6), rand(0.85, 1.15));
      }
    }
    for (const [o, r] of this.rakes) { r.t += STEP; const u = r.t < 0.16 ? r.t / 0.16 : clamp(1 - (r.t - 0.42) / 0.3), a = u * 1.5; if (o.dead || o.holder !== NOBODY || r.t > 0.75) { this.rakes.delete(o); if (o.holder === NOBODY) { o.release(new THREE.Vector3(), 0); } continue; }
      // The handle swings up round the tines.
      Q.setFromEuler(E.set(0, r.yaw, -a, 'YXZ')); V.set(-0.62, 0, 0).applyQuaternion(Q); o.body.setNextKinematicTranslation({ x: r.x + V.x, y: r.y + V.y + 0.03, z: r.z + V.z }); o.body.setNextKinematicRotation(Q); }
    for (const s of this.spills) for (const a of this.people()) if (!a.ghost && a.grounded && a.rig.speed > 1.1 && Math.hypot(a.pos.x - s.x, a.pos.z - s.z) < 0.85 && Math.abs(a.pos.y - s.y) < 0.4 && t - (this.fell.get(a) ?? -9) > 3) { this.fell.set(a, t); a.slip(); g.tasks.done('slip', a.pos); }
    for (const s of [...this.spills]) if (t > s.till) { g.scene.remove(s.mesh); this.spills.splice(this.spills.indexOf(s), 1); fx.dust(s.x, s.y, s.z, 5); }
    // Fizz bottles fly where their neck does not point.
    for (const [o, left] of this.rockets) {
      if (o.dead || o.holder || left <= 0) { this.rockets.delete(o); if (!o.dead && !o.holder) { fx.dust(o.pos.x, o.pos.y, o.pos.z, 8); g.swallow(o); } continue; } this.rockets.set(o, left - STEP);
      const q = o.body.rotation(); Q.set(q.x, q.y, q.z, q.w); V.set(0, 1, 0).applyQuaternion(Q); const m = o.body.mass(); o.body.applyImpulse({ x: V.x * m * 0.62, y: (V.y * 0.55 + 0.16) * m, z: V.z * m * 0.62 }, true); o.body.applyTorqueImpulse({ x: rand(-0.02, 0.02) * m, y: 0, z: rand(-0.02, 0.02) * m }, true); const v = o.body.linvel(), l = Math.hypot(v.x, v.y, v.z); if (l > 11) o.body.setLinvel({ x: v.x * 11 / l, y: v.y * 11 / l, z: v.z * 11 / l }, true);
      for (let i = 0; i < 2; i++) fx.bit(o.pos.x - V.x * 0.2, o.pos.y - V.y * 0.2, o.pos.z - V.z * 0.2, -V.x * 3 + rand(-1, 1), -V.y * 3 + rand(-1, 1), -V.z * 3 + rand(-1, 1), i ? 0xf6ead2 : 0xe8a35a, rand(0.05, 0.1), 0.6, 5);
      for (const n of g.npcs) if (n.dist(o.pos.x, o.pos.z) < 1 && Math.abs(n.pos.y + 0.8 - o.pos.y) < 1.1) n.soak(o.touchedBy);
    }
    for (const [o, left] of this.kegs) { if (left <= 0 || o.dead) { this.kegs.delete(o); continue; } this.kegs.set(o, left - STEP); const q = o.body.rotation(); Q.set(q.x, q.y, q.z, q.w); V.set(0, 1, 0).applyQuaternion(Q); for (let i = 0; i < 2; i++) fx.bit(o.pos.x + V.x * 0.34, o.pos.y + V.y * 0.34, o.pos.z + V.z * 0.34, V.x * rand(3, 5) + rand(-0.7, 0.7), V.y * rand(3, 5) + 1, V.z * rand(3, 5) + rand(-0.7, 0.7), i ? 0xffffff : 0xf0c457, rand(0.05, 0.11), 0.8); const m = o.body.mass(); if (!o.holder) o.body.applyImpulse({ x: -V.x * m * 0.12, y: 0, z: -V.z * m * 0.12 }, true); for (const n of g.npcs) if (n.dist(o.pos.x + V.x * 1.5, o.pos.z + V.z * 1.5) < 1.1) n.soak(o.touchedBy); if (Math.random() < 0.06) fx.splat(o.pos.x + V.x * 1.6, o.pos.z + V.z * 1.6, 0xf6e2a8, 0.4); }
    for (const j of [...this.jets]) {
      if (t > j.till) { this.jets.splice(this.jets.indexOf(j), 1); continue; } if (Math.random() < 0.05) audio.spray();
      for (const a of this.people()) { if (a.ghost || a.dist(j.x, j.z) > 1.15 || a.pos.y - j.y > 3.4) continue; if (a.isPlayer) { const p = a as Player; if (p.ride) continue; const v = p.body.linvel(); if (v.y < 5) { p.body.setLinvel({ x: v.x + (Math.random() - 0.5), y: 8.6, z: v.z + (Math.random() - 0.5) }, true); p.cry('yuju', 4); g.tasks.done('geyser', p.pos); } } else if ((a as Npc).soak(-1)) a.body.setLinvel({ x: rand(-2, 2), y: 6, z: rand(1, 3) }, true); }
    }
    // Piñatas feel whatever hits them.
    for (const q of this.v.pinatas) {
      if (q.back > 0) { q.back -= STEP; if (q.back <= 0) { q.hits = 0; q.mesh.visible = q.rope.visible = true; q.body.setEnabled(true); } continue; } const v = q.body.linvel(), d = Math.hypot(v.x - q.v.x, v.y - q.v.y, v.z - q.v.z); q.v.set(v.x, v.y, v.z);
      if (d > 1.1 && t - q.hitAt > 0.4) { const b = q.body.translation(), o = this.v.props.find(p => t - p.thrownAt < 2 && p.touchedBy >= 0 && Math.hypot(p.pos.x - b.x, p.pos.y - b.y, p.pos.z - b.z) < 1.2); if (o) this.whack(q, o.touchedBy); }
    }
    for (const f of this.v.fragile) {
      if (f.back > 0) { f.back -= STEP; if (f.back <= 0) { if (g.players.some(p => p.active && p.dist(f.x, f.z) < 3)) f.back = 1; else { f.mesh.visible = true; f.col.setEnabled(true); fx.dust(f.x, f.y, f.z, 8); } } continue; }
      for (const p of g.players) if (p.active && p.dist(f.x, f.z) < f.r + 0.5 && ((p.pos.y > f.y + 0.3 && p.vel.y < 0.5) || (p.ride && Math.hypot(p.vel.x, p.vel.z) > 2.6))) { this.crumble(f, p.slot); break; }
      if (f.back <= 0) for (const o of this.v.props) if (o.touchedBy >= 0 && t - o.thrownAt < 1.5 && o.speed > 2 && Math.hypot(o.pos.x - f.x, o.pos.z - f.z) < f.r + 0.35 && Math.abs(o.pos.y - f.y) < 1.4) { this.crumble(f, o.touchedBy); break; }
    }
    this.sets(t);
  }
  private fell = new WeakMap<Actor, number>();
  /** Dominoes and skittles: knock them all down and they patiently stand themselves up again. */
  private sets(t: number) {
    if (Math.floor(t * 10) === Math.floor((t - STEP) * 10)) return;
    for (const s of this.v.sets) {
      // Balls wait on the rack until somebody takes them, and come home by themselves.
      for (const b of s.balls ?? []) if (!b.dead && !b.holder && (b.touchedBy < 0 ? b.away > 0.1 : b.away > 1.6 && b.speed < 0.4 && b.idle > 2.2)) { if (b.touchedBy >= 0) fx.dust(b.pos.x, b.pos.y, b.pos.z, 6); b.goHome(); b.body.sleep(); }
      let n = 0, moving = false; const flat = (d: Prop) => { const q = d.body.rotation(); return 1 - 2 * (q.x * q.x + q.z * q.z) < 0.7 || d.away > 0.6; };
      for (const d of s.list) { if (d.dead) continue; if (flat(d)) n++; if (d.speed > 0.25 || d.holder) moving = true; } const m = s.list[Math.floor(s.list.length / 2)].home.p;
      if (n && !s.down) { s.falling = t; if (s.task === 'bolos') audio.rec.fx('strike', 0.8 * this.loud(m.x, m.z)); } if (n > s.down || moving) s.restAt = t; s.down = n; if (!n) { s.full = true; continue; }
      if (s.full && n >= s.list.length - (s.task === 'domino' ? 1 : 2) && t - s.falling < (s.task === 'domino' ? 20 : 6)) { s.full = false; if (this.loud(m.x, m.z) > 0.05) { this.g.tasks.done(s.task, m); audio.rec.fx('cheer2', 0.6); fx.confetti(m.x, m.y + 1, m.z, 50); for (const p of this.g.players) if (p.active && p.dist(m.x, m.z) < 22) p.cry('bien', 3); for (const q of this.g.npcs) if (!q.busy && q.dist(m.x, m.z) < 14) q.react([{ anim: 'clap', for: 1.6, say: s.task === 'bolos' ? '🎳👏' : '👏👏', voice: 'bien' }]); } }
      if (t - s.restAt > (s.task === 'bolos' ? 4.5 : 7)) { const d = s.list.find(o => !o.dead && !o.holder && flat(o)); if (d) { d.goHome(); if (s.task === 'bolos') d.body.sleep(); fx.dust(d.home.p.x, d.home.p.y - 0.4, d.home.p.z, 4); if (this.loud(d.home.p.x, d.home.p.z) > 0.1) audio.tock(0.9); s.restAt = t - (s.task === 'bolos' ? 4.7 : 7.2); } }
    }
  }
  frame() {
    const g = this.g; for (const j of this.jets) if (g.seen(V.set(j.x, j.y, j.z))) for (let i = 0; i < 5; i++) { const a = rand(6.3), k = rand(0.2, 1.1); fx.bit(j.x + rand(-0.12, 0.12), j.y + rand(0.5, 1.4), j.z + rand(-0.12, 0.12), Math.cos(a) * k, rand(7, 10), Math.sin(a) * k, i % 2 ? 0xd3eeea : 0x8fccc8, rand(0.05, 0.12), 1.2, 13); }
    for (const q of this.v.pinatas) { if (q.back > 0) continue; const p = q.body.translation(), r = q.body.rotation(); q.mesh.position.set(p.x, p.y, p.z); q.mesh.quaternion.set(r.x, r.y, r.z, r.w); V.set(q.x, q.y, q.z); W.set(p.x, p.y + 0.3, p.z); q.rope.position.copy(V).add(W).multiplyScalar(0.5); q.rope.scale.y = V.distanceTo(W); q.rope.quaternion.setFromUnitVectors(UP, V.sub(W).normalize()); }
  }
}
const E = new THREE.Euler(), UP = new THREE.Vector3(0, 1, 0);
