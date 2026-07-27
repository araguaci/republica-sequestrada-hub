// República Sequestrada — hub client script
(function(){
  'use strict';

  // ---------- mobile nav ----------
  var toggle = document.querySelector('.menu-toggle');
  var links = document.querySelector('.nav-links');
  if (toggle && links){
    toggle.addEventListener('click', function(){
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click', function(){ links.classList.remove('open'); });
    });
  }

  // ---------- service worker ----------
  if ('serviceWorker' in navigator){
    window.addEventListener('load', function(){
      navigator.serviceWorker.register('/sw.js').catch(function(err){
        console.warn('SW registration failed', err);
      });
    });
  }

  // ---------- custom install prompt ----------
  var deferredPrompt = null;
  var banner = document.getElementById('install-banner');
  var DISMISS_KEY = 'rs-hub-install-dismissed-until';

  function dismissedRecently(){
    try{
      var until = localStorage.getItem(DISMISS_KEY);
      return until && Date.now() < parseInt(until, 10);
    }catch(e){ return false; }
  }

  window.addEventListener('beforeinstallprompt', function(e){
    e.preventDefault();
    deferredPrompt = e;
    if (banner && !dismissedRecently()){
      banner.classList.add('visible');
    }
  });

  if (banner){
    var installBtn = banner.querySelector('[data-action="install"]');
    var laterBtn = banner.querySelector('[data-action="later"]');
    if (installBtn){
      installBtn.addEventListener('click', function(){
        banner.classList.remove('visible');
        if (deferredPrompt){
          deferredPrompt.prompt();
          deferredPrompt.userChoice.finally(function(){ deferredPrompt = null; });
        }
      });
    }
    if (laterBtn){
      laterBtn.addEventListener('click', function(){
        banner.classList.remove('visible');
        try{
          var THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000;
          localStorage.setItem(DISMISS_KEY, String(Date.now() + THIRTY_DAYS));
        }catch(e){}
      });
    }
  }

  window.addEventListener('appinstalled', function(){
    if (banner) banner.classList.remove('visible');
    deferredPrompt = null;
  });

  // ---------- status.json (property cards: counts + last-updated) ----------
  // Preference order: live status.json shipped with this hub (fallback data,
  // manually maintained today) -> hardcoded values already in the markup.
  // TODO: point each entry at the child property's own /status.json once
  // published there (see README "Adicionando uma 5a propriedade").
  fetch('/status.json', { cache: 'no-store' })
    .then(function(r){ return r.ok ? r.json() : null; })
    .then(function(data){
      if (!data) return;
      Object.keys(data).forEach(function(key){
        var card = document.querySelector('[data-property="' + key + '"]');
        if (!card) return;
        var info = data[key];
        var countEl = card.querySelector('[data-field="count"]');
        var dateEl = card.querySelector('[data-field="updated"]');
        if (countEl && info.contagem) countEl.textContent = info.contagem;
        if (dateEl && info.ultima_atualizacao) dateEl.textContent = 'atualizado ' + info.ultima_atualizacao;
      });
    })
    .catch(function(){ /* keep static fallback already in markup */ });

  // ---------- scroll-spy on nav (home page anchors) ----------
  var sections = document.querySelectorAll('main [id]');
  var navAnchors = document.querySelectorAll('nav.primary-nav a[href^="#"]');
  if (sections.length && navAnchors.length && 'IntersectionObserver' in window){
    var obs = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (entry.isIntersecting){
          navAnchors.forEach(function(a){
            a.style.color = a.getAttribute('href') === '#' + entry.target.id ? 'var(--text)' : '';
          });
        }
      });
    }, { rootMargin: '-40% 0px -50% 0px' });
    sections.forEach(function(s){ obs.observe(s); });
  }
})();
