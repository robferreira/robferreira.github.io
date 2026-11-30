/**
 * Cards da seção “Outras formas de navegar”, na ordem semântica.
 * O Terminal abre a seção e o Robinson AI a encerra.
 * Os demais itens preservam a ordem relativa anterior.
 */
export const exploreCards = [
  {
    tag: 'a',
    href: '/terminal/',
    icon: 'terminal',
    titleKey: 'nav.terminal',
    title: 'Terminal',
    textKey: 'home.explore.terminal',
    text: 'Prefere a linha de comando? Pressione ` ou abra o terminal.'
  },
  {
    tag: 'button',
    action: 'palette',
    icon: 'command',
    title: 'Command Palette',
    textKey: 'home.explore.palette',
    text: 'Use Ctrl/⌘ + K para buscar qualquer coisa no site.'
  },
  {
    tag: 'a',
    href: '/graph/',
    icon: 'network',
    title: 'Knowledge Graph',
    textKey: 'home.explore.graph',
    text: 'Veja como competências, projetos e experiências se conectam.'
  },
  {
    tag: 'a',
    href: '/assistant/',
    icon: 'bot',
    title: 'Robinson AI',
    textKey: 'home.explore.assistant',
    text: 'Pergunte ao Robinson AI sobre minha trajetória, com fontes.'
  }
];
