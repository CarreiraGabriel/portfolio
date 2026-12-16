/**
 * Dados pessoais e links do site — o único arquivo que precisa ser editado
 * para publicar. Links vazios ('') não são renderizados: nenhum botão do site
 * aponta para lugar nenhum.
 */
export const site = {
  /** Domínio final (usado em canonical, Open Graph e sitemap). */
  url: 'https://gabrielcarreira.com.br',
  name: 'Gabriel Carreira',
  role: 'Desenvolvedor de software',
  location: 'Jundiaí, SP',
  timeZone: 'America/Sao_Paulo',

  links: {
    // Deixe '' para ocultar o link.
    github: 'https://github.com/carreiragabriel',
    linkedin: '',
  },

  contact: {
    // Contato direto.
    email: 'gabrielcarreira@outlook.com.br',
    /** Somente dígitos, com DDI. Deixe '' para ocultar o WhatsApp. */
    whatsapp: '5511945458160',
    whatsappLabel: '+55 11 94545-8160',
  },

  /**
   * Endpoint do formulário (Cloudflare Pages Function em functions/api/contact.ts).
   * Deixe '' para ocultar o formulário e exibir só os canais diretos.
   */
  contactEndpoint: '/api/contact',
} as const;

export type SiteConfig = typeof site;
