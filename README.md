# Gabriel Carreira — portfólio

Site pessoal estático, feito com **Astro** e publicado no **Cloudflare Pages**.
Direção visual e decisões de design: [DESIGN.md](DESIGN.md).

## Rodar localmente

Requer Node.js 22.6 ou mais recente.

```bash
npm install
npm run dev          # http://localhost:4321
```

```bash
npm run build        # gera dist/ e confere o hash da CSP
npm run preview      # serve dist/ em http://localhost:4322 com os cabeçalhos de public/_headers
```

Testes:

```bash
npm test             # função do formulário (Node test runner)
npm run test:e2e     # interações no navegador (Playwright) — com dev ou preview rodando
```

Se o Playwright pedir para baixar navegadores, rode `npx playwright install chromium`
(ou aponte `PW_CHROMIUM` para um Chromium já instalado).

## Estrutura

```
src/
  config/site.ts          ← dados pessoais, links e contato (edite aqui)
  i18n/pt-br.ts           ← todo o texto da interface
  data/stack.ts           ← repertório técnico por camada
  content/projects/pt-br/ ← um .md por estudo de caso
  assets/                 ← fotos, capturas de projetos e marca (otimizadas no build)
  components/
    Header.astro, Footer.astro
    home/                 ← Hero, About, Stack, Projects, Contact
    project/ProjectFrame  ← moldura de captura (navegador / aparelho)
    ui/                   ← BrandSymbol (símbolo em SVG), Icon, Notice
  layouts/Base.astro      ← <head>, SEO, Open Graph, JSON-LD
  pages/                  ← /, /projetos/[slug]/, 404, /contato/enviado|erro/
  scripts/                ← JS de interação (cabeçalho, galeria, abas, hero, contato)
  styles/global.css       ← tokens (cores, tipografia, espaço, movimento) e base
functions/api/contact.ts  ← Cloudflare Pages Function do formulário
public/                   ← favicon, ícones, og.png, robots.txt, _headers
scripts/                  ← utilitários: ícones, capturas, servidor de preview, checagens
tests/                    ← testes da função e testes de interação
```

## Publicar na Cloudflare (gratuito)

O site é publicado como um **Worker com arquivos estáticos** (`wrangler.jsonc`): as páginas
de `dist/` são servidas direto pela Cloudflare e o Worker (`worker/index.ts`) só atende
`/api/contact`, o formulário.

1. No painel da Cloudflare: **Workers & Pages → Create application → From Git repository →
   Continue with GitHub** e escolha o repositório.
2. Configuração:
   - Nome do projeto: **`portfolio`** (igual ao `name` em `wrangler.jsonc`)
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
   - Variável de build `NODE_VERSION` = `22` (o `.nvmrc` também indica a versão)
3. Salve e faça o deploy. A cada envio para `main`, o site é publicado de novo.
   O endereço inicial fica em `portfolio.<sua-conta>.workers.dev`.
4. **Domínio:** em *Settings → Domains & Routes*, adicione `gabrielcarreira.com.br` (ou o
   domínio que usar) e ajuste `url` em `src/config/site.ts` e a linha `Sitemap:` em
   `public/robots.txt`.

Sem Git: `npm run deploy` (faz o build e publica com o Wrangler logado na sua conta).

Para testar localmente como na Cloudflare: `npm run build && npx wrangler dev`.

O projeto também funciona no Cloudflare Pages (a pasta `functions/` vira `/api/contact`),
caso prefira esse produto.

### Formulário de contato (Resend, plano gratuito)

O formulário envia para `/api/contact`, que valida os dados (campos, honeypot e
tempo mínimo de preenchimento) e entrega o e-mail pela API do [Resend](https://resend.com)
— 3.000 e-mails/mês grátis.

1. Crie uma conta no Resend e, de preferência, verifique o seu domínio
   (sem domínio verificado, o remetente `onboarding@resend.dev` só envia para o
   e-mail da própria conta — suficiente para testar).
2. No projeto da Cloudflare, em **Settings → Variables and Secrets**, crie:
   - `RESEND_API_KEY` (tipo *Secret*)
   - `CONTACT_TO` — quem recebe, ex.: `gabrielcarreira@outlook.com.br`
   - `CONTACT_FROM` — remetente verificado, ex.: `Portfólio <site@gabrielcarreira.com.br>`
3. Faça um novo deploy.

Sem essas variáveis a função responde `503` e o site mostra uma mensagem de erro
com o e-mail direto — nada finge ter sido enviado. Para esconder o formulário,
deixe `contactEndpoint: ''` em `src/config/site.ts`.

Para testar a função localmente: copie `.dev.vars.example` para `.dev.vars`,
preencha e rode `npm run build && npx wrangler dev`.

## O que você precisa preencher

| Onde | O quê |
| --- | --- |
| `src/config/site.ts` | Confirmar o domínio (`url`) |
| `src/content/projects/*/emdia.md` | Trocar `links.live` pelo link da loja quando o app for publicado |
| `src/data/stack.ts` | Revisar a categoria "Ferramentas" (Git e Linux foram inferidos) |
| `src/assets/photos/` | Substituir `workspace.png` (foto do hero) por um original em alta resolução, com o mesmo nome |

### Adicionar um projeto

Crie `src/content/projects/pt-br/meu-projeto.md` copiando um dos existentes, e a versão
em inglês com o mesmo nome em `src/content/projects/en/`. A imagem de capa vai em
`src/assets/projects/`. Use `frame: browser` para sistemas web (janela de navegador) e
`frame: device` para apps (celular, com captura vertical). `order` define a posição na
galeria. Campos opcionais vazios não aparecem no site.
Use `draft: true` para manter um rascunho fora do ar. Capturas extras entram em `gallery`.
Para projetos com mais de um repositório (ex.: frontend e backend), use `links.repos`
com `label` e `url` — veja `planning-poker.md`.

### Idiomas (português e inglês)

O português fica na raiz (`/`) e o inglês em `/en/`; o seletor **PT · EN** no cabeçalho
leva para a mesma página no outro idioma.

- Textos da interface: `src/i18n/pt-br.ts` e `src/i18n/en.ts` (o tipo `Dictionary` acusa o que faltar).
- Estudos de caso: `src/content/projects/pt-br/` e `src/content/projects/en/`, **com o mesmo nome de
  arquivo** nos dois idiomas — é o nome que liga uma versão à outra.
- Ao mudar um projeto, atualize os dois arquivos.

## Utilitários

- `npm run assets:icons` — regenera favicon, ícones e `og.png` a partir da marca.
- `node scripts/extract-assets.mjs <zip-antigo> <zip-logo>` — refaz os recortes das capturas antigas.
- `node scripts/verify-symbol.mjs <png-do-símbolo>` — compara o símbolo em SVG com o PNG oficial.
