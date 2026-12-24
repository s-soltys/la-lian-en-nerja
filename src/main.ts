import '@fontsource/baloo-2/latin-800.css';
import '@fontsource/baloo-2/latin-ext-800.css';
import '@fontsource/patrick-hand/latin-400.css';
import '@fontsource/patrick-hand/latin-ext-400.css';
import './style.css';
import * as THREE from 'three';
import { POL, TRIP, tr } from './core/level';
import { Travel, curtain } from './game/podroz';
import { audio } from './core/audio';
import { t } from './core/i18n';
import { input } from './core/input';
import { STEP, floorAt, initPhysics } from './core/physics';
import { Game, START } from './game/game';
import { fx } from './game/fx';
import { loadAssets } from './world/assets';
import { DEFS, type PropId } from './world/props';
import { UI } from './game/ui';
import { STATION, STATUE } from './world/map';
import { findPath, walkable } from './world/nav';
import { heightAt } from './world/terrain';
import { View } from './game/view';

async function boot() {
  if (TRIP) curtain({ pociag: '🚂💨', nerja: '🌊', pila: '⛄', zabawki: '🧸' }[TRIP.to], true);
  if (POL) { document.documentElement.lang = 'pl'; document.querySelector('#loading')!.firstChild!.textContent = 'Hej!'; }
  const bar = document.querySelector<HTMLElement>('#loading i')!; document.querySelector('#loading span')!.textContent = t('loading');
  await Promise.all([loadAssets(n => (bar.style.width = `${Math.round(n * 100)}%`)), initPhysics(), audio.rec.index(), document.fonts.load('800 40px "Baloo 2"', '¡HOLA!'), document.fonts.load('24px "Patrick Hand"', 'Aąñ')]);
  const scene = new THREE.Scene(), view = new View(document.querySelector('canvas')!, scene), game = new Game(scene), ui = new UI(game.tasks); ui.night = game.night;
  audio.warm();
  const wake = () => audio.start(); addEventListener('keydown', wake); addEventListener('pointerdown', wake);
  // Browsers do not count a gamepad press as permission for sound, so also try when a pad is used.
  input.onJoin = i => { wake(); if (ui.state === 'title') audio.ola(i); if (ui.state === 'play') enter(i); };
  const enter = (i: number) => {
    const p = game.players[i as 0 | 1], o = game.players[i ? 0 : 1]; if (p.active) return;
    p.setActive(true); if (o.active) p.teleport(o.pos.x + 0.9, o.pos.y + 0.4, o.pos.z + 0.4); else { const [x, z] = START[i]; p.teleport(x, Math.max(heightAt(x, z), floorAt(x, z, heightAt(x, z))) + 0.1, z); } ui.flashHints(true); hintsUntil = game.time + 14;
  };
  let hintsUntil = 0;
  ui.onStart = () => { wake(); ui.set('play'); view.cut(); for (const i of [0, 1]) if (input.slots[i]) enter(i); };
  ui.onResume = () => ui.set('play'); ui.onRestart = () => { game.tasks.reset(); location.reload(); };
  game.onParty = () => ui.banner(t('fiesta'), t('fiestaGo'), 9000);
  ui.set('title');
  // Coming from another world, the children simply carry on.
  if (TRIP) {
    TRIP.slots.forEach((s, i) => { if (TRIP!.kids[i]) input.slots[i] = s as (typeof input.slots)[0]; }); if (!input.count) input.slots[0] = { type: 'keys', index: 0, half: 'all', id: 'keys' };
    ui.set('play'); for (const i of [0, 1]) if (input.slots[i]) { enter(i); const at = Travel.landing(i), p = game.players[i as 0 | 1]; if (at) p.teleport(...at); const h = TRIP.hats?.[i]; if (h && h in DEFS) { const o = game.village.add(h as PropId, p.pos.x, p.pos.z, { y: p.pos.y + 1, temp: true }); o.take(p); if (o.def.kind === 'hat') { o.worn = true; p.hat = o; } } } view.cut(); hintsUntil = 0; ui.flashHints(false); setTimeout(() => game.travel.arrive(), 250);
  }
  let last = performance.now(), acc = 0;
  const loop = (now: number) => {
    requestAnimationFrame(loop); const dt = Math.max(0, Math.min(0.1, (now - last) / 1000)); last = now;
    input.update(ui.state !== 'pause'); const was = ui.state; ui.update();
    // A press that used a menu must not also do something in the village.
    if (!audio.awake && input.state.some(c => c.hit.grab || c.hit.ola || c.hit.jump)) wake();
    // Menus read each press once: on a fast screen it would otherwise still be there on the next frame.
    if (ui.state !== was || was !== 'play') for (const c of input.state) for (const k in c.hit) c.hit[k as keyof typeof c.hit] = false;
    if (ui.state === 'play' && input.state.some(c => c.hit.menu)) ui.set('pause');
    if (ui.state !== 'pause') {
      acc = Math.min(acc + dt, STEP * 5); let first = true;
      while (acc >= STEP) { game.fixed(); acc -= STEP; if (first) { first = false; for (const c of input.state) for (const k in c.hit) c.hit[k as keyof typeof c.hit] = false; } }
      if (first) for (const i of [0, 1] as const) held[i] = { ...held[i], ...pickHits(i) }; // no physics step this frame: keep the press for the next one
    }
    game.playing = ui.state !== 'title'; game.focus.copy(view.focus); game.frame(ui.state === 'pause' ? 0 : dt, acc / STEP); view.render(game, dt, ui.state === 'title');
    if (hintsUntil && game.time > hintsUntil) { hintsUntil = 0; ui.flashHints(false); }
  };
  const held: Record<string, boolean>[] = [{}, {}];
  const pickHits = (i: 0 | 1) => Object.fromEntries(Object.entries(input.state[i].hit).filter(([, v]) => v));
  const update = input.update.bind(input); input.update = join => { update(join); for (const i of [0, 1] as const) { Object.assign(input.state[i].hit, held[i]); held[i] = {}; } };
  requestAnimationFrame(loop); Object.assign(window, { ola: { game, view, ui, input, audio, fx, THREE, tr, spots: { STATUE, STATION }, findPath, walkable, floorAt: (x: number, z: number) => floorAt(x, z, heightAt(x, z)) } }); document.body.classList.add('ready');
}
boot().catch(e => { console.error(e); document.querySelector('#loading span')!.textContent = 'Uy… ' + (e?.message ?? e); });
