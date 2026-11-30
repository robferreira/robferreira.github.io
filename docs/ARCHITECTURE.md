# RF Ecosystem — Arquitetura

Documento vivo. Descreve a arquitetura **atual** (diagnóstico de 28/11/2026, branch `feat/modern`, base `feat/new_version` @ `043231b`) e a arquitetura **proposta/implementada** do RF Ecosystem.

---

## 1. Diagnóstico da arquitetura atual

### 1.1 Visão geral

| Item | Situação encontrada |
| --- | --- |
| Hospedagem | GitHub Pages, publicação a partir da branch `master` (raiz), `.nojekyll` presente |
| Domínio | `CNAME` → `robinsonferreira.com.br` |
| Tipo | Site estático de página única (`index.html`), sem etapa de build para servir |
| Base visual | Template "ftco" (Colorlib) com Bootstrap 4 + jQuery 3 + plugins, sobrescrito por `css/theme-modern.css` (tema escuro azul) |
| Dependências npm | `rss-parser` (apenas no script do Medium, executado em Node/Actions) |
| Workflows | `.github/workflows/update-medium-posts.yml` (cron diário 09:00 UTC, push em `master`, manual) |
| Analytics | Google Analytics 4 (`G-VFWH539SGC`) via script inline |
| Integrações | Medium (RSS → JSON), Formspree (contato e depoimentos), links encurtados `link.robinsonferreira.com.br/*` |

### 1.2 Estrutura de arquivos (antes do RF Ecosystem)

```text
index.html               página única: hero, sobre, experiência, blog, depoimentos, contato
blog/index.html          redirect para /#blog-section
css/                     bootstrap, animate, aos, owl, magnific, ionicons, icomoon, flaticon,
                         style.css (template, 262 KB), theme-modern.css (tema próprio, 43 KB)
js/                      jquery (278 KB), bootstrap, popper, waypoints, stellar, owl, magnific,
                         aos, scrollax, animateNumber, easing, jquery-migrate
js/i18n/                 translations.js (dicionário PT/EN global) + i18n.js (I18n global)
js/timeline/             data-albe-timeline.js (dados de carreira + render + modal Bootstrap)
js/blog/                 blog-card.js, blog-preview.js, posts-data.js (gerado)
js/testimonials/         dados, marquee e formulário (Formspree)
js/config/               endpoints Formspree (públicos por natureza)
js/menu.js, social-media.js, myAge.js, writeAndClean.js, main.js
data/medium-posts.json   snapshot gerado pelo workflow
scripts/fetch-medium-posts.mjs
scss/                    fontes SCSS do template (Prepros), não utilizadas no deploy
fonts/                   ionicons, icomoon (≈1,8 MB), flaticon, open-iconic
images/                  fotos, logos de empresas (PNG ≈1 MB cada)
```

### 1.3 Internacionalização atual

- `translations.js` define um objeto global `translations = { pt, en }`.
- `I18n` (IIFE global) detecta idioma por `localStorage('lang')` ou `navigator.language`, aplica `data-i18n`, `data-i18n-html` e `data-i18n-placeholder`, atualiza `document.title` e `lang`.
- Conteúdo dinâmico é re-renderizado chamando funções globais (`renderMenu`, `renderTimeline`, etc.).
- Valores de `localStorage('lang')`: `pt` | `en`. **Mantidos por compatibilidade** no novo sistema.

### 1.4 Problemas identificados

**Performance**
- ~14 folhas de estilo e ~20 scripts bloqueantes na home (jQuery 278 KB não minificado de fato, Bootstrap, plugins sem uso efetivo: stellar, scrollax, magnific-popup, animateNumber, owl).
- Fontes de ícones pesadas (icomoon ≈300 KB por formato) para poucos ícones.
- Logos de empresas em PNG de ~0,9–1,25 MB cada, exibidos em 40 px.
- Loader de tela cheia e `document.write` no rodapé.

