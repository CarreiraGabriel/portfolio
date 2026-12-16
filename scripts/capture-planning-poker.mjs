/**
 * Captura telas reais do Planning Poker publicado (frontend na Vercel, backend
 * no Render) para o estudo de caso. Abre quatro participantes, joga duas
 * rodadas e fotografa a sala com os votos revelados.
 * Uso: node scripts/capture-planning-poker.mjs
 */
import { chromium } from 'playwright';

const APP = 'https://planning-poker-frontend.vercel.app';
const OUT = 'src/assets/projects';
const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined });
const opts = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5, colorScheme: 'dark' };

const people = [];
async function person() {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  people.push(page);
  return page;
}

// Página inicial
const home = await person();
await home.goto(APP, { waitUntil: 'networkidle' });
await home.waitForTimeout(500);
await home.screenshot({ path: `${OUT}/planning-poker-home.png` });

// Anfitrião cria a sala (o backend pode estar "dormindo" no Render)
const host = await person();
await host.goto(APP, { waitUntil: 'networkidle' });
await host.getByPlaceholder('Ex: João Silva').fill('Gabriel');
await host.getByRole('button', { name: 'Criar sala' }).click();
await host.waitForURL(/\/room\//, { timeout: 120_000 });
const roomId = host.url().split('/room/')[1];
console.log('sala', roomId);

// Convidados entram pelo código (o link direto /room/:id dá 404 na Vercel).
const guests = [];
for (const name of ['Ana', 'Bruno', 'Carla']) {
  const p = await person();
  await p.goto(APP, { waitUntil: 'networkidle' });
  await p.getByPlaceholder('Ex: João Silva').fill(name);
  await p.getByPlaceholder('Ex: abc-123').fill(roomId);
  await p.getByRole('button', { name: 'Entrar na sala' }).click();
  await p.getByText('Sua mão').waitFor({ timeout: 30_000 });
  guests.push(p);
}
const all = [host, ...guests];
const card = (p, v) => p.getByRole('button', { name: String(v), exact: true }).click();

async function round(title, votes) {
  await host.getByPlaceholder('Título da task').fill(title);
  await host.getByRole('button', { name: 'Iniciar rodada' }).click();
  await host.getByText('Aguardando votos').waitFor();
  for (const [i, v] of votes.entries()) await card(all[i], v);
  await host.waitForTimeout(400);
  await host.getByRole('button', { name: 'Revelar votos' }).click();
  await host.getByText('Votos revelados').waitFor();
}

await round('Autenticação com JWT', [5, 8, 5, 5]);
await host.getByRole('button', { name: 'Nova rodada' }).click();
await round('Tela de perfil do usuário', [3, 5, 3, 2]);
await host.mouse.move(0, 0);
await host.waitForTimeout(600);
await host.screenshot({ path: `${OUT}/planning-poker-room.png` });

await browser.close();
console.log('ok');
