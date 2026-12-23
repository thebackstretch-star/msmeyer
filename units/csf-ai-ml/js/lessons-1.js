/* Lessons 0-7 */
{
const A = window.A, S = A.S, M = A.ml, esc = A.esc, ask = (...a) => A.ask(...a);
const L = (o) => A.lessons.push(o);
const mc = (l, q, o, a, why) => ({ l, q, o, a, why });

/* ---------- Reef Bot (Lesson 1) ---------- */
const FCOL = { orange: '#f08c00', blue: '#1c7ed6', yellow: '#fab005', purple: '#9c36b5', green: '#37b24d', red: '#e03131' };
A.makeItems = (seed, n, trashShare = .35) => {
  const r = A.rng(seed), P = a => a[Math.floor(r() * a.length)], out = [];
  for (let i = 0; i < n; i++) {
    if (r() < trashShare) out.push({ kind: 'trash', body: P(['bottle', 'can', 'bag', 'tire', 'boot']), color: P(Object.keys(FCOL)), eyes: 'none', fin: 'none', tail: 'none', pattern: 'none', mouth: 'none' });
    else out.push({ kind: 'fish', body: P(['long', 'round']), color: P(Object.keys(FCOL)), eyes: P(['small', 'big']), fin: P(['round', 'pointy']), tail: P(['fan', 'fork']), pattern: P(['plain', 'stripes', 'spots']), mouth: P(['smile', 'frown', 'open']) });
  }
  return out;
};
A.itemSVG = (f, size = 96) => {
  const c = FCOL[f.color];
  if (f.kind === 'trash') {
    const s = {
      bottle: `<rect x="34" y="30" width="28" height="48" rx="8" fill="${c}" opacity=".75"/><rect x="42" y="16" width="12" height="16" rx="3" fill="${c}"/><rect x="36" y="44" width="24" height="12" fill="#fff" opacity=".6"/>`,
      can: `<rect x="30" y="26" width="36" height="50" rx="6" fill="#adb5bd"/><rect x="30" y="38" width="36" height="22" fill="${c}"/><ellipse cx="48" cy="26" rx="18" ry="4" fill="#ced4da"/>`,
      bag: `<path d="M26 34 Q48 22 70 34 L74 74 Q48 82 22 74Z" fill="${c}" opacity=".55"/><path d="M36 34 Q40 18 46 32 M52 32 Q58 18 62 34" stroke="${c}" stroke-width="4" fill="none"/>`,
      tire: `<circle cx="48" cy="50" r="28" fill="#343a40"/><circle cx="48" cy="50" r="12" fill="#e9f5f8"/><circle cx="48" cy="50" r="12" fill="none" stroke="${c}" stroke-width="3"/>`,
      boot: `<path d="M34 20 H56 V58 L76 62 Q80 76 70 78 H30 Z" fill="#6f4e37"/><rect x="34" y="70" width="44" height="8" fill="${c}"/>`
    }[f.body];
    return `<svg viewBox="0 0 96 96" width="${size}" height="${size}" role="img" aria-label="${f.color} ${f.body}">${s}</svg>`;
  }
  const rx = f.body === 'long' ? 30 : 23, ry = f.body === 'long' ? 15 : 21;
  const tail = f.tail === 'fan' ? `<path d="M${48 - rx + 4} 50 L${48 - rx - 16} 34 Q${48 - rx - 10} 50 ${48 - rx - 16} 66 Z" fill="${c}"/>` : `<path d="M${48 - rx + 4} 50 L${48 - rx - 18} 32 L${48 - rx - 8} 50 L${48 - rx - 18} 68 Z" fill="${c}"/>`;
  const fin = f.fin === 'round' ? `<path d="M38 ${50 - ry + 2} Q50 ${50 - ry - 14} 60 ${50 - ry + 3}" fill="${c}"/>` : `<path d="M38 ${50 - ry + 2} L58 ${50 - ry - 14} L60 ${50 - ry + 3}" fill="${c}"/>`;
  const pat = f.pattern === 'stripes' ? [-10, 2, 14].map(x => `<rect x="${48 + x}" y="${50 - ry}" width="5" height="${ry * 2}" fill="#fff" opacity=".55" clip-path="url(#b${rx})"/>`).join('') :
    f.pattern === 'spots' ? [[-8, -6], [6, 6], [-2, 8], [10, -6]].map(([x, y]) => `<circle cx="${48 + x}" cy="${50 + y}" r="3.2" fill="#fff" opacity=".6"/>`).join('') : '';
  const er = f.eyes === 'big' ? 6 : 3.4, ex = 48 + rx - 11;
  const mouth = f.mouth === 'smile' ? `<path d="M${48 + rx - 9} 56 q4 4 8 -1" stroke="#222" stroke-width="2" fill="none"/>` : f.mouth === 'frown' ? `<path d="M${48 + rx - 9} 58 q4 -4 8 1" stroke="#222" stroke-width="2" fill="none"/>` : `<circle cx="${48 + rx - 4}" cy="57" r="2.6" fill="#222"/>`;
  return `<svg viewBox="0 0 96 96" width="${size}" height="${size}" role="img" aria-label="${f.color} fish"><defs><clipPath id="b${rx}"><ellipse cx="48" cy="50" rx="${rx}" ry="${ry}"/></clipPath></defs>${tail}${fin}<ellipse cx="48" cy="50" rx="${rx}" ry="${ry}" fill="${c}"/>${pat}<circle cx="${ex}" cy="45" r="${er}" fill="#fff"/><circle cx="${ex + 1}" cy="45" r="${er * .5}" fill="#111"/>${mouth}</svg>`;
};
const IF = ['body', 'color', 'eyes', 'fin', 'tail', 'pattern', 'mouth'];
const IFN = { body: 'body shape', color: 'color', eyes: 'eyes', fin: 'top fin', tail: 'tail', pattern: 'pattern', mouth: 'mouth' };
A.reefBot = (el, o) => {
  // o: {level, prompt, yes, no, truth(item)|null, seed, fishOnly}
  const pool = A.makeItems(o.seed, 60, o.fishOnly ? 0 : .4), test = A.makeItems(o.seed + 99, 24, o.fishOnly ? 0 : .4);
  let i = 0, labels = [];
  const F = IF.map(n => ({ name: n, type: 'cat' }));
  const show = () => {
    if (i >= pool.length) i = 0;
    el.innerHTML = `<div class="reef"><div class="reef-train">
      <p class="kick">${o.prompt}</p>
      <div class="reef-item">${A.itemSVG(pool[i], 150)}</div>
      <div class="row center"><button class="btn" data-l="yes">${o.yes}</button><button class="btn ghost" data-l="no">${o.no}</button></div>
      <p class="small center">Examples labeled: <b>${labels.length}</b>. Label at least 15, then run the bot. More examples usually means better learning.</p>
      <div class="row center"><button class="btn" data-act="run" ${labels.length >= 15 ? '' : 'disabled'}>Run the bot on 24 new items</button></div></div></div>`;
  };
  const run = () => {
    const rows = labels.map(x => ({ ...x.item, lab: x.l }));
    const preds = test.map(t => ({ t, p: M.vote(M.neighbors(rows, t, F, 3), 'lab', false) }));
    const yes = preds.filter(x => x.p === 'yes'), no = preds.filter(x => x.p === 'no');
    let score = '';
    if (o.truth) { const ok = preds.filter(x => (x.p === 'yes') === o.truth(x.t)).length; score = `<p class="accbig"><b>${ok}/24</b><span>sorted correctly</span></p>`; S.misc['reef' + o.level] = ok; A.save(); }
    // importance: how well each feature alone explains the student's labels
    const imp = IF.map(n => { const c = {}; rows.forEach(r => { c[r[n]] = c[r[n]] || { yes: 0, no: 0 }; c[r[n]][r.lab]++; }); const right = Object.values(c).reduce((s, v) => s + Math.max(v.yes, v.no), 0); return { n, v: right / rows.length }; });
    const base = Math.max(rows.filter(r => r.lab === 'yes').length, rows.filter(r => r.lab === 'no').length) / rows.length;
    const bars = imp.map(x => ({ ...x, s: Math.max(0, (x.v - base) / (1 - base || 1)) })).sort((a, b) => b.s - a.s);
    el.innerHTML = `<div class="reef"><div class="two">
      <div><h4>Bot says: ${o.yes}</h4><div class="reef-grid">${yes.map(x => `<span>${A.itemSVG(x.t, 64)}</span>`).join('') || '<p class="small">None</p>'}</div></div>
      <div><h4>Bot says: ${o.no}</h4><div class="reef-grid">${no.map(x => `<span>${A.itemSVG(x.t, 64)}</span>`).join('') || '<p class="small">None</p>'}</div></div></div>
      ${score}
      ${o.level > 1 ? `<h4>What the bot paid attention to</h4><div class="bars">${bars.map(b => `<div class="bar"><span>${IFN[b.n]}</span><i style="width:${Math.round(b.s * 100)}%"></i><em>${Math.round(b.s * 100)}%</em></div>`).join('')}</div>
      <p class="small">A long bar means that feature alone explains many of your labels.</p>` : ''}
      <div class="row"><button class="btn ghost" data-act="more">Label more examples</button><button class="btn ghost" data-act="reset">Start over</button></div></div>`;
  };
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.l) { labels.push({ item: pool[i], l: b.dataset.l }); i++; show(); }
    if (b.dataset.act === 'run') run();
    if (b.dataset.act === 'more') show();
    if (b.dataset.act === 'reset') { labels = []; i = 0; show(); }
  });
  show();
};

