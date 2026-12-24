import { audio } from '@kids/core/audio';
import { clamp } from '@kids/core/model';
import type { RaceWorld } from './race';

interface VoiceChain {
  pan: StereoPannerNode;
  engOsc1: OscillatorNode;
  engOsc2: OscillatorNode;
  engFilter: BiquadFilterNode;
  engGain: GainNode;
  lfo: OscillatorNode;
  lfoGain: GainNode;
  driftFilter: BiquadFilterNode;
  driftGain: GainNode;
  rumbleFilter: BiquadFilterNode;
  rumbleGain: GainNode;
  turboOsc: OscillatorNode;
  turboGain: GainNode;
}

/** Per-vehicle timbre multiplier so the Eurovan/Tractor sound deeper and Pedal Karts/Moped zippier. */
function vehiclePitchMul(kartId: string): number {
  switch (kartId) {
    case 'eurovan': return 0.72;
    case 'jeep': return 0.80;
    case 'traktor': return 0.62;
    case 'train': return 0.68;
    case 'moped': return 1.28;
    case 'plane': return 1.12;
    case 'sleigh': return 1.18;
    case 'flamingo': return 1.32;
    default: return 1.0;
  }
}

/**
 * Dynamic cartoon WebAudio synth engine strictly isolated inside @kids/kart.
 * Routes through `@kids/core`'s shared `audio.bus` so master compression and mute stay unified.
 */
export class KartSound {
  private ctx: AudioContext | null = null;
  private out: AudioNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private voices: VoiceChain[] = [];
  private wallBoingCd = 0;
  private rouletteLast = -1;
  private _active = false;

  get attached(): boolean {
    return this.ctx !== null;
  }

  get active(): boolean {
    return this._active;
  }

  private ensureAttached(): boolean {
    if (this.ctx) return true;
    const bus = audio.bus;
    if (!bus) return false;
    this.ctx = bus.ctx;
    this.out = bus.out;

    // Shared 1.5s white noise buffer for tire hiss & curb rumble
    const sr = this.ctx.sampleRate;
    const len = Math.floor(sr * 1.5);
    const buf = this.ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    this.noiseBuf = buf;

    this.voices = [-0.35, 0.35].map(panVal => this.createVoice(panVal));
    return true;
  }

  private createVoice(panVal: number): VoiceChain {
    const c = this.ctx!;
    const pan = c.createStereoPanner();
    pan.pan.value = panVal;
    pan.connect(this.out!);

    // Warm cartoon engine: triangle fundamental + lowpassed sawtooth octave harmonic
    const engFilter = c.createBiquadFilter();
    engFilter.type = 'lowpass';
    engFilter.frequency.value = 260;
    engFilter.Q.value = 2.2;

    const engGain = c.createGain();
    engGain.gain.value = 0;
    engFilter.connect(engGain).connect(pan);

    const engOsc1 = c.createOscillator();
    engOsc1.type = 'triangle';
    engOsc1.frequency.value = 56;
    const g1 = c.createGain();
    g1.gain.value = 0.72;
    engOsc1.connect(g1).connect(engFilter);

    const engOsc2 = c.createOscillator();
    engOsc2.type = 'sawtooth';
    engOsc2.frequency.value = 112;
    const g2 = c.createGain();
    g2.gain.value = 0.28;
    engOsc2.connect(g2).connect(engFilter);

    // Subtle idle putter modulation (9 Hz)
    const lfo = c.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 9;
    const lfoGain = c.createGain();
    lfoGain.gain.value = 2.5;
    lfo.connect(lfoGain).connect(engOsc1.frequency);

    // Boost turbine whine harmonic
    const turboOsc = c.createOscillator();
    turboOsc.type = 'sine';
    turboOsc.frequency.value = 320;
    const turboGain = c.createGain();
    turboGain.gain.value = 0;
    turboOsc.connect(turboGain).connect(pan);

    // Drift tire hiss
    const driftSrc = c.createBufferSource();
    driftSrc.buffer = this.noiseBuf!;
    driftSrc.loop = true;
    const driftFilter = c.createBiquadFilter();
    driftFilter.type = 'bandpass';
    driftFilter.frequency.value = 1600;
    driftFilter.Q.value = 2.6;
    const driftGain = c.createGain();
    driftGain.gain.value = 0;
    driftSrc.connect(driftFilter).connect(driftGain).connect(pan);

    // Curb / offroad rumble
    const rumbleSrc = c.createBufferSource();
    rumbleSrc.buffer = this.noiseBuf!;
    rumbleSrc.loop = true;
    const rumbleFilter = c.createBiquadFilter();
    rumbleFilter.type = 'lowpass';
    rumbleFilter.frequency.value = 140;
    const rumbleGain = c.createGain();
    rumbleGain.gain.value = 0;
    rumbleSrc.connect(rumbleFilter).connect(rumbleGain).connect(pan);

    engOsc1.start();
    engOsc2.start();
    lfo.start();
    turboOsc.start();
    driftSrc.start();
    rumbleSrc.start();

    return {
      pan, engOsc1, engOsc2, engFilter, engGain, lfo, lfoGain,
      driftFilter, driftGain, rumbleFilter, rumbleGain, turboOsc, turboGain
    };
  }

