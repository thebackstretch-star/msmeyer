/* Builds each page from the lesson data. Every HTML file sets <body data-page="..." data-lesson="...">. */
{
const A = window.A, S = A.S, esc = A.esc;
const page = document.body.dataset.page, root = document.body.dataset.root || './';
const lessonURL = l => `${root}lessons/${l.slug}.html`;
const main = A.$('#main');

const unitNav = () => `<nav class="unitnav" aria-label="Unit tools"><a class="homelink" href="${root}../../cs-foundations.html">← CS Foundations</a><a class="unithome" href="${root}index.html">AI &amp; Machine Learning</a><a href="${root}lab.html">Model Lab</a><a href="${root}builder.html">App Builder</a><a href="${root}survey.html">Survey Builder</a><a href="${root}mastery.html">My Mastery</a><a href="${root}doodle-notes.pdf" target="_blank" rel="noopener">Doodle Notes</a></nav>`;
const who = () => { const st = A.student(); return `<div class="who"><label>Your name<input id="who-name" value="${esc(st.name)}" autocomplete="name"></label><label>Class period<input id="who-period" value="${esc(st.period)}" inputmode="numeric"></label></div>`; };
document.addEventListener('input', e => { if (e.target.id === 'who-name' || e.target.id === 'who-period') A.setStudent(A.$('#who-name').value, A.$('#who-period').value); });
const status = l => { const at = S.checks[l.id]; if (at?.length) return A.fmt(at[at.length - 1].lvl); const r = S.rubric[l.id]; if (r?.at) return A.fmt(r.lvl) + ' self'; return ''; };

/* ---------- Lesson page ---------- */
if (page === 'lesson') {
  const l = A.lesson(document.body.dataset.lesson); A.cur = l.id;
  const i = A.lessons.indexOf(l), prev = A.lessons[i - 1], next = A.lessons[i + 1];
  document.title = (l.n ? `Lesson ${l.n}: ` : '') + l.title + ' | AI & Machine Learning';
  const steps = l.steps.map((s, k) => ({ ...s, id: 'step-' + (k + 1) }));
  main.innerHTML = `
  <header class="hero band"><div class="wrap">
    ${unitNav()}
    <p class="day">${l.n ? 'Lesson ' + l.n : l.day || 'Start here'}${l.kind ? ` · ${l.kind}` : ''} · ${l.time}</p>
    <h1>${l.title}</h1>
    <p class="qotd"><span>Question of the day</span>${l.q}</p>
    ${l.targets.length ? `<div class="chips">${l.targets.map(t => `<span>${t} ${A.T(t).name}</span>`).join('')}</div>` : ''}
    ${who()}
  </div></header>
  <nav class="steplinks band scroll" aria-label="Lesson steps">${steps.map(s => `<a href="#${s.id}">${s.h}</a>`).join('')}${l.check ? '<a href="#check">Mastery check</a>' : ''}<a href="#submit">Submit</a></nav>
  ${steps.map((s, k) => `<section class="band step ${k % 2 ? 'alt' : ''}" id="${s.id}"><div class="wrap"><h2>${s.h}</h2><div class="body">${s.body || ''}</div></div></section>`).join('')}
  ${l.check ? `<section class="band ckband" id="check"><div class="wrap"><h2>Mastery check</h2><div class="ck"></div></div></section>` : ''}
  <section class="band alt" id="submit"><div class="wrap"><h2>Submit your lesson work</h2>
    ${l.teacherDemo ? `<div class="tool demo"><p><b>✋ Before you submit: show Ms. Meyer your app.</b> ${l.teacherDemo}</p><label class="radio"><input type="checkbox" id="showed-teacher" ${S.misc['demo-' + l.id] ? 'checked' : ''}> <span>I showed Ms. Meyer my app and she tested it.</span></label><div class="so-here"></div></div>` : ''}
    <p>Sends your written answers from this lesson to Ms. Meyer. ${l.check ? 'Mastery check scores send automatically when you finish a check.' : ''} You can submit again after you change your answers.</p>
    <button class="btn" id="send-work">Submit my lesson work</button> <span class="small" id="send-status"></span></div></section>
  <footer class="band pager"><div class="wrap">${prev ? `<a href="${lessonURL(prev)}">← ${prev.n ? 'Lesson ' + prev.n + ': ' : ''}${prev.title}</a>` : '<span></span>'}${next ? `<a href="${lessonURL(next)}">${next.n ? 'Lesson ' + next.n + ': ' : ''}${next.title} →</a>` : `<a href="${root}mastery.html">My Mastery →</a>`}</div></footer>`;
  // Answers in step text were built before the lesson id was known (key ".id"): give them this lesson's key, keeping any earlier answer to the same prompt.
  A.$$('[data-resp]', main).forEach(x => { const k = x.dataset.resp; if (!k.startsWith('.')) return; const nk = l.id + k, old = S.resp[k]; x.dataset.resp = nk; x.id = 'r-' + nk.replace(/[^a-z0-9]/gi, '-'); const lab = x.previousElementSibling; if (lab && lab.tagName === 'LABEL') lab.htmlFor = x.id;
    if (!S.resp[nk] && old && old.prompt === x.dataset.prompt && old.text) { S.resp[nk] = { ...old }; A.save(); } x.value = S.resp[nk]?.text || ''; });
  steps.forEach(s => { if (s.mount) try { s.mount(A.$('#' + s.id + ' .body')); } catch (e) { console.error(e); A.$('#' + s.id + ' .body').insertAdjacentHTML('beforeend', '<p class="warn">This activity could not load. Tell Ms. Meyer.</p>'); } });
  if (l.check) A.checkUI(A.$('.ck'), l);
  if (A.$('.so-here')) A.signoffUI(A.$('.so-here'), l.id, () => { const d = A.$('#showed-teacher'); if (d && !d.checked) { d.checked = true; S.misc['demo-' + l.id] = Date.now(); A.save(); } });
  const demo = A.$('#showed-teacher'); if (demo) demo.onchange = () => { S.misc['demo-' + l.id] = demo.checked ? Date.now() : 0; A.save(); };
  A.$('#send-work').onclick = () => {
    const st = A.student();
    if (!st.name) { A.$('#send-status').textContent = 'Type your name at the top first.'; A.$('#who-name').focus(); return; }
    const resp = Object.entries(S.resp).filter(([k, v]) => k.startsWith(l.id + '.') && v.text.trim());
    if (!resp.length) { A.$('#send-status').textContent = 'Answer the questions in the lesson first.'; return; }
    const last = (S.checks[l.id] || []).slice(-1)[0];
    A.submit({ sheet: 'Lesson Work', lesson: (l.n ? 'Lesson ' + l.n + ': ' : '') + l.title, answered: resp.length, checkScore: last ? A.fmt(last.lvl) : '', ...(l.teacherDemo ? { showedTeacher: S.misc['demo-' + l.id] ? 'yes' : 'not yet' } : {}), work: resp.map(([, v]) => `${v.prompt}\n${v.text}`).join('\n\n') });
    S.done[l.id] = Date.now(); A.save();
    A.$('#send-status').textContent = A.ENDPOINT ? 'Sending…' : 'Saved on this device. It will send when Ms. Meyer connects the class sheet.';
  };
}

/* ---------- Unit home ---------- */
if (page === 'index') {
  const ch = [[0, 'Get started'], [1, 'Chapter 1: Understanding Machine Learning'], [2, 'Chapter 2: Design a Machine Learning App']];
  main.innerHTML = `
  <header class="hero band"><div class="wrap">${unitNav()}
    <div class="split"><div><p class="day">CS Foundations · Self-paced unit</p><h1>AI and Machine Learning</h1>
    <p class="lede">Train machine learning models on real public datasets and sample data, test them against simple guessing, check them for bias, and build apps that use them. Everything happens on these pages: no other logins.</p><p class="printline"><a href="${root}doodle-notes.pdf" target="_blank" rel="noopener">Print your doodle notes (9 pages)</a> before you start. <span class="pen">${A.pencil}1</span> on a lesson page means write that definition in your notes.</p>${who()}</div>
    <div class="heroart" aria-hidden="true">${heroArt()}</div></div></div></header>
  <section class="band"><div class="wrap"><h2>Lessons</h2>
    ${ch.map(([c, t]) => `<h3>${t}</h3><div class="lessongrid">${A.lessons.filter(l => l.ch === c).map(l => `<a class="lcard" href="${lessonURL(l)}"><span class="n">${l.icon || l.n || '★'}</span><span class="t"><b>${l.title}</b><small>${l.kind ? l.kind + ' · ' : ''}${l.targets.join(', ') || 'Tools tour'}</small></span><span class="sc">${status(l)}</span></a>`).join('')}</div>`).join('')}
  </div></section>
  <section class="band alt"><div class="wrap"><h2>Learning targets</h2><p>3.0 is the learning target. 2.0 is the simpler content you need first, and 4.0 goes beyond what was taught.</p>${A.targets.map(scaleHTML).join('')}</div></section>`;
}

/* ---------- Tools ---------- */
const toolPage = (title, intro, html) => { main.innerHTML = `<header class="hero band slim"><div class="wrap">${unitNav()}<h1>${title}</h1><p class="lede">${intro}</p></div></header><section class="band"><div class="wrap" id="tool">${html || ''}</div></section>`; return A.$('#tool'); };
if (page === 'lab') {
  const el = toolPage('Model Lab', 'Choose a dataset, a label and features. Train, test and save models. Upload your own CSV data too.', `<div class="row"><label class="btn ghost filebtn">Upload a CSV dataset<input type="file" accept=".csv,text/csv" id="csvup"></label><span class="small">Your uploaded and survey datasets appear with “(mine)”.</span></div><div id="labbox"></div>`);
  const go = (k) => { A.$('#labbox').innerHTML = ''; A.lab(A.$('#labbox'), { dataset: k, logKey: 'lab', openData: true }); };
  A.$('#csvup').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { const d = A.parseCSV(t); const k = A.saveDataset({ ...d, desc: 'Uploaded from ' + f.name }, f.name.replace(/\.csv$/i, '')); A.toast('Uploaded ' + d.rows.length + ' rows.'); go(k); } catch (err) { A.toast(err.message); } }); };
  go();
  el.insertAdjacentHTML('beforeend', `<h2>My saved models</h2><div class="models">${S.models.filter(m => !m.starter).map(m => `<details class="panel"><summary>${esc(m.name)} <span class="small">(${esc(m.label)}, ${m.acc}%)</span></summary>${A.cardHTML(m)}<button class="mini" data-delm="${m.id}">Delete this model</button></details>`).join('') || '<p class="small">None yet.</p>'}</div>`);
  el.addEventListener('click', e => { const id = e.target.dataset?.delm; if (id) { const i = S.models.findIndex(m => m.id === id); if (i >= 0) { S.models.splice(i, 1); A.save(); e.target.closest('details').remove(); } } });
}
if (page === 'builder') {
  const el = toolPage('App Builder', 'Import a saved model into an app. Design the screens, questions and if-statements, and see the code.', `<div class="applist"></div><div id="bbox"></div>`);
  const list = () => A.$('.applist', el).innerHTML = S.apps.length ? `<p class="small">Your apps: ${S.apps.map(a => `<button class="mini" data-open="${a.id}">${esc(a.name)}</button>`).join(' ')}</p>` : '';
  list(); A.builder(A.$('#bbox'), {});
  el.addEventListener('click', e => { const id = e.target.dataset?.open; if (id) { A.$('#bbox').replaceWith(Object.assign(document.createElement('div'), { id: 'bbox' })); A.builder(A.$('#bbox'), { appId: id }); } });
}
if (page === 'survey') {
  const el = toolPage('Survey Builder', 'Write a survey, collect responses on this device or import a CSV, then clean the data and send it to the Model Lab.', `<div id="sv"></div><h2>Clean a dataset</h2><div id="clpick"></div>`);
  A.survey(A.$('#sv'), { key: 'mysurvey' });
  const mine = S.datasets.map(d => 'u:' + d.id);
  A.$('#clpick').innerHTML = mine.length ? `<label class="field inline">Dataset <select id="clsel">${mine.map(k => `<option value="${k}">${esc(A.getDS(k).name)}</option>`).join('')}</select></label><div id="cl"></div>` : '<p class="small">Send survey data to the Model Lab or upload a CSV, then reload this page to clean it.</p>';
  if (mine.length) { const go = () => A.cleaner(A.$('#cl'), { ds: A.$('#clsel').value }); A.$('#clsel').onchange = go; go(); }
}
if (page === 'run') {
  const el = toolPage('Open a shared app', 'Paste the share code a classmate copied from the App Builder.', `<label class="field">Share code<textarea id="code" rows="4"></textarea></label><button class="btn" id="open">Open the app</button><div id="appbox"></div>`);
  A.$('#open').onclick = () => { try { const d = JSON.parse(decodeURIComponent(escape(atob(A.$('#code').value.trim())))); A.runApp(A.$('#appbox'), d.app, d.model); } catch (e) { A.toast('That code did not work. Copy the whole code again.'); } };
}
if (page === 'mastery') {
  const el = toolPage('My Mastery', 'Your score on each learning target is your most recent mastery check. Retake any check to raise it.');
  const draw = () => {
    const ul = A.unitLevels.map(u => ({ u, st: A.unitLevelStatus(u) })), reached = ul.filter(x => x.st.done).length;
    el.innerHTML = `${who()}
    <h2>Unit levels</h2><p class="small">Unit levels track your progress through the unit. They are different from your 1.0 to 4.0 learning target scores below. You have completed <b>${reached} of 4</b> unit levels.</p>
    <div class="ulevels">${ul.map(({ u, st }) => { const gl = A.lesson(u.gate.id), sub = u.lessons.map(n => A.lessons.find(l => l.n === n)).filter(Boolean);
      return `<div class="panel ulevel ${st.done ? 'done' : ''}"><div class="ulhead"><span class="ulcheck" aria-label="${st.done ? 'Done' : 'Not done yet'}">${st.done ? '✓' : ''}</span><div><b>Unit Level ${u.n}: ${u.name}</b><small>${st.done ? 'Done!' : 'Not done yet'}</small></div></div>
      <p class="small"><b>To check it off:</b> ${u.rule} ${u.gate.type === 'levelup' ? (st.tries ? `Your best: <b>${st.best}%</b> in ${st.tries} ${st.tries === 1 ? 'try' : 'tries'}.` : 'Not taken yet.') + ` <a href="${lessonURL(gl)}">Go to the Level Up Assessment</a>` : (st.done ? `Graded ${new Date(st.so.at).toLocaleDateString()}: <b>${A.fmt(st.so.score)}</b>.` : `Show Ms. Meyer your app on the <a href="${lessonURL(gl)}#submit">Lesson ${gl.n} page</a>.`)}</p>
      <p class="small"><b>Sub learning targets</b></p><ul class="subt">${sub.map(l => { const at = S.checks[l.id] || [], last = at[at.length - 1], sent = S.done[l.id];
        return `<li class="${sent || last ? 'ok' : ''}"><span>${sent || last ? '✓' : '○'}</span><a href="${lessonURL(l)}">Lesson ${l.n}: ${l.title}</a><small>${last ? 'check ' + A.fmt(last.lvl) : ''}${last && sent ? ' · ' : ''}${sent ? 'work submitted' : ''}</small></li>`; }).join('')}</ul>
      ${u.gate.type === 'signoff' && !st.done ? `<div class="so" data-so="${u.gate.id}"></div>` : ''}</div>`; }).join('')}</div>
    <h2>Learning target scores</h2>
    <div class="mgrid">${A.targets.map(t => { const b = A.targetLevel(t.id); const l = b ? b.lvl : 0; return `<details class="panel mt"><summary><span class="lvlbadge l${Math.floor(l)}"><b>${b ? A.fmt(l) : '–'}</b></span><span><b>${t.id} ${t.name}</b><small>${b ? A.lvlName(l) + (b.self ? ' (self-assessed)' : b.teacher ? ' (graded by Ms. Meyer)' : b.pending ? ' (pending review of written answer)' : '') + ' · ' + esc(b.lesson.title) : 'Not yet assessed'}</small></span></summary>
      <p>${t.can}</p>${A.evidence(t.id).map(ev => `<p class="small"><a href="${lessonURL(ev.lesson)}">${ev.lesson.n ? 'Lesson ' + ev.lesson.n + ': ' : ''}${ev.lesson.title}</a>: ${ev.attempts.length ? ev.attempts.map(a => A.fmt(a.byT?.[t.id]?.lvl ?? a.lvl)).join(' → ') : 'not taken'}${ev.l4 ? ' · Level 4.0 answer submitted' : ''}</p>`).join('')}${scaleHTML(t, true)}</details>`; }).join('')}</div>
    <div class="row"><button class="btn" id="sendsum">Send my score summary to Ms. Meyer</button><button class="btn ghost" id="copyrep">Copy my report</button></div>
    <p class="small">${A.pending() ? A.pending() + ' submission(s) are waiting on this device to reach Ms. Meyer’s sheet.' : 'Everything you submitted has been sent.'}</p>
    <details class="panel"><summary>Switching computers? Backup and restore</summary><p>Copy your backup code and paste it on the other computer. It holds your answers, scores, models and apps.</p>
      <div class="row"><button class="btn ghost" id="bk">Copy backup code</button></div><label class="field">Paste a backup code to restore<textarea id="rs" rows="3"></textarea></label><button class="btn ghost" id="rsb">Restore</button></details>`;
  };
  const report = () => { const st = A.student(); return [`AI & Machine Learning: mastery report`, `${st.name || '(name)'} · Period ${st.period || '?'} · ${new Date().toLocaleString()}`, ''].concat(A.targets.map(t => { const b = A.targetLevel(t.id); return `${t.id} ${t.name}: ${b ? A.fmt(b.lvl) + (b.self ? ' (self)' : b.pending ? ' (pending)' : '') : 'not yet assessed'}`; })).join('\n'); };
  const drawAll = () => { draw(); A.$$('[data-so]', el).forEach(b => A.signoffUI(b, b.dataset.so, drawAll)); };
  drawAll();
  el.addEventListener('click', e => {
    const id = e.target.id;
    if (id === 'sendsum') { if (!A.student().name) return A.toast('Type your name first.'); const o = { sheet: 'Score Summary' }; A.targets.forEach(t => { const b = A.targetLevel(t.id); o[t.id + ' ' + t.name] = b ? A.fmt(b.lvl) + (b.self ? ' self' : b.pending ? ' pending' : '') : ''; }); A.unitLevels.forEach(u => { o['Unit Level ' + u.n] = A.unitLevelStatus(u).done ? 'done' : ''; }); A.submit(o); drawAll(); }
    if (id === 'copyrep') A.copy(report(), e.target);
    if (id === 'bk') { const s = JSON.stringify(S); A.copy(btoa(unescape(encodeURIComponent(s))), e.target); }
    if (id === 'rsb') { try { const o = JSON.parse(decodeURIComponent(escape(atob(A.$('#rs').value.trim())))); A.replaceState(o); A.toast('Restored.'); drawAll(); } catch (err) { A.toast('That backup code did not work.'); } }
  });
}

