import { defineConfig, type Plugin } from 'vite';

/**
 * Unified root dev server (`npm run dev`):
 * Serves the Game Hub at `/`, Adventure at `/adventure/`, and Super Kart at `/kart/` on one port,
 * while compiling each game strictly on demand. For isolated single-game dev/build use
 * `npm run dev:kart` / `npm run build:kart` or `npm run dev:adventure` / `npm run build:adventure`.
 */
function multiGameDev(): Plugin {
  const routes: Record<string, string> = {
    '/': '/packages/hub/index.html',
    '/index.html': '/packages/hub/index.html',
    '/adventure': '/packages/adventure/index.html',
    '/adventure/': '/packages/adventure/index.html',
    '/kart': '/packages/kart/index.html',
    '/kart/': '/packages/kart/index.html'
  };
  return {
    name: 'multi-game-dev',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (!req.url) return next();
        const [pathname, qs] = req.url.split('?');
        const target = routes[pathname];
        if (target) req.url = qs ? `${target}?${qs}` : target;
        next();
      });
    }
  };
}

export default defineConfig({
  base: './',
  plugins: [multiGameDev()],
  build: { target: 'es2022', chunkSizeWarningLimit: 5000 }
});