/* ---------- Lesson 0 ---------- */
L({ id: 'lesson-0', n: 0, slug: 'lesson-0-start-here', title: 'Start Here: Your AI Toolkit', ch: 0, q: 'What tools will I use to build machine learning apps?', time: '30 min', targets: [],
  steps: [
    { h: 'How this unit works', body: `<p>This unit is self-paced. Every lesson page has the same parts:</p>
      <ul class="steps"><li><b>Learn</b>: short readings and examples.</li><li><b>Try it</b>: hands-on activities right on the page. Nothing to log into.</li><li><b>Reflect</b>: questions you answer in full sentences.</li><li><span class="pen">${A.pencil}1</span> <b>Doodle notes</b>: when you see this pencil and a number, find the same number in your notes and write the definition there. Color and finish the picture too. <a href="../doodle-notes.pdf" target="_blank" rel="noopener">Open the doodle notes to print</a>.</li><li><b>Mastery check</b>: a short check scored on the same 1.0 to 4.0 scale as Unplugged Week.</li></ul>
      <p>Your work saves in this browser automatically. Use the same computer and browser each day. If you switch computers, open <a href="../mastery.html">My Mastery</a> and copy your backup code first.</p>` },
    { h: 'Meet the three tools', body: `<div class="cards3">
      <div class="tool"><h4>Model Lab</h4><p>Pick a dataset, choose what to predict (the <b>label</b>) and the clues to use (the <b>features</b>), then train a model and check its accuracy.</p></div>
      <div class="tool"><h4>App Builder</h4><p>Import a saved model and design an app around it: screens, questions, colors and if-statements. It even shows the code your design needs.</p></div>
      <div class="tool"><h4>Survey Builder</h4><p>Write a survey, collect responses on a device or import them from a CSV file, clean the data, and send it to the Model Lab.</p></div></div>` },
    { h: 'Try it: use an app that has a model inside', body: `<p>This app was built from a model trained on what 300 teens enjoyed on the weekend. Answer the questions and see what it recommends. Then change one answer at a time. Which answer changes the result the most?</p><div class="w-run"></div>
      ${ask('tour1', 'Which answer changed the recommendation the most? Why do you think that is?')}`,
      mount: el => { const m = A.ensureModel('weekend', { ds: 'weekend', label: 'activity', feats: ['weather', 'budget', 'energy', 'withFriends'], name: 'Weekend Planner', card: { use: 'Suggest a weekend activity for teens.', warn: 'Trained on 300 teens from one area. It does not know about events, cost changes or your town.' } });
        A.runApp(A.$('.w-run', el), A.newApp(m, { welcome: { on: true, title: 'Weekend Planner', text: 'Four quick questions and I will suggest something fun.', btn: 'Let’s go' }, q: { weather: 'What is the weather like?', budget: 'How much can you spend?', energy: 'How much energy do you have?', withFriends: 'Are friends coming?' }, resultText: 'Try this: {result}', theme: { bg: '#fff8e6', ink: '#1d1d1d', accent: '#d9631e', font: 'Rounded' } }), m); } },
    { h: 'Try it: change the design', body: `<p>Here is the same model in the App Builder. Complete the tasks. The preview updates as you work.</p><div class="w-build"></div>`,
      mount: el => { A.ensureModel('weekend', { ds: 'weekend', label: 'activity', feats: ['weather', 'budget', 'energy', 'withFriends'], name: 'Weekend Planner' });
        A.builder(A.$('.w-build', el), { lessonApp: 'l0', models: m => m.starter === 'weekend', open: 'welcome', tasks: [
          { t: 'Import the Weekend Planner model into a new app.', ok: () => true },
          { t: 'Turn on the welcome screen and give it a title.', ok: a => a.welcome.on && a.welcome.title.trim() },
          { t: 'Change the button color.', ok: a => a.theme.accent !== '#0b7a5a' },
          { t: 'Rewrite at least two questions so they read like friendly questions.', ok: (a, m) => m.feats.filter(f => a.q[f.name] && a.q[f.name] !== f.name).length >= 2 }] }); } },
    { h: 'Reflect', body: ask('r1', 'In your own words, what do you think machine learning is? (You will come back to this at the end of the unit.)') }
  ] });

/* ---------- Lesson 1 ---------- */
L({ id: 'lesson-1', n: 1, slug: 'lesson-1-introduction-to-machine-learning', title: 'Introduction to Machine Learning', ch: 1, q: 'How can we use the problem solving process to solve a problem with machine learning?', time: '45 min', targets: ['T1'],
  steps: [
    { h: 'Learn: what is machine learning?', body: `<p><b>Artificial intelligence (AI)</b> is any computer program that does something we think of as needing human intelligence. <b>Machine learning</b> is one kind of AI. Instead of a programmer writing every rule, the computer <b>learns patterns from examples</b>.</p>${A.note(1, 2)}
      ${A.note(3, 4, 5, 6, 7)}
      <p>We will use the <b>problem solving process</b>: <b>Define</b> the goal, <b>Prepare</b> the data, <b>Try</b> by training, and <b>Reflect</b> on the results.</p>` },
    { h: 'Try it, part 1: teach Reef Bot to spot fish', body: `<p><b>Define:</b> Reef Bot cleans the reef by collecting trash, but it must never grab a fish. <b>Prepare:</b> you will label pictures. <b>Try:</b> label each picture, then run the bot.</p><div class="w1"></div>
      ${ask('l1a', 'Reflect: how many of the 24 did Reef Bot sort correctly? What would happen if you labeled some pictures wrong on purpose?')}`,
      mount: el => A.reefBot(A.$('.w1', el), { level: 1, seed: 5, prompt: 'Is this a fish?', yes: 'Fish', no: 'Not fish', truth: x => x.kind === 'fish' }) },
    { h: 'Try it, part 2: teach a fish feature', body: `<p>Now Reef Bot is helping scientists count one kind of fish. Choose what to teach, label at least 15 fish, then run the bot and look at what it paid attention to.</p>
      <label class="field inline">Teach Reef Bot to find <select class="pick2"><option value="blue">blue fish</option><option value="stripes">striped fish</option><option value="pointy">fish with pointy top fins</option><option value="big">fish with big eyes</option></select></label><div class="w2"></div>
      ${ask('l1b', 'Which feature did Reef Bot say was most important? Was it the feature you were teaching? Explain.')}`,
      mount: el => { const go = () => { const v = A.$('.pick2', el).value, nm = A.$('.pick2', el).selectedOptions[0].text;
        const truth = { blue: x => x.color === 'blue', stripes: x => x.pattern === 'stripes', pointy: x => x.fin === 'pointy', big: x => x.eyes === 'big' }[v];
        A.reefBot(A.$('.w2', el), { level: 2, seed: 17, fishOnly: true, prompt: `Is this one of the ${nm}?`, yes: 'Yes', no: 'No', truth }); };
        A.$('.pick2', el).onchange = go; go(); } },
    { h: 'Try it, part 3: teach an opinion', body: `<p>Some words are opinions. There is no single right answer. Choose a word and label fish based on <b>your</b> opinion. Then see what Reef Bot learned about your taste.</p>
      <label class="field inline">Teach the word <select class="pick3"><option>friendly</option><option>scary</option><option>silly</option><option>fancy</option></select></label><div class="w3"></div>
      ${ask('l1c', 'How many of the bot’s picks do you agree with (out of 24)? Do you agree with the features it thought were most important? How could you help it improve?')}
      ${ask('l1d', 'Would your classmates train the same bot? What does that tell you about machine learning and opinions?')}`,
      mount: el => { const go = () => { const w = A.$('.pick3', el).value; A.reefBot(A.$('.w3', el), { level: 3, seed: 29, fishOnly: true, prompt: `Is this fish ${w}?`, yes: w[0].toUpperCase() + w.slice(1), no: 'Not ' + w, truth: null }); };
        A.$('.pick3', el).onchange = go; go(); } }
  ],
  check: { targets: ['T1'], groups: [
    [mc(2, 'In machine learning, what is <b>training data</b>?', ['The examples a computer learns from', 'The rules a programmer writes for the model', 'The new examples the model is asked to judge', 'The predictions the model saves after it runs'], 0, 'Training data is the set of labeled examples.'),
     mc(2, 'What is a <b>label</b>?', ['The answer attached to an example, like “fish”', 'A measurable detail of an example, like its color', 'The model’s guess for an example it has not seen', 'The name of the column the model ignores'], 0, 'The label is what we want the model to predict.')],
    [mc(2, 'A model looks at fins, color and eye size to decide if something is a fish. Fins, color and eye size are…', ['features', 'labels', 'predictions', 'outputs'], 0, 'Features are the details a model uses as clues.'),
     mc(2, 'Which is the best description of <b>machine learning</b>?', ['A computer finds patterns in examples so it can make predictions', 'A programmer writes every rule so the computer can make predictions', 'A computer memorizes examples so it can repeat them exactly later', 'A computer searches the internet for the answer to each new question'], 0, '')],
    [mc(3, 'Jada labels 20 pictures for Reef Bot but marks every <i>blue</i> fish as “not fish” by mistake. What will most likely happen when the bot sees a new blue fish?', ['It will probably say “not fish” because it learned from her labels', 'It will probably say “fish” because its shape matches the other fish', 'It will probably ignore color, since color is not a useful feature', 'It will be unsure and split its answers evenly between the two labels'], 0, 'A model learns whatever pattern is in its labels, including mistakes.'),
     mc(3, 'A bot was trained with 200 pictures of orange fish and 5 of purple fish. On new purple fish it often makes mistakes. What is the best fix?', ['Add many more labeled purple fish to the training data', 'Remove most orange fish so the two colors have equal amounts', 'Train the bot again longer on the same 205 pictures', 'Lower the bot’s confidence so it guesses less often'], 0, 'A model needs enough examples of each kind it will see.')],
    [mc(3, 'You teach a bot the word “silly” and it says the mouth is the most important feature. What does that tell you?', ['Your own labels mostly depended on the mouth', 'Mouths are the feature that defines silliness for most people', 'The bot found a rule about silly fish that you did not teach it', 'The other features were left out of the training pictures'], 0, 'The bot learns the pattern in your labels.'),
     mc(3, 'Two students train the “scary” bot and get different results. Why?', ['They had different opinions, so their labels were different', 'One of them labeled too few pictures for the bot to learn', 'The bot was shown the pictures in a different order each time', 'Scary is not a feature the bot is able to measure'], 0, 'Different training labels give different models.')],
    [mc(3, 'Put the problem solving process in order for training a model.', ['Define the goal, prepare data, try (train), reflect on results', 'Prepare data, define the goal, try (train), reflect on results', 'Define the goal, try (train), prepare data, reflect on results', 'Try (train), reflect on results, define the goal, prepare data'], 0, ''),
     mc(3, 'In the Reef Bot activity, which step was <b>Prepare</b>?', ['Labeling pictures as fish or not fish', 'Deciding that the bot should clean trash from the reef', 'Checking how many new items the bot sorted correctly', 'Letting the bot sort new items it had not seen'], 0, 'Preparing data means collecting and labeling examples.')]
  ], l4: 'Reef Bot will be used in a new ocean that has fish you never labeled (for example, very flat fish and see-through fish). Predict what will happen and explain why. Then describe exactly how you would change the training data so the bot works well there.' } });

