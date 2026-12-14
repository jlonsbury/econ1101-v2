/* Site shell: table of contents, progress marks, frame sizing. */
(function () {
  var doc = document.documentElement;
  var root = doc.getAttribute('data-root') || '';
  var pageId = doc.getAttribute('data-page') || '';
  var isApp = doc.getAttribute('data-mode') === 'app';
  var KEY = 'econ1101-visited';

  function store() {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; }
  }
  function save(v) {
    try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {}
  }
  var visited = store();
  if (pageId && doc.getAttribute('data-track') === '1') {
    visited[pageId] = 1;
    save(visited);
  }

  /* ---- sidebar open / closed ---- */
  var wide = window.matchMedia('(min-width: 1000px)');
  function setNav(open) {
    doc.classList.toggle('nav-open', open);
    var b = document.getElementById('nav-toggle');
    if (b) b.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  setNav(wide.matches && !isApp);
  var toggle = document.getElementById('nav-toggle');
  if (toggle) toggle.addEventListener('click', function () {
    setNav(!doc.classList.contains('nav-open'));
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !wide.matches) setNav(false);
  });
  var scrim = document.getElementById('scrim');
  if (scrim) scrim.addEventListener('click', function () { setNav(false); });

  /* ---- build the table of contents ---- */
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function contains(node, id) {
    if (node.i === id) return true;
    return (node.c || []).some(function (c) { return contains(c, id); });
  }
  function leafLink(n) {
    var cur = n.i === pageId;
    var done = visited[n.i] ? ' done' : '';
    return '<a class="toc-link' + (cur ? ' current' : '') + done + '" href="' + root + esc(n.u) + '"' +
      (cur ? ' aria-current="page"' : '') + '>' +
      '<span class="toc-mark" aria-hidden="true"></span><span>' + esc(n.t) + '</span>' +
      (visited[n.i] && !cur ? '<span class="sr-only"> (visited)</span>' : '') + '</a>';
  }
  function render(nodes, depth) {
    var out = '<ul class="toc-list d' + depth + '">';
    nodes.forEach(function (n) {
      var kids = n.c && n.c.length;
      out += '<li>';
      if (kids && depth === 0) {
        var open = contains(n, pageId);
        out += '<details' + (open ? ' open' : '') + '><summary>' + esc(n.t) + '</summary>';
        if (n.u) out += leafLink({ i: n.i, u: n.u, t: 'Overview' });
        out += render(n.c, depth + 1) + '</details>';
      } else if (kids) {
        out += n.u ? leafLink(n) : '<span class="toc-group">' + esc(n.t) + '</span>';
        out += render(n.c, depth + 1);
      } else if (n.u) {
        out += leafLink(n);
      }
      out += '</li>';
    });
    return out + '</ul>';
  }
  var toc = document.getElementById('toc');
  if (toc && window.COURSE_NAV) {
    toc.innerHTML = render(window.COURSE_NAV, 0);
    var cur = toc.querySelector('.current');
    if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'center' });
  }

  /* ---- progress marks on overview lists and the home page ---- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-item]'), function (el) {
    if (visited[el.getAttribute('data-item')]) el.classList.add('done');
  });
  var reset = document.getElementById('reset-progress');
  if (reset) reset.addEventListener('click', function () {
    save({});
    location.reload();
  });

  /* ---- size the content frame to its page ---- */
  var frame = document.getElementById('content-frame');
  if (frame && !isApp) {
    window.addEventListener('message', function (e) {
      if (e.source !== frame.contentWindow) return;
      var d = e.data;
      if (d && d.econ1101 === 'height' && d.h > 0) frame.style.height = d.h + 'px';
    });
  }
})();

/* ---- v2: unit self-practice ---- */
(function () {
  var quiz = document.getElementById('quiz');
  if (!quiz) return;
  var qs = Array.prototype.slice.call(quiz.querySelectorAll('.q'));
  var result = document.getElementById('quiz-result');
  var scoreEl = document.getElementById('quiz-score');
  function tally() {
    var done = 0, right = 0;
    qs.forEach(function (q) {
      if (q.getAttribute('data-done')) { done++; if (q.getAttribute('data-done') === '1') right++; }
    });
    scoreEl.textContent = done === qs.length
      ? 'You answered ' + right + ' of ' + qs.length + ' correctly.' + (right === qs.length ? ' Excellent work.' : ' Review the lessons named in the feedback, then try again.')
      : 'Answered ' + done + ' of ' + qs.length + '. Correct so far: ' + right + '.';
    result.hidden = false;
  }
  qs.forEach(function (q) {
    var btn = q.querySelector('.check');
    var fb = q.querySelector('.feedback');
    var answer = q.getAttribute('data-answer');
    btn.addEventListener('click', function () {
      var picked = q.querySelector('input:checked');
      if (!picked) {
        fb.hidden = false; fb.className = 'feedback';
        fb.querySelector('.verdict').textContent = 'Choose an answer first.';
        fb.querySelector('.why').hidden = true;
        return;
      }
      var ok = picked.value === answer;
      Array.prototype.forEach.call(q.querySelectorAll('.opt'), function (o) {
        var inp = o.querySelector('input'), mark = o.querySelector('.mark');
        inp.disabled = true;
        if (inp.value === answer) { o.classList.add('right'); mark.textContent = 'Correct answer'; }
        else if (inp === picked) { o.classList.add('wrong'); mark.textContent = 'Your answer'; }
      });
      fb.hidden = false; fb.className = 'feedback ' + (ok ? 'ok' : 'no');
      fb.querySelector('.verdict').textContent = ok ? 'Correct.' : 'Not quite.';
      fb.querySelector('.why').hidden = false;
      btn.hidden = true;
      q.setAttribute('data-done', ok ? '1' : '0');
      tally();
    });
  });
  var again = document.getElementById('quiz-reset');
  if (again) again.addEventListener('click', function () {
    qs.forEach(function (q) {
      q.removeAttribute('data-done');
      Array.prototype.forEach.call(q.querySelectorAll('.opt'), function (o) {
        var inp = o.querySelector('input');
        inp.disabled = false; inp.checked = false;
        o.classList.remove('right', 'wrong'); o.querySelector('.mark').textContent = '';
      });
      q.querySelector('.feedback').hidden = true;
      q.querySelector('.check').hidden = false;
    });
    result.hidden = true;
    quiz.scrollIntoView();
  });
})();

/* ---- v2: portfolio checklist (kept in this browser only) ---- */
(function () {
  var boxes = Array.prototype.slice.call(document.querySelectorAll('input[data-pf]'));
  if (!boxes.length) return;
  var KEY = 'econ1101-portfolio';
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  var state = load();
  function paint() {
    var ids = {}, done = 0;
    boxes.forEach(function (b) {
      var id = b.getAttribute('data-pf');
      b.checked = !!state[id];
      if (!ids[id]) { ids[id] = 1; if (state[id]) done++; }
    });
    var total = +(document.body.getAttribute('data-pf-total') || Object.keys(ids).length);
    var all = 0; Object.keys(state).forEach(function (k) { if (state[k]) all++; });
    Array.prototype.forEach.call(document.querySelectorAll('.pf-progress'), function (el) {
      el.textContent = 'You have checked off ' + all + ' of ' + total + ' portfolio parts.';
    });
  }
  boxes.forEach(function (b) {
    b.addEventListener('change', function () {
      state = load();
      state[b.getAttribute('data-pf')] = b.checked ? 1 : 0;
      save(state); paint();
    });
  });
  var clear = document.getElementById('pf-clear');
  if (clear) clear.addEventListener('click', function () { state = {}; save(state); paint(); });
  paint();
})();
