# RF Ecosystem — Plano de implementação

Este plano detalha as etapas, as dependências e os critérios de aceite de cada fase. O progresso real é registrado em [`PROJECT_STATUS.md`](./PROJECT_STATUS.md).

## Decisões técnicas

| # | Decisão | Motivo | Alternativas descartadas |
| --- | --- | --- | --- |
| D1 | Sem framework; ES Modules nativos | GitHub Pages serve arquivos estáticos; o site é pequeno; evita toolchain e reduz a superfície de supply chain | React/Next (exige build e deploy via Actions), Astro (migração completa sem necessidade comprovada) |
| D2 | Gerador de páginas em Node (`scripts/build-pages.mjs`), com saída commitada | Cada ferramenta e projeto ganha URL própria com `<title>`, meta, OG, canonical e CSP corretos, sem duplicar o `<head>` em dezenas de arquivos | SPA com hash routing (prejudica SEO e compartilhamento) |
| D3 | Novo Design System em `css/rf/` com CSS Variables; a nova home não usa Bootstrap/jQuery | Reduz drasticamente o CSS/JS bloqueante e permite temas claro e escuro consistentes | Manter o template (muitos `!important` e 400 KB de CSS) |
| D4 | Dados em `data/*.json` com `schemaVersion` e textos `{pt,en}` | Fonte única para páginas, terminal, palette, grafo e assistente | Dados embutidos em JS |
| D5 | Bibliotecas pesadas via jsDelivr com versão exata, sempre por `import()` dinâmico | Não pesam na home; versão fixa reduz o risco de supply chain | Vendorizar Transformers/WebLLM (dezenas de MB no repositório) |
| D6 | Implementações próprias para JSON highlight, diff, cron, markdown seguro, BM25, PCA, gráficos SVG | São pequenas, testáveis e evitam dependências | Prism, jsdiff, cron-parser, marked+DOMPurify, Plotly (≈3,5 MB) |
| D7 | Testes com `node:test` (zero dependências) para lógica pura | Roda em Node 20+ local e no CI | Jest/Vitest (dependências extras sem ganho real) |
| D8 | Workflow de dados centralizado (`update-data.yml`) que substitui `update-medium-posts.yml` | Um único commit diário por mudança, com concorrência e retry centralizados | Um workflow por fonte |
| D9 | Regex Tester em Web Worker com timeout | Protege a UI contra backtracking catastrófico | Executar na thread principal |
| D10 | Tokenizador `gpt-tokenizer` (o200k/cl100k) carregado sob demanda | Contagem exata para modelos OpenAI; para outros provedores é exibido como aproximação | `js-tiktoken` (exige ranks separados) |
| D11 | Embeddings da base calculados no navegador e guardados em IndexedDB | Base pequena; evita dependência ONNX no CI (ver ARCHITECTURE §2.8) | Pré-cálculo no Actions (no roadmap) |

## Dependências

| Dependência | Onde | Carregamento | Justificativa |
| --- | --- | --- | --- |
| `rss-parser` (existente) | Node/Actions | build | Parse do RSS do Medium |
| `mermaid@12.4.0` | Mermaid Editor, Architecture Explorer | sob demanda (CDN) | Renderização de diagramas |
| `cytoscape@3.35.0` | Knowledge Graph, Architecture Explorer | sob demanda (CDN) | Grafo com zoom/pan/seleção |
| `gpt-tokenizer@4.1.2` | Token Counter | sob demanda (CDN) | Tokenização BPE exata |
| `qrcode-generator@2.0.4` | QR Code / cartão de contato | sob demanda (CDN) | Geração de QR em SVG |
| `@huggingface/transformers@4.3.2` | Robinson AI nível 2, Embedding Visualizer, RAG Simulator | sob demanda (CDN) + consentimento | Embeddings locais |
| `@mlc-ai/web-llm@0.2.89` | Robinson AI nível 3 | sob demanda (CDN) + consentimento + WebGPU | LLM local |

Nenhuma dependência é carregada na home.

## Fases e critérios de aceite

### Fase 0 — Diagnóstico e fundação
- [x] Diagnóstico documentado (`ARCHITECTURE.md`)
- [ ] Design System (`css/rf/tokens.css`, `base.css`, `components.css`, `layout.css`)
- [ ] Núcleo JS: i18n, tema, DOM seguro, store, data loader, shell (header/footer)
- [ ] Dados iniciais: profile, career, skills, projects, tools, now, setup
- [ ] Gerador de páginas + `node:test` + validação de dados

**Aceite:** tema persistido e respeitando o SO; idioma persistido com `lang` correto; páginas geradas com meta/CSP; testes passando.

### Fase 1 — Modernização do portfólio
- [ ] Home em Bento Grid com Hero, Career Overview (indicadores calculados), Featured Projects, Developer Activity, Latest Articles e Now
- [ ] Preservar: typewriter, idade dinâmica, sobre + pilares, timeline com detalhes por empresa, blog Medium, depoimentos (marquee + formulário), contato (Formspree), redes sociais, GA4
- [ ] GitHub Activity (script + workflow + heatmap quando houver dados)
- [ ] Command Palette (Ctrl/⌘ + K) e Terminal (tecla `` ` `` e `/terminal/`)
- [ ] SEO: meta, OG, Twitter, JSON-LD, sitemap, robots, canonical, 404

**Aceite:** nenhum indicador sem fonte; formulários funcionando com os mesmos endpoints; home sem bibliotecas pesadas; navegação por teclado completa.

### Fase 2 — Identidade própria
- [ ] RF Labs (`/labs/`): busca, filtros, favoritos, recentes, status, offline, links próprios
- [ ] Projetos (`/projects/` + `/projects/<slug>/`)
- [ ] My Setup (`/setup/`) com estrutura e hotspots (sem dados inventados)
- [ ] Now (`/now/`) com data real de atualização
- [ ] Architecture Explorer (`/architecture/`)
- [ ] Knowledge Graph (`/graph/`) derivado de `skills.json`/`career.json`/`projects.json`/artigos

### Fase 3 — Developer Tools
JSON Formatter, JWT Decoder, Base64, Regex Tester, Cron Builder, Diff Viewer, UUID, Hash, Timestamp, URL e Mermaid Editor.

**Aceite por ferramenta:** título, descrição, instruções, validação, erros tratados, copiar, limpar, i18n, responsivo, aviso de privacidade quando aplicável e testes unitários da lógica.

### Fase 4 — AI Playground
LLM Cost Calculator, Token Counter, Prompt Builder, RAG Simulator, Agent Simulator, Model Parameters Playground e Embedding Visualizer.

**Aceite:** preços com fonte e data; simulações rotuladas como tais; modelos baixados apenas após consentimento.

### Fase 5 — Robinson AI
Níveis textual, semântico e generativo; fallbacks; cache; limpeza de cache; detecção de WebGPU.

**Aceite:** responde apenas com base na base pública, cita fontes, informa quando não sabe, respeita o idioma e funciona sem WebGPU.

### Fase 6 — Consolidação
Testes, segurança, performance (Lighthouse medido), acessibilidade, mobile, remoção de legado não utilizado, documentação final e validação no GitHub Pages (após autorização de push).