/* ---------- Lesson 2 ---------- */
A.patternCards = (el) => {
  const r = A.rng(77), cards = [];
  const gens = { same: () => { const n = 2 + Math.floor(r() * 7); return [n, n + (r() < .5 ? 0 : 1), n]; }, up: () => { const n = 1 + Math.floor(r() * 3); const s = 1 + Math.floor(r() * 3); return [n, n + s, n + 2 * s]; }, valley: () => [7 + Math.floor(r() * 3), 1 + Math.floor(r() * 2), 7 + Math.floor(r() * 3)] };
  ['same', 'up', 'valley', 'same', 'up', 'valley', 'up', 'same', 'valley', 'valley', 'up', 'same'].forEach(k => cards.push({ k, v: gens[k]() }));
  const g = S.misc.pc || cards.map(() => 0);
  const draw = (reveal) => {
    el.innerHTML = `<p class="small">Tap a card to put it in group A, B or C (tap again to change). Group them any way that makes sense to you.</p>
    <div class="pcards">${cards.map((c, i) => `<button class="pcard g${g[i]}" data-i="${i}" aria-label="Card ${c.v.join(', ')}, group ${' ABC'[g[i]] || 'none'}"><span>${c.v.join('</span><span>')}</span><b>${' ABC'[g[i]]}</b>${reveal ? `<em>${{ same: 'flat', up: 'counting up', valley: 'valley' }[c.k]}</em>` : ''}</button>`).join('')}</div>
    <div class="row"><button class="btn" data-act="reveal">Show how the computer grouped them</button></div>${reveal ? `<p>The computer had <b>no labels</b>. It grouped cards whose numbers had similar shapes: <b>flat</b> (all about the same), <b>counting up</b>, and <b>valley</b> (high, low, high). It never knew what the groups “mean”. That is <b>unsupervised learning</b>.</p>` : ''}`;
  };
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.i) { g[+b.dataset.i] = (g[+b.dataset.i] + 1) % 4; S.misc.pc = g; A.save(); draw(false); } if (b.dataset.act) draw(true); };
  draw(false);
};
A.secretGate = (el) => {
  const ok = w => /(.)\1/i.test(w);
  const tried = S.misc.gate || [];
  const starters = ['apple', 'book', 'tree', 'happy', 'letter', 'cat', 'house', 'pencil', 'river', 'blue'];
  const quiz = ['balloon', 'kite', 'coffee', 'tea', 'puppy', 'dog', 'yellow', 'red', 'moon', 'sun'];
  const hints = ['The rule is not about what the word means, and not about how long it is.', 'Compare the spelling of the words. Look at the letters one at a time, left to right.', 'Look for a letter that shows up twice in a row.'];
  let nHint = 0, answers = {}, shown = false;
  const all = () => [...tried, ...starters];
  const draw = () => {
    const right = Object.keys(answers).filter(i => answers[i]).length, done = Object.keys(answers).length;
    el.innerHTML = `<div class="gate">
    <p><b>The puzzle:</b> The Secret Gate follows one hidden rule. Some words are allowed through and some are blocked. The rule is about the <b>letters in the word</b>. Your job is to figure out the rule the way a machine learning model would: by studying labeled examples.</p>
    <ol><li><b>Study the examples.</b> Ten words are already sorted below. Compare the “Passes” list to the “Blocked” list. What do all the passing words have that the blocked words don’t?</li>
    <li><b>Test your guess.</b> Think of a word you predict will pass, type it, and press Test it. Try words you think will be blocked too. Each word gets sorted, so you get more labeled examples.</li>
    <li><b>Check your theory.</b> When you think you know the rule, predict the 10 words at the bottom. Get them all right and you’ve found it.</li></ol>
    <form class="row"><input id="gate-word" aria-label="Word to test" placeholder="type a word" autocomplete="off"><button class="btn">Test it</button></form>
    <div class="two"><div><h4>✅ Passes</h4><p class="wordlist">${all().filter(ok).map(esc).join(', ')}</p></div><div><h4>⛔ Blocked</h4><p class="wordlist">${all().filter(w => !ok(w)).map(esc).join(', ')}</p></div></div>
    <div class="row"><button class="btn ghost" data-act="hint" ${nHint >= hints.length ? 'disabled' : ''}>Stuck? Get a hint (${nHint}/${hints.length})</button></div>
    ${nHint ? `<ul class="small">${hints.slice(0, nHint).map(h => `<li>${h}</li>`).join('')}</ul>` : ''}
    <h4>Check your theory</h4><p class="small">For each word, predict whether the gate lets it through.</p>
    <div class="gq">${quiz.map((w, i) => `<span>${w} <button class="mini" data-w="${i}" data-a="1">passes</button><button class="mini" data-w="${i}" data-a="0">blocked</button><i>${i in answers ? (answers[i] ? ' Correct' : ' Not quite') : ''}</i></span>`).join('')}</div>
    <p class="small">${done ? `${right} of ${quiz.length} correct so far.` : ''} ${right === quiz.length ? '<b>You cracked it!</b>' : ''}</p>
    ${nHint >= hints.length || done === quiz.length ? `<div class="row"><button class="btn ghost" data-act="show">${shown ? 'Hide' : 'Show'} the rule</button></div>` : ''}
    ${shown ? `<p><b>The rule:</b> a word passes if it has the <b>same letter twice in a row</b> (a<b>pp</b>le, b<b>oo</b>k, ba<b>ll</b>oon, co<b>ff</b>ee). You figured it out from examples that were labeled “passes” or “blocked”. That is how <b>supervised learning</b> works.</p>` : ''}</div>`;
  };
  el.addEventListener('submit', e => { e.preventDefault(); const w = A.$('#gate-word', el).value.trim().toLowerCase(); if (w && /^[a-z]+$/.test(w)) { tried.unshift(w); S.misc.gate = tried.slice(0, 30); A.save(); draw(); A.$('#gate-word', el).focus(); } });
  el.addEventListener('click', e => { const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.act === 'hint') { nHint++; draw(); return; }
    if (t.dataset.act === 'show') { shown = !shown; draw(); return; }
    if (t.dataset.w) { answers[t.dataset.w] = ok(quiz[+t.dataset.w]) === (t.dataset.a === '1'); draw(); } });
  draw();
};
L({ id: 'lesson-2', n: 2, slug: 'lesson-2-types-of-machine-learning', title: 'Types of Machine Learning', ch: 1, q: 'What are different types of machine learning?', time: '45 min', targets: ['T1'],
  steps: [
    { h: 'Learn: mental models', body: `<p>When you learn something new, your brain builds a <b>mental model</b>: a pattern you can use again. A machine learning <b>model</b> is the computer version. There are two big ways a model can learn:</p>
      <div class="two"><div class="tool"><h4>Supervised learning</h4><p>The training data has <b>labels</b>. Someone shows the right answers, like flashcards with the answer on the back. The model learns to predict the label.</p></div>
      <div class="tool"><h4>Unsupervised learning</h4><p>The data has <b>no labels</b>. The model looks for groups or patterns on its own, like sorting a pile of buttons without being told the categories.</p></div></div>${A.note(8, 9)}` },
    { h: 'Try it: find patterns without labels', body: `<div class="w1"></div>${ask('a1', 'What strategy did you use to group the cards? Did your groups match the computer’s?')}`, mount: el => A.patternCards(A.$('.w1', el)) },
    { h: 'Try it: the Secret Gate', body: `<div class="w2"></div>${ask('a2', 'What is the rule for passing through the Secret Gate? How did the examples (labels: passes or blocked) help you figure it out?')}${ask('a3', 'Was the Secret Gate more like supervised or unsupervised learning? Why?', { short: true })}`, mount: el => A.secretGate(A.$('.w2', el)) },
    { h: 'Practice: supervised or unsupervised?', body: '<div class="w3"></div>', mount: el => A.practice(A.$('.w3', el), [
      { q: 'A coach shows you how to shoot a free throw, then watches and tells you “good” or “try again” after each shot.', o: ['Supervised', 'Unsupervised'], a: 0, why: 'You get the right answer (feedback) for each try.' },
      { q: 'You get a box of 500 old photos and sort them into piles that seem to go together.', o: ['Supervised', 'Unsupervised'], a: 1, why: 'Nobody told you the categories. You found the groups yourself.' },
      { q: 'You study for a vocabulary quiz with flashcards: word on the front, definition on the back.', o: ['Supervised', 'Unsupervised'], a: 0, why: 'The back of each card is the label.' },
      { q: 'A music app groups songs that sound similar, without knowing their genres.', o: ['Supervised', 'Unsupervised'], a: 1, why: 'The app found groups with no labels.' },
      { q: 'An email program learns from thousands of emails people marked “spam” or “not spam”.', o: ['Supervised', 'Unsupervised'], a: 0, why: 'Each email came with a label.' },
      { q: 'A store looks at what shoppers buy and discovers three kinds of shoppers it did not know about.', o: ['Supervised', 'Unsupervised'], a: 1, why: 'The groups were discovered, not given.' }]) },
    { h: 'Reflect', body: ask('r1', 'Describe something you learned in a supervised way and something you figured out in an unsupervised way. Explain the difference.') }
  ],
  check: { targets: ['T1'], groups: [
    [mc(2, 'Supervised learning uses training data that…', ['has labels (right answers)', 'is grouped by the model with no answers', 'is checked by a person after training', 'has more features than it has rows'], 0, ''),
     mc(2, 'Unsupervised learning…', ['finds groups or patterns in data that has no labels', 'predicts a known label from examples a person already marked', 'learns from a teacher who corrects each prediction as it goes', 'can only sort data into exactly two groups at a time'], 0, '')],
    [mc(2, 'A <b>model</b> in machine learning is…', ['the pattern the computer builds from data, used to make predictions', 'the full table of training data, stored so it can be searched', 'the column of right answers that the computer tries to learn', 'the list of rules a programmer writes before training starts'], 0, ''),
     mc(2, 'Which word means “the answer attached to a training example”?', ['label', 'feature', 'prediction', 'cluster'], 0, '')],
    [mc(3, 'A streaming service groups viewers into “types” based on what they watch. Nobody tells it what the types are. This is…', ['unsupervised learning', 'supervised learning, because the types become labels', 'classification, because viewers end up in groups', 'a rule-based program, because the groups follow rules'], 0, 'It found groups without labels.'),
     mc(3, 'A hospital trains a model with X-rays that doctors marked “broken” or “not broken”. This is…', ['supervised learning', 'unsupervised learning, because the model finds the patterns', 'clustering, because X-rays are sorted into two groups', 'rule-based programming, because doctors set the answers'], 0, 'The doctors supplied labels.')],
    [mc(3, 'In the Secret Gate game, you used words marked “passes” or “blocked” to find the rule. Which kind of learning is that like?', ['Supervised, because each example had a label', 'Unsupervised, because you found the rule yourself', 'Unsupervised, because the words formed two groups', 'Supervised, because a teacher wrote the rule for you'], 0, ''),
     mc(3, 'You sort number cards into groups with no instructions about what the groups should be. That is like…', ['unsupervised learning', 'supervised learning', 'classification', 'testing data'], 0, '')],
    [mc(3, 'A teacher wants a model that predicts whether an essay is “on topic”. Which training data is needed for supervised learning?', ['Essays that people already marked “on topic” or “off topic”', 'Essays grouped by a model into similar topics, with no marks', 'Essays from many topics, plus a list of the topic keywords', 'A teacher’s written rule for what makes an essay on topic'], 0, ''),
     mc(3, 'Which task fits unsupervised learning best?', ['Discover groups of similar customers in sales data', 'Predict which customers will cancel, using past cancellations', 'Sort photos as cat or dog, using photos people already tagged', 'Predict a house price from a table of past sale prices'], 0, '')]
  ], l4: 'Invent a new example of an app that uses unsupervised learning and one that uses supervised learning for the <b>same topic</b> (for example, music or sports). For each, describe the data, whether it has labels, and what the app would learn. Explain why one type fits each goal better.' } });

