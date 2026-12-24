import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig(({ command }) => ({
  base: './',
  publicDir: command === 'serve' ? resolve(__dirname, '../../public') : false,
  build: {
    target: 'es2022',
    outDir: resolve(__dirname, '../../dist/adventure'),
    emptyOutDir: true,
    chunkSizeWarningLimit: 5000
  }
}));
