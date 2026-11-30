# Changelog

O formato segue [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).
As versões seguem [Semantic Versioning](https://semver.org/lang/pt-BR/).

## [Unreleased]

## [3.1.0] - 2026-11-30

### Changed

- Na Home, no celular, Visão geral, Projetos, Pilares, Artigos, Depoimentos e Outras formas de navegar passam a ser carrosséis horizontais. A experiência profissional permanece como está.
- Em Outras formas de navegar, o Terminal fica primeiro e o Robinson AI por último.

## [3.0.1] - 2026-11-29

### Fixed

- O menu do celular abre na altura da tela, com as opções visíveis, em vez de uma faixa estreita com rolagem.
- No iPhone, o deslizar da página deixa de travar por causa do cabeçalho e do bloqueio de rolagem do menu.

## [3.0.0] - 2026-11-29

Site modernizado integrado à `master` no merge `e7db60165964f118353d919850ad30b5be88398e`.

### Added

- Design system do RF Ecosystem, dados em `data/` e páginas geradas por `scripts/build-pages.mjs`.
- Home com visão geral, projetos, carreira, artigos, depoimentos e contato.
- Paleta de comandos, terminal e troca de tema claro/escuro.
- RF Labs e AI Playground, com processamento no navegador.
- Robinson AI, Architecture Explorer e Knowledge Graph.
- Meu Setup, com categorias, ilustrações, vídeos e os links de compra originais das descrições dos vídeos.
- Números da carreira na página Carreira.
- Logo do RF Labs no lugar do título textual da página.
- Testes unitários das ferramentas e das datas.

### Changed

- A visão geral da home deixou de exibir o bloco “Carreira em números”.
- Periféricos usa a ilustração das categorias sem foto, e os cards de categoria ficam na mesma altura.
- A busca do RF Labs segue o campo compacto das outras listagens.

### Fixed

- Campos de texto no celular usam 16px, para o iOS não ampliar a página ao focar.
- Filtros, botões compactos e o comando do terminal ganharam altura mínima de toque em telas de até 640px.
- O lightbox do Meu Setup deixa de usar `100vw`, que somava a barra de rolagem e estourava a largura.
- O botão de idioma inclui o texto visível (EN/PT) no nome acessível, e a linha da carreira usa o próprio conteúdo como nome, em vez de um rótulo que o ocultava.

## [2.0.0] - 2026-11-25

Estado da `master` antes da modernização. Commit `1804b205f12766a79ce6c69303af5fb59a7ee0c8`, merge do pull request #21.

### Added

- Site de página única com Home, Sobre, Experiência, Blog, Depoimentos e Contato.
- Tema moderno sobre Bootstrap, seletor PT/EN e formulários no Formspree.
- Prévia dos artigos do Medium atualizada por GitHub Actions.
- Carrossel dos cards de Sobre e medição com GA4.
- Atualizações de conteúdo integradas pelos pull requests #3 a #21.

## [1.0.0] - 2026-07-12

Primeiro pull request integrado à `master`: #3 “Develop”, commit `c801f9bba850fc1484f8f058e503d9e882ef0993`.

O pull request #1 foi fechado sem merge. O #2 entrou em `develop`, não diretamente na `master`. Os commits diretos de 2020–2021 na `master` são anteriores a qualquer pull request.

### Added

- Nova versão do portfólio com tema moderno, PT/EN, formulário de contato e blog do Medium.
- Hero, redes sociais, seletor de idioma, logo e favicon.
- Carrossel dos cards de Sobre e migração da medição para GA4.

[Unreleased]: https://github.com/robferreira/robferreira.github.io/compare/v3.1.0...HEAD
[3.1.0]: https://github.com/robferreira/robferreira.github.io/releases/tag/v3.1.0
[3.0.1]: https://github.com/robferreira/robferreira.github.io/releases/tag/v3.0.1
[3.0.0]: https://github.com/robferreira/robferreira.github.io/releases/tag/v3.0.0
[2.0.0]: https://github.com/robferreira/robferreira.github.io/releases/tag/v2.0.0
[1.0.0]: https://github.com/robferreira/robferreira.github.io/releases/tag/v1.0.0