/* ---------- Lesson 3 ---------- */
const areas = [
  ['Computer vision and sensors', 'how computer vision works', 'AI apps that describe the world for people who are blind'],
  ['Healthcare and well-being', 'AI in medicine diagnosis', 'AI protein folding discovery'],
  ['Environment and wildlife', 'AI detecting plastic litter', 'AI tracking endangered animals'],
  ['Human-robot interaction', 'how voice assistants work', 'how AI chatbots work'],
  ['Art, design and culture', 'AI dance choreography tool', 'AI style transfer art'],
  ['Jobs and the economy', 'careers in artificial intelligence', 'how AI is changing jobs']];
const srch = q => `<a href="https://www.google.com/search?q=${encodeURIComponent(q)}" target="_blank" rel="noopener">${esc(q)}</a>`;
L({ id: 'lesson-3', n: 3, slug: 'lesson-3-innovations-in-ai', title: 'Innovations in AI', ch: 1, q: 'How is AI helping to solve problems around the world?', time: '45 min', targets: ['T7'],
  steps: [
    { h: 'Learn: AI that helps people see', body: `<p>Some phone apps use computer vision to help people who are blind or have low vision. The camera looks at the world and the app reads text aloud, describes a scene, recognizes money, or tells you who is nearby. The model inside was trained on millions of labeled images.</p>
      <p>When you study an AI innovation, ask three questions: <b>Who is the user?</b> <b>What problem does it solve for them?</b> <b>Who else is affected, for better or worse?</b></p>${A.note(10)}
      ${ask('w1', 'Who benefits from an app like this, and how? Can you think of anyone it might not work well for?')}` },
    { h: 'Research an AI innovation', body: `<p>Choose a research area. Use the search links to get started, then find at least two sources. Look for news sites, science magazines, universities or museums.</p>
      <div class="scroll"><table class="data"><thead><tr><th>Area</th><th>Starter searches</th></tr></thead><tbody>${areas.map(a => `<tr><td>${a[0]}</td><td>${srch(a[1])}<br>${srch(a[2])}</td></tr>`).join('')}</tbody></table></div>
      ${ask('x1', 'Research area and the AI technology you chose', { short: true })}${ask('x2', 'What does it do and how does it use data or machine learning?')}
      ${ask('x3', 'Who are the users? How does it help them?')}${ask('x4', 'Who could be harmed or left out by it? How?')}${ask('x5', 'Your sources (titles or links)')}` },
    { h: 'Share', body: `<p>Turn your research into a three-sentence summary a classmate could read in 30 seconds: what it is, who it helps, and one concern.</p>${ask('share', 'Your three-sentence summary', { rows: 4 })}` }
  ],
  check: { targets: ['T7'], groups: [
    [mc(2, 'Which is an example of AI helping people?', ['An app that reads printed text aloud for someone with low vision', 'A spell checker that flags words not in its fixed word list', 'A thermostat that turns on heat at a set temperature', 'A website that shows the same news page to every visitor'], 0, ''),
     mc(2, 'A <b>stakeholder</b> is…', ['anyone affected by a technology, not just its users', 'anyone who pays for or invests in the technology', 'the main users the technology was designed for', 'the team that builds and tests the technology'], 0, '')],
    [mc(2, 'Which is a possible <b>harm</b> of a face recognition system?', ['It may misidentify some groups of people more often than others', 'It may need a lot of storage space for its photo collection', 'It may take longer to unlock a phone than a typed passcode', 'It may stop working when the camera’s lens gets dirty'], 0, ''),
     mc(2, 'Which is a <b>benefit</b> of AI that spots plastic litter in photos of beaches?', ['Cleanup crews can find trash faster', 'Beaches no longer need cleanup crews at all', 'It removes the need to reduce plastic use', 'It works perfectly on any beach in the world'], 0, '')],
    [mc(3, 'A voice assistant understands some accents much better than others. Which explanation is most likely?', ['Its training data had many more recordings of some accents', 'The microphone hardware filters out some kinds of voices', 'Speakers with some accents talk faster than the model allows', 'The model ranks accents by how correct their grammar is'], 0, 'Models do best on the kinds of examples they were trained on.'),
     mc(3, 'A school uses AI to recommend which students get extra tutoring. Who is a stakeholder that might be overlooked?', ['Students whose needs did not show up in the data', 'Teachers who will run the extra tutoring sessions', 'The company that sells the AI to the school', 'Students who already have the highest grades'], 0, '')],
    [mc(3, 'Which question best helps you judge an AI innovation fairly?', ['Who does it help, and who could it leave out or harm?', 'How accurate is it on the data it was trained on?', 'How many people have downloaded or used it so far?', 'Is it faster than the way people did the job before?'], 0, ''),
     mc(3, 'An app helps farmers spot sick plants from photos, but it was trained only on photos from one country. What is a fair concern?', ['It may not work as well on crops or conditions in other places', 'It may be too slow for farmers who need answers right away', 'It may tell farmers to use more pesticide than they need', 'It may need a newer phone than most farmers there own'], 0, '')]
  ], l4: 'Compare two AI innovations you learned about. For each, name a group it helps and a group it could harm. Then argue which one has a better balance of benefits and harms, using evidence from your research.' } });

