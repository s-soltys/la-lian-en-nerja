/** Recorded voices, sounds and songs, with synthesised ones behind them for whatever is missing. */
import { clamp, pick, rand } from './model';
import { Deck, Samples, type Said, type Song } from './samples';

const SR = 24000;
/** Klatt-style vowel targets: first three formants (adult) and loudness. */
const PH: Record<string, [number, number, number, number]> = {
  a: [800, 1300, 2600, 1], e: [480, 1900, 2600, 0.9], i: [310, 2250, 3000, 0.8], o: [480, 850, 2500, 0.95], u: [340, 750, 2400, 0.8],
  l: [360, 1250, 2650, 0.5], y: [290, 2150, 2900, 0.55], m: [260, 1000, 2200, 0.35], r: [420, 1300, 1700, 0.35], h: [500, 1500, 2500, 0]
};
export type Surface = 'wood' | 'metal' | 'clay' | 'soft' | 'ball' | 'fruit' | 'stone' | 'glass';

class AudioEngine {
  ctx?: AudioContext;
  private out!: GainNode; private music!: GainNode; private noise!: AudioBuffer;
  private cache = new Map<string, AudioBuffer>();
  private nextBeat = 0; private beat = 0;
  /** 0 calm wandering, 1 being chased, 2 fiesta. */
  mood = 0;
  readonly rec = new Samples(); private base?: Deck; private set?: Deck; private hot?: Deck; private hotTill = 0;
  private playlist: Song[] = ['rumba', 'salsa', 'charanga', 'surf', 'disco'];
  private chaseSongs: Song[] = ['ska'];
  private fiestaSong: Song = 'tema';
  private baseAt = 0;
  private chaseAt = 0;
  muted = false;
  private lastHit = 0;

  /** Configure per-world calm playlist, chase tracks, and fiesta song. */
  soundtrack(opts: { base?: Song[]; chase?: Song[]; fiesta?: Song }) {
    if (opts.base?.length) { this.playlist = [...opts.base]; this.baseAt = 0; if (this.base) this.base.play(this.playlist[0]); }
    if (opts.chase?.length) { this.chaseSongs = [...opts.chase]; this.chaseAt = 0; }
    if (opts.fiesta) this.fiestaSong = opts.fiesta;
  }
  get tracks() { return { base: this.base?.song ?? null, hot: this.hot?.song ?? null, playlist: this.playlist, chase: this.chaseSongs, fiesta: this.fiestaSong }; }

  /** Voices and strings are rendered while loading, so the first shout never stalls a frame. */
  warm() {
    for (const [f0, size] of [[300, 1.2], [345, 1.28]]) { this.speak('olA', f0, size, 1.05); this.speak('OlAA', f0, size, 0.8); }
    for (const c of [...this.chords, ...this.sunny]) for (const m of c) { this.string(m); this.string(m + 12); }
    for (const m of [71, 72, 74, 76, 77, 79, 84]) this.string(m);
  }
  start() {
    if (this.ctx) { void this.ctx.resume(); return; }
    const c = (this.ctx = new AudioContext());
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 5; comp.connect(c.destination);
    this.out = c.createGain(); this.out.gain.value = 0.9; this.out.connect(comp);
    this.music = c.createGain(); this.music.gain.value = 0.34; this.music.connect(this.out);
    this.noise = c.createBuffer(1, SR, SR);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.sea(); this.rec.start(c, this.out);
    this.base = new Deck(c, this.out, () => this.playlist[++this.baseAt % this.playlist.length]); this.base.play(this.playlist[0]); this.set = new Deck(c, this.out, () => this.tuned, true); this.hot = new Deck(c, this.out, () => (this.mood >= 2 ? this.fiestaSong : this.mood === 1 ? this.chaseSongs[++this.chaseAt % this.chaseSongs.length] : null));
  }
  get awake() { return this.ctx?.state === 'running'; }
  toggleMute() { this.muted = !this.muted; if (this.ctx) this.out.gain.setTargetAtTime(this.muted ? 0 : 0.9, this.ctx.currentTime, 0.05); }

