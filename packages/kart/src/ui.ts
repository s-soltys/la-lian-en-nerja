import { audio } from '@kids/core/audio';
import { input } from '@kids/core/input';
import { ASSET_BASE, goHub } from '@kids/core/paths';
import { KART_LANGS, kartLang, kt, setKartLang, type KartKey } from './i18n';
import { GIFT_GOAL, ITEM_ICON, LAPS, type RacePace, type RaceWorld, type RacerConfig } from './race';
import { DRIVERS, KARTS, kartName, type DriverId } from './roster';
import { STAGES, stageName } from './tracks';
import type { LobbyStep } from './view';

const $ = (s: string) => document.querySelector(s) as HTMLElement;
const giftStars = (count: number) => `<div class="k-stars" title="${kt('giftGoal')}">${Array.from(
  { length: GIFT_GOAL }, (_, i) => `<i class="${i < count ? 'earned' : ''}">★</i>`
).join('')}</div>`;
const MEDALS = ['🥇', '🥈', '🥉', '4️⃣'];
const ORDINAL = (p: number) => {
  if (kartLang === 'es') return `${p}º`;
  if (kartLang === 'pl') return `${p}.`;
  return `${p}${['st', 'nd', 'rd', 'th'][Math.min(3, p - 1)]}`;
};

type FullDoc = Document & { webkitFullscreenEnabled?: boolean; webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => Promise<void> | void };
type FullEl = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
const canFull = () => { const d = document as FullDoc; return !!(d.fullscreenEnabled || d.webkitFullscreenEnabled); };
const isFull = () => { const d = document as FullDoc; return !!(d.fullscreenElement || d.webkitFullscreenElement); };
const toggleFull = () => {
  const d = document as FullDoc, e = document.documentElement as FullEl;
  try { Promise.resolve(isFull() ? (d.exitFullscreen ? d.exitFullscreen() : d.webkitExitFullscreen?.()) : (e.requestFullscreen ? e.requestFullscreen() : e.webkitRequestFullscreen?.())).catch(() => {}); } catch { /* ignore */ }
};

export function goMainGame() {
  goHub();
}

/** Expressive custom cartoon SVG portraits so 5-year-olds immediately recognize each family character! */
function driverSvg(id: DriverId): string {
  switch (id) {
    case 'gaia':
      return `<svg viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r="38" fill="#ffd6ea"/>
        <circle cx="22" cy="34" r="12" fill="#e6a64d"/><circle cx="58" cy="34" r="12" fill="#e6a64d"/>
        <circle cx="21" cy="24" r="5" fill="#ec5ea6"/><circle cx="59" cy="24" r="5" fill="#ec5ea6"/>
        <circle cx="40" cy="44" r="22" fill="#ffdfc4"/>
        <path d="M18 40 Q40 16 62 40 Q56 26 40 26 Q24 26 18 40Z" fill="#f0b65a"/>
        <circle class="eye" cx="32" cy="44" r="3.4" fill="#2d2b35"/><circle class="eye" cx="48" cy="44" r="3.4" fill="#2d2b35"/>
        <circle cx="33.1" cy="42.7" r="1.2" fill="#fff"/><circle cx="49.1" cy="42.7" r="1.2" fill="#fff"/>
        <circle cx="26" cy="51" r="4" fill="#ff9ac4" opacity=".6"/><circle cx="54" cy="51" r="4" fill="#ff9ac4" opacity=".6"/>
        <path d="M32 54 Q40 62 48 54" stroke="#b8446c" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      </svg>`;
    case 'elian':
      return `<svg viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r="38" fill="#ccf4ef"/>
        <circle cx="40" cy="44" r="22" fill="#ffe1c4"/>
        <path d="M17 42 Q20 15 41 16 Q60 15 63 42 L58 31 L48 26 L38 32 L28 26 L20 33Z" fill="#e8c36c"/>
        <circle class="eye" cx="32" cy="45" r="3.4" fill="#2d2b35"/><circle class="eye" cx="48" cy="45" r="3.4" fill="#2d2b35"/>
        <circle cx="33.1" cy="43.7" r="1.2" fill="#fff"/><circle cx="49.1" cy="43.7" r="1.2" fill="#fff"/>
        <circle cx="26" cy="52" r="3.8" fill="#ff9e9e" opacity=".45"/><circle cx="54" cy="52" r="3.8" fill="#ff9e9e" opacity=".45"/>
        <path d="M31 54 Q40 63 49 54" stroke="#237a72" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      </svg>`;
    case 'marta':
      return `<svg viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r="38" fill="#ffe6c7"/>
        <path d="M15 58 Q14 18 40 16 Q66 18 65 58 L58 58 L58 38 Q40 24 22 38 L22 58Z" fill="#7a4e32"/>
        <circle cx="40" cy="44" r="21" fill="#f7d2b4"/>
        <circle class="eye" cx="32" cy="44" r="3.3" fill="#2d2b35"/><circle class="eye" cx="48" cy="44" r="3.3" fill="#2d2b35"/>
        <circle cx="33" cy="42.8" r="1.1" fill="#fff"/><circle cx="49" cy="42.8" r="1.1" fill="#fff"/>
        <circle cx="26" cy="51" r="4" fill="#f08f35" opacity=".45"/><circle cx="54" cy="51" r="4" fill="#f08f35" opacity=".45"/>
        <path d="M32 54 Q40 61 48 54" stroke="#a64f2b" stroke-width="3.1" fill="none" stroke-linecap="round"/>
      </svg>`;
    case 'hektor':
      return `<svg viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r="38" fill="#d9e5ff"/>
        <circle cx="40" cy="44" r="22" fill="#f4cda9"/>
        <path d="M18 39 Q22 18 40 17 Q58 18 62 39 Q54 27 40 27 Q26 27 18 39Z" fill="#4f3d33"/>
        <rect x="24" y="39" width="14" height="10" rx="4" fill="none" stroke="#2f3e66" stroke-width="2.5"/>
        <rect x="42" y="39" width="14" height="10" rx="4" fill="none" stroke="#2f3e66" stroke-width="2.5"/>
        <line x1="38" y1="43" x2="42" y2="43" stroke="#2f3e66" stroke-width="2.5"/>
        <circle class="eye" cx="31" cy="44" r="2.8" fill="#2d2b35"/><circle class="eye" cx="49" cy="44" r="2.8" fill="#2d2b35"/>
        <path d="M33 55 Q40 61 47 55" stroke="#42589c" stroke-width="3" fill="none" stroke-linecap="round"/>
      </svg>`;
  }
}

