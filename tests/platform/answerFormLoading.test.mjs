/*
 * THE FORM RULE BEFORE IT IS IN (answerForm, the owner's Q51 and Q52;
 * src/platform/interaction/useAnswerFormRules.js).
 *
 * The rule is on no first-load path: a screen with a box that asks for a form
 * loads it when it mounts. Until it is in, an entry in such a box is held back
 * with ANSWER_FORM_LOADING on every screen (lesson, Path, Live Challenge, Test
 * Cycle), so nothing is checked or sent unjudged; a box without the setting
 * is not touched. This file runs in its own process, so the rule starts out
 * not loaded (answerFormRules.test.mjs reads the screens once it is).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
  ANSWER_FORM_LOADING,
  answerFormHold,
  asksForAnswerForm,
  loadAnswerForms,
  loadedAnswerForms,
  withAnswerFormsApplied,
} from '../../src/platform/interaction/useAnswerFormRules.js';
import { formatProblemForResponse } from '../../src/platform/interaction/answerShapeGuard.js';
import { pathEntryProblem, pathResponseComplete } from '../../src/platform/path/pathResponseEntry.js';
import { liveChallengeEntryProblem, liveChallengeResponseComplete } from '../../src/platform/liveChallenge/liveChallengeEntry.js';
import * as answerFormGrading from '../../functions/shared/answerFormGrading.mjs';
import {
  PREFLIGHT_ANSWER_FORMS_CHECKING, PREFLIGHT_ANSWER_FORMS_FAILED, PREFLIGHT_READY_TO_CREATE, PREFLIGHT_READY_TO_SAVE,
  asksForAnswerForms, loadPreflightAnswerForms, preflightAnswerFormGate, preflightAnswerFormsLoaded, preflightReadyLine,
  settlePreflightAnswerForms,
  validateQuestionGradingContracts,
} from '../../src/platform/grading/gradingContract.js';
import { compileTeacherImport } from '../../scripts/check-teacher-import.mjs';
import { summarizePreflightReadiness } from '../../src/components/teacher/preflightSteps.js';

const fraction = { id: 'f', label: 'As a fraction', answer: '1/4', inputProfile: 'number', answerForm: 'fraction' };
const complex = { id: 'c', label: 'Simplified complex number', answer: '2i', inputProfile: 'expression', answerForm: 'complexStandardForm' };
const plain = { id: 'p', label: 'Value', answer: '0.25', inputProfile: 'number' };
const polynomial = { id: 's', label: 'Simplified', answer: 'x^2+1', inputProfile: 'expression', answerForm: 'simplifiedPolynomial' };

test('before the rule is in, every screen holds an entry in a box that asks for a form, and only there', () => {
  assert.equal(loadedAnswerForms(), null);
  for (const field of [fraction, complex]) {
    assert.equal(asksForAnswerForm(field), true);
    // In the form or not: it cannot be told yet, so it waits.
    for (const value of [field.answer, '0.25', 'i+i']) {
      assert.equal(answerFormHold(field, value), ANSWER_FORM_LOADING, value);
      assert.equal(formatProblemForResponse(field, value), ANSWER_FORM_LOADING, value);
      assert.equal(pathEntryProblem(field, value), ANSWER_FORM_LOADING, value);
      assert.equal(pathResponseComplete([field], { [field.id]: value }), false, value);
      assert.match(liveChallengeEntryProblem('math', value, field), new RegExp(ANSWER_FORM_LOADING.replace(/[.:]/g, '\\$&')), value);
      assert.equal(liveChallengeResponseComplete([{ id: field.id, kind: 'math', answerForm: field.answerForm }], { [field.id]: value }), false, value);
    }
    // An empty box is unanswered, not waiting.
    assert.equal(answerFormHold(field, ''), '');
    assert.equal(answerFormHold(field, '   '), '');
  }
  // A box without the setting, or with another one, never waits.
  for (const field of [plain, polynomial, {}, undefined]) {
    assert.equal(asksForAnswerForm(field), false);
    assert.equal(answerFormHold(field, '0.25'), '');
  }
  assert.equal(formatProblemForResponse(plain, '0.25'), '');
  assert.equal(pathEntryProblem(plain, '0.25'), '');
  assert.equal(pathResponseComplete([plain], { p: '0.25' }), true);
  assert.equal(liveChallengeEntryProblem('math', '0.25', plain), '');
  // Until the rule is in, the screen's marking step reports no part in a box
  // that asks for a form as right, nor the question (the audit's item d); a
  // question with no such box comes back as it came.
  const marked = { isComplete: false, isCorrect: true, parts: [{ id: 'f', isCorrect: true, credit: 1, response: '1/4' }, { id: 'p', isCorrect: true, credit: 1, response: '0.25' }] };
  const waiting = withAnswerFormsApplied({ answerFields: [fraction, plain] }, marked);
  assert.equal(waiting.isCorrect, false);
  assert.deepEqual(waiting.parts.map((part) => [part.id, part.isCorrect, part.credit]), [['f', false, 0], ['p', true, 1]]);
  assert.equal(waiting.isComplete, false);
  const unformed = { isComplete: true, isCorrect: true, parts: [{ id: 'p', isCorrect: true, credit: 1, response: '0.25' }] };
  assert.equal(withAnswerFormsApplied({ answerFields: [plain, polynomial] }, unformed), unformed);
  assert.equal(withAnswerFormsApplied({}, unformed), unformed);
});

// Create, as the Pre-Flight screen decides it: the review's readiness, and
// the form gate (LessonPreflightModal.jsx canCreate; pinned below).
const lessonText = (name) => fs.readFileSync(new URL(`../../teacher-import-jsons/algebra2-honors-radicals/${name}.json`, import.meta.url), 'utf8');
const canCreate = (text, status) => {
  const { parsed, model } = compileTeacherImport(text);
  const readiness = summarizePreflightReadiness({ blockers: [], validationErrors: model.errors, bundleIsValid: model.isValid });
  return readiness.canCreate && !preflightAnswerFormGate({ asks: asksForAnswerForms(parsed.assignmentV5), status }).blocked;
};
const FORMED = lessonText('L1_nth_Roots');
// One key outside its box's form: `5+1-9i` where `2i` was (complexStandardForm).
const OUT_OF_FORM = FORMED.replace('"answer": "2i",', '"answer": "5+1-9i",');
const UNFORMED = lessonText('L2_Operations_with_Radical_Expressions');

test('Create waits for the form rule where a box asks for one: blocked while it loads and if it fails, and once it is in only for a key outside its form (the audit of the pair)', async () => {
  assert.notEqual(OUT_OF_FORM, FORMED);
  assert.equal(asksForAnswerForms(compileTeacherImport(FORMED).parsed.assignmentV5), true);
  assert.equal(asksForAnswerForms(compileTeacherImport(UNFORMED).parsed.assignmentV5), false);
  assert.equal(preflightAnswerFormsLoaded(), false);
  // Before it is in: blocked, saying so, even for the key outside its form,
  // which Pre-Flight cannot read yet.
  assert.deepEqual(preflightAnswerFormGate({ asks: true, status: 'loading' }), { blocked: true, message: PREFLIGHT_ANSWER_FORMS_CHECKING, retry: false });
  assert.equal(PREFLIGHT_ANSWER_FORMS_CHECKING, 'Still checking the answer keys…');
  assert.equal(canCreate(FORMED, 'loading'), false);
  assert.equal(canCreate(OUT_OF_FORM, 'loading'), false);
  assert.deepEqual(compileTeacherImport(OUT_OF_FORM).model.errors, [], 'the key is not read before the rule is in');
  // A failed load: blocked, with a Retry.
  assert.deepEqual(preflightAnswerFormGate({ asks: true, status: 'failed' }), { blocked: true, message: PREFLIGHT_ANSWER_FORMS_FAILED, retry: true });
  assert.equal(canCreate(FORMED, 'failed'), false);
  // No box asks for a form: as before, whatever the rule is doing.
  for (const status of ['loading', 'failed', 'ready']) {
    assert.deepEqual(preflightAnswerFormGate({ asks: false, status }), { blocked: false, message: '', retry: false });
    assert.equal(canCreate(UNFORMED, status), true, status);
  }
  // The gate turns 'ready' only once the rule is really in: a load that
  // settles without bringing it in, or fails, leaves it 'failed' (a Retry).
  assert.equal(await settlePreflightAnswerForms(() => Promise.resolve()), 'failed');
  assert.equal(await settlePreflightAnswerForms(() => Promise.reject(new Error('offline'))), 'failed');
  assert.equal(await settlePreflightAnswerForms(() => { throw new Error('offline'); }), 'failed');
  assert.equal(preflightAnswerFormsLoaded(), false);
  // Once it is in: the good keys pass, the key outside its form blocks Create by name.
  assert.equal(await settlePreflightAnswerForms(), 'ready');
  assert.equal(preflightAnswerFormsLoaded(), true);
  assert.equal(canCreate(FORMED, 'ready'), true);
  assert.equal(canCreate(OUT_OF_FORM, 'ready'), false);
  assert.ok(compileTeacherImport(OUT_OF_FORM).model.errors.some((e) => /but its key "5\+1-9i" is not written that way/.test(e)));
  assert.equal(canCreate(UNFORMED, 'ready'), true);
});

test('the footer\'s ready line never says "Ready to create" while the form gate holds Create back (the lanes lead\'s ruling)', () => {
  const line = (asks, status, isUpdateMode = false) => preflightReadyLine({ isUpdateMode, gate: preflightAnswerFormGate({ asks, status }) });
  // An assignment with a box that asks for a form: the gate's line while it loads or failed, the usual line once it is in.
  assert.equal(line(true, 'loading'), 'Still checking the answer keys…');
  assert.equal(line(true, 'failed'), PREFLIGHT_ANSWER_FORMS_FAILED);
  assert.equal(line(true, 'ready'), 'Ready to create. These reviewed choices are what MathMaster will publish.');
  assert.equal(line(true, 'loading', true), 'Still checking the answer keys…');
  assert.equal(line(true, 'ready', true), 'Ready to save. These reviewed choices will update this assignment.');
  // One with none: the line of b7edad65c, in every state.
  for (const status of ['loading', 'failed', 'ready']) {
    assert.equal(line(false, status), PREFLIGHT_READY_TO_CREATE, status);
    assert.equal(line(false, status, true), PREFLIGHT_READY_TO_SAVE, status);
  }
  const modal = fs.readFileSync(new URL('../../src/components/teacher/LessonPreflightModal.jsx', import.meta.url), 'utf8');
  assert.match(modal, /\{readiness\.total === 0\n\s+\/\/ [^\n]*\n\s+\? preflightReadyLine\(\{ isUpdateMode, gate: answerFormGate \}\)/);
  assert.match(modal, /\{readiness\.total === 0 && answerFormGate\.retry && \(\n\s+<button type="button" onClick=\{retryAnswerForms\}/);
  // The gate's own line is drawn apart only beside things still to fix, so it is never said twice.
  assert.match(modal, /\{answerFormGate\.message && readiness\.total > 0 && \(/);
  assert.doesNotMatch(modal, /'Ready to create\. These reviewed choices/);
});

test('the Pre-Flight screen: Create waits on the gate, a failed load is shown with a Retry, and nothing is loaded for an assignment with no such box', () => {
  const modal = fs.readFileSync(new URL('../../src/components/teacher/LessonPreflightModal.jsx', import.meta.url), 'utf8');
  assert.match(modal, /&& \(!testCyclePreview \|\| \(serverCyclePreflight\?\.loading === false && serverCyclePreflight\.blocked !== true\)\)\n {4}\/\/ [^\n]*\n {4}&& !answerFormGate\.blocked;/);
  assert.match(modal, /const answerFormGate = preflightAnswerFormGate\(\{ asks: asksForForms, status: answerFormsStatus \}\);/);
  assert.match(modal, /const asksForForms = useMemo\(\(\) => asksForAnswerForms\(workingAssignmentV5\), \[workingAssignmentV5\]\);/);
  assert.match(modal, /if \(!asksForForms \|\| answerFormsStatus === 'ready'\) return undefined;/);
  assert.match(modal, /settlePreflightAnswerForms\(\)\.then\(\(status\) => \{ if \(live\) setAnswerFormsStatus\(status\); \}\);/);
  assert.doesNotMatch(modal, /setAnswerFormsStatus\('ready'\)/, 'the screen never sets ready itself');
  assert.match(modal, /\}, \[asksForForms, answerFormsAttempt\]\);/);
  assert.match(modal, /<button type="button" onClick=\{retryAnswerForms\}[^>]*>Retry<\/button>/);
  assert.match(modal, /const retryAnswerForms = \(\) => \{ setAnswerFormsStatus\('loading'\); setAnswerFormsAttempt\(\(count\) => count \+ 1\); \};/);
  assert.match(modal, /\{answerFormGate\.message && readiness\.total > 0 && \(/);
});

test('Pre-Flight reads a box\'s keys against its form once the rule is in, which its screen has before it draws', async () => {
  const question = (field) => ({ type: 'multiAnswer', prompt: 'Give it.', answerFields: [{ id: 'f', label: 'Answer', ...field }] });
  // Before the rule is in, the key is not read (the test above).
  await loadPreflightAnswerForms();
  const after = validateQuestionGradingContracts(question({ answer: '0.5', answerForm: 'fraction' }));
  assert.ok(after.errors.some((e) => /but its key "0\.5" is not written that way/.test(e)));
  assert.deepEqual(validateQuestionGradingContracts(question({ answer: '1/2', answerForm: 'fraction' })).errors.filter((e) => /answerForm/.test(e)), []);
});

test('the rule loads once; a failed load is tried again, and the boxes wait until it is in', async () => {
  const failed = new Error('offline');
  await assert.rejects(loadAnswerForms(() => Promise.reject(failed)), failed);
  assert.equal(loadedAnswerForms(), null);
  assert.equal(answerFormHold(fraction, '0.25'), ANSWER_FORM_LOADING);
  let loads = 0;
  const load = () => { loads += 1; return import('../../functions/shared/answerFormGrading.mjs'); };
  const [first, second] = await Promise.all([loadAnswerForms(load), loadAnswerForms(load)]);
  assert.equal(loads, 1);
  assert.equal(first, second);
  assert.equal(first, answerFormGrading);
  assert.equal(loadedAnswerForms(), answerFormGrading);
  assert.equal(await loadAnswerForms(() => { throw new Error('not called again'); }), answerFormGrading);
  // Once in: the rule's own sentence, and nothing for an entry in the form.
  assert.equal(answerFormHold(fraction, '1/4'), '');
  assert.match(answerFormHold(fraction, '0.25'), /Write it as a fraction/);
  assert.match(answerFormHold(complex, 'i+i'), /Combine the real parts and the imaginary parts/);
  assert.equal(answerFormHold(plain, '0.25'), '');
  const marked = { isCorrect: true, parts: [{ id: 'f', isCorrect: true, credit: 1, response: '0.25' }] };
  assert.equal(withAnswerFormsApplied({ answerFields: [fraction] }, marked).isCorrect, false);
});

test('each screen with a box that asks for a form loads the rule when it mounts, and its Check waits for it', () => {
  const read = (file) => fs.readFileSync(new URL(`../../src/${file}`, import.meta.url), 'utf8');
  assert.match(read('MultiAnswerGrader.jsx'), /const answerForms = useAnswerFormRules\(safeFields\);/);
  assert.match(read('MultiAnswerGrader.jsx'), /\[safeFields, answers, answerForms\.rules\]\);/);
  assert.match(read('components/student/PathResponseFields.jsx'), /useAnswerFormRules\(fields\);/);
  assert.match(read('components/student/PathSessionPlayer.jsx'), /useAnswerFormRules\(questionInstance\?\.responseFields\);/);
  assert.match(read('components/liveChallenge/LiveChallengeFieldQuestion.jsx'), /useAnswerFormRules\(authoredFields\);/);
  assert.match(read('components/question/RichQuestionRuntime.jsx'), /useAnswerFormRules\(authoredFields\);/);
  const hook = read('platform/interaction/useAnswerFormRules.js');
  // Tried again after a failed load; never marks without the rule.
  assert.match(hook, /setTimeout\(\(\) => \{ if \(live\) setAttempt\(\(count\) => count \+ 1\); \}, 3000\)/);
  assert.match(hook, /\[needed, rules, attempt\]\);/);
  // A secure Test (navigationMode) does not add "As it stands it cannot be
  // marked right." to the loading sentence: it is no verdict on the entry.
  const runtime = read('components/question/RichQuestionRuntime.jsx');
  assert.match(runtime, /message && navigationMode && message !== ANSWER_FORM_LOADING \? `\$\{message\} As it stands it cannot be marked right\.` : message/);
  // The Pre-Flight screen loads the rule when it opens; when it is in, the
  // reviewed assignment, and so the Pre-Flight model, is built again.
  const preflight = read('components/teacher/LessonPreflightModal.jsx');
  assert.match(preflight, /settlePreflightAnswerForms\(\)\.then\(\(status\) => \{ if \(live\) setAnswerFormsStatus\(status\); \}\);/);
  assert.match(preflight, /buildPreflightReviewedAssignmentV5\(workingAssignmentV5, draft\),[\s\S]{0,200}\[workingAssignmentV5, draft, answerFormsReady\]/);
});
