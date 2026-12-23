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
  title1: { es: 'Gaia y Elian', pl: 'Gaia y Elian', en: 'Gaia y Elian' }, title2: { es: 'la lían en Nerja', pl: 'la lían en Nerja', en: 'la lían en Nerja' },
  subtitle: { es: 'Travesuras de Navidad junto al mar', pl: 'Gaia i Elian psocą się w Nerji', en: 'Christmas mischief by the sea' }, loading: { es: 'Despertando al pueblo…', pl: 'Budzimy miasteczko…', en: 'Waking up the village…' },
  fiesta: { es: '¡FELIZ NAVIDAD!', pl: 'WESOŁYCH ŚWIĄT!', en: 'MERRY CHRISTMAS!' }, fiestaGo: { es: '¡Todo hecho! ¡Corred a la plaza!', pl: 'Wszystko zrobione! Biegiem na plac!', en: 'All done! Run to the plaza!' },
  a_huertos: { es: 'Calle Huertos', pl: 'Calle Huertos', en: 'Calle Huertos' }, a_parking: { es: 'El aparcamiento y el mercadillo', pl: 'Parking i targ', en: 'Car park and market' }, a_park: { es: 'El parque', pl: 'Plac zabaw', en: 'The park' },
  a_plaza: { es: 'Calle Pintada y la plaza', pl: 'Calle Pintada i plac', en: 'Calle Pintada and the plaza' }, a_balcon: { es: 'Balcón de Europa', pl: 'Balcón de Europa', en: 'Balcón de Europa' }, a_beach: { es: 'La playa', pl: 'Plaża', en: 'The beach' }, a_all: { es: 'Por todas partes', pl: 'Wszędzie', en: 'Everywhere' },
  t_ring: { es: 'Llama a 3 timbres y corre', pl: 'Zadzwoń do 3 drzwi i w nogi', en: 'Ring 3 doorbells and run' },
  t_soak: { es: 'Moja a la abuela', pl: 'Zmocz babcię', en: 'Soak the abuela' },
  t_hat: { es: 'Ponte un sombrero ajeno', pl: 'Załóż czyjś kapelusz', en: 'Wear a borrowed hat' },
  t_melon: { es: 'Rompe una sandía', pl: 'Rozbij arbuza', en: 'Smash a watermelon' },
  t_alarm: { es: 'Haz pitar 3 coches', pl: 'Włącz alarm w 3 autach', en: 'Set off 3 car alarms' },
  t_lap: { es: 'Una vuelta en coche de pedales', pl: 'Okrążenie autkiem na pedały', en: 'Drive a lap in a pedal car' },
  t_train: { es: 'Súbete al trenecito', pl: 'Przejedź się ciuchcią', en: 'Ride the little train' },
  t_goal: { es: 'Mete un gol', pl: 'Strzel gola', en: 'Score a goal' },
  t_hoop: { es: 'Encesta una pelota', pl: 'Traf piłką do kosza', en: 'Throw a ball through the hoop' },
  t_cans: { es: 'Tira todas las latas', pl: 'Strąć wszystkie puszki', en: 'Knock down all the cans' },
  t_fetch: { es: 'Juega con Churro', pl: 'Pobaw się z Churro', en: 'Play fetch with Churro' },
  t_picnic: { es: 'Haz un pícnic', pl: 'Zrób piknik', en: 'Make a picnic' },
  t_dress: { es: 'Cambia de ropa en Mish Mash', pl: 'Przebierz się w Mish Mash', en: 'Try on clothes at Mish Mash' },
  t_baby: { es: 'Haz reír a Dafne', pl: 'Rozśmiesz Dafne', en: 'Make Dafne laugh' },
  t_bell: { es: 'Toca la campana', pl: 'Zadzwoń dzwonem', en: 'Ring the church bell' },
  t_foam: { es: 'Jabón a la fuente', pl: 'Mydło do fontanny', en: 'Soap in the fountain' },
  t_tree: { es: 'Lleva 3 regalos al árbol', pl: 'Zanieś 3 prezenty pod choinkę', en: 'Take 3 presents to the tree' },
  t_tray: { es: 'Asusta al camarero', pl: 'Przestrasz kelnera', en: 'Make the waiter drop his tray' },
  t_chair: { es: 'Quítale la silla a Ramón', pl: 'Zabierz krzesło Ramónowi', en: "Pull away Ramón's chair" },
  t_piano: { es: 'Pisa todas las teclas del piano', pl: 'Nadepnij wszystkie klawisze', en: 'Step on every piano key' },
  t_king: { es: 'Ponle un sombrero al rey', pl: 'Załóż królowi kapelusz', en: 'Put a hat on the king' },
  t_cannon: { es: '¡Dispara el cañón!', pl: 'Wystrzel z armaty!', en: 'Fire the cannon!' },
  t_dolphin: { es: 'Busca delfines con el catalejo', pl: 'Znajdź delfiny przez lunetę', en: 'Spot dolphins with the telescope' },
  t_grump: { es: 'Pilla a Refunfuño y grita ¡OLA!', pl: 'Złap Refunfunia i krzyknij OLA!', en: 'Catch Refunfuño and shout OLA!' },
  t_fisher: { es: 'Pescador al agua', pl: 'Rybak do wody', en: 'Send the fisherman swimming' },
  t_dance: { es: 'Haz bailar a Papá Noel', pl: 'Niech Mikołaj zatańczy', en: 'Make Santa dance' },
  t_all: { es: 'Saluda a 20 vecinos', pl: 'Przywitaj się z 20 osobami', en: 'Say OLA! to 20 people' },
  t_kind: { es: 'Regala algo a 5 personas', pl: 'Daj coś 5 osobom', en: 'Give something to 5 people' },
  t_slip: { es: '¡Que alguien resbale!', pl: 'Niech się ktoś poślizgnie!', en: 'Make somebody slip' },
  t_mega: { es: '¡MEGA OLA los dos a la vez!', pl: 'MEGA OLA razem!', en: 'MEGA OLA, both at once!' }
};
export type Key = keyof typeof T;
let stored: string | null = null;
try { stored = localStorage.getItem('ola-lang'); } catch { /* private window */ }
export let lang: Lang = LANGS.includes(stored as Lang) ? (stored as Lang) : 'es';
export const t = (k: Key) => T[k][lang];
export function setLang(l: Lang) { lang = l; document.documentElement.lang = l; try { localStorage.setItem('ola-lang', l); } catch { /* private window */ } }
