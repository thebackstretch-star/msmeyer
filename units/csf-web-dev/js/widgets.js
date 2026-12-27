/* Hands-on activities that are not the Web Lab. Each one draws itself into an element. */
{
const A = window.A, S = A.S, esc = A.esc;

/* ---------- Sort cards into groups ---------- items: [[text, group number, why]] */
A.sorter = (el, { groups, items }) => {
  const put = {}; let pick = null, msg = '';
  const draw = () => {
    const left = items.filter((_, i) => put[i] == null).length;
    el.innerHTML = `<div class="sorter"><p class="small">${left ? 'Choose a card, then choose the group it belongs in.' : ''}</p>
      <div class="pool">${items.map((it, i) => put[i] == null ? `<button type="button" class="opt ${pick === i ? 'picked' : ''}" aria-pressed="${pick === i}" data-i="${i}">${it[0]}</button>` : '').join('')}${left ? '' : '<p class="ok">All sorted.</p>'}</div>
      <div class="bins">${groups.map((g, j) => `<div class="bin"><button type="button" class="btn ghost" data-g="${j}">${g}</button><ul>${items.map((it, i) => put[i] === j ? `<li>${it[0]}</li>` : '').join('')}</ul></div>`).join('')}</div><p class="fb" aria-live="polite">${msg}</p>${left ? '' : '<button type="button" class="mini" data-again>Sort again</button>'}</div>`;
  };
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.i) { pick = +b.dataset.i; msg = ''; }
    else if (b.dataset.g) { if (pick == null) msg = 'Choose a card first.'; else { const it = items[pick]; if (it[1] === +b.dataset.g) { put[pick] = it[1]; msg = '<b>Yes.</b> ' + (it[2] || ''); pick = null; } else msg = '<b>Not that group.</b> ' + (it[2] || 'Try another one.'); } }
    else if ('again' in b.dataset) { Object.keys(put).forEach(k => delete put[k]); msg = ''; }
    const f = b.dataset.i ? `[data-i="${b.dataset.i}"]` : `[data-g="${b.dataset.g}"]`; draw(); A.$(f, el)?.focus();
  });
  draw();
};

/* ---------- Put steps in order ---------- steps are given in the right order */
A.order = (el, { steps, start }) => {
  let now = start.slice(), msg = '';
  const draw = () => { el.innerHTML = `<ol class="orderer">${now.map((k, i) => `<li><span>${steps[k]}</span><button type="button" class="mini" data-up="${i}" aria-label="Move up" ${i ? '' : 'disabled'}>▲</button><button type="button" class="mini" data-dn="${i}" aria-label="Move down" ${i < now.length - 1 ? '' : 'disabled'}>▼</button></li>`).join('')}</ol><button type="button" class="btn ghost" data-ck>Check the order</button><p class="fb" aria-live="polite">${msg}</p>`; };
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; msg = '';
    const swap = (a, c) => { [now[a], now[c]] = [now[c], now[a]]; };
    if (b.dataset.up) swap(+b.dataset.up, +b.dataset.up - 1); if (b.dataset.dn) swap(+b.dataset.dn, +b.dataset.dn + 1);
    if ('ck' in b.dataset) { const ok = now.filter((k, i) => k === i).length; msg = ok === now.length ? '<b>Yes.</b> That is the order.' : `<b>${ok} of ${now.length}</b> are in the right place.`; } draw(); });
  draw();
};

