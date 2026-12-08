(function () {
  const KEY = 'theme';
  const root = document.documentElement;
  let observer = null;

  /* ---------- التخزين ---------- */
  function getSaved() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function save(theme) {
    try { localStorage.setItem(KEY, theme); } catch (e) { /* التخزين مش متاح */ }
  }
  function systemPrefersDark() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  /* ---------- أدوات الألوان ---------- */
  // بيحسب درجة السطوع من "rgb(r, g, b)" أو "rgba(r, g, b, a)"
  function brightness(color) {
    const m = color && color.match(/[\d.]+/g);
    if (!m || m.length < 3) return null;
    const alpha = m.length > 3 ? parseFloat(m[3]) : 1;
    if (alpha === 0) return null; // شفاف
    return 0.299 * parseFloat(m[0]) + 0.587 * parseFloat(m[1]) + 0.114 * parseFloat(m[2]);
  }

  function cssVar(name, fallback) {
    return getComputedStyle(root).getPropertyValue(name).trim() || fallback;
  }

  // العناصر دي ما بنلمسهاش (الأزرار والنافبار والهيرو) + أي عنصر فيه class "no-dark"
  function isExcluded(el) {
    return el.closest('.btn, .navbar, nav, .hero, #themeToggle, .no-dark') !== null;
  }

  /* ---------- التعديل على العناصر ---------- */
  function darkenElement(el) {
    if (isExcluded(el)) return;
    const cs = getComputedStyle(el);

    // الخلفية الفاتحة تتحول لخلفية الكروت الداكنة
    const bg = brightness(cs.backgroundColor);
    if (bg !== null && bg > 170 && !el.hasAttribute('data-rh-bg-set')) {
      el.setAttribute('data-rh-orig-bg', el.style.backgroundColor);
      el.style.setProperty('background-color', cssVar('--rh-card', '#1a2622'), 'important');
      el.setAttribute('data-rh-bg-set', '1');
    }

    // النص الغامق يتحول لنص فاتح (بس لو العنصر نفسه فيه كلام مش مجرد حاوية)
    const hasOwnText = Array.from(el.childNodes).some(
      n => n.nodeType === 3 && n.textContent.trim() !== ''
    );
    const txt = brightness(cs.color);
    if (hasOwnText && txt !== null && txt < 130 && !el.hasAttribute('data-rh-color-set')) {
      el.setAttribute('data-rh-orig-color', el.style.color);
      el.style.setProperty('color', cssVar('--rh-text', '#d6d1c6'), 'important');
      el.setAttribute('data-rh-color-set', '1');
    }
  }

  function restoreElement(el) {
    if (el.hasAttribute('data-rh-bg-set')) {
      el.style.removeProperty('background-color');
      const orig = el.getAttribute('data-rh-orig-bg');
      if (orig) el.style.backgroundColor = orig;
      el.removeAttribute('data-rh-bg-set');
      el.removeAttribute('data-rh-orig-bg');
    }
    if (el.hasAttribute('data-rh-color-set')) {
      el.style.removeProperty('color');
      const orig = el.getAttribute('data-rh-orig-color');
      if (orig) el.style.color = orig;
      el.removeAttribute('data-rh-color-set');
      el.removeAttribute('data-rh-orig-color');
    }
  }

  function processTree(node) {
    if (!node || node.nodeType !== 1) return;
    darkenElement(node);
    node.querySelectorAll('*').forEach(darkenElement);
  }

  function restoreAll() {
    document.querySelectorAll('[data-rh-bg-set], [data-rh-color-set]').forEach(restoreElement);
  }

  // لو اتضاف عنصر جديد للصفحة (زي فورم Sign Up بيتعرض بعد زرار) يتعالج تلقائياً
  function watchForNewElements() {
    if (observer || !document.body) return;
    observer = new MutationObserver(function (mutations) {
      if (root.getAttribute('data-theme') !== 'dark') return;
      mutations.forEach(m => m.addedNodes.forEach(processTree));
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  /* ---------- الزرار ---------- */
  function updateButton(theme) {
    const btn = document.getElementById('themeToggle');
    if (!btn) return;
    const isDark = theme === 'dark';
    const icon = btn.querySelector('i');
    if (icon) icon.className = isDark ? 'bi bi-sun' : 'bi bi-moon-stars';
    btn.classList.toggle('is-dark', isDark);
    btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    btn.setAttribute('title', isDark ? 'Light mode' : 'Dark mode');
  }

  /* ---------- تطبيق الثيم ---------- */
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-bs-theme', theme);
    updateButton(theme);

    if (!document.body) return; 
    if (theme === 'dark') {
      processTree(document.body);
      watchForNewElements();
    } else {
      restoreAll();
    }
  }

  
  applyTheme(getSaved() || (systemPrefersDark() ? 'dark' : 'light'));

  document.addEventListener('DOMContentLoaded', function () {
    applyTheme(root.getAttribute('data-theme'));

    const btn = document.getElementById('themeToggle');
    if (btn) {
      btn.addEventListener('click', function () {
        const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        save(next);
      });
    }
  });
})();