// A BOX MAY ASK FOR A FORM ON TOP OF THE VALUE (the owner, Q51 and Q52,
// 2026-12-20; functions/shared/answerFormRules.mjs).
//
//   complexStandardForm  one complex number with nothing left to combine or
//                        multiply, in either order; the key's own `6+(-9)*i`.
//   fraction             a fraction, a mixed number or a whole number; never a
//                        decimal or a calculation.
//
// Only a box with the setting is read this way. The screen holds an entry not
// in the form back with a sentence (no try is spent); the graders refuse the
// same entries; screen and server agree; a box without the setting is graded
// as before.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';

import * as rules from '../../functions/shared/answerFormRules.mjs';
import { matchesFieldAnswer } from '../../functions/shared/answerUtils.mjs';
import { gradeMultiAnswerResponse, normalizeOrdinaryResponse } from '../../functions/shared/ordinaryResponseGrading.mjs';
import { withAnswerForms } from '../../functions/shared/answerFormGrading.mjs';
import { ANSWER_FORM_SETTINGS, loadAnswerForms, loadedAnswerForms } from '../../src/platform/interaction/useAnswerFormRules.js';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { deliveredQuestionForGrading } from '../../functions/shared/serverGrading/deliveredQuestion.mjs';
import { formatProblemForResponse } from '../../src/platform/interaction/answerShapeGuard.js';
import { pathEntryProblem, pathResponseComplete } from '../../src/platform/path/pathResponseEntry.js';
import { liveChallengeEntryProblem, liveChallengeResponseComplete } from '../../src/platform/liveChallenge/liveChallengeEntry.js';
import { loadPreflightAnswerForms, preflightAnswerFormsLoaded, validateQuestionGradingContracts } from '../../src/platform/grading/gradingContract.js';
import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import { resolveFamilyPreviewInstance } from '../../functions/shared/questionFamilyInstance.mjs';

const require = createRequire(import.meta.url);
const mathPath = require('../../functions/lib/mathPath.js');

// The screens load the rule when a box that asks for a form is on screen
// (useAnswerFormRules.js); these tests read the screens once it is in. What
// they do before it is in: answerFormLoading.test.mjs.
await loadAnswerForms();

const COMPLEX_RIGHT = ['6+(-9)*i', '6-9i', '6+-9i', '-9i+6', '6+(-9)i', '6 - 9i', '6-9\\cdot i', '6-9i.',
  // The coefficient after `i`, as the graders take it today (the integrator's ruling).
  '6-i*9', '6+i(-9)', '6+i*(-9)', '6+i*-9', '6-i9', '-i*9+6', 'i(-9)+6', '6-i\\cdot 9'];
const COMPLEX_HELD = ['5+1+(-9)i', '(3+(-9)i)+(3+(0)i)', '6-9i+0', '-9i+6+0', '-10i+i+6', '3+3-9i'];

