import type * as THREE from 'three';
import { audio } from '../core/audio';
import type { Key } from '../core/i18n';
import type { Prop } from '../world/props';
import { fx } from './fx';

export type TaskId = 'all' | 'bell' | 'hat' | 'melon' | 'grump' | 'tree' | 'soak' | 'tray' | 'chair' | 'duck' | 'goal' | 'cans' | 'fetch' | 'picnic' | 'fisher' | 'dance' | 'mega';
export const TASKS: { id: TaskId; icon: string; key: Key; total?: number }[] = [
  { id: 'all', icon: '👋', key: 't_all', total: 10 }, { id: 'bell', icon: '🔔', key: 't_bell' }, { id: 'hat', icon: '👒', key: 't_hat' }, { id: 'melon', icon: '🍉', key: 't_melon' }, { id: 'tree', icon: '🎁', key: 't_tree', total: 3 }, { id: 'grump', icon: '🍊', key: 't_grump' },
  { id: 'soak', icon: '💦', key: 't_soak' }, { id: 'tray', icon: '☕', key: 't_tray' }, { id: 'chair', icon: '🪑', key: 't_chair' }, { id: 'duck', icon: '🦆', key: 't_duck' }, { id: 'goal', icon: '⚽', key: 't_goal' }, { id: 'cans', icon: '🥫', key: 't_cans' }, { id: 'fetch', icon: '🐶', key: 't_fetch' },
  { id: 'picnic', icon: '🧺', key: 't_picnic', total: 3 }, { id: 'fisher', icon: '🎣', key: 't_fisher' }, { id: 'dance', icon: '📻', key: 't_dance' }, { id: 'mega', icon: '🌊', key: 't_mega' }
];
const SAVE = 'menuda-ola-v1';
export class Tasks {
  got = new Set<TaskId>(); count: Partial<Record<TaskId, number>> = {}; private greeted = new Set<string>();
  onDone: (id: TaskId) => void = () => {}; onCount: (id: TaskId) => void = () => {};
  constructor() { try { const s = JSON.parse(localStorage.getItem(SAVE) ?? '{}'); (s.got ?? []).forEach((i: TaskId) => this.got.add(i)); this.greeted = new Set(s.greeted ?? []); this.count.all = this.greeted.size; } catch { /* start fresh */ } }
  private save() { try { localStorage.setItem(SAVE, JSON.stringify({ got: [...this.got], greeted: [...this.greeted] })); } catch { /* private window */ } }
  reset() { this.got.clear(); this.greeted.clear(); this.count = {}; this.save(); }
  get complete() { return this.got.size >= TASKS.length; }
  done(id: TaskId, at?: THREE.Vector3) { if (this.got.has(id)) return; this.got.add(id); this.save(); audio.chime(); audio.scribble(); if (at) fx.confetti(at.x, at.y + 1.4, at.z, 46); this.onDone(id); }
  progress(id: TaskId, n: number, at?: THREE.Vector3) { if (this.got.has(id) || n <= (this.count[id] ?? 0)) return; this.count[id] = n; const need = TASKS.find(t => t.id === id)!.total!; if (n >= need) this.done(id, at); else { audio.drop(); this.onCount(id); } }
  greet(who: string) { if (this.got.has('all') || this.greeted.has(who)) return; this.greeted.add(who); this.save(); this.progress('all', this.greeted.size); }
  hat(p: Prop) { if (p.owner) this.done('hat', p.pos); }
}
