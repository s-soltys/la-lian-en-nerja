import type * as THREE from 'three';
import { audio } from '../core/audio';
import type { Key } from '../core/i18n';
import type { Prop } from '../world/props';
import { fx } from './fx';
import { BERLIN, LEVEL, PL, TOY, TRAIN, ZOMBIE } from '../core/level';

export type TaskId = 'soak' | 'ring' | 'melon' | 'alarm' | 'lap' | 'train' | 'hat' | 'goal' | 'hoop' | 'cans' | 'fetch' | 'picnic' | 'bell' | 'dress' | 'baby' | 'tray' | 'chair' | 'foam' | 'tree' | 'king' | 'cannon' | 'piano' | 'dolphin' | 'grump' | 'fisher' | 'dance' | 'all' | 'slip' | 'kind' | 'mega' | 'radio' | 'mess' | 'whoopee' | 'geyser' | 'pinata' | 'domino' | 'bolos' | 'molino' | 'huevo' | 'salto' | 'golebie' | 'sniezka' | 'sanki' | 'amigos' | 'pelusas' | 'cuerda' | 'globo' | 'pajac' | 'oso' | 'volcan' | 'dibujo' | 'huellas' | 'desfile' | 'luz' | 'caja' | 'peonza' | 'patitos' | 'iman' | 'canicas' | 'tirolina' | 'dino' | 'avion' | 'torre'
  | 'swietlik' | 'fuegos' | 'spioch' | 'viaje' | 'caja_magica' | 'wegiel' | 'gwizd' | 'dach' | 'walizki' | 'bilet' | 'bufet' | 'okno'
  | 'ampel' | 'mural' | 'pfand' | 'torre_tv' | 'karaoke' | 'jabali' | 'salchicha' | 'swan'
  | 'z_bubble' | 'z_splash' | 'z_jelly' | 'z_garlic' | 'z_disco' | 'z_garden' | 'z_hose' | 'z_pump' | 'z_shroom' | 'z_tomb' | 'z_cannon' | 'z_tower' | 'z_lab' | 'z_boat' | 'z_wave' | 'z_safe' | 'z_clean';
