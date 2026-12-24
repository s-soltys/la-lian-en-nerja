import '@fontsource/baloo-2/latin-800.css';
import '@fontsource/baloo-2/latin-ext-800.css';
import '@fontsource/patrick-hand/latin-400.css';
import '@fontsource/patrick-hand/latin-ext-400.css';
import './hub.css';
import { input } from '@kids/core/input';
import { goGame } from '@kids/core/paths';
import { GAMES, type HubLang } from './games';

// Preserve direct legacy links like ?game=kart or ?level=pila seamlessly.
const q = new URLSearchParams(location.search);
if (q.get('game') === 'kart') {
  goGame('kart');
} else if (q.get('level')) {
  goGame('adventure', `level=${encodeURIComponent(q.get('level')!)}`);
}

const LANGS: HubLang[] = ['es', 'pl', 'en'];
const UI_TXT = {
  heading: { es: '¡A jugar en familia!', pl: 'Rodzinne Granie!', en: 'Family Game Box!' },
  sub: { es: 'Elige un juego con el mando, teclado o ratón', pl: 'Wybierz grę padem, klawiaturą lub myszką', en: 'Pick a game with Joy-Con, keyboard or mouse' },
  play: { es: '¡Jugar!', pl: 'Graj!', en: 'Play!' },
  tip: { es: 'Joy-Con de lado · Izq/Der elige · Botón izquierdo o Enter empieza', pl: 'Joy-Con bokiem · Lewo/Prawo wybiera · Lewy przycisk lub Enter startuje', en: 'Sideways Joy-Con · Left/Right selects · Left button or Enter starts' },
  more: { es: '✨ Más juegos próximamente…', pl: '✨ Więcej gier już wkrótce…', en: '✨ More games coming soon…' }
} as const;

let lang: HubLang = 'es';
try {
  const saved = localStorage.getItem('ola-lang') as HubLang | null;
  if (saved && LANGS.includes(saved)) lang = saved;
} catch { /* ignore */ }

let selected = 0;
const slideIdx = GAMES.map(() => 0);
const previewBase = import.meta.env.DEV ? '/previews/' : './previews/';

function launch(idx: number) {
  const g = GAMES[idx];
  if (!g) return;
  goGame(g.slug);
}