/* ---------- Lesson 1: match each client with a site ---------- */
const mini = (bg, ink, acc, body) => `<svg viewBox="0 0 220 140" role="img" aria-hidden="true"><rect width="220" height="140" rx="8" fill="${bg}"/>${body(ink, acc)}</svg>`;
const bar = (x, y, w, h, c, r = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
A.siteCards = [
  ['Big photo gallery', 'Large pictures in a grid, almost no words.', mini('#1d1d1d', '#fff', '#ffd43b', (i, a) => bar(14, 12, 60, 8, i) + [0, 1, 2].map(x => [0, 1].map(y => bar(14 + x * 66, 32 + y * 50, 60, 44, ['#ff8787', '#74c0fc', '#8ce99a', '#ffd43b', '#e599f7', '#ffa94d'][x + y * 3])).join('')).join(''))],
  ['Info and directions', 'Hours, address, a map and a phone button at the top.', mini('#fff9db', '#5c3c00', '#e8590c', (i, a) => bar(14, 12, 90, 10, i) + bar(14, 30, 80, 24, a, 6) + bar(14, 64, 90, 6, i) + bar(14, 76, 70, 6, i) + bar(14, 88, 84, 6, i) + bar(120, 30, 86, 96, '#8ce99a') + `<path d="M120 80L206 50M150 30V126" stroke="#fff" stroke-width="6"/><circle cx="164" cy="74" r="8" fill="#e03131"/>`)],
  ['Long reading page', 'One wide column, big text and headings.', mini('#fff', '#222', '#364fc7', (i, a) => bar(40, 14, 120, 12, i) + [36, 46, 56, 84, 94, 104, 114].map(y => bar(40, y, 140 - (y % 3) * 10, 5, '#868e96')).join('') + bar(40, 70, 80, 8, i))],
  ['Shop with prices', 'Products in rows with a price and a button on each.', mini('#e7f5ff', '#0b3a66', '#1c7ed6', (i, a) => bar(14, 12, 60, 8, i) + bar(180, 10, 26, 12, a, 6) + [0, 1, 2].map(x => bar(14 + x * 66, 32, 60, 94, '#fff') + bar(22 + x * 66, 40, 44, 40, '#a5d8ff') + bar(22 + x * 66, 88, 26, 6, i) + bar(22 + x * 66, 102, 44, 14, a, 6)).join(''))],
  ['Event sign-up', 'A countdown, the date and one big button.', mini('#5f3dc4', '#fff', '#ffd43b', (i, a) => bar(50, 18, 120, 14, i) + [0, 1, 2, 3].map(x => bar(46 + x * 34, 44, 28, 28, '#7950f2', 4) + bar(54 + x * 34, 52, 12, 12, i)).join('') + bar(66, 90, 88, 28, a, 14))]
];
A.clients = [
  ['Mr. Alvarez', 'runs a taco truck that moves every day. Customers keep asking “Where are you right now, and when do you close?”', 1],
  ['June', 'takes photos of birds and wants people to see how good the pictures are.', 0],
  ['The Spring Fair team', 'needs 200 families to register before May 1.', 4],
  ['Dr. Patel', 'wrote a guide to sleeping better. Many readers are over 60 and read the whole thing.', 2],
  ['Knit Club', 'makes hats and scarves and wants people to buy them online.', 3]
];
A.matchClients = el => {
  const pick = S.misc.clients || {};
  const draw = () => { el.innerHTML = `<div class="sites">${A.siteCards.map((s, i) => `<figure><div>${s[2]}</div><figcaption><b>${String.fromCharCode(65 + i)}. ${s[0]}</b> ${s[1]}</figcaption></figure>`).join('')}</div>${A.clients.map((c, i) => `<div class="pq"><p><b>${c[0]}</b> ${c[1]}</p><div class="opts">${A.siteCards.map((s, j) => `<button type="button" class="opt ${pick[i] === j ? (j === c[2] ? 'right' : 'wrong') : ''}" data-c="${i}" data-s="${j}">${String.fromCharCode(65 + j)}</button>`).join('')}</div><p class="fb" aria-live="polite">${pick[i] == null ? '' : pick[i] === c[2] ? '<b>Good match.</b> The site does the one thing this user came for.' : '<b>It could work, but look again.</b> What is the first thing this user needs to do or see?'}</p></div>`).join('')}`; };
  el.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; pick[b.dataset.c] = +b.dataset.s; S.misc.clients = pick; A.save(); draw(); A.$(`[data-c="${b.dataset.c}"][data-s="${b.dataset.s}"]`, el).focus(); });
  draw();
};

/* ---------- Click the part ---------- parts: [[text, key]], ask: [[question, key]] */
A.anatomy = (el, { parts, ask }) => {
  let n = 0, msg = '', miss = 0;
  const draw = () => { el.innerHTML = `<p class="kick">${n < ask.length ? `Click the ${ask[n][0]}.` : `Done. ${miss ? miss + (miss === 1 ? ' miss' : ' misses') + ' along the way.' : 'No misses.'}`}</p><div class="anat">${parts.map((p, i) => p[1] ? `<button type="button" data-p="${i}">${esc(p[0])}</button>` : p[0] === '\n' ? '<br>' : `<span>${esc(p[0])}</span>`).join('')}</div><p class="fb" aria-live="polite">${msg}</p>${n < ask.length ? '' : '<button type="button" class="mini" data-re>Try again</button>'}`; };
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
    if ('re' in b.dataset) { n = 0; miss = 0; msg = ''; }
    else if (n < ask.length) { const p = parts[+b.dataset.p]; if (p[1].split(' ').includes(ask[n][1])) { msg = `<b>Yes.</b> <code>${esc(p[0].trim())}</code> is the ${ask[n][0]}.`; n++; } else { miss++; msg = `<b>Not that one.</b> Try another part.`; } } draw(); });
  draw();
};

