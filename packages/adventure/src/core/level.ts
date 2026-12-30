/**
 * Which world is being played. Each one builds only its own things, so travelling starts the page afresh and
 * a small note in the session says who was playing and how they came.
 */
export type Level = 'nerja' | 'pila' | 'zabawki' | 'pociag' | 'berlin' | 'zombie';
export type Town = 'nerja' | 'pila';
/** How the children got here: from a menu, by train, or through a magic box. */
export type How = 'menu' | 'pociag' | 'skrzynia';
export interface Trip { to: Level; how: How; slots: unknown[]; kids: boolean[]; hour: number; hats: (string | null)[] }
const LEVELS: Level[] = ['nerja', 'pila', 'zabawki', 'pociag', 'berlin', 'zombie'], store = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const read = (): Level => {
  const q = new URLSearchParams(location.search).get('level') as Level; if (LEVELS.includes(q)) return q;
  const s = store('ola-level') as Level; return LEVELS.includes(s) && s !== 'pociag' ? s : trip()?.to ?? 'nerja';
};
function trip(): Trip | null { try { const t = JSON.parse(sessionStorage.getItem('ola-trip') ?? 'null'); return t && LEVELS.includes(t.to) ? t : null; } catch { return null; } }
export const LEVEL: Level = read();
/** The note left by the last world, if this is where it leads. It is used once. */
export const TRIP: Trip | null = (() => { const t = trip(); try { sessionStorage.removeItem('ola-trip'); } catch { /* private window */ } return t?.to === LEVEL ? t : null; })();
/** The Polish winter level. */
export const PL = LEVEL === 'pila';
/** The children's room, seen by somebody as tall as a tin soldier. */
export const TOY = LEVEL === 'zabawki';
/** On the way from one town to the other. */
export const TRAIN = LEVEL === 'pociag';
/** Late-summer Berlin. */
export const BERLIN = LEVEL === 'berlin';
/** Kid-friendly Zombie World (Beach + Forest + Plaza + Parent Safehouse & Garden). */
export const ZOMBIE = LEVEL === 'zombie';
/** The town they were in last, and go back to. */
export const FROM: Town = PL || LEVEL === 'nerja' ? (LEVEL as Town) : new URLSearchParams(location.search).get('from') === 'pila' || (!new URLSearchParams(location.search).get('from') && store('ola-from') === 'pila') ? 'pila' : 'nerja';
if (LEVEL === 'pila' || LEVEL === 'nerja') try { localStorage.setItem('ola-from', LEVEL); } catch { /* private window */ }
export const OTHER: Town = FROM === 'pila' ? 'nerja' : 'pila';
/** Polish is heard in Piła, and wherever they go from there. */
export const POL = FROM === 'pila';
/** Whatever this level has for something, or the spare. */
export const here = <T>(spare: T, o: Partial<Record<Level, T>>): T => o[LEVEL] ?? spare;
export function goLevel(l: Level, note?: Omit<Trip, 'to'>) {
  if (l === LEVEL) return; const u = new URL(location.href); u.searchParams.delete('level'); u.searchParams.delete('from');
  try { if (l !== 'pociag') localStorage.setItem('ola-level', l); else u.searchParams.set('level', l); if (note) sessionStorage.setItem('ola-trip', JSON.stringify({ ...note, to: l })); } catch { u.searchParams.set('level', l); }
  history.replaceState(null, '', u); location.reload();
}
/** Little exclamations shared by both villages, in Polish. Longer ones first. */
const SAY: [string, string][] = [
  ['¡Uy, qué fría!', 'Uj, jaka zimna!'], ['¿Quién apagó la luz?', 'Kto zgasił światło?'], ['¿Quién ha sido?', 'Kto to zrobił?'], ['¿Quién es?', 'Kto tam?'], ['¡Ahora yo, ahora yo!', 'Teraz ja, teraz ja!'], ['¡Oído, cocina!', 'Zupa gotowa!'], ['¡Qué guapo todo!', 'Jak ślicznie!'], ['¡Mira, Dafne!', 'Patrz, Dafne!'],
  ['¡Súbete, Gaia!', 'Wsiadaj, Gaia!'], ['¡Súbete, Eli!', 'Wsiadaj, Eli!'], ['¡A la orden!', 'Tak jest!'], ['¡Abracadabra!', 'Abrakadabra!'], ['¡Qué fresco!', 'Ale świeżo!'], ['¿Un reno?', 'Renifer?'], ['¡Majestad!', 'Wasza Wysokość!'], ['¡Jo, jo, jo!', 'Ho, ho, ho!'], ['¡Brum, brum!', 'Brum, brum!'],
  ['¡¡HOLAAAA!!', 'HEEEEJ!'], ['¡HOLA!', 'HEJ!'], ['¡Vuelooo!', 'Lecęęę!'], ['¡Patata!', 'Uśmiech!'], ['¡Otra vez!', 'Znowu!'], ['¡Os pillé!', 'Mam was!'], ['¡Mi gorro!', 'Moja czapka!'], ['¡Goool!', 'Gooool!'], ['¡GOOOL!', 'GOOOL!'], ['¡Nooo!', 'Nieee!'], ['¡Toma!', 'Proszę!'], ['¡Aaay!', 'Aaaj!'], ['¡AAAY!', 'AAAJ!'],
  ['¡OYE!', 'EJ!'], ['¡Oye!', 'Ej!'], ['¡Uaaaa!', 'Łaaaa!'], ['¡Uaaa!', 'Łaaa!'], ['¡Uy!', 'Oj!'], ['¡Ay!', 'Aj!'], ['¡Jo!', 'Oj!'], ['ñam ñam', 'mniam mniam'], ['¡Ñam!', 'Mniam!'], ['ñam', 'mniam'], ['¡MIAU!', 'MIAU!'], ['¡Guau!', 'Hau!'], ['¡Cocó!', 'Ko, ko!'], ['¡COO!', 'KOOO!'], ['¡¡Eh!!', 'Hej!'], ['¡Piiii!', 'Piiip!'], ['¡Pi, pi!', 'Pip, pip!'], ['¡Hola, hola!', 'Hej, hej!'], ['¡Olé!', 'Olé!'], ['¡Ding dong!', 'Dzyń, dzyń!'],
  ['¡Iiiik!', 'Iiiik!'], ['¡IIIIK!', 'IIIIK!'], ['¡Croac!', 'Kum, kum!'], ['¡Noot!', 'Nut!'], ['¡Mamá!', 'Mama!'], ['¡RRRAAA!', 'WRRR!'], ['¡Rrraaa!', 'Wrrr!'], ['¡Pío!', 'Pi, pi!'], ['¡Cua, cua!', 'Kwa, kwa!'], ['¡Cua!', 'Kwa!'], ['¡Blub!', 'Blub!'], ['¡Achís!', 'Apsik!'], ['¡Yujuuu!', 'Juhuuu!'], ['¡Tachán!', 'Ta-dam!'], ['¡Sorpresa!', 'Niespodzianka!'], ['¡Uaaah!', 'Uaaa!']
];
/** Words as they are heard here. */
export function tr(s: string): string {
  if (!POL) return s; for (const [a, b] of SAY) if (s.includes(a)) { s = s.replace(a, b); break; } return s.replace(/[¡¿]/g, '');
}
