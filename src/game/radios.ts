import { audio } from '../core/audio';
import { clamp } from '../core/model';
import { SONGS, STATION, type Song } from '../core/samples';
import type { Prop } from '../world/props';
import { fx } from './fx';
import type { Game } from './game';

/** Every radio in the village plays its own station. Picking one up, shouting at it or kicking it changes the song. */
export class Radios {
  near: Prop | null = null; level = 0; private heard = new Set<Song>(); private noteAt = 0;
  constructor(private g: Game) {}
  private all() { return this.g.village.props.filter(p => p.id === 'radio' || p.id === 'boombox'); }
  is(p: Prop | null) { return !!p && (p.id === 'radio' || p.id === 'boombox'); }
  next(p: Prop, slot: number) {
    const s = p.song ? SONGS[(SONGS.indexOf(p.song) + 1) % SONGS.length] : SONGS[Math.floor(Math.random() * SONGS.length)]; p.song = s; p.tunedAt = this.g.time; p.touchedBy = slot; p.idle = 0; audio.static();
    fx.say(p.mesh, 0.45, STATION[s], { life: 1.6, size: 0.95 }); fx.ring(p.pos.x, p.pos.y, p.pos.z, 2.4, 0xeebf45); this.heard.add(s); this.g.tasks.progress('radio', this.heard.size, p.pos);
    let n = 0; for (const q of this.g.npcs) if (!q.busy && !q.quest && !q.sitting && q.id !== 'santa' && n < 3 && q.dist(p.pos.x, p.pos.z) < 7) { n++; q.react([{ anim: 'dance', for: 2.6, say: ['🎶', '💃', '🕺'][n - 1], voice: n === 1 ? 'baile' : undefined, face: 'keep' }]); }
  }
  /** Music the children chose is worth dancing to. */
  dance(x: number, z: number) { return this.all().some(p => p.song && this.g.time - p.tunedAt < 75 && Math.hypot(p.pos.x - x, p.pos.z - z) < 5.5); }
  frame(dt: number) {
    const g = this.g; let best: Prop | null = null, top = 0;
    for (const p of this.all()) {
      if (!p.song) continue; if (p.wetFor > 0.4) { p.song = null; fx.say(p.mesh, 0.4, '💧😵', { life: 1.4 }); continue; }
      let v = 0; for (const k of g.players) if (k.active) v = Math.max(v, clamp(1 - k.dist(p.pos.x, p.pos.z) / 15)); if (v > top) { top = v; best = p; }
      if (v > 0) { const b = 1 + Math.abs(Math.sin(g.time * 6.6)) * 0.07; p.mesh.scale.set(2 - b, b, 2 - b); }
    }
    this.near = best; this.level = top ** 1.25; this.noteAt -= dt;
    if (best && this.noteAt < 0) { this.noteAt = 1.1; if (!best.holder || Math.random() < 0.5) fx.say(best.mesh, 0.4, ['🎵', '🎶', '🎵'][Math.floor(Math.random() * 3)], { life: 0.8, size: 0.7 }); }
  }
}
