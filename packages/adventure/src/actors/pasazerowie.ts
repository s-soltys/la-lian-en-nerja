import { POL } from '../core/level';
import type { Game } from '../game/game';
import { CARS } from '../world/pociag';
import type { Cast, Step } from './npc';

const N = Math.PI, S = 0, E = Math.PI / 2, W = -Math.PI / 2, A = CARS.seat, B = CARS.bar, G = CARS.bag;
/** On a bench by the window, looking where the train goes. */
const bench = (dx: number, s: Partial<Step>): Step => ({ at: [A + dx + 0.08, -0.95], face: E, seat: 1.56, for: 16, ...s });
/** Who travels today: neighbours from the town they left. */
export function passengers(_g: Game): Cast[] {
  const who = POL ? ['listonosz', 'krystyna', 'henryk', 'magda', 'stas', 'zbyszek', 'jadwiga'] : ['agente', 'merche', 'domingo', 'lucia', 'mateo', 'toni', 'fina'], [guard, ann, old, reader, boy, cook, lady] = who, t = (es: string, pl: string) => (POL ? pl : es);
  return [
    { id: guard, look: guard, voice: [122, 1], at: [A + 4.4, 0.6], speed: 0.9, hat: POL ? 'bluecap' : undefined, steps: [{ at: [A + 4, 0.55], face: W, do: 'call', for: 6, say: t('¡Billetes, por favor! 🎫', 'Bilety do kontroli! 🎫') }, { at: [A - 3.6, 0.55], face: N, do: 'read', for: 6, say: '🎫❓' }, { at: [B + 3, 0.55], face: W, do: 'think', for: 5, say: '🎫❓' }, { at: [G + 1, 0.55], face: W, do: 'crossed', for: 6, say: '🧳❓' }, { at: [B - 2, 0.55], face: N, do: 'idle', for: 5, say: '☕' }] },
    { id: ann, look: ann, voice: [205, 1.05], at: [A - 1.1, -0.95], steps: [bench(-1.2, { do: 'knit', say: '🧶' })] },
    { id: old, look: old, voice: [110, 0.95], at: [A + 1.9, -0.95], steps: [bench(1.8, { do: 'read', tool: 'newspaper', say: '📰' })] },
    { id: reader, look: reader, voice: [210, 1.06], at: [A + 3.3, -0.95], steps: [bench(3.2, { do: 'laugh', say: '😄' }), bench(3.2, { do: 'photo', say: '📸' })] },
    { id: boy, look: boy, voice: [290, 1.2], at: [A - 3.4, 0.5], steps: [{ at: [A - 3.2, 0.6], face: S, do: 'cheer', for: 5, say: '🤩' }, { at: [B + 1.4, 0.6], face: S, do: 'dance', for: 6, say: '🎶' }, { at: [G - 1.8, 0.6], face: N, do: 'think', for: 5, say: '🎁❓' }] },
    { id: cook, look: cook, voice: [118, 0.97], at: [B - 1.4, 0.4], hat: 'chefhat', steps: [{ at: [B - 1.4, 0.35], face: N, do: 'cook', for: 11, say: '🧁' }, { at: [B + 0.6, 0.5], face: S, do: 'call', for: 6, say: t('¡Bocadillos! 🥪', 'Kanapki! 🥪') }] },
    { id: lady, look: lady, voice: [198, 1.03], at: [B + 3.1, 0.4], steps: [{ at: [B + 3.2, 0.5], face: N, do: 'chat', for: 9, say: '☕' }, { at: [B + 4.2, 0.5], face: S, do: 'wave', for: 7, say: '🌄' }] }
  ];
}