/* ---------- Lesson 4: what does this made-up profile give away? ---------- */
const POSTS = [
  ['First day at a new school! Go Falcons!! 🦅', 'Photo: a front porch with house number 418 on the door', 'The team name plus the town could give away the school, and the photo shows a house number.', 'School and house number'],
  ['Best birthday ever. Finally 15 on 10/3!', 'Photo: cupcakes', 'A full birth date with the year is used to prove who you are at banks and doctors.', 'Full birth date'],
  ['Who wants to hang out? Practice is over at 5:15 every Tuesday and Thursday at Maple Park.', '', 'A stranger now knows exactly where this person is, and when.', 'Daily schedule and place'],
  ['This song has been stuck in my head all day', 'Photo: headphones', '', ''],
  ['Family trip! Nobody home for a week lol', 'Photo: suitcases', 'It tells everyone the house is empty.', 'Empty house'],
  ['New phone, text me: 555-0148', '', 'A phone number can be used to contact the person, or to trick them and their family.', 'Phone number'],
  ['Finished my sketchbook. 40 drawings of frogs.', 'Photo: a frog drawing', '', '']
];
A.sleuth = el => {
  const open = S.misc.sleuth || {};
  const draw = () => { const found = POSTS.filter((p, i) => p[3] && open[i]).length, tot = POSTS.filter(p => p[3]).length; el.innerHTML = `<div class="two"><div class="feed"><p class="kick">@frogs_and_falcons <span class="small">(a made-up account)</span></p>${POSTS.map((p, i) => `<button type="button" class="post ${open[i] ? (p[3] ? 'leak' : 'fine') : ''}" data-i="${i}"><b>${p[0]}</b>${p[1] ? `<small>${p[1]}</small>` : ''}${open[i] ? `<em>${p[3] ? p[2] : 'Nothing here points to who or where this person is.'}</em>` : ''}</button>`).join('')}</div><div class="dossier"><p class="kick">What a stranger knows now</p><ul>${POSTS.map((p, i) => p[3] && open[i] ? `<li>${p[3]}</li>` : '').join('') || '<li>Nothing yet. Click a post that gives something away.</li>'}</ul><p class="small">${found} of ${tot} clues found.</p>${found === tot ? '<p><b>No single post seemed like a big deal.</b> Put together, a stranger could work out who this is, where they live and when they are home.</p>' : ''}</div></div>`; };
  el.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; open[b.dataset.i] = 1; S.misc.sleuth = open; A.save(); draw(); A.$(`[data-i="${b.dataset.i}"]`, el).focus(); });
  draw();
};

/* ---------- Lesson 7: Creative Commons license chooser ---------- */
const CC = { BY: ['Attribution', 'You must credit the creator.'], NC: ['NonCommercial', 'You may not use it to make money.'], SA: ['ShareAlike', 'If you change it, share your version under the same license.'], ND: ['NoDerivatives', 'You may share it, but not a changed version.'] };
const WISH = [
  ['Lena recorded a song. Anyone may use it, even in ads, as long as they name Lena.', 'BY'],
  ['Omar drew a comic. People may share and remix it with credit, but nobody may sell it.', 'BY-NC'],
  ['A science club wrote a guide. Anyone may use and change it with credit, but changed versions must stay just as free for others.', 'BY-SA'],
  ['Priya took a photo of a protest. News sites may use it with credit, but nobody may crop or edit it.', 'BY-ND'],
  ['Sam made worksheets. Teachers may change them with credit, nobody may sell them, and changed versions must keep the same license.', 'BY-NC-SA']
];
A.licenses = el => {
  let on = { BY: true }, w = 0, msg = '';
  const name = () => ['BY', 'NC', 'SA', 'ND'].filter(k => on[k]).join('-');
  const draw = () => { el.innerHTML = `<p class="kick">Creator ${w + 1} of ${WISH.length}</p><p>${WISH[w][0]}</p><div class="ccs">${Object.entries(CC).map(([k, v]) => `<label class="cc ${on[k] ? 'on' : ''}"><input type="checkbox" data-k="${k}" ${on[k] ? 'checked' : ''} ${k === 'BY' ? 'disabled' : ''}><b>${k}</b><span>${v[0]}</span><small>${v[1]}</small></label>`).join('')}</div><p class="ccname">CC ${name()}</p><div class="row"><button type="button" class="btn" data-ck>Check this license</button>${msg.startsWith('<b>Yes') && w < WISH.length - 1 ? '<button type="button" class="btn ghost" data-nx>Next creator</button>' : ''}</div><p class="fb" aria-live="polite">${msg}</p>`; };
  el.addEventListener('change', e => { const k = e.target.dataset.k; if (!k) return; on[k] = e.target.checked; msg = ''; if (on.SA && on.ND) { on[k === 'SA' ? 'ND' : 'SA'] = false; msg = 'SA and ND cannot go together. SA is about sharing changed versions, and ND does not allow them.'; } draw(); A.$(`[data-k="${k}"]`, el).focus(); });
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
    if ('ck' in b.dataset) { const want = WISH[w][1].split('-'), have = name().split('-'), miss = want.filter(x => !have.includes(x)), extra = have.filter(x => !want.includes(x)); msg = !miss.length && !extra.length ? `<b>Yes.</b> CC ${WISH[w][1]} fits.${w === WISH.length - 1 ? ' That was the last one.' : ''}` : miss.length ? '<b>Not yet.</b> Read it again. One of the creator’s rules is not covered.' : `<b>Too strict.</b> The creator never asked for ${extra.join(' or ')}.`; }
    if ('nx' in b.dataset) { w++; on = { BY: true }; msg = ''; } draw(); });
  draw();
};