export interface PlayerPick {
  driverIdx: number;
  kartIdx: number;
  autoGas: boolean;
}

export class KartUI {
  paused = false;
  settingsOpen = false;
  cupMode = false;
  stageIdx = 0;
  smartSteer = true;
  step: LobbyStep = 'driver';
  showTwoPlayers = false;
  picks: [PlayerPick, PlayerPick] = [
    { driverIdx: 0, kartIdx: DRIVERS[0].defaultKart, autoGas: true },
    { driverIdx: 1, kartIdx: DRIVERS[1].defaultKart, autoGas: true }
  ];

  private pauseRow = 0;
  private pauseActions: (() => void)[] = [];
  private endRow = 0;
  private endActions: (() => void)[] = [];
  private lobbySig = '';
  private miniCanvas!: HTMLCanvasElement;
  private miniCtx!: CanvasRenderingContext2D;
  private finalBanner: [number, number] = [0, 0];
  private calloutTimer: [number, number] = [0, 0];
  private calloutKey: [KartKey, KartKey] = ['turbo', 'turbo'];
  private rankPopTimer: [number, number] = [0, 0];

  private touchSteer = 0;
  private touchPedal = false;
  private touchHopHeld = false;
  private touchHopHit = false;
  private touchItemHit = false;

  onPreviewChange: () => void = () => {};
  onStepChange: () => void = () => {};
  onStartRace: () => void = () => {};
  onNextCupStage: () => void = () => {};
  onRestartRace: () => void = () => {};
  onBackLobby: () => void = () => {};

  constructor(private world: RaceWorld) {
    document.body.classList.add('kart-mode');
    $('#ui').innerHTML = `
      <div class="k-root" data-phase="lobby" data-step="driver">
        <section id="k-lobby">
          <div class="k-top">
            <button id="k-home" class="k-pill"></button>
            <div class="k-steps" id="k-steps">
              <button data-st="driver">1</button>
              <button data-st="kart">2</button>
              <button data-st="stage">3</button>
            </div>
            <div class="k-top-r">
              <button id="k-p2-btn" class="k-pill"></button>
              <button id="k-gear" class="k-pill k-icon-btn" aria-label="Settings">⚙️</button>
            </div>
          </div>

          <div id="k-settings" class="k-popover" hidden></div>

          <div class="k-step-title" id="k-step-title"></div>

          <div id="k-dock"></div>
        </section>

        <section id="k-hud">
          <div class="k-split-line"></div>
          <div id="kh0" class="k-pane"></div>
          <div id="kh1" class="k-pane"></div>
          <div id="k-count-wrap">
            <div class="k-lights" id="k-lights"><i></i><i></i><i></i></div>
            <div id="k-count"></div>
          </div>
          <canvas id="k-mini" width="160" height="160"></canvas>
          <div id="k-touch">
            <button type="button" class="k-touch-pause" id="kt-pause" aria-label="Pause">⏸</button>
            <div class="k-touch-l" id="kt-steer">
              <button type="button" class="k-touch-btn" id="kt-left">◀</button>
              <button type="button" class="k-touch-btn" id="kt-right">▶</button>
            </div>
            <div class="k-touch-r">
              <button type="button" class="k-touch-btn" id="kt-pedal"></button>
              <button type="button" class="k-touch-btn k-touch-hop" id="kt-hop">🦘</button>
              <button type="button" class="k-touch-btn k-touch-item" id="kt-item">⚡</button>
            </div>
          </div>
        </section>

        <section id="k-end">
          <div class="k-panel">
            <h2 id="k-end-title"></h2>
            <p id="k-end-sub"></p>
            <ol id="k-end-list"></ol>
            <div id="k-end-btns" class="k-btns"></div>
          </div>
        </section>

        <section id="k-pause">
          <div class="k-panel">
            <h2 id="k-pause-title"></h2>
            <div id="k-pause-list" class="k-menu"></div>
          </div>
        </section>
      </div>
    `;

    this.miniCanvas = $('#k-mini') as HTMLCanvasElement;
    this.miniCtx = this.miniCanvas.getContext('2d')!;

    $('#k-home').onclick = () => goMainGame();
    $('#k-p2-btn').onclick = () => {
      this.showTwoPlayers = !this.showTwoPlayers;
      if (!this.showTwoPlayers) input.slots[1] = null;
      audio.grab();
      this.onStepChange();
      this.renderLobby(true);
    };
    $('#k-gear').onclick = () => {
      this.settingsOpen = !this.settingsOpen;
      this.renderSettings();
    };
    document.querySelectorAll<HTMLElement>('#k-steps button').forEach(b => {
      b.onclick = () => this.setStep(b.dataset.st as LobbyStep);
    });

    this.bindTouchControls();
    this.renderLobby(true);
  }

