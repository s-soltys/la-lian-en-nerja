import type * as THREE from 'three';
import { audio } from '../core/audio';
import type { Key } from '../core/i18n';
import type { Prop } from '../world/props';
import { fx } from './fx';
import { PL } from '../core/level';

export type TaskId = 'soak' | 'ring' | 'melon' | 'alarm' | 'lap' | 'train' | 'hat' | 'goal' | 'hoop' | 'cans' | 'fetch' | 'picnic' | 'bell' | 'dress' | 'baby' | 'tray' | 'chair' | 'foam' | 'tree' | 'king' | 'cannon' | 'piano' | 'dolphin' | 'grump' | 'fisher' | 'dance' | 'all' | 'slip' | 'kind' | 'mega' | 'radio' | 'mess' | 'whoopee' | 'geyser' | 'pinata' | 'domino' | 'bolos' | 'molino' | 'huevo' | 'salto' | 'golebie' | 'sniezka' | 'sanki';
export interface Task { id: TaskId; icon: string; key: Key; total?: number }
const k = (id: TaskId, icon: string, total?: number): Task => ({ id, icon, key: ('t_' + id) as Key, total });
/** Mischief, sorted by the place where it happens. */
export const AREAS: { key: Key; list: Task[] }[] = PL ? [
  { key: 'a_dom', list: [k('tree', '🎁', 3), k('baby', '👶'), k('dress', '🧥'), k('chair', '🪑'), k('whoopee', '💨')] },
  { key: 'a_podworko', list: [k('golebie', '🕊️'), k('huevo', '🥚'), k('king', '⛄'), k('sniezka', '❄️', 5), k('pinata', '🪅'), k('hoop', '🏀'), k('domino', '🧱')] },
  { key: 'a_ulica', list: [k('ring', '🔔', 3), k('alarm', '🚗', 3), k('train', '🚜'), k('hat', '👒'), k('geyser', '⛲'), k('salto', '🛹')] },
  { key: 'a_stadion', list: [k('goal', '⚽'), k('lap', '🏁'), k('cans', '🥫'), k('fetch', '🐶')] },
  { key: 'a_las', list: [k('sanki', '🛷'), k('picnic', '🔥', 3), k('dance', '🎅')] },
  { key: 'a_all', list: [k('all', '👋', 20), k('kind', '💛', 5), k('slip', '🍌'), k('mess', '🥧', 4), k('radio', '📻', 5), k('mega', '🌊')] }
] : [
  { key: 'a_huertos', list: [k('ring', '🔔', 3), k('soak', '💦'), k('pinata', '🪅'), k('whoopee', '💨'), k('geyser', '⛲'), k('domino', '🧱'), k('salto', '🛹')] },
  { key: 'a_parking', list: [k('hat', '👒'), k('melon', '🍉'), k('alarm', '🚗', 3), k('lap', '🏁'), k('train', '🚂')] },
  { key: 'a_park', list: [k('goal', '⚽'), k('hoop', '🏀'), k('cans', '🥫'), k('fetch', '🐶'), k('picnic', '🧺', 3), k('molino', '🎡'), k('huevo', '🥚')] },
  { key: 'a_plaza', list: [k('bolos', '🎳'), k('dress', '👗'), k('baby', '👶'), k('bell', '⛪'), k('foam', '🫧'), k('tree', '🎁', 3), k('tray', '☕'), k('chair', '🪑')] },
  { key: 'a_balcon', list: [k('piano', '🎹', 8), k('king', '👑'), k('cannon', '💥'), k('dolphin', '🐬')] },
  { key: 'a_beach', list: [k('grump', '😈'), k('fisher', '🎣'), k('dance', '🎅')] },
  { key: 'a_all', list: [k('all', '👋', 20), k('kind', '💛', 5), k('slip', '🍌'), k('mess', '🥧', 4), k('radio', '📻', 5), k('mega', '🌊')] }
];
export const TASKS = AREAS.flatMap(a => a.list);
const SAVE = PL ? 'menuda-ola-pila' : 'menuda-ola-v2';
export class Tasks {
  got = new Set<TaskId>(); count: Partial<Record<TaskId, number>> = {}; private greeted = new Set<string>();
  onDone: (id: TaskId) => void = () => {}; onCount: (id: TaskId) => void = () => {}; /** Lets the children cheer. */ onCheer: () => void = () => {};
  constructor() { try { const s = JSON.parse(localStorage.getItem(SAVE) ?? '{}'); (s.got ?? []).forEach((i: TaskId) => TASKS.some(t => t.id === i) && this.got.add(i)); this.greeted = new Set(s.greeted ?? []); this.count.all = this.greeted.size; } catch { /* start fresh */ } }
  private save() { try { localStorage.setItem(SAVE, JSON.stringify({ got: [...this.got], greeted: [...this.greeted] })); } catch { /* private window */ } }
  reset() { this.got.clear(); this.greeted.clear(); this.count = {}; this.save(); }
  get complete() { return this.got.size >= TASKS.length; }
  done(id: TaskId, at?: THREE.Vector3) { if (this.got.has(id)) return; this.got.add(id); this.save(); audio.chime(); audio.scribble(); if (at) fx.confetti(at.x, at.y + 1.4, at.z, 46); this.onDone(id); this.onCheer(); }
  progress(id: TaskId, n: number, at?: THREE.Vector3) { if (this.got.has(id) || n <= (this.count[id] ?? 0)) return; this.count[id] = n; const need = TASKS.find(t => t.id === id)!.total!; if (n >= need) this.done(id, at); else { audio.drop(); this.onCount(id); } }
  more(id: TaskId, at?: THREE.Vector3) { this.progress(id, (this.count[id] ?? 0) + 1, at); }
  greet(who: string) { if (this.got.has('all') || this.greeted.has(who)) return; this.greeted.add(who); this.save(); this.progress('all', this.greeted.size); }
  hat(p: Prop) { if (p.owner) this.done('hat', p.pos); }
}
