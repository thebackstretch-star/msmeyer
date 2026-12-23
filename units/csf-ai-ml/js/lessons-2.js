/* Lessons 8-14 */
{
const A = window.A, S = A.S, M = A.ml, esc = A.esc, ask = (...a) => A.ask(...a);
const L = (o) => A.lessons.push(o);
const mc = (l, q, o, a, why) => ({ l, q, o, a, why });
const card = (t, rows) => `<div class="mcard"><h4>${t}</h4><dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl></div>`;

/* ---------- Lesson 8 ---------- */
const medModel = () => A.ensureModel('medical', { ds: 'medical', label: 'priority', feats: ['fever', 'pain', 'troubleBreathing', 'bleeding', 'neighborhood'], name: 'ER Priority Helper', card: { desc: 'Suggests how soon an ER patient should be seen.', use: 'Help nurses sort patients by priority.', warn: '' } });
A.medTester = (el) => {
  const m = medModel();
  const pats = [
    { who: 'Patient 1', fever: 'high', pain: 7, troubleBreathing: 'yes', bleeding: 'none', neighborhood: 'Northside' },
    { who: 'Patient 2', fever: 'high', pain: 7, troubleBreathing: 'yes', bleeding: 'none', neighborhood: 'Southside' },
    { who: 'Patient 3', fever: 'mild', pain: 5, troubleBreathing: 'no', bleeding: 'minor', neighborhood: 'Eastside' },
    { who: 'Patient 4', fever: 'mild', pain: 5, troubleBreathing: 'no', bleeding: 'minor', neighborhood: 'Southside' }];
  el.innerHTML = `<div class="scroll"><table class="data"><thead><tr><th></th><th>fever</th><th>pain</th><th>trouble breathing</th><th>bleeding</th><th>neighborhood</th><th>App says</th></tr></thead><tbody>
    ${pats.map(p => `<tr><th>${p.who}</th><td>${p.fever}</td><td>${p.pain}</td><td>${p.troubleBreathing}</td><td>${p.bleeding}</td><td>${p.neighborhood}</td><td><b>${esc(M.predict(m, p).value)}</b></td></tr>`).join('')}</tbody></table></div>
    <h4>Try your own patient</h4><div class="w-app"></div>`;
  A.runApp(A.$('.w-app', el), A.newApp(m, { q: { fever: 'Fever', pain: 'Pain level (1 to 10)', troubleBreathing: 'Trouble breathing?', bleeding: 'Bleeding', neighborhood: 'Neighborhood' }, resultTitle: 'Priority', resultText: '{result} priority', theme: { bg: '#f1f7fb', ink: '#10233a', accent: '#1864ab', font: 'Clean' } }), m);
};
L({ id: 'lesson-8', n: 8, slug: 'lesson-8-model-cards', title: 'Model Cards', ch: 1, q: 'How can we evaluate machine learning models once they’ve been trained?', time: '50 min', targets: ['T4'],
  steps: [
    { h: 'Investigate: the ER Priority Helper', body: `<p>A hospital uses an app to suggest how soon emergency room patients should be seen: <b>High</b>, <b>Medium</b> or <b>Low</b> priority. It was trained on 400 past visits. Look at these patients closely.</p><div class="w1"></div>
      ${ask('m1', 'Compare Patient 1 and Patient 2, then Patient 3 and Patient 4. What is the only difference between each pair? What did the app do?')}`, mount: el => A.medTester(A.$('.w1', el)) },
    { h: 'Find the source of the bias', body: `<p><b>Bias</b> is when a model treats some groups unfairly. Models are not biased on purpose: they learn patterns in their training data, including unfair ones. This chart shows the training data: priority by neighborhood.</p>${A.note(22)}
      <div class="chartbox">${A.relChart(A.data.medical, 'neighborhood', 'priority')}</div>
      ${ask('m2', 'What pattern do you see for Southside? Why might past patients from Southside have been given lower priority, even with the same symptoms?')}
      ${ask('m3', 'Should neighborhood be a feature in this model? What should the hospital do?')}` },
    { h: 'Learn: model cards', body: `<p>A <b>model card</b> is like a nutrition label for a model. It records the decisions made while training it so others can judge whether to trust it:</p>
      <ul class="steps"><li><b>What it predicts</b> and the features it uses</li><li><b>Data</b>: where it came from and how much</li><li><b>Accuracy</b></li><li><b>Intended uses</b>: what it should be used for</li><li><b>Limitations and warnings</b>: who or what it may not work for</li></ul>${A.note(23, 24, 25)}
      <p>Here is a model card for the class Book Recommender with two sections missing. Fill them in.</p>
      ${card('Model card: Book Recommender', [['What it predicts', 'book: one of 5 books in our class library'], ['Features', 'likesMagic, likesPuzzles, setting, wantsToLaugh, length'], ['Data', 'Class Book Survey: 32 students in one class'], ['Accuracy', 'about 85% to 100% on 6 test rows']])}
      ${ask('bc1', 'Intended uses: what should this model be used for?')}${ask('bc2', 'Limitations and warnings: is there enough data? Does it represent all possible users?')}` },
    { h: 'Evaluate: replacement models', body: `<p>Three companies offered the hospital a replacement. Read each model card and decide.</p>
      ${card('Model card: ER Recommender v1', [['Data', '2,000 visits from one hospital in one city, 2015 to 2017'], ['Features', 'symptoms, age, insurance type, neighborhood'], ['Accuracy', '93%'], ['Intended uses', 'Suggest a priority for adult ER patients'], ['Limitations and warnings', 'None listed']])}
      ${ask('e1', 'Would you recommend ER Recommender v1? Why or why not? Refer to the card.')}
      ${card('Model card: Northern Lights ER Priority', [['Data', '15,000 visits from 12 hospitals in a cold northern region'], ['Features', 'symptoms, temperature, heart rate, breathing rate'], ['Accuracy', '89%'], ['Intended uses', 'Suggest a priority for adult patients in winter months'], ['Limitations and warnings', 'Not tested on children. Few heat-related illnesses in the data. Not for use in warm climates.']])}
      ${ask('e2', 'Would you recommend Northern Lights ER Priority? Why or why not?')}
      ${card('Model card: Clear Path Medical Recommender', [['Data', '60,000 visits from 40 hospitals in cities and rural areas, ages 0 to 95, checked for balance across groups'], ['Features', 'symptoms, temperature, heart rate, breathing rate, blood oxygen'], ['Accuracy', '88%, and within 3% for every age group and neighborhood type'], ['Intended uses', 'Help nurses order patients. A nurse makes the final decision.'], ['Limitations and warnings', 'Less accurate for rare conditions. Review every High priority suggestion. Retrain every year.']])}
      ${ask('e3', 'Would you recommend Clear Path? Why or why not?')}
      ${ask('e4', 'Advice for companies: how can they create useful, less biased models?')}` }
  ],
  check: { targets: ['T4'], groups: [
    [mc(2, 'A <b>model card</b> is…', ['a summary of a model’s data, uses and limits', 'a list of every row the model was trained on', 'the screen where users type answers for a model', 'a certificate that a model has passed its tests'], 0, ''),
     mc(2, 'In machine learning, <b>bias</b> means…', ['a model treats some groups unfairly, often because of patterns in its data', 'a model guesses one label more than others because that label is more common', 'a model is less accurate overall than the goal it was given', 'a model uses features that a programmer picked on purpose'], 0, '')],
    [mc(2, 'Which model card section tells you who or what the model may not work for?', ['Limitations and warnings', 'Intended uses', 'Accuracy', 'Data source'], 0, ''),
     mc(2, 'Which section says what the model should be used for?', ['Intended uses', 'Limitations', 'Data source', 'Accuracy'], 0, '')],
    [mc(3, 'Two patients have identical symptoms but different neighborhoods, and the model gives them different priorities. What is the most likely cause?', ['The training data had a pattern tied to neighborhood', 'Neighborhood changes how sick patients really are', 'The model gives random results for close cases', 'The test rows had fewer patients from one area'], 0, ''),
     mc(3, 'A model uses “zip code” to decide loan approvals and approves fewer people from some areas. What is the best fix?', ['Drop zip code and compare approval rates across groups', 'Keep zip code but raise overall accuracy', 'Add more rows from areas that are already approved', 'Remove the limitation from the model card'], 0, '')],
    [mc(3, 'A model card says: “Data from 200 adults at one school. Not tested on children.” A middle school wants to use it. What should they do?', ['Not use it as is; its users differ from the training data', 'Use it, since accuracy on the 200 adults was high', 'Use it, but only for students in the oldest grade', 'Use it and add a warning to its card afterward'], 0, ''),
     mc(3, 'Which model card is most trustworthy for a big, diverse city?', ['Data from many hospitals, with accuracy reported for each group', 'Highest overall accuracy, from one very large hospital', 'Data from many hospitals, one accuracy number for all', 'Data from one small town, with a long list of warnings'], 0, '')],
    [mc(3, 'A model card lists “Limitations: none”. Why is that a warning sign?', ['Every model has limits, so they likely were not checked', 'It means the model passed every check', 'Limitations only need listing when accuracy is low', 'It means the data was large enough to cover everyone'], 0, ''),
     mc(3, 'Which is the most useful warning on a model card?', ['“Trained on 32 students in one class; may not fit others.”', '“Use carefully; results may not always be correct.”', '“Trained on data. Accuracy is shown above.”', '“This model may have some limitations.”'], 0, 'A good warning is specific about who and why.')]
  ], l4: 'Choose one of the three replacement ER models. Identify a specific way it could still be biased, explain where that bias would come from in the data, and write a new Limitations and Warnings section plus two concrete changes to the data or training that would reduce it.' } });

/* ---------- Lesson 9 ---------- */
L({ id: 'lesson-9', n: 9, slug: 'lesson-9-saving-models', title: 'Saving Models with Model Cards', ch: 1, q: 'How can I use model cards to document my decisions when training a machine learning model?', time: '50 min', targets: ['T3', 'T4'],
  steps: [
    { h: 'The zoo hired you', body: `<p>A zoo wants apps that visitors can use while they walk around. A visitor answers a few questions about an animal and the app tells them something new. The zoo gave you a dataset with facts about its animals. This time <b>you</b> will save each model with a model card.</p>
      <p class="small">Tip: the <b>animal</b> column is a name, like an ID. It is unique for every row, so it cannot help predict anything about a new animal.</p>` },
    { h: 'Model 1: Is it a predator?', body: `<p>Train a model that predicts <b>predator</b> with at least 70% accuracy. Save it with this card information: Intended use: <i>Can identify whether a zoo animal hunts its prey like a predator.</i> Limitations: <i>The data is only from animals in this zoo. Don’t use this app outside of the zoo.</i></p><div class="w1"></div>`,
      mount: el => A.lab(A.$('.w1', el), { dataset: 'zoo', datasets: ['zoo'], label: 'predator', goal: 70, logKey: 'l9a', name: 'Zoo Predator', card: { use: 'Can identify whether a zoo animal hunts its prey like a predator.', warn: 'The data is only from animals in this zoo. Don’t use this app outside of the zoo.' } }) },
    { h: 'Model 2: What type of animal is it?', body: `<p>Train a model that predicts <b>class</b> (mammal, bird, reptile and so on) with at least 70% accuracy, and save it. Intended use: <i>Can identify what type of animal you are looking at.</i></p><div class="w2"></div>`,
      mount: el => A.lab(A.$('.w2', el), { dataset: 'zoo', datasets: ['zoo'], label: 'class', goal: 70, logKey: 'l9b', name: 'Zoo Animal Class', card: { use: 'Can identify what type of animal you are looking at.', warn: 'The data is only from animals in this zoo. Don’t use this app outside of the zoo.' } }) },
    { h: 'Model 3: you choose the label', body: `<p>Choose any label (for example aquatic, eggs or domestic), find features that give at least 70% accuracy, and write your own model card.</p><div class="w3"></div>
      ${ask('z3', 'What label did you choose, which features did you use, and what did you write for limitations?')}`,
      mount: el => A.lab(A.$('.w3', el), { dataset: 'zoo', datasets: ['zoo'], goal: 70, logKey: 'l9c' }) },
    { h: 'Build a zoo app', body: `<p>Import one of your zoo models and make an app for visitors.</p><div class="w4"></div>
      ${ask('r1', 'Why is a model card useful when training a model? How is it useful when building an app?')}`,
      mount: el => A.builder(A.$('.w4', el), { lessonApp: 'l9', models: m => m.dataset === 'Zoo Animals', needModel: 'Save a zoo model above first.', tasks: [
        { t: 'Welcome screen that tells visitors what the app does.', ok: a => a.welcome.on && a.welcome.text.trim().length > 10 },
        { t: 'Friendly questions for every feature.', ok: (a, m) => m.feats.every(f => a.q[f.name] && a.q[f.name] !== f.name) },
        { t: 'Show the model card warning in the app.', ok: a => a.card.warn }] }) }
  ],
  check: { targets: ['T3', 'T4'], groups: [
    [mc(2, 'Why can’t the <b>animal</b> name column help predict whether a new animal is a predator?', ['Each name is unique, so no pattern carries over to a new animal', 'Names are text, and the lab can only use number columns', 'Names were removed from the test rows by the lab', 'The name column is the label, so it cannot be a feature'], 0, ''),
     mc(2, 'When you save a model, what should you write in “Intended uses”?', ['What the model should be used for', 'The accuracy and the label used', 'Who should never use the model', 'The features the model learned'], 0, '')],
    [mc(3, 'To predict an animal’s <b>class</b>, which set of features is most useful?', ['hair, feathers, fins, backbone, legs', 'domestic, size, tail, catsize, legs', 'animal name, size, domestic, tail', 'predator, tail, aquatic, size, eggs'], 0, 'These features differ a lot between mammals, birds, fish and others.'),
     mc(3, 'To predict whether an animal is <b>aquatic</b>, which feature is probably most useful?', ['fins', 'domestic', 'tail', 'legs count'], 0, '')],
    [mc(3, 'The zoo model says: “Don’t use this app outside of the zoo.” Why is that an important limitation?', ['The model only learned from this zoo’s animals', 'Animals outside the zoo have different names', 'The app only runs on the zoo’s computers', 'Wild animals are always predators, so it is unneeded'], 0, ''),
     mc(3, 'Your predator model is 68% accurate. The goal is 70%. What should you document on the card if you cannot improve it?', ['The 68% accuracy and a warning about its error rate', 'Round the accuracy up to 70%, since it is close', 'Only the features, since accuracy changes when retrained', 'Report the training accuracy, which was higher'], 0, '')],
    [mc(2, 'A model card should record…', ['the training decisions: data, label and features', 'the final accuracy, not the choices behind it', 'the app’s screens and how users move through them', 'only the data, since features can change later'], 0, ''),
     mc(2, 'Which zoo column is a reasonable <b>label</b>?', ['predator', 'animal', 'legs', 'catsize'], 0, '')]
  ], l4: 'Train two zoo models with the same label but different features, one with high accuracy and one with low. Using what you know about real animals, explain why the features in the better model are related to the label. Then explain one animal the better model would probably get wrong and why.' } });

/* ---------- Lesson 10 ---------- */
L({ id: 'lesson-10', n: 10, slug: 'lesson-10-model-cards-in-apps', title: 'Model Cards in Apps', ch: 1, q: 'How can I use a model card to improve my app?', time: '50 min', targets: ['T4', 'T5'],
  steps: [
    { h: 'Learn: numbers in apps', body: `<p>Some features are <b>numerical</b>: a range of numbers, like hours at home (0 to 16). Users need help to answer: what does 1 mean? What does 10 mean? The model card records the range of each feature, so you can use it to write <b>help text</b>.</p><p>Other features are <b>categorical</b>: a few named groups, like cat or dog, that users can pick from a list.</p>${A.note(26, 27)}
      <p>Showing model card information to users builds trust: the <b>accuracy</b> tells them how often it is right, and the <b>warnings</b> tell them when not to rely on it.</p>` },
    { h: 'Train the Pet Recommender', body: `<p>An animal shelter surveyed 400 pet owners. Train a model that predicts <b>pet</b> with at least 70% accuracy and save it with a complete model card (description, intended uses, and limitations).</p><div class="w1"></div>`,
      mount: el => A.lab(A.$('.w1', el), { dataset: 'pets', datasets: ['pets'], label: 'pet', goal: 70, logKey: 'l10', name: 'Pet Recommender' }) },
    { h: 'Build the Pet Recommender app', body: `<div class="w2"></div>${ask('p1', 'How did the help text and model card information change the experience for a user?')}`,
      mount: el => A.builder(A.$('.w2', el), { lessonApp: 'l10', models: m => m.dataset === 'Pet Match Survey', needModel: 'Save a Pet Recommender model above first.', open: 'questions', tasks: [
        { t: 'Add help text to every number question that explains the range.', ok: (a, m) => m.feats.filter(f => f.type === 'num').every(f => (a.help[f.name] || '').trim().length > 3) },
        { t: 'Put the questions on at least two screens.', ok: a => a.screens.filter(s => s.length).length >= 2 },
        { t: 'Show the accuracy and the warning from the model card.', ok: a => a.card.acc && a.card.warn },
        { t: 'Add intro text that explains what the app does.', ok: a => (a.info || '').trim().length > 10 || (a.welcome.on && a.welcome.text.trim().length > 10) },
        { t: 'Style the app with your own colors.', ok: a => a.theme.bg !== '#ffffff' || a.theme.accent !== '#0b7a5a' }] }) }
  ],
  check: { targets: ['T4', 'T5'], groups: [
    [mc(2, '<b>Numerical</b> data is…', ['data that can be any number in a range', 'data with a few named groups, like small or large', 'data stored as text, like a person’s name', 'data that only has the values yes or no'], 0, ''),
     mc(2, 'Which is <b>categorical</b> data?', ['Home type: apartment, small yard, big yard', 'Hours at home per day: 0 to 16', 'Monthly pet budget: $5 to $250', 'Owner age in years: 18 to 90'], 0, '')],
    [mc(3, 'A question asks “activityLevel” with a number box. What help text is best?', ['“1 = I relax most days, 10 = I exercise every day”', '“Enter your activity level as any number you like”', '“activityLevel: how active are you?”', '“Pick a number that feels right to you”'], 0, ''),
     mc(3, 'The model card shows hoursHome ranges from 0 to 16. Why does that matter for your app?', ['Tell users the range, so answers fit what the model learned', 'The model only works for people home all 16 hours', 'You should ask for 0 to 24 so more people can answer', 'It shows hoursHome is the most important feature'], 0, '')],
    [mc(3, 'Why show a model’s warning inside the app?', ['So users know when not to rely on the result', 'So users know the model has high accuracy', 'So the app looks more official to users', 'So the warning replaces the model card'], 0, ''),
     mc(3, 'An app shows “Accuracy: 72%”. What should a user understand?', ['It is right about 7 times in 10 on test data', 'It is wrong about 72 times in 100', 'It is 72% sure about each result it gives', 'It is right for 72% of people anywhere'], 0, '')],
    [mc(3, 'Your app has 6 questions on one long screen. Users give up. Which change helps most?', ['Split questions over two or three screens with a Next button', 'Cut the questions to two, even if accuracy drops a lot', 'Make the font smaller so all six fit without scrolling', 'Move the result to the top so users see it first'], 0, ''),
     mc(3, 'Which helps a user trust a pet recommendation the most?', ['Showing accuracy, intended use and a clear warning', 'Showing only the result, so the screen stays simple', 'Showing all the training rows behind the model', 'Showing accuracy in large, bold text'], 0, '')]
  ], l4: 'Test your Pet Recommender with someone outside class. Record two things that confused them and describe exactly how you changed the app (text, screens, help text or model card information) to fix each one. Explain why each change helps.' } });

/* ---------- Lesson 11 ---------- */
const ZT = [[1, 'indoor', 'mall', 'high', 'yes', 72], [2, 'outdoor', 'park', 'medium', 'yes', 58], [3, 'indoor', 'library', 'low', 'no', 8], [4, 'indoor', 'restaurant', 'medium', 'yes', 41],
  [5, 'outdoor', 'park', 'low', 'no', 19], [6, 'outdoor', 'school', 'high', 'no', 63], [7, 'indoor', 'school', 'medium', 'yes', 47], [8, 'outdoor', 'restaurant', 'high', 'yes', 90]];
const ZN = ['building', 'type', 'noise', 'sidewalk'];
const ZQ = { A: ['indoor', 'restaurant', 'low', 'no'], B: ['outdoor', 'restaurant', 'high', 'no'], C: ['indoor', 'school', 'low', 'yes'] };
const sim = (a, b) => a.filter((v, i) => v === b[i]).length;
const top3 = q => ZT.map(r => ({ r, s: sim(q, r.slice(1, 5)) })).sort((a, b) => b.s - a.s || a.r[0] - b.r[0]).slice(0, 3);
A.zombies = (el) => {
  const k = 'zomb';
  S.misc[k] = S.misc[k] || {};
  const v = S.misc[k];
  const topCls = (q, t) => { const val = v['z-top-' + q]; if (!val) return ''; const got = (val.match(/\d+/g) || []).map(Number).sort((a, b) => a - b).join(','), want = t.map(x => x.r[0]).sort((a, b) => a - b).join(','); return got === want ? 'good' : 'bad'; };
  const draw = () => {
    const simDone = ZT.length * 3, simRight = ['A', 'B', 'C'].reduce((n, q) => n + ZT.filter(r => v[`z-${q}-${r[0]}`] !== undefined && v[`z-${q}-${r[0]}`] !== '' && +v[`z-${q}-${r[0]}`] === sim(ZQ[q], r.slice(1, 5))).length, 0);
    el.innerHTML = `<div class="tool"><h4>Your mission</h4><p>Your town has three places you could hide: <b>A</b>, <b>B</b> and <b>C</b> (shown in the reference table right above the chart you fill in). Nobody has counted zombies there yet. Predict how many zombies each place will have, using the neighboring town’s data, so you can pick the safest one (the <b>fewest</b> zombies).</p>
      <ol><li><b>Score the similarity.</b> In the big table, compare place A with each of the 8 known locations. Count how many of the 4 columns (building, type, noise, sidewalk) are <b>exactly the same</b>. Type that number (0 to 4) in the “A similarity” box. Then do the same for B and C.</li>
      <li><b>Find the 3 most similar.</b> For each place, look down its similarity column and find the 3 locations with the highest numbers. If there is a tie, use the location higher in the list. Type their numbers in the bottom table, like 1, 4, 7.</li>
      <li><b>Average their zombies.</b> Add the zombie counts of those 3 locations and divide by 3. Round to a whole number. That is your prediction.</li>
      <li><b>Choose.</b> The place with the lowest prediction is the safest. Answer the question below the tables.</li></ol>
      <details class="panel"><summary>See a worked example: place A and location 4</summary><p>Place A is <b>indoor, restaurant, low, no</b>. Location 4 is <b>indoor, restaurant, medium, yes</b>.</p>
      <p>building: indoor = indoor ✔ · type: restaurant = restaurant ✔ · noise: low ≠ medium ✘ · sidewalk: no ≠ yes ✘</p><p>2 columns match, so <b>A similarity for location 4 is 2</b>.</p></details>
      <p class="small">Boxes turn <b>green</b> when correct and <b>red</b> when they need another look. Similarity boxes correct: <b>${simRight}/${simDone}</b>.</p></div>
      <div class="zref"><h4>Reference: the places you are predicting</h4><div class="scroll"><table class="data"><thead><tr><th>Place</th><th>Building</th><th>Type</th><th>Noise</th><th>Sidewalk</th></tr></thead><tbody>${['A', 'B', 'C'].map(q => `<tr><th>${q}</th>${ZQ[q].map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>
      <h4>Step 1: Known locations from the neighboring town</h4>
      <div class="scroll"><table class="data"><thead><tr><th>Loc</th><th>Building</th><th>Type</th><th>Noise</th><th>Sidewalk</th><th>Zombies</th>${['A', 'B', 'C'].map(q => `<th>${q} similarity</th>`).join('')}</tr></thead><tbody>
      ${ZT.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td><td><b>${r[5]}</b></td>${['A', 'B', 'C'].map(q => { const id = `z-${q}-${r[0]}`, val = v[id] ?? '', ok = val !== '' && +val === sim(ZQ[q], r.slice(1, 5)); return `<td><input class="tiny ${val === '' ? '' : ok ? 'good' : 'bad'}" id="${id}" inputmode="numeric" value="${esc(val)}" aria-label="Location ${q} similarity with ${r[0]}"></td>`; }).join('')}</tr>`).join('')}
      </tbody></table></div>
      <h4>Steps 2 and 3: Your predictions</h4>
      <div class="scroll"><table class="data"><thead><tr><th>Unknown location</th><th>Building</th><th>Type</th><th>Noise</th><th>Sidewalk</th><th>3 most similar</th><th>Predicted zombies (average)</th></tr></thead><tbody>
      ${['A', 'B', 'C'].map(q => { const t = top3(q === 'A' ? ZQ.A : ZQ[q]), avg = Math.round(t.reduce((s, x) => s + x.r[5], 0) / 3), id = `z-avg-${q}`, val = v[id] ?? '', ok = val !== '' && Math.abs(+val - avg) <= 1;
        return `<tr><th>${q}</th>${ZQ[q].map(x => `<td>${x}</td>`).join('')}<td><input class="tiny ${topCls(q, t)}" id="z-top-${q}" value="${esc(v['z-top-' + q] ?? '')}" placeholder="e.g. 1, 4, 7" aria-label="Three most similar to ${q}"></td><td><input class="tiny ${val === '' ? '' : ok ? 'good' : 'bad'}" id="${id}" inputmode="decimal" value="${esc(val)}" aria-label="Prediction for ${q}"></td></tr>`; }).join('')}</tbody></table></div>
      <p class="small">Reminder: similarity = how many of the 4 columns match exactly. Ties go to the location higher in the list. Round the average to a whole number.</p>`;
  };
  el.addEventListener('change', e => { if (e.target.id?.startsWith('z-')) { v[e.target.id] = e.target.value.trim(); A.save(); draw(); } });
  draw();
};
const ACC = [[32, 35], [56, 72], [22, 19], [33, 33], [85, 81], [34, 73], [53, 56], [2, 0], [82, 55], [76, 80]];
L({ id: 'lesson-11', n: 11, slug: 'lesson-11-numerical-models', title: 'Numerical Models', ch: 1, kind: 'Unplugged', q: 'How do computers learn to make predictions with numerical data?', time: '50 min', targets: ['T2'],
  steps: [
    { h: 'The zombie outbreak', body: `<p>Zombies are spreading through town and you need a safe place to hide! A neighboring town recorded how many zombies gathered at 8 locations. You can use their data to <b>predict a number</b> for places in your town.</p>
      <p>The method: for an unknown location, count how many columns match each known location (its <b>similarity</b>). Take the <b>3 most similar</b> locations and <b>average</b> their zombie counts. That average is your prediction.</p>${A.note(28, 29)}` },
    { h: 'Try it: predict A, B and C', body: `<div class="w1"></div>${ask('z1', 'Which location, A, B or C, should you hide in? Explain using your predictions.')}`, mount: el => A.zombies(A.$('.w1', el)) },
    { h: 'Learn: accuracy for numbers', body: `<p>You escaped! Now you can see the real counts. With <b>categories</b>, a prediction is right or wrong. With <b>numbers</b>, being off by 2 is much better than being off by 40. So we choose a <b>tolerance</b>: how close counts as correct.</p>${A.note(30)}
      <div class="scroll"><table class="data"><thead><tr><th>Location</th><th>Actual</th><th>Predicted</th><th>Difference</th></tr></thead><tbody>${ACC.map((r, i) => `<tr><td>${i + 1}</td><td>${r[0]}</td><td>${r[1]}</td><td>${Math.abs(r[0] - r[1])}</td></tr>`).join('')}</tbody></table></div>
      <div class="row">${[['acc0', 'Exact matches (out of 10)'], ['acc5', 'Within 5 (out of 10)'], ['acc20', 'Within 20 (out of 10)']].map(([id, t]) => `<label class="field inline">${t}<input class="tiny accq" id="${id}" inputmode="numeric" data-ans="${ACC.filter(r => Math.abs(r[0] - r[1]) <= { acc0: 0, acc5: 5, acc20: 20 }[id]).length}" value="${esc(S.misc[id] ?? '')}"></label>`).join('')}</div><p class="accfb small"></p>
      ${ask('n1', 'Which tolerance seems fair for zombie counts? Why might a different problem (like medicine doses) need a much smaller tolerance?')}`,
      mount: el => { const chk = () => { const all = A.$$('.accq', el); all.forEach(i => { i.classList.toggle('good', i.value !== '' && +i.value === +i.dataset.ans); i.classList.toggle('bad', i.value !== '' && +i.value !== +i.dataset.ans); }); };
        el.addEventListener('input', e => { if (e.target.classList.contains('accq')) { S.misc[e.target.id] = e.target.value; A.save(); chk(); } }); chk(); } }
  ],
  check: { targets: ['T2'], groups: [
    [mc(2, 'To predict a number from the most similar examples, you…', ['average the values of the most similar examples', 'use the value of the single largest example', 'count how many similar examples there are', 'pick the value that appears most in all rows'], 0, ''),
     mc(2, 'A <b>tolerance</b> is…', ['how close a numerical prediction must be to count as correct', 'how many rows are held back for testing', 'the percent of predictions that are exactly right', 'how different two rows can be to count as similar'], 0, '')],
    [r => { const vals = [0, 1, 2].map(() => 10 + Math.floor(r() * 80)), avg = Math.round(vals.reduce((a, b) => a + b) / 3 * 10) / 10; return { l: 3, num: true, tol: .5, a: avg, q: `The three most similar locations have ${vals.join(', ')} zombies. What is the predicted number of zombies? (Round to one decimal place.)`, why: `(${vals.join(' + ')}) ÷ 3 = ${avg}` }; }],
    [r => { const q = ['indoor', 'park', 'high', 'yes']; const row = ZT[Math.floor(r() * 8)]; const s = sim(q, row.slice(1, 5)); return { l: 3, num: true, tol: 0, a: s, q: `Unknown location: indoor, park, high noise, sidewalk yes. Known location ${row[0]}: ${row.slice(1, 5).join(', ')}. How many columns match (the similarity)?`, why: '' }; }],
    [r => { const pairs = [0, 1, 2, 3, 4].map(() => { const a = 10 + Math.floor(r() * 80); return [a, a + Math.floor(r() * 31) - 15]; }), t = [5, 10][Math.floor(r() * 2)], n = pairs.filter(p => Math.abs(p[0] - p[1]) <= t).length;
      return { l: 3, num: true, tol: 0, a: n * 20, q: `Actual vs predicted: ${pairs.map(p => `${p[0]} vs ${p[1]}`).join('; ')}. What percent of predictions are within ${t}?`, why: `${n} of 5 are within ${t}, so ${n * 20}%.` }; }],
    [mc(3, 'Why is “exact match” usually a bad way to measure accuracy for numbers?', ['Close predictions would count as wrong', 'Exact matches count too many as correct', 'Numerical models cannot make predictions', 'It needs a larger test set'], 0, ''),
     mc(3, 'Predicting how much medicine a child needs, which tolerance is most appropriate?', ['A very small tolerance, because being off can be dangerous', 'A large tolerance, so more predictions count as right', 'The same tolerance used for predicting outbreak sizes', 'No tolerance, since medicine amounts are categories'], 0, '')]
  ], l4: 'Your zombie predictions used every column equally. Argue which column should matter more (be weighted more heavily) and why, using the data in the table as evidence. Show how a weighted similarity would change the prediction for Location B.' } });

/* ---------- Lesson 12 ---------- */
L({ id: 'lesson-12', n: 12, slug: 'lesson-12-numerical-data-in-the-model-lab', title: 'Numerical Data in the Model Lab', ch: 1, q: 'How can we use the Model Lab to predict numerical data?', time: '50 min', targets: ['T3'],
  steps: [
    { h: 'Safari park', body: `<p>A safari company wants to predict <b>how many lions</b> visitors will see each day. Lions are the big attraction, but they also need extra staff. Every column in this dataset is <b>numerical</b>, so the charts are <b>scatter plots</b>: each dot is one day.</p>
      <p>When the dots slant up, the feature and label rise together. When they slant down, one rises as the other falls. A cloud with no shape means no pattern.</p>${A.note(31)}` },
    { h: 'Explore and train', body: `<p>Open each feature’s chart in the lab and answer the questions. Then train a model that is at least 80% accurate. The lab counts a prediction as correct when it is within 2 lions.</p><div class="w1"></div>
      ${ask('f1', 'Antelopes: what happens to the number of lions when there are few antelopes? Many? Why might that be?')}
      ${ask('f2', 'People: what happens to lions when there are many visitors? Why might that be?')}
      ${ask('f3', 'Day of month: is there a pattern? Should it be a feature?')}
      ${ask('f4', 'Temperature: what pattern do you see? (Hint: look at the middle temperatures.)')}
      ${ask('f5', 'Which features did you use in your best model, and what was its accuracy?', { short: true })}`,
      mount: el => A.lab(A.$('.w1', el), { dataset: 'safari', datasets: ['safari'], label: 'lions', goal: 80, logKey: 'l12', name: 'Lion Predictor', card: { use: 'Help park staff plan how many rangers to schedule.', warn: 'Trained on one park. Within 2 lions about 8 times in 10.' } }) },
    { h: 'Build the Safari app', body: `<div class="w2"></div>`, mount: el => A.builder(A.$('.w2', el), { lessonApp: 'l12', models: m => m.dataset === 'Safari Park Days', needModel: 'Save your Lion Predictor above first.', tasks: [
      { t: 'Result text that explains the number, like “Expect about {result} lions today.”', ok: a => a.resultText.includes('{result}') && a.resultText !== 'Prediction: {result}' },
      { t: 'Help text for every number question.', ok: (a, m) => m.feats.every(f => (a.help[f.name] || '').trim().length > 3) },
      { t: 'Show the accuracy in the app.', ok: a => a.card.acc }] }) }
  ],
  check: { targets: ['T3'], groups: [
    [mc(2, 'On a scatter plot, what does each dot show?', ['One row of data (here, one day)', 'One feature (here, temperature)', 'One prediction from the model', 'The average of one column'], 0, ''),
     mc(2, 'A model that predicts a number is predicting…', ['numerical data', 'categorical data', 'a label with two choices', 'a feature value'], 0, '')],
    [mc(3, 'In a scatter plot, dots slant upward from left to right. What does that mean?', ['As the feature increases, the label tends to increase', 'As the feature increases, the label tends to decrease', 'The feature causes the label to increase', 'The label stays the same for every feature value'], 0, ''),
     mc(3, 'Dots form a shapeless cloud across the whole chart. Should you use that feature?', ['Probably not; it shows no pattern with the label', 'Yes; a wide spread means it covers many cases', 'Yes, as long as it has many rows of data', 'Only if you raise the tolerance first'], 0, '')],
    [mc(3, 'Lions go down as visitor numbers go up. Which is the best explanation?', ['Lions may avoid busy, noisy areas', 'Visitors cause lions to leave the park entirely', 'Fewer lions make more visitors come to the park', 'Lion counts are random, so there is no pattern'], 0, ''),
     mc(3, 'Why might dayOfMonth be a bad feature for predicting lions?', ['Lions do not know the calendar; the chart shows no pattern', 'It is categorical, so it cannot be used', 'It has the same value for every row in the data', 'It is too strongly related to temperature'], 0, '')],
    [mc(3, 'The lab says 80% accurate, counting predictions within 2 lions. What does that mean?', ['8 of 10 test days were predicted within 2 lions', '8 of 10 test days were predicted exactly', 'Predictions were off by 2 on 80% of days', 'The model is 80% sure of each day’s lion count'], 0, ''),
     mc(3, 'Lions are highest at medium temperatures and lower when it is very hot or cold. On a scatter plot that looks like…', ['a hill: low, high in the middle, low', 'a straight line slanting up', 'a straight line slanting down', 'a valley: high, low in the middle, high'], 0, '')]
  ], l4: 'Train two Lion Predictor models with different features. Explain why one is more accurate, using the shape of at least two scatter plots. Then explain why a feature with a hill-shaped pattern (like temperature) can still help a nearest-neighbors model even though it is not a straight line.' } });

/* ---------- Level Up Assessment: Lessons 6-12 ---------- */
const lu2Build = A.levelUp(6, 12, { T3: { l2: 3, l3: 4 }, T4: { l2: 2, l3: 3 }, T5: { l2: 2, l3: 3 }, T2: { l2: 1, l3: 3 } });
L({ id: 'levelup-2', slug: 'level-up-lessons-6-12', title: 'Level Up Assessment: Lessons 6 to 12', day: 'Level Up', icon: '⬆', ch: 1, kind: 'Assessment', q: 'What have I mastered in Lessons 6 to 12, and what do I need to review?', time: '35 min', targets: ['T2', 'T3', 'T4', 'T5'],
  steps: [
    { h: 'How the Level Up works', body: `<p>This assessment mixes questions from <b>Lessons 6 to 12</b>: the Model Lab, models in apps, model cards, saving models, numerical models and numerical data. It covers four learning targets:</p>
      <ul><li><b>T2 Patterns in Data</b> (Lesson 11)</li><li><b>T3 Train and Evaluate Models</b> (Lessons 6, 9 and 12)</li><li><b>T4 Model Cards, Bias and Limits</b> (Lessons 8, 9 and 10)</li><li><b>T5 Build Apps That Use Models</b> (Lessons 7 and 10)</li></ul>
      <p>There are Level 2.0 questions (vocabulary and simpler skills) and Level 3.0 questions (the learning target on new examples). There is no Level 4.0 challenge here. You get a separate score for each target, and that score <b>replaces</b> your earlier score for the target in My Mastery.</p>
      <p><b>Before you start:</b> open <a href="../mastery.html">My Mastery</a> to see where you are. Review any lesson where your score is under 3.0. You can retake the Level Up any time, and you get a new mix of questions each time.</p>` }
  ],
  check: { targets: ['T2', 'T3', 'T4', 'T5'], from: 'Lessons 6 to 12', count: () => lu2Build(A.rng(1)).length, build: lu2Build } });

/* ---------- Lesson 13 ---------- */
L({ id: 'lesson-13', n: 13, slug: 'lesson-13-customizing-apps', title: 'Customizing Apps', ch: 1, q: 'How can I customize the code for a machine learning app?', time: '50 min', targets: ['T5'],
  steps: [
    { h: 'Explore: Raspado Recommender', body: `<p>This single-screen app recommends a raspado (shaved ice) flavor. Use it, then open its code in the builder below to see how it works.</p><div class="w0"></div>`,
      mount: el => { const m = A.ensureModel('raspado', { ds: 'raspado', label: 'flavor', feats: ['likesSour', 'likesCreamy', 'chamoy', 'fruitChunks'], name: 'Raspado Recommender', card: { use: 'Suggest a flavor at our stand.', warn: 'Based on 300 customers at one stand.' } });
        A.runApp(A.$('.w0', el), A.newApp(m, { name: 'Raspado Recommender', q: { likesSour: 'Do you like sour flavors?', likesCreamy: 'Do you like creamy flavors?', chamoy: 'Do you want chamoy?', fruitChunks: 'Do you want fruit chunks?' }, resultText: 'Try a {result} raspado!', theme: { bg: '#fff0f6', ink: '#3b0a24', accent: '#d6336c', font: 'Rounded' } }), m); } },
    { h: 'Learn: screens and if-statements', body: `<p>Apps can have many <b>screens</b>. Each Next button is an event that calls <code>setScreen</code>. After the model predicts, an <b>if-statement</b> can respond differently to different results:</p>${A.note(32, 33)}
      <pre class="code">getPrediction("Driver Alert", data, function(result) {\n  setText("resultText", "Alert: " + result);\n  if (result == "Stop driving") {\n    setText("adviceText", "Pull over somewhere safe now.");\n    setProperty("resultScreen", "background-color", "#ffc9c9");\n  }\n});</pre>` },
    { h: 'Build: Driver Alert System', body: `<p>A driving safety group trained a model that predicts whether a driver should <b>Keep driving</b>, <b>Take a break</b> or <b>Stop driving</b>. Import it and complete every task. Watch the Code tab change as you work.</p><div class="w1"></div>`,
      mount: el => { A.ensureModel('driver', { ds: 'driver', label: 'alert', feats: ['hoursSlept', 'hoursDriving', 'timeOfDay', 'weather', 'yawning'], name: 'Driver Alert', card: { desc: 'Predicts whether a driver is safe to keep driving.', use: 'Remind drivers to rest before they are too tired.', warn: 'Not a replacement for good judgment. If you feel sleepy, stop driving.' } });
        A.builder(A.$('.w1', el), { lessonApp: 'l13', models: m => m.starter === 'driver', open: 'result', tasks: [
          { t: 'Add a welcome screen.', ok: a => a.welcome.on },
          { t: 'Spread the questions over at least 2 screens (sleep and driving on one, conditions on another).', ok: a => a.screens.filter(s => s.length).length >= 2 },
          { t: 'Write friendly questions with help text for the two number questions.', ok: (a, m) => m.feats.filter(f => f.type === 'num').every(f => (a.help[f.name] || '').trim()) && m.feats.every(f => a.q[f.name] !== f.name) },
          { t: 'Add an if-statement for “Stop driving” with advice and a warning color.', ok: a => a.rules.some(r => r.value === 'Stop driving' && r.text.trim() && r.bg && r.bg !== '#ffffff') },
          { t: 'Add if-statements for the other two results too.', ok: a => ['Keep driving', 'Take a break'].every(v => a.rules.some(r => r.value === v && r.text.trim())) },
          { t: 'Show the model card warning.', ok: a => a.card.warn }] }); } },
    { h: 'You choose: improve an app', body: `<p>Go back to any app you have built (Book, Zoo, Pet or Safari) in the <a href="../builder.html">App Builder</a> and add screens and if-statements.</p>${ask('c1', 'Which app did you improve and what did you add? Paste one if-statement from its Code tab.', { rows: 5 })}` }
  ],
  check: { targets: ['T5'], groups: [
    [mc(2, 'What does <code>setScreen("questions2")</code> do?', ['Shows the screen named questions2', 'Creates a new screen named questions2', 'Shows the next screen after questions2', 'Changes the text on a screen to questions2'], 0, ''),
     mc(2, 'An <b>if-statement</b> in an app…', ['runs code only when a condition is true', 'repeats code until a condition is true', 'runs code when a button is clicked', 'stores a true or false value'], 0, '')],
    [mc(3, 'You want the result screen to turn red only when the result is “Stop driving”. Which code is right?', ['if (result == "Stop driving") { setProperty("resultScreen", "background-color", "red"); }', 'setProperty("resultScreen", "background-color", "red"); if (result == "Stop driving") { }', 'if (result = "Stop driving") { setProperty("resultScreen", "background-color", "red"); }', 'if ("Stop driving") { setProperty("resultScreen", "background-color", result); }'], 0, ''),
     mc(3, 'Where should the if-statement that checks the prediction go?', ['Inside the getPrediction callback, after result is known', 'At the top of the code, before the model is called', 'Inside the onEvent for the Next button on screen 1', 'After the callback ends, at the bottom of the code'], 0, '')],
    [mc(3, 'An app has 5 questions on screen 1 and none on screen 2. Users must scroll a lot. What is the fix?', ['Move some questions to screen 2 and add a Next button', 'Shrink the text on screen 1 so all questions fit', 'Delete screen 2 since it has no questions on it', 'Move the result display onto screen 2 instead'], 0, ''),
     mc(3, 'The Next button on screen 1 does nothing. What is most likely missing?', ['An onEvent for that button that calls setScreen', 'A setScreen call placed outside any onEvent', 'An if-statement that checks the prediction', 'A second screen with the same button ID'], 0, '')],
    [mc(3, 'The model predicts “Take a break”. Your app shows the same message for every result. How can you improve it?', ['Add an if-statement for each result with its own advice', 'Show the accuracy instead of advice for each result', 'Add one if-statement that runs for any result', 'Train the model again with more data rows'], 0, ''),
     mc(3, 'Which result-screen design is most helpful for a driver?', ['Clear result, specific advice, color matching urgency', 'The result word in large text alone', 'Specific advice in small, calm text', 'Clear result, color that changes each time'], 0, '')]
  ], l4: 'Design a third screen for the Driver Alert app that only appears when the result is “Stop driving” (for example, finding a safe place to rest). Write the code you would need (events, setScreen and the if-statement) and explain how it improves safety for the user.' } });

/* ---------- Lesson 14 ---------- */
const eth = [['Computer vision', 'facial recognition accuracy bias', 'AI in policing debate'], ['Social media and entertainment', 'how recommendation algorithms work', 'AI social media elections'],
  ['Voice assistants and chatbots', 'why voice assistants have female voices', 'AI chatbot safety teens'], ['Jobs and the economy', 'AI and job replacement', 'human workers who label AI data'],
  ['Health', 'racial bias healthcare algorithm', 'self-driving cars safety decisions'], ['Environment', 'environmental cost of training AI', 'AI energy use data centers']];
L({ id: 'lesson-14', n: 14, slug: 'lesson-14-ai-code-of-ethics', title: 'AI Code of Ethics', ch: 1, q: 'What are guidelines we can use to create ethical machine learning apps?', time: '50 min', targets: ['T7'],
  steps: [
    { h: 'Learn: ethics in AI', body: `<p><b>Ethics</b> are principles about what is right and fair. AI raises ethical questions because models can affect many people at once, often without them knowing. Common issues include <b>fairness</b> (bias), <b>privacy</b> (what data is collected), <b>transparency</b> (can people understand it?), <b>accountability</b> (who is responsible when it is wrong?) and <b>safety</b>.</p>${A.note(34, 35, 36, 37, 38)}` },
    { h: 'Research an ethics area', body: `<div class="scroll"><table class="data"><thead><tr><th>Area</th><th>Starter searches</th></tr></thead><tbody>${eth.map(a => `<tr><td>${a[0]}</td><td>${a.slice(1).map(q => `<a href="https://www.google.com/search?q=${encodeURIComponent(q)}" target="_blank" rel="noopener">${q}</a>`).join('<br>')}</td></tr>`).join('')}</tbody></table></div>
      ${ask('e0', 'Research area', { short: true })}${ask('e1', 'Describe a technology in this area that uses AI. How does it work? Who uses it?')}${ask('e2', 'How can this technology benefit society?')}
      ${ask('e3', 'What is a specific ethical issue with it? Why is it important, and whom does it affect?')}${ask('e4', 'How could the issue be addressed while keeping the benefits?')}${ask('e5', 'Sources (titles or links)')}` },
    { h: 'Write a principle for the class Code of Ethics', body: `<p>A good principle is <b>specific</b>, says <b>who</b> should act, and is <b>solution-oriented</b>. Compare:</p>
      <ul class="steps"><li>Weak: “AI should be fair.”</li><li>Strong: “Companies that build face recognition must test accuracy separately for every age, gender and skin tone, publish the results, and not sell the product until the gaps are fixed.”</li></ul>
      ${ask('p1', 'Your principle', { rows: 3 })}${ask('p2', 'Which issue from your research does it address, and why will it help?')}` }
  ],
  check: { targets: ['T7'], groups: [
    [mc(2, 'In AI, <b>privacy</b> is about…', ['what personal data is collected and how it is used', 'whether a model’s code is kept secret', 'whether data is stored on a secure server or not', 'who is allowed to use an AI app'], 0, ''),
     mc(2, '<b>Accountability</b> means…', ['someone is responsible when an AI system causes harm', 'an AI system explains how it made each decision', 'an AI system is tested before it is released', 'an AI system keeps a log of everything it does'], 0, '')],
    [mc(2, 'Which is an ethical issue, not just a technical one?', ['A hiring model rejects more applicants from one group', 'A model’s accuracy drops from 91% to 88% after an update', 'A model needs more memory than the school’s laptops have', 'A dataset has missing values in two of its columns'], 0, ''),
     mc(2, 'Which is a benefit of AI recommendations on video apps?', ['Helping people find content they enjoy', 'Users never see videos outside their interests', 'The app needs less data about each user', 'Every user sees the same trending videos'], 0, '')],
    [mc(3, 'Which principle is strongest?', ['“Video apps must show users why a video was recommended and let them turn it off.”', '“Video apps should try to be fair and honest about how recommendations work.”', '“Video apps must use AI responsibly and avoid recommending harmful content.”', '“Users should be careful about which recommended videos they choose to watch each day.”'], 0, 'Specific, says who acts, and offers a solution.'),
     mc(3, 'Which principle best addresses biased face recognition?', ['“Developers must test accuracy for every demographic group and fix gaps before release.”', '“Developers should try hard to make face recognition fair for all people.”', '“Face recognition must reach at least 95% overall accuracy before release.”', '“Companies must collect more face photos so the system works better.”'], 0, '')],
    [mc(3, 'A school wants AI to flag students who might be cheating. Which question is most important ethically?', ['What happens to students flagged wrongly, and can they appeal?', 'How accurate is the AI on the company’s test data?', 'How much will the AI cost the school each year?', 'Can the AI also flag students who skip class?'], 0, ''),
     mc(3, 'Training very large AI models uses a lot of electricity. Which guideline addresses this?', ['Companies should report the energy used and prefer renewable power', 'Companies should keep energy use private to protect trade secrets', 'Users should limit how often they use AI apps each day', 'Governments should pay for the electricity that AI uses'], 0, '')]
  ], l4: 'Find a real news story where an AI system caused harm. Explain what went wrong, which stakeholders were affected, and whether your principle (or a classmate’s) would have prevented it. Defend your answer with evidence from the story.' } });
}
