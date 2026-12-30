import { LEVEL, PL, POL, TOY, TRAIN, type Level } from './level';

export type Lang = 'es' | 'pl' | 'en';
/** In Piła everything is in Polish, and so is wherever they go from there. */
export const LANGS: Lang[] = POL ? ['pl'] : ['es', 'pl', 'en'];
const T = {
  join: { es: 'Pulsa un botón', pl: 'Naciśnij przycisk', en: 'Press a button' },
  start: { es: '¡A jugar!', pl: 'Gramy!', en: "Let's play!" },
  startHint: { es: '¿Listos? Pulsa Coger para empezar', pl: 'Gotowi? Chwyć, aby zacząć', en: 'Ready? Press Grab to start' },
  soloHint: { es: 'Pulsa Coger para empezar. El otro peque puede entrar cuando quiera.', pl: 'Chwyć, aby zacząć. Drugie dziecko może dołączyć w każdej chwili.', en: 'Press Grab to start. The other child can join any time.' },
  side: { es: 'Joy-Con de lado, uno para cada peque', pl: 'Joy-Con trzymaj bokiem, po jednym dla każdego', en: 'Hold each Joy-Con sideways, one per child' },
  grab: { es: 'Coger', pl: 'Chwyć', en: 'Grab' }, throw: { es: 'Lanzar', pl: 'Rzuć', en: 'Throw' },
  ola: { es: '¡HOLA!', pl: 'HOLA!', en: 'HOLA!' }, jump: { es: 'Saltar', pl: 'Skok', en: 'Jump' },
  move: { es: 'Mover', pl: 'Ruch', en: 'Move' },
  todo: { es: 'Travesuras', pl: 'Psoty', en: 'Mischief' },
  resume: { es: 'Seguir', pl: 'Dalej', en: 'Carry on' }, restart: { es: 'Empezar de nuevo', pl: 'Od nowa', en: 'Start over' }, sound: { es: 'Sonido', pl: 'Dźwięk', en: 'Sound' }, full: { es: 'Pantalla completa', pl: 'Pełny ekran', en: 'Fullscreen' },
  title1: { es: 'Gaia y Elian', pl: 'Gaia y Elian', en: 'Gaia y Elian' }, title2: { es: 'la lían en Nerja', pl: 'la lían en Nerja', en: 'la lían en Nerja' },
  subtitle: { es: 'Travesuras de Navidad junto al mar', pl: 'Gaia i Elian psocą się w Nerji', en: 'Christmas mischief by the sea' }, loading: { es: 'Despertando al pueblo…', pl: 'Budzimy miasteczko…', en: 'Waking up the village…' },
  fiesta: { es: '¡FELIZ NAVIDAD!', pl: 'WESOŁYCH ŚWIĄT!', en: 'MERRY CHRISTMAS!' }, fiestaGo: { es: '¡Todo hecho! ¡Corred a la plaza!', pl: 'Wszystko zrobione! Biegiem na plac!', en: 'All done! Run to the plaza!' },
  a_huertos: { es: 'Calle Huertos', pl: 'Calle Huertos', en: 'Calle Huertos' }, a_parking: { es: 'El aparcamiento y el mercadillo', pl: 'Parking i targ', en: 'Car park and market' }, a_park: { es: 'El parque y el molino', pl: 'Plac zabaw i wiatrak', en: 'The park and the windmill' },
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
  t_dress: { es: 'Pruébate ropa en Mish Mash', pl: 'Przebierz się w Mish Mash', en: 'Try on clothes at Mish Mash' },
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
  t_grump: { es: 'Pilla a Refunfuño y grita ¡HOLA!', pl: 'Złap Refunfunia i krzyknij HOLA!', en: 'Catch Refunfuño and shout HOLA!' },
  t_fisher: { es: 'Pescador al agua', pl: 'Rybak do wody', en: 'Send the fisherman swimming' },
  t_dance: { es: 'Haz bailar a Papá Noel', pl: 'Niech Mikołaj zatańczy', en: 'Make Santa dance' },
  t_all: { es: 'Saluda a 20 vecinos', pl: 'Przywitaj się z 20 osobami', en: 'Say HOLA! to 20 people' },
  t_kind: { es: 'Regala algo a 5 personas', pl: 'Daj coś 5 osobom', en: 'Give something to 5 people' },
  t_slip: { es: '¡Que alguien resbale!', pl: 'Niech się ktoś poślizgnie!', en: 'Make somebody slip' },
  t_radio: { es: 'Cambia 5 canciones en las radios', pl: 'Włącz 5 piosenek w radiach', en: 'Tune the radios to 5 songs' },
  t_mess: { es: 'Pringa a 4 personas', pl: 'Upaćkaj 4 osoby', en: 'Make a mess of 4 people' },
  t_whoopee: { es: 'Pon el cojín pedorro', pl: 'Podłóż poduszkę pierdziuszkę', en: 'Use the whoopee cushion' },
  t_geyser: { es: 'Patea la boca de riego y súbete al géiser', pl: 'Kopnij hydrant i wyskocz na fontannie', en: 'Kick the hydrant and ride the fountain' },
  t_pinata: { es: 'Rompe la piñata', pl: 'Rozbij piniatę', en: 'Break the piñata' },
  t_bolos: { es: 'Haz un pleno en la bolera', pl: 'Zbij wszystkie kręgle', en: 'Bowl a strike' }, t_molino: { es: 'Da una vuelta en las aspas del molino', pl: 'Zrób kółko na skrzydłach wiatraka', en: 'Ride the windmill all the way round' }, t_huevo: { es: 'Asusta a una gallina: ¡un huevo!', pl: 'Nastrasz kurę: będzie jajko!', en: 'Startle a hen into laying an egg' }, t_salto: { es: 'Vuela por una rampa sobre ruedas', pl: 'Przeleć nad rampą na kółkach', en: 'Fly off a ramp on wheels' },
  t_domino: { es: 'Tira todas las fichas de dominó', pl: 'Przewróć wszystkie domina', en: 'Topple all the dominoes' },
  a_dom: { es: 'La casa', pl: 'Dom pełen zabawek', en: 'The house' }, a_podworko: { es: 'El patio', pl: 'Podwórko', en: 'The yard' }, a_ulica: { es: 'La calle', pl: 'Nasza ulica', en: 'The street' }, a_stadion: { es: 'El estadio', pl: 'Stadion', en: 'The stadium' }, a_las: { es: 'El bosque', pl: 'Las', en: 'The forest' },
  t_golebie: { es: 'Suelta las palomas', pl: 'Wypuść gołębie dziadka', en: "Let grandpa's pigeons out" }, t_sniezka: { es: 'Bolas de nieve a 5 personas', pl: 'Traf śnieżką 5 osób', en: 'Hit 5 people with snowballs' }, t_sanki: { es: 'Baja la cuesta en trineo', pl: 'Zjedź z górki na sankach', en: 'Sledge down the hill' },
  a_noc: { es: 'De noche y de viaje', pl: 'Nocą i w drogę', en: 'After dark, and away' },
  t_swietlik: { es: 'Atrapa 5 luciérnagas de noche', pl: 'Złap 5 świetlików po zmroku', en: 'Catch 5 fireflies after dark' }, t_spioch: { es: 'Despierta a un dormilón de noche', pl: 'Obudź w nocy śpiocha', en: 'Wake a sleepyhead at night' }, t_fuegos: { es: 'Fuegos artificiales de noche', pl: 'Odpal nocą fajerwerki', en: 'Set off fireworks at night' }, t_viaje: { es: 'Coge el tren', pl: 'Wsiądź do pociągu', en: 'Take the train' }, t_caja_magica: { es: 'Métete en la caja mágica', pl: 'Wskocz do magicznego pudła', en: 'Climb into the magic box' },
  a_lozko: { es: 'La cama y la estantería', pl: 'Łóżko i regał', en: 'The bed and the shelf' }, a_dywan: { es: 'La alfombra de la ciudad', pl: 'Dywan z ulicami', en: 'The street rug' }, a_zamek: { es: 'El castillo de bloques', pl: 'Zamek z klocków', en: 'The castle of bricks' }, a_dino: { es: 'Dinosaurios y barreño', pl: 'Dinozaury i miska', en: 'Dinosaurs and the tub' }, a_papel: { es: 'La mesa de dibujo', pl: 'Kącik rysowania', en: 'The drawing corner' }, a_musica: { es: 'La orquesta', pl: 'Orkiestra', en: 'The band' }, a_domek: { es: 'La casa de muñecas', pl: 'Domek dla lalek', en: 'The dollhouse' },
  t_oso: { es: 'Despierta al oso gigante', pl: 'Obudź wielkiego misia', en: 'Wake the giant teddy' }, t_tirolina: { es: 'Tírate en percha desde la cama', pl: 'Zjedź z łóżka na wieszaku', en: 'Ride a coat hanger off the bed' }, t_pelusas: { es: 'Asusta 5 pelusas', pl: 'Przestrasz 5 kłębków kurzu', en: 'Startle 5 dust bunnies' }, t_luz: { es: 'Apaga la luz', pl: 'Zgaś światło', en: 'Switch off the light' }, t_canicas: { es: 'Echa canicas por el circuito', pl: 'Puść kulki po torze', en: 'Send marbles down the run' },
  t_avion: { es: 'Vuela en la avioneta', pl: 'Przeleć się samolotem', en: 'Fly the toy plane' }, t_torre: { es: 'Derriba la torre', pl: 'Zburz wieżę', en: 'Knock down the tower' }, t_volcan: { es: 'Despierta al volcán', pl: 'Obudź wulkan', en: 'Wake the volcano' }, t_dino: { es: 'Cabalga un dinosaurio', pl: 'Pogalopuj na dinozaurze', en: 'Gallop on a dinosaur' }, t_patitos: { es: 'Lleva 4 patitos al agua', pl: 'Zaprowadź 4 kaczuszki do wody', en: 'Lead 4 ducklings to the water' },
  t_dibujo: { es: 'Dibuja con una cera', pl: 'Narysuj coś kredką', en: 'Draw with a crayon' }, t_huellas: { es: 'Deja huellas de pintura', pl: 'Zostaw kolorowe ślady stóp', en: 'Leave painted footprints' }, t_iman: { es: 'Atrae 5 cosas con el imán', pl: 'Przyciągnij magnesem 5 rzeczy', en: 'Catch 5 things with the magnet' }, t_caja: { es: 'Dale cuerda a la caja de música', pl: 'Nakręć pozytywkę', en: 'Wind the music box' }, t_peonza: { es: 'Gira en la peonza', pl: 'Zakręć się na bąku', en: 'Spin on the top' }, t_pajac: { es: 'Abre la caja sorpresa', pl: 'Otwórz pudełko z pajacem', en: 'Open the jack-in-the-box' },
  t_amigos: { es: 'Junta 5 parejas de juguetes', pl: 'Zaprzyjaźnij 5 par zabawek', en: 'Make 5 pairs of toys play' }, t_desfile: { es: 'Haz un desfile de 5 juguetes', pl: 'Poprowadź paradę 5 zabawek', en: 'Lead a parade of 5 toys' }, t_cuerda: { es: 'Da cuerda a 3 juguetes', pl: 'Nakręć 3 zabawki', en: 'Wind up 3 toys' }, t_globo: { es: 'Regala un globo: ¡a volar!', pl: 'Daj zabawce balon: poleci!', en: 'Give a toy a balloon: it flies!' },
  a_pociag: { es: 'En el tren', pl: 'W pociągu', en: 'On the train' }, t_wegiel: { es: 'Echa carbón a la caldera', pl: 'Dorzuć węgla do pieca', en: 'Shovel coal into the fire' }, t_gwizd: { es: 'Haz sonar el silbato', pl: 'Zagwiżdż gwizdkiem', en: 'Blow the whistle' }, t_dach: { es: 'Corre por los techos', pl: 'Przebiegnij po dachach', en: 'Run along the roofs' }, t_walizki: { es: 'Guarda 4 maletas en el furgón', pl: 'Zanieś 4 walizki do bagażowego', en: 'Stow 4 suitcases in the van' }, t_bilet: { es: 'Dale un billete al revisor', pl: 'Daj konduktorowi bilet', en: 'Hand the guard a ticket' }, t_bufet: { es: 'Lleva comida a 3 pasajeros', pl: 'Poczęstuj 3 pasażerów', en: 'Bring food to 3 passengers' },
  a_kiez: { es: 'La calle del barrio', pl: 'Ulica i Kiez', en: 'Kiez street' }, a_tor: { es: 'Puerta de Brandeburgo y Tiergarten', pl: 'Brama Brandenburska i Tiergarten', en: 'Brandenburg Gate & Tiergarten' }, a_alex: { es: 'Alexanderplatz y la torre', pl: 'Alexanderplatz i wieża', en: 'Alexanderplatz & TV Tower' }, a_mauer: { es: 'Mauerpark y karaoke', pl: 'Mauerpark i karaoke', en: 'Mauerpark & karaoke' }, a_spree: { es: 'El Spree y el muro pintado', pl: 'Szprewa i kolorowy mur', en: 'The Spree & painted wall' },
  t_ampel: { es: 'Haz bailar al hombrecito del semáforo', pl: 'Roztańcz ludzika na światłach', en: 'Make the crossing man dance' }, t_mural: { es: 'Pinta los 4 paneles del muro', pl: 'Pomaluj 4 panele muru', en: 'Paint all 4 wall panels' }, t_pfand: { es: 'Mete 5 botellas en la máquina Pfand', pl: 'Wrzuć 5 butelek do automatu Pfand', en: 'Return 5 Pfand bottles' }, t_torre_tv: { es: 'Baja por el tobogán de la torre', pl: 'Zjedź zjeżdżalnią z wieży TV', en: 'Ride the TV tower spiral slide' }, t_karaoke: { es: 'Canta ¡HOLA! en el karaoke', pl: 'Zaśpiewaj HEJ! na karaoke', en: 'Sing HOLA! at karaoke' }, t_jabali: { es: 'Asusta a los jabalíes del parque', pl: 'Przepędź dziki w parku', en: 'Startle the park boars' }, t_salchicha: { es: 'Lleva 3 currywurst a vecinos', pl: 'Zanieś 3 currywursty ludziom', en: 'Bring 3 currywursts to people' }, t_swan: { es: 'Pasea en barca cisne por el Spree', pl: 'Popłyń łabędziem po Szprewie', en: 'Ride a swan boat on the Spree' },
  a_z_camp: { es: 'El refugio y el jardín seguro', pl: 'Bezpieczny dom i ogród', en: 'Parent Safehouse & Garden' }, a_z_forest: { es: 'El bosque encantado', pl: 'Zaczarowany las', en: 'Woodland Forest' }, a_z_beach: { es: 'La cala del naufragio', pl: 'Plaża i wrak statku', en: 'Cove Beach & Shipwreck' }, a_z_plaza: { es: 'La plaza burbuja', pl: 'Plac Bąbelków', en: 'Bubble Plaza' }, a_z_park: { es: 'El parque de juegos', pl: 'Park zabaw', en: 'West Park' },
  t_z_bubble: { es: 'Atrapa 5 zombis en burbujas', pl: 'Złap 5 zombi w bąbelki', en: 'Trap 5 zombies in soap bubbles' }, t_z_splash: { es: 'Moja a 5 zombis con globos de agua', pl: 'Ochlaj 5 zombi balonami z wodą', en: 'Splash 5 zombies with water balloons' }, t_z_jelly: { es: 'Invita a 3 gelatinas de cerebro', pl: 'Poczęstuj zombi 3 galaretkami', en: 'Feed 3 brain jellies to zombies' }, t_z_garlic: { es: 'Asusta a 3 zombis con pan de ajo', pl: 'Odstrasz 3 zombi chlebem czosnkowym', en: 'Scare 3 zombies with garlic bread' }, t_z_disco: { es: 'Haz bailar a los zombis en la disco', pl: 'Roztańcz zombi na dyskotece', en: 'Make zombies dance at the disco' }, t_z_garden: { es: 'Riega los 3 bancales de ajo del jardín', pl: 'Podlej 3 grządki czosnku w ogrodzie', en: 'Water 3 Safe Garden garlic beds' }, t_z_hose: { es: 'Rellena globos en la bomba y moja un zombi', pl: 'Napełnij balon przy pompce i ochlap zombi', en: 'Refill water balloons and splash a zombie' }, t_z_pump: { es: 'Enciende 5 calabazas sonrientes', pl: 'Zapal 5 uśmiechniętych dyń', en: 'Light 5 smiling jack-o’-lanterns' }, t_z_shroom: { es: 'Salta en 3 setas gigantes', pl: 'Podskocz na 3 wielkich grzybach', en: 'Bounce on 3 giant mushrooms' }, t_z_tomb: { es: 'Despierta al zombi bailarín del cementerio', pl: 'Obudź tańczącego zombi przy nagrobku', en: 'Wake the goofy graveyard zombie' }, t_z_cannon: { es: 'Dispara el cañón de burbujas pirata', pl: 'Wystrzel z pirackiej armaty bąbelkowej', en: 'Fire the shipwreck bubble cannon' }, t_z_tower: { es: 'Toca la campana del reloj', pl: 'Zadzwoń dzwonem na wieży', en: 'Ring the clocktower bell' }, t_z_lab: { es: 'Haz burbujear el caldero del Prof. Z', pl: 'Odpal kocioł bąbelkowy Prof. Z', en: 'Erupt Professor Z’s bubble cauldron' }, t_z_boat: { es: 'Pasea en barca por la cala', pl: 'Popłyń łódką po zatoce', en: 'Ride a cove boat on the sea' }, t_z_wave: { es: 'Aguanta una ola zombi traviesa', pl: 'Przetrwaj psotną falę zombi', en: 'Survive a silly zombie wave' }, t_z_safe: { es: 'Escóndete con mamá o papá en la ola', pl: 'Schowaj się u rodziców w trakcie fali', en: 'Hide with parents during a wave' }, t_z_clean: { es: 'Límpiate el pringue zombi', pl: 'Zmyj zielony śluz zombi', en: 'Wash off green zombie tickle-slime' },
  night: { es: 'Que sea de noche 🌙', pl: 'Niech będzie noc 🌙', en: 'Make it night 🌙' }, dawn: { es: 'Que sea de día ☀️', pl: 'Niech będzie dzień ☀️', en: 'Make it day ☀️' },
  t_mega: { es: '¡MEGA HOLA juntos o 3 veces!', pl: 'MEGA HOLA razem albo 3× szybko!', en: 'MEGA HOLA, together or 3× fast!' }
};
export type Key = keyof typeof T;
/** What is called something else in Piła. */
const P: Partial<Record<Key, string>> = {
  t_swietlik: 'Złap 5 spadających gwiazd',
  ola: 'HEJ!', title1: 'Gaia i Elian', title2: 'psocą w Pile', subtitle: 'Zimowe psoty w śniegu', loading: 'Rozpalamy w piecu…', fiestaGo: 'Wszystko zrobione! Biegiem na podwórko!',
  t_tree: 'Zanieś 3 prezenty pod choinkę', t_baby: 'Rozśmiesz Dafne', t_dress: 'Przebierz się przy szafie', t_chair: 'Zabierz krzesło dziadkowi', t_huevo: 'Nastrasz kurę: będzie jajko!', t_king: 'Załóż bałwanowi czapkę', t_train: 'Przejedź się kuligiem', t_hat: 'Załóż czyjąś czapkę', t_fetch: 'Porzucaj psu patyk', t_picnic: 'Przynieś 3 smakołyki do ogniska', t_all: 'Przywitaj się z 20 osobami', t_mega: 'MEGA HEJ razem albo 3× szybko!', t_lap: 'Okrążenie bieżni autkiem na pedały', t_hoop: 'Traf piłką do kosza przy podjeździe'
};
let stored: string | null = null;
try { stored = POL ? 'pl' : localStorage.getItem('ola-lang'); } catch { /* private window */ }
export let lang: Lang = LANGS.includes(stored as Lang) ? (stored as Lang) : 'es';
/** What is called something else among the toys, and on the train. */
const O: Partial<Record<Level, Partial<Record<Key, Record<Lang, string>>>>> = {
  zabawki: {
    title2: { es: 'la lían entre juguetes', pl: 'la lían entre juguetes', en: 'la lían entre juguetes' }, subtitle: { es: 'Pequeños como un soldadito de plomo', pl: 'Mali jak ołowiane żołnierzyki', en: 'No taller than a tin soldier' }, loading: { es: 'Despertando a los juguetes…', pl: 'Budzimy zabawki…', en: 'Waking up the toys…' }, fiesta: { es: '¡FIESTA DE JUGUETES!', pl: 'BAL ZABAWEK!', en: 'TOY PARTY!' }, fiestaGo: { es: '¡Todo hecho! ¡Corred a la alfombra!', pl: 'Wszystko zrobione! Biegiem na dywan!', en: 'All done! Run to the rug!' },
    t_all: { es: 'Saluda a 20 juguetes', pl: 'Przywitaj się z 20 zabawkami', en: 'Say HOLA! to 20 toys' }, t_kind: { es: 'Regala algo a 5 juguetes', pl: 'Daj coś 5 zabawkom', en: 'Give something to 5 toys' }, t_king: { es: 'Ponle un sombrero al general', pl: 'Załóż generałowi czapkę', en: 'Put a hat on the general' }, t_picnic: { es: 'Lleva 3 cosas ricas a la merienda', pl: 'Przynieś 3 smakołyki na herbatkę', en: 'Bring 3 treats to the tea party' }, t_dress: { es: 'Pruébate ropa en la casita', pl: 'Przebierz się w domku', en: 'Dress up in the dollhouse' }, t_bolos: { es: 'Haz un pleno', pl: 'Zbij wszystkie kręgle', en: 'Bowl a strike' }, t_huevo: { es: 'Rompe un huevo de dinosaurio', pl: 'Rozbij jajko dinozaura', en: 'Hatch a dinosaur egg' },
    t_swietlik: { es: 'A oscuras, atrapa 5 estrellas', pl: 'Po ciemku złap 5 gwiazdek', en: 'Catch 5 stars in the dark' }, t_train: { es: 'Súbete al tren de madera', pl: 'Przejedź się drewnianą kolejką', en: 'Ride the wooden train' }
  },
  pociag: { title2: { es: 'la lían en el tren', pl: 'la lían en el tren', en: 'la lían en el tren' }, subtitle: { es: 'De la playa a la nieve', pl: 'Z plaży w śniegi', en: 'From the beach to the snow' }, loading: { es: '¡Viajeros al tren!', pl: 'Proszę wsiadać!', en: 'All aboard!' }, fiestaGo: { es: '¡Todo hecho!', pl: 'Wszystko zrobione!', en: 'All done!' }, t_all: { es: 'Saluda a 6 pasajeros', pl: 'Przywitaj 6 pasażerów', en: 'Say HOLA! to 6 passengers' }, t_kind: { es: 'Regala algo a 3 pasajeros', pl: 'Daj coś 3 pasażerom', en: 'Give something to 3 passengers' } },
  berlin: {
    title2: { es: 'la lían en Berlín', pl: 'psocą w Berlinie', en: 'go wild in Berlin' },
    subtitle: { es: 'Tarde de verano junto al Spree', pl: 'Letnie popołudnie nad Szprewą', en: 'Late-summer mischief by the Spree' },
    loading: { es: 'Despertando a Berlín…', pl: 'Jedziemy do Berlina…', en: 'Heading to Berlin…' },
    fiesta: { es: '¡FIESTA EN BERLÍN!', pl: 'IMPREZA W BERLINIE!', en: 'BERLIN PARTY!' },
    fiestaGo: { es: '¡Todo hecho! ¡A la playa del Spree!', pl: 'Wszystko zrobione! Nad Szprewę!', en: 'All done! Run to the Spree beach!' },
    t_king: { es: 'Ponle un sombrero al oso', pl: 'Załóż misiowi kapelusz', en: 'Put a hat on the Berlin bear' },
    t_train: { es: 'Súbete al metro U-Bahn', pl: 'Przejedź się metrem U-Bahn', en: 'Ride the underground U-Bahn' },
    t_all: { es: 'Saluda a 15 berlineses', pl: 'Przywitaj 15 osób', en: 'Say HOLA! to 15 people' },
    t_picnic: { es: 'Lleva 3 cosas al pícnic', pl: 'Przynieś 3 rzeczy na piknik', en: 'Bring 3 treats to the picnic' }
  },
  zombie: {
    title2: { es: 'entre zombis de burbujas', pl: 'w świecie wesołych zombi', en: 'in Bubble Zombie World' },
    subtitle: { es: 'Playa, bosque, jardín seguro y zombis bobos', pl: 'Plaża, las, bezpieczny ogród i śmieszne zombi', en: 'Beach, forest, safe garden & silly zombies' },
    loading: { es: 'Inflando las burbujas…', pl: 'Dmuchamy bąbelki…', en: 'Blowing giant soap bubbles…' },
    fiesta: { es: '¡FIESTA ZOMBI!', pl: 'BAL WESOŁYCH ZOMBI!', en: 'ZOMBIE PARTY!' },
    fiestaGo: { es: '¡Todo hecho! ¡A bailar al jardín seguro!', pl: 'Wszystko zrobione! Tańczymy w ogrodzie!', en: 'All done! Dance in the safe garden!' },
    t_all: { es: 'Saluda a 15 vecinos', pl: 'Przywitaj 15 osób', en: 'Say HOLA! to 15 islanders' },
    t_soak: { es: 'Moja a la abuela en la playa', pl: 'Zmocz babcię na plaży', en: 'Soak abuela at the beach' },
    t_dress: { es: 'Pruébate ropa en el refugio', pl: 'Przebierz się w bezpiecznym domu', en: 'Try on clothes in the Safehouse' },
    t_king: { es: 'Ponle un sombrero a la estatua zombi', pl: 'Załóż kapelusz pomnikowi zombi', en: 'Put a hat on the zombie statue' },
    t_picnic: { es: 'Lleva 3 cosas a la hoguera del bosque', pl: 'Przynieś 3 smakołyki do ogniska w lesie', en: 'Bring 3 treats to the forest campfire' }
  }
};
const HOME: Partial<Record<Key, string>> = { ola: 'HEJ!', title1: 'Gaia i Elian', title2: TOY ? 'psocą wśród zabawek' : 'psocą w pociągu', t_mega: 'MEGA HEJ razem albo 3× szybko!' };
export const t = (k: Key) => (PL && P[k]) || (POL && (TOY || TRAIN) && HOME[k]) || (O[LEVEL]?.[k] ?? T[k])[lang];
export function setLang(l: Lang) { lang = l; document.documentElement.lang = l; if (POL) return; try { localStorage.setItem('ola-lang', l); } catch { /* private window */ } }
