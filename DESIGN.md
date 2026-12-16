# Direção criativa

## Conceito: "do código à marca"

O símbolo da identidade é feito de três traços — um `<`, um `>` e uma barra. É,
literalmente, uma tag de código reorganizada em diagonal. O site parte dessa
leitura: na abertura, os três traços surgem lado a lado como `< / >` e deslizam
até formar o símbolo. A animação acontece uma vez, dura pouco mais de dois
segundos e não bloqueia nada — o texto já está na tela.

A estética mistura **editorial** (tipografia grande, grade de 12 colunas, muito
respiro, listas numeradas com fios finos) com **ferramenta de desenvolvimento**
(rótulos `// comentário` em monoespaçada, barra de status no rodapé do hero,
uma visão `stack.json` do repertório, molduras de janela nas capturas).

## Paleta

| Token | Cor | Origem / uso |
| --- | --- | --- |
| `--ink-950` | `#0B0F1A` | Fundo do logotipo. Base escura do site |
| `--cyan` → `--violet` | `#36BCF0` → `#7573F4` | Gradiente do símbolo (amostrado do PNG). Usado com parcimônia: símbolo, fios de progresso, estados de hover |
| `--electric` | `#2F80ED` | Azul elétrico do portfólio antigo |
| `--deep-900/800` | `#0C1636` / `#12214D` | Azul profundo (antiga seção de contato) — fundo do contato e das capturas mobile |
| `--paper` | `#F5F7FA` | Fundo da versão clara do logotipo — seção "Sobre" |
| grafites | `#121928`, `#192133`… | Superfícies e fios |

Verde não aparece; o ciano-esverdeado do site antigo foi deslocado para o ciano
da marca. Contrastes de texto ≥ 4.5:1.

## Tipografia

**Geist** (variável) para tudo, **Geist Mono** para rótulos e metadados. O nome no
hero repete a lógica do logotipo — *Gabriel* em 700, *Carreira* em 250 — em
tamanho de cartaz (até ~14rem). Títulos com tracking negativo; corpo em 1rem–1.3rem.

## Estrutura

1. **Hero** — nome, função, apresentação curta, CTA e links; foto do ambiente de
   desenvolvimento em P&B (a mesma do site antigo, reinterpretada) com o símbolo
   animado sobre o monitor; barra de status com cidade e hora local.
2. **Sobre** (fundo claro) — retrato colorido de cantos arredondados, texto curto e a lista do que faço.
   A seção clara quebra o ritmo escuro e usa a versão clara da marca.
3. **Repertório** — por camada (backend, frontend, mobile, dados, infra,
   ferramentas), sem níveis nem porcentagens; aba alternativa `stack.json`.
4. **Projetos** — galeria horizontal com cards de larguras diferentes, arrastar,
   setas, teclado e toque; cada projeto tem página própria (melhor para SEO e
   para compartilhar) com transição nativa entre páginas.
5. **Contato** — "Vamos construir alguma coisa?", e-mail com cópia em um clique,
   canais e formulário real.
6. **Rodapé** — assinatura em escala de cartaz: símbolo + nome.

## Imagens

As fotos e capturas só existiam dentro das telas do site antigo; foram recortadas
(`scripts/extract-assets.mjs`). Elas são exibidas em tamanho contido para não
borrar, e as capturas de projeto ganham moldura: janela de navegador para sistemas web e celular (desenhado em CSS) para aplicativos.
As telas antigas em si não aparecem no site.

## Movimento

- Só `transform`/`opacity`/`clip-path`; nada anima `box-shadow` ou filtros.
- Revelações por `IntersectionObserver`; sem JS, tudo aparece normalmente.
- Paralaxe do símbolo segue o cursor apenas com ponteiro fino.
- Progresso de rolagem e deriva da foto usam animações ligadas à rolagem (CSS).
- Celular "vivo": na página do EmDia, a tela comprida rola dentro do aparelho junto com a página.
- Luz do cursor nas seções escuras e grade do hero que acende perto do mouse; granulação fixa e leve.
- O símbolo do hero volta a `< / >` ao rolar; no rodapé, ele redesenha os traços e um degradê percorre o nome.
- Cards da galeria inclinam em 3D com um reflexo que segue o cursor.
- Animações ligadas à rolagem: `animation-timeline` fica em regra separada do atalho `animation`
  (o minificador junta os dois e o navegador descarta a regra), e as molduras usam `overflow: clip`
  (com `hidden`, viram contêiner de rolagem e travam a linha do tempo).
- `prefers-reduced-motion: reduce` desliga tudo isso.
