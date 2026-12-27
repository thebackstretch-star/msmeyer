/* Builds each page from the lesson data. Every HTML file sets <body data-page="..." data-lesson="...">. */
{
const A = window.A, S = A.S, esc = A.esc;
const page = document.body.dataset.page, root = document.body.dataset.root || './';
const lessonURL = l => `${root}lessons/${l.slug}.html`;
const main = A.$('#main'), ask = A.ask;

const chapters = [[0, 'Get started'], [1, 'Chapter 1: Creating Web Pages'], [2, 'Chapter 2: Multi-Page Websites']];
// The "Go to a lesson" drop-down, on every page of the unit. It lists every lesson, project, pretest and Level Up.
const jump = up => { const here = page === 'lesson' && document.body.dataset.lesson;
  return `<details class="jump ${up ? 'up' : ''}"><summary>Go to a lesson</summary><div class="jumplist">${chapters.map(([c, t]) => `<p>${t}</p><ul>${A.lessons.filter(l => l.ch === c).map(l => `<li><a href="${lessonURL(l)}"${l.id === here ? ' aria-current="page"' : ''}><b>${l.n || l.icon || '★'}</b><span>${l.title}</span></a></li>`).join('')}</ul>`).join('')}</div></details>`; };
document.addEventListener('click', e => A.$$('.jump[open]').forEach(d => { if (!d.contains(e.target)) d.open = false; }));
document.addEventListener('keydown', e => { if (e.key === 'Escape') A.$$('.jump[open]').forEach(d => { d.open = false; A.$('summary', d).focus(); }); });
document.addEventListener('toggle', e => { if (e.target.matches?.('.jump[open]')) { const b = A.$('.jumplist', e.target), at = A.$('[aria-current]', b); if (at) b.scrollTop = at.offsetTop - b.clientHeight / 2; } }, true);
const unitNav = () => `<nav class="unitnav" aria-label="Unit tools"><a class="homelink" href="${root}../../cs-foundations.html">← CS Foundations</a><a class="unithome" href="${root}index.html">Web Development</a>${jump()}<a href="${root}weblab.html">Web Lab</a>${A.GALLERY ? `<a href="${root}../../gallery/">Student Gallery</a>` : ''}<a href="${root}slides.html">Class Slides</a><a href="${root}mastery.html">My Mastery</a><a href="${root}doodle-notes.pdf" target="_blank" rel="noopener">Doodle Notes</a><a href="${root}reference-sheets.pdf" target="_blank" rel="noopener">Reference Sheets</a></nav>`;
const who = () => { const st = A.student(); return `<div class="who"><label>Your name<input id="who-name" value="${esc(st.name)}" autocomplete="name"></label><label>Class period<input id="who-period" value="${esc(st.period)}" inputmode="numeric"></label></div>`; };
document.addEventListener('input', e => { if (e.target.id === 'who-name' || e.target.id === 'who-period') A.setStudent(A.$('#who-name').value, A.$('#who-period').value); });
const deckURL = l => `${root}slides.html#${l.id}`;
const status = l => { const at = S.checks[l.id]; if (at?.length) { const a = at[at.length - 1]; return l.check?.build ? A.pct(a) + '%' : A.fmt(a.lvl); } const r = S.rubric[l.id]; if (r?.at) return A.fmt(r.lvl) + ' self'; return ''; };

const time = l => l.plan ? `${l.plan.length} class ${l.plan.length === 1 ? 'period' : 'periods'}` : l.time;
const stdList = l => l.std && l.std.length ? `<details class="stds"><summary>Ohio standards: ${l.std.join(', ')}</summary><ul>${l.std.map(c => `<li><b>${c}</b> ${A.standards[c]}</li>`).join('')}</ul></details>` : '';
/* ---------- Lesson page ---------- */
if (page === 'lesson') {
  const l = A.lesson(document.body.dataset.lesson); A.cur = l.id;
  const i = A.lessons.indexOf(l), prev = A.lessons[i - 1], next = A.lessons[i + 1];
  document.title = (l.n ? `Lesson ${l.n}: ` : '') + l.title + ' | Web Development';
  const deck = A.slides[l.id];
  const steps = l.steps.map((s, k) => ({ ...s, id: 'step-' + (k + 1) }));
  main.innerHTML = `
  <header class="hero band"><div class="wrap">
    ${unitNav()}
    <p class="day">${l.n ? 'Lesson ' + l.n : l.day || 'Start here'}${l.kind ? ` · ${l.kind}` : ''} · ${time(l)}</p>
    <h1>${l.title}</h1>
    <p class="qotd"><span>Question of the day</span>${l.q}</p>
    ${l.targets.length ? `<div class="chips">${l.targets.map(t => `<span>${t} ${A.T(t).name}</span>`).join('')}</div>` : ''}
    ${stdList(l)}
    ${who()}
  </div></header>
  ${steps.length ? `<nav class="steplinks band scroll" aria-label="Lesson steps">${deck ? '<a href="#intro">Class intro</a>' : ''}${steps.map(s => `<a href="#${s.id}">${s.h}</a>`).join('')}${l.check ? '<a href="#check">Mastery check</a>' : ''}<a href="#submit">Submit</a></nav>` : ''}
  ${l.plan && l.plan.length > 1 ? `<section class="band dayplan"><div class="wrap"><h2>Plan for ${l.plan.length} class periods</h2><ol>${l.plan.map((d, k) => `<li><b>Day ${k + 1}</b><span>${d}.</span></li>`).join('')}</ol></div></section>` : ''}
  ${deck ? `<section class="band introband" id="intro"><div class="wrap introgrid"><div><h2>Start together</h2><p>Ms. Meyer opens this lesson with a short set of slides. Were you absent? Go through them yourself, then start Step 1.</p><p><a class="btn" href="${deckURL(l)}">Open the class slides</a></p></div><div>${ask('warmup', `<b>Warm-up:</b> ${A.md(deck.warm.q)}`)}</div></div></section>` : ''}
  ${steps.map((s, k) => `${l.days && l.days[k] ? `<aside class="band stopband"><div class="wrap"><p><b>Stop here at the end of Day ${l.days[k] - 1}.</b> Your work is saved on this computer. Day ${l.days[k]} starts with ${s.h}.</p></div></aside>` : ''}<section class="band step ${k % 2 ? 'alt' : ''}" id="${s.id}"><div class="wrap"><h2>${s.h}</h2><div class="body">${s.body || ''}</div></div></section>`).join('')}
  ${l.check ? `<section class="band ckband" id="check"><div class="wrap"><h2>Mastery check</h2><div class="ck"></div></div></section>` : ''}
  ${steps.length ? `<section class="band alt" id="submit"><div class="wrap"><h2>Submit your lesson work</h2>
    ${l.teacherDemo ? `<div class="tool demo"><p><b>✋ Before you submit: show Ms. Meyer your work.</b> ${l.teacherDemo}</p><label class="radio"><input type="checkbox" id="showed-teacher" ${S.misc['demo-' + l.id] ? 'checked' : ''}> <span>I showed Ms. Meyer my work and answered her questions.</span></label><div class="so-here"></div></div>` : ''}
    <p>Sends your written answers from this lesson to Ms. Meyer. ${l.check ? 'Mastery check scores send automatically when you finish a check.' : ''} You can submit again after you change your answers.</p>
    <button class="btn" id="send-work">Submit my lesson work</button> <span class="small" id="send-status"></span></div></section>` : ''}
  <footer class="band pager"><div class="wrap">${prev ? `<a href="${lessonURL(prev)}">← ${prev.n ? 'Lesson ' + prev.n + ': ' : ''}${prev.title}</a>` : '<span></span>'}${jump(true)}${next ? `<a href="${lessonURL(next)}">${next.n ? 'Lesson ' + next.n + ': ' : ''}${next.title} →</a>` : `<a href="${root}mastery.html">My Mastery →</a>`}</div></footer>`;
  steps.forEach(s => { if (s.mount) try { s.mount(A.$('#' + s.id + ' .body')); } catch (e) { console.error(e); A.$('#' + s.id + ' .body').insertAdjacentHTML('beforeend', '<p class="warn">This activity could not load. Tell Ms. Meyer.</p>'); } });
  if (l.check) A.checkUI(A.$('.ck'), l);
  if (A.$('.so-here')) A.signoffUI(A.$('.so-here'), l.id, () => { const d = A.$('#showed-teacher'); if (d && !d.checked) { d.checked = true; S.misc['demo-' + l.id] = Date.now(); A.save(); } });
  const demo = A.$('#showed-teacher'); if (demo) demo.onchange = () => { S.misc['demo-' + l.id] = demo.checked ? Date.now() : 0; A.save(); };
  if (A.$('#send-work')) A.$('#send-work').onclick = () => {
    const st = A.student();
    if (!st.name) { A.$('#send-status').textContent = 'Type your name at the top first.'; A.$('#who-name').focus(); return; }
    const resp = Object.entries(S.resp).filter(([k, v]) => k.startsWith(l.id + '.') && v.text.trim());
    if (!resp.length) { A.$('#send-status').textContent = 'Answer the questions in the lesson first.'; return; }
    const last = (S.checks[l.id] || []).slice(-1)[0];
    S.done[l.id] = Date.now(); A.save();
    A.submit({ sheet: 'Lesson Work', lesson: (l.n ? 'Lesson ' + l.n + ': ' : '') + l.title, answered: resp.length, checkScore: last ? (l.check?.build ? A.pct(last) + '%' : A.fmt(last.lvl)) : '', ...(l.teacherDemo ? { showedTeacher: S.misc['demo-' + l.id] ? 'yes' : 'not yet' } : {}), work: resp.map(([, v]) => `${v.prompt}\n${v.text}`).join('\n\n') });
    A.$('#send-status').textContent = A.ENDPOINT ? 'Sending…' : 'Saved on this device. It will send when Ms. Meyer connects the class sheet.';
  };
}

/* ---------- Unit home ---------- */
if (page === 'index') {
  main.innerHTML = `
  <header class="hero band"><div class="wrap">${unitNav()}
    <div class="split"><div><p class="day">CS Foundations</p><h1>Web Development</h1>
    <p class="lede">Build web pages with HTML and CSS, then work with a team to make a website for a purpose. You write and test all of your code on these pages, with no other logins.</p><p class="printline"><a href="${root}doodle-notes.pdf" target="_blank" rel="noopener">Print your doodle notes (13 pages)</a> and <a href="${root}reference-sheets.pdf" target="_blank" rel="noopener">reference sheets (9 pages)</a> before you start. <span class="pen">${A.pencil}1</span> on a lesson page means write that definition in your notes.</p>${who()}</div>
    <div class="heroart" aria-hidden="true">${heroArt()}</div></div></div></header>
  <section class="band"><div class="wrap"><h2>Lessons</h2><p>The whole unit takes about <b>${A.lessons.reduce((s, l) => s + A.periods(l), 0)} class periods</b> of 40 minutes.</p>
    ${chapters.map(([c, t]) => `<h3>${t}</h3><div class="lessongrid">${A.lessons.filter(l => l.ch === c).map(l => `<div class="lwrap"><a class="lcard" href="${lessonURL(l)}"><span class="n">${l.icon || l.n || '★'}</span><span class="t"><b>${l.title}</b><small>${l.kind ? l.kind + ' · ' : ''}${l.targets.join(', ') || 'Tools tour'}${l.plan ? ' · ' + time(l) : ''}</small></span><span class="sc">${status(l)}</span></a>${A.slides[l.id] ? `<a class="slink" href="${deckURL(l)}" aria-label="Class slides for Lesson ${l.n}">Slides</a>` : ''}</div>`).join('')}</div>`).join('')}
  </div></section>
  <section class="band alt"><div class="wrap"><h2>Learning targets</h2><p>3.0 is the learning target. 2.0 is the simpler content you need first, and 4.0 goes beyond what was taught.</p>${A.targets.map(t => scaleHTML(t)).join('')}</div></section>
  <section class="band"><div class="wrap"><h2>Ohio standards in this unit</h2><p>From Ohio’s Learning Standards for Computer Science (2022), grades 9 to 12, Foundational level.</p><div class="scroll"><table class="data"><thead><tr><th>Standard</th><th>What it says</th><th>Lessons</th></tr></thead><tbody>${Object.entries(A.standards).map(([c, t]) => `<tr><td><b>${c}</b></td><td class="wraptd">${t}</td><td class="wraptd">${A.lessons.filter(l => l.std?.includes(c)).map(l => l.n).join(', ')}</td></tr>`).join('')}</tbody></table></div><p class="small">Lesson 16, on judging sources, prepares students for the project. It does not match a Foundational computer science standard by itself.</p></div></section>`;
}

/* ---------- Tools ---------- */
const toolPage = (title, intro, html) => { main.innerHTML = `<header class="hero band slim"><div class="wrap">${unitNav()}<h1>${title}</h1><p class="lede">${intro}</p></div></header><section class="band"><div class="wrap" id="tool">${html || ''}</div></section>`; return A.$('#tool'); };
if (page === 'weblab') {
  const el = toolPage('Web Lab', 'A blank site for trying out your own ideas. It saves on this computer.', `<div id="labbox"></div><h2 id="share">Open a classmate’s site</h2><p>Paste the share code your classmate copied. You can look at the site and its code. Your changes do not affect theirs. Pictures they uploaded will not show.</p><label class="field">Share code<textarea id="code" rows="3"></textarea></label><button class="btn" id="open">Open the site</button><div id="appbox"></div>`);
  A.web(A.$('#labbox'), { key: 'sandbox', title: 'My practice site', project: true, images: true, lesson: 'Web Lab', files: { 'index.html': A.page('My practice site', '<h1>Try anything</h1>\n<p>This page is yours.</p>', 'style.css'), 'style.css': 'body {\n  font-family: Verdana, sans-serif;\n}\n\nh1 {\n  color: seagreen;\n}\n' } });
  A.$('#open').onclick = () => { let o; try { o = A.unpack(A.$('#code').value); } catch (e) { return A.toast('That code did not work. Copy the whole code again.'); } const b = A.$('#appbox'); b.innerHTML = ''; delete S.labs.visitor; A.web(b, { key: 'visitor', title: o.by ? `${esc(o.by)}’s site` : 'A classmate’s site', files: o.files }); b.scrollIntoView(); };
}
if (page === 'mastery') {
  const el = toolPage('My Mastery', 'Your score on each learning target is your lowest lesson score. Get 80% or higher correct on a lesson’s check for a 3.0. Go back to your lowest lesson and retake its check to raise your score.');
  const draw = () => {
    const ul = A.unitLevels.map(u => ({ u, st: A.unitLevelStatus(u) })), reached = ul.filter(x => x.st.done).length;
    el.innerHTML = `${who()}
    <h2>Unit levels</h2><p class="small">Unit levels track your progress through the unit. They are different from your 1.0 to 4.0 learning target scores below. You have completed <b>${reached} of 4</b> unit levels.</p>
    <div class="ulevels">${ul.map(({ u, st }) => { const gl = A.lesson(u.gate.id), sub = u.lessons.map(n => A.lessons.find(l => l.n === n)).filter(Boolean);
      return `<div class="panel ulevel ${st.done ? 'done' : ''}"><div class="ulhead"><span class="ulcheck" aria-label="${st.done ? 'Done' : 'Not done yet'}">${st.done ? '✓' : ''}</span><div><b>Unit Level ${u.n}: ${u.name}</b><small>${st.done ? 'Done!' : 'Not done yet'}</small></div></div>
      <p class="small"><b>To check it off:</b> ${u.rule} ${u.gate.type === 'levelup' ? (st.tries ? `Your best: <b>${st.best}%</b> in ${st.tries} ${st.tries === 1 ? 'try' : 'tries'}.` : 'Not taken yet.') + ` <a href="${lessonURL(gl)}">Go to the Level Up Assessment</a>` : (st.done ? `Graded ${new Date(st.so.at).toLocaleDateString()}: <b>${A.fmt(st.so.score)}</b>.` : `Show Ms. Meyer your work on the <a href="${lessonURL(gl)}#submit">Lesson ${gl.n} page</a>.`)}</p>
      <p class="small"><b>Sub learning targets</b></p><ul class="subt">${sub.map(l => { const at = S.checks[l.id] || [], last = at[at.length - 1], sent = S.done[l.id];
        return `<li class="${sent || last ? 'ok' : ''}"><span>${sent || last ? '✓' : '○'}</span><a href="${lessonURL(l)}">Lesson ${l.n}: ${l.title}</a><small>${last ? 'score ' + A.fmt(last.lvl) : ''}${last && sent ? ' · ' : ''}${sent ? 'work submitted' : ''}</small></li>`; }).join('')}</ul>
      ${u.gate.type === 'signoff' && !st.done ? `<div class="so" data-so="${u.gate.id}"></div>` : ''}</div>`; }).join('')}</div>
    <h2>Learning target scores</h2>
    <div class="mgrid">${A.targets.map(t => { const b = A.targetLevel(t.id); const l = b ? b.lvl : 0; return `<details class="panel mt"><summary><span class="lvlbadge l${Math.floor(l)}"><b>${b ? A.fmt(l) : '–'}</b></span><span><b>${t.id} ${t.name}</b><small>${b ? A.lvlName(l) + (b.self ? ' (self-assessed)' : b.teacher ? ' (graded by Ms. Meyer)' : '') + ' · ' + (b.of ? `lowest: Lesson ${b.lesson.n} · ${b.scored} of ${b.of} lessons scored` : esc(b.lesson.title)) : 'Not yet assessed'}</small></span></summary>
      <p>${t.can}</p>${A.evidence(t.id).map(ev => `<p class="small"><a href="${lessonURL(ev.lesson)}">${ev.lesson.n ? 'Lesson ' + ev.lesson.n + ': ' : ''}${ev.lesson.title}</a>: ${ev.attempts.length ? ev.lesson.check.build ? ev.attempts.map(a => A.pct(a) + '%').join(' → ') : ev.attempts.map(a => A.fmt(a.lvl)).join(' → ') : 'not taken'}${ev.l4 ? ' · Level 4.0 answer submitted' : ''}</p>`).join('')}${scaleHTML(t, true)}</details>`; }).join('')}</div>
    <div class="row"><button class="btn" id="sendsum">Send my score summary to Ms. Meyer</button><button class="btn ghost" id="copyrep">Copy my report</button></div>
    <p class="small">${A.pending() ? A.pending() + ' submission(s) are waiting on this device to reach Ms. Meyer’s sheet.' : 'Everything you submitted has been sent.'}</p>
    <details class="panel"><summary>Switching computers? Backup and restore</summary><p>Copy your backup code and paste it on the other computer. It holds your answers, scores and web pages.</p>
      <div class="row"><button class="btn ghost" id="bk">Copy backup code</button></div><label class="field">Paste a backup code to restore<textarea id="rs" rows="3"></textarea></label><button class="btn ghost" id="rsb">Restore</button></details>`;
  };
  const report = () => { const st = A.student(); return [`Web Development: mastery report`, `${st.name || '(name)'} · Period ${st.period || '?'} · ${new Date().toLocaleString()}`, ''].concat(A.targets.map(t => { const b = A.targetLevel(t.id); return `${t.id} ${t.name}: ${b ? A.fmt(b.lvl) + (b.self ? ' (self)' : '') + (b.of ? ` (${b.scored} of ${b.of} lessons)` : '') : 'not yet assessed'}`; })).join('\n'); };
  const drawAll = () => { draw(); A.$$('[data-so]', el).forEach(b => A.signoffUI(b, b.dataset.so, drawAll)); };
  drawAll();
  el.addEventListener('click', e => {
    const id = e.target.id;
    if (id === 'sendsum') { if (!A.student().name) return A.toast('Type your name first.'); const o = { sheet: 'Score Summary' }; A.targets.forEach(t => { const b = A.targetLevel(t.id); o[t.id + ' ' + t.name] = b ? A.fmt(b.lvl) + (b.self ? ' self' : '') : ''; }); A.unitLevels.forEach(u => { o['Unit Level ' + u.n] = A.unitLevelStatus(u).done ? 'done' : ''; }); A.submit(o); drawAll(); }
    if (id === 'copyrep') A.copy(report(), e.target);
    if (id === 'bk') { const s = JSON.stringify(S); A.copy(btoa(unescape(encodeURIComponent(s))), e.target); }
    if (id === 'rsb') { try { const o = JSON.parse(decodeURIComponent(escape(atob(A.$('#rs').value.trim())))); A.replaceState(o); A.toast('Restored.'); drawAll(); } catch (err) { A.toast('That backup code did not work.'); } }
  });
}

/* ---------- Class slides ---------- */
if (page === 'slides') {
  const decks = A.lessons.filter(l => A.slides[l.id]);
  const list = () => { main.innerHTML = `<header class="hero band slim"><div class="wrap">${unitNav()}<h1>Class slides</h1><p class="lede">A short, teacher-led start for every lesson: a warm-up, the big idea, an example and a quick check.</p></div></header><section class="band"><div class="wrap"><div class="lessongrid">${decks.map(l => `<a class="lcard" href="#${l.id}"><span class="n">${l.n}</span><span class="t"><b>${l.title}</b><small>${l.plan.map((_, k) => (l.plan.length > 1 ? `Day ${k + 1}: ` : '') + A.deckMinutes(l.id, k + 1)).join(' · ')} min</small></span><span></span></a>`).join('')}</div></div></section>`; };
  let keys = null;
  const go = () => { const l = A.lesson(location.hash.slice(1)); if (keys) removeEventListener('keydown', keys); keys = null; document.title = (l ? `Slides: ${l.title}` : 'Class slides') + ' | Web Development'; if (l && A.slides[l.id]) { A.cur = l.id; keys = A.deck(main, l, { decks, unitNav, lessonURL }); addEventListener('keydown', keys); } else list(); };
  addEventListener('hashchange', go); go();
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
  // A browser window made of a page wireframe, with its code beside it
  return `<svg viewBox="0 0 340 250"><rect x="6" y="20" width="230" height="200" rx="12" fill="#f1fbf5"/><path d="M6 32a12 12 0 0 1 12-12h206a12 12 0 0 1 12 12v16H6Z" fill="#69db7c"/><circle cx="24" cy="34" r="5" fill="#12432b"/><circle cx="40" cy="34" r="5" fill="#12432b"/><circle cx="56" cy="34" r="5" fill="#12432b"/><rect x="22" y="62" width="120" height="16" rx="4" fill="#12432b"/><rect x="22" y="88" width="198" height="7" rx="3" fill="#a3b5ab"/><rect x="22" y="101" width="160" height="7" rx="3" fill="#a3b5ab"/><g><rect x="22" y="122" width="60" height="78" rx="6" fill="#ffd43b"/><rect x="91" y="122" width="60" height="78" rx="6" fill="#ff8787"/><rect x="160" y="122" width="60" height="78" rx="6" fill="#74c0fc"/></g><rect x="176" y="96" width="158" height="132" rx="12" fill="#0b2517" stroke="#b8f5d0" stroke-width="3"/><g font-family="Courier Prime, monospace" font-size="13" fill="#b8f5d0"><text x="190" y="124">.cards {</text><text x="204" y="146" fill="#ffd43b">display: flex;</text><text x="204" y="168" fill="#ffd43b">gap: 12px;</text><text x="190" y="190">}</text></g><rect x="190" y="202" width="9" height="16" fill="#b8f5d0"/></svg>`;
}
A.flush();
}