test('the rule module: the two forms, and nothing but a box\'s own setting turns them on', () => {
  assert.deepEqual([...rules.ANSWER_FORM_RULES], ['complexStandardForm', 'fraction']);
  for (const value of [...COMPLEX_RIGHT, '0+(4)*i', '61+0*i', '61', '2i', '-2i', 'i', '-i', '0+4i', '2i+0', '0i+5', '-9*i+0', '0*i+58', '(2i)', '(6-9i)', '\\left(6-9i\\right)']) {
    assert.equal(rules.isComplexStandardForm(value.replace(/\.$/, '')), true, value);
  }
  for (const value of [...COMPLEX_HELD, 'i+i', '(-3+(-4)i)(3+(-6)i)', '\\sqrt{4}i', '2*3i', '(2)+(3i)', '(6-9i)+(1)', '((2i)']) {
    assert.equal(rules.isComplexStandardForm(value), false, value);
  }
  // One imaginary term: its coefficient before or after `i`, with or without
  // a product sign; a power or a root of `i` is not a number yet.
  for (const value of ['i-2', '2i', '2*i', '2\\cdot i', 'i2', 'i*2', 'i\\cdot 2', 'i(2)', 'i*(2)', 'i*-2', '(-2)i', '-i', 'i']) {
    assert.equal(rules.isComplexStandardForm(value), true, value);
  }
  for (const value of ['()', 'i^2', 'ii', 'i2i', 'i\\sqrt{4}', '2\\sqrt{-1}', '6-i*9i']) {
    assert.equal(rules.isComplexStandardForm(value), false, value);
  }
  // The sentence says what the entry lacks.
  const complexBox = { answerForm: 'complexStandardForm' };
  for (const value of ['i+i', '5+1+(-9)i', '-10i+i+6', '3+3-9i']) {
    assert.equal(rules.complexStandardFormIssue(value), 'combine', value);
    assert.match(rules.answerFormMessage(complexBox, value), /^Combine the real parts and the imaginary parts/, value);
  }
  for (const value of ['\\sqrt{4}i', '2\\sqrt{-1}', '2*3i', 'i^2', '(-3+(-4)i)(3+(-6)i)']) {
    assert.equal(rules.complexStandardFormIssue(value), 'simplify', value);
    assert.equal(rules.answerFormMessage(complexBox, value), 'Simplify it to one number, a + bi.', value);
  }
  for (const value of ['12/100', '3/25', '1', '-5/7', '\\frac{1}{25}', '-\\frac{5}{7}', '2 1/9', '2\\frac{1}{9}', '(3/25)']) {
    assert.equal(rules.isFractionForm(value), true, value);
  }
  for (const value of ['0.25', '1.0', '.04', '5^{-2}', '1/5^2', '1/25+0', '(1/5)+(1/5)']) assert.equal(rules.isFractionForm(value), false, value);
  // No setting, no rule: an `i` or the word "fraction" turns nothing on.
  assert.equal(rules.answerFormProblem({ label: 'Simplified complex number' }, 'i+i'), null);
  assert.equal(rules.answerFormProblem({ label: 'As a fraction' }, '0.25'), null);
  // The key as written is never refused.
  assert.equal(rules.answerFormProblem({ answerForm: 'complexStandardForm' }, '6+(-9)*i+0', ['6+(-9)*i+0']), null);
});

