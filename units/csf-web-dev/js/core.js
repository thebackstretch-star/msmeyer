/* Core: saved work, small UI helpers, learning targets and mastery checks. */
{
const A = window.A = window.A || {};
A.$ = (s, r = document) => r.querySelector(s);
A.$$ = (s, r = document) => [...r.querySelectorAll(s)];
A.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
A.h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

/* ---------- Saved work (this browser only) ---------- */
const KEY = 'webdev-unit-v1';
let S = {};
try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
const fill = () => { for (const k of ['resp', 'checks', 'l4', 'done', 'labs', 'sites', 'myimgs', 'rubric', 'misc', 'signoff']) S[k] = S[k] || {}; S.name = S.name || ''; };
fill();
A.S = S;
let saveTimer;
const writeNow = () => {
  clearTimeout(saveTimer); saveTimer = null;
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch (e) { A.toast('This browser could not save. Copy your backup code from My Mastery.'); }
};
A.save = () => { clearTimeout(saveTimer); saveTimer = setTimeout(writeNow, 150); };
addEventListener('pagehide', () => { if (saveTimer) writeNow(); });
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && saveTimer) writeNow(); });
A.replaceState = (obj) => { Object.keys(S).forEach(k => delete S[k]); Object.assign(S, obj); fill(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };

A.toast = (msg) => {
  let t = A.$('#toast');
  if (!t) { t = A.h('<div id="toast" role="status"></div>'); document.body.append(t); }
  t.textContent = msg; t.classList.add('on');
  clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 3200);
};
A.copy = async (text, btn) => {
  try { await navigator.clipboard.writeText(text); A.toast('Copied. Paste it where your teacher asked.'); }
  catch (e) {
    const ta = A.h('<textarea class="copybox" readonly></textarea>'); ta.value = text;
    (btn && btn.parentElement || document.body).append(ta); ta.select();
    A.toast('Select all the text in the box and copy it.');
  }
};

/* ---------- Sending work to Ms. Meyer's sheet ----------
   Same pattern as the Unplugged pages: work waits in a queue on this device until it reaches the sheet. */
A.ENDPOINT = window.WEBDEV_ENDPOINT || '';
const getL = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
const putL = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
A.student = () => ({ name: getL('csf-student-name'), period: getL('csf-student-period') });
A.setStudent = (n, p) => { putL('csf-student-name', n.trim()); putL('csf-student-period', p.trim()); };
const QK = 'webdev-queue';
const queue = () => { try { return JSON.parse(getL(QK) || '[]'); } catch (e) { return []; } };
let busy = false;
A.flush = () => {
  if (busy || !A.ENDPOINT) return; const q = queue(); if (!q.length) return; busy = true;
  fetch(A.ENDPOINT, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(q[0]) })
    .then(() => { putL(QK, JSON.stringify(queue().slice(1))); busy = false; A.toast('Sent to Ms. Meyer.'); A.flush(); })
    .catch(() => { busy = false; A.toast('Could not reach Ms. Meyer’s sheet. Your work is saved here and will send next time you are online.'); });
};
A.pending = () => queue().length;
A.submit = (data) => {
  const st = A.student();
  const q = queue(); q.push({ unit: 'Web Development', name: st.name || '(no name)', period: st.period || '', ...data, sheet: data.sheet }); putL(QK, JSON.stringify(q));
  if (!st.name) A.toast('Add your name at the top of the page so Ms. Meyer knows this is yours.');
  A.flush();
};
addEventListener('online', () => A.flush());

/* ---------- Written responses ---------- */
A.cur = '';  // current lesson id
A.ask = (id, prompt, opts = {}) => {
  const key = (opts.lesson || A.cur) + '.' + id;
  const v = S.resp[key]?.text || '';
  const fid = 'r-' + key.replace(/[^a-z0-9]/gi, '-');
  return `<div class="ask"><label for="${fid}">${prompt}</label>${opts.short
    ? `<input id="${fid}" data-resp="${A.esc(key)}" data-prompt="${A.esc(prompt.replace(/<[^>]+>/g, ''))}" value="${A.esc(v)}" autocomplete="off">`
    : `<textarea id="${fid}" rows="${opts.rows || 3}" data-resp="${A.esc(key)}" data-prompt="${A.esc(prompt.replace(/<[^>]+>/g, ''))}">${A.esc(v)}</textarea>`}</div>`;
};
document.addEventListener('input', e => {
  const k = e.target.dataset?.resp;
  if (!k) return;
  S.resp[k] = { text: e.target.value, prompt: e.target.dataset.prompt, at: Date.now() };
  A.save();
});

