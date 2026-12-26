import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import { saysLeftOut } from '../../src/platform/contract/leftOutOfTheLesson.js';

// "Use the picture. How tall is the tree?", and no picture: a lesson whose
// questions held a picture, or a story its type does not keep, was accepted
// without a word (polish walk, row 418). It is still accepted; now it says so.
const PARTS = {
  prompt: 'Use the picture. How tall is the tree?',
  primaryStandard: 'A.2A',
  studentActions: ['multipleResponses'],
  answerFields: [{ id: 'a', label: 'Height', answer: 5 }, { id: 'b', label: 'Shadow', answer: 6 }],
};
const LINE = { prompt: 'Graph the line.', primaryStandard: 'A.3C', studentActions: ['constructLine'], m: 2, b: 1 };
const read = (...questions) => parseAssignmentBlueprintText(JSON.stringify({
  schemaVersion: 5, assignment: { title: 'P', courseId: 'algebra1' },
  sections: [{ role: 'warmup', title: 'W', questions: [LINE] }, { role: 'classwork', title: 'C', questions }],
}));
const leftOut = (...questions) => read(...questions).warnings.filter(saysLeftOut);

test('a picture is named, by question and by field, and the lesson still imports', () => {
  for (const [field, value] of [['image', 'tree.png'], ['imageUrl', 'https://school.example/tree.png'], ['image', { src: 'tree.png', alt: 'A tree' }]]) {
    const result = read({ ...PARTS, [field]: value });
    assert.equal(result.questions.length, 2);
    const said = result.warnings.filter(saysLeftOut);
    assert.equal(said.length, 1);
    assert.match(said[0], new RegExp(`^Question 2: the picture in "${field}" was left out of the lesson\\.`));
  }
});

test('a picture inside a part is found too, and a story is named when no student will see it', () => {
  const [first] = leftOut({ ...PARTS, answerFields: PARTS.answerFields.map((entry) => ({ ...entry, image: 'part.png' })) });
  assert.match(first, /picture in "image"/);
  assert.deepEqual(leftOut({ ...PARTS, scenario: 'A tree casts a shadow at noon.' }), [
    'Question 2: the text in "scenario" was left out of the lesson, so students will not see it. Put it in the prompt.',
  ]);
});

test('nothing is said when nothing was lost', () => {
  assert.deepEqual(leftOut(PARTS), []);
  assert.deepEqual(leftOut({ ...PARTS, image: '', scenario: '  ' }), []);
  const story = 'Water drains from a tank at a steady rate.';
  assert.deepEqual(leftOut({ prompt: story, scenario: story, ...{ primaryStandard: 'A.2A', studentActions: ['multipleResponses'], answerFields: PARTS.answerFields } }), [], 'the same words are in the prompt');
});

test('no lesson MathMaster ships loses a picture or a story', () => {
  const lessons = readdirSync('teacher-import-jsons', { recursive: true }).filter((entry) => String(entry).endsWith('.json'))
    .map((entry) => readFileSync(`teacher-import-jsons/${entry}`, 'utf8'))
    .filter((text) => JSON.parse(text).schemaVersion === 5);
  lessons.forEach((text) => {
    const parsed = parseAssignmentBlueprintText(text);
    assert.deepEqual(parsed.warnings.filter(saysLeftOut), [], parsed.assignmentV5.assignment?.title);
  });
  assert.ok(lessons.length > 50, `${lessons.length} lessons read`);
});

test('the teacher reads it when the lesson arrives and again in the review, unfolded', () => {
  const intake = readFileSync('src/AssignmentIntakeBase.jsx', 'utf8');
  assert.match(intake, /const leftOut = \(result\.warnings \|\| \[\]\)\.filter\(saysLeftOut\);\s+if \(leftOut\.length\) toastError\?\./);
  assert.match(readFileSync('src/components/teacher/RepresentationAudit.jsx', 'utf8'), /<details open=\{warnings\.some\(saysLeftOut\)\}>/);
});
