import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Estudos de caso. Um arquivo Markdown por projeto em
 * src/content/projects/<idioma>/<slug>.md. Todos os campos opcionais só
 * aparecem no site quando preenchidos — nada é exibido como "a definir".
 */
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** Ex.: "Sistema web", "Aplicativo mobile". */
      kind: z.string(),
      summary: z.string(),
      order: z.number(),
      /** Ano ou período, se conhecido. */
      year: z.string().optional(),
      stack: z.array(z.string()).default([]),
      /** Sua participação no projeto. */
      role: z.string().optional(),
      links: z
        .object({
          live: z.url().optional(),
          repo: z.url().optional(),
          /** Vários repositórios (ex.: frontend e backend), cada um com rótulo. */
          repos: z.array(z.object({ label: z.string(), url: z.url() })).default([]),
        })
        .default({ repos: [] }),
      cover: image(),
      coverAlt: z.string(),
      /** Moldura da imagem de capa. */
      frame: z.enum(['browser', 'device', 'plain']).default('browser'),
      /**
       * Celular "vivo" na página do projeto: a tela comprida (src) rola dentro do
       * aparelho conforme a página rola; a barra inferior (bar) fica fixa.
       * band = altura, em px da captura, da faixa de status no topo.
       */
      coverScroll: z
        .object({ src: image(), bar: image(), band: z.number().default(150), color: z.string().default('#f6f7f8') })
        .optional(),
      frameLabel: z.string().optional(),
      /** Capturas em baixa resolução são exibidas em tamanho contido. */
      lowRes: z.boolean().default(false),
      gallery: z
        .array(z.object({ src: image(), alt: z.string(), caption: z.string().optional() }))
        .default([]),
      draft: z.boolean().default(false),
    }),
});

export const collections = { projects };
