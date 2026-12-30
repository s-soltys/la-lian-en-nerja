import { POL } from '../core/level';
import { rand } from '../core/model';
import type { Game } from '../game/game';
import { PICNIC, STATUE } from '../world/map';
import { STAGE, TOWER } from '../world/berlin';
import type { Cast, Npc } from './npc';

const N = Math.PI, S = 0, E = Math.PI / 2, W = -Math.PI / 2;
/** Existing recorded speaker id mapped cleanly for Spanish/English (`voz`) or Polish (`voz-pl`). */
const spk = (es: string, pl: string) => (POL ? pl : es);

function kickBall(g: Game) {
  let rest = 0;
  return (n: Npc) => {
    const b = g.village.props.filter(p => p.id === 'football' && !p.holder && p.pos.x < -24 && p.pos.z < -30).sort((a, c) => n.dist(a.pos.x, a.pos.z) - n.dist(c.pos.x, c.pos.z))[0];
    if (!b || (rest -= 1 / 60) > 0) return false;
    const dx = -28.5 - b.pos.x, dz = -44 - b.pos.z, l = Math.hypot(dx, dz) || 1;
    const bx = b.pos.x - (dx / l) * 0.55, bz = b.pos.z - (dz / l) * 0.55;
    n.rig.anim = 'idle';
    if (n.goTo(bx, bz, 3.2, 0.5) || n.dist(b.pos.x, b.pos.z) < 0.75) {
      n.yaw = Math.atan2(dx, dz);
      const k = rand(4, 8.5);
      b.body.setLinvel({ x: (dx / l) * k, y: rand(1.4, 3.0), z: (dz / l) * k + rand(-1.2, 1.2) }, true);
      b.idle = 0;
      n.react([{ anim: 'kick', for: 0.3 }]);
      rest = rand(0.5, 1.8);
    }
    return true;
  };
}

