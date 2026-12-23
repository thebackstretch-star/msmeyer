/* Tools that replace AI Lab, App Lab and survey forms: Model Lab, App Builder, Survey Builder, Data Cleaner. */
{
const A = window.A, S = A.S, M = A.ml, esc = A.esc;

/* ---------- Datasets ---------- */
A.getDS = key => key?.startsWith('u:') ? S.datasets.find(d => 'u:' + d.id === key) : A.data[key];
A.dsOptions = (keys) => {
  const built = (keys || A.catalog).map(k => [k, A.data[k].name]);
  const mine = keys ? [] : S.datasets.map(d => ['u:' + d.id, d.name + ' (mine)']);
  return built.concat(mine);
};
A.parseCSV = (text) => {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += c;
  }
  if (f !== '' || row.length) { row.push(f); rows.push(row); }
  const clean = rows.filter(r => r.some(x => x.trim() !== ''));
  if (clean.length < 2) throw new Error('The file needs a header row and at least one row of data.');
  let head = clean[0].map((h, i) => h.trim() || 'column' + (i + 1));
  // Google Forms adds a Timestamp column; drop it.
  const drop = head.map(h => /^timestamp$/i.test(h));
  head = head.filter((_, i) => !drop[i]);
  const data = clean.slice(1).map(r => { const o = {}; let j = 0; r.forEach((v, i) => { if (!drop[i]) o[head[j++]] = v.trim(); }); head.forEach(h => { if (!(h in o)) o[h] = ''; }); return o; });
  return A.typeCols(head, data);
};
A.typeCols = (head, rows) => {
  const cols = head.map(h => {
    const vs = rows.map(r => r[h]).filter(v => v !== '');
    const num = vs.length && vs.every(v => v !== '' && !isNaN(+v));
    if (num) rows.forEach(r => { if (r[h] !== '') r[h] = +r[h]; });
    return { name: h, type: num ? 'num' : 'cat', desc: '' };
  });
  return { cols, rows };
};
A.toCSV = (ds) => {
  const q = v => { v = String(v ?? ''); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  return [ds.cols.map(c => q(c.name)).join(',')].concat(ds.rows.map(r => ds.cols.map(c => q(r[c.name])).join(','))).join('\n');
};
A.saveDataset = (ds, name) => {
  const d = { id: Date.now().toString(36), name, desc: ds.desc || '', cols: ds.cols.map(c => ({ ...c })), rows: ds.rows.map(r => ({ ...r })) };
  S.datasets.push(d); A.save(); return 'u:' + d.id;
};
A.tableHTML = (ds, max = 40, opts = {}) => `<div class="scroll tablewrap"><table class="data"><thead><tr>${opts.num ? '<th>#</th>' : ''}${ds.cols.map(c => `<th data-col="${esc(c.name)}" class="${opts.label === c.name ? 'is-label' : opts.feats?.includes(c.name) ? 'is-feat' : ''}">${esc(c.name)}<small>${c.type === 'num' ? 'number' : 'category'}</small></th>`).join('')}${opts.del ? '<th></th>' : ''}</tr></thead>
  <tbody>${ds.rows.slice(0, max).map((r, i) => `<tr>${opts.num ? `<td>${i + 1}</td>` : ''}${ds.cols.map(c => `<td class="${r[c.name] === '' ? 'blank' : ''}">${esc(r[c.name])}</td>`).join('')}${opts.del ? `<td><button class="mini" data-del="${i}" aria-label="Remove row ${i + 1}">Remove</button></td>` : ''}</tr>`).join('')}</tbody></table></div>
  ${ds.rows.length > max ? `<p class="small">Showing ${max} of ${ds.rows.length} rows.</p>` : ''}`;

/* ---------- Models ---------- */
A.getModel = id => S.models.find(m => m.id === id);
A.ensureModel = (key, spec) => {
  let m = S.models.find(m => m.starter === key);
  if (m) return m;
  m = M.train(A.data[spec.ds], spec.label, spec.feats);
  delete m.results;
  Object.assign(m, { starter: key, name: spec.name, card: spec.card || {} });
  S.models.push(m); A.save();
  return m;
};
A.cardHTML = (m) => {
  const c = m.card || {};
  return `<div class="mcard"><h4>Model card: ${esc(m.name)}</h4>
  <dl>
    <dt>What it predicts</dt><dd>${esc(m.label)}${m.labelValues ? ': ' + m.labelValues.map(esc).join(', ') : ' (a number)'}</dd>
    <dt>Features</dt><dd>${m.feats.map(f => esc(f.name) + (f.desc ? ` <span class="small">(${esc(f.desc)})</span>` : '')).join(', ')}</dd>
    <dt>Data</dt><dd>${esc(m.dataset)}: trained on ${m.nTrain} rows, tested on ${m.nTest}</dd>
    <dt>Accuracy</dt><dd>${m.acc}%${m.labelType === 'num' ? ` (counted as correct when within ${m.tol})` : ''}</dd>
    <dt>Description</dt><dd>${esc(c.desc) || '<em>Not filled in</em>'}</dd>
    <dt>Intended uses</dt><dd>${esc(c.use) || '<em>Not filled in</em>'}</dd>
    <dt>Limitations and warnings</dt><dd>${esc(c.warn) || '<em>Not filled in</em>'}</dd>
    ${c.data ? `<dt>How the data was collected</dt><dd>${esc(c.data)}</dd>` : ''}
  </dl></div>`;
};

/* ---------- Model Lab ---------- */
A.lab = (el, o = {}) => {
  const st = { ds: o.dataset || (o.datasets || A.catalog)[0], label: o.label || '', feats: [], chart: '', model: null };
  const logKey = o.logKey || 'lab';
  const ds = () => A.getDS(st.ds);
  const draw = () => {
    const d = ds();
    if (!st.label || !d.cols.some(c => c.name === st.label)) st.label = o.label || d.cols[d.cols.length - 1].name;
    st.feats = st.feats.filter(f => d.cols.some(c => c.name === f) && f !== st.label);
    const opts = (o.datasets ? A.dsOptions(o.datasets) : A.dsOptions());
    const log = S.logs[logKey] || [];
    el.innerHTML = `<div class="lab">
      <div class="lab-top">
        ${opts.length > 1 ? `<label class="field">Dataset <select data-k="ds">${opts.map(([k, n]) => `<option value="${k}" ${k === st.ds ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>` : `<p class="kick">Dataset: ${esc(d.name)}</p>`}
        <p>${esc(d.desc || '')} <span class="small">${d.rows.length} rows${d.real ? ' · <b>real data</b>. Source: ' + esc(d.source || '') : d.sample ? ' · sample data made for this unit' : ''}</span></p>
      </div>
      <details class="panel" ${o.openData ? 'open' : ''}><summary>Look at the data</summary>${A.tableHTML(d, 30, { label: st.label, feats: st.feats })}</details>
      <div class="lab-grid">
        <section class="panel">
          <h4>Label: what to predict</h4>
          ${o.label ? `<p><b>${esc(st.label)}</b> <span class="small">(${M.colType(d, st.label) === 'num' ? 'a number' : 'a category'})</span></p>` :
          `<select data-k="label" aria-label="Label">${d.cols.map(c => `<option ${c.name === st.label ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>`}
          <h4>Features: clues the model uses</h4>
          <p class="small">Tick a feature to use it. Open its chart to see how it relates to the label.</p>
          <ul class="feats">${d.cols.filter(c => c.name !== st.label).map(c => `<li>
            <label><input type="checkbox" data-feat="${esc(c.name)}" ${st.feats.includes(c.name) ? 'checked' : ''}> ${esc(c.name)} <span class="small">${esc(c.desc || '')}</span></label>
            <button class="mini" data-chart="${esc(c.name)}">${st.chart === c.name ? 'Hide chart' : 'Chart'}</button></li>
            ${st.chart === c.name ? `<li class="chartbox">${A.relChart(d, c.name, st.label)}</li>` : ''}`).join('')}</ul>
          ${o.hypothesis === false ? '' : `<div class="hyp"><h4>Before you train: your hypothesis</h4>
            <label class="field">Which features will predict <b>${esc(st.label)}</b> best, and why? <textarea data-hyp="text" rows="2" placeholder="I think … because the chart shows …">${esc(hyp().text || '')}</textarea></label>
            <label class="field inline">Accuracy I expect <input data-hyp="guess" type="number" min="0" max="100" value="${hyp().guess ?? ''}" style="width:5em">%</label></div>`}
          <button class="btn" data-act="train" ${st.feats.length ? '' : 'disabled'}>Train model</button>
          ${o.maxFeats ? `<p class="small">Use at most ${o.maxFeats} features.</p>` : ''}
        </section>
        <section class="panel result">${st.model ? resultHTML() : `<div class="empty"><p class="big">?</p><p>Choose features and train a model. The lab holds back 20% of the rows to test it.</p></div>`}</section>
      </div>
      ${log.length ? `<details class="panel" open><summary>Training log (${log.length})</summary><div class="scroll"><table class="data"><thead><tr><th>Label</th><th>Features</th><th>Accuracy</th></tr></thead><tbody>${log.slice(-12).reverse().map(l => `<tr><td>${esc(l.label)}</td><td>${esc(l.feats.join(', '))}</td><td><b>${l.acc}%</b></td></tr>`).join('')}</tbody></table></div></details>` : ''}
    </div>`;
  };
  const hypKey = () => logKey + ':' + st.ds + ':' + st.label;
  const hyp = () => ((S.misc.hyp = S.misc.hyp || {})[hypKey()] || {});
  const baseline = m => {
    if (m.labelType === 'num') { const avg = m.rows.reduce((t, r) => t + +r[m.label], 0) / m.rows.length; return { acc: Math.round(100 * m.results.filter(x => Math.abs(avg - x.row[m.label]) <= m.tol).length / (m.results.length || 1)), how: `always predict the average, ${Math.round(avg * 10) / 10}` }; }
    const c = {}; m.rows.forEach(r => c[r[m.label]] = (c[r[m.label]] || 0) + 1); const top = Object.keys(c).sort((a, b) => c[b] - c[a])[0];
    return { acc: Math.round(100 * m.results.filter(x => String(x.row[m.label]) === top).length / (m.results.length || 1)), how: `always guess the most common label, “${esc(top)}”` };
  };
  const confusion = m => {
    if (m.labelType === 'num' || m.labelValues.length > 6) return '';
    const v = m.labelValues, t = {}; v.forEach(a => { t[a] = {}; v.forEach(b => t[a][b] = 0); });
    m.results.forEach(x => { const a = String(x.row[m.label]), b = String(x.pred); if (t[a] && b in t[a]) t[a][b]++; });
    return `<details><summary>Confusion matrix: which mistakes did it make?</summary><p class="small">Rows are the real label; columns are what the model predicted. The diagonal (green) is correct. Every other cell is a specific kind of mistake.</p>
      <div class="scroll"><table class="data cm"><thead><tr><th>Real ↓ / Predicted →</th>${v.map(b => `<th>${esc(b)}</th>`).join('')}</tr></thead><tbody>${v.map(a => `<tr><th>${esc(a)}</th>${v.map(b => `<td class="${a === b ? 'diag' : t[a][b] ? 'miss' : ''}">${t[a][b]}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
  };
  const resultHTML = () => {
    const m = st.model, goal = o.goal;
    const met = goal ? m.acc >= goal : null, b = baseline(m), h = hyp();
    const tries = (S.logs[logKey] || []).filter(l => l.ds === ds().name && l.label === m.label).length;
    return `<div class="accbig ${met === false ? 'low' : ''}"><b>${m.acc}%</b><span>accurate on ${m.nTest} test rows${m.labelType === 'num' ? `, counting a prediction as correct when it is within ${m.tol} of the real value` : ''}</span></div>
      <p class="small baseline"><b>Baseline:</b> a model that would ${b.how} scores <b>${b.acc}%</b> on the same test rows. Yours is ${m.acc - b.acc >= 0 ? `<b>${m.acc - b.acc} points better</b>` : `<b>${b.acc - m.acc} points worse</b>`} than guessing.</p>
      ${o.hypothesis !== false && h.text ? `<p class="small"><b>Your hypothesis:</b> ${esc(h.text)}${h.guess !== '' && h.guess != null ? ` You expected ${esc(h.guess)}%; the result was ${m.acc}%.` : ''} Was it supported? Use the charts and the confusion matrix to explain why.</p>` : ''}
      ${tries >= 5 ? `<p class="warn small"><b>Careful:</b> you have now tried ${tries} models on the same ${m.nTest} test rows. When you keep tuning until the test score goes up, the test rows stop being “unseen”, and the best score is partly luck. Report your first good model, or say how many you tried.</p>` : ''}
      ${goal ? `<p class="${met ? 'ok' : 'warn'}">${met ? `Goal met: at least ${goal}%.` : `Goal: at least ${goal}%. Try different features.`}</p>` : ''}
      ${confusion(m)}
      <details><summary>See test results</summary><div class="scroll"><table class="data"><thead><tr>${m.feats.map(f => `<th>${esc(f.name)}</th>`).join('')}<th>Real</th><th>Predicted</th><th></th></tr></thead><tbody>
      ${m.results.slice(0, 12).map(x => `<tr>${m.feats.map(f => `<td>${esc(x.row[f.name])}</td>`).join('')}<td>${esc(x.row[m.label])}</td><td>${esc(x.pred)}</td><td>${x.ok ? 'Correct' : 'Wrong'}</td></tr>`).join('')}</tbody></table></div></details>
      <h4>Test it</h4>
      <form class="testform">${m.feats.map(f => `<label class="field">${esc(f.name)} ${f.type === 'num' ? `<input type="number" name="${esc(f.name)}" value="${Math.round((f.min + f.max) / 2)}" min="${f.min}" max="${f.max}" step="any">` : `<select name="${esc(f.name)}">${f.values.map(v => `<option>${esc(v)}</option>`).join('')}</select>`}</label>`).join('')}
      <button class="btn ghost">Predict</button><p class="pred" aria-live="polite"></p></form>
      ${o.save === false ? '' : `<h4>Save your model</h4>
      <form class="saveform">
        <label class="field">Model name <input name="name" required value="${esc(o.name || '')}" placeholder="for example, Pizza Picker"></label>
        <label class="field">Description <textarea name="desc" rows="2">${esc(o.card?.desc || '')}</textarea></label>
        <label class="field">Intended uses <textarea name="use" rows="2">${esc(o.card?.use || '')}</textarea></label>
        <label class="field">Limitations and warnings <textarea name="warn" rows="2">${esc(o.card?.warn || '')}</textarea></label>
        <button class="btn">Save model and model card</button></form>`}`;
  };
  el.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.hyp) { const k = hypKey(); S.misc.hyp = S.misc.hyp || {}; S.misc.hyp[k] = { ...(S.misc.hyp[k] || {}), [t.dataset.hyp]: t.value, at: Date.now() }; A.save(); return; }
    if (t.dataset.k === 'ds') { st.ds = t.value; st.label = o.label || ''; st.feats = []; st.model = null; st.chart = ''; draw(); }
    if (t.dataset.k === 'label') { st.label = t.value; st.feats = []; st.model = null; st.chart = ''; draw(); }
    if (t.dataset.feat) {
      const f = t.dataset.feat;
      if (t.checked) { if (o.maxFeats && st.feats.length >= o.maxFeats) { t.checked = false; return A.toast(`Use at most ${o.maxFeats} features.`); } st.feats.push(f); }
      else st.feats = st.feats.filter(x => x !== f);
      A.$('[data-act=train]', el).disabled = !st.feats.length;
    }
  });
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.chart) { st.chart = st.chart === b.dataset.chart ? '' : b.dataset.chart; draw(); }
    if (b.dataset.act === 'train') {
      if (o.hypothesis !== false) { const ta = A.$('[data-hyp=text]', el), g = A.$('[data-hyp=guess]', el); const k = hypKey(); S.misc.hyp = S.misc.hyp || {}; S.misc.hyp[k] = { text: ta.value.trim(), guess: g.value, at: Date.now() };
        if (ta.value.trim().length < 15 || g.value === '') { A.toast('Write your hypothesis and expected accuracy before you train.'); return ta.focus(); } }
      st.model = M.train(ds(), st.label, st.feats);
      (S.logs[logKey] = S.logs[logKey] || []).push({ label: st.label, feats: st.feats.slice(), acc: st.model.acc, ds: ds().name, at: Date.now() });
      A.save(); draw();
      o.onTrain && o.onTrain(st.model);
      A.$('.result', el).scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  });
  el.addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, m = st.model;
    if (f.classList.contains('testform')) {
      const input = {}; m.feats.forEach(x => input[x.name] = x.type === 'num' ? +f[x.name].value : f[x.name].value);
      const p = M.predict(m, input);
      A.$('.pred', f).innerHTML = `Prediction: <b>${esc(p.value)}</b><br><span class="small">The ${m.k} most similar rows in the training data had: ${p.neighbors.map(n => esc(n[m.label])).join(', ')}.</span>`;
    }
    if (f.classList.contains('saveform')) {
      const saved = { ...m, name: f.name.value.trim() || 'My model', card: { desc: f.desc.value, use: f.use.value, warn: f.warn.value }, lesson: A.cur };
      delete saved.results;
      saved.id = 'm' + Date.now().toString(36);
      S.models.push(saved); A.save();
      A.toast('Saved. You can use it in the App Builder.');
      o.onSave && o.onSave(saved);
      f.innerHTML = `<p class="ok">Saved “${esc(saved.name)}”.</p>${A.cardHTML(saved)}`;
    }
  });
  draw();
};

/* ---------- App Builder ---------- */
const fonts = { 'Clean': 'Inter, system-ui, sans-serif', 'Bold': '"Space Grotesk", system-ui, sans-serif', 'Rounded': '"Nunito", system-ui, sans-serif', 'Typewriter': '"Courier Prime", monospace', 'Classic': 'Georgia, serif' };
A.newApp = (m, preset = {}) => ({
  id: 'a' + Date.now().toString(36), modelId: m.id, name: m.name + ' App', lesson: A.cur,
  theme: { bg: '#ffffff', ink: '#16181d', accent: '#0b7a5a', font: 'Clean' },
  welcome: { on: false, title: m.name, text: '', btn: 'Start' },
  screens: [m.feats.map(f => f.name)],
  q: Object.fromEntries(m.feats.map(f => [f.name, f.name])), help: {},
  resultTitle: 'Your result', resultText: 'Prediction: {result}', rules: [],
  card: { acc: false, use: false, warn: false }, ...preset
});
A.getApp = id => S.apps.find(a => a.id === id);

A.appCode = (app, m) => {
  const scr = app.screens;
  const L = [];
  L.push(`// ${app.name}: generated from your design`);
  if (app.welcome.on) L.push(`onEvent("startButton", "click", function() {`, `  setScreen("questions1");`, `});`, '');
  scr.forEach((s, i) => { if (i < scr.length - 1) L.push(`onEvent("nextButton${i + 1}", "click", function() {`, `  setScreen("questions${i + 2}");`, `});`, ''); });
  L.push(`onEvent("predictButton", "click", function() {`, `  var data = {};`);
  m.feats.forEach(f => L.push(`  data.${f.name} = getText("${f.name}Input");`));
  L.push(`  getPrediction("${m.name}", data, function(result) {`, `    setText("resultText", ${JSON.stringify(app.resultText.split('{result}')[0])} + result);`);
  app.rules.forEach((r, i) => { L.push(`    ${i ? 'else if' : 'if'} (result == ${JSON.stringify(r.value)}) {`); if (r.text) L.push(`      setText("adviceText", ${JSON.stringify(r.text)});`); if (r.bg) L.push(`      setProperty("resultScreen", "background-color", "${r.bg}");`); L.push('    }'); });
  L.push(`    setScreen("resultScreen");`, `  });`, `});`, '', `onEvent("againButton", "click", function() {`, `  setScreen("${app.welcome.on ? 'welcomeScreen' : 'questions1'}");`, `});`);
  return L.join('\n');
};

// Render a runnable app into el. Returns nothing; manages its own screens.
A.runApp = (el, app, m) => {
  const t = app.theme;
  let screen = app.welcome.on ? 'w' : 0; const input = {};
  const card = () => {
    const c = m.card || {}, bits = [];
    if (app.card.acc) bits.push(`<p><b>Accuracy:</b> ${m.acc}%</p>`);
    if (app.card.use && c.use) bits.push(`<p><b>Use it for:</b> ${esc(c.use)}</p>`);
    if (app.card.warn && c.warn) bits.push(`<p><b>Warning:</b> ${esc(c.warn)}</p>`);
    return bits.length ? `<div class="app-card">${bits.join('')}</div>` : '';
  };
  const draw = () => {
    let body = '';
    if (screen === 'w') body = `<h3>${esc(app.welcome.title)}</h3><p>${esc(app.welcome.text)}</p>${card()}<button class="app-btn" data-go="0">${esc(app.welcome.btn || 'Start')}</button>`;
    else if (screen === 'r') {
      const p = M.predict(m, input), rule = app.rules.find(r => String(r.value) === String(p.value));
      body = `<div class="app-res" ${rule?.bg ? `style="background:${esc(rule.bg)}"` : ''}><h3>${esc(app.resultTitle)}</h3><p class="app-big">${esc(app.resultText.replace('{result}', p.value))}</p>${rule?.text ? `<p>${esc(rule.text)}</p>` : ''}</div>${card()}<button class="app-btn" data-go="again">Start over</button>`;
    } else {
      const fs = app.screens[screen] || [];
      body = `${screen === 0 && !app.welcome.on ? `<h3>${esc(app.name)}</h3>` : ''}${app.info && screen === 0 ? `<p>${esc(app.info)}</p>` : ''}
      ${fs.map(n => { const f = m.feats.find(x => x.name === n); if (!f) return ''; const v = input[n] ?? (f.type === 'num' ? Math.round((f.min + f.max) / 2) : f.values[0]); input[n] = v;
        return `<label class="app-q">${esc(app.q[n] || n)}${app.help[n] ? `<small>${esc(app.help[n])}</small>` : ''}
        ${f.type === 'num' ? `<input type="number" data-in="${esc(n)}" value="${v}" min="${f.min}" max="${f.max}" step="any">` : `<select data-in="${esc(n)}">${f.values.map(x => `<option ${String(x) === String(v) ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>`}</label>`; }).join('')}
      ${screen < app.screens.length - 1 ? `<button class="app-btn" data-go="${screen + 1}">Next</button>` : `<button class="app-btn" data-go="r">${esc(app.predictBtn || 'Get my result')}</button>`}`;
    }
    el.innerHTML = `<div class="phone"><div class="app" style="--abg:${esc(t.bg)};--aink:${esc(t.ink)};--aacc:${esc(t.accent)};font-family:${fonts[t.font] || fonts.Clean}">${body}</div></div>`;
  };
  el.onchange = el.oninput = e => { const n = e.target.dataset.in; if (n) { const f = m.feats.find(x => x.name === n); input[n] = f.type === 'num' ? +e.target.value : e.target.value; } };
  el.onclick = e => { const g = e.target.closest('[data-go]')?.dataset.go; if (g == null) return; screen = g === 'again' ? (app.welcome.on ? 'w' : 0) : g === 'r' ? 'r' : +g; draw(); };
  draw();
};

A.builder = (el, o = {}) => {
  const models = () => S.models.filter(m => !o.models || o.models(m));
  let app = o.appId ? A.getApp(o.appId) : null, view = 'design';
  if (!app && o.lessonApp) app = S.apps.find(a => a.lessonKey === o.lessonApp) || null;
  const draw = () => {
    const ms = models();
    if (!app) {
      el.innerHTML = `<div class="panel"><h4>Start an app</h4>${ms.length ? `<label class="field">Choose a saved model <select id="b-model-${o.lessonApp || 'x'}">${ms.map(m => `<option value="${m.id}">${esc(m.name)} (${esc(m.label)}, ${m.acc}%)</option>`).join('')}</select></label>
      <button class="btn" data-act="new">Import model into a new app</button>` : `<p>${o.needModel || 'Save a model in the Model Lab first, then come back here.'}</p>`}</div>`;
      return;
    }
    const m = A.getModel(app.modelId);
    if (!m) { app = null; return draw(); }
    const tasks = (o.tasks || []).map(t => ({ ...t, done: !!t.ok(app, m) }));
    el.innerHTML = `<div class="builder">
      ${tasks.length ? `<div class="panel tasks"><h4>Tasks</h4><ul>${tasks.map(t => `<li class="${t.done ? 'done' : ''}"><span>${t.done ? 'Done' : 'To do'}</span>${t.t}</li>`).join('')}</ul></div>` : ''}
      <div class="b-grid">
      <div class="b-edit">
        <div class="seg"><button class="${view === 'design' ? 'on' : ''}" data-view="design">Design</button><button class="${view === 'code' ? 'on' : ''}" data-view="code">Code</button><button class="${view === 'card' ? 'on' : ''}" data-view="card">Model card</button></div>
        ${view === 'code' ? `<p class="small">This is the code your design would need in a block-based app tool. It updates as you design.</p><pre class="code">${esc(A.appCode(app, m))}</pre>`
        : view === 'card' ? A.cardHTML(m) : editorHTML(app, m)}
        <div class="row"><button class="btn ghost" data-act="share">Copy share code</button><button class="btn ghost" data-act="close">Switch app</button></div>
      </div>
      <div class="b-prev"><p class="small">Live preview. Click through it like a user would.</p><div class="prevbox"></div></div>
      </div></div>`;
    A.runApp(A.$('.prevbox', el), app, m);
  };
  const editorHTML = (app, m) => {
    const id = app.id;
    return `<details open class="panel"><summary>App name and intro</summary>
      <label class="field">App name <input data-p="name" value="${esc(app.name)}" id="${id}-name"></label>
      <label class="field">Intro text on the first question screen <textarea data-p="info" rows="2" id="${id}-info">${esc(app.info || '')}</textarea></label></details>
    <details class="panel" ${o.open === 'welcome' ? 'open' : ''}><summary>Welcome screen</summary>
      <label class="check"><input type="checkbox" data-p="welcome.on" ${app.welcome.on ? 'checked' : ''} id="${id}-won"> Show a welcome screen</label>
      <label class="field">Title <input data-p="welcome.title" value="${esc(app.welcome.title)}" id="${id}-wt"></label>
      <label class="field">Message <textarea data-p="welcome.text" rows="2" id="${id}-wx">${esc(app.welcome.text)}</textarea></label>
      <label class="field">Button text <input data-p="welcome.btn" value="${esc(app.welcome.btn)}" id="${id}-wb"></label></details>
    <details class="panel" ${o.open === 'questions' ? 'open' : ''}><summary>Questions and screens</summary>
      <p class="small">Write each feature as a friendly question. Use the screen menu to spread questions over several screens.</p>
      ${m.feats.map(f => { const si = app.screens.findIndex(s => s.includes(f.name)); return `<div class="qedit"><p class="kick">${esc(f.name)} <span class="small">${f.type === 'num' ? `number from ${f.min} to ${f.max}` : f.values.map(esc).join(' / ')}</span></p>
        <label class="field">Question <input data-q="${esc(f.name)}" value="${esc(app.q[f.name] || '')}" id="${id}-q-${esc(f.name)}"></label>
        <label class="field">Help text <input data-help="${esc(f.name)}" value="${esc(app.help[f.name] || '')}" placeholder="optional hint for the user" id="${id}-h-${esc(f.name)}"></label>
        <label class="field inline">Screen <select data-scr="${esc(f.name)}" id="${id}-s-${esc(f.name)}">${[1, 2, 3, 4].map(n => `<option value="${n - 1}" ${si === n - 1 ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>`; }).join('')}</details>
    <details class="panel" ${o.open === 'result' ? 'open' : ''}><summary>Result screen and if-statements</summary>
      <label class="field">Result title <input data-p="resultTitle" value="${esc(app.resultTitle)}" id="${id}-rt"></label>
      <label class="field">Result text (use {result} where the prediction goes) <input data-p="resultText" value="${esc(app.resultText)}" id="${id}-rx"></label>
      <p class="small">Add an if-statement: when the result is a certain value, show extra advice and change the color.</p>
      ${app.rules.map((r, i) => `<div class="rule"><span>if result is</span>
        ${m.labelValues ? `<select data-rule="${i}" data-rk="value" id="${id}-rv${i}">${m.labelValues.map(v => `<option ${String(v) === String(r.value) ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select>` : `<input data-rule="${i}" data-rk="value" value="${esc(r.value)}" id="${id}-rv${i}">`}
        <input data-rule="${i}" data-rk="text" value="${esc(r.text)}" placeholder="advice to show" id="${id}-rx${i}">
        <input type="color" data-rule="${i}" data-rk="bg" value="${esc(r.bg || '#ffffff')}" aria-label="Background color" id="${id}-rb${i}">
        <button class="mini" data-delrule="${i}">Remove</button></div>`).join('')}
      ${m.labelValues ? '<button class="btn ghost" data-act="rule">Add an if-statement</button>' : '<p class="small">This model predicts a number, so if-statements compare to an exact value. Try showing the number with a helpful message instead.</p>'}</details>
    <details class="panel" ${o.open === 'card' ? 'open' : ''}><summary>Model card information in the app</summary>
      ${['acc', 'use', 'warn'].map(k => `<label class="check"><input type="checkbox" data-card="${k}" ${app.card[k] ? 'checked' : ''} id="${id}-c${k}"> Show ${{ acc: 'accuracy', use: 'intended use', warn: 'limitations and warnings' }[k]}</label>`).join('')}
      ${!m.card?.use || !m.card?.warn ? '<p class="warn small">This model card is missing an intended use or a warning. Fill them in when you save a model.</p>' : ''}</details>
    <details class="panel" ${o.open === 'style' ? 'open' : ''}><summary>Style</summary>
      <div class="row">
      <label class="field inline">Background <input type="color" data-t="bg" value="${esc(app.theme.bg)}" id="${id}-tbg"></label>
      <label class="field inline">Text <input type="color" data-t="ink" value="${esc(app.theme.ink)}" id="${id}-tink"></label>
      <label class="field inline">Buttons <input type="color" data-t="accent" value="${esc(app.theme.accent)}" id="${id}-tacc"></label>
      <label class="field inline">Font <select data-t="font" id="${id}-tfont">${Object.keys(fonts).map(f => `<option ${f === app.theme.font ? 'selected' : ''}>${f}</option>`).join('')}</select></label></div></details>`;
  };
  const commit = (redraw) => {
    app.screens = app.screens.filter(s => s.length); if (!app.screens.length) app.screens = [[]];
    A.save();
    if (redraw) draw(); else { const m = A.getModel(app.modelId); A.runApp(A.$('.prevbox', el), app, m); refreshTasks(); }
  };
  const refreshTasks = () => {
    const box = A.$('.tasks ul', el); if (!box) return;
    const m = A.getModel(app.modelId);
    box.innerHTML = o.tasks.map(t => { const d = !!t.ok(app, m); return `<li class="${d ? 'done' : ''}"><span>${d ? 'Done' : 'To do'}</span>${t.t}</li>`; }).join('');
  };
  el.addEventListener('input', e => {
    const t = e.target; if (!app) return;
    if (t.dataset.p) { const [a, b] = t.dataset.p.split('.'); const v = t.type === 'checkbox' ? t.checked : t.value; if (b) app[a][b] = v; else app[a] = v; commit(false); }
    if (t.dataset.q) { app.q[t.dataset.q] = t.value; commit(false); }
    if (t.dataset.help) { app.help[t.dataset.help] = t.value; commit(false); }
    if (t.dataset.rule) { app.rules[+t.dataset.rule][t.dataset.rk] = t.value; commit(false); }
    if (t.dataset.card) { app.card[t.dataset.card] = t.checked; commit(false); }
    if (t.dataset.t) { app.theme[t.dataset.t] = t.value; commit(false); }
  });
  el.addEventListener('change', e => {
    const t = e.target; if (!app || !t.dataset.scr) return;
    const n = t.dataset.scr, to = +t.value;
    app.screens = app.screens.map(s => s.filter(x => x !== n));
    while (app.screens.length <= to) app.screens.push([]);
    app.screens[to].push(n);
    const m = A.getModel(app.modelId);
    app.screens = app.screens.map(s => m.feats.map(f => f.name).filter(x => s.includes(x)));
    commit(true);
  });
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.view) { view = b.dataset.view; draw(); }
    if (b.dataset.act === 'new') {
      const m = A.getModel(A.$('select', el).value);
      app = A.newApp(m, o.preset ? o.preset(m) : {}); if (o.lessonApp) app.lessonKey = o.lessonApp;
      S.apps.push(app); A.save(); draw();
    }
    if (b.dataset.act === 'close') { app = null; if (o.lessonApp) S.apps.filter(a => a.lessonKey === o.lessonApp).forEach(a => delete a.lessonKey); A.save(); draw(); }
    if (b.dataset.act === 'rule') { const m = A.getModel(app.modelId); app.rules.push({ value: m.labelValues[0], text: '', bg: '#ffffff' }); commit(true); }
    if (b.dataset.delrule) { app.rules.splice(+b.dataset.delrule, 1); commit(true); }
    if (b.dataset.act === 'share') {
      const m = { ...A.getModel(app.modelId) }; delete m.results;
      A.copy(btoa(unescape(encodeURIComponent(JSON.stringify({ app, model: m })))), b);
    }
  });
  draw();
};

/* ---------- Survey Builder ---------- */
A.survey = (el, o = {}) => {
  const key = o.key || 'mysurvey';
  const sv = S.surveys[key] = S.surveys[key] || JSON.parse(JSON.stringify(o.start || { title: 'My survey', intro: '', qs: [], responses: [] }));
  let mode = 'edit';
  const colName = s => (s || 'question').replace(/[^a-z0-9 ]/gi, '').trim().split(/\s+/).slice(0, 3).map((w, i) => i ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w.toLowerCase()).join('') || 'question';
  const issues = () => {
    const out = [], labels = sv.qs.filter(q => q.label);
    if (labels.length !== 1) out.push(labels.length ? 'Only one question can be the label.' : 'Mark one question as the label: the thing your app will predict.');
    if (sv.qs.filter(q => !q.label).length < 3) out.push('Add at least 3 feature questions.');
    sv.qs.forEach((q, i) => {
      if (!q.text.trim()) out.push(`Question ${i + 1} has no text.`);
      if (q.type === 'cat' && (q.choices.filter(c => c.trim()).length < 2)) out.push(`Question ${i + 1} needs at least 2 answer choices.`);
      if (q.type === 'cat' && q.choices.length > 8) out.push(`Question ${i + 1} has many choices. With few responses, a model needs fewer choices.`);
      if (q.type === 'num' && !(+q.max > +q.min)) out.push(`Question ${i + 1} needs a smallest and a largest number.`);
    });
    const names = sv.qs.map(q => q.col); if (new Set(names).size !== names.length) out.push('Two questions have the same column name.');
    return out;
  };
  const ds = () => ({ name: sv.title, desc: 'Survey responses', cols: sv.qs.map(q => ({ name: q.col, type: q.type, desc: q.text })), rows: sv.responses });
  const draw = () => {
    const iss = issues();
    el.innerHTML = `<div class="survey">
      <div class="seg"><button data-mode="edit" class="${mode === 'edit' ? 'on' : ''}">Write questions</button><button data-mode="collect" class="${mode === 'collect' ? 'on' : ''}">Collect responses</button><button data-mode="data" class="${mode === 'data' ? 'on' : ''}">Data (${sv.responses.length})</button></div>
      ${mode === 'edit' ? `
        <label class="field">Survey title <input data-s="title" value="${esc(sv.title)}" id="${key}-title"></label>
        <label class="field">Intro for people taking it <textarea data-s="intro" rows="2" id="${key}-intro">${esc(sv.intro)}</textarea></label>
        ${sv.qs.map((q, i) => `<div class="qedit ${q.label ? 'is-label' : ''}">
          <div class="row"><b>Question ${i + 1}</b>${q.label ? '<span class="tag">Label</span>' : ''}<span class="grow"></span><button class="mini" data-up="${i}" aria-label="Move up">Up</button><button class="mini" data-delq="${i}">Remove</button></div>
          <label class="field">Question text <input data-qi="${i}" data-qk="text" value="${esc(q.text)}" id="${key}-q${i}"></label>
          <div class="row"><label class="field inline">Answer type <select data-qi="${i}" data-qk="type" id="${key}-t${i}"><option value="cat" ${q.type === 'cat' ? 'selected' : ''}>Choices</option><option value="num" ${q.type === 'num' ? 'selected' : ''}>Number</option></select></label>
          <label class="field inline">Column name <input data-qi="${i}" data-qk="col" value="${esc(q.col)}" id="${key}-c${i}"></label>
          <label class="check"><input type="radio" name="${key}-label" data-label="${i}" ${q.label ? 'checked' : ''}> This is the label</label></div>
          ${q.type === 'cat' ? `<label class="field">Choices, one per line <textarea rows="3" data-qi="${i}" data-qk="choices" id="${key}-ch${i}">${esc(q.choices.join('\n'))}</textarea></label>` :
          `<div class="row"><label class="field inline">Smallest <input type="number" data-qi="${i}" data-qk="min" value="${esc(q.min)}" id="${key}-mn${i}"></label><label class="field inline">Largest <input type="number" data-qi="${i}" data-qk="max" value="${esc(q.max)}" id="${key}-mx${i}"></label></div>`}
        </div>`).join('')}
        <button class="btn ghost" data-act="addq">Add a question</button>
        <div class="panel ${iss.length ? 'warnbox' : 'okbox'}"><h4>Survey check</h4>${iss.length ? `<ul>${iss.map(x => `<li>${x}</li>`).join('')}</ul>` : '<p>Your survey is ready to collect responses.</p>'}</div>` : ''}
      ${mode === 'collect' ? (iss.length ? `<p class="warn">Fix the survey check first: ${iss[0]}</p>` : `
        <p class="small">Hand this device to each person. When they submit, the form clears for the next person. Responses stay on this device.</p>
        <form class="kiosk"><h3>${esc(sv.title)}</h3><p>${esc(sv.intro)}</p>
        ${sv.qs.map((q, i) => `<label class="field">${esc(q.text)}${q.type === 'cat' ? `<select name="q${i}" required><option value="">Choose one</option>${q.choices.filter(c => c.trim()).map(c => `<option>${esc(c.trim())}</option>`).join('')}</select>` : `<input type="number" name="q${i}" min="${esc(q.min)}" max="${esc(q.max)}" step="any" required>`}</label>`).join('')}
        <button class="btn">Submit response</button></form>`) : ''}
      ${mode === 'data' ? `
        ${sv.responses.length ? A.tableHTML(ds(), 200, { del: true, num: true }) : '<p>No responses yet.</p>'}
        <div class="row">
          <label class="btn ghost filebtn">Add responses from a CSV file<input type="file" accept=".csv,text/csv" data-act="csv"></label>
          <button class="btn ghost" data-act="copycsv" ${sv.responses.length ? '' : 'disabled'}>Copy as CSV</button>
          <button class="btn" data-act="tods" ${sv.responses.length >= 2 ? '' : 'disabled'}>Send to Model Lab as a dataset</button>
        </div>
        <p class="small">Collected with Google Forms or another tool? Download the responses as a CSV file and add them here. Column names must match the column names in your survey.</p>` : ''}
    </div>`;
  };
  el.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.s) { sv[t.dataset.s] = t.value; A.save(); }
    if (t.dataset.qi) {
      const q = sv.qs[+t.dataset.qi], k = t.dataset.qk;
      if (k === 'choices') q.choices = t.value.split('\n');
      else if (k === 'text') { const auto = q.col === colName(q.text); q.text = t.value; if (auto) { q.col = colName(t.value); const c = A.$(`#${key}-c${t.dataset.qi}`, el); if (c) c.value = q.col; } }
      else q[k] = t.value;
      A.save(); if (k === 'type') draw();
    }
  });
  el.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.label) { sv.qs.forEach((q, i) => q.label = i === +t.dataset.label); A.save(); draw(); }
    if (t.dataset.act === 'csv' && t.files[0]) {
      t.files[0].text().then(txt => {
        try {
          const p = A.parseCSV(txt); let added = 0;
          const byName = c => sv.qs.find(q => q.col.toLowerCase() === c.toLowerCase() || q.text.toLowerCase() === c.toLowerCase());
          p.rows.forEach(r => { const o2 = {}; let hit = 0; Object.keys(r).forEach(c => { const q = byName(c); if (q) { o2[q.col] = q.type === 'num' && r[c] !== '' && !isNaN(+r[c]) ? +r[c] : r[c]; hit++; } }); if (hit) { sv.qs.forEach(q => { if (!(q.col in o2)) o2[q.col] = ''; }); sv.responses.push(o2); added++; } });
          A.save(); draw(); A.toast(added ? `Added ${added} responses.` : 'No columns matched your survey questions.');
        } catch (err) { A.toast(err.message); }
      });
    }
  });
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.mode) { mode = b.dataset.mode; draw(); }
    if (b.dataset.act === 'addq') { sv.qs.push({ text: '', type: 'cat', choices: ['', ''], min: 0, max: 10, col: 'question' + (sv.qs.length + 1), label: false }); A.save(); draw(); }
    if (b.dataset.delq) { sv.qs.splice(+b.dataset.delq, 1); A.save(); draw(); }
    if (b.dataset.up) { const i = +b.dataset.up; if (i > 0) { [sv.qs[i - 1], sv.qs[i]] = [sv.qs[i], sv.qs[i - 1]]; A.save(); draw(); } }
    if (b.dataset.del) { sv.responses.splice(+b.dataset.del, 1); A.save(); draw(); }
    if (b.dataset.act === 'copycsv') A.copy(A.toCSV(ds()), b);
    if (b.dataset.act === 'tods') { A.saveDataset(ds(), sv.title + ' data'); A.toast('Saved as a dataset. Find it under “(mine)” in the Model Lab.'); o.onData && o.onData(); }
  });
  el.addEventListener('submit', e => {
    e.preventDefault(); const f = e.target, r = {};
    sv.qs.forEach((q, i) => r[q.col] = q.type === 'num' ? +f['q' + i].value : f['q' + i].value);
    sv.responses.push(r); A.save(); f.reset(); A.toast('Thanks! Response saved. Pass the device to the next person.');
  });
  draw();
};

/* ---------- Data Cleaner ---------- */
A.cleaner = (el, o = {}) => {
  const src = A.getDS(o.ds);
  const d = { name: src.name, desc: src.desc, cols: src.cols.map(c => ({ ...c })), rows: src.rows.map(r => ({ ...r })) };
  const hist = [];
  const snap = () => hist.push(JSON.stringify(d));
  const show = v => String(v).replace(/^ +| +$/g, m => '␣'.repeat(m.length));
  const issues = () => {
    const out = [];
    d.cols.forEach(c => {
      const vals = d.rows.map(r => r[c.name]);
      const blanks = vals.filter(v => v === '' || v == null).length;
      if (blanks) out.push(`${c.name}: ${blanks} blank answer${blanks > 1 ? 's' : ''}`);
      if (c.type === 'cat') {
        const groups = {}; M.values(d.rows, c.name).forEach(v => { const k = String(v).trim().toLowerCase().replace(/[^a-z0-9]/g, ''); (groups[k] = groups[k] || []).push(v); });
        Object.values(groups).filter(g => g.length > 1).forEach(g => { const cnt = v => d.rows.filter(r => String(r[c.name]) === String(v)).length, to = g.slice().sort((a, b) => cnt(b) - cnt(a))[0];
          out.push({ t: `${c.name}: ${g.map(v => '“' + show(v) + '”').join(', ')} look like the same answer`, merge: { col: c.name, vals: g.map(String), to: String(to).trim() } }); });
        const nums = vals.filter(v => v !== '' && !isNaN(+v)).length;
        if (nums && nums >= vals.filter(v => v !== '').length * .6 && nums < vals.filter(v => v !== '').length) out.push(`${c.name}: mostly numbers, but some answers are words`);
      }
    });
    return out;
  };
  const draw = () => {
    const iss = issues();
    lastIss = iss;
    el.innerHTML = `<div class="cleaner">
      <details class="panel" open><summary><b>How to use the Data Cleaner</b></summary><ul class="small">
        <li>Each <b>box below is one column</b> (one survey question). Each line in a box is one answer, with the number of people who gave it.</li>
        <li><b>Fix a spelling:</b> type the correct answer in the <b>change to…</b> box next to it, then press <b>Enter</b> or <b>✓</b>. Every row with that answer changes. (␣ marks an extra space.)</li>
        <li><b>Junk or impossible answers</b> (like “asdf” or 99 free days): press <b>Remove</b> next to that answer. That deletes every row with that answer.</li>
        <li><b>Numbers typed as words:</b> change “two” to 2, then press <b>Make this a number column</b>.</li>
        <li>The <b>Possible problems</b> list updates as you work. Its buttons fix the easy ones for you. Made a mistake? Press <b>Undo</b>.</li>
        <li>When you are done, press <b>Save cleaned dataset</b>.</li></ul></details>
      <div class="panel ${iss.length ? 'warnbox' : 'okbox'}"><h4>Possible problems (${iss.length})</h4>${iss.length ? `<ul>${iss.slice(0, 14).map((x, i) => typeof x === 'string' ? `<li>${esc(x)}</li>` : `<li>${esc(x.t)} <button class="mini" data-merge="${i}">Change all to “${esc(x.merge.to)}”</button></li>`).join('')}</ul>` : '<p>No problems found. This data is ready for the Model Lab.</p>'}</div>
      <div class="row"><button class="btn ghost" data-act="blank">Remove rows with blank answers</button><button class="btn ghost" data-act="undo" ${hist.length ? '' : 'disabled'}>Undo</button><button class="btn" data-act="save">Save cleaned dataset</button></div>
      <div class="colgrid">${d.cols.map(c => {
        const counts = {}; d.rows.forEach(r => { const v = r[c.name] === '' || r[c.name] == null ? '(blank)' : String(r[c.name]); counts[v] = (counts[v] || 0) + 1; });
        const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
        return `<div class="panel colcard"><h4>${esc(c.name)} <small>${c.type === 'num' ? 'number' : 'category'}</small></h4>
        ${c.type === 'cat' ? `<button class="mini" data-num="${esc(c.name)}">Make this a number column</button>` : ''}
        <ul class="counts">${entries.slice(0, 16).map(([v, n]) => `<li><span class="v">${esc(show(v))}</span><span class="n">${n}</span>
          ${v === '(blank)' ? '' : `<input aria-label="Change ${esc(v)} to" placeholder="change to…" data-col="${esc(c.name)}" data-from="${esc(v)}"><button class="mini" data-apply="1" aria-label="Apply change">✓</button>`}
          <button class="mini" data-col="${esc(c.name)}" data-rm="${esc(v)}" title="Remove every row with this answer">Remove</button></li>`).join('')}</ul>
        ${entries.length > 16 ? `<p class="small">${entries.length} different answers. A column with many different answers is hard to learn from.</p>` : ''}
        <button class="mini" data-dropcol="${esc(c.name)}">Delete this column</button></div>`;
      }).join('')}</div></div>`;
  };
  let lastIss = [];
  const apply = t => { const to = t.value.trim(); if (!to || t._done) return; t._done = true; snap(); d.rows.forEach(r => { if (String(r[t.dataset.col]) === t.dataset.from) r[t.dataset.col] = to; }); draw(); };
  el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.from) { e.preventDefault(); apply(e.target); } });
  el.addEventListener('change', e => { if (e.target.dataset.from) apply(e.target); });
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.apply) { const inp = b.previousElementSibling; if (!inp.value.trim()) { inp.focus(); return A.toast('Type the correct answer in the box first.'); } return apply(inp); }
    if (b.dataset.merge) { const m = lastIss[+b.dataset.merge].merge; snap(); d.rows.forEach(r => { if (m.vals.includes(String(r[m.col]))) r[m.col] = m.to; }); draw(); return; }
    if (b.dataset.act === 'undo') { Object.assign(d, JSON.parse(hist.pop())); draw(); }
    if (b.dataset.act === 'blank') { snap(); d.rows = d.rows.filter(r => d.cols.every(c => r[c.name] !== '' && r[c.name] != null)); draw(); }
    if (b.dataset.rm) { snap(); const c = b.dataset.col, v = b.dataset.rm; d.rows = d.rows.filter(r => (r[c] === '' || r[c] == null ? '(blank)' : String(r[c])) !== v); draw(); }
    if (b.dataset.dropcol) { snap(); d.cols = d.cols.filter(c => c.name !== b.dataset.dropcol); d.rows.forEach(r => delete r[b.dataset.dropcol]); draw(); }
    if (b.dataset.num) {
      const n = b.dataset.num, bad = d.rows.filter(r => r[n] !== '' && isNaN(+r[n]));
      if (bad.length) return A.toast(`Fix these answers first: ${[...new Set(bad.map(r => r[n]))].join(', ')}`);
      snap(); d.cols.find(c => c.name === n).type = 'num'; d.rows.forEach(r => { if (r[n] !== '') r[n] = +r[n]; }); draw();
    }
    if (b.dataset.act === 'save') { const k = A.saveDataset(d, src.name + ' (cleaned)'); A.toast('Saved. Choose “' + src.name + ' (cleaned) (mine)” in the Model Lab.'); o.onSave && o.onSave(k); }
  });
  draw();
};
}
