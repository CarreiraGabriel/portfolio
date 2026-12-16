/**
 * Teste de fumaça das interações principais (Playwright).
 * Uso: node tests/smoke.mjs [url-base]   — com `npm run dev` ou `npm run preview` rodando.
 */
import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const base = process.argv[2] ?? 'http://localhost:4321';
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const results = [];
const test = async (name, fn) => {
  try {
    await fn();
    results.push(`✓ ${name}`);
  } catch (e) {
    results.push(`✗ ${name}\n    ${e.message.split('\n')[0]}`);
    process.exitCode = 1;
  }
};

/* ---------- Desktop ---------- */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(base + '/', { waitUntil: 'networkidle' });

  await test('sem erros de JavaScript', async () => assert.deepEqual(errors, []));

  await test('h1 único com o nome', async () => {
    assert.equal(await page.locator('h1').count(), 1);
    assert.match(await page.locator('h1').innerText(), /Gabriel\s+Carreira/);
  });

  await test('relógio local preenchido', async () => {
    assert.match(await page.locator('[data-clock]').innerText(), /\d{2}:\d{2}/);
  });

  await test('galeria: botão próximo avança o contador', async () => {
    await page.locator('#projetos').scrollIntoViewIfNeeded();
    assert.equal(await page.locator('[data-gallery-prev]').isDisabled(), true);
    await page.locator('[data-gallery-next]').click();
    await page.waitForTimeout(900);
    assert.equal(await page.locator('[data-gallery-current]').innerText(), '02');
  });

  await test('galeria: setas do teclado com o trilho em foco', async () => {
    await page.locator('[data-gallery-track]').focus();
    await page.keyboard.press('ArrowLeft');
    await page.waitForTimeout(900);
    assert.equal(await page.locator('[data-gallery-current]').innerText(), '01');
  });

  await test('abas do repertório (teclado)', async () => {
    await page.locator('#tab-list').focus();
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.locator('#panel-code').isVisible(), true);
    assert.equal(await page.locator('#panel-list').isVisible(), false);
    assert.equal(await page.locator('#tab-code').getAttribute('aria-selected'), 'true');
    await page.keyboard.press('Home');
    assert.equal(await page.locator('#panel-list').isVisible(), true);
  });

  await test('formulário: validação dos campos vazios', async () => {
    await page.locator('[data-submit]').click();
    for (const id of ['cf-name', 'cf-email', 'cf-message'])
      assert.equal(await page.locator(`#${id}`).getAttribute('aria-invalid'), 'true', id);
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'cf-name');
  });

  await test('formulário: e-mail inválido é rejeitado', async () => {
    await page.fill('#cf-email', 'nao-e-email');
    await page.locator('#cf-email').blur();
    assert.equal(await page.locator('#cf-email').getAttribute('aria-invalid'), 'true');
  });

  await test('formulário: falha de envio mostra erro com e-mail alternativo', async () => {
    await page.route('**/api/contact', (r) => r.fulfill({ status: 503, body: '{"ok":false}' }));
    await page.fill('#cf-name', 'Teste');
    await page.fill('#cf-email', 'teste@example.com');
    await page.fill('#cf-message', 'Mensagem de teste com tamanho suficiente.');
    await page.locator('[data-submit]').click();
    await page.waitForSelector('[data-form-status][data-state="error"] a[href^="mailto:"]');
  });

  await test('formulário: sucesso limpa os campos', async () => {
    await page.unroute('**/api/contact');
    let payload;
    await page.route('**/api/contact', (r) => {
      payload = JSON.parse(r.request().postData());
      r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
    });
    await page.locator('[data-submit]').click();
    await page.waitForSelector('[data-form-status][data-state="ok"]');
    assert.equal(await page.inputValue('#cf-name'), '');
    assert.equal(payload.email, 'teste@example.com');
    assert.equal(payload.website, '');
    assert.ok(Number(payload.t) > 0);
  });

  await test('card abre o estudo de caso', async () => {
    await page.locator('.card-link').first().click();
    await page.waitForURL('**/projetos/emdia/');
    assert.match(await page.locator('h1').innerText(), /EmDia/);
  });

  await test('link "próximo estudo de caso"', async () => {
    await page.locator('nav.next a').click();
    await page.waitForURL('**/projetos/planning-poker/');
  });

  await test('404 personalizado', async () => {
    const res = await page.goto(base + '/nao-existe/');
    assert.equal(res.status(), 404);
    assert.match(await page.locator('h1').innerText(), /não encontrada/i);
  });

  await test('links externos com rel seguro', async () => {
    await page.goto(base + '/');
    const bad = await page.$$eval('a[target="_blank"]', (as) =>
      as.filter((a) => !/noopener/.test(a.rel)).map((a) => a.href),
    );
    assert.deepEqual(bad, []);
  });

  await test('nenhum link vazio', async () => {
    const empty = await page.$$eval('a', (as) => as.filter((a) => !a.getAttribute('href')).length);
    assert.equal(empty, 0);
  });

  await test('imagens com alt', async () => {
    const missing = await page.$$eval('img', (imgs) => imgs.filter((i) => !i.hasAttribute('alt')).length);
    assert.equal(missing, 0);
  });
  await ctx.close();
}

