import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  base: './',
  publicDir: resolve(__dirname, '../../public'),
  build: {
    target: 'es2022',
    outDir: resolve(__dirname, '../../dist'),
    // Keep independently built games (dist/adventure/, dist/kart/) intact when rebuilding hub!
    emptyOutDir: false,
    assetsDir: 'hub-assets'
  }
});
