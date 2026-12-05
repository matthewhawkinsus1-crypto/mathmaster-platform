/*
 * ALGEBRA I · MODULE 4 · TOPIC 1 — EXPONENTS, GEOMETRIC SEQUENCES AND SQUARE
 * ROOTS, REGULAR AND HONORS, READY TO ASSIGN AS WRITTEN.
 *
 * teacher-import-jsons/algebra1-module4/ holds three one-day lessons, each a
 * regular and an Honors file, written by
 * scripts/content/build-algebra1-m4-exponents-radicals.mjs:
 *
 *   T1 L1–2  Properties of Integer Exponents (the slides' Lessons 1 and 2,
 *            merged: Lesson 2 repeats Lesson 1's rules; A.11B)
 *   T1 L3    Geometric Sequences and Exponential Functions (A.12D, A.9)
 *   T1 L4    Rewriting Square Roots (A.11A)
 *
 * What this holds, for each file:
 *   - the committed file is exactly what its builder writes;
 *   - one 90-minute class period in the four sections, with no more than 7
 *     Classwork questions, each of which opens its own worked example (its
 *     own skill, so the player shows the example before it);
 *   - Pre-Flight shows a teacher nothing, and Recovery is ready;
 *   - every key, in every generated version, is accepted and a wrong answer
 *     refused, and every rich tool has a worked solution;
 *   - the accommodations are there;
 *   - an Honors file meets the Honors contract itself and is READY as written,
 *     goes deeper than its regular file, and keeps the same Classwork, so one
 *     class period's lesson is taught to both.
 */
import test from 'node:test';
import assert from 'node:assert/strict';

import { ALGEBRA1_M4_LESSONS, ALGEBRA1_M4_PAIRS, expectedFileText } from '../../scripts/content/build-algebra1-m4-exponents-radicals.mjs';
import { inspectHonorsRigor } from '../../src/platform/rigor/courseRigor.js';
import { HONORS_CCMR_STATUS } from '../../src/platform/assignments/canonicalCcmrHydration.js';
import { TOOL_CATALOG } from '../../src/tools/toolCatalog.js';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import {
  VERSIONS,
  auditedItemFindings,
  versionsOf,
  backUpFindings,
  compiled,
  directionFindings,
  dolSupportFindings,
  honorsCandidateOf,
  keyFindings,
  preflightFindings,
  readRepoFile,
  reviewedModel,
  supportFindings,
  toolFindings,
} from './helpers/lessonFileChecks.mjs';

const SECTIONS = ['warmup', 'classwork', 'practice', 'dol'];
const isHonors = (entry) => / Honors /.test(entry.lesson.assignment.title);
const deepCount = (text) => reviewedModel(text).questions.filter((question) => (
  ['classwork', 'practice'].includes(question.sectionId) && Number(question.dok) >= 3
)).length;

test('three lessons, each a regular and an Honors file: the slides\' Lessons 1 and 2 are one lesson', () => {
  assert.equal(ALGEBRA1_M4_LESSONS.length, 6);
  assert.equal(ALGEBRA1_M4_PAIRS.length, 3);
  assert.deepEqual(ALGEBRA1_M4_LESSONS.map((entry) => entry.lesson.assignment.title), [
    'Properties of Integer Exponents (M4 T1 L1–2)',
    'Properties of Integer Exponents Honors (M4 T1 L1–2)',
    'Geometric Sequences and Exponential Functions (M4 T1 L3)',
    'Geometric Sequences and Exponential Functions Honors (M4 T1 L3)',
    'Rewriting Square Roots (M4 T1 L4)',
    'Rewriting Square Roots Honors (M4 T1 L4)',
  ]);
});

