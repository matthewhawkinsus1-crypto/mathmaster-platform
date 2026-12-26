/*
 * THE SERVER FINDS THE COLLAPSED QUESTIONS ITSELF, BY THE BROWSER'S OWN TEST.
 *
 * The repair of a question saved collapsed runs on the server
 * (repairCollapsedQuestions). It is told only which lesson and which source;
 * which questions are collapsed, what goes in their place and which of a
 * student's records are emptied are all decided here, in one module the
 * browser's preflight reads too (functions/shared/collapsedQuestionRepair.mjs).
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

import {
  collapsedQuestionRepairs, emptiedRecordsOf, isCollapsedWorkflowCopy, lessonWithRepairs, storedLessonQuestions,
} from '../../functions/shared/collapsedQuestionRepair.mjs';
import { emptyQuestionRecord } from '../../functions/shared/attemptPolicy.mjs';
import { inspectLibraryContentRepair } from '../../src/platform/assignments/libraryAssignmentReuse.js';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (file) => readFileSync(path.join(repoRoot, file), 'utf8');

const workflow = [{ id: 'table', kind: 'table' }, { id: 'plot', kind: 'plot' }];
const intact = (questionId = 'q-graph') => ({
  questionId, type: 'functionGraph', prompt: 'Graph y = 2x + 1.', studentActions: ['plot'], workflow,
  functionSpec: { type: 'linear', m: 2, b: 1 }, answerKey: { m: 2, b: 1 }, dok: 2,
});
const collapsed = (questionId = 'q-graph', extra = {}) => ({
  questionId, type: 'functionGraph', prompt: 'Graph y = 2x + 1.', studentActions: ['plot'],
  studentChoosesX: true, functionSpec: { type: 'linear', m: 1, b: 0 }, ...extra,
});
const plain = (questionId) => ({ questionId, type: 'numeric', prompt: `What is ${questionId}?`, answer: '4' });
const lessonOf = (sections, extra = {}) => ({ id: 'lesson', schemaVersion: 5, title: 'Lines', assignedClassIds: ['c1'], sections, ...extra });

test('a collapsed copy is told by the narrow test, and nothing else is', () => {
  assert.equal(isCollapsedWorkflowCopy(collapsed(), intact()), true);
  // Each condition, one at a time.
  assert.equal(isCollapsedWorkflowCopy(collapsed('other'), intact()), false, 'another id');
  assert.equal(isCollapsedWorkflowCopy(collapsed('', {}), intact('')), false, 'no id');
  assert.equal(isCollapsedWorkflowCopy(collapsed(), { ...intact(), workflow: [workflow[0]] }), false, 'a source workflow of one step');
  assert.equal(isCollapsedWorkflowCopy(collapsed(), { ...intact(), workflow: undefined }), false, 'a source with no workflow');
  assert.equal(isCollapsedWorkflowCopy(collapsed('q-graph', { workflow: [workflow[0]] }), intact()), false, 'the lesson still has a workflow');
  assert.equal(isCollapsedWorkflowCopy(collapsed('q-graph', { workflow: [] }), intact()), true, 'an empty workflow is none');
  assert.equal(isCollapsedWorkflowCopy(collapsed('q-graph', { studentActions: ['plot', 'table'] }), intact()), false, 'other student actions');
  assert.equal(isCollapsedWorkflowCopy(collapsed('q-graph', { prompt: 'Graph y = 3x.' }), intact()), false, 'another prompt (a teacher rewrite)');
  assert.equal(isCollapsedWorkflowCopy(collapsed('q-graph', { prompt: '  Graph y = 2x + 1. ' }), intact()), true, 'spaces round the prompt');
  assert.equal(isCollapsedWorkflowCopy(collapsed('q-graph', { type: 'numeric' }), intact()), false, 'the lesson question is another type');
  assert.equal(isCollapsedWorkflowCopy(collapsed(), { ...intact(), type: 'numeric' }), false, 'the source is another type');
  assert.equal(isCollapsedWorkflowCopy(collapsed('q-graph', { studentChoosesX: false }), intact()), false);
  assert.equal(isCollapsedWorkflowCopy(collapsed('q-graph', { studentChoosesX: 'true' }), intact()), false, 'only the stored true');
  assert.equal(isCollapsedWorkflowCopy(collapsed('q-graph', { functionSpec: null }), intact()), false);
  assert.equal(isCollapsedWorkflowCopy(collapsed('q-graph', { functionSpec: [] }), intact()), false);
  assert.equal(isCollapsedWorkflowCopy(collapsed('q-graph', { functionSpec: { type: 'quadratic', m: 1, b: 0 } }), intact()), false);
  assert.equal(isCollapsedWorkflowCopy(collapsed('q-graph', { functionSpec: { type: 'Linear', m: '1', b: '0' } }), intact()), true);
  assert.equal(isCollapsedWorkflowCopy(collapsed('q-graph', { functionSpec: { type: 'linear', m: 2, b: 0 } }), intact()), false);
  assert.equal(isCollapsedWorkflowCopy(collapsed('q-graph', { functionSpec: { type: 'linear', m: 1, b: 1 } }), intact()), false);
  assert.equal(isCollapsedWorkflowCopy(collapsed(), undefined), false);
  assert.equal(isCollapsedWorkflowCopy(undefined, intact()), false);
});

test('one definition: the browser reads the server\'s test and keeps none of its own', () => {
  const browser = read('src/platform/assignments/libraryAssignmentReuse.js');
  assert.match(browser, /import \{ isCollapsedWorkflowCopy \} from '..\/..\/..\/functions\/shared\/collapsedQuestionRepair\.mjs';/);
  assert.doesNotMatch(browser, /const isCollapsedWorkflowCopy\b/);
  assert.doesNotMatch(browser, /studentChoosesX/);
});

test('a lesson\'s questions are read in the order a student\'s records are numbered', () => {
  const lesson = lessonOf([
    { id: 's1', title: 'Warm-up', role: 'warmup', questions: [plain('a'), { ...plain('b'), activityRole: 'practice' }] },
    { id: 's2', title: 'Practice', role: 'practice', questions: [collapsed()] },
    { id: 's3', title: 'Empty', role: 'dol' },
  ]);
  assert.deepEqual(storedLessonQuestions(lesson).map((entry) => [entry.index, entry.sectionIndex, entry.questionIndex, entry.question.questionId, entry.question.activityRole, entry.question.sectionId, entry.question.sectionTitle]), [
    [0, 0, 0, 'a', 'warmup', 's1', 'Warm-up'],
    [1, 0, 1, 'b', 'practice', 's1', 'Warm-up'],
    [2, 1, 0, 'q-graph', 'practice', 's2', 'Practice'],
  ]);
  // Only a version 5 lesson, as the browser reads it.
  assert.deepEqual(storedLessonQuestions({ ...lesson, schemaVersion: 4 }), []);
  assert.deepEqual(storedLessonQuestions(null), []);
  assert.deepEqual(storedLessonQuestions({ schemaVersion: 5 }), []);
});

test('the repairs: the source\'s question, with the lesson\'s own place, role and exclusion', () => {
  const lesson = lessonOf([
    { id: 's1', title: 'Warm-up', role: 'warmup', questions: [plain('a')] },
    { id: 's2', title: 'Practice', role: 'practice', questions: [collapsed('q-graph', { teacherExcluded: true }), plain('c'), collapsed('q-two')] },
  ]);
  const source = lessonOf([
    { id: 'lib', title: 'All', role: 'classwork', questions: [{ ...intact('q-two'), prompt: 'Graph y = 2x + 1.' }, plain('c'), { ...intact(), teacherExcluded: false, activityRole: 'classwork' }] },
  ], { id: 'source', assignedClassIds: [] });
  const repairs = collapsedQuestionRepairs(lesson, source);
  assert.deepEqual(repairs.map((entry) => [entry.index, entry.sectionIndex, entry.questionIndex, entry.questionId]), [[1, 1, 0, 'q-graph'], [3, 1, 2, 'q-two']]);
  assert.deepEqual(repairs[0].question, {
    ...intact(), questionId: 'q-graph', activityRole: 'practice', sectionId: 's2', sectionTitle: 'Practice', teacherExcluded: true,
  });
  assert.equal(repairs[1].question.teacherExcluded, false);
  assert.deepEqual(repairs[1].question.workflow, workflow);

  // The same questions as the browser's own inspection finds.
  assert.deepEqual(inspectLibraryContentRepair(lesson, [lesson, source]).questionIds, repairs.map((entry) => entry.questionId));

  // A section with no title or id: the question carries no undefined key (it is stored as built).
  const untitled = collapsedQuestionRepairs(lessonOf([{ role: 'practice', questions: [collapsed()] }]), source)[0].question;
  assert.deepEqual(Object.entries(untitled).filter(([, value]) => value === undefined), []);
  assert.equal('sectionTitle' in untitled, false);
  assert.equal(untitled.activityRole, 'practice');

  // Nothing to repair: a healthy lesson, a source without the question, the lesson as its own source.
  assert.deepEqual(collapsedQuestionRepairs(source, source), []);
  assert.deepEqual(collapsedQuestionRepairs(lesson, lessonOf([{ id: 'x', role: 'practice', questions: [plain('c')] }])), []);
  assert.deepEqual(collapsedQuestionRepairs(lesson, lesson), []);
  assert.deepEqual(collapsedQuestionRepairs(lesson, null), []);
});

test('the lesson with its repairs: only those questions change, in place', () => {
  const lesson = lessonOf([
    { id: 's1', title: 'Warm-up', role: 'warmup', questions: [plain('a')], note: 'kept' },
    { id: 's2', title: 'Practice', role: 'practice', questions: [collapsed(), plain('c')] },
  ]);
  const source = lessonOf([{ id: 'lib', role: 'classwork', questions: [intact()] }], { id: 'source' });
  const before = JSON.parse(JSON.stringify(lesson));
  const repairs = collapsedQuestionRepairs(lesson, source);
  const sections = lessonWithRepairs(lesson, repairs);
  assert.deepEqual(lesson, before, 'the stored lesson is not changed in place');
  assert.deepEqual(sections[0], lesson.sections[0]);
  assert.deepEqual(sections[1].questions[1], plain('c'));
  assert.deepEqual(sections[1].questions[0], repairs[0].question);
  assert.deepEqual({ ...sections[1], questions: null }, { ...lesson.sections[1], questions: null });
  // Repaired, it is no longer told as collapsed.
  assert.deepEqual(collapsedQuestionRepairs({ ...lesson, sections }, source), []);
});

test('a student\'s records: the repaired questions are emptied and a copy of what was there is kept', () => {
  const answered = { status: 'correct', attemptCount: 2, totalAttempts: 2, questionDetails: 'y=x', partialCredit: 1 };
  const tracker = { 0: { ...answered, questionDetails: 'a' }, 1: answered, 3: { status: 'unattempted', attemptCount: 0 }, startedAt: 'kept' };
  const out = emptiedRecordsOf(tracker, [1, 2, 3]);
  assert.deepEqual(out.tracker, { 0: { ...answered, questionDetails: 'a' }, 1: emptyQuestionRecord(), 2: emptyQuestionRecord(), 3: emptyQuestionRecord(), startedAt: 'kept' });
  // The copy holds only what was stored, by its number; a question with no record has none.
  assert.deepEqual(out.emptied, { 1: answered, 3: { status: 'unattempted', attemptCount: 0 } });
  assert.equal(out.changed, true);
  assert.deepEqual(tracker[1], answered, 'the stored tracker is not changed in place');
  // A tracker stored as a list comes back as a map by the same numbers, every other record in it: the storage
  // writer keeps only a map, so a list handed on would cost the student every answer on the lesson.
  const list = emptiedRecordsOf([answered, null, { ...answered, questionDetails: 'third' }], [0, 3]);
  assert.deepEqual(list.tracker, { 0: emptyQuestionRecord(), 2: { ...answered, questionDetails: 'third' }, 3: emptyQuestionRecord() });
  assert.deepEqual(list.emptied, { 0: answered });
  assert.equal(list.changed, true);
  // Anything else that is not a record map is left as it is.
  assert.deepEqual(emptiedRecordsOf('complete', [1]), { tracker: 'complete', emptied: {}, changed: false });
  // No tracker at all: nothing to do.
  assert.deepEqual(emptiedRecordsOf(undefined, [1]), { tracker: undefined, emptied: {}, changed: false });
  assert.deepEqual(emptiedRecordsOf(null, [1]), { tracker: null, emptied: {}, changed: false });
});
