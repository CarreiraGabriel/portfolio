import { getCollection, type CollectionEntry } from 'astro:content';
import { defaultLocale } from '../i18n';

export type Project = CollectionEntry<'projects'>;

/** "pt-br/emdia" → "emdia" */
export const projectSlug = (p: Project) => p.id.split('/').slice(1).join('/');

/** Projetos publicados de um idioma, na ordem definida em `order`. */
export async function getProjects(locale: string | undefined = defaultLocale) {
  const lang = locale ?? defaultLocale;
  const all = await getCollection('projects', (p) => p.id.startsWith(`${lang}/`) && !p.data.draft);
  return all.sort((a, b) => a.data.order - b.data.order);
}
