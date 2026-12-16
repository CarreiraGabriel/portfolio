/**
 * Todo o texto da interface em português. Uma versão em inglês é um arquivo
 * irmão (en.ts) com o mesmo formato — o tipo `Dictionary` garante que nada falte.
 */
export const ptBR = {
  meta: {
    htmlLang: 'pt-BR',
    ogLocale: 'pt_BR',
    title: 'Gabriel Carreira — Desenvolvedor de software',
    description:
      'Portfólio de Gabriel Carreira, desenvolvedor de software: aplicações web e mobile, APIs, bancos de dados, integrações e publicação de aplicações.',
  },
  a11y: {
    skip: 'Pular para o conteúdo',
    home: 'Gabriel Carreira — início',
    mainNav: 'Navegação principal',
    openMenu: 'Abrir menu',
    closeMenu: 'Fechar menu',
    close: 'Fechar',
    external: '(abre em nova aba)',
    progress: 'Progresso de leitura',
    footer: 'Rodapé',
    menu: 'Menu',
  },
  lang: {
    label: 'Idioma',
    names: { 'pt-br': 'Português', en: 'English' },
    short: { 'pt-br': 'PT', en: 'EN' },
  },
  nav: [
    { id: 'sobre', label: 'Sobre' },
    { id: 'repertorio', label: 'Repertório' },
    { id: 'projetos', label: 'Projetos' },
    { id: 'contato', label: 'Contato' },
  ],
  navCta: 'Vamos conversar',
  hero: {
    eyebrow: 'Desenvolvedor de software',
    first: 'Gabriel',
    last: 'Carreira',
    intro:
      'Construo aplicações web e mobile de ponta a ponta — do modelo de dados à interface, passando por APIs, integrações entre serviços e publicação.',
    cta: 'Ver projetos',
    figure: 'Ambiente de desenvolvimento',
    domains: ['Web', 'Mobile', 'APIs', 'Dados', 'Infra'],
    status: {
      local: 'Hora local',
      scroll: 'Role para explorar',
    },
  },
  about: {
    label: 'Sobre',
    title: ['Do banco de dados', 'à tela do usuário.'],
    body: [
      'Sou desenvolvedor de software e trabalho com o ciclo inteiro de uma aplicação: modelar os dados, escrever as APIs, construir as interfaces — na web e no celular — e cuidar do que vem depois: publicar, acompanhar e evoluir.',
      'O que me interessa é software que resolve um problema concreto: sistemas que precisam conversar entre si, consultas que precisam ficar rápidas, processos manuais que viram fluxo automatizado. Cada camada influencia as outras, e gosto de entender todas.',
    ],
    capsTitle: 'O que eu faço',
    caps: [
      'Aplicações web',
      'Aplicações mobile',
      'Construção e integração de APIs',
      'Modelagem e otimização de bancos de dados',
      'Arquitetura e evolução de sistemas',
      'Publicação e manutenção de aplicações',
      'Integrações entre serviços e plataformas',
    ],
    portraitAlt: 'Retrato de Gabriel Carreira sorrindo, de camiseta bege, diante de uma estante com livros e uma planta',
    portraitCaption: 'Gabriel Carreira — Jundiaí, SP',
  },
  stack: {
    label: 'Repertório',
    title: 'Ferramentas com que construo.',
    lead: 'Do backend ao app no celular: as linguagens, frameworks e ferramentas que uso para tirar projetos do papel.',
    views: { list: 'Por camada', code: 'stack.json' },
    groups: {
      backend: { title: 'Backend', summary: 'Regras de negócio, APIs e serviços que integram sistemas.' },
      frontend: { title: 'Frontend', summary: 'Interfaces web componentizadas, responsivas e acessíveis.' },
      mobile: { title: 'Mobile', summary: 'Aplicativos para Android e iOS a partir de uma base de código compartilhada.' },
      database: { title: 'Banco de dados', summary: 'Modelagem relacional, consultas, otimização de desempenho e cache.' },
      infra: { title: 'Infraestrutura e DevOps', summary: 'Ambientes em containers, deploy e evolução da infraestrutura.' },
      tools: { title: 'Ferramentas e ecossistema', summary: 'Versionamento e o dia a dia do desenvolvimento.' },
    },
  },
  projects: {
    label: 'Projetos',
    title: 'Estudos de caso',
    lead: 'Sistemas e interfaces que construí. Arraste, use as setas ou role para o lado.',
    prev: 'Projeto anterior',
    next: 'Próximo projeto',
    open: 'Ver estudo de caso',
    of: 'de',
  },
  project: {
    back: 'Todos os projetos',
    caseLabel: 'Estudo de caso',
    type: 'Tipo',
    stack: 'Tecnologias',
    role: 'Participação',
    links: 'Links',
    live: 'Acessar sistema',
    repo: 'Código-fonte',
    gallery: 'Telas',
    next: 'Próximo estudo de caso',
  },
  contact: {
    label: 'Contato',
    title: ['Vamos construir', 'alguma coisa?'],
    lead: 'Projetos, oportunidades ou uma conversa sobre um problema técnico. Respondo por e-mail.',
    email: 'E-mail',
    copy: 'Copiar e-mail',
    copied: 'E-mail copiado',
    channels: 'Outros canais',
    whatsapp: 'WhatsApp',
    location: 'Localização',
    form: {
      title: 'Ou escreva por aqui',
      name: 'Nome',
      email: 'E-mail',
      message: 'Mensagem',
      messageHint: 'Conte um pouco sobre o projeto ou a ideia.',
      submit: 'Enviar mensagem',
      sending: 'Enviando…',
      success: 'Mensagem enviada. Obrigado — respondo em breve no e-mail informado.',
      error: 'Não foi possível enviar agora. Tente de novo em instantes ou escreva direto para',
      invalid: 'Confira os campos destacados.',
      errors: {
        name: 'Informe seu nome.',
        email: 'Informe um e-mail válido.',
        message: 'Escreva uma mensagem com pelo menos 10 caracteres.',
      },
      honeypot: 'Não preencha este campo',
    },
  },
  footer: {
    built: 'Desenvolvedor de software · Jundiaí, SP',
    top: 'Voltar ao topo',
  },
  notFound: {
    title: 'Página não encontrada',
    body: 'O endereço não existe ou mudou de lugar.',
    cta: 'Voltar ao início',
  },
  sent: {
    okTitle: 'Mensagem enviada',
    okBody: 'Obrigado pelo contato. Respondo em breve no e-mail informado.',
    errTitle: 'Não foi possível enviar',
    errBody: 'Algo deu errado no envio. Você pode escrever diretamente para',
    back: 'Voltar ao site',
  },
} as const;

type Widen<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? readonly Widen<U>[]
    : { readonly [K in keyof T]: Widen<T[K]> };

export type Dictionary = Widen<typeof ptBR>;