/* ---------- Lesson 9: box model explorer ---------- */
A.boxModel = el => {
  const v = { width: 160, padding: 20, border: 6, margin: 24, 'border-radius': 0 };
  const max = { width: 220, padding: 50, border: 24, margin: 50, 'border-radius': 60 };
  el.innerHTML = `<div class="two"><div>${Object.keys(v).map(k => `<label class="slide"><span>${k}</span><input type="range" min="${k === 'width' ? 80 : 0}" max="${max[k]}" value="${v[k]}" data-k="${k}"><output>${v[k]}px</output></label>`).join('')}<div class="cssout"></div></div><div class="bmstage"><div class="bm"><div class="bmi"><span>content</span></div></div><p class="small"></p></div></div>`;
  const draw = () => { const m = A.$('.bm', el), i = A.$('.bmi', el); m.style.padding = v.margin + 'px'; i.style.cssText = `width:${v.width + 2 * v.padding + 2 * v.border}px;padding:${v.padding}px;border-width:${v.border}px;border-radius:${v['border-radius']}px`; A.$('.cssout', el).innerHTML = A.code(`.box {\n  width: ${v.width}px;\n  padding: ${v.padding}px;\n  border-width: ${v.border}px;\n  border-style: solid;\n  margin: ${v.margin}px;\n  border-radius: ${v['border-radius']}px;\n}`, 'x.css'); A.$('.bmstage .small', el).innerHTML = `The colored box is <b>${v.width + 2 * v.padding + 2 * v.border}px</b> wide: ${v.width} of content, ${v.padding} + ${v.padding} of padding and ${v.border} + ${v.border} of border. The striped space around it is the margin.`; };
  el.addEventListener('input', e => { const k = e.target.dataset.k; if (!k) return; v[k] = +e.target.value; e.target.nextElementSibling.textContent = v[k] + 'px'; draw(); });
  draw();
};

