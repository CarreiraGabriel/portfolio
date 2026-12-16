/**
 * Recorta, a partir das capturas do portfólio antigo, as fotografias e
 * imagens de projeto reaproveitadas no site novo.
 *
 * Uso: node scripts/extract-assets.mjs <pasta-do-zip-antigo> <pasta-do-zip-logo>
 *
 * As fotos originais não estavam disponíveis como arquivos separados — só
 * dentro das capturas de tela. Quando os originais em alta resolução
 * existirem, basta substituir os arquivos em src/assets/ mantendo os nomes.
 */
import sharp from 'sharp';
import { mkdir, copyFile } from 'node:fs/promises';
import path from 'node:path';

const [oldDir, logoDir] = process.argv.slice(2);
if (!oldDir || !logoDir) {
  console.error('Uso: node scripts/extract-assets.mjs <zip-antigo> <zip-logo>');
  process.exit(1);
}
const out = (p) => path.join('src/assets', p);
await mkdir('src/assets/photos', { recursive: true });
await mkdir('src/assets/projects', { recursive: true });
await mkdir('src/assets/brand', { recursive: true });

const crop = (file, [left, top, width, height], dest) =>
  sharp(path.join(oldDir, file)).extract({ left, top, width, height }).png().toFile(out(dest));

// Retrato: a captura antiga aplicava uma máscara em forma de blob sobre fundo
// grafite. Recortamos a região útil e "limpamos" o canto superior direito,
// varrendo cada linha da direita para a esquerda até encontrar o fundo branco
// ou um tom quente (cabelo), já que o blob é cinza-azulado.
{
  const { data, info } = await sharp(path.join(oldDir, 'Desktop - 3.png'))
    .extract({ left: 1060, top: 176, width: 372, height: 520 })
    .removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H, channels: C } = info;
  const lum = (i) => 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
  for (let y = 0; y < H; y++) {
    for (let x = W - 1; x >= 0; x--) {
      const i = (y * W + x) * C;
      if (lum(i) > 236) break; // chegou ao fundo branco
      if (data[i] > data[i + 2] + 6) break; // tom quente: cabelo/pele, não o blob azulado
      data[i] = data[i + 1] = data[i + 2] = 255;
    }
    if (y > 120) break; // abaixo disso a borda direita já é fundo branco
  }
  await sharp(data, { raw: { width: W, height: H, channels: C } }).png().toFile(out('photos/gabriel.png'));
}
await crop('Desktop - 13.png', [0, 96, 698, 928], 'photos/workspace.png');

// Identidade: as versões em PNG ficam como referência/fallback (OG, e-mail).
await copyFile(path.join(logoDir, 'Logo horizontal — fundo escuro.png'), out('brand/logo-horizontal-dark.png'));
await copyFile(path.join(logoDir, 'Só o símbolo — fundo escuro.png'), out('brand/symbol-dark.png'));
console.log('ok');