/* ---------- Practice questions (instant feedback, not graded) ---------- */
A.practice = (el, items) => {
  el.innerHTML = items.map((it, i) => `<div class="pq" data-i="${i}"><p>${it.q}</p><div class="opts">${it.o.map((o, j) => `<button class="opt" data-j="${j}">${o}</button>`).join('')}</div><p class="fb" aria-live="polite"></p></div>`).join('');
  el.addEventListener('click', e => {
    const b = e.target.closest('.opt'); if (!b) return;
    const box = b.closest('.pq'), it = items[+box.dataset.i], j = +b.dataset.j;
    A.$$('.opt', box).forEach(x => x.classList.remove('right', 'wrong'));
    b.classList.add(j === it.a ? 'right' : 'wrong');
    A.$('.fb', box).innerHTML = (j === it.a ? '<b>Yes.</b> ' : '<b>Not quite.</b> ') + (it.why || '');
  });
};

/* ---------- Learning targets and scales (Marzano 4-point, matching the Unplugged Week scales) ---------- */
A.targets = [
  { id: 'T1', name: 'Plan for Users and Teams', lessons: '1, 15, 19', can: 'I can use the problem solving process to plan a website that meets a user’s needs, alone or with a team.',
    s4: 'Justify design and team decisions with evidence about the user, and explain what you would change if the user or the team changed.',
    s3: ['Match a web design to a user’s needs and explain the match.', 'Write a team plan with clear jobs, deadlines and a way to settle disagreements.', 'Plan a multi-page site: the pages, what goes on each one, and who builds it.'],
    s2: ['Recognize and use the vocabulary: user, problem solving process, wireframe, site map, norms.', 'Put the steps Define, Prepare, Try and Reflect in order.'] },
  { id: 'T2', name: 'Structure Pages with HTML', lessons: '2, 3', can: 'I can use HTML to give a page content and structure, and find and fix errors in my code.',
    s4: 'Explain why a page’s structure helps people who use screen readers, search engines or other developers, and improve a page’s structure for them.',
    s3: ['Write a page with nested tags: headings in order, paragraphs, and ordered and unordered lists.', 'Predict how a page will look from its HTML.', 'Find and fix syntax errors, and explain what each one broke.'],
    s2: ['Recognize and use the vocabulary: HTML, tag, element, content, structure, heading, list, comment, bug.', 'Identify opening and closing tags, and what belongs in the head and the body.'] },
  { id: 'T3', name: 'Style Pages with CSS', lessons: '6, 9, 11', can: 'I can write CSS rules and classes to control how a page looks.',
    s4: 'Create a consistent style for a whole page, and defend each choice by how it helps people read and use the page.',
    s3: ['Write rule sets that change text, backgrounds, borders and spacing.', 'Use classes to give elements with the same tag different styles.', 'Predict which rule an element follows, and fix a rule that does not work.'],
    s2: ['Recognize and use the vocabulary: CSS, rule set, selector, property, value, margin, padding, class.', 'Identify the selector, property and value in a rule set.'] },
  { id: 'T4', name: 'Digital Footprint and Privacy', lessons: '4', can: 'I can explain how a digital footprint is made and choose what is safe to put on a website.',
    s4: 'Audit a website or profile for personal information and recommend specific fixes, explaining the risk each fix removes.',
    s3: ['Explain what someone shared without meaning to, and how it got out.', 'Combine small clues to show what a stranger could learn.', 'Rewrite a page so it shares nothing that identifies its creator.'],
    s2: ['Recognize and use the vocabulary: digital footprint, personally identifiable information (PII).', 'Pick out examples of PII, such as a full name, address, phone number or school.'] },
  { id: 'T5', name: 'Copyright, Images and Sources', lessons: '7, 8, 16', can: 'I can use and cite images and information legally, and judge whether a source can be trusted.',
    s4: 'Weigh how copyright protects creators and how open licenses help new work get made, and defend a license choice against the others.',
    s3: ['Choose the Creative Commons license that fits a creator’s wishes.', 'Add an image with a working file name and useful alt text, and cite its author, title, source and license.', 'Judge a source using several criteria and explain the decision.'],
    s2: ['Recognize and use the vocabulary: copyright, Creative Commons, public domain, attribution, attribute, alt text, credible.', 'Name what BY, NC, SA and ND mean.'] },
  { id: 'T6', name: 'Lay Out Pages with Flexbox', lessons: '12, 13', can: 'I can group content in div containers and arrange it with Flexbox.',
    s4: 'Fine-tune a layout with child properties so it works on both a phone and a computer, and explain why each property was needed.',
    s3: ['Use display, flex-direction, flex-wrap, justify-content and align-items to arrange content.', 'Use order, align-self and flex-grow on one item.', 'Predict the layout that a set of Flexbox properties makes.'],
    s2: ['Recognize and use the vocabulary: div, container, flex item, Flexbox.', 'Tell container properties from child properties.'] },
  { id: 'T7', name: 'Links and Interactive Pages', lessons: '17, 18', can: 'I can link pages into one website that is easy to move around, and make it respond to the user.',
    s4: 'Test a site’s navigation with a real user, and use what happened to justify specific improvements.',
    s3: ['Link pages to each other and to outside sites, and fix broken links.', 'Build a navigation bar that is the same on every page.', 'Use pseudo-classes such as :hover and :nth-child to style elements by state or position.'],
    s2: ['Recognize and use the vocabulary: hyperlink, href, navigation, index.html, pseudo-class.', 'Identify the address and the clickable text in a link.'] },
  { id: 'T8', name: 'Design a Website (Project)', lessons: '5, 10, 14, 20, 21', can: 'I can plan, build, test and improve a website that meets a real purpose.',
    s4: 'The site shows careful choices on every page, and the reflection uses feedback as evidence for specific improvements.',
    s3: ['Complete every step: define the user, plan the pages, build with HTML and CSS, get feedback and revise.', 'Write readable code with indentation, white space, comments and clear file names.', 'Use the rubric to explain the quality of each part.'],
    s2: ['Complete parts of the project: a plan, a page or a style sheet.', 'Recognize the steps of the project process.'] }
];
A.T = id => A.targets.find(t => t.id === id);
A.lvlName = l => l >= 4 ? 'Beyond the target' : l >= 3 ? 'Learning target met' : l >= 2 ? 'Simpler content' : l > 0 ? 'Partial, with help' : 'Not yet assessed';
A.fmt = l => l == null ? '–' : Number(l).toFixed(1);

