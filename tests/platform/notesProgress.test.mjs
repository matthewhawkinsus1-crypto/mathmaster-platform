// WHO FINISHED THE NOTES (NOTES_PROGRESS): the switch, the counting, and
// getClassNotesProgress run on the server's own code: whom it refuses, whom it
// counts, and that no word a student filled in, and no line of their backup,
// ever comes back. As shipped it refuses everyone (districtWrappedGrading.test.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { documentDb, runOnce } from './helpers/wrappedFunctionsHarness.mjs';
import { CALLERS, CURRENT, OTHER_TEACHER, TEACHER, modulesOf, uidOf } from './helpers/wrappedFunctionsProof.mjs';
import { A, isolationWorld } from '../integration/callableIsolation/callableIsolationWorld.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { CLASSWORK_NOTES, NOTES_PROGRESS, notesProgressOn } from '../../functions/shared/learningDesignSwitches.mjs';
import { notesProgress, progressCards } from '../../functions/shared/classworkNotesProgress.mjs';
import { NOTES_DRAFT_INDEX, NOTES_DRAFT_SUFFIX, noteCards, notesRecord, placeWord } from '../../src/platform/notes/classworkNotes.js';
import { buildQuestionDraftKey } from '../../src/questionDraftStorage.js';
import { buildWorkspaceDraftPatch, MAX_WORKSPACE_DRAFT_ENTRIES, mergeWorkspaceDraftDocument, mergeWorkspaceDraftDocumentReport, workspaceDraftDocumentId } from '../../functions/shared/workspaceDraftSchema.mjs';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const LINES = ['An [[equation]] shows that two [[expressions]] are equal.', 'To undo adding, [[subtract]] the same number from both sides.'];
const NOTES = { on: true, cards: LINES };
const cards = noteCards(LINES);

/** A student's backup, made by the code that makes it: their notes, and an unfinished answer beside them. */
const SECRET = 'my private unfinished answer 73';
const backupOf = (studentId, record, assignmentId = A.assignment) => {
  const key = (questionIndex) => buildQuestionDraftKey({ studentId, assignmentId, questionIndex });
  return mergeWorkspaceDraftDocument({ patch: buildWorkspaceDraftPatch({
    studentId, assignmentId, classId: A.class,
    entries: [
      { key: `${key(0)}:answer`, value: SECRET, savedAt: 5, questionIndex: 0, variantIndex: 0 },
      { key: `${key(NOTES_DRAFT_INDEX)}:${NOTES_DRAFT_SUFFIX}`, value: record, savedAt: 6, questionIndex: NOTES_DRAFT_INDEX, variantIndex: 0 },
    ],
  }) });
};
const place = (saved, card, blank, shown = false) => placeWord(saved, cards[card], blank, cards[card].answers[blank], { shown });
const twoOfThree = place(place(notesRecord({ started: true }), 0, 0), 0, 1, true);
const allThree = place(twoOfThree, 1, 0);

test('a student has not started, has started or has finished, counted as the card itself counts', () => {
  const today = progressCards({ classworkNotes: NOTES });
  assert.deepEqual(notesProgress(today, null), { state: 'notStarted', filled: 0, shown: 0 });
  assert.deepEqual(notesProgress(today, backupOf('s1', twoOfThree)), { state: 'started', filled: 2, shown: 1 });
  assert.deepEqual(notesProgress(today, backupOf('s1', allThree)), { state: 'finished', filled: 3, shown: 1 });
  assert.equal(notesProgress(today, backupOf('s1', notesRecord({ started: true }))).state, 'started', 'went on to Classwork with every blank empty');
  // A word that is not the blank's is not one, whoever put it in the record.
  assert.equal(notesProgress(today, backupOf('s1', { filled: { [cards[0].id]: ['wrong', 'words'] }, helped: { [cards[0].id]: [true, true] } })).state, 'notStarted');
  assert.deepEqual(notesProgress(today, backupOf('s1', { started: true, filled: { [cards[0].id]: ['equation', 'words'] }, helped: { [cards[0].id]: [false, true] } })), { state: 'started', filled: 1, shown: 0 }, 'Show me on a word that no longer fits is not counted');
  // The teacher rewords a card: its blanks are empty again, as they are for the student.
  const reworded = progressCards({ classworkNotes: { on: true, cards: [LINES[0], 'To undo adding, [[subtract]] on both sides.'] } });
  assert.deepEqual(notesProgress(reworded, backupOf('s1', allThree)), { state: 'started', filled: 2, shown: 1 });
  // Cards with nothing to fill in are finished by going on.
  const plain = progressCards({ classworkNotes: { on: true, cards: ['Read this first.'] } });
  assert.equal(notesProgress(plain, backupOf('s1', notesRecord({ started: true }))).state, 'finished');
  assert.equal(notesProgress(plain, null).state, 'notStarted');
  // A line written twice is one card, on both sides.
  assert.equal(progressCards({ classworkNotes: { on: true, cards: [LINES[0], LINES[0]] } }).length, 1);
  assert.equal(progressCards({ classworkNotes: { ...NOTES, on: false } }), null);
  assert.equal(progressCards({}), null);
});

