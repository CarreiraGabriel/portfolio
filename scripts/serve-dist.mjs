/**
 * Servidor estático mínimo para /dist que aplica os cabeçalhos de
 * public/_headers (a CSP inclusa) — para testar o build como no Cloudflare.
 * Uso: node scripts/serve-dist.mjs [porta]
 */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { gzipSync } from 'node:zlib';

const port = Number(process.argv[2] ?? 4322);
const root = 'dist';
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.ico': 'image/x-icon',
  '.xml': 'application/xml', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json',
};

// Interpreta apenas o bloco "/*" do _headers.
const global = {};
let inGlobal = false;
for (const line of (await readFile('public/_headers', 'utf8')).split('\n')) {
  if (line.startsWith('#') || !line.trim()) continue;
  if (!line.startsWith(' ')) { inGlobal = line.trim() === '/*'; continue; }
  if (inGlobal) { const i = line.indexOf(':'); global[line.slice(0, i).trim()] = line.slice(i + 1).trim(); }
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  let path = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '');
  let file = join(root, path);
  try {
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    let body = await readFile(file);
    const type = types[extname(file)] ?? 'application/octet-stream';
    const extra = file.includes('/_astro/') ? { 'Cache-Control': 'public, max-age=31536000, immutable' } : {};
    // Comprime texto, como o Cloudflare faz em produção.
    if (/text|javascript|xml|svg|json/.test(type) && /gzip/.test(req.headers['accept-encoding'] ?? '')) {
      body = gzipSync(body);
      extra['Content-Encoding'] = 'gzip';
    }
    res.writeHead(200, { 'Content-Type': type, ...global, ...extra });
    res.end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': types['.html'], ...global });
    // Como o Cloudflare: usa o 404.html da pasta de idioma, se houver.
    const lang = url.pathname.split('/')[1];
    const local = join(root, lang, '404.html');
    res.end(await readFile(local).catch(() => readFile(join(root, '404.html'))));
  }
}).listen(port, () => console.log(`dist em http://localhost:${port}`));
