import { goHub } from '@kids/core/paths';
import { LANGS, lang, setLang, t, type Key } from '../core/i18n';
import { LEVEL, POL, goLevel, type Level } from '../core/level';
import { input } from '../core/input';
import { audio } from '../core/audio';
import { AREAS, TASKS, type TaskId, type Tasks } from './tasks';

const $ = (s: string) => document.querySelector(s) as HTMLElement;
const NAMES = ['Gaia', 'Elian'];
const PLACES: [Level, string][] = [['nerja', '🌊 Nerja'], ['zabawki', `🧸 ${POL ? 'Zabawki' : 'Juguetes'}`], ['pila', '⛄ Piła']];
/** Four face buttons as they sit under a child's thumb, with one lit. */
const dot = (i: 'up' | 'left' | 'right' | 'down') => `<i class="dots ${i}"><b></b><b></b><b></b><b></b></i>`;
const WHERE = { ola: 'up', grab: 'left', throw: 'right', jump: 'down' } as const;
const KEYCAPS = [{ ola: 'H', grab: 'F', throw: 'T', jump: 'G', move: 'WASD' }, { ola: 'L', grab: 'J', throw: 'I', jump: 'K', move: '← ↑ ↓ →' }];
type FullDoc = Document & { webkitFullscreenEnabled?: boolean; webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => Promise<void> | void };
type FullEl = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
const canFull = () => { const d = document as FullDoc; return !!(d.fullscreenEnabled || d.webkitFullscreenEnabled); };
const isFull = () => { const d = document as FullDoc; return !!(d.fullscreenElement || d.webkitFullscreenElement); };
const toggleFull = () => {
  const d = document as FullDoc, e = document.documentElement as FullEl;
  try { Promise.resolve(isFull() ? (d.exitFullscreen ? d.exitFullscreen() : d.webkitExitFullscreen?.()) : (e.requestFullscreen ? e.requestFullscreen() : e.webkitRequestFullscreen?.())).catch(() => {}); } catch { /* unsupported */ }
};
const FS_ICON = [
  '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>',
  '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4v5H4M15 4v5h5M15 20v-5h5M9 20v-5H4"/></svg>'
];
export class UI {
  state: 'load' | 'title' | 'play' | 'pause' = 'load'; private row = 0; onStart = () => {}; onResume = () => {}; onRestart = () => {}; /** Lets the menu turn day into night. */ night: { day: boolean; skip(): void } | null = null; private queue: TaskId[] = []; private showing = false;
  constructor(private tasks: Tasks) {
    $('#ui').innerHTML = `<div id="flash"></div><div id="tab"></div><div id="note"></div><div id="banner"></div><div id="hints"></div>
      <section id="title"><nav class="games"><button data-g="hub"></button><button class="on" data-g="main"></button></nav><h1><span></span><em></em></h1><p class="sub"></p><div class="cards"><article id="c0" class="card gaia"></article><article id="c1" class="card elian"></article></div><button id="go"></button><p class="tip"></p><nav class="levels"></nav><nav class="langs"></nav></section>
      <section id="pause"><div class="paper"><h2></h2><ol></ol></div><div class="menu"></div></section><button id="fs" type="button" hidden></button>`;
    $('#go').onclick = () => { if (!input.count) input.slots[0] = { type: 'keys', index: 0, half: 'all', id: 'keys' }; this.onStart(); };
    $('[data-g="hub"]').onclick = () => goHub();
    if (canFull()) { $('#fs').hidden = false; $('#fs').onclick = () => { toggleFull(); $('#fs').blur(); }; }
    for (const ev of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(ev, () => { this.fsIcon(); if (this.state === 'pause') this.paper(); });
    tasks.onDone = id => { this.queue.push(id); this.next(); this.tab(); }; tasks.onCount = () => this.tab(true); this.words();
  }
  private fsIcon() { const b = $('#fs'), full = isFull(); b.innerHTML = FS_ICON[full ? 1 : 0]; b.title = b.ariaLabel = t('full'); }
  words() {
    $('h1 span').textContent = t('title1'); $('h1 em').textContent = t('title2'); document.title = `${t('title1')} ${t('title2')}`; $('.sub').textContent = t('subtitle'); $('.tip').textContent = t('side');
    $('[data-g="hub"]').textContent = { es: '🎮 Juegos', pl: '🎮 Gry', en: '🎮 All Games' }[lang];
    $('[data-g="main"]').textContent = { es: '🏡 Aventura', pl: '🏡 Przygoda', en: '🏡 Adventure' }[lang];
    $('.langs').innerHTML = (LANGS.length < 2 ? [] : LANGS).map(l => `<button data-l="${l}" class="${l === lang ? 'on' : ''}">${{ es: 'Español', pl: 'Polski', en: 'English' }[l]}</button>`).join('');
    document.querySelectorAll<HTMLElement>('.langs button').forEach(b => (b.onclick = () => { setLang(b.dataset.l as typeof lang); this.words(); this.paper(); }));
    $('.levels').innerHTML = PLACES.map(([l, n]) => `<button data-v="${l}" class="${l === LEVEL ? 'on' : ''}">${n}</button>`).join(''); document.querySelectorAll<HTMLElement>('.levels button').forEach(b => (b.onclick = () => goLevel(b.dataset.v as Level)));
    this.fsIcon(); this.cards(); this.tab();
  }
  private help(i: number, small = false) {
    const k = input.label(i), acts = ['grab', 'throw', 'ola', 'jump'] as const; if (!k) return '';
    const cap = (a: (typeof acts)[number]) => (k === 'keys1' || k === 'keys2' ? `<kbd>${KEYCAPS[k === 'keys1' ? 0 : 1][a]}</kbd>` : dot(WHERE[a]));
    return `<ul class="help ${small ? 'small' : ''}">${acts.map(a => `<li>${cap(a)}<span>${t(a)}</span></li>`).join('')}</ul>`;
  }
  private seen = '';
  cards() {
    const sig = [0, 1].map(i => input.label(i)).join() + lang + this.state; if (sig === this.seen) return; this.seen = sig;
    for (const i of [0, 1]) { const k = input.label(i); $('#c' + i).className = `card ${i ? 'elian' : 'gaia'} ${k ? 'in' : ''}`; $('#c' + i).innerHTML = `<h3>${NAMES[i]}</h3>${k ? `<small>${{ keys1: 'WASD', keys2: '← ↑ ↓ →', joyL: 'Joy-Con L', joyR: 'Joy-Con R', joy: 'Joy-Con', pad: 'Gamepad' }[k]}</small>${this.help(i)}` : `<p>${t('join')}</p>`}`; }
    $('#go').textContent = t('start'); $('.tip').textContent = input.count === 2 ? t('startHint') : input.count ? t('soloHint') : t('side'); this.hints();
  }
  hints() { $('#hints').innerHTML = this.state === 'play' ? [0, 1].map(i => (input.label(i) ? `<div class="${i ? 'elian' : 'gaia'}"><strong>${NAMES[i]}</strong>${this.help(i, true)}</div>` : '')).join('') : ''; }
  flashHints(on: boolean) { this.seen = ''; this.cards(); $('#hints').classList.toggle('show', on); }
  tab(bump = false) { $('#tab').textContent = `🎁 ${this.tasks.got.size}/${TASKS.length}`; if (bump) { $('#tab').classList.remove('bump'); void $('#tab').offsetWidth; $('#tab').classList.add('bump'); } }
  private line(id: TaskId) { const k = TASKS.find(x => x.id === id)!, done = this.tasks.got.has(id), n = k.total && !done ? ` <small>${this.tasks.count[id] ?? 0}/${k.total}</small>` : ''; return `<span class="ic">${k.icon}</span><span class="tx ${done ? 'done' : ''}">${t(k.key as Key)}${n}</span>`; }
  paper() {
    $('#pause h2').textContent = t('todo'); $('#pause ol').innerHTML = AREAS.map(a => `<li class="area"><h3>${t(a.key)}</h3><ul>${a.list.map(k => `<li>${this.line(k.id)}</li>`).join('')}</ul></li>`).join('');
    const items: [string, () => void][] = [[t('resume'), () => this.onResume()], [`${t('sound')} ${audio.muted ? '🔇' : '🔊'}`, () => { audio.toggleMute(); this.paper(); }], ...(canFull() ? [[`${t('full')} ${isFull() ? '✓' : '⛶'}`, () => toggleFull()] as [string, () => void]] : []), ...(LANGS.length > 1 ? [[{ es: 'Español', pl: 'Polski', en: 'English' }[lang], () => { setLang(LANGS[(LANGS.indexOf(lang) + 1) % 3]); this.words(); this.paper(); }] as [string, () => void]] : []), ...(this.night ? [[t(this.night.day ? 'night' : 'dawn'), () => { this.night!.skip(); this.onResume(); }] as [string, () => void]] : []), ...PLACES.filter(p => p[0] !== LEVEL).map(p => [`→ ${p[1]}`, () => goLevel(p[0])] as [string, () => void]), [{ es: '🎮 Todos los juegos', pl: '🎮 Wszystkie gry', en: '🎮 All games' }[lang], () => goHub()], [t('restart'), () => this.onRestart()]];
    $('.menu').innerHTML = items.map(([l], i) => `<button class="${i === this.row ? 'on' : ''}">${l}</button>`).join('') + [0, 1].map(i => this.help(i, true)).join('');
    document.querySelectorAll<HTMLElement>('.menu button').forEach((b, i) => (b.onclick = () => { this.row = i; items[i][1](); })); this.pick = items.map(x => x[1]);
  }
  private pick: (() => void)[] = []; private leaning = 0; private leanAt = 0;
  private next() {
    if (this.showing || !this.queue.length) return; this.showing = true; const id = this.queue.shift()!, n = $('#note'); n.innerHTML = this.line(id).replace('class="tx done"', 'class="tx"'); n.classList.add('show');
    setTimeout(() => n.querySelector('.tx')?.classList.add('done'), 550); setTimeout(() => n.classList.remove('show'), 3000); setTimeout(() => { this.showing = false; this.next(); }, 3400);
  }
  banner(text: string, sub: string, ms = 6000) { $('#banner').innerHTML = `<b>${text}</b><span>${sub}</span>`; $('#banner').classList.add('show'); setTimeout(() => $('#banner').classList.remove('show'), ms); }
  set(s: UI['state']) { this.state = s; document.body.dataset.state = s; this.seen = ''; if (s === 'pause') { this.row = 0; this.paper(); } this.cards(); this.hints(); }
  /** Menus answer to either child. */
  update() {
    this.cards(); const c = input.state;
    if (this.state === 'title') {
      if (c.some((x, i) => input.slots[i] && x.hit.grab)) { this.onStart(); return; }
      if (c.some(x => x.hit.throw)) { input.swap(); this.seen = ''; }
      const d = c.some(x => x.hit.down) ? 1 : c.some(x => x.hit.up) ? 2 : 0; if (d) { setLang(LANGS[(LANGS.indexOf(lang) + d) % LANGS.length]); this.words(); }
      // Hold the stick sideways to travel; a nudge is not enough.
      const lean = c.find((x, i) => input.slots[i] && Math.abs(x.x) > 0.75)?.x ?? 0, side = Math.sign(lean), now = performance.now(); if (side !== this.leaning) { this.leaning = side; this.leanAt = now; } if (side && now - this.leanAt > 700) { const n = PLACES.findIndex(p => p[0] === LEVEL) + side; if (n >= 0 && n < PLACES.length) goLevel(PLACES[n][0]); }
    } else if (this.state === 'pause') {
      const n = this.pick.length || 1, d = c.some(x => x.hit.down) ? 1 : c.some(x => x.hit.up) ? n - 1 : 0; if (d) { this.row = (this.row + d) % n; this.paper(); }
      if (c.some(x => x.hit.menu)) this.onResume(); else if (c.some(x => x.hit.grab || x.hit.jump)) this.pick[this.row]?.();
    }
  }
}
