/* Injected into every course content page. When the page is shown inside the
   site shell it reports its height (so the shell can size the frame) and makes
   links open in the right place. Does nothing when the page is opened directly. */
(function () {
  if (window.self === window.top) return;

  var style = document.createElement('style');
  style.textContent = 'iframe,img,video{max-width:100%}';
  document.head.appendChild(style);

  function height() {
    var b = document.body;
    if (!b) return 0;
    return Math.ceil(Math.max(b.scrollHeight, b.offsetHeight)) + 32;
  }
  var last = 0;
  function post() {
    var h = height();
    if (h && Math.abs(h - last) > 2) {
      last = h;
      window.parent.postMessage({ econ1101: 'height', h: h }, '*');
    }
  }
  window.addEventListener('load', post);
  window.addEventListener('resize', post);
  document.addEventListener('DOMContentLoaded', function () {
    post();
    if (window.ResizeObserver) new ResizeObserver(post).observe(document.body);
    var n = 0, t = setInterval(function () { post(); if (++n > 20) clearInterval(t); }, 500);
  });

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#' || /^javascript:/i.test(href)) return;
    if (/(^|\/)course\/[^\/]+\.html/.test(href) || /(^|\/)(guide|download|index)\.html/.test(href)) {
      a.target = '_top';
    } else if (!a.target) {
      a.target = '_blank';
      a.rel = 'noopener';
    }
  }, true);
})();
