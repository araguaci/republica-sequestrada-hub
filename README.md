# República Sequestrada — Hub

## 🛡️ Sentinel Status
- **Status:** 🟢 Produção
- **Tier:** B
- **Health:** 85%
- **Stack:** HTML, CSS, JS vanilla, PWA (service worker), Vercel

---

Portal de entrada para o ecossistema investigativo mantido por **@araguaci / Artes do Sul**. Não substitui nem republica nenhuma das quatro propriedades — aponta, resume e contextualiza.

Site vivo (após deploy): `https://republica-sequestrada-hub.vercel.app/` (ajustar domínio conforme escolha final no Vercel).

## Arquitetura

Site estático puro — **sem etapa de build**, sem dependências de npm. HTML/CSS/JS vanilla, deploy direto no Vercel como diretório estático. Escolha deliberada: o ecossistema já está em transição Jekyll→Astro no repositório principal; o hub não precisa desse peso e ganha em simplicidade de manutenção e Lighthouse.

```
/
├── index.html          # home: hero, grid de propriedades, stats, navegação, resumo metodológico
├── sobre.html
├── metodologia.html
├── artefatos.html       # mapa por tema + badges de alerta → gosurf / propriedades
├── offline.html         # fallback do service worker
├── manifest.json        # PWA manifest
├── sw.js                # service worker (cache-first assets, network-first status/artefatos.json)
├── status.json          # dados de contagem/atualização dos cards (v1 manual)
├── artefatos.json       # curadoria do mapa de artefatos
├── robots.txt
├── sitemap.xml
├── vercel.json           # headers de cache
├── css/style.css
├── js/app.js             # nav mobile, registro do SW, banner de instalação, fetch de status.json
├── js/artefatos.js       # render do mapa a partir de artefatos.json
└── icons/                # gerados via gen_icons.py (Pillow) — selo/carimbo institucional
```

## Local

O `python -m http.server` **não** aplica `cleanUrls` do Vercel — `/artefatos` dá 404; use `/artefatos.html` ou:

```bash
python serve.py          # http://127.0.0.1:8000/
python serve.py -p 8765
```

`serve.py` mapeia `/artefatos` → `artefatos.html` (idem `/sobre`, `/metodologia`).

## Deploy

1. `vercel` (ou conectar o repo no dashboard Vercel — projeto novo, sem build command, output directory = raiz).
2. Ajustar `canonical`/`og:url` em cada HTML e as URLs em `sitemap.xml`, `robots.txt` e `manifest.json` para o domínio final.
3. Rodar Lighthouse (Chrome DevTools ou `npx lighthouse <url> --view`) e conferir os cinco scores ≥ 90/95 do critério de aceite.

## Atualizando os cards de status

`status.json` na raiz é a fonte v1 (manual) consumida por `js/app.js` via `fetch('/status.json')`. Formato:

```json
{
  "chave-da-propriedade": {
    "contagem": "texto exibido no badge",
    "ultima_atualizacao": "DD/MM/AAAA"
  }
}
```

A chave precisa bater com o atributo `data-property="chave-da-propriedade"` no card correspondente em `index.html`. Editar o arquivo e fazer redeploy é suficiente — não há build para invalidar.

**Caminho de evolução (preferencial, seção 8.1 do brief original):** cada propriedade-filha publica seu próprio `/status.json` no respectivo deploy Vercel (schema idêntico ao acima). Quando isso existir, trocar a URL do `fetch` em `js/app.js` pela URL de cada propriedade — elimina a manutenção manual centralizada. Nenhuma das quatro propriedades publica esse endpoint hoje; este hub é a prova de conceito do padrão, aplicada ao próprio `status.json` local.

## Ícones (selo institucional)

Gerados programaticamente por `gen_icons.py` (Pillow, sem dependência de rede) — motivo do motivo de carimbo/selo perfurado: o corpus é, literalmente, um sistema de protocolos e IDs; o selo do hub referencia essa linguagem burocrática em vez de um logo genérico. Para regenerar após mudar cores/monograma, editar as constantes no topo do script e rodar `python3 gen_icons.py`.

## Como adicionar uma 5ª propriedade

1. Escolher uma cor de identidade (`--c-nome` em `css/style.css`, seguindo o padrão `border-top` de 3px nos cards).
2. Duplicar um bloco `.property-card` em `index.html`, com `data-property="nome"` único.
3. Adicionar a chave `nome` em `status.json` (ou apontar para o `status.json` publicado pela própria propriedade, se existir).
4. Adicionar a URL da propriedade em `manifest.json` → `shortcuts` (opcional) e em `sitemap.xml`/rodapé se fizer sentido linká-la de todas as páginas.
5. Registrar a nova propriedade em `sameAs` do JSON-LD `Organization` em `index.html`, se tiver repositório GitHub próprio.

## PWA — checklist de aceite

- [x] `manifest.json` completo (name, short_name, start_url, display standalone, ícones 192/512 + maskable)
- [x] Service worker: cache-first estáticos, network-first `status.json`, fallback `/offline.html`
- [x] Meta tags iOS/Android (`apple-mobile-web-app-*`, `theme-color`, apple-touch-icon 152/167/180)
- [x] Banner de instalação customizado (`beforeinstallprompt`), dispensável por 30 dias via `localStorage`
- [ ] Lighthouse PWA ≥ 90 — **rodar após deploy real** (não é possível medir Lighthouse contra `file://` ou ambiente sem rede; validar em produção)
- [x] Home + Sobre + Metodologia funcionam 100% offline após a primeira visita (precache em `sw.js`)

## Licença

CC0 1.0 Universal — domínio público, sem exceções, sem áreas pagas. Consistente com o princípio metodológico do corpus principal (P12 — Paywall Existencial): monetizar o hub replicaria o mecanismo que o corpus documenta.
