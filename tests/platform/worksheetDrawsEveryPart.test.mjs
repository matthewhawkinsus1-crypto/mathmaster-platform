/*
 * EVERY PART REACHES THE PAPER, not only the sheet's model.
 *
 * worksheetPrintsWhole.test.mjs holds that the model names every part of a
 * question and its choices. Leave the line that draws them out of
 * assignmentWorksheetPdf.js, and it stays green with no part on the paper. So
 * the sheet of every lesson with such questions is drawn here by the product's
 * own code, and read back from its pages (helpers/printedPages.mjs).
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { buildAssignmentWorksheetModel, PRINT_OUTPUT_MODES } from '../../src/platform/resources/assignmentWorksheetPdfModel.js';
import { everyQuestionIn } from './helpers/builtInWorksheetQuestions.mjs';
import { openPrinter } from './helpers/printedPages.mjs';

const everyQuestion = everyQuestionIn(...['../../teacher-import-jsons', '../fixtures/lessons'].map((folder) => fileURLToPath(new URL(folder, import.meta.url)))).filter(({ where }) => where.endsWith('viewer-one'));
const inParts = everyQuestion.filter(({ question }) => question.type === 'multiAnswer');
let printer;
before(async () => { printer = await openPrinter(); });
after(async () => { await printer?.close(); });

const modelOf = (questions, outputMode) => buildAssignmentWorksheetModel({
  outputMode, entries: questions.map(({ question }, sourceIndex) => ({ question, sourceIndex, sectionRole: 'practice', sectionLabel: 'Practice' })),
});
const plain = (text) => String(text).replace(/\s+/g, '');
// Words the drawing sets as they are: a formula, a power or a fraction is drawn in pieces.
const asWritten = ({ text, format }) => !format && !/[$^/\\{}]/.test(text);

test('the student sheet and the teacher copy draw every part, its letter and each of its choices', async () => {
  assert.ok(inParts.length > 900, `${inParts.length} questions in parts`);
  let choices = 0;
  let labels = 0;
  for (const mode of [PRINT_OUTPUT_MODES.STUDENT, PRINT_OUTPUT_MODES.TEACHER]) {
    // Every third question: each is drawn whole.
    const some = inParts.filter((_, index) => index % 3 === 0);
    const model = await modelOf(some, mode);
    for (const question of model.sections[0].questions) {
      const { texts, nodes } = await printer.print({ ...model, sections: [{ label: 'Practice', questions: [question] }] });
      const page = plain(texts.join(''));
      const { where } = some[question.sourceIndex];
      for (const part of question.parts) {
        if (part.mark) assert.ok(texts.includes(part.mark), `${where}: ${part.mark}`);
        if (asWritten(part.label)) { assert.ok(page.includes(plain(part.label.text)), `${where}: ${part.label.text}`); labels += 1; }
        for (const choice of part.choices ?? []) {
          if (asWritten(choice)) assert.ok(page.includes(`${choice.label}${plain(choice.text)}`), `${where}: ${choice.label} ${choice.text}`);
          choices += 1;
        }
      }
      // A line to write on for each part with nothing to choose.
      const lines = nodes.filter(({ style }) => style?.borderBottom === '1.5px solid #5f6368').length;
      assert.equal(lines, question.parts.filter((part) => !part.choices?.length).length, where);
    }
  }
  assert.ok(labels > 400 && choices > 400, `${labels} labels, ${choices} choices`);
});

test('the answer key draws the answers and no part to fill in', async () => {
  const model = await modelOf(inParts.slice(0, 3), PRINT_OUTPUT_MODES.ANSWER_KEY);
  const { nodes, texts } = await printer.print(model);
  assert.ok(texts.includes('Answer'));
  assert.equal(nodes.filter(({ style }) => style?.borderBottom === '1.5px solid #5f6368').length, 0);
});

test('what a student sorts, matches, chooses from and fills in is drawn, every piece of it', async () => {
  const kinds = { cards: 0, tiles: 0, grid: 0, sentence: 0, graphs: 0 };
  const moved = everyQuestion.filter(({ question }) => ['openSortBoard', 'figureMatch', 'graphChoicePreview', 'responseFormats'].includes(question.type));
  assert.ok(moved.length >= 91, `${moved.length} questions`);
  const model = await modelOf(moved, PRINT_OUTPUT_MODES.STUDENT);
  for (const question of model.sections[0].questions) {
    const { texts, nodes } = await printer.print({ ...model, sections: [{ label: 'Practice', questions: [question] }] });
    const page = plain(texts.join(''));
    const { where } = moved[question.sourceIndex];
    const drawn = (each) => { if (each && asWritten(each)) assert.ok(page.includes(plain(each.text)), `${where}: ${each.text}`); };
    const plots = question.parts.flatMap((part) => [part.graph, ...(part.cards ?? []).map(({ graph }) => graph)]).filter(Boolean).length;
    assert.ok(nodes.filter(({ localName }) => localName === 'svg').length >= plots, `${where}: ${plots} graphs`);
    kinds.graphs += plots;
    question.parts.forEach((part) => {
      [part.label, ...(part.choices ?? []), ...(part.tiles ?? []), ...(part.cards ?? []).flatMap(({ name, text }) => [name, text])].forEach(drawn);
      if (part.grid) [part.grid.header, ...part.grid.columns, ...part.grid.rows].forEach(drawn);
      if (part.sentence) part.sentence.filter(({ kind }) => kind === 'text').forEach(({ text }) => drawn({ text }));
      ['cards', 'tiles', 'grid', 'sentence'].forEach((kind) => { if (part[kind]) kinds[kind] += 1; });
    });
  }
  Object.entries(kinds).forEach(([kind, count]) => assert.ok(count > 0, `${kind}: ${JSON.stringify(kinds)}`));
});

test('every step of a question answered step by step is drawn, with its choices and the tables to fill in', async () => {
  const steps = everyQuestion.filter(({ question }) => !['multiAnswer', 'openSortBoard', 'figureMatch', 'graphChoicePreview', 'responseFormats'].includes(question.type));
  const model = await modelOf(steps, PRINT_OUTPUT_MODES.STUDENT);
  const asked = model.sections[0].questions.filter(({ parts }) => parts?.length);
  assert.ok(asked.length >= 63, `${asked.length} questions`);
  let tables = 0;
  for (const question of asked) {
    const { texts, nodes } = await printer.print({ ...model, sections: [{ label: 'Practice', questions: [question] }] });
    const page = plain(texts.join(''));
    const { where } = steps[question.sourceIndex];
    const cells = question.parts.flatMap(({ table = [] }) => table.flat());
    [question.scenario && { text: question.scenario }, ...question.parts.flatMap(({ label, choices = [] }) => [label, ...choices]), ...cells].forEach((each) => {
      if (each?.text && asWritten(each)) assert.ok(page.includes(plain(each.text)), `${where}: ${each.text}`);
    });
    assert.ok(nodes.filter(({ localName }) => localName === 'td').length >= cells.length, `${where}: ${cells.length} cells`);
    tables += question.parts.filter(({ table }) => table).length;
  }
  assert.ok(tables > 10, `${tables} tables`);
});

test('a question that opens with its situation prints it once', async () => {
  const model = await modelOf(everyQuestion, PRINT_OUTPUT_MODES.STUDENT);
  const one = (text) => String(text ?? '').replace(/\s+/g, ' ').trim();
  const twice = model.sections[0].questions.filter(({ scenario, prompt }) => scenario && one(prompt).startsWith(one(scenario)));
  assert.ok(twice.length >= 3, `${twice.length} questions`);
  for (const question of twice) {
    const { texts } = await printer.print({ ...model, sections: [{ label: 'Practice', questions: [question] }] });
    const start = plain(question.scenario).split('$')[0].slice(0, 40);
    assert.equal(plain(texts.join('')).split(start).length - 1, 1, question.scenario);
  }
  // Any other situation is printed above the question's words.
  const { texts } = await printer.print({ ...model, sections: [{ label: 'Practice', questions: [{ ...twice[0], scenario: 'A made-up story.' }] }] });
  assert.ok(texts.includes('A made-up story.'));
});

test('the room for the work has lines to write on, 28 apart', async () => {
  const model = await modelOf(inParts.slice(0, 1), PRINT_OUTPUT_MODES.STUDENT);
  const roomOf = async (question) => {
    const { nodes } = await printer.print({ ...model, sections: [{ label: 'Practice', questions: [question] }] });
    return nodes.filter(({ style }) => style?.overflow === 'hidden' && style.position === 'relative' && style.borderRadius === '8px').at(-1);
  };
  const tops = (box) => box.children.map(({ style }) => Number.parseInt(style.top, 10));
  assert.deepEqual(tops(await roomOf(model.sections[0].questions[0])), [27, 55]);
  assert.deepEqual(tops(await roomOf({ number: 1, type: 'stepAlgebra', prompt: 'Solve.' })), [27, 55, 83, 111, 139]);
  // Beside a plane the room is as tall as the plane, so its lines go on past it and are cut off.
  const beside = await roomOf({ number: 1, type: 'systemsWorkspace', prompt: 'Graph.', visuals: [{ kind: 'blankGraph', givesRoom: true, bounds: { xMin: -5, xMax: 5, yMin: -5, yMax: 5 } }] });
  assert.ok(tops(beside).at(-1) > 1000);
  // So is the room under the few parts asked about a graph.
  const under = await roomOf({ number: 1, type: 'functionGraph', prompt: 'Read it.', visuals: [{ kind: 'graph', graph: { functions: [], xMin: -5, xMax: 5, yMin: -5, yMax: 5 } }], parts: [{ label: { text: 'State the domain.' } }] });
  assert.ok(tops(under).at(-1) > 1000);
});
