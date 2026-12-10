// "GIVE EXTRA TIME": a teacher gives one student their own later deadline on
// one assignment, from the gradebook's student detail.
//
// The real callable, ingestion and refusals run against the emulator in
// tests/integration/teacherExtension.test.mjs. This file pins the pure parts:
// the planner's new change, the screen's model (which mirrors the server's
// refusals), the staff history's label, and where the control is drawn.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import {
  OVERRIDE_CHANGE,
  TEACHER_EXTENSION_CHANGE,
  planStudentOverrideChange,
  resolveOverrideStorageMode,
  resolveStudentDeadlines,
  resolveStudentOverride,
} from '../../functions/shared/studentAssignmentOverrides.mjs';
import {
  defaultExtraTimeUntilMs,
  extraTimeProblem,
  extraTimeRequest,
  instantFromLocalInput,
  localInputValue,
  studentFinalCutoffMs,
} from '../../src/platform/teacher/teacherExtraTimeModel.js';
import { MAX_TEACHER_EXTENSION_DAYS, teacherExtensionProblem } from '../../functions/shared/teacherExtension.mjs';
import { describeOverrideHistory } from '../../src/platform/teacher/studentOverrideHistory.js';
import { importsComponent } from './helpers/componentImport.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const DAY = 86_400_000;
const NOW = Date.parse('2026-12-09T15:00:00.000Z');
const iso = (ms) => new Date(ms).toISOString();
const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');

const assignment = (extra = {}) => ({
  id: 'makeup-1',
  title: 'Make-up 4.2',
  dueAt: iso(NOW - 3 * DAY),
  lateDueAt: iso(NOW - 2 * DAY),
  ...extra,
});

const plan = ({ existingPrivate = null, lateDueAt, onShared = {} }) => planStudentOverrideChange({
  assignmentId: 'makeup-1',
  assignment: assignment({ studentOverrides: onShared }),
  studentId: 's1',
  existingPrivate,
  change: { kind: TEACHER_EXTENSION_CHANGE, lateDueAt, reason: 'teacher-extension' },
  authorization: { classId: 'c1', authorizedTeacherEmails: ['t@example.org'] },
  actor: { email: 't@example.org', uid: 'u1', role: 'teacher' },
  nowMs: NOW,
  storageMode: resolveOverrideStorageMode({ sharedRetired: true }),
});

/* ------------------------------------------------------------- the planner */

test('the planner moves the student\'s own cutoff, leaves the attendance stub alone, and records a teacherExtension event', () => {
  const result = plan({ lateDueAt: iso(NOW + DAY) });
  assert.equal(result.after.lateDueAt, iso(NOW + DAY));
  assert.equal(result.after.extension ?? null, null, 'attendance never reads it as an absence extension');
  assert.equal(result.after.reopened, false, 'a reopen holds an export; it opens nothing');
  assert.equal(result.event.kind, 'teacherExtension');
  assert.equal(result.event.reason, 'teacher-extension');
  assert.equal(resolveStudentDeadlines({ assignment: assignment(), override: result.after }).finalCloseAtMs, NOW + DAY);
});

test('the planner never shortens: an earlier date leaves the cutoff as it was', () => {
  const existingPrivate = { studentId: 's1', assignmentId: 'makeup-1', lateDueAt: iso(NOW + 3 * DAY), revision: 1 };
  assert.equal(plan({ existingPrivate, lateDueAt: iso(NOW + DAY) }).after.lateDueAt, iso(NOW + 3 * DAY));
  assert.equal(plan({ existingPrivate, lateDueAt: iso(NOW + 4 * DAY) }).after.lateDueAt, iso(NOW + 4 * DAY));
  assert.throws(() => plan({ lateDueAt: null }), /needs the new deadline/);
});

test('extra time after a Late Pass replaces the pass\'s cutoff for every section (the pass marker drops)', () => {
  const passEnd = iso(NOW + DAY / 2);
  const existingPrivate = {
    studentId: 's1', assignmentId: 'makeup-1', lateDueAt: passEnd, revision: 1,
    latePass: { lateDueAt: passEnd, cutoffBefore: iso(NOW - 2 * DAY) },
  };
  const result = plan({ existingPrivate, lateDueAt: iso(NOW + 2 * DAY) });
  assert.equal(result.record.lateDueAt, iso(NOW + 2 * DAY));
  assert.equal(result.record.latePass ?? null, null);
});