/* ---------- Mobile ---------- */
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(base + '/', { waitUntil: 'networkidle' });

  await test('mobile: sem rolagem horizontal', async () => {
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  });

  await test('mobile: menu abre, navega e fecha', async () => {
    await page.locator('[data-menu-open]').tap();
    assert.equal(await page.locator('[data-menu]').isVisible(), true);
    await page.locator('[data-menu-link][href="#projetos"]').tap();
    await page.waitForTimeout(1200);
    assert.equal(await page.locator('[data-menu]').isVisible(), false);
    const top = await page.locator('#projetos').evaluate((el) => el.getBoundingClientRect().top);
    assert.ok(Math.abs(top) < 120, `seção a ${top}px do topo`);
  });

  await test('mobile: Esc fecha o menu', async () => {
    // o cabeçalho se esconde ao descer; volta ao topo para reabrir o menu
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(600);
    await page.locator('[data-menu-open]').tap();
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200); // o evento 'close' do <dialog> é assíncrono
    assert.equal(await page.locator('[data-menu]').isVisible(), false);
    assert.equal(await page.evaluate(() => document.documentElement.style.overflow), '');
  });
  await ctx.close();
}

/* ---------- Versão em inglês e seletor de idioma ---------- */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  await test('en: página inicial em inglês, sem erros', async () => {
    await page.goto(base + '/en/', { waitUntil: 'networkidle' });
    assert.equal(await page.locator('html').getAttribute('lang'), 'en');
    assert.match(await page.locator('#sobre h2').innerText(), /From the database/);
    assert.deepEqual(errors, []);
  });

  await test('en: hreflang aponta para as duas versões', async () => {
    const langs = await page.locator('link[rel="alternate"][hreflang]').evaluateAll((ls) => ls.map((l) => l.hreflang));
    assert.deepEqual(langs.sort(), ['en', 'pt-BR', 'x-default']);
  });

  await test('seletor: EN → PT na mesma página', async () => {
    await page.goto(base + '/en/projetos/emdia/', { waitUntil: 'networkidle' });
    assert.match(await page.locator('.facts').innerText(), /Personal project/);
    await page.locator('.lang-bar a[hreflang="pt-BR"]').click();
    await page.waitForURL('**/projetos/emdia/');
    assert.ok(!page.url().includes('/en/'));
    assert.equal(await page.locator('html').getAttribute('lang'), 'pt-BR');
    assert.equal(await page.locator('.lang-bar a[aria-current="true"]').getAttribute('hreflang'), 'pt-BR');
  });

  await test('seletor: PT → EN', async () => {
    await page.locator('.lang-bar a[hreflang="en"]').click();
    await page.waitForURL('**/en/projetos/emdia/');
    assert.match(await page.locator('.back').innerText(), /all projects/i);
  });

  await test('en: card abre o estudo de caso em inglês', async () => {
    await page.goto(base + '/en/', { waitUntil: 'networkidle' });
    await page.locator('.card-link').first().click();
    await page.waitForURL('**/en/projetos/emdia/');
  });

  await test('en: 404 em inglês', async () => {
    const res = await page.goto(base + '/en/nao-existe/');
    assert.equal(res.status(), 404);
    assert.match(await page.locator('h1').innerText(), /not found/i);
  });

  await test('en: formulário envia o idioma', async () => {
    await page.goto(base + '/en/', { waitUntil: 'networkidle' });
    assert.equal(await page.locator('form [name="lang"]').inputValue(), 'en');
  });
  await ctx.close();
}

await browser.close();
console.log(results.join('\n'));
