# Changelog

Todas as mudanças notáveis deste projeto são documentadas neste arquivo.

O formato segue [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/),
e este projeto adere a [Semantic Versioning](https://semver.org/lang/pt-BR/).

## [Unreleased]

### Added

- Curadoria gosurf/RC em `artefatos.json`: **República Capturada**, **Carbono Oculto**, **Banco Master Too Big** (Observatório); **Padrões Sistêmicos Dashboard** (Lawfare + gosurf); datas e `status.json` do card gosurf atualizados (05/08/2026).

- Artigo X.com Articles do hub em `artigos/republica-sequestrada-hub-xarticle.md` (hero 1024×600).
- Quinta propriedade no hub: **Fiscalizando a Janja** (`data-property="fiscaliza"`) — card, status.json, atalho PWA, sameAs e caminho “Transparência”.
- Página **Mapa de artefatos** (`/artefatos`): temas, importância com badges de alerta, links para propriedades e gosurf — dados em `artefatos.json`, render em `js/artefatos.js`.
- `serve.py` — servidor local com cleanUrls (`/artefatos` → `artefatos.html`), espelhando o Vercel.
- Sexta propriedade: **[Sabor Brazil](https://sabor-brazil.vercel.app/)** (`data-property="sabor"`) — rotulagem/regulatório/institucional, card, status, caminho “Rotulagem”, tema no mapa (contagem atualizada: 16 entradas).
- Rodapé: crédito **Desenvolvido por [@artesdosul](https://www.artesdosul.com/)** em home, Sobre, Metodologia e Artefatos.
- `/metodologia`: link para o [dashboard Padrões × Operações](https://gosurf.site/padroes-sistemicos-dashboard) (espelho; original em [lawfare-timeline `/padroes-sistemicos.html`](https://lawfare-timeline.vercel.app/padroes-sistemicos.html)).

### Fixed

- Navegação para páginas internas quebrava com `ERR_FAILED`: `cleanUrls` no Vercel redireciona `*.html` → URL limpa (308), e o service worker interceptava a navegação com `redirect: manual`.
- Precache do SW deixou de solicitar `*.html` (308 quebrava `cache.addAll`); passa a precachear `/sobre`, `/metodologia`, `/artefatos`, `/offline`.
- Handler de navegação do SW agora usa `fetch(..., { redirect: 'follow' })`.

### Changed

- Links internos, canonicals, `sitemap.xml` e atalho do `manifest.json` alinhados às URLs limpas (`/metodologia`, `/sobre`, `/artefatos`).
- Cache do service worker bumpado para `rs-hub-v3`.
- Copy da home: “Seis frentes” / “Seis caminhos de entrada”.

## [1.0.0] — 2026-07-27

### Added

- Hub estático (HTML/CSS/JS vanilla) com home, Sobre, Metodologia e fallback offline.
- PWA: `manifest.json`, service worker (`rs-hub-v1`), banner de instalação, ícones/selo institucional.
- `status.json` consumido pelos cards de propriedades na home.
- Deploy Vercel (`vercel.json` com `cleanUrls`, headers de cache).
- Domínio canônico: `https://republica-sequestrada-hub.vercel.app/`.
- Script `gen_icons.py` (Pillow) para gerar o selo RS em múltiplos tamanhos.

[Unreleased]: https://github.com/araguaci/republica-sequestrada-hub/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/araguaci/republica-sequestrada-hub/releases/tag/v1.0.0