// Simplifying a square root is Algebra I (A.11A): Lesson 4 builds √50 and
// 3√20 in the Radical Workshop, which the catalog lists for Algebra I too.
test('Rewriting Square Roots works in the Radical Workshop, an Algebra I tool as well as an Algebra II one', () => {
  const lesson4 = ALGEBRA1_M4_LESSONS.find((entry) => /Rewriting Square Roots \(/.test(entry.lesson.assignment.title));
  const workshop = compiled(readRepoFile(lesson4.file)).questions.filter((question) => question.type === 'radicalWorkshop');
  assert.ok(workshop.length >= 2, `${workshop.length} Radical Workshop questions`);
  assert.deepEqual(TOOL_CATALOG.radicalWorkshop.courses, ['Algebra I', 'Algebra II']);
});

for (const entry of ALGEBRA1_M4_LESSONS) {
  const name = entry.lesson.assignment.title;
  const text = readRepoFile(entry.file);
  const lesson = JSON.parse(text);

  test(`${name}: the committed file is exactly what its builder writes`, () => {
    assert.equal(text, expectedFileText(entry), `run node scripts/content/build-algebra1-m4-exponents-radicals.mjs and commit ${entry.file}`);
  });

  test(`${name}: one 90-minute Algebra I period in four sections, Honors placement left to the class`, () => {
    assert.deepEqual(lesson.sections.map((section) => section.role), SECTIONS);
    assert.equal(lesson.assignment.courseId, 'algebra1');
    assert.equal(/courseLevel|isHonors/.test(text), false, 'Honors placement comes from the destination class, never from the file');
    assert.equal(lesson.sections.reduce((total, section) => total + section.recommendedMinutes, 0), 90);
  });

  test(`${name}: no more than 7 Classwork questions, each its own skill with its own worked example`, () => {
    const classwork = lesson.sections.find((section) => section.role === 'classwork').questions;
    assert.ok(classwork.length >= 5 && classwork.length <= 7, `${classwork.length} Classwork questions`);
    const skills = classwork.map((question) => question.familyId);
    assert.equal(skills.every(Boolean), true, 'every Classwork question names its skill');
    assert.equal(new Set(skills).size, skills.length, 'each Classwork question is a new skill, so each opens its example');
    const examples = new Set(lesson.lessonSupports.examples.map((example) => example.id));
    classwork.forEach((question) => assert.ok(examples.has(question.example), `${question.questionId} opens ${question.example}`));
  });

  test(`${name}: the worked examples use the colour code, and show a cancellation`, () => {
    const shown = lesson.lessonSupports.examples.flatMap((example) => example.steps.map((step) => step.show)).join('\n');
    ['info-text', 'accent-text', 'success-text'].forEach((token) => assert.ok(shown.includes(`\\textcolor{var(--mm-${token})}`), token));
    assert.ok(shown.includes('\\textcolor{var(--mm-error-text)}{\\cancel{'), 'a red strike-through');
    lesson.lessonSupports.examples.forEach((example) => {
      assert.ok(example.steps.length >= 3 && example.steps.length <= 6, `${example.id}: 3 to 6 slides`);
      example.steps.forEach((step) => assert.ok(step.why.split(/\s+/).length <= 12, `${example.id}: "${step.why}" is short`));
    });
  });

  test(`${name}: Pre-Flight shows a teacher nothing to fix, and the Warm-Up and Exit Ticket back Recovery`, () => {
    assert.deepEqual(preflightFindings(text), []);
    const generation = reviewedModel(text).questionGeneration;
    assert.equal(generation.recoveryReadiness.fullyReady, true);
    assert.equal(generation.recovery.warmup.status, 'ready');
    assert.equal(generation.recovery.dol.status, 'ready');
  });

  test(`${name}: every key in every version is accepted, and a wrong answer is refused`, () => {
    const { problems, versionsChecked } = keyFindings(compiled(text).questions);
    assert.deepEqual(problems, []);
    assert.ok(versionsChecked >= VERSIONS, `${versionsChecked} versions graded`);
  });

  // Audit 2026-12-05: a generator drew an exponent of 1, so students read
  // "6x^1 units wide" and "(4x^2)^2 · x^1". No version shows a power of 1
  // unless the question is about one (Lesson 1's 2³, 2², 2¹ pattern is).
  test(`${name}: no generated version writes an exponent of 1`, () => {
    const problems = compiled(text).questions.filter((question) => question.questionFamily).flatMap((question) => versionsOf(question, 80)
      .map((version) => version.prompt)
      .filter((prompt) => /[a-z]\^\{\s*1\s*\}|[a-z]\^1(?![0-9])/.test(prompt)))
      .filter((prompt, index, all) => all.indexOf(prompt) === index);
    assert.deepEqual(problems, []);
  });

  // Audit 2026-12-05: the math renderer draws \dots as a red error
  // ("12, 24, 48, \dots" on screen); \ldots is drawn as an ellipsis.
  test(`${name}: no prompt or worked example uses \\dots, which the math renderer does not draw`, () => {
    assert.equal(text.includes('\\\\dots'), false);
  });

  test(`${name}: students work in the rich tools, and every one has a worked solution`, () => {
    const { questions } = compiled(text);
    const rich = new Set(questions.map((question) => question.type).filter((type) => type !== 'multiAnswer'));
    assert.ok(rich.size >= 1, `rich tools: ${[...rich].join(', ')}`);
    assert.deepEqual(toolFindings(questions), []);
  });

  test(`${name}: accommodations — Break it down steps, and supports everywhere but the Exit Ticket`, () => {
    const { questions } = compiled(text);
    assert.deepEqual(directionFindings(questions), []);
    assert.deepEqual(supportFindings(lesson), []);
    assert.deepEqual(backUpFindings(questions), []);
    assert.deepEqual(dolSupportFindings(lesson), []);
  });

  if (isHonors(entry)) {
    test(`${name}: the file meets the Honors contract itself, with two audited CCMR items equal to the bank's`, () => {
      const model = reviewedModel(text);
      assert.equal(model.isValid, true, model.errors.join('\n'));
      const report = inspectHonorsRigor(model.questions, { allowNarrowCheckpoint: true, ccmrTargetRequired: true });
      assert.deepEqual(report.missing, []);
      assert.equal(report.depthCount, 4);
      assert.equal(report.fullContractReady, true);
      assert.deepEqual(auditedItemFindings(lesson), []);
      const audited = lesson.sections.find((section) => section.role === 'practice').questions.filter((question) => question.ccmrSource);
      assert.equal(audited.length, 2);
    });

    test(`${name}: the Honors version Pre-Flight builds is READY and replaces nothing`, () => {
      const candidate = honorsCandidateOf(reviewedModel(text).assignmentV5);
      assert.equal(candidate.status, HONORS_CCMR_STATUS.READY, candidate.errors.join('\n'));
      assert.equal(candidate.sourced.length, 0);
      assert.equal(candidate.sourcedCount, candidate.targetCount);
    });
  }
}

for (const { regular, honors } of ALGEBRA1_M4_PAIRS) {
  const name = regular.lesson.assignment.title;
  const regularText = readRepoFile(regular.file);
  const honorsText = readRepoFile(honors.file);

  test(`${name}: the Honors file teaches the same Classwork and goes deeper in Practice`, () => {
    const prompts = (text) => JSON.parse(text).sections.find((section) => section.role === 'classwork').questions.map((question) => question.prompt);
    assert.deepEqual(prompts(honorsText), prompts(regularText));
    assert.ok(deepCount(honorsText) > deepCount(regularText), `${deepCount(honorsText)} > ${deepCount(regularText)}`);
  });
}

// Audit 2026-12-05 (Lesson 3, both files).
const lesson3Files = ALGEBRA1_M4_LESSONS.filter((entry) => /Geometric Sequences/.test(entry.lesson.assignment.title));
const versionOf = (text, suffix) => {
  const question = compiled(text).questions.find((candidate) => candidate.questionId.endsWith(suffix));
  return versionsOf(question, 1)[0];
};
const fieldVerdict = (version, fieldId, value) => {
  const fields = (version.answerFields || []).map((field) => ({ id: field.id, value: field.id === fieldId ? value : String(field.answer) }));
  return gradeServerResponse({ question: version, response: { kind: 'fields', fields } }).parts.find((part) => part.id === fieldId).isCorrect;
};
for (const entry of lesson3Files) {
  const text = readRepoFile(entry.file);
  const name = entry.lesson.assignment.title;
  // The key is 0.078125 graded to ±0.001; a student who rounded to the
  // hundredth (0.08) was marked wrong by a rule the question never stated.
  test(`${name}: the magician's rope says how to round the length it grades to the thousandth`, () => {
    const version = versionOf(text, '-cw-5');
    const field = version.answerFields.find((candidate) => candidate.id === 'after7');
    assert.match(`${version.prompt} ${field.label}`, /nearest thousandth/);
    assert.equal(fieldVerdict(version, 'after7', '0.078'), true);
    assert.equal(fieldVerdict(version, 'after7', '5/64'), true);
    assert.equal(fieldVerdict(version, 'after7', '0.156'), false);
  });
  // The box is labelled "f(x) =", so a student types "f(x) = 3 · 4^x".
  test(`${name}: the selfie model takes "f(x) = …" and "y = …", and refuses a wrong model written the same way`, () => {
    const version = versionOf(text, '-cw-4');
    ['f(x) = 3·4^x', 'f(x)=3(4)^x', 'y = 3*4^x', '3(4)^x', '3*4^x'].forEach((typed) => assert.equal(fieldVerdict(version, 'model', typed), true, typed));
    ['f(x) = 12(4)^x', 'y = 4(3)^x', 'f(x) = 3x^4', 'f(x) = 3(4)^(x-1)'].forEach((typed) => assert.equal(fieldVerdict(version, 'model', typed), false, typed));
  });
}