/* ---------- Flexbox pictures and playground ---------- */
const kids = (n, css = {}, names) => [...Array(n)].map((_, i) => `<div class="fx f${i + 1}" style="${css[i + 1] || ''}">${names ? names[i] : i + 1}</div>`).join('');
A.flexPic = (css, n = 3, child = {}, h = 130) => `<div class="fxbox" style="height:${h}px;display:flex;${css}">${kids(n, child)}</div>`;
const OPT = { 'flex-direction': ['row', 'column', 'row-reverse', 'column-reverse'], 'flex-wrap': ['nowrap', 'wrap'], 'justify-content': ['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly'], 'align-items': ['stretch', 'flex-start', 'center', 'flex-end'] };
const KID = { order: ['0', '-1', '1', '2'], 'align-self': ['auto', 'flex-start', 'center', 'flex-end', 'stretch'], 'flex-grow': ['0', '1', '2'] };
A.flexPlay = (el, { child } = {}) => {
  const v = { display: 'flex', 'flex-direction': 'row', 'flex-wrap': 'nowrap', 'justify-content': 'flex-start', 'align-items': 'flex-start', gap: 8 }, k = {}; let n = child ? 4 : 5, sel = 2;
  const pickr = (name, opts, val, d) => `<label class="field"><code>${name}</code><select ${d}="${name}">${opts.map(o => `<option ${o === val ? 'selected' : ''}>${o}</option>`).join('')}</select></label>`;
  const draw = () => {
    const f = document.activeElement, key = f && (f.dataset.p || f.dataset.q);
    el.innerHTML = `<div class="two"><div><h4>The container</h4><div class="fxctl">${pickr('display', ['block', 'flex'], v.display, 'data-p')}${Object.entries(OPT).map(([p, o]) => pickr(p, o, v[p], 'data-p')).join('')}<label class="field"><span>Number of items</span><select data-p="n">${[2, 3, 4, 5, 8].map(o => `<option ${o === n ? 'selected' : ''}>${o}</option>`).join('')}</select></label></div>
      ${child ? `<h4>One item</h4><div class="fxctl"><label class="field"><span>Which item?</span><select data-p="sel">${[...Array(n)].map((_, i) => `<option ${i + 1 === sel ? 'selected' : ''}>${i + 1}</option>`).join('')}</select></label>${Object.entries(KID).map(([p, o]) => pickr(p, o, k[sel]?.[p] || o[0], 'data-q')).join('')}</div>` : ''}</div>
      <div><div class="fxbox" style="height:260px;display:${v.display};gap:${v.gap}px;${Object.keys(OPT).map(p => `${p}:${v[p]}`).join(';')}">${kids(n, Object.fromEntries(Object.entries(k).map(([i, o]) => [i, Object.entries(o).map(([p, x]) => `${p}:${x}`).join(';')])))}</div>
      ${A.code(`.container {\n  display: ${v.display};${v.display === 'flex' ? Object.keys(OPT).map(p => `\n  ${p}: ${v[p]};`).join('') : ''}\n}${Object.entries(k).filter(([, o]) => Object.keys(o).length).map(([i, o]) => `\n\n.item-${i} {${Object.entries(o).map(([p, x]) => `\n  ${p}: ${x};`).join('')}\n}`).join('')}`, 'x.css')}</div></div>`;
    if (key) A.$(`[data-p="${key}"],[data-q="${key}"]`, el)?.focus();
  };
  el.addEventListener('change', e => { const p = e.target.dataset.p, q = e.target.dataset.q, x = e.target.value; if (p === 'n') { n = +x; sel = Math.min(sel, n); Object.keys(k).forEach(i => +i > n && delete k[i]); } else if (p === 'sel') sel = +x; else if (p) v[p] = x; else if (q) { k[sel] = k[sel] || {}; if (x === KID[q][0]) delete k[sel][q]; else k[sel][q] = x; } draw(); });
  draw();
};
/* Flex puzzles: set the menus until your boxes land on the target. levels: [{text, n, css:{}, kid:{2:{}}, use:[props], useKid:[item, props]}] */
A.flexGame = (el, { key, levels }) => {
  let at = Math.min(S.misc[key] || 0, levels.length - 1), v, k;
  const start = () => { v = {}; k = {}; };
  const base = l => ({ 'flex-direction': 'row', 'flex-wrap': 'nowrap', 'justify-content': 'flex-start', 'align-items': 'flex-start', ...(l.given || {}) });
  const st = o => Object.entries(o).map(([p, x]) => `${p}:${x}`).join(';');
  const draw = () => {
    const l = levels[at], [ki, kp] = l.useKid || [0, []];
    el.innerHTML = `<div class="levels">${levels.map((_, i) => `<button type="button" class="mini ${i === at ? 'on' : ''}" data-lv="${i}">${i < (S.misc[key] || 0) ? '✓ ' : ''}${i + 1}</button>`).join('')}</div><p><b>Puzzle ${at + 1}.</b> ${l.text}</p>
    <div class="two"><div><p class="kick">Your layout</p><div class="fxbox mine" style="height:200px;display:flex;gap:6px;${st({ ...base(l), ...v })}">${kids(l.n, { [ki]: st(k) })}</div>
    <div class="fxctl">${l.use.map(p => `<label class="field"><code>${p}</code><select data-p="${p}">${OPT[p].map(o => `<option ${o === ({ ...base(l), ...v })[p] ? 'selected' : ''}>${o}</option>`).join('')}</select></label>`).join('')}${kp.map(p => `<label class="field"><code>item ${ki}: ${p}</code><select data-q="${p}">${KID[p].map(o => `<option ${o === (k[p] || KID[p][0]) ? 'selected' : ''}>${o}</option>`).join('')}</select></label>`).join('')}</div></div>
    <div><p class="kick">Target</p><div class="fxbox goal" style="height:200px;display:flex;gap:6px;${st({ ...base(l), ...l.css })}">${kids(l.n, Object.fromEntries(Object.entries(l.kid || {}).map(([i, o]) => [i, st(o)])))}</div></div></div><p class="fb" aria-live="polite"></p>`;
  };
  const same = () => { const g = s => { const b = A.$(s, el), o = b.getBoundingClientRect(); return A.$$('.fx', b).map(x => { const r = x.getBoundingClientRect(); return [r.x - o.x, r.y - o.y, r.width, r.height]; }); }; const a = g('.mine'), b = g('.goal'); return a.every((r, i) => r.every((x, j) => Math.abs(x - b[i][j]) < 2)); };
  el.addEventListener('change', e => { const { p, q } = e.target.dataset; if (p) v[p] = e.target.value; if (q) k[q] = e.target.value; draw(); A.$(p ? `[data-p="${p}"]` : `[data-q="${q}"]`, el).focus();
    if (same()) { S.misc[key] = Math.max(S.misc[key] || 0, at + 1); A.save(); A.$('.fb', el).innerHTML = `<b>Match!</b> ${at < levels.length - 1 ? '<button type="button" class="btn" data-next>Next puzzle</button>' : 'You solved every puzzle.'}`; } });
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if ('next' in b.dataset) { at++; start(); draw(); } if (b.dataset.lv) { at = +b.dataset.lv; start(); draw(); } });
  start(); draw();
};
/* Read the CSS, then pick the picture. rounds: [{css, n, kid, wrong:[{css, kid}], why}] */
A.flexPredict = (el, rounds) => {
  const st = o => Object.entries(o || {}).map(([p, x]) => `${p}:${x}`).join(';');
  const pic = r => A.flexPic(`gap:6px;${st(r.css)}`, r.n || 3, Object.fromEntries(Object.entries(r.kid || {}).map(([i, o]) => [i, st(o)])));
  el.innerHTML = rounds.map((r, i) => { const opts = [r, ...r.wrong.map(w => ({ ...w, n: r.n }))], by = opts.map((_, j) => j).sort((a, b) => ((a * 7 + i * 5 + 3) % 4) - ((b * 7 + i * 5 + 3) % 4));
    return `<div class="pq" data-r="${i}">${A.code(`.container {\n  display: flex;${Object.entries(r.css).map(([p, x]) => `\n  ${p}: ${x};`).join('')}\n}${Object.entries(r.kid || {}).map(([k, o]) => `\n\n.item-${k} {${Object.entries(o).map(([p, x]) => `\n  ${p}: ${x};`).join('')}\n}`).join('')}`, 'x.css')}<div class="fxopts">${by.map((j, m) => `<button type="button" class="opt" data-j="${j}" aria-label="Layout ${m + 1}">${pic(opts[j])}</button>`).join('')}</div><p class="fb" aria-live="polite"></p></div>`; }).join('');
  el.addEventListener('click', e => { const b = e.target.closest('.opt'); if (!b) return; const q = b.closest('.pq'), ok = b.dataset.j === '0'; A.$$('.opt', q).forEach(x => x.classList.remove('right', 'wrong')); b.classList.add(ok ? 'right' : 'wrong'); A.$('.fb', q).innerHTML = (ok ? '<b>Yes.</b> ' : '<b>Not that one.</b> ') + rounds[+q.dataset.r].why; });
};

