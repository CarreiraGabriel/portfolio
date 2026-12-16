// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { site } from './src/config/site.ts';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: site.url,
  // Aceita endereços com e sem a barra final (os links do site sempre usam a barra).
  trailingSlash: 'ignore',
  // Saída 100% estática: o Cloudflare Pages serve /dist e executa /functions
  // (formulário de contato) como Pages Functions, sem adaptador.
  output: 'static',
  i18n: {
    defaultLocale: 'pt-br',
    // Português na raiz; inglês em /en/ (textos em src/i18n/en.ts e
    // estudos de caso em src/content/projects/en/).
    locales: ['pt-br', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  devToolbar: { enabled: false },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/contato/') && !/\/404\/?$/.test(page),
      i18n: { defaultLocale: 'pt-br', locales: { 'pt-br': 'pt-BR', en: 'en' } },
    }),
  ],
  build: {
    // Mantém os scripts como arquivos em /_astro, compatível com a CSP de public/_headers.
    inlineStylesheets: 'auto',
  },
  vite: {
    build: { assetsInlineLimit: 0 },
  },
});
