/*
 * THE FINISHED PAGES, READ AS A TEACHER HOLDS THEM.
 *
 * worksheetPageFlow.test.mjs lays out made-up blocks. Here the product's own
 * drawing lays out its own pages, each piece given a plain height (`heightOf`),
 * and the pages are read: what a walk over the paper saw and no test did.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { buildAssignmentWorksheetModel, PRINT_OUTPUT_MODES } from '../../src/platform/resources/assignmentWorksheetPdfModel.js';
import { typedRoots, withDrawnRoots } from '../../src/platform/resources/answerLineWords.js';
import { answerKeyLines } from '../../src/platform/resources/assignmentAnswerKeyLines.js';
import { everyQuestionIn } from './helpers/builtInWorksheetQuestions.mjs';
import { openPrinter } from './helpers/printedPages.mjs';

const everyQuestion = everyQuestionIn(...['../../teacher-import-jsons', '../fixtures/lessons'].map((folder) => fileURLToPath(new URL(folder, import.meta.url)))).filter(({ where }) => where.endsWith('viewer-one'));
const PAGE = 1056;
let printer;
// As the site's stylesheet draws it.
let footHeight = 33;
const undo = [];

const isElement = (node) => node.nodeType === 1;
const px = (value) => (/^\d+(\.\d+)?px$/.test(value ?? '') ? parseFloat(value) : null);
const drawnEms = (html) => {
  const struts = [...html.matchAll(/ML__strut(?:--bottom)?" style="height:([\d.]+)em/g)].map(([, height]) => Number(height));
  assert.ok(struts.length, `MathLive no longer states how high it draws: ${html.slice(0, 120)}`);
  return Math.max(...struts);
};
const heightOf = (node) => {
  if (!isElement(node)) return node.nodeValue?.trim() ? 20 : 0;
  if (node.dataset.worksheetFooter) return footHeight;
  // With no line height a formula is as high as MathLive draws it, which its markup states in ems of the type size.
  if (node.html && node.style.lineHeight === '0') return drawnEms(node.html) * parseFloat(node.style.fontSize);
  if (node.localName === 'svg') return Number(node.getAttribute('height'));
  if (px(node.style.height)) return px(node.style.height);
  const kids = node.childNodes.filter((kid) => !(isElement(kid) && kid.style.float === 'left'));
  const floats = node.childNodes.filter((kid) => isElement(kid) && kid.style.float === 'left').map(heightOf);
  const heights = kids.map(heightOf);
  const across = Number(/repeat\((\d+), minmax/.exec(node.style.gridTemplateColumns ?? '')?.[1] ?? 1);
  let sum = 0;
  if (node.style.display === 'flex' && node.style.flexDirection !== 'column') sum = Math.max(0, ...heights);
  else for (let at = 0; at < heights.length; at += across) sum += Math.max(...heights.slice(at, at + across));
  if (/^360px /.test(node.style.gridTemplateColumns ?? '')) sum = Math.max(heights[0], sum - heights[0]);
  if (node.localName === 'tr') sum = Math.max(0, ...heights);
  return Math.max(sum, node.html ? 20 : 0, ...floats) + (px(node.style.marginTop) ?? 0);
};

before(async () => {
  printer = await openPrinter();
  const element = Object.getPrototypeOf(document.createElement('div'));
  const give = (name, how) => { const old = Object.getOwnPropertyDescriptor(element, name); undo.push(() => (old ? Object.defineProperty(element, name, old) : delete element[name])); Object.defineProperty(element, name, { configurable: true, ...how }); };
  give('getBoundingClientRect', { value() { const height = heightOf(this); return { top: 0, left: 0, right: 0, width: 0, height, bottom: 50 + height }; } });
  give('offsetHeight', { get() { return heightOf(this); } });
  // The stand-in page finds by tag name alone; the drawing also finds by "[data-…]".
  const byTag = element.querySelectorAll;
  give('querySelectorAll', { value(selector) {
    const [, name] = /^\[data-([\w-]+)\]$/.exec(selector) ?? [];
    if (!name) return byTag.call(this, selector);
    const key = name.replace(/-(\w)/g, (_, letter) => letter.toUpperCase());
    return all(this).filter((node) => node.dataset[key] !== undefined);
  } });
  give('lastElementChild', { get() { return this.children.at(-1) ?? null; } });
  give('cloneNode', { value(deep) {
    const copy = this.ownerDocument.createElementNS(this.namespaceURI, this.localName);
    Object.assign(copy.style, this.style);
    Object.assign(copy.dataset, this.dataset);
    this.attributes.forEach(({ name, value }) => copy.setAttribute(name, value));
    if (this.html) copy.innerHTML = this.html;
    if (deep) this.childNodes.forEach((child) => copy.appendChild(isElement(child) ? child.cloneNode(true) : this.ownerDocument.createTextNode(child.nodeValue)));
    return copy;
  } });
});
after(async () => { undo.reverse().forEach((put) => put()); await printer?.close(); });

const all = (node, found = []) => { node.childNodes.filter(isElement).forEach((child) => { found.push(child); all(child, found); }); return found; };
const cardsOf = (page) => all(page).filter(({ dataset }) => dataset.worksheetCard);
const words = (node) => (isElement(node) ? `${(node.html ?? '').replace(/<[^>]*>/g, '')}${node.childNodes.map(words).join('')}` : node.nodeValue ?? '');
const isPlot = (node) => node.localName === 'svg' && node.getAttribute('role') === 'img';
const modelOf = (questions, outputMode = PRINT_OUTPUT_MODES.STUDENT) => buildAssignmentWorksheetModel({
  assignment: { title: 'Made up' }, outputMode, answerLinesFor: answerKeyLines, entries: questions.map((question, sourceIndex) => ({ question, sourceIndex, sectionRole: 'practice', sectionLabel: 'Practice' })),
});
// Each lesson's three sheets, as the app makes them.
const everySheet = async () => {
  const lessons = Map.groupBy(everyQuestion, ({ where }) => where.replace(/ question .*/, ''));
  const sheets = [];
  for (const [lesson, questions] of lessons) {
    for (const outputMode of Object.values(PRINT_OUTPUT_MODES)) sheets.push({ name: `${lesson} ${outputMode}`, model: await modelOf(questions.map(({ question }) => question), outputMode) });
  }
  assert.ok(sheets.length >= 171, `${sheets.length} sheets`);
  return sheets;
};
const plain = (text) => String(text).replace(/[^A-Za-z]/g, '');
// Parts that ask about one graph, given above them or as the question's first part. A table to fill in takes the whole width, so there the graph stays above.
const isAbout = ({ parts = [], visuals = [] }) => parts.length > 1 && !parts.some(({ table }) => table) && (visuals.length === 1 ? visuals[0].kind === 'graph' : !visuals.length && Boolean(parts[0].graph && parts[0].told && !parts[0].label));
const print = async (model) => { const { nodes } = await printer.print(model); const pages = nodes.filter(({ style, parentNode }) => style?.minHeight === `${PAGE}px` && parentNode); return pages.length ? pages : nodes.filter(({ style }) => style?.minHeight === `${PAGE}px`); };
const one = (model, question) => ({ ...model, sections: [{ label: 'Practice', questions: [question] }] });
// The frame of the room for the work, whatever is drawn in it.
const isEmptyBox = (node) => node.style.border === '1px solid #c7cdd4' && node.style.borderRadius === '8px' && !words(node).trim();