  private bindTouchControls() {
    const root = $('.k-root');
    const markTouch = (e: PointerEvent) => {
      if (e.pointerType === 'touch') root.setAttribute('data-touch', '1');
    };
    addEventListener('pointerdown', markTouch, { passive: true });

    const steerPad = $('#kt-steer');
    const leftBtn = $('#kt-left');
    const rightBtn = $('#kt-right');
    const updateSteerFromX = (clientX: number) => {
      const rect = steerPad.getBoundingClientRect();
      const mid = rect.left + rect.width * 0.5;
      const dir = clientX < mid ? -1 : 1;
      this.touchSteer = dir;
      leftBtn.classList.toggle('on', dir < 0);
      rightBtn.classList.toggle('on', dir > 0);
    };
    const clearSteer = () => {
      this.touchSteer = 0;
      leftBtn.classList.remove('on');
      rightBtn.classList.remove('on');
    };
    let steerPid: number | null = null;
    steerPad.addEventListener('pointerdown', e => {
      markTouch(e);
      e.preventDefault();
      steerPid = e.pointerId;
      steerPad.setPointerCapture?.(e.pointerId);
      updateSteerFromX(e.clientX);
    });
    steerPad.addEventListener('pointermove', e => {
      if (steerPid === e.pointerId) updateSteerFromX(e.clientX);
    });
    steerPad.addEventListener('pointerup', e => {
      if (steerPid === e.pointerId) { steerPid = null; clearSteer(); }
    });
    steerPad.addEventListener('pointercancel', e => {
      if (steerPid === e.pointerId) { steerPid = null; clearSteer(); }
    });

    const pedal = $('#kt-pedal');
    pedal.addEventListener('pointerdown', e => {
      e.preventDefault();
      pedal.setPointerCapture(e.pointerId);
      this.touchPedal = true;
      pedal.classList.add('on');
    });
    const releasePedal = () => {
      this.touchPedal = false;
      pedal.classList.remove('on');
    };
    pedal.addEventListener('pointerup', releasePedal);
    pedal.addEventListener('pointercancel', releasePedal);
    pedal.addEventListener('lostpointercapture', releasePedal);

    const hopBtn = $('#kt-hop');
    hopBtn.addEventListener('pointerdown', e => {
      markTouch(e);
      e.preventDefault();
      hopBtn.setPointerCapture?.(e.pointerId);
      if (!this.touchHopHeld) this.touchHopHit = true;
      this.touchHopHeld = true;
      hopBtn.classList.add('on');
    });
    const releaseHop = () => {
      this.touchHopHeld = false;
      hopBtn.classList.remove('on');
    };
    hopBtn.addEventListener('pointerup', releaseHop);
    hopBtn.addEventListener('pointercancel', releaseHop);

    const itemBtn = $('#kt-item');
    itemBtn.addEventListener('pointerdown', e => {
      markTouch(e);
      e.preventDefault();
      this.touchItemHit = true;
      itemBtn.classList.add('on');
    });
    const releaseItem = () => itemBtn.classList.remove('on');
    itemBtn.addEventListener('pointerup', releaseItem);
    itemBtn.addEventListener('pointercancel', releaseItem);

    $('#kt-pause').addEventListener('pointerdown', e => {
      markTouch(e);
      e.preventDefault();
      this.setPaused(!this.paused);
    });
  }

  /** Read and clear one-shot coarse-pointer touch inputs for 1P mobile/tablet racing. */
  consumeTouch() {
    const out = {
      steer: this.touchSteer,
      pedal: this.touchPedal,
      hop: this.touchHopHeld,
      hopHit: this.touchHopHit,
      itemHit: this.touchItemHit
    };
    this.touchHopHit = false;
    this.touchItemHit = false;
    return out;
  }

  enableTwoPlayers() {
    if (!this.showTwoPlayers) {
      this.showTwoPlayers = true;
      this.onStepChange();
      if (this.world.phase === 'lobby') this.renderLobby(true);
    }
  }

  setStep(s: LobbyStep) {
    this.step = s;
    this.settingsOpen = false;
    $('#k-settings').hidden = true;
    const root = $('.k-root');
    root.dataset.step = s;
    audio.tock(0.75);
    this.onStepChange();
    this.renderLobby(true);
  }

  /** Build the 4 racer configs (1-2 humans + AI filling remaining family characters). */
  buildConfigs(): RacerConfig[] {
    // Leave slots open for controllers in the lobby. Fill missing seats only
    // when the race starts, using a distinct keyboard layout for each player.
    const activeSlots = this.showTwoPlayers ? [0, 1] as const : [0] as const;
    for (const slot of activeSlots) {
      const other = input.slots[slot === 0 ? 1 : 0];
      const index = other?.type === 'keys' ? 1 - other.index : slot;
      input.slots[slot] ??= { type: 'keys', index, half: 'all', id: 'keys' };
    }

    const usedDrivers = new Set<number>();
    const usedKarts = new Set<number>();
    const configs: RacerConfig[] = [];

    for (const slot of activeSlots) {
      const pick = this.picks[slot];
      let dIdx = pick.driverIdx;
      while (usedDrivers.has(dIdx)) dIdx = (dIdx + 1) % DRIVERS.length;
      pick.driverIdx = dIdx;
      usedDrivers.add(dIdx);
      usedKarts.add(pick.kartIdx);
      configs.push({ driverIdx: dIdx, kartIdx: pick.kartIdx, humanSlot: slot, autoGas: pick.autoGas });
    }

    for (let dIdx = 0; dIdx < DRIVERS.length; dIdx++) {
      if (usedDrivers.has(dIdx)) continue;
      let kIdx = DRIVERS[dIdx].defaultKart;
      while (usedKarts.has(kIdx)) kIdx = (kIdx + 1) % KARTS.length;
      usedKarts.add(kIdx);
      configs.push({ driverIdx: dIdx, kartIdx: kIdx, humanSlot: -1, autoGas: true });
    }

    return configs;
  }

  /** Build preview configs for the lobby background (always shows P1 & P2 picks + AI). */
  buildPreviewConfigs(): RacerConfig[] {
    const usedDrivers = new Set<number>();
    const configs: RacerConfig[] = [];
    for (const slot of [0, 1] as const) {
      let dIdx = this.picks[slot].driverIdx;
      while (usedDrivers.has(dIdx)) dIdx = (dIdx + 1) % DRIVERS.length;
      this.picks[slot].driverIdx = dIdx;
      usedDrivers.add(dIdx);
      configs.push({ driverIdx: dIdx, kartIdx: this.picks[slot].kartIdx, humanSlot: -1, autoGas: true });
    }
    for (let dIdx = 0; dIdx < DRIVERS.length; dIdx++) {
      if (usedDrivers.has(dIdx)) continue;
      configs.push({ driverIdx: dIdx, kartIdx: DRIVERS[dIdx].defaultKart, humanSlot: -1, autoGas: true });
    }
    return configs;
  }

  setDriver(slot: 0 | 1, dIdx: number) {
    const other = this.picks[slot ? 0 : 1].driverIdx;
    if (dIdx === other && this.showTwoPlayers) {
      // Swap drivers happily so two kids never fight over a locked button!
      this.picks[slot ? 0 : 1].driverIdx = this.picks[slot].driverIdx;
    }
    this.picks[slot].driverIdx = dIdx;
    audio.grab();
    audio.rec.say(DRIVERS[dIdx].id, '', 'ola', 0.9, 0);
    this.renderLobby(true);
    this.onPreviewChange();
  }

