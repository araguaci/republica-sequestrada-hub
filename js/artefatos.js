// República Sequestrada — mapa de artefatos (artefatos.json)
(function () {
  'use strict';

  var root = document.getElementById('mapa-artefatos');
  var toc = document.getElementById('theme-toc');
  var updatedEl = document.getElementById('mapa-atualizado');
  if (!root) return;

  var ORDER = { critico: 0, alto: 1, atencao: 2, contexto: 3 };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function sortItens(itens) {
    return (itens || []).slice().sort(function (a, b) {
      var da = ORDER[a.importancia] != null ? ORDER[a.importancia] : 9;
      var db = ORDER[b.importancia] != null ? ORDER[b.importancia] : 9;
      return da - db;
    });
  }

  function renderTema(tema) {
    var itens = sortItens(tema.itens);
    var prop = tema.propriedade || {};
    var accent = tema.accent || 'var(--seal)';

    var itemsHtml = itens.map(function (item) {
      var imp = item.importancia || 'contexto';
      return (
        '<li class="artifact-item">' +
          '<div class="artifact-badges">' +
            '<span class="alert-badge ' + esc(imp) + '">' + esc(imp) + '</span>' +
            (item.readTime ? '<span class="artifact-time mono">' + esc(item.readTime) + '</span>' : '') +
          '</div>' +
          '<div class="artifact-body">' +
            '<a class="artifact-title" href="' + esc(item.url) + '" target="_blank" rel="noopener">' +
              esc(item.titulo) + ' <span aria-hidden="true">→</span>' +
            '</a>' +
            (item.alerta ? '<p class="artifact-alert">' + esc(item.alerta) + '</p>' : '') +
          '</div>' +
        '</li>'
      );
    }).join('');

    return (
      '<section class="theme-block" id="' + esc(tema.id) + '" style="--theme-accent:' + accent + '">' +
        '<header class="theme-head">' +
          '<span class="eyebrow">Tema</span>' +
          '<h2>' + esc(tema.titulo) + '</h2>' +
          (tema.descricao ? '<p>' + esc(tema.descricao) + '</p>' : '') +
          (prop.url
            ? '<a class="theme-property" href="' + esc(prop.url) + '" target="_blank" rel="noopener">' +
                '<span class="kicker">Propriedade</span>' +
                '<strong>' + esc(prop.nome) + '</strong>' +
                (prop.nota ? '<span class="mono prop-nota">' + esc(prop.nota) + '</span>' : '') +
              '</a>'
            : '') +
        '</header>' +
        '<ol class="artifact-list">' + itemsHtml + '</ol>' +
      '</section>'
    );
  }

  function render(data) {
    var temas = data.temas || [];
    if (updatedEl && data.atualizado) {
      updatedEl.hidden = false;
      updatedEl.textContent = 'Curadoria atualizada ' + data.atualizado;
    }
    if (toc) {
      toc.innerHTML = temas.map(function (t) {
        return '<a href="#' + esc(t.id) + '">' + esc(t.titulo) + '</a>';
      }).join('');
    }
    root.innerHTML = temas.map(renderTema).join('') ||
      '<p class="mapa-empty">Nenhum tema na curadoria.</p>';
  }

  function fail() {
    root.innerHTML =
      '<p class="mapa-empty">Não foi possível carregar <code>artefatos.json</code>. ' +
      'Tente recarregar ou abra as propriedades pela <a href="/">home</a>.</p>';
  }

  fetch('/artefatos.json', { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (data) {
      if (!data || !data.temas) { fail(); return; }
      render(data);
    })
    .catch(fail);
})();
