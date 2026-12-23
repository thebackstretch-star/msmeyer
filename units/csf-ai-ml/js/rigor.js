/* Grades 10-12 rigor layer: written answers for every mastery check, a "Go deeper" step in each lesson,
   40-minute pacing, Lesson 8.5 (evaluating models), Lesson 13 code lab and Lesson 14.5 (generative AI).
   Loaded after lessons-3.js. */
{
const A = window.A, S = A.S, M = A.ml, esc = A.esc, ask = (...a) => A.ask(...a);
const mc = (l, q, o, a, why) => ({ l, q, o, a, why });
const num = (l, q, a, tol = 0, why = '') => ({ l, q, num: true, a, tol, why });
const get = id => A.lesson(id);
const deeper = (id, h, body, at) => { const l = get(id); if (!l) return; const st = { h: 'Go deeper: ' + h, body }; at == null ? l.steps.push(st) : l.steps.splice(at, 0, st); };
const src = (t, u) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;

/* ---------- Pacing: one 40-minute period per lesson ---------- */
const TIME = { 'lesson-0': '20 min', 'levelup-1': '30 min', 'levelup-2': '35 min', 'lesson-15': '2 periods', 'lesson-21': '5 to 7 periods' };
A.lessons.forEach(l => { l.time = TIME[l.id] || (l.check ? '40 min' : l.time); });

/* ---------- Written answers (teacher-read) for each mastery check ---------- */
const W = {
  'lesson-1': ['Jada labeled every blue fish “not fish.” Using the words <b>training data</b>, <b>label</b> and <b>feature</b>, explain why her bot now misses blue fish and exactly what she should change.',
    'A resume screener learned from 10 years of past hires, most of them men, and began rating women lower. Using <b>training data</b> and <b>label</b>, explain how it learned this even though no one programmed it to.'],
  'lesson-2': ['A hospital has 50,000 patient records with no diagnosis column and wants to find groups of similar patients. Which type of learning fits, what would the model produce, and why is it harder to check whether it is “right”?',
    'Give one real task that needs supervised learning and one that needs unsupervised learning. For each, name the label (or explain why there is none) and justify your choice.'],
  'lesson-3': ['Choose one AI innovation you researched. Name one benefit, one possible harm, and one stakeholder who is affected but is not a user. Explain how that stakeholder is affected.',
    'A face analysis study found error rates of 0.8% for lighter-skinned men and up to 34.7% for darker-skinned women. Explain one likely cause in the training data and who could be harmed if the system were used by police.'],
  'lesson-4': ['In a survey, 12 of 20 “outdoors” people chose boots, and 30 of 100 “indoors” people chose boots. Which answer is more strongly linked to boots? Show your math and explain why raw counts can mislead.',
    'Explain why a survey question whose answer rows all have about the same counts cannot help a recommender, and describe what the table would look like for a useful question.'],
  'lesson-5': ['Compare a wiggly boundary that separates every training point with a straight line that makes two mistakes. Which would you trust on new data, and why?',
    'Ripe bananas sit between green and brown bananas on a graph. Explain why a single straight line fails here and how nearest neighbors classifies a new banana instead.'],
  'lesson-6': ['Your model is 62% accurate. Always guessing the most common label scores 55%. Explain what these two numbers mean together and whether the model is worth using.',
    'Explain, with evidence from a feature chart, why one feature helps predict the label and another does not, and why adding the weak feature can lower accuracy.'],
  'lesson-7': ['Explain, step by step, what your app’s code does from the moment a user clicks Predict until the result appears. Name the event and the callback, and say why the result is only available inside the callback.',
    'Rewrite the question “likesMagic” for real users, then describe two more changes that make the app usable by someone who never saw the model or its data.'],
  'lesson-8': ['Explain how a model can still be biased even after a sensitive feature, such as neighborhood, is removed. Use the idea of a <b>proxy</b> and give an example.',
    'Write a Limitations and warnings section for the ER Priority Helper. It must say who the model may fail, why, and what nurses should do about it.'],
  'lesson-8-5': ['In the ER, which mistake is worse: a false positive or a false negative for “High priority”? Explain with a patient example, and describe how you would change the model or its use because of it.',
    'A model is 93% accurate, and always guessing “not High” is 90% accurate. Explain why accuracy alone is not enough here and which two other numbers you would report.'],
  'lesson-9': ['Explain how you chose the features for one of your zoo models. Use evidence from the charts or accuracy, and state one warning you put on the model card and why.',
    'A model predicts an animal’s class almost perfectly from “milk” alone. Is that a useful model or a warning sign? Explain when a near-perfect feature is a problem.'],
  'lesson-10': ['Explain why your app should tell users the allowed range for a number question. Use what the model card shows about the training data, and describe what the model does with an out-of-range answer.',
    'A pet app is 72% accurate. Write the exact sentence the app should show about accuracy and when not to rely on it, and explain your choices.'],
  'lesson-11': ['Explain how to choose a tolerance for a numerical model. Use two examples where the right tolerance would be very different.',
    'Explain how averaging the most similar examples produces a numerical prediction, and why this kind of model can never predict a value higher than every training example.'],
  'lesson-12': ['Lion sightings go down as visitors go up. Explain why this pattern does not prove that visitors drive lions away, and name a third factor that could explain both.',
    'Describe the shape of the scatter plot for the most useful feature you found, and explain how that shape supports using it in the model.'],
  'lesson-13': ['Explain the difference between <code>&&</code> and <code>||</code> using a Driver Alert condition. Give one input where the two versions give different results.',
    'This code never shows its warning: <code>if (hoursSlept &lt; 5 && hoursSlept &gt; 8) { … }</code>. Explain the bug, fix it, and describe a test that would have caught it.'],
  'lesson-14': ['Write one principle for the class Code of Ethics that is specific, says who must act, and could be checked. Explain which harm it prevents and one cost or tradeoff it creates.',
    'A school uses AI to flag possible cheating. Identify two stakeholders, one harm caused by false positives, and one safeguard the school should require.'],
  'lesson-14-5': ['Explain why a chatbot can state something false with full confidence. Use the idea of predicting the next word, and describe how you would check one of its claims.',
    'Describe one benefit and one risk of students using chatbots for schoolwork. Propose a classroom rule and explain how it keeps the benefit while reducing the risk.'],
  'lesson-16': ['Use the 5 Whys on a school problem you know. Show at least three “why” steps, then write an issue statement that targets the root cause rather than the symptom.',
    'Explain why “We will make an app that…” is not an issue statement. Rewrite it as a strong issue statement that names who is affected, the problem and why it matters.'],
  'lesson-17': ['Choose your label question and two feature questions. Explain why each feature question should relate to the label, and how you will make the sample represent all your users.',
    'Your survey asks for names, ages and grades. Explain the privacy risk, and describe how you would collect useful data while protecting respondents.'],
  'lesson-18': ['Describe two cleaning decisions you made (or would make) for Isaac’s data and why. How could a cleaning decision accidentally change what the model learns?',
    'Explain why “yes”, “Yes” and “y” lower a model’s accuracy, and describe a survey design that prevents the problem instead of fixing it later.'],
  'lesson-19': ['A club model is 88% accurate, and 90% of responses say “Soccer.” Explain why the model may be useless, and describe two specific fixes to the data.',
    'Explain the difference between a dataset that is too small and one that is not representative. Give an example of each and how you would detect it.'],
  'lesson-20': ['Describe one problem a tester found (or might find) in your app, the change you made, and how you would check that the change actually helped.',
    'Explain two ways to make an app usable for more people, such as screen-reader users or people who read English as a second language, and why they matter.']
};

/* ---------- Go deeper steps ---------- */
deeper('lesson-0', 'the fast track', `<p>Already know some machine learning? Take the <a href="level-up-lessons-1-5.html">Level Up Assessment for Lessons 1 to 5</a> as a <b>pretest</b>. Score 80% or higher and Unit Level 1 is done: skim Lessons 1 to 5, do each “Go deeper” step and its written answer, then move on to Lesson 6. Below 80%? Your results show which targets to focus on.</p>`);
deeper('lesson-1', 'a model that learned bias', `<p>In 2018, Reuters reported that Amazon stopped using an experimental resume-screening model. It had learned from 10 years of resumes sent to the company, most of them from men, and it began rating resumes lower when they contained the word “women’s” (as in “women’s chess club”). ${src('Reuters, 2018', 'https://www.reuters.com/article/us-amazon-com-jobs-automation-insight-idUSKCN1MK08G')}</p>
  <p>No one wrote a rule against women. The model found a pattern in its <b>training data</b> and its <b>labels</b> (past hiring decisions) and repeated it.</p>
  ${ask('gd1', 'What were the training data, the labels and some features in this model? Which of them carried the bias?')}
  ${ask('gd2', 'Engineers deleted the word “women’s” from the features, but the model could still find other clues, such as the names of all-women colleges. Why is removing one word not enough? What would you change instead?')}`);
deeper('lesson-2', 'which kind of learning?', `<p>Decide the type of learning for each task. For supervised tasks, name the label. For unsupervised tasks, say what the model would produce.</p>
  <ol><li>A bank flags card purchases that do not look like a customer’s usual spending.</li><li>A phone sorts your photos into albums of the same face, without names.</li><li>A school predicts which 9th graders may need reading support, using past test scores and who later needed support.</li><li>A music app finds groups of songs that “sound alike.”</li></ol>
  ${ask('gd1', 'Your answers for tasks 1 to 4, each with its label or what the model produces.', { rows: 4 })}
  ${ask('gd2', 'With supervised learning you can measure accuracy against the labels. How could you tell whether an unsupervised model did a good job?')}`);
deeper('lesson-3', 'measure the harm', `<p>The <b>Gender Shades</b> study (Buolamwini and Gebru, 2018) tested commercial face analysis systems on 1,270 faces. The worst error rate for lighter-skinned men was 0.8%. For darker-skinned women it was as high as 34.7%. ${src('Gender Shades', 'http://gendershades.org/')}</p>
  ${ask('gd1', 'One system was “about 90% accurate” overall. Explain how a model can have high overall accuracy and still fail one group badly.')}
  ${ask('gd2', 'List three stakeholders if police used this system to identify suspects. For each, describe one benefit or harm.')}`);
deeper('lesson-4', 'counts versus percents', `<p>Hot spots show counts, but groups are different sizes. Compare <b>percents within each answer</b>:</p>
  <div class="scroll"><table class="data"><thead><tr><th>Where do you spend free time?</th><th>Boots</th><th>Sneakers</th><th>Slippers</th><th>Total</th></tr></thead><tbody>
  <tr><th>Outdoors</th><td>12</td><td>6</td><td>2</td><td>20</td></tr><tr><th>Indoors</th><td>30</td><td>25</td><td>45</td><td>100</td></tr></tbody></table></div>
  ${ask('gd1', 'More indoor people chose boots (30) than outdoor people (12). What percent of each group chose boots? Which answer is more strongly linked to boots?', { rows: 2 })}
  ${ask('gd2', 'Write a rule a recommender could use from this table and say how sure you would be. What would make you more sure?')}`);
deeper('lesson-5', 'simple or perfect?', `<p>A boundary that bends around every training point gets 100% on the training data, but it often does worse on new data. It has learned the noise along with the pattern. This is called <b>overfitting</b>. A simpler boundary that makes a few mistakes is often the better model.</p>
  ${ask('gd1', 'Sketch or describe a dataset where a perfect, wiggly boundary would make worse predictions on new items than a straight line. Why does that happen?')}
  ${ask('gd2', 'How could you find out which boundary is better without waiting for new data? (Hint: what if you held some examples back?)')}`);
deeper('lesson-6', 'accuracy compared to what?', `<p>Every result in the Model Lab now shows a <b>baseline</b>: the accuracy of a lazy model that always guesses the most common label. A model is only useful if it beats the baseline by a clear margin. The lab also asks for your <b>hypothesis</b> before you train, so you can test your thinking instead of clicking until a number goes up.</p>
  <p>The lab predicts using <b>nearest neighbors</b>: for each test row it finds the most similar training rows and takes a vote.</p>
  ${ask('gd1', 'For your restaurant model: what was the baseline, what was your accuracy, and how many points better than guessing was it? Was your hypothesis supported?')}
  ${ask('gd2', 'Open “Confusion matrix” in your result. Which label does the model confuse most often, and what feature might fix that confusion?')}`);
deeper('lesson-7', 'trace the code', `<p>Open the Code tab of your Book Recommender app. Code that responds to events does not run top to bottom. It waits for events, and <code>getPrediction</code> hands its answer to a <b>callback</b> function when the prediction is ready.</p>
  ${ask('gd1', 'List, in order, every line that runs after the user clicks Predict. Which line receives the model’s answer?', { rows: 4 })}
  ${ask('gd2', 'A classmate puts <code>setText("resultText", result)</code> outside the callback, at the bottom of the program. What happens, and why?')}`);
deeper('lesson-8', 'proxies', `<p>A 2019 study in <i>Science</i> examined a health algorithm used for millions of U.S. patients. It predicted <b>health care costs</b> as a stand-in for <b>health needs</b>. Because less money had historically been spent on Black patients with the same needs, the algorithm rated them as healthier than they were. Fixing the label would have raised the share of Black patients flagged for extra care from 17.7% to 46.5%. ${src('Obermeyer et al., 2019', 'https://www.science.org/doi/10.1126/science.aax2342')}</p>
  <p>A <b>proxy</b> is a feature or label that stands in for something else. Proxies can carry bias even when a sensitive feature is removed.</p>
  ${ask('gd1', 'In the ER data, what could act as a proxy for neighborhood if the neighborhood column were removed?')}
  ${ask('gd2', 'In the health study, the label itself (cost) was the problem. Why can’t more data or more features fix a biased label?')}`);
deeper('lesson-9', 'too good to be true', `<p>When one feature predicts the label almost perfectly, check whether it is a <b>giveaway</b>. In the zoo data, “milk” predicts mammal because producing milk is part of the definition of a mammal. In real projects this is called <b>leakage</b>: a hospital model that “predicts” recovery using “discharged home” is using information that only exists after the outcome.</p>
  ${ask('gd1', 'Train a model to predict class using only milk, then only feathers. What accuracy do you get? Is that model useful to a zookeeper, or is it just restating the definition?')}
  ${ask('gd2', 'Describe a leakage feature for a model that predicts whether a student will pass a course.')}`);
deeper('lesson-10', 'out-of-range answers', `<p>A nearest-neighbor model can only compare new inputs with rows it has seen. If the training data had budgets from $5 to $250 and a user types $5,000, the model still answers, using the $250 rows. It cannot <b>extrapolate</b>.</p>
  ${ask('gd1', 'Try the Pet Recommender with an extreme value (for example, 0 or a very large number). What did it predict, and why should you not trust that answer?')}
  ${ask('gd2', 'Write help text and a warning for one number question so users stay in the range the model learned.')}`);
deeper('lesson-11', 'average error', `<p>Tolerance gives right or wrong. <b>Mean absolute error</b> (MAE) tells you how far off predictions are on average: find each error (ignore the sign), add them up, and divide by how many there are.</p>
  <div class="scroll"><table class="data"><thead><tr><th>Town</th><th>Real cases</th><th>Predicted</th></tr></thead><tbody><tr><th>A</th><td>120</td><td>110</td></tr><tr><th>B</th><td>80</td><td>95</td></tr><tr><th>C</th><td>40</td><td>35</td></tr><tr><th>D</th><td>200</td><td>170</td></tr></tbody></table></div>
  ${ask('gd1', 'Calculate the MAE. Then, with a tolerance of 10, what is the accuracy? Show your work.', { rows: 2 })}
  ${ask('gd2', 'Which number, MAE or accuracy within a tolerance, would a health department find more useful? Why?')}`);
deeper('lesson-12', 'correlation is not cause', `<p>A pattern between two columns is a <b>correlation</b>. It does not prove one causes the other. Ice cream sales and swimming accidents both rise in summer, but ice cream does not cause accidents. Heat drives both. That hidden driver is a <b>confounding variable</b>.</p>
  ${ask('gd1', 'In the safari data, find two features that are related. Suggest a confounding variable that could explain the pattern.')}
  ${ask('gd2', 'Does a model need cause and effect to make good predictions? When would a correlation-only model be dangerous to rely on?')}`);
deeper('lesson-14', 'real AI rules', `<p>The European Union’s <b>AI Act</b> (adopted 2024) sorts AI systems by risk:</p>
  <ul class="steps"><li><b>Unacceptable risk</b>: banned, such as government “social scoring” of citizens.</li><li><b>High risk</b>: allowed with strict testing, documentation and human oversight, such as AI used in hiring, exam scoring or medical devices.</li><li><b>Limited risk</b>: must be transparent, such as chatbots telling users they are AI.</li><li><b>Minimal risk</b>: few rules, such as spam filters and video game AI.</li></ul>
  <p>${src('EU AI Act summary', 'https://artificialintelligenceact.eu/high-level-summary/')}</p>
  ${ask('gd1', 'Which risk level would the AI from your research fall into? Justify it using the descriptions.')}
  ${ask('gd2', 'Compare your class principle with the AI Act. What does a law add that a principle cannot? What could a law miss?')}`);
deeper('lesson-16', 'symptom or root cause?', `<p>An app aimed at a symptom often fails because the real cause is still there. Check your issue statement with these questions:</p>
  <ul class="steps"><li>Did you talk to people who live with the problem, or only guess?</li><li>If your app worked perfectly, would the problem actually go away?</li><li>Is machine learning needed, or would a simple list or rule work better?</li></ul>
  ${ask('gd1', 'Apply the three questions to your issue statement. Revise it if needed and explain what changed.')}
  ${ask('gd2', 'Name a group affected by your issue whom you have not asked yet. How will you include them?')}`);
deeper('lesson-17', 'privacy, consent and anonymity', `<p>When people answer your survey, you are responsible for their data.</p>
  <ul class="steps"><li><b>Consent</b>: say at the top what the survey is for, who will see the answers, and that answering is optional.</li><li><b>Anonymity</b>: do not ask for names, emails or student IDs. Your model does not need them.</li><li><b>Collect only what you need</b>: every question should help predict the label.</li><li><b>Re-identification</b>: a few details together (grade + club + bus route) can point to one person. Avoid rare combinations, and never publish raw responses.</li><li><b>Sensitive topics</b>: skip questions about health, family, money or identity unless your teacher approves them.</li></ul>
  ${ask('gd1', 'Write the consent sentence you will put at the top of your survey.')}
  ${ask('gd2', 'Look at Team Spark’s questions. Could any combination identify a student? What would you change?')}`);
deeper('lesson-18', 'document your cleaning', `<p>Every cleaning decision changes the dataset, so data scientists keep a <b>cleaning log</b>: what they changed, how many rows it affected, and why. Removing “junk” rows can quietly remove a group of people. For example, deleting every answer that is not in standard spelling may remove more responses from students who are still learning English.</p>
  ${ask('gd1', 'Write a cleaning log for Isaac’s data with at least three entries: change, rows affected, reason.', { rows: 4 })}
  ${ask('gd2', 'Which of your cleaning steps could remove or change answers from one group more than others? How would you check?')}`);
deeper('lesson-19', 'beat the baseline', `<p>If 90% of responses say “Soccer,” a model that always answers Soccer is 90% accurate and useless. Look at the <b>baseline</b> and <b>confusion matrix</b> in the Model Lab, not just accuracy. Also ask whether your data matches the people who will use the app: data collected only at soccer practice has <b>sampling bias</b>.</p>
  ${ask('gd1', 'Train a model on one of the broken surveys. What is the baseline? Does the model beat it? What does the confusion matrix show?')}
  ${ask('gd2', 'Describe a plan to collect a representative sample for a club recommender at your school: where, when and how many people.')}`);
deeper('lesson-20', 'accessibility', `<p>An app is not finished until people with different needs can use it. Check yours:</p>
  <ul class="steps"><li><b>Contrast</b>: text must stand out from the background (dark on light, or light on dark).</li><li><b>Plain language</b>: short sentences, no column names like “freeDays.”</li><li><b>Color is not the only signal</b>: a red screen also needs words, for color-blind users.</li><li><b>Screen readers</b>: every question needs a real text label.</li></ul>
  ${ask('gd1', 'Which check does your app fail, if any? What did you change?')}
  ${ask('gd2', 'Who might be left out by your app even after these fixes? How could you find out?')}`);
// Lesson 21: privacy before the survey goes out
{ const l = get('lesson-21'); if (l) { const i = l.steps.findIndex(s => /create your survey/i.test(s.h)); if (i >= 0) l.steps[i].body = `<div class="tool demo"><p><b>Before you collect data:</b> add a consent sentence at the top (purpose, who sees answers, optional), do not ask for names or IDs, collect only questions that help predict your label, and avoid combinations that could identify one person. See Lesson 17’s privacy checklist.</p></div>` + l.steps[i].body; } }

/* ---------- Lesson 13: code lab ---------- */
A.codeLab = (el, tasks, key) => {
  const store = (S.misc.codelab = S.misc.codelab || {}), mine = (store[key] = store[key] || {});
  el.innerHTML = tasks.map((t, i) => `<div class="panel codetask" data-i="${i}"><h4>${i + 1}. ${t.t}</h4><p>${t.d}</p>
    <p class="small">Your code runs inside <code>function check(${t.params.join(', ')}) { … }</code> and must <code>return</code> the message.</p>
    <textarea class="code" rows="${t.starter.split('\n').length + 1}" spellcheck="false" aria-label="Code for task ${i + 1}">${esc(mine[i]?.code ?? t.starter)}</textarea>
    <button class="btn ghost" type="button" data-run="${i}">Run tests</button><div class="testout" aria-live="polite">${mine[i]?.pass ? '<p class="ok">✓ All tests passed.</p>' : ''}</div></div>`).join('') + '<p class="small codesum"></p>';
  const sum = () => { A.$('.codesum', el).textContent = `Tasks passed: ${tasks.filter((_, i) => mine[i]?.pass).length} of ${tasks.length}.`; };
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-run]'); if (!b) return;
    const i = +b.dataset.run, t = tasks[i], box = b.closest('.codetask'), code = A.$('textarea', box).value;
    let rows = [], err = '';
    if (t.must && !t.must.test(code)) err = t.mustMsg;
    else try {
      const fn = new Function(...t.params, code);
      rows = t.tests.map(tc => { let out; try { out = fn(...tc.slice(0, -1)); } catch (x) { out = 'Error: ' + x.message; } return { tc, out, ok: out === tc[tc.length - 1] }; });
    } catch (x) { err = 'Your code has a syntax error: ' + x.message; }
    const pass = !err && rows.every(r => r.ok);
    mine[i] = { code, pass, at: Date.now() }; A.save();
    A.$('.testout', box).innerHTML = err ? `<p class="warn">${esc(err)}</p>` : `<div class="scroll"><table class="data"><thead><tr>${t.params.map(p => `<th>${p}</th>`).join('')}<th>Expected</th><th>Your code returned</th><th></th></tr></thead><tbody>
      ${rows.map(r => `<tr class="${r.ok ? '' : 'bad'}">${r.tc.slice(0, -1).map(v => `<td>${esc(JSON.stringify(v))}</td>`).join('')}<td>${esc(JSON.stringify(r.tc[r.tc.length - 1]))}</td><td>${esc(JSON.stringify(r.out))}</td><td>${r.ok ? '✓' : '✗'}</td></tr>`).join('')}</tbody></table></div>
      ${pass ? '<p class="ok">✓ All tests passed.</p>' : '<p class="warn">Some tests failed. Read the failing rows: what input breaks your condition?</p>'}`;
    sum();
  });
  sum();
};
const CODE = [
  { t: 'Debug: and', d: 'The app should return <code>"Danger"</code> only when the model says <code>"Take a break"</code> <b>and</b> the driver slept less than 5 hours. Otherwise return <code>"OK"</code>. This code has a bug. Run the tests, find it and fix it.',
    params: ['result', 'hoursSlept'], starter: 'if (result == "Take a break" || hoursSlept < 5) {\n  return "Danger";\n}\nreturn "OK";',
    tests: [['Take a break', 4, 'Danger'], ['Take a break', 7, 'OK'], ['Keep driving', 3, 'OK'], ['Stop driving', 8, 'OK']] },
  { t: 'Debug: or', d: 'Return <code>"Pull over"</code> when the model says <code>"Stop driving"</code> <b>or</b> the driver is yawning (<code>yawning == "yes"</code>). Otherwise return <code>"Continue"</code>. This code returns “Pull over” every time. Why?',
    params: ['result', 'yawning'], starter: 'if (result = "Stop driving" || yawning == "yes") {\n  return "Pull over";\n}\nreturn "Continue";',
    tests: [['Stop driving', 'no', 'Pull over'], ['Keep driving', 'yes', 'Pull over'], ['Keep driving', 'no', 'Continue'], ['Take a break', 'no', 'Continue']] },
  { t: 'Write: not', d: 'Return <code>"Show safety tips"</code> whenever the result is <b>not</b> <code>"Keep driving"</code>. Otherwise return <code>"Have a safe trip"</code>. Use the <code>!</code> operator.',
    params: ['result'], starter: '// Write your if-statement here\nreturn "";', must: /!/, mustMsg: 'Use the ! operator (for example, !(…) or !=).',
    tests: [['Keep driving', 'Have a safe trip'], ['Take a break', 'Show safety tips'], ['Stop driving', 'Show safety tips']] },
  { t: 'Write: combine and order', d: 'Return <code>"Stop now"</code> if the result is <code>"Stop driving"</code>, <b>or</b> if it is night (<code>timeOfDay == "night"</code>) <b>and</b> the driver slept less than 6 hours. Otherwise, return <code>"Take a break"</code> if that is the result. Otherwise return <code>"OK"</code>. Order matters: test the most urgent condition first.',
    params: ['result', 'hoursSlept', 'timeOfDay'], starter: '// Use if, else if and else\nreturn "";',
    tests: [['Stop driving', 8, 'day', 'Stop now'], ['Keep driving', 4, 'night', 'Stop now'], ['Take a break', 5, 'night', 'Stop now'], ['Take a break', 8, 'night', 'Take a break'], ['Keep driving', 4, 'day', 'OK'], ['Keep driving', 7, 'night', 'OK']] }
];
{ const l = get('lesson-13'); if (l) l.steps.splice(2, 0, { h: 'Code lab: and, or, not', body: `<p>Real conditions often combine tests. In JavaScript, <code>&&</code> means <b>and</b> (both must be true), <code>||</code> means <b>or</b> (at least one is true), and <code>!</code> means <b>not</b>. Use <code>==</code> to compare; a single <code>=</code> <i>assigns</i> a value and is a common bug.</p>
  <p>Fix or write each condition, then press <b>Run tests</b>. A test table shows the inputs, what should come back and what your code returned.</p><div class="w-code"></div>
  ${ask('cl1', 'For task 2, explain why the original code returned “Pull over” every time.')}
  ${ask('cl2', 'For task 4, what goes wrong if you check for “Take a break” before the “Stop now” condition? Give an input that shows it.')}`,
  mount: el => A.codeLab(A.$('.w-code', el), CODE, 'l13') }); }
{ const l = get('lesson-13'); if (l && l.check) l.check.groups.push(
  [mc(3, 'Which condition is true only when the result is “Take a break” and the driver slept under 5 hours?', ['result == "Take a break" && hoursSlept < 5', 'result == "Take a break" || hoursSlept < 5', 'result = "Take a break" && hoursSlept < 5', '!(result == "Take a break") && hoursSlept < 5'], 0, ''),
   mc(3, 'For which input is <code>!(weather == "clear") || hoursSlept &lt; 5</code> false?', ['weather "clear", hoursSlept 7', 'weather "rain", hoursSlept 7', 'weather "clear", hoursSlept 4', 'weather "snow", hoursSlept 3'], 0, '')]); }

