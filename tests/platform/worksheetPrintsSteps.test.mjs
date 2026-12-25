/*
 * QUESTIONS ANSWERED STEP BY STEP PRINT EVERY STEP.
 *
 * Over every question of every lesson in teacher-import-jsons/: each step the
 * screen asks, with what it gives and what it offers, is on the student sheet.
 * That none of it depends on the key is held by worksheetPrintsNoAnswer.test.mjs.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { LINE_CARDS, LINE_MEANINGS, printedModels } from '../../src/platform/resources/assignmentWorksheetModels.js';
import { printedWorkspaces } from '../../src/platform/resources/assignmentWorksheetWorkspaces.js';
import { buildAssignmentWorksheetModel } from '../../src/platform/resources/assignmentWorksheetPdfModel.js';
import { choiceSeed, stableShuffleChoices } from '../../src/platform/interaction/choiceOptions.js';
import { readComposedQuestion } from '../../functions/shared/toolMath/workflow/questionWorkflow.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { everyQuestionIn } from './helpers/builtInWorksheetQuestions.mjs';

const everyQuestion = everyQuestionIn(...['../../teacher-import-jsons', '../fixtures/lessons'].map((folder) => fileURLToPath(new URL(folder, import.meta.url))));
const ofKind = (...types) => everyQuestion.filter(({ question }) => types.includes(question.type));
const sourceOf = (file) => executableSource(readFileSync(new URL(`../../src/${file}`, import.meta.url), 'utf8'));
const partsOf = (question) => printedModels(question).parts;
const labelsOf = (question) => partsOf(question).filter((part) => part.label).map((part) => part.label.text);
const plain = (value) => String(value).replace('−', '-');

test('a question worked in steps prints each step in the screen\'s words, with its choices in the screen\'s order', () => {
  const asked = ofKind('functionCharacteristics', 'relationshipModel', 'functionGraph');
  assert.ok(asked.length >= 2 * 51, `${asked.length} questions`);
  const kinds = new Set();
  asked.forEach(({ question, where }) => {
    const { workflow } = readComposedQuestion(question);
    assert.ok(workflow.length, where);
    const parts = partsOf(question).filter((part) => part.mark);
    assert.deepEqual(parts.map((part) => part.mark), workflow.map((_, index) => `${String.fromCharCode(97 + index)}.`), where);
    workflow.forEach((stage, index) => {
      kinds.add(stage.kind);
      const part = parts[index];
      assert.ok(part.label.text.endsWith(stage.prompt), `${where}: ${stage.prompt}`);
      // A step the student only sees after an earlier answer says which.
      assert.equal(/^If /.test(part.label.text), Boolean(stage.showWhen), where);
      if (stage.kind === 'classification') assert.deepEqual(part.choices.map(({ text }) => text), stableShuffleChoices(stage.choices, choiceSeed(stage.id, stage.prompt, stage.label)), where);
      if (stage.kind === 'tableInput') {
        assert.deepEqual(part.table.slice(1).map(([x]) => Number(plain(x.text))), stage.xValues, where);
        assert.ok(part.table.slice(1).every(([, y]) => y.text === ''), `${where}: the outputs are the student's`);
      }
      if (stage.kind === 'quantityRoles') stage.quantities.forEach(({ label }) => assert.ok(partsOf(question).some((other) => other.tiles?.some(({ text }) => text === label)), `${where}: ${label}`));
    });
    const graphs = workflow.some(({ kind }) => kind === 'functionGraph');
    if (question.type === 'relationshipModel') assert.equal(printedWorkspaces(question).length, graphs ? 1 : 0, `${where}: a plane where a step asks for a graph, and only there`);
  });
  assert.ok(kinds.size >= 8, [...kinds].join());
});

test('a table of values, a relation and a set of data are printed whole', () => {
  const tables = ofKind('linearTableWorkbench');
  assert.ok(tables.length >= 2 * 8);
  tables.forEach(({ question, where }) => {
    const [given, intervals] = partsOf(question).filter((part) => part.table).map((part) => part.table);
    assert.deepEqual(given.slice(1).map((row) => row.slice(1).map(({ text }) => Number(plain(text)))), question.rows.map(({ x, y }) => [x, y]), where);
    assert.equal(intervals.length - 1, question.requiredComparisons, where);
    if (question.xAxisLabel) assert.ok(given[0].some(({ text }) => text.includes(question.xAxisLabel)), where);
    assert.equal(labelsOf(question).includes('Equation'), question.mode === 'deriveEquation', where);
  });
  const relations = ofKind('relationMapping');
  assert.ok(relations.length >= 2 * 13);
  relations.forEach(({ question, where }) => {
    const said = labelsOf(question).find((label) => label.startsWith('Given relation: '));
    question.pairs.forEach((pair) => { const [x, y] = Array.isArray(pair) ? pair : [pair.x, pair.y]; assert.ok(plain(said.replaceAll('−', '-')).includes(`(${x}, ${y})`), where); });
    for (const [ask, label] of [['domain', 'Domain'], ['range', 'Range'], ['isFunction', 'Is this relation a function?']]) assert.equal(labelsOf(question).includes(label), question.ask.includes(ask), `${where}: ${label}`);
    assert.equal(partsOf(question).some((part) => part.mapping), question.ask.includes('mapping'), where);
  });
  const data = ofKind('dataModelingLab');
  assert.ok(data.length >= 2 * 4);
  data.forEach(({ question, where }) => {
    const [xs, ys] = partsOf(question).find((part) => part.table).table;
    assert.deepEqual([xs, ys].map((row) => row.slice(1).map(({ text }) => Number(plain(text)))), ['x', 'y'].map((axis) => question.points.map((point) => point[axis])), where);
    const { graph } = partsOf(question).find((part) => part.graph);
    question.points.forEach(({ x, y }) => assert.ok(x >= graph.xMin && x <= graph.xMax && y >= graph.yMin && y <= graph.yMax, `${where}: (${x}, ${y}) is on the graph`));
    assert.deepEqual(graph.points.map(({ x, y }) => [x, y]), question.points.map(({ x, y }) => [x, y]), `${where}: every point, and no other`);
    assert.equal(graph.functions, undefined, `${where}: no line of fit`);
  });
});

test('one line in every form: what is given, each card it asks for, and each meaning with its choices', () => {
  // The board's own words (LinearMultipleRepresentationsBoard.jsx), which cannot be loaded here.
  const board = sourceOf('tools/representationBridge/LinearMultipleRepresentationsBoard.jsx');
  Object.entries(LINE_MEANINGS).forEach(([key, label]) => assert.ok(board.includes(`key: '${key}', label: '${label}'`), label));
  const names = sourceOf('platform/preflight/processModePreflight.js');
  Object.entries(LINE_CARDS).forEach(([key, name]) => assert.ok(names.includes(`${key}: '${name}'`), name));
  assert.match(board, /authored \? stableShuffleChoices\(authored, choiceSeed\(meaningsSeedOwner, 'lmr-meaning', key\)\) : null/);
  const asked = ofKind('representationBridge').filter(({ question }) => question.mode === 'linearMultipleRepresentations');
  assert.ok(asked.length >= 2 * 20);
  asked.forEach(({ question, where }) => {
    const { source } = question;
    const sheet = printedModels(question);
    const labels = labelsOf(question);
    if (source.kind === 'scenario') assert.equal(sheet.scenario, source.prompt, where);
    if (source.kind === 'graph') assert.ok(sheet.parts.some((part) => part.graph?.points.length >= 2), where);
    if (source.kind === 'twoPoints') assert.match(labels[0], / and /, where);
    (question.requiredCards || []).forEach((card) => assert.ok(labels.some((label) => label.startsWith(LINE_CARDS[card])), `${where}: ${card}`));
    Object.entries(LINE_MEANINGS).filter(([key]) => question.context?.[key]?.choices).forEach(([key, label]) => {
      const part = sheet.parts.find((other) => other.label?.text === label);
      assert.deepEqual(part.choices.map(({ text }) => text), stableShuffleChoices(question.context[key].choices, choiceSeed(question.questionId, 'lmr-meaning', key)), where);
    });
    const draws = !question.requiredCards || question.requiredCards.some((card) => card.startsWith('graph'));
    assert.equal(printedWorkspaces(question).length, draws ? 1 : 0, `${where}: a plane where it asks for a graph`);
  });
});

test('expressions, points in context and matrices print what they offer and what they ask', () => {
  ofKind('expressionMeaning').forEach(({ question, where }) => {
    const parts = partsOf(question);
    const offered = parts.flatMap((part) => (part.tiles || []).map(({ text }) => text)).sort();
    assert.deepEqual(offered, Object.values(question.choiceBanks).flat().sort(), where);
    assert.deepEqual(parts.at(-1).table.slice(1).map(([expression, ...blanks]) => [expression.text, blanks.every(({ text }) => text === '')]), question.expressions.map(({ expression }) => [expression, true]), where);
  });
  ofKind('contextInterpretation').forEach(({ question, where }) => {
    assert.deepEqual(partsOf(question).find((part) => part.tiles).tiles.map(({ text }) => text), question.quantityChoices.map(({ label }) => label), where);
    assert.equal(labelsOf(question).filter((label) => /coordinate/.test(label)).length, 2, where);
  });
  const matrices = ofKind('matrixLab');
  matrices.filter(({ question }) => question.mode === 'locate').forEach(({ question, where }) => {
    const labels = labelsOf(question);
    assert.match(labels[0], /^Dimensions of /, where);
    question.targets.forEach(({ row, col, description }) => assert.ok(labels.some((label) => (description ? label === description : label.includes(`_{${row}${col}}`))), where));
  });
  const started = matrices.filter(({ question }) => question.startFrom);
  assert.ok(started.length >= 2 * 2);
  started.forEach(({ question, where }) => assert.deepEqual(partsOf(question).find((part) => part.matrices).matrices.map(({ matrix }) => matrix.rows), [question.startFrom.A, question.startFrom.B.map((value) => [value])], where));
});

test('the exports carry the steps, a situation above them, and the drawing code draws each kind', async () => {
  const situation = ofKind('representationBridge').find(({ question }) => question.source?.kind === 'scenario').question;
  const model = await buildAssignmentWorksheetModel({ entries: [{ question: situation }] });
  const [printed] = model.sections[0].questions;
  assert.equal(printed.scenario, situation.source.prompt);
  assert.ok(printed.parts.length > 3);
  const drawing = sourceOf('platform/resources/assignmentWorksheetPdf.js');
  assert.match(drawing, /\['table', writtenTableNode\], \['mapping', mappingNode\], \['matrices', matricesNode\],\s*\];/);
  assert.match(drawing, /if \(kind\) body\.appendChild\(draw\(part\[kind\], part\)\);/);
});
