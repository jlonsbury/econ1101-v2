/* Added to every FKV interactive lesson by the site builder.
   1. Opens the lesson menu by default on screens wide enough to show it
      (the same behavior as the Federal Reserve Education modules).
   2. Labels the position as "Lesson X of Y" instead of "Page X of Y". */
(function () {
  function openMenu() {
    var side = document.getElementById('course-sidebar');
    if (!side || window.innerWidth < 900) return;
    if (side.classList.contains('collapsed') && typeof toggleSidebar === 'function') {
      try { toggleSidebar(); } catch (e) {}
    }
    if (side.classList.contains('collapsed')) {
      side.classList.remove('collapsed');
      var b = document.getElementById('sidebar-toggle');
      if (b) b.setAttribute('aria-expanded', 'true');
    }
  }
  function relabel(el) {
    if (!el) return;
    var fix = function () {
      var t = el.textContent, n = t.replace(/^\s*Page\b/i, 'Lesson');
      if (n !== t) el.textContent = n;
      el.classList.add('econ-lesson-of');
    };
    fix();
    if (window.MutationObserver) new MutationObserver(fix).observe(el, { childList: true, characterData: true, subtree: true });
  }
  function init() {
    openMenu();
    relabel(document.getElementById('top-nav-counter') || document.getElementById('page-counter') || document.querySelector('.top-nav-label, .top-bar-counter'));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.addEventListener('load', openMenu);
})();
