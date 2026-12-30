import * as THREE from 'three';
import { angDiff, clamp, pick, rand } from '../core/model';
import { audio, type Tone } from '../core/audio';
import { STEP, floorAt } from '../core/physics';
import { fx } from '../game/fx';
import type { Game } from '../game/game';
import { DEFS, type Prop, type PropId } from '../world/props';
import { part } from '../world/assets';
import { TREE } from '../world/map';
import { BERLIN, PL, ZOMBIE } from '../core/level';
import { findPath, walkable } from '../world/nav';
import { groundY, heightAt, seaLevel } from '../world/terrain';
import { Actor } from './actor';
import { Mind, PIC } from './mind';
import type { Anim } from './person';
import type { Player } from './player';

export interface Step {
  at: [number, number]; face?: number; do?: Anim; for: number; say?: string; tool?: PropId;
  /** Sit on a real chair, which may not be there any more, or on a fixed seat at this height. */
  chair?: Prop; seat?: number; lie?: number;
  /** Stand on something the walking map does not know, such as the floor of a van. */
  fix?: number;
  start?: (n: Npc) => void; tick?: (n: Npc) => void;
}
export interface Cast { id: string; look: string; speaker?: string; voice: [number, number]; at: [number, number]; speed?: number; hat?: PropId; steps: Step[]; hello?: string[]; onOla?: (n: Npc, p: Player, d: number, mega: boolean) => boolean; brain?: (n: Npc) => boolean; calm?: boolean }
interface Beat { anim: Anim; for: number; say?: string; voice?: Tone; face?: Actor | 'keep'; tool?: PropId; ambient?: boolean; then?: () => void }

/** Height of a café chair's seat. */
const SEAT = 0.5;
const TAGGERS = new Set(['leo', 'vega', 'mateo', 'kuba', 'zuzia', 'stas', 'igor', 'hania', 'tymek', 'lena', 'ben', 'emre', 'finn', 'lina', 'ida', 'noor']);
export class Npc extends Actor {
  readonly isPlayer = false; readonly id: string; greeted = false;
  steps: Step[]; at = 0; private arrived = false; private left = 0; private path: [number, number][] | null = null; private goal: [number, number] | null = null; private stuck = 0; private lastD = 0; private lost = 0;
  private beats: Beat[] = []; private beatLeft = 0; private tool: THREE.Mesh | null = null; private toolId?: PropId; seated: Prop | null = null; private settled = false;
  quest: { prop: Prop; phase: 'chase' | 'fetch' | 'return'; from: Player | null; until: number } | null = null; private cool = 0; private think = Math.random() * 0.3; private far = false;
  /** Scripted moment such as falling off the pier. Returns true when it is over. */
  script: ((dt: number) => boolean) | null = null; pace = 1; myHat: Prop | null = null;
  readonly mind: Mind;
  constructor(readonly game: Game, readonly cast: Cast) {
    super(game.scene, cast.look, cast.at[0], floorAt(...cast.at, heightAt(...cast.at)), cast.at[1], cast.look === 'refunfuno' ? 0.32 : 0.29, 70);
    this.id = cast.id; this.mind = new Mind(this, game); this.steps = cast.steps; this.at = Math.floor(Math.random() * this.steps.length) % this.steps.length;
    if (cast.hat) { const h = game.village.add(cast.hat, cast.at[0], cast.at[1], { y: 2, owner: cast.id }); this.myHat = h; this.wear(h); }
  }
  wear(h: Prop) { h.take(this); h.worn = true; this.hat = h; }
  private kidDist() { let d = 999; for (const p of this.game.players) if (p.active) d = Math.min(d, this.dist(p.pos.x, p.pos.z)); return d; }
  get spk() { return this.cast.speaker ?? this.id; }
  say(text: string, voice?: Tone, life = 1.5, ambient = false) {
    if (this.rest === 'bed') return;
    if (ambient && (this.kidDist() > 6.5 || this.game.time < this.ambientAt || fx.ambientCount >= 2)) return;
    if (ambient) this.ambientAt = this.game.time + rand(12, 24);
    const near = this.game.nearness(this.pos), vol = near > 0.1 ? near ** 1.3 * 0.95 : 0;
    const said = (voice || (!BERLIN && (ambient || /\p{L}/u.test(text)))) ? audio.rec.say(this.spk, BERLIN ? '' : text, voice === 'jo' ? 'hoho' : voice, vol, (this.pos.x - this.game.focus.x) / 14, ambient) : null;
    fx.say(this.rig.head, this.rig.hatSpot.position.y + (this.hat ? 0.3 : 0.12), BERLIN ? text : (said?.text ?? text), { life: Math.max(life, (said?.len ?? 0) + 0.35), ambient });
    if (said) this.rig.talk = said.len; else if (voice) { if (near > 0.12 && !BERLIN && !ZOMBIE && !audio.rec.has(this.spk)) audio.mumble(this.cast.voice[0], this.cast.voice[1], voice); this.rig.talk = 0.7; }
  }
  noticeNow() { this.cool = 0; this.think = 0; }
  /** Settled on a bench, a chair or a towel. */
  get sitting() { return this.ghost || !!this.seated; }
  get busy() { return this.beats.length > 0 || !!this.script; }
  /** Play a short run of reactions, then carry on with the day. */
  react(beats: Beat[]) { if (this.rest === 'bed') return; this.beats = beats; this.beatLeft = 0; this.stand(); }
  private setTool(id?: PropId) {
    if (id === this.toolId) return; if (this.tool) { this.rig.hold.remove(this.tool); this.tool = null; } this.toolId = id; if (!id) return;
    this.tool = part(id); const t = (DEFS[id] as { turn?: number[] }).turn; if (t) this.tool.rotation.set(t[0], t[1], t[2]); this.rig.hold.add(this.tool);
  }
  stand() { this.setTool(); if (this.seated) { this.seated.unpin(); this.seated.touchedBy = -1; this.seated = null; } if (this.ghost && !this.script) { this.setGhost(false); const [x, z] = this.steps[this.at].at, ok = walkable(this.pos.x, this.pos.z); this.teleport(ok ? this.pos.x : x, Math.max(this.pos.y, floorAt(ok ? this.pos.x : x, ok ? this.pos.z : z, -9)) + 0.03, ok ? this.pos.z : z); } this.arrived = false; this.settled = false; }

  /** Walk towards a spot. True once there. */
  goTo(x: number, z: number, speed: number, near = 0.35): boolean {
    const d = this.dist(x, z); this.wantX = this.wantZ = 0;
    if (d < near) { this.path = null; this.goal = null; return true; }
    if (!this.goal || Math.hypot(this.goal[0] - x, this.goal[1] - z) > 0.8 || !this.path) { if (this.game.time < this.lost) return false; this.path = findPath(this.pos.x, this.pos.z, x, z); this.goal = [x, z]; this.stuck = 0; this.lastD = d; if (!this.path) { this.lost = this.game.time + 1.6; return false; } }
    while (this.path.length > 1 && this.dist(this.path[0][0], this.path[0][1]) < 0.45) this.path.shift();
    const [tx, tz] = this.path[0], dx = tx - this.pos.x, dz = tz - this.pos.z, l = Math.hypot(dx, dz);
    if (l < 0.3 && this.path.length === 1) { this.path = null; this.goal = null; return d < near + 1.2; }
    const w = Math.atan2(dx, dz), k = speed * clamp(1.15 - Math.abs(angDiff(this.yaw, w)) * 0.5, 0.25, 1); this.turn(w, 7); this.wantX = (dx / l) * k; this.wantZ = (dz / l) * k;
    // Blocked by a chair or a crate? Hop over it, then find a new way.
    if (Math.hypot(this.vel.x, this.vel.z) < speed * 0.25) this.stuck += STEP; else this.stuck = Math.max(0, this.stuck - STEP * 2);
    if (this.stuck > 0.9 && this.grounded) { this.body.setLinvel({ x: this.wantX * 1.3, y: 4.4, z: this.wantZ * 1.3 }, true); this.path = null; this.stuck = 0.3; }
    void this.lastD; return false;
  }
  fixed() {
    const g = this.game; this.cool -= STEP; this.think -= STEP; this.wantX = this.wantZ = 0;
    if (this.rest === 'bed') { if (g.night.n < 0.35 || g.party) this.rise(); return; }
    if (this.script) { if (this.script(STEP)) { this.script = null; this.stand(); } return; }
    if (this.beats.length) {
      const b = this.beats[0]; if (this.beatLeft === 0) { this.beatLeft = b.for; this.setTool(b.tool); if (b.say) this.say(b.say, b.voice, b.for + 0.5, b.ambient); else if (b.voice) { const v = this.game.nearness(this.pos); if (v > 0.12 && !audio.rec.say(this.spk, '', b.voice === 'jo' ? 'hoho' : b.voice, v, 0) && !BERLIN && !audio.rec.has(this.spk)) audio.mumble(this.cast.voice[0], this.cast.voice[1], b.voice); } }
      this.rig.anim = b.anim; if (b.face && b.face !== 'keep') this.turn(Math.atan2(b.face.pos.x - this.pos.x, b.face.pos.z - this.pos.z), 10);
      this.drive(); this.beatLeft -= STEP; if (this.beatLeft <= 0) { this.beatLeft = 0; this.beats.shift(); b.then?.(); } return;
    }
    if (this.sleeps && this.toBed()) return;
    if (g.party) { this.stand(); this.rig.anim = this.goTo(...g.partySpot(this), 3.6, 0.8) ? 'dance' : 'idle'; if (this.rig.anim === 'dance') this.turn(Math.atan2((BERLIN ? 24 : PL ? -8 : TREE.x) - this.pos.x, (BERLIN ? 39.2 : PL ? 25.6 : TREE.z) - this.pos.z), 5); this.drive(); return; }
    if (this.quest) { this.doQuest(); this.drive(); return; }
    if (this.errand) { const e = this.errand; this.rig.anim = 'idle'; if (this.goTo(e.x, e.z, e.run, 0.6)) { this.errand = null; e.there(); } else if (g.time > e.until) { this.errand = null; e.fail?.(); } this.drive(); return; }
    if (!this.mind.buddy && this.cast.brain?.(this)) { this.drive(); return; }
    if (this.think <= 0) { this.think = 0.25; this.watch(); if (!this.quest && !this.busy && this.mind.think()) { this.drive(); return; } }
    this.routine(); this.drive();
  }
  /** Going about their day people talk to themselves, call out their wares, or just think in pictures. */
  private speakUp(text: string) { if (BERLIN) { this.say(text, undefined, 1.5, true); return; } const own = Math.random() < 0.6 && this.game.nearness(this.pos) > 0.3 ? audio.rec.own(this.spk) : null; if (own && !/\p{L}/u.test(text)) this.say(`${own} ${text}`, undefined, 1.6, true); else this.say(text, undefined, 1.5, true); }
  private routine() {
    const s = this.steps[this.at], [x, z] = s.at, g = this.game;
    if (!this.arrived) {
      this.setTool(s.tool); this.rig.anim = this.toolId === 'tray' ? 'tray' : 'idle';
      if (!this.goTo(x, z, 1.55 * (this.cast.speed ?? 1))) { if (!this.path) { this.left += STEP; if (this.left > 4) { this.left = 0; this.at = (this.at + 1) % this.steps.length; } } return; }
      this.arrived = true; this.left = s.for * rand(0.85, 1.2); s.start?.(this); if (s.say && Math.random() < 0.65) this.speakUp(s.say);
    }
    if (s.chair) { if (!this.sitOn(s.chair)) return; }
    else if (s.seat !== undefined && !this.settled) { this.settled = true; this.setGhost(true); this.teleport(x, heightAt(x, z) + s.seat - this.rig.legLen * 0.56, z); }
    else if (s.fix !== undefined && !this.settled) { this.settled = true; this.setGhost(true); this.teleport(x, heightAt(x, z) + s.fix, z); }
    else if (s.lie !== undefined && !this.settled) { this.settled = true; this.setGhost(true); this.teleport(x, heightAt(x, z) + s.lie, z); }
    if (s.face !== undefined && !s.chair) this.turn(s.face, 5);
    const music = this.game.radioNear(this.pos) && !s.lie; this.rig.anim = music && !s.chair && s.seat === undefined && s.fix === undefined ? 'dance' : s.do ?? 'idle'; s.tick?.(this);
    if (!BERLIN && g.time > this.chatty) { this.chatty = g.time + rand(22, 44); if (this.kidDist() < 6.5) { const own = audio.rec.own(this.spk); if (own) this.say(own, undefined, 1.6, true); } }
    this.left -= STEP; if (this.left <= 0) { this.stand(); this.left = 0; this.at = (this.at + 1) % this.steps.length; }
  }
  /** Sitting works only if the chair is still where it was. */
  private sitOn(c: Prop): boolean {
    if (!this.seated && !this.settled) {
      this.settled = true;
      if (c.touchedBy < 0 && !c.holder && c.away > 0.05) c.goHome(); // he nudged it himself, getting up
      if (c.holder || c.away > 0.5 || c.speed > 1.5) { this.turn(c.home.q.y > 0 ? Math.PI / 2 : -Math.PI / 2, 99); this.game.tasks.done('chair', this.pos); this.tumble(c); return false; }
      this.seated = c; c.body.setTranslation(c.home.p, true); c.body.setRotation(c.home.q, true); c.snap(); c.pin(); this.setGhost(true);
      this.yaw = 2 * Math.atan2(c.home.q.y, c.home.q.w); this.teleport(c.home.p.x, c.home.p.y - c.half + SEAT - this.rig.legLen * 0.56, c.home.p.z); this.game.mischief.sat(this);
    }
    if (this.seated && !c.pinned) { this.seated = null; this.game.tasks.done('chair', this.pos); this.tumble(c); return false; }
    return true;
  }
  tumble(c?: Prop) {
    this.game.tell('fall', this.pos.x, this.pos.z, { who: this, slot: c?.touchedBy, pic: '🪑💥' }); if (c) this.mind.feel(c.touchedBy, -0.6);
    this.setGhost(false); this.teleport(this.pos.x, groundY(this.pos.x, this.pos.z, this.pos.y) + 0.05, this.pos.z); audio.impact('soft', 9); fx.dust(this.pos.x, this.pos.y, this.pos.z, 12);
    this.react([{ anim: 'fall', for: 2.2, say: '💫', voice: 'caer' }, { anim: 'shrug', for: 1.2, say: c ? '🪑❓' : '❓', voice: 'hm', then: () => { if (c && !c.holder) this.quest = { prop: c, phase: 'fetch', from: null, until: this.game.time + 22 }; } }]);
  }
  /** Notice things that have gone missing. */
  private watch() {
    if (this.cool > 0) return; const g = this.game; let best: Prop | null = null, bd = 9.5;
    const eyes = (x: number, z: number, d: number) => d < 2.6 || Math.abs(angDiff(this.yaw, Math.atan2(x - this.pos.x, z - this.pos.z))) < 1.25;
    for (const p of g.village.props) {
      if (p.owner !== this.id || p === this.hat || (p.holder && !(p.holder as Actor).isPlayer) || (this.cast.calm && p !== this.myHat)) continue;
      const kid = p.holder as Player | null, d = this.dist(p.pos.x, p.pos.z); if (d > bd || !eyes(p.pos.x, p.pos.z, d)) continue;
      // Theirs, and either in a child's hands or left lying where it does not belong.
      if (kid || p === this.myHat || (p.away > 1.8 && p.idle > 2.5 && p.touchedBy >= 0)) { best = p; bd = d; }
    }
    if (!best) return; const kid = best.holder as Player | null;
    if (kid) { this.quest = { prop: best, phase: 'chase', from: kid, until: g.time + 9 }; this.mind.feel(kid.slot, -0.7); g.tell('steal', this.pos.x, this.pos.z, { slot: kid.slot, who: this, pic: PIC[best.id] }); const b: Beat = { anim: 'startle', for: 0.55, say: best === this.myHat ? '¡Mi gorro!' : '¡OYE!', voice: 'oye', face: kid }; this.react([b]); }
    else if (walkable(best.pos.x, best.pos.z)) { this.quest = { prop: best, phase: 'fetch', from: null, until: g.time + 20 }; this.stand(); this.say('🤔', 'hm'); }
    else this.cool = 6;
  }
  private doQuest() {
    const q = this.quest!, p = q.prop, g = this.game;
    const quit = (say: string, voice: 'jo' | 'hm', wait: number) => { this.quest = null; this.cool = wait; if (this.held) this.letGo(); this.react([{ anim: 'shrug', for: 1.2, say, voice }]); };
    if (p.dead) { quit('😢', 'jo', 3); return; }
    if (q.phase !== 'return' && g.time > q.until) { quit('¡Jo!', 'jo', 7); return; }
    if (q.phase === 'chase') {
      const kid = p.holder as Player | null; if (!kid || !(kid as Actor).isPlayer) { q.phase = 'fetch'; q.until = g.time + 14; return; }
      const d = this.dist(kid.pos.x, kid.pos.z); if (d > 15) { quit('¡Jo!', 'jo', 7); return; } g.chased = g.time;
      this.rig.anim = 'grabby'; this.goTo(kid.pos.x, kid.pos.z, 3.75 * (this.cast.speed ?? 1), 0.75); if (d < 1.05 && Math.abs(kid.pos.y - this.pos.y) < 1.2) { if (kid.hat === p) kid.hat = null; else kid.drop(); this.claim(p); }
    } else if (q.phase === 'fetch') {
      if (p.holder && p.holder !== this) { if ((p.holder as Actor).isPlayer) { q.phase = 'chase'; q.from = p.holder as Player; q.until = g.time + 9; } else quit('🤷', 'hm', 5); return; }
      this.rig.anim = 'idle'; if (this.goTo(p.pos.x, p.pos.z, 2.3 * (this.cast.speed ?? 1), 0.85) || this.dist(p.pos.x, p.pos.z) < 0.85) this.claim(p); else if (!this.path) quit('🤷', 'hm', 8);
    } else {
      this.rig.anim = 'carry'; const h = p.home.p; if (this.goTo(h.x, h.z, 1.9, 1.05) || this.dist(h.x, h.z) < 1.05 || g.time > q.until) { this.held = null; p.goHome(); this.quest = null; this.cool = 2.5; this.react([{ anim: 'reach', for: 0.4 }, { anim: 'idle', for: 0.4, say: '😌' }]); }
    }
  }
  private claim(p: Prop) {
    this.quest!.phase = 'return'; this.quest!.until = this.game.time + 25;
    if (p === this.myHat) { this.wear(p); p.touchedBy = -1; this.quest = null; this.cool = 6; this.react([{ anim: 'shrug', for: 0.9, say: '😤', voice: 'hm' }]); return; }
    p.take(this); this.held = p; this.react([{ anim: 'reach', for: 0.35, say: '😤', voice: 'hm' }]);
  }
  letGo(v = new THREE.Vector3(0, 1.5, 0)) { const p = this.held; if (!p) return; this.held = null; p.release(v, 3); }
  private pestered: number[] = []; private deaf = 0; private chatty = rand(6, 24); private ambientAt = rand(2, 10);
  hear(p: Player, d: number, mega: boolean) {
    if (this.rest === 'bed') { if (d < (mega ? 12 : 3.4)) this.wake(this.bed[0], this.bed[1]); return; }
    if (!this.greeted) { this.greeted = true; this.game.tasks.greet(this.id); }
    if (this.script || this.cast.onOla?.(this, p, d, mega) || this.quest) return;
    // Shouted at again and again? Fingers in the ears.
    const t = this.game.time; this.pestered = [...this.pestered.filter(q => t - q < 14), t]; if (!mega && this.pestered.length > 3) { if (t > this.deaf && !this.busy) { this.deaf = t + 12; this.react([{ anim: 'crossed', for: 1.4, say: '🙉', voice: 'ojo', face: p }]); } return; }
    if (!mega && TAGGERS.has(this.id) && this.mind.tagAlong(p)) return;
    const hi = this.mind.greeting(p), wave: Beat = { anim: mega ? 'cheer' : hi.anim, for: 1.15, say: hi.say, voice: hi.voice, face: p }, behind = Math.abs(angDiff(this.yaw, Math.atan2(p.pos.x - this.pos.x, p.pos.z - this.pos.z))) > 1.5;
    if (this.beats.length && !mega) return; const jump = mega || d < 1.7 || (behind && d < 3.4) || this.steps[this.at].lie !== undefined;
    // In a crowd only the nearest few cry out.
    const loud = !mega || this.game.npcs.filter(n => n !== this && n.dist(p.pos.x, p.pos.z) < d).length < 3; if (!loud) { wave.voice = undefined; wave.say = pick(['🌊😮', '😲', '🤯']); }
    this.react(jump ? [{ anim: 'startle', for: 0.55, say: '❗', voice: loud ? 'ay' : undefined }, wave] : [wave]);
    if (jump && !this.ghost) this.body.setLinvel({ x: 0, y: 2.8, z: 0 }, true);
  }
  bonk(p: Prop) {
    if (this.busy) return; const g = this.game, kid = g.players[p.touchedBy as 0 | 1], face = kid?.active ? kid : undefined; this.mind.feel(p.touchedBy, (this.mind.nature.funny ?? 0) > 0.6 ? -0.1 : -0.6); g.tell('bang', this.pos.x, this.pos.z, { slot: p.touchedBy, who: this, pic: `${PIC[p.id] ?? '💥'}🤕` });
    // A bucket lands on the head and stays there for a while.
    if (p.id === 'bucket' && !p.holder) { if (this.hat) { const h = this.hat; this.hat = null; h.release(new THREE.Vector3(rand(-1, 1), 3, 1), 4); this.cool = 5; } p.take(this); p.worn = true; this.hat = p; audio.impact('metal', 7); const off = () => { if (this.hat === p) { this.hat = null; p.release(new THREE.Vector3(rand(-1, 1), 4, rand(-1, 1)), 6); } };
      this.react([{ anim: 'grabby', for: 1.5, say: '¿Quién apagó la luz? 🪣', voice: 'ay' }, { anim: 'spin', for: 1.3, say: '😵‍💫', voice: 'ay', then: off }, { anim: 'crossed', for: 1, say: '😤', voice: 'oye', face }]); return; }
    if (this.hat && Math.random() < 0.6) { const h = this.hat; this.hat = null; h.release(new THREE.Vector3(rand(-1, 1), 3, rand(-1, 1)), 4); h.touchedBy = p.touchedBy; this.cool = 1.5; }
    const fun = Math.random() < (this.mind.nature.funny ?? 0); this.react([{ anim: 'startle', for: 0.6, say: '¡Ay!', voice: 'ay' }, fun ? { anim: 'laugh', for: 0.7, say: '😏', voice: 'hoho', face, then: () => { if (face) this.mind.revenge(p, face); } } : { anim: 'crossed', for: 0.9, say: '¡Oye!', voice: 'oye', face }]);
  }
  slip() { if (this.script || this.ghost) return; this.beats = []; audio.slide(); this.body.setLinvel({ x: Math.sin(this.yaw) * 3.4, y: 2.2, z: Math.cos(this.yaw) * 3.4 }, true); if (this.held) this.letGo(new THREE.Vector3(rand(-1, 1), 3.5, rand(-1, 1))); if (this.hat && Math.random() < 0.7) { const h = this.hat; this.hat = null; h.release(new THREE.Vector3(rand(-1, 1), 4, rand(-1, 1)), 4); this.cool = 3; }
    this.game.tell('fall', this.pos.x, this.pos.z, { who: this, pic: '🍌💫' }); this.react([{ anim: 'slip', for: 0.8, say: '¡Uaaaa! 💫', voice: 'ay' }, { anim: 'fall', for: 1.6, say: '💫', voice: 'caer' }, { anim: 'shrug', for: 1, say: '😵', voice: 'hm' }]); }
  /** Cream, ketchup, flour: a shriek, a look, and mostly a good laugh. */
  messy(slot: number, pic: string) {
    if (this.script) return; const kid = this.game.players[slot as 0 | 1], face = kid?.active ? kid : undefined, fun = Math.random() < 0.35 + (this.mind.nature.funny ?? 0.3); this.beats = []; this.mind.feel(slot, fun ? 0.05 : -0.4); this.quest = null;
    this.react([{ anim: 'startle', for: 0.8, say: `¡Ay! ${pic}`, voice: pic === '🎨' ? 'pintura' : 'ay' }, { anim: 'think', for: 1.2, say: `${pic}❓` }, fun ? { anim: 'laugh', for: 1.6, say: '😂', voice: 'hoho', face } : { anim: 'crossed', for: 1.5, say: '😤', voice: 'verás', face }]);
  }
  /** A snowball in the coat: mostly a good laugh, and now and then one comes back. */
  snowed(slot: number) {
    if (this.busy || this.script) return; const kid = this.game.players[slot as 0 | 1], face = kid?.active ? kid : undefined, fun = Math.random() < 0.55 + (this.mind.nature.funny ?? 0.3) * 0.4; this.mind.feel(slot, fun ? 0.1 : -0.2);
    this.react([{ anim: 'startle', for: 0.6, say: '❄️❗', voice: 'ay' }, fun && face && !this.ghost ? { anim: 'laugh', for: 1, say: '😄☃️', voice: 'juego', face, then: () => { if (face.dist(this.pos.x, this.pos.z) > 9 || Math.random() < 0.4) return; const g = this.game; this.yaw = Math.atan2(face.pos.x - this.pos.x, face.pos.z - this.pos.z); const b = g.village.add('sniezka', this.pos.x + Math.sin(this.yaw) * 0.7, this.pos.z + Math.cos(this.yaw) * 0.7, { y: this.pos.y + 1.2, temp: true }); g.lob(b, face.pos, 0.7); b.flungBy = this; b.thrownAt = g.time; audio.whoosh(); } } : { anim: 'cold', for: 1.3, say: '🥶', face }]);
  }
  /** The oldest joke in the shed. */
  clonk() { if (this.script || this.ghost) return; this.beats = []; if (this.hat) { const h = this.hat; this.hat = null; h.release(new THREE.Vector3(rand(-1, 1), 4, rand(-1, 1)), 4); this.cool = 3; } this.game.tell('fall', this.pos.x, this.pos.z, { who: this, pic: '⭐💫' }); this.react([{ anim: 'startle', for: 0.5, say: '¡Ay! ⭐', voice: 'ay' }, { anim: 'spin', for: 1.3, say: '😵‍💫⭐' }, { anim: 'fall', for: 1.1, say: '💫' }, { anim: 'shrug', for: 0.8, say: '😅', voice: 'caer' }]); }
  /** Bangs make people jump and look round. */
  startled(x: number, z: number) { if (this.busy || this.quest || this.ghost) return; this.yaw = Math.atan2(x - this.pos.x, z - this.pos.z); this.react([{ anim: 'startle', for: 0.7, say: '❗', voice: 'ay' }, { anim: 'think', for: 1, say: '❓' }]); }
  /** Go somewhere, then act: answering a door, checking a noise. */
  errand: { x: number; z: number; until: number; run: number; there: () => void; fail?: () => void } | null = null;
  go(x: number, z: number, run: number, limit: number, there: () => void, fail?: () => void) { this.stand(); this.errand = { x, z, until: this.game.time + limit, run, there, fail }; }
  /** Somebody points out a thief. */
  warned(slot: number) { const kid = this.game.players[slot as 0 | 1], p = kid?.held?.owner === this.id ? kid.held : kid?.hat?.owner === this.id ? kid.hat : null; if (!kid || !p || this.busy || this.quest) return; this.quest = { prop: p, phase: 'chase', from: kid, until: this.game.time + 10 }; this.react([{ anim: 'startle', for: 0.5, say: '😮❗', voice: 'oye', face: kid }]); }
  // ---------------------------------------------------------------- the night
  /** Goes home when it gets dark. */ sleeps = false; rest: 'up' | 'going' | 'bed' = 'up'; private bed: [number, number] = [0, 0]; private upTill = 0; private late = 0;
  /** On the way to bed. True while there is nothing else to do. */
  private toBed(): boolean {
    const g = this.game; if (g.night.n < 0.6 || g.party || this.quest || this.errand || g.time < this.upTill) { if (this.rest === 'going') { this.rest = 'up'; this.rig.mood = null; } return false; }
    if (this.rest === 'up') { this.stand(); this.rest = 'going'; this.late = 0; const d = g.village.homes.map(h => [h, this.dist(h[0], h[1])] as const).sort((a, b) => a[1] - b[1])[0]; this.bed = d && d[1] < 30 ? d[0] : [this.pos.x, this.pos.z]; if (Math.random() < 0.6) this.say('🥱💤'); }
    this.late += STEP; this.rig.anim = 'idle'; const there = this.goTo(this.bed[0], this.bed[1], 1.9, 0.9), far = this.kidDist() > 19; if ((there && this.dist(...this.bed) < 1.6) || far || (this.late > 40 && this.kidDist() > 12)) { if (there && !far) { this.say('💤', undefined, 1); audio.impact('wood', 3); fx.dust(this.pos.x, this.pos.y, this.pos.z, 4); } this.letGo(new THREE.Vector3(0, 1, 0)); this.rest = 'bed'; this.setGhost(true); this.rig.root.visible = false; this.teleport(this.bed[0], -60, this.bed[1]); return true; }
    this.drive(); return true;
  }
  private rise(x = this.bed[0], z = this.bed[1]) { this.rest = 'up'; this.setGhost(false); this.rig.root.visible = true; this.teleport(x, floorAt(x, z, heightAt(x, z)) + 0.05, z); if (this.game.night.n < 0.35 && this.kidDist() < 12) this.say('🥱☀️'); }
  /** Somebody rang the bell in the middle of the night. */
  wake(x: number, z: number) { if (this.rest !== 'bed') return; this.rise(x, z); this.upTill = this.game.time + 7; const kid = this.game.players.filter(p => p.active).sort((a, b) => this.dist(a.pos.x, a.pos.z) - this.dist(b.pos.x, b.pos.z))[0]; this.yaw = kid ? Math.atan2(kid.pos.x - x, kid.pos.z - z) : 0; audio.impact('wood', 6); this.react([{ anim: 'startle', for: 0.7, say: '😴❗', voice: 'ay', face: kid }, { anim: 'think', for: 1.5, say: pick(['🥱❓', '😴🕯️', '🌙🤨']), voice: 'hm', face: kid }, { anim: 'wave', for: 1.2, say: '🌙💤', face: kid }]); this.game.tasks.done('spioch', this.pos); }
  answer(x: number, z: number) { if (this.rest === 'bed') { this.wake(x, z); return; } if (this.busy || this.quest) return; this.stand(); this.errand = { x, z, until: this.game.time + 16, run: 2.3, there: () => { const kid = this.game.players.find(p => p.active && p.dist(this.pos.x, this.pos.z) < 3.2); this.yaw = 0; this.react(kid ? [{ anim: 'point', for: 1.1, say: '¡Os pillé! 😄', voice: 'oye', face: kid }, { anim: 'laugh', for: 1.2, voice: 'hoho', face: kid }] : [{ anim: 'think', for: 1.3, say: '¿Quién es? 🤔', voice: 'hm' }, { anim: 'crossed', for: 1.4, say: '¡Otra vez!', voice: 'oye' }]); } }; this.say('🔔❓', 'hm'); }
  inspect(x: number, z: number) { if (this.busy || this.quest || this.dist(x, z) > 45) return; this.stand(); this.errand = { x, z, until: this.game.time + 20, run: 3, there: () => this.react([{ anim: 'whistle', for: 1, say: '¡Piii!' }, { anim: 'crossed', for: 1.4, say: '¿Quién ha sido? 🧐', voice: 'oye' }]) }; this.say('🚨❗', 'oye'); }
  /** A child holds something out. */
  offer(p: Player, o: Prop): boolean {
    if (this.script || this.busy || this.id === 'refunfuno') return false; const g = this.game, d = o.def; p.held = null; this.stand(); this.quest = null; this.errand = null; g.tasks.more('kind', this.pos); if (BERLIN && o.id === 'currywurst') g.tasks.more('salchicha', this.pos); audio.grab(); this.mind.feel(p.slot, 1);
    if (this.mind.wish?.id === o.id) { this.mind.wish = null; this.mind.feel(p.slot, 1.5); o.take(this); this.held = o; audio.chime(); fx.confetti(this.pos.x, this.pos.y + 1.6, this.pos.z, 40); this.react([{ anim: 'cheer', for: 1.4, say: `${PIC[o.id] ?? '😍'}❗`, voice: 'bien', face: p }, { anim: 'hug', for: 1.4, say: '🥰💛', face: p, then: () => { if (this.held === o) { this.held = null; g.swallow(o); } const gift = pick(['lollipop', 'balloon', 'cupcake', 'crown', 'candyfloss'] as PropId[]); if (!p.held && !p.ride && p.dist(this.pos.x, this.pos.z) < 7) g.handTo(p, gift); } }, { anim: 'wave', for: 1, say: '🎁', voice: 'toma', face: p }]); return true; }
    if (o === this.myHat || o.owner === this.id) { if (o === this.myHat) this.wear(o); else { o.take(this); this.held = o; this.quest = { prop: o, phase: 'return', from: null, until: g.time + 25 }; } o.touchedBy = -1; this.cool = 6; this.react([{ anim: 'clap', for: 1.3, say: '😊', voice: 'gracias', face: p }]); return true; }
    if (d.food && !d.wet) { o.take(this); this.held = o; const peel = o.id === 'banana'; this.react([{ anim: 'cheer', for: 0.8, say: '😋', voice: 'gracias', face: p }, { anim: 'reach', for: 1.2, say: 'ñam ñam', then: () => { if (this.held !== o) return; this.held = null; audio.munch(); const { x, z } = this.pos; g.swallow(o); if (peel) g.village.add('bananaPeel', x + Math.sin(this.yaw) * 0.8, z + Math.cos(this.yaw) * 0.8, { y: this.pos.y + 0.5, temp: true }); } }, { anim: 'wave', for: 1, say: '💛', face: p }]); return true; }
    if (d.kind === 'hat' || d.gift || d.plays) { o.take(this); this.held = o; this.react([{ anim: 'cheer', for: 1.3, say: d.gift ? '🎁' : '😍', voice: 'wow', face: p }, { anim: d.plays ? 'dance' : 'hug', for: 1.8, say: '💛', then: () => { if (this.held === o) this.letGo(new THREE.Vector3(Math.sin(this.yaw), 1.4, Math.cos(this.yaw))); } }]); return true; }
    o.take(this); this.held = o; this.react([{ anim: 'think', for: 1, say: '🤨', voice: 'hm', face: p }, { anim: 'laugh', for: 1.2, say: '😄', voice: 'gracias', face: p, then: () => { if (this.held === o) this.letGo(new THREE.Vector3(Math.sin(this.yaw) * 1.5, 1.6, Math.cos(this.yaw) * 1.5)); } }]); return true;
  }
  soak(slot = -1) { if (this.busy) return false; this.mind.feel(slot, -0.5); this.react([{ anim: 'startle', for: 0.8, say: '💦', voice: 'agua' }, { anim: 'cold', for: 1.7, say: '🥶' }]); return true; }
  /** Off the pier: a hop, a splash, a swim to shore. */
  plunge(ex: number, ez: number) {
    if (this.hat) { const h = this.hat; this.hat = null; h.release(new THREE.Vector3(1.5, 3, 1.5), 3); this.cool = 14; }
    this.setTool(); this.beats = []; this.seated = null; this.setGhost(true); this.say('¡Aaay!', 'ay', 1);
    const sx = this.pos.x, sy = this.pos.y, sz = this.pos.z; let t = 0, wet = false; const shore: [number, number] = [ex - 4.5, 34.4];
    this.script = dt => {
      t += dt; const u = t / 0.75;
      if (u < 1) { this.rig.anim = 'startle'; this.place(sx + (ex - sx) * u, sy + (seaLevel(ex, t) - 0.9 - sy) * u + 4.6 * u * (1 - u), sz + (ez - sz) * u); return false; }
      if (!wet) { wet = true; fx.splash(ex, seaLevel(ex, 0), ez, 1); audio.splash(1); this.game.tasks.done('fisher', this.pos); }
      const y = Math.max(heightAt(this.pos.x, this.pos.z), seaLevel(this.pos.x, this.game.time) - 0.95); if (t < 1.9) { this.rig.anim = 'swim'; this.place(ex, y, ez); return false; }
      if (t < 2 && t + dt >= 2) this.say('🥶💦'); const dx = shore[0] - this.pos.x, dz = shore[1] - this.pos.z, l = Math.hypot(dx, dz);
      this.rig.anim = 'swim'; this.turn(Math.atan2(dx, dz), 6); if (Math.random() < 0.08) fx.splash(this.pos.x, seaLevel(this.pos.x, 0), this.pos.z, 0.1);
      if (l < 0.3) { this.setGhost(false); this.teleport(this.pos.x, heightAt(this.pos.x, this.pos.z) + 0.05, this.pos.z); this.react([{ anim: 'cold', for: 1.8, say: '¡Brrr!', voice: 'jo' }]); return true; }
      this.place(this.pos.x + (dx / l) * 1.7 * dt, y, this.pos.z + (dz / l) * 1.7 * dt); return false;
    };
  }
  override frame(dt: number, alpha: number) {
    this.far = !this.game.seen(this.pos); this.rig.root.visible = !this.far; if (this.far) return;
    super.frame(dt, alpha); let yaw = 0, near = 4.2;
    for (const p of this.game.players) if (p.active) { const d = p.dist(this.pos.x, this.pos.z); if (d < near) { near = d; yaw = clamp(angDiff(this.yaw, Math.atan2(p.pos.x - this.pos.x, p.pos.z - this.pos.z)), -1, 1); if (Math.abs(yaw) >= 1) yaw *= 0.4; } }
    this.rig.look.yaw = yaw; this.rig.look.pitch = near < 4 ? 0.15 : 0;
  }
}
