/* Unit vocabulary. Each word has the same number here, on the lesson page and in doodle-notes.pdf.
   A.note(3, 4) draws the "write it in your notes" box for words 3 and 4. */
{
const A = window.A = window.A || {};
// [word, definition students copy, page of doodle-notes.pdf]
A.vocab = [null,
  ['Artificial intelligence (AI)', 'A computer program that does something we think of as needing human intelligence.', 1],
  ['Machine learning', 'A kind of AI where the computer learns patterns from examples.', 1],
  ['Training data', 'The examples the computer learns from.', 1],
  ['Label', 'The answer attached to each example. It is what the model predicts.', 1],
  ['Feature', 'A detail the computer can measure and use as a clue.', 1],
  ['Model', 'What the computer builds from the training data. It makes predictions.', 1],
  ['Prediction', 'The model’s best guess about something new.', 1],
  ['Supervised learning', 'The model learns from data that has labels (the right answers).', 2],
  ['Unsupervised learning', 'The model finds groups or patterns in data that has no labels.', 2],
  ['Stakeholder', 'Anyone affected by a technology, not just the people who use it.', 2],
  ['Trend', 'A pattern that shows up again and again in data.', 3],
  ['Hot spot', 'A cell in a data table with a large cluster of answers.', 3],
  ['Classification', 'Sorting things into groups or categories.', 3],
  ['Boundary', 'A line on a graph that separates one group from another.', 3],
  ['Nearest neighbors', 'Finding the most similar known examples and letting them vote.', 3],
  ['Dataset', 'A table of examples. A model can learn from it.', 4],
  ['Testing data', 'Rows kept secret during training, used to check the model.', 4],
  ['Accuracy', 'The percent of test rows the model predicted correctly.', 4],
  ['Import', 'To bring a saved model into an app.', 4],
  ['Event', 'Something that happens in an app, like a click, that makes code run.', 4],
  ['User interface', 'The parts of an app people see and use, like buttons and questions.', 4],
  ['Bias', 'When a model treats some groups unfairly, often because of its data.', 5],
  ['Model card', 'A summary of a model’s data, uses, accuracy and limits.', 5],
  ['Intended use', 'What the model should be used for.', 5],
  ['Limitations and warnings', 'Who or what the model may not work for.', 5],
  ['Numerical data', 'Data that can be any number in a range.', 5],
  ['Categorical data', 'Data that can be separated into named groups.', 5],
  ['Similarity', 'How closely two examples match.', 6],
  ['Average', 'Add the numbers, then divide by how many there are.', 6],
  ['Tolerance', 'How close a number prediction must be to count as correct.', 6],
  ['Scatter plot', 'A graph where each dot is one row of data.', 6],
  ['Screen', 'One page of an app. A button can move you to the next one.', 6],
  ['If-statement', 'Code that runs only when a condition is true.', 6],
  ['Ethics', 'Principles about what is right and fair.', 7],
  ['Fairness', 'The AI works equally well for all groups of people.', 7],
  ['Privacy', 'Controlling what personal data is collected and how it is used.', 7],
  ['Transparency', 'People can understand how the AI works and makes decisions.', 7],
  ['Accountability', 'Someone is responsible when an AI system causes harm.', 7],
  ['5 Whys', 'Asking “Why?” up to five times to find the root cause of a problem.', 8],
  ['Issue statement', 'Tells who is affected, what the problem is and why it matters.', 8],
  ['Survey', 'A set of questions you ask people to collect data.', 8],
  ['Response (row)', 'One person’s answers. Each response is a row in the dataset.', 8],
  ['Column', 'All the answers to one question in the dataset.', 8],
  ['Representative data', 'Data that includes people like all of the app’s future users.', 8],
  ['Clean data', 'Data with errors fixed and the same answer always written the same way.', 9],
  ['Outlier', 'A value that is very different from all the others.', 9],
  ['User experience', 'How easy and pleasant an app is for the person using it.', 9]
];
A.pencil = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 20 L5.2 15.2 L16.2 4.2 Q17.4 3 18.6 4.2 L19.8 5.4 Q21 6.6 19.8 7.8 L8.8 18.8 Z M14 6.4 L17.6 10 M5.2 15.2 L8.8 18.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
A.note = (...ns) => {
  const root = document.body.dataset.root || './', pg = A.vocab[ns[0]][2];
  return `<aside class="notes" aria-label="Write in your doodle notes"><p class="notes-h">Write ${ns.length > 1 ? 'these definitions' : 'this definition'} in your <a href="${root}doodle-notes.pdf#page=${pg}" target="_blank" rel="noopener">doodle notes, page ${pg}</a></p>
    <dl>${ns.map(n => `<div><dt><span class="pen">${A.pencil}${n}</span>${A.vocab[n][0]}</dt><dd>${A.vocab[n][1]}</dd></div>`).join('')}</dl></aside>`;
};
}