/* ---------- Lesson 16: score made-up sources ---------- */
A.criteria = [['Author', 'Who wrote it, and do they know this subject?'], ['Purpose', 'Is it here to inform, or to sell or persuade?'], ['Evidence', 'Does it show where its facts come from?'], ['Date', 'Is it recent enough for this topic?'], ['Agreement', 'Do other trusted sources say the same thing?']];
const SOURCES = [
  ['“How Much Sleep Do Teens Need?”', 'A page on a children’s hospital website. Written by two sleep doctors, updated this year. It links to eight studies.', [2, 2, 2, 2, 2], 'Named experts, linked evidence and a recent date make this a strong source.'],
  ['“Teens Only Need 5 Hours! (With SleepZap Gummies)”', 'A page on a store website. No author. A big “Buy now” button. It says “science proves it” with no links.', [0, 0, 0, 1, 0], 'It is trying to sell something and shows no evidence for its claim.'],
  ['“My week of sleeping 9 hours”', 'A student blog post from last month, with photos and a daily journal.', [1, 2, 1, 2, 1], 'It is honest about one person’s experience. Use it as an example, not as proof for all teens.'],
  ['“Sleep Facts”', 'An encyclopedia page last updated in 1998. Edited by a science teacher. It lists three books.', [2, 2, 2, 0, 1], 'Good author and evidence, but it is old. Check its facts against something newer.']
];
A.sourceScore = el => {
  const s = S.misc.sources || {}, lab = ['Weak', 'Not sure', 'Strong'];
  el.innerHTML = SOURCES.map((x, i) => `<div class="panel src"><h4>${x[0]}</h4><p>${x[1]}</p>${A.criteria.map((c, j) => `<div class="srow2"><span><b>${c[0]}</b> <small>${c[1]}</small></span><span class="opts">${lab.map((l, k) => `<button type="button" class="mini ${s[i + '-' + j] === k ? 'on' : ''}" data-i="${i}" data-j="${j}" data-k="${k}">${l}</button>`).join('')}</span></div>`).join('')}<p class="fb" aria-live="polite"></p></div>`).join('');
  const fb = i => { const got = A.criteria.map((_, j) => s[i + '-' + j]); if (got.some(g => g == null)) return; const mine = got.reduce((a, b) => a + b, 0), key = SOURCES[i][2].reduce((a, b) => a + b, 0); A.$$('.src .fb', el)[i].innerHTML = `You gave it <b>${mine} of 10</b>. The answer key gives it ${key}. ${SOURCES[i][3]}`; };
  el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; const { i, j, k } = b.dataset; s[i + '-' + j] = +k; S.misc.sources = s; A.save(); A.$$(`[data-i="${i}"][data-j="${j}"]`, el).forEach(x => x.classList.toggle('on', x === b)); fb(+i); });
  SOURCES.forEach((_, i) => fb(i));
};

