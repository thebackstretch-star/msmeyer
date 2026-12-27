/* Shows a lesson's class slides: arrow keys, full screen, teacher notes and examples you can edit in front of the class. */
{
const A = window.A, esc = A.esc;
A.md = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
A.deckSlides = id => {
  const d = A.slides[id];
  // Slides marked day: 2 or later open that class period. Everything else is the Day 1 intro. Each day is 8 minutes or less. An idea marked late: true comes after the demo. Quick checks in checks: [] come last, for any time in class, and do not count in the intro minutes.
  const plan = A.lesson(id).plan || [], idea = late => d.ideas.filter(i => !!i.late === late).map(i => ({ k: 'idea', ...i })), all = [...idea(false), ...[].concat(d.demo || []).map(x => ({ k: 'demo', ...x })), ...idea(true), ...(d.poll ? [{ k: 'poll', min: 2, ...d.poll }] : [])], on = n => all.filter(s => (s.day || 1) === n).map(s => ({ ...s, day: n }));
  const out = [{ k: 'title', day: 1, min: 0, note: 'Have this slide up as students come in. They copy today’s doodle-note definitions while you take attendance. Read the question of the day aloud. Students will answer it by the end of the lesson.' }, { k: 'warm', day: 1, ...d.warm }, ...on(1), { k: 'launch', day: 1, min: 1, text: d.launch, note: `Students open the lesson page on the class site and start Step 1. Today’s goal: ${plan[0]}.${plan.length > 1 ? ' Stop here on Day 1. The next slide opens Day 2.' : ''}` }];
  for (let n = 2; n <= plan.length; n++) out.push({ k: 'day', day: n, min: 1, text: plan[n - 1], note: `Start here on Day ${n}. Read today’s goal aloud, then ask one student what the class finished last time.` }, ...on(n));
  (d.checks || []).forEach((c, i) => out.push({ k: 'poll', day: plan.length || 1, min: 1, end: true, num: `${i + 1} of ${d.checks.length}`, ...c }));
  return out;
};
A.deckMinutes = (id, day) => A.deckSlides(id).filter(s => s.day === day && !s.end).reduce((s, x) => s + (x.min ?? 1), 0);
const vocabCard = ns => `<aside class="svocab"><p>Write in your doodle notes</p>${ns.map(n => `<div><span class="pen">${A.pencil}${n}</span><b>${A.vocab[n][0]}</b><span>${A.vocab[n][1]}</span></div>`).join('')}</aside>`;
// A CSS example beside the points: the selector, property and value each get their own color, with the result below.
const cssCard = c => c.html ? `<aside class="scss link"><pre>${esc(c.code)}</pre>${c.out ? `<p class="lab">In the browser</p><div class="res">${c.out}</div>` : ''}</aside>` : `<aside class="scss"><pre>${esc(c.code).replace(/^([^\s{}][^{\n]*?)( \{)/gm, '<i class="sel">$1</i>$2').replace(/^( +)([\w-]+)(: )([^;\n]+)/gm, '$1<i class="prop">$2</i>$3<i class="val">$4</i>')}</pre><p class="key"><i class="sel">selector</i><i class="prop">property</i><i class="val">value</i></p><p class="lab">In the browser</p><div class="res">${c.out}</div></aside>`;
const view = (s, l) => ({
  title: () => `<div class="s-title"><p>Lesson ${l.n}</p><h2>${l.title}</h2><p class="s-q">${l.q}</p></div>`,
  warm: () => `<div class="s-warm"><h2>Warm-up</h2><p>${A.md(s.q)}</p></div>`,
  idea: () => s.table ? `<div class="s-idea s-tab"><h2>${A.md(s.h)}</h2><table><thead><tr>${s.table[0].map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${s.table.slice(1).map(r => `<tr><td><code>${r[0]}</code></td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table></div>` : `<div class="s-idea ${s.vocab || s.css ? 'hasv' : ''} ${s.css && s.css.wide ? 'hasc' : ''}"><div><h2>${A.md(s.h)}</h2><ul>${s.points.map(p => `<li>${A.md(p)}</li>`).join('')}</ul></div>${s.vocab ? vocabCard(s.vocab) : ''}${s.css ? cssCard(s.css) : ''}</div>`,
  demo: () => s.steps ? `<div class="s-demo s-steps"><h2>${A.md(s.h)}</h2><div class="s-btns">${s.steps.map((t, i) => `<button type="button" data-s="${i}"><b>${i + 1}</b><span>${A.md(t.b)}</span></button>`).join('')}</div><div class="s-scr"><div class="s-box">${[...Array(s.n)].map((_, i) => `<div>${i + 1}</div>`).join('')}</div></div><p class="s-say" aria-live="polite"></p></div>` : `<div class="s-demo"><h2>${A.md(s.h)}</h2>${s.pic ? `<div class="s-pic">${s.pic}</div>` : '<div class="s-code"><div class="s-ed"></div><div class="s-out"></div></div>'}</div>`,
  poll: () => `<div class="s-poll"><h2>Quick check${s.num ? ` ${s.num}` : ''}</h2><p>${A.md(s.q)}</p><div class="s-opts">${s.o.map((o, i) => `<button type="button" data-o="${i}"><b>${i + 1}</b><span>${A.md(o)}</span></button>`).join('')}</div><p class="s-why" aria-live="polite"></p></div>`,
  day: () => `<div class="s-warm s-day"><h2>Day ${s.day}</h2><p>${A.md(s.text)}.</p></div>`,
  launch: () => `<div class="s-launch"><h2>Your turn</h2><p>${A.md(s.text)}</p><ol>${l.steps.map(x => `<li>${x.h}</li>`).join('')}${l.check ? '<li>Mastery check</li>' : ''}</ol></div>`
})[s.k]();
A.deck = (main, l, { decks, unitNav, lessonURL }) => {
  const slides = A.deckSlides(l.id); let i = 0;
  main.innerHTML = `<header class="hero band slim deckhead"><div class="wrap">${unitNav()}<div class="row"><h1>Lesson ${l.n} slides</h1><label class="field inline">Go to <select id="dk">${decks.map(d => `<option value="${d.id}" ${d === l ? 'selected' : ''}>Lesson ${d.n}: ${d.title}</option>`).join('')}</select></label></div></div></header>
  <section class="deck"><div class="stage" tabindex="-1"><div class="slide"></div></div>
  <div class="deckbar"><button type="button" class="btn" data-d="-1" aria-label="Previous slide">←</button><span class="count"></span><button type="button" class="btn" data-d="1" aria-label="Next slide">→</button><button type="button" class="btn ghost" data-notes aria-pressed="false">Teacher notes</button><button type="button" class="btn ghost" data-full>Full screen</button><a class="btn ghost" href="${lessonURL(l)}">Go to the lesson</a></div>
  <div class="dnotes panel" hidden></div></section>`;
  const st = A.$('.stage', main), sl = A.$('.slide', main), deck = A.$('.deck', main), nt = A.$('.dnotes', main);
  const draw = () => {
    const s = slides[i]; sl.className = 'slide k-' + s.k; sl.innerHTML = view(s, l);
    A.$('.count', main).textContent = `${i + 1} of ${slides.length}`; A.$('[data-d="-1"]', main).disabled = !i; A.$('[data-d="1"]', main).disabled = i === slides.length - 1;
    nt.innerHTML = `<p><b>${s.min === 0 ? 'Before class starts' : `About ${s.min || 1} ${(s.min || 1) === 1 ? 'minute' : 'minutes'}`}</b> (${s.end ? 'Quick checks are extra to the intro' : `Day ${s.day} intro: ${A.deckMinutes(l.id, s.day)} minutes`})</p><p>${esc(s.note || '')}</p>`;
    if (s.steps) step(0);
    if (s.files) { const files = { ...s.files }, out = A.$('.s-out', sl); const f = document.createElement('iframe'); f.title = 'Result of this code'; out.append(f); const pg = p => A.show(f, files, p, pg); pg('index.html'); A.editor(A.$('.s-ed', sl), { value: files[s.show], file: s.show, label: 'Example code', onInput: v => { files[s.show] = v; pg('index.html'); } }); const cover = A.h('<button type="button" class="s-cover">Predict first, then show the result</button>'); out.append(cover); cover.onclick = () => cover.remove(); }
  };
  // Applies one step's CSS to the boxes and slides each box from where it was to where it lands.
  const step = n => { const t = slides[i].steps[n], bx = A.$('.s-box', sl), kids = [...bx.children], was = kids.map(k => k.getBoundingClientRect());
    A.$$('[data-s]', sl).forEach((b, k) => b.setAttribute('aria-pressed', k === n)); bx.style.cssText = t.css; A.$('.s-scr', sl).classList.toggle('phone', !!t.phone); A.$('.s-say', sl).innerHTML = A.md(t.say);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) kids.forEach((k, j) => { const r = k.getBoundingClientRect(); k.animate([{ transform: `translate(${was[j].left - r.left}px,${was[j].top - r.top}px)` }, { transform: 'none' }], { duration: 900, easing: 'ease-in-out' }); }); };
  const move = d => { const n = Math.max(0, Math.min(slides.length - 1, i + d)); if (n !== i) { i = n; draw(); } };
  const pick = o => { const s = slides[i], b = A.$$('[data-o]', sl); b.forEach((x, k) => x.classList.toggle('yes', k === s.a)); if (s.a != null && o !== s.a) b[o].classList.add('no'); if (s.a == null) b[o].classList.add('yes'); A.$('.s-why', sl).textContent = ''; A.$('.s-why', sl).innerHTML = A.md(s.why); };
  main.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.d) move(+b.dataset.d); if (b.dataset.o) pick(+b.dataset.o); if (b.dataset.s) step(+b.dataset.s);
    if ('notes' in b.dataset) { nt.hidden = !nt.hidden; b.setAttribute('aria-pressed', !nt.hidden); }
    if ('full' in b.dataset) { if (document.fullscreenElement) document.exitFullscreen(); else if (deck.requestFullscreen) deck.requestFullscreen().catch(() => A.toast('Full screen is not available here.')); else A.toast('Full screen is not available here.'); } };
  A.$('#dk', main).onchange = e => { location.hash = e.target.value; };
  draw();
  return e => { if (/TEXTAREA|INPUT|SELECT/.test(e.target.tagName) || e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === ' ' && !/^(BUTTON|A|SUMMARY)$/.test(e.target.tagName))) { e.preventDefault(); move(1); } if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); move(-1); } };
};
}
