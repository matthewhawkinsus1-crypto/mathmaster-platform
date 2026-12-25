/*
 * A TEACHER'S OWN LESSON, HOWEVER LONG OR WIDE, STAYS ON THE PAGE
 * (src/platform/resources/worksheetLongContent.js): a two-page story, a web
 * address, a formula of thirty terms, a table of a whole year, a picture.
 * Everything here is made up.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { breakLongWords, formulaPieces, pictureCodeAsWords, picturesNotPrinted, tableSetting, wordPieces } from '../../src/platform/resources/worksheetLongContent.js';
import { printableQuestionFromResolved } from '../../src/platform/resources/assignmentWorksheetPdfModel.js';
import { printedWorkspaces } from '../../src/platform/resources/assignmentWorksheetWorkspaces.js';
import { printedCards } from '../../src/platform/resources/assignmentWorksheetCards.js';
import { renderWorksheetVisual } from '../../src/platform/resources/assignmentWorksheetVisuals.js';
import { everyQuestionIn } from './helpers/builtInWorksheetQuestions.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const everyQuestion = everyQuestionIn(...['../../teacher-import-jsons', '../fixtures/lessons'].map((folder) => fileURLToPath(new URL(folder, import.meta.url))));
const drawing = executableSource(readFileSync(new URL('../../src/platform/resources/assignmentWorksheetPdf.js', import.meta.url), 'utf8'));

// What the drawing code puts on the page, without a browser: the nodes it makes, as plain records.
const nodesOf = (visual) => {
  const node = (tag) => ({ tag, style: {}, dataset: {}, attributes: {}, children: [], textContent: '', setAttribute(name, value) { this.attributes[name] = value; }, appendChild(child) { this.children.push(child); return child; } });
  const before = globalThis.document;
  globalThis.document = { createElement: node, createElementNS: (_, tag) => node(tag) };
  try {
    const all = [];
    const walk = (each) => { all.push(each); each.children.forEach(walk); };
    walk(renderWorksheetVisual(visual));
    return all;
  } finally { globalThis.document = before; }
};
const textsOf = (visual) => nodesOf(visual).map((each) => String(each.textContent)).filter(Boolean);

test('long words are parted into pieces that make the same words again', () => {
  const story = 'It rained. "Did it?" she asked. Yes!\n\n• one\n\tan indented line that has no full stop ' + 'and goes on '.repeat(60) + 'to its end, 3.5 m later.\n';
  const pieces = wordPieces(story);
  assert.equal(pieces.join(''), story);
  assert.ok(pieces.length > 6, `${pieces.length} pieces`);
  pieces.forEach((piece) => assert.ok(piece.length <= 260, piece));
  assert.ok(pieces.includes('It rained. '));
  assert.deepEqual(wordPieces(''), []);
  // A piece is a line of its own in the drawing, so that the page can part between two.
  assert.match(drawing, /if \(long\) line\.dataset\.flowLead = '0'/);
});

test('a word too long for a line may break, and no other word is touched', () => {
  const address = `https://example.org/${'made-up-'.repeat(12)}`;
  const broken = breakLongWords(`Open ${address} now.`);
  assert.equal(broken.replaceAll('\u200b', ''), `Open ${address} now.`);
  broken.split(/[\s\u200b]/).forEach((run) => assert.ok(run.length <= 8, run));
  assert.equal(breakLongWords('Characteristically, x + 3.'), 'Characteristically, x + 3.');
  everyQuestion.forEach(({ question }) => { const words = String(question.prompt ?? '').replace(/\$[^$]*\$/g, ''); assert.equal(breakLongWords(words), words); });
});

test('a long formula parts at its own signs, never inside a bracket, a power or a fraction', () => {
  assert.deepEqual(formulaPieces('2x^{2}+3x-4'), ['2x^{2}', '{}+3x', '{}-4']);
  assert.deepEqual(formulaPieces('y=-3(x+1)+\\frac{a+b}{c-d}'), ['y', '{}=-3(x+1)', '{}+\\frac{a+b}{c-d}']);
  assert.deepEqual(formulaPieces('\\left(x+1\\right)\\le 5'), ['\\left(x+1\\right)', '{}\\le 5']);
  assert.deepEqual(formulaPieces('-x+2'), ['-x', '{}+2']);
  // An interval such as [2, 5) closes nothing it opened wrongly; an open one is left whole.
  assert.deepEqual(formulaPieces('(2+3'), ['(2+3']);
  const long = Array.from({ length: 30 }, (_, index) => `${index + 2}x^{${index}}`).join('+');
  assert.equal(formulaPieces(long).length, 30);
  assert.equal(formulaPieces(long).join('').replaceAll('{}', ''), long);
  // Set to its line once the fonts are here, before the foot of the page is read.
  assert.match(drawing, /const footOf = \(content\) => \{\s*fitFormulas\(content\);/);
});

const cellsOf = (columns, rows, text = (row, column) => String(row * column)) => [
  Array.from({ length: columns }, (_, index) => `Week ${index + 1}`),
  ...Array.from({ length: rows }, (_, row) => Array.from({ length: columns }, (_, index) => text(row, index))),
];

test('a table wider than the page becomes several, every column on one of them and the first on all', () => {
  [[14, () => '$14,500.50'], [24, undefined], [60, undefined]].forEach(([count, text]) => {
    const { tables, size } = tableSetting(cellsOf(count, 3, text), 680);
    assert.ok(tables.length > 1, `${count} columns in ${tables.length}`);
    assert.ok(size >= 10);
    tables.forEach(({ columns, widths }) => {
      assert.equal(columns[0], 0);
      assert.ok(columns.length > 1);
      assert.ok(Math.abs(widths.reduce((sum, width) => sum + width, 0) - 100) < 0.01);
      // The longest word of each has its room.
      columns.forEach((column, at) => { const word = Math.max(...cellsOf(count, 3, text).map((row) => Math.max(...row[column].split(' ').map((each) => each.length)))); assert.ok((widths[at] / 100) * 680 >= word * size * 0.6 + 13.9); });
    });
    assert.deepEqual(tables.flatMap(({ columns }) => columns.slice(1)), Array.from({ length: count - 1 }, (_, index) => index + 1));
  });
  // One with a single long column is given more room for it, not cut.
  const story = tableSetting(cellsOf(4, 2, (row, column) => (column === 1 ? 'a long made-up story '.repeat(20) : column === 2 ? 'x'.repeat(50) : '3')), 400);
  assert.equal(story.tables.length, 1);
  assert.ok(story.tables[0].widths[1] > story.tables[0].widths[0]);
});

test('every table of every built-in lesson is set as before, evenly', () => {
  let seen = 0;
  everyQuestion.forEach(({ question }) => printableQuestionFromResolved(question).visuals.filter(({ kind }) => kind === 'table').forEach(({ table }) => {
    const cells = [table.columns.map(({ label, key }) => String(label || key)), ...table.rows.map((row) => table.columns.map(({ key }) => String(row[key] ?? '')))];
    assert.deepEqual(tableSetting(cells, 680), { size: 12, tables: [{ columns: table.columns.map((_, index) => index), widths: null }] }, question.questionId);
    seen += 1;
  }));
  assert.ok(seen > 30, `${seen} tables`);
});

test('a table prints every cell and its caption, and may part between two rows', () => {
  const columns = Array.from({ length: 20 }, (_, index) => ({ key: `c${index}`, label: `Week ${index + 1}` }));
  const rows = [0, 1].map((row) => Object.fromEntries(columns.map(({ key }, index) => [key, `${row}-${index}`])));
  const { visuals: [visual] } = printableQuestionFromResolved({ type: 'multiAnswer', prompt: 'Read it.', table: { columns, rows }, tableCaption: 'A made-up year' });
  const texts = textsOf(visual);
  assert.equal(texts[0], 'A made-up year');
  [...columns.map(({ label }) => label), ...rows.flatMap((row) => Object.values(row))].forEach((text) => assert.ok(texts.includes(text), text));
  const all = nodesOf(visual);
  assert.equal(all.filter(({ tag }) => tag === 'table').length, 2);
  // Paper sizes: px, never the reader's own text size, and smaller only where the table is wide.
  all.filter(({ tag }) => tag === 'table').forEach((table) => assert.match(table.style.fontSize, /^1[01]px$/));
  const [narrow] = printableQuestionFromResolved({ type: 'multiAnswer', prompt: 'Read it.', table: { columns: columns.slice(0, 2), rows } }).visuals;
  assert.equal(nodesOf(narrow).find(({ tag }) => tag === 'table').style.fontSize, '12px');
  all.filter(({ tag }) => tag === 'table').forEach((table) => { assert.equal(table.dataset.flowLead, '1'); assert.equal(table.children[1].dataset.flowLead, '0'); });
});

test('a matrix prints its caption, the names of its sides and stacked fractions, between square brackets', () => {
  const matrix = { name: 'A', rows: [['2/3', '-1/6'], ['6', '-1']], rowLabels: ['C', 'D'], colLabels: ['9', '10'], rowTitle: 'Width', colTitle: 'Size', caption: 'Made-up shoes' };
  const visual = { kind: 'matrices', items: [{ kind: 'matrix', matrix }] };
  const texts = textsOf(visual);
  ['A =', 'Width', 'Size', 'Made-up shoes', '2', '3', '−', '6', '−1'].forEach((text) => assert.ok(texts.includes(text), text));
  assert.ok(!texts.some((text) => text.includes('/')), texts.join(' '));
  const sides = nodesOf(visual).filter(({ rowSpan }) => rowSpan === 2);
  assert.deepEqual(sides.map(({ style }) => [Boolean(style.borderLeft), Boolean(style.borderRight)]), [[true, false], [false, true]]);
});

test('every caption a built-in lesson gives a graph or a matrix is on its sheet', () => {
  let seen = 0;
  everyQuestion.forEach(({ question }) => {
    const { visuals } = printableQuestionFromResolved(question);
    const texts = visuals.filter(({ kind }) => ['graph', 'matrices'].includes(kind)).flatMap((visual) => textsOf(visual));
    [question.graph, ...Object.values(question.matrices || {})].forEach((each) => [each?.caption, each?.rowLabels && each.rowTitle, each?.colLabels && each.colTitle].filter(Boolean).forEach((words) => {
      assert.ok(texts.includes(words), `${question.questionId}: ${words}`);
      seen += 1;
    }));
  });
  assert.ok(seen >= 10, `${seen} captions`);
});

test('a picture, which no sheet can hold, is said and never printed as code', () => {
  assert.equal(pictureCodeAsWords('Look: ![A ramp](data:image/png;base64,AAAA) now'), 'Look: [A picture that is not on this sheet: A ramp] now');
  assert.equal(pictureCodeAsWords('<img src="https://example.org/a.png" alt=\'A tree\'> tall'), '[A picture that is not on this sheet: A tree] tall');
  assert.equal(pictureCodeAsWords('![](a.png)'), '[A picture that is not on this sheet]');
  assert.equal(pictureCodeAsWords('Is 3![x](y > 2)?'), 'Is 3![x](y > 2)?');
  everyQuestion.forEach(({ question }) => { assert.equal(pictureCodeAsWords(question.prompt), String(question.prompt ?? '')); assert.deepEqual(picturesNotPrinted(question), []); });

  const pictures = (question) => printableQuestionFromResolved(question, { workspacesOf: printedWorkspaces }).visuals.filter(({ kind }) => kind === 'picture').flatMap((visual) => textsOf(visual));
  assert.deepEqual(pictures({ type: 'multiAnswer', visual: { type: 'image', src: 'a.png', alt: 'A 4 by 5 rectangle' } }), ['A picture that is not on this sheet: A 4 by 5 rectangle. Ask your teacher for it.']);
  assert.deepEqual(pictures({ type: 'multiAnswer', imageUrl: 'https://example.org/a.png' }), ['A picture that is not on this sheet. Ask your teacher for it.']);
  assert.deepEqual(pictures({ type: 'responseFormats', options: [{ id: 'a', label: 'A', image: 'data:image/png;base64,AA' }] }), ['The choices have pictures that are not on this sheet. Ask your teacher for them.']);
});

test('a question whose choices cannot be read says so, as the screen does', () => {
  assert.deepEqual(printedCards({ type: 'responseFormats', mode: 'multiselect', prompt: 'Which?', options: [{ id: 'a', label: 'One' }] }).parts, [{ label: { text: 'This question could not be read. Tell your teacher.' }, told: true }]);
});