/* ---------- Lesson 19: site map planner ---------- */
A.siteMap = el => {
  const m = S.misc.sitemap || (S.misc.sitemap = { pages: [{ f: 'index.html', what: '', who: '' }, { f: '', what: '', who: '' }, { f: '', what: '', who: '' }] });
  const pic = () => { const kidsP = m.pages.slice(1).filter(p => p.f); A.$('.smap', el).innerHTML = `<div class="smroot">index.html<small>${esc(m.pages[0].what.slice(0, 60))}</small></div><div class="smkids">${kidsP.map(p => `<div>${esc(p.f)}<small>${esc(p.what.slice(0, 60))}</small></div>`).join('')}</div>`; const bad = m.pages.filter(p => p.f && !/^[a-z0-9_-]+\.html$/.test(p.f)).map(p => p.f); A.$('.fb', el).innerHTML = bad.length ? `Page names need lowercase letters with no spaces, and .html at the end: ${bad.map(esc).join(', ')}` : ''; };
  const draw = () => { el.innerHTML = `<div class="scroll"><table class="data plan"><thead><tr><th>File name</th><th>What goes on this page?</th><th>Who builds it?</th><th></th></tr></thead><tbody>${m.pages.map((p, i) => `<tr><td><input data-i="${i}" data-k="f" value="${esc(p.f)}" placeholder="about.html" aria-label="File name" ${i ? '' : 'readonly'}></td><td><input data-i="${i}" data-k="what" value="${esc(p.what)}" aria-label="What goes on this page"></td><td><input data-i="${i}" data-k="who" value="${esc(p.who)}" aria-label="Who builds it"></td><td>${i ? `<button type="button" class="mini" data-rm="${i}">Remove</button>` : ''}</td></tr>`).join('')}</tbody></table></div>${m.pages.length < 8 ? '<button type="button" class="mini" data-add>Add a page</button>' : ''}<p class="fb warn" aria-live="polite"></p><div class="smap"></div>`; pic(); };
  const log = () => { S.resp[A.cur + '.sitemap'] = { text: m.pages.filter(p => p.f).map(p => `${p.f}: ${p.what} (${p.who || 'nobody yet'})`).join('\n'), prompt: 'Site map', at: Date.now() }; A.save(); };
  el.addEventListener('input', e => { const { i, k } = e.target.dataset; if (i == null) return; m.pages[i][k] = e.target.value.trim(); pic(); log(); });
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.rm) m.pages.splice(+b.dataset.rm, 1); if ('add' in b.dataset) m.pages.push({ f: '', what: '', who: '' }); draw(); log(); });
  draw();
};

/* ---------- Lesson 4: what a site records by itself ---------- */
const TRACK = [
  ['Open the store’s home page', [['Cookie saved', 'id = 8f3k2'], ['Device', 'phone, English, 14% battery'], ['City, guessed from internet address', 'Dayton, Ohio']], 'This browser now has an ID. The store knows roughly where it is.'],
  ['Look at running shoes for women', [['Page', 'running shoes, women, size 8'], ['Time on page', '3 minutes 40 seconds']], 'Probably a runner. Probably an adult woman, or someone shopping for one.'],
  ['Type “knee pain,” then erase it', [['Search box', 'k-n-e-e p-a-i-n (never sent)']], 'May have an injury. The visitor never pressed Search.'],
  ['Put shoes in the cart and leave', [['Cart', '1 pair, $89, not bought'], ['Sent to AdLink', 'id 8f3k2 wants running shoes']], 'Wants the shoes, but may be waiting for a lower price.'],
  ['Read a news site the next day', [['AdLink, on the news site', 'id 8f3k2 is back, 11:52 p.m.'], ['Ad shown', 'the same running shoes, 10% off']], 'A different site, but the same ad company and the same ID. Now the profile covers both sites. Often online late at night.']
];
A.trackLab = el => {
  const did = [];
  const draw = () => { el.innerHTML = `<div class="two track"><div><h4>You are visiting Maple Street Shoes</h4><div class="feed">${TRACK.map((t, i) => `<button type="button" class="post ${did.includes(i) ? 'fine' : ''}" data-i="${i}" ${did.includes(i) || i > did.length ? 'disabled' : ''}><b>${i + 1}. ${t[0]}</b></button>`).join('')}</div></div>
    <div class="dossier" aria-live="polite"><h4>What was recorded</h4>${did.length ? `<dl class="tlog">${did.flatMap(i => TRACK[i][1]).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><h4>What a company could work out</h4><ul>${did.map(i => `<li>${TRACK[i][2]}</li>`).join('')}</ul>` : '<p>Nothing yet. Press the first button.</p>'}${did.length === TRACK.length ? '<p><b>The visitor never typed a name.</b> Everything here was collected without asking.</p>' : ''}</div></div>`; };
  el.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; did.push(+b.dataset.i); draw(); (A.$(`[data-i="${did.length}"]`, el) || A.$('.dossier', el)).focus?.(); });
  draw();
};

