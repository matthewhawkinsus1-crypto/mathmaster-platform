/*
 * THE G1 TEACHER-IMPORT SET (T4): ten "solve by graphing each side" items,
 * docs/plans/calculator-techniques/teacher-import/G1_Solve_by_Graphing_Each_Side.json.
 *
 * Kept OUT of teacher-import-jsons/ and docs/assignments/, the folders the
 * content gates run Pre-Flight over: while the switch is off the set cannot be
 * imported (the compiler has no tool for its action), so it must not be on any
 * path that would judge it. With the switch on (set here, before any import:
 * this file is its own process) a teacher imports it like any other file, and
 * it compiles, passes Pre-Flight with no error and no warning, and every item
 * is graded by the server: the model routine earns full credit, the right
 * number alone does not.
 *
 * Ten separately written items, not a generated Question Family: the server
 * does not grade a family template (gradingSupport.mjs), and Recovery deals
 * only family versions, so a single technique item is never dealt by Recovery.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const SET = 'docs/plans/calculator-techniques/teacher-import/G1_Solve_by_Graphing_Each_Side.json';
const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const ANSWERS = [100, 17, 6, 20, 12, 10, 20, 10, 14, 8];

test('off (as shipped): the set cannot be imported', async () => {
  // A child process, so this file's "on" below does not reach it.
  const { spawnSync } = await import('node:child_process');
  const run = spawnSync(process.execPath, ['scripts/check-teacher-import.mjs', SET], { cwd: new URL('../../', import.meta.url), encoding: 'utf8' });
  assert.equal(run.status, 1, run.stdout + run.stderr);
  assert.match(run.stdout, /THREW Error: V5 question 1 does not contain enough mathematical intent to choose a student tool/);
});

test('the set is on no path that runs Pre-Flight while off', () => {
  assert.ok(existsSync(new URL(`../../${SET}`, import.meta.url)));
  assert.doesNotMatch(SET, /^(teacher-import-jsons|docs\/assignments)\//);
  assert.doesNotMatch(SET.split('/').pop(), /^SAMPLE_/);
});

globalThis.__CALCULATOR_TECHNIQUES__ = true;

test('on: it compiles, passes Pre-Flight with no error and no warning, ten technique items', async () => {
  const { compileTeacherImport } = await import('../../scripts/check-teacher-import.mjs');
  const { model, questions } = compileTeacherImport(read(SET));
  assert.deepEqual(model.errors, []);
  assert.deepEqual(model.warnings, []);
  assert.equal(model.isValid, true);
  assert.equal(questions.length, 10);
  questions.forEach((question) => {
    assert.equal(question.type, 'calculatorTechnique');
    assert.equal(question.calculatorPolicy, 'graphing');
    assert.equal(question.calculatorTechnique.id, 'solveByGraphingEachSide');
  });
  // Learn on Classwork and Practice; Show on Practice only.
  const modes = questions.map((question) => `${question.activityRole}:${question.calculatorTechnique.mode}`);
  assert.deepEqual(modes, ['classwork:learn', 'classwork:learn', 'classwork:learn', 'classwork:learn', 'practice:learn', 'practice:learn', 'practice:learn', 'practice:show', 'practice:show', 'practice:show']);
});

test('on: every item is graded by the server: the routine earns full credit, the number alone does not', async () => {
  const { compileTeacherImport } = await import('../../scripts/check-teacher-import.mjs');
  const { gradeServerResponse } = await import('../../functions/shared/serverGrading/serverResponseGrading.mjs');
  const { buildToolResponse } = await import('../../functions/shared/serverGrading/toolResponseContract.mjs');
  const { readSolveByGraphingItem, solveByGraphingReferenceWork } = await import('../../functions/shared/calculatorTechniques/solveByGraphingEachSide.mjs');
  const { questions } = compileTeacherImport(read(SET));
  questions.forEach((question, index) => {
    const item = readSolveByGraphingItem(question);
    assert.equal(item.ok, true, question.questionId);
    assert.equal(item.crossing.x, ANSWERS[index], `${question.questionId}: the crossing is the worked answer`);
    const work = solveByGraphingReferenceWork(item);
    const full = gradeServerResponse({ question, response: buildToolResponse({ question, toolId: 'calculatorTechnique', work }) });
    assert.equal(full.graded, true, question.questionId);
    assert.equal(full.isCorrect, true, question.questionId);
    assert.equal(full.score, 1);
    const bare = gradeServerResponse({ question, response: buildToolResponse({ question, toolId: 'calculatorTechnique', work: { answer: String(ANSWERS[index]), techniqueRecord: null } }) });
    assert.equal(bare.isCorrect, false, question.questionId);
    assert.equal(bare.score, 0.2);
  });
});

test('on: the TEKS code is marked to be checked against TEA\'s text', async () => {
  const { CALCULATOR_TECHNIQUE_CATALOG } = await import('../../functions/shared/calculatorTechniques/catalog.mjs');
  const set = JSON.parse(read(SET));
  set.sections.flatMap((section) => section.questions).forEach((question) => assert.equal(question.standard, 'A.5A'));
  assert.equal(CALCULATOR_TECHNIQUE_CATALOG.solveByGraphingEachSide.teksNote, 'to be checked against TEA\'s text');
  assert.match(read('docs/plans/calculator-techniques/teacher-import/README.md'), /to be checked against TEA's text/);
});
