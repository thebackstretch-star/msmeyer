/* Lessons 15-21 */
{
const A = window.A, S = A.S, M = A.ml, esc = A.esc, ask = (...a) => A.ask(...a);
const L = (o) => A.lessons.push(o);
const mc = (l, q, o, a, why) => ({ l, q, o, a, why });

/* Project rubric (from the unit's Design an AI App rubric) */
A.rubricRows = [
  ['Project preparation', 'Issue statement is clear and every brainstorm area has an app idea.', 'Mostly complete; the issue statement may be unclear or a brainstorm area is missing an idea.', 'Mostly filled out, but the issue statement does not meet the guidelines or several parts are blank.', 'Blank.'],
  ['Survey and data collection', 'Thoughtful survey that reflects the community; real effort to collect data, even if responses are few.', 'Complete, but responses are generic and not specific to the community.', 'Some parts blank, or no effort to collect data from the community.', 'Blank; no data collected.'],
  ['Creating a model', 'Trained a model from survey data or a provided dataset; answers are clear and reflective.', 'Trained a model, but answers are unclear or generic.', 'Mostly complete with at least one blank prompt.', 'No model trained.'],
  ['Model card', 'Complete, with detailed intended uses and limitations specific to your data.', 'Complete, but intended uses and limitations are vague or generic.', 'Mostly complete, but at least one box is blank.', 'Intended uses or limitations are blank.'],
  ['Creating an app', 'Works without errors, has a welcome screen and theme, and shows model card information (accuracy, use or warnings).', 'Works without errors with a welcome screen and theme.', 'Works, but has no welcome screen or theme.', 'Not complete or does not work.'],
  ['Reflection', 'Tested with another person; detailed, specific improvements to data collection, model and app.', 'Tested with another person; some answers vague.', 'Answers mostly vague, or not tested with another person.', 'Incomplete or blank.']];
A.rubricUI = (el, key) => {
  const r = S.rubric[key] = S.rubric[key] || { rows: {} };
  const draw = () => {
    const vals = Object.values(r.rows).map(Number);
    const avg = vals.length === A.rubricRows.length ? Math.round(vals.reduce((a, b) => a + b) / vals.length * 2) / 2 : null;
    el.innerHTML = `<div class="scroll"><table class="data rubric"><thead><tr><th>Key concept</th><th>4 Extensive</th><th>3 Convincing</th><th>2 Limited</th><th>1 No evidence</th></tr></thead><tbody>
      ${A.rubricRows.map((row, i) => `<tr><th>${row[0]}</th>${[4, 3, 2, 1].map((n, j) => `<td><label class="rcell ${String(r.rows[i]) === String(n) ? 'on' : ''}"><input type="radio" name="${key}-r${i}" value="${n}" ${String(r.rows[i]) === String(n) ? 'checked' : ''} data-row="${i}"> ${row[j + 1]}</label></td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <p>${avg ? `Your self-assessment averages <b>${A.fmt(avg)}</b>. Ms. Meyer scores the final project.` : 'Choose one box in every row.'}</p>
      <button class="btn" data-act="sub" ${avg ? '' : 'disabled'}>Submit my project and self-assessment</button> <span class="small">${r.at ? 'Last submitted ' + new Date(r.at).toLocaleString() : ''}</span>`;
  };
  el.addEventListener('change', e => { if (e.target.dataset.row != null) { r.rows[e.target.dataset.row] = e.target.value; A.save(); draw(); } });
  el.addEventListener('click', e => {
    if (e.target.dataset?.act !== 'sub') return;
    const vals = Object.values(r.rows).map(Number); r.lvl = Math.round(vals.reduce((a, b) => a + b) / vals.length * 2) / 2; r.at = Date.now(); A.save();
    const lesson = A.lesson(key), resp = Object.entries(S.resp).filter(([k]) => k.startsWith(key + '.')).map(([, v]) => `${v.prompt}\n${v.text}`).join('\n\n');
    const apps = S.apps.filter(a => a.lessonKey === key || a.lesson === key).map(a => a.name).join(', ');
    A.submit({ sheet: 'Projects', lesson: lesson.title, selfScore: A.fmt(r.lvl), rubric: A.rubricRows.map((row, i) => `${row[0]}: ${r.rows[i]}`).join('; '), apps, work: resp });
    draw();
  });
  draw();
};

/* ---------- Lesson 15 ---------- */
const PROJ = ['penguins', 'bikes', 'plants', 'dogs', 'games', 'tacos', 'icecream', 'breakfast', 'zoo', 'driver'];
L({ id: 'lesson-15', n: 15, slug: 'lesson-15-project-make-a-machine-learning-app', title: 'Project: Make a Machine Learning App', ch: 1, kind: 'Project', q: 'Can I use real-world data to create an app that uses machine learning?', time: '1 to 2 days', targets: ['T3', 'T5', 'T8'],
  steps: [
    { h: 'Your mission', body: `<p>Design an app that uses machine learning to make a <b>decision</b>, a <b>recommendation</b> or a <b>prediction</b>. Your app will show that you can:</p><ul class="steps"><li>Train a model to make a prediction</li><li>Create a model card</li><li>Create an app that uses machine learning</li></ul>` },
    { h: 'Step 1: examine the data', body: `<p>Look at several datasets in the lab below (use the dataset menu and “Look at the data”). List three you might use.</p>
      ${ask('s1', 'Dataset 1 and the decision, recommendation or prediction it could make', { short: true })}${ask('s2', 'Dataset 2 and the decision, recommendation or prediction it could make', { short: true })}${ask('s3', 'Dataset 3 and the decision, recommendation or prediction it could make', { short: true })}` },
    { h: 'Step 2 and 3: train, save and write the model card', body: `<p>Choose a label and at least 2 features. Switch datasets if you need to. Save your model with a complete model card.</p><div class="w1"></div>
      ${ask('t1', 'Dataset, label, features and accuracy', { short: true })}
      ${ask('t2', 'What problem could this model help solve, or what app could someone make with it?')}
      ${ask('t3', 'Where could this model be misused, or where could bias show up? Is there enough data? Does it represent all possible users?')}`,
      mount: el => A.lab(A.$('.w1', el), { datasets: PROJ, logKey: 'l15', openData: true }) },
    { h: 'Step 4: create your app', body: `<p>Ideas: a theme, a welcome screen, if-statements for different results, questions spread over screens, model card information.</p><div class="w2"></div>`,
      mount: el => A.builder(A.$('.w2', el), { lessonApp: 'lesson-15', models: m => PROJ.some(k => A.data[k].name === m.dataset), needModel: 'Save a model in Step 2 first.', tasks: [
        { t: 'Welcome screen and a theme.', ok: a => a.welcome.on && (a.theme.bg !== '#ffffff' || a.theme.accent !== '#0b7a5a') },
        { t: 'Friendly questions for every feature.', ok: (a, m) => m.feats.every(f => a.q[f.name] && a.q[f.name] !== f.name) },
        { t: 'Model card information in the app.', ok: a => a.card.acc || a.card.use || a.card.warn },
        { t: 'Optional challenge: an if-statement or a second screen.', ok: a => a.rules.length || a.screens.filter(s => s.length).length > 1 }] }) },
    { h: 'Step 5: peer test', body: `<p>Real users find problems you can’t see. Have a classmate test your app <b>without your help</b>.</p>
      <ol><li>In the App Builder above, press <b>Copy share code</b> and send it to your partner. They paste it on the <a href="../run.html" target="_blank" rel="noopener">Run an app</a> page. (Or let them use your screen.)</li>
      <li>Ask your partner to use the app <b>at least 3 times</b> with different answers. Don’t explain anything. Just watch.</li>
      <li>Write down what happened below. Then fix one thing in your app based on what you saw.</li></ol>
      ${ask('p1', 'Who tested your app?', { short: true })}
      ${ask('p2', 'What answers did your partner try, and what results did the app give? Did the results make sense to them?')}
      ${ask('p3', 'Where did your partner get stuck, confused or surprised? Quote what they said if you can.')}
      ${ask('p4', 'What one suggestion did your partner give you?')}` },
    { h: 'Step 6: reflect and submit', body: `${ask('pr', 'Reflect on the peer test: what did you learn from watching someone else use your app, and what did you change (or would you change) because of it?')}${ask('r1', 'What part of your project are you most proud of? Why?')}${ask('r2', 'If you had more time, what would you change about the data to improve your model?')}
      ${ask('r3', 'If you had more time, what improvements would you make to your app?')}${ask('r4', 'Should other people use your app to help solve a problem? Why or why not?')}
      <h4>Self-assess with the rubric</h4><div class="w3"></div>`, mount: el => A.rubricUI(A.$('.w3', el), 'lesson-15') }
  ], teacherDemo: 'Let her try it with a few different answers. She will check that it uses your model, has a model card and works from start to finish.' });

/* ---------- Lesson 16 ---------- */
L({ id: 'lesson-16', n: 16, slug: 'lesson-16-issue-statements', title: 'Issue Statements', ch: 2, q: 'How can machine learning be used to address an issue in your community?', time: '45 min', targets: ['T7'],
  steps: [
    { h: 'Meet Team Spark', body: `<p>Team Spark is four students: Kim, Isaac, Priya and Marcus. They want to use machine learning to help their school. For the next five lessons you will follow their steps. In your final project you will take the same steps for an issue <b>you</b> choose.</p>` },
    { h: 'Learn: the 5 Whys', body: `<p>Big problems hide behind small ones. The <b>5 Whys</b> strategy digs to the root cause: state a problem, ask “Why?”, then ask “Why?” about the answer, up to five times.</p>${A.note(39)}
      <div class="panel"><p><b>Team Spark’s problem:</b> Lots of new students never join a club.</p><ol><li>Why? They don’t know which club they would like.</li><li>Why? There are 20 clubs and the list only has names.</li><li>Why? Nobody has time to explain every club to every new student.</li><li>Why? Club advisors only meet new students at the fall fair.</li><li>Why? New students arrive all year, after the fair.</li></ol>
      <p><b>Issue statement:</b> Students who start school after the fall club fair do not know which clubs match their interests, so many never join one.</p><p><b>App idea:</b> a Club Recommender that suggests clubs based on a student’s interests.</p></div>
      <p>A strong <b>issue statement</b> names <b>who</b> is affected, <b>what</b> the problem is and <b>why</b> it matters. It does not name the solution.</p>${A.note(40)}` },
    { h: 'Practice: evaluate issue statements', body: '<div class="w1"></div>', mount: el => A.practice(A.$('.w1', el), [
      { q: '“We should make an app.”', o: ['Strong issue statement', 'Needs work'], a: 1, why: 'It names a solution, not a problem, and says nothing about who is affected.' },
      { q: '“Students who ride the late bus often miss after-school help because they don’t know which teachers are available, so their grades suffer.”', o: ['Strong issue statement', 'Needs work'], a: 0, why: 'Who, what and why are all there.' },
      { q: '“Litter is bad.”', o: ['Strong issue statement', 'Needs work'], a: 1, why: 'Too vague: who, where and why does it matter?' },
      { q: '“Families at our food pantry wait in long lines because volunteers can’t predict how many people will come each day, so food runs out.”', o: ['Strong issue statement', 'Needs work'], a: 0, why: '' }]) },
    { h: 'Your turn: brainstorm', body: `<p>Start your own final project thinking. Choose a problem in your school, neighborhood or a group you belong to.</p>
      ${ask('w0', 'Problem', { short: true })}${[1, 2, 3, 4, 5].map(i => ask('w' + i, `Why? (${i})`, { short: true })).join('')}
      ${ask('is', 'Your issue statement (who, what, why it matters)', { rows: 3 })}${ask('idea', 'An app idea that could use machine learning to help', { rows: 2 })}` }
  ],
  check: { targets: ['T7'], groups: [
    [mc(2, 'An <b>issue statement</b> should…', ['describe who is affected, what the problem is and why it matters', 'describe the app you will build', 'list your features', 'be one word'], 0, ''),
     mc(2, 'The <b>5 Whys</b> strategy helps you…', ['find the root cause of a problem', 'train a model faster', 'pick app colors', 'count survey responses'], 0, '')],
    [mc(3, 'Which is the strongest issue statement?', ['“Seventh graders who are new to our school don’t know which lunch tables welcome new students, so many eat alone during their first month.”', '“Lunch is a problem.”', '“We will make a lunch app.”', '“Some people eat lunch.”'], 0, ''),
     mc(3, 'Which is the strongest issue statement?', ['“Students at our school with part-time jobs miss homework help sessions because sessions are only right after school, so they fall behind.”', '“Homework is hard.”', '“Make a homework app.”', '“School is long.”'], 0, '')],
    [mc(3, 'Problem: “The school garden’s plants keep dying.” Which is the best first “Why?” answer?', ['“They don’t get watered on weekends.”', '“Plants are green.”', '“We need an app.”', '“Gardens are outside.”'], 0, 'Each why should dig into a cause.'),
     mc(3, 'Which issue is a good fit for a machine learning app?', ['Recommending which club fits a student based on survey answers', 'Turning on the lights', 'Adding two numbers', 'Showing today’s date'], 0, 'Machine learning fits when examples can reveal a pattern for predictions.')]
  ], l4: 'Write two different issue statements for the same community problem, each aimed at a different group of stakeholders. Explain how the app idea and the survey data you would need would change for each one.' } });

/* ---------- Lesson 17 ---------- */
const clubStart = { title: 'Club Finder Survey', intro: 'Help us build an app that recommends clubs to new students. It takes 1 minute.', responses: [],
  qs: [{ text: 'What is your favorite subject?', type: 'cat', choices: ['Math', 'Science', 'Art', 'PE', 'English'], min: 0, max: 10, col: 'favoriteSubject', label: false },
    { text: 'Which club do you enjoy most?', type: 'cat', choices: ['Robotics', 'Art', 'Soccer', 'Drama', 'Garden', 'Chess'], min: 0, max: 10, col: 'club', label: true }] };
L({ id: 'lesson-17', n: 17, slug: 'lesson-17-survey-planning', title: 'Survey Planning', ch: 2, q: 'How can I create a survey to gather data for a machine learning app?', time: '45 min', targets: ['T6'],
  steps: [
    { h: 'Learn: surveys make datasets', body: `<p>Team Spark needs data to train their Club Recommender. A <b>survey</b> becomes a <b>dataset</b>: each person’s <b>response</b> is a row, and each question is a column.</p>
      <ul class="steps"><li>One question is the <b>label</b>: the thing the app will predict (here, the club each person enjoys).</li><li>The other questions are <b>features</b>: clues that might predict the label.</li><li>Use <b>answer choices</b> or <b>number ranges</b>, never free typing. Typed answers come back as “yes”, “Yes”, “yep” and “y”, which a model treats as four different answers.</li><li>Ask questions that relate to the label. “Favorite color” probably does not predict a club.</li><li>Plan to survey a <b>representative</b> group: people like all your future users, not only your friends.</li></ul>${A.note(41, 42, 43, 44)}` },
    { h: 'Try it: finish Team Spark’s survey', body: `<p>Team Spark started their survey. Add at least 3 more feature questions that you think will predict which club a student enjoys. The survey check tells you when it is ready.</p><div class="w1"></div>
      ${ask('q1', 'Pick one of your questions. Why do you think it will help predict the club?')}${ask('q2', 'Who should take this survey so the data represents all new students?')}`,
      mount: el => A.survey(A.$('.w1', el), { key: 'club', start: clubStart }) },
    { h: 'Practice: good survey questions?', body: '<div class="w2"></div>', mount: el => A.practice(A.$('.w2', el), [
      { q: '“What do you like?” (type your answer)', o: ['Good for a model', 'Needs work'], a: 1, why: 'Free text gives too many different answers.' },
      { q: '“Do you like building things?” Yes / No', o: ['Good for a model', 'Needs work'], a: 0, why: 'Clear choices, and related to clubs like Robotics.' },
      { q: '“How many free afternoons do you have each week?” 0 to 5', o: ['Good for a model', 'Needs work'], a: 0, why: 'A clear number range.' },
      { q: '“What is your locker number?”', o: ['Good for a model', 'Needs work'], a: 1, why: 'It has nothing to do with which club someone enjoys.' }]) }
  ],
  check: { targets: ['T6'], groups: [
    [mc(2, 'In a survey dataset, each person’s response becomes…', ['a row', 'a column', 'the label', 'the accuracy'], 0, ''),
     mc(2, 'The survey question that becomes the <b>label</b> is…', ['the thing the app will predict', 'the first question', 'the longest question', 'the person’s name'], 0, '')],
    [mc(2, 'Which survey question has the best answer format for a model?', ['“Do you like performing for others?” Yes / No', '“Tell us about yourself.”', '“Anything else?”', '“Type your favorite things.”'], 0, ''),
     mc(2, 'Which is a <b>numerical</b> survey question?', ['“How many hours do you read each week?” 0 to 20', '“Favorite season?” spring / summer / fall / winter', '“Do you like dogs?” yes / no', '“Which club?”'], 0, '')],
    [mc(3, 'Team Spark surveys only the robotics team. What problem will their model have?', ['The data is not representative, so it will recommend Robotics too often', 'It will be perfect', 'It will have too many rows', 'There will be no label'], 0, ''),
     mc(3, 'Which new question would most likely help predict which club a student enjoys?', ['“Do you like working on a team?” Team / Solo', '“What is your shoe size?”', '“What month were you born?”', '“What is your locker number?”'], 0, '')],
    [mc(3, 'Why should survey answers use choices instead of typing?', ['Typed answers vary (“yes”, “Yes”, “y”) and the model treats each as different', 'Typing is not allowed online', 'Choices make the survey longer', 'Models cannot read letters'], 0, ''),
     mc(3, 'A survey has a label question but only one feature question. What should you do?', ['Add more feature questions that relate to the label', 'Remove the label', 'Make it longer with unrelated questions', 'Nothing'], 0, '')]
  ], l4: 'Design a complete survey (at least 5 feature questions and a label) for a different recommender app. For each question, explain why you expect it to predict the label, and describe how you would collect responses so the data represents all of your users.' } });

/* ---------- Lesson 18 ---------- */
L({ id: 'lesson-18', n: 18, slug: 'lesson-18-survey-data-in-the-model-lab', title: 'Survey Data in the Model Lab', ch: 2, q: 'How can I import data into the Model Lab to train a machine learning model?', time: '50 min', targets: ['T6'],
  steps: [
    { h: 'Kim’s survey', body: `<p>Kim used a survey with answer choices and collected 60 responses. Train a model that predicts <b>club</b>.</p><div class="w1"></div>${ask('k1', 'What accuracy did you get with Kim’s data, and which features did you use?', { short: true })}`,
      mount: el => A.lab(A.$('.w1', el), { dataset: 'kim', datasets: ['kim'], label: 'club', logKey: 'l18k', openData: true, save: false }) },
    { h: 'Isaac’s survey', body: `<p>Isaac let people type their own answers. Look at his data, then train a model with the same features you used for Kim’s.</p><div class="w2"></div>
      ${ask('i1', 'What accuracy did you get with Isaac’s data? List three problems you see in the data.')}`,
      mount: el => A.lab(A.$('.w2', el), { dataset: 'isaac', datasets: ['isaac'], label: 'club', logKey: 'l18i', openData: true, save: false }) },
    { h: 'Clean Isaac’s data', body: `<p>The Data Cleaner is below. Each box is one column of Isaac’s data, and each line in a box is one answer with how many people gave it. Work through this checklist:</p>
      <ol><li><b>Remove the junk row.</b> In the <b>favoriteSubject</b> box, press <b>Remove</b> next to <b>asdf</b>. That one row had junk in every column (lol, idk, ???, a “Pizza” club and 99 free days), so it all disappears.</li>
      <li><b>Same answer, different spellings.</b> In the <b>Possible problems</b> list at the top, press each <b>Change all to…</b> button (for example “Yes”, “YES” and “yes␣” all become “yes”).</li>
      <li><b>Fix what the list misses.</b> Type the right answer in the <b>change to…</b> box and press Enter: <b>Sceince</b> → Science in favoriteSubject, and <b>y</b> → yes and <b>n</b> → no wherever you see them in the likesOutside, likesPerforming and likesBuilding boxes.</li>
      <li><b>freeDays.</b> Change <b>two</b> to <b>2</b> and <b>three</b> to <b>3</b> if you see them. Press <b>Remove</b> next to <b>a lot</b> (we can’t tell what number it means). Then press <b>Make this a number column</b>.</li>
      <li><b>Blanks.</b> Press <b>Remove rows with blank answers</b>.</li>
      <li><b>Check for outliers.</b> An <b>outlier</b> is a value very different from the rest. Look at each box for any answer that seems impossible, and remove it.</li>
      <li><b>Save.</b> When the problems list is empty, press <b>Save cleaned dataset</b>. A Model Lab opens below the cleaner with your cleaned data. Train again with the same features you used before.</li></ol>${A.note(45, 46)}<div class="w3"></div><div class="w4"></div>
      ${ask('i2', 'What accuracy did you get after cleaning? What did you fix, and what would you tell Isaac to do differently next time?')}`,
      mount: el => { A.cleaner(A.$('.w3', el), { ds: 'isaac', onSave: () => labCleaned() }); const labCleaned = () => { const keys = S.datasets.filter(d => d.name.startsWith("Isaac")).map(d => 'u:' + d.id); A.$('.w4', el).innerHTML = ''; if (keys.length) A.lab(A.$('.w4', el), { dataset: keys[keys.length - 1], datasets: null, label: 'club', logKey: 'l18c', save: false }); }; labCleaned(); } },
    { h: 'Bring in data from a file', body: `<p>When you collect your own survey with Google Forms, open the responses in Google Sheets, choose <b>File, Download, Comma-separated values (.csv)</b>, and add the file in the Survey Builder’s Data tab. You can also collect responses right in the <a href="../survey.html">Survey Builder</a> by passing a device around.</p>` }
  ],
  check: { targets: ['T6'], groups: [
    [mc(2, '<b>Clean data</b> means…', ['data where the same answer is always written the same way and errors are fixed', 'data with more columns', 'data that was deleted', 'data with no label'], 0, ''),
     mc(2, 'A CSV file is…', ['a table saved as text, with commas between values', 'a picture', 'a model', 'a kind of app screen'], 0, '')],
    [mc(3, 'A column contains “yes”, “Yes”, “YES” and “y”. What should you do before training?', ['Change them all to one value, like “yes”', 'Leave them; the model will understand', 'Delete the column', 'Add more spellings'], 0, ''),
     mc(3, 'A number column freeDays contains 3, 2, “three” and “a lot”. What is the best fix?', ['Change “three” to 3 and remove or fix “a lot”, then make it a number column', 'Treat everything as text', 'Delete every row', 'Change the label'], 0, '')],
    [mc(3, 'Why did Isaac’s model have lower accuracy than Kim’s?', ['His messy answers split the same meaning into many different values', 'He had fewer columns', 'His label was wrong', 'Models dislike Isaac'], 0, ''),
     mc(3, 'One row says favoriteSubject “asdf” and club “Pizza”. What should you do?', ['Remove the row; it is junk data', 'Add a Pizza club', 'Use it to train', 'Make it the label'], 0, '')],
    [mc(3, 'Which survey design prevents most of Isaac’s problems?', ['Dropdown or multiple-choice answers and number boxes with a range', 'Longer text boxes', 'More questions', 'No label question'], 0, ''),
     mc(3, 'After cleaning, the club column has “Robotics” and “robotics”. Why does that matter?', ['The model would treat them as two different clubs', 'It does not matter', 'Capital letters are faster', 'It makes the data bigger'], 0, '')]
  ], l4: 'Write a short guide for Team Spark: “How to collect data that trains a good model.” Include at least four specific rules, and for each rule show an example from Isaac’s data of what goes wrong without it.' } });

/* ---------- Lesson 19 ---------- */
const DIAG = [['clubTiny', 'Too few responses'], ['clubLopsided', 'One-sided data: almost every response is the same club'], ['clubRandom', 'Questions that are not related to the label'], ['clubSame', 'Questions everyone answers the same way']];
L({ id: 'lesson-19', n: 19, slug: 'lesson-19-troubleshooting-models', title: 'Troubleshooting Models', ch: 2, q: 'What are strategies to make sure our data generates an accurate model?', time: '50 min', targets: ['T6', 'T4'],
  steps: [
    { h: 'Four broken surveys', body: `<p>Priya and Marcus each ran surveys too, and something went wrong with every one. For each dataset, look at the data, train a model, and diagnose the problem.</p><div class="w1"></div>`,
      mount: el => A.lab(A.$('.w1', el), { datasets: DIAG.map(d => d[0]), label: 'club', logKey: 'l19', openData: true, save: false }) },
    { h: 'Diagnose', body: `<div class="w2"></div>`, mount: el => {
      const opts = DIAG.map(d => d[1]);
      A.practice(A.$('.w2', el), DIAG.map((d, i) => ({ q: `<b>${A.data[d[0]].name}</b>: ${esc(A.data[d[0]].desc)} What is the main problem?`, o: opts, a: i, why: { 0: 'Only 9 rows. The test set is just 2 rows, so accuracy means almost nothing.', 1: 'The model can score well by always guessing Soccer, which is useless for everyone else.', 2: 'Favorite color and shoe size have no pattern with clubs.', 3: 'If everyone answers “yes”, the answer cannot tell people apart.' }[i] }))); } },
    { h: 'Fix it', body: `${ask('f1', 'Survey A: how should the team fix it?')}${ask('f2', 'Survey B: the accuracy looked fine. Why is the model still bad? How should they fix it?')}${ask('f3', 'Survey C: how should they fix it?')}${ask('f4', 'Survey D: how should they fix it?')}
      ${ask('f5', 'Write a limitations and warnings section for the Survey B model card.')}` }
  ],
  check: { targets: ['T6', 'T4'], groups: [
    [mc(2, 'A dataset with only 9 rows…', ['is too small for the model to learn reliable patterns', 'is perfect', 'always gives 100% accuracy', 'has no label'], 0, ''),
     mc(2, '<b>Representative</b> data…', ['includes people like all the users the app will serve', 'comes only from your friends', 'has one row', 'is always numerical'], 0, '')],
    [mc(3, '90% of survey responses say “Soccer”. The model is 88% accurate. What is wrong?', ['It may just predict Soccer for everyone, which is useless for non-soccer players', 'Nothing, 88% is great', 'The data has too many clubs', 'Soccer is the label'], 0, ''),
     mc(3, 'A model trained on “favorite color” and “birth month” to predict club is 17% accurate. What is the problem?', ['The features are not related to the label', 'There are too many rows', 'The label is numerical', 'The colors are misspelled'], 0, '')],
    [mc(3, 'Everyone answered “yes” to “Do you like having fun?” What does that mean for the model?', ['The question cannot help, because it does not tell people apart', 'It is the best feature', 'It should be the label', 'The model will be 100% accurate'], 0, ''),
     mc(3, 'The fix for one-sided data is to…', ['collect responses from all the groups the app will serve', 'delete the label', 'add unrelated questions', 'train on fewer rows'], 0, '')],
    [mc(3, 'Which model card warning best fits a model trained only at soccer practice?', ['“Most training data came from soccer players; recommendations for other students may be poor.”', '“This model is great.”', '“Use any time.”', '“No limitations.”'], 0, ''),
     mc(3, 'Which is the best way to check whether a model is useful, beyond accuracy?', ['Look at its predictions for different kinds of users and see if they make sense', 'Train it again', 'Make the app prettier', 'Count the columns'], 0, '')]
  ], l4: 'Choose one broken survey. Write a complete plan to collect a new dataset that fixes it: the questions (with answer choices), how many responses you need and from whom, and how you will check the data before training. Explain why your plan fixes the problem.' } });

/* ---------- Lesson 20 ---------- */
L({ id: 'lesson-20', n: 20, slug: 'lesson-20-creating-an-app', title: 'Creating an App', ch: 2, q: 'How can I create a friendly, easy-to-use machine learning app?', time: '50 min', targets: ['T5'],
  steps: [
    { h: 'Train and save the Club Recommender', body: `<p>Train a model on Kim’s survey (or your cleaned version of Isaac’s) and save it as <b>Club Recommender</b> with a complete model card.</p><div class="w1"></div>`,
      mount: el => A.lab(A.$('.w1', el), { dataset: 'kim', datasets: null, label: 'club', goal: 80, logKey: 'l20', name: 'Club Recommender', card: { desc: 'Recommends a club based on a student’s interests.', use: 'Help new students find a club they might enjoy.', warn: 'Based on 60 students at one school. Visit a club before deciding!' } }) },
    { h: 'Build it', body: `<div class="w2"></div>`, mount: el => A.builder(A.$('.w2', el), { lessonApp: 'l20', models: m => m.label === 'club', needModel: 'Save your Club Recommender above first.', open: 'welcome', tasks: [
      { t: 'Welcome screen with a title, a message for new students and a Start button.', ok: a => a.welcome.on && a.welcome.text.trim().length > 10 },
      { t: 'Clear, friendly questions for every feature.', ok: (a, m) => m.feats.every(f => a.q[f.name] && a.q[f.name] !== f.name) },
      { t: 'At least one if-statement with club-specific advice (like when or where the club meets).', ok: a => a.rules.some(r => r.text.trim()) },
      { t: 'Model card information shown to users.', ok: a => a.card.use || a.card.warn || a.card.acc },
      { t: 'A theme that fits your school.', ok: a => a.theme.bg !== '#ffffff' || a.theme.accent !== '#0b7a5a' }] }) },
    { h: 'Review your app', body: `<p>Have a classmate use your app without help (or use the share code so they can open it on their own device on the <a href="../run.html">Open a shared app</a> page). Watch where they hesitate.</p>${A.note(47)}
      ${ask('v1', 'What did your tester do or say? Where did they get confused?')}${ask('v2', 'What did you change because of their feedback?')}` }
  ],
  check: { targets: ['T5'], groups: [
    [mc(2, 'A <b>welcome screen</b> should…', ['explain what the app does and how to start', 'show the training data', 'list every feature name', 'show the model’s code'], 0, ''),
     mc(2, '<b>User experience</b> means…', ['how easy and pleasant the app is for the person using it', 'how many rows the data has', 'the model’s accuracy only', 'the programmer’s experience'], 0, '')],
    [mc(3, 'A tester keeps asking, “What does freeDays mean?” What is the best fix?', ['Rewrite it as “How many afternoons a week are you free?” with help text “0 to 5”', 'Remove the result screen', 'Make the text bigger', 'Tell them to guess'], 0, ''),
     mc(3, 'Your app recommends “Garden” with no other information. Which if-statement improves it most?', ['If result is Garden, show “Garden club meets Tuesdays in Room 104. Wear old shoes!”', 'If result is Garden, change the font', 'If result is Garden, restart the app', 'Never show Garden'], 0, '')],
    [mc(3, 'Why test an app with someone who did not build it?', ['They will find confusing parts you cannot see because you already know how it works', 'To raise the accuracy', 'Testing is not needed', 'So they can copy it'], 0, ''),
     mc(3, 'Which result screen is best for new students?', ['“You might enjoy: Robotics. Meets Mon and Wed in the lab. Visit once before you join!”', '“Robotics”', '“label: Robotics”', '“Result”'], 0, '')]
  ], l4: 'Run a usability test with two people who are not in this class. Record what each did, where they got stuck, and quotes of what they said. Describe the changes you made and argue, with evidence from the tests, which change improved the user experience the most.' } });

/* ---------- Lesson 21 ---------- */
L({ id: 'lesson-21', n: 21, slug: 'lesson-21-project-design-an-ai-app', title: 'Project: Design an AI App', ch: 2, kind: 'Project', q: 'How can I create an AI app that solves a problem in my community?', time: '5 to 7 days', targets: ['T8'],
  steps: [
    { h: 'Overview', body: `<p>Now it is your turn to do everything Team Spark did, for an issue you care about. Work through the steps in order. Everything saves on this computer. The rubric is at the bottom.</p>` },
    { h: 'Step 1: define the issue', body: `${ask('p0', 'Problem', { short: true })}${[1, 2, 3, 4, 5].map(i => ask('p' + i, `Why? (${i})`, { short: true })).join('')}${ask('is', 'Issue statement (who, what, why it matters)', { rows: 3 })}` },
    { h: 'Step 2: brainstorm app ideas', body: `${ask('b1', 'An app that makes a decision', { short: true })}${ask('b2', 'An app that makes a recommendation', { short: true })}${ask('b3', 'An app that makes a prediction', { short: true })}${ask('b4', 'The idea you chose and why', { rows: 2 })}` },
    { h: 'Step 3: plan data collection', body: `${ask('d1', 'Who are the ideal users of your app? Who will benefit?')}${ask('d2', 'Three traits of your users that should be represented in the data')}${ask('d3', 'Steps you will take so all intended users can take the survey')}` },
    { h: 'Step 4: create your survey', body: `<p>Build your survey. Don’t forget the label question! Then collect responses here, or build the same questions in Google Forms and import the CSV in the Data tab.</p><div class="w1"></div>`,
      mount: el => A.survey(A.$('.w1', el), { key: 'final', start: { title: 'My AI App Survey', intro: '', qs: [], responses: [] } }) },
    { h: 'Step 5: data reflection', body: `${ask('r1', 'How many responses did you get?', { short: true })}${ask('r2', 'What did you do so a variety of users could take the survey?')}${ask('r3', 'Looking at your data, do you notice any trends already?')}
      <p>Clean your data if needed. Choose your survey dataset (it is listed with “(mine)”).</p><div class="w2"></div>`,
      mount: el => { const box = A.$('.w2', el); const mine = S.datasets.map(d => 'u:' + d.id); if (!mine.length) { box.innerHTML = '<p class="small">Send your survey responses to the Model Lab from the Data tab above, then reload this page to clean them here.</p>'; return; }
        box.innerHTML = `<label class="field inline">Dataset to clean <select class="pickd">${mine.map(k => `<option value="${k}">${esc(A.getDS(k).name)}</option>`).join('')}</select></label><div class="cl"></div>`;
        const go = () => A.cleaner(A.$('.cl', box), { ds: A.$('.pickd', box).value }); A.$('.pickd', box).onchange = go; go(); } },
    { h: 'Step 6: train your model and write its model card', body: `<p>Use your survey data (or a provided dataset if you could not collect enough). Save the model with a model card that is specific to your data.</p><div class="w3"></div>
      ${ask('m1', 'Which features did you use? Were there any you did not use, and why?')}${ask('m2', 'What is your model’s accuracy?', { short: true })}`,
      mount: el => A.lab(A.$('.w3', el), { datasets: null, logKey: 'l21', openData: true, dataset: S.datasets.length ? 'u:' + S.datasets[S.datasets.length - 1].id : 'penguins' }) },
    { h: 'Step 7: develop your app', body: `<div class="w4"></div>`, mount: el => A.builder(A.$('.w4', el), { lessonApp: 'lesson-21', tasks: [
      { t: 'A design theme.', ok: a => a.theme.bg !== '#ffffff' || a.theme.accent !== '#0b7a5a' || a.theme.font !== 'Clean' },
      { t: 'A welcome screen.', ok: a => a.welcome.on && a.welcome.text.trim() },
      { t: 'Descriptive questions for every feature.', ok: (a, m) => m.feats.every(f => a.q[f.name] && a.q[f.name] !== f.name) },
      { t: 'Model card information in the app.', ok: a => a.card.acc || a.card.use || a.card.warn },
      { t: 'Optional: if-statements and extra screens.', ok: a => a.rules.length || a.screens.filter(s => s.length).length > 1 }] }) },
    { h: 'Step 8: peer test', body: `<p>Before you test with real users, have a classmate test your app <b>without your help</b>.</p>
      <ol><li>In the App Builder above, press <b>Copy share code</b> and send it to your partner. They paste it on the <a href="../run.html" target="_blank" rel="noopener">Run an app</a> page. (Or let them use your screen.)</li>
      <li>Ask your partner to use the app <b>at least 3 times</b> with different answers. Don’t explain anything. Just watch.</li>
      <li>Write down what happened below. Then fix one thing in your app based on what you saw.</li></ol>
      ${ask('pp1', 'Who tested your app?', { short: true })}
      ${ask('pp2', 'What answers did your partner try, and what results did the app give? Did the results make sense to them?')}
      ${ask('pp3', 'Where did your partner get stuck, confused or surprised? Quote what they said if you can.')}
      ${ask('pp4', 'What one suggestion did your partner give you?')}` },
    { h: 'Step 9: test with users and reflect', body: `<p>Now test your app with at least one intended user, ideally someone outside class.</p>
      ${ask('pr', 'Reflect on the peer test: what did you learn from watching a classmate use your app, and what did you change (or would you change) because of it?')}
      ${ask('t1', 'Tester 1: what the app recommended, whether they agreed, and their comments')}${ask('t2', 'Tester 2 (optional): what the app recommended, whether they agreed, and their comments')}
      ${ask('t3', 'With more time, how would you improve the way you collected data?')}${ask('t4', 'With more time, how would you improve the accuracy or results?')}${ask('t5', 'With more time, how would you make the app more user-friendly?')}` },
    { h: 'Rubric and submission', body: `<div class="w5"></div>`, mount: el => A.rubricUI(A.$('.w5', el), 'lesson-21') }
  ], teacherDemo: 'Let her try it with a few different answers. She will check that it uses your model, has a model card and works from start to finish.' });
}
