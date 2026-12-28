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
    if (name) { name.value = ''; name.dispatchEvent(new Event('change')); }
    clear.textContent = 'Cleared';
    setTimeout(function () { clear.textContent = 'Clear my answers'; }, 1600);
  });

  function say(el, text, kind) { el.textContent = text; el.className = 'status ' + (kind || ''); }

  // Daily checkmarks. Kept in this browser under the student's name, so a shared
  // laptop keeps each student's marks apart, and sent to the sheet as they change.
  var TOTAL = 60, STARTS = [1, 8, 18, 25, 43, 53], dayBoxes = all('[data-day-box]'), dayStatus = document.getElementById('day-status'), dayTimer = null;
  function who() { return name ? name.value.replace(/\s+/g, ' ').trim() : ''; }
  function dayKey(n) { return 'unity:days:' + n.toLowerCase(); }
  function sendKey(n) { return 'unity:days-to-send:' + n.toLowerCase(); }
  function doneDays(n) {
    return (get(dayKey(n)) || '').split(',').map(Number).filter(function (d) { return d > 0; });
  }
  function nextDay(list) { for (var d = 1; d <= TOTAL; d++) if (list.indexOf(d) < 0) return d; return 0; }
  function range(el, attr) { return el.getAttribute(attr).split('-').map(Number); }
  function inside(list, r) { return list.filter(function (d) { return d >= r[0] && d <= r[1]; }); }
  function showDays() {
    var list = doneDays(who()), next = nextDay(list), next_ = null;
    dayBoxes.forEach(function (b) {
      var d = +b.dataset.dayBox, row = b.closest('tr');
      b.checked = list.indexOf(d) >= 0;
      row.className = b.checked ? 'done' : d === next ? 'next' : '';
    });
    all('[data-days]').forEach(function (el) {
      var r = range(el, 'data-days'), n = inside(list, r).length, size = r[1] - r[0] + 1;
      if (next >= r[0] && next <= r[1]) next_ = el.dataset.href;
      el.textContent = n === size ? '\u2713 Done' : n + ' of ' + size;
      el.classList.toggle('good-text', n === size);
    });
    all('[data-where]').forEach(function (el) {
      var r = range(el, 'data-where'), n = inside(list, r).length, size = r[1] - r[0] + 1;
      el.textContent = n + ' of ' + size + ' days done' + (r[0] === 1 && r[1] === TOTAL ? '. ' : ' in this lesson. ');
      if (!next) el.textContent += 'You finished every day!';
      else if (next_) {
        var a = document.createElement('a');
        a.href = next_ + '#schedule'; a.textContent = 'Next: day ' + next;
        el.appendChild(a);
      } else el.textContent += 'Next: day ' + next + (next < r[0] ? ', in an earlier lesson.' : next > r[1] ? ', in a later lesson.' : '.');
    });
    var bar = document.getElementById('bar');
    if (bar) bar.value = list.length;
  }
  function dayBody(n) {
    var list = doneDays(n), next = nextDay(list);
    return JSON.stringify({
      id: get(sendKey(n)), name: n, check: 'DAYS', answers: ['a'], confidence: '', done: list.length + ' of ' + TOTAL,
      text: (next ? 'Next: Day ' + next + ', Lesson ' + STARTS.filter(function (x) { return x <= next; }).length : 'All days done') + '. Days done: ' + (list.join(', ') || 'none')
    });
  }
  function sendDays() {
    var n = who(), id = n && get(sendKey(n));
    clearTimeout(dayTimer); dayTimer = null;
    if (!id || !RESULTS_URL) return;
    fetch(RESULTS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: dayBody(n) })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        if (!r.ok) throw new Error(r.error);
        if (get(sendKey(n)) === id) { try { localStorage.removeItem(sendKey(n)); } catch (e) {} }
        if (dayStatus && !dayTimer) say(dayStatus, 'Saved, and sent to Ms. Meyer.', 'good');
      })
      .catch(function () {
        if (dayStatus) say(dayStatus, "Saved on this laptop, but it hasn't reached Ms. Meyer yet. It will try again when you open a Unity page.", 'bad');
      });
  }
  function queueDays(n) {
    set(sendKey(n), Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
    clearTimeout(dayTimer);
    dayTimer = setTimeout(sendDays, 2500);
  }
  dayBoxes.forEach(function (b) {
    b.addEventListener('change', function () {
      var n = who(), d = +b.dataset.dayBox, list = doneDays(n).filter(function (x) { return x !== d; });
      if (b.checked) list.push(d);
      set(dayKey(n), list.sort(function (x, y) { return x - y; }).join(','));
      showDays();
      if (n) { say(dayStatus, 'Saving...'); queueDays(n); }
      else say(dayStatus, 'Type your name at the top of the page, so Ms. Meyer can see your checkmarks.', 'bad');
    });
  });
  if (name && (dayBoxes.length || document.querySelector('[data-days]'))) {
    name.addEventListener('change', function () {
      var n = who(), loose = doneDays('');
      if (n && loose.length) { // checked before typing a name
        var list = doneDays(n);
        loose.forEach(function (d) { if (list.indexOf(d) < 0) list.push(d); });
        set(dayKey(n), list.sort(function (x, y) { return x - y; }).join(','));
        try { localStorage.removeItem(dayKey('')); } catch (e) {}
        queueDays(n);
      }
      if (dayStatus) say(dayStatus, '');
      showDays();
    });
    window.addEventListener('pageshow', showDays);
    window.addEventListener('pagehide', function () { // leaving before the timer runs
      if (dayTimer && who() && navigator.sendBeacon) navigator.sendBeacon(RESULTS_URL, dayBody(who()));
    });
    showDays();
    sendDays();
  }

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