**Acessibilidade**
- `html lang="en"` estático com conteúdo PT no HTML inicial (corrigido apenas após JS).
- Dots de carrossel com `aria-label` fixo em PT (`main.js`).
- Modal de experiência dependente de jQuery/Bootstrap.
- Ausência de skip link, foco visível inconsistente e animações sem `prefers-reduced-motion`.

**Segurança**
- Script inline do GA impede CSP restritiva sem hash.
- Renderização por concatenação de strings em `innerHTML` (timeline e menu usam textos de tradução confiáveis; blog e depoimentos já escapam HTML).
- `onerror` inline em imagens do blog.
- Sem CSP. Sem SRI (todas as libs são locais, o que é positivo).

**SEO**
- Sem meta description, Open Graph, Twitter Cards, JSON-LD, sitemap, robots.txt, canonical e 404 personalizada.

**Manutenção**
- Dados de carreira, menu e redes sociais embutidos em JS; textos de carreira dentro do dicionário de UI.
- Arquivos `.DS_Store` versionados; `scss/` e `prepros-6.config` sem uso no deploy.

### 1.5 O que é reaproveitado

| Ativo | Reaproveitamento |
| --- | --- |
| Textos PT/EN (bio, sobre, pilares, carreira, contato, depoimentos) | Migrados para `data/*.json` e dicionários de UI |
| Datas e cargos da carreira | `data/career.json` (fonte única) |
| Cálculo de duração/experiência | Portado para `js/rf/lib/dates.js` (testado) |
| Escape HTML de blog/depoimentos | Generalizado em `js/rf/core/dom.js` |
| Formulários (validação, honeypot, Formspree) | Portados para módulos ES com a mesma lógica e endpoints |
| Script do Medium e workflow | Preservados e incorporados ao workflow centralizado |
| Identidade visual (azul `#3b82f6`/`#60a5fa`, fundo navy, Inter, logo) | Base do Design System |

---

## 2. Arquitetura proposta

### 2.1 Princípios

1. **Estático primeiro**: tudo é servido pelo GitHub Pages; nenhum backend.
2. **Dados versionados como fonte de verdade**: `data/*.json` alimenta páginas, terminal, Command Palette, Knowledge Graph e Robinson AI.
3. **Processamento no navegador**: ferramentas não enviam dados digitados a terceiros.
4. **Carregamento sob demanda**: a home não carrega bibliotecas pesadas; ferramentas e IA usam `import()` dinâmico.
5. **Sem framework**: JavaScript moderno com ES Modules nativos. Não há etapa de bundling para servir o site.
6. **Build leve e opcional**: scripts Node geram páginas estáticas (HTML por rota), sitemap e base de conhecimento. O resultado é commitado, preservando "Deploy from branch".

### 2.2 Diagrama

```mermaid
flowchart LR
  subgraph Sources[Fontes públicas]
    GH[GitHub REST/GraphQL]
    MD[Medium RSS]
  end
  subgraph Actions[GitHub Actions]
    UD[update-data.yml\ncron + manual]
    QA[quality.yml\nPR/push]
  end
  subgraph Repo[Repositório / GitHub Pages]
    DATA[(data/*.json)]
    PAGES[HTML gerado\nscripts/build-pages.mjs]
    JS[js/rf/** ES Modules]
    CSS[css/rf/** Design System]
    SW[sw.js PWA]
  end
  subgraph Browser[Navegador]
    UI[Páginas + componentes]
    TOOLS[RF Labs tools\nWeb Workers]
    AI[Robinson AI\nlexical → semântico → WebLLM]
    CACHE[(Cache Storage / IndexedDB / localStorage)]
  end
  GH --> UD
  MD --> UD
  UD -->|commit se mudou| DATA
  UD -->|knowledge-base.json, sitemap| DATA
  QA -->|testes, validação| Repo
  DATA --> UI
  PAGES --> UI
  JS --> UI
  UI --> TOOLS
  UI --> AI
  AI -->|modelos sob demanda| HF[(Hugging Face CDN)]
  AI --> CACHE
  SW --> CACHE
```