  cycleDriver(slot: 0 | 1, delta: number) {
    const other = this.picks[slot ? 0 : 1].driverIdx;
    let next = (this.picks[slot].driverIdx + delta + DRIVERS.length) % DRIVERS.length;
    if (this.showTwoPlayers && next === other) next = (next + delta + DRIVERS.length) % DRIVERS.length;
    this.setDriver(slot, next);
  }

  setKart(slot: 0 | 1, kIdx: number) {
    this.picks[slot].kartIdx = ((kIdx % KARTS.length) + KARTS.length) % KARTS.length;
    audio.tock(0.75);
    this.renderLobby(true);
    this.onPreviewChange();
  }

  cycleKart(slot: 0 | 1, delta: number) {
    this.setKart(slot, this.picks[slot].kartIdx + delta);
  }

  toggleAutoGas(slot: 0 | 1) {
    this.picks[slot].autoGas = !this.picks[slot].autoGas;
    const racer = this.world.racers.find(r => r.humanSlot === slot);
    if (racer) racer.autoGas = this.picks[slot].autoGas;
    if (this.paused) this.setupHudPanes();
    audio.grab();
    this.renderSettings();
    if (this.paused) this.renderPause();
  }

  selectStage(idx: number) {
    this.stageIdx = ((idx % STAGES.length) + STAGES.length) % STAGES.length;
    audio.tock(0.75);
    this.renderLobby(true);
    this.onPreviewChange();
  }

  flashFinalLap(slot: 0 | 1) {
    this.finalBanner[slot] = 2.4;
  }

  showCallout(slot: 0 | 1, key: KartKey) {
    this.calloutKey[slot] = key;
    this.calloutTimer[slot] = 1.45;
  }

  popRank(slot: 0 | 1) {
    this.rankPopTimer[slot] = 0.5;
  }

  resetHudTimers() {
    this.calloutTimer = [0, 0];
    this.finalBanner = [0, 0];
    this.rankPopTimer = [0, 0];
  }

  setPhase(phase: RaceWorld['phase']) {
    const root = $('.k-root');
    root.dataset.phase = this.paused ? 'pause' : phase;
    root.dataset.step = this.step;
    if (phase === 'lobby') {
      this.settingsOpen = false;
      $('#k-settings').hidden = true;
      this.renderLobby(true);
    } else if (phase === 'finish' || phase === 'podium') {
      this.renderEnd();
    } else if (phase === 'countdown' || phase === 'race') {
      this.setupHudPanes();
    }
  }

  setPaused(on: boolean) {
    this.paused = on;
    $('.k-root').dataset.phase = on ? 'pause' : this.world.phase;
    if (on) {
      this.touchSteer = 0;
      this.touchPedal = this.touchHopHeld = this.touchHopHit = this.touchItemHit = false;
      document.querySelectorAll('#k-touch .on').forEach(el => el.classList.remove('on'));
      this.pauseRow = 0;
      this.renderPause();
    }
  }

  private renderSettings() {
    const el = $('#k-settings');
    el.hidden = !this.settingsOpen;
    if (!this.settingsOpen) return;
    el.innerHTML = `
      <div class="k-set-langs">
        ${KART_LANGS.map(l => `<button data-l="${l}" class="${l === kartLang ? 'on' : ''}">${l.toUpperCase()}</button>`).join('')}
      </div>
      <button data-set="auto0" class="k-set-row">${kt('p1')} ${kt('auto')}: <b>${this.picks[0].autoGas ? kt('on') : kt('off')}</b></button>
      ${this.showTwoPlayers ? `<button data-set="auto1" class="k-set-row">${kt('p2')} ${kt('auto')}: <b>${this.picks[1].autoGas ? kt('on') : kt('off')}</b></button>` : ''}
      <button data-set="smart" class="k-set-row">${kt('smartSteer')}: <b>${this.smartSteer ? kt('on') : kt('off')}</b></button>
      <button data-set="mute" class="k-set-row">${kt('sound')}: <b>${audio.muted ? '🔇' : '🔊'}</b></button>
      ${canFull() ? `<button data-set="full" class="k-set-row">${kt('full')} ${isFull() ? '✓' : '⛶'}</button>` : ''}
    `;
    el.querySelectorAll<HTMLElement>('[data-l]').forEach(b => {
      b.onclick = () => { setKartLang(b.dataset.l as typeof kartLang); this.renderLobby(true); this.renderSettings(); };
    });
    el.querySelectorAll<HTMLElement>('[data-set]').forEach(b => {
      b.onclick = () => {
        const s = b.dataset.set;
        if (s === 'auto0') this.toggleAutoGas(0);
        else if (s === 'auto1') this.toggleAutoGas(1);
        else if (s === 'smart') { this.smartSteer = !this.smartSteer; this.world.smartSteer = this.smartSteer; audio.grab(); this.renderSettings(); }
        else if (s === 'mute') { audio.toggleMute(); this.renderSettings(); }
        else if (s === 'full') { toggleFull(); this.renderSettings(); }
      };
    });
  }

