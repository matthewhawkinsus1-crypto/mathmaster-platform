// A teacher's screens offer the classes they teach
// (docs/handoffs/lanes/review-teacher-first-hour.md, finding 1). The screens
// themselves are driven by tests/browser/teacherWorkflow/colleagueClassJourneys.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { studentsInClass } from '../../functions/shared/classModel.mjs';
import { inLessonClassOrder, lessonClassesAfterPick, lessonSaveRefusal, questionSaveRefusal } from '../../src/platform/teacher/lessonClassSave.js';
import { readFile } from 'node:fs/promises';

import { classesOnTeacherScreens, otherTeachersClasses, otherTeachersClassesSentence, teachesNoClass } from '../../src/platform/teacher/teacherScreenClasses.js';
import { buildDestinationGroups } from '../../src/assignmentDestinations.js';
import { executableSource } from './helpers/sourceContract.mjs';

const read = async (file) => executableSource(await readFile(new URL(`../../src/${file}`, import.meta.url), 'utf8'));
const mine = { classId: 'mine', name: 'Mine', period: 'Period 1', teacherOfRecord: 'Me@Example.test', status: 'active' };
const theirs = { classId: 'theirs', name: 'Theirs', period: 'Period 1', teacherOfRecord: 'other@example.test', status: 'active' };
const nobodys = { classId: 'nobodys', name: 'Nobody\'s', period: 'Period 2', teacherOfRecord: null, status: 'active' };
const all = [mine, theirs, nobodys];
const me = 'me@example.test';

test('a teacher gets the classes they are teacher of record for; the root administrator gets them all, as the same list', () => {
  assert.deepEqual(classesOnTeacherScreens({ classes: all, teacherEmail: me }), [{ ...mine, sharesPeriod: true }], 'and one that shares its period with another teacher\'s class says so');
  assert.equal(classesOnTeacherScreens({ classes: all, teacherEmail: me, isRootAdmin: true }), all);
  assert.deepEqual(classesOnTeacherScreens({ classes: all, teacherEmail: '' }), [], 'an account with no address teaches nothing');
  assert.deepEqual(classesOnTeacherScreens({ classes: null, teacherEmail: me }), []);
});

test('teaching no class is told apart from a school with no class records', () => {
  assert.equal(teachesNoClass({ classes: [], allClasses: all }), true);
  assert.equal(teachesNoClass({ classes: [mine], allClasses: all }), false);
  assert.equal(teachesNoClass({ classes: [], allClasses: [] }), false, 'periods stand in for classes there');
});

test('a shared lesson names the class the picker leaves out, and saving resolves it from the whole school', () => {
  const others = otherTeachersClasses({ assignedClassIds: ['mine', 'theirs'], classes: [mine], allClasses: all });
  assert.deepEqual(others, [theirs]);
  assert.match(otherTeachersClassesSentence(others), /^Also assigned to Theirs, taught by another teacher\./);
  assert.equal(otherTeachersClassesSentence([]), '');
  assert.deepEqual(buildDestinationGroups({ assignedClassIds: ['mine', 'theirs'], classes: all })[0].classIds, ['mine', 'theirs']);
  assert.throws(() => buildDestinationGroups({ assignedClassIds: ['mine', 'theirs'], classes: [mine] }), 'the premise: the short list refuses the save');
});

