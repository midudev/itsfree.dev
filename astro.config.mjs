import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

import cloudflare from '@astrojs/cloudflare';
import socialImages from './src/build/social';

export default defineConfig({
  site: 'https://itsfree.dev',
  integrations: [socialImages()],

  vite: {
    plugins: [tailwindcss()],
  },

  build: { inlineStylesheets: 'auto' },
  session: false,
  adapter: cloudflare({ imageService: 'passthrough' }),
});
