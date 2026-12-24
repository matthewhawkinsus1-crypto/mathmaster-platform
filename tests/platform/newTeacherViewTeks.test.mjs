// THE NEW TEACHER VIEW: A LESSON'S TEKS, QUESTION BY QUESTION, in the lesson
// review. Read through the review's own model, as the screen does, from a
// lesson of this repository: what is stored is shown, and nothing is guessed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildAssignmentV5PreflightModel } from '../../src/platform/preflight/assignmentV5PreflightModel.js';
import { lessonTeks, questionTeks, questionTeksLine } from '../../src/platform/teacher/nextView/lessonTeksModel.js';

const lesson = () => JSON.parse(readFileSync(new URL('../../teacher-import-jsons/algebra1-module4/T1_L4_Rewriting_Square_Roots.json', import.meta.url), 'utf8'));
const inReview = (source) => lessonTeks(buildAssignmentV5PreflightModel(source).questions);
const codes = (question) => questionTeks(question).map((entry) => entry.code);

test('every question of a tagged lesson shows its TEKS in words, numbered through the lesson', () => {
  const teks = inReview(lesson());
  assert.equal(teks.line, '19 of 19 questions have a TEKS');
  assert.deepEqual(teks.rows.map((row) => row.number), Array.from({ length: 19 }, (_, index) => index + 1));
  assert.equal(teks.rows[0].section, 'Warm-Up');
  assert.ok(teks.rows.every((row) => row.teks.every((entry) => entry.words)));
});

test('a question with no TEKS stored says so, and is not counted: none is worked out from its words', () => {
  const source = lesson();
  const question = source.sections[1].questions[0];
  const bare = Object.fromEntries(Object.entries(question).filter(([key]) => !['alignments', 'standard', 'standards'].includes(key)));
  source.sections[1].questions[0] = bare;
  const teks = inReview(source);
  assert.equal(teks.line, '18 of 19 questions have a TEKS');
  assert.deepEqual(teks.rows.filter((row) => !row.teks.length).map((row) => row.number), [source.sections[0].questions.length + 1]);
  assert.equal(questionTeksLine(bare), ' · No TEKS on this question');
});

test('the main TEKS comes first; a prerequisite, and an exam domain, is not a TEKS of the question', () => {
  const question = { alignments: [
    { framework: 'teks', code: 'A.3B', role: 'prerequisite' },
    { framework: 'teks', code: 'A.1D', role: 'secondary' },
    { framework: 'digitalSAT', domainId: 'algebra', role: 'primary' },
    { framework: 'teks', code: 'A.5A', role: 'primary' },
  ] };
  assert.deepEqual(codes(question), ['A.5A', 'A.1D']);
  assert.equal(questionTeksLine(question), ' · TEKS A.5A, A.1D');
  assert.deepEqual(codes({ standard: 'A.5A' }), ['A.5A'], 'the older way of writing it');
  assert.equal(lessonTeks([{ standard: 'A.5A' }]).line, '1 of 1 question has a TEKS');
  assert.equal(lessonTeks([]), null, 'a lesson with no questions has no list');
});
