/*
 * ANSWER FORMATS — AUTHORING, COMPILE, PRE-FLIGHT AND THE SAMPLE FILE.
 * docs/platform/RESPONSE_FORMATS_TOOL.md.
 *
 *   - each studentActions name (and its aliases) compiles to the
 *     `responseFormats` tool in its own mode, with every authored field the
 *     tool and the grader read carried through (and nothing of another mode);
 *   - Pre-Flight runs the tool's own validation (toolSchemas.validateToolQuestion)
 *     and refuses a question the grader could not mark;
 *   - the sample practice JSON passes the teacher-import check with no error
 *     and no warning, uses all four formats, stays on the DOL #5 TEKS, has no
 *     multiple choice, and every item's key is correct under the real grader;
 *   - mathematics in options, sentences, tiles and table cells is drawn as
 *     MathText, so it raises no "raw LaTeX" warning — but LaTeX outside $…$
 *     still does.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { compileAuthoringIntentV5, AUTHORING_INTENT_V5_ACTIONS } from '../../src/platform/contract/authoringIntentV5.js';
import { validateToolQuestion } from '../../src/tools/toolSchemas.js';
import { validateQuestionSemantics } from '../../src/platform/contract/semanticValidation.js';
import { compileTeacherImport } from '../../scripts/check-teacher-import.mjs';
import { TOOL_CATALOG } from '../../src/tools/toolCatalog.js';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import responseFormatsGrader from '../../functions/shared/serverGrading/tools/responseFormats.mjs';
import { readResponseFormatsQuestion, responseFormatsKeyWork } from '../../functions/shared/toolMath/responseFormats/responseFormatsModel.mjs';
import { buildToolSolutionReviewModel } from '../../src/tools/shared/toolSolutionReview.js';
import { splitQuestion } from '../../functions/shared/assignmentKeySplit.mjs';
import { resolveFamilyQuestionInstance } from '../../functions/shared/questionFamilyInstance.mjs';

const SAMPLE_PATH = 'docs/assignments/staar-answer-formats/Algebra1_STAAR_Answer_Formats_Sample.json';
const SAMPLE_TEXT = readFileSync(new URL(`../../${SAMPLE_PATH}`, import.meta.url), 'utf8');
const DOL5_TEKS = ['A.2A', 'A.2C', 'A.2I', 'A.3A', 'A.3C', 'A.3F', 'A.3G', 'A.5A', 'A.5C'];

const compileOne = (question) => compileAuthoringIntentV5({
  schemaVersion: 5,
  assignment: { title: 'Answer formats', courseId: 'algebra1' },
  sections: [{ role: 'practice', questions: [{ standard: 'A.5A', prompt: 'Answer it.', ...question }] }],
}).package.sections[0].questions[0];

const MULTI = { options: ['$y = -3x + 8$', '$3x + y = 8$', '$y = 8x - 3$', '$3x - y = 8$'], correctChoices: ['$y = -3x + 8$', '$3x + y = 8$'], selectCount: 2 };
const INLINE = { sentence: 'The solution is [[a]].', dropdowns: [{ id: 'a', options: ['1', '2'], correctOption: '2' }] };
const TILES = { tiles: ['0', '400', '≤', '<'], reuseTiles: true, lines: ['[[a]] [[b]] y [[c]] [[d]]'], boxes: [{ id: 'a', correctTile: '0' }, { id: 'b', correctTile: '≤' }, { id: 'c', correctTile: '≤' }, { id: 'd', correctTile: '400' }] };
const TABLE = { columns: ['Yes', 'No'], rows: [{ id: 'p', label: '(1, 2)', correctColumn: 'Yes' }, { id: 'q', label: '(2, 1)', correctColumn: 'No' }] };

const toolErrors = (question) => {
  const result = validateToolQuestion(question);
  return Array.isArray(result) ? result : (result?.errors || []);
};

test('every action name and its aliases compile to the Answer Formats tool in its own mode', () => {
  const cases = [
    [['selectMultiple', 'multiselect', 'select two', 'Select all that apply'], MULTI, 'multiselect'],
    [['chooseFromDropdown', 'inline choice', 'dropdown', 'drop-down in sentence'], INLINE, 'inlineChoice'],
    [['placeTiles', 'drag and drop', 'dragTilesToBoxes', 'tile boxes'], TILES, 'tileBoxes'],
    [['matchTableGrid', 'match table', 'yes/no table'], TABLE, 'matchTable'],
  ];
  for (const [names, fields, mode] of cases) {
    for (const name of names) {
      const question = compileOne({ studentActions: [name], ...fields });
      assert.equal(question.type, 'responseFormats', name);
      assert.equal(question.mode, mode, name);
    }
  }
  for (const action of ['selectMultiple', 'chooseFromDropdown', 'placeTiles', 'matchTableGrid']) assert.ok(AUTHORING_INTENT_V5_ACTIONS.includes(action), action);
  assert.equal(TOOL_CATALOG.responseFormats.label, 'Answer Formats');
});

test('the compiler carries every field the tool reads, and only its own mode\'s', () => {
  const multi = compileOne({ studentActions: ['selectMultiple'], ...MULTI, partialCredit: 'perPart', presentation: 'staar' });
  assert.deepEqual(multi.options, MULTI.options);
  assert.deepEqual(multi.correctChoices, MULTI.correctChoices);
  assert.equal(multi.selectCount, 2);
  assert.equal(multi.partialCredit, 'perPart');
  assert.equal(multi.presentation, 'staar', 'the STAAR look survives compile for a host to read');
  const tiles = compileOne({ studentActions: ['placeTiles'], ...TILES, acceptedPlacements: [{ a: '0', b: '≤', c: '≤', d: '400' }], options: ['stray'] });
  assert.deepEqual(tiles.lines, TILES.lines);
  assert.equal(tiles.reuseTiles, true);
  assert.deepEqual(tiles.boxes, TILES.boxes);
  assert.equal(tiles.acceptedPlacements.length, 1);
  assert.equal(tiles.options, undefined, 'a field of another mode is not carried');
  const inline = compileOne({ studentActions: ['chooseFromDropdown'], ...INLINE });
  assert.deepEqual(inline.sentences, INLINE.sentence, 'a single sentence is carried as written');
  const table = compileOne({ studentActions: ['matchTableGrid'], ...TABLE, rowHeader: 'Ordered Pair' });
  assert.equal(table.rowHeader, 'Ordered Pair');
  assert.deepEqual(table.rows, TABLE.rows);
  for (const question of [multi, tiles, inline, table]) assert.deepEqual(toolErrors(question), [], question.mode);
});

test('Pre-Flight (the tool schema) refuses a question its grader could not mark', () => {
  const broken = [
    { studentActions: ['selectMultiple'], ...MULTI, correctChoices: ['$y = -3x + 8$'], selectCount: 1 },
    { studentActions: ['chooseFromDropdown'], ...INLINE, dropdowns: [{ id: 'a', options: ['1', '2'], correctOption: '3' }] },
    { studentActions: ['placeTiles'], ...TILES, reuseTiles: false },
    { studentActions: ['matchTableGrid'], ...TABLE, rows: [{ id: 'p', label: '(1, 2)' }, TABLE.rows[1]] },
  ];
  for (const question of broken) {
    const compiled = compileOne(question);
    assert.ok(toolErrors(compiled).length > 0, `${compiled.mode} is refused`);
  }
});

test('the sample practice file passes the teacher-import check with no error and no warning', () => {
  const { model, questions, semantic } = compileTeacherImport(SAMPLE_TEXT);
  assert.equal(model.isValid, true, model.errors.join('\n'));
  assert.deepEqual(model.warnings, []);
  assert.deepEqual(semantic.errors, []);
  assert.deepEqual(semantic.warnings, []);
  assert.equal(questions.length, 10);
  assert.ok(questions.every((question) => question.type === 'responseFormats'));
  assert.deepEqual([...new Set(questions.map((question) => question.mode))], ['multiselect', 'inlineChoice', 'tileBoxes', 'matchTable']);
});

test('the sample stays on the DOL #5 TEKS, covers all nine, and authors no multiple choice', () => {
  const raw = JSON.parse(SAMPLE_TEXT);
  const items = raw.sections.flatMap((section) => section.questions);
  const codes = new Set(items.flatMap((item) => item.alignments.map((alignment) => alignment.code)));
  assert.deepEqual([...codes].filter((code) => !DOL5_TEKS.includes(code)), []);
  assert.deepEqual(DOL5_TEKS.filter((code) => !codes.has(code)), [], 'every DOL #5 TEKS appears');
  items.filter((item) => item.studentActions.includes('selectMultiple')).forEach((item) => {
    assert.ok(item.correctChoices.length >= 2, `${item.questionId}: a multiselect with one key would be multiple choice`);
  });
  assert.ok(items.some((item) => item.reuseTiles === true && /≤/.test(JSON.stringify(item.tiles))), 'it builds an inequality with reusable tiles');
  assert.ok(items.some((item) => (item.lines || []).some((line) => line.includes('[[frac:'))), 'it has a fraction answer box');
});

test('each sample item\'s key is correct under the server grader, and its solution review is built', () => {
  const { questions } = compileTeacherImport(SAMPLE_TEXT);
  for (const question of questions) {
    const work = responseFormatsKeyWork(readResponseFormatsQuestion(question));
    assert.ok(work, question.questionId);
    const device = responseFormatsGrader.grade(question, work);
    assert.equal(device.isCorrect, true, question.questionId);
    const server = gradeServerResponse({
      question,
      response: { kind: 'tool', schemaVersion: 1, type: 'responseFormats', toolId: 'responseFormats', mode: question.mode, contractVersion: 1, value: JSON.stringify(work), fields: [] },
    });
    assert.equal(server.graded, true, `${question.questionId}: ${server.reason}`);
    assert.equal(server.isCorrect, true, question.questionId);
    const review = buildToolSolutionReviewModel(question);
    assert.ok(review, `${question.questionId} has a solution review`);
  }
});

test('the answer-key split moves every key of the sample off the student\'s question', () => {
  const { questions } = compileTeacherImport(SAMPLE_TEXT);
  for (const question of questions) {
    const { publicQuestion } = splitQuestion(question);
    const text = JSON.stringify(publicQuestion);
    assert.doesNotMatch(text, /"correct(Choices|Option|Tile|Tiles|Column)"|"acceptedPlacements"/, question.questionId);
    // What the student must see to answer stays.
    for (const field of ['options', 'dropdowns', 'tiles', 'boxes', 'rows', 'columns']) {
      if (question[field]) assert.ok(publicQuestion[field], `${question.questionId}: ${field} stays`);
    }
  }
});

test('mathematics drawn as MathText raises no raw-LaTeX warning; LaTeX outside $…$ still does', () => {
  const clean = compileOne({ studentActions: ['selectMultiple'], ...MULTI, options: [...MULTI.options.slice(0, 3), '$\\frac{1}{2}x$'] });
  assert.deepEqual(validateQuestionSemantics(clean, { label: 'Q' }).warnings.filter((warning) => /raw LaTeX/.test(warning)), []);
  const raw = compileOne({ studentActions: ['selectMultiple'], ...MULTI, options: [...MULTI.options.slice(0, 3), '\\frac{1}{2}x'] });
  assert.ok(validateQuestionSemantics(raw, { label: 'Q' }).warnings.some((warning) => /raw LaTeX/.test(warning)));
  const tileRaw = compileOne({ studentActions: ['placeTiles'], ...TILES, tiles: ['0', '400', '\\le', '<'], boxes: [{ id: 'a', correctTile: '0' }, { id: 'b', correctTile: '\\le' }, { id: 'c', correctTile: '\\le' }, { id: 'd', correctTile: '400' }] });
  assert.ok(validateQuestionSemantics(tileRaw, { label: 'Q' }).warnings.some((warning) => /raw LaTeX/.test(warning)), 'a bare \\le tile is still raw');
});

/*
 * A QUESTION FAMILY fills numbers into the options and the key, so labels are
 * numerals in a different order for each student. A key used to be read as a
 * POSITION first ("1" = the first option): for x = 1 the options [2, 1, 3]
 * and key 1 named the option 2, and a student who chose 1 was marked wrong
 * (PR #709 review). Every instance must accept its own key's label.
 */