test('a question\'s parts are never on a page without the graph they ask about', async () => {
  const model = await modelOf(everyQuestion.map(({ question }) => question));
  const about = model.sections.flatMap(({ questions }) => questions).filter(isAbout);
  assert.ok(about.length >= 50, `${about.length} questions ask about one graph`);
  // More parts than the built-in lessons have, so that every one of them needs a second page.
  let further = 0;
  for (const question of about) {
    const asked = question.parts.filter(({ graph }) => !graph);
    const long = { ...question, parts: [...question.parts, ...Array.from({ length: 30 }, () => asked[0])] };
    for (const sheet of [question, long]) {
      const pages = await print(one(model, sheet));
      pages.forEach((page) => cardsOf(page).filter((card) => !card.children.slice(1).every(isEmptyBox)).forEach((card) => assert.equal(all(card).filter(isPlot).length, 1, `question ${question.number}: ${words(card).slice(0, 80)}`)));
      if (sheet === long) { assert.ok(pages.length > 1); further += pages.length - 1; }
    }
    const lines = (sheet) => sheet.flatMap((page) => all(page)).filter(({ style }) => style.borderBottom === '1.5px solid #5f6368').length;
    assert.equal(lines(await print(one(model, long))), long.parts.filter((part) => part.label && !part.choices?.length && !part.told).length, 'every part once');
  }
  assert.ok(further >= 50);
});

