/**
 * Two players on anything: a paired Joy-Con set (one half each, held sideways), single Joy-Cons,
 * normal gamepads, or one keyboard. The button layout matches Streets of Sol.
 */
export interface PadLike {
  index: number; id: string; connected: boolean; mapping: string;
  axes: readonly number[]; buttons: readonly { pressed: boolean; value: number }[];
}
export type Kind = 'pair' | 'left' | 'right' | null;
type Half = 'all' | 'L' | 'R';
export interface Source { type: 'keys' | 'pad'; index: number; half: Half; id: string }
export interface Controls {
  x: number; y: number; grab: boolean; throw: boolean; ola: boolean; jump: boolean; menu: boolean;
  /** True only on the frame the button went down. */
  hit: { grab: boolean; throw: boolean; ola: boolean; jump: boolean; menu: boolean; up: boolean; down: boolean; left: boolean; right: boolean };
}
const blank = (): Controls => ({ x: 0, y: 0, grab: false, throw: false, ola: false, jump: false, menu: false,
  hit: { grab: false, throw: false, ola: false, jump: false, menu: false, up: false, down: false, left: false, right: false } });

const JOYCON_RE = /joy-?con|0?57e.*200[67e]|200[67e].*0?57e/i;
const PAIR_RE = /l\s*[+/&]\s*r|\band\b|\bdual\b|\bpair\b|200e/i;

export function joyConKind(pad: Pick<PadLike, 'id' | 'axes' | 'buttons'> & { mapping?: string }): Kind {
  const id = pad.id ?? '';
  if (!JOYCON_RE.test(id)) return null;
  if (PAIR_RE.test(id)) return 'pair';
  if (/\b(?:l|left)\b|2006/i.test(id)) return 'left';
  if (/\b(?:r|right)\b|2007/i.test(id)) return 'right';
  // Only composite pairs (e.g. 22-button Chrome HID) should split; single macOS/Safari Joy-Cons also expose 4 axes & 16-17 buttons.
  return pad.mapping === 'standard' && pad.axes.length === 4 && pad.buttons.length >= 18 ? 'pair' : null;
}

const KEYS = [
  { left: ['KeyA'], right: ['KeyD'], up: ['KeyW'], down: ['KeyS'], grab: ['KeyF', 'KeyE'], jump: ['KeyG', 'Space'], ola: ['KeyH', 'KeyQ'], throw: ['KeyT', 'KeyR'], menu: ['Escape', 'Tab'] },
  { left: ['ArrowLeft'], right: ['ArrowRight'], up: ['ArrowUp'], down: ['ArrowDown'], grab: ['KeyJ', 'Numpad1'], jump: ['KeyK', 'Numpad2'], ola: ['KeyL', 'Numpad3'], throw: ['KeyI', 'Numpad5'], menu: ['Backspace'] }
];
const DEAD = 0.26;

function hat(v: number): [number, number] {
  if (!Number.isFinite(v) || Math.abs(v) > 1.1) return [0, 0];
  const step = ((Math.round((v + 1) * 3.5) % 8) + 8) % 8;
  return ([[0, -1], [0.7, -0.7], [1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7]] as [number, number][])[step];
}

class Input {
  readonly down = new Set<string>();
  private tapped = new Set<string>();
  /** Which device belongs to Gaia (0) and Elian (1). */
  slots: [Source | null, Source | null] = [null, null];
  state: [Controls, Controls] = [blank(), blank()];
  onJoin: (slot: number) => void = () => {};

