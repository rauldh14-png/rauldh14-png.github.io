// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

/**
 * URL pública del sitio.
 * - Mientras uses GitHub Pages sin dominio propio: https://<tu-usuario>.github.io
 * - Cuando conectes el dominio .dev: https://<tu-dominio>.dev
 * Se puede sobrescribir sin tocar el código con la variable SITE_URL
 * (el workflow de despliegue la toma de la variable de repositorio del mismo nombre).
 */
const SITE = process.env.SITE_URL || 'https://rauldh14-png.github.io';

export default defineConfig({
  site: SITE,
  trailingSlash: 'always',
  build: { format: 'directory', assets: 'assets' },
  integrations: [
    sitemap({
      i18n: undefined,
    }),
  ],
  markdown: {
    // Ecuaciones LaTeX en el blog: $inline$ y $$bloque$$
    processor: unified({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] }),
    shikiConfig: { theme: 'github-dark-dimmed' },
  },
  devToolbar: { enabled: false },
});
