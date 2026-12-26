// FILLING A NEW LESSON WITH A TEACHER'S STARTING VALUES
// (src/platform/assignments/startingValues.js): only the boxes nobody touched.
import test from 'node:test';
import assert from 'node:assert/strict';

import { TODAY, resolveTeachingSettings } from '../../functions/shared/teachingSettings.mjs';
import { buildAssignmentCreatorRequest, defaultAssignmentCreatorPlan } from '../../src/components/teacher/assignmentCreatorPlan.js';
import { defaultFollowUpClose } from '../../functions/shared/testCycleAvailability.mjs';
import { defaultAssignmentDateInputs } from '../../src/platform/assignments/assignmentDateDefaults.js';
import { classesStartingDifferently, fillPlan, fillReview, filledSettings, planFilling, reviewFilling, startingDateInputs, startingValuesForLesson } from '../../src/platform/assignments/startingValues.js';

const NOW = new Date(2026, 9, 7, 10, 15).getTime(); // a Wednesday
const draft = (patch = {}) => ({
  title: 'Made up', ...defaultAssignmentDateInputs(NOW),
  sectionAccessDefaults: { classwork: 'open', practice: 'open' }, guidedNotesBySection: { classwork: 'automatic', practice: 'off' },
  warmupMinutesBeforeStart: 7, dolMinutesBeforeEnd: 10, dolCloseMinutesBeforeEnd: 5, ...patch,
});
const ALL = ['warmup', 'classwork', 'practice', 'dol'];
const today = reviewFilling(TODAY, NOW);
const first = resolveTeachingSettings({ class: { dueDays: 3, lateDays: 10, warmupClosesAfter: 12, practiceDoor: 'closed', exitTicketMinutes: 8 } });
const second = resolveTeachingSettings({ class: { dueDays: 2 } });

test('with nothing chosen the draft and the plan are the same objects', () => {
  const opened = draft();
  assert.equal(fillReview({ ...opened, warmupCloseMinutesAfterStart: 10 }, today, today).record.dueAt, opened.dueAt);
  const plan = defaultAssignmentCreatorPlan('algebra1');
  assert.equal(fillPlan(plan, planFilling(TODAY), planFilling(TODAY)).record, plan);
});

test('a new lesson takes the values of its class, on the calendar of the day it is made', () => {
  const { record, last } = fillReview(draft(), today, reviewFilling(first, NOW));
  assert.equal(record.dueAt, '2026-10-10T23:59');
  assert.equal(record.lateDueAt, '2026-10-17T23:59');
  assert.deepEqual(record.sectionAccessDefaults, { classwork: 'open', practice: 'closed' });
  assert.deepEqual([record.warmupMinutesBeforeStart, record.warmupCloseMinutesAfterStart, record.dolMinutesBeforeEnd, record.dolCloseMinutesBeforeEnd], [7, 12, 8, 5]);
  assert.equal(record.title, 'Made up');
  assert.deepEqual(filledSettings(record, last, today, ALL), ['dueDays', 'lateDays', 'practiceDoor', 'warmupClosesAfter', 'exitTicketMinutes']);
  // A section the lesson does not have is not spoken of.
  assert.deepEqual(filledSettings(record, last, today, ['classwork']), ['dueDays', 'lateDays']);
});

test('no late work leaves the last late day blank', () => {
  assert.equal(startingDateInputs(resolveTeachingSettings({ class: { lateDays: 0 } }), NOW).lateDueAt, '');
});

test('a box the teacher changed is theirs, before and after another class is chosen', () => {
  const typed = draft({ dueAt: '2026-10-09T15:00', dolMinutesBeforeEnd: '6' });
  const once = fillReview(typed, today, reviewFilling(first, NOW));
  assert.deepEqual([once.record.dueAt, once.record.dolMinutesBeforeEnd, once.record.lateDueAt], ['2026-10-09T15:00', '6', '2026-10-17T23:59']);
  assert.ok(!filledSettings(once.record, once.last, today, ALL).includes('dueDays'));
  // Changed after it was filled: still theirs.
  const twice = fillReview({ ...once.record, lateDueAt: '2026-10-20T23:59' }, once.last, reviewFilling(second, NOW));
  assert.deepEqual([twice.record.dueAt, twice.record.lateDueAt], ['2026-10-09T15:00', '2026-10-20T23:59']);
  // And no longer said to be filled in.
  assert.ok(filledSettings(once.record, once.last, today, ALL).includes('lateDays'));
  assert.ok(!filledSettings(twice.record, twice.last, today, ALL).includes('lateDays'));
  // Untouched ones follow the new class, and go back to today's.
  assert.equal(twice.record.warmupCloseMinutesAfterStart, 10);
  assert.equal(twice.record.sectionAccessDefaults.practice, 'open');
});

