/* Web Lab: a small HTML and CSS editor with a live preview, a problem finder and a task checklist.
   Student pages run in a sandboxed frame with scripts turned off. */
{
const A = window.A, S = A.S, esc = A.esc;

/* ---------- Colored code ---------- */
const span = (c, t) => `<i class="${c}">${esc(t)}</i>`;
const hiCSS = src => {
  let out = '', inside = false, last = '';
  const re = /\/\*[\s\S]*?(?:\*\/|$)|[{}]|"[^"\n]*"|'[^'\n]*'|[^{}/"']+|[\s\S]/g;
  for (const [t] of src.matchAll(re)) {
    if (t.startsWith('/*')) out += span('co', t);
    else if (t === '{' || t === '}') { inside = t === '{' && !/^\s*@/.test(last); last = ''; out += esc(t); }
    else if (/^["']/.test(t)) out += span('st', t);
    else if (!inside) { last = t; out += span('se', t); }
    else out += t.split(/(;)/).map(d => { const m = d.match(/^(\s*)([\w-]+)(\s*:)([\s\S]*)$/); return m ? esc(m[1]) + span('at', m[2]) + esc(m[3]) + span('st', m[4]) : esc(d); }).join('');
  }
  return out;
};
const hiHTML = src => src.replace(/<!--[\s\S]*?(?:-->|$)|<\/?[a-z!][^<>]*>?|[^<]+|</gi, t => {
  if (t.startsWith('<!--')) return span('co', t);
  const m = t.match(/^(<\/?!?)([\w-]*)([\s\S]*?)(\/?>)?$/);
  if (!/^<\/?[a-z!]/i.test(t) || !m) return esc(t);
  return esc(m[1]) + span('ta', m[2]) + m[3].replace(/("[^"]*"?|'[^']*'?)|([\w:-]+)|([^"'\w]+)/g, (x, s, n) => s ? span('st', s) : n ? span('at', n) : esc(x)) + esc(m[4] || '');
});
A.hi = (src, file) => /\.css$/i.test(file) ? hiCSS(src) : hiHTML(src);
A.code = (src, file = 'x.html') => `<pre class="code">${A.hi(src.trim(), file)}</pre>`;

/* ---------- Reading CSS ---------- */
// Returns [{sel, line, decls: [{p, v, line}]}] and a list of problems a beginner can act on.
A.parseCSS = src => {
  const rules = [], probs = [], media = [];
  const clean = src.replace(/\/\*[\s\S]*?(\*\/|$)/g, m => { if (!m.endsWith('*/')) probs.push([src.slice(0, src.indexOf(m)).split('\n').length, 'This comment never ends. Add */ after it.']); return m.replace(/[^\n]/g, ' '); });
  const lineAt = i => clean.slice(0, i).split('\n').length;
  let i = 0;
  while (i < clean.length) {
    const open = clean.indexOf('{', i), close = clean.indexOf('}', i);
    if (close >= 0 && (open < 0 || close < open)) { probs.push([lineAt(close), 'There is an extra } here, or a { is missing before it.']); i = close + 1; continue; }
    if (open < 0) { const rest = clean.slice(i); if (rest.trim()) probs.push([lineAt(i + rest.search(/\S/)), `“${rest.trim().split('\n')[0].slice(0, 30)}” is outside of a rule. Rules look like selector { property: value; }`]); break; }
    const rawSel = clean.slice(i, open), sel = rawSel.trim(), line = lineAt(i + Math.max(0, rawSel.search(/\S/)));
    if (sel.startsWith('@')) { // media query or similar: read the rules inside it, but do not count them as base rules
      let d = 1, j = open + 1; while (j < clean.length && d) { if (clean[j] === '{') d++; if (clean[j] === '}') d--; j++; }
      if (d) probs.push([line, `${sel} is missing its closing }.`]);
      else if (/^@media\b/i.test(sel)) {
        if (!/\(\s*(max-|min-)?(width|height)\s*[:<>]=?\s*\d+(\.\d+)?(px|em|rem)\s*\)|print|prefers-|orientation|hover/i.test(sel)) probs.push([line, 'Write a media query like @media (max-width: 500px) { ... }']);
        const kid = A.parseCSS(clean.slice(0, open + 1).replace(/[^\n]/g, ' ') + clean.slice(open + 1, j - 1)); media.push({ cond: sel, rules: kid.rules }); probs.push(...kid.probs);
      }
      i = j; continue;
    }
    let end = clean.indexOf('}', open); const nextOpen = clean.indexOf('{', open + 1);
    if (end < 0 || (nextOpen >= 0 && nextOpen < end)) {
      probs.push([line, `The rule for “${sel}” is missing its closing }.`]);
      end = nextOpen < 0 ? clean.length : Math.max(open + 1, clean.lastIndexOf('\n', nextOpen));
    }
    if (!sel) probs.push([line, 'This rule has no selector before the {.']);
    else { try { document.createDocumentFragment().querySelector(sel); } catch (e) { probs.push([line, `“${sel}” is not a selector the browser understands.`]); } }
    const decls = []; let at = open + 1;
    for (const part of clean.slice(open + 1, end).split(';')) {
      const txt = part.trim(), ln = lineAt(at + Math.max(0, part.search(/\S/))); at += part.length + 1;
      if (!txt) continue;
      const c = txt.indexOf(':');
      if (c < 0) { probs.push([ln, `“${txt.split('\n')[0].slice(0, 40)}” needs a colon between the property and the value.`]); continue; }
      const p = txt.slice(0, c).trim().toLowerCase(), v = txt.slice(c + 1).trim();
      if (/\n\s*[\w-]+\s*:/.test(v)) { probs.push([ln, `Put a semicolon ; at the end of this line. Without it, the browser skips “${p}” and the line after it.`]); continue; }
      if (!v) { probs.push([ln, `“${p}” has no value after the colon.`]); continue; }
      const plain = v.replace(/!\s*important/i, '').trim();
      if (!KNOWN.has(p) && !p.startsWith('--') && !CSS.supports(p, 'inherit')) probs.push([ln, `“${p}” is not a CSS property.${near(p, KNOWN)}`]);
      else if (!p.startsWith('--') && !/url\(|var\(/.test(plain) && !CSS.supports(p, plain)) probs.push([ln, `“${plain}” does not work as a value for ${p}.${/^\d+$/.test(plain) ? ' Did you forget px?' : /\d\s+px/.test(plain) ? ' Take out the space before px.' : ''}`]);
      else decls.push({ p, v: plain, line: ln });
    }
    if (sel) rules.push({ sel, line, decls });
    i = end + (clean[end] === '}' ? 1 : 0);
  }
  return { rules, probs, media };
};
const KNOWN = new Set('color background background-color background-image background-size background-position background-repeat border border-color border-width border-style border-radius border-top border-bottom border-left border-right margin margin-top margin-bottom margin-left margin-right padding padding-top padding-bottom padding-left padding-right width height max-width min-width max-height min-height float clear font font-size font-family font-style font-weight text-align text-decoration text-transform text-shadow letter-spacing line-height display flex-direction flex-wrap justify-content align-items align-content align-self order flex flex-grow flex-shrink flex-basis gap opacity box-shadow cursor transition transform list-style list-style-type overflow position top left right bottom z-index box-sizing object-fit'.split(' '));
const TAGS = new Set('html head body title link meta style h1 h2 h3 h4 h5 h6 p ul ol li a img div span br hr strong em b i u small mark sub sup header footer nav main section article aside figure figcaption table thead tbody tr th td caption blockquote q cite code pre button label input form select option textarea video audio source abbr address time dl dt dd del ins details summary'.split(' '));
const VOID = new Set('img br hr meta link input source'.split(' '));
const dist = (a, b) => { const d = [...Array(a.length + 1)].map((_, i) => [i]); for (let j = 0; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1])); return d[a.length][b.length]; };
const near = (w, set) => { let best = null, bd = 3; for (const k of set) { const x = dist(w, k); if (x < bd && x < w.length) { bd = x; best = k; } } return best ? ` Did you mean ${best}?` : ''; };

/* ---------- Reading HTML ---------- */
A.htmlProblems = (src, files = {}, imgs = {}) => {
  const probs = [], stack = [], clean = src.replace(/<!--[\s\S]*?(-->|$)/g, m => { if (!m.endsWith('-->')) probs.push([src.slice(0, src.indexOf(m)).split('\n').length, 'This comment never ends. Add --> after it.']); return m.replace(/[^\n]/g, ' '); });
  const lineAt = i => clean.slice(0, i).split('\n').length;
  if (/<!--/.test(src) === false && /<!-[^-]/.test(src)) probs.push([lineAt(src.search(/<!-[^-]/)), 'Comments start with <!-- (two dashes).']);
  const re = /<(\/?)([a-z][\w-]*)([^<>]*)(>?)/gi; let m;
  while ((m = re.exec(clean))) {
    const [, slash, raw, rest, gt] = m, tag = raw.toLowerCase(), ln = lineAt(m.index);
    if (!gt) { probs.push([ln, `The <${slash}${raw}> tag is missing its >.`]); }
    if ((rest.match(/"/g) || []).length % 2) probs.push([ln, `The <${raw}> tag has a quotation mark that never closes.`]);
    if (!TAGS.has(tag)) { probs.push([ln, `<${slash}${raw}> is not an HTML tag.${near(tag, TAGS)}`]); if (!slash) { const c = clean.indexOf(`</${raw}>`, m.index); if (c < 0) continue; } }
    if (slash) {
      if (VOID.has(tag)) { probs.push([ln, `<${tag}> has no closing tag. Delete </${tag}>.`]); continue; }
      const k = stack.map(s => s.tag).lastIndexOf(tag);
      if (k < 0) { probs.push([ln, `</${tag}> closes a tag that was never opened.`]); continue; }
      stack.splice(k).slice(1).forEach(s => probs.push([s.ln, `<${s.tag}> is never closed. Add </${s.tag}> before </${tag}> on line ${ln}.`]));
      continue;
    }
    if (tag === 'li' && !stack.some(s => s.tag === 'ul' || s.tag === 'ol')) probs.push([ln, 'This <li> is not inside a <ul> or an <ol>.']);
    const at = n => { const x = rest.match(new RegExp(`(?:^|\\s)${n}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`, 'i')); return x ? x[1] ?? x[2] ?? x[3] : null; };
    if (tag === 'img') {
      const s = at('src');
      if (!s) probs.push([ln, 'This <img> needs a src attribute with a file name.']);
      else if (/^https?:/i.test(s)) probs.push([ln, 'Pictures from other websites do not load here. Use the image library or upload a picture.']);
      else if (!imgs[s]) probs.push([ln, `There is no picture named “${s}”.${near(s, Object.keys(imgs))}`]);
      if (at('alt') === null) probs.push([ln, 'Add alt text, so people who cannot see this picture know what it shows.', 'tip']);
    }
    if (tag === 'link') { const h = at('href'); if (h && !files[h] && files[h] !== '') probs.push([ln, `There is no file named “${h}”.${near(h, Object.keys(files))}`]); if (h && !/stylesheet/i.test(at('rel') || '')) probs.push([ln, 'This <link> needs rel="stylesheet".']); }
    if (tag === 'a') { const h = at('href'); if (h === null) probs.push([ln, 'This link needs an href attribute.', 'tip']); else if (h && !/^(https?:|mailto:|#)/i.test(h)) { const f = h.split('#')[0]; if (!(f in files)) probs.push([ln, /^www\.|\.(com|org|net|edu|gov)\b/i.test(h) ? `Links to other websites start with https://` : `There is no page named “${f}”.${near(f, Object.keys(files))}`]); } }
    if (!VOID.has(tag)) stack.push({ tag, ln });
  }
  stack.forEach(s => probs.push([s.ln, `<${s.tag}> is never closed. Add </${s.tag}>.`]));
  const lt = clean.search(/<\s+\/?[a-z]/i); if (lt >= 0) probs.push([lineAt(lt), 'Take out the space right after the <.']);
  return probs.sort((a, b) => a[0] - b[0]);
};

/* ---------- Building the preview ---------- */
const pics = () => { const o = {}; for (const k in A.images) o[k] = A.images[k].url; return Object.assign(o, S.myimgs); };
A.buildPage = (files, page, imgs = pics()) => {
  const d = new DOMParser().parseFromString(files[page] || '', 'text/html');
  d.querySelectorAll('script, base, iframe, object, embed, meta[http-equiv]').forEach(x => x.remove());
  const css = src => src.replace(/@import[^;]*;?/gi, '').replace(/url\(\s*["']?([^"')]*)["']?\s*\)/gi, (m, u) => imgs[u] ? `url("${imgs[u]}")` : 'none').replace(/<\/style/gi, '');
  d.querySelectorAll('link').forEach(l => { const f = l.getAttribute('href'); if (/stylesheet/i.test(l.getAttribute('rel') || '') && f in files) { const s = d.createElement('style'); s.textContent = css(files[f]); l.replaceWith(s); } else l.remove(); });
  d.querySelectorAll('[style]').forEach(x => x.setAttribute('style', css(x.getAttribute('style'))));
  d.querySelectorAll('img, source, video, audio, input').forEach(x => { x.removeAttribute('srcset'); x.removeAttribute('poster'); if (x.hasAttribute('src')) x.setAttribute('src', imgs[x.getAttribute('src')] || 'data:,'); });
  // Nothing on a student page may load from, or send to, another address.
  const lock = d.createElement('meta'); lock.setAttribute('http-equiv', 'Content-Security-Policy'); lock.setAttribute('content', "default-src 'none'; img-src data:; media-src data:; style-src 'unsafe-inline'"); d.head.prepend(lock);
  return '<!DOCTYPE html>' + d.documentElement.outerHTML;
};
// Puts a page in a frame and makes its links move between the student's own files.
// posted: { imgs } for a site in the gallery, where links to other websites really open.
A.show = (frame, files, page, onNav, posted) => {
  frame.setAttribute('sandbox', 'allow-same-origin');
  frame.onload = () => {
    const d = frame.contentDocument; if (!d) return;
    d.addEventListener('auxclick', e => { if (e.target.closest && e.target.closest('a')) e.preventDefault(); });
    d.addEventListener('click', e => {
      const a = e.target.closest && e.target.closest('a'); if (!a) return;
      const h = (a.getAttribute('href') || '').trim(); e.preventDefault();
      if (h.startsWith('#')) { const t = h.length > 1 && d.getElementById(h.slice(1)); if (t) t.scrollIntoView(); return; }
      if (posted && /^https?:/i.test(h)) return void open(h, '_blank', 'noopener,noreferrer');
      if (/^https?:/i.test(h)) return A.toast('This link works. On a published site it opens ' + h.slice(0, 80));
      const f = h.split('#')[0]; if (f in files && /\.html?$/i.test(f)) onNav && onNav(f); else A.toast(`Page not found: “${h}”`);
    });
    d.addEventListener('submit', e => e.preventDefault());
  };
  frame.srcdoc = A.buildPage(files, page, posted && posted.imgs);
};
A.live = (el, files, page = Object.keys(files)[0]) => { const f = A.h('<iframe class="liveframe" title="Result of this code"></iframe>'); el.append(f); const go = p => A.show(f, files, p, go); go(page); return f; };

/* ---------- Checking the tasks ----------
   c.q('index.html', 'h1') finds elements. c.val('index.html', 'h1', 'color') is the value the page's own CSS gives the first match. */
const spec = sel => { const s = sel.replace(/:not\(|\)/g, ''); return (s.match(/#[\w-]+/g) || []).length * 100 + (s.match(/\.[\w-]+|\[[^\]]+\]|(?<!:):[\w-]+/g) || []).length * 10 + (s.match(/(^|[\s>+~])[a-z][\w-]*/gi) || []).length; };
const SHORT = { 'background-color': ['background'], 'border-style': ['border'], 'border-color': ['border'], 'border-width': ['border'], 'flex-direction': ['flex-flow'], 'flex-wrap': ['flex-flow'], 'flex-grow': ['flex'], 'font-size': ['font'], 'font-family': ['font'] };
A.ctx = files => {
  const docs = {}, sheets = {};
  const doc = f => docs[f] = docs[f] || new DOMParser().parseFromString(files[f] || '', 'text/html');
  const sheet = f => sheets[f] = sheets[f] || A.parseCSS(files[f] || '').rules;
  const linked = f => [...doc(f).querySelectorAll('link[rel~=stylesheet]')].map(l => l.getAttribute('href')).filter(h => h in files);
  const c = {
    files, doc, linked, html: Object.keys(files).filter(f => /\.html?$/i.test(f)), css: Object.keys(files).filter(f => /\.css$/i.test(f)),
    src: f => files[f] || '',
    q: (f, sel) => { try { return [...doc(f).querySelectorAll(sel)]; } catch (e) { return []; } },
    n: (f, sel) => c.q(f, sel).length,
    text: (f, sel) => c.q(f, sel).map(x => x.textContent.trim()).filter(Boolean),
    rules: f => f ? sheet(f) : c.css.flatMap(sheet),
    media: () => c.css.flatMap(f => A.parseCSS(files[f] || '').media),
    // value of one property on one element, using specificity and order
    of: (f, el, p) => { let best = null, bs = -1; for (const s of linked(f)) for (const r of sheet(s)) for (const one of r.sel.split(',')) { let hit = false; try { hit = !/::?(hover|active|focus|visited|before|after)/.test(one) && el.matches(one.trim()); } catch (e) { } if (!hit) continue; for (const d of r.decls) if (d.p === p || (SHORT[p] || []).includes(d.p)) { const k = spec(one); if (k >= bs) { bs = k; best = d.v; } } } return best; },
    val: (f, sel, p) => { for (const el of c.q(f, sel)) { const v = c.of(f, el, p); if (v != null) return v; } return null; },
    // does any rule whose selector matches `re` set property p?
    sets: (re, p) => c.rules().some(r => re.test(r.sel) && r.decls.some(d => p.split('|').includes(d.p))),
    probs: f => /\.css$/i.test(f) ? A.parseCSS(files[f]).probs : A.htmlProblems(files[f], files, pics()),
    clean: () => Object.keys(files).every(f => c.probs(f).every(p => p[2] === 'tip')),
    links: f => c.q(f, 'a[href]').map(a => a.getAttribute('href').split('#')[0]),
    words: f => { const d = doc(f).body.cloneNode(true); d.querySelectorAll('*').forEach(x => x.append(' ')); return d.textContent.trim().split(/\s+/).filter(Boolean).length; }
  };
  return c;
};

/* ---------- Editor ---------- */
A.editor = (el, { value, file, onInput, label }) => {
  el.innerHTML = `<div class="ed"><div class="gut" aria-hidden="true"></div><div class="edscroll"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="${esc(label || 'Code editor')}"></textarea></div></div>`;
  const ta = A.$('textarea', el), pre = A.$('pre', el), gut = A.$('.gut', el); let f = file, leave = false;
  const paint = () => { pre.innerHTML = A.hi(ta.value, f) + '\n'; const n = ta.value.split('\n').length; if (+gut.dataset.n !== n) { gut.dataset.n = n; gut.innerHTML = [...Array(n)].map((_, i) => `<span>${i + 1}</span>`).join(''); } };
  const sync = () => { pre.scrollLeft = ta.scrollLeft; pre.scrollTop = ta.scrollTop; gut.scrollTop = ta.scrollTop; };
  const type = t => { if (!document.execCommand('insertText', false, t)) { ta.setRangeText(t, ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); } };
  ta.addEventListener('input', e => { e.stopPropagation(); paint(); sync(); onInput && onInput(ta.value); });
  ta.addEventListener('scroll', sync);
  ta.addEventListener('keydown', e => {
    if (e.key === 'Escape') { leave = true; return; }
    if (e.key === 'Tab' && !leave && !e.shiftKey) { e.preventDefault(); type('  '); }
    if (e.key === 'Enter') { e.preventDefault(); const line = ta.value.slice(0, ta.selectionStart).split('\n').pop(); type('\n' + line.match(/^\s*/)[0] + (/\{\s*$/.test(line) ? '  ' : '')); }
    if (e.key === '}' && ta.selectionStart === ta.selectionEnd) { const line = ta.value.slice(0, ta.selectionStart).split('\n').pop(); if (/^ +$/.test(line)) { e.preventDefault(); ta.setSelectionRange(ta.selectionStart - Math.min(2, line.length), ta.selectionStart); type('}'); } }
    if (e.key !== 'Shift') leave = false;
  });
  const set = (v, file2) => { if (file2) f = file2; ta.value = v; gut.dataset.n = ''; paint(); ta.scrollTop = 0; ta.scrollLeft = 0; sync(); };
  set(value);
  return { set, ta, bad: ns => A.$$('span', gut).forEach((s, i) => s.classList.toggle('bad', ns.includes(i + 1))) };
};

/* ---------- Image library ---------- */
A.library = el => {
  const mine = () => Object.entries(S.myimgs);
  const draw = () => { el.innerHTML = `<div class="lib">${Object.entries(A.images).map(([f, i]) => `<figure><img src="${i.url}" alt="${esc(i.shows)}"><figcaption><code>${f}</code><b>“${i.title}”</b> by ${i.artist}<br><span class="lic ${i.license.startsWith('All') ? 'no' : ''}">${i.license}</span></figcaption></figure>`).join('')}${mine().map(([f, u]) => `<figure><img src="${u}" alt="Your picture ${esc(f)}"><figcaption><code>${esc(f)}</code>Your upload <button class="mini" type="button" data-rmimg="${esc(f)}">Delete</button></figcaption></figure>`).join('')}</div>
    <div class="row"><label class="btn ghost filebtn">Upload a picture<input type="file" accept="image/*"></label><span class="small">Use only pictures you made or have permission to use, with no faces, names or addresses in them. Uploads stay on this computer.</span></div>`; };
  draw();
  el.addEventListener('change', e => {
    const f = e.target.files && e.target.files[0]; if (!f) return; e.stopPropagation();
    if (mine().length >= 6) return A.toast('You can keep 6 uploads. Delete one first.');
    const img = new Image(), u = URL.createObjectURL(f);
    img.onerror = () => { URL.revokeObjectURL(u); A.toast('That file is not a picture this browser can open.'); };
    img.onload = () => {
      const k = Math.min(1, 640 / Math.max(img.width, img.height)), cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(img.width * k)); cv.height = Math.max(1, Math.round(img.height * k));
      const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u);
      let name = f.name.toLowerCase().replace(/\.[^.]*$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || 'picture'; if (A.images[name + '.jpg'] || S.myimgs[name + '.jpg']) name += '-' + (mine().length + 1);
      S.myimgs[name + '.jpg'] = cv.toDataURL('image/jpeg', .75); A.save(); draw(); el.dispatchEvent(new CustomEvent('images', { bubbles: true })); A.toast(`Added. Its file name is ${name}.jpg`);
    };
    img.src = u;
  });
  el.addEventListener('click', e => { const f = e.target.dataset?.rmimg; if (f) { delete S.myimgs[f]; A.save(); draw(); el.dispatchEvent(new CustomEvent('images', { bubbles: true })); } });
};

/* ---------- Share codes (for classmates to open a site) ---------- */
A.pack = files => btoa(unescape(encodeURIComponent(JSON.stringify({ v: 1, by: A.student().name.split(' ')[0] || '', files }))));
A.unpack = t => { const o = JSON.parse(decodeURIComponent(escape(atob(t.trim())))); if (!o.files || typeof o.files !== 'object') throw Error('bad'); for (const k in o.files) o.files[k] = String(o.files[k]); return o; };

/* ---------- Student gallery ----------
   A site goes to the "Gallery" tab of Ms. Meyer's sheet. It is online only while its "Post it" box is ticked there. */
A.GALLERY = !!window.WEBDEV_GALLERY && !!window.WEBDEV_ENDPOINT;
A.galleryURL = id => new URL(`${document.body.dataset.root}../../gallery/${id ? '?site=' + id : ''}`, location.href).href;
// Things a teacher should look at before a site goes online.
A.galleryFlags = (files, full = '') => {
  const all = Object.values(files).join('\n'), text = all.replace(/<[^>]*>/g, ' '), out = [];
  const last = full.trim().split(/\s+/).slice(1).pop() || '';
  if (last.length > 2 && new RegExp(`(^|[^\\p{L}])${last.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}])`, 'iu').test(all)) out.push('your last name');
  if (/[\w.+-]+@[\w-]+\.\w{2,}/.test(all)) out.push('an email address');
  if (/(^|\D)(\(\d{3}\)\s*|\d{3}[-. ])\d{3}[-. ]\d{4}(?!\d)/.test(text)) out.push('a phone number');
  if (/\b\d{1,5}\s+([A-Z][a-z]+\s+){1,3}(Street|St|Avenue|Ave|Road|Rd|Drive|Dr|Lane|Ln|Court|Ct|Boulevard|Blvd)\b/.test(text)) out.push('a street address');
  return out;
};
const usedUploads = files => { const all = Object.values(files).join('\n'); return Object.fromEntries(Object.entries(S.myimgs).filter(([f]) => all.includes(f))); };
const MAXSITE = 780000;  // characters, uploaded pictures included. The sheet's code has the same limit.
A.sendToGallery = async ({ files, title, by, project, colors }) => {
  // Letters outside plain English are written as codes, so nothing breaks when the sheet splits the text into cells.
  const data = JSON.stringify({ files, imgs: usedUploads(files) }).replace(/[\u0080-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
  if (data.length > MAXSITE) throw Error('big');
  const st = A.student(), up = usedUploads(files);
  const flags = A.galleryFlags(files, st.name).map(f => f.replace(/^your /, 'the student’s ')).concat(Object.keys(up).length ? [`${Object.keys(up).length} uploaded ${Object.keys(up).length === 1 ? 'picture' : 'pictures'}`] : []);
  const r = await fetch(A.ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ gallery: 1, name: st.name, period: st.period, title, by, project, colors, flags: flags.join(', '), data }) });
  const o = await r.json(); if (!o.ok || !o.id) throw Error(o.error || 'no'); return o.id;
};

/* ---------- Site map drawn from the links in the student's code ---------- */
const mapHTML = c => {
  if (c.html.length < 2) return '';
  const seen = new Set(['index.html']), todo = ['index.html']; while (todo.length) c.links(todo.pop()).forEach(h => { if (c.html.includes(h) && !seen.has(h)) { seen.add(h); todo.push(h); } });
  return `<details class="linkmap" open><summary>Link map of your site</summary><ul>${c.html.map(f => { const out = [...new Set(c.links(f))].filter(h => c.html.includes(h) && h !== f), ext = c.links(f).filter(h => /^https?:/i.test(h)).length; return `<li><code>${esc(f)}</code> links to ${out.map(h => `<code>${esc(h)}</code>`).join(' ') || '<span class="warn">no other pages</span>'}${ext ? ` and ${ext} outside ${ext === 1 ? 'site' : 'sites'}` : ''}${seen.has(f) ? '' : ' <span class="warn">Nobody can reach this page from index.html yet.</span>'}</li>`; }).join('')}</ul></details>`;
};

/* ---------- The Web Lab ----------
   o: { key, files, tasks: [[text, c => bool]], images, project (add files, send code), title } */
A.web = (el, o) => {
  let st = S.labs[o.key]; if (!st || !st.files) st = { files: { ...o.files } };
  const files = st.files, lesson = A.cur, keep = () => { S.labs[o.key] = st; st.at = Date.now(); A.save(); };
  let cur = o.open || Object.keys(files)[0], page = Object.keys(files).find(f => f === 'index.html') || Object.keys(files).find(f => /\.html?$/i.test(f)), timer, allNow = false;
  if (!(cur in files)) cur = Object.keys(files)[0];
  const box = A.h(`<div class="web"><div class="webbar"><b>${o.title || 'Web Lab'}</b><span class="grow"></span>${o.images ? '<button class="mini" type="button" data-w="lib" aria-expanded="false">Image library</button>' : ''}<button class="mini" type="button" data-w="copy">Copy this file</button><button class="mini" type="button" data-w="reset">Start over</button></div>
    <div class="libbox" hidden></div>
    <div class="webgrid"><div class="webcode"><div class="tabs" role="group" aria-label="Files"></div><div class="edbox"></div></div>
    <div class="webview"><div class="addr"><span class="url"></span><button class="mini" type="button" data-w="phone" aria-pressed="false">Phone size</button><button class="mini" type="button" data-w="full">See the full page</button></div><div class="viewbox"><iframe title="Your web page"></iframe></div></div></div>
    <div class="probs" aria-live="polite"></div><div class="mapbox"></div>
    ${o.tasks ? '<div class="tasks"><h4>Tasks</h4><ul></ul></div>' : ''}
    ${o.tasks && !o.project && o.collect !== false ? '<p class="small labsent" aria-live="polite"></p>' : ''}
    ${o.project ? '<details class="panel vlog"><summary>Version log <span class="vcount"></span></summary><p class="small">Save a version each time a part of your page works. Say <b>what</b> you changed and <b>why</b>. If something breaks later, go back to a version that worked.</p><button class="btn ghost" type="button" data-w="version">Save a version</button><ol></ol></details>' : ''}
    ${o.project ? `<div class="row"><button class="btn" type="button" data-w="send">Send my code to Ms. Meyer</button><button class="btn ghost" type="button" data-w="share">Copy a share code</button><span class="small">A classmate can open your share code on the <a href="${document.body.dataset.root}weblab.html#share">Web Lab page</a>.</span></div>${A.GALLERY ? '<div class="galbox"></div>' : ''}` : ''}</div>`);
  el.append(box);
  const frame = A.$('iframe', box);
  const ed = A.editor(A.$('.edbox', box), { value: files[cur], file: cur, onInput: v => { files[cur] = v; keep(); clearTimeout(timer); timer = setTimeout(run, 250); } });
  const tabs = () => { A.$('.tabs', box).innerHTML = Object.keys(files).map(f => `<button type="button" class="${f === cur ? 'on' : ''}" aria-pressed="${f === cur}" data-file="${esc(f)}">${esc(f)}</button>`).join('') + (o.project ? `<button type="button" class="add" data-w="add">+ New file</button>${Object.keys(files).length > 1 && cur !== 'index.html' ? '<button type="button" class="add" data-w="del">Delete this file</button>' : ''}` : ''); };
  const nav = f => { page = f; run(); };
  const run = () => {
    if (!(page in files)) page = Object.keys(files).find(f => /\.html?$/i.test(f));
    let sc = 0; try { sc = frame.contentDocument.documentElement.scrollTop; } catch (e) { }
    A.show(frame, files, page, nav); const ol = frame.onload; frame.onload = () => { ol(); try { frame.contentDocument.documentElement.scrollTop = sc; frame.contentDocument.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('viewing')) full(false); }); } catch (e) { } };
    A.$('.url', box).textContent = page || '';
    const c = A.ctx(files), pr = c.probs(cur); ed.bad(pr.filter(p => p[2] !== 'tip').map(p => p[0]));
    const other = Object.keys(files).filter(f => f !== cur && c.probs(f).some(p => p[2] !== 'tip'));
    A.$('.probs', box).innerHTML = (pr.length ? `<ul>${pr.slice(0, 5).map(p => `<li class="${p[2] || ''}"><button class="mini" type="button" data-line="${p[0]}">Line ${p[0]}</button> ${esc(p[1])}</li>`).join('')}${pr.length > 5 ? `<li>${pr.length - 5} more. Fix the first one, then look again.</li>` : ''}</ul>` : `<p class="ok">No problems found in ${esc(cur)}.</p>`) + (other.length ? `<p class="small">Also check ${other.map(esc).join(', ')}.</p>` : '');
    A.$('.mapbox', box).innerHTML = o.map === false ? '' : mapHTML(c);
    if (o.tasks) {
      c.versions = st.versions || [];
      const done = o.tasks.map(t => { try { return !!t[1](c); } catch (e) { return false; } });
      A.$('.tasks ul', box).innerHTML = o.tasks.map((t, i) => `<li class="${done[i] ? 'done' : ''}"><span>${done[i] ? '✓ Done' : 'To do'}</span><div>${t[0]}</div></li>`).join('');
      const all = done.every(Boolean); if (all && !st.all) { st.all = Date.now(); keep(); A.toast('All tasks done.'); }
      box.classList.toggle('alldone', all); allNow = all; sendPractice();
    }
  };
  // Practice code goes to Ms. Meyer one time, when every task is done, so she can see code behind each 3.0.
  const codeText = () => Object.entries(files).map(([f, v]) => `FILE: ${f}\n${v}`).join('\n\n').slice(0, 45000);
  const sendPractice = again => {
    const note = A.$('.labsent', box); if (!note) return;
    if (!lesson || !A.lesson(lesson)) return;
    if (allNow && (!st.sent || again)) {
      if (A.student().name) { const l = A.lesson(lesson); st.sent = Date.now(); keep(); A.submit({ sheet: 'Practice Code', lesson: (l.n ? 'Lesson ' + l.n + ': ' : '') + l.title, activity: o.title || '', tasks: `${o.tasks.length} of ${o.tasks.length}`, code: codeText() }); }
      else { note.textContent = 'All tasks done. Type your name at the top of the page so your code can go to Ms. Meyer.'; return; }
    }
    note.innerHTML = st.sent ? `Your finished code went to Ms. Meyer on ${new Date(st.sent).toLocaleDateString()}.${allNow ? ' <button class="mini" type="button" data-w="again">Send it again</button>' : ''}` : 'When every task is done, your code goes to Ms. Meyer by itself.';
  };
  document.addEventListener('change', e => { if (e.target.id === 'who-name') sendPractice(); });
  const versions = () => { const v = st.versions || []; if (!o.project) return; A.$('.vcount', box).textContent = v.length ? `(${v.length} saved)` : '(none saved yet)'; A.$('.vlog ol', box).innerHTML = v.map((x, i) => `<li><b>${new Date(x.at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</b>: ${esc(x.note)} <button class="mini" type="button" data-back="${i}">Go back to this version</button></li>`).join(''); };
  const saveVersion = note => { st.versions = [...(st.versions || []), { at: Date.now(), note, files: { ...files } }].slice(-20); keep(); versions(); };
  // Show the page by itself. The preview stays in place in the document, so it does not reload.
  let backTo = 0;
  const onEsc = e => { if (e.key === 'Escape') full(false); };
  const full = on => {
    const b = A.$('[data-w="full"]', box); if (on) backTo = scrollY; A.$('.webview', box).classList.toggle('max', on); document.body.classList.toggle('viewing', on);
    b.textContent = on ? 'Back to my code' : 'See the full page'; b.focus({ preventScroll: true });
    if (!on) scrollTo({ top: backTo, behavior: 'instant' });
    document[on ? 'addEventListener' : 'removeEventListener']('keydown', onEsc);
  };
  const open = f => { cur = f; ed.set(files[f], f); tabs(); if (/\.html?$/i.test(f)) page = f; run(); };
  box.addEventListener('images', run);
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.file) return open(b.dataset.file);
    if (b.dataset.line) { const n = +b.dataset.line, v = ed.ta.value.split('\n'), at = v.slice(0, n - 1).join('\n').length + (n > 1 ? 1 : 0); ed.ta.focus(); ed.ta.setSelectionRange(at, at + (v[n - 1] || '').length); ed.ta.scrollTop = Math.max(0, (n - 5) * 21); return; }
    if (b.dataset.back) { const v = st.versions[+b.dataset.back]; if (JSON.stringify(files) !== JSON.stringify(st.versions[st.versions.length - 1].files)) saveVersion(`Saved by itself before going back to an older version`); Object.keys(files).forEach(k => delete files[k]); Object.assign(files, v.files); keep(); open(cur in files ? cur : Object.keys(files)[0]); A.toast('You are back on that version.'); return; }
    const w = b.dataset.w, ask = (html, ok) => { A.$('.askbar', box)?.remove(); const f = A.h(`<form class="askbar panel">${html}<button class="mini" type="submit">OK</button><button class="mini" type="button" data-x>Cancel</button></form>`); A.$('.webbar', box).after(f); (A.$('input', f) || A.$('button', f)).focus(); A.$('[data-x]', f).onclick = () => f.remove(); f.onsubmit = ev => { ev.preventDefault(); if (ok(f) !== false) f.remove(); }; };
    if (w === 'lib') { const l = A.$('.libbox', box); if (!l.childElementCount) A.library(l); l.hidden = !l.hidden; b.setAttribute('aria-expanded', !l.hidden); }
    if (w === 'again') sendPractice(true);
    if (w === 'version') ask('<label>What did you change, and why? <input class="vnote" placeholder="Made the cards wrap so they fit on a phone" autocomplete="off"></label>', f => { const n = A.$('input', f).value.trim(); if (n.length < 12) { A.toast('Say what you changed and why.'); return false; } saveVersion(n); A.$('.vlog', box).open = true; run(); });
    if (w === 'copy') A.copy(files[cur], b);
    if (w === 'phone') { const on = A.$('.viewbox', box).classList.toggle('phonew'); b.setAttribute('aria-pressed', on); b.textContent = on ? 'Computer size' : 'Phone size'; }
    if (w === 'full') full(!A.$('.webview', box).classList.contains('max'));
    if (w === 'reset') ask('<span>Erase your changes here and go back to the starting code?</span>', () => { Object.keys(files).forEach(k => delete files[k]); Object.assign(files, o.files); if (!st.sent) delete st.all; keep(); open(o.open in files ? o.open : Object.keys(files)[0]); });
    if (w === 'del') ask(`<span>Delete ${esc(cur)}?</span>`, () => { delete files[cur]; keep(); open(Object.keys(files)[0]); });
    if (w === 'add') ask('<label>File name <input placeholder="about.html" autocomplete="off"></label>', f => {
      const n = A.$('input', f).value.trim(); if (!/^[a-z0-9_-]+\.(html|css)$/.test(n)) { A.toast('Use lowercase letters, numbers and dashes, and end with .html or .css'); return false; } if (n in files) { A.toast('You already have a file with that name.'); return false; }
      const sheet = Object.keys(files).find(k => /\.css$/.test(k)) || 'style.css';
      files[n] = /css$/.test(n) ? '/* Styles go here */\n' : `<!DOCTYPE html>\n<html>\n  <head>\n    <title>${n.replace('.html', '')}</title>\n    <link rel="stylesheet" href="${sheet}">\n  </head>\n  <body>\n    \n  </body>\n</html>\n`; keep(); open(n); });
    if (w === 'send') { if (!A.student().name) return A.toast('Type your name at the top of the page first.'); const c = A.ctx(files); c.versions = st.versions || []; A.submit({ sheet: 'Project Code', lesson: o.lesson || '', project: o.title || '', tasks: o.tasks ? `${o.tasks.filter(t => { try { return t[1](c); } catch (x) { return false; } }).length} of ${o.tasks.length}` : '', versions: (st.versions || []).map(v => `${new Date(v.at).toLocaleString()}: ${v.note}`).join('\n'), code: codeText() }); }
    if (w === 'share') A.copy(A.pack(files), b);
  });
  // Send to the student gallery
  const gal = A.$('.galbox', box);
  const drawGal = () => { const g = st.gallery; gal.innerHTML = `<div class="row"><button class="btn ghost" type="button" data-w="gallery">${g ? 'Send a new version to the gallery' : 'Send to the student gallery'}</button><span class="small">${g ? `Sent ${new Date(g.at).toLocaleDateString()}. Ms. Meyer looks at each site before it goes online. Once she posts it, your link is <a href="${A.galleryURL(g.id)}" target="_blank" rel="noopener">${esc(A.galleryURL(g.id))}</a>` : 'Ms. Meyer looks at each site before it goes online.'}</span></div>`; };
  const askGal = () => {
    if (!A.student().name) return A.toast('Type your name at the top of the page first.');
    if (!files['index.html']) return A.toast('Your site needs a page named index.html.');
    const c = A.ctx(files), flags = A.galleryFlags(files, A.student().name), first = A.student().name.trim().split(/\s+/)[0];
    const f = A.h(`<form class="panel galform"><h4>Send this site to the student gallery</h4><p>Anyone on the internet can see a site once it is posted.</p>
      ${flags.length ? `<p class="warn">Look again: your site seems to have ${flags.join(' and ')} in it. Take it out if it is real.</p>` : ''}
      <label class="field">Name of your site<input name="t" maxlength="60" required value="${esc((c.text('index.html', 'title')[0] || '').slice(0, 60))}"></label>
      <label class="field">Name to show (first name or nickname only)<input name="b" maxlength="40" required value="${esc(first)}"></label>
      <label class="check"><input type="checkbox" name="ok" required> My site has no last names, school name, addresses, phone numbers or pictures of people, and I may use every picture in it.</label>
      <div class="row"><button class="btn" type="submit">Send to the gallery</button><button class="btn ghost" type="button" data-x>Cancel</button></div><p class="fb" aria-live="polite"></p></form>`);
    gal.innerHTML = ''; gal.append(f); f.t.focus(); A.$('[data-x]', f).onclick = drawGal;
    f.onsubmit = async e => {
      e.preventDefault(); const go = A.$('[type=submit]', f), fb = A.$('.fb', f), title = f.t.value.trim(), by = f.b.value.trim();
      const last = A.student().name.trim().split(/\s+/).slice(1).pop();
      if (!title || !by) return fb.textContent = 'Fill in both names first.';
      if (last && last.length > 1 && by.toLowerCase().split(/[^\p{L}]+/u).includes(last.toLowerCase())) return fb.textContent = 'Use only your first name or a nickname.';
      go.disabled = true; fb.textContent = 'Sending. This can take a few seconds.';
      try { const id = await A.sendToGallery({ files: { ...files }, title, by, project: `${o.lesson ? o.lesson + ': ' : ''}${o.title || ''}`, colors: siteColors() }); st.gallery = { id, at: Date.now() }; keep(); drawGal(); A.toast('Sent. Ms. Meyer will look at it.'); }
      catch (err) { go.disabled = false; fb.textContent = err.message === 'big' ? 'Your site is too big to send. Delete an uploaded picture from the site, or use a smaller one.' : 'It did not send. Your site is still saved here. Check your internet connection and try again.'; }
    };
  };
  // The site's own colors, for its card in the gallery
  const siteColors = () => { try { const d = frame.contentDocument, w = d.defaultView, bg = w.getComputedStyle(d.body).backgroundColor, h = d.querySelector('h1,h2,p') || d.body; return [/, 0\)$/.test(bg) ? 'rgb(255, 255, 255)' : bg, w.getComputedStyle(h).color].join('|'); } catch (e) { return ''; } };
  if (gal) { drawGal(); gal.addEventListener('click', e => { if (e.target.dataset?.w === 'gallery') askGal(); }); }
  versions(); tabs(); run();
  return { files, run, open };
};
}
