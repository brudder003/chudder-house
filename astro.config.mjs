import { defineConfig } from 'astro/config';
import netlify from '@astrojs/netlify';
import tailwind from '@astrojs/tailwind';
import react from '@astrojs/react';

export default defineConfig({
  output: 'hybrid',
  adapter: netlify({
    edge: false,
    functionPerRoute: true
  }),
  integrations: [react(), tailwind({ applyBaseStyles: true })],
  vite: {
    ssr: {
      noExternal: ['chart.js']
    }
  }
});


