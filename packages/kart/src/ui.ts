import { audio } from '@kids/core/audio';
import { input } from '@kids/core/input';
import { goHub } from '@kids/core/paths';
import { KART_LANGS, kartLang, kt, setKartLang, type KartKey } from './i18n';
import { ITEM_ICON, LAPS, type RaceWorld, type RacerConfig } from './race';
import { DRIVERS, KARTS, kartName } from './roster';
import { STAGES, stageName, stageSub } from './tracks';

const $ = (s: string) => document.querySelector(s) as HTMLElement;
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

export interface PlayerPick {
  driverIdx: number;
  kartIdx: number;
  autoGas: boolean;
}

export class KartUI {
  paused = false;
  cupMode = false;
  stageIdx = 0;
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

  onPreviewChange: () => void = () => {};
  onStartRace: () => void = () => {};
  onNextCupStage: () => void = () => {};
  onRestartRace: () => void = () => {};
  onBackLobby: () => void = () => {};

  constructor(private world: RaceWorld) {
    document.body.classList.add('kart-mode');
    $('#ui').innerHTML = `
      <div class="k-root" data-phase="lobby">
        <section id="k-lobby">
          <div class="k-top">
            <nav class="games">
              <button data-g="main"></button>
              <button class="on" data-g="kart"></button>
            </nav>
            <nav class="langs" id="k-langs"></nav>
          </div>
          <header class="k-head">
            <h1><span></span><em></em></h1>
            <p class="k-sub"></p>
          </header>
          <div class="k-cards">
            <article id="kp0" class="k-card"></article>
            <article id="kp1" class="k-card"></article>
          </div>
          <div class="k-setup">
            <div class="k-modes" id="k-modes"></div>
            <div class="k-stages" id="k-stages"></div>
          </div>
          <div class="k-go-wrap">
            <button id="k-go" class="k-go"></button>
            <p class="k-tip" id="k-tip"></p>
          </div>
        </section>

        <section id="k-hud">
          <div class="k-split-line"></div>
          <div id="kh0" class="k-pane"></div>
          <div id="kh1" class="k-pane"></div>
          <div id="k-count"></div>
          <canvas id="k-mini" width="160" height="160"></canvas>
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

        <button id="k-fs" type="button" hidden>⛶</button>
      </div>
    `;

    this.miniCanvas = $('#k-mini') as HTMLCanvasElement;
    this.miniCtx = this.miniCanvas.getContext('2d')!;

    $('[data-g="main"]').onclick = () => goMainGame();
    $('#k-go').onclick = () => {
      if (!input.count) input.slots[0] = { type: 'keys', index: 0, half: 'all', id: 'keys' };
      this.onStartRace();
    };
    if (canFull()) {
      const fs = $('#k-fs');
      fs.hidden = false;
      fs.onclick = () => { toggleFull(); fs.blur(); };
    }

    this.renderLobby(true);
  }