const entry = (key, value, savedAt, questionIndex) => ({ key, value, savedAt, questionIndex, variantIndex: 0 });
const savedAs = (existing, entries) => mergeWorkspaceDraftDocumentReport({ existing, patch: buildWorkspaceDraftPatch({ studentId: 's1', assignmentId: 'a', entries }) });
const notesKey = (more = {}) => `${buildQuestionDraftKey({ studentId: 's1', assignmentId: 'a', questionIndex: NOTES_DRAFT_INDEX, ...more })}:${NOTES_DRAFT_SUFFIX}`;

test('only the student\'s own record of the notes is counted, and the newest of them', () => {
  const today = progressCards({ classworkNotes: NOTES });
  const stateOf = (...entries) => notesProgress(today, savedAs(null, entries).document).state;
  assert.equal(stateOf(entry(notesKey(), allThree, 1, NOTES_DRAFT_INDEX)), 'finished', 'control');
  for (const sessionMode of ['preview', 'post-deadline-practice']) assert.equal(stateOf(entry(notesKey({ sessionMode }), allThree, 1, NOTES_DRAFT_INDEX)), 'notStarted', sessionMode);
  assert.equal(stateOf(entry(notesKey(), allThree, 1, 3)), 'notStarted', 'a question\'s own draft, whatever its key ends with');
  const second = notesKey({ variantIndex: 1 });
  assert.equal(stateOf(entry(notesKey(), twoOfThree, 1, NOTES_DRAFT_INDEX), entry(second, allThree, 2, NOTES_DRAFT_INDEX)), 'finished');
  assert.equal(stateOf(entry(notesKey(), twoOfThree, 2, NOTES_DRAFT_INDEX), entry(second, allThree, 1, NOTES_DRAFT_INDEX)), 'started');
});

test('a student who finished is never shown as not started, however much they save after', () => {
  const today = progressCards({ classworkNotes: NOTES });
  const finishedAt = (time) => savedAs(null, [entry(notesKey(), allThree, time, NOTES_DRAFT_INDEX)]).document;
  const later = (count, size) => Array.from({ length: count }, (_, index) => entry(`${buildQuestionDraftKey({ studentId: 's1', assignmentId: 'a', questionIndex: index })}:answer`, 'x'.repeat(size), index + 2, index));
  const pages = { many: later(MAX_WORKSPACE_DRAFT_ENTRIES, 5), large: later(40, 15_998) }; // 25 of the large ones fill it to the last byte
  for (const [what, entries] of Object.entries(pages)) {
    // A page with the switch on keeps the record, and no other work loses its place to it.
    // Whether the notes came first or the student went back to them last.
    for (const time of [1, 100_000]) {
      globalThis.__NOTES_PROGRESS__ = true;
      let kept;
      let alone;
      try { kept = savedAs(finishedAt(time), entries); alone = savedAs(null, entries); } finally { delete globalThis.__NOTES_PROGRESS__; }
      assert.deepEqual(notesProgress(today, kept.document), { state: 'finished', filled: 3, shown: 1 }, what);
      assert.deepEqual(kept.droppedKeys, alone.droppedKeys, `${what}: nothing more is dropped because of it`);
      assert.equal(kept.document.entries.length, alone.document.entries.length + 1, what);
    }
    // A page from before the switch drops it, as today: then the answer is "not known".
    const dropped = savedAs(finishedAt(1), entries);
    assert.ok(dropped.droppedKeys.includes(notesKey()), `control, ${what}: it is dropped`);
    assert.deepEqual(notesProgress(today, dropped.document), { state: 'notKnown', filled: 0, shown: 0 }, what);
  }
  // Room to spare and no record: the notes were not started.
  assert.equal(notesProgress(today, savedAs(null, later(20, 100)).document).state, 'notStarted');
});

