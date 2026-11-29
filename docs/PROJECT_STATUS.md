# RF Ecosystem — Status do projeto

> Memória persistente do projeto. Atualize ao final de cada etapa.

- **Branch de trabalho:** `feat/modern` (criada a partir de `feat/new_version` @ `043231b`)
- **Publicação:** nenhum push/merge/deploy realizado; aguarda autorização.
- **Última atualização:** 28/11/2026

## Fase 0 — Diagnóstico e fundação
- [x] Análise do repositório e documentação (`ARCHITECTURE.md`, `IMPLEMENTATION_PLAN.md`, `ROADMAP.md`)
- [x] Design System (`css/rf/tokens.css`, `base.css`, `layout.css`, `components.css`, `overlays.css`)
- [x] Núcleo JS: i18n, tema, DOM seguro (`html`/`escapeHtml`), store, data loader, shell (header/footer/atalhos), ícones, toast/clipboard
- [x] Dados iniciais: `profile`, `career`, `skills`, `projects`, `now`, `setup`, `tools`, `testimonials`, `llm-prices`, `github-*`
- [x] Gerador de páginas (`scripts/build-pages.mjs`) + sitemap + CSP + OG/Twitter/JSON-LD
- [x] Testes unitários (`npm test` — 21 passando): dates, json, fuzzy, validation, terminal

## Fase 1 — Modernização do portfólio (em andamento)
- [x] Home Bento Grid (Hero, Career Overview, Featured Projects, GitHub Activity, Articles, Now, Labs, Explore)
- [x] Dark/Light mode com persistência e preferência do SO
- [x] Command Palette (Ctrl/⌘+K)
- [x] Terminal interativo (tecla `` ` `` e `/terminal/`)
- [x] Timeline de carreira com modal de detalhes e escada de cargos
- [x] Formulários de contato e depoimentos (mesmos endpoints Formspree)
- [x] SEO básico: meta, OG, Twitter, JSON-LD Person, sitemap, robots, 404, PWA manifest + SW seletivo
- [ ] Heatmap de contribuições (requer `GITHUB_TOKEN` no Actions — GraphQL)
- [ ] Medição Lighthouse registrada

## Fase 2 — Identidade própria (parcial)
- [x] RF Labs (`/labs/`) com busca, filtros, favoritos e recentes
- [x] Projetos (`/projects/` + `/projects/<slug>/`)
- [x] Now / Setup / Resume / Changelog / Status (estruturas; setup sem itens inventados)
- [ ] Architecture Explorer (stub)
- [ ] Knowledge Graph (stub)

## Fase 3 — Developer Tools (iniciada)
- [x] JSON Formatter (formatar, minificar, validar, highlight, copiar, download)
- [ ] JWT, Base64, Regex, Cron, Diff, UUID, Hash, Timestamp, URL, Mermaid

## Fase 4 — AI Playground
- [ ] Pendente (`llm-prices.json` já versionado)

## Fase 5 — Robinson AI
- [ ] Stub em `/assistant/`

## Fase 6 — Consolidação
- [ ] Pendente

## Decisões arquiteturais
- Sem framework; ES Modules nativos; páginas HTML geradas e commitadas.
- Dados em `data/*.json` com `schemaVersion` e textos `{pt,en}`.
- Logos das empresas reduzidos para `/images/experience/sm/` (~15 KB); originais preservados.
- Bibliotecas pesadas apenas sob demanda via jsDelivr com versão fixa.
- Branch usada: `feat/modern` (não `feature/rf-ecosystem`).

## Problemas conhecidos
- Rate limit anônimo da API do GitHub no ambiente local; snapshot inicial commitado. O workflow autenticado atualizará.
- Calendário de contribuições ainda `null` (precisa de token GraphQL).
- Algumas ferramentas do `tools.json` ainda não têm módulo JS (o loader mostra erro amigável).
- Site legado (Bootstrap/jQuery) permanece no repositório, mas a nova home não o carrega.
- Conteúdo de `/now/` e `/setup/` aguarda aprovação explícita (`approved: false`).

## Testes executados
```text
npm test  →  21/21 passing (dates, json, fuzzy, validation, terminal)
npm run check:pages  →  40 arquivos verificados
Smoke visual: home carregando em http://127.0.0.1:8080/ (hero, stats, projetos, timeline, artigos)
```

## Pendências que dependem do Robinson
- [ ] Confirmar o título do cargo atual vs. “Gerente de Inteligência Artificial” do briefing. Site atual: **Gerente de Engenharia de Dados e IA** (Cielo, desde 01/11/2026).
- [ ] Conteúdo aprovado para `/now/` e `/setup/` (equipamentos, fotos).
- [ ] Informações públicas sobre Nextogether, DevWatchJSON e automações residenciais.
- [ ] Autorização para push da branch / deploy.

## Próxima tarefa recomendada
1. Completar as Developer Tools restantes (JWT, Base64, Regex com worker, Cron, Diff, UUID, Hash, Timestamp, URL, Mermaid).
2. Em paralelo: LLM Cost Calculator (dados já em `llm-prices.json`).
3. Workflow `update-data.yml` centralizando Medium + GitHub.