  constructor() {
    addEventListener('keydown', e => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab', 'Backspace'].includes(e.code)) e.preventDefault();
      if (!e.repeat) { this.down.add(e.code); this.tapped.add(e.code); }
    });
    addEventListener('keyup', e => this.down.delete(e.code));
    addEventListener('blur', () => this.down.clear());
  }

  pads(): PadLike[] {
    try { return [...(navigator.getGamepads?.() ?? [])].filter((p): p is Gamepad => !!p?.connected) as unknown as PadLike[]; } catch { return []; }
  }

  private sources(): Source[] {
    const pads = [...this.pads()].sort((a, b) =>
      (+!/Vendor:\s*0?57e/i.test(a.id) - +!/Vendor:\s*0?57e/i.test(b.id)) ||
      (+(joyConKind(a) !== 'pair') - +(joyConKind(b) !== 'pair')));
    const joyCount = pads.filter(p => JOYCON_RE.test(p.id)).length;
    const out: Source[] = [];
    for (const p of pads) {
      const split = joyConKind(p) === 'pair' && (joyCount === 1 || PAIR_RE.test(p.id));
      const halves: Half[] = split ? ['L', 'R'] : ['all'];
      for (const half of halves) out.push({ type: 'pad', index: p.index, half, id: p.id });
    }
    out.push({ type: 'keys', index: 0, half: 'all', id: 'keys' }, { type: 'keys', index: 1, half: 'all', id: 'keys' });
    return out;
  }

  /** Match Left Joy-Con to Gaia (left, 0) and Right Joy-Con to Elian (right, 1). */
  private side(s: Source): 0 | 1 | null {
    if (s.type !== 'pad') return null;
    if (s.half === 'L') return 0;
    if (s.half === 'R') return 1;
    const k = joyConKind({ id: s.id, axes: [], buttons: [] });
    return k === 'left' ? 0 : k === 'right' ? 1 : null;
  }

  /** Read one device (or one half of a pair) into game actions. */
  read(s: Source): Omit<Controls, 'hit'> {
    const o = blank();
    if (s.type === 'keys') {
      const k = KEYS[s.index], on = (n: string[]) => n.some(c => this.down.has(c) || this.tapped.has(c));
      o.x = +on(k.right) - +on(k.left); o.y = +on(k.down) - +on(k.up);
      if (o.x && o.y) { o.x *= 0.7071; o.y *= 0.7071; }
      o.grab = on(k.grab); o.jump = on(k.jump); o.ola = on(k.ola); o.throw = on(k.throw); o.menu = on(k.menu);
      return o;
    }
    const p = this.pads().find(q => q.index === s.index && q.id === s.id);
    if (!p) return o;
    const b = (i: number) => !!p.buttons[i]?.pressed, a = (i: number) => p.axes[i] ?? 0;
    const kind = joyConKind(p);
    // Apple GCController (Safari WebKit & macOS GC) omits Vendor: and maps Nintendo A/B/X/Y by label rather than W3C position.
    const appleGC = !/Vendor:/i.test(p.id) && (/ (?:Extended )?Gamepad$/i.test(p.id) || /\(STANDARD GAMEPAD\)/i.test(p.id));
    let x: number, y: number;
    if (s.half === 'L') {
      // Left Joy-Con on its side: what was "up" now points left.
      x = a(1); y = -a(0);
      o.jump = b(14); o.grab = b(12); o.throw = b(13); o.ola = b(15) || b(4) || b(18) || b(19); o.menu = b(8);
    } else if (s.half === 'R') {
      x = -a(3); y = a(2);
      o.jump = appleGC ? b(0) : b(1); o.grab = appleGC ? b(1) : b(0); o.throw = appleGC ? b(2) : b(3);
      o.ola = (appleGC ? b(3) : b(2)) || b(5) || b(20) || b(21); o.menu = b(9);
    } else if (kind === 'left' || kind === 'right' || JOYCON_RE.test(p.id)) {
      const rawHid = p.mapping !== 'standard' && p.axes.length >= 10 && Math.abs(a(9)) <= 1.5;
      if (rawHid) {
        // Switch 0x3F simple HID reports already rotate the hat for sideways hold; neutral is ~1.286.
        [x, y] = hat(a(9));
      } else {
        x = a(0); y = a(1);
        if (Math.hypot(x, y) < DEAD && p.buttons.length >= 16) {
          const v = (i: number) => p.buttons[i]?.value || +b(i);
          x = v(15) - v(14); y = v(13) - v(12);
        }
      }
      o.jump = b(0); o.grab = appleGC ? b(1) : b(2); o.throw = appleGC ? b(2) : b(1);
      o.ola = b(3) || b(4) || b(5) || (rawHid && (b(14) || b(15)));
      o.menu = b(8) || b(9);
    } else {
      x = a(0) || 0; y = a(1) || 0;
      if (p.mapping !== 'standard' && p.axes.length >= 10 && Math.abs(a(9)) <= 1.1) [x, y] = hat(a(9));
      else if (Math.hypot(x, y) < DEAD) { const v = (i: number) => p.buttons[i]?.value || +b(i); x = v(15) - v(14); y = v(13) - v(12); }
      o.jump = b(0); o.grab = b(2); o.throw = b(1) || b(7); o.ola = b(3) || b(4) || b(5) || b(6); o.menu = b(8) || b(9);
    }
    const m = Math.hypot(x, y);
    if (m > DEAD) { const k = Math.min(1, (m - DEAD) / (0.85 - DEAD)) / m; o.x = x * k; o.y = y * k; }
    return o;
  }

  private same = (a: Source | null, b: Source) => !!a && a.type === b.type && a.index === b.index && a.half === b.half && a.id === b.id;

  /** Call once per rendered frame. Left/Right Joy-Cons default to Gaia/Elian; any other device takes the next free child. */
  update(allowJoin: boolean) {
    const live = this.sources();
    for (const i of [0, 1] as const) {
      const s = this.slots[i];
      // A sleeping Joy-Con gives its child back, so any device can pick them up again.
      if (s?.type === 'pad' && !live.some(l => this.same(s, l))) this.slots[i] = null;
    }
    if (allowJoin) for (const s of live) {
      if (this.slots.some(t => this.same(t, s))) continue;
      const pref = this.side(s);
      // Never let a duplicate OS/driver entry for the same Joy-Con side fill the other child's slot.
      if (pref !== null && this.slots.some(t => t && this.side(t) === pref)) continue;
      const free = pref !== null && !this.slots[pref] ? pref : this.slots.findIndex(t => !t);
      if (free < 0) break;
      const r = this.read(s);
      if (r.grab || r.throw || r.ola || r.jump || Math.hypot(r.x, r.y) > 0.7) {
        this.slots[free] = s;
        // The press that joins should not also do something in the game.
        this.state[free] = { ...blank(), ...r };
        this.onJoin(free);
      }
    }
    for (const i of [0, 1] as const) {
      const s = this.slots[i], prev = this.state[i], now = s ? this.read(s) : blank();
      const edge = (k: 'grab' | 'throw' | 'ola' | 'jump' | 'menu') => now[k] && !prev[k];
      this.state[i] = { ...now, hit: { grab: edge('grab'), throw: edge('throw'), ola: edge('ola'), jump: edge('jump'), menu: edge('menu'),
        up: now.y < -0.6 && prev.y >= -0.6, down: now.y > 0.6 && prev.y <= 0.6,
        left: now.x < -0.6 && prev.x >= -0.6, right: now.x > 0.6 && prev.x <= 0.6 } };
    }
    this.tapped.clear();
  }

  swap() { this.slots.reverse(); this.state.reverse(); }
  get count() { return this.slots.filter(Boolean).length; }

  label(i: number): 'keys1' | 'keys2' | 'joyL' | 'joyR' | 'joy' | 'pad' | null {
    const s = this.slots[i];
    if (!s) return null;
    if (s.type === 'keys') return s.index ? 'keys2' : 'keys1';
    if (s.half !== 'all') return s.half === 'L' ? 'joyL' : 'joyR';
    const k = joyConKind({ id: s.id, axes: [], buttons: [] });
    if (k === 'left') return 'joyL';
    if (k === 'right') return 'joyR';
    return /joy-?con|0?57e/i.test(s.id) ? 'joy' : 'pad';
  }

  rumble(i: number, strength: number, ms: number) {
    const s = this.slots[i];
    if (s?.type !== 'pad') return;
    const p = navigator.getGamepads?.()[s.index] as any;
    p?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: strength, weakMagnitude: strength })?.catch?.(() => {});
  }
}
export const input = new Input();