/* ---------- Mastery checks ----------
   check: { targets:[ids], groups:[ [item variants] or function(r)=>item ], l4:'extension prompt' }
   item: {l:2|3, q, o:[...], a:index, why} or {l, q, num:true, a:number, tol, why} */
A.lessons = A.lessons || [];
A.lesson = id => A.lessons.find(l => l.id === id);

const shuffle = (arr, r) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// 3.0 = Level 2 and Level 3 items correct; 2.5 = 2.0 plus partial 3.0; 2.0 = Level 2 items only; 1.5 = partial 2.0; 1.0 = little success.
// 3.5 and 4.0 come from the teacher scoring the Level 4 answer.
A.levelFrom = (s2, s3) => s2 >= .75 && s3 >= .75 ? 3 : s2 >= .75 && s3 >= .25 ? 2.5 : s2 >= .75 ? 2 : s2 >= .4 ? 1.5 : 1;

A.pickItem = (g, r) => { const v = typeof g === 'function' ? g(r) : g[Math.floor(r() * g.length)]; return typeof v === 'function' ? v(r) : v; };
A.groupLevel = g => A.pickItem(g, A.rng(7)).l;
A.checkUI = (el, lesson) => {
  const ck = lesson.check;
  const attempts = () => S.checks[lesson.id] || [];
  const render = () => {
    const at = attempts(), last = at[at.length - 1];
    el.innerHTML = `
      <div class="ckhead">
        <div><p class="kick">Learning target: ${ck.targets.map(t => A.T(t).name).join(' · ')}</p>
        <p>${ck.build ? ck.count() : ck.groups.length} questions${ck.build ? ', mixed from ' + ck.from : ''}. Level 2.0 questions check vocabulary and simpler skills; Level 3.0 questions check the learning target on examples you have not seen. Retake it any time for a new set of questions. Your new score replaces the old one.</p></div>
        <div class="lvlbadge l${Math.floor(last?.lvl || 0)}"><b>${last ? A.fmt(last.lvl) : '–'}</b><span>${last ? A.lvlName(last.lvl) : 'Not yet taken'}</span></div>
      </div>
      ${at.length ? `<p class="small">Attempts: ${at.map(a => A.fmt(a.lvl)).join(', ')}. Your score is your most recent attempt.</p>` : ''}
      <div class="ckbody"><button class="btn" data-act="start">${at.length ? 'Retake the check' : 'Start the check'}</button></div>
      ${ck.l4 ? `<div class="l4${ck.l4ref ? ' l4split' : ''}"><div class="l4main"><h4>Level 4.0 challenge</h4><p>${ck.l4}</p>
        ${A.ask('l4', 'Your Level 4 response', { rows: 5 })}
        <button class="btn ghost" data-act="l4">Submit my Level 4.0 answer</button>
        <p class="small">${S.l4[lesson.id] ? 'Submitted ' + new Date(S.l4[lesson.id].at).toLocaleDateString() + '. Ms. Meyer scores 3.5 and 4.0 from this answer.' : 'Score 3.0 first, then submit. Ms. Meyer scores 3.5 and 4.0 from this answer.'}</p></div>
        ${ck.l4ref ? `<aside class="l4ref" aria-label="Reference">${typeof ck.l4ref === 'function' ? ck.l4ref() : ck.l4ref}</aside>` : ''}</div>` : ''}`;
  };
  const start = () => {
    const r = A.rng(Date.now() % 1e9);
    const items = (ck.build ? ck.build(r) : ck.groups.map(g => A.pickItem(g, r)))
      .map(it => it.num ? it : (() => { const order = shuffle(it.o.map((_, i) => i), r); return { ...it, o: order.map(i => it.o[i]), a: order.indexOf(it.a) }; })());
    const body = A.$('.ckbody', el);
    body.innerHTML = `<form class="ckform">${items.map((it, i) => `<fieldset class="ckq"><legend><span class="tag">${it.l}.0</span> ${it.q}</legend>
      ${it.num ? `<input type="number" step="any" name="q${i}" id="ck-${lesson.id}-${i}" aria-label="Answer">` : it.o.map((o, j) => `<label class="radio"><input type="radio" name="q${i}" value="${j}"> <span>${o}</span></label>`).join('')}
      <p class="fb"></p></fieldset>`).join('')}
      <button class="btn" type="submit">Submit answers</button></form>`;
    A.$('form', body).addEventListener('submit', e => {
      e.preventDefault();
      const f = e.target; let c2 = 0, n2 = 0, c3 = 0, n3 = 0; const log = [];
      items.forEach((it, i) => {
        let ok;
        if (it.num) { const v = parseFloat(f['q' + i].value); ok = !isNaN(v) && Math.abs(v - it.a) <= (it.tol || 0); }
        else { const v = f.querySelector(`input[name=q${i}]:checked`); ok = v && +v.value === it.a; }
        if (it.l === 2) { n2++; if (ok) c2++; } else { n3++; if (ok) c3++; }
        const fs = f.querySelectorAll('.ckq')[i];
        fs.classList.add(ok ? 'right' : 'wrong');
        A.$('.fb', fs).innerHTML = (ok ? '<b>Correct.</b> ' : `<b>Not this time.</b> ${it.num ? 'The answer is ' + it.a + '. ' : 'The answer is “' + it.o[it.a] + '”. '}`) + (it.why || '');
        log.push({ q: it.q.replace(/<[^>]+>/g, ''), l: it.l, ok: !!ok });
      });
      let lvl = A.levelFrom(n2 ? c2 / n2 : 1, n3 ? c3 / n3 : 1), byT = null;
      if (ck.build) { byT = {}; ck.targets.forEach(t => { const mine = items.map((it, i) => ({ it, ok: log[i].ok })).filter(x => x.it.t === t); const k2 = mine.filter(x => x.it.l === 2), k3 = mine.filter(x => x.it.l !== 2);
        byT[t] = { lvl: A.levelFrom(k2.length ? k2.filter(x => x.ok).length / k2.length : 1, k3.length ? k3.filter(x => x.ok).length / k3.length : 1), s2: `${k2.filter(x => x.ok).length}/${k2.length}`, s3: `${k3.filter(x => x.ok).length}/${k3.length}` }; });
        lvl = Math.min(...Object.values(byT).map(x => x.lvl)); }
      (S.checks[lesson.id] = S.checks[lesson.id] || []).push({ at: Date.now(), lvl, s2: `${c2}/${n2}`, s3: `${c3}/${n3}`, log, ...(byT ? { byT } : {}) });
      A.save();
      A.submit({ sheet: 'Mastery Checks', lesson: lesson.title, target: ck.targets.map(t => t + ' ' + A.T(t).name).join('; '), score: byT ? Object.entries(byT).map(([t, x]) => `${t} ${A.fmt(x.lvl)}`).join('; ') : A.fmt(lvl), level2: `${c2}/${n2}`, level3: `${c3}/${n3}`, attempt: S.checks[lesson.id].length, detail: log.map((x, i) => `${i + 1}. [${x.l}.0] ${x.ok ? 'correct' : 'missed'}: ${x.q}`).join('\n') });
      A.$$('input', f).forEach(x => x.disabled = true);
      f.querySelector('button[type=submit]').remove();
      const res = A.h(`<div class="ckres">${byT ? `<p><b>Your new score on each learning target:</b></p><ul>${Object.entries(byT).map(([t, x]) => `<li><b>${t} ${A.T(t).name}: ${A.fmt(x.lvl)} (${A.lvlName(x.lvl)})</b>. Level 2.0 ${x.s2}, Level 3.0 ${x.s3}.</li>`).join('')}</ul><p class="small">These scores replace your earlier scores on these targets in My Mastery.</p>` : `<p><b>Score ${A.fmt(lvl)}: ${A.lvlName(lvl)}.</b> Level 2.0 questions ${c2}/${n2}, Level 3.0 questions ${c3}/${n3}.</p>`}
        <p>${byT ? (lvl >= 3 ? 'You met every learning target on this assessment. Level up!' : 'Look over the feedback above. For any target under 3.0, go back to its lessons, then retake this assessment for a new set of questions.') : lvl >= 3 ? 'You met the learning target. Try the Level 4.0 challenge to go beyond it.' : 'Look over the feedback above, revisit the lesson steps it mentions, then retake the check for a new set of questions.'}</p>
        <button class="btn" type="button">Done</button></div>`);
      f.append(res);
      A.$('button', res).onclick = () => { render(); A.refreshNav && A.refreshNav(); };
    });
  };
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    if (b.dataset.act === 'start') start();
    if (b.dataset.act === 'l4') {
      const at = attempts(), last = at[at.length - 1];
      const txt = S.resp[lesson.id + '.l4']?.text || '';
      if (!last || last.lvl < 3) return A.toast('Score 3.0 on this check first.');
      if (txt.trim().length < 40) return A.toast('Write a fuller response first.');
      S.l4[lesson.id] = { at: Date.now(), text: txt }; A.save(); render();
      A.submit({ sheet: 'Level 4 Answers', lesson: lesson.title, target: ck.targets.join('; '), currentScore: A.fmt(last.lvl), prompt: ck.l4.replace(/<[^>]+>/g, ''), answer: txt });
    }
  });
  render();
};

