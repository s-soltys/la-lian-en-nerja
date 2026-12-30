import { clamp, pick, rand } from './model';
import { ASSET_BASE } from './paths';

/** kind, bubble text, start, length */
type Line = [string, string, number, number];
export interface Said { text: string; len: number }
const BASE = `${ASSET_BASE}audio/`, RATE = 24000, KEEP = 11;
const plain = (s: string) => s.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z ]/g, '').replace(/([a-z])\1+/g, '$1').replace(/\s+/g, ' ').trim();
const LETTERS = /\p{L}/u, NAMES = /Eli|Ga[ij]/;
export const SONGS = ['rumba', 'salsa', 'charanga', 'surf', 'disco', 'tema', 'chip', 'ska', 'z_wander', 'z_cove', 'z_chase1', 'z_chase2', 'z_disco'] as const;
export type Song = (typeof SONGS)[number];
/** Name on the radio's little display. */
export const STATION: Record<Song, string> = { rumba: '🎸 Rumba', salsa: '🎺 Cha-cha-chá', charanga: '🥁 Charanga', surf: '🏄 Surf', disco: '🪩 Disco', tema: '🌊 ¡Hola, hola!', chip: '👾 Bip-bop', ska: '🎷 Ska', z_wander: '🎃 Paseo Zombi', z_cove: '🏴‍☠️ Playa Pirata', z_chase1: '🏃 ¡Corre, corre!', z_chase2: '🚨 ¡Ola Zombi!', z_disco: '🪩 Zombi Disco' };

/** Recorded voices, sounds and songs. Everything is optional: until a file has arrived the synthesised sound plays instead. */
export class Samples {
  private voz: 'voz' | 'voz-pl' = 'voz';
  private translate: (s: string) => string = s => s;
  private lines: Record<string, Line[]> = {}; private marks: Record<string, [number, number]> = {}; private packed = new Map<string, Promise<ArrayBuffer>>(); private open = new Map<string, AudioBuffer>(); private busy = new Set<string>();
  private last = new Map<string, string>(); private mouth = new Map<string, { g: GainNode; s: AudioBufferSourceNode; until: number }>(); private pinned = new Set<string>(); private callAt = 0; private hmAt = 0;
  private ctx?: AudioContext; private out!: AudioNode; private loops = new Map<string, GainNode>();

  /** Select voice bank ('voz' Spanish or 'voz-pl' Polish) and optional line translator. */
  configure(bank: 'voz' | 'voz-pl', translate?: (s: string) => string) {
    this.voz = bank;
    if (translate) this.translate = translate;
  }

  private get kids() { return [`${this.voz}/gaia`, `${this.voz}/elian`]; }

