// Iris Estetica e Bellezza — bozza Mockly. Vanilla JS, nessuna dipendenza.
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wide = window.matchMedia('(min-width: 56rem)');
  var root = document.documentElement;

  // 1. Giorno di oggi negli orari (fuso di Roma)
  var map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  var wd = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'Europe/Rome' }).format(new Date());
  var today = document.querySelector('.orari tr[data-day="' + map[wd] + '"]');
  if (today) {
    today.classList.add('oggi');
    var th = today.querySelector('th');
    th.setAttribute('aria-label', th.textContent + ', oggi');
  }

  // 2. Titoli che salgono da una maschera, scaglionati per gruppo
  var masks = [].slice.call(document.querySelectorAll('.mask'));
  var addr = document.querySelector('.indirizzo');
  if (!('IntersectionObserver' in window) || reduce) {
    masks.forEach(function (m) { m.classList.add('is-in'); });
    if (addr) addr.classList.add('is-in');
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -6% 0px' });
    masks.forEach(function (m) {
      var sib = [].filter.call(m.parentNode.children, function (c) { return c.classList.contains('mask'); });
      m.style.setProperty('--d', sib.indexOf(m));
      io.observe(m);
    });
    if (addr) io.observe(addr);
  }

  // 3. Sommario: un trattamento aperto alla volta; su desktop il disegno va nella pagina fissa
  var entries = [].slice.call(document.querySelectorAll('.entry'));
  var art = document.querySelector('.cover__art');
  entries.forEach(function (en) {
    var g = en.querySelector('.g');
    if (g && art) {
      var c = g.cloneNode(true);
      c.classList.add('g--panel');
      c.setAttribute('data-for', en.getAttribute('data-glyph'));
      art.appendChild(c);
    }
    en.querySelector('.entry__btn').addEventListener('click', function () {
      var willOpen = !en.classList.contains('is-open');
      entries.forEach(function (e) {
        e.classList.remove('is-open');
        e.querySelector('.entry__btn').setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        en.classList.add('is-open');
        this.setAttribute('aria-expanded', 'true');
      }
      syncPanel();
      keepInView(en);
    });
  });
  function syncPanel() {
    if (!art) return;
    var open = entries.filter(function (e) { return e.classList.contains('is-open'); })[0];
    art.classList.toggle('is-on', !!open);
    [].forEach.call(art.querySelectorAll('.g--panel'), function (g) {
      g.classList.toggle('is-live', !!open && g.getAttribute('data-for') === open.getAttribute('data-glyph'));
    });
  }
  // La riga aperta non deve finire sotto la testata quando le altre si chiudono
  function keepInView(en) {
    requestAnimationFrame(function () {
      var bar = document.querySelector('.bar').offsetHeight;
      var top = en.getBoundingClientRect().top;
      if (top < bar + 8 || top > window.innerHeight * 0.7) {
        window.scrollTo({ top: window.scrollY + top - bar - 12, behavior: reduce ? 'auto' : 'smooth' });
      }
    });
  }

  // 4. Animazione guidata dallo scroll: --t (0→1) muove le lettere e fa girare l'anello
  if (!reduce) {
    var cover = document.querySelector('.cover');
    var ticking = false;
    var update = function () {
      var y = window.scrollY, t;
      if (wide.matches) {
        t = y / Math.max(root.scrollHeight - window.innerHeight, 1);
      } else {
        t = y / Math.max(cover.offsetHeight, 1);
      }
      cover.style.setProperty('--t', Math.min(Math.max(t, 0), 1).toFixed(4));
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }
})();