### 2.3 Estrutura de código

```text
/
├── index.html, 404.html, CNAME, robots.txt, sitemap.xml, manifest.webmanifest, sw.js
├── about/ career/ projects/ labs/ blog/ setup/ now/ assistant/ architecture/ graph/ terminal/ ...
│   └── index.html                      (gerados por scripts/build-pages.mjs)
├── labs/tools/<slug>/index.html        (gerado a partir de data/tools.json)
├── labs/ai/<slug>/index.html           (gerado a partir de data/tools.json)
├── projects/<slug>/index.html          (gerado a partir de data/projects.json)
├── css/rf/
│   ├── tokens.css        cores, tipografia, espaçamento, raios, elevação, motion, breakpoints
│   ├── base.css          reset, tipografia, foco, utilitários
│   ├── components.css    botões, cards, bento, chips, inputs, tabs, toasts, dialogs, code
│   ├── layout.css        header, footer, container, grids
│   └── pages/*.css       estilos específicos (carregados por página)
├── js/rf/
│   ├── core/             i18n, theme, dom (escape/h), store (localStorage seguro), data (fetch+cache),
│   │                     shell (header/footer/nav), icons, toast, clipboard, markdown seguro, fuzzy
│   ├── i18n/             dicionários de UI (core + por feature)
│   ├── lib/              funções puras testáveis em Node (dates, json, jwt, base64, cron, diff, ...)
│   ├── components/       palette, terminal, timeline, blog, contact, testimonials, heatmap, graph...
│   ├── pages/            entrypoint por página
│   ├── tools/            ferramentas do RF Labs (UI) + workers
│   └── ai/               Robinson AI (retriever lexical, semântico, WebLLM)
├── data/                 JSONs versionados (ver §3)
├── scripts/              build-pages, fetch-github, fetch-medium, build-knowledge, validate-data, check-links
├── templates/            partes estáticas de páginas usadas pelo gerador
├── tests/unit/           node:test (sem dependências)
├── docs/                 esta documentação
└── .github/workflows/    update-data.yml, quality.yml
```

Arquivos legados (`css/style.css`, Bootstrap, jQuery e plugins) deixam de ser carregados pela nova home. Eles são mantidos no repositório até a validação final (Fase 6), quando poderão ser removidos com segurança.

### 2.4 Dados

| Arquivo | Origem | Atualização |
| --- | --- | --- |
| `profile.json` | manual (textos já publicados no site) | manual |
| `career.json` | manual (datas e cargos do site atual) | manual |
| `skills.json` | manual, cada item com `evidence` apontando para carreira/projeto/artigo | manual |
| `projects.json` | manual, baseado em repositórios públicos | manual |
| `now.json`, `setup.json` | manual (somente conteúdo aprovado) | manual |
| `tools.json` | manual (catálogo do RF Labs) | manual |
| `llm-prices.json` | manual, com `source` e `checkedAt` por preço | manual |
| `github-*.json` | `scripts/fetch-github.mjs` | Actions (diário) |
| `medium-posts.json` | `scripts/fetch-medium-posts.mjs` | Actions (diário) |
| `knowledge-base.json` | `scripts/build-knowledge.mjs` (derivado dos demais) | Actions / local |

Todos os arquivos possuem `schemaVersion`, `updatedAt`/`generatedAt` e, quando externos, `source`. Textos traduzíveis usam o formato `{ "pt": "...", "en": "..." }`. `scripts/validate-data.mjs` valida a estrutura no CI.

### 2.5 Internacionalização

