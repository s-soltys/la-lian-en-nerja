export type Lang = 'es' | 'pl' | 'en';
export const LANGS: Lang[] = ['es', 'pl', 'en'];
const T = {
  join: { es: 'Pulsa un botón', pl: 'Naciśnij przycisk', en: 'Press a button' },
  start: { es: '¡A jugar!', pl: 'Gramy!', en: "Let's play!" },
  startHint: { es: 'Los dos listos: coger para empezar', pl: 'Gotowi? Chwyć, aby zacząć', en: 'Ready? Press Grab to start' },
  soloHint: { es: 'Coger para empezar. El otro puede entrar cuando quiera.', pl: 'Chwyć, aby zacząć. Drugie dziecko może dołączyć w każdej chwili.', en: 'Press Grab to start. The other child can join any time.' },
  side: { es: 'Joy-Con de lado, uno para cada peque', pl: 'Joy-Con trzymaj bokiem, po jednym dla każdego', en: 'Hold each Joy-Con sideways, one per child' },
  grab: { es: 'Coger', pl: 'Chwyć', en: 'Grab' }, throw: { es: 'Lanzar', pl: 'Rzuć', en: 'Throw' },
  ola: { es: '¡OLA!', pl: 'OLA!', en: 'OLA!' }, jump: { es: 'Saltar', pl: 'Skok', en: 'Jump' }, list: { es: 'Lista', pl: 'Lista', en: 'List' },
  swap: { es: 'Cambiar', pl: 'Zamień', en: 'Swap' }, move: { es: 'Mover', pl: 'Ruch', en: 'Move' },
  todo: { es: 'Travesuras', pl: 'Psoty', en: 'Mischief' }, paused: { es: 'Pausa', pl: 'Pauza', en: 'Paused' },
  resume: { es: 'Seguir', pl: 'Dalej', en: 'Carry on' }, restart: { es: 'Empezar de nuevo', pl: 'Od nowa', en: 'Start over' }, sound: { es: 'Sonido', pl: 'Dźwięk', en: 'Sound' },
  subtitle: { es: 'Navidad en Nerja', pl: 'Święta w Nerji', en: 'Christmas in Nerja' },
  fiesta: { es: '¡FELIZ NAVIDAD!', pl: 'WESOŁYCH ŚWIĄT!', en: 'MERRY CHRISTMAS!' }, fiestaGo: { es: '¡Todo hecho! ¡Corred a la plaza!', pl: 'Wszystko zrobione! Biegiem na plac!', en: 'All done! Run to the plaza!' },
  t_all: { es: 'Saluda a todo el mundo', pl: 'Przywitaj się ze wszystkimi', en: 'Say OLA! to everybody' },
  t_bell: { es: 'Toca la campana', pl: 'Zadzwoń dzwonem', en: 'Ring the church bell' },
  t_hat: { es: 'Ponte un sombrero ajeno', pl: 'Załóż czyjś kapelusz', en: 'Wear a borrowed hat' },
  t_melon: { es: 'Rompe una sandía', pl: 'Rozbij arbuza', en: 'Smash a watermelon' },
  t_soak: { es: 'Moja a la abuela', pl: 'Zmocz babcię', en: 'Soak the abuela' },
  t_tray: { es: 'Asusta al camarero', pl: 'Przestrasz kelnera', en: 'Make the waiter drop his tray' },
  t_chair: { es: 'Quítale la silla a Ramón', pl: 'Zabierz krzesło Ramónowi', en: "Pull away Ramón's chair" },
  t_duck: { es: 'Patito a la fuente', pl: 'Kaczuszka do fontanny', en: 'Rubber duck in the fountain' },
  t_goal: { es: 'Mete un gol', pl: 'Strzel gola', en: 'Score a goal' },
  t_cans: { es: 'Tira todas las latas', pl: 'Strąć wszystkie puszki', en: 'Knock down all the cans' },
  t_fetch: { es: 'Juega con Churro', pl: 'Pobaw się z Churro', en: 'Play fetch with Churro' },
  t_picnic: { es: 'Haz un pícnic', pl: 'Zrób piknik', en: 'Make a picnic' },
  t_fisher: { es: 'Pescador al agua', pl: 'Rybak do wody', en: 'Send the fisherman swimming' },
  t_dance: { es: 'Haz bailar a Papá Noel con la radio', pl: 'Niech Mikołaj zatańczy przy radiu', en: 'Make Santa dance to the radio' },
  t_tree: { es: 'Lleva 3 regalos del trineo al árbol', pl: 'Zanieś 3 prezenty z sań pod choinkę', en: 'Take 3 presents from the sleigh to the tree' },
  t_grump: { es: '¡Pilla a Refunfuño robando y grita OLA!', pl: 'Złap Refunfunia na kradzieży i krzyknij OLA!', en: 'Catch Refunfuño stealing and shout OLA!' },
  t_mega: { es: '¡MEGA OLA los dos a la vez!', pl: 'MEGA OLA razem!', en: 'MEGA OLA, both at once!' }
};
export type Key = keyof typeof T;
let stored: string | null = null;
try { stored = localStorage.getItem('ola-lang'); } catch { /* private window */ }
export let lang: Lang = LANGS.includes(stored as Lang) ? (stored as Lang) : 'es';
export const t = (k: Key) => T[k][lang];
export function setLang(l: Lang) { lang = l; document.documentElement.lang = l; try { localStorage.setItem('ola-lang', l); } catch { /* private window */ } }
