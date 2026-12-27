/* The student gallery at msmeyercs.com/gallery/
   /gallery/                 every posted site
   /gallery/?site=ID         one posted site
   /gallery/?preview=KEY     a site that is not posted yet. Only Ms. Meyer's sheet has these links. */
{
const A = window.A, esc = A.esc, main = A.$('#main'), q = new URLSearchParams(location.search);
const wait = ms => new Promise(r => setTimeout(r, ms));
// Google sometimes turns a request away when a whole class opens the page at once, so try again a few times.
const get = async query => {
  for (let i = 0; ; i++) {
    try { const r = await fetch(`${A.ENDPOINT}?${new URLSearchParams(query)}`); return await r.json(); }
    catch (e) { if (i > 2) throw e; await wait(800 * (i + 1) + Math.random() * 1500); }
  }
};
const page = body => { main.innerHTML = `<header class="hero band slim"><div class="wrap"><nav class="unitnav"><a class="homelink" href="../cs-foundations.html">← CS Foundations</a><a href="../units/csf-web-dev/">Web Development</a></nav><h1>Student gallery</h1><p class="lede">Websites that students wrote in HTML and CSS.</p></div></header><section class="band"><div class="wrap" aria-live="polite">${body}</div></section>`; };
const color = (c, other) => /^rgba?\([\d., ]+\)$/.test(c || '') ? c : other;
const art = colors => { const [a, b] = String(colors || '').split('|'), bg = color(a, '#ffffff'), ink = color(b, '#12432b');
  return `<svg viewBox="0 0 240 120" aria-hidden="true"><rect width="240" height="120" fill="${bg}"/><rect width="240" height="16" fill="#12432b"/><circle cx="12" cy="8" r="3" fill="#b8f5d0"/><circle cx="23" cy="8" r="3" fill="#b8f5d0"/><circle cx="34" cy="8" r="3" fill="#b8f5d0"/><g fill="${ink}"><rect x="18" y="32" width="110" height="14" rx="3"/><g opacity=".45"><rect x="18" y="58" width="196" height="6" rx="3"/><rect x="18" y="72" width="176" height="6" rx="3"/><rect x="18" y="86" width="188" height="6" rx="3"/></g></g></svg>`; };

const list = async () => {
  if (!A.GALLERY) return page('<p>The gallery is not open yet.</p>');
  page('<p>Loading the sites…</p>');
  try {
    const { sites } = await get({ gallery: 'list' });
    page(sites.length ? `<div class="galgrid">${sites.map(s => `<a class="galcard" href="?site=${encodeURIComponent(s.id)}">${art(s.colors)}<span><b>${esc(s.title)}</b><small>by ${esc(s.by)}</small></span></a>`).join('')}</div>` : '<p>No sites are posted yet.</p>');
  } catch (e) { page('<p>The gallery could not load. Wait a minute, then reload this page.</p>'); }
};

const one = async (query, review) => {
  page('<p>Loading the site…</p>');
  let s; try { s = await get(query); } catch (e) { return page('<p>This site could not load. Wait a minute, then reload this page.</p>'); }
  if (!s.ok) return page(review ? '<p>There is no site at this link. Check that you opened it from the sheet.</p>' : '<p>This site is not posted. If it is yours, Ms. Meyer may not have looked at it yet.</p><p><a href="./">See the gallery</a></p>');
  let files, up; try { ({ files, imgs: up } = JSON.parse(s.data)); } catch (e) { return page('<p>This site did not save correctly. Send it to the gallery again.</p>'); }
  const imgs = {}; for (const k in A.images) imgs[k] = A.images[k].url;
  for (const k in up || {}) if (/^data:image\/(jpeg|png|gif|webp);base64,[\w+/=]+$/.test(up[k])) imgs[k] = up[k];
  document.title = `${s.title} by ${s.by}`;
  document.body.classList.add('sitepage');
  const outside = [...new Set(Object.keys(files).filter(f => /\.html?$/.test(f)).flatMap(f => A.ctx(files).links(f)).filter(h => /^https?:/i.test(h)))];
  main.innerHTML = `<div class="sitebar"><a href="./">← Student gallery</a><span><b>${esc(s.title)}</b> by ${esc(s.by)}</span></div>
    ${review ? `<div class="reviewbar"><p><b>${s.posted ? 'This site is posted.' : 'This site is not posted.'}</b> ${s.posted ? 'To take it down, clear' : 'To post it, tick'} its “Post it” box in the sheet.</p>
      <p>Pages: ${Object.keys(files).filter(f => /\.html?$/.test(f)).map(f => `<a href="#${encodeURIComponent(f)}">${esc(f)}</a>`).join(', ')}</p>
      ${s.check ? `<p class="warn">Check first: ${esc(s.check)}.</p>` : ''}
      ${outside.length ? `<p>Links to other websites: ${outside.map(h => `<a href="${esc(h)}" target="_blank" rel="noopener noreferrer">${esc(h)}</a>`).join(', ')}</p>` : ''}</div>` : ''}
    <iframe title="${esc(s.title)}"></iframe>`;
  const frame = A.$('iframe', main), go = f => { location.hash = f; };
  const draw = () => { let f = ''; try { f = decodeURIComponent(location.hash.slice(1)); } catch (e) { } if (!Object.hasOwn(files, f) || !/\.html?$/.test(f)) f = 'index.html'; A.show(frame, files, f, go, { imgs }); };
  addEventListener('hashchange', draw); draw();
};
if (q.get('preview')) one({ preview: q.get('preview') }, true); else if (q.get('site')) one({ site: q.get('site') }); else list();
}
