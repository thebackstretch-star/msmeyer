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
// Current lesson id. The lesson text is built as the scripts load, so it has to be set before then.
A.cur = document.body?.dataset?.lesson || '';
A.ask = (id, prompt, opts = {}) => {
  const key = (opts.lesson || A.cur) + '.' + id;
  const old = S.resp['.' + id];  // answers saved before December 26, 2026 had no lesson in their name
  if (!S.resp[key] && old && old.prompt === prompt.replace(/<[^>]+>/g, '')) S.resp[key] = old;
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
    s3: ['Match a web design to a user’s needs and explain the match.', 'Write a team plan with clear jobs, deadlines and a way to settle disagreements.', 'Compare two ways to run a project, choose one for the team and defend the choice.', 'Plan a multi-page site: the pages, what goes on each one, and who builds it.'],
    s2: ['Recognize and use the vocabulary: user, problem solving process, wireframe, site map, norms.', 'Tell a step-by-step plan from working in short cycles.', 'Put the steps Define, Prepare, Try and Reflect in order.'] },
  { id: 'T2', name: 'Structure Pages with HTML', lessons: '2, 3', can: 'I can use HTML to give a page content and structure, and find and fix errors in my code.',
    s4: 'Explain why a page’s structure helps people who use screen readers, search engines or other developers, and improve a page’s structure for them.',
    s3: ['Write a page with nested tags: headings in order, paragraphs, and ordered and unordered lists.', 'Predict how a page will look from its HTML.', 'Find and fix syntax errors, and explain what each one broke.'],
    s2: ['Recognize and use the vocabulary: HTML, tag, element, content, structure, heading, list, comment, bug.', 'Identify opening and closing tags, and what belongs in the head and the body.'] },
  { id: 'T3', name: 'Style Pages with CSS', lessons: '6, 9, 11', can: 'I can write CSS rules and classes to control how a page looks.',
    s4: 'Create a consistent style for a whole page, and defend each choice by how it helps people read and use the page.',
    s3: ['Write rule sets that change text, backgrounds, borders and spacing.', 'Use classes to give elements with the same tag different styles.', 'Predict which rule an element follows, and fix a rule that does not work.'],
    s2: ['Recognize and use the vocabulary: CSS, rule set, selector, property, value, margin, padding, class.', 'Identify the selector, property and value in a rule set.'] },
  { id: 'T4', name: 'Digital Footprint and Privacy', lessons: '4', can: 'I can explain how data about people is collected and what happens when it gets out, and choose what is safe to put on a website.',
    s4: 'Take a position on how much data websites should collect or people should share, and defend it with evidence about both the benefits and the risks.',
    s3: ['Combine small clues to show what a stranger could learn, and rewrite a page so it shares nothing that identifies its creator.', 'Explain how websites collect data automatically, and why most visitors do not notice.', 'Analyze a real data breach: how it happened, its legal impact and its ethical impact.'],
    s2: ['Recognize and use the vocabulary: digital footprint, personally identifiable information (PII), cookie, data breach.', 'Pick out examples of PII, such as a full name, address, phone number or school.', 'Tell data a person chose to share from data a website collected automatically.'] },
  { id: 'T5', name: 'Copyright, Images and Sources', lessons: '7, 8, 16', can: 'I can use and cite images and information legally, and judge whether a source can be trusted.',
    s4: 'Write a fair rule for a new problem, such as AI tools trained on other people’s work, and test it on more than one case.',
    s3: ['Explain, with evidence, how intellectual property law can both help and hold back new ideas.', 'Choose the Creative Commons license that fits a creator’s wishes.', 'Add an image with a working file name and useful alt text, and cite its author, title, source and license.', 'Judge a source using several criteria and explain the decision.'],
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
    s3: ['Complete every step: define the user, plan the pages, build with HTML and CSS, get feedback and revise.', 'Write readable code with semantic tags, indentation, comments and clear file names, and keep dated versions that say what changed and why.', 'Test the site in more than one way, including at phone size and for color contrast.', 'Use the rubric to explain the quality of each part.'],
    s2: ['Complete parts of the project: a plan, a page or a style sheet.', 'Recognize the steps of the project process.'] }
];
A.T = id => A.targets.find(t => t.id === id);
A.lvlName = l => l >= 4 ? 'Beyond the target' : l >= 3 ? 'Learning target met' : l >= 2 ? 'Simpler content' : l > 0 ? 'Partial, with help' : 'Not yet assessed';
A.fmt = l => l == null ? '–' : Number(l).toFixed(1);

