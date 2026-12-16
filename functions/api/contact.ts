/**
 * POST /api/contact — formulário de contato.
 * Roda no Worker do site (worker/index.ts) e também como Cloudflare Pages Function.
 *
 * Valida a mensagem e a entrega por e-mail através da API do Resend
 * (plano gratuito: 3.000 e-mails/mês). Variáveis de ambiente, definidas no
 * painel da Cloudflare (Settings → Variables and Secrets):
 *
 *   RESEND_API_KEY  (secret)  chave da API do Resend
 *   CONTACT_TO                e-mail que recebe as mensagens
 *   CONTACT_FROM              remetente verificado no Resend, ex.:
 *                             "Portfólio <site@gabrielcarreira.com.br>"
 *
 * Aceita JSON (envio via fetch) ou form-urlencoded (sem JavaScript; nesse
 * caso responde com redirecionamento para /contato/enviado/ ou /contato/erro/,
 * com o prefixo /en quando o formulário veio da versão em inglês).
 */

interface Env {
  RESEND_API_KEY?: string;
  CONTACT_TO?: string;
  CONTACT_FROM?: string;
}

interface Context {
  request: Request;
  env: Env;
}

const LIMITS = { name: [2, 100], email: [5, 200], message: [10, 5000] } as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

async function readBody(request: Request): Promise<Record<string, string>> {
  const type = request.headers.get('Content-Type') ?? '';
  if (type.includes('application/json')) {
    const data = (await request.json()) as Record<string, unknown>;
    return Object.fromEntries(Object.entries(data).map(([k, v]) => [k, typeof v === 'string' ? v : '']));
  }
  const form = await request.formData();
  const out: Record<string, string> = {};
  form.forEach((v, k) => {
    if (typeof v === 'string') out[k] = v;
  });
  return out;
}

export async function onRequestPost({ request, env }: Context): Promise<Response> {
  const wantsJson = (request.headers.get('Accept') ?? '').includes('application/json');
  const origin = new URL(request.url).origin;
  let prefix = '';
  const done = (ok: boolean, status: number, error?: string) =>
    wantsJson
      ? json(status, ok ? { ok: true } : { ok: false, error })
      : Response.redirect(`${origin}${prefix}/contato/${ok ? 'enviado' : 'erro'}/`, 303);

  // Requisições de outro site não são aceitas.
  const reqOrigin = request.headers.get('Origin');
  if (reqOrigin && reqOrigin !== origin) return done(false, 403, 'forbidden');

  let body: Record<string, string>;
  try {
    body = await readBody(request);
  } catch {
    return done(false, 400, 'bad_request');
  }
  if (body.lang === 'en') prefix = '/en';

  const name = (body.name ?? '').trim();
  const email = (body.email ?? '').trim();
  const message = (body.message ?? '').trim();

  // Armadilhas para bots: campo invisível preenchido ou envio rápido demais.
  // Fingimos sucesso para não dar pistas.
  const elapsed = Date.now() - Number(body.t || 0);
  if (body.website || (body.t && elapsed < 2500)) return done(true, 200);

  const invalid =
    name.length < LIMITS.name[0] ||
    name.length > LIMITS.name[1] ||
    email.length > LIMITS.email[1] ||
    !EMAIL_RE.test(email) ||
    message.length < LIMITS.message[0] ||
    message.length > LIMITS.message[1];
  if (invalid) return done(false, 422, 'invalid');

  if (!env.RESEND_API_KEY || !env.CONTACT_TO || !env.CONTACT_FROM) {
    return done(false, 503, 'not_configured');
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: env.CONTACT_FROM,
      to: [env.CONTACT_TO],
      reply_to: email,
      subject: `Portfólio — mensagem de ${name}`,
      text: `Nome: ${name}\nE-mail: ${email}\n\n${message}\n`,
    }),
  });

  if (!res.ok) {
    console.error('Resend error', res.status, await res.text().catch(() => ''));
    return done(false, 502, 'delivery_failed');
  }
  return done(true, 200);
}