function render() {
  document.documentElement.lang = lang;
  document.title = UI_TXT.heading[lang];
  const root = document.querySelector<HTMLElement>('#hub')!;

  root.innerHTML = `
    <div class="hub-bg" aria-hidden="true">
      <div class="cloud c1"></div>
      <div class="cloud c2"></div>
      <div class="cloud c3"></div>
    </div>
    <main class="hub-wrap">
      <header class="hub-top">
        <div class="hub-brand">
          <h1>${UI_TXT.heading[lang]}</h1>
          <p>${UI_TXT.sub[lang]}</p>
        </div>
        <nav class="hub-langs">
          ${LANGS.map(l => `<button data-l="${l}" class="${l === lang ? 'on' : ''}">${{ es: 'Español', pl: 'Polski', en: 'English' }[l]}</button>`).join('')}
        </nav>
      </header>

      <section class="hub-grid" role="list">
        ${GAMES.map((g, i) => `
          <article class="hub-card ${i === selected ? 'on' : ''}" data-i="${i}" style="--card-accent:${g.accent}" role="listitem" tabindex="0">
            <div class="hub-art" style="background:${g.bg}">
              <div class="hub-slides">
                ${g.previews.map((src, s) => `<img src="${previewBase}${src}" alt="" loading="${s === 0 ? 'eager' : 'lazy'}" class="${s === slideIdx[i] ? 'active' : ''}">`).join('')}
              </div>
              <div class="hub-scrim"></div>
              <span class="hub-badge">${g.emoji}</span>
              <span class="hub-players">${g.players[lang]}</span>
              <div class="hub-dots" aria-hidden="true">
                ${g.previews.map((_, s) => `<i class="${s === slideIdx[i] ? 'active' : ''}"></i>`).join('')}
              </div>
            </div>
            <div class="hub-body">
              <h2>${g.title[lang]}</h2>
              <p>${g.subtitle[lang]}</p>
              <ul class="hub-tags">
                ${g.highlights[lang].map(h => `<li>${h}</li>`).join('')}
              </ul>
              <button class="hub-play" data-play="${i}">${UI_TXT.play[lang]} →</button>
            </div>
          </article>
        `).join('')}
      </section>

      <footer class="hub-foot">
        <span class="hub-more">${UI_TXT.more[lang]}</span>
        <p class="hub-tip">${UI_TXT.tip[lang]}</p>
      </footer>
    </main>
  `;

  document.querySelectorAll<HTMLElement>('.hub-langs button').forEach(b => {
    b.onclick = () => {
      lang = b.dataset.l as HubLang;
      try { localStorage.setItem('ola-lang', lang); } catch { /* ignore */ }
      render();

// Staggered crossfade slideshow for every game card
GAMES.forEach((g, i) => {
  if (g.previews.length < 2) return;
  const advance = () => {
    slideIdx[i] = (slideIdx[i] + 1) % g.previews.length;
    const card = document.querySelector(`.hub-card[data-i="${i}"]`);
    if (!card) return;
    card.querySelectorAll('.hub-slides img').forEach((img, s) => img.classList.toggle('active', s === slideIdx[i]));
    card.querySelectorAll('.hub-dots i').forEach((dot, s) => dot.classList.toggle('active', s === slideIdx[i]));
  };
  setTimeout(() => {
    advance();
    setInterval(advance, 3800);
  }, 2200 + i * 1900);
});
    };
  });

  document.querySelectorAll<HTMLElement>('.hub-card').forEach(card => {
    const i = Number(card.dataset.i);
    card.onmouseenter = () => { if (selected !== i) { selected = i; syncSelection(); } };
    card.onclick = () => launch(i);
  });
}

function syncSelection() {
  document.querySelectorAll<HTMLElement>('.hub-card').forEach(c => {
    c.classList.toggle('on', Number(c.dataset.i) === selected);
  });
}

addEventListener('keydown', e => {
  if (e.code === 'ArrowRight' || e.code === 'KeyD') { selected = (selected + 1) % GAMES.length; syncSelection(); }
  else if (e.code === 'ArrowLeft' || e.code === 'KeyA') { selected = (selected - 1 + GAMES.length) % GAMES.length; syncSelection(); }
  else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyF') { launch(selected); }
});

render();

// Staggered crossfade slideshow for every game card
GAMES.forEach((g, i) => {
  if (g.previews.length < 2) return;
  const advance = () => {
    slideIdx[i] = (slideIdx[i] + 1) % g.previews.length;
    const card = document.querySelector(`.hub-card[data-i="${i}"]`);
    if (!card) return;
    card.querySelectorAll('.hub-slides img').forEach((img, s) => img.classList.toggle('active', s === slideIdx[i]));
    card.querySelectorAll('.hub-dots i').forEach((dot, s) => dot.classList.toggle('active', s === slideIdx[i]));
  };
  setTimeout(() => {
    advance();
    setInterval(advance, 3800);
  }, 2200 + i * 1900);
});

// Joy-Con & Gamepad navigation loop
const tick = () => {
  requestAnimationFrame(tick);
  input.update(true);
  const c = input.state;
  if (c.some(x => x.hit.right || x.hit.down)) {
    selected = (selected + 1) % GAMES.length;
    syncSelection();
  } else if (c.some(x => x.hit.left || x.hit.up)) {
    selected = (selected - 1 + GAMES.length) % GAMES.length;
    syncSelection();
  } else if (c.some((x, i) => input.slots[i] && (x.hit.grab || x.hit.jump))) {
    launch(selected);
  }
};
requestAnimationFrame(tick);
Object.assign(window, { hub: { GAMES, launch, select: (i: number) => { selected = i; syncSelection(); } } });