/* ---------- Ohio's Learning Standards for Computer Science (2022), grades 9-12 Foundational ---------- */
A.standards = {
  'ATP.A.9-12.F.a': 'Define and use appropriate problem solving strategies and visual artifacts to create and refine a solution to a real-world problem.',
  'ATP.M.9-12.F.b': 'Create computational artifacts by systematically organizing, manipulating and/or processing data.',
  'ATP.PD.9-12.F.a': 'Investigate software development methodologies to select the appropriate one for a project to complete as a team.',
  'ATP.PD.9-12.F.b': 'Compare test methodologies to evaluate why each is used and to determine their benefits and costs.',
  'ATP.PD.9-12.F.c': 'Correctly use consistent naming conventions, version control and comments to demonstrate why these are important for future use, maintenance and reuse of code.',
  'IC.SI.9-12.F.b': 'Analyze the collection and generation of data through automated processes to explain the privacy concerns that are not always evident to users.',
  'IC.SLE.9-12.F.a': 'Interpret and analyze breaches in privacy and security to investigate the legal and ethical impact in classical and emerging technologies.',
  'IC.SLE.9-12.F.d': 'Explain the beneficial and harmful effects of intellectual property laws to determine the impacts on innovation.'
};
/* ---------- Mastery checks ----------
   check: { targets:[ids], groups:[ [item variants] or function(r)=>item ], l4:'extension prompt' }
   item: {l:2|3, q, o:[...], a:index, why} or {l, q, num:true, a:number, tol, why} */
A.lessons = A.lessons || [];
A.periods = l => (l.plan || []).length;  // class periods of 40 minutes. Start Here and the pretest are done before class or at home.
A.lesson = id => A.lessons.find(l => l.id === id);

const shuffle = (arr, r) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// 3.0 = Level 2 and Level 3 items correct; 2.5 = 2.0 plus partial 3.0; 2.0 = Level 2 items only; 1.5 = partial 2.0; 1.0 = little success.
// 3.5 and 4.0 come from the teacher scoring the Level 4 answer.
A.levelFrom = (s2, s3) => s2 >= .75 && s3 >= .75 ? 3 : s2 >= .75 && s3 >= .25 ? 2.5 : s2 >= .75 ? 2 : s2 >= .4 ? 1.5 : 1;

A.pickItem = (g, r) => { const v = typeof g === 'function' ? g(r) : g[Math.floor(r() * g.length)]; return typeof v === 'function' ? v(r) : v; };
A.groupLevel = g => A.pickItem(g, A.rng(7)).l;
/* ---------- Proof for a 3.0 ----------
   Questions alone can show 2.5 at most. A 3.0 also needs finished work from the lesson:
   check.proof = { labs: [[lab key, name]], asks: [[answer id, name]] }.
   A lab counts once every task was done. An answer counts once it has 40 or more characters and the lesson work was submitted. */
// Passing the multiple choice pretest stands in for the code in Lessons 2 and 3, because those students skip both lessons.
const PRETEST = { 'lesson-2': 1, 'lesson-3': 1 };
A.proof = l => {
  const p = l.check && l.check.proof; if (!p) return { ok: true, need: [] };
  if (PRETEST[l.id] && (S.checks.pretest || []).some(A.luPass)) return { ok: true, need: [{ ok: true, text: 'Pass the pretest' }] };
  const need = (p.labs || []).map(([k, name]) => ({ ok: !!S.labs[k]?.all, text: `Finish every task in the Web Lab “${name}”` }));
  if (p.asks) {
    const left = p.asks.filter(([id]) => (S.resp[l.id + '.' + id]?.text || '').trim().length < 40);
    need.push({ ok: !left.length && !!S.done[l.id], text: `Write full answers and submit your lesson work: ${p.asks.map(a => a[1]).join(', ')}` });
  }
  return { ok: need.every(n => n.ok), need };
};
A.eff = (l, lvl) => lvl >= 3 && !A.proof(l).ok ? 2.5 : lvl;
// When the finished work arrives after the questions, the score goes up and Ms. Meyer gets a new row.
A.proofDone = id => {
  const l = A.lesson(id); if (!l || !l.check) return;
  const last = (S.checks[l.id] || []).slice(-1)[0];
  if (last && last.capped && A.proof(l).ok) {
    delete last.capped; A.save();
    A.submit({ sheet: 'Mastery Checks', lesson: l.title, target: l.check.targets.map(t => t + ' ' + A.T(t).name).join('; '), score: A.fmt(last.lvl), level2: last.s2, level3: last.s3, attempt: S.checks[l.id].length, finishedWork: 'yes', detail: 'Score went up: the student finished the work this lesson needs for a 3.0.' });
    A.toast('You finished the work for this lesson. Your score is now 3.0.');
  }
  document.dispatchEvent(new CustomEvent('proof'));
};

