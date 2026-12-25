import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  site: 'https://itsfree.dev',

  vite: {
    plugins: [tailwindcss()],
  },

  build: { inlineStylesheets: 'always' },
  session: false,
  adapter: cloudflare({ imageService: 'passthrough' }),
});