/* ---------------------------------------------------------------- the model */

test('the screen reads the student\'s current last day from the resolver every reader uses', () => {
  assert.equal(studentFinalCutoffMs({ assignment: assignment(), studentId: 's1' }), NOW - 2 * DAY);
  const withOwn = assignment({ studentOverrides: { s1: { lateDueAt: iso(NOW + DAY) } } });
  assert.equal(studentFinalCutoffMs({ assignment: withOwn, studentId: 's1' }), NOW + DAY);
  assert.equal(studentFinalCutoffMs({ assignment: withOwn, studentId: 's2' }), NOW - 2 * DAY, 'a classmate keeps the class cutoff');
  assert.equal(studentFinalCutoffMs({ assignment: { id: 'x' }, studentId: 's1' }), null);
  assert.equal(
    studentFinalCutoffMs({ assignment: withOwn, studentId: 's1' }),
    resolveStudentDeadlines({ assignment: withOwn, override: resolveStudentOverride({ assignment: withOwn, studentId: 's1' }) }).finalCloseAtMs,
  );
});

test('the default is 24 hours past whichever is later, now or the current deadline', () => {
  assert.equal(defaultExtraTimeUntilMs({ currentCutoffMs: NOW - 2 * DAY, nowMs: NOW }), NOW + DAY);
  assert.equal(defaultExtraTimeUntilMs({ currentCutoffMs: NOW + 3 * DAY, nowMs: NOW }), NOW + 4 * DAY);
  assert.equal(defaultExtraTimeUntilMs({ currentCutoffMs: null, nowMs: NOW + 1234 }) % 60_000, 0, 'to the minute');
  const closed = NOW - 2 * DAY;
  assert.equal(extraTimeProblem({ proposedMs: defaultExtraTimeUntilMs({ currentCutoffMs: closed, nowMs: NOW }), currentCutoffMs: closed, nowMs: NOW }), null);
});

