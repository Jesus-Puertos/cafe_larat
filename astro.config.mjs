import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import icon from 'astro-icon';

// Pon aquí el dominio final (o en la variable SITE_URL) antes de publicar.
const site = process.env.SITE_URL ?? 'http://localhost:4321';

export default defineConfig({
  site,
  trailingSlash: 'ignore',
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  integrations: [icon(), sitemap({ filter: (u) => !/404|privacidad|terminos/.test(u) })],
});
