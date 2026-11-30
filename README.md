# Robinson Ferreira — Site pessoal

Portfólio e site pessoal hospedado no [GitHub Pages](https://pages.github.com/), com versão em português e inglês.

**Site:** [https://robinsonferreira.com.br](https://robinsonferreira.com.br)  
**Repositório:** [robferreira/robferreira.github.io](https://github.com/robferreira/robferreira.github.io)

## O que tem no site

- **Home** — apresentação, visão geral, projetos, carreira, artigos, depoimentos e contato
- **Carreira** — números e linha do tempo
- **Projetos** — repositórios públicos
- **RF Labs** — ferramentas e demonstrações que rodam no navegador
- **Artigos** — prévia do Medium
- **Meu Setup** — categorias do espaço de trabalho
- **Terminal e busca** — paleta de comandos e terminal do portfólio

## Stack

Site estático (HTML, CSS, JavaScript), servido pelo GitHub Pages.

| Parte | Tecnologia |
| --- | --- |
| UI | HTML + CSS em `css/rf/` |
| Páginas | `scripts/build-pages.mjs` a partir de `data/` e `templates/` |
| i18n | PT/EN em `js/rf/i18n/` |
| Blog | RSS do Medium → `scripts/fetch-medium-posts.mjs` |
| Depoimentos e contato | Formspree |
| RF Labs | ferramentas no navegador, sem enviar o texto digitado |
| CI | GitHub Actions (atualização dos posts do Medium) |

## Estrutura

```text
├── index.html                 # Página principal
├── blog/                      # Página auxiliar do blog (se houver)
├── css/                       # Estilos (inclui theme-modern.css)
├── js/
│   ├── i18n/                  # Traduções e troca de idioma
│   ├── blog/                  # Cards e preview do Medium
│   ├── testimonials/          # Marquee + formulário
│   ├── timeline/              # Experiência profissional
│   └── config/                # Endpoints (Formspree, etc.)
├── data/medium-posts.json     # Snapshot dos artigos do Medium
├── scripts/fetch-medium-posts.mjs
└── .github/workflows/         # Update Medium posts
```

## Desenvolvimento local

Requisitos: Node.js 20+ (só necessário para atualizar o blog).

```bash
# Clonar
git clone https://github.com/robferreira/robferreira.github.io.git
cd robferreira.github.io

# Servir o site (qualquer servidor estático)
# Exemplos:
npx serve .
# ou
python -m http.server 8080
```

Abra `http://localhost:3000` (ou a porta do servidor) e navegue pelo `index.html`.

### Atualizar artigos do Medium

```bash
npm ci
npm run fetch:medium
```

Isso regenera `data/medium-posts.json` e `js/blog/posts-data.js` a partir do feed  
`https://medium.com/feed/@robinson_ferreira` (até 6 posts mais recentes).

No GitHub, o workflow **Update Medium posts** roda:

- diariamente (cron)
- em push na `master`
- manualmente (`workflow_dispatch`)

## Configuração

- **Domínio:** arquivo `CNAME` → `robinsonferreira.com.br`
- **Depoimentos:** endpoint Formspree em `js/config/testimonials.config.js`
- **Idioma:** detectado pelo navegador / `localStorage`; troca pelo seletor PT/EN no menu

## Branches e versões

- `master` — branch publicada no GitHub Pages
- `feat/*` — desenvolvimento, integrado só por pull request

As versões seguem `vMAJOR.MINOR.PATCH`. A tag anotada aponta para o commit da `master` que publicou a entrega. O histórico está em `CHANGELOG.md`.

- `v1.0.0` — primeiro pull request integrado à `master` (#3, 2026-07-12)
- `v2.0.0` — `master` anterior à modernização (#21, 2026-11-25)
- `v3.0.0` — site modernizado, publicado na `master` em 2026-11-29
- `v3.0.1` — menu do celular em tela cheia e correção do deslizar no iPhone

## Licença

Conteúdo e código do site pessoal de Robinson Ferreira. Uso do repositório conforme as regras do GitHub para sites pessoais.
