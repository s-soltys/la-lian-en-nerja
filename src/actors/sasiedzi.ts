import { audio } from '../core/audio';
import { rand } from '../core/model';
import type { Game } from '../game/game';
import { fx } from '../game/fx';
import { COOP, LOFT, PICNIC, SLEIGH, TREE } from '../world/map';
import { HILL, RINK, indoors } from '../world/ziemia';
import type { Cast, Npc, Step } from './npc';

const N = Math.PI, S = 0, E = Math.PI / 2, W = -Math.PI / 2;
interface Pitch { ball: 'football' | 'krazek'; x0: number; x1: number; z0: number; z1: number; gx: number; gz: number }
/** A child who chases the ball, or the puck, and shoots at one goal. */
function player(g: Game, f: Pitch) {
  let rest = 0; const ice = f.ball === 'krazek';
  return (n: Npc) => {
    const b = g.village.props.filter(p => p.id === f.ball && !p.holder && p.pos.x > f.x0 && p.pos.x < f.x1 && p.pos.z > f.z0 && p.pos.z < f.z1).sort((a, c) => n.dist(a.pos.x, a.pos.z) - n.dist(c.pos.x, c.pos.z))[0];
    if (!b || (rest -= 1 / 60) > 0) return false; const dx = f.gx - b.pos.x, dz = f.gz - b.pos.z, l = Math.hypot(dx, dz) || 1, bx = b.pos.x - (dx / l) * 0.55, bz = b.pos.z - (dz / l) * 0.55; n.rig.anim = 'idle';
    if (n.goTo(bx, bz, 3.2, 0.5) || n.dist(b.pos.x, b.pos.z) < 0.75) { n.yaw = Math.atan2(dx, dz); const k = rand(4, 9); b.body.setLinvel({ x: (dx / l) * k, y: ice ? 0.4 : rand(1.5, 3.4), z: (dz / l) * k + rand(-1.6, 1.6) }, true); b.idle = 0; if (g.nearness(n.pos) > 0.1) audio.impact(ice ? 'wood' : 'ball', 6); n.react([{ anim: 'kick', for: 0.3 }]); rest = rand(0.5, 1.8); if (Math.random() < 0.08) { rest = 6; n.say('🥵', undefined, 1.5, true); } }
    return true;
  };
}