test('the screen refuses what the server refuses, before asking it', () => {
  const current = NOW + DAY;
  assert.match(extraTimeProblem({ proposedMs: Number.NaN, currentCutoffMs: current, nowMs: NOW }), /Choose the new deadline/);
  assert.match(extraTimeProblem({ proposedMs: NOW - 1, currentCutoffMs: null, nowMs: NOW }), /already passed/);
  assert.match(extraTimeProblem({ proposedMs: NOW + (MAX_TEACHER_EXTENSION_DAYS + 1) * DAY, currentCutoffMs: null, nowMs: NOW }), /at most 60 days/);
  assert.match(extraTimeProblem({ proposedMs: current, currentCutoffMs: current, nowMs: NOW }), /later than the current deadline/);
  assert.equal(extraTimeProblem({ proposedMs: current + 60_000, currentCutoffMs: current, nowMs: NOW }), null);
  assert.equal(MAX_TEACHER_EXTENSION_DAYS, 60);
  // One rule, both sides: the server refuses with the same code and sentence.
  assert.deepEqual(teacherExtensionProblem({ proposedMs: current, currentCutoffMs: current, nowMs: NOW }), {
    code: 'not-later', message: extraTimeProblem({ proposedMs: current, currentCutoffMs: current, nowMs: NOW }),
  });
  const store = readFileSync(new URL('../../functions/shared/studentAssignmentOverrideStore.mjs', import.meta.url), 'utf8');
  assert.equal((executableSource(store).match(/teacherExtensionProblem\(\{/g) || []).length, 2, 'the store checks the date, then each student\'s cutoff');
});

test('the kind is its own export, not in OVERRIDE_CHANGE, which the teacher\'s first load carries', () => {
  assert.equal(TEACHER_EXTENSION_CHANGE, 'teacherExtension');
  assert.equal(Object.values(OVERRIDE_CHANGE).includes(TEACHER_EXTENSION_CHANGE), false);
});

test('the date rules stay out of the teacher\'s first load: the shared overrides module does not carry them', () => {
  const shared = executableSource(read('functions/shared/studentAssignmentOverrides.mjs'));
  assert.doesNotMatch(shared, /teacherExtension\.mjs|MAX_TEACHER_EXTENSION_DAYS/);
});

test('the date input round-trips in the browser\'s own time zone, and the request is the server\'s shape', () => {
  const ms = new Date(2026, 11, 10, 15, 30).getTime();
  assert.equal(localInputValue(ms), '2026-12-10T15:30');
  assert.equal(instantFromLocalInput('2026-12-10T15:30'), ms);
  assert.ok(Number.isNaN(instantFromLocalInput('')));
  assert.ok(Number.isNaN(instantFromLocalInput('12/10/2026')));
  assert.deepEqual(extraTimeRequest({ assignmentId: 'a', classId: 'c', studentId: 's', lateDueAtMs: ms }), {
    assignmentId: 'a', classId: 'c', studentIds: ['s'], change: { kind: 'teacherExtension', lateDueAtMs: ms },
  });
});

/* ---------------------------------------------------- history and the screen */

test('the staff history names extra time and a Late Pass, not "Change"', () => {
  const rows = describeOverrideHistory([
    { id: 'e2', kind: 'teacherExtension', at: iso(NOW), actorEmail: 't@example.org', revision: 2, before: { lateDueAt: iso(NOW) }, after: { lateDueAt: iso(NOW + DAY) } },
    { id: 'e1', kind: 'latePass', at: iso(NOW - DAY), actorEmail: '', actorRole: 'student', revision: 1, before: null, after: { lateDueAt: iso(NOW) } },
  ]);
  assert.deepEqual(rows.map((row) => row.label), ['Extra time from the teacher', 'Late Pass']);
  assert.match(rows[0].summary, /final cutoff/);
});

test('the gradebook\'s student detail draws the control, which loads with the gradebook and never on the first load', () => {
  // gradebookTabView.jsx itself loads on demand (firstLoadTeacherHeadroom.test.mjs).
  assert.ok(importsComponent('src/app/teacher/gradebookTabView.jsx', 'StudentExtraTimeControl', 'src/components/teacher/StudentExtraTimeControl.jsx'));
  for (const file of ['src/app/teacher/TeacherWorkspace.jsx', 'src/app/lazyScreens.js', 'src/App.jsx']) {
    assert.doesNotMatch(read(file), /StudentExtraTimeControl/, file);
  }
  const gradebook = executableSource(read('src/app/teacher/gradebookTabView.jsx'));
  assert.match(gradebook, /<AssignmentGradeOverrideControls [\s\S]*?\/><StudentExtraTimeControl assignment=\{selectedAssignment\} student=\{student\} classId=\{student\.classId \|\| activeClass\?\.classId \|\| null\} studentName=\{formatStudentName\(student\)\} \/>/);
  const control = executableSource(read('src/components/teacher/StudentExtraTimeControl.jsx'));
  assert.match(control, /await httpsCallable\(functions, 'setStudentAssignmentControls'\)\(extraTimeRequest\(\{/);
  assert.match(control, /extraTimeProblem\(\{ proposedMs, currentCutoffMs, nowMs: now\(\) \}\)/, 'checked again at save time, with a fresh clock');
});

test('the control says where the student stands and offers the button', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  try {
    const { default: StudentExtraTimeControl } = await server.ssrLoadModule('/src/components/teacher/StudentExtraTimeControl.jsx');
    const render = (props) => renderToStaticMarkup(React.createElement(StudentExtraTimeControl, { now: () => NOW, studentName: 'Ana R.', ...props }))
      .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const closed = render({ assignment: assignment(), student: { id: 's1', classId: 'c1' } });
    assert.match(closed, /^Closed for this student since .+ Give extra time$/);
    const open = render({ assignment: assignment({ studentOverrides: { s1: { lateDueAt: iso(NOW + DAY) } } }), student: { id: 's1' } });
    assert.match(open, /^Open for this student until .+ Give extra time$/);
    assert.equal(render({ assignment: null, student: { id: 's1' } }), '');
  } finally {
    await server.close();
  }
});
