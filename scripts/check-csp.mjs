// Confere se o hash da CSP em public/_headers ainda corresponde ao script inline gerado.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const html = readFileSync('dist/index.html', 'utf8');
const headers = readFileSync('public/_headers', 'utf8');
const inline = [...html.matchAll(/<script>([^<]*)<\/script>/g)].map((m) => m[1]);
let ok = true;
for (const s of inline) {
  const h = `sha256-${createHash('sha256').update(s).digest('base64')}`;
  if (!headers.includes(h)) { ok = false; console.error(`Hash ausente na CSP: '${h}' para: ${s}`); }
}
if (!ok) process.exit(1);
console.log(`CSP ok (${inline.length} script inline)`);
