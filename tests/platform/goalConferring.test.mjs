// CONFERRING ON A GOAL AND LOOKING BACK ON IT: the pure rule (functions/shared/goalConferring.mjs).
// The records and who may write them are held in tests/integration/goalConferring.test.mjs (the emulator).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as conferring from '../../functions/shared/goalConferring.mjs';
import { PLAN_WHEN, PLAN_WILL, GOAL_STATUS } from '../../functions/shared/studentGoals.mjs';
import { GOAL_CYCLE_STATE } from '../../functions/shared/goalCycles.mjs';

const PLAN = { when: PLAN_WHEN[0], will: PLAN_WILL[0] };
const GOAL = { studentId: 'made-up-student', classId: 'made-up-class', cycleId: 'made-up-class__1', kind: 'onTime', status: GOAL_STATUS.ACTIVE, authorizedTeacherEmails: ['teacher@example.test'] };

test('a conference says what was agreed, from a fixed list; a new plan only with "change the plan"', () => {
  assert.deepEqual(conferring.CONFERENCE_AGREED, ['keepGoing', 'changePlan', 'newGoal']);
  assert.deepEqual(conferring.validateConference({ agreed: 'keepGoing' }, { notesOn: true }), { ok: true, conference: { agreed: 'keepGoing', plan: null, note: null } });
  assert.deepEqual(conferring.validateConference({ agreed: 'changePlan', plan: PLAN }, { notesOn: false }).conference, { agreed: 'changePlan', plan: PLAN, note: null });
  assert.equal(conferring.validateConference({ agreed: 'changePlan' }, { notesOn: true }).ok, false, 'a changed plan is named');
  assert.equal(conferring.validateConference({ agreed: 'changePlan', plan: { when: 'x', will: PLAN.will } }, { notesOn: true }).ok, false);
  assert.equal(conferring.validateConference({ agreed: 'keepGoing', plan: PLAN }, { notesOn: true }).ok, false, 'no plan rides along with another choice');
  assert.equal(conferring.validateConference({ agreed: 'somethingElse' }, { notesOn: true }).ok, false);
  assert.equal(conferring.validateConference(null, { notesOn: true }).ok, false);
});

test('the teacher\'s short note: only where the class\'s setting keeps notes, trimmed, at most 200 characters', () => {
  const kept = conferring.validateConference({ agreed: 'keepGoing', note: '  Asked for   a quiet seat.  ' }, { notesOn: true });
  assert.equal(kept.conference.note, 'Asked for a quiet seat.');
  assert.equal(conferring.validateConference({ agreed: 'keepGoing', note: '   ' }, { notesOn: true }).conference.note, null);
  assert.equal(conferring.validateConference({ agreed: 'keepGoing', note: 'x'.repeat(200) }, { notesOn: true }).ok, true);
  const long = conferring.validateConference({ agreed: 'keepGoing', note: 'x'.repeat(201) }, { notesOn: true });
  assert.equal(long.ok, false);
  assert.match(long.message, /200/);
  const off = conferring.validateConference({ agreed: 'keepGoing', note: 'A note.' }, { notesOn: false });
  assert.equal(off.ok, false);
  assert.match(off.message, /notes are turned off/i);
  assert.equal(conferring.validateConference({ agreed: 'keepGoing', note: 7 }, { notesOn: true }).ok, false);
});

test('a conference record names its goal, student, class and cycle, and keeps the figure as it stood with its source', () => {
  const figure = { kind: 'onTime', due: 3, onTime: 2, late: 1, notFinished: 0, source: 'From made-up records.' };
  const record = conferring.buildConferenceRecord({ goalId: 'g1', goal: GOAL, number: 2, conference: { agreed: 'keepGoing', plan: null, note: 'A note.' }, figure, teacherEmail: 'Teacher@Example.test', now: 1000 });
  assert.equal(conferring.conferenceId('g1', 2), 'g1__c2');
  assert.deepEqual(record, {
    schemaVersion: 1, type: 'conference', goalId: 'g1', studentId: 'made-up-student', classId: 'made-up-class', cycleId: 'made-up-class__1',
    number: 2, agreed: 'keepGoing', plan: null, note: 'A note.', figure, teacherEmail: 'teacher@example.test',
    authorizedTeacherEmails: ['teacher@example.test'], at: 1000,
  });
});

