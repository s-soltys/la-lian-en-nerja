export type KartLang = 'es' | 'pl' | 'en';
export const KART_LANGS: KartLang[] = ['es', 'pl', 'en'];

const STR = {
  gameMain: { es: '🎮 Juegos', pl: '🎮 Gry', en: '🎮 All Games' },
  gameKart: { es: '🏎️ Super Kart', pl: '🏎️ Super Kart', en: '🏎️ Super Kart' },
  loading: { es: 'Calentando motores…', pl: 'Rozgrzewamy silniki…', en: 'Warming up engines…' },
  title1: { es: '¡Super Kart!', pl: 'Super Kart!', en: 'Super Kart!' },
  title2: { es: 'Copa en Familia', pl: 'Rodzinny Puchar', en: 'Family Grand Prix' },
  sub: { es: 'Gaia, Elian, Marta y Hektor al volante', pl: 'Gaia, Elian, Marta i Hektor za kierownicą', en: 'Gaia, Elian, Marta & Hektor on the grid' },
  single: { es: 'Carrera rápida', pl: 'Szybki wyścig', en: 'Single Race' },
  cup: { es: 'Copa (6 pistas)', pl: 'Puchar (6 tras)', en: 'Grand Prix (6 stages)' },
  driver: { es: 'Piloto', pl: 'Kierowca', en: 'Driver' },
  kart: { es: 'Vehículo', pl: 'Pojazd', en: 'Vehicle' },
  auto: { es: 'Auto-gas', pl: 'Auto-gaz', en: 'Auto-gas' },
  on: { es: 'SÍ', pl: 'TAK', en: 'ON' },
  off: { es: 'NO', pl: 'NIE', en: 'OFF' },
  ready: { es: '¡A correr!', pl: 'Start!', en: 'Race!' },
  join: { es: 'Pulsa un botón para unirte', pl: 'Naciśnij przycisk, aby dołączyć', en: 'Press any button to join' },
  p1: { es: 'Jugador 1', pl: 'Gracz 1', en: 'Player 1' },
  p2: { es: 'Jugador 2', pl: 'Gracz 2', en: 'Player 2' },
  aiNote: { es: 'Solo 1P (P2 puede entrar ahora)', pl: '1 gracz (Gracz 2 może dołączyć)', en: 'Solo 1P (P2 can join now)' },
  side: { es: 'Joy-Con de lado · Izq/Der cambia coche · Arriba/Abajo cambia piloto', pl: 'Joy-Con bokiem · Lewo/Prawo zmienia auto · Góra/Dół zmienia kierowcę', en: 'Sideways Joy-Con · Left/Right changes kart · Up/Down changes driver' },
  steer: { es: 'Girar', pl: 'Skręt', en: 'Steer' },
  item: { es: 'Objeto / ¡HOLA!', pl: 'Przedmiot / HEJ!', en: 'Item / HOLA!' },
  hop: { es: 'Salto / Derrape', pl: 'Skok / Drift', en: 'Hop / Drift' },
  brake: { es: 'Freno', pl: 'Hamulec', en: 'Brake' },
  gas: { es: 'Gas', pl: 'Gaz', en: 'Gas' },
  lap: { es: 'Vuelta', pl: 'Okr.', en: 'Lap' },
  finalLap: { es: '¡ÚLTIMA VUELTA!', pl: 'OSTATNIE OKRĄŻENIE!', en: 'FINAL LAP!' },
  go: { es: '¡YA!', pl: 'START!', en: 'GO!' },
  wrong: { es: '¡AL REVÉS!', pl: 'POD PRĄD!', en: 'WRONG WAY!' },
  finish: { es: '¡META!', pl: 'META!', en: 'FINISH!' },
  results: { es: 'Clasificación', pl: 'Wyniki', en: 'Race Results' },
  standings: { es: 'Copa — Puntos', pl: 'Puchar — Punkty', en: 'Cup Standings' },
  podium: { es: '¡Podio Final!', pl: 'Podium!', en: 'Final Podium!' },
  next: { es: 'Siguiente pista', pl: 'Następna trasa', en: 'Next stage' },
  again: { es: 'Repetir carrera', pl: 'Powtórz wyścig', en: 'Race again' },
  lobby: { es: 'Coches y pistas', pl: 'Auta i trasy', en: 'Karts & stages' },
  resume: { es: 'Seguir', pl: 'Dalej', en: 'Resume' },
  sound: { es: 'Sonido', pl: 'Dźwięk', en: 'Sound' },
  full: { es: 'Pantalla completa', pl: 'Pełny ekran', en: 'Fullscreen' },
  backMain: { es: '🎮 Todos los juegos', pl: '🎮 Wszystkie gry', en: '🎮 All games' },
  spd: { es: 'Vel', pl: 'Pręd', en: 'Spd' },
  trn: { es: 'Giro', pl: 'Skręt', en: 'Turn' },
  bst: { es: 'Turbo', pl: 'Turbo', en: 'Boost' },
  pts: { es: 'pts', pl: 'pkt', en: 'pts' },
  stageOf: { es: 'Pista', pl: 'Trasa', en: 'Stage' },
  item_banana: { es: 'Plátano', pl: 'Banan', en: 'Banana' },
  item_shell: { es: 'Globo de agua', pl: 'Balon z wodą', en: 'Water Balloon' },
  item_boost: { es: 'Turbo Chispa', pl: 'Turbo Napój', en: 'Fizzy Turbo' },
  item_star: { es: 'Súper Estrella', pl: 'Super Gwiazda', en: 'Super Star' },
  item_cream: { es: 'Tartazo', pl: 'Kremowy Tort', en: 'Cream Splat' },
  item_hola: { es: '¡MEGA HOLA!', pl: 'MEGA HEJ!', en: 'MEGA HOLA!' }
} as const;

export type KartKey = keyof typeof STR;

let saved: string | null = null;
try { saved = localStorage.getItem('ola-lang'); } catch { /* private */ }
export let kartLang: KartLang = KART_LANGS.includes(saved as KartLang) ? (saved as KartLang) : 'es';

export const kt = (k: KartKey) => STR[k][kartLang];
export function setKartLang(l: KartLang) {
  kartLang = l;
  document.documentElement.lang = l;
  try { localStorage.setItem('ola-lang', l); } catch { /* private */ }
}
