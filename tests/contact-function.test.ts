/**
 * Testes da Pages Function de contato. Node 22.6+ executa TypeScript direto:
 *   node --test tests/contact-function.test.ts
 */
import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { onRequestPost } from '../functions/api/contact.ts';

const env = { RESEND_API_KEY: 'test', CONTACT_TO: 'to@example.com', CONTACT_FROM: 'Site <site@example.com>' };
const valid = {
  name: 'Ana',
  email: 'ana@example.com',
  message: 'Olá, gostaria de conversar sobre um projeto.',
  website: '',
  t: String(Date.now() - 10_000),
};

const jsonReq = (body: object, headers: Record<string, string> = {}) =>
  new Request('https://site.test/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...headers },
    body: JSON.stringify(body),
  });

test('envia via Resend com reply_to do visitante', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => new Response('{"id":"1"}', { status: 200 }));
  const res = await onRequestPost({ request: jsonReq(valid), env });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true });
  const [url, init] = fetchMock.mock.calls[0].arguments as [string, RequestInit];
  assert.equal(url, 'https://api.resend.com/emails');
  const sent = JSON.parse(init.body as string);
  assert.equal(sent.reply_to, 'ana@example.com');
  assert.deepEqual(sent.to, ['to@example.com']);
});

test('rejeita dados inválidos (422)', async () => {
  const res = await onRequestPost({ request: jsonReq({ ...valid, email: 'x' }), env });
  assert.equal(res.status, 422);
});

test('honeypot preenchido: finge sucesso e não envia', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => new Response('{}'));
  const res = await onRequestPost({ request: jsonReq({ ...valid, website: 'spam.com' }), env });
  assert.equal(res.status, 200);
  assert.equal(fetchMock.mock.callCount(), 0);
});

test('envio rápido demais (bot): não envia', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => new Response('{}'));
  await onRequestPost({ request: jsonReq({ ...valid, t: String(Date.now()) }), env });
  assert.equal(fetchMock.mock.callCount(), 0);
});

test('sem configuração: 503', async () => {
  const res = await onRequestPost({ request: jsonReq(valid), env: {} });
  assert.equal(res.status, 503);
});

test('falha no provedor: 502', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response('erro', { status: 500 }));
  mock.method(console, 'error', () => {});
  const res = await onRequestPost({ request: jsonReq(valid), env });
  assert.equal(res.status, 502);
});

test('origem diferente: 403', async () => {
  const res = await onRequestPost({ request: jsonReq(valid, { Origin: 'https://outro.site' }), env });
  assert.equal(res.status, 403);
});

test('POST sem JavaScript (form-urlencoded) redireciona', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response('{}', { status: 200 }));
  const { t: _t, ...noTime } = valid;
  const request = new Request('https://site.test/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(noTime).toString(),
  });
  const res = await onRequestPost({ request, env });
  assert.equal(res.status, 303);
  assert.equal(res.headers.get('Location'), 'https://site.test/contato/enviado/');
});

test('POST sem JavaScript vindo da versão em inglês volta para /en/', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response('{}', { status: 200 }));
  const { t: _t, ...noTime } = valid;
  const request = new Request('https://site.test/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ ...noTime, lang: 'en' }).toString(),
  });
  const res = await onRequestPost({ request, env });
  assert.equal(res.status, 303);
  assert.equal(res.headers.get('Location'), 'https://site.test/en/contato/enviado/');
});