/* --------------------------------------------------------- the server's call */

const NOW = Date.parse('2026-12-30T15:00:00.000Z');
const SPEC = { file: 'gradingFunctions.js', nowMs: NOW, fresh: true };
const asThisDistrict = (value) => {
  if (typeof value === 'string') {
    if (value === A.teacherEmail) return TEACHER;
    if (value === A.teacherUid) return uidOf('teacher');
    return value === 'district-a' ? CURRENT : value;
  }
  if (Array.isArray(value)) return value.map(asThisDistrict);
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([key, entry]) => [asThisDistrict(key), asThisDistrict(entry)]));
  }
  return value;
};
const WORLD = Object.fromEntries(isolationWorld({ nowMs: NOW }).filter(([path]) => !path.includes('iso-b')).map(([path, data]) => [asThisDistrict(path), asThisDistrict(data)]));
const ASSIGNMENT = `assignments/${A.assignment}`;
const draftAt = (studentId, record) => [`studentWorkspaceDrafts/${workspaceDraftDocumentId({ studentId, assignmentId: A.assignment })}`, backupOf(studentId, record)];
const studentAt = (id, extra = {}) => [`grades/${id}`, { ...WORLD[`grades/${A.student}`], studentId: id, ...extra }];
const BASE = {
  ...WORLD,
  [ASSIGNMENT]: { ...WORLD[ASSIGNMENT], classworkNotes: NOTES },
  ...Object.fromEntries([studentAt('iso-a-second'), studentAt('iso-a-third'), draftAt(A.student, allThree), draftAt('iso-a-second', twoOfThree)]),
};
const OWN = { assignmentId: A.assignment, classId: A.class };
const ask = async (caller, { seed = BASE, data = OWN } = {}) => {
  globalThis.__NOTES_PROGRESS__ = true;
  try {
    const request = { data, auth: typeof caller === 'string' ? CALLERS[caller] : caller, rawRequest: { headers: {} } };
    const ran = await runOnce(modulesOf(SPEC).wrapped, 'getClassNotesProgress', request, { makeDb: () => documentDb(seed), dump: (db) => db.dump(), nowMs: NOW });
    assert.equal(ran.wrote, false, 'it never writes');
    return ran.outcome;
  } finally { delete globalThis.__NOTES_PROGRESS__; }
};
const MINE = 'teacher, this district';

test('the class\'s teacher is told, for each student, a state and two counts', async () => {
  const { answered } = await ask(MINE);
  assert.ok(answered);
  assert.deepEqual({ notes: answered.notes, blanks: answered.blanks, truncated: answered.truncated }, { notes: true, blanks: 3, truncated: false });
  assert.deepEqual([...answered.students].sort((a, b) => a.studentId.localeCompare(b.studentId)), [
    { studentId: 'iso-a-second', state: 'started', filled: 2, shown: 1 },
    { studentId: 'iso-a-third', state: 'notStarted', filled: 0, shown: 0 },
    { studentId: A.student, state: 'finished', filled: 3, shown: 1 },
  ].sort((a, b) => a.studentId.localeCompare(b.studentId)));
});

