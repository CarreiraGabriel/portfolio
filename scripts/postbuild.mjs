/**
 * Depois do build: o Cloudflare Pages procura um 404.html na pasta mais
 * próxima da URL pedida. A página 404 de cada idioma (gerada como
 * /<idioma>/404/index.html) é copiada para /<idioma>/404.html.
 */
import { copyFile, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';

for (const dir of await readdir('dist')) {
  const src = join('dist', dir, '404', 'index.html');
  try {
    if ((await stat(join('dist', dir))).isDirectory()) {
      await copyFile(src, join('dist', dir, '404.html'));
      console.log(`404 de /${dir}/ → dist/${dir}/404.html`);
    }
  } catch {
    /* pasta sem página 404 */
  }
}
