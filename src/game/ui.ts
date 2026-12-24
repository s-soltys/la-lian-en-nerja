import { LANGS, lang, setLang, t, type Key } from '../core/i18n';
import { input } from '../core/input';
import { audio } from '../core/audio';
import { AREAS, TASKS, type TaskId, type Tasks } from './tasks';

const $ = (s: string) => document.querySelector(s) as HTMLElement;
const NAMES = ['Gaia', 'Elian'];
/** Four face buttons as they sit under a child's thumb, with one lit. */
const dot = (i: 'up' | 'left' | 'right' | 'down') => `<i class="dots ${i}"><b></b><b></b><b></b><b></b></i>`;
const WHERE = { ola: 'up', grab: 'left', throw: 'right', jump: 'down' } as const;
const KEYCAPS = [{ ola: 'H', grab: 'F', throw: 'T', jump: 'G', move: 'WASD' }, { ola: 'L', grab: 'J', throw: 'I', jump: 'K', move: '← ↑ ↓ →' }];
export class UI {
  state: 'load' | 'title' | 'play' | 'pause' = 'load'; private row = 0; onStart = () => {}; onResume = () => {}; onRestart = () => {}; private queue: TaskId[] = []; private showing = false;
  constructor(private tasks: Tasks) {
    $('#ui').innerHTML = `<div id="flash"></div><div id="tab"></div><div id="wave" title="¡¡HOLA!!"><b>🌊</b></div><div id="note"></div><div id="banner"></div><div id="hints"></div>
      <section id="title"><h1><span></span><em></em></h1><p class="sub"></p><div class="cards"><article id="c0" class="card gaia"></article><article id="c1" class="card elian"></article></div><button id="go"></button><p class="tip"></p><nav class="langs"></nav></section>
      <section id="pause"><div class="paper"><h2></h2><ol></ol></div><div class="menu"></div></section>`;
    $('#go').onclick = () => { if (!input.count) input.slots[0] = { type: 'keys', index: 0, half: 'all', id: 'keys' }; this.onStart(); };
    tasks.onDone = id => { this.queue.push(id); this.next(); this.tab(); }; tasks.onCount = () => this.tab(true); this.words();
  }
  words() {
    $('h1 span').textContent = t('title1'); $('h1 em').textContent = t('title2'); document.title = `${t('title1')} ${t('title2')}`; $('.sub').textContent = t('subtitle'); $('.tip').textContent = t('side');
    $('.langs').innerHTML = LANGS.map(l => `<button data-l="${l}" class="${l === lang ? 'on' : ''}">${{ es: 'Español', pl: 'Polski', en: 'English' }[l]}</button>`).join('');
    document.querySelectorAll<HTMLElement>('.langs button').forEach(b => (b.onclick = () => { setLang(b.dataset.l as typeof lang); this.words(); this.paper(); }));
    this.cards(); this.tab();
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
    const items: [string, () => void][] = [[t('resume'), () => this.onResume()], [`${t('sound')} ${audio.muted ? '🔇' : '🔊'}`, () => { audio.toggleMute(); this.paper(); }], [{ es: 'Español', pl: 'Polski', en: 'English' }[lang], () => { setLang(LANGS[(LANGS.indexOf(lang) + 1) % 3]); this.words(); this.paper(); }], [t('restart'), () => this.onRestart()]];
    $('.menu').innerHTML = items.map(([l], i) => `<button class="${i === this.row ? 'on' : ''}">${l}</button>`).join('') + [0, 1].map(i => this.help(i, true)).join('');
    document.querySelectorAll<HTMLElement>('.menu button').forEach((b, i) => (b.onclick = () => { this.row = i; items[i][1](); })); this.pick = items.map(x => x[1]);
  }
  private pick: (() => void)[] = [];
  private next() {
    if (this.showing || !this.queue.length) return; this.showing = true; const id = this.queue.shift()!, n = $('#note'); n.innerHTML = this.line(id).replace('class="tx done"', 'class="tx"'); n.classList.add('show');
    setTimeout(() => n.querySelector('.tx')?.classList.add('done'), 550); setTimeout(() => n.classList.remove('show'), 3000); setTimeout(() => { this.showing = false; this.next(); }, 3400);
  }
  banner(text: string, sub: string, ms = 6000) { $('#banner').innerHTML = `<b>${text}</b><span>${sub}</span>`; $('#banner').classList.add('show'); setTimeout(() => $('#banner').classList.remove('show'), ms); }
  set(s: UI['state']) { this.state = s; document.body.dataset.state = s; this.seen = ''; if (s === 'pause') { this.row = 0; this.paper(); } this.cards(); this.hints(); }
  /** The wave fills up again after a mega shout. */
  wave(full: number, two: boolean) { const w = $('#wave'); w.classList.toggle('on', two); w.style.setProperty('--full', `${Math.round(full * 100)}%`); if (full >= 1 !== w.classList.contains('ready')) w.classList.toggle('ready', full >= 1); }
  /** Menus answer to either child. */
  update() {
    this.cards(); const c = input.state;
    if (this.state === 'title') {
      if (c.some((x, i) => input.slots[i] && x.hit.grab)) { this.onStart(); return; }
      if (c.some(x => x.hit.throw)) { input.swap(); this.seen = ''; }
      const d = c.some(x => x.hit.down) ? 1 : c.some(x => x.hit.up) ? 2 : 0; if (d) { setLang(LANGS[(LANGS.indexOf(lang) + d) % 3]); this.words(); }
    } else if (this.state === 'pause') {
      const d = c.some(x => x.hit.down) ? 1 : c.some(x => x.hit.up) ? 3 : 0; if (d) { this.row = (this.row + d) % 4; this.paper(); }
      if (c.some(x => x.hit.menu)) this.onResume(); else if (c.some(x => x.hit.grab || x.hit.jump)) this.pick[this.row]?.();
    }
  }
}
