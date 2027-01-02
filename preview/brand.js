/*! Cloudflare preview brand shell · wires day/night theme, menu drawer and full screen.
 *  Self-contained copy of the Cedwyn Estate reference chrome (guideline v0.1.0, as of 2027-01-01). */
(function () {
  var root = document.documentElement;
  var themeBtn = document.getElementById('themeBtn');
  var themeColor = document.getElementById('themeColor');

  function normalizeTheme(v) {
    if (v === 'day' || v === 'light') return 'light';
    if (v === 'night' || v === 'dark') return 'dark';
    return null;
  }
  function storedTheme() {
    try {
      var t = normalizeTheme(localStorage.getItem('ghf-theme'));
      if (t) return t;
      return normalizeTheme(localStorage.getItem('cedwyn-brand-theme'));
    } catch (e) { return null; }
  }
  function applyTheme(theme, save) {
    root.dataset.theme = theme;
    if (themeColor) themeColor.setAttribute('content', theme === 'light' ? '#f7f2e7' : '#0b0d12');
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', theme === 'light' ? 'Switch to night theme' : 'Switch to day theme');
      themeBtn.title = theme === 'light' ? 'Night' : 'Day';
    }
    if (save) {
      try { localStorage.setItem('ghf-theme', theme === 'light' ? 'day' : 'night'); } catch (e) {}
    }
  }

  var initial = storedTheme() || (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  applyTheme(initial, false);
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      applyTheme(root.dataset.theme === 'light' ? 'dark' : 'light', true);
    });
  }
  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: light)');
    var onMq = function (e) { if (!storedTheme()) applyTheme(e.matches ? 'light' : 'dark', false); };
    if (mq.addEventListener) mq.addEventListener('change', onMq);
    else if (mq.addListener) mq.addListener(onMq);
  }

  var menuBtn = document.getElementById('menuBtn');
  var drawer = document.getElementById('drawer');
  var drawerClose = document.getElementById('drawerClose');
  function setDrawer(open) {
    if (!drawer || !menuBtn) return;
    drawer.hidden = !open;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      var first = drawer.querySelector('a,button');
      if (first) first.focus();
    } else {
      menuBtn.focus();
    }
  }
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', function () { setDrawer(drawer.hidden); });
    if (drawerClose) drawerClose.addEventListener('click', function () { setDrawer(false); });
    drawer.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('a')) setDrawer(false);
    });
    document.addEventListener('click', function (e) {
      if (drawer.hidden) return;
      if (e.target && (drawer.contains(e.target) || (menuBtn && menuBtn.contains(e.target)))) return;
      setDrawer(false);
    });
  }

  var fsBtn = document.getElementById('fsBtn');
  if (fsBtn) {
    fsBtn.addEventListener('click', function () {
      var on = !document.fullscreenElement;
      try {
        if (on) {
          if (root.requestFullscreen) root.requestFullscreen();
        } else if (document.exitFullscreen) {
          document.exitFullscreen();
        }
      } catch (e) {}
    });
    document.addEventListener('fullscreenchange', function () {
      var on = !!document.fullscreenElement;
      fsBtn.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen');
      fsBtn.title = on ? 'Exit full screen' : 'Full screen';
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && drawer && !drawer.hidden) setDrawer(false);
  });
})();
