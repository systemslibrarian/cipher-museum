/**
 * THE CIPHER MUSEUM — Navigation System
 * 1. Standardizes nav links to one canonical set (handles subdirectory paths)
 * 2. Injects a hamburger toggle at <768px with CSS transition drawer
 * Load on every page: <script src="js/nav.js" defer></script>
 */
'use strict';
(function () {
  var nav = document.querySelector('.museum-nav');
  if (!nav) return;
  var inner = nav.querySelector('.nav-inner');
  if (!inner) return;
  var links = nav.querySelector('.nav-links');
  if (!links) return;

  /* ── Standardize nav links ───────────────────────────── */
  var NAV = [
    ['museum-map.html',   'Explore'],
    ['timeline.html',     'Timeline'],
    ['learn.html',        'Learn'],
    ['cipher-corpus.html','Cipher Corpus'],
    ['cryptanalysis.html', 'Cryptanalysis'],
    ['challenges.html',   'Challenges'],
    ['lab/workbench.html','Lab'],
    ['search.html',       'Search']
  ];
  var path = location.pathname;
  var inSub = /\/(ciphers|halls|tours|lab|community|hall-of-foundations)\//.test(path);
  var pre = inSub ? '../' : '';
  var basename = path.split('/').pop() || 'index.html';
  var parentDir = path.split('/').slice(-2, -1)[0] || '';
  var DIR_ACTIVE = {halls:'Explore',tours:'Explore',community:'Explore',lab:'Lab','hall-of-foundations':'Explore'};
  var ALIASES = {
    'index.html': null,
    'museum-map.html': 'Explore',
    'scripts-and-diplomatic-letters.html': 'Explore',
    'secret-writing-gallery.html': 'Explore',
    'timeline.html': 'Timeline',
    'glossary.html': 'Learn',
    'modern.html': 'Learn',
    'learn.html': 'Learn',
    'cipher-corpus.html': 'Cipher Corpus',
    'cryptanalysis.html': 'Cryptanalysis',
    'challenges.html': 'Challenges',
    'comparison.html': 'Learn',
    'cipher-flow.html': 'Explore',
    'search.html': 'Search'
  };
  var activeLabel = DIR_ACTIVE[parentDir] || ALIASES[basename] || null;
  links.innerHTML = '';
  NAV.forEach(function (n) {
    var li = document.createElement('li');
    var a = document.createElement('a');
    a.href = pre + n[0];
    a.textContent = n[1];
    if (n[1] === activeLabel) a.className = 'active';
    li.appendChild(a);
    links.appendChild(li);
  });

  /* ── Inject hamburger button ──────────────────────────── */
  var btn = document.createElement('button');
  btn.className = 'nav-hamburger';
  btn.setAttribute('aria-label', 'Toggle navigation menu');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', 'nav-drawer');
  btn.innerHTML =
    '<span class="hamburger-bar"></span>' +
    '<span class="hamburger-bar"></span>' +
    '<span class="hamburger-bar"></span>';
  inner.appendChild(btn);

  /* ── Mobile-only extra links (visible in drawer only) ──
     Must not repeat anything in NAV above — the drawer shows both lists,
     so an entry in both renders twice. */
  var MOBILE_NAV = [
    ['tours/index.html',    'Guided Tours'],
    ['hall-of-foundations/index.html', 'Hall of Foundations'],
    ['glossary.html',       'Glossary'],
    ['modern.html',         'Modern Cryptography'],
    ['cipher-detective.html','Cipher Detective'],
    ['comparison.html',     'Cipher Comparison'],
    ['community/index.html','Community']
  ];
  var primary = {};
  NAV.forEach(function (n) { primary[n[0]] = true; });
  MOBILE_NAV = MOBILE_NAV.filter(function (n) { return !primary[n[0]]; });

  var divider = document.createElement('li');
  divider.className = 'nav-drawer-divider';
  divider.textContent = 'More to Explore';
  links.appendChild(divider);
  MOBILE_NAV.forEach(function (n) {
    var li = document.createElement('li');
    li.className = 'nav-drawer-only';
    var a = document.createElement('a');
    a.href = pre + n[0];
    a.textContent = n[1];
    li.appendChild(a);
    links.appendChild(li);
  });

  /* Give the links list an id for aria-controls. No role/aria-label here:
     the list already sits inside <nav aria-label="Primary">, and a second
     navigation landmark nested in the first just duplicates the entry in a
     screen reader's landmark list. */
  links.id = 'nav-drawer';

  /* ── Toggle drawer ────────────────────────────────────── */
  btn.addEventListener('click', function () {
    var open = nav.classList.toggle('nav-open');
    btn.setAttribute('aria-expanded', String(open));
  });

  /* Close on link click */
  links.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') {
      nav.classList.remove('nav-open');
      btn.setAttribute('aria-expanded', 'false');
    }
  });

  /* Close on Escape */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('nav-open')) {
      nav.classList.remove('nav-open');
      btn.setAttribute('aria-expanded', 'false');
      btn.focus();
    }
  });

  /* ── Accessibility patches ──────────────────────────── */
  var logoSvg = nav.querySelector('.nav-logo-icon');
  if (logoSvg) logoSvg.setAttribute('aria-hidden', 'true');
  document.querySelectorAll('.section-divider').forEach(function(el){
    el.setAttribute('aria-hidden', 'true');
  });

  /* ── "/" focuses search from anywhere ─────────────────── */
  document.addEventListener('keydown', function (e) {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    var q = document.getElementById('q');
    e.preventDefault();
    if (q) { q.focus(); q.select(); }
    else { location.href = pre + 'search.html'; }
  });

  /* ── Offline support ──────────────────────────────────── */
  if ('serviceWorker' in navigator &&
      (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register(pre + 'sw.js').catch(function () {});
  }

  /* ── Auto-load companion scripts ─────────────────────── */
  var companions = ['breadcrumbs.js', 'footer.js', 'ui-delegates.js'];
  if (/\/ciphers\//.test(path)) {
    companions.push('artifact-cards-data.min.js', 'artifact-cards.js');
  }

  companions.forEach(function(f){
    var s = document.createElement('script');
    s.src = pre + 'js/' + f;
    s.defer = true;
    document.body.appendChild(s);
  });
})();

/* ── Scroll-reveal entrance animations (Phase 2C) ──────── */
(function () {
  if (typeof IntersectionObserver === 'undefined') return;
  var targets = document.querySelectorAll('.reveal');
  if (!targets.length) return;
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  targets.forEach(function (el) { observer.observe(el); });
})();

