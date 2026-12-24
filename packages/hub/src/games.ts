export type HubLang = 'es' | 'pl' | 'en';

export interface GameCard {
  id: string;
  /** Folder slug under dist/<slug>/ (and /<slug>/ in dev). */
  slug: string;
  emoji: string;
  /** Rich card artwork palette. */
  bg: string;
  accent: string;
  /** Preview screenshots under public/previews/ that crossfade on the card. */
  previews: string[];
  title: Record<HubLang, string>;
  subtitle: Record<HubLang, string>;
  players: Record<HubLang, string>;
  highlights: Record<HubLang, string[]>;
}

/**
 * Central game registry. To add a new game package (`packages/<slug>`),
 * append one card here — the Hub automatically renders it with full Joy-Con & keyboard support.
 */
export const GAMES: GameCard[] = [
  {
    id: 'adventure',
    slug: 'adventure',
    emoji: '🌊',
    bg: 'linear-gradient(145deg, #35b5ab 0%, #2a87a8 55%, #f0b85b 100%)',
    accent: '#35b5ab',
    previews: ['adv-nerja.jpg', 'adv-pila.jpg', 'adv-zabawki.jpg', 'adv-pociag.jpg'],
    title: {
      es: 'Gaia y Elian la lían',
      pl: 'Gaia i Elian psocą',
      en: 'Gaia & Elian Adventure'
    },
    subtitle: {
      es: 'Explora Nerja, Piła, el tren y el cuarto de juguetes',
      pl: 'Zwiedzaj Nerję, Piłę, pociąg i pokój zabawek',
      en: 'Explore Nerja, snowy Piła, the train & toy world'
    },
    players: { es: '1–2 jugadores · Cooperativo', pl: '1–2 graczy · Kooperacja', en: '1–2 Players · Co-op' },
    highlights: {
      es: ['🌊 Nerja', '⛄ Piła', '🧸 Juguetes', '🚂 Tren'],
      pl: ['🌊 Nerja', '⛄ Piła', '🧸 Zabawki', '🚂 Pociąg'],
      en: ['🌊 Nerja', '⛄ Piła', '🧸 Toy World', '🚂 Train']
    }
  },
  {
    id: 'kart',
    slug: 'kart',
    emoji: '🏎️',
    bg: 'linear-gradient(145deg, #ec5ea6 0%, #f08f35 58%, #eebf45 100%)',
    accent: '#ec5ea6',
    previews: ['kart-beach.jpg', 'kart-plaza.jpg', 'kart-stadium.jpg', 'kart-toys.jpg'],
    title: {
      es: '¡Super Kart!',
      pl: 'Super Kart!',
      en: 'Super Kart!'
    },
    subtitle: {
      es: 'Carreras en pantalla dividida con Gaia, Elian, Marta y Hektor',
      pl: 'Wyścigi na podzielonym ekranie: Gaia, Elian, Marta i Hektor',
      en: 'Split-screen racing with Gaia, Elian, Marta & Hektor'
    },
    players: { es: '1–2 jugadores · Pantalla dividida', pl: '1–2 graczy · Split-screen', en: '1–2 Players · Split Screen' },
    highlights: {
      es: ['🏁 6 circuitos', '🚐 13 vehículos', '🏆 Copa', '🎮 Auto-gas'],
      pl: ['🏁 6 tras', '🚐 13 pojazdów', '🏆 Puchar', '🎮 Auto-gaz'],
      en: ['🏁 6 stages', '🚐 13 vehicles', '🏆 Grand Prix', '🎮 Auto-gas']
    }
  }
];
