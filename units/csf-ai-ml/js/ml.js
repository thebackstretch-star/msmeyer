/* Machine learning engine: k-nearest neighbors for categories and numbers. */
{
const A = window.A = window.A || {};
const M = A.ml = {};

M.colType = (ds, name) => (ds.cols.find(c => c.name === name) || {}).type || 'cat';
M.values = (rows, name) => [...new Set(rows.map(r => r[name]).filter(v => v !== '' && v != null))].sort((a, b) => (typeof a === 'number' && typeof b === 'number') ? a - b : String(a).localeCompare(String(b), undefined, { numeric: true }));

// Split rows 80/20 with a fixed shuffle so results are repeatable.
M.split = (rows, seed = 7) => {
  const r = A.rng(seed), idx = rows.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  const cut = Math.max(1, Math.round(rows.length * .8));
  return { train: idx.slice(0, cut).map(i => rows[i]), test: idx.slice(cut).map(i => rows[i]) };
};

function prep(rows, feats) {
  return feats.map(f => {
    if (f.type !== 'num') return { ...f };
    const vs = rows.map(r => +r[f.name]).filter(v => !isNaN(v));
    const min = Math.min(...vs), max = Math.max(...vs);
    return { ...f, min, max, span: (max - min) || 1 };
  });
}
function dist(a, b, F) {
  let d = 0;
  for (const f of F) {
    if (f.type === 'num') { const x = +a[f.name], y = +b[f.name]; d += isNaN(x) || isNaN(y) ? 1 : ((x - y) / f.span) ** 2; }
    else d += String(a[f.name]).trim().toLowerCase() === String(b[f.name]).trim().toLowerCase() ? 0 : 1;
  }
  return Math.sqrt(d);
}
M.neighbors = (rows, input, F, k) => rows.map(r => ({ r, d: dist(input, r, F) })).sort((a, b) => a.d - b.d).slice(0, k);
M.vote = (nb, label, isNum) => {
  if (isNum) return Math.round(nb.reduce((t, n) => t + (+n.r[label]), 0) / nb.length * 10) / 10;
  const c = {};
  nb.forEach((n, i) => c[n.r[label]] = (c[n.r[label]] || 0) + 1 + (nb.length - i) * 1e-3);
  return Object.keys(c).sort((a, b) => c[b] - c[a])[0];
};

// Train: returns a model object with accuracy measured on held-back test rows.
M.train = (ds, label, featNames, opts = {}) => {
  const rows = ds.rows.filter(r => r[label] !== '' && r[label] != null && featNames.every(f => r[f] !== '' && r[f] != null));
  const isNum = M.colType(ds, label) === 'num';
  const feats = featNames.map(n => {
    const c = ds.cols.find(c => c.name === n) || { name: n, type: 'cat' };
    const f = { name: n, type: c.type, desc: c.desc || '' };
    if (f.type === 'num') { const vs = rows.map(r => +r[n]).filter(v => !isNaN(v)); f.min = Math.min(...vs); f.max = Math.max(...vs); }
    else f.values = M.values(rows, n).map(String);
    return f;
  });
  const { train, test } = M.split(rows, opts.seed || 7);
  const k = opts.k || Math.max(1, Math.min(7, Math.round(Math.sqrt(train.length) / 2)));
  const F = prep(train, feats);
  let tol = 0;
  if (isNum) { const vs = rows.map(r => +r[label]); tol = opts.tol ?? Math.max(1, Math.ceil((Math.max(...vs) - Math.min(...vs)) * .1)); }
  const results = test.map(r => {
    const p = M.vote(M.neighbors(train, r, F, k), label, isNum);
    const ok = isNum ? Math.abs(p - r[label]) <= tol : String(p) === String(r[label]);
    return { row: r, pred: p, ok };
  });
  const acc = results.length ? Math.round(results.filter(x => x.ok).length / results.length * 100) : 0;
  return {
    id: 'm' + Date.now().toString(36) + Math.floor(Math.random() * 1e4),
    dataset: ds.name, label, labelType: isNum ? 'num' : 'cat', labelDesc: (ds.cols.find(c => c.name === label) || {}).desc || '',
    labelValues: isNum ? null : M.values(rows, label).map(String),
    feats, k, tol, acc, nTrain: train.length, nTest: test.length,
    rows: train.map(r => { const o = {}; featNames.concat(label).forEach(n => o[n] = r[n]); return o; }),
    results, created: Date.now()
  };
};

M.predict = (model, input) => {
  const F = prep(model.rows, model.feats);
  const nb = M.neighbors(model.rows, input, F, model.k);
  return { value: M.vote(nb, model.label, model.labelType === 'num'), neighbors: nb.map(n => n.r) };
};

// How strongly a feature relates to the label (0 to 1): how much better than guessing the most common label.
M.strength = (ds, label, feat) => {
  const rows = ds.rows.filter(r => r[label] !== '' && r[feat] !== '');
  if (!rows.length) return 0;
  if (M.colType(ds, label) === 'num' && M.colType(ds, feat) === 'num') {
    const xs = rows.map(r => +r[feat]), ys = rows.map(r => +r[label]);
    const mx = xs.reduce((a, b) => a + b) / xs.length, my = ys.reduce((a, b) => a + b) / ys.length;
    let sxy = 0, sxx = 0, syy = 0;
    xs.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) ** 2; syy += (ys[i] - my) ** 2; });
    return sxx && syy ? Math.abs(sxy / Math.sqrt(sxx * syy)) : 0;
  }
  try { const m = M.train(ds, label, [feat]); const base = M.baseline(ds, label); return Math.max(0, (m.acc - base) / (100 - base || 1)); } catch (e) { return 0; }
};
M.baseline = (ds, label) => {
  const c = {}; ds.rows.forEach(r => c[r[label]] = (c[r[label]] || 0) + 1);
  return Math.round(Math.max(...Object.values(c)) / ds.rows.length * 100);
};

// Counts for charts
M.crosstab = (rows, feat, label) => {
  const fv = M.values(rows, feat).map(String), lv = M.values(rows, label).map(String), t = {};
  fv.forEach(f => { t[f] = {}; lv.forEach(l => t[f][l] = 0); });
  rows.forEach(r => { const f = String(r[feat]), l = String(r[label]); if (t[f] && l in t[f]) t[f][l]++; });
  return { fv, lv, t };
};
}