  private seaGain?: GainNode;
  private sea() {
    const c = this.ctx!, s = c.createBufferSource(), f = c.createBiquadFilter(), g = (this.seaGain = c.createGain()), lfo = c.createOscillator(), lg = c.createGain();
    s.buffer = this.noise; s.loop = true; s.playbackRate.value = 0.5; f.type = 'lowpass'; f.frequency.value = 500; g.gain.value = 0;
    lfo.frequency.value = 0.13; lg.gain.value = 260; lfo.connect(lg).connect(f.frequency); lfo.start();
    s.connect(f).connect(g).connect(this.out); s.start();
  }
  private tuned: Song | null = null;
  /** Set each frame: how close the sea and the bar are, and what the nearest radio plays, from 0 to 1. */
  ambience(sea: number, bar: number, radio: number, song: Song | null, roll: number) {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    this.seaGain!.gain.setTargetAtTime(this.rec.level('sea', 0.02 + sea * 0.34) ? 0 : 0.03 + sea * 0.2, t, 0.4); this.rec.level('bar', bar * 0.42); this.rec.level('street', 0.13 * (1 - sea * 0.7)); this.rec.level('roll', roll * 0.5, 0.06);
    if (song && radio > 0.02 && this.tuned !== song) { this.tuned = song; this.set!.play(song); } this.set!.volume(this.tuned ? radio * 0.62 : 0, 0.12);
    // A chase and the fiesta bring their own tune; it stays for a while so it never stutters in and out.
    if (this.mood >= 2) { this.hot!.play(this.fiestaSong); this.hotTill = t + 2; } else if (this.mood === 1) { if (t > this.hotTill) this.hot!.play(this.chaseSongs[this.chaseAt++ % this.chaseSongs.length]); this.hotTill = t + 4.5; }
    const hot = t < this.hotTill ? 1 - radio * 0.8 : 0; this.hot!.volume(hot * (this.mood >= 2 ? 0.5 : 0.4), 0.25); this.base!.volume(0.3 * (1 - radio * 0.95) * (1 - hot), 0.5);
    this.music.gain.setTargetAtTime(this.base!.ready ? 0 : 0.34 * (1 - radio * 0.85), t, 0.4);
  }