  /** Build the 4 racer configs (1-2 humans + AI filling remaining family characters). */
  buildConfigs(): RacerConfig[] {
    const activeSlots = ([0, 1] as const).filter(i => !!input.slots[i]);
    if (!activeSlots.length) {
      input.slots[0] = { type: 'keys', index: 0, half: 'all', id: 'keys' };
      activeSlots.push(0);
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

    // Fill remaining family members as AI racers with distinct karts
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

  cycleDriver(slot: 0 | 1, delta: number) {
    const other = this.picks[slot ? 0 : 1].driverIdx;
    let next = (this.picks[slot].driverIdx + delta + DRIVERS.length) % DRIVERS.length;
    if (next === other) next = (next + delta + DRIVERS.length) % DRIVERS.length;
    this.picks[slot].driverIdx = next;
    audio.grab();
    audio.rec.say(DRIVERS[next].id, '', 'ola', 0.85, 0);
    this.renderLobby(true);
    this.onPreviewChange();
  }

  cycleKart(slot: 0 | 1, delta: number) {
    this.picks[slot].kartIdx = (this.picks[slot].kartIdx + delta + KARTS.length) % KARTS.length;
    audio.tock(0.7);
    this.renderLobby(true);
    this.onPreviewChange();
  }

  toggleAutoGas(slot: 0 | 1) {
    this.picks[slot].autoGas = !this.picks[slot].autoGas;
    const racer = this.world.racers.find(r => r.humanSlot === slot);
    if (racer) racer.autoGas = this.picks[slot].autoGas;
    audio.grab();
    this.renderLobby(true);
    if (this.paused) this.renderPause();
  }

  selectStage(idx: number) {
    this.stageIdx = ((idx % STAGES.length) + STAGES.length) % STAGES.length;
    audio.tock(0.7);
    this.renderLobby(true);
    this.onPreviewChange();
  }

  flashFinalLap(slot: 0 | 1) {
    this.finalBanner[slot] = 2.6;
  }

  setPhase(phase: RaceWorld['phase']) {
    const root = $('.k-root');
    root.dataset.phase = this.paused ? 'pause' : phase;
    if (phase === 'lobby') this.renderLobby(true);
    else if (phase === 'finish' || phase === 'podium') this.renderEnd();
    else if (phase === 'countdown' || phase === 'race') this.setupHudPanes();
  }

  setPaused(on: boolean) {
    this.paused = on;
    $('.k-root').dataset.phase = on ? 'pause' : this.world.phase;
    if (on) {
      this.pauseRow = 0;
      this.renderPause();
    }
  }

  private renderLobby(force = false) {
    const sig = [
      input.label(0), input.label(1), kartLang, this.cupMode, this.stageIdx,
      this.picks[0].driverIdx, this.picks[0].kartIdx, this.picks[0].autoGas,
      this.picks[1].driverIdx, this.picks[1].kartIdx, this.picks[1].autoGas
    ].join('|');
    if (!force && sig === this.lobbySig) return;
    this.lobbySig = sig;

    $('[data-g="main"]').textContent = kt('gameMain');
    $('[data-g="kart"]').textContent = kt('gameKart');
    $('#k-lobby h1 span').textContent = kt('title1');
    $('#k-lobby h1 em').textContent = kt('title2');
    document.title = `${kt('title1')} — ${kt('title2')}`;
    $('.k-sub').textContent = kt('sub');
    $('#k-go').textContent = kt('ready');
    $('#k-tip').textContent = input.count === 1 ? `${kt('aiNote')} · ${kt('side')}` : kt('side');

    $('#k-langs').innerHTML = KART_LANGS.map(l =>
      `<button data-l="${l}" class="${l === kartLang ? 'on' : ''}">${{ es: 'Español', pl: 'Polski', en: 'English' }[l]}</button>`
    ).join('');
    document.querySelectorAll<HTMLElement>('#k-langs button').forEach(b => {
      b.onclick = () => {
        setKartLang(b.dataset.l as typeof kartLang);
        this.renderLobby(true);
      };
    });

    // Player cards
    for (const slot of [0, 1] as const) {
      const card = $('#kp' + slot);
      const label = input.label(slot);
      const joined = !!label;
      const pick = this.picks[slot];
      const drv = DRIVERS[pick.driverIdx];
      const krt = KARTS[pick.kartIdx];
      const devName = label ? { keys1: 'WASD', keys2: '← ↑ ↓ →', joyL: 'Joy-Con L', joyR: 'Joy-Con R', joy: 'Joy-Con', pad: 'Gamepad' }[label] : '';
      const bar = (n: number) => `<i class="k-bar"><b style="width:${n * 20}%"></b></i>`;

      card.className = `k-card ${joined ? 'in' : ''}`;
      card.style.setProperty('--accent', drv.color);
      card.innerHTML = `
        <div class="k-card-top">
          <strong>${slot === 0 ? kt('p1') : kt('p2')}</strong>
          <small>${joined ? devName : kt('join')}</small>
        </div>
        <div class="k-row">
          <button class="k-arrow" data-act="d-prev" data-s="${slot}">◀</button>
          <div class="k-choice">
            <span class="k-lbl">${kt('driver')}</span>
            <b class="k-val" style="color:${drv.color}">${drv.name}</b>
          </div>
          <button class="k-arrow" data-act="d-next" data-s="${slot}">▶</button>
        </div>
        <div class="k-row">
          <button class="k-arrow" data-act="k-prev" data-s="${slot}">◀</button>
          <div class="k-choice">
            <span class="k-lbl">${kt('kart')} (${pick.kartIdx + 1}/${KARTS.length})</span>
            <b class="k-val">${krt.icon} ${kartName(krt)}</b>
          </div>
          <button class="k-arrow" data-act="k-next" data-s="${slot}">▶</button>
        </div>
        <div class="k-stats">
          <span>${kt('spd')} ${bar(krt.stats.speed)}</span>
          <span>${kt('trn')} ${bar(krt.stats.turn)}</span>
          <span>${kt('bst')} ${bar(krt.stats.boost)}</span>
        </div>
        <button class="k-auto ${pick.autoGas ? 'on' : ''}" data-act="auto" data-s="${slot}">
          ${kt('auto')}: <b>${pick.autoGas ? kt('on') : kt('off')}</b>
        </button>
      `;
    }

    document.querySelectorAll<HTMLElement>('#k-lobby [data-act]').forEach(b => {
      b.onclick = () => {
        const s = Number(b.dataset.s) as 0 | 1;
        const a = b.dataset.act;
        if (a === 'd-prev') this.cycleDriver(s, -1);
        else if (a === 'd-next') this.cycleDriver(s, 1);
        else if (a === 'k-prev') this.cycleKart(s, -1);
        else if (a === 'k-next') this.cycleKart(s, 1);
        else if (a === 'auto') this.toggleAutoGas(s);
      };
    });

    // Mode switcher (Single Race vs Grand Prix 6 stages)
    $('#k-modes').innerHTML = `
      <button class="${!this.cupMode ? 'on' : ''}" data-m="single">🏁 ${kt('single')}</button>
      <button class="${this.cupMode ? 'on' : ''}" data-m="cup">🏆 ${kt('cup')}</button>
    `;
    document.querySelectorAll<HTMLElement>('#k-modes button').forEach(b => {
      b.onclick = () => {
        this.cupMode = b.dataset.m === 'cup';
        audio.tock(0.7);
        this.renderLobby(true);
      };
    });

    // 6 Stage selector pills
    $('#k-stages').innerHTML = STAGES.map((st, i) => `
      <button class="k-stage ${i === this.stageIdx ? 'on' : ''}" data-st="${i}" style="--st:${st.color}">
        <span>${st.icon} ${stageName(st)}</span>
        <small>${stageSub(st)}</small>
      </button>
    `).join('');
    document.querySelectorAll<HTMLElement>('#k-stages button').forEach(b => {
      b.onclick = () => {
        this.cupMode = false;
        this.selectStage(Number(b.dataset.st));
      };
    });
  }

  private setupHudPanes() {
    const humans = this.world.racers.filter(r => r.humanSlot >= 0).sort((a, b) => a.humanSlot - b.humanSlot);
    const split = humans.length === 2;
    const hud = $('#k-hud');
    hud.classList.toggle('split', split);
    for (const i of [0, 1] as const) {
      const pane = $('#kh' + i);
      const r = humans[i];
      if (!r) { pane.innerHTML = ''; pane.hidden = true; continue; }
      pane.hidden = false;
      const lbl = input.label(r.humanSlot);
      const isKeys = lbl === 'keys1' || lbl === 'keys2';
      const kItem = lbl === 'keys1' ? 'H / T' : lbl === 'keys2' ? 'L / I' : '▲ / SL';
      const kHop = lbl === 'keys1' ? (r.autoGas ? 'G / Space' : 'T') : lbl === 'keys2' ? (r.autoGas ? 'K' : 'I') : (r.autoGas ? '▼' : '▶');
      const kGas = lbl === 'keys1' ? 'G / Space' : lbl === 'keys2' ? 'K' : '▼';
      const helpStr = r.autoGas
        ? `${isKeys ? (lbl === 'keys1' ? 'A/D' : '←/→') : '🕹️'} ${kt('steer')} · <b>${kItem}</b> ${kt('item')} · <b>${kHop}</b> ${kt('hop')}`
        : `<b>${kGas}</b> ${kt('gas')} · <b>${kItem}</b> ${kt('item')} · <b>${kHop}</b> ${kt('hop')}`;

      pane.innerHTML = `
        <div class="k-hud-top">
          <div class="k-pos" data-f="pos">1º</div>
          <div class="k-item-slot" data-f="item"><span></span><small></small></div>
          <div class="k-lap-box" style="--accent:${r.driver.color}">
            <strong>${r.driver.name}</strong>
            <span data-f="lap">${kt('lap')} 1/${LAPS}</span>
          </div>
        </div>
        <div class="k-center-msg" data-f="msg"></div>
        <div class="k-cream" data-f="cream"></div>
        <div class="k-hud-bot">
          <div class="k-speed"><span data-f="spd">0</span><small>km/h</small></div>
          <div class="k-drift-bar"><b data-f="drift"></b></div>
          <div class="k-ctrl-tip" data-f="tip">${helpStr}</div>
        </div>
      `;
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
  }

  private renderEnd() {
    const podium = this.world.phase === 'podium';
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
        if (x.hit.up) this.cycleDriver(slot, -1);
        else if (x.hit.down) this.cycleDriver(slot, 1);
        if (x.hit.left) this.cycleKart(slot, -1);
        else if (x.hit.right) this.cycleKart(slot, 1);
        if (x.hit.ola) this.toggleAutoGas(slot);
        if (x.hit.throw) this.selectStage(this.stageIdx + 1);
        if (x.hit.grab) { this.onStartRace(); return; }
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

    // Active race / countdown: pause on menu press
    if (c.some(x => x.hit.menu)) {
      this.setPaused(true);
      return;
    }

    this.updateRaceHud(dt);
  }

  private updateRaceHud(dt: number) {
    // Countdown text
    const cnt = $('#k-count');
    if (this.world.phase === 'countdown') {
      const n = Math.ceil(this.world.countdown);
      cnt.textContent = n > 0 ? String(n) : kt('go');
      cnt.classList.add('show');
    } else if (this.world.raceTime < 0.9) {
      cnt.textContent = kt('go');
      cnt.classList.add('show');
    } else {
      cnt.classList.remove('show');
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
      const creamEl = pane.querySelector<HTMLElement>('[data-f="cream"]');
      const tipEl = pane.querySelector<HTMLElement>('[data-f="tip"]');

      if (posEl) {
        posEl.textContent = ORDINAL(r.place);
        posEl.dataset.p = String(r.place);
      }
      if (lapEl) lapEl.textContent = `${kt('lap')} ${Math.min(LAPS, r.lap)}/${LAPS}`;
      if (itemEl) {
        const iconSpan = itemEl.querySelector('span')!;
        const nameSmall = itemEl.querySelector('small')!;
        if (r.roulette > 0) {
          iconSpan.textContent = r.rouletteIcon;
          nameSmall.textContent = '...';
          itemEl.classList.add('active', 'spin');
        } else if (r.item) {
          iconSpan.textContent = ITEM_ICON[r.item];
          nameSmall.textContent = kt(`item_${r.item}` as KartKey);
          itemEl.classList.add('active');
          itemEl.classList.remove('spin');
        } else {
          iconSpan.textContent = '';
          nameSmall.textContent = '';
          itemEl.classList.remove('active', 'spin');
        }
      }
      if (spdEl) spdEl.textContent = String(Math.max(0, Math.round(r.speed * 3.2)));
      if (driftEl) {
        const pct = Math.min(100, Math.round((r.driftCharge / 1.25) * 100));
        driftEl.style.width = `${pct}%`;
        driftEl.style.background = r.driftCharge > 1.15 ? '#ff922b' : r.driftCharge > 0.55 ? '#3bc9db' : '#fffaf0';
      }
      if (creamEl) creamEl.style.opacity = r.creamTime > 0 ? String(Math.min(1, r.creamTime * 0.65)) : '0';
      if (tipEl) tipEl.style.opacity = this.world.raceTime < 12 ? '1' : '0.35';

      if (this.finalBanner[idx] > 0) this.finalBanner[idx] = Math.max(0, this.finalBanner[idx] - dt);
      if (msgEl) {
        if (r.finished) { msgEl.textContent = `${MEDALS[r.place - 1]} ${kt('finish')}`; msgEl.classList.add('show'); }
        else if (r.wrongWay) { msgEl.textContent = `↺ ${kt('wrong')}`; msgEl.classList.add('show'); }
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

    // Background disc
    ctx.fillStyle = 'rgba(28, 32, 46, 0.56)';
    ctx.beginPath();
    ctx.roundRect(4, 4, W - 8, H - 8, 22);
    ctx.fill();

    // Track loop outline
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

    // Start line dot
    const s0 = samples[0].p;
    ctx.fillStyle = '#fffaf0';
    ctx.fillRect(s0.x * scale + ox - 4, s0.z * scale + oz - 4, 8, 8);

    // Racer dots (humans larger with white border)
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