test('small tables, matrices and a row of graphs come again with the parts, and what a student fills in never does', async () => {
  const text = (value) => ({ text: value });
  const parts = Array.from({ length: 40 }, (_, index) => ({ mark: `${index + 1}.`, label: text(`Part ${index + 1}`) }));
  const table = (cell) => ({ kind: 'table', table: { columns: [{ key: 'x', label: 'x' }, { key: 'y', label: 'y' }], rows: [{ x: '1', y: '2' }, { x: '3', y: cell }] } });
  const graphs = (count) => ({ kind: 'graphChoices', graphs: Array.from({ length: count }, (_, index) => ({ label: `Graph ${index + 1}`, graph: { functions: [] } })) });
  const model = await modelOf([]);
  const times = async (visual, seen) => {
    const pages = await print({ ...model, sections: [{ label: 'Practice', questions: [{ number: 1, type: 'multiAnswer', prompt: 'About it.', visuals: [visual], parts }] }] });
    assert.ok(pages.length > 1);
    return pages.filter((page) => all(page).some(seen)).length === pages.length;
  };
  const isTable = ({ localName }) => localName === 'table';
  assert.equal(await times(table('4'), isTable), true);
  assert.equal(await times(table(''), isTable), false, 'a table to fill in');
  const matrices = (await modelOf(everyQuestion.filter(({ question }) => question.type === 'matrixLab').map(({ question }) => question))).sections[0].questions.flatMap(({ visuals }) => visuals).find(({ kind }) => kind === 'matrices');
  assert.equal(await times(matrices, isTable), true);
  assert.equal(await times(graphs(3), isPlot), true);
  assert.equal(await times(graphs(4), isPlot), false, 'two rows of graphs would fill every page');
  assert.equal(await times({ kind: 'blankGraph', bounds: {} }, isPlot), false, 'a plane to draw on');
});

test('the graph stays when it is the first part, when there are tiles to choose from, and with a teacher\'s answer', async () => {
  const graph = { functions: [], xMin: -5, xMax: 5, yMin: -5, yMax: 5 };
  const parts = Array.from({ length: 40 }, (_, index) => ({ mark: `${index + 1}.`, label: { text: `Part ${index + 1}` } }));
  const model = await modelOf([]);
  const pagesOf = (question, outputMode = PRINT_OUTPUT_MODES.STUDENT) => print({ ...model, outputMode, sections: [{ label: 'Practice', questions: [{ number: 1, type: 'functionGraph', prompt: 'Read the graph.', ...question }] }] });
  for (const pages of [
    await pagesOf({ parts: [{ graph, told: true }, ...parts] }),
    await pagesOf({ visuals: [{ kind: 'graph', graph }], parts: [{ tiles: [{ text: 'hours' }, { text: 'miles' }] }, ...parts] }),
    await pagesOf({ visuals: [{ kind: 'graph', graph }], parts: parts.slice(0, 20), answerLines: Array.from({ length: 40 }, (_, index) => `Answer ${index + 1}`) }, PRINT_OUTPUT_MODES.TEACHER),
  ]) {
    assert.ok(pages.length > 1, `${pages.length} pages`);
    pages.forEach((page, index) => assert.ok(cardsOf(page).every((card) => all(card).some(isPlot) || card.children.slice(1).every(isEmptyBox)), `page ${index + 1}`));
  }
});

test('on all 171 sheets every page that holds a piece of such a question holds its graph, and says how the question begins', async () => {
  let further = 0;
  for (const { name, model } of await everySheet()) {
    const questions = model.sections.flatMap((section) => section.questions);
    let at = -1;
    for (const page of await print(model)) {
      for (const card of cardsOf(page)) {
        const again = /continued/.test(words(card.children[0]));
        if (!again) at += 1;
        else {
          further += 1;
          const begins = plain(questions[at].prompt.split('$')[0]).slice(0, 12);
          assert.ok(plain(words(card.children[0])).includes(begins), `${name}, question ${questions[at].number}: ${words(card.children[0])}`);
        }
        const only = card.children.slice(1).every(isEmptyBox);
        if (isAbout(questions[at]) && model.outputMode !== PRINT_OUTPUT_MODES.ANSWER_KEY && !only) assert.equal(all(card).filter(isPlot).length, 1, `${name}, question ${questions[at].number}: ${words(card).slice(0, 80)}`);
      }
    }
    assert.equal(at + 1, questions.length, name);
  }
  assert.ok(further > 50, `${further} further pages`);
});