test('App scopes the one list its screens read, and hands the saves the whole one', async () => {
  const app = await read('App.jsx');
  assert.match(app, /const classes = useMemo\(\(\) => \(user\?\.role === 'teacher'\s*\? classesOnTeacherScreens\(\{ classes: allClasses, teacherEmail: user\.email, isRootAdmin: user\.isRootAdmin === true \}\)\s*: allClasses\)/);
  assert.match(app, /allClasses=\{allClasses\}\s*classes=\{classes\}/);
  assert.match(await read('app/teacher/TeacherWorkspace.jsx'), /const assignmentActionScope = \{[^}]*?\bclasses: allClasses,/);
});

test('in Assignment Review, "Clear" and "Select all" keep the other teacher\'s class, and the lesson\'s first class first', () => {
  const mine2 = { ...mine, classId: 'mine2', period: 'Period 4' };
  const pick = (lessonClassIds, chosen) => lessonClassesAfterPick({ lessonClassIds, assignedClassIds: lessonClassIds, chosen, classes: [mine, mine2], allClasses: [...all, mine2] });
  assert.deepEqual(pick(['mine', 'theirs'], ['mine', 'mine2']), ['mine', 'theirs', 'mine2']);
  assert.deepEqual(pick(['mine', 'theirs'], []), ['theirs']);
  assert.deepEqual(pick(['theirs', 'mine'], ['mine', 'mine2']), ['theirs', 'mine', 'mine2']);
  assert.deepEqual(pick([], ['mine', 'mine2']), ['mine', 'mine2']);
});

test('a class unticked and ticked again keeps its place, so a shared lesson keeps its first teacher', () => {
  assert.deepEqual(inLessonClassOrder(['mine', 'theirs'], ['theirs', 'mine']), ['mine', 'theirs']);
  assert.deepEqual(inLessonClassOrder(['a', 'b', 'c'], ['new', 'c', 'a']), ['a', 'c', 'new']);
  assert.deepEqual(inLessonClassOrder(undefined, ['b', 'a', 'b']), ['b', 'a']);
  assert.deepEqual(inLessonClassOrder(['a'], undefined), []);
});

test('a refused save says who may make it; any other failure keeps its own words', () => {
  const refused = Object.assign(new Error('Missing or insufficient permissions.'), { code: 'permission-denied' });
  assert.match(lessonSaveRefusal(refused, { storedClassIds: ['a', 'b'], savedClassIds: ['a'] }), /first class can change which classes have it/);
  assert.match(lessonSaveRefusal(refused, { storedClassIds: ['a'], savedClassIds: ['a'] }), /Only a teacher of one of this lesson’s classes/);
  assert.equal(lessonSaveRefusal(new Error('offline')), 'offline');
});

test('the question editor says who may change a lesson, and only to somebody who teaches none of its classes', () => {
  const refused = Object.assign(new Error('Missing or insufficient permissions.'), { code: 'permission-denied' });
  const lesson = { classes: all, teacherEmail: me };
  assert.equal(questionSaveRefusal(refused, { ...lesson, assignedClassIds: ['theirs'] }).message, 'Only a teacher of one of this lesson’s classes can change it. Nothing was saved.');
  assert.equal(questionSaveRefusal(refused, { ...lesson, assignedClassIds: ['theirs', 'mine'] }), refused, 'a teacher of the lesson was refused for something else');
  assert.equal(questionSaveRefusal(refused, { ...lesson, assignedClassIds: ['theirs'], administrator: true }), refused, 'an administrator may change any lesson');
  for (const none of [[], undefined]) assert.equal(questionSaveRefusal(refused, { ...lesson, assignedClassIds: none }), refused, 'any teacher may change a lesson with no class');
  const changed = new Error('This assignment changed after you opened the editor.');
  assert.equal(questionSaveRefusal(changed, { ...lesson, assignedClassIds: ['theirs'] }), changed, 'any other failure keeps its own words');
});

test('a lesson only other teachers\' classes have is shown as assigned, not as a Library copy', async () => {
  const hub = await read('components/teacher/AssignmentHub.jsx');
  assert.match(hub, /const othersClasses = assignedClasses\.length \? \[\] : otherTeachersClasses\(\{ assignedClassIds: assignment\.assignedClassIds, classes, allClasses \}\);/);
  assert.match(hub, /statusPill\(lifecycle, assignedClasses\.length > 0 \|\| othersClasses\.length > 0\)/);
  assert.match(hub, /\{!assignedClasses\.length && !othersClasses\.length && \(\s*<div className="tw-notice">This is a Library copy/);
  assert.match(await read('app/teacher/TeacherWorkspace.jsx'), /<AssignmentHub\s[\s\S]{0,600}?\sclasses=\{classes\}\s*allClasses=\{allClasses\}/);
  const actions = await read('app/teacher/workspaceAssignmentActions.js');
  assert.match(actions, /const refused = \(error\) => \{\s*throw questionSaveRefusal\(error, \{\s*assignedClassIds: questionEditorAssignment\.assignedClassIds, classes, teacherEmail: user\?\.email,\s*administrator: user\?\.isRootAdmin === true \|\| user\?\.canAdminister === true,\s*\}\);/);
  assert.match(actions, /transaction\.update\(assignmentRef, assignmentPatch\);\s*\}\)\.catch\(refused\);/, 'a live repair');
  assert.match(actions, /updateDoc\(doc\(db, 'assignments', questionEditorAssignment\.id\), assignmentPatch\)\.catch\(refused\);/, 'any other save');
});

test('a student with no class record, in a period a colleague teaches too, goes on no roster', () => {
  const mine = { classId: 'mine', period: 'Period 1', teacherOfRecord: 'a@example.test', status: 'active' };
  const quiet = { classId: 'quiet', period: 'Period 2', teacherOfRecord: 'a@example.test', status: 'active' };
  const theirs = { classId: 'theirs', period: 'Period 1', teacherOfRecord: 'b@example.test', status: 'active' };
  const past = { classId: 'past', period: 'Period 2', teacherOfRecord: 'b@example.test', status: 'archived' };
  const students = [{ id: 's1', classPeriod: 'Period 1' }, { id: 's2', classPeriod: 'Period 2' }, { id: 's3', classId: 'mine', classPeriod: 'Period 1' }];
  const classes = classesOnTeacherScreens({ classes: [mine, theirs, quiet, past], teacherEmail: 'a@example.test' });
  const roster = (classId) => studentsInClass({ students, classes, classId }).map((student) => student.id);
  assert.deepEqual(roster('mine'), ['s3']);
  assert.deepEqual(roster('quiet'), ['s2'], 'an archived class shares no period');
  assert.deepEqual(roster('mine'), studentsInClass({ students, classes: [mine, theirs, quiet, past], classId: 'mine' }).map((student) => student.id));
});