test("going back to MathMaster's usual values undoes only what was filled", () => {
  const filled = fillReview(draft(), today, reviewFilling(first, NOW));
  const back = fillReview({ ...filled.record, dolMinutesBeforeEnd: 4 }, filled.last, today);
  assert.deepEqual(back.record, { ...draft({ dolMinutesBeforeEnd: 4 }), warmupCloseMinutesAfterStart: 10 });
  assert.deepEqual(filledSettings(back.record, back.last, today, ['warmup', 'classwork', 'practice']), []);
});

test('Create and Assign starts with the sections, questions and versions chosen', () => {
  const values = resolveTeachingSettings({ teacher: { warmupOn: false, practiceQuestions: 12, practiceVersion: 'shared', quizOn: true } });
  const plan = { ...defaultAssignmentCreatorPlan('algebra1'), topic: 'Slope' };
  const { record } = fillPlan({ ...plan, sections: { ...plan.sections, classwork: { ...plan.sections.classwork, count: '4' } } }, planFilling(TODAY), planFilling(values));
  assert.equal(record.sections.classwork.count, '4', 'typed by the teacher');
  const request = buildAssignmentCreatorRequest(record);
  assert.doesNotMatch(request, /^- Warm-Up: approximately/m);
  assert.match(request, /^- Practice: approximately 12 questions; delivery mode shared\.$/m);
  assert.match(request, /^- Quiz: approximately 8 questions/m);
});

test('the classes that start differently are named, for what this lesson has', () => {
  const valuesOf = (id) => ({ a: first, b: first, c: second, d: resolveTeachingSettings({ class: { dueDays: 3, lateDays: 10, warmupClosesAfter: 12, practiceDoor: 'closed', exitTicketMinutes: 9 } }) }[id]);
  assert.deepEqual(classesStartingDifferently(['a', 'b', 'c', 'd'], valuesOf, ALL), ['c', 'd']);
  assert.deepEqual(classesStartingDifferently(['a', 'd'], valuesOf, ['classwork', 'practice']), [], 'a lesson with no exit ticket');
  assert.deepEqual(classesStartingDifferently([], valuesOf, ALL), []);
});

test('a Test Cycle keeps the usual late date: Corrections and the Retest end as they do today, whatever was chosen', () => {
  const closes = (values, testCycle) => {
    const { record } = fillReview(draft(), today, reviewFilling(startingValuesForLesson(values, { testCycle }), NOW));
    const stored = (value) => (value ? new Date(value).toISOString() : null);
    return defaultFollowUpClose({ dueAt: stored(record.dueAt), lateDueAt: stored(record.lateDueAt) });
  };
  const usual = closes(TODAY, true);
  assert.equal(usual, new Date(2026, 9, 14, 23, 59).getTime());
  for (const lateDays of [0, 2, 180]) {
    const values = resolveTeachingSettings({ class: { lateDays } });
    assert.equal(closes(values, true), usual, `${lateDays} days`);
    assert.notEqual(closes(values, false), usual, 'any other lesson takes the choice');
  }
  // Due after the usual late date: the day after it is due, the earliest a lesson accepts.
  assert.equal(startingValuesForLesson(resolveTeachingSettings({ class: { dueDays: 10, lateDays: 0 } }), { testCycle: true }).lateDays, 11);
  assert.equal(startingValuesForLesson(TODAY, { testCycle: true }), TODAY);
  // Two classes that differ only in late work start a Test Cycle alike.
  const valuesOf = (id) => startingValuesForLesson(resolveTeachingSettings({ class: id === 'a' ? { lateDays: 0 } : {} }), { testCycle: true });
  assert.deepEqual(classesStartingDifferently(['a', 'b'], valuesOf, ALL), []);
});
