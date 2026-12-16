/**
 * Repertório técnico. Os títulos e descrições de cada camada ficam no
 * dicionário de cada idioma (stack.groups). `icon` é o nome do ícone no pacote simple-icons
 * (https://simpleicons.org) — deixe vazio quando não houver um ícone oficial.
 *
 * Itens marcados com "confirmar" foram inferidos e devem ser revisados.
 */
export interface Tech {
  name: string;
  icon?: string;
}

export interface StackGroup {
  id: string;
  items: Tech[];
}

export const stack: StackGroup[] = [
  {
    id: 'backend',
    items: [
      { name: 'PHP', icon: 'siPhp' },
      { name: 'Laravel', icon: 'siLaravel' },
      { name: 'Node.js', icon: 'siNodedotjs' },
      { name: 'NestJS', icon: 'siNestjs' },
      { name: 'Python', icon: 'siPython' },
      { name: 'APIs' },
    ],
  },
  {
    id: 'frontend',
    items: [
      { name: 'JavaScript', icon: 'siJavascript' },
      { name: 'TypeScript', icon: 'siTypescript' },
      { name: 'React', icon: 'siReact' },
      { name: 'Next.js', icon: 'siNextdotjs' },
      { name: 'HTML', icon: 'siHtml5' },
      { name: 'CSS', icon: 'siCss' },
    ],
  },
  {
    id: 'mobile',
    items: [
      { name: 'React Native', icon: 'siReact' },
      { name: 'Expo', icon: 'siExpo' },
    ],
  },
  {
    id: 'database',
    items: [
      { name: 'MySQL', icon: 'siMysql' },
      { name: 'PostgreSQL', icon: 'siPostgresql' },
      { name: 'Redis', icon: 'siRedis' },
      { name: 'SQL' },
    ],
  },
  {
    id: 'infra',
    items: [{ name: 'Docker', icon: 'siDocker' }],
  },
  {
    id: 'tools',
    // confirmar: Git e Linux não estavam na lista original — ajuste à vontade.
    items: [
      { name: 'Git', icon: 'siGit' },
      { name: 'Linux', icon: 'siLinux' },
    ],
  },
];