  // ---------- voices ----------
  /** Speak a string of phonemes such as "ola". Capital letters are stressed and longer. */
  private speak(text: string, f0: number, size: number, speed: number): AudioBuffer {
    const key = `${text}|${f0}|${size}|${speed}`;
    const old = this.cache.get(key);
    if (old) return old;
    const segs = [...text].map(ch => {
      const k = PH[ch.toLowerCase()] ?? PH.a, big = ch !== ch.toLowerCase(), vowel = 'aeiou'.includes(ch.toLowerCase());
      return { k, big, len: (vowel ? (big ? 0.3 : 0.13) : 0.065) / speed };
    });
    const total = segs.reduce((s, g) => s + g.len, 0) + 0.08, n = Math.floor(total * SR);
    const buf = new AudioBuffer({ length: n, sampleRate: SR }), out = buf.getChannelData(0);
    const y1 = new Float64Array(6), y2 = new Float64Array(6);
    let phase = 0, si = 0, segStart = 0, amp = 0, pitch = f0, g1 = 0, g2 = 0, last = 0;
    const F = [...segs[0].k.slice(0, 3)] as number[];
    const glide = 1 - Math.exp(-1 / (SR * 0.022));
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      while (si < segs.length - 1 && t > segStart + segs[si].len) { segStart += segs[si].len; si++; }
      const s = segs[si], u = clamp((t - segStart) / s.len), end = t > total - 0.1;
      for (let j = 0; j < 3; j++) F[j] += (s.k[j] - F[j]) * glide;
      amp += ((end ? 0 : s.k[3]) - amp) * glide * (end ? 0.9 : 1);
      const want = f0 * (s.big ? 1.28 - 0.42 * u * u : 0.98) * (1 + 0.02 * Math.sin(t * 38));
      pitch += (want - pitch) * glide * 0.7;
      phase += pitch / SR;
      let x = 0;
      if (phase >= 1) { phase -= 1; x = 1; }
      // Glottal low-pass, then a differentiator for the lips.
      const r = Math.exp(-Math.PI * 120 / SR), v = (1 - r) * (1 - r) * x * 60 + 2 * r * g1 - r * r * g2;
      g2 = g1; g1 = v;
      let y = v - last + (Math.random() - 0.5) * 0.004; last = v;
      for (let j = 0; j < 5; j++) {
        const f = Math.min((j < 3 ? F[j] : j === 3 ? 3600 : 4600) * size, SR * 0.46), bw = [90, 110, 160, 260, 340][j];
        const rr = Math.exp(-Math.PI * bw / SR), C = -rr * rr, B = 2 * rr * Math.cos(2 * Math.PI * f / SR), A = 1 - B - C;
        const z = A * y + B * y1[j] + C * y2[j];
        y2[j] = y1[j]; y1[j] = z; y = z;
      }
      out[i] = y * amp;
    }
    let peak = 0;
    for (const v of out) peak = Math.max(peak, Math.abs(v));
    for (let i = 0; i < n; i++) out[i] = Math.tanh((out[i] / peak) * 1.4) * 0.8;
    this.cache.set(key, buf);
    return buf;
  }
  private play(buf: AudioBuffer, vol: number, rate = 1, dest?: AudioNode, when = 0) {
    const c = this.ctx!, s = c.createBufferSource(), g = c.createGain();
    s.buffer = buf; s.playbackRate.value = rate; g.gain.value = vol;
    s.connect(g).connect(dest ?? this.out); s.start(when || c.currentTime);
    return g;
  }
  voice(text: string, f0: number, size: number, vol = 0.6, speed = 1) {
    if (this.ctx) this.play(this.speak(text, f0, size, speed), vol, rand(0.96, 1.05));
  }
  /** The kids' honk. */
  ola(who: number, mega = false) {
    const name = who ? 'elian' : 'gaia';
    if (!this.ctx || this.rec.say(name, '', mega ? 'mega' : 'ola', 1, 0) || this.rec.has(name)) return;
    const [f0, size] = who === 0 ? [300, 1.2] : [345, 1.28];
    this.play(this.speak(mega ? 'OlAA' : 'olA', f0, size, mega ? 0.8 : 1.05), mega ? 1 : 0.85, rand(0.94, 1.08));
  }

  /** What a child shouts: the kind picks the words. Null without recordings. */
  kid(who: number, kind: string, text = '', alone = false, vol = 0.95): Said | null { return this.rec.say(who ? 'elian' : 'gaia', text, kind, vol, 0, false, alone); }
  /** Between two stations. */
  static() { this.burst(2600, 0.7, 0.16, 0.3, 'bandpass', 0.5); this.burst(5200, 1.5, 0.12, 0.2, 'bandpass', 1.6, this.now + 0.12); this.tone(1900, 0.1, 0.06, 'sine', 0.5, this.now + 0.05); }

  // ---------- foley ----------
  private burst(freq: number, q: number, dur: number, vol: number, type: BiquadFilterType = 'bandpass', sweep = 1, when = 0) {
    const c = this.ctx; if (!c) return;
    const t = when || c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; s.loop = true; f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, freq * sweep), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    s.connect(f).connect(g).connect(this.out); s.start(t, Math.random() * 0.9); s.stop(t + dur + 0.02);
  }
  private tone(freq: number, dur: number, vol: number, type: OscillatorType = 'sine', sweep = 1, when = 0, dest?: AudioNode) {
    const c = this.ctx; if (!c) return;
    const t = when || c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * sweep), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g).connect(dest ?? this.out); o.start(t); o.stop(t + dur + 0.02);
  }
  impact(kind: Surface, force: number, size = 1) {
    if (!this.ctx || this.ctx.currentTime - this.lastHit < 0.025) return;
    this.lastHit = this.ctx.currentTime;
    const v = clamp(force / 9, 0.04, 0.8), p = rand(0.9, 1.12) / Math.sqrt(size);
    if (kind === 'wood') { this.tone(260 * p, 0.09, v * 0.7, 'triangle', 0.7); this.burst(900 * p, 2, 0.05, v * 0.6); }
    else if (kind === 'metal') { for (const m of [1, 2.76, 5.4]) this.tone(620 * p * m, 0.35 / m, v * 0.25, 'sine', 0.99); this.burst(3200, 3, 0.03, v * 0.4); }
    else if (kind === 'clay') { this.tone(520 * p, 0.07, v * 0.5, 'triangle', 0.8); this.burst(2100 * p, 4, 0.05, v * 0.5); }
    else if (kind === 'glass') { this.tone(1700 * p, 0.22, v * 0.3); this.tone(2900 * p, 0.14, v * 0.2); }
    else if (kind === 'ball') { this.tone(190 * p, 0.13, v * 0.9, 'sine', 0.55); this.burst(700, 1, 0.03, v * 0.3); }
    else if (kind === 'fruit') { this.tone(150 * p, 0.08, v * 0.8, 'sine', 0.6); this.burst(500, 1, 0.05, v * 0.4); }
    else if (kind === 'soft') this.burst(380 * p, 0.8, 0.09, v * 0.6);
    else { this.tone(170 * p, 0.09, v * 0.6, 'triangle', 0.6); this.burst(1300, 1.5, 0.05, v * 0.4); }
  }
  step(water: boolean) { water ? this.burst(rand(700, 1100), 1.2, 0.12, 0.09, 'bandpass', 0.6) : this.burst(rand(500, 900), 1, 0.035, 0.05); }
  grab() { this.tone(420, 0.07, 0.16, 'sine', 1.6); }
  drop() { this.tone(520, 0.08, 0.12, 'sine', 0.6); }
  /** Any pitch, gliding. */
  hum(f: number, secs: number, vol = 0.3, sweep = 0.8, type: OscillatorType = 'triangle') { this.tone(f, secs, vol, type, sweep); }
  /** One note of a music box. */
  tinkle(semi: number, vol = 0.5) { this.pluck(84 + semi, vol, this.now + 0.001, this.out); this.tone(440 * 2 ** ((semi + 15) / 12), 0.5, vol * 0.18, 'sine', 1, this.now + 0.001); }
  /** The voices of the night: crickets by the sea, an owl in the snow, a clock on the wall. */
  night(kind: 'cricket' | 'owl' | 'clock', v = 1) { if (kind === 'cricket') { const f = rand(3900, 4500); for (let i = 0; i < 4; i++) this.tone(f, 0.035, 0.035 * v, 'sine', 1, this.now + i * 0.06 + 0.001); } else if (kind === 'owl') { this.tone(390, 0.24, 0.13 * v, 'sine', 0.92); this.tone(400, 0.6, 0.15 * v, 'sine', 0.82, this.now + 0.42); } else this.tone(rand(1500, 1600), 0.02, 0.09 * v, 'triangle', 0.6); }
  /** A steam whistle: three notes that slide into place. */
  steam(v = 1) { for (const [f, w] of [[466, 0], [587, 0.02], [698, 0.04]]) { this.tone(f * 0.94, 0.16, 0.13 * v, 'sawtooth', 1.06, this.now + w + 0.001); this.tone(f, 1, 0.11 * v, 'triangle', 0.97, this.now + w + 0.15); } this.burst(2400, 0.5, 1.1, 0.12 * v, 'bandpass', 0.8); }
  /** One stroke of the engine. */
  chuff(v = 1) { this.burst(rand(520, 640), 0.7, 0.13, 0.3 * v, 'bandpass', 0.5); }
  clack(v = 1) { this.burst(240, 1.4, 0.05, 0.4 * v, 'lowpass', 0.6); this.burst(260, 1.4, 0.05, 0.32 * v, 'lowpass', 0.6, this.now + 0.13); }
  firework(v = 1) { this.tone(130, 0.5, 0.4 * v, 'sine', 0.3); this.burst(900, 0.5, 0.6, 0.4 * v, 'lowpass', 0.3); for (let i = 0; i < 9; i++) this.burst(rand(2500, 5200), 2, 0.03, 0.09 * v, 'bandpass', 0.8, this.now + 0.2 + rand(0.7)); }
  whoosh() { this.burst(600, 1.2, 0.2, 0.2, 'bandpass', 2.6); }
  jump() { this.tone(260, 0.13, 0.11, 'sine', 1.9); }
  boing() { if (this.rec.fx('boing', 0.7)) return; this.tone(150, 0.38, 0.3, 'triangle', 2.7); }
  splash(big: number) { if (big > 0.35 && this.rec.fx('splash', Math.min(1, big))) return; this.burst(900, 0.7, 0.25 + big * 0.35, 0.15 + big * 0.35, 'bandpass', 0.35); this.burst(2600, 0.8, 0.2 + big * 0.2, 0.08 + big * 0.12, 'highpass', 0.6); }
  smash(wet: boolean) { if (this.rec.fx(wet ? 'melon' : pick(['pot', 'glass']), 0.75)) return; if (wet) { this.burst(420, 0.8, 0.22, 0.7, 'lowpass', 0.4); this.burst(1300, 1, 0.16, 0.25); } else for (let i = 0; i < 6; i++) this.burst(rand(1800, 4200), 7, 0.09, 0.32, 'bandpass', 1, this.ctx!.currentTime + i * 0.022); }
  bell() { if (this.rec.fx('bell', 0.9, 1)) return; for (const [m, v, d] of [[0.5, 0.2, 4], [1, 0.3, 3.2], [1.19, 0.17, 2.4], [1.5, 0.12, 2], [2, 0.16, 1.6], [2.74, 0.07, 1]]) this.tone(392 * m, d, v); }
  bark(pitch = 1) { if (this.rec.fx(pitch < 0.95 ? 'bark2' : 'bark', 0.6, pitch * rand(0.95, 1.05))) return; for (const w of [0, 0.17]) { this.tone(420, 0.1, 0.3, 'sawtooth', 0.5, (this.ctx?.currentTime ?? 0) + w + 0.001); this.burst(900, 1, 0.08, 0.2, 'bandpass', 0.6, (this.ctx?.currentTime ?? 0) + w + 0.001); } }
  quack() { if (this.rec.fx('quack', 0.4)) return; this.tone(rand(330, 390), 0.14, 0.12, 'sawtooth', 0.72); }
  flap() { if (this.rec.fx('flutter', 0.45)) return; for (let i = 0; i < 5; i++) this.burst(700, 1, 0.05, 0.1, 'bandpass', 0.6, (this.ctx?.currentTime ?? 0) + i * 0.06 + 0.001); }
  spray() { this.burst(3000, 0.5, 0.3, 0.05, 'highpass'); }
  scribble() { for (let i = 0; i < 5; i++) this.burst(2400 + i * 200, 2, 0.06, 0.12, 'bandpass', 1.3, (this.ctx?.currentTime ?? 0) + i * 0.07 + 0.001); }
  chime() { [0, 4, 7, 12].forEach((s, i) => this.pluck(72 + s, 0.5, (this.ctx?.currentTime ?? 0) + 0.15 + i * 0.09, this.out)); }
  whistle() { if (this.rec.fx('whistle', 0.4)) return; this.tone(2100, 0.12, 0.12, 'sine', 1.02); this.tone(2100, 0.4, 0.12, 'sine', 0.98, (this.ctx?.currentTime ?? 0) + 0.17); }
  boom() { if (this.rec.fx('cannon', 0.8)) return; this.tone(110, 0.5, 0.5, 'sine', 0.3); this.burst(1500, 0.6, 0.5, 0.2, 'bandpass', 0.3); }

  private get now() { return this.ctx?.currentTime ?? 0; }
  tock(v: number) { this.tone(700, 0.04, 0.1 * v + 0.02, 'triangle', 0.7); }
  honk(pitch = 1, vol = 1) { if (this.rec.fx(pitch > 1.2 ? 'bike' : 'horn', 0.6 * vol)) return; for (const w of [0, 0.19]) for (const f of [392, 494]) this.tone(f * pitch, 0.14, 0.13 * vol, 'sawtooth', 0.99, this.now + w + 0.001); }
  bellSmall(v: number) { for (const w of [0, 0.22]) for (const m of [1, 2.7]) this.tone(1180 * m, 0.5 / m, 0.16 * v / m, 'sine', 1, this.now + w + 0.001); }
  alarm(v: number) { if (this.rec.fx('alarm', 0.4 * v, 1)) return; this.tone(880, 0.19, 0.12 * v, 'square', 1, this.now + 0.001); this.tone(620, 0.19, 0.12 * v, 'square', 1, this.now + 0.21); }
  slide() { if (this.rec.fx('slip', 0.8)) return; this.tone(900, 0.55, 0.22, 'sine', 0.22); this.burst(1800, 1, 0.3, 0.08, 'bandpass', 0.4); }
  rise() { this.tone(240, 0.9, 0.2, 'sine', 4.2); }
  doorbell() { if (this.rec.fx('ding', 0.8)) return; this.tone(660, 0.5, 0.25, 'sine', 1, this.now + 0.001); this.tone(1320, 0.3, 0.07, 'sine', 1, this.now + 0.001); this.tone(523, 0.7, 0.25, 'sine', 1, this.now + 0.36); }
  gull(v = 1) { if (this.rec.fx('gull', 0.5 * v)) return; for (const w of [0, 0.24, 0.46]) this.tone(1500, 0.2, 0.12 * v, 'sawtooth', 0.62, this.now + w + 0.001); }
  meow(v = 1) { if (this.rec.fx('meow', 0.7 * v)) return; this.tone(520, 0.42, 0.2 * v, 'triangle', 1.35); this.tone(1040, 0.42, 0.08 * v, 'triangle', 1.3); }
  purr() { if (this.rec.fx('purr', 0.9)) return; for (let i = 0; i < 12; i++) this.burst(110, 2, 0.07, 0.5, 'lowpass', 1, this.now + i * 0.085 + 0.001); }
  bray(v = 1) { if (this.rec.fx('bray', 0.8 * v)) return; for (const w of [0, 0.62]) { this.tone(700, 0.28, 0.16 * v, 'sawtooth', 1.4, this.now + w + 0.001); this.tone(330, 0.34, 0.24 * v, 'sawtooth', 0.7, this.now + w + 0.3); } }
  shutter() { this.burst(3800, 2, 0.03, 0.5); this.burst(2600, 2, 0.05, 0.4, 'bandpass', 1, this.now + 0.09); }
  burp() { this.tone(130, 0.3, 0.32, 'sawtooth', 0.6); this.burst(300, 2, 0.25, 0.2, 'lowpass', 0.6); }
  munch() { for (let i = 0; i < 3; i++) this.burst(rand(900, 1500), 1.4, 0.06, 0.24, 'bandpass', 0.7, this.now + i * 0.16 + 0.001); }
  bubble() { const t = this.now + 0.001; for (let i = 0; i < 3; i++) { const f = rand(360, 720); this.tone(f, 0.08, 0.18, 'sine', 2.2, t + i * 0.055); } }
  waveSiren() { const t = this.now + 0.001; for (let i = 0; i < 2; i++) { this.tone(520, 0.26, 0.16, 'triangle', 1.65, t + i * 0.56); this.tone(860, 0.26, 0.14, 'triangle', 0.6, t + i * 0.56 + 0.27); } }
  zombieGroan() { const t = this.now + 0.001, p = rand(0.9, 1.12); this.tone(118 * p, 0.34, 0.18, 'sawtooth', 0.72, t); this.tone(175 * p, 0.24, 0.08, 'triangle', 0.85, t + 0.06); }
  pop() { if (this.rec.fx('popper', 0.6)) return; this.burst(1600, 0.7, 0.07, 0.6, 'bandpass', 0.4); this.tone(300, 0.06, 0.3, 'sine', 0.5); }
  baby(happy: boolean, v = 1) { if (this.rec.fx(happy ? 'laugh' : 'cry', 0.8 * v)) return; const t = this.now + 0.001; if (happy) for (let i = 0; i < 5; i++) this.tone(rand(560, 720), 0.09, 0.2 * v, 'triangle', 1.4, t + i * 0.13); else for (let i = 0; i < 3; i++) { this.tone(620, 0.42, 0.13 * v, 'sawtooth', 0.7, t + i * 0.5); this.tone(930, 0.42, 0.06 * v, 'sawtooth', 0.7, t + i * 0.5); } }
  /** One key of the floor piano, white keys from C. */
  note(i: number, vol = 0.6) { const m = 60 + [0, 2, 4, 5, 7, 9, 11, 12][((i % 8) + 8) % 8]; this.pluck(m + 12, vol, this.now + 0.001, this.out); this.tone(440 * 2 ** ((m - 69) / 12), 0.7, vol * 0.4, 'triangle'); }
  private toyAt = 0;
  /** Shouting with an instrument in your hands plays the next note of a carol. */
  toy(kind: string) {
    if (!this.ctx) return; const t = this.now + 0.001, tune = this.tune.filter(Boolean), m = tune[this.toyAt++ % tune.length], f = 440 * 2 ** ((m - 69) / 12);
    if (kind === 'brass') for (const k of [1, 2, 3]) this.tone(f * k, 0.32, 0.22 / k, 'sawtooth', 1, t);
    else if (kind === 'bells') { this.tone(f * 2, 0.7, 0.3, 'sine', 1, t); this.tone(f * 5.4, 0.25, 0.08, 'sine', 1, t); }
    else if (kind === 'pluck') for (const k of [0, -5, -8]) this.pluck(m + k, 0.5, t, this.out);
    else if (kind === 'drum') for (const w of [0, 0.12, 0.24]) { this.tone(180, 0.16, 0.5, 'sine', 0.5, t + w); this.burst(1400, 0.8, 0.07, 0.3, 'bandpass', 1, t + w); }
    else if (kind === 'shake') for (let i = 0; i < 4; i++) this.burst(5200, 2, 0.06, 0.4, 'bandpass', 1, t + i * 0.09);
    else if (kind === 'rumble') this.tone(95, 0.6, 0.6, 'sawtooth', 0.8, t); else { this.tone(900, 0.13, 0.3, 'square', 1.5, t); this.tone(1300, 0.12, 0.25, 'square', 0.7, t + 0.13); }
  }

  /** What a living toy says, quite without words. */
  chirp(kind: string, v = 1) {
    if (!this.ctx) return; const t = this.now + 0.001, p = rand(0.94, 1.08);
    switch (kind) {
      case 'mouse': for (const w of [0, 0.1]) this.tone(2100 * p, 0.09, 0.14 * v, 'sine', 1.45, t + w); break; case 'robot': for (let i = 0; i < 4; i++) this.tone(pick([520, 660, 780, 990, 1240]) * p, 0.07, 0.09 * v, 'square', 1, t + i * 0.085); break;
      case 'drum': for (const w of [0, 0.09, 0.16, 0.25]) this.burst(1500, 0.9, 0.06, 0.22 * v, 'bandpass', 1, t + w); break; case 'frog': for (const w of [0, 0.13]) { this.tone(230 * p, 0.1, 0.2 * v, 'sawtooth', 0.7, t + w); this.tone(118 * p, 0.1, 0.14 * v, 'square', 1.2, t + w); } break;
      case 'penguin': this.tone(420 * p, 0.2, 0.16 * v, 'sawtooth', 1.25, t); this.tone(630 * p, 0.16, 0.08 * v, 'square', 0.8, t + 0.14); break; case 'dino': this.tone(210 * p, 0.42, 0.26 * v, 'sawtooth', 0.5, t); this.burst(500, 0.8, 0.36, 0.2 * v, 'bandpass', 0.5, t); break;
      case 'doll': this.tone(660 * p, 0.16, 0.16 * v, 'triangle', 1.08, t); this.tone(523 * p, 0.24, 0.16 * v, 'triangle', 0.95, t + 0.19); break; case 'bear': this.tone(170 * p, 0.34, 0.26 * v, 'triangle', 0.8, t); this.tone(255 * p, 0.3, 0.1 * v, 'sawtooth', 0.8, t); break;
      case 'balloon': this.tone(760 * p, 0.12, 0.14 * v, 'sawtooth', 1.7, t); this.tone(1200 * p, 0.09, 0.1 * v, 'sawtooth', 0.6, t + 0.12); break; case 'octopus': for (let i = 0; i < 4; i++) this.tone((300 + i * 130) * p, 0.07, 0.17 * v, 'sine', 1.7, t + i * 0.075); break;
      case 'duckling': for (const w of [0, 0.13, 0.25]) this.tone(1500 * p, 0.07, 0.11 * v, 'triangle', 1.3, t + w); break; case 'duck': if (!this.rec.fx('quack', 0.45 * v)) this.tone(350 * p, 0.14, 0.14 * v, 'sawtooth', 0.72, t); break; case 'puff': this.burst(900, 0.6, 0.22, 0.2 * v, 'bandpass', 0.4, t); break;
    }
  }

  // ---------- guitar ----------
  private string(midi: number): AudioBuffer {
    const key = 's' + midi, old = this.cache.get(key);
    if (old) return old;
    const f = 440 * 2 ** ((midi - 69) / 12), len = Math.floor(SR / f - 0.5), n = Math.floor(SR * 1.5);
    const buf = new AudioBuffer({ length: n, sampleRate: SR }), o = buf.getChannelData(0), line = new Float32Array(len);
    let lp = 0, at = 0;
    for (let i = 0; i < len; i++) { lp += (Math.random() * 2 - 1 - lp) * 0.6; line[i] = lp * 1.6; }
    for (let i = 0; i < n; i++) {
      const v = line[at], next = line[(at + 1) % len];
      line[at] = (v + next) * 0.498; o[i] = v * Math.min(1, (n - i) / 2400); at = (at + 1) % len;
    }
    // The loop only has whole-sample lengths; the playback rate makes up the difference.
    this.cache.set(key, buf); this.tuning.set(buf, f / (SR / (len + 0.5)));
    return buf;
  }
  private tuning = new Map<AudioBuffer, number>();
  private pluck(midi: number, vol: number, when: number, dest: AudioNode = this.music) {
    if (!this.ctx) return;
    const b = this.string(midi); this.play(b, vol, this.tuning.get(b) ?? 1, dest, when);
  }

  private chords = [[45, 52, 57, 60, 64], [43, 50, 55, 59, 62], [41, 48, 53, 57, 60], [40, 47, 52, 56, 59]];
  private sunny = [[48, 55, 60, 64, 67], [45, 52, 57, 60, 64], [41, 53, 57, 60, 65], [43, 50, 55, 59, 65]];
  /** Jingle Bells, one entry per eighth note, for the radio and the fiesta. */
  private tune = [
    'E.E.E...E.E.E...E.G.C..DE.......F.F.F..FF.E.E.EEE.D.D.E.D...G...',
    'E.E.E...E.E.E...E.G.C..DE.......F.F.F..FF.E.E.EEG.G.F.D.C.......'
  ].join('').split('').map(n => ({ C: 72, D: 74, E: 76, F: 77, G: 79 } as Record<string, number>)[n] ?? 0);
  private carol = [0, 0, 0, 0, 2, 0, 3, 3, 0, 0, 0, 0, 2, 0, 3, 0];
  tick() {
    const c = this.ctx; if (!c || c.state !== 'running') return;
    if (this.nextBeat < c.currentTime) this.nextBeat = c.currentTime + 0.05;
    while (this.nextBeat < c.currentTime + 0.14) {
      const t = this.nextBeat, b = this.beat++, bar = Math.floor(b / 8), k = b % 8;
      const calm = this.mood < 0.5, song = this.sunny[this.carol[bar % 16]], ch = this.mood >= 2 ? song : (calm ? this.sunny : this.chords)[bar % 4];
      if (this.base?.ready) { this.nextBeat += 0.5; continue; }
      // Sleigh bells: always there, faintly.
      if (k % 2 === 0) this.burst(7200, 3, 0.06, (k % 4 === 0 ? 0.03 : 0.015) * (calm ? 0.6 : 1.6), 'bandpass', 1, t);
      if (calm) {
        // Sparse picking with gaps, so it reads as somebody idly playing in the shade.
        if (k === 0) this.pluck(ch[0], 0.55, t);
        if (Math.random() < (bar % 8 < 5 ? 0.5 : 0.16)) this.pluck(ch[1 + ((b * 3) % 4)] + (Math.random() < 0.25 ? 12 : 0), rand(0.18, 0.4), t + rand(0.02));
      } else {
        if (k % 4 === 0) this.pluck(ch[0], 0.7, t);
        if ([0, 3, 4, 6, 7].includes(k)) ch.slice(1).forEach((m, i) => this.pluck(m, 0.27, t + i * 0.011));
        if (k % 2) this.burst(1500, 1.4, 0.045, this.mood >= 2 ? 0.2 : 0.09, 'bandpass', 1, t);
        if (this.mood >= 2) { const m = this.tune[b % 128]; if (m) this.pluck(m, 0.7, t); }
      }
      this.nextBeat += this.mood >= 2 ? 0.17 : calm ? 0.27 : 0.165;
    }
  }
  mumble(f0: number, size: number, want: Tone) {
    const kind = (['ola', 'ay', 'oye', 'hm', 'jo', 'hoho', 'chat'] as const).find(k => k === want) ?? (['caer', 'agua', 'pintura', 'wow'].includes(want) ? 'ay' : want === 'verás' ? 'oye' : 'ola');
    const t = { ola: 'olA', ay: pick(['Ay', 'ayayA']), oye: pick(['OyE', 'eyE']), hm: 'mm', jo: 'oOo', hoho: 'hOhOhO', chat: pick(['mamelA', 'yaromA', 'elomarA', 'ayaremO']) }[kind];
    this.voice(t, f0, size, kind === 'hm' ? 0.35 : 0.5);
  }
}
/** What a line is for. The recordings are sorted the same way. */
export type Tone = 'ola' | 'olaG' | 'olaE' | 'ay' | 'oye' | 'hm' | 'jo' | 'hoho' | 'chat' | 'wow' | 'gracias' | 'caer' | 'agua' | 'bien' | 'adios' | 'barrer' | 'toma' | 'ojo' | 'verás' | 'pintura' | 'baile' | 'juego';
export const audio = new AudioEngine();