test('what a student is sent of a conference leaves the teacher\'s note and address out; the teacher is sent the note', () => {
  const record = conferring.buildConferenceRecord({ goalId: 'g1', goal: GOAL, number: 1, conference: { agreed: 'newGoal', plan: null, note: 'Private.' }, figure: null, teacherEmail: 'teacher@example.test', now: 5 });
  const student = conferring.publicConference(record);
  assert.deepEqual(student, { number: 1, at: 5, agreed: 'newGoal', agreedLabel: 'Set a new goal', plan: null });
  assert.equal(JSON.stringify(student).includes('Private'), false);
  const teacher = conferring.publicConference(record, { forTeacher: true });
  assert.equal(teacher.note, 'Private.');
  assert.equal(JSON.stringify(teacher).includes('example.test'), false);
});

test('a look back is three choices from fixed lists, each with its plain label; nothing typed', () => {
  const lists = conferring.reflectionChoices();
  assert.deepEqual(Object.keys(lists), ['helped', 'gotInTheWay', 'next']);
  for (const list of Object.values(lists)) {
    assert.ok(list.question.endsWith('?'));
    assert.ok(list.options.length >= 3);
    for (const option of list.options) assert.ok(option.value && option.label, JSON.stringify(option));
  }
  assert.ok(lists.gotInTheWay.options.some((option) => option.value === 'wantTeacherHelp' && option.label === 'I want help from my teacher'));
  const pick = { helped: lists.helped.options[0].value, gotInTheWay: 'wantTeacherHelp', next: lists.next.options[0].value };
  assert.deepEqual(conferring.validateReflection(pick), { ok: true, reflection: pick });
  assert.equal(conferring.validateReflection({ ...pick, helped: 'typed words' }).ok, false);
  assert.equal(conferring.validateReflection({ ...pick, next: undefined }).ok, false);
  assert.equal(conferring.validateReflection({ ...pick, words: 'anything' }).ok, false, 'nothing else is taken');
  assert.equal(conferring.validateReflection(null).ok, false);
});

test('no wording of the choices says what caused a result', () => {
  const text = JSON.stringify([conferring.reflectionChoices(), conferring.CONFERENCE_AGREED_LABEL]);
  assert.equal(/\b(because of|caused|thanks to|led to|made me|improved by)\b/i.test(text), false);
  assert.equal(/MathMaster/i.test(text), false);
});

test('the look back opens when the goal has ended or the cycle is looking back or over', () => {
  const open = (status, state) => conferring.reflectionOpen({ goal: { ...GOAL, status }, cycleState: state });
  assert.equal(open(GOAL_STATUS.ACTIVE, GOAL_CYCLE_STATE.RUNNING), false);
  assert.equal(open(GOAL_STATUS.ACTIVE, GOAL_CYCLE_STATE.LOOKING_BACK), true);
  assert.equal(open(GOAL_STATUS.ACTIVE, GOAL_CYCLE_STATE.ENDED), true);
  assert.equal(open('ended', GOAL_CYCLE_STATE.RUNNING), true);
  assert.equal(open(GOAL_STATUS.REACHED, GOAL_CYCLE_STATE.RUNNING), true);
});

test('a look back record and what is sent of it', () => {
  const pick = { helped: 'askedMyTeacher', gotInTheWay: 'nothing', next: 'newGoal' };
  const record = conferring.buildReflectionRecord({ goalId: 'g1', goal: GOAL, reflection: pick, now: 9 });
  assert.equal(conferring.reflectionId('g1'), 'g1__r');
  assert.deepEqual(record, {
    schemaVersion: 1, type: 'reflection', goalId: 'g1', studentId: 'made-up-student', classId: 'made-up-class', cycleId: 'made-up-class__1',
    ...pick, authorizedTeacherEmails: ['teacher@example.test'], at: 9,
  });
  const sent = conferring.publicReflection(record);
  assert.deepEqual(Object.keys(sent), ['at', 'helped', 'gotInTheWay', 'next']);
  assert.deepEqual(sent.helped, { value: 'askedMyTeacher', label: 'Asking my teacher' });
  assert.equal(JSON.stringify(sent).includes('example.test'), false);
});
