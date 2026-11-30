# AGENTS.md

Instruções para agentes que alteram este repositório.

## Versões

O site usa Semantic Versioning: `vMAJOR.MINOR.PATCH`.

- MAJOR: reformulação grande, mudança estrutural ou quebra de contrato existente.
- MINOR: funcionalidade compatível, ferramenta, categoria ou expansão relevante.
- PATCH: correção, ajuste de responsividade, melhoria pontual ou correção de conteúdo.

Não incremente a versão a cada commit. Uma versão é uma entrega consolidada.

A tag anotada aponta para o commit da `master` que publicou aquela entrega. Não tage um commit que exista só numa feature branch.

A `v3.0.0` já foi publicada na `master`. As próximas tags continuam apontando só para commits dessa branch.

## Fluxo

- `master` é o que o GitHub Pages publica.
- O trabalho novo fica numa branch e entra por pull request.
- Não faça merge direto na `master` e não reescreva o histórico.
- Antes de publicar: testes, build de páginas e checagem mobile.
- Atualize `CHANGELOG.md` na mesma entrega. Ao lançar, mova `Unreleased` para a versão, com a data do merge.

## Tags

- Use tags anotadas no formato `v1.2.3`.
- Não sobrescreva, não apague e não renomeie tags já publicadas.
- Não use force push para corrigir uma tag. Se uma tag antiga como `v1.0` existir sem o patch, deixe-a e crie a tag SemVer nova.
- Confirme o SHA na `master` antes de criar a tag.

## Site

- Mobile first. A página não pode rolar na horizontal entre 320px e telas largas.
- Preserve a identidade visual já aprovada.
- Preserve os links de afiliados como foram publicados, com a URL original.
- As ferramentas do RF Labs processam dados no navegador. Não envie o que a pessoa digita para um servidor.
- O site é estático e precisa continuar servível no GitHub Pages.