/* ---------- Lesson 8.5: Beyond accuracy ---------- */
// "Medical need" from symptoms alone, using the same scoring a doctor’s rule would (before the unfair history was added to the labels).
const need = r => { const s = (r.fever === 'high' ? 3 : r.fever === 'mild' ? 1 : 0) + (r.troubleBreathing === 'yes' ? 4 : 0) + (r.bleeding === 'severe' ? 5 : r.bleeding === 'minor' ? 1 : 0) + r.pain * .45; return s >= 6 ? 'High' : s >= 3.2 ? 'Medium' : 'Low'; };
A.erEval = el => {
  const st = { hood: true, truth: 'recorded' };
  const draw = () => {
    const feats = ['fever', 'pain', 'troubleBreathing', 'bleeding'].concat(st.hood ? ['neighborhood'] : []);
    const m = M.train(A.data.medical, 'priority', feats);
    const real = x => st.truth === 'need' ? need(x.row) : x.row.priority;
    const cm = rows => { const c = { tp: 0, fp: 0, fn: 0, tn: 0 }; rows.forEach(x => { const a = real(x) === 'High', p = x.pred === 'High'; c[a ? (p ? 'tp' : 'fn') : (p ? 'fp' : 'tn')]++; }); return c; };
    const all = cm(m.results), groups = ['Northside', 'Eastside', 'Southside'].map(g => [g, cm(m.results.filter(x => x.row.neighborhood === g))]);
    const pct = (a, b) => b ? Math.round(100 * a / b) + '%' : '–';
    const acc = c => pct(c.tp + c.tn, c.tp + c.tn + c.fp + c.fn), fnr = c => pct(c.fn, c.fn + c.tp), fpr = c => pct(c.fp, c.fp + c.tn);
    const base = pct(m.results.filter(x => real(x) !== 'High').length, m.results.length);
    el.innerHTML = `<div class="row"><label class="radio"><input type="checkbox" data-k="hood" ${st.hood ? 'checked' : ''}> <span>Use <b>neighborhood</b> as a feature</span></label>
      <label class="field inline">Compare predictions with <select data-k="truth"><option value="recorded" ${st.truth === 'recorded' ? 'selected' : ''}>the recorded labels (past decisions)</option><option value="need" ${st.truth === 'need' ? 'selected' : ''}>medical need (from symptoms only)</option></select></label></div>
      <p class="small">Question for the model: <b>is this patient High priority?</b> Tested on ${m.nTest} held-back visits.</p>
      <div class="cmgrid"><div class="scroll"><table class="data cm2"><thead><tr><th></th><th>Model: High</th><th>Model: not High</th></tr></thead><tbody>
        <tr><th>Really High</th><td class="diag"><b>${all.tp}</b><small>true positives</small></td><td class="miss"><b>${all.fn}</b><small>false negatives</small></td></tr>
        <tr><th>Really not High</th><td class="miss"><b>${all.fp}</b><small>false positives</small></td><td class="diag"><b>${all.tn}</b><small>true negatives</small></td></tr></tbody></table></div>
      <ul class="small"><li>Accuracy (High or not): <b>${acc(all)}</b></li><li>Baseline, always guess “not High”: <b>${base}</b></li><li>False negative rate (High patients the model missed): <b>${fnr(all)}</b></li><li>False positive rate: <b>${fpr(all)}</b></li></ul></div>
      <h4>By neighborhood</h4><div class="scroll"><table class="data"><thead><tr><th>Neighborhood</th><th>Accuracy</th><th>False negative rate</th><th>False positive rate</th></tr></thead><tbody>
      ${groups.map(([g, c]) => `<tr><th>${g}</th><td>${acc(c)}</td><td><b>${fnr(c)}</b></td><td>${fpr(c)}</td></tr>`).join('')}</tbody></table></div>
      <p class="small">Groups have about 25 test patients each, so a difference of one or two patients moves these rates a lot. Look for big, consistent gaps.</p>`;
  };
  el.addEventListener('change', e => { const k = e.target.dataset.k; if (k === 'hood') st.hood = e.target.checked; if (k === 'truth') st.truth = e.target.value; if (k) draw(); });
  draw();
};
const L85 = { id: 'lesson-8-5', n: 8.5, slug: 'lesson-8-5-beyond-accuracy', title: 'Beyond Accuracy: Errors and Fairness', ch: 1, q: 'How do we know whether a model is good enough, and good enough for whom?', time: '40 min', targets: ['T4', 'T3'],
  steps: [
    { h: 'Learn: accuracy compared to what?', body: `<p>Imagine 90 of every 100 ER patients are <i>not</i> High priority. A “model” that always says <b>not High</b> is 90% accurate and has never helped a single patient. Before trusting accuracy, compare it with a <b>baseline</b>: the score you get by always guessing the most common answer.</p>
      ${ask('a1', 'A spam filter is 97% accurate. Only 3% of emails are spam. Is the filter good? What else would you need to know?')}` },
    { h: 'Learn: two kinds of mistakes', body: `<p>For a yes/no question such as “Is this patient High priority?” there are four outcomes:</p>
      <div class="scroll"><table class="data cm2"><thead><tr><th></th><th>Model says yes</th><th>Model says no</th></tr></thead><tbody><tr><th>Really yes</th><td class="diag"><b>True positive</b></td><td class="miss"><b>False negative</b>: a High patient told to wait</td></tr><tr><th>Really no</th><td class="miss"><b>False positive</b>: a Low patient rushed ahead</td><td class="diag"><b>True negative</b></td></tr></tbody></table></div>
      <p>This table is a <b>confusion matrix</b>. The <b>false negative rate</b> is FN ÷ (FN + TP): of the people who really were High, the share the model missed. The <b>false positive rate</b> is FP ÷ (FP + TN). The two mistakes rarely cost the same: in an ER, a false negative can be deadly.</p>
      ${ask('a2', 'Name a model where a false positive is the worse mistake, and explain why.')}` },
    { h: 'Investigate: the ER model, group by group', body: `<p>Retrain the ER Priority Helper from Lesson 8 and look at its mistakes. Try all four combinations of the two controls.</p><div class="w1"></div>
      ${ask('i1', 'With neighborhood as a feature and the recorded labels: what are the false negative rates for Southside and for the other neighborhoods? What does that mean for a Southside patient?')}
      ${ask('i2', 'Remove neighborhood. What changes? Now switch to “medical need.” Why does the model look more accurate against the recorded labels than against real medical need?')}
      ${ask('i3', 'Explain this sentence: “If the test labels contain the same bias as the training labels, accuracy cannot detect the bias.”')}`, mount: el => A.erEval(A.$('.w1', el)) },
    { h: 'Learn: do not wear out your test set', body: `<p>The test rows are supposed to be unseen. If you train 20 versions and keep whichever scores best on the same test rows, you have tuned the model to those rows, and the score is too optimistic. Professionals keep a final test set they use <b>once</b>, and they report how many models they tried. The Model Lab now warns you after five tries on the same test rows.</p>
      ${ask('t1', 'A team tries 50 feature combinations and reports the best: 91%. Why should a reader be skeptical? What should the team report instead?')}` }
  ],
  check: { targets: ['T4', 'T3'], groups: [
    [mc(2, 'A <b>false negative</b> is when…', ['the real answer is yes but the model says no', 'the real answer is no but the model says yes', 'the model says no and the real answer is no', 'the model refuses to give any answer at all'], 0, ''),
     mc(2, 'A <b>baseline</b> accuracy is…', ['the score from always guessing the most common answer', 'the lowest accuracy a model is allowed to have by law', 'the accuracy a model gets on its own training rows', 'the average accuracy of every model tried so far'], 0, '')],
    [mc(2, 'A <b>confusion matrix</b> shows…', ['how many of each real label got each predicted label', 'which features confuse the model the most often', 'the order the model checked each training row', 'how confident the model was in each prediction'], 0, ''),
     mc(2, 'The <b>false negative rate</b> for “High priority” is…', ['missed High patients ÷ all patients who were really High', 'missed High patients ÷ all patients in the test set', 'patients wrongly called High ÷ all patients called High', 'all wrong predictions ÷ all predictions made'], 0, '')],
    [num(3, 'A test set has 100 patients. 10 are really High. The model calls 8 of them High and also calls 6 other patients High. What is its accuracy, in percent? (Type a number.)', 92, 0),
     num(3, '200 emails, 20 are spam. A filter flags 15 of the spam emails and 10 normal emails. What is its <b>false negative rate</b> for spam, in percent? (Type a number.)', 25, 0)],
    [mc(3, 'A model is 92% accurate. Always guessing the most common label scores 91%. What is the best conclusion?', ['It barely beats guessing, so look at its errors before trusting it', 'It is a strong model, since 92% is above 90%', 'It is worse than guessing, since 91% is close to 92%', 'Its accuracy cannot be judged without more features'], 0, ''),
     mc(3, 'A cancer screening model misses 30% of real cancers but rarely raises false alarms. What matters most?', ['Its false negative rate is dangerously high for a screening test', 'Its low false positive rate makes it safe to use as is', 'Its overall accuracy is what doctors should focus on', 'Missing cancers is fine if the model is fast enough'], 0, '')],
    [mc(3, 'The ER model’s false negative rate is 10% for Northside and 45% for Southside. Overall accuracy is 85%. What should the hospital do?', ['Not deploy it; it misses High patients far more often in one group', 'Deploy it, since 85% overall accuracy meets the usual goal', 'Deploy it only for Northside, where it is already accurate', 'Lower the tolerance until both groups score the same'], 0, ''),
     mc(3, 'Why can a biased model score high accuracy on its test set?', ['The test labels carry the same bias, so matching them looks “correct”', 'Test sets are always smaller, so they hide mistakes', 'Biased models memorize the test rows during training', 'Accuracy is measured only on the most common label'], 0, '')],
    [mc(3, 'A student tries 40 feature sets on the same test rows and reports the best score, 88%. What is the problem?', ['The score is tuned to those test rows, so it is likely too high', 'Forty models is too few to find the true best one', 'The model must have memorized its training rows', 'Nothing; trying more models always finds a better one'], 0, ''),
     mc(3, 'Which report about a model is most honest?', ['“84% on a held-out test set used once; FNR 12% overall, 15% worst group.”', '“Best of 30 tries: 91% accurate on our test rows.”', '“91% accurate, which is higher than the industry average.”', '“Accuracy improved every time we retrained it.”'], 0, '')]
  ], l4: 'Choose a real high-stakes model (medical screening, loan approval, hiring, school admissions or fraud detection). Explain which error, false positive or false negative, costs more and for whom; describe how you would measure both rates by group; and propose a threshold or policy change (for example, human review of borderline cases) and the tradeoff it creates.' } };