/* ---------- Lesson 4 ---------- */
const SHOES = M.values(A.data.shoes.rows, 'shoe');
const shoeQs = [['where', 'Where will you spend time today?'], ['weather', 'What is the weather like?'], ['socks', 'Wearing socks today?'], ['plans', 'How would you describe your plans?'], ['compliments', 'Want people to notice your shoes?']];
A.heatTable = (feat) => {
  const { fv, lv, t } = M.crosstab(A.data.shoes.rows, feat, 'shoe');
  const max = Math.max(...fv.flatMap(f => lv.map(l => t[f][l])));
  return `<div class="scroll"><table class="data heat"><thead><tr><th></th>${lv.map(l => `<th>${esc(l)}</th>`).join('')}</tr></thead><tbody>${fv.map(f => `<tr><th>${esc(f)}</th>${lv.map(l => `<td style="--h:${(t[f][l] / max).toFixed(2)}">${t[f][l]}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
};
const shoeTop = (feat, val) => { const { lv, t } = M.crosstab(A.data.shoes.rows, feat, 'shoe'); return lv.slice().sort((a, b) => t[val][b] - t[val][a])[0]; };
L({ id: 'lesson-4', n: 4, slug: 'lesson-4-patterns-in-data', title: 'Patterns in Data', ch: 1, q: 'What strategies do computer models use to make decisions?', time: '45 min', targets: ['T2'],
  steps: [
    { h: 'Try it: Shoe Recommender 1.0', body: `<p>Here is the code for a very simple shoe recommender:</p><pre class="code">onEvent("goButton", "click", function() {\n  setText("result", "Wear sneakers!");\n});</pre>
      ${ask('v1', 'Is this a good recommender? Who would it work for, and who would it fail?')}` },
    { h: 'Try it: Shoe Recommender 2.0', body: `<p>Version 2 uses an if-statement written by a programmer:</p><pre class="code">if (weather == "rainy") {\n  setText("result", "Wear rain boots!");\n} else if (weather == "snowy") {\n  setText("result", "Wear boots!");\n} else {\n  setText("result", "Wear sneakers!");\n}</pre>
      <label class="field inline">Weather <select class="v2"><option>sunny</option><option>rainy</option><option>snowy</option><option>windy</option></select></label> <p class="v2out"></p>
      ${ask('v2', 'This is better, but how did the programmer decide these rules? What would make the rules better?')}`,
      mount: el => { const s = A.$('.v2', el), o = A.$('.v2out', el); const f = () => o.innerHTML = '<b>' + ({ rainy: 'Wear rain boots!', snowy: 'Wear boots!' }[s.value] || 'Wear sneakers!') + '</b>'; s.onchange = f; f(); } },
    { h: 'Learn: let the data decide', body: `<p>Instead of guessing rules, we can <b>survey</b> people and look for patterns. 500 people answered five questions and told us what shoes they wore. Each table shows how many people gave each answer and wore each kind of shoe. Darker cells are <b>hot spots</b>: big clusters of answers.</p>${A.note(11, 12)}
      <div class="tabs-h">${shoeQs.map(([k, q], i) => `<details ${i === 0 ? 'open' : ''} class="panel"><summary>${q}</summary>${A.heatTable(k)}</details>`).join('')}</div>
      ${ask('t1', 'Trend 1: People who answer ____ also tend to wear ____.', { short: true })}${ask('t2', 'Trend 2: People who answer ____ also tend to wear ____.', { short: true })}${ask('t3', 'Trend 3: People who answer ____ also tend to wear ____.', { short: true })}
      ${ask('t4', 'Which question is the least helpful for predicting shoes? Look for a table where every row looks about the same.')}` },
    { h: 'Try it: Ultimate Shoe Recommender', body: `<p>This version combines all five tables. For each shoe it adds up the share of people who gave your answers and wore that shoe. The highest total wins. That is the beginning of a machine learning model!</p><div class="w4"></div>
      ${ask('u1', 'Try three different sets of answers. Did the recommendations make sense? Which answer changed the result the most?')}`,
      mount: el => { const box = A.$('.w4', el), sel = {};
        const draw = () => {
          const sc = {}; SHOES.forEach(s => sc[s] = 0);
          shoeQs.forEach(([k]) => { const v = sel[k] || M.values(A.data.shoes.rows, k)[0]; sel[k] = v; const { lv, t } = M.crosstab(A.data.shoes.rows, k, 'shoe'); const tot = lv.reduce((a, l) => a + t[v][l], 0); lv.forEach(l => sc[l] += t[v][l] / tot); });
          const best = Object.keys(sc).sort((a, b) => sc[b] - sc[a]), mx = sc[best[0]];
          box.innerHTML = `<div class="two"><div>${shoeQs.map(([k, q]) => `<label class="field">${q}<select data-k="${k}">${M.values(A.data.shoes.rows, k).map(v => `<option ${v === sel[k] ? 'selected' : ''}>${v}</option>`).join('')}</select></label>`).join('')}</div>
          <div><p class="accbig"><b>${best[0]}</b><span>recommended</span></p><div class="bars">${best.map(s => `<div class="bar"><span>${s}</span><i style="width:${(sc[s] / mx * 100).toFixed(0)}%"></i><em>${(sc[s] * 100 / 5).toFixed(0)}</em></div>`).join('')}</div></div></div>`;
        };
        box.onchange = e => { sel[e.target.dataset.k] = e.target.value; draw(); }; draw(); } }
  ],
  check: { targets: ['T2'], groups: [
    [mc(2, 'A <b>hot spot</b> in a data table is…', ['a cell with a large cluster of answers', 'a cell with one unusual answer', 'the row with the most total answers', 'a cell where two columns are tied'], 0, ''),
     mc(2, 'A <b>trend</b> in data is…', ['a pattern that shows up again and again', 'one value that is far from all the others', 'the single largest number in the whole table', 'the average of all the values in one column'], 0, '')],
    [r => { const k = ['where', 'weather', 'plans'][Math.floor(r() * 3)], vs = M.values(A.data.shoes.rows, k), v = vs[Math.floor(r() * vs.length)], top = shoeTop(k, v); const others = SHOES.filter(s => s !== top).sort(() => r() - .5).slice(0, 3);
      return { l: 2, q: `In the shoe survey table for “${shoeQs.find(x => x[0] === k)[1]}”, which shoe did people who answered <b>${v}</b> wear most?<div class="mini-heat">${A.heatTable(k)}</div>`, o: [top, ...others], a: 0, why: 'Find the darkest cell in that row.' }; }],
    [r => { const k = ['where', 'plans'][Math.floor(r() * 2)], vs = M.values(A.data.shoes.rows, k), v = vs[Math.floor(r() * vs.length)], top = shoeTop(k, v);
      return { l: 3, q: `Using the survey data, complete the trend: “People who answer <b>${v}</b> to <i>${shoeQs.find(x => x[0] === k)[1]}</i> also tend to wear ____.”<div class="mini-heat">${A.heatTable(k)}</div>`, o: [top, ...SHOES.filter(s => s !== top).slice(0, 3)], a: 0, why: '' }; }],
    [mc(3, 'In one survey question, every answer row has about the same numbers for every shoe. What does that mean?', ['That question is not helpful for predicting shoes', 'That question is the best one for predicting shoes', 'Everyone who answered prefers the same kind of shoe', 'The survey needs more people before it can be used'], 0, 'If the rows look the same, the answer does not change the prediction.'),
     mc(3, 'Why is a survey-based recommender better than Shoe Recommender 2.0’s hand-written rules?', ['Its decisions come from patterns in real people’s answers', 'It uses more if-statements to cover more kinds of people', 'It is never wrong because it uses real survey answers', 'Its rules are written by someone who knows about shoes'], 0, '')],
    [mc(3, 'The Ultimate Recommender adds together the patterns from five questions. Why is that better than using one question?', ['More clues usually give a more reliable recommendation', 'Five questions guarantee the recommendation is correct', 'Adding more questions always makes each pattern stronger', 'Each question is ignored unless all five of them agree'], 0, ''),
     mc(3, 'Someone answers “home”, “lazy” and “no socks”. Based on the hot spots, which recommendation fits best?', ['slippers', 'sneakers', 'sandals', 'boots'], 0, 'Home and lazy are slipper hot spots.')]
  ], l4: 'Look at all five shoe tables. Identify the question that is least useful for predictions and the one that is most useful, and use specific numbers from the tables as evidence. Then write one new survey question you think would be even more useful, and explain the pattern you expect it to show.',
    l4ref: () => `<h4>Reference: the 5 shoe survey tables</h4><p class="small">Darker cells are hot spots. Use these numbers as your evidence.</p>${shoeQs.map(([k, q]) => `<div class="l4tbl"><h5>${q}</h5>${A.heatTable(k)}</div>`).join('')}` } });

/* ---------- Lesson 5 ---------- */
const FOODS = [['apple', 'F', 7, 7], ['banana', 'F', 7, 8], ['grapes', 'F', 8, 9], ['mango', 'F', 9, 4], ['peach', 'F', 8, 6], ['watermelon', 'F', 8, 2], ['pineapple', 'F', 7, 2], ['blueberries', 'F', 7, 9], ['orange', 'F', 6, 4], ['pear', 'F', 7, 6],
  ['broccoli', 'V', 2, 5], ['carrot', 'V', 4, 7], ['potato', 'V', 2, 2], ['onion', 'V', 1, 3], ['spinach', 'V', 1, 6], ['celery', 'V', 2, 7], ['cabbage', 'V', 3, 3], ['green beans', 'V', 3, 6], ['cauliflower', 'V', 2, 4], ['bell pepper', 'V', 4, 6]];
const MYST = [['sweet potato', 'V', 5, 3], ['cherry', 'F', 8, 8], ['corn', 'V', 5, 5], ['lemon', 'F', 2, 5], ['pumpkin', 'V', 4, 1], ['strawberry', 'F', 7, 8]];
const BND = [
  { t: 'Level 1: Fruit or veggie?', intro: 'Start simple. Fruits and veggies sit in two clear groups. Draw a line with every fruit on one side and every veggie on the other.',
    ax: ['sweetness', 'easy to eat'], A: ['fruit', '#e8590c'], B: ['veggie', '#2b8a3e'], pts: FOODS.map(f => [f[0], f[1] === 'F' ? 'A' : 'B', f[2], f[3]]),
    myst: MYST.map(m => [m[0], m[2], m[3]]) },
  { t: 'Level 2: Tricky foods', intro: 'Six tricky foods join the graph: sour fruits and sweet veggies. The groups now sit close together, so a flat or straight-across line will not work. Tilt your line to find the best fit.',
    ax: ['sweetness', 'easy to eat'], A: ['fruit', '#e8590c'], B: ['veggie', '#2b8a3e'],
    pts: [...FOODS.map(f => [f[0], f[1] === 'F' ? 'A' : 'B', f[2], f[3]]), ['lemon', 'A', 2, 5], ['lime', 'A', 2, 6], ['cranberries', 'A', 3, 8], ['grapefruit', 'A', 4, 5], ['beet', 'B', 5, 3], ['sweet potato', 'B', 5, 2]],
    myst: [['tomato', 3, 7], ['corn', 5, 5], ['kiwi', 6, 6]] },
  { t: 'Level 3: Cat or dog?', intro: 'New data, new features: an animal’s size and how pointy its ears are. Some animals break the pattern (a tiny Chihuahua, a huge Maine Coon). You may not get every one right. Find the line that makes the fewest mistakes.',
    ax: ['size', 'pointy ears'], A: ['cat', '#7048e8'], B: ['dog', '#1c7ed6'],
    pts: [['house cat', 'A', 3, 8], ['Siamese', 'A', 3, 9], ['Persian', 'A', 3, 6], ['Bengal', 'A', 4, 8], ['kitten', 'A', 1, 7], ['Sphynx', 'A', 3, 9], ['Ragdoll', 'A', 5, 6], ['tabby', 'A', 4, 7], ['Maine Coon', 'A', 7, 8], ['Scottish Fold', 'A', 3, 2],
      ['Labrador', 'B', 8, 2], ['Great Dane', 'B', 10, 3], ['beagle', 'B', 5, 2], ['bulldog', 'B', 5, 1], ['German shepherd', 'B', 8, 8], ['golden retriever', 'B', 8, 2], ['poodle', 'B', 5, 2], ['husky', 'B', 7, 7], ['corgi', 'B', 4, 7], ['Chihuahua', 'B', 2, 8], ['boxer', 'B', 7, 4]],
    myst: [['Pomeranian', 2, 7], ['Shiba Inu', 5, 7], ['Savannah cat', 6, 9]] },
  { t: 'Level 4: Ripe banana?', intro: 'Bananas are rated by color (0 = green, 10 = brown) and softness. Ripe bananas are in the middle. Green, hard bananas and brown, mushy bananas are both “not ripe”. Get as many right as you can with one straight line, then compare with nearest neighbors.',
    ax: ['color (green → brown)', 'softness'], A: ['ripe', '#f08c00'], B: ['not ripe', '#495057'],
    pts: [['b1', 'A', 5, 5], ['b2', 'A', 4, 5], ['b3', 'A', 6, 5], ['b4', 'A', 5, 4], ['b5', 'A', 5, 6], ['b6', 'A', 6, 6], ['b7', 'A', 4, 4], ['b8', 'A', 6, 4], ['b9', 'A', 4, 6],
      ['g1', 'B', 1, 1], ['g2', 'B', 2, 1], ['g3', 'B', 1, 2], ['g4', 'B', 2, 2], ['g5', 'B', 0, 1], ['m1', 'B', 9, 9], ['m2', 'B', 8, 9], ['m3', 'B', 9, 8], ['m4', 'B', 10, 9], ['m5', 'B', 8, 8]],
    myst: [['banana X', 5, 5], ['banana Y', 2, 3], ['banana Z', 8, 7]] }
];
const bndSide = (L, x, y) => { const v = (L.x2 - L.x1) * (y - L.y1) - (L.y2 - L.y1) * (x - L.x1); return v >= 0 ? 1 : -1; };
const bndScore = (L, pts) => { let a = 0; pts.forEach(p => { if ((bndSide(L, p[2], p[3]) === 1) === (p[1] === 'A')) a++; }); return Math.max(a, pts.length - a); };
const bndAside = (L, pts) => { let a = 0; pts.forEach(p => { if ((bndSide(L, p[2], p[3]) === 1) === (p[1] === 'A')) a++; }); return a >= pts.length - a ? 1 : -1; };
const bndBest = lv => { if (lv.best) return lv.best; const g = []; for (let x = .25; x < 10; x += .5) for (let y = .25; y < 10; y += .5) g.push([x, y]);
  let best = 0; for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) { const s = bndScore({ x1: g[i][0], y1: g[i][1], x2: g[j][0], y2: g[j][1] }, lv.pts); if (s > best) best = s; }
  return (lv.best = best); };
const bndKnn = (lv, x, y, skip) => { const nb = lv.pts.filter(p => p !== skip).map(p => ({ p, d: Math.hypot(p[2] - x, p[3] - y) })).sort((a, b) => a.d - b.d).slice(0, 3); return { v: nb.filter(n => n.p[1] === 'A').length >= 2 ? 'A' : 'B', nb }; };
A.fruitPlot = (el) => {
  const sv = S.misc.bnd || (S.misc.bnd = { lvl: 0, lines: {}, done: {} });
  if (S.misc.line && !sv.lines[0]) sv.lines[0] = S.misc.line;
  let drag = null;
  const W = 420, P = 36, sc = v => P + v / 10 * (W - P - 12), inv = px => Math.max(0, Math.min(10, (px - P) / (W - P - 12) * 10));
  const draw = () => {
    const li = sv.lvl, lv = BND[li], st = sv.lines[li] || (sv.lines[li] = { x1: 1, y1: 9, x2: 9, y2: 1 });
    const n = lv.pts.length, best = bndBest(lv), right = bndScore(st, lv.pts), as = bndAside(st, lv.pts);
    const cls = (x, y) => bndSide(st, x, y) === as ? 'A' : 'B', nm = c => lv[c][0];
    if (right >= best && !sv.done[li]) { sv.done[li] = true; A.save(); }
    const knnRight = lv.pts.filter(p => bndKnn(lv, p[2], p[3], p).v === p[1]).length;
    const svgY = v => W - sc(v) + P - 12;
    el.innerHTML = `<div class="bndtabs row">${BND.map((b, i) => { const open = i === 0 || sv.done[i - 1]; return `<button class="btn ${i === li ? '' : 'ghost'}" data-lvl="${i}" ${open ? '' : 'disabled title="Reach the goal on the level before to unlock"'}>${sv.done[i] ? '★ ' : open ? '' : '🔒 '}Level ${i + 1}</button>`; }).join('')}</div>
    <h4>${lv.t}</h4><p>${lv.intro}</p>
    <div class="two"><div><svg viewBox="0 0 ${W} ${W}" class="chart plot" role="img" aria-label="${nm('A')} and ${nm('B')} plotted by ${lv.ax[0]} and ${lv.ax[1]}">
      ${[0, 5, 10].map(v => `<text x="${sc(v)}" y="${W - 6}" class="ax" text-anchor="middle">${v}</text><text x="${P - 8}" y="${svgY(v) + 4}" class="ax" text-anchor="end">${v}</text>`).join('')}
      <text x="${W / 2}" y="${W - 20}" class="ax" text-anchor="middle">${lv.ax[0]}</text><text x="10" y="${W / 2}" class="ax" transform="rotate(-90 10 ${W / 2})" text-anchor="middle">${lv.ax[1]}</text>
      <line x1="${sc(st.x1)}" y1="${svgY(st.y1)}" x2="${sc(st.x2)}" y2="${svgY(st.y2)}" stroke="var(--ink)" stroke-width="3"/>
      ${lv.pts.map(f => `<g><circle cx="${sc(f[2])}" cy="${svgY(f[3])}" r="7" fill="${lv[f[1]][1]}" stroke="${cls(f[2], f[3]) === f[1] ? 'none' : 'var(--ink)'}" stroke-width="3"/><title>${f[0]} (${nm(f[1])})</title></g>`).join('')}
      ${[1, 2].map(k => `<circle class="handle" data-h="${k}" cx="${sc(st['x' + k])}" cy="${svgY(st['y' + k])}" r="11" fill="var(--bg)" stroke="var(--ink)" stroke-width="2" tabindex="0" aria-label="Line end ${k}. Use arrow keys to move."/>`).join('')}
    </svg><p class="small"><span style="color:${lv.A[1]}">●</span> ${nm('A')} &nbsp; <span style="color:${lv.B[1]}">●</span> ${nm('B')}. Drag the two round handles (or focus one and use arrow keys) to move the line. Dots with a dark ring are on the wrong side.</p></div>
    <div><p class="accbig"><b>${right}/${n}</b><span>classified correctly by your line</span></p>
    <p><b>Goal:</b> ${best}/${n}${best < n ? ` (the best any straight line can do here)` : ''}. ${right >= best ? `<b>★ Goal reached!</b> ${li < BND.length - 1 ? 'The next level is unlocked.' : 'You finished every level.'}` : `${best - right} to go.`}</p>
    ${li === 3 ? `<p class="small">Nearest neighbors (3 closest bananas vote) gets <b>${knnRight}/${n}</b> right on these same bananas. A straight line can only split the graph into two halves, but the ripe bananas are in the middle.</p>` : ''}
    <h4>Mystery ${li === 3 ? 'bananas' : li === 2 ? 'animals' : 'foods'}</h4><div class="scroll"><table class="data"><thead><tr><th>Item</th><th>${lv.ax[0].split(' ')[0]}</th><th>${lv.ax[1].split(' ')[0]}</th><th>Your line says</th><th>3 nearest say</th></tr></thead><tbody>
    ${lv.myst.map(m => { const k = bndKnn(lv, m[1], m[2]); return `<tr><td>${m[0]}</td><td>${m[1]}</td><td>${m[2]}</td><td>${nm(cls(m[1], m[2]))}</td><td>${nm(k.v)} <span class="small">(${k.nb.map(x => x.p[0]).join(', ')})</span></td></tr>`; }).join('')}</tbody></table></div>
    <p class="small">The last column uses <b>nearest neighbors</b>: find the 3 closest known items and let them vote. The Model Lab uses this method.</p></div></div>`;
    const svg = A.$('svg', el);
    const pt = e => { const r = svg.getBoundingClientRect(), s = W / r.width; return { x: inv((e.clientX - r.left) * s), y: inv(W - (e.clientY - r.top) * s + P - 12) }; };
    svg.onpointerdown = e => { const h = e.target.dataset?.h; if (h) { drag = h; svg.setPointerCapture(e.pointerId); } };
    svg.onpointermove = e => { if (!drag) return; const p = pt(e); st['x' + drag] = +p.x.toFixed(1); st['y' + drag] = +p.y.toFixed(1); draw(); };
    svg.onpointerup = () => { if (drag) { drag = null; A.save(); } };
    svg.onkeydown = e => { const h = e.target.dataset?.h; if (!h) return; const d = { ArrowLeft: [-.5, 0], ArrowRight: [.5, 0], ArrowUp: [0, .5], ArrowDown: [0, -.5] }[e.key]; if (!d) return; e.preventDefault(); st['x' + h] = Math.max(0, Math.min(10, st['x' + h] + d[0])); st['y' + h] = Math.max(0, Math.min(10, st['y' + h] + d[1])); A.save(); draw(); A.$(`[data-h="${h}"]`, el).focus(); };
  };
  el.onclick = e => { const b = e.target.closest('[data-lvl]'); if (!b || b.disabled) return; sv.lvl = +b.dataset.lvl; A.save(); draw(); };
  draw();
};
L({ id: 'lesson-5', n: 5, slug: 'lesson-5-classification-models', title: 'Classification Models', ch: 1, kind: 'Unplugged', q: 'How do computers learn to classify data?', time: '45 min', targets: ['T1', 'T2'],
  steps: [
    { h: 'Learn: classification', body: `<p><b>Classification</b> means sorting things into groups, like fruit or veggie. A computer cannot taste food, so we give it <b>features</b> it can measure. Here we use two features, each from 0 to 10: how <b>sweet</b> it is and how <b>easy to eat</b> it is.</p>${A.note(13)}
      <p>When each food is a dot on a graph, the computer can learn a <b>boundary</b>: a line with fruits on one side and veggies on the other. New foods are classified by which side they land on.</p>${A.note(14)}` },
    { h: 'Try it: draw the boundary', body: `<p>There are <b>4 levels</b>, and each one is harder than the last. Reach the goal score on a level to unlock the next one.</p><div class="w1"></div>${A.note(15)}${ask('a1', 'Which level was hardest to separate, and why? Name the points that gave you the most trouble.')}
      ${ask('a2', 'In Level 3, some animals were on the “wrong” side no matter where you put the line. Why does that happen, and what could you add to the data to fix it?')}
      ${ask('a4', 'In Level 4, why can’t one straight line get every banana right? Why does nearest neighbors do better?')}
      ${ask('a3', 'Look at the mystery items. Where did your line and the nearest neighbors disagree? Which do you trust more?')}`, mount: el => A.fruitPlot(A.$('.w1', el)) },
    { h: 'Reflect', body: `${ask('r1', 'If you could add a third feature to help the computer tell fruits from veggies, what would it be and why?')}${ask('r2', 'How is drawing a line on a graph like what a machine learning model does?')}` }
  ],
  check: { targets: ['T1'], groups: [
    [mc(2, '<b>Classification</b> means…', ['sorting items into groups or categories', 'predicting an exact number, like a price', 'grouping data when no labels are given', 'drawing the line that best fits the data'], 0, ''),
     mc(2, 'On the fruit and veggie graph, sweetness and “easy to eat” are…', ['features', 'labels', 'predictions', 'boundaries'], 0, '')],
    [r => { const x = 1 + Math.floor(r() * 9), y = 1 + Math.floor(r() * 9); const fruit = x > 5; return { l: 3, q: `A model draws its boundary as a straight up-and-down line at sweetness = 5. Foods sweeter than 5 are fruit; others are veggie. A new food has sweetness ${x} and easy-to-eat ${y}. What does the model predict?`, o: ['fruit', 'veggie'], a: fruit ? 0 : 1, why: 'Only sweetness matters for this boundary.' }; }],
    [r => { const pts = [['A', 'fruit', 8, 7], ['B', 'fruit', 7, 8], ['C', 'veggie', 2, 3], ['D', 'veggie', 3, 2], ['E', 'fruit', 6, 6], ['F', 'veggie', 4, 4]]; const nx = [7, 6, 3, 2][Math.floor(r() * 4)], ny = nx + (r() < .5 ? 0 : 1);
      const nb = pts.map(p => ({ p, d: Math.hypot(p[2] - nx, p[3] - ny) })).sort((a, b) => a.d - b.d).slice(0, 3), v = nb.filter(n => n.p[1] === 'fruit').length >= 2 ? 'fruit' : 'veggie';
      return { l: 3, q: `Known foods (sweetness, easy): ${pts.map(p => `${p[0]} ${p[1]} (${p[2]}, ${p[3]})`).join('; ')}. A mystery food is at (${nx}, ${ny}). Using the 3 nearest neighbors, what is it?`, o: ['fruit', 'veggie'], a: v === 'fruit' ? 0 : 1, why: `The 3 nearest are ${nb.map(n => n.p[0]).join(', ')}.` }; }],
    [mc(3, 'A line separates 18 of 20 foods correctly. What is the best next step to improve the model?', ['Add a feature that tells the two mixed-up foods apart', 'Move the line so it bends around the two mixed-up foods exactly', 'Remove the two foods that are on the wrong side', 'Change their labels so they match the side they are on'], 0, ''),
     mc(3, 'Why might a food like a tomato be hard for this model?', ['Its features sit near the boundary between the groups', 'It is much sweeter than every other food shown on the graph', 'Its label is missing, so the model cannot place it', 'It has more features than the other foods do'], 0, '')],
    [mc(2, 'On a classification graph, the <b>boundary</b> is…', ['the line that separates one group from the other', 'the line that fits through the middle of the data', 'the edge of the graph where the axes stop', 'the cluster with the most points in it'], 0, ''),
     mc(2, 'In the cat or dog activity, “cat” and “dog” are the…', ['labels', 'features', 'predictions', 'boundaries'], 0, 'Labels are the answers the model learns to predict.')],
    [r => { const pts = [], k = 4 + Math.floor(r() * 3); for (let i = 0; i < 6; i++) { const x = 1 + Math.floor(r() * 9), y = 1 + Math.floor(r() * 9); pts.push([String.fromCharCode(65 + i), x, y, r() < .8 ? (x > k ? 'fruit' : 'veggie') : (x > k ? 'veggie' : 'fruit')]); }
      const ok = pts.filter(p => (p[1] > k ? 'fruit' : 'veggie') === p[3]).length, opts = [ok, ...[0, 1, 2, 3, 4, 5, 6].filter(v => v !== ok).sort(() => r() - .5).slice(0, 3)];
      return { l: 3, q: `A model’s boundary is a straight up-and-down line at sweetness = ${k}. Foods sweeter than ${k} are called fruit, the rest veggie. Labeled foods (sweetness, easy): ${pts.map(p => `${p[0]} ${p[3]} (${p[1]}, ${p[2]})`).join('; ')}. How many of these 6 does the model classify correctly?`, o: opts.map(String), a: 0, why: `Check each food: is its sweetness above ${k}, and does that match its label?` }; }],
    [r => { const x = 1 + Math.floor(r() * 9); let y = 1 + Math.floor(r() * 9); if (y === x) y = x < 9 ? x + 1 : x - 1;
      return { l: 3, q: `A tilted boundary goes from (0, 0) to (10, 10), so on this line the pointy-ears number equals the size number. Animals <b>above</b> the line (more pointy ears than size) are predicted <b>cat</b>; animals below are <b>dog</b>. A new animal has size ${x} and pointy ears ${y}. What does the model predict?`, o: ['cat', 'dog'], a: y > x ? 0 : 1, why: `Its pointy-ears number (${y}) is ${y > x ? 'bigger' : 'smaller'} than its size (${x}), so it is ${y > x ? 'above' : 'below'} the line.` }; }],
    [mc(3, 'Ripe bananas sit in the middle of the graph, with green bananas in one corner and mushy brown bananas in the other. What is true?', ['No straight line works, but nearest neighbors can separate them', 'A straight line can separate them if placed carefully', 'Nearest neighbors fails because the groups are too close', 'The model needs fewer features to separate ripe bananas'], 0, 'A straight line only splits the graph into two halves.'),
     mc(3, 'A tiny Chihuahua sits right in the middle of the cats on a size and ear-shape graph. What is the best way to handle it?', ['Accept one error, or add a feature such as “barks”', 'Bend the line around the Chihuahua', 'Remove ear shape, since it is the feature that failed', 'Relabel the Chihuahua as a cat so the line has no errors'], 0, 'Removing or relabeling real data hides a problem instead of fixing it.')]
  ], l4: 'Tomatoes, cucumbers and peppers are fruits to a scientist but veggies to a cook. Explain how the <b>labels</b> in the training data decide what the model learns, and design a feature set that would let a model match the scientist’s labels instead of the cook’s.' } });

/* ---------- Level Up Assessment: Lessons 1-5 ---------- */
// Level Up builder: draws Level 2.0 and 3.0 items (never Level 4.0) from the mastery checks of lessons from..to.
A.levelUp = (from, to, plan) => r => {
  const out = [], used = new Set();
  for (const [t, want] of Object.entries(plan)) {
    const pool = A.lessons.filter(l => l.n >= from && l.n <= to && l.check && l.check.targets.includes(t)).flatMap(l => l.check.groups.map(g => ({ g, l, lvl: A.groupLevel(g) })));
    for (const lv of [2, 3]) {
      const mine = pool.filter(x => !used.has(x.g) && (x.lvl === 2) === (lv === 2));
      // spread across lessons: shuffle, then take round-robin by lesson
      const byL = {}; mine.sort(() => r() - .5).forEach(x => (byL[x.l.id] = byL[x.l.id] || []).push(x));
      const lists = Object.values(byL), pick = []; let i = 0;
      while (pick.length < want['l' + lv] && lists.some(a => a.length)) { const a = lists[i++ % lists.length]; if (a.length) pick.push(a.shift()); }
      pick.forEach(x => { used.add(x.g); const it = A.pickItem(x.g, r); out.push({ ...it, t, q: `<span class="small">Lesson ${x.l.n}</span> ${it.q}` }); });
    }
  }
  return out.sort(() => r() - .5).sort((a, b) => a.l - b.l);
};
const luBuild = A.levelUp(1, 5, { T1: { l2: 3, l3: 6 }, T2: { l2: 2, l3: 3 }, T7: { l2: 2, l3: 3 } });
L({ id: 'levelup-1', slug: 'level-up-lessons-1-5', title: 'Level Up Assessment: Lessons 1 to 5', day: 'Level Up', icon: '⬆', ch: 1, kind: 'Assessment', q: 'What have I mastered so far, and what do I need to review?', time: '30 min', targets: ['T1', 'T2', 'T7'],
  steps: [
    { h: 'How the Level Up works', body: `<p>This assessment mixes questions from <b>Lessons 1 to 5</b>: what machine learning is, types of learning, AI innovations, patterns in data and classification. It covers three learning targets:</p>
      <ul><li><b>T1 How Machines Learn</b> (Lessons 1, 2 and 5)</li><li><b>T2 Patterns in Data</b> (Lesson 4)</li><li><b>T7 AI in Society and Ethics</b> (Lesson 3)</li></ul>
      <p>There are Level 2.0 questions (vocabulary and simpler skills) and Level 3.0 questions (the learning target on new examples). There is no Level 4.0 challenge here. You get a separate score for each target, and that score <b>replaces</b> your earlier score for the target in My Mastery.</p>
      <p><b>Before you start:</b> open <a href="../mastery.html">My Mastery</a> to see where you are. Review any lesson where your score is under 3.0. You can retake the Level Up any time, and you get a new mix of questions each time.</p>` }
  ],
  check: { targets: ['T1', 'T2', 'T7'], from: 'Lessons 1 to 5', count: () => luBuild(A.rng(1)).length, build: luBuild } });

/* ---------- Lesson 6 ---------- */
L({ id: 'lesson-6', n: 6, slug: 'lesson-6-introduction-to-the-model-lab', title: 'Introduction to the Model Lab', ch: 1, q: 'How can we use machine learning to make recommendations?', time: '50 min', targets: ['T3'],
  steps: [
    { h: 'Learn: training a model', body: `<p>In the Model Lab you will:</p><ul class="steps"><li>Choose a <b>dataset</b> (a table of examples).</li><li>Choose the <b>label</b>: the column you want to predict.</li><li>Choose <b>features</b>: the columns the model uses as clues.</li><li><b>Train</b>. The lab trains on 80% of the rows and keeps 20% secret for <b>testing</b>.</li><li>Read the <b>accuracy</b>: the percent of test rows it predicted correctly.</li></ul>
      <p>The lab uses <b>nearest neighbors</b>, the same idea as the mystery foods: to predict a new row, it finds the most similar rows in the training data and lets them vote.</p>${A.note(16, 17, 18)}` },
    { h: 'Try it: recognizing shapes', body: `<p>Train several models to predict <b>shape</b>. Try the feature combinations below and watch the training log.</p>
      <ul class="small"><li>sides</li><li>fillColor</li><li>borderColor + fillColor</li><li>sides + backgroundColor + size</li><li>all features</li></ul><div class="w1"></div>
      ${ask('s1', 'Which features gave the best accuracy? Which features were useless? Why?')}`, mount: el => A.lab(A.$('.w1', el), { dataset: 'shapes', datasets: ['shapes'], label: 'shape', logKey: 'l6-shapes', save: false }) },
    { h: 'Try it: pizza recommendations', body: `<p>A pizza shop hired you. Train a model that predicts the customer’s favorite <b>pizza</b> with <b>at least 80% accuracy using at most 4 features</b>. Open each feature’s chart: a feature is useful when its bars look very different from row to row.</p><div class="w2"></div>
      ${ask('p1', 'Which features did you use, and what was your accuracy?', { short: true })}${ask('p2', 'Describe your strategy for choosing features.')}`,
      mount: el => A.lab(A.$('.w2', el), { dataset: 'pizza', datasets: ['pizza'], label: 'pizza', goal: 80, maxFeats: 4, logKey: 'l6-pizza', name: 'Pizza Picker', card: { use: 'Recommend a pizza to new customers of this shop.', warn: 'Based on 500 customers of one shop.' } }) },
    { h: 'Try it: you choose a restaurant', body: `<p>Other restaurants want you too. Choose one, then train a model with at least 80% accuracy.</p><div class="w3"></div>
      ${ask('c1', 'Which dataset and features did you choose? What accuracy did you reach?', { short: true })}${ask('c2', 'How could the restaurant use this model? What are its limits, since it learned from only 500 people?')}`,
      mount: el => A.lab(A.$('.w3', el), { datasets: ['tacos', 'icecream', 'breakfast'], goal: 80, logKey: 'l6-choose', openData: false }) }
  ],
  check: { targets: ['T3'], groups: [
    [mc(2, 'In the Model Lab, the <b>label</b> is…', ['the column the model predicts', 'a column the model uses as a clue', 'the row that is held back for testing', 'the model’s percent of correct answers'], 0, ''),
     mc(2, 'What does <b>accuracy</b> tell you?', ['The percent of test rows the model predicted correctly', 'The percent of training rows the model memorized', 'How confident the model is in each single prediction', 'How often the model will be right on any new person'], 0, '')],
    [mc(2, 'Why does the lab hold back some rows for testing?', ['To check the model on examples it never saw while training', 'To have extra rows ready in case training fails', 'To remove the rows that are hardest to predict', 'To make the model train only on its most typical rows'], 0, ''),
     mc(2, 'Features are…', ['the columns the model uses as clues', 'the column the model predicts', 'the rows the model learns from as clues', 'the held-back test results'], 0, '')],
    [mc(3, 'A model that predicts shape using only <b>borderColor</b> gets 30% accuracy. Using <b>sides</b> gets 100%. Why?', ['Sides is strongly related to shape; border color is not', 'Sides has more possible values than border color has', 'Border color was left out of the test rows by mistake', 'The sides model memorized its test rows during training'], 0, ''),
     mc(3, 'Two features have charts. In feature X the bars look almost the same for every answer. In feature Y they look very different. Which helps predict the label?', ['Y', 'X, because the bars are steady for every answer', 'Both equally, as long as each has the same rows', 'Neither, because charts cannot show useful patterns'], 0, 'Different bars mean the answer changes the likely label.')],
    [mc(3, 'You are at 74% accuracy and need 80% with at most 4 features. What is the best strategy?', ['Swap the weakest feature for one with a strong chart pattern', 'Keep the same features and retrain until it gets lucky', 'Add every remaining feature, even past the limit', 'Remove features until only the single best one is left'], 0, ''),
     mc(3, 'Adding a feature made accuracy go <b>down</b>. What is the most likely reason?', ['The feature is unrelated to the label, so it adds noise to matching', 'More features always make a model less accurate', 'The extra feature made the model memorize test rows', 'The model ran out of rows to use for testing'], 0, '')],
    [mc(3, 'The pizza model learned from 500 customers of one shop. Which is a reasonable limitation?', ['It may not fit customers in a different city or shop', 'It will be fully accurate for any shop that sells pizza', '500 customers is too many for one model to learn from', 'It can only predict toppings that are listed on its menu'], 0, ''),
     mc(3, 'A model is 95% accurate on its test rows. What can you conclude?', ['It was right on 95% of held-back rows, but can still fail for some groups', 'It will be right for 95% of any new people who use it later', 'It made errors only on rows that were labeled wrong', 'It is 95% confident in every prediction that it makes'], 0, '')]
  ], l4: 'Train two pizza models: one with your best 4 features and one with all 9 features. Report both accuracies. Explain why adding more features did or did not help, using the charts of at least two specific features as evidence.' } });

/* ---------- Lesson 7 ---------- */
L({ id: 'lesson-7', n: 7, slug: 'lesson-7-importing-models-into-apps', title: 'Importing Models into Apps', ch: 1, q: 'How can I create an app using machine learning?', time: '50 min', targets: ['T5'],
  steps: [
    { h: 'Learn: from model to app', body: `<p>A model on its own is just a pattern. An <b>app</b> gives people a way to use it. When you <b>import</b> a model into the App Builder, it creates a question for each feature and a result screen for the label.</p>${A.note(19)}
      <p>A good app has a <b>user interface</b> people understand: a welcome screen, friendly questions instead of column names like <code>likesMagic</code>, and a clear result. Each button press is an <b>event</b>; the code runs when the event happens.</p>${A.note(20, 21)}` },
    { h: 'Try it: train the Book Recommender', body: `<p>A class surveyed 32 students about books in the class library. Train a model that predicts <b>book</b>. Aim for at least 80%, then save it with the name <b>Book Recommender</b>.</p><div class="w1"></div>`,
      mount: el => A.lab(A.$('.w1', el), { dataset: 'books', datasets: ['books'], label: 'book', goal: 80, logKey: 'l7', name: 'Book Recommender', card: { desc: 'Recommends a book from our class library.', use: 'Help students in our class pick a book from the class library.', warn: '' }, openData: true }) },
    { h: 'Try it: build the app', body: `<p>Import your Book Recommender and complete the tasks.</p><div class="w2"></div>
      ${ask('b1', 'What did you change to make the app easier for a classmate to use? Explain one choice.')}`,
      mount: el => A.builder(A.$('.w2', el), { lessonApp: 'l7', models: m => m.dataset === 'Class Book Survey', needModel: 'Save your Book Recommender model in the step above first.', open: 'welcome', tasks: [
        { t: 'Add a welcome screen with a title, a message and a button.', ok: a => a.welcome.on && a.welcome.title && a.welcome.text.trim().length > 5 },
        { t: 'Rewrite every question so it reads like a question for a student.', ok: (a, m) => m.feats.every(f => a.q[f.name] && a.q[f.name] !== f.name) },
        { t: 'Change the result text so it says something friendly with {result} in it.', ok: a => a.resultText.includes('{result}') && a.resultText !== 'Prediction: {result}' },
        { t: 'Choose a theme: change the background or button color and the font.', ok: a => (a.theme.bg !== '#ffffff' || a.theme.accent !== '#0b7a5a') && a.theme.font !== 'Clean' },
        { t: 'Open the Code tab and find the event that runs when the user presses the predict button.', ok: () => true }] }) },
    { h: 'Reflect', body: ask('r1', 'Test your app with a classmate or family member. Did they understand every question? What would you change?') }
  ],
  check: { targets: ['T5'], groups: [
    [mc(2, 'What does it mean to <b>import</b> a model into an app?', ['Load a saved model so the app can make predictions', 'Copy the training data into the app so it can be shown', 'Retrain the model inside the app each time it opens', 'Turn the model’s rules into code you type by hand'], 0, ''),
     mc(2, 'In app code, an <b>event</b> is…', ['an action, like a click, that makes code run', 'a variable that stores the user’s answer to a question', 'the value the model returns after a prediction', 'a screen that appears when the app first opens'], 0, '')],
    [mc(2, 'When you import a model, the app makes a question for each…', ['feature', 'label', 'row', 'screen'], 0, ''),
     mc(2, 'The <b>user interface</b> is…', ['the screens, buttons and text a person uses', 'the code that runs when a button is clicked', 'the model that makes the app’s predictions', 'the data the app saves after each use'], 0, '')],
    [mc(3, 'Your app asks “likesMagic”. What is the best improvement?', ['Change it to “Do you like stories with magic?”', 'Rename it to “magic” so the question is shorter', 'Move it to the last screen so users see it at the end', 'Add “(yes/no)” after likesMagic so users know the format'], 0, 'Write column names as friendly questions.'),
     mc(3, 'Which code runs at the right time to show a prediction?', ['onEvent("predictButton", "click", function() { … getPrediction … })', 'getPrediction(…); onEvent("predictButton", "click", …) placed after it', 'setText("result", getPrediction(…)) placed at the top of the code', 'onEvent("resultScreen", "click", function() { setScreen("welcomeScreen") })'], 0, '')],
    [mc(3, 'A user opens your app and sees four dropdowns and a button with no explanation. What should you add first?', ['A welcome screen or intro that says what the app does', 'A result screen that shows the model’s accuracy first', 'A dropdown with a default answer already chosen', 'A button that resets all four dropdowns at once'], 0, ''),
     mc(3, 'The model predicts a book title. Which result text is clearest?', ['“You might love: {result}”', '“Prediction: {result} (label)”', '“{result}”', '“Model output = {result}”'], 0, '')]
  ], l4: 'Design a second version of the Book Recommender for younger students (ages 6 to 8). Describe at least three specific changes to the questions, screens and result, and explain how each one helps that user. Build it in the App Builder and describe what you changed.' } });
}
