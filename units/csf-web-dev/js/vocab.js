/* Unit vocabulary. Each word has the same number here, on the lesson page and in doodle-notes.pdf.
   A.note(3, 4) draws the "write it in your notes" box for words 3 and 4. */
{
const A = window.A = window.A || {};
// [word, definition students copy, page of doodle-notes.pdf]
A.vocab = [null,
  ['User', 'A person who uses a website, app or product.', 1],
  ['Problem solving process', 'Four steps for solving problems: Define, Prepare, Try, Reflect.', 1],
  ['HTML', 'The language that gives a web page its content and structure.', 1],
  ['Tag', 'A label in angle brackets that tells the browser what something is.', 1],
  ['Element', 'An opening tag, its closing tag and everything between them.', 1],
  ['Structure', 'How the parts of a page are organized, like headings, paragraphs and lists.', 2],
  ['Heading', 'A title for part of a page. h1 is the biggest and h6 is the smallest.', 2],
  ['List', 'Items in a group. ul makes bullets and ol makes numbers.', 2],
  ['Comment', 'A note for people reading the code. The browser ignores it.', 2],
  ['Bug', 'A mistake in a program that makes it act in a way you did not want.', 2],
  ['Debugging', 'Finding and fixing bugs, one change at a time.', 3],
  ['Digital footprint', 'All the information about you that is online, from you or from others.', 3],
  ['Personally identifiable information (PII)', 'Information that can show who you are or where to find you.', 3],
  ['CSS', 'The language that controls how a web page looks.', 3],
  ['Rule set', 'One CSS rule: a selector, then properties and values inside { }.', 3],
  ['Selector', 'The part of a rule that says which elements to style.', 4],
  ['Property', 'The thing you want to change, like color or font-size.', 4],
  ['Value', 'What you want to change the property to, like red or 20px.', 4],
  ['Copyright', 'A law that gives creators control over how their work is used.', 4],
  ['Creative Commons', 'Licenses creators choose to let others use their work under set rules.', 4],
  ['Public domain', 'Work that anyone can use for anything, with no permission needed.', 5],
  ['Attribution', 'Giving credit to the person who made something.', 5],
  ['Attribute', 'Extra information inside an opening tag, like src or href.', 5],
  ['Alt text', 'Words that describe a picture for people who cannot see it.', 5],
  ['Source (src)', 'The attribute that tells the browser which picture file to show.', 5],
  ['Box model', 'Every element is a box: content, padding, border and margin.', 6],
  ['Margin', 'Empty space outside the border. It pushes other elements away.', 6],
  ['Border', 'The line around an element.', 6],
  ['Padding', 'Empty space between the content and the border.', 6],
  ['Class', 'A name you give to elements so one CSS rule can style them all.', 6],
  ['Div', 'A plain container that groups elements together.', 7],
  ['Flexbox', 'A CSS tool that arranges items in a row or a column.', 7],
  ['Flex container', 'The parent element that has display: flex.', 7],
  ['Flex item', 'An element directly inside a flex container.', 7],
  ['Wrap', 'When items that do not fit move to a new line.', 7],
  ['Norms', 'Rules a team agrees on for how they will work together.', 8],
  ['Credible source', 'A source you have good reasons to trust.', 8],
  ['Bias', 'Leaning toward one side in a way that is not fair or complete.', 8],
  ['Hyperlink', 'Text or a picture you click to go to another page.', 8],
  ['index.html', 'The home page. Browsers open this file first.', 8],
  ['Navigation bar', 'A group of links that is the same on every page of a site.', 9],
  ['Pseudo-class', 'Added to a selector to style a state or position, like :hover.', 9],
  ['Site map', 'A diagram of all the pages in a website and how they connect.', 9],
  ['Wireframe', 'A simple sketch of where everything goes on a page.', 9],
  ['Iteration', 'Making something better again and again, using feedback.', 9],
  ['Content', 'The words, pictures and video on a web page.', 10],
  ['Prototype', 'A quick early version you make to test an idea.', 10],
  ['Media query', 'CSS rules that work only at certain screen sizes, such as on a phone.', 10],
  ['Search engine', 'A program that finds web pages that match your words.', 10],
  ['Relevant', 'Closely connected to your topic or question.', 10],
  ['Cookie', 'A small file that saves an ID in your browser, so a site knows you came back.', 11],
  ['Data breach', 'When people get private data they are not allowed to have.', 11],
  ['Version control', 'Saving dated versions of your work, with notes on what changed and why.', 11],
  ['Semantic tag', 'A tag whose name says what the part is for, like header, main or footer.', 11]
];
A.pencil = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 20 L5.2 15.2 L16.2 4.2 Q17.4 3 18.6 4.2 L19.8 5.4 Q21 6.6 19.8 7.8 L8.8 18.8 Z M14 6.4 L17.6 10 M5.2 15.2 L8.8 18.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
// Points to a doodle-notes page that is a chart, with no numbered words.
A.notePage = (p, text) => `<aside class="notes" aria-label="Write in your doodle notes"><p class="notes-h">${text} in your <a href="${document.body.dataset.root || './'}doodle-notes.pdf#page=${p}" target="_blank" rel="noopener">doodle notes, page ${p}</a></p></aside>`;
A.note = (...ns) => {
  const root = document.body.dataset.root || './', pgs = [...new Set(ns.map(n => A.vocab[n][2]))];
  return `<aside class="notes" aria-label="Write in your doodle notes"><p class="notes-h">Write ${ns.length > 1 ? 'these definitions' : 'this definition'} in your <a href="${root}doodle-notes.pdf#page=${pgs[0]}" target="_blank" rel="noopener">doodle notes, page ${pgs.join(' and ')}</a></p>
    <dl>${ns.map(n => `<div><dt><span class="pen">${A.pencil}${n}</span>${A.vocab[n][0]}</dt><dd>${A.vocab[n][1]}</dd></div>`).join('')}</dl></aside>`;
};
}