A.checkUI = (el, lesson) => {
  const ck = lesson.check;
  const attempts = () => S.checks[lesson.id] || [];
  const badge = last => { if (ck.build) { const p = last ? A.pct(last) : 0, ok = last && A.luPass(last); return `<div class="lvlbadge l${last ? (ok ? 3 : 1) : 0}"><b>${last ? p + '%' : '–'}</b><span>${last ? (ok ? 'Passed' : 'Need to revisit') : 'Not yet taken'}</span></div>`; }
    const v = last ? A.eff(lesson, last.lvl) : 0; return `<div class="lvlbadge l${Math.floor(v)}"><b>${last ? A.fmt(v) : '–'}</b><span>${last ? A.lvlName(v) : 'Not yet taken'}</span></div>`; };
  const proofBox = last => { if (!ck.proof) return ''; const p = A.proof(lesson), q = last && last.lvl >= 3; return `<p><b>A 3.0 on this lesson needs both:</b></p><ul class="proof"><li class="${q ? 'ok' : ''}"><span>${q ? '✓' : '○'}</span>Score 3.0 on the questions below</li>${p.need.map(n => `<li class="${n.ok ? 'ok' : ''}"><span>${n.ok ? '✓' : '○'}</span>${n.text}</li>`).join('')}</ul>${q && !p.ok ? '<p class="small">Your answers are at 3.0. Your score shows 2.5 until the work is finished, then it goes up by itself.</p>' : ''}`; };
  const render = () => {
    const at = attempts(), last = at[at.length - 1];
    el.innerHTML = `
      <div class="ckhead">
        <div><p class="kick">Learning target: ${ck.targets.map(t => A.T(t).name).join(' · ')}</p>
        <p>${ck.build ? ck.count() : ck.groups.length} questions${ck.build ? ', mixed from ' + ck.from : ''}. ${ck.build ? `Get <b>80% or higher</b> correct to pass${ck.targets.length > 1 ? ', with at least 60% on each learning target' : ''}. It tells you which questions you missed, but not the answers. Retake it any time for a new set of questions.` : 'Level 2.0 questions check vocabulary and simpler skills. Level 3.0 questions check the learning target on examples you have not seen. The check tells you which questions you missed, but not the answers: go back to the lesson to work them out. Retake it any time. Your new score replaces the old one.'}</p></div>
        <div class="ckbadge">${badge(last)}</div>
      </div>
      <div class="ckproof">${proofBox(last)}</div>
      ${at.length ? `<p class="small">Attempts: ${at.map(a => ck.build ? A.pct(a) + '%' : A.fmt(a.lvl)).join(', ')}.${ck.build ? '' : ' Your question score is your most recent attempt.'}</p>` : ''}
      <div class="ckbody"><button class="btn" data-act="start">${at.length ? 'Retake the check' : 'Start the check'}</button></div>
      ${ck.l4 ? `<div class="l4${ck.l4ref ? ' l4split' : ''}"><div class="l4main"><h4>Level 4.0 challenge</h4><p>${ck.l4}</p>
        ${A.ask('l4', 'Your Level 4 response', { rows: 5 })}
        <button class="btn ghost" data-act="l4">Submit my Level 4.0 answer</button>
        <p class="small">${S.l4[lesson.id] ? 'Submitted ' + new Date(S.l4[lesson.id].at).toLocaleDateString() + '. Ms. Meyer scores 3.5 and 4.0 from this answer.' : 'Reach a 3.0 on this lesson first, then submit. Ms. Meyer scores 3.5 and 4.0 from this answer.'}</p></div>
        ${ck.l4ref ? `<aside class="l4ref" aria-label="Reference">${typeof ck.l4ref === 'function' ? ck.l4ref() : ck.l4ref}</aside>` : ''}</div>` : ''}`;
  };
  document.addEventListener('proof', () => { const last = attempts().slice(-1)[0]; A.$('.ckbadge', el).innerHTML = badge(last); A.$('.ckproof', el).innerHTML = proofBox(last); });
  const start = () => {
    const r = A.rng(Date.now() % 1e9);
    // A retake uses the version of each question that the student did not see last time.
    const seen = attempts().slice(-1)[0]?.v, v = ck.build ? null : ck.groups.map((g, i) => seen && g.length > 1 ? (seen[i] + 1) % g.length : Math.floor(r() * g.length));
    const items = (ck.build ? ck.build(r) : ck.groups.map((g, i) => g[v[i]]))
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
        A.$('.fb', fs).innerHTML = ok ? '<b>Correct.</b> ' + (it.why || '') : '<b>Not this time.</b> Go back to the lesson and work out why your choice does not fit.';
        log.push({ q: it.q.replace(/<[^>]+>/g, ''), l: it.l, ok: !!ok });
      });
      let lvl = A.levelFrom(n2 ? c2 / n2 : 1, n3 ? c3 / n3 : 1), byT = null;
      if (ck.build) { byT = {}; ck.targets.forEach(t => { const mine = items.map((it, i) => ({ it, ok: log[i].ok })).filter(x => x.it.t === t); const k2 = mine.filter(x => x.it.l === 2), k3 = mine.filter(x => x.it.l !== 2);
        byT[t] = { lvl: A.levelFrom(k2.length ? k2.filter(x => x.ok).length / k2.length : 1, k3.length ? k3.filter(x => x.ok).length / k3.length : 1), s2: `${k2.filter(x => x.ok).length}/${k2.length}`, s3: `${k3.filter(x => x.ok).length}/${k3.length}` }; });
        lvl = Math.min(...Object.values(byT).map(x => x.lvl)); }
      (S.checks[lesson.id] = S.checks[lesson.id] || []).push({ at: Date.now(), lvl, s2: `${c2}/${n2}`, s3: `${c3}/${n3}`, log, ...(v ? { v } : {}), ...(byT ? { byT } : {}) });
      const now = attempts().slice(-1)[0], got = byT ? lvl : A.eff(lesson, lvl), pass = byT && A.luPass(now); if (got < lvl) now.capped = true;
      A.save(); setTimeout(() => document.dispatchEvent(new CustomEvent('proof')));
      A.submit({ sheet: 'Mastery Checks', lesson: lesson.title, ...(byT ? { percent: A.pct(now) + '%', result: pass ? 'Passed' : 'Need to revisit' } : {}), target: ck.targets.map(t => t + ' ' + A.T(t).name).join('; '), score: byT ? Object.entries(byT).map(([t, x]) => `${t} ${A.fmt(x.lvl)}`).join('; ') : A.fmt(got), ...(ck.proof ? { finishedWork: A.proof(lesson).ok ? 'yes' : 'not yet' } : {}), level2: `${c2}/${n2}`, level3: `${c3}/${n3}`, attempt: S.checks[lesson.id].length, detail: log.map((x, i) => `${i + 1}. [${x.l}.0] ${x.ok ? 'correct' : 'missed'}: ${x.q}`).join('\n') });
      A.$$('input', f).forEach(x => x.disabled = true);
      f.querySelector('button[type=submit]').remove();
      const right = log.filter(x => x.ok).length;
      const res = A.h(`<div class="ckres">${byT ? `<p class="${pass ? 'ok' : 'warn'}"><b>${pass ? 'Passed!' : 'Need to revisit.'}</b> You got ${right} of ${log.length} correct (${A.pct(now)}%).${pass ? (ck.passText ? ' ' + ck.passText : '') : ` You need 80% or higher${ck.targets.length > 1 ? ', with at least 60% on each learning target' : ''}. Review the lessons for the questions you missed, then retake it.`}</p><ul>${A.byTarget(now).map(x => `<li>${x.t} ${A.T(x.t).name}: ${x.right} of ${x.n} correct${x.right / x.n < .6 ? ' <b class="warn">(review this one)</b>' : ''}</li>`).join('')}</ul>`
        : `<p><b>Score ${A.fmt(got)}: ${A.lvlName(got)}.</b> Level 2.0 questions ${c2}/${n2}, Level 3.0 questions ${c3}/${n3}.</p><p>${got >= 3 ? 'You met the learning target. Try the Level 4.0 challenge to go beyond it.' : lvl >= 3 ? 'Your answers are at 3.0. Finish the work listed at the top of this check, and your score goes up to 3.0.' : 'Go back to the lesson steps for the questions you missed, then retake the check for a new set of questions.'}</p>`}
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
      if (!last || A.eff(lesson, last.lvl) < 3) return A.toast('Reach a 3.0 on this lesson first.');
      if (txt.trim().length < 40) return A.toast('Write a fuller response first.');
      S.l4[lesson.id] = { at: Date.now(), text: txt }; A.save(); render();
      A.submit({ sheet: 'Level 4 Answers', lesson: lesson.title, target: ck.targets.join('; '), currentScore: A.fmt(last.lvl), prompt: ck.l4.replace(/<[^>]+>/g, ''), answer: txt });
    }
  });
  render();
};

/* A lesson's score on one target: the most recent of its own check and any Level Up or pretest that covers it. */
A.lessonScore = (l, tid) => {
  let a = (S.checks[l.id] || []).slice(-1)[0] || null, lvl = a ? a.lvl : null;
  for (const u of A.lessons) if (u.check?.build && u.check.covers && l.n >= u.check.covers[0] && l.n <= u.check.covers[1])
    for (const x of (S.checks[u.id] || [])) if (x.byT?.[tid] && (!a || x.at > a.at)) { a = x; lvl = x.byT[tid].lvl; }
  return a ? { at: a.at, lvl: A.eff(l, lvl), lesson: l } : null;
};
/* Current level per target: the LOWEST lesson score, so one strong lesson cannot hide a gap in another.
   T8 is the most recent project. Ms. Meyer's grade counts over a self-score for the same project. */
A.targetLevel = (tid) => {
  if (tid === 'T8') {
    let best = null;
    for (const k of ['lesson-5', 'lesson-10', 'lesson-14', 'lesson-21']) {
      const r = S.rubric[k], so = S.signoff[k];
      if (so && so.at) best = { at: so.at, lvl: so.score, lesson: A.lesson(k), teacher: true };
      else if (r && r.at) best = { at: r.at, lvl: r.lvl, lesson: A.lesson(k), self: true };
    }
    return best;
  }
  const ls = A.lessons.filter(l => l.n && l.check && !l.check.build && l.check.targets.includes(tid)), got = ls.map(l => A.lessonScore(l, tid)).filter(Boolean);
  return got.length ? { ...got.reduce((m, x) => x.lvl < m.lvl ? x : m), scored: got.length, of: ls.length } : null;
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
/* ---------- Passing a Level Up ---------- 80% or higher in all, and at least 60% on each learning target */
A.byTarget = a => Object.entries(a.byT || {}).map(([t, x]) => { const [r2, n2] = x.s2.split('/').map(Number), [r3, n3] = x.s3.split('/').map(Number); return { t, right: r2 + r3, n: n2 + n3 }; });
A.luPass = a => A.pct(a) >= 80 && A.byTarget(a).every(x => x.right / x.n >= .6);
/* ---------- Unit levels (separate from the 1.0-4.0 proficiency scale) ---------- */
A.pct = a => a && a.log && a.log.length ? Math.round(100 * a.log.filter(x => x.ok).length / a.log.length) : 0;
A.unitLevels = [
  { n: 1, name: 'HTML, First Styles and Digital Citizenship', lessons: [1, 2, 3, 4, 5, 6, 7], rule: 'Score 80% or higher on the Level Up Assessment for Lessons 1 to 7, with at least 60% on each learning target.', gate: { type: 'levelup', id: 'levelup-1' } },
  { n: 2, name: 'Images, Classes and Layout', lessons: [8, 9, 10, 11, 12, 13], rule: 'Score 80% or higher on the Level Up Assessment for Lessons 8 to 13, with at least 60% on each learning target.', gate: { type: 'levelup', id: 'levelup-2' } },
  { n: 3, name: 'Design a Page for a User', lessons: [14], rule: 'Ms. Meyer grades your Lesson 14 page.', gate: { type: 'signoff', id: 'lesson-14' } },
  { n: 4, name: 'Build a Website for a Purpose', lessons: [15, 16, 17, 18, 19, 20, 21], rule: 'Ms. Meyer grades your Lesson 21 website.', gate: { type: 'signoff', id: 'lesson-21' } }
];
A.unitLevelStatus = u => {
  if (u.gate.type === 'levelup') { const at = S.checks[u.gate.id] || [], best = at.reduce((m, a) => Math.max(m, A.pct(a)), 0); return { done: at.some(A.luPass), best, tries: at.length }; }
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
