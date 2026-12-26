/* Core: saved work, small UI helpers, learning targets and mastery checks. */
{
const A = window.A = window.A || {};
A.$ = (s, r = document) => r.querySelector(s);
A.$$ = (s, r = document) => [...r.querySelectorAll(s)];
A.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
A.h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

/* ---------- Saved work (this browser only) ---------- */
const KEY = 'aiml-unit-v1';
let S = {};
try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
const fill = () => { for (const k of ['resp', 'checks', 'l4', 'done', 'logs', 'surveys', 'rubric', 'misc', 'signoff']) S[k] = S[k] || {}; for (const k of ['models', 'apps', 'datasets']) S[k] = S[k] || []; S.name = S.name || ''; };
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
A.ENDPOINT = window.AIML_ENDPOINT || '';
const getL = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
const putL = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
A.student = () => ({ name: getL('csf-student-name'), period: getL('csf-student-period') });
A.setStudent = (n, p) => { putL('csf-student-name', n.trim()); putL('csf-student-period', p.trim()); };
const QK = 'aiml-queue';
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
  const q = queue(); q.push({ unit: 'AI & Machine Learning', name: st.name || '(no name)', period: st.period || '', ...data }); putL(QK, JSON.stringify(q));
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
  { id: 'T1', name: 'How Machines Learn', lessons: '1, 2, 5', can: 'I can explain how a machine learning model learns from labeled examples to make predictions, and tell supervised from unsupervised learning.',
    s4: 'Predict how a change to the training data (more examples, mislabeled examples, one-sided examples) will change what a model learns, and explain why.',
    s3: ['Explain how a model uses labeled training data to make a prediction about new data.', 'Sort new scenarios into supervised or unsupervised learning and justify the choice.', 'Use a dividing line or nearest neighbors to classify a new item on a graph.'],
    s2: ['Recognize and use the vocabulary: artificial intelligence, machine learning, training data, label, feature, model, prediction, supervised, unsupervised.', 'Identify the label and the features in a simple example.'] },
  { id: 'T2', name: 'Patterns in Data', lessons: '4, 5, 11', can: 'I can find patterns in data and use them to make and check predictions.',
    s4: 'Judge which questions or columns are useful or useless for a prediction and justify the choice with evidence from the data.',
    s3: ['Use hot spots in a table of survey data to make a recommendation.', 'Predict a number by finding the most similar rows and averaging their values.', 'Calculate accuracy for numerical predictions using a tolerance (exact, within 5, within 20).'],
    s2: ['Recognize and use the vocabulary: pattern, trend, hot spot, similarity, average, tolerance.', 'Find the largest value or hot spot in a small table.'] },
  { id: 'T3', name: 'Train and Evaluate Models', lessons: '6, 9, 12, 15', can: 'I can choose a label and features to train a model, and use accuracy to improve it.',
    s4: 'Explain why some features raise accuracy and others do not, and how accuracy is measured for categories compared with numbers.',
    s3: ['Choose features that relate to the label to train a model that meets an accuracy goal.', 'Train a model that predicts a number and judge its accuracy.', 'Use a chart of a feature against the label to decide whether to use that feature.'],
    s2: ['Recognize and use the vocabulary: label, feature, training data, testing data, accuracy, categorical data, numerical data.', 'Read a model\u2019s accuracy and name its label and features.'] },
  { id: 'T4', name: 'Model Cards, Bias and Limits', lessons: '8, 9, 10, 19', can: 'I can document a model with a model card and evaluate it for bias and limitations.',
    s4: 'Identify where the bias in a model comes from and recommend specific changes to the data or the model that would reduce it.',
    s3: ['Complete a model card with an intended use and specific limitations and warnings.', 'Use model cards to decide whether a model is fair and safe for a use, and explain the decision.', 'Spot when a feature such as a neighborhood causes unfair predictions.'],
    s2: ['Recognize and use the vocabulary: model card, bias, intended use, limitations, warnings, representative data.', 'Find the intended use, limitations and data information on a model card.'] },
  { id: 'T5', name: 'Build Apps That Use Models', lessons: '7, 10, 13, 20', can: 'I can design a user-friendly app that uses a trained model.',
    s4: 'Improve an app for real users based on testing, and explain how each design choice helps the user.',
    s3: ['Build an app with a welcome screen, clear questions for each feature and a styled result screen.', 'Use an if-statement to respond differently to different predictions.', 'Show model card information (accuracy, intended use, warnings) to users.'],
    s2: ['Recognize and use the vocabulary: import, screen, event, if-statement, user interface, user experience.', 'Import a model into an app and change its text and colors.'] },
  { id: 'T6', name: 'Collect and Prepare Data', lessons: '17, 18, 19', can: 'I can plan a survey and clean the data it collects so a model can learn from it.',
    s4: 'Diagnose why a dataset produces a poor model and design a data collection plan that avoids the problem.',
    s3: ['Write a survey with answer choices for each feature and one question for the label.', 'Find and fix errors in a dataset (inconsistent answers, blanks, typos, words in a number column).', 'Recognize too little data, one-sided data and unhelpful questions.'],
    s2: ['Recognize and use the vocabulary: survey, response, dataset, column, row, clean data, outlier.', 'Write a survey question with answer choices.'] },
  { id: 'T7', name: 'AI in Society and Ethics', lessons: '3, 14, 16', can: 'I can explain how AI affects different people and propose ethical guidelines for it.',
    s4: 'Weigh benefits and harms of an AI technology from several viewpoints and defend a guideline with evidence from research.',
    s3: ['Explain how an AI technology helps some users and could harm others.', 'Write a guideline (code of ethics principle) that addresses a specific ethical issue.', 'Write an issue statement for a community problem using the 5 Whys.'],
    s2: ['Recognize and use the vocabulary: ethics, privacy, fairness, accountability, stakeholder, issue statement.', 'Name one benefit and one harm of an AI technology.'] },
  { id: 'T8', name: 'Design an AI App (Project)', lessons: '15, 21', can: 'I can design, build and test a machine learning app that addresses an issue I care about.',
    s4: 'The project shows careful choices at every step, and the reflection gives specific, evidence-based improvements to the data, the model and the app.',
    s3: ['Complete every step: issue statement, data collection, a trained model with a model card, a working app, and testing with a user.', 'Use the rubric to explain the quality of each part.'],
    s2: ['Complete parts of the project: an issue, data, a model or an app.', 'Recognize the steps of the project process.'] }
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
        <p>${ck.build ? ck.count() : ck.groups.length} questions${ck.build ? ', mixed from ' + ck.from : ''}${ck.write ? ', plus one short written answer that Ms. Meyer reads' : ''}. ${ck.build ? `Get <b>80% or higher</b> correct to pass. The assessment tells you which questions you missed, but not the answers. Retake it any time for a new set of questions.</p></div>` : `Level 2.0 questions check vocabulary and simpler skills; Level 3.0 questions check the learning target on examples you have not seen. The check tells you which questions you missed, but not the answers: go back to the lesson to work them out. Retake it any time for a new set of questions. Your new score replaces the old one.</p></div>`}
        ${ck.build ? `<div class="lvlbadge l${last ? (A.pct(last) >= 80 ? 3 : 1) : 0}"><b>${last ? A.pct(last) + '%' : '–'}</b><span>${last ? (A.pct(last) >= 80 ? 'Passed' : 'Need to revisit') : 'Not yet taken'}</span></div>` : `<div class="lvlbadge l${Math.floor(last?.lvl || 0)}"><b>${last ? A.fmt(last.lvl) : '–'}</b><span>${last ? A.lvlName(last.lvl) + (last.pending ? '<br><i>pending review</i>' : '') : 'Not yet taken'}</span></div>`}
      </div>
      ${last && last.pending ? `<p class="small pendnote">Your 3.0 is <b>pending</b> until Ms. Meyer reads your written answer. If it shows your reasoning, the 3.0 is final. If not, it becomes 2.5 and you can retake the check.</p><div class="wreview"></div>` : ''}
      ${last && last.reviewed ? `<p class="small">${last.reviewed.ok ? '✅ Ms. Meyer accepted your written answer.' : '✏️ Ms. Meyer reviewed your written answer: not yet. Your score is 2.5. Retake the check for a new set of questions.'}${last.reviewed.note ? ' Note: ' + A.esc(last.reviewed.note) : ''}</p>` : ''}
      ${at.length ? (ck.build ? `<p class="small">Attempts: ${at.map(a => A.pct(a) + '%').join(', ')}.</p>` : `<p class="small">Attempts: ${at.map(a => A.fmt(a.lvl)).join(', ')}. Your score is your most recent attempt.</p>`) : ''}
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
    const wq = !ck.build && ck.write ? (Array.isArray(ck.write) ? ck.write[Math.floor(r() * ck.write.length)] : ck.write) : '';
    const body = A.$('.ckbody', el);
    body.innerHTML = `<form class="ckform">${items.map((it, i) => `<fieldset class="ckq"><legend><span class="tag">${it.l}.0</span> ${it.q}</legend>
      ${it.num ? `<input type="number" step="any" name="q${i}" id="ck-${lesson.id}-${i}" aria-label="Answer">` : it.o.map((o, j) => `<label class="radio"><input type="radio" name="q${i}" value="${j}"> <span>${o}</span></label>`).join('')}
      <p class="fb"></p></fieldset>`).join('')}
      ${wq ? `<fieldset class="ckq ckw"><legend><span class="tag">3.0</span> <b>Written answer.</b> ${wq}</legend>
        <textarea name="written" rows="4" required minlength="60" placeholder="Answer in 2 to 4 sentences. Use evidence or an example."></textarea>
        <p class="small">Required. Ms. Meyer reads this before a 3.0 is final.</p></fieldset>` : ''}
      <button class="btn" type="submit">Submit answers</button></form>`;
    A.$('form', body).addEventListener('submit', e => {
      e.preventDefault();
      const f = e.target; let c2 = 0, n2 = 0, c3 = 0, n3 = 0; const log = [];
      const wtxt = wq ? f.written.value.trim() : '';
      if (wq && wtxt.length < 60) { A.toast('Write a fuller answer to the written question (2 to 4 sentences).'); return f.written.focus(); }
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
      const pending = !!wq && lvl >= 3;
      (S.checks[lesson.id] = S.checks[lesson.id] || []).push({ at: Date.now(), lvl, s2: `${c2}/${n2}`, s3: `${c3}/${n3}`, log, ...(byT ? { byT } : {}), ...(wq ? { written: { q: wq.replace(/<[^>]+>/g, ''), text: wtxt } } : {}), ...(pending ? { pending: true } : {}) });
      A.save();
      A.submit({ sheet: 'Mastery Checks', lesson: lesson.title, ...(byT ? { percent: A.pct({ log }) + '%', result: A.pct({ log }) >= 80 ? 'Passed' : 'Need to revisit' } : {}), target: ck.targets.map(t => t + ' ' + A.T(t).name).join('; '), score: byT ? Object.entries(byT).map(([t, x]) => `${t} ${A.fmt(x.lvl)}`).join('; ') : A.fmt(lvl), level2: `${c2}/${n2}`, level3: `${c3}/${n3}`, attempt: S.checks[lesson.id].length, ...(wq ? { writtenQuestion: wq.replace(/<[^>]+>/g, ''), writtenAnswer: wtxt, status: pending ? '3.0 pending your review' : '' } : {}), detail: log.map((x, i) => `${i + 1}. [${x.l}.0] ${x.ok ? 'correct' : 'missed'}: ${x.q}`).join('\n') });
      A.$$('input', f).forEach(x => x.disabled = true);
      f.querySelector('button[type=submit]').remove();
      const pc = Math.round(100 * log.filter(x => x.ok).length / log.length), pass = pc >= 80;
      const res = A.h(`<div class="ckres">${byT ? `<p class="${pass ? 'ok' : 'warn'}"><b>${pass ? 'Passed!' : 'Need to revisit.'}</b> You got ${log.filter(x => x.ok).length} of ${log.length} correct (${pc}%). ${pass ? '' : 'You need 80% or higher to pass. Review the lessons for the questions you missed, then retake it for a new set of questions.'}</p><ul>${ck.targets.map(t => { const mine = items.map((it, i) => ({ it, ok: log[i].ok })).filter(x => x.it.t === t); return `<li>${t} ${A.T(t).name}: ${mine.filter(x => x.ok).length} of ${mine.length} correct</li>`; }).join('')}</ul>` : `<p><b>Score ${A.fmt(lvl)}: ${A.lvlName(lvl)}.</b> Level 2.0 questions ${c2}/${n2}, Level 3.0 questions ${c3}/${n3}.${pending ? ' <b>Pending:</b> Ms. Meyer will read your written answer before the 3.0 is final.' : ''}</p>`}
        <p>${byT ? '' : lvl >= 3 ? 'You met the learning target. Try the Level 4.0 challenge to go beyond it.' : 'Look over the feedback above, revisit the lesson steps it mentions, then retake the check for a new set of questions.'}</p>
        <button class="btn" type="button">Done</button></div>`);
      f.append(res);
      A.$('button', res).onclick = () => { render(); mountReview(); A.refreshNav && A.refreshNav(); };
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
      S.l4[lesson.id] = { at: Date.now(), text: txt }; A.save(); render(); mountReview();
      A.submit({ sheet: 'Level 4 Answers', lesson: lesson.title, target: ck.targets.join('; '), currentScore: A.fmt(last.lvl), prompt: ck.l4.replace(/<[^>]+>/g, ''), answer: txt });
    }
  });
  const mountReview = () => {
    const box = A.$('.wreview', el); if (!box) return;
    const at = attempts(), last = at[at.length - 1];
    box.innerHTML = `<details class="panel signoff"><summary><b>For Ms. Meyer:</b> review the written answer</summary>
      <p class="small"><b>Question:</b> ${A.esc(last.written.q)}</p><blockquote>${A.esc(last.written.text)}</blockquote>
      <div class="row"><label class="field inline">Decision <select class="wr-ok"><option value="1">Accept: 3.0 is final</option><option value="0">Not yet: change to 2.5</option></select></label>
      <label class="field inline">Note (optional) <input class="wr-note" autocomplete="off"></label>
      <label class="field inline">Teacher passcode <input class="wr-pass" type="password" autocomplete="off"></label>
      <button class="btn" type="button" data-act="wr">Save review</button></div></details>`;
  };
  el.addEventListener('click', async e => {
    if (e.target.dataset.act !== 'wr') return;
    if (!(await A.teacherOK(A.$('.wr-pass', el).value.trim()))) return A.toast('That passcode is not right.');
    const at = attempts(), last = at[at.length - 1], ok = A.$('.wr-ok', el).value === '1', note = A.$('.wr-note', el).value.trim();
    last.reviewed = { at: Date.now(), ok, note }; delete last.pending; if (!ok) last.lvl = 2.5;
    A.save(); A.submit({ sheet: 'Written Reviews', lesson: lesson.title, decision: ok ? 'Accepted (3.0 final)' : 'Not yet (2.5)', note, question: last.written.q, answer: last.written.text });
    A.toast('Review saved.'); render(); mountReview(); A.refreshNav && A.refreshNav();
  });
  render();
  mountReview();
};

