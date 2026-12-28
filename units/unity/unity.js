/* Shared by the Unity unit pages: saves notes in this browser, runs practice
   questions, and sends progress checks and quizzes to Ms. Meyer's sheet.
   Answers are scored by the sheet's script, so no answer key is kept here. */
(function () {
  var RESULTS_URL = 'https://script.google.com/macros/s/AKfycbzx9ZdsABfiNvhx9mfeXEjeaTXGtTjUJ6L7i3PevSlrpUsuKjjwxMG_mizKpY_hXT7S/exec'; // Apps Script web app URL, ending in /exec
  var KEY = 'unity:' + location.pathname.split('/').pop() + ':';
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function all(sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); }
  function grow(el) { if (el.tagName === 'TEXTAREA') { el.style.height = 'auto'; el.style.height = Math.max(64, el.scrollHeight + 2) + 'px'; } }

  // Notes
  var fields = all('[data-save]');
  fields.forEach(function (el) {
    var v = get(KEY + el.id), box = el.type === 'checkbox';
    if (v !== null) { if (box) el.checked = v === '1'; else el.value = v; }
    grow(el);
    el.addEventListener('input', function () { set(KEY + el.id, box ? (el.checked ? '1' : '0') : el.value); grow(el); });
  });
  var name = document.querySelector('[data-name]');
  if (name) {
    name.value = get('unity:name') || '';
    name.addEventListener('input', function () { set('unity:name', name.value); });
  }
  var print = document.getElementById('print');
  if (print) print.addEventListener('click', function () { window.print(); });
  var clear = document.getElementById('clear'), armed = null;
  if (clear) clear.addEventListener('click', function () {
    if (!armed) {
      clear.textContent = 'Click again to erase everything';
      armed = setTimeout(function () { armed = null; clear.textContent = 'Clear my answers'; }, 4000);
      return;
    }
    clearTimeout(armed); armed = null;
    fields.forEach(function (el) {
      try { localStorage.removeItem(KEY + el.id); } catch (e) {}
      if (el.type === 'checkbox') el.checked = false; else el.value = '';
      grow(el);
    });
    try { localStorage.removeItem('unity:name'); } catch (e) {}
    if (name) name.value = '';
    clear.textContent = 'Cleared';
    setTimeout(function () { clear.textContent = 'Clear my answers'; }, 1600);
  });

  function say(el, text, kind) { el.textContent = text; el.className = 'status ' + (kind || ''); }

  // Extra practice: instant feedback, nothing is sent
  all('.prac').forEach(function (f) {
    var status = f.querySelector('.status'), why = f.querySelector('.why');
    all('button', f).forEach(function (b) {
      b.addEventListener('click', function () {
        all('button', f).forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
        if (b.dataset.v === f.dataset.answer) say(status, 'Yes. ' + why.textContent, 'good');
        else say(status, 'Not that one. Try again.', 'bad');
      });
    });
  });

  // Progress checks and quizzes
  all('form.check').forEach(function (form) {
    var status = form.querySelector('.status'), button = form.querySelector('[type=submit]'), id = null;
    form.addEventListener('input', function () { id = null; });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!name.value.trim()) { say(status, 'Type your name at the top of the page first.', 'bad'); name.focus(); return; }
      var answers = [], missing = [];
      all('[data-q]', form).forEach(function (q) {
        var p = q.querySelector('input:checked');
        if (p) answers.push(p.value); else missing.push(q.dataset.q);
      });
      if (missing.length) { say(status, 'Still to answer: question ' + missing.join(', ') + '.', 'bad'); return; }
      var conf = form.querySelector('[data-conf]'), c = conf && conf.querySelector('input:checked');
      if (conf && !c) { say(status, 'Choose how sure you feel, then send it.', 'bad'); return; }
      var text = form.querySelector('[data-text]');
      if (text.hasAttribute('data-required') && !text.value.trim()) { say(status, 'Write an answer to the last question.', 'bad'); text.focus(); return; }
      if (!RESULTS_URL) { say(status, "Sending isn't switched on yet. Tell Ms. Meyer.", 'bad'); return; }
      var boxes = form.dataset.done ? all('input[id^="' + form.dataset.done + '"]') : [];
      id = id || Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      var body = {
        id: id, name: name.value.trim(), check: form.dataset.check, answers: answers,
        confidence: c ? c.value : '', text: text.value.trim(),
        done: boxes.length ? boxes.filter(function (b) { return b.checked; }).length + ' of ' + boxes.length : ''
      };
      button.disabled = true;
      say(status, 'Sending...');
      fetch(RESULTS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) })
        .then(function (r) { return r.json(); })
        .then(function (r) {
          if (!r.ok) throw new Error(r.error);
          var msg = 'Sent. You got ' + r.score + ' of ' + r.total + '.';
          if (r.review && r.review.length) msg += ' Review: ' + r.review.join(', ') + '.';
          say(status, msg, 'good');
        })
        .catch(function () { say(status, "That didn't go through. Your answers are still here, so try again. If it keeps happening, tell Ms. Meyer.", 'bad'); })
        .then(function () { button.disabled = false; });
    });
  });
})();
