import { defineConfig, type Plugin } from 'vite';

/** Serves the adventure game directly at `/`. */
function adventureDev(): Plugin {
  return {
    name: 'adventure-dev',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (!req.url) return next();
        const [pathname, qs] = req.url.split('?');
        if (pathname === '/' || pathname === '/index.html') {
          req.url = qs ? `/packages/adventure/index.html?${qs}` : '/packages/adventure/index.html';
        }
        next();
      });
    }
  };
}

export default defineConfig({
  base: './',
  plugins: [adventureDev()],
  build: { target: 'es2022', chunkSizeWarningLimit: 5000 }
});
