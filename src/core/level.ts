/** Which village is being played. The choice is made on the title screen and the page starts afresh, so each level only builds its own things. */
export type Level = 'nerja' | 'pila';
const read = (): Level => {
  const q = new URLSearchParams(location.search).get('level'); if (q === 'pila' || q === 'nerja') return q;
  try { return localStorage.getItem('ola-level') === 'pila' ? 'pila' : 'nerja'; } catch { return 'nerja'; }
};
export const LEVEL: Level = read();
/** The Polish winter level. */
export const PL = LEVEL === 'pila';
export function goLevel(l: Level) {
  if (l === LEVEL) return; const u = new URL(location.href); u.searchParams.delete('level');
  try { localStorage.setItem('ola-level', l); } catch { u.searchParams.set('level', l); }
  history.replaceState(null, '', u); location.reload();
}
/** Little exclamations shared by both villages, in Polish. Longer ones first. */
const SAY: [string, string][] = [
  ['¡Uy, qué fría!', 'Uj, jaka zimna!'], ['¿Quién apagó la luz?', 'Kto zgasił światło?'], ['¿Quién ha sido?', 'Kto to zrobił?'], ['¿Quién es?', 'Kto tam?'], ['¡Ahora yo, ahora yo!', 'Teraz ja, teraz ja!'], ['¡Oído, cocina!', 'Zupa gotowa!'], ['¡Qué guapo todo!', 'Jak ślicznie!'], ['¡Mira, Dafne!', 'Patrz, Dafne!'],
  ['¡Súbete, Gaia!', 'Wsiadaj, Gaia!'], ['¡Súbete, Eli!', 'Wsiadaj, Eli!'], ['¡A la orden!', 'Tak jest!'], ['¡Abracadabra!', 'Abrakadabra!'], ['¡Qué fresco!', 'Ale świeżo!'], ['¿Un reno?', 'Renifer?'], ['¡Majestad!', 'Wasza Wysokość!'], ['¡Jo, jo, jo!', 'Ho, ho, ho!'], ['¡Brum, brum!', 'Brum, brum!'],
  ['¡¡HOLAAAA!!', 'HEEEEJ!'], ['¡HOLA!', 'HEJ!'], ['¡Vuelooo!', 'Lecęęę!'], ['¡Patata!', 'Uśmiech!'], ['¡Otra vez!', 'Znowu!'], ['¡Os pillé!', 'Mam was!'], ['¡Mi gorro!', 'Moja czapka!'], ['¡Goool!', 'Gooool!'], ['¡GOOOL!', 'GOOOL!'], ['¡Nooo!', 'Nieee!'], ['¡Toma!', 'Proszę!'], ['¡Aaay!', 'Aaaj!'], ['¡AAAY!', 'AAAJ!'],
  ['¡OYE!', 'EJ!'], ['¡Oye!', 'Ej!'], ['¡Uaaaa!', 'Łaaaa!'], ['¡Uaaa!', 'Łaaa!'], ['¡Uy!', 'Oj!'], ['¡Ay!', 'Aj!'], ['¡Jo!', 'Oj!'], ['ñam ñam', 'mniam mniam'], ['¡Ñam!', 'Mniam!'], ['ñam', 'mniam'], ['¡MIAU!', 'MIAU!'], ['¡Guau!', 'Hau!'], ['¡Cocó!', 'Ko, ko!'], ['¡COO!', 'KOOO!'], ['¡¡Eh!!', 'Hej!'], ['¡Piiii!', 'Piiip!'], ['¡Pi, pi!', 'Pip, pip!'], ['¡Hola, hola!', 'Hej, hej!'], ['¡Olé!', 'Olé!'], ['¡Ding dong!', 'Dzyń, dzyń!']
];
/** Words as they are heard here. */
export function tr(s: string): string {
  if (!PL) return s; for (const [a, b] of SAY) if (s.includes(a)) { s = s.replace(a, b); break; } return s.replace(/[¡¿]/g, '');
}
