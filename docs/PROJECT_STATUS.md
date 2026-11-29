# RF Ecosystem — Status do projeto

> Memória persistente do projeto. Atualize ao final de cada etapa.

- **Branch de trabalho:** `feat/modern` (criada a partir de `feat/new_version` @ `043231b`)
- **Publicação:** nenhum push/merge/deploy realizado; aguarda autorização.
- **Última atualização:** 29/11/2026

## Fase 0 — Diagnóstico e fundação
- [x] Análise do repositório e documentação (`ARCHITECTURE.md`, `IMPLEMENTATION_PLAN.md`, `ROADMAP.md`)
- [x] Design System (`css/rf/tokens.css`, `base.css`, `layout.css`, `components.css`, `overlays.css`)
- [x] Núcleo JS: i18n, tema, DOM seguro (`html`/`escapeHtml`), store, data loader, shell (header/footer/atalhos), ícones, toast/clipboard
- [x] Dados iniciais: `profile`, `career`, `skills`, `projects`, `now`, `setup`, `tools`, `testimonials`, `llm-prices`, `github-*`
- [x] Gerador de páginas (`scripts/build-pages.mjs`) + sitemap + CSP + OG/Twitter/JSON-LD
- [x] Testes unitários (`npm test`)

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
- [x] Architecture Explorer (Mermaid sob demanda)
- [x] Knowledge Graph (Cytoscape sob demanda)

## Fase 3 — Developer Tools
- [x] JSON Formatter
- [x] JWT Decoder (decode only, aviso explícito)
- [x] Base64 Encoder/Decoder (+ URL-safe)
- [x] Regex Tester (Web Worker + limite de matches)
- [x] Cron Expression Builder (UTC + notas GitHub Actions)
- [x] Diff Viewer (Myers line diff + modo JSON)
- [x] UUID Generator (v4 / v7)
- [x] Hash Generator (SHA-256/384/512, texto e arquivo)
- [x] Timestamp Converter
- [x] URL Encoder/Decoder + analyze
- [x] Mermaid Editor (CDN sob demanda)
- [x] Contact Card / QR (vCard + qrcode-generator)

## Fase 4 — AI Playground
- [x] LLM Cost Calculator (`llm-prices.json` com fonte/data)
- [x] Token Counter (gpt-tokenizer CDN + heurística fallback)
- [x] Prompt Builder
- [x] RAG Simulator (simulação rotulada, embeddings toy)
- [x] Agent Simulator (ciclo simulado)
- [x] Model Parameters Playground (softmax / top-k / top-p)
- [x] Embedding Visualizer (toy local + Transformers.js com consentimento)

## Fase 5 — Robinson AI
- [x] Knowledge base (`scripts/build-knowledge.mjs` → `data/knowledge-base.json`)
- [x] Nível 1: BM25 lexical + fontes
- [x] Nível 2: Transformers.js + IndexedDB (consentimento)
- [x] Nível 3: WebLLM grounded (WebGPU + consentimento)
- [x] Markdown seguro nas respostas

## Fase 6 — Consolidação
- [x] Workflow `update-data.yml` (Medium + GitHub + knowledge + pages)
- [ ] Heatmap / Lighthouse / a11y / remoção de legado
- [ ] Push / deploy (após autorização)

## Decisões arquiteturais
- Sem framework; ES Modules nativos; páginas HTML geradas e commitadas.
- Dados em `data/*.json` com `schemaVersion` e textos `{pt,en}`.
- Logos das empresas reduzidos para `/images/experience/sm/` (~15 KB); originais preservados.
- Bibliotecas pesadas apenas sob demanda via jsDelivr com versão fixa + consentimento quando aplicável.
- Branch usada: `feat/modern` (não `feature/rf-ecosystem`).

## Problemas conhecidos
- Rate limit anônimo da API do GitHub no ambiente local; snapshot inicial commitado. O workflow autenticado atualizará.
- Calendário de contribuições ainda `null` (precisa de token GraphQL).
- Site legado (Bootstrap/jQuery) permanece no repositório, mas a nova home não o carrega.
- Conteúdo de `/now/` e `/setup/` aguarda aprovação explícita (`approved: false`).

## Testes executados
```text
npm test  →  59 testes unitários passando
npm run check:pages  →  40 arquivos verificados
```

## Pendências que dependem do Robinson
- [ ] Confirmar o título do cargo atual vs. “Gerente de Inteligência Artificial” do briefing. Site atual: **Gerente de Engenharia de Dados e IA** (Cielo, desde 01/11/2026).
- [ ] Conteúdo aprovado para `/now/` e `/setup/` (equipamentos, fotos).
- [ ] Informações públicas sobre Nextogether, DevWatchJSON e automações residenciais.
- [ ] Autorização para push da branch / deploy.

## Próxima tarefa recomendada
1. Heatmap de contribuições (token GraphQL) + Lighthouse registrado.
2. Revisão a11y/mobile e limpeza do legado não usado.
3. Push da `feat/modern` após autorização.