/* ---------- Lessons 14 and 20: color contrast (WCAG ratio) ---------- */
A.contrastOf = (a, b) => {
  const rgb = v => { const g = document.createElement('canvas').getContext('2d'); g.fillStyle = '#000'; g.fillStyle = v; const h = g.fillStyle; return h[0] === '#' ? [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) : h.match(/[\d.]+/g).slice(0, 3).map(Number); };
  const lum = v => { const [r, g, bl] = rgb(v).map(x => { x /= 255; return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * bl; };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05);
};
A.contrast = el => {
  el.innerHTML = `<div class="panel contrast"><div class="row"><label class="field inline">Text color<input data-c="t" value="gray" autocomplete="off" spellcheck="false"></label><label class="field inline">Background color<input data-c="b" value="white" autocomplete="off" spellcheck="false"></label></div><p class="csample">Can everyone read this sentence?</p><p class="fb" aria-live="polite"></p></div>`;
  const run = () => { const [t, b] = A.$$('[data-c]', el).map(i => i.value.trim()), bad = [t, b].find(v => !v || !CSS.supports('color', v)), fb = A.$('.fb', el);
    if (bad != null) { fb.innerHTML = `“${esc(bad)}” is not a color. Use a name, like navy, or a hex code, like #2a9d8f.`; return; }
    const r = Math.floor(A.contrastOf(t, b) * 10) / 10, p = A.$('.csample', el); p.style.color = t; p.style.background = b;
    fb.innerHTML = `Contrast: <b>${r.toFixed(1)} to 1</b>. ${r >= 4.5 ? '<span class="ok">Passes for all text.</span>' : r >= 3 ? '<span class="warn">Passes only for large headings. Normal text needs 4.5.</span>' : '<span class="warn">Too low. Normal text needs 4.5, and large headings need 3.</span>'}`; };
  el.addEventListener('input', run); run();
};

/* ---------- Project rubrics ---------- rows: [part, 4, 3, 2, 1] */
A.rubricUI = (el, key, rows) => {
  const st = S.rubric[key] || (S.rubric[key] = { picks: {} });
  const draw = () => { const n = Object.keys(st.picks).length, avg = n ? rows.reduce((s, _, i) => s + (st.picks[i] || 0), 0) / rows.length : 0;
    el.innerHTML = `<div class="scroll"><table class="data rubric"><thead><tr><th></th>${['4 Beyond', '3 Meets the target', '2 Getting there', '1 Just starting'].map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) => `<tr><th>${r[0]}</th>${r.slice(1).map((t, j) => `<td><label class="rcell ${st.picks[i] === 4 - j ? 'on' : ''}"><input type="radio" name="rb-${key}-${i}" data-r="${i}" value="${4 - j}" ${st.picks[i] === 4 - j ? 'checked' : ''}> ${t}</label></td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <div class="row"><button type="button" class="btn" data-send ${n < rows.length ? 'disabled' : ''}>Submit my self-score</button><span class="small">${n < rows.length ? `Choose one box in each row (${n} of ${rows.length}).` : `Your self-score: <b>${A.fmt(Math.round(avg * 2) / 2)}</b>.`} ${st.at ? 'Submitted ' + new Date(st.at).toLocaleDateString() + '.' : ''}</span></div>`; };
  el.addEventListener('change', e => { if (!e.target.dataset.r) return; st.picks[e.target.dataset.r] = +e.target.value; A.save(); const nm = e.target.name; draw(); A.$(`[name="${nm}"]:checked`, el).focus(); });
  el.addEventListener('click', e => { if (!('send' in e.target.dataset)) return; const avg = rows.reduce((s, _, i) => s + st.picks[i], 0) / rows.length; st.lvl = Math.round(avg * 2) / 2; st.at = Date.now(); A.save(); const l = A.lesson(key); A.submit({ sheet: 'Projects', lesson: `Lesson ${l.n}: ${l.title}`, selfScore: A.fmt(st.lvl), detail: rows.map((r, i) => `${r[0]}: ${st.picks[i]}`).join('\n') }); draw(); });
  draw();
};
}
