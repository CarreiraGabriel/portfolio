// Compara o símbolo vetorial com o PNG oficial (diferença de pixels).
import sharp from 'sharp';
const png = process.argv[2];
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
<rect width="1024" height="1024" fill="#0b0f1a"/>
<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="347.5" y1="347.5" x2="652" y2="652"><stop offset="0" stop-color="#36BCF0"/><stop offset="1" stop-color="#7573F4"/></linearGradient></defs>
<g fill="none" stroke="url(#g)" stroke-width="72.8" stroke-linecap="round" stroke-linejoin="round">
<path d="M446.5 300 277.4 469 446.5 638"/><path d="M520 226.5 745 451.5"/><path d="M463.5 452 632.6 621 463.5 790"/></g></svg>`;
const a = await sharp(Buffer.from(svg)).removeAlpha().raw().toBuffer();
const b = await sharp(png).removeAlpha().raw().toBuffer();
let diff = 0, sum = 0;
for (let i = 0; i < a.length; i += 3) {
  const d = Math.abs(a[i]-b[i]) + Math.abs(a[i+1]-b[i+1]) + Math.abs(a[i+2]-b[i+2]);
  if (d > 90) diff++;
  sum += d;
}
console.log('pixels com diferença forte:', diff, `(${(diff / (1024*1024) * 100).toFixed(2)}%)`, 'erro médio:', (sum / (1024*1024)).toFixed(2));
const out = process.argv[3];
if (out) {
  const d = Buffer.alloc(a.length);
  for (let i = 0; i < a.length; i++) d[i] = Math.min(255, Math.abs(a[i]-b[i]) * 3);
  await sharp(d, { raw: { width: 1024, height: 1024, channels: 3 } }).png().toFile(out);
}
