/*
 * A UNIT MADE ONLY OF SYMBOLS MATCHES ITSELF, NOT EVERY OTHER SYMBOL.
 *
 * Typed answers in the scenario tools are compared after normalizeResponseText,
 * which drops every character that is not a letter, a digit or + - . /. An
 * accepted unit "$" therefore normalized to "", and so did "?", "€", "%" or
 * "!!!": any of them was marked right as the unit of a cost. Found by the
 * 2026-12-05 audit of Algebra I M3 T2 L1 (PR 13 and Honors PR 9, "What does
 * the solution (4, 56) mean?", y unit "dollars" or "$"), which students are
 * using now.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { compileTeacherImport } from '../../scripts/check-teacher-import.mjs';
import { gradeServerResponse, gradeToolWork } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { buildToolResponse } from '../../functions/shared/serverGrading/toolResponseContract.mjs';
import { pointMeaningWork } from '../../functions/shared/toolMath/scenario/scenarioWork.mjs';
import { matchesAcceptedText, responseTextKey } from '../../functions/shared/toolMath/scenario/scenarioResponseUtils.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const LESSON = 'teacher-import-jsons/algebra1-module3/T2_L1_Solving_Systems_by_Graphing.json';
const plans = compileTeacherImport(readFileSync(path.join(ROOT, LESSON), 'utf8')).questions.find((question) => question.questionId === 'm3t2l1-pr-13');

const yUnitVerdict = (yUnit) => {
  const work = pointMeaningWork({ xQuantityId: 'months', xValue: '4', xUnit: 'months', yQuantityId: 'cost', yValue: '56', yUnit });
  const browser = gradeToolWork({ toolId: 'contextInterpretation', question: plans, work });
  const server = gradeServerResponse({ question: plans, response: JSON.parse(JSON.stringify(buildToolResponse({ question: plans, toolId: 'contextInterpretation', work }))) });
  assert.equal(server.isCorrect, browser.isCorrect, `${yUnit}: the server and the screen agree`);
  return { whole: server.isCorrect, unit: server.parts.find((part) => part.id === 'meaning-y-unit')?.isCorrect };
};

test('the streaming plans: "$" and "dollars" are the cost\'s unit; "?", "€", "%" and "!!!" are not', () => {
  assert.ok(plans, 'the question is in the lesson');
  ['dollars', 'Dollars', '$'].forEach((unit) => assert.deepEqual(yUnitVerdict(unit), { whole: true, unit: true }, unit));
  ['?', '€', '%', '£', '!!!', '°', '*', 'hours'].forEach((unit) => assert.deepEqual(yUnitVerdict(unit), { whole: false, unit: false }, unit));
});

test('symbol-only text is compared as typed; words still ignore case, spacing and punctuation', () => {
  assert.equal(matchesAcceptedText('$', ['$']), true);
  assert.equal(matchesAcceptedText(' $ ', ['$']), true);
  assert.equal(matchesAcceptedText('%', ['$']), false);
  assert.equal(matchesAcceptedText('Dollars!', ['dollars']), true);
  assert.equal(responseTextKey(''), '');
  assert.equal(responseTextKey('   '), '');
});