A.lessons.splice(A.lessons.indexOf(get('lesson-8')) + 1, 0, L85);

/* ---------- Lesson 14.5: Generative AI and chatbots ---------- */
const CORPUS = `the robot cleans the reef . the robot finds a fish . the fish swims away . the student trains the robot . the student labels a fish . the model learns from data . the model predicts a label . the data has a pattern . the robot learns the pattern . a fish has fins . a fish has a tail . the reef has fish .`;
A.nextWord = el => {
  const st = { text: S.misc.nwText || CORPUS, start: 'the', out: '' };
  const model = () => { const w = st.text.toLowerCase().replace(/([.!?,])/g, ' $1 ').split(/\s+/).filter(Boolean), t = {}; for (let i = 0; i < w.length - 1; i++) { (t[w[i]] = t[w[i]] || {}); t[w[i]][w[i + 1]] = (t[w[i]][w[i + 1]] || 0) + 1; } return t; };
  const probs = (t, w) => { const c = t[w] || {}, n = Object.values(c).reduce((a, b) => a + b, 0); return Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, Math.round(100 * v / n)]); };
  const gen = () => { const t = model(); let w = st.start.toLowerCase().trim().split(/\s+/).pop() || 'the', out = [w]; for (let i = 0; i < 14; i++) { const p = probs(t, w); if (!p.length) break; let r = Math.random() * 100, pick = p[0][0]; for (const [k, v] of p) { if ((r -= v) <= 0) { pick = k; break; } } out.push(pick); w = pick; } return out.join(' ').replace(/ ([.!?,])/g, '$1'); };
  const draw = () => { const t = model(), w = st.start.toLowerCase().trim().split(/\s+/).pop() || 'the';
    el.innerHTML = `<label class="field">Training text (edit it!) <textarea data-k="text" rows="4">${esc(st.text)}</textarea></label>
      <div class="row"><label class="field inline">Start word <input data-k="start" value="${esc(st.start)}" style="width:8em"></label><button class="btn" type="button" data-act="gen">Generate</button><button class="btn ghost" type="button" data-act="reset">Reset text</button></div>
      <p class="pred">${st.out ? '“' + esc(st.out) + '”' : 'Press Generate.'}</p>
      <p class="small"><b>After “${esc(w)}”</b>, the training text continues with: ${probs(t, w).map(([k, v]) => `<b>${esc(k)}</b> ${v}%`).join(', ') || 'nothing (this word never appears with a next word)'}.</p>`; };
  el.addEventListener('change', e => { const k = e.target.dataset.k; if (k === 'text') { st.text = e.target.value; S.misc.nwText = st.text; A.save(); } if (k === 'start') st.start = e.target.value; if (k) draw(); });
  el.addEventListener('click', e => { const a = e.target.dataset.act; if (a === 'gen') { st.out = gen(); draw(); } if (a === 'reset') { st.text = CORPUS; S.misc.nwText = ''; A.save(); st.out = ''; draw(); } });
  draw();
};
const L145 = { id: 'lesson-14-5', n: 14.5, slug: 'lesson-14-5-generative-ai', title: 'Generative AI and Chatbots', ch: 1, q: 'How do chatbots produce answers, where do they fail, and how should we use them?', time: '40 min', targets: ['T1', 'T7'],
  steps: [
    { h: 'Learn: how a chatbot writes', body: `<p>Chatbots such as ChatGPT, Claude and Gemini are built on <b>large language models</b> (LLMs). An LLM is trained on an enormous amount of text to do one task: <b>predict the next word</b> (more precisely, the next small piece of a word, called a <i>token</i>). After that, people rate its answers and it is tuned to be more helpful and to refuse some requests.</p>
      <p>When you ask a question, the model writes an answer one token at a time, each time choosing a likely next token based on everything so far. It is <b>supervised learning at huge scale</b>: every next word in the training text is a label.</p>
      ${ask('l1', 'In your own words: what is the label when a language model trains on the sentence “The reef has many fish”?')}` },
    { h: 'Try it: a tiny next-word model', body: `<p>This model learns only one thing: which word tends to follow each word in its training text. Generate a few sentences, then edit the training text and see how the output changes.</p><div class="w1"></div>
      ${ask('t1', 'Generate five sentences. Find one that is grammatical but false or nonsense. Why did the model produce it?')}
      ${ask('t2', 'Add a sentence with an unfair or untrue claim to the training text, then generate again. What does this show about where a chatbot’s errors and biases come from?')}`, mount: el => A.nextWord(A.$('.w1', el)) },
    { h: 'Learn: where chatbots fail', body: `<ul class="steps"><li><b>Hallucination</b>: fluent, confident text that is false. In 2023, two New York lawyers were fined $5,000 after filing a court brief that cited six court cases a chatbot had invented (<i>Mata v. Avianca</i>).</li>
      <li><b>Bias</b>: models absorb stereotypes from their training text and can repeat them.</li><li><b>Out-of-date or missing knowledge</b>: training stops at a cutoff date, and rare topics are thin.</li>
      <li><b>Privacy</b>: what you type may be stored and reviewed. Never paste personal, medical or other people’s private information.</li><li><b>Integrity</b>: turning in AI writing as your own is plagiarism, and it skips the thinking the assignment was meant to build.</li></ul>` },
    { h: 'Investigate: fact-check a chatbot answer', body: `<p>A student asked a chatbot: “Who created the first computer program?” Here is the answer it gave:</p>
      <blockquote>Ada Lovelace is often called the first computer programmer. (1) In 1843 she published notes on Charles Babbage’s Analytical Engine, (2) including a method for calculating Bernoulli numbers. (3) The Analytical Engine was completed in 1851 and used by the British Navy. (4) Her work is described in detail in <i>Lovelace and the Machine</i> by Dr. Helen Marsh (Oxford, 2009).</blockquote>
      <p>Check each numbered claim using <b>lateral reading</b>: leave the page and search for the claim in other reliable sources.</p>
      ${ask('f1', 'Which claims could you confirm, and which could you not? What sources did you use?', { rows: 4 })}
      ${ask('f2', 'Claim 3 is false: the Analytical Engine was never completed. Claim 4 cites a book we could not find in any library catalog. Why would a next-word model produce a citation that looks real?')}` },
    { h: 'Discuss: effects on society', body: `<p>Generative AI can help people write, code, translate and learn. It also raises hard questions: Who owns art made from millions of artists’ work? What happens to jobs in writing, design and customer service? How much energy and water do data centers use? How do we trust images and audio when fakes are easy to make?</p>
      ${ask('s1', 'Pick one question above. Give one benefit and one harm, and name who is affected by each.')}
      ${ask('s2', 'Write a rule for using chatbots in this class that keeps the benefits and limits the harms. Explain your reasoning.')}` }
  ],
  check: { targets: ['T1', 'T7'], groups: [
    [mc(2, 'A large language model is trained mainly to…', ['predict the next word (token) in a piece of text', 'look up answers in a database of checked facts', 'search the internet live for every question asked', 'copy whole answers from its training documents'], 0, ''),
     mc(2, 'A chatbot <b>hallucination</b> is…', ['confident, fluent output that is false or made up', 'a refusal to answer a question it finds unsafe', 'an answer that is out of date but was once true', 'a slow answer caused by too many users at once'], 0, '')],
    [mc(2, 'Why should you avoid typing private information into a chatbot?', ['What you type may be stored and reviewed by others', 'Chatbots cannot read names or numbers correctly', 'Private details make the answer less accurate', 'Typing personal data breaks the chatbot’s rules'], 0, ''),
     mc(2, 'In next-word training, what serves as the <b>label</b>?', ['The word that actually comes next in the text', 'A rating a person gives each whole answer', 'The topic of the document the text came from', 'The position of the word in its sentence'], 0, '')],
    [mc(3, 'A chatbot gives a source with an author, title and year, but you cannot find the book anywhere. What is most likely?', ['It generated a realistic-looking citation that does not exist', 'The book is real but too new to appear in catalogs', 'The chatbot found it in a private library database', 'The author published it under a different name'], 0, ''),
     mc(3, 'Why do chatbots sometimes repeat stereotypes?', ['They learned patterns from human-written text that contains them', 'Programmers wrote stereotypes into their rules on purpose', 'They only learned from a small set of biased websites', 'Stereotypes help them predict words more slowly'], 0, '')],
    [mc(3, 'Which use of a chatbot for an essay best keeps academic integrity?', ['Asking it to quiz you on your notes, then writing the essay yourself', 'Having it write a draft, then changing a few words in each sentence', 'Pasting its paragraphs in but listing it in your sources at the end', 'Asking it to rewrite a classmate’s essay so it sounds different'], 0, ''),
     mc(3, 'What is the best way to check a chatbot’s factual claim?', ['Find the claim in independent, reliable sources (lateral reading)', 'Ask the chatbot whether its own answer is correct', 'Ask the same question again and see if it repeats', 'Trust it if the answer is long and detailed'], 0, '')]
  ], l4: 'Choose one area where generative AI is changing society (art and copyright, jobs, schools, elections and deepfakes, or energy use). Research two sources that disagree, summarize each side with evidence, and write a policy for your school or city that responds to the strongest argument on each side.' } };
A.lessons.splice(A.lessons.indexOf(get('lesson-14')) + 1, 0, L145);

/* Written prompts (after the new lessons are in place) */
Object.entries(W).forEach(([id, w]) => { const l = get(id); if (l && l.check) l.check.write = w; });

/* Unit levels include the new lessons */
(A.unitLevels || []).forEach(u => { if (u.n === 2 && !u.lessons.includes(8.5)) u.lessons.splice(u.lessons.indexOf(8) + 1, 0, 8.5); if (u.n === 3 && !u.lessons.includes(14.5)) u.lessons.splice(u.lessons.indexOf(14) + 1, 0, 14.5); });
}