// What a picture or a table looks like, whatever it is called.
const drawing = (node) => [node, ...all(node)].map((one) => `${one.localName} ${one.attributes.map(({ name, value }) => (/^data-/.test(name) ? '' : `${name}=${value}`)).join(' ')} ${one.html ?? ''}`).join('\n') + words(node);

test('a long question with two graphs, or a table over many pages, says where each of them is on every page without it', async () => {
  const model = await modelOf([]);
  const graph = (top) => ({ functions: [], xMin: -5, xMax: 5, yMin: -5, yMax: top });
  const parts = (from, count) => Array.from({ length: count }, (_, index) => ({ mark: `${from + index}.`, label: { text: `Part ${from + index}` }, choices: ['A', 'B', 'C', 'D'].map((label) => ({ label, text: `A choice of its own that takes the whole of a line, letter ${label}` })) }));
  const read = async (question) => (await print({ ...model, sections: [{ label: 'Practice', questions: [{ number: 1, type: 'multiAnswer', prompt: 'About it.', ...question }] }] }))
    .map((page) => { const [card] = cardsOf(page); return { plots: all(card).filter(isPlot).length, rows: all(card).filter(({ localName }) => localName === 'tr').length, says: /Its .*?\d\./.exec(words(card.children[0]))?.[0] ?? '' }; });

  // Its own graph above, and a second to draw on in the middle of its parts.
  const two = await read({ visuals: [{ kind: 'graph', graph: graph(5) }], parts: [...parts(1, 12), { mark: '13.', label: { text: 'Draw it' }, graph: graph(9), told: true }, ...parts(14, 12)] });
  const second = two.findIndex(({ plots }, index) => index && plots) + 1;
  assert.ok(second > 2 && two.length > second, `${two.length} pages, the second graph on ${second}`);
  two.forEach(({ says }, index) => assert.equal(says, index === 0 ? '' : index < second ? 'Its graph is on page 1.' : `Its graphs are on pages 1 and ${second}.`, `page ${index + 1}`));

  const rows = Array.from({ length: 90 }, (_, index) => ({ x: String(index), y: String(index * 2) }));
  const long = await read({ visuals: [{ kind: 'table', table: { columns: [{ key: 'x', label: 'x' }, { key: 'y', label: 'y' }], rows } }], parts: parts(1, 12) });
  const last = long.findLastIndex(({ rows: count }) => count) + 1;
  assert.ok(last > 2 && long.length > last, `${long.length} pages, the table to ${last}`);
  long.forEach(({ says }, index) => assert.equal(says, index < last ? '' : `Its table is on pages 1 to ${last}.`, `page ${index + 1}`));
});

