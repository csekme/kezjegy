/* Kézjegy – az oldal apró interakciói. Nincs követés, nincs külső kérés. */
(function () {
  'use strict';

  var root = document.documentElement;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var announcer = $('#announcer');
  function announce(msg) {
    if (!announcer) return;
    announcer.textContent = '';
    setTimeout(function () { announcer.textContent = msg; }, 30);
  }

  /* ---------- Téma ---------- */
  var THEME_KEY = 'kezjegy-theme';
  var mq = window.matchMedia('(prefers-color-scheme: dark)');
  var themeChoice = root.getAttribute('data-theme') || 'system';
  var themeMeta = $('meta[name="theme-color"]');

  function applyTheme(choice) {
    var dark = choice === 'dark' || (choice === 'system' && mq.matches);
    root.setAttribute('data-theme', choice);
    root.setAttribute('data-mode', dark ? 'dark' : 'light');
    if (themeMeta) themeMeta.setAttribute('content', dark ? '#0b0b0d' : '#f4f4f5');
    if (themeToggle) {
      var label = 'Megjelenés: ' + THEME_LABELS[choice];
      themeToggle.setAttribute('aria-label', label);
      themeToggle.title = label;
    }
  }
  var THEME_ORDER = ['system', 'light', 'dark'];
  var THEME_LABELS = { system: 'rendszer szerint', light: 'világos', dark: 'sötét' };
  var themeToggle = $('[data-theme-toggle]');
  if (THEME_ORDER.indexOf(themeChoice) === -1) themeChoice = 'system';
  applyTheme(themeChoice);
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      themeChoice = THEME_ORDER[(THEME_ORDER.indexOf(themeChoice) + 1) % THEME_ORDER.length];
      try { localStorage.setItem(THEME_KEY, themeChoice); } catch (e) {}
      applyTheme(themeChoice);
      announce(THEME_LABELS[themeChoice].charAt(0).toUpperCase() + THEME_LABELS[themeChoice].slice(1) + ' megjelenés');
    });
  }
  var onSchemeChange = function () { if (themeChoice === 'system') applyTheme('system'); };
  if (mq.addEventListener) mq.addEventListener('change', onSchemeChange);
  else if (mq.addListener) mq.addListener(onSchemeChange);

  /* ---------- Aláírás a fejrészben ---------- */
  var sigSvg = $('#hero-sig');
  var signing = $('#signing');
  var sigDraw = $('#sigDraw');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (sigSvg && reduceMotion && sigSvg.pauseAnimations) {
    // Mozgáscsökkentésnél azonnal a kész aláírást mutatjuk.
    sigSvg.pauseAnimations();
    sigSvg.setCurrentTime(30);
  }
  var replayBtn = $('[data-replay-sig]');
  if (replayBtn && signing && sigDraw && sigDraw.beginElement) {
    replayBtn.addEventListener('click', function () {
      signing.classList.remove('play');
      void signing.offsetWidth;
      signing.style.setProperty('--sig-offset', '0s');
      signing.classList.add('play');
      sigDraw.beginElement();
    });
  }

  /* ---------- Fejléc és navigáció ---------- */
  var header = $('.site-header');
  var navLinks = $$('.pillnav a');
  var sections = $$('[data-nav]');
  var ticking = false;

  function onScroll() {
    ticking = false;
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 40);
    var current = sections.length ? sections[0].getAttribute('data-nav') : '';
    var line = Math.min(220, window.innerHeight * 0.35);
    sections.forEach(function (s) {
      if (s.getBoundingClientRect().top < line) current = s.getAttribute('data-nav');
    });
    var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom && sections.length) current = sections[sections.length - 1].getAttribute('data-nav');
    navLinks.forEach(function (a) {
      a.setAttribute('aria-current', String(a.getAttribute('data-target') === current));
    });
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Fülek (útikalauz, sablonok) ---------- */
  $$('[role="tablist"]').forEach(function (list) {
    var tabs = $$('[role="tab"]', list);
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t, false); });
      t.addEventListener('keydown', function (e) {
        var j = null;
        if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') j = 0;
        else if (e.key === 'End') j = tabs.length - 1;
        if (j !== null) { e.preventDefault(); select(tabs[j], true); }
      });
    });
  });

  /* ---------- Repó- és oldalcím felismerése ---------- */
  // A GitHub Pages címéből (felhasznalo.github.io/repo) kitalálja a repót.
  // Saját domainnél add meg a <html data-repo="felhasznalo/repo"> attribútumot.
  function detectRepo() {
    var forced = (root.getAttribute('data-repo') || '').trim();
    if (/^[\w.-]+\/[\w.-]+$/.test(forced)) return 'https://github.com/' + forced;
    var m = location.hostname.match(/^([a-z0-9-]+)\.github\.io$/i);
    if (!m) return null;
    var first = location.pathname.split('/').filter(Boolean)[0];
    var name = first && first.indexOf('.') === -1 ? first : m[1] + '.github.io';
    return 'https://github.com/' + m[1] + '/' + name;
  }
  var repo = detectRepo();
  $$('[data-gh]').forEach(function (a) {
    var path = a.getAttribute('data-gh');
    if (repo) {
      a.href = repo + (path ? '/' + path : '');
      a.target = '_blank';
      a.rel = 'noopener';
    } else {
      a.classList.add('is-pending');
      a.setAttribute('aria-disabled', 'true');
      a.title = 'A link a GitHub Pages-es közzététel után magától kitöltődik.';
      a.addEventListener('click', function (e) { e.preventDefault(); });
    }
  });

  var site = new URL('./', location.href).href.replace(/\/$/, '');
  function fillSite(el) { el.textContent = el.getAttribute('data-site').split('{SITE}').join(site); }
  $$('[data-site]').forEach(fillSite);

  /* ---------- Másolás ---------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    ta.remove();
    return ok;
  }
  // A képet PNG-ként teszi a vágólapra (Slack, Google Docs, e-mail). Csak HTTPS-en vagy localhoston működik.
  function copyImage(url) {
    if (!(window.isSecureContext && navigator.clipboard && navigator.clipboard.write && window.ClipboardItem)) return Promise.resolve(false);
    var png = fetch(url).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.blob();
    }).then(function (b) { return b.type === 'image/png' ? b : new Blob([b], { type: 'image/png' }); });
    return navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]).then(function () { return true; }, function () { return false; });
  }
  function copyFeedback(btn, ok, failMsg) {
    var label = btn.getAttribute('data-label') || 'Másolás';
    var txt = $('.btn-text', btn);
    if (ok) {
      btn.classList.add('copied');
      btn.setAttribute('aria-label', 'Másolva');
      if (txt) txt.textContent = 'Másolva';
      announce('Vágólapra másolva');
    } else {
      announce(failMsg);
    }
    clearTimeout(btn._t);
    btn._t = setTimeout(function () {
      btn.classList.remove('copied');
      btn.setAttribute('aria-label', label);
      if (txt) txt.textContent = label;
    }, 1600);
  }
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-copy]');
    if (btn) {
      var src = document.querySelector(btn.getAttribute('data-copy'));
      if (!src) return;
      copyText((src.innerText || src.textContent).trim()).then(function (ok) {
        copyFeedback(btn, ok, 'A másolás nem sikerült, jelöld ki kézzel.');
      });
      return;
    }
    var imgBtn = e.target.closest('[data-copy-image]');
    if (imgBtn) {
      var link = document.querySelector(imgBtn.getAttribute('data-copy-image'));
      if (!link) return;
      copyImage(link.href).then(function (ok) {
        copyFeedback(imgBtn, ok, 'A kép másolása itt nem működik. Töltsd le PNG-ben.');
      });
    }
  });

  /* ---------- Jelvényválasztó ---------- */
  var badgeImg = $('#badge-img');
  if (badgeImg) {
    var badge = { layout: 'kicsi', style: 'sotet' };
    var updateBadge = function () {
      var base = 'badges/kezjegy-' + badge.layout + '-' + badge.style;
      var size = $('[data-badge-layout="' + badge.layout + '"]');
      badgeImg.src = base + '.svg';
      badgeImg.width = +size.getAttribute('data-w');
      badgeImg.height = +size.getAttribute('data-h');
      $('#badge-svg').href = base + '.svg';
      $('#badge-png').href = base + '.png';
      var md = $('#badge-md');
      md.setAttribute('data-site', '[![Kézjegy: ember nézte át]({SITE}/' + base + '.svg)]({SITE})');
      fillSite(md);
    };
    // Rádiógomb-csoport: kattintás vagy nyilak, mindig egy kijelölt elem
    $$('.badge-picker [role="radiogroup"]').forEach(function (group) {
      var radios = $$('[role="radio"]', group);
      var pick = function (r, focus) {
        radios.forEach(function (x) {
          var on = x === r;
          x.setAttribute('aria-checked', String(on));
          x.tabIndex = on ? 0 : -1;
        });
        if (focus) r.focus();
        if (r.hasAttribute('data-badge-layout')) badge.layout = r.getAttribute('data-badge-layout');
        else badge.style = r.getAttribute('data-badge-style');
        updateBadge();
      };
      radios.forEach(function (r, i) {
        r.addEventListener('click', function () { pick(r, false); });
        r.addEventListener('keydown', function (e) {
          var step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
          if (!step) return;
          e.preventDefault();
          pick(radios[(i + step + radios.length) % radios.length], true);
        });
      });
    });
  }

  /* ---------- Figyelem-mérleg ---------- */
  var calc = $('#merleg');
  if (calc) {
    var fmt = new Intl.NumberFormat('hu-HU', { maximumFractionDigits: 1 });
    var out = function (name) { return $('[data-out="' + name + '"]', calc); };
    var state = {};

    var duration = function (min) {
      if (min >= 60) return fmt.format(min / 60) + ' óra';
      return fmt.format(min) + ' perc';
    };

    var clamp = function (input, v) {
      var lo = Number(input.min), hi = Number(input.max);
      if (isNaN(v)) v = lo;
      return Math.min(hi, Math.max(lo, v));
    };

    var update = function () {
      var mine = state.mine, readers = state.readers, read = state.read;
      var total = readers * read;
      var max = Math.max(mine, read, 1);
      out('bar-mine').style.width = (mine / max * 100) + '%';
      out('bar-read').style.width = (read / max * 100) + '%';
      out('val-mine').textContent = duration(mine);
      out('val-read').textContent = duration(read);
      out('mine-label').textContent = duration(mine);
      out('readers-label').textContent = fmt.format(readers) + ' fő';
      out('read-label').textContent = duration(read);

      var cls, tag, msg;
      if (mine >= read) {
        cls = 'v-good'; tag = 'Egyensúly';
        msg = 'Legalább annyit tettél bele, mint amennyit egy olvasótól kérsz. Így kell.';
      } else if (mine * 3 >= read) {
        cls = 'v-warn'; tag = 'Billeg';
        msg = 'Egy olvasó többet dolgozik vele, mint te. Biztos, hogy megéri nekik?';
      } else {
        cls = 'v-bad'; tag = 'Felelőtlen';
        msg = 'Te spóroltál, ők fizetnek. Rövidítsd le, vagy tegyél bele több munkát.';
      }
      var vtag = out('vtag');
      vtag.className = 'vtag ' + cls;
      vtag.textContent = tag;
      out('vmsg').textContent = msg;
      out('total').textContent = duration(total);
      out('hint').textContent = (readers > 1 && total >= mine * 10)
        ? ' Ennyi közös figyelemért megér még öt perc csiszolás.'
        : '';
    };

    $$('[data-field]', calc).forEach(function (input) {
      var key = input.getAttribute('data-field');
      state[key] = Number(input.value);
      input.addEventListener('input', function () {
        var raw = Number(input.value);
        if (input.type === 'number' && input.value === '') return;
        var v = clamp(input, raw);
        state[key] = v;
        $$('[data-field="' + key + '"]', calc).forEach(function (other) {
          if (other !== input) other.value = v;
        });
        update();
      });
      input.addEventListener('change', function () {
        var v = clamp(input, Number(input.value));
        input.value = v;
        state[key] = v;
        update();
      });
    });
    update();
  }

  /* ---------- Küldés előtti ellenőrzőlista ---------- */
  var list = $('#ellenorzo');
  if (list) {
    var boxes = $$('input[type="checkbox"]', list);
    var bar = $('[data-out="progress"]', list);
    var count = $('[data-out="count"]', list);
    var verdict = $('[data-out="check-verdict"]', list);
    var updateChecks = function () {
      var n = boxes.filter(function (b) { return b.checked; }).length;
      var all = boxes.length;
      bar.style.width = (n / all * 100) + '%';
      count.textContent = n + '/' + all;
      if (n === all) verdict.textContent = 'Mehet, a kézjegyeddel. ✍️';
      else if (n >= all - 2) verdict.textContent = 'Közel jársz. Mi hiányzik még?';
      else if (n === 0) verdict.textContent = 'Kezdd az elsővel: olvasd el az egészet.';
      else verdict.textContent = 'Így még felelőtlen. Adj neki tíz percet.';
    };
    boxes.forEach(function (b) { b.addEventListener('change', updateChecks); });
    var reset = $('[data-reset-checks]', list);
    if (reset) reset.addEventListener('click', function () {
      boxes.forEach(function (b) { b.checked = false; });
      updateChecks();
    });
    updateChecks();
  }

  /* ---------- Ügynökszabályok betöltése ---------- */
  var rules = $('#rules');
  if (rules) {
    var loaded = false;
    var load = function () {
      if (!rules.open || loaded) return;
      loaded = true;
      var pre = $('pre', rules);
      fetch('agents/KEZJEGY.md', { cache: 'no-cache' })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
        .then(function (t) { pre.textContent = t.trim(); })
        .catch(function () {
          loaded = false;
          pre.textContent = 'Nem sikerült betölteni. A fájl itt van: agents/KEZJEGY.md';
        });
    };
    rules.addEventListener('toggle', load);
    var opener = $('[data-open-rules]');
    if (opener) opener.addEventListener('click', function (e) {
      e.preventDefault();
      rules.open = true;
      load();
      rules.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  /* ---------- Beúszó elemek ---------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    root.classList.add('js-ready');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    reveals.forEach(function (el) { io.observe(el); });

    // A jelenet animációja csak akkor indul, amikor a rajz nagyrészt látszik.
    var playIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-playing'); playIo.unobserve(en.target); }
      });
    }, { threshold: 0.5 });
    $$('[data-play]').forEach(function (el) { playIo.observe(el); });

    // „Újabb adag”: a jelenet animációját elölről indítja.
    var pileBtn = $('[data-replay-pile]');
    var pileScene = $('.scene[data-play]');
    if (pileBtn && pileScene) {
      pileBtn.addEventListener('click', function () {
        pileScene.classList.remove('is-playing');
        void pileScene.offsetWidth;
        pileScene.classList.add('is-playing');
      });
    }
  }
})();
