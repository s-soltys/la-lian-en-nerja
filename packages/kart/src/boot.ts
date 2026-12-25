import './kart.css';
import { audio } from '@kids/core/audio';
import { input } from '@kids/core/input';
import { loadKartAssets } from './assets';
import { kartLang, kt } from './i18n';
import { RaceWorld } from './race';
import { DRIVERS } from './roster';
import { KartSound } from './sound';
import { STAGES } from './tracks';
import { KartUI } from './ui';
import { KartView } from './view';

const STEP = 1 / 60;

/**
 * Lazy-loaded entry point for Super Kart mode (`/kart/`).
 * Shares core input/audio/look and baked .pakz assets without touching the main adventure game.
 */
export async function bootKart() {
  document.documentElement.lang = kartLang;
  audio.rec.configure(kartLang === 'pl' ? 'voz-pl' : 'voz');
  const loadEl = document.querySelector<HTMLElement>('#loading')!;
  if (loadEl.firstChild) loadEl.firstChild.textContent = '🏎️';
  const bar = document.querySelector<HTMLElement>('#loading i')!;
  document.querySelector('#loading span')!.textContent = kt('loading');

  await Promise.all([
    loadKartAssets(n => { bar.style.width = `${Math.round(n * 100)}%`; }),
    audio.rec.index(),
    document.fonts.load('800 40px "Baloo 2"', 'Super Kart!'),
    document.fonts.load('24px "Patrick Hand"', 'Aąñ')
  ]);
  audio.warm();

  const kartSound = new KartSound();
  const world = new RaceWorld(0);
  world.sound = kartSound;
  const view = new KartView(document.querySelector('canvas')!, world);
  const ui = new KartUI(world);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !ui.paused && (world.phase === 'race' || world.phase === 'countdown')) {
      ui.setPaused(true);
    }
  });

  const wake = () => audio.start();
  addEventListener('keydown', wake);
  addEventListener('pointerdown', wake);

  input.onJoin = slot => {
    wake();
    if (slot === 1) ui.enableTwoPlayers();
    const drv = DRIVERS[ui.picks[slot as 0 | 1]?.driverIdx ?? slot];
    if (drv) audio.rec.say(drv.id, '', 'ola', 0.9, 0);
  };

  const syncViewMeta = () => {
    view.lobbyStep = ui.step;
    view.showroomPlayers = ui.showTwoPlayers ? 2 : 1;
    world.smartSteer = ui.smartSteer;
  };

  const refreshPreview = () => {
    syncViewMeta();
    if (world.phase !== 'lobby') return;
    world.loadStage(ui.stageIdx, ui.buildPreviewConfigs(), false);
    view.snap();
    if ((ui.step === 'driver' || ui.step === 'kart') && world.racers[0]) {
      const p = world.racers[0];
      world.burstConfetti(p.x, p.y + 1.6, p.z, 10);
    }
  };

  const startRace = (stageIdx: number) => {
    wake();
    world.smartSteer = ui.smartSteer;
    ui.resetHudTimers();
    world.loadStage(stageIdx, ui.buildConfigs(), true);
    view.snap();
    ui.setPaused(false);
    ui.setPhase('countdown');
  };

  ui.onPreviewChange = refreshPreview;
  ui.onStepChange = () => syncViewMeta();

  ui.onStartRace = () => {
    world.cupMode = ui.cupMode;
    world.cupStage = 0;
    world.cupScores = [0, 0, 0, 0];
    startRace(ui.cupMode ? 0 : ui.stageIdx);
  };

  ui.onNextCupStage = () => {
    if (world.cupStage + 1 < STAGES.length) {
      world.cupStage++;
      startRace(world.cupStage);
    } else {
      world.setupPodium();
      view.snap();
      ui.setPhase('podium');
    }
  };

  ui.onRestartRace = () => {
    if (world.phase === 'podium') {
      world.cupStage = 0;
      world.cupScores = [0, 0, 0, 0];
      startRace(0);
    } else {
      startRace(world.stageIdx);
    }
  };

  ui.onBackLobby = () => {
    audio.raceMusic(null);
    world.phase = 'lobby';
    ui.setPhase('lobby');
    refreshPreview();
  };

  world.onFinishRace = () => {
    ui.setPhase('finish');
  };

  world.onFinalLap = slot => {
    ui.flashFinalLap(slot);
    ui.showCallout(slot, 'finalLap');
  };

  world.onCallout = (slot, key) => {
    ui.showCallout(slot, key);
  };

  world.onBoostPunch = (slot, strength) => {
    view.punch(slot, strength);
  };

  world.onOvertake = slot => {
    ui.popRank(slot);
  };

  // Initial 3D lobby hero showroom
  refreshPreview();
  ui.setPhase('lobby');

  const held: Record<string, boolean>[] = [{}, {}];
  const pickHits = (i: 0 | 1) => Object.fromEntries(Object.entries(input.state[i].hit).filter(([, v]) => v));
  const rawUpdate = input.update.bind(input);
  input.update = join => {
    rawUpdate(join);
    for (const i of [0, 1] as const) {
      Object.assign(input.state[i].hit, held[i]);
      held[i] = {};
    }
  };

  let last = performance.now(), acc = 0, prevArrowUp = false;
  const loop = (now: number) => {
    requestAnimationFrame(loop);
    const dt = Math.max(0, Math.min(0.1, (now - last) / 1000));
    last = now;

    const allowJoin = !ui.paused && world.phase === 'lobby';
    input.update(allowJoin);
    // Allow 1P keyboard players to steer seamlessly with either A/D or Arrow keys without spawning a ghost P2!
    if (!ui.paused && (world.phase === 'race' || world.phase === 'countdown') && !ui.showTwoPlayers && input.slots[0]?.type === 'keys' && !input.slots[1]) {
      const c0 = input.state[0];
      const arrowX = (input.down.has('ArrowRight') ? 1 : 0) - (input.down.has('ArrowLeft') ? 1 : 0);
      if (arrowX !== 0 && c0.x === 0) c0.x = arrowX;
      if (input.down.has('ArrowDown')) c0.grab = true;
      const arrowUp = input.down.has('ArrowUp');
      if (arrowUp) {
        c0.ola = true;
        if (!prevArrowUp) c0.hit.ola = true;
      }
      prevArrowUp = arrowUp;
    } else {
      prevArrowUp = input.down.has('ArrowUp');
    }
    // Merge coarse-pointer touch controls cleanly into 1P during countdown/race (never interferes with Joy-Cons or 2P split screen!)
    const touch = ui.consumeTouch();
    if (!ui.paused && (world.phase === 'race' || world.phase === 'countdown') && !ui.showTwoPlayers && !input.slots[1]) {
      const c0 = input.state[0];
      const autoGas = ui.picks[0]?.autoGas ?? true;
      if (touch.steer !== 0) c0.x = touch.steer;
      if (touch.pedal) {
        if (autoGas) c0.grab = true;
        else c0.jump = true;
      }
      if (touch.hop) {
        if (autoGas) c0.jump = true;
        else c0.throw = true;
      }
      if (touch.hopHit) {
        if (autoGas) c0.hit.jump = true;
        else c0.hit.throw = true;
      }
      if (touch.itemHit) {
        c0.ola = true;
        c0.hit.ola = true;
      }
    }
    if (!audio.awake && input.state.some(c => c.hit.grab || c.hit.ola || c.hit.jump)) wake();

    const wasPaused = ui.paused;
    const wasPhase = world.phase;
    ui.update(dt);
    syncViewMeta();

    if (ui.paused || wasPaused || world.phase !== wasPhase || world.phase === 'lobby' || world.phase === 'finish' || world.phase === 'podium') {
      for (const c of input.state) {
        for (const k in c.hit) c.hit[k as keyof typeof c.hit] = false;
      }
    }

    if (!ui.paused) {
      acc = Math.min(acc + dt, STEP * 5);
      let first = true;
      while (acc >= STEP) {
        world.fixed(input.state);
        acc -= STEP;
        if (first) {
          first = false;
          for (const c of input.state) {
            for (const k in c.hit) c.hit[k as keyof typeof c.hit] = false;
          }
        }
      }
      if (first) {
        for (const i of [0, 1] as const) held[i] = { ...held[i], ...pickHits(i) };
      }
      world.interpolate(acc / STEP);
      world.frame(dt);
    }

    kartSound.update(dt, world, ui.paused);
    view.render(ui.paused ? 0 : dt);
  };

  requestAnimationFrame(loop);
  Object.assign(window, { kart: { world, view, ui, input, audio, kartSound, STAGES, DRIVERS } });
  document.body.classList.add('ready');
  // Fully remove loading curtain after fade so it never ghosts over the 3D showroom
  setTimeout(() => { loadEl.style.display = 'none'; }, 420);
}