  private oneShotTone(freq: number, freqEnd: number, dur: number, vol: number, type: OscillatorType = 'triangle', when = 0) {
    if (!this.ensureAttached() || audio.muted) return;
    const c = this.ctx!;
    const t = when || c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(Math.max(25, freq), t);
    o.frequency.exponentialRampToValueAtTime(Math.max(25, freqEnd), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g).connect(this.out!);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  /** Crisp musical rising chime when crossing cyan (1) or orange (2) drift tiers. */
  driftTier(level: 1 | 2) {
    if (!this.ensureAttached() || audio.muted) return;
    const t = this.ctx!.currentTime;
    if (level === 1) {
      this.oneShotTone(660, 880, 0.14, 0.16, 'triangle', t);
      this.oneShotTone(990, 1180, 0.12, 0.10, 'sine', t + 0.05);
    } else {
      this.oneShotTone(880, 1175, 0.16, 0.19, 'triangle', t);
      this.oneShotTone(1320, 1568, 0.18, 0.12, 'sine', t + 0.05);
    }
  }

  /** Crisp arcade roulette tick. */
  rouletteTick(step: number) {
    if (!this.ensureAttached() || audio.muted || step === this.rouletteLast) return;
    this.rouletteLast = step;
    const f = 520 + (step % 5) * 65;
    this.oneShotTone(f, f * 1.12, 0.055, 0.10, 'square');
  }

  /** Arcade roulette reveal DING! */
  rouletteWin() {
    this.rouletteLast = -1;
    if (!this.ensureAttached() || audio.muted) return;
    const t = this.ctx!.currentTime;
    this.oneShotTone(784, 784, 0.12, 0.16, 'triangle', t);
    this.oneShotTone(1047, 1047, 0.14, 0.16, 'triangle', t + 0.07);
    this.oneShotTone(1568, 1568, 0.28, 0.18, 'sine', t + 0.14);
  }

  /** Boost pad energy swell. */
  boostPad() {
    if (!this.ensureAttached() || audio.muted) return;
    const t = this.ctx!.currentTime;
    this.oneShotTone(220, 880, 0.32, 0.18, 'sawtooth', t);
    this.oneShotTone(440, 1320, 0.28, 0.12, 'triangle', t + 0.02);
  }

  /** Fizzy turbo / drift release boost whoosh. */
  turboBoost(big = false) {
    if (!this.ensureAttached() || audio.muted) return;
    const t = this.ctx!.currentTime;
    this.oneShotTone(big ? 190 : 250, big ? 760 : 620, big ? 0.36 : 0.24, big ? 0.2 : 0.15, 'triangle', t);
    this.oneShotTone(big ? 580 : 520, big ? 1180 : 920, 0.24, 0.1, 'sine', t + 0.03);
  }

  /** Soft rubbery cartoon bounce on barrier contact (throttled so sliding never buzzes). */
  wallBoing() {
    if (this.wallBoingCd > 0 || !this.ensureAttached() || audio.muted) return;
    this.wallBoingCd = 0.26;
    const t = this.ctx!.currentTime;
    this.oneShotTone(135, 290, 0.12, 0.16, 'sine', t);
    this.oneShotTone(290, 110, 0.16, 0.10, 'triangle', t + 0.06);
  }

  /** Cheerful Lakitu-style rescue harp arpeggio. */
  rescue() {
    if (!this.ensureAttached() || audio.muted) return;
    const t = this.ctx!.currentTime;
    [523, 659, 784, 1047].forEach((f, i) => {
      this.oneShotTone(f, f * 1.01, 0.18, 0.14, 'triangle', t + i * 0.065);
    });
  }

  /** Lap / Final Lap celebratory fanfare. */
  lapFanfare(finalLap: boolean) {
    if (!this.ensureAttached() || audio.muted) return;
    const t = this.ctx!.currentTime;
    const notes = finalLap ? [523, 659, 784, 988, 1047, 1319] : [523, 659, 784, 1047];
    notes.forEach((f, i) => {
      this.oneShotTone(f, f, finalLap ? 0.22 : 0.16, 0.15, 'triangle', t + i * (finalLap ? 0.075 : 0.08));
    });
  }

  /** Finish / podium chord fanfare tailored to placement. */
  finishFanfare(place: number) {
    if (!this.ensureAttached() || audio.muted) return;
    const t = this.ctx!.currentTime;
    const notes = place === 1 ? [523, 659, 784, 1047, 1319, 1568] : [440, 554, 659, 880];
    notes.forEach((f, i) => {
      this.oneShotTone(f, f, 0.34, 0.16, 'triangle', t + i * 0.09);
    });
  }

  /** Smoothly update continuous engine, drift, curb rumble & boost turbine oscillators every frame. */
  update(dt: number, world: RaceWorld, paused: boolean) {
    this.wallBoingCd = Math.max(0, this.wallBoingCd - dt);
    if (!audio.awake || !this.ensureAttached()) {
      this._active = false;
      return;
    }

    const c = this.ctx!;
    const now = c.currentTime;
    const live = !paused && !audio.muted && (world.phase === 'countdown' || world.phase === 'race');
    const humans = world.racers.filter(r => r.humanSlot >= 0).sort((a, b) => a.humanSlot - b.humanSlot);
    const split = humans.length === 2;
    this._active = live && humans.length > 0;

    for (let i = 0; i < this.voices.length; i++) {
      const v = this.voices[i];
      const r = humans[i];
      if (!live || !r) {
        v.engGain.gain.setTargetAtTime(0, now, 0.08);
        v.driftGain.gain.setTargetAtTime(0, now, 0.06);
        v.rumbleGain.gain.setTargetAtTime(0, now, 0.06);
        v.turboGain.gain.setTargetAtTime(0, now, 0.08);
        continue;
      }

      v.pan.pan.setTargetAtTime(split ? (i === 0 ? -0.38 : 0.38) : 0, now, 0.1);

      const mul = vehiclePitchMul(r.kart.id);
      const speedNorm = clamp(Math.abs(r.speed) / 28, 0, 1.3);
      const boostNorm = (r.boostTime > 0 || r.starTime > 0) ? 1 : 0;
      const revNorm = world.phase === 'countdown' ? r.revAmount : 0;
      const airLift = r.grounded ? 0 : 18;
      const spinWobble = r.spinTime > 0 ? Math.sin(world.time * 26) * 28 : 0;

      // Engine fundamental pitch & lowpass filter cutoff
      const baseFreq = (56 + speedNorm * 124 + revNorm * 85 + boostNorm * 44 + airLift + spinWobble) * mul;
      v.engOsc1.frequency.setTargetAtTime(Math.max(36, baseFreq), now, 0.04);
      v.engOsc2.frequency.setTargetAtTime(Math.max(72, baseFreq * 2.01), now, 0.04);

      const cutoff = 240 + speedNorm * 820 + revNorm * 500 + boostNorm * 520;
      v.engFilter.frequency.setTargetAtTime(clamp(cutoff, 200, 1900), now, 0.05);
      v.lfoGain.gain.setTargetAtTime(Math.max(0.4, 3.2 - speedNorm * 2.0), now, 0.08);

      const vol = (split ? 0.068 : 0.095) * (0.42 + clamp(speedNorm, 0, 1) * 0.42 + revNorm * 0.25 + boostNorm * 0.16);
      v.engGain.gain.setTargetAtTime(r.finished ? vol * 0.45 : vol, now, 0.06);

      // Boost turbine whine
      const tVol = boostNorm ? (split ? 0.025 : 0.036) : 0;
      v.turboOsc.frequency.setTargetAtTime(360 + speedNorm * 260 + (r.starTime > 0 ? 180 : 0), now, 0.05);
      v.turboGain.gain.setTargetAtTime(tVol, now, 0.06);

      // Drift tire hiss
      const drifting = world.phase === 'race' && r.driftDir !== 0 && r.grounded && r.speed > 7;
      const dVol = drifting ? (split ? 0.048 : 0.066) * (0.65 + clamp(r.driftCharge / 1.2, 0, 0.55)) : 0;
      v.driftFilter.frequency.setTargetAtTime(1400 + r.driftCharge * 620, now, 0.05);
      v.driftGain.gain.setTargetAtTime(dVol, now, 0.04);

      // Curb / offroad subtle rumble
      const nearEdge = Math.abs(r.trackLat) > world.stage.halfWidth - 0.55;
      const rumbling = world.phase === 'race' && r.grounded && r.speed > 6 && nearEdge;
      v.rumbleGain.gain.setTargetAtTime(rumbling ? (split ? 0.042 : 0.06) : 0, now, 0.05);
    }
  }
}
