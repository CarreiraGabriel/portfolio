/**
 * Capturas de tela em várias resoluções (revisão visual).
 * Uso: node scripts/shoot.mjs <url-base> <pasta-de-saída> [caminhos...]
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const [base = 'http://localhost:4321', out = 'screenshots', ...paths] = process.argv.slice(2);
const routes = paths.length ? paths : ['/'];
const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 834, height: 1112 },
  { name: 'mobile', width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
];
await mkdir(out, { recursive: true });
// PW_CHROMIUM permite usar um Chromium já instalado (ex.: cache de outra versão do Playwright).
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
for (const vp of viewports) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.isMobile, hasTouch: vp.hasTouch, deviceScaleFactor: vp.deviceScaleFactor ?? 1, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  for (const r of routes) {
    await page.goto(base + r, { waitUntil: 'networkidle' });
    // revela tudo (scroll completo) antes da captura de página inteira
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(400);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    const slug = r === '/' ? 'home' : r.replace(/\//g, '_').replace(/^_|_$/g, '');
    await page.screenshot({ path: `${out}/${slug}-${vp.name}-fold.png` });
    await page.screenshot({ path: `${out}/${slug}-${vp.name}-full.png`, fullPage: true });
    if (process.env.SECTIONS) {
      const els = await page.$$('main > section, main > article, footer');
      for (const [i, el] of els.entries()) await el.screenshot({ path: `${out}/${slug}-${vp.name}-s${i}.png` });
    }
    console.log(`${vp.name} ${r}: overflow-x=${overflow}px ${errors.length ? 'ERROS: ' + errors.join(' | ') : ''}`);
    errors.length = 0;
  }
  await ctx.close();
}
await browser.close();