/** 26 warm Berlin characters using existing models + recorded voices (no electronic synth fallback!). */
export function berliners(g: Game): Cast[] {
  return [
    // Kiez street & shops
    { id: 'yusuf', look: 'paco', speaker: spk('paco', 'zbyszek'), voice: [110, 0.96], at: [-21, -7.2], calm: true,
      hello: ['Hallo! 👋', 'Willkommen! 🥨'], steps: [
        { at: [-21.5, -7.2], face: S, do: 'call', for: 9, say: 'Späti! 🥨' },
        { at: [-17.6, -7.6], face: N, do: 'think', for: 7, say: 'Pfand! ♻️' },
        { at: [-24, -6.5], face: S, do: 'wave', for: 6, say: 'Hallo! 👋' }
      ] },
    { id: 'kalle', look: 'manolo', speaker: spk('manolo', 'leszek'), voice: [106, 0.95], at: [8, -7.1], calm: true,
      hello: ['Currywurst! 🌭', 'Hallo! 👋'], steps: [
        { at: [8, -7.1], face: S, do: 'cook', for: 11, say: 'Currywurst! 🌭' },
        { at: [5.5, -6.8], face: W, do: 'call', for: 8, say: 'Lecker! 😋' },
        { at: [10.8, -6.6], face: S, do: 'sweep', for: 7, tool: 'broom' }
      ] },
    { id: 'schmidt', look: 'abuela', speaker: spk('abuela', 'jadwiga'), voice: [204, 1.04], at: [-53, -6.6], speed: 0.85, calm: true,
      hello: ['Na, ihr! 💛', 'Hallo! 👋'], steps: [
        { at: [-53, -6.6], face: S, do: 'wave', for: 10, say: 'Hallo! 👋' },
        { at: [-48, -6.6], face: E, do: 'chat', for: 8, say: '☕💬' },
        { at: [-50, -5.8], face: S, do: 'think', for: 7, say: '🌻' }
      ] },
    { id: 'krause', look: 'domingo', speaker: spk('domingo', 'roman'), voice: [108, 0.94], at: [-29, -6.6], speed: 0.9, calm: true,
      hello: ['Ordnung! 🧹', 'Hallo!'], steps: [
        { at: [-29, -6.6], face: S, do: 'sweep', for: 10, tool: 'broom', say: '🧹✨' },
        { at: [-11.5, 2.2], face: N, do: 'think', for: 7, say: '🚦🤔' },
        { at: [-25, -6.4], face: W, do: 'crossed', for: 6, say: '🤨' }
      ] },
    { id: 'lotte', look: 'merche', speaker: spk('merche', 'grazyna'), voice: [198, 1.02], at: [-2, -6.8], calm: true,
      hello: ['Stopp! 🚦', 'Hallo! 👮'], steps: [
        { at: [-2, -6.6], face: S, do: 'whistle', for: 8, say: '🚦👀' },
        { at: [1.6, 3.2], face: W, do: 'wave', for: 8, say: 'Grün! 💚' },
        { at: [-6, -6.4], face: E, do: 'crossed', for: 6, say: '🚗' }
      ] },
    { id: 'uwe', look: 'luis', speaker: spk('luis', 'adam'), voice: [122, 0.99], at: [-33.5, 11.8], calm: true,
      hello: ['U-Bahn! 🚇', 'Einsteigen!'], steps: [
        { at: [-33.5, 11.8], face: N, do: 'call', for: 9, say: 'U-Bahn! 🚇' },
        { at: [-14, 11.8], face: N, do: 'read', for: 8, tool: 'newspaper', say: '⏰' },
        { at: [-4.5, 11.8], face: N, do: 'wave', for: 6, say: '🚋💨' }
      ] },
    { id: 'jonas', look: 'toni', speaker: spk('toni', 'kamil'), voice: [132, 1.01], at: [18, -6.4], speed: 1.45, calm: true,
      hello: ['Express! 🚲', 'Hallo!'], steps: [
        { at: [18, -6.4], face: W, do: 'reach', for: 5, tool: 'parcel', say: 'Paket! 📦' },
        { at: [-12, -6.4], face: E, do: 'wave', for: 4, say: '🚲💨' },
        { at: [34, -6.4], face: S, do: 'think', for: 5, say: '🗺️❓' }
      ] },
    // Painted wall & Spree bank
    { id: 'mia', look: 'pintora', speaker: spk('pintora', 'iga'), voice: [204, 1.04], at: [24, 18], calm: true,
      hello: ['Mal mit! 🎨', 'Hallo!'], steps: [
        { at: [22, 17.6], face: N, do: 'paint', for: 11, tool: 'brush', say: '🎨✨' },
        { at: [34, 17.6], face: N, do: 'paint', for: 10, tool: 'brush', say: '🖌️🌈' },
        { at: [44, 18.2], face: N, do: 'clap', for: 6, say: 'Toll! 🌟' }
      ] },
    { id: 'otto', look: 'ramon', speaker: spk('ramon', 'henryk'), voice: [104, 0.92], at: [16, 20.8], speed: 0.9, calm: true,
      hello: ['Ahoi! 🦢', 'Hallo!'], steps: [
        { at: [16, 20.8], face: S, do: 'wave', for: 9, say: 'Schwan! 🦢' },
        { at: [26, 20.8], face: S, do: 'read', for: 9, tool: 'newspaper', say: '☀️🌊' },
        { at: [20, 21.0], face: S, do: 'laugh', for: 7, say: 'Ahoi! ⛵' }
      ] },
    { id: 'aylin', look: 'tendera', speaker: spk('tendera', 'halina'), voice: [206, 1.04], at: [29, 39], calm: true,
      hello: ['Brezeln! 🥨', 'Hallo!'], steps: [
        { at: [29, 38.6], face: N, do: 'call', for: 9, say: 'Brezeln! 🥨' },
        { at: [22, 38.6], face: N, do: 'cook', for: 8, say: '🍦✨' },
        { at: [34, 38.4], face: W, do: 'dance', for: 6, say: '🎶' }
      ] },
    // Mauerpark karaoke & flea market
    { id: 'bruno', look: 'rafa', speaker: spk('rafa', 'bartek'), voice: [118, 0.97], at: [STAGE.x, STAGE.z + 3.6], calm: true,
      hello: ['Karaoke! 🎤', 'Sing mit!'], steps: [
        { at: [STAGE.x, STAGE.z + 3.6], face: S, do: 'cheer', for: 9, say: 'Karaoke! 🎤' },
        { at: [STAGE.x - 2, STAGE.z + 4.0], face: S, do: 'dance', for: 8, say: '🎶🕺' },
        { at: [STAGE.x + 2.4, STAGE.z + 3.6], face: S, do: 'clap', for: 6, say: '👏✨' }
      ] },
    { id: 'hilde', look: 'paqui', speaker: spk('paqui', 'krystyna'), voice: [202, 1.03], at: [-42, 40.6], calm: true,
      hello: ['Flohmarkt! 🧸', 'Hallo!'], steps: [
        { at: [-42, 40.6], face: S, do: 'call', for: 10, say: 'Flohmarkt! 🧸' },
        { at: [-52, 40.6], face: S, do: 'wave', for: 8, say: '👒✨' },
        { at: [-32, 40.6], face: S, do: 'chat', for: 7, say: '🥨💬' }
      ] },
    { id: 'rosa', look: 'fina', speaker: spk('fina', 'magda'), voice: [210, 1.05], at: [-8, -26], calm: true,
      hello: ['Musik! 🎶', 'Hallo!'], steps: [
        { at: [-8, -26], face: S, do: 'guitar', for: 14, tool: 'guitar', say: '🎶' },
        { at: [-2, -22], face: S, do: 'dance', for: 8, say: '💃' }
      ] },
    // Alexanderplatz & Brandenburg Gate
    { id: 'emil', look: 'genaro', speaker: spk('genaro', 'michal'), voice: [120, 0.98], at: [24, -27], calm: true,
      hello: ['Hatschi! 🤧', 'Hallo!'], steps: [
        { at: [24, -27], face: S, do: 'idle', for: 10, say: '🗿' },
        { at: [24, -27], face: S, do: 'startle', for: 2.5, say: 'Hatschi! 🤧' },
        { at: [28, -26], face: W, do: 'wave', for: 5, say: '😄' }
      ] },
    { id: 'bear', look: 'chema', speaker: spk('chema', 'trener'), voice: [98, 0.92], at: [STATUE.x + 2.8, STATUE.z + 1.8], calm: true,
      hello: ['Bär-Hug! 🐻', 'Hallo!'], steps: [
        { at: [STATUE.x + 2.8, STATUE.z + 1.8], face: S, do: 'wave', for: 9, say: 'Bär! 🐻' },
        { at: [TOWER.x - 2, TOWER.z + 6], face: S, do: 'dance', for: 8, say: '🎉' },
        { at: [STATUE.x - 2.6, STATUE.z + 2], face: E, do: 'cheer', for: 7, say: '💛' }
      ] },
    { id: 'klaus_b', look: 'klaus', speaker: spk('klaus', 'lesniczy'), voice: [112, 0.95], at: [-6, -34], calm: true,
      hello: ['Foto! 📸', 'Hallo!'], steps: [
        { at: [-6, -34], face: N, do: 'photo', for: 8, say: 'Foto! 📸' },
        { at: [4, -36], face: N, do: 'cheer', for: 6, say: 'Wow! 🏛️' },
        { at: [34, -28], face: N, do: 'photo', for: 8, say: '🗼📸' }
      ] },
    { id: 'gwen_b', look: 'gwen', speaker: spk('gwen', 'ola'), voice: [214, 1.06], at: [-4, -34], calm: true,
      hello: ['Selfie! 📸', 'Hello!'], steps: [
        { at: [-4, -34], face: N, do: 'photo', for: 8, say: 'Selfie! 📸' },
        { at: [6, -36], face: N, do: 'wave', for: 6, say: 'Super! ✨' },
        { at: [36, -28], face: N, do: 'photo', for: 8, say: '🐻📸' }
      ] },
    { id: 'linh', look: 'lucia', speaker: spk('lucia', 'kasia'), voice: [204, 1.04], at: [10, -25.8], calm: true,
      hello: ['Blumen! 🌸', 'Hallo!'], steps: [
        { at: [10, -25.8], face: S, do: 'wave', for: 9, say: 'Blumen! 🌸' },
        { at: [12, -23], face: W, do: 'chat', for: 8, say: '☀️🌼' }
      ] },
    // Tiergarten park
    { id: 'greta', look: 'carmen', speaker: spk('carmen', 'ewa'), voice: [206, 1.04], at: [PICNIC.x + 2.4, PICNIC.z + 1.4], calm: true,
      hello: ['Picknick! 🧺', 'Hallo!'], steps: [
        { at: [PICNIC.x + 2.4, PICNIC.z + 1.4], face: W, do: 'wave', for: 9, say: 'Picknick! 🧺' },
        { at: [-46, -42], face: E, do: 'think', for: 8, say: '🐗❓' },
        { at: [-36, -28], face: S, do: 'cheer', for: 6, say: '🌳☀️' }
      ] },
    { id: 'sven', look: 'borja', speaker: spk('borja', 'pawel'), voice: [128, 1.0], at: [-26, -28], speed: 1.8, calm: true,
      hello: ['Lauf! 🏃', 'Hallo!'], steps: [
        { at: [-26, -28], face: W, do: 'cheer', for: 3, say: '🏃💨' },
        { at: [-50, -30], face: S, do: 'wave', for: 3, say: '😮‍💨' },
        { at: [-34, -50], face: E, do: 'spin', for: 3, say: '💪' },
        { at: [-10, -20], face: S, do: 'cheer', for: 3, say: '☀️' }
      ] },
    // Six playful Berlin kids (taggers!)
    { id: 'ben', look: 'leo', speaker: spk('leo', 'kuba'), voice: [292, 1.2], at: [-39, -44], calm: true, brain: kickBall(g),
      hello: ['Tor! ⚽', 'Hallo!'], steps: [{ at: [-39, -44], face: E, do: 'cheer', for: 5, say: '⚽' }, { at: [-35, -40], face: E, do: 'idle', for: 4 }] },
    { id: 'emre', look: 'mateo', speaker: spk('mateo', 'stas'), voice: [298, 1.22], at: [-35, -46], calm: true, brain: kickBall(g),
      hello: ['Pass! ⚽', 'Hey!'], steps: [{ at: [-35, -46], face: E, do: 'cheer', for: 5 }, { at: [-38, -42], face: E, do: 'wave', for: 4 }] },
    { id: 'finn', look: 'hugo', speaker: spk('hugo', 'igor'), voice: [302, 1.22], at: [48, -22], calm: true,
      hello: ['Rutsche! 🗼', 'Hey!'], steps: [{ at: [48, -22], face: W, do: 'cheer', for: 6, say: '🗼💨' }, { at: [52, -26], face: E, do: 'spin', for: 5, say: '🏀' }] },
    { id: 'lina', look: 'vega', speaker: spk('vega', 'zuzia'), voice: [314, 1.24], at: [-10, 12.2], calm: true,
      hello: ['Roller! 🛴', 'Hallo!'], steps: [{ at: [-10, 12.2], face: E, do: 'wave', for: 6, say: '🛴💨' }, { at: [-2, 12.2], face: N, do: 'cheer', for: 5, say: '🚦💚' }] },
    { id: 'ida', look: 'lola', speaker: spk('lola', 'lena'), voice: [316, 1.24], at: [-30, 15], calm: true,
      hello: ['Seifenblasen! 🫧', 'Hallo!'], steps: [{ at: [-30, 15], face: S, do: 'spin', for: 6, say: '🫧✨' }, { at: [-40, 19], face: W, do: 'dance', for: 5, say: '🎤' }] },
    { id: 'noor', look: 'kiko', speaker: spk('kiko', 'hania'), voice: [312, 1.22], at: [-46, -29], calm: true,
      hello: ['Drachen! 🪁', 'Hey!'], steps: [{ at: [-46, -29], face: N, do: 'cheer', for: 6, say: '🪁💨' }, { at: [-40, -34], face: E, do: 'spin', for: 5, say: '😄' }] },
    // Extra lively Berliners so the city feels bustling like Nerja & Piła!
    { id: 'stefan', look: 'vecino', speaker: spk('vecino', 'tomek'), voice: [116, 0.96], at: [30, -9.2], calm: true,
      hello: ['Moin! ☕', 'Hallo!'], steps: [{ at: [30, -9.2], face: S, do: 'read', for: 9, tool: 'newspaper', say: '☕📰' }, { at: [42, -7.8], face: S, do: 'wave', for: 7, say: 'Hallo! 👋' }] },
    { id: 'katja', look: 'olga', speaker: spk('olga', 'sylwia'), voice: [212, 1.05], at: [20, 39.2], calm: true,
      hello: ['Sonne! ☀️', 'Hallo!'], steps: [{ at: [20, 39.2], face: N, do: 'dance', for: 9, say: '🎶🏖️' }, { at: [14, 38.6], face: N, do: 'wave', for: 7, say: 'Eis! 🍦' }] },
    { id: 'tobias', look: 'hektor', speaker: spk('hektor', 'szymon'), voice: [124, 0.99], at: [38, 39.2], calm: true,
      hello: ['Beach! 🏐', 'Hey!'], steps: [{ at: [38, 39.2], face: N, do: 'cheer', for: 8, say: '☀️🌊' }, { at: [46, 38.4], face: W, do: 'dance', for: 8, say: '🎶' }] },
    { id: 'petra', look: 'vecina', speaker: spk('vecina', 'natalia'), voice: [208, 1.04], at: [-10.2, -22.2], calm: true,
      hello: ['Tauben! 🐦', 'Hallo!'], steps: [{ at: [-10.2, -22.2], face: E, do: 'wave', for: 9, say: '🐦✨' }, { at: [-10, -28], face: N, do: 'clap', for: 7, say: 'Bravo! 👏' }] },
    { id: 'heinz', look: 'eusebio', speaker: spk('eusebio', 'dziadek'), voice: [102, 0.92], at: [12, -26], speed: 0.85, calm: true,
      hello: ['Schön hier! 🌳', 'Hallo!'], steps: [{ at: [12, -26], face: W, do: 'read', for: 10, tool: 'newspaper' }, { at: [8, -22], face: N, do: 'wave', for: 7, say: 'Hallo! 👋' }] },
    { id: 'anita', look: 'pepa', speaker: spk('pepa', 'babcia'), voice: [202, 1.03], at: [-50, 40.4], calm: true,
      hello: ['Schnäppchen! 🧺', 'Hallo!'], steps: [{ at: [-50, 40.4], face: N, do: 'call', for: 9, say: 'Teddy! 🧸' }, { at: [-44, 40.4], face: E, do: 'chat', for: 8, say: '💬✨' }] },
    { id: 'markus', look: 'curro', speaker: spk('curro', 'listonosz'), voice: [114, 0.96], at: [42, -28], calm: true,
      hello: ['Turm! 🗼', 'Hallo!'], steps: [{ at: [42, -28], face: N, do: 'photo', for: 8, say: '🗼📸' }, { at: [50, -30], face: W, do: 'cheer', for: 7, say: 'Wow!' }] },
    { id: 'sabine', look: 'lupe', speaker: spk('lupe', 'krystyna'), voice: [206, 1.04], at: [-32, 40.4], calm: true,
      hello: ['Lecker! 🥨', 'Hallo!'], steps: [{ at: [-32, 40.4], face: N, do: 'call', for: 9, say: 'Kuchen! 🧁' }, { at: [-24, 40.4], face: N, do: 'wave', for: 7, say: 'Hallo!' }] },
    { id: 'jan', look: 'pareja_a', speaker: spk('tendero', 'kamil'), voice: [120, 0.98], at: [30, 18.8], calm: true,
      hello: ['Kunst! 🎨', 'Wow!'], steps: [{ at: [30, 18.8], face: N, do: 'photo', for: 9, say: '🎨📸' }, { at: [40, 18.8], face: N, do: 'clap', for: 7, say: 'Super! ✨' }] },
    { id: 'clara', look: 'pareja_b', speaker: spk('nina', 'kasia'), voice: [216, 1.06], at: [32, 19.2], calm: true,
      hello: ['Bunt! 🌈', 'Hallo!'], steps: [{ at: [32, 19.2], face: N, do: 'cheer', for: 8, say: '🌈✨' }, { at: [42, 19.2], face: N, do: 'dance', for: 7, say: '💃' }] },
    { id: 'franz', look: 'jardinero', speaker: spk('jardinero', 'henryk'), voice: [108, 0.94], at: [-50, -38], calm: true,
      hello: ['Tiergarten! 🌳', 'Hallo!'], steps: [{ at: [-50, -38], face: E, do: 'sweep', for: 9, tool: 'broom' }, { at: [-38, -24], face: S, do: 'wave', for: 7, say: '🌻' }] },
    { id: 'max', look: 'abril', speaker: spk('abril', 'tymek'), voice: [300, 1.2], at: [14, 11.8], calm: true,
      hello: ['Skaten! 🛹', 'Hey!'], steps: [{ at: [14, 11.8], face: W, do: 'cheer', for: 6, say: '🛹💨' }, { at: [24, 11.8], face: E, do: 'spin', for: 5, say: '😎' }] },
    { id: 'maja', look: 'marta', speaker: spk('marta', 'ewa'), voice: [210, 1.05], at: [-35.5, 16.2], calm: true,
      hello: ['Spielplatz! 🎈', 'Hallo!'], steps: [{ at: [-35.5, 16.2], face: S, do: 'clap', for: 8, say: 'Hopp! 🤸' }, { at: [-24, 19.8], face: N, do: 'wave', for: 7, say: '🎈✨' }] },
    { id: 'nico', look: 'santa', speaker: spk('santa', 'roman'), voice: [104, 0.93], at: [52, -26], calm: true,
      hello: ['Korb! 🏀', 'Hey!'], steps: [{ at: [52, -26], face: E, do: 'cheer', for: 7, say: '🏀💨' }, { at: [48, -28], face: W, do: 'clap', for: 7, say: '👏' }] },
  ];
}
