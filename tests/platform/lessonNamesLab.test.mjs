// A LAB IS GRADED ONLY FOR A LESSON THAT NAMES IT.
//
// submitModelingLab grades from private criteria (modelingLabDefinitions). The
// criteria name their lesson; functions/shared/lessonNamesLab.mjs is the other
// half, the lesson naming the criteria. The callable itself is held against
// real Firestore in tests/integration/modelingLabAttempts.test.mjs; this file
// holds the reading of a lesson, and that the callable asks before it grades.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { lessonNamesLab, lessonQuestions } from '../../functions/shared/lessonNamesLab.mjs';

const lab = (labId) => ({ questionId: `q-${labId}`, type: 'modelingLab', labDefinition: { labId } });

test('a lesson names a lab when one of its questions carries the id, in a section or in the flat list', () => {
  assert.equal(lessonNamesLab({ sections: [{ questions: [{ type: 'literal' }] }, { questions: [lab('a'), lab('b')] }] }, 'b'), true);
  assert.equal(lessonNamesLab({ questions: [lab('a')] }, 'a'), true);
  assert.equal(lessonNamesLab({ sections: [{ questions: [{ type: 'modelingLab', labId: 'bare' }] }] }, 'bare'), true);
  assert.equal(lessonNamesLab({ sections: [{ questions: [lab('a')] }], questions: [lab('c')] }, 'c'), true, 'both are read');
});

test('it does not when no question carries exactly that id', () => {
  for (const lesson of [
    undefined, null, {}, 'a', { sections: null, questions: null }, { sections: 'a', questions: 'a' },
    { sections: [null, 7, {}, { questions: null }, { questions: [null, 7, 'a', {}] }] },
    { sections: { classwork: { questions: [lab('a')] } } },
    { questions: { 0: lab('a') } },
    { sections: [{ id: 'a', title: 'a', questions: [{ questionId: 'a', prompt: 'a', labDefinition: { title: 'a' } }] }] },
    { sections: [{ questions: [lab('a-longer'), lab('A'), lab('b')] }] },
    { sections: [{ questions: [{ labDefinition: { labId: ['a'] } }, { labDefinition: { labId: { toString: () => 'a' } } }, { labId: 0 }] }] },
    { labDefinition: { labId: 'a' }, labId: 'a' },
  ]) assert.equal(lessonNamesLab(lesson, 'a'), false, JSON.stringify(lesson));
});

test('an empty or non-text lab id is named by no lesson', () => {
  const lesson = { sections: [{ questions: [{ type: 'modelingLab' }, { labDefinition: { labId: '' } }, { labId: '   ' }, lab('a')] }] };
  for (const labId of ['', '   ', undefined, null, 0, ['a'], { labId: 'a' }]) assert.equal(lessonNamesLab(lesson, labId), false, JSON.stringify(labId));
});

test('spaces round an id do not make two ids', () => {
  assert.equal(lessonNamesLab({ questions: [lab(' a ')] }, 'a'), true);
  assert.equal(lessonNamesLab({ questions: [lab('a')] }, ' a '), true);
});

test('the questions are the sections\' in order, then the flat list', () => {
  assert.deepEqual(lessonQuestions({ sections: [{ questions: [1, 2] }, { questions: [3] }], questions: [4] }), [1, 2, 3, 4]);
  assert.deepEqual(lessonQuestions(null), []);
});

test('the callable asks, inside its transaction, after the criteria name the lesson and the student is in its audience, and before anything is graded or written', () => {
  const source = readFileSync(new URL('../../functions/mathPathFunctions.js', import.meta.url), 'utf8');
  const start = source.indexOf('exports.submitModelingLab = ');
  const body = source.slice(start, source.indexOf('\nexports.', start + 10));
  const at = (text) => { const index = body.indexOf(text); assert.notEqual(index, -1, text); return index; };
  const asks = at('if (!lessonNamesLab(assignment, labId)) throw new HttpsError("failed-precondition"');
  assert.ok(at('await import("./shared/lessonNamesLab.mjs")') < at('db.runTransaction('));
  assert.ok(at('db.runTransaction(') < asks);
  assert.ok(at('String(labDefinition.assignmentId || "") !== assignmentId') < asks);
  assert.ok(at('"This modeling lab is not assigned to your MathMaster class."') < asks, 'a student outside the lesson\'s classes is refused as before, first');
  assert.ok(asks < at('labEvaluation.evaluateLabSubmission('));
  assert.ok(asks < at('transaction.set('), 'before the first write');
  assert.equal(body.split('lessonNamesLab(').length - 1, 1, 'asked once, of the lesson read in this transaction');
});
