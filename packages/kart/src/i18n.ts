export type KartLang = 'es' | 'pl' | 'en';
export const KART_LANGS: KartLang[] = ['es', 'pl', 'en'];

const STR = {
  gameMain: { es: '🏠 Juegos', pl: '🏠 Gry', en: '🏠 Games' },
  gameKart: { es: '🏎️ Super Kart', pl: '🏎️ Super Kart', en: '🏎️ Super Kart' },
  loading: { es: 'Calentando motores…', pl: 'Rozgrzewamy silniki…', en: 'Warming up engines…' },
  title1: { es: '¡Super Kart!', pl: 'Super Kart!', en: 'Super Kart!' },
  title2: { es: 'Copa en Familia', pl: 'Rodzinny Puchar', en: 'Family Grand Prix' },
  pickDriver: { es: '¿Quién conduce?', pl: 'Kto jedzie?', en: 'Who drives?' },
  pickKart: { es: 'Elige coche', pl: 'Wybierz auto', en: 'Pick a ride' },
  pickStage: { es: 'Elige pista', pl: 'Wybierz trasę', en: 'Pick a track' },
  nextStep: { es: 'Siguiente', pl: 'Dalej', en: 'Next' },
  backStep: { es: 'Atrás', pl: 'Wstecz', en: 'Back' },
  addP2: { es: '+ 2P', pl: '+ 2P', en: '+ 2P' },
  twoPlayers: { es: '2P', pl: '2P', en: '2P' },
  settings: { es: 'Ajustes', pl: 'Ustawienia', en: 'Settings' },
  smartSteer: { es: 'Ayuda giro', pl: 'Asysta skrętu', en: 'Smart steer' },
  pace: { es: 'Ritmo', pl: 'Tempo', en: 'Pace' },
  gentle: { es: 'Suave', pl: 'Spokojnie', en: 'Gentle' },
  classic: { es: 'Clásico', pl: 'Klasycznie', en: 'Classic' },
  laps: { es: 'vueltas', pl: 'okr.', en: 'laps' },
  single: { es: 'Carrera', pl: 'Wyścig', en: 'Race' },
  cup: { es: 'Copa (6)', pl: 'Puchar (6)', en: 'Cup (6)' },
  driver: { es: 'Piloto', pl: 'Kierowca', en: 'Driver' },
  kart: { es: 'Vehículo', pl: 'Pojazd', en: 'Vehicle' },
  brake: { es: 'Frenar', pl: 'Hamuj', en: 'Brake' },
  gas: { es: 'Acelerar', pl: 'Gaz', en: 'Accelerate' },
  auto: { es: 'Auto-gas', pl: 'Auto-gaz', en: 'Auto-gas' },
  on: { es: 'SÍ', pl: 'TAK', en: 'ON' },
  off: { es: 'NO', pl: 'NIE', en: 'OFF' },
  ready: { es: '¡A correr!', pl: 'Start!', en: 'GO!' },
  p1: { es: 'J1', pl: 'G1', en: 'P1' },
  p2: { es: 'J2', pl: 'G2', en: 'P2' },
  lap: { es: 'Vuelta', pl: 'Okr.', en: 'Lap' },
  finalLap: { es: '¡ÚLTIMA!', pl: 'OSTATNIE!', en: 'FINAL!' },
  go: { es: '¡YA!', pl: 'START!', en: 'GO!' },
  wrong: { es: '↺', pl: '↺', en: '↺' },
  finish: { es: '¡META!', pl: 'META!', en: 'FINISH!' },
  rocketStart: { es: '¡COHETE!', pl: 'RAKIETA!', en: 'ROCKET!' },
  bigAir: { es: '¡SUPER SALTO!', pl: 'SUPER SKOK!', en: 'BIG AIR!' },
  turbo: { es: '¡TURBO!', pl: 'TURBO!', en: 'TURBO!' },
  rescued: { es: '¡A LA PISTA!', pl: 'NA TRASĘ!', en: 'SAVED!' },
  results: { es: 'Resultados', pl: 'Wyniki', en: 'Results' },
  podium: { es: '¡Podio!', pl: 'Podium!', en: 'Podium!' },
  next: { es: 'Siguiente pista', pl: 'Następna trasa', en: 'Next stage' },
  again: { es: 'Otra vez', pl: 'Jeszcze raz', en: 'Play again' },
  lobby: { es: 'Elegir', pl: 'Wybór', en: 'Menu' },
  resume: { es: 'Seguir', pl: 'Dalej', en: 'Resume' },
  sound: { es: 'Sonido', pl: 'Dźwięk', en: 'Sound' },
  full: { es: 'Pantalla completa', pl: 'Pełny ekran', en: 'Fullscreen' },
  backMain: { es: '🏠 Todos los juegos', pl: '🏠 Wszystkie gry', en: '🏠 All games' },
  pts: { es: 'pts', pl: 'pkt', en: 'pts' },
  stageOf: { es: 'Pista', pl: 'Trasa', en: 'Stage' },
  giftGoal: { es: 'Usa regalos para ganar estrellas', pl: 'Używaj prezentów, by zdobyć gwiazdki', en: 'Use gifts to earn stars' },
  item_banana: { es: 'Plátano', pl: 'Banan', en: 'Banana' },
  item_shell: { es: 'Globo', pl: 'Balon', en: 'Balloon' },
  item_boost: { es: 'Turbo', pl: 'Turbo', en: 'Turbo' },
  item_star: { es: 'Estrella', pl: 'Gwiazda', en: 'Star' },
  item_cream: { es: 'Tartazo', pl: 'Tort', en: 'Cream' },
  item_hola: { es: '¡HOLA!', pl: 'HEJ!', en: 'HOLA!' }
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
