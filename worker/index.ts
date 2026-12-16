/**
 * Worker do site (Cloudflare Workers com arquivos estáticos).
 *
 * As páginas e imagens de /dist são servidas direto pela Cloudflare, sem
 * passar por aqui (ver "assets" em wrangler.jsonc). O Worker só roda para
 * /api/*, onde fica o formulário de contato — a mesma função usada no
 * Cloudflare Pages (functions/api/contact.ts).
 */
import { onRequestPost } from '../functions/api/contact';

interface Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
  RESEND_API_KEY?: string;
  CONTACT_TO?: string;
  CONTACT_FROM?: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);

    if (pathname === '/api/contact' || pathname === '/api/contact/') {
      if (request.method === 'POST') return onRequestPost({ request, env });
      return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } });
    }

    return env.ASSETS.fetch(request);
  },
};