test('on all 171 sheets a question that goes on without its graph, cards or table says the page they are on', async () => {
  const isShown = (node) => isPlot(node) || node.localName === 'table';
  const shows = (card) => all(card).some(isShown);
  let said = 0;
  const things = new Set();
  for (const { name, model } of await everySheet()) {
    const pages = await print(model);
    let first = 0;
    let had = false;
    pages.forEach((page, index) => cardsOf(page).forEach((card) => {
      const title = words(card.children[0]);
      if (!/continued/.test(title)) { first = index; had = shows(card); return; }
      const named = [...title.matchAll(/ on pages? ([\d, andto]+)/g)].flatMap(([, list]) => list.match(/\d+/g)).map(Number);
      if (had && !shows(card)) assert.ok(named.length, `${name}, page ${index + 1}: ${title}`);
      for (const [thing] of title.slice(title.lastIndexOf('Its ')).matchAll(/graphs?|cards|table|mapping diagram(?= )/g)) if (named.length) things.add(thing);
      // Not what is drawn here too, the same picture, as a graph that comes again with the parts is.
      const here = new Set(all(card).filter(isShown).map(drawing));
      if (named.length) assert.ok(named.some((number) => cardsOf(pages[number - 1]).flatMap((one) => all(one)).filter(isShown).some((node) => !here.has(drawing(node))) || / cards /.test(title)), `${name}, page ${index + 1}: ${title}`);
      named.forEach((number) => {
        said += 1;
        assert.ok(number > first && number <= index, `${name}, page ${index + 1}: ${title}`);
        const there = cardsOf(pages[number - 1]).at(-1);
        assert.equal(words(there.children[0]).match(/^\d+/)[0], title.match(/^\d+/)[0], `${name}, page ${index + 1}: ${title}`);
        assert.ok(shows(there) || / cards /.test(title), `${name}, page ${index + 1}: ${title}`);
      });
      had = had || shows(card);
    }));
  }
  assert.ok(said > 20, `${said} said`);
  ['graph', 'graphs', 'cards', 'table', 'mapping diagram'].forEach((thing) => assert.ok(things.has(thing), thing));
});