test('in a class of more than one batch, each student gets their own row', async () => {
  const ids = Array.from({ length: 60 }, (_, index) => `iso-a-batch-${String(index).padStart(3, '0')}`);
  const saved = [allThree, twoOfThree, null];
  // Every third student has no backup at all, the first of a batch among them.
  const seed = { ...BASE, ...Object.fromEntries(ids.flatMap((id, index) => [studentAt(id), ...(saved[index % 3] ? [draftAt(id, saved[index % 3])] : [])])) };
  const { answered } = await ask(MINE, { seed });
  const rows = new Map(answered.students.map((student) => [student.studentId, student]));
  assert.equal(rows.size, 63);
  assert.equal(answered.students.length, 63);
  ids.forEach((id, index) => assert.equal(rows.get(id).state, ['finished', 'started', 'notStarted'][index % 3], id));
  assert.equal(rows.get('iso-a-third').state, 'notStarted');
});

test('no answer text comes back: not a word of the notes, nor anything else in the backup', async () => {
  assert.ok(JSON.stringify(BASE).includes(SECRET), 'control: the backup holds an unfinished answer');
  const { answered } = await ask(MINE);
  const sent = JSON.stringify(answered);
  for (const text of [SECRET, 'equation', 'expressions', 'subtract', 'valueJson', 'entries', 'mathmaster:draft']) assert.ok(!sent.includes(text), text);
  assert.deepEqual(Object.keys(answered).sort(), ['assignmentId', 'blanks', 'classId', 'generatedAt', 'notes', 'students', 'truncated']);
  for (const student of answered.students) assert.deepEqual(Object.keys(student).sort(), ['filled', 'shown', 'state', 'studentId']);
});

test('a teacher of another class is refused, and so are a student and a signed-out caller', async () => {
  const other = await ask('another teacher');
  assert.equal(other.answered, undefined);
  assert.equal(other.failed.code, 'permission-denied');
  assert.equal((await ask('student')).failed.code, 'permission-denied');
  assert.equal((await ask('no sign-in')).failed.code, 'unauthenticated');
  // The same teacher, asking for a class that is another teacher's.
  const theirs = { ...BASE, 'classes/iso-a-other-class': { ...WORLD[`classes/${A.class}`], teacherOfRecord: OTHER_TEACHER } };
  assert.equal((await ask(MINE, { seed: theirs, data: { ...OWN, classId: 'iso-a-other-class' } })).failed.code, 'permission-denied');
});