  private selectPace(pace: RacePace) {
    this.world.pace = pace;
    document.querySelectorAll<HTMLButtonElement>('[data-pace]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.pace === pace));
    });
    audio.grab();
  }

  private renderLobby(force = false) {
    const sig = [
      this.step, this.showTwoPlayers, input.label(0), input.label(1), kartLang, this.cupMode, this.stageIdx,
      this.picks[0].driverIdx, this.picks[0].kartIdx,
      this.picks[1].driverIdx, this.picks[1].kartIdx
    ].join('|');
    if (!force && sig === this.lobbySig) return;
    this.lobbySig = sig;

    document.title = `${kt('title1')} — ${kt('title2')}`;
    $('#k-home').textContent = kt('gameMain');
    $('#k-p2-btn').textContent = this.showTwoPlayers ? `👥 ${kt('twoPlayers')}` : kt('addP2');
    $('#k-p2-btn').classList.toggle('on', this.showTwoPlayers);
    $('.k-root').dataset.step = this.step;

    const stepOrder: LobbyStep[] = ['driver', 'kart', 'stage'];
    document.querySelectorAll<HTMLElement>('#k-steps button').forEach((b, i) => {
      const s = stepOrder[i];
      b.classList.toggle('on', s === this.step);
      b.classList.toggle('done', stepOrder.indexOf(s) < stepOrder.indexOf(this.step));
      b.textContent = ['🙂', '🏎️', '🏁'][i];
    });

    const titleEl = $('#k-step-title');
    const dock = $('#k-dock');

    if (this.step === 'driver') {
      titleEl.textContent = kt('pickDriver');
      const activeSlots: (0 | 1)[] = this.showTwoPlayers ? [0, 1] : [0];
      dock.innerHTML = `
        <div class="k-driver-row ${this.showTwoPlayers ? 'two' : ''}">
          ${activeSlots.map(slot => `
            <div class="k-driver-dock">
              ${this.showTwoPlayers ? `<span class="k-pbadge" style="--accent:${DRIVERS[this.picks[slot].driverIdx].color}">${slot === 0 ? kt('p1') : kt('p2')}</span>` : ''}
              <div class="k-avatars">
                ${DRIVERS.map((d, di) => `
                  <button class="k-avatar ${this.picks[slot].driverIdx === di ? 'on' : ''}" data-drv="${di}" data-s="${slot}" style="--accent:${d.color}">
                    ${driverSvg(d.id)}
                    <span>${d.name}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
        <div class="k-nav-row">
          <button class="k-big-next" id="k-next">${kt('nextStep')} ▶</button>
        </div>
      `;
      dock.querySelectorAll<HTMLElement>('[data-drv]').forEach(b => {
        b.onclick = () => this.setDriver(Number(b.dataset.s) as 0 | 1, Number(b.dataset.drv));
      });
      $('#k-next').onclick = () => this.setStep('kart');
    } else if (this.step === 'kart') {
      titleEl.textContent = kt('pickKart');
      const activeSlots: (0 | 1)[] = this.showTwoPlayers ? [0, 1] : [0];
      dock.innerHTML = `
        <div class="k-kart-row ${this.showTwoPlayers ? 'two' : ''}">
          ${activeSlots.map(slot => {
            const p = this.picks[slot];
            const k = KARTS[p.kartIdx];
            const d = DRIVERS[p.driverIdx];
            return `
              <div class="k-kart-dock" style="--accent:${d.color}">
                ${this.showTwoPlayers ? `<span class="k-pbadge">${slot === 0 ? kt('p1') : kt('p2')} · ${d.name}</span>` : ''}
                <div class="k-kart-pick">
                  <button class="k-chunky-arrow" data-kp="-1" data-s="${slot}">◀</button>
                  <div class="k-kart-name"><b>${k.icon}</b><span>${kartName(k)}</span></div>
                  <button class="k-chunky-arrow" data-kp="1" data-s="${slot}">▶</button>
                </div>
                <div class="k-kart-strip">
                  ${KARTS.map((item, ki) => `
                    <button class="k-kicon ${p.kartIdx === ki ? 'on' : ''}" data-ki="${ki}" data-s="${slot}" title="${kartName(item)}">${item.icon}</button>
                  `).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
        <div class="k-nav-row">
          <button class="k-big-back" id="k-back">◀</button>
          <button class="k-big-next" id="k-next">${kt('nextStep')} ▶</button>
        </div>
      `;
      dock.querySelectorAll<HTMLElement>('[data-kp]').forEach(b => {
        b.onclick = () => this.cycleKart(Number(b.dataset.s) as 0 | 1, Number(b.dataset.kp));
      });
      dock.querySelectorAll<HTMLElement>('[data-ki]').forEach(b => {
        b.onclick = () => this.setKart(Number(b.dataset.s) as 0 | 1, Number(b.dataset.ki));
      });
      $('#k-back').onclick = () => this.setStep('driver');
      $('#k-next').onclick = () => this.setStep('stage');
    } else {
      titleEl.textContent = kt('pickStage');
      dock.innerHTML = `
        <div class="k-pace" role="group" aria-label="${kt('pace')}">
          ${(['gentle', 'classic'] as const).map(pace => `
            <button data-pace="${pace}" aria-pressed="${this.world.pace === pace}">
              ${pace === 'gentle' ? '🐢' : '🐇'} ${kt(pace)} <small>· ${LAPS[pace]} ${kt('laps')}</small>
            </button>
          `).join('')}
        </div>
        <div class="k-photo-grid">
          ${STAGES.map((st, i) => `
            <button class="k-photo ${!this.cupMode && i === this.stageIdx ? 'on' : ''}" data-st="${i}" style="--st:${st.color}">
              <img src="${ASSET_BASE}previews/kart-stage-${i}.jpg" alt="${stageName(st)}" loading="eager" onerror="this.style.opacity='0'">
              <div class="k-photo-lbl"><b>${st.icon}</b><span>${stageName(st)}</span></div>
            </button>
          `).join('')}
        </div>
        <div class="k-nav-row">
          <button class="k-big-back" id="k-back">◀</button>
          <button class="k-big-cup ${this.cupMode ? 'on' : ''}" id="k-cup">🏆 ${kt('cup')}</button>
          <button class="k-big-go" id="k-go">🏁 ${kt('ready')}</button>
        </div>
      `;
      dock.querySelectorAll<HTMLButtonElement>('[data-pace]').forEach(b => {
        b.onclick = () => this.selectPace(b.dataset.pace as RacePace);
      });
      dock.querySelectorAll<HTMLElement>('[data-st]').forEach(b => {
        b.onclick = () => {
          this.cupMode = false;
          this.selectStage(Number(b.dataset.st));
        };
      });
      $('#k-back').onclick = () => this.setStep('kart');
      $('#k-cup').onclick = () => {
        this.cupMode = true;
        audio.grab();
        this.onStartRace();
      };
      $('#k-go').onclick = () => {
        this.cupMode = false;
        this.onStartRace();
      };
    }
  }

  private setupHudPanes() {
    const humans = this.world.racers.filter(r => r.humanSlot >= 0).sort((a, b) => a.humanSlot - b.humanSlot);
    const split = humans.length === 2;
    const hud = $('#k-hud');
    hud.classList.toggle('split', split);
    const pedal = $('#kt-pedal');
    const brake = this.picks[0].autoGas;
    pedal.textContent = brake ? '🛑' : '⏩';
    pedal.setAttribute('aria-label', kt(brake ? 'brake' : 'gas'));
    pedal.classList.toggle('gas', !brake);
    for (const i of [0, 1] as const) {
      const pane = $('#kh' + i);
      const r = humans[i];
      if (!r) { pane.innerHTML = ''; pane.hidden = true; continue; }
      pane.hidden = false;
      const lbl = input.label(r.humanSlot);
      const isKeys = lbl === 'keys1' || lbl === 'keys2';
      const itemKey = isKeys ? (lbl === 'keys1' ? 'H' : 'L') : lbl === 'pad' ? 'Y' : '▲';
      const steer = isKeys ? (lbl === 'keys1' ? (split ? 'A/D' : 'A/D · ←/→') : '←/→') : '🕹️';
      const jump = isKeys ? (lbl === 'keys1' ? 'G' : 'K') : lbl === 'pad' ? 'A' : '▼';
      const hop = isKeys ? (lbl === 'keys1' ? 'T' : 'I') : lbl === 'pad' ? 'B' : '▶';
      const chips = `${steer} · ${itemKey} 🎁 · ${r.autoGas ? jump : hop} 🦘${r.autoGas ? '' : ' · ' + jump + ' ⏩'}`;

      pane.innerHTML = `
        <div class="k-speedlines" data-f="lines"></div>
        <div class="k-hud-top">
          <div class="k-pos" data-f="pos">1º</div>
          <button type="button" class="k-item-slot" data-f="item" data-key="${itemKey}" ${split ? 'disabled' : ''}>
            <span>?</span><small></small>
            ${this.world.gentle ? giftStars(r.giftStars) : ''}
          </button>
          <div class="k-lap-box" style="--accent:${r.driver.color}">
            <strong>${r.driver.name}</strong>
            <span data-f="lap">${kt('lap')} 1/${this.world.laps}</span>
          </div>
        </div>
        <div class="k-turn-warn" data-f="turn"></div>
        <div class="k-callout" data-f="callout"></div>
        <div class="k-center-msg" data-f="msg"></div>
        <div class="k-cream" data-f="cream"></div>
        <div class="k-hud-bot">
          <div class="k-speed"><span data-f="spd">0</span><small>km/h</small></div>
          <div class="k-drift-bar"><b data-f="drift"></b></div>
          <div class="k-ctrl-tip" data-f="tip" data-controls="${chips}">${chips}</div>
        </div>
      `;
      const item = pane.querySelector<HTMLElement>('[data-f="item"]')!;
      if (!split) item.onclick = () => { this.touchItemHit = true; };
    }
  }

  private renderPause() {
    $('#k-pause-title').textContent = `${this.world.stage.icon} ${stageName(this.world.stage)}`;
    const humans = this.world.racers.filter(r => r.humanSlot >= 0).sort((a, b) => a.humanSlot - b.humanSlot);
    const items: [string, () => void][] = [
      [kt('resume'), () => this.setPaused(false)],
      ...humans.map(r => [
        `${r.driver.name} — ${kt('auto')}: ${r.autoGas ? kt('on') : kt('off')}`,
        () => this.toggleAutoGas(r.humanSlot as 0 | 1)
      ] as [string, () => void]),
      [`${kt('smartSteer')}: ${this.smartSteer ? kt('on') : kt('off')}`, () => {
        this.smartSteer = !this.smartSteer;
        this.world.smartSteer = this.smartSteer;
        this.renderPause();
      }],
      [`${kt('sound')} ${audio.muted ? '🔇' : '🔊'}`, () => { audio.toggleMute(); this.renderPause(); }],
      ...(canFull() ? [[`${kt('full')} ${isFull() ? '✓' : '⛶'}`, () => { toggleFull(); this.renderPause(); }] as [string, () => void]] : []),
      [{ es: 'Español', pl: 'Polski', en: 'English' }[kartLang], () => {
        setKartLang(KART_LANGS[(KART_LANGS.indexOf(kartLang) + 1) % KART_LANGS.length]);
        this.renderPause();
        this.setupHudPanes();
      }],
      [kt('again'), () => { this.setPaused(false); this.onRestartRace(); }],
      [kt('lobby'), () => { this.setPaused(false); this.onBackLobby(); }],
      [kt('backMain'), () => goMainGame()]
    ];
    this.pauseActions = items.map(x => x[1]);
    $('#k-pause-list').innerHTML = items.map(([label], i) =>
      `<button class="${i === this.pauseRow ? 'on' : ''}">${label}</button>`
    ).join('');
    document.querySelectorAll<HTMLElement>('#k-pause-list button').forEach((b, i) => {
      b.onclick = () => { this.pauseRow = i; items[i][1](); };
    });
    $('#k-pause-list .on').scrollIntoView({ block: 'nearest' });
  }

  private renderEnd() {
    const podium = this.world.phase === 'podium';
    $('#k-end').classList.toggle('podium-mode', podium);
    $('#k-end-title').textContent = podium ? `🏆 ${kt('podium')}` : `🏁 ${kt('results')}`;
    $('#k-end-sub').textContent = this.world.cupMode
      ? `${kt('stageOf')} ${this.world.cupStage + 1}/${STAGES.length} — ${stageName(this.world.stage)}`
      : `${this.world.stage.icon} ${stageName(this.world.stage)}`;

    const sorted = podium
      ? [...this.world.racers].sort((a, b) => this.world.cupScores[DRIVERS.indexOf(b.driver)] - this.world.cupScores[DRIVERS.indexOf(a.driver)])
      : [...this.world.racers].sort((a, b) => a.place - b.place);

    $('#k-end-list').innerHTML = sorted.map((r, idx) => {
      const pts = this.world.cupScores[DRIVERS.indexOf(r.driver)];
      const mins = Math.floor(r.finishTime / 60);
      const secs = (r.finishTime % 60).toFixed(1).padStart(4, '0');
      const right = this.world.cupMode ? `<b>${pts} ${kt('pts')}</b>` : `<small>${mins}:${secs}</small>`;
      return `
        <li style="--accent:${r.driver.color}" class="${r.humanSlot >= 0 ? 'me' : ''}">
          <span class="k-medal">${MEDALS[idx]}</span>
          <span class="k-rname">${r.driver.name}</span>
          <span class="k-rkart">${r.kart.icon} ${kartName(r.kart)}</span>
          ${this.world.gentle && !podium && r.humanSlot >= 0 ? giftStars(r.giftStars) : ''}
          ${right}
        </li>
      `;
    }).join('');

    const btns: [string, () => void][] = [];
    if (this.world.cupMode && !podium) {
      btns.push([
        this.world.cupStage + 1 < STAGES.length ? `▶ ${kt('next')}` : `🏆 ${kt('podium')}`,
        () => this.onNextCupStage()
      ]);
    } else {
      btns.push([`🔄 ${kt('again')}`, () => this.onRestartRace()]);
    }
    btns.push([`🏎️ ${kt('lobby')}`, () => this.onBackLobby()]);

    this.endRow = 0;
    this.endActions = btns.map(b => b[1]);
    this.drawEndBtns(btns.map(b => b[0]));
  }

  private endLabels: string[] = [];
  private drawEndBtns(labels?: string[]) {
    if (labels) this.endLabels = labels;
    $('#k-end-btns').innerHTML = this.endLabels.map((l, i) =>
      `<button class="${i === this.endRow ? 'on' : ''}">${l}</button>`
    ).join('');
    document.querySelectorAll<HTMLElement>('#k-end-btns button').forEach((b, i) => {
      b.onclick = () => { this.endRow = i; this.endActions[i]?.(); };
    });
    $('#k-end-btns .on').scrollIntoView({ block: 'nearest' });
  }

  /** Update menus & HUD every animation frame. */
  update(dt: number) {
    const c = input.state;

    if (this.paused) {
      const n = this.pauseActions.length || 1;
      const d = c.some(x => x.hit.down) ? 1 : c.some(x => x.hit.up) ? n - 1 : 0;
      if (d) { this.pauseRow = (this.pauseRow + d) % n; this.renderPause(); }
      if (c.some(x => x.hit.menu)) this.setPaused(false);
      else if (c.some(x => x.hit.grab || x.hit.jump)) this.pauseActions[this.pauseRow]?.();
      return;
    }

    if (this.world.phase === 'lobby') {
      this.renderLobby(false);
      for (const slot of [0, 1] as const) {
        if (!input.slots[slot]) continue;
        const x = c[slot];
        if (this.step === 'driver') {
          if (x.hit.left || x.hit.up) this.cycleDriver(slot, -1);
          else if (x.hit.right || x.hit.down) this.cycleDriver(slot, 1);
          if (x.hit.grab) { this.setStep('kart'); return; }
        } else if (this.step === 'kart') {
          if (x.hit.left) this.cycleKart(slot, -1);
          else if (x.hit.right) this.cycleKart(slot, 1);
          if (x.hit.throw) { this.setStep('driver'); return; }
          if (x.hit.grab) { this.setStep('stage'); return; }
        } else {
          if (x.hit.jump) { this.selectPace(this.world.gentle ? 'classic' : 'gentle'); return; }
          if (x.hit.left || x.hit.up) { this.cupMode = false; this.selectStage(this.stageIdx - 1); }
          else if (x.hit.right || x.hit.down) { this.cupMode = false; this.selectStage(this.stageIdx + 1); }
          if (x.hit.throw) { this.setStep('kart'); return; }
          if (x.hit.grab) { this.onStartRace(); return; }
        }
      }
      return;
    }

    if (this.world.phase === 'finish' || this.world.phase === 'podium') {
      const n = this.endActions.length || 1;
      const d = c.some(x => x.hit.right || x.hit.down) ? 1 : c.some(x => x.hit.left || x.hit.up) ? n - 1 : 0;
      if (d) { this.endRow = (this.endRow + d) % n; this.drawEndBtns(); }
      if (c.some(x => x.hit.grab || x.hit.jump)) this.endActions[this.endRow]?.();
      return;
    }

    if (c.some(x => x.hit.menu)) {
      this.setPaused(true);
      return;
    }

    this.updateRaceHud(dt);
  }

  private updateRaceHud(dt: number) {
    const cntWrap = $('#k-count-wrap');
    const cnt = $('#k-count');
    const lights = document.querySelectorAll<HTMLElement>('#k-lights i');

    if (this.world.phase === 'countdown') {
      const n = Math.min(3, Math.max(0, Math.ceil(this.world.countdown)));
      cnt.textContent = n > 0 ? String(n) : kt('go');
      cntWrap.classList.add('show');
      lights.forEach((el, idx) => {
        el.className = n === 0 ? 'go' : idx < (4 - n) ? 'lit' : '';
      });
    } else if (this.world.raceTime < 0.9) {
      cnt.textContent = kt('go');
      cntWrap.classList.add('show');
      lights.forEach(el => { el.className = 'go'; });
    } else {
      cntWrap.classList.remove('show');
    }

    const humans = this.world.racers.filter(r => r.humanSlot >= 0).sort((a, b) => a.humanSlot - b.humanSlot);
    humans.forEach((r, idx) => {
      const pane = $('#kh' + idx);
      const posEl = pane.querySelector<HTMLElement>('[data-f="pos"]');
      const lapEl = pane.querySelector<HTMLElement>('[data-f="lap"]');
      const itemEl = pane.querySelector<HTMLElement>('[data-f="item"]');
      const spdEl = pane.querySelector<HTMLElement>('[data-f="spd"]');
      const driftEl = pane.querySelector<HTMLElement>('[data-f="drift"]');
      const msgEl = pane.querySelector<HTMLElement>('[data-f="msg"]');
      const callEl = pane.querySelector<HTMLElement>('[data-f="callout"]');
      const turnEl = pane.querySelector<HTMLElement>('[data-f="turn"]');
      const linesEl = pane.querySelector<HTMLElement>('[data-f="lines"]');
      const creamEl = pane.querySelector<HTMLElement>('[data-f="cream"]');
      const tipEl = pane.querySelector<HTMLElement>('[data-f="tip"]');

      if (this.rankPopTimer[idx] > 0) this.rankPopTimer[idx] = Math.max(0, this.rankPopTimer[idx] - dt);
      if (posEl) {
        posEl.textContent = ORDINAL(r.place);
        posEl.dataset.p = String(r.place);
        posEl.classList.toggle('pop', this.rankPopTimer[idx] > 0);
      }
      if (lapEl) lapEl.textContent = `${kt('lap')} ${r.lap}/${this.world.laps}`;
      if (this.world.gentle) {
        pane.querySelectorAll('.k-stars i').forEach((star, i) => star.classList.toggle('earned', i < r.giftStars));
      }
      if (humans.length === 1) {
        const button = $('#kt-item');
        const icon = r.item ? ITEM_ICON[r.item] : '📣';
        if (button.textContent !== icon) button.textContent = icon;
        button.classList.toggle('ready', !!r.item);
      }
      if (itemEl) {
        const iconSpan = itemEl.querySelector('span')!;
        const nameSmall = itemEl.querySelector('small')!;
        if (r.roulette > 0) {
          iconSpan.textContent = r.rouletteIcon;
          nameSmall.textContent = '...';
          itemEl.classList.add('active', 'spin');
          itemEl.classList.remove('idle');
        } else if (r.item) {
          iconSpan.textContent = ITEM_ICON[r.item];
          const name = kt(`item_${r.item}` as KartKey);
          const touch = humans.length === 1 && $('.k-root').dataset.touch;
          nameSmall.textContent = this.world.gentle && !touch ? `${itemEl.dataset.key} · ${name}` : name;
          itemEl.classList.add('active');
          itemEl.classList.remove('spin', 'idle');
        } else {
          iconSpan.textContent = this.world.gentle ? '🎁' : '?';
          nameSmall.textContent = '';
          itemEl.classList.add('idle');
          itemEl.classList.remove('active', 'spin');
        }
      }
      if (spdEl) spdEl.textContent = String(Math.max(0, Math.round(r.speed * 3.2)));
      if (driftEl) {
        const pct = Math.min(100, Math.round((r.driftCharge / 1.25) * 100));
        driftEl.style.width = `${pct}%`;
        const col = r.driftCharge > 1.15 ? '#ff922b' : r.driftCharge > 0.55 ? '#3bc9db' : '#fffaf0';
        driftEl.style.background = col;
        driftEl.style.boxShadow = r.driftCharge > 0.55 ? `0 0 10px ${col}` : 'none';
      }
      if (linesEl) {
        const boostGlow = r.boostTime > 0 || r.starTime > 0 ? 0.95 : Math.max(0, (r.speed - 24) / 14) * 0.45;
        linesEl.style.opacity = this.world.gentle ? '0' : boostGlow.toFixed(2);
      }
      if (turnEl) {
        if (!r.finished && r.sharpTurnDir !== 0) {
          turnEl.textContent = r.sharpTurnDir < 0 ? '↩' : '↪';
          turnEl.classList.add('show');
        } else {
          turnEl.classList.remove('show');
        }
      }
      if (this.calloutTimer[idx] > 0) this.calloutTimer[idx] = Math.max(0, this.calloutTimer[idx] - dt);
      if (callEl) {
        if (this.calloutTimer[idx] > 0) {
          callEl.textContent = kt(this.calloutKey[idx]);
          callEl.classList.add('show');
        } else {
          callEl.classList.remove('show');
        }
      }
      if (creamEl) {
        creamEl.style.opacity = r.creamTime > 0 ? String(Math.min(this.world.gentle ? 0.3 : 1, r.creamTime * 0.65)) : '0';
        creamEl.classList.toggle('show', r.creamTime > 0);
      }
      if (tipEl) {
        const explainStars = this.world.gentle && r.giftStars === 0 && !!r.item;
        const tip = explainStars ? kt('giftGoal') : tipEl.dataset.controls!;
        if (tipEl.textContent !== tip) tipEl.textContent = tip;
        tipEl.style.opacity = this.world.raceTime < 6 || explainStars ? '0.92' : '0';
      }

      if (this.finalBanner[idx] > 0) this.finalBanner[idx] = Math.max(0, this.finalBanner[idx] - dt);
      if (msgEl) {
        if (r.finished) { msgEl.textContent = `${MEDALS[r.place - 1]} ${kt('finish')}`; msgEl.classList.add('show'); }
        else if (r.wrongWay) { msgEl.textContent = '↺'; msgEl.classList.add('show'); }
        else if (this.finalBanner[idx] > 0) { msgEl.textContent = kt('finalLap'); msgEl.classList.add('show'); }
        else msgEl.classList.remove('show');
      }
    });

    this.drawMinimap();
  }

  private drawMinimap() {
    const ctx = this.miniCtx;
    const W = this.miniCanvas.width, H = this.miniCanvas.height;
    ctx.clearRect(0, 0, W, H);
    const b = this.world.track.bounds;
    const spanX = Math.max(1, b.maxX - b.minX);
    const spanZ = Math.max(1, b.maxZ - b.minZ);
    const pad = 18;
    const scale = Math.min((W - pad * 2) / spanX, (H - pad * 2) / spanZ);
    const ox = (W - spanX * scale) * 0.5 - b.minX * scale;
    const oz = (H - spanZ * scale) * 0.5 - b.minZ * scale;

    ctx.fillStyle = 'rgba(28, 32, 46, 0.54)';
    ctx.beginPath();
    ctx.roundRect(4, 4, W - 8, H - 8, 22);
    ctx.fill();

    const samples = this.world.track.samples;
    ctx.beginPath();
    for (let i = 0; i < samples.length; i += 3) {
      const p = samples[i].p;
      const mx = p.x * scale + ox, my = p.z * scale + oz;
      if (i === 0) ctx.moveTo(mx, my);
      else ctx.lineTo(mx, my);
    }
    ctx.closePath();
    ctx.strokeStyle = 'rgba(255, 250, 240, 0.85)';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.strokeStyle = this.world.stage.color;
    ctx.lineWidth = 3.5;
    ctx.stroke();

    const s0 = samples[0].p;
    ctx.fillStyle = '#fffaf0';
    ctx.fillRect(s0.x * scale + ox - 4, s0.z * scale + oz - 4, 8, 8);

    for (const r of this.world.racers) {
      const mx = r.x * scale + ox, my = r.z * scale + oz;
      ctx.beginPath();
      ctx.arc(mx, my, r.humanSlot >= 0 ? 6.5 : 4.5, 0, Math.PI * 2);
      ctx.fillStyle = r.driver.color;
      ctx.fill();
      ctx.lineWidth = r.humanSlot >= 0 ? 2.5 : 1.5;
      ctx.strokeStyle = '#fffaf0';
      ctx.stroke();
    }
  }
}