test('small graphs share a row', async () => {
  const model = await modelOf([]);
  const graph = { functions: [{ type: 'linear', m: 1, b: 0 }], xMin: -5, xMax: 5, yMin: -5, yMax: 5 };
  const cards = (count) => Array.from({ length: count }, (_, index) => ({ name: { text: `Figure ${index + 1}` }, graph }));
  const rowOf = async (count) => (await print({ ...model, sections: [{ label: 'Practice', questions: [{ number: 1, type: 'openSortBoard', prompt: 'Sort.', parts: [{ cards: cards(count) }] }] }] }))
    .flatMap((page) => all(page)).find(({ style }) => /^repeat\(/.test(style.gridTemplateColumns ?? '')).style.gridTemplateColumns;
  assert.deepEqual([await rowOf(3), await rowOf(4), await rowOf(6)], ['repeat(3, minmax(0, 1fr))', 'repeat(2, minmax(0, 1fr))', 'repeat(3, minmax(0, 1fr))']);
});

test('every line of an answer is as tall as its own type', async () => {
  // A box's own type size is the page's, 16: a line set in it is taller than its words, and the keys took 117 pages more.
  const model = await modelOf([], PRINT_OUTPUT_MODES.ANSWER_KEY);
  const pages = await print({ ...model, sections: [{ label: 'Practice', questions: [{ number: 1, type: 'multiAnswer', prompt: 'Find x.', answerLines: ['x = 2', 'y = 3/4'] }] }] });
  const rows = pages.flatMap((page) => all(page)).filter(({ children, style }) => style.lineHeight === '1.45' && children[0]?.style.display === 'inline');
  assert.equal(rows.length, 2);
  rows.forEach((row) => assert.equal(row.style.fontSize, row.children[0].style.fontSize));
});

test('an answer line drawn taller than its type has air, whatever makes it tall', async () => {
  // Air round every line took 20 pages of the keys. Without it a root's bar touches the line above: √y over √(15a) read as y over 15a.
  const tall = { fraction: '$\\frac{1}{8}$', root: '$4ab^2\\sqrt{15a}$', 'root of a number': '$\\sqrt{30}$', 'root of a fraction': '$\\sqrt{\\frac{1}{2}}$', 'power on a power': '$(x + 1)^{y^{2}}$', 'power that is a fraction': '$27^{\\frac{1}{3}}$', 'fraction typed with a slash': 'y = 3/4' };
  const plain = { number: 'x = 2', power: '$x^2 - 4$', 'power of a tall letter': '$y^2 + b^3$', 'brackets and a power': '$3(4)^x$', words: 'yes and/or no', root: 'the root √2 in words' };
  const model = await modelOf([], PRINT_OUTPUT_MODES.ANSWER_KEY);
  const paddingOf = async (line) => {
    const pages = await print({ ...model, sections: [{ label: 'Practice', questions: [{ number: 1, type: 'multiAnswer', prompt: 'Find x.', answerLines: [line] }] }] });
    return pages.flatMap((page) => all(page)).find(({ children, style }) => style.lineHeight === '1.45' && children[0]?.style.display === 'inline').style.padding ?? '0';
  };
  for (const [kind, line] of Object.entries(tall)) assert.equal(await paddingOf(line), '4px 0', kind);
  for (const [kind, line] of Object.entries(plain)) assert.equal(await paddingOf(line), '0', kind);
});

test('a formula measured for its air is put back as it was', async () => {
  // It is measured with no line height. Left so, a line of the answer would close up on the next.
  const model = await modelOf([], PRINT_OUTPUT_MODES.ANSWER_KEY);
  const answerLines = ['$x = \\sqrt{15a}$', '$x = 2$', '$\\frac{1}{8}$'];
  const pages = await print({ ...model, sections: [{ label: 'Practice', questions: [{ number: 1, type: 'multiAnswer', prompt: 'Find x.', answerLines }] }] });
  const rows = pages.flatMap((page) => all(page)).filter(({ children, style }) => style.lineHeight === '1.45' && children[0]?.style.display === 'inline');
  const formulas = rows.flatMap((row) => all(row)).filter(({ html }) => html);
  assert.equal(formulas.length, answerLines.length);
  assert.deepEqual(formulas.map(({ style }) => style.lineHeight || 'its own'), answerLines.map(() => 'its own'));
});

test('an inequality typed with ">=" is printed with its sign', async () => {
  const model = await modelOf([]);
  const pages = await print({ ...model, sections: [{ label: 'Practice', questions: [{ number: 1, type: 'literalEquation', prompt: 'Solve.', givens: ['Inequality: $3x + 2 >= 11$', 'Inequality: $-x <= 4$'] }] }] });
  const given = pages.flatMap((page) => all(page)).map(({ html }) => html ?? '').join('');
  assert.match(given, /≥/);
  assert.match(given, /≤/);
  assert.doesNotMatch(given, /&gt;|&lt;/);
});

test('a root typed by its name is printed as a root, and no built-in sheet prints the name', async () => {
  assert.equal(typedRoots('sqrt(x + 4) + 2 = x'), '\\sqrt{x + 4} + 2 = x');
  assert.equal(typedRoots('2 nthRoot(x - 6, 4) - 3 = 1'), '2 \\sqrt[4]{x - 6} - 3 = 1');
  assert.equal(typedRoots('cbrt(2(x + 1)) = sqrt(sqrt(x))'), '\\sqrt[3]{2(x + 1)} = \\sqrt{\\sqrt{x}}');
  // LaTeX already, or not to be read: as it was.
  ['\\sqrt{x}', '\\sqrt(x)', 'sqrt(x', 'nthRoot(x)', 'sqrt(x, 4)', '3(x + 1)'].forEach((formula) => assert.equal(typedRoots(formula), formula));

  assert.equal(withDrawnRoots('Equation: $2 nthRoot(3x - 6, 5) + 4 = 10$'), 'Equation: $2 \\sqrt[5]{3x - 6} + 4 = 10$');
  assert.equal(withDrawnRoots('$5 for cbrt(8) and $3, or cbrt(2)'), '$5 for cbrt(8) and $3, or cbrt(2)');

  let read = 0;
  for (const { name, model } of await everySheet()) {
    for (const page of await print(model)) {
      const text = words(page);
      if (/Solving_Radical_Equations_Honors_Step_Algebra/.test(name) && /Equation:/.test(text)) read += 1;
      assert.doesNotMatch(text, /sqrt|cbrt|nthRoot/i, name);
    }
  }
  assert.ok(read >= 6, `${read} pages with an equation in the step lesson's three sheets`);
});

test('on all 171 sheets no question comes down to the line over the page\'s foot, wherever the foot stands', async () => {
  const sheets = await everySheet();
  const readFeet = async ({ name, model }) => {
    (await print(model)).forEach((page, index) => {
      const [content, foot] = [page.children[0], page.children.at(-1)];
      const line = PAGE - parseFloat(foot.style.bottom) - footHeight;
      const end = 50 + heightOf(content);
      assert.ok(end < line, `${name}, page ${index + 1}: ends at ${end}, the foot begins at ${line}`);
    });
  };
  for (const sheet of sheets) await readFeet(sheet);
  // A taller foot, with nothing else told of it.
  footHeight = 50;
  try { for (const sheet of sheets.filter((_, index) => index % 9 === 0)) await readFeet(sheet); } finally { footHeight = 33; }
});

test('no empty working box is printed under an answer, and the student keeps theirs', async () => {
  const questions = everyQuestion.filter((_, index) => index % 7 === 0).map(({ question }) => question);
  const boxes = { student: 0, teacher: 0 };
  for (const mode of [PRINT_OUTPUT_MODES.STUDENT, PRINT_OUTPUT_MODES.TEACHER]) {
    const model = await modelOf(questions, mode);
    for (const question of model.sections[0].questions) {
      const found = (await print(one(model, question))).flatMap((page) => all(page)).filter(isEmptyBox).length;
      if (mode === PRINT_OUTPUT_MODES.TEACHER && question.answerLines?.length) assert.equal(found, 0, `question ${question.number}`);
      boxes[mode] += found;
    }
  }
  assert.ok(boxes.student > questions.length / 2, `${boxes.student} boxes on the student's sheet`);
});

test('a graph with no parts shares its height with the room for the work, or with the answer', async () => {
  const graph = { kind: 'graph', label: 'Graph', graph: { functions: [], xMin: -5, xMax: 5, yMin: -5, yMax: 5 } };
  const model = await modelOf([]);
  const cardOf = async (question, outputMode = PRINT_OUTPUT_MODES.STUDENT) => cardsOf((await print({ ...model, outputMode, sections: [{ label: 'Practice', questions: [{ number: 1, type: 'transformationsLab', prompt: 'Read it.', visuals: [graph], ...question }] }] }))[0])[0];
  const plot = (card) => all(card).find(isPlot);
  // The product's own cards: the picture and what stands beside it are in one block, and nothing is under it.
  for (const [card, beside] of [
    [await cardOf({}), isEmptyBox],
    [await cardOf({ answerLines: ['x = 2'] }, PRINT_OUTPUT_MODES.TEACHER), (node) => /^Answer/.test(words(node))],
    [await cardOf({ answerLines: ['x = 2'] }, PRINT_OUTPUT_MODES.ANSWER_KEY), (node) => /^Answer/.test(words(node))],
  ]) {
    const block = card.children.at(-1);
    assert.ok(all(block).includes(plot(card)) && block.children.slice(1).some(beside), words(card));
    assert.ok(!card.children.slice(1, -1).some(beside));
    assert.ok(!/Graph(?!\w)/.test(words(card).replace('graph', '')), 'no heading that only says "Graph"');
  }
});

test('an answer key holds nothing to draw on', async () => {
  const model = await modelOf(everyQuestion.map(({ question }) => question), PRINT_OUTPUT_MODES.ANSWER_KEY);
  const visuals = model.sections.flatMap(({ questions }) => questions).flatMap((question) => question.visuals ?? []);
  assert.ok(visuals.length > 200, `${visuals.length} pictures`);
  assert.deepEqual(visuals.filter(({ kind, showAnswer }) => kind === 'blankGraph' || (kind === 'numberLine' && !showAnswer)), []);
});

test('a teacher\'s copy keeps the plane its question has, or has the finished graph on it', async () => {
  const questions = everyQuestion.map(({ question }) => question);
  const pictures = (model) => model.sections.flatMap((section) => section.questions).map(({ visuals = [] }) => visuals);
  const isPlane = ({ kind }) => kind === 'blankGraph';
  const student = pictures(await modelOf(questions));
  const copy = pictures(await modelOf(questions, PRINT_OUTPUT_MODES.TEACHER));
  assert.ok(student.filter((visuals) => visuals.some(isPlane)).length > 100);
  student.forEach((visuals, index) => {
    if (visuals.some(isPlane)) assert.ok(copy[index].some((visual) => isPlane(visual) || visual.label === 'Solved graph'), everyQuestion[index].where);
  });
});

test('a heading over a graph stays where it says more than "Graph"', async () => {
  const model = await modelOf([]);
  const over = async (label) => (await print({ ...model, sections: [{ label: 'Practice', questions: [{ number: 1, type: 'graphing2', prompt: 'Read it.', visuals: [{ kind: 'graph', label, graph: { functions: [], xMin: -5, xMax: 5, yMin: -5, yMax: 5 } }] }] }] })).map(words).join('');
  assert.match(await over('Solved graph'), /Solved graph/);
  assert.doesNotMatch(await over('Graph'), /Graph/);
});