- Módulo `js/rf/core/i18n.js`: `t(key, params)`, `register(namespace, dict)`, `lang()`, `setLang()`, `onChange()`, `pick(localizedValue)`.
- Persistência em `localStorage('lang')` com valores `pt`/`en` (compatível com o site anterior). Atualiza `<html lang="pt-BR|en-US">`, `title` e `meta description`.
- HTML estático em PT-BR (público principal), com `data-i18n` para troca em tempo real.

### 2.6 Tema

- `data-theme="dark|light"` no `<html>`, definido antes da pintura por script inline (hash no CSP).
- Preferência inicial: `prefers-color-scheme`; escolha explícita persiste em `localStorage('theme')`.

### 2.7 Robinson AI (três níveis)

| Nível | Tecnologia | Requisitos | Observação |
| --- | --- | --- | --- |
| 1. Knowledge (textual) | BM25 sobre `knowledge-base.json` | nenhum | Determinístico, sempre disponível, apresentado como busca e não como IA generativa |
| 2. Semantic | Transformers.js + `Xenova/multilingual-e5-small` (q8) | download ≈ 120 MB após consentimento | Embeddings da base gerados no navegador e guardados em IndexedDB (ver §2.8) |
| 3. Generative | WebLLM (`Qwen2.5-0.5B/1.5B-Instruct-q4f16_1-MLC`) | WebGPU, consentimento, ≈ 0,4–1 GB | Resposta restrita ao contexto recuperado, com fontes |

### 2.8 Compatibilidade de embeddings

A indexação e a consulta **precisam** usar o mesmo modelo, a mesma revisão, o mesmo pooling (mean), a mesma normalização (L2) e os mesmos prefixos (`passage:`/`query:` no E5). O índice persistido registra `model`, `dtype`, `pooling`, `normalize`, `prefix` e `kbHash`. Se qualquer item divergir, o índice é descartado e recalculado.

Gerar os embeddings no GitHub Actions exigiria baixar o modelo e executar ONNX em Node a cada atualização. Isso é viável, mas adiciona ≈ 1 minuto e uma dependência pesada ao workflow. Como a base é pequena (dezenas de trechos), a decisão atual é calcular no navegador, uma única vez, após o consentimento, com cache em IndexedDB. A pré-geração no CI está registrada no roadmap.

### 2.9 Segurança (limites do GitHub Pages)

- GitHub Pages **não permite cabeçalhos HTTP customizados**. A CSP é aplicada via `<meta http-equiv="Content-Security-Policy">`, o que não suporta `frame-ancestors`, `report-uri` nem `sandbox`. Não há como impedir clickjacking via cabeçalho.
- Scripts próprios são servidos de `'self'`. Bibliotecas pesadas são importadas sob demanda do jsDelivr com **versão fixa**. SRI não se aplica a `import()` dinâmico de ES Modules; o risco é mitigado com versão exata e allowlist de origem na CSP.
- Nenhum `eval`/`new Function` com entrada de usuário. O Regex Tester executa em Web Worker com timeout e encerramento do worker.
- O Mermaid é usado com `securityLevel: 'strict'`.
- O Markdown do assistente é renderizado por um conversor próprio que escapa todo HTML antes de aplicar a formatação. Links aceitam apenas `http(s)`, `mailto` e caminhos relativos.
- O conteúdo recuperado é tratado como dado: o prompt do modelo local delimita o contexto, instrui a ignorar instruções contidas nele e a responder somente sobre o perfil.
- Tokens JWT e demais entradas sensíveis não são persistidos.

### 2.10 Estratégia de publicação

- O site continua publicado a partir da `master` ("Deploy from branch").
- O workflow de dados faz commit apenas se houver mudanças e, em seguida, solicita um build do Pages via API (`POST /repos/{owner}/{repo}/pages/builds`, permissão `pages: write`). Isso evita depender do comportamento de pushes feitos com `GITHUB_TOKEN`, que não disparam outros workflows.
- Agendamentos (`schedule`) só executam na branch padrão; enquanto o trabalho estiver em `feat/modern`, os workflows novos só rodam manualmente após o merge.
