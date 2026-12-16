import { ptBR, type Dictionary } from './pt-br';
import { en } from './en';

export const locales = { 'pt-br': ptBR, en } satisfies Record<string, Dictionary>;
export type Locale = keyof typeof locales;
export const defaultLocale: Locale = 'pt-br';
export const localeList = Object.keys(locales) as Locale[];

export function getDictionary(locale: string | undefined): Dictionary {
  return locales[(locale ?? defaultLocale) as Locale] ?? locales[defaultLocale];
}

/** Caminho de uma rota no idioma informado (pt-br fica na raiz, os outros em /<idioma>/). */
export function localePath(path: string, locale: string | undefined = defaultLocale) {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return locale === defaultLocale ? clean : `/${locale}${clean}`;
}

/** Tira o prefixo de idioma de um caminho: "/en/projetos/x/" → "/projetos/x/". */
export function stripLocale(pathname: string) {
  for (const l of localeList) {
    if (l === defaultLocale) continue;
    if (pathname === `/${l}` || pathname === `/${l}/`) return '/';
    if (pathname.startsWith(`/${l}/`)) return pathname.slice(l.length + 1);
  }
  return pathname;
}

/** A mesma página em outro idioma. Páginas de erro levam ao início. */
export function switchPath(pathname: string, target: Locale) {
  const base = stripLocale(pathname);
  return localePath(/^\/404(\.html|\/)?$/.test(base) ? '/' : base, target);
}
