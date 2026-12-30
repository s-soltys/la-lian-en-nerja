import { POL } from '../core/level';
import type { Game } from '../game/game';
import { PIER, STATUE } from '../world/map';
import { Z_DISCO, Z_LAB, Z_SAFE_ZONES, Z_TOWER } from '../world/zombie_ziemia';
import type { Cast } from './npc';

const N = Math.PI, S = 0, E = Math.PI / 2, W = -Math.PI / 2;
/** Verified recorded speaker ID from `voz/index.json` (ES/EN) or `voz-pl/index.json` (PL). */
const spk = (es: string, pl: string) => (POL ? pl : es);

/** 26 lively friendly islanders across the 5 Zombie World zones. */
export function zombieCast(g: Game): Cast[] {
  return [
    // ---- 1. Parent Safehouse & Walled Safe Garden
    { id: 'hektor', look: 'hektor', speaker: 'papa_safe', voice: [122, 0.98], at: [2.4, -13.5], calm: true,
      hello: [POL ? 'Tu bezpiecznie! 🛡️' : '¡Aquí a salvo! 🛡️', '💛'], steps: [
        { at: [2.4, -13.5], face: S, do: 'wave', for: 10, say: '🛡️' },
        { at: [4.8, -12.8], face: W, do: 'think', for: 8, say: '🧄' },
        { at: [1.6, -15.2], face: S, do: 'clap', for: 7, say: '💛' }
      ] },
    { id: 'marta', look: 'marta', speaker: 'mama_safe', voice: [212, 1.06], at: [-2.4, -13.5], calm: true,
      hello: [POL ? 'Cześć, skarby! 💛' : '¡Hola, amores! 💛', '👶💤'], steps: [
        { at: [-2.4, -13.5], face: S, do: 'baby', for: 12, say: '👶💤' },
        { at: [-4.5, -13.8], face: E, do: 'baby', for: 9, say: '🧄✨' },
        { at: [-1.4, -14.8], face: S, do: 'baby', for: 8, say: '💛' }
      ],
      onOla: (n, p, d, mega) => {
        if (d < (mega ? 9 : 5)) {
          g.coo(!mega, n.pos);
          if (!mega && !n.busy) {
            n.react([{ anim: 'baby', for: 1.8, say: POL ? 'Patrz, Dafne! 💛' : '¡Mira, Dafne! 💛', voice: 'ola', face: p }]);
            return true;
          }
        }
        return false;
      } },

    // ---- 2. Beach Safe Gazebo, Pier & Cove
    { id: 'abuela', look: 'abuela', speaker: spk('abuela', 'jadwiga'), voice: [204, 1.04], at: [Z_SAFE_ZONES.beach.cx - 2, Z_SAFE_ZONES.beach.cz], speed: 0.85, calm: true,
      hello: [POL ? 'Na plaży bezpiecznie! 🏖️' : '¡A salvo en la playa! 🏖️', '💛'], steps: [
        { at: [32, 23], face: N, do: 'wave', for: 10, say: '🏖️🛡️' },
        { at: [33.2, 21.5], face: N, do: 'chat', for: 8, say: '☕💬' },
        { at: [32, 24.5], face: S, do: 'think', for: 7, say: '🌊' }
      ] },
    { id: 'tomek', look: 'paco', speaker: spk('paco', 'tomek'), voice: [116, 0.96], at: [Z_SAFE_ZONES.beach.cx + 2, Z_SAFE_ZONES.beach.cz], calm: true,
      hello: [POL ? 'Balony gotowe! 🎈' : '¡Globos listos! 🎈', '💦'], steps: [
        { at: [36, 23], face: N, do: 'call', for: 9, say: '🎈💦' },
        { at: [34.8, 24.4], face: E, do: 'wave', for: 8, say: '☀️' },
        { at: [36.2, 21.6], face: N, do: 'clap', for: 7, say: '🛡️' }
      ] },
    { id: 'capitana', look: 'capitana', speaker: 'capitana', voice: [196, 1.01], at: [14.5, 25], calm: true,
      hello: ['¡Ahoi! ⛵', '🏴‍☠️'], steps: [
        { at: [14.5, 25], face: S, do: 'wave', for: 10, say: '⛵✨' },
        { at: [12, 28.5], face: S, do: 'think', for: 8, say: '🐬' },
        { at: [16.5, 23.5], face: W, do: 'call', for: 7, say: '🫧🏴‍☠️' }
      ] },
    { id: 'manolo', look: 'manolo', speaker: spk('manolo', 'henryk'), voice: [118, 0.94], at: [PIER.x, PIER.z1 - 0.7], hat: 'bucketHat', calm: true,
      hello: [POL ? 'Ahoj, żeglarze! 🎣' : '¡Hola, marineros! 🎣'], steps: [
        { at: [PIER.x, PIER.z1 - 0.7], face: S, do: 'fish', for: 18, tool: 'rod', say: '🎣🐟' }
      ],
      onOla: (n, _p, d) => {
        if (n.rig.anim !== 'fish' || d > 3.8 || n.busy || n.pos.z < PIER.z1 - 1.8) return false;
        n.plunge(n.pos.x, PIER.z1 + 1.5);
        return true;
      } },
    { id: 'santa', look: 'santa', speaker: 'santa', voice: [92, 0.9], at: [-16, 23], hat: 'santahat', speed: 0.95, calm: true,
      hello: [POL ? 'Ho, ho, cześć! 🎅' : '¡Jo, jo, hola! 🎅'], steps: [
        { at: [-16, 23], face: S, do: 'dance', for: 10, say: '🎶🏖️' },
        { at: [-13.5, 23.6], face: N, do: 'wave', for: 8, say: '🎅☀️' },
        { at: [-18.2, 22.8], face: S, do: 'laugh', for: 7, say: '🎄' }
      ] },

    // ---- 3. Forest Treehouse Safe Post & Woodland
    { id: 'dziadek', look: 'ramon', speaker: spk('ramon', 'dziadek'), voice: [104, 0.92], at: [-50.5, -35], speed: 0.85, calm: true,
      hello: [POL ? 'W domku bezpiecznie! 🌲' : '¡A salvo en el bosque! 🌲'], steps: [
        { at: [-50.5, -35], face: S, do: 'wave', for: 10, say: '🌲🛡️' },
        { at: [-52, -33.2], face: E, do: 'think', for: 9, tool: 'newspaper', say: '🍄' },
        { at: [-49.8, -36.4], face: S, do: 'think', for: 7, say: '🎃' }
      ] },
    { id: 'lesniczy', look: 'jardinero', speaker: spk('jardinero', 'lesniczy'), voice: [110, 0.95], at: [-53.5, -35], calm: true,
      hello: [POL ? 'Skacz na grzyby! 🍄' : '¡Salta en las setas! 🍄'], steps: [
        { at: [-53.5, -35], face: S, do: 'wave', for: 9, say: '🍄✨' },
        { at: [-49.2, -32.2], face: E, do: 'sweep', for: 9, tool: 'broom', say: '🌲' },
        { at: [-54, -36.5], face: S, do: 'clap', for: 7, say: '🎃' }
      ] },

    // ---- 4. Bubble Lab & Plaza
    { id: 'prof_z', look: 'prof_z', speaker: 'prof_z', voice: [126, 1.02], at: [Z_LAB.x, -26.5], calm: true,
      hello: ['¡Burbujas! 🧪🫧', '🫧✨'], steps: [
        { at: [28, -26.5], face: S, do: 'think', for: 9, say: '🧪🫧' },
        { at: [Z_LAB.cx + 0.4, Z_LAB.cz + 1.4], face: N, do: 'cheer', for: 8, say: '💥🫧' },
        { at: [26, -26.8], face: S, do: 'wave', for: 7, say: '🥼✨' }
      ] },

    // ---- 5. 16 Extra Friendly Islanders (all verified ES/EN + PL voice IDs!)
    { id: 'juguetera', look: 'juguetera', speaker: spk('juguetera', 'kasia'), voice: [208, 1.05], at: [53, 7.2], calm: true,
      hello: [POL ? 'Bąbelki! 🫧' : '¡Burbujas! 🫧'], steps: [
        { at: [53, 7.2], face: W, do: 'wave', for: 9, say: '🫧🔫' },
        { at: [55, 4.5], face: S, do: 'dance', for: 8, say: '🪩' }
      ] },
    { id: 'tendera', look: 'tendera', speaker: spk('tendera', 'halina'), voice: [206, 1.04], at: [18, -19.2], calm: true,
      hello: [POL ? 'Chleb czosnkowy! 🥖' : '¡Pan de ajo! 🥖'], steps: [
        { at: [18, -19.2], face: S, do: 'call', for: 10, say: '🥖🧄' },
        { at: [20.5, -19.6], face: S, do: 'cook', for: 8, say: '😋' }
      ] },
    { id: 'pepa', look: 'pepa', speaker: spk('pepa', 'grazyna'), voice: [200, 1.02], at: [42, -14.2], calm: true,
      hello: [POL ? 'Galaretki! 🍮' : '¡Gelatina! 🍮'], steps: [
        { at: [42, -14.2], face: S, do: 'call', for: 9, say: '🍮✨' },
        { at: [44, -12.5], face: W, do: 'chat', for: 8, say: '💬' }
      ] },
    { id: 'agente', look: 'agente', speaker: spk('agente', 'listonosz'), voice: [112, 0.96], at: [16.5, -4.6], calm: true,
      hello: [POL ? 'Alarm gotowy! 🚨' : '¡Alarma lista! 🚨'], steps: [
        { at: [16.5, -4.6], face: S, do: 'whistle', for: 8, say: '🚨' },
        { at: [30, -4.2], face: W, do: 'wave', for: 8, say: '👀' }
      ] },
    { id: 'luis', look: 'luis', speaker: spk('luis', 'adam'), voice: [120, 0.99], at: [-38, 10.6], calm: true,
      hello: [POL ? 'Kawa i park! ☕' : '¡Café y parque! ☕'], steps: [
        { at: [-38, 10.6], face: S, do: 'wave', for: 9, say: '☕' },
        { at: [-34, 10.2], face: W, do: 'think', for: 8, tool: 'newspaper' }
      ] },
    { id: 'pintora', look: 'pintora', speaker: spk('pintora', 'iga'), voice: [204, 1.04], at: [25, 10.6], calm: true,
      hello: [POL ? 'Kolorowo! 🎨' : '¡Qué colores! 🎨'], steps: [
        { at: [25, 10.6], face: N, do: 'paint', for: 10, tool: 'brush', say: '🎨✨' },
        { at: [28, 11.2], face: N, do: 'clap', for: 7, say: '🌈' }
      ] },
    { id: 'rafa', look: 'rafa', speaker: spk('rafa', 'bartek'), voice: [118, 0.97], at: [Z_DISCO.x - 4.2, Z_DISCO.z + 1.8], calm: true,
      hello: [POL ? 'Tańczymy! 🪩' : '¡A bailar! 🪩'], steps: [
        { at: [43.8, 5.8], face: E, do: 'dance', for: 10, say: '🪩🎶' },
        { at: [45.5, 7.6], face: N, do: 'dance', for: 9, say: '🎸' }
      ] },
    { id: 'leo', look: 'leo', speaker: spk('leo', 'igor'), voice: [292, 1.2], at: [55, -44], calm: true,
      hello: ['¡Gol! ⚽', 'Hey!'], steps: [
        { at: [55, -44], face: E, do: 'cheer', for: 6, say: '⚽' },
        { at: [59, -46], face: E, do: 'spin', for: 5, say: '🥅' }
      ] },
    { id: 'vega', look: 'vega', speaker: spk('vega', 'hania'), voice: [314, 1.24], at: [-32, 14.8], calm: true,
      hello: [POL ? 'Hop hop! 🤸' : '¡A saltar! 🤸'], steps: [
        { at: [-32, 14.8], face: S, do: 'cheer', for: 7, say: '🤸✨' },
        { at: [-26, 17.5], face: N, do: 'wave', for: 6, say: '🎈' }
      ] },
    { id: 'mateo', look: 'mateo', speaker: spk('mateo', 'kuba'), voice: [298, 1.22], at: [-44, -20.5], calm: true,
      hello: [POL ? 'Grzybki! 🍄' : '¡Setas! 🍄'], steps: [
        { at: [-44, -20.5], face: S, do: 'spin', for: 6, say: '🍄' },
        { at: [-38, -28], face: W, do: 'cheer', for: 6, say: '🎃' }
      ] },
    { id: 'abril', look: 'abril', speaker: spk('abril', 'zuzia'), voice: [306, 1.23], at: [22, -12.6], calm: true,
      hello: ['🎹🎶', 'Hey!'], steps: [
        { at: [22, -12.6], face: N, do: 'dance', for: 8, say: '🎹🎶' },
        { at: [26, -12.2], face: S, do: 'wave', for: 6, say: '🫧' }
      ] },
    { id: 'curro', look: 'curro', speaker: spk('curro', 'leszek'), voice: [114, 0.96], at: [36, -8.6], calm: true,
      hello: [POL ? 'Späti otwarte! 🥨' : '¡Abierto! 🥨'], steps: [
        { at: [36, -8.6], face: S, do: 'call', for: 9, say: '🥨🥤' },
        { at: [STATUE.x + 2.4, STATUE.z - 0.8], face: S, do: 'wave', for: 7, say: '👑' }
      ] },
    { id: 'paqui', look: 'paqui', speaker: spk('paqui', 'krystyna'), voice: [202, 1.03], at: [-12.5, 11.4], calm: true,
      hello: [POL ? 'Piękny dzień! ☀️' : '¡Buen día! ☀️'], steps: [
        { at: [-12.5, 11.4], face: N, do: 'wave', for: 9, say: '🌻' },
        { at: [-18, 12.6], face: W, do: 'chat', for: 8, say: '🦆💬' }
      ] },
    { id: 'toni', look: 'toni', speaker: spk('toni', 'kamil'), voice: [130, 1.01], at: [56, -28.5], speed: 1.35, calm: true,
      hello: ['🏀💨', 'Hey!'], steps: [
        { at: [56, -28.5], face: E, do: 'cheer', for: 6, say: '🏀' },
        { at: [Z_TOWER.x + 3.2, Z_TOWER.z + 2.8], face: W, do: 'wave', for: 6, say: '🔔' }
      ] },
    { id: 'rosa', look: 'fina', speaker: spk('fina', 'magda'), voice: [210, 1.05], at: [-34, -27.5], calm: true,
      hello: [POL ? 'Kogutek! 🐔' : '¡Gallinas! 🐔'], steps: [
        { at: [-34, -27.5], face: E, do: 'wave', for: 9, say: '🥚🐔' },
        { at: [-30, -24.5], face: S, do: 'clap', for: 7, say: '🧺' }
      ] },
    { id: 'zbyszek', look: 'domingo', speaker: spk('paco', 'zbyszek'), voice: [108, 0.94], at: [44, -24], calm: true,
      hello: [POL ? 'Wesoło tu! 😄' : '¡Qué fiesta! 😄'], steps: [
        { at: [44, -24], face: N, do: 'sweep', for: 9, tool: 'broom', say: '🧹✨' },
        { at: [Z_TOWER.x, Z_TOWER.z + 4.4], face: N, do: 'wave', for: 8, say: '🔔' }
      ] }
  ];
}
