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
import { answerKeyLines } from '../../src/platform/resources/assignmentAnswerKeyLines.js';
import { everyQuestionIn } from './helpers/builtInWorksheetQuestions.mjs';
import { openPrinter } from './helpers/printedPages.mjs';

const everyQuestion = everyQuestionIn(fileURLToPath(new URL('../../teacher-import-jsons', import.meta.url))).filter(({ where }) => where.endsWith('viewer-one'));
const PAGE = 1056;
let printer;
let footHeight = 20;
const undo = [];

const isElement = (node) => node.nodeType === 1;
const px = (value) => (/^\d+(\.\d+)?px$/.test(value ?? '') ? parseFloat(value) : null);
const heightOf = (node) => {
  if (!isElement(node)) return node.nodeValue?.trim() ? 20 : 0;
  if (node.dataset.worksheetFooter) return footHeight;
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

test('small graphs share a row', async () => {
  const model = await modelOf([]);
  const graph = { functions: [{ type: 'linear', m: 1, b: 0 }], xMin: -5, xMax: 5, yMin: -5, yMax: 5 };
  const cards = (count) => Array.from({ length: count }, (_, index) => ({ name: { text: `Figure ${index + 1}` }, graph }));
  const rowOf = async (count) => (await print({ ...model, sections: [{ label: 'Practice', questions: [{ number: 1, type: 'openSortBoard', prompt: 'Sort.', parts: [{ cards: cards(count) }] }] }] }))
    .flatMap((page) => all(page)).find(({ style }) => /^repeat\(/.test(style.gridTemplateColumns ?? '')).style.gridTemplateColumns;
  assert.deepEqual([await rowOf(3), await rowOf(4), await rowOf(6)], ['repeat(3, minmax(0, 1fr))', 'repeat(2, minmax(0, 1fr))', 'repeat(3, minmax(0, 1fr))']);
});