/* Current level per target: the most recent check result for any lesson on that target.
   Project rubric (self-assessed) counts for T8 until a teacher scores it. */
A.targetLevel = (tid) => {
  let best = null;
  for (const l of A.lessons) {
    if (!l.check || !l.check.targets.includes(tid)) continue;
    for (const a of (S.checks[l.id] || [])) if (!best || a.at > best.at) best = { ...a, lvl: a.byT?.[tid]?.lvl ?? a.lvl, lesson: l };
  }
  if (tid === 'T8') for (const k of ['lesson-5', 'lesson-10', 'lesson-14', 'lesson-21']) {
    const r = S.rubric[k];
    if (r && r.at && (!best || r.at > best.at)) best = { at: r.at, lvl: r.lvl, lesson: A.lesson(k), self: true };
    const so = S.signoff[k];
    if (so && so.at && (!best || so.at > best.at)) best = { at: so.at, lvl: so.score, lesson: A.lesson(k), teacher: true };
  }
  return best;
};
A.evidence = (tid) => {
  const out = [];
  for (const l of A.lessons) if (l.check && l.check.targets.includes(tid)) out.push({ lesson: l, attempts: S.checks[l.id] || [], l4: S.l4[l.id] });
  return out;
};

/* Seeded random numbers, so each check attempt draws its own set of questions */
A.rng = seed => { let t = seed >>> 0; return () => { t += 0x6D2B79F5; let x = Math.imul(t ^ t >>> 15, 1 | t); x ^= x + Math.imul(x ^ x >>> 7, 61 | x); return ((x ^ x >>> 14) >>> 0) / 4294967296; }; };
/* Level Up Assessments draw questions from earlier checks. want: { T2: { l2: 3, l3: 4 } } */
A.levelUp = (from, to, want) => r => {
  const out = [];
  for (const [t, w] of Object.entries(want)) {
    const pool = { 2: [], 3: [] };
    A.lessons.filter(l => l.n >= from && l.n <= to && l.check && !l.check.build && l.check.targets[0] === t)
      .forEach(l => l.check.groups.forEach(g => { const it = A.pickItem(g, r); pool[it.l].push({ ...it, t, q: it.q + ` <span class="small">(Lesson ${l.n})</span>` }); }));
    out.push(...shuffle(pool[2], r).slice(0, w.l2), ...shuffle(pool[3], r).slice(0, w.l3));
  }
  return out;
};
/* ---------- Unit levels (separate from the 1.0-4.0 proficiency scale) ---------- */
A.pct = a => a && a.log && a.log.length ? Math.round(100 * a.log.filter(x => x.ok).length / a.log.length) : 0;
A.unitLevels = [
  { n: 1, name: 'HTML, First Styles and Digital Citizenship', lessons: [1, 2, 3, 4, 5, 6, 7], rule: 'Score 80% or higher on the Level Up Assessment for Lessons 1 to 7.', gate: { type: 'levelup', id: 'levelup-1' } },
  { n: 2, name: 'Images, Classes and Layout', lessons: [8, 9, 10, 11, 12, 13], rule: 'Score 80% or higher on the Level Up Assessment for Lessons 8 to 13.', gate: { type: 'levelup', id: 'levelup-2' } },
  { n: 3, name: 'Design a Page for a User', lessons: [14], rule: 'Ms. Meyer grades your Lesson 14 page.', gate: { type: 'signoff', id: 'lesson-14' } },
  { n: 4, name: 'Build a Website for a Purpose', lessons: [15, 16, 17, 18, 19, 20, 21], rule: 'Ms. Meyer grades your Lesson 21 website.', gate: { type: 'signoff', id: 'lesson-21' } }
];
A.unitLevelStatus = u => {
  if (u.gate.type === 'levelup') { const at = S.checks[u.gate.id] || [], best = at.reduce((m, a) => Math.max(m, A.pct(a)), 0); return { done: best >= 80, best, tries: at.length }; }
  const so = S.signoff[u.gate.id]; return { done: !!(so && so.at), so };
};
const sha = async t => { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); };
// Teacher sign-off: Ms. Meyer types her passcode on the student's device after grading the app.
A.signoffUI = (el, lessonId, onDone) => {
  const l = A.lesson(lessonId);
  const draw = () => {
    const so = S.signoff[lessonId];
    el.innerHTML = so && so.at ? `<p class="small">✅ <b>Graded by Ms. Meyer</b> on ${new Date(so.at).toLocaleDateString()}: <b>${A.fmt(so.score)}</b>${so.note ? ' · ' + A.esc(so.note) : ''}</p>`
      : `<details class="panel signoff"><summary><b>For Ms. Meyer:</b> grade this website</summary>
        <div class="row"><label class="field inline">Score <select class="so-score">${[4, 3.5, 3, 2.5, 2, 1.5, 1].map(v => `<option value="${v}" ${v === 3 ? 'selected' : ''}>${A.fmt(v)}</option>`).join('')}</select></label>
        <label class="field inline">Note (optional) <input class="so-note" autocomplete="off"></label>
        <label class="field inline">Teacher passcode <input class="so-pass" type="password" autocomplete="off"></label>
        <button class="btn" type="button" data-act="so">Save grade</button></div></details>`;
  };
  el.addEventListener('click', async e => {
    if (e.target.dataset.act !== 'so') return;
    const pass = A.$('.so-pass', el).value.trim();
    if (!window.WEBDEV_TEACHER_HASH || await sha('aiml:' + pass) !== window.WEBDEV_TEACHER_HASH) return A.toast('That passcode is not right.');
    const score = +A.$('.so-score', el).value, note = A.$('.so-note', el).value.trim();
    S.signoff[lessonId] = { at: Date.now(), score, note }; A.save();
    A.submit({ sheet: 'Teacher Sign-offs', lesson: (l.n ? 'Lesson ' + l.n + ': ' : '') + l.title, score: A.fmt(score), note });
    A.toast('Grade saved.'); draw(); onDone && onDone();
  });
  draw();
};
}