test('a teacher of another district is refused, even one the class names as its teacher', async () => {
  const another = 'another-district';
  // The class, and all of its records, are another district's; the caller is this district's and is named on the class.
  const elsewhere = Object.fromEntries(Object.entries(BASE).map(([path, data]) => [path, /^(classes|assignments|grades|studentWorkspaceDrafts)\//.test(path) ? { ...data, district: another } : data]));
  const refused = await ask(MINE, { seed: elsewhere });
  assert.equal(refused.answered, undefined);
  assert.equal(refused.failed.code, 'not-found');
  // Only the assignment is another district's.
  assert.equal((await ask(MINE, { seed: { ...BASE, [ASSIGNMENT]: { ...BASE[ASSIGNMENT], district: another } } })).failed.code, 'not-found');
  // Only one student's records are: that student is in no answer.
  const one = { ...BASE, 'grades/iso-a-second': { ...BASE['grades/iso-a-second'], district: another } };
  assert.ok(!JSON.stringify((await ask(MINE, { seed: one })).answered).includes('iso-a-second'));
  // Only the class is: the assignment and the students are this district's.
  const classOnly = await ask(MINE, { seed: { ...BASE, [`classes/${A.class}`]: { ...BASE[`classes/${A.class}`], district: another } } });
  assert.equal(classOnly.answered, undefined);
  assert.match(classOnly.failed.message, /class no longer exists/);
  // Only one student's backup is: nothing in it is counted.
  const [draftPath, draft] = draftAt(A.student, allThree);
  const backupOnly = (await ask(MINE, { seed: { ...BASE, [draftPath]: { ...draft, district: another } } })).answered;
  assert.deepEqual(backupOnly.students.find((student) => student.studentId === A.student), { studentId: A.student, state: 'notStarted', filled: 0, shown: 0 });
  // The real database sends only the fields asked for (the one in these tests sends all): the district must be one of them.
  assert.match(executableSource(read('functions/lib/notesProgressStore.js')), /\.select\("status", "mergedInto", DISTRICT_FIELD\)/);
  // Signed in as a district the platform does not have.
  assert.equal((await ask('teacher, unknown district')).answered, undefined);
});

test('an assignment not given to the class is refused; one with no notes is answered with nobody', async () => {
  const notGiven = { ...BASE, 'assignments/iso-a-not-given': { ...BASE[ASSIGNMENT], assignedClassIds: ['iso-a-other-class'], classIds: ['iso-a-other-class'] } };
  assert.equal((await ask(MINE, { seed: notGiven, data: { ...OWN, assignmentId: 'iso-a-not-given' } })).failed.code, 'failed-precondition');
  const { answered } = await ask(MINE, { seed: { ...BASE, [ASSIGNMENT]: WORLD[ASSIGNMENT] } });
  assert.deepEqual([answered.notes, answered.blanks, answered.students], [false, 0, []]);
  for (const id of ['a/b', '..', '']) assert.equal((await ask(MINE, { data: { ...OWN, assignmentId: id } })).failed.code, 'invalid-argument');
});

test('a disabled or merged student is not counted, and a class past the limit says so', async () => {
  const less = { ...BASE, ...Object.fromEntries([studentAt('iso-a-second', { status: 'disabled' }), studentAt('iso-a-third', { status: 'merged', mergedInto: A.student })]) };
  assert.deepEqual((await ask(MINE, { seed: less })).answered.students.map((student) => student.studentId), [A.student]);
  const many = { ...BASE, ...Object.fromEntries(Array.from({ length: 198 }, (_, index) => studentAt(`iso-a-many-${String(index).padStart(3, '0')}`))) };
  const over = (await ask(MINE, { seed: many })).answered;
  assert.deepEqual([over.students.length, over.truncated], [200, true]);
});

/* ------------------------------------------------------------- the switch */

test('off as shipped: the build is told no, and nothing asks, draws or tells a student', async () => {
  assert.equal(NOTES_PROGRESS, false);
  assert.equal(notesProgressOn(), false);
  // Both switches are off today, so only the source can say that it needs both.
  assert.match(read('functions/shared/learningDesignSwitches.mjs'), /notesProgressOn = \(\) => \(globalThis\.__NOTES_PROGRESS__ \?\? \(NOTES_PROGRESS && CLASSWORK_NOTES\)\) === true;/);
  const { default: config } = await import('../../vite.config.js');
  const built = await config({ command: 'build', mode: 'production' });
  assert.equal(built.define['globalThis.__NOTES_PROGRESS__'], JSON.stringify(NOTES_PROGRESS && CLASSWORK_NOTES));
  for (const [file, place] of [
    ['src/components/teacher/AssignmentHub.jsx', "lazy(() => import('./NotesProgress.jsx')"],
    ['src/components/teacher/AssignmentHub.jsx', '<NotesProgress '],
    ['src/platform/notes/ClassworkNotes.jsx', 'Your teacher can see when you finish and how often you use Show me.'],
  ]) {
    const source = executableSource(read(file));
    assert.equal(source.split(place).length, 2, `${file}: ${place}`);
    assert.match(source.slice(0, source.indexOf(place)).slice(-260), /globalThis\.__NOTES_PROGRESS__ (?:&&|\?)/, `${file}: ${place}`);
  }
  // The call asks the switch before it reads anything.
  const functions = read('functions/gradingFunctions.js');
  const body = functions.slice(functions.indexOf('exports.getClassNotesProgress ='), functions.indexOf('exports.applyWorkspaceDraftRecovery ='));
  assert.ok(body.indexOf('notesProgressOn()') > 0 && body.indexOf('notesProgressOn()') < body.indexOf('requireClassTeacher('));
  // No teacher's page reads the backup itself.
  assert.doesNotMatch(executableSource(read('src/components/teacher/NotesProgress.jsx')), /studentWorkspaceDrafts|firestore/);
});
