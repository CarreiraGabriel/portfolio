/**
 * Gera favicon, ícones do manifesto e imagem Open Graph a partir da identidade.
 * Uso: node scripts/generate-icons.mjs   (saída em public/)
 */
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';

const symbol = (stroke = 'url(#g)') => `
  <defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="347.5" y1="347.5" x2="652" y2="652">
    <stop offset="0" stop-color="#36BCF0"/><stop offset="1" stop-color="#7573F4"/></linearGradient></defs>
  <g fill="none" stroke="${stroke}" stroke-width="72.8" stroke-linecap="round" stroke-linejoin="round">
    <path d="M446.5 300 277.4 469 446.5 638"/><path d="M520 226.5 745 451.5"/><path d="M463.5 452 632.6 621 463.5 790"/>
  </g>`;

// Ícone quadrado: símbolo centralizado sobre o fundo do logotipo.
const square = (pad = 0.2, radius = 0) => {
  // bbox do símbolo: x 241–781, y 190–826 (centro 511, 508; altura 636)
  const size = 636 / (1 - pad * 2);
  const x = 511 - size / 2;
  const y = 508 - size / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${size} ${size}">
    <rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${size * radius}" fill="#0B0F1A"/>${symbol()}</svg>`;
};

await writeFile('public/favicon.svg', square(0.16, 0.22).replace(/\s+/g, ' ').trim() + '\n');

const png = (svg, s) => sharp(Buffer.from(svg)).resize(s, s).png().toBuffer();
await sharp(await png(square(0.12), 180)).toFile('public/apple-touch-icon.png');
await sharp(await png(square(0.22), 192)).toFile('public/icon-192.png');
await sharp(await png(square(0.22), 512)).toFile('public/icon-512.png');

// favicon.ico com uma imagem PNG 32×32 embutida
const ico32 = await png(square(0.14, 0.22), 32);
const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(1, 4);
header.writeUInt8(32, 6);
header.writeUInt8(32, 7);
header.writeUInt8(0, 8);
header.writeUInt8(0, 9);
header.writeUInt16LE(1, 10);
header.writeUInt16LE(32, 12);
header.writeUInt32LE(ico32.length, 14);
header.writeUInt32LE(22, 18);
await writeFile('public/favicon.ico', Buffer.concat([header, ico32]));

// Open Graph: o logotipo horizontal oficial já tem a proporção 1,91:1.
await sharp('src/assets/brand/logo-horizontal-dark.png').resize(1200, 630).png({ compressionLevel: 9 }).toFile('public/og.png');
console.log('ícones gerados');