export interface Task { id: TaskId; icon: string; key: Key; total?: number }
const k = (id: TaskId, icon: string, total?: number): Task => ({ id, icon, key: ('t_' + id) as Key, total });
/** After dark, and on the way to somewhere else. */
const NIGHT = [k('swietlik', PL ? '🌠' : '✨', 5), k('spioch', '😴'), k('fuegos', '🎆'), k('viaje', '🚂'), k('caja_magica', '🪄')];
/** Mischief, sorted by the place where it happens. */
export const AREAS: { key: Key; list: Task[] }[] = ZOMBIE ? [
  { key: 'a_z_camp', list: [k('z_safe', '🛡️'), k('z_garden', '🧄', 3), k('z_clean', '🧼'), k('z_hose', '🎈'), k('dress', '👗'), k('baby', '👶'), k('z_wave', '🚨')] },
  { key: 'a_z_forest', list: [k('z_shroom', '🍄', 3), k('z_pump', '🎃', 5), k('z_tomb', '🪦'), k('picnic', '🧺', 3), k('huevo', '🥚'), k('fetch', '🐶'), k('pinata', '🪅')] },
  { key: 'a_z_beach', list: [k('z_cannon', '🏴‍☠️'), k('z_boat', '⛵'), k('z_splash', '💦', 5), k('dolphin', '🐬'), k('soak', '🚿'), k('fisher', '🎣')] },
  { key: 'a_z_plaza', list: [k('z_bubble', '🫧', 5), k('z_jelly', '🍮', 3), k('z_garlic', '🥖', 3), k('z_disco', '🪩'), k('z_tower', '🔔'), k('z_lab', '🧪'), k('piano', '🎹', 8), k('foam', '🫧'), k('king', '👑'), k('ring', '🚪', 3), k('alarm', '🚗', 3)] },
  { key: 'a_z_park', list: [k('goal', '⚽'), k('hoop', '🏀'), k('cans', '🥫'), k('salto', '🛹'), k('lap', '🏁'), k('domino', '🧱')] },
  { key: 'a_noc', list: [k('swietlik', '✨', 5), k('spioch', '😴'), k('fuegos', '🎆')] },
  { key: 'a_all', list: [k('all', '👋', 15), k('kind', '💛', 5), k('slip', '🍌'), k('radio', '📻', 5), k('mega', '🌊')] }
] : TOY ? [
  { key: 'a_lozko', list: [k('oso', '🧸'), k('tirolina', '🪝'), k('pelusas', '🌫️', 5), k('luz', '💡'), k('canicas', '🔮', 4)] },
  { key: 'a_dywan', list: [k('lap', '🏁'), k('goal', '⚽'), k('salto', '🛹'), k('avion', '🛩️'), k('train', '🚂')] },
  { key: 'a_zamek', list: [k('torre', '🧱'), k('cannon', '💥'), k('king', '💂'), k('bolos', '🎳')] },
  { key: 'a_dino', list: [k('volcan', '🌋'), k('huevo', '🥚'), k('dino', '🦖'), k('pinata', '🪅'), k('patitos', '🐥', 4)] },
  { key: 'a_papel', list: [k('dibujo', '🖍️', 5), k('huellas', '👣', 4), k('iman', '🧲', 5), k('domino', '🀄')] },
  { key: 'a_musica', list: [k('piano', '🎹', 8), k('caja', '🎶'), k('peonza', '🌀'), k('pajac', '🤡'), k('radio', '📻', 5)] },
  { key: 'a_domek', list: [k('dress', '👗'), k('picnic', '🫖', 3)] },
  { key: 'a_all', list: [k('all', '👋', 20), k('amigos', '🤝', 5), k('desfile', '🎺'), k('cuerda', '🔑', 3), k('kind', '💛', 5), k('globo', '🎈'), k('swietlik', '🌟', 5), k('mega', '🌊')] }
] : TRAIN ? [
  { key: 'a_pociag', list: [k('wegiel', '🔥', 5), k('gwizd', '📯'), k('dach', '🏃'), k('walizki', '🧳', 4), k('bilet', '🎫'), k('bufet', '🧁', 3), k('all', '👋', 6), k('kind', '💛', 3), k('mega', '🌊')] }
] : BERLIN ? [
  { key: 'a_kiez', list: [k('ampel', '🚦', 3), k('pfand', '♻️', 5), k('salchicha', '🌭', 3), k('train', '🚋'), k('ring', '🔔', 3), k('alarm', '🚗', 3)] },
  { key: 'a_tor', list: [k('goal', '⚽'), k('picnic', '🧺', 3), k('jabali', '🐗'), k('fetch', '🐶'), k('piano', '🎹', 8), k('foam', '🫧'), k('pinata', '🪅')] },
  { key: 'a_alex', list: [k('torre_tv', '🗼'), k('king', '🐻'), k('hoop', '🏀'), k('cans', '🥫')] },
  { key: 'a_mauer', list: [k('karaoke', '🎤'), k('domino', '🧱')] },
  { key: 'a_spree', list: [k('mural', '🎨', 4), k('swan', '🦢')] },
  { key: 'a_noc', list: [k('swietlik', '✨', 5), k('spioch', '😴'), k('fuegos', '🎆'), k('caja_magica', '🪄')] },
  { key: 'a_all', list: [k('all', '👋', 15), k('kind', '💛', 5), k('slip', '🍌'), k('radio', '📻', 5), k('mega', '🌊')] }
] : PL ? [
  { key: 'a_dom', list: [k('tree', '🎁', 3), k('baby', '👶'), k('dress', '🧥'), k('chair', '🪑'), k('whoopee', '💨')] },
  { key: 'a_podworko', list: [k('golebie', '🕊️'), k('huevo', '🥚'), k('king', '⛄'), k('sniezka', '❄️', 5), k('pinata', '🪅'), k('hoop', '🏀'), k('domino', '🧱')] },
  { key: 'a_ulica', list: [k('ring', '🔔', 3), k('alarm', '🚗', 3), k('train', '🚜'), k('hat', '👒'), k('geyser', '⛲'), k('salto', '🛹')] },
  { key: 'a_stadion', list: [k('goal', '⚽'), k('lap', '🏁'), k('cans', '🥫'), k('fetch', '🐶')] },
  { key: 'a_las', list: [k('sanki', '🛷'), k('picnic', '🔥', 3), k('dance', '🎅')] },
  { key: 'a_noc', list: NIGHT },
  { key: 'a_all', list: [k('all', '👋', 20), k('kind', '💛', 5), k('slip', '🍌'), k('mess', '🥧', 4), k('radio', '📻', 5), k('mega', '🌊')] }
] : [
  { key: 'a_huertos', list: [k('ring', '🔔', 3), k('soak', '💦'), k('pinata', '🪅'), k('whoopee', '💨'), k('geyser', '⛲'), k('domino', '🧱'), k('salto', '🛹')] },
  { key: 'a_parking', list: [k('hat', '👒'), k('melon', '🍉'), k('alarm', '🚗', 3), k('lap', '🏁'), k('train', '🚂')] },
  { key: 'a_park', list: [k('goal', '⚽'), k('hoop', '🏀'), k('cans', '🥫'), k('fetch', '🐶'), k('picnic', '🧺', 3), k('molino', '🎡'), k('huevo', '🥚')] },
  { key: 'a_plaza', list: [k('bolos', '🎳'), k('dress', '👗'), k('baby', '👶'), k('bell', '⛪'), k('foam', '🫧'), k('tree', '🎁', 3), k('tray', '☕'), k('chair', '🪑')] },
  { key: 'a_balcon', list: [k('piano', '🎹', 8), k('king', '👑'), k('cannon', '💥'), k('dolphin', '🐬')] },
  { key: 'a_beach', list: [k('grump', '😈'), k('fisher', '🎣'), k('dance', '🎅')] },
  { key: 'a_noc', list: NIGHT },
  { key: 'a_all', list: [k('all', '👋', 20), k('kind', '💛', 5), k('slip', '🍌'), k('mess', '🥧', 4), k('radio', '📻', 5), k('mega', '🌊')] }
];
export const TASKS = AREAS.flatMap(a => a.list);
const HAVE = new Set(TASKS.map(t => t.id)), SAVE = { nerja: 'menuda-ola-v2', pila: 'menuda-ola-pila', zabawki: 'menuda-ola-zabawki', pociag: 'menuda-ola-pociag', berlin: 'menuda-ola-berlin', zombie: 'menuda-ola-zombie' }[LEVEL];
export class Tasks {
  got = new Set<TaskId>(); count: Partial<Record<TaskId, number>> = {}; private greeted = new Set<string>();
  onDone: (id: TaskId) => void = () => {}; onCount: (id: TaskId) => void = () => {}; /** Lets the children cheer. */ onCheer: () => void = () => {};
  constructor() { try { const s = JSON.parse(localStorage.getItem(SAVE) ?? '{}'); (s.got ?? []).forEach((i: TaskId) => TASKS.some(t => t.id === i) && this.got.add(i)); this.greeted = new Set(s.greeted ?? []); this.count.all = this.greeted.size; } catch { /* start fresh */ } }
  private save() { try { localStorage.setItem(SAVE, JSON.stringify({ got: [...this.got], greeted: [...this.greeted] })); } catch { /* private window */ } }
  reset() { this.got.clear(); this.greeted.clear(); this.count = {}; this.save(); }
  get complete() { return this.got.size >= TASKS.length; }
  done(id: TaskId, at?: THREE.Vector3) { if (this.got.has(id) || !HAVE.has(id)) return; this.got.add(id); this.save(); audio.chime(); audio.scribble(); if (at) fx.confetti(at.x, at.y + 1.4, at.z, 46); this.onDone(id); this.onCheer(); }
  progress(id: TaskId, n: number, at?: THREE.Vector3) { if (!HAVE.has(id) || this.got.has(id) || n <= (this.count[id] ?? 0)) return; this.count[id] = n; const need = TASKS.find(t => t.id === id)!.total!; if (n >= need) this.done(id, at); else { audio.drop(); this.onCount(id); } }
  more(id: TaskId, at?: THREE.Vector3) { this.progress(id, (this.count[id] ?? 0) + 1, at); }
  greet(who: string) { if (this.got.has('all') || this.greeted.has(who)) return; this.greeted.add(who); this.save(); this.progress('all', this.greeted.size); }
  hat(p: Prop) { if (p.owner) this.done('hat', p.pos); }
}