const beside = (g: Game, id: string, off: number) => (n: Npc) => { const a = g.npcs.find(q => q.id === id)!, x = a.pos.x + Math.cos(a.yaw) * off, z = a.pos.z - Math.sin(a.yaw) * off, d = n.dist(x, z); if (d > 0.7) { n.goTo(x, z, d > 3 ? 3 : 2.1, 0.5); n.rig.anim = 'idle'; } else { n.turn(a.yaw, 4); n.rig.anim = a.rig.anim; } return true; };
/** Everybody in the winter level. */
export function neighbours(g: Game): Cast[] {
  /** A step inside the house, by its plan. */
  const home = (x: number, z: number, face: number, s: Omit<Step, 'at' | 'face'>): Step => ({ ...s, at: indoors(x, z), face });
  const chairs = g.village.props.filter(p => p.id === 'chair'), seat = (x: number, z: number) => chair(...indoors(x, z)), chair = (x: number, z: number) => chairs.find(c => Math.hypot(c.home.p.x - x, c.home.p.z - z) < 0.3)!;
  const grain = (n: Npc) => { if (Math.random() < 0.08) fx.bit(n.pos.x, n.pos.y + 0.8, n.pos.z + 0.4, rand(-1, 1), 1, 1.5, 0xf0c457, 0.03, 0.8); };
  const snow = (n: Npc) => { if (Math.random() < 0.1) fx.bit(n.pos.x + Math.sin(n.yaw) * 0.7, n.pos.y + 0.3, n.pos.z + Math.cos(n.yaw) * 0.7, rand(-1.4, 1.4), 2, rand(-1, 1), 0xfafcff, 0.06, 0.8); };
  const shovel = (x: number, z: number, face: number, t = 9): Step => ({ at: [x, z], face, do: 'sweep', for: t, tool: 'lopata', tick: snow, say: '❄️' });
  return [
    // The household.
    { id: 'dziadek', look: 'dziadek', voice: [112, 0.94], at: [6.6, 34], speed: 0.95, steps: [
      { at: [LOFT.x - 1.4, LOFT.z + 2.8], face: N, do: 'reach', for: 9, say: 'Gołąbki moje! 🕊️', tick: grain }, { at: [6.2, 35], chair: chair(5.6, 34.4), do: 'read', for: 14, tool: 'newspaper' }, { at: [COOP.x + 0.4, COOP.z + 2.6], face: S, do: 'reach', for: 8, say: 'Cip, cip, cip! 🐔', tick: grain },
      home(-9.5, 16.5, S, { chair: seat(-10.4, 16.45), do: 'read', for: 16, tool: 'newspaper', say: '📰' }), { at: [9, 27], face: S, do: 'think', for: 6, say: '🔧❓' }] },
    { id: 'babcia', look: 'babcia', voice: [205, 1.05], at: indoors(-6.2, 14.6), speed: 0.95, steps: [
      home(-6, 14.2, E, { do: 'cook', for: 13, say: 'Pierogi! 🥟' }), home(-8.8, 13.4, W, { do: 'call', for: 6, say: 'Obiad na stole! 🍲' }), home(-6, 16.2, E, { do: 'cook', for: 9, say: '🍩' }), home(-5.2, 5.3, E, { do: 'knit', for: 14, seat: 0.55, say: '🧶' }), home(2.2, 13.6, E, { do: 'sweep', for: 8, tool: 'broom' }), { at: [-11.6, 9.2], face: W, do: 'call', for: 6, say: 'Czapki na głowy! 🧤' }] },
    { id: 'szymon', look: 'szymon', voice: [135, 1], at: indoors(-9.4, 4), steps: [
      home(-7.15, 2, S, { do: 'guitar', for: 18, seat: 0.52, tool: 'guitar', say: '🎶' }), home(-9.9, 2.4, N, { do: 'think', for: 7, say: '💡' }), home(5.2, 4.9, E, { do: 'clap', for: 7, say: '👏' }), shovel(-13.4, 14, N), { at: [-6.6, 27.4], face: E, do: 'cheer', for: 6, say: 'Bitwa na śnieżki! ❄️' }, { at: [-15.4, 22.6], face: W, do: 'cheer', for: 5, say: '🏀' }] },
    { id: 'hektor', look: 'hektor', voice: [115, 0.98], at: indoors(7.6, 5), steps: [
      home(4.2, 5.2, S, { do: 'cook', for: 11, say: 'Budujemy wieżę! 🧱' }), home(11.2, 5.1, W, { do: 'read', for: 14, seat: 0.55, tool: 'book', say: '📖' }), home(8, 3.8, W, { do: 'laugh', for: 7, say: '🦖' }), home(6.5, 5.7, N, { do: 'clap', for: 7, say: '🚂' }), home(7.4, 2.4, S, { do: 'dance', for: 6, say: '🎶' })] },
    { id: 'marta', look: 'marta', voice: [212, 1.06], at: indoors(9.2, 4.4), steps: [home(9.8, 4, W, { do: 'baby', for: 11, say: '👶💤' }), home(6.2, 12.75, S, { do: 'baby', for: 16, seat: 0.55, say: '💛' }), home(0.8, 14.4, E, { do: 'baby', for: 7, say: '🎄' }), home(2.4, 4.4, E, { do: 'baby', for: 8 })],
      onOla: (n, p, d, mega) => { if (d < (mega ? 9 : 5)) { g.coo(!mega, n.pos); if (!mega && !n.busy) { n.react([{ anim: 'baby', for: 1.8, say: '¡Mira, Dafne! 💛', voice: 'ola', face: p }]); return true; } } return false; } },
    // Visitors, in and out of the house all day.
    { id: 'tomek', look: 'tomek', voice: [108, 0.95], at: indoors(2.4, 14.2), steps: [
      home(2, 14.7, S, { chair: seat(2.8, 15.5), do: 'laugh', for: 10, say: '😄' }), home(2, 14.7, S, { chair: seat(2.8, 15.5), do: 'chat', for: 8, say: '💬' }), { at: [-13.4, 7.4], face: W, do: 'idle', for: 7, say: 'Ale mróz! 🥶' }, shovel(3, 25.4, S), home(8.5, 15.6, E, { do: 'idle', for: 8, say: '📺' }), { at: [-5.4, -2.6], face: N, do: 'crossed', for: 7, say: '🏠' }] },
    { id: 'sylwia', look: 'sylwia', voice: [202, 1.04], at: indoors(1.4, 13.6), steps: [
      home(1.6, 14.4, S, { chair: seat(4, 15.5), do: 'chat', for: 12, say: '☕' }), home(-7.6, 14.8, W, { do: 'clap', for: 7, say: '🥟😋' }), { at: [-4.6, 24.6], face: S + 0.6, do: 'photo', for: 7, say: '📸' }, { at: [5, 35.6], face: E, do: 'cheer', for: 6, say: '🐔' }, home(9.4, 16.8, N, { do: 'cheer', for: 7, say: '🎄' })] },
    { id: 'natalia', look: 'natalia', voice: [210, 1.06], at: indoors(-3, 8.2), speed: 1.15, steps: [
      home(7, 3.2, S, { do: 'cheer', for: 8, say: 'Pobawimy się? 🧸' }), { at: [-14.6, 31], face: W, do: 'photo', for: 7, say: '📸' }, { at: [-5.6, 34.2], face: S, do: 'dance', for: 8, say: '🎶' }, { at: [-1, 24], face: S, do: 'cheer', for: 6, say: 'Lepimy bałwana! ⛄' }, home(4.6, 14.4, E, { do: 'chat', for: 8, say: '💬' })] },
    // Neighbours.
    { id: 'halina', look: 'halina', voice: [208, 1.05], at: [-30.4, 11], calm: true, steps: [{ at: [-30.4, 10.9], face: S, do: 'call', for: 10, say: 'Pączki, gorące pączki! 🍩' }, { at: [-36, 10.9], face: S, do: 'call', for: 9, say: 'Bombki, świeczki! 🎄' }, { at: [-33.4, 15.4], face: E, do: 'chat', for: 7, say: '💬' }] },
    { id: 'zbyszek', look: 'zbyszek', voice: [116, 0.97], at: [20, -2.9], speed: 0.95, steps: [shovel(21, -3, E, 11), shovel(25, -3, W, 9), { at: [13.6, -3], face: W, do: 'chat', for: 8, say: '💬' }, { at: [36, -3], face: N, do: 'crossed', for: 7, say: '🤔' }] },
    { id: 'listonosz', look: 'listonosz', voice: [138, 1.02], at: [-8, -3], speed: 1.35, calm: true, steps: ([[-10, -2.9, S], [19.4, -2.7, S], [35, -2.7, S], [-34.6, 8.4, N], [-57, -2.7, S], [-37.9, -15, N]] as const).map(([x, z, f]) => ({ at: [x, z] as [number, number], face: f, do: 'reach' as const, for: 3, tool: 'letter' as const, say: 'Poczta! ✉️' })) },
    { id: 'grazyna', look: 'grazyna', voice: [196, 1.03], at: [-35, 8.6], steps: [{ at: [-35.2, 8.4], face: S, do: 'call', for: 9, say: 'Zapraszam, zapraszam! 🍊' }, { at: [-38.4, 9.2], face: N, do: 'cook', for: 8, say: '🍎' }, { at: [-33, 9.8], face: E, do: 'sweep', for: 9, tool: 'broom' }] },
    // The stadium and the ice.
    { id: 'trener', look: 'trener', voice: [118, 0.97], at: [10, -21], steps: [{ at: [11, -26.6], face: N, do: 'whistle', for: 7, say: 'Raz, dwa, trzy! 📣' }, { at: [18.4, -22.8], face: W, do: 'clap', for: 7, say: '👏' }, { at: [0, -48.8], face: S, do: 'crossed', for: 7, say: '⚽🤔' }, { at: [-36, -14.6], face: N, do: 'think', for: 6, say: '🔑' }] },
    { id: 'kasia', look: 'kasia', voice: [215, 1.08], at: [20.6, -19], calm: true, steps: [{ at: [20.6, -18.9], face: S, do: 'cook', for: 12, say: '🍿' }, { at: [21.4, -18.9], face: S, do: 'call', for: 8, say: 'Popcorn! Wata cukrowa! 🍿' }] },
    { id: 'kuba', look: 'kuba', voice: [300, 1.24], at: [10, -36], calm: true, brain: player(g, { ball: 'football', x0: -6, x1: 30, z0: -48, z1: -28, gx: 30, gz: -38 }), steps: [{ at: [14, -34], face: E, do: 'cheer', for: 4 }, { at: [8, -41], face: E, do: 'idle', for: 4 }] },
    { id: 'stas', look: 'stas', voice: [310, 1.26], at: [-46, 25], calm: true, brain: player(g, { ball: 'krazek', x0: RINK.x - 9, x1: RINK.x + 9, z0: RINK.z - 6, z1: RINK.z + 6, gx: -37, gz: 27 }), steps: [{ at: [-46, 24], face: E, do: 'cheer', for: 4, say: '🏒' }, { at: [-49, 29], face: E, do: 'spin', for: 4 }] },
    { id: 'zuzia', look: 'zuzia', voice: [320, 1.27], at: [-47.4, -29], calm: true, steps: [{ at: [-46.8, -30.4], face: S, do: 'cheer', for: 6, say: 'Na sanki! 🛷' }, { at: [HILL.x + 2.6, HILL.z + 1.6], face: S, do: 'cheer', for: 7, say: '🛷💨' }, { at: [-52, -26.2], face: W, do: 'spin', for: 5, say: '⛄' }, { at: [-49.6, 21.6], face: S, do: 'spin', for: 8, say: '⛸️' }] },
    // Around the stadium.
    { id: 'bartek', look: 'bartek', voice: [118, 0.97], at: [-6, -53.4], calm: true, steps: [{ at: [-7, -53.6], face: S, do: 'cheer', for: 10, say: 'Polska, biało-czerwoni! 📣' }, { at: [1, -53.4], face: S, do: 'clap', for: 8, say: '👏' }, { at: [18.6, -16.6], face: N, do: 'think', for: 6, say: '🍿❓' }] },
    { id: 'ola', look: 'ola', voice: [212, 1.07], at: [25, -53.4], calm: true, steps: [{ at: [25, -53.6], face: S, do: 'cheer', for: 9, say: 'Dawaj, dawaj! ⚽' }, { at: [31, -53.4], face: S, do: 'photo', for: 6, say: '📸' }, { at: [36, -17], face: N, do: 'dance', for: 7, say: '🎶' }] },
    { id: 'pawel', look: 'pawel', voice: [128, 1], at: [-18, -30], speed: 1.9, calm: true, steps: [{ at: [-19.4, -38], face: N, do: 'cheer', for: 3, say: 'Jeszcze jedno kółko! 🏃' }, { at: [12, -53], face: E, do: 'crossed', for: 2.4, say: '😮‍💨' }, { at: [43.4, -38], face: S, do: 'spin', for: 3, say: '💪' }, { at: [12, -22.6], face: W, do: 'cheer', for: 2.4 }] },
    { id: 'igor', look: 'igor', voice: [296, 1.23], at: [27.6, -38], calm: true, steps: [{ at: [28.2, -37], face: W, do: 'grabby', for: 8, say: 'Broniiię! 🧤' }, { at: [28.2, -39.4], face: W, do: 'grabby', for: 8 }, { at: [25.6, -38], face: W, do: 'cheer', for: 5, say: '🥅💪' }] },
    { id: 'roman', look: 'roman', voice: [106, 0.93], at: [38, -34], speed: 0.9, calm: true, steps: [shovel(36.4, -33, W, 11), shovel(-13, -38, E, 11), { at: [36.6, -48], face: S, do: 'crossed', for: 7, say: '🤨❄️' }] },
    { id: 'iga', look: 'iga', voice: [206, 1.05], at: [-35, -13.4], calm: true, steps: [{ at: [-35.4, -13.6], face: E, do: 'cheer', for: 7, say: 'Kto zagra w siatkę? 🏐' }, { at: [-30.6, -16.4], face: W, do: 'spin', for: 5 }, { at: [40, -28], face: W, do: 'cheer', for: 6, say: '🏐' }] },
    // On the pavement.
    { id: 'krystyna', look: 'krystyna', voice: [204, 1.02], at: [6, -12.4], speed: 0.85, calm: true, steps: [{ at: [6.4, -12.2], face: S, do: 'chat', for: 9, say: '🐶💬' }, { at: [-23.6, -12], face: E, do: 'think', for: 7, tool: 'basket', say: '🛒❓' }, { at: [40, -12.2], face: S, do: 'chat', for: 8, say: '💬' }] },
    { id: 'kamil', look: 'kamil', voice: [140, 1.03], at: [30, -12], speed: 1.5, calm: true, steps: ([[46.4, -2.9, S], [21.4, -2.9, S], [10.6, -2.9, W], [-30.8, -2.8, S], [-36, -14.4, N]] as const).map(([x, z, f]) => ({ at: [x, z] as [number, number], face: f, do: 'reach' as const, for: 3, tool: 'parcel' as const, say: 'Paczka! 📦' })) },
    { id: 'adam', look: 'adam', voice: [114, 0.96], at: [-16, -12.4], calm: true, steps: [{ at: [-16.4, -12.2], face: S, do: 'read', for: 14, tool: 'newspaper', say: '🚌❓' }, { at: [-18.8, -12.2], face: E, do: 'think', for: 8, say: 'Gdzie ten autobus? 🚌' }, { at: [-13, -12.2], face: W, do: 'cold', for: 6, say: '🥶' }] },
    { id: 'jadwiga', look: 'jadwiga', voice: [208, 1.05], at: [6, -3], speed: 0.8, calm: true, steps: [{ at: [6.1, -2.42], face: N, do: 'knit', for: 14, seat: 0.45, say: '🧶' }, { at: [6.1, -2.42], face: N, do: 'chat', for: 9, seat: 0.45, say: '💬' }, { at: [-31.5, 3.5], face: E, do: 'think', for: 8, tool: 'basket', say: '🍎❓' }] },
    { id: 'henryk', look: 'henryk', voice: [104, 0.93], at: [8, -3], speed: 0.8, calm: true, steps: [{ at: [7.1, -2.42], face: N, do: 'chat', for: 11, seat: 0.45, say: '💬' }, { at: [7.1, -2.42], face: N, do: 'laugh', for: 6, seat: 0.45, say: '😄' }, { at: [16.6, -3.2], face: N, do: 'think', for: 7, say: '⛄👍' }] },
    // On the ice and at the stalls.
    { id: 'magda', look: 'magda', voice: [214, 1.07], at: [-42, 24], speed: 1.4, calm: true, steps: [{ at: [-42, 23.4], face: W, do: 'spin', for: 6, say: '⛸️' }, { at: [-51, 24.4], face: E, do: 'spin', for: 5, say: 'Piruet! ⛸️' }, { at: [-50, 31], face: E, do: 'cheer', for: 4 }] },
    { id: 'michal', look: 'michal', voice: [132, 1], at: [-43, 25], speed: 1.4, calm: true, brain: beside(g, 'magda', 0.8), steps: [{ at: [-43, 25], for: 5, say: '⛸️💕' }] },
    { id: 'leszek', look: 'leszek', voice: [110, 0.95], at: [-28, 16], calm: true, steps: [{ at: [-27.6, 17.6], face: S, do: 'call', for: 9, say: 'Choinki, choinki! 🎄' }, { at: [-29.6, 19.6], face: E, do: 'reach', for: 7, say: '🎄' }, { at: [-32.6, 15.6], face: N, do: 'cold', for: 6, say: '☕❓' }] },
    { id: 'hania', look: 'hania', voice: [322, 1.27], at: [-31, 24], calm: true, steps: [{ at: [-31.4, 24.4], face: S, do: 'cheer', for: 8, say: 'Mój domek! ❄️' }, { at: [-34.6, 31.2], face: E, do: 'spin', for: 6, say: '⛄' }, { at: [-30.4, 13.9], face: N, do: 'cheer', for: 7, say: '🍩😍' }] },
    // The forest.
    { id: 'tymek', look: 'tymek', voice: [292, 1.22], at: [-38, -33], calm: true, steps: [{ at: [-38.5, -34.4], face: E, do: 'reach', for: 9, say: 'Pieczemy kiełbaski! 🔥' }, { at: [-34.6, -29.6], face: S, do: 'cheer', for: 6, say: '🏕️' }, { at: [-30.6, -36.4], face: W, do: 'think', for: 6, say: '🧭' }] },
    { id: 'lena', look: 'lena', voice: [312, 1.25], at: [-36, -31], calm: true, steps: [{ at: [-36.8, -30.4], face: S, do: 'dance', for: 8, say: '🎶' }, { at: [-32.8, -35.6], face: W, do: 'reach', for: 8, say: '🔥🥖' }, { at: [-40.4, -34.4], face: E, do: 'cheer', for: 6, say: 'Czuwaj! ⚜️' }] },
    { id: 'ewa', look: 'ewa', voice: [207, 1.05], at: [-44, -30], calm: true, steps: [{ at: [-44.2, -29.4], face: W, do: 'cheer', for: 9, say: 'Uwaga, zjeżdżają! 🛷' }, { at: [-51.4, -26], face: N, do: 'photo', for: 7, say: '📸' }, { at: [-46.4, -14.2], face: S, do: 'cold', for: 6, say: '🥶' }] },
    { id: 'lesniczy', look: 'lesniczy', voice: [110, 0.94], at: [-33, -42.6], calm: true, steps: [{ at: [-32, -42.8], face: N, do: 'reach', for: 9, say: '🦌🥕' }, { at: [-34, -37], face: N * 0.8, do: 'think', for: 7, say: 'Cisza, las śpi. 🌲' }, { at: [-46.2, -31.4], face: W, do: 'idle', for: 6, say: '👣' }] },
    { id: 'santa', look: 'santa', voice: [92, 0.9], at: [PICNIC.x + 2, PICNIC.z + 2.6], hat: 'santahat', speed: 0.95, calm: true,
      brain: n => { if (!g.radioNear(n.pos)) return false; if (n.rig.anim !== 'dance') { n.stand(); n.say('¡Jo, jo, jo! 🕺', 'hoho'); } n.rig.anim = 'dance'; n.turn(S, 4); g.tasks.done('dance', n.pos); return true; }, steps: [
        { at: [PICNIC.x + 3.4, PICNIC.z + 2.4], face: W, do: 'laugh', for: 8, say: 'Ho, ho, ho! 🔥' }, { at: [SLEIGH.x - 3, SLEIGH.z + 0.8], face: E, do: 'laugh', for: 9, say: 'Ho, ho, ho! 🎁', start: () => audio.mumble(92, 0.9, 'hoho') }, { at: [TREE.x - 2.4, TREE.z + 1.4], face: E, do: 'laugh', for: 9, say: 'Wesołych Świąt! 🎄' }] }
  ];
}