test('mathPath, the screens\' loader and Pre-Flight keep the same list of forms as the rule module', () => {
  for (const [file, name] of [['../../functions/lib/mathPath.js', 'ANSWER_FORM_RULES'], ['../../src/platform/grading/gradingContract.js', 'ANSWER_FORM_SETTINGS']]) {
    const source = fs.readFileSync(new URL(file, import.meta.url), 'utf8');
    const listed = new RegExp(`const ${name} = Object\\.freeze\\((\\[[^\\]]*\\])\\)`).exec(source);
    assert.ok(listed, `${file} lists the forms`);
    assert.deepEqual(JSON.parse(listed[1].replace(/'/g, '"')), [...rules.ANSWER_FORM_RULES], file);
  }
  assert.deepEqual([...ANSWER_FORM_SETTINGS], [...rules.ANSWER_FORM_RULES]);
  assert.equal(loadedAnswerForms().answerFormMessage, rules.answerFormMessage);
});

const pathQuestion = (field) => ({ id: 'q', prompt: 'Give it.', questionType: 'response', responseFields: [{ id: 'f', label: 'Answer', ...field }] });
// The plan's private grading, and the question as the student's device gets it.
const pathPlan = async (field) => ({
  ...(await mathPath.buildIssuePlan(pathQuestion(field))),
  question: mathPath.buildSanitizedQuestion(pathQuestion(field)),
});
const pathGrade = async (field, value) => {
  const plan = await pathPlan(field);
  return (await mathPath.gradePathToolResponse(plan.privateGrading, { responses: { f: value } })).isCorrect;
};

test('a Path box with complexStandardForm: the grader takes standard form in either order and refuses what is left to combine; the screen holds the same back', async () => {
  const complex = { label: 'Simplified complex number', inputProfile: 'expression', expected: '6+(-9)*i', answerForm: 'complexStandardForm' };
  const plan = await pathPlan(complex);
  assert.equal(plan.privateGrading.fields[0].answerForm, 'complexStandardForm');
  const publicField = plan.question.responseFields[0];
  assert.equal(publicField.answerForm, 'complexStandardForm');
  for (const value of COMPLEX_RIGHT) {
    assert.equal(await pathGrade(complex, value), true, value);
    assert.equal(pathEntryProblem(publicField, value), '', value);
  }
  for (const value of COMPLEX_HELD) {
    assert.equal(await pathGrade(complex, value), false, value);
    assert.match(pathEntryProblem(publicField, value), /^(Combine the real parts and the imaginary parts|Simplify it to one number)/, value);
    assert.equal(pathEntryProblem(publicField, value), rules.answerFormMessage(publicField, value), value);
    assert.equal(pathResponseComplete([publicField], { f: value }), false, value);
  }
  // A wrong value in standard form is not held back: it is a wrong answer.
  assert.equal(pathEntryProblem(publicField, '6+9i'), '');
  assert.equal(await pathGrade(complex, '6+9i'), false);
  // Pure real and pure imaginary keys.
  const real = { ...complex, expected: '61+0*i' };
  for (const [value, right] of [['61', true], ['61+0i', true], ['61+0*i', true], ['0i+61', true], ['60+1', false]]) assert.equal(await pathGrade(real, value), right, value);
  const imaginary = { ...complex, expected: '0+(4)*i' };
  for (const [value, right] of [['4i', true], ['0+4i', true], ['0+(4)*i', true], ['4i+0', true], ['2i+2i', false]]) assert.equal(await pathGrade(imaginary, value), right, value);
});

test('without the setting a Path box is graded as before: the copied sum is still taken', async () => {
  const plain = { label: 'Simplified complex number', inputProfile: 'expression', expected: '6+(-9)*i' };
  const plan = await pathPlan(plain);
  assert.equal('answerForm' in plan.privateGrading.fields[0], false);
  assert.equal('answerForm' in plan.question.responseFields[0], false);
  assert.equal(await pathGrade(plain, '5+1+(-9)i'), true);
  assert.equal(pathEntryProblem(plan.question.responseFields[0], '5+1+(-9)i'), '');
  // A setting the platform does not know is not stored or read.
  const unknown = await pathPlan({ ...plain, answerForm: 'somethingElse' });
  assert.equal('answerForm' in unknown.privateGrading.fields[0], false);
});

test('a Path box with fraction: a decimal is refused and held back; any equal fraction, and a whole number for a whole value, is right', async () => {
  const fraction = { label: 'Answer', inputProfile: 'number', expected: '12/100', answerForm: 'fraction' };
  const publicField = (await pathPlan(fraction)).question.responseFields[0];
  for (const value of ['12/100', '3/25', '\\frac{3}{25}', '\\frac{12}{100}', '3/25.']) {
    assert.equal(await pathGrade(fraction, value), true, value);
    assert.equal(pathEntryProblem(publicField, value), '', value);
  }
  for (const value of ['0.12', '.12', '12/100+0']) {
    assert.equal(await pathGrade(fraction, value), false, value);
    assert.match(pathEntryProblem(publicField, value), /Write it as a fraction/, value);
  }
  // A mixed number is a fraction too, where the question allows one.
  const improper = { ...fraction, expected: '19/9' };
  const improperPublic = (await pathPlan(improper)).question.responseFields[0];
  for (const value of ['2 1/9', '2\\frac{1}{9}', '19/9']) {
    assert.equal(await pathGrade(improper, value), true, value);
    assert.equal(pathEntryProblem(improperPublic, value), '', value);
  }
  const whole = { ...fraction, expected: '100/100' };
  assert.equal(await pathGrade(whole, '1'), true);
  assert.equal(await pathGrade(whole, '100/100'), true);
  assert.equal(await pathGrade(whole, '1.0'), false);
  // Without the setting the decimal is right, as today.
  assert.equal(await pathGrade({ ...fraction, answerForm: undefined }, '0.12'), true);
});

const lessonVerdicts = (field, value) => {
  const question = deliveredQuestionForGrading({ type: 'multiAnswer', prompt: 'Give it.', answerFields: [{ id: 'f', ...field }] });
  // The screen marks as src/MultiAnswerGrader.jsx does (pinned below).
  const screen = withAnswerForms(question, gradeMultiAnswerResponse(question, { f: value }));
  const response = JSON.parse(JSON.stringify(normalizeOrdinaryResponse({ question, answerState: { parts: screen.parts } })));
  const server = gradeServerResponse({ question, response });
  return {
    held: formatProblemForResponse(question.answerFields[0], value),
    screen: screen.parts.find((part) => part.id === 'f').isCorrect,
    server: server.parts.find((part) => part.id === 'f').isCorrect,
  };
};

test('a lesson box: the shape guard holds back exactly what the screen and the server refuse for its form, and they agree', () => {
  const complex = { label: '√(−4) =', answer: '2i', type: 'math', answerForm: 'complexStandardForm' };
  for (const [value, right] of [['2i', true], ['0+2i', true], ['2i.', true], ['2i+0', true], ['i+i', false], ['3i-i', false]]) {
    const verdict = lessonVerdicts(complex, value);
    assert.equal(verdict.screen, right, `screen ${value}`);
    assert.equal(verdict.server, right, `server ${value}`);
    assert.equal(verdict.held === '', right, `held ${value}`);
  }
  const fraction = { label: '5^(−2) as a fraction', answer: '1/25', inputProfile: 'number', answerForm: 'fraction' };
  for (const [value, right] of [['1/25', true], ['\\frac{1}{25}', true], ['2/50', true], ['0.04', false], ['.04', false]]) {
    const verdict = lessonVerdicts(fraction, value);
    assert.equal(verdict.screen, right, `screen ${value}`);
    assert.equal(verdict.server, right, `server ${value}`);
    assert.equal(verdict.held === '', right, `held ${value}`);
  }
  assert.match(lessonVerdicts(fraction, '0.04').held, /Write it as a fraction/);
  // A fraction is never asked in lowest terms by this setting (Q52), even where
  // the prompt says "in simplest form" (the DOL5 review): as on main.
  for (const [answer, value] of [['-7/3', '-14/6'], ['3/25', '6/50']]) {
    const verdict = lessonVerdicts({ ...fraction, answer }, value);
    assert.deepEqual([verdict.screen, verdict.server, verdict.held], [true, true, ''], value);
  }
  assert.match(lessonVerdicts(complex, 'i+i').held, /Combine the real parts and the imaginary parts/);
  // Without the setting: as today.
  assert.equal(lessonVerdicts({ ...fraction, answerForm: undefined }, '0.04').server, true);
  assert.equal(lessonVerdicts({ ...fraction, answerForm: undefined }, '0.04').held, '');
  assert.equal(matchesFieldAnswer('i+i', { ...complex, answerForm: undefined }), matchesFieldAnswer('i+i', { label: '√(−4) =', answer: '2i', type: 'math' }));
});

test('the form is applied where a lesson answer is marked, and only to a part not written in it', () => {
  // The multi-answer screen and the server's dispatch apply it; the shared
  // field grader, on every student's first load, does not carry it.
  const screenSource = fs.readFileSync(new URL('../../src/MultiAnswerGrader.jsx', import.meta.url), 'utf8');
  assert.match(screenSource, /withAnswerFormsApplied\(\s*\{ answerFields: safeFields \},\s*gradeMultiAnswerResponse\(\{ \.\.\.question, answerFields: safeFields \}, answers, \{ followThrough: followThroughRules \}\),\s*\)/);
  assert.match(screenSource, /const answerForms = useAnswerFormRules\(safeFields\);/);
  const serverSource = fs.readFileSync(new URL('../../functions/shared/serverGrading/questionResponseGrading.mjs', import.meta.url), 'utf8');
  assert.match(serverSource, /withAnswerForms\(question, gradeOrdinaryResponse\(\{ question, response, followThrough \}\)\)/);
  for (const file of ['../../functions/shared/answerUtils.mjs', '../../functions/shared/ordinaryResponseGrading.mjs', '../../functions/shared/ordinaryResponse.mjs', '../../functions/shared/pairKeyReader.mjs']) {
    assert.doesNotMatch(fs.readFileSync(new URL(file, import.meta.url), 'utf8'), /answerForm(Rules|Grading)/, file);
  }
  // Nothing under src/ imports the rule statically: it arrives by a dynamic
  // import, on the screens (useAnswerFormRules.js) and in Pre-Flight
  // (gradingContract.js), so it is on no first-load path.
  const root = new URL('../../src/', import.meta.url);
  const sources = fs.readdirSync(root, { recursive: true }).map(String).filter((file) => /\.(js|jsx|mjs)$/.test(file));
  const read = (file) => fs.readFileSync(new URL(file, root), 'utf8');
  assert.deepEqual(sources.filter((file) => /from\s*'[^']*answerForm(Rules|Grading)\.mjs'/.test(read(file))), []);
  assert.deepEqual(sources.filter((file) => /import\(\s*'[^']*answerForm(Rules|Grading)\.mjs'/.test(read(file))).sort(), ['platform/grading/gradingContract.js', 'platform/interaction/useAnswerFormRules.js']);
  assert.match(fs.readFileSync(new URL('platform/interaction/useAnswerFormRules.js', root), 'utf8'), /import\('\.\.\/\.\.\/\.\.\/functions\/shared\/answerFormGrading\.mjs'\)/);
  const question = {
    type: 'multiAnswer',
    answerFields: [
      { id: 'a', answer: '1/4', answerForm: 'fraction' },
      { id: 'b', answer: '0.25' },
      { id: 'c', answer: '2i', answerForm: 'complexStandardForm' },
    ],
  };
  const outcome = (a, b, c) => gradeMultiAnswerResponse(question, { a, b, c });
  // In form: the very same object comes back.
  const right = outcome('1/4', '0.25', '2i');
  assert.equal(right.isCorrect, true);
  assert.equal(withAnswerForms(question, right), right);
  // A decimal in the fraction box: that part, and the question, are wrong.
  const decimal = withAnswerForms(question, outcome('0.25', '0.25', '2i'));
  assert.deepEqual(decimal.parts.map((part) => [part.id, part.isCorrect, part.credit]), [['a', false, 0], ['b', true, 1], ['c', true, 1]]);
  assert.equal(decimal.isCorrect, false);
  assert.equal(decimal.isComplete, true);
  // A part already wrong, or a box without the setting, is left as it was.
  const wrong = outcome('1/3', '1/4', 'i+i');
  assert.deepEqual(withAnswerForms(question, wrong).parts, wrong.parts.map((part) => (part.id === 'c' ? { ...part, isCorrect: false, credit: 0 } : part)));
  // The key's own spelling and one trailing full stop are never refused.
  assert.equal(withAnswerForms({ answerFields: [{ id: 'k', answer: '6+(-9)*i', answerForm: 'complexStandardForm' }] }, { isCorrect: true, parts: [{ id: 'k', isCorrect: true, credit: 1, response: '6+(-9)*i' }] }).isCorrect, true);
  assert.equal(withAnswerForms({ answerFields: [{ id: 'k', answer: '1/4', answerForm: 'fraction' }] }, { isCorrect: true, parts: [{ id: 'k', isCorrect: true, credit: 1, response: '1/4.' }] }).isCorrect, true);
  // An entry written exactly as a key is never refused, even a key that is
  // not in the form (the content tests below name such a key; it is not
  // graded wrong here).
  const keyedDecimal = { answerFields: [{ id: 'k', answer: '0.25', answerForm: 'fraction' }] };
  assert.equal(withAnswerForms(keyedDecimal, { isCorrect: true, parts: [{ id: 'k', isCorrect: true, credit: 1, response: '0.25' }] }).isCorrect, true);
  assert.equal(withAnswerForms(keyedDecimal, { isCorrect: true, parts: [{ id: 'k', isCorrect: true, credit: 1, response: '0.250' }] }).isCorrect, false);
  // No answerFields, or no parts: as it came.

  const bare = { isCorrect: true };
  assert.equal(withAnswerForms({}, bare), bare);
  assert.equal(withAnswerForms(question, bare), bare);
  const marked = { isCorrect: true, parts: [{ id: 'a', isCorrect: true, credit: 1, response: '0.25' }] };
  assert.equal(withAnswerForms({ answerFields: { a: { answerForm: 'fraction' } } }, marked), marked);
});

test('Live Challenge and the Test Cycle screens say it too, before a lock-in', () => {
  const field = { id: 'f', answerForm: 'fraction', inputProfile: 'number' };
  assert.match(liveChallengeEntryProblem('math', '0.25', field), /Write it as a fraction.*cannot be locked in/);
  assert.equal(liveChallengeEntryProblem('math', '1/4', field), '');
  assert.equal(liveChallengeEntryProblem('math', '0.25', { id: 'f' }), '');
  assert.equal(liveChallengeEntryProblem('math', '0.25'), '');
  assert.equal(liveChallengeResponseComplete([{ id: 'f', kind: 'math', answerForm: 'fraction' }], { f: '0.25' }), false);
  assert.equal(liveChallengeResponseComplete([{ id: 'f', kind: 'math', answerForm: 'fraction' }], { f: '1/4' }), true);
  const runtime = fs.readFileSync(new URL('../../src/components/question/RichQuestionRuntime.jsx', import.meta.url), 'utf8');
  assert.match(runtime, /answerFormHold\(field, withoutTrailingFullStop\(responses\[field\.id\]/);
  assert.match(runtime, /useAnswerFormRules\(authoredFields\);/);
  const liveChallenge = fs.readFileSync(new URL('../../src/components/liveChallenge/LiveChallengeFieldQuestion.jsx', import.meta.url), 'utf8');
  assert.match(liveChallenge, /useAnswerFormRules\(authoredFields\);/);
});

test('Pre-Flight, with the form rule loaded teacher-side: a key not in its box\'s form is named; the two forms are supported, another is refused', async () => {
  const question = (field) => ({ type: 'multiAnswer', prompt: 'Give it.', answerFields: [{ id: 'f', label: 'Answer', ...field }] });
  // What it says before the rule is in: answerFormLoading.test.mjs.
  await loadPreflightAnswerForms();
  assert.equal(preflightAnswerFormsLoaded(), true);
  const decimalKey = validateQuestionGradingContracts(question({ answer: '0.5', answerForm: 'fraction' }));
  assert.ok(decimalKey.errors.some((e) => /asks for a fraction \(answerForm "fraction"\), but its key "0\.5" is not written that way/.test(e)), decimalKey.errors.join(' | '));
  assert.ok(validateQuestionGradingContracts(question({ answer: '3+3-9i', type: 'math', answerForm: 'complexStandardForm' })).errors.some((e) => /a complex number in standard form, a \+ bi/.test(e)));
  assert.ok(validateQuestionGradingContracts(question({ answer: '1/2', acceptedAnswers: ['0.5'], answerForm: 'fraction' })).errors.some((e) => /"0\.5"/.test(e)), 'an accepted answer too');
  assert.deepEqual(validateQuestionGradingContracts(question({ answer: '6+(-9)*i', type: 'math', answerForm: 'complexStandardForm' })).errors.filter((e) => /answerForm/.test(e)), []);
  assert.deepEqual(validateQuestionGradingContracts(question({ answer: '1/25', inputProfile: 'number', answerForm: 'fraction' })).errors.filter((e) => /answerForm/.test(e)), []);
  const refused = validateQuestionGradingContracts(question({ answer: '1/25', answerForm: 'decimal' })).errors.find((e) => /unsupported answerForm/.test(e));
  assert.ok(refused);
  assert.match(refused, /"simplifiedPolynomial", "complexStandardForm" and "fraction"/);
});

// Every box in the repository that carries the setting, with its keys: the
// Path bank's (instantiated, three draws a family) and the lessons' (eight
// seats). Pre-Flight names such a key once the rule is in; this reads them all.
const keysOf = (field) => [field.answer, field.expected, ...(Array.isArray(field.accepted) ? field.accepted : []), ...(Array.isArray(field.acceptedAnswers) ? field.acceptedAnswers : [])]
  .filter((key) => typeof key === 'string' || typeof key === 'number').map(String);
// Each lesson question that has such a box, as a student is given it: a
// Question Family drawn on real preview seats (questionFamilyInstance.mjs),
// so the keys are the computed values (negatives, reduced or not), not a
// template.
const LESSON_SEATS = 8;
const lessonDraws = () => {
  const draws = [];
  const root = new URL('../../teacher-import-jsons/', import.meta.url);
  for (const entry of fs.readdirSync(root, { recursive: true }).map(String).filter((name) => name.endsWith('.json'))) {
    const { questions } = parseAssignmentBlueprintText(fs.readFileSync(new URL(entry, root), 'utf8'));
    for (const authored of questions) {
      if (!JSON.stringify(authored).match(/"answerForm":"(complexStandardForm|fraction)"/)) continue;
      const seats = authored.questionFamily
        ? Array.from({ length: LESSON_SEATS }, (_, seat) => resolveFamilyPreviewInstance(authored, { index: seat }))
        : [{ question: authored }];
      seats.forEach((resolved, seat) => {
        assert.ok(resolved?.question, `${entry} ${authored.questionId} seat ${seat}: drawn`);
        for (const field of resolved.question.answerFields || []) {
          if (rules.answerFormRuleOf(field)) draws.push({ entry, id: `${authored.questionId}@${seat}/${field.id}`, field });
        }
      });
    }
  }
  return draws;
};

const lessonBoxes = () => {
  const found = [];
  const walk = (value, file) => {
    if (Array.isArray(value)) value.forEach((entry) => walk(entry, file));
    else if (value && typeof value === 'object') {
      if (rules.answerFormRuleOf(value)) found.push({ file, field: value });
      Object.values(value).forEach((entry) => walk(entry, file));
    }
  };
  const root = new URL('../../teacher-import-jsons/', import.meta.url);
  for (const entry of fs.readdirSync(root, { recursive: true })) {
    if (String(entry).endsWith('.json')) walk(JSON.parse(fs.readFileSync(new URL(String(entry), root), 'utf8')), String(entry));
  }
  return found;
};

test('every key of every box that asks for a form is written in it: the lessons', () => {
  const boxes = lessonBoxes();
  const counts = boxes.reduce((tally, { field }) => ({ ...tally, [field.answerForm]: (tally[field.answerForm] || 0) + 1 }), {});
  // The boxes listed in docs/plans/switch-ledger/notes/answer-checker-form-rules.md.
  assert.deepEqual(counts, { complexStandardForm: 6, fraction: 11 });
  for (const { file, field } of boxes) {
    assert.ok(keysOf(field).length, `${file} ${field.id}: has a key`);
  }
  // Every key as drawn on real seats: no template is left, and each is in its box's form.
  const draws = lessonDraws();
  const keys = draws.flatMap(({ entry, id, field }) => keysOf(field).map((key) => ({ entry, id, field, key })));
  assert.ok(draws.length >= 17 * 2, `${draws.length} drawn boxes`);
  for (const { entry, id, field, key } of keys) {
    assert.doesNotMatch(key, /\{\{|\}\}/, `${entry} ${id}: "${key}" is drawn`);
    assert.equal(rules.answerFormProblem(field, key), null, `${entry} ${id}: "${key}"`);
  }
  // The draws reach the shapes a template hides: a negative key, and a fraction key as computed.
  assert.ok(keys.some(({ key }) => /^-|\+-|\(-/.test(key)), 'a negative key is drawn');
  assert.ok(keys.some(({ field, key }) => field.answerForm === 'fraction' && /^-?\d+\/\d+$/.test(key)), 'a fraction key is drawn');
});

test('every key of every box that asks for a form is written in it: the Path bank', async () => {
  const counts = {};
  for (const file of ['../../drafts/grade6.json', '../../drafts/algebra2.json']) {
    const { documents } = JSON.parse(fs.readFileSync(new URL(file, import.meta.url), 'utf8'));
    for (const document of Array.isArray(documents) ? documents : Object.values(documents)) {
      if (!(document.responseFields || []).some((field) => rules.answerFormRuleOf(field))) continue;
      for (const seed of ['form-1', 'form-2', 'form-3']) {
        const { question } = await mathPath.instantiateQuestion(document, seed);
        const plan = await mathPath.buildIssuePlan(question);
        for (const field of plan.privateGrading.fields.filter((entry) => rules.answerFormRuleOf(entry))) {
          if (seed === 'form-1') counts[field.answerForm] = (counts[field.answerForm] || 0) + 1;
          assert.ok(keysOf(field).length, `${document.id} ${field.id}: has a key`);
          for (const key of keysOf(field)) assert.equal(rules.answerFormProblem(field, key), null, `${document.id} ${seed} ${field.id}: "${key}"`);
        }
      }
    }
  }
  assert.deepEqual(counts, { complexStandardForm: 5, fraction: 4 });
});

test('with the Path shape guard (Q53) too: an equals sign is held by its own sentence first, then the form', () => {
  const field = { id: 'answer', label: 'Answer', inputProfile: 'expression', answerForm: 'fraction' };
  const equalsSentence = 'Write only the expression, without an equals sign. Leave out the part before "=".';
  assert.equal(pathEntryProblem(field, 'f(x)=1/4'), equalsSentence);
  assert.equal(pathEntryProblem(field, 'y=0.25'), equalsSentence);
  assert.match(pathEntryProblem(field, '0.25'), /Write it as a fraction/);
  assert.equal(pathEntryProblem(field, '1/4'), '');
  assert.equal(pathEntryProblem(field, '1/4.'), '');
  assert.equal(pathResponseComplete([field], { answer: 'g(t)=1/4' }), false);
});