function scaleHTML(t, bare) {
  const inner = `<p class="std-target"><b>Learning target:</b> ${t.can}</p><dl class="scale">
    <dt class="lv4">4.0</dt><dd>In addition to 3.0, goes beyond: ${t.s4}</dd>
    <dt class="lv3">3.0</dt><dd><ul>${t.s3.map(x => `<li>${x}</li>`).join('')}</ul></dd>
    <dt class="lv2">2.0</dt><dd><ul>${t.s2.map(x => `<li>${x}</li>`).join('')}</ul></dd>
    <dt class="lv1">1.0</dt><dd>With help, partial success at 2.0 and 3.0.</dd></dl>`;
  return bare ? inner : `<details class="std"><summary><span class="std-day">${t.id}</span> ${t.name} <small>Lessons ${t.lessons}</small></summary>${inner}</details>`;
}
function heroArt() {
  // A small network of nodes: inputs (features) on the left, one prediction on the right
  const L = [40, 95, 150, 205], R = 122;
  return `<svg viewBox="0 0 320 250" role="img"><g stroke="currentColor" stroke-width="2" opacity=".35">${L.map(y => [70, 125, 180].map(y2 => `<line x1="52" y1="${y}" x2="160" y2="${y2}"/>`).join('')).join('')}${[70, 125, 180].map(y => `<line x1="172" y1="${y}" x2="268" y2="${R}"/>`).join('')}</g>
    ${L.map((y, i) => `<circle cx="40" cy="${y}" r="14" fill="${['#ffd43b', '#ff8787', '#74c0fc', '#b2f2bb'][i]}"/>`).join('')}${[70, 125, 180].map(y => `<circle cx="166" cy="${y}" r="16" fill="#e6fcf5" stroke="currentColor" stroke-width="2"/>`).join('')}
    <circle cx="276" cy="${R}" r="26" fill="#b8f5d0" stroke="currentColor" stroke-width="3"/><path d="M264 ${R} l8 8 l16 -16" stroke="#12432b" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`;
}
A.flush();
}
