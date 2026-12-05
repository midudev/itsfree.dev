import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://itsfree.dev',
  build: {
    // ~9 KB of CSS (brotli): inlining it saves a render-blocking request on first visits
    inlineStylesheets: 'always',
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