  /** The index files are tiny and come with the game, so bubbles always show what will be said. */
  async index() {
    try { const [a, b] = await Promise.all([`${this.voz}/index.json`, 'sfx.json'].map(f => fetch(BASE + f).then(r => { if (!r.ok) throw r.status; return r.json(); }))); this.lines = a; this.marks = b; } catch { /* the synthesiser takes over */ }
    for (const f of ['sfx', ...this.kids]) void this.fetch(f);
  }
  start(ctx: AudioContext, out: AudioNode) { this.ctx = ctx; this.out = out; for (const f of ['sfx', ...this.kids]) this.need(f); for (const who of this.pinned) this.need(`${this.voz}/${who}`); for (const l of ['sea', 'bar', 'roll', 'street']) void this.loop(l); }
  private fetch(f: string) { let p = this.packed.get(f); if (!p) { p = fetch(`${BASE}${f}.mp3`).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }); this.packed.set(f, p); p.catch(() => this.packed.delete(f)); } return p; }
  /** Decode at the recordings' own rate, and keep only the most recent speakers in memory. */
  private need(f: string): AudioBuffer | null {
    const b = this.open.get(f); if (b) { this.open.delete(f); this.open.set(f, b); return b; } if (!this.ctx || this.busy.has(f)) return null; this.busy.add(f);
    void this.fetch(f).then(a => new OfflineAudioContext(1, 1, RATE).decodeAudioData(a.slice(0))).then(d => { this.open.set(f, d); for (const k of this.open.keys()) { if (this.open.size <= KEEP + 3) break; const name = k.startsWith(`${this.voz}/`) ? k.slice(this.voz.length + 1) : ''; if (name && !this.kids.includes(k) && !this.pinned.has(name)) this.open.delete(k); } }).catch(() => {}).finally(() => this.busy.delete(f));
    return null;
  }
  /** Pre-fetch, decode on audio start, and never LRU-evict these speakers. */
  pin(...whos: string[]) { for (const who of whos) { this.pinned.add(who); void this.fetch(`${this.voz}/${who}`); if (this.ctx) this.need(`${this.voz}/${who}`); } }
  /** True once a speaker's MP3 has been decoded and is ready for immediate playback. */
  ready(who: string) { return this.open.has(`${this.voz}/${who}`); }
  /** Somebody is close enough that they may soon speak. */
  prime(who: string) { if (this.lines[who]) this.need(`${this.voz}/${who}`); }
  has(who: string) { return !!this.lines[who]; }
  /** When a line was last heard from anybody, so two people never say the same thing at once. */
  private said = new Map<string, number>();
  /** Find what this villager says for a bubble: their own words first, then something of the right kind. */
  private find(who: string, text: string, kind?: string, alone = false): Line | null {
    const L = this.lines[who]; if (!L) return null; const w = plain(text);
    if (w) { const f = L.find(l => plain(l[1]) === w) ?? L.find(l => plain(l[1]).startsWith(w)) ?? (w.length > 3 ? L.find(l => l[0] === 'own' && plain(l[1]).split(' ')[0] === w.split(' ')[0] && w.split(' ')[0].length > 3) : undefined); if (f) return f; }
    if (!kind) return null; let all = L.filter(l => l[0] === kind && !(alone && NAMES.test(l[1]))); if (!all.length && kind.startsWith('ola')) all = L.filter(l => l[0] === 'ola'); if (!all.length) return null; const now = performance.now(), fresh = all.filter(l => l[1] !== this.last.get(who + kind) && now - (this.said.get(l[1]) ?? -9e9) > 5000); const l = pick(fresh.length ? fresh : all); this.last.set(who + kind, l[1]); this.said.set(l[1], now); return l;
  }
  /** Speak. Gives back the words for the bubble, or null if there is no recording. */
  say(who: string, text: string, kind: string | undefined, vol: number, pan: number, ambient = false, alone = false): Said | null {
    text = this.translate(text); const l = this.find(who, text, kind, alone); if (!l) return null; const pics = LETTERS.test(text) ? text.replace(/[\p{L}¡!¿?.,…'’\s]+/gu, ' ').trim() : text, said = { text: `${l[1]} ${pics}`.trim(), len: l[3] };
    if (!this.ctx || vol < 0.03) return said; const t = this.ctx.currentTime; if (kind === 'hm' && !ambient) { if (t < this.hmAt) return said; this.hmAt = t + 9; } else if (ambient || kind === 'chat') { if (t < this.callAt) return said; this.callAt = t + 4; }
    const b = this.need(`${this.voz}/${who}`); if (!b) return said; const old = this.mouth.get(who); if (old && old.until > t) { old.g.gain.setTargetAtTime(0, t, 0.03); old.s.stop(t + 0.15); }
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain(), p = this.ctx.createStereoPanner(); s.buffer = b; g.gain.value = vol; p.pan.value = clamp(pan, -0.7, 0.7); s.connect(g).connect(p).connect(this.out); s.start(t, l[2] - 0.02, l[3] + 0.06); this.mouth.set(who, { g, s, until: t + l[3] }); return said;
  }
  /** Ambient chatter: one of a villager's own lines. */
  own(who: string) { const L = this.lines[who]?.filter(l => l[0] === 'own'); if (!L?.length) return null; const fresh = L.filter(l => l[1] !== this.last.get(who + 'own')), l = pick(fresh.length ? fresh : L); this.last.set(who + 'own', l[1]); return l[1]; }
  talking(who: string) { const m = this.mouth.get(who); return !!m && !!this.ctx && m.until > this.ctx.currentTime; }
  fx(name: string, vol = 1, rate = rand(0.94, 1.07)): boolean {
    const m = this.marks[name]; if (!m || !this.ctx) return false; const b = this.need('sfx'); if (!b) return false; if (vol < 0.02) return true;
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g).connect(this.out); s.start(0, m[0], m[1]); return true;
  }
  private async loop(name: string) {
    try { const d = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(await (await fetch(`${BASE}${name}.mp3`)).arrayBuffer()), s = this.ctx!.createBufferSource(), g = this.ctx!.createGain(); s.buffer = d; s.loop = true; s.loopStart = 0.06; s.loopEnd = d.duration - 0.06; g.gain.value = 0; s.connect(g).connect(this.out); s.start(); this.loops.set(name, g); } catch { /* stays quiet */ }
  }
  level(name: string, v: number, soft = 0.4) { const g = this.loops.get(name); if (g && this.ctx) g.gain.setTargetAtTime(v, this.ctx.currentTime, soft); return !!g; }
}

/** One deck plays the background music, the other whatever the nearest radio is tuned to. */
export class Deck {
  private el: HTMLAudioElement; private g: GainNode; private f: BiquadFilterNode; song: Song | null = null; private level = 0; ready = false;
  constructor(private ctx: AudioContext, out: AudioNode, private onEnd: () => Song | null, tinny = false) {
    this.el = new Audio(); this.el.preload = 'auto'; this.g = ctx.createGain(); this.g.gain.value = 0; this.f = ctx.createBiquadFilter(); this.f.type = 'highpass'; this.f.frequency.value = tinny ? 220 : 20;
    ctx.createMediaElementSource(this.el).connect(this.f).connect(this.g).connect(out); this.el.addEventListener('ended', () => { const n = this.onEnd(); this.song = null; if (n) this.play(n); }); this.el.addEventListener('playing', () => { this.ready = true; });
  }
  play(s: Song) { if (this.song === s) return; this.song = s; this.el.src = `${BASE}musica/${s}.mp3`; void this.el.play().catch(() => { this.song = null; }); }
  volume(v: number, soft = 0.35) {
    if (Math.abs(v - this.level) > 0.004) { this.level = v; this.g.gain.setTargetAtTime(v, this.ctx.currentTime, soft); }
    if (v < 0.005 && !this.el.paused && this.g.gain.value < 0.01) this.el.pause(); else if (v >= 0.005 && this.el.paused && this.song && this.el.readyState > 1) void this.el.play().catch(() => {});
  }
}