/* Current level per target: the most recent check result for any lesson on that target.
   Project rubric (self-assessed) counts for T8 until a teacher scores it. */
A.targetLevel = (tid) => {
  let best = null;
  for (const l of A.lessons) {
    if (!l.check || !l.check.targets.includes(tid)) continue;
    for (const a of (S.checks[l.id] || [])) if (!best || a.at > best.at) best = { ...a, lvl: a.byT?.[tid]?.lvl ?? a.lvl, lesson: l };
  }
  if (tid === 'T8') for (const k of ['lesson-15', 'lesson-21']) {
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

/* ---------- Tiny SVG charts ---------- */
A.palette = ['#0b7a5a', '#2f5bd3', '#d9480f', '#9c36b5', '#c79100', '#0b8fa3', '#c2255c', '#5c7cfa'];
A.colorFor = (values) => { const m = {}; values.forEach((v, i) => m[v] = A.palette[i % A.palette.length]); return m; };
A.legend = (colors) => `<div class="legend">${Object.entries(colors).map(([k, c]) => `<span><i style="background:${c}"></i>${A.esc(k)}</span>`).join('')}</div>`;

// Stacked horizontal bars: one row per feature value, split by label value
A.chartStack = (rows, feat, label) => {
  const { fv, lv, t } = A.ml.crosstab(rows, feat, label), col = A.colorFor(lv);
  return `${A.legend(col)}<div class="stack-chart">${fv.map(f => {
    const tot = lv.reduce((s, l) => s + t[f][l], 0) || 1;
    return `<div class="srow"><span class="slab">${A.esc(f)}</span><div class="sbar">${lv.map(l => t[f][l] ? `<i style="width:${t[f][l] / tot * 100}%;background:${col[l]}" title="${A.esc(l)}: ${t[f][l]}"></i>` : '').join('')}</div><span class="sn">${tot}</span></div>`;
  }).join('')}</div>`;
};
// Scatter: numeric x vs label (numeric y or category rows)
A.chartScatter = (rows, x, y, yIsNum) => {
  const W = 560, H = 260, P = 40;
  const xs = rows.map(r => +r[x]).filter(v => !isNaN(v));
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  const sx = v => P + (v - x0) / ((x1 - x0) || 1) * (W - P - 10);
  let pts = '', axes = '', cats = [];
  if (yIsNum) {
    const ys = rows.map(r => +r[y]); const y0 = Math.min(...ys), y1 = Math.max(...ys);
    const sy = v => H - P + 10 - (v - y0) / ((y1 - y0) || 1) * (H - P - 10);
    pts = rows.map(r => `<circle cx="${sx(+r[x]).toFixed(1)}" cy="${sy(+r[y]).toFixed(1)}" r="3.5" fill="var(--acc2)" opacity=".55"/>`).join('');
    axes = `<text x="4" y="14" class="ax">${A.esc(y)} ${y1}</text><text x="4" y="${H - P + 10}" class="ax">${y0}</text>`;
  } else {
    cats = A.ml.values(rows, y).map(String); const col = A.colorFor(cats);
    const band = (H - P) / cats.length;
    pts = rows.map((r, i) => { const c = cats.indexOf(String(r[y])); return c < 0 || isNaN(+r[x]) ? '' : `<circle cx="${sx(+r[x]).toFixed(1)}" cy="${(10 + band * c + band / 2 + ((i * 37) % 13 - 6) * band / 20).toFixed(1)}" r="3.5" fill="${col[cats[c]]}" opacity=".6"/>`; }).join('');
    axes = cats.map((c, i) => `<text x="${W - 6}" y="${10 + band * i + band / 2 - 8}" text-anchor="end" class="ax">${A.esc(c)}</text>`).join('');
  }
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="${A.esc(x)} compared with ${A.esc(y)}">
    <line x1="${P}" y1="${H - P + 12}" x2="${W - 10}" y2="${H - P + 12}" stroke="currentColor" opacity=".3"/>${axes}${pts}
    <text x="${P}" y="${H - 6}" class="ax">${x0}</text><text x="${W - 10}" y="${H - 6}" text-anchor="end" class="ax">${x1}</text>
    <text x="${(W + P) / 2}" y="${H - 6}" text-anchor="middle" class="ax">${A.esc(x)}</text></svg>`;
};
// Numeric label by category feature: dot strip per category
A.chartStrip = (rows, feat, label) => {
  const cats = A.ml.values(rows, feat).map(String), ys = rows.map(r => +r[label]);
  const y0 = Math.min(...ys), y1 = Math.max(...ys);
  return `<div class="stack-chart">${cats.map(c => {
    const rs = rows.filter(r => String(r[feat]) === c), avg = rs.reduce((s, r) => s + (+r[label]), 0) / (rs.length || 1);
    return `<div class="srow"><span class="slab">${A.esc(c)}</span><div class="sbar strip">${rs.slice(0, 120).map((r, i) => `<b style="left:${((+r[label] - y0) / ((y1 - y0) || 1) * 100).toFixed(1)}%"></b>`).join('')}<em style="left:${((avg - y0) / ((y1 - y0) || 1) * 100).toFixed(1)}%" title="average"></em></div><span class="sn">avg ${avg.toFixed(1)}</span></div>`;
  }).join('')}<p class="small">Each dot is one row, placed by ${A.esc(label)} (${y0} on the left to ${y1} on the right). The tall mark is the average.</p></div>`;
};
A.relChart = (ds, feat, label) => {
  const fn = A.ml.colType(ds, feat) === 'num', ln = A.ml.colType(ds, label) === 'num';
  const rows = ds.rows.filter(r => r[feat] !== '' && r[label] !== '');
  if (fn) return A.chartScatter(rows, feat, label, ln);
  if (ln) return A.chartStrip(rows, feat, label);
  return A.chartStack(rows, feat, label);
};

/* Simple hash for report check codes */
A.hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36).toUpperCase(); };
/* ---------- Unit levels (separate from the 1.0-4.0 proficiency scale) ---------- */
A.pct = a => a && a.log && a.log.length ? Math.round(100 * a.log.filter(x => x.ok).length / a.log.length) : 0;
A.unitLevels = [
  { n: 1, name: 'Machine Learning Basics', lessons: [1, 2, 3, 4, 5], rule: 'Score 80% or higher on the Level Up Assessment for Lessons 1 to 5.', gate: { type: 'levelup', id: 'levelup-1' } },
  { n: 2, name: 'Models, Model Cards and Apps', lessons: [6, 7, 8, 8.5, 9, 10, 11, 12], rule: 'Score 80% or higher on the Level Up Assessment for Lessons 6 to 12.', gate: { type: 'levelup', id: 'levelup-2' } },
  { n: 3, name: 'Build a Machine Learning App', lessons: [13, 14, 14.5, 15], rule: 'Ms. Meyer grades your Lesson 15 app.', gate: { type: 'signoff', id: 'lesson-15' } },
  { n: 4, name: 'Design an AI App for Your Community', lessons: [16, 17, 18, 19, 20, 21], rule: 'Ms. Meyer grades your Lesson 21 final project.', gate: { type: 'signoff', id: 'lesson-21' } }
];
A.unitLevelStatus = u => {
  if (u.gate.type === 'levelup') { const at = S.checks[u.gate.id] || [], best = at.reduce((m, a) => Math.max(m, A.pct(a)), 0); return { done: best >= 80, best, tries: at.length }; }
  const so = S.signoff[u.gate.id]; return { done: !!(so && so.at), so };
};
const sha = async t => { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); };
// Teacher sign-off: Ms. Meyer types her passcode on the student's device after grading the app.
A.teacherOK = async pass => !!window.AIML_TEACHER_HASH && await sha('aiml:' + pass) === window.AIML_TEACHER_HASH;
A.signoffUI = (el, lessonId, onDone) => {
  const l = A.lesson(lessonId);
  const draw = () => {
    const so = S.signoff[lessonId];
    el.innerHTML = so && so.at ? `<p class="small">✅ <b>Graded by Ms. Meyer</b> on ${new Date(so.at).toLocaleDateString()}: <b>${A.fmt(so.score)}</b>${so.note ? ' · ' + A.esc(so.note) : ''}</p>`
      : `<details class="panel signoff"><summary><b>For Ms. Meyer:</b> grade this app</summary>
        <div class="row"><label class="field inline">Score <select class="so-score">${[4, 3.5, 3, 2.5, 2, 1.5, 1].map(v => `<option value="${v}" ${v === 3 ? 'selected' : ''}>${A.fmt(v)}</option>`).join('')}</select></label>
        <label class="field inline">Note (optional) <input class="so-note" autocomplete="off"></label>
        <label class="field inline">Teacher passcode <input class="so-pass" type="password" autocomplete="off"></label>
        <button class="btn" type="button" data-act="so">Save grade</button></div></details>`;
  };
  el.addEventListener('click', async e => {
    if (e.target.dataset.act !== 'so') return;
    const pass = A.$('.so-pass', el).value.trim();
    if (!window.AIML_TEACHER_HASH || await sha('aiml:' + pass) !== window.AIML_TEACHER_HASH) return A.toast('That passcode is not right.');
    const score = +A.$('.so-score', el).value, note = A.$('.so-note', el).value.trim();
    S.signoff[lessonId] = { at: Date.now(), score, note }; A.save();
    A.submit({ sheet: 'Teacher Sign-offs', lesson: (l.n ? 'Lesson ' + l.n + ': ' : '') + l.title, score: A.fmt(score), note });
    A.toast('Grade saved.'); draw(); onDone && onDone();
  });
  draw();
};
}