test('a Question Family of drop-downs grades every student\'s version by the label its key names', () => {
  const family = JSON.stringify({
    schemaVersion: 5,
    assignment: { title: 'Family', courseId: 'algebra1' },
    sections: [{ role: 'practice', title: 'Practice', questions: [{
      questionId: 'fam-1', standard: 'A.5A', dok: 1, studentActions: ['chooseFromDropdown'], prompt: 'Solve $x + {{a}} = {{s}}$.',
      sentence: '$x =$ [[ans]]',
      dropdowns: [{ id: 'ans', options: ['{{w1}}', '{{x}}', '{{w2}}'], correctOption: '{{x}}' }],
      hints: ['Subtract {{a}} from both sides.'],
      generator: { parameters: { a: { type: 'int', min: 1, max: 9 }, x: { type: 'int', min: 1, max: 6 } }, derived: { s: 'a + x', w1: 'x + 1', w2: 'x + 2' } },
      questionFamily: { scope: 'assignment' },
    }] }],
  });
  const { questions } = compileTeacherImport(family);
  const seen = new Set();
  for (let index = 0; index < 60; index += 1) {
    const resolved = resolveFamilyQuestionInstance({ question: questions[0], assignmentId: 'A', storageIndex: 0, slotKey: 's', allocation: { index } });
    assert.ok(resolved.question, `instance ${index} resolves`);
    const dropdown = resolved.question.dropdowns[0];
    const model = readResponseFormatsQuestion(resolved.question);
    assert.deepEqual(model.errors, [], `instance ${index}`);
    const chosen = model.dropdowns[0].options.find((option) => option.label === String(dropdown.correctOption)).id;
    seen.add(String(dropdown.correctOption));
    assert.equal(responseFormatsGrader.grade(resolved.question, { choices: [['ans', chosen]] }).isCorrect, true, `x = ${dropdown.correctOption}: options ${JSON.stringify(dropdown.options)}`);
  }
  assert.ok(seen.size >= 3, 'several keys were tried');
});

test('the compiled student copy keeps how many to select, and draws after the key split', () => {
  const { selectCount: _omit, ...noCount } = MULTI;
  const compiled = compileOne({ studentActions: ['selectMultiple'], ...noCount });
  assert.equal(compiled.selectCount, 2, 'the compiler writes selectCount from correctChoices');
  const { publicQuestion } = splitQuestion(compiled);
  assert.equal(publicQuestion.correctChoices, undefined);
  const studentView = readResponseFormatsQuestion(publicQuestion, { allowKeyless: true });
  assert.deepEqual(studentView.errors, []);
  assert.equal(studentView.selectCount, 2);
  assert.equal(compileOne({ studentActions: ['selectMultiple'], ...MULTI, shuffleOptions: false }).shuffleOptions, false, 'shuffleOptions is carried');
});
