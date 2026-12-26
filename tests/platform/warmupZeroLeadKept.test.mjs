/*
 * A WARM-UP THAT OPENS AS CLASS STARTS STAYS THAT WAY WHEN THE LESSON IS EDITED.
 *
 * "Open before class (minutes)" allows 0. A new lesson stored 0, and the timer
 * and the server's deadlines read it as 0; but saving Review / Edit Setup, for
 * any reason, read 0 as an empty box and stored 7.
 *
 * Assignment Review's Save runs as written, loaded through Vite with Firebase
 * replaced by a recorder (as exitTicketTimingAfterEdit.test.mjs does).
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { getWarmupState } from '../../src/assignmentLifecycle.js';
import { describeWarmupControl } from '../../src/platform/teacher/classLessonControls.js';
import { canonicalV5PersistencePatch, storedAssignmentToV5 } from '../../src/platform/contract/storedAssignmentV5.js';
import { applyWarmupTeacherControl } from '../../functions/shared/sectionDeadline.mjs';
import { compileTeacherImport } from '../../scripts/check-teacher-import.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');
const recorder = path.join(here, 'helpers/recordingWritesFirebase.mjs');
const LESSON = readFileSync(path.join(repo, 'teacher-import-jsons/algebra2-honors-module1/L1_Day1_Interval_Domain_Range.json'), 'utf8');
const DAY = '2026-10-20';
const CLASSES = [{ classId: 'c1', name: 'Algebra II', period: 'Period 1', course: 'algebra2', status: 'active' }];

let app;
let content;
before(async () => {
  console.warn = () => {}; // Google Classroom is not connected here, and the Save says so each time.
  const { createServer } = await import('vite');
  const server = await createServer({
    configFile: false, root: repo, server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'silent',
    optimizeDeps: { noDiscovery: true, include: [] },
    resolve: { alias: [{ find: /^firebase\/.*$/, replacement: recorder }, { find: /^.*\/firebase(?:App)?(?:\.js)?$/, replacement: recorder }] },
  });
  app = {
    server,
    recording: await server.ssrLoadModule(recorder),
    actionsModule: await server.ssrLoadModule('/src/app/teacher/workspaceAssignmentActions.js'),
    kit: await server.ssrLoadModule('/src/app/teacher/teacherAuthoringKit.js'),
  };
  const compiled = compileTeacherImport(LESSON);
  assert.equal(compiled.model.isValid, true, compiled.model.errors.join('\n'));
  content = canonicalV5PersistencePatch(compiled.model.assignmentV5);
});
after(() => app?.server.close());

const actionsFor = ({ preflight, assignments = [], scope = {} }) => {
  const errors = [];
  const said = (...words) => errors.push(words.join(': '));
  return {
    errors,
    actions: app.actionsModule.createAssignmentActions({
      authoringKit: async () => app.kit, requireAuthoringKit: () => app.kit, fetchAssignments: async () => [],
      toastSuccess: () => {}, toastError: said, toastWarning: () => {}, toastInfo: () => {}, answerNotices: () => {}, assignmentFolderPaths: [],
      setAssignmentPreflight: () => {}, setAssignmentPreflightBusy: () => {}, assignmentPreflight: preflight,
      user: { uid: 'teacher-uid', email: 'teacher@example.test' }, assignments, allStudents: [], classes: CLASSES, ...scope,
    }),
  };
};
const stored = (minutesBeforeStart) => ({
  ...structuredClone(content), id: 'lesson-1', assignedClassIds: ['c1'], assignedClassPeriods: ['Period 1'], dueAt: `${DAY}T23:59:00.000Z`,
  warmup: { enabled: true, minutesBeforeStart, closeMinutesAfterStart: 10, instructionDate: DAY },
});
/** Review / Edit Setup saved, with `typed` in the box: what is stored as the Warm-Up. */
const edited = async (typed) => {
  const lesson = stored(0);
  const { actions, errors } = actionsFor({ preflight: { mode: 'update', existingAssignmentId: lesson.id }, assignments: [lesson] });
  const count = app.recording.updated.length;
  await actions.confirmAssignmentPreflight({
    draft: { assignedClassIds: ['c1'], dueAt: `${DAY}T23:59`, warmupEnabled: true, warmupMinutesBeforeStart: typed, warmupInstructionDate: DAY },
    assignmentV5: storedAssignmentToV5(lesson),
  });
  assert.deepEqual(errors, []);
  const writes = app.recording.updated.slice(count);
  assert.equal(writes.length, 1, 'one write');
  return writes[0].data.warmup;
};

test('0 minutes stays 0 when the lesson is edited, as the number the lesson holds or as text typed in the box', async () => {
  assert.equal((await edited(0)).minutesBeforeStart, 0);
  assert.equal((await edited('0')).minutesBeforeStart, 0);
});

test('an empty box, or one that is not a number, is still the usual 7; a negative is still 0; any other number is kept', async () => {
  for (const typed of ['', ' ', null, undefined, 'soon']) assert.equal((await edited(typed)).minutesBeforeStart, 7, `typed ${JSON.stringify(typed)}`);
  assert.equal((await edited('-3')).minutesBeforeStart, 0);
  assert.equal((await edited('5')).minutesBeforeStart, 5);
  assert.equal((await edited(12)).minutesBeforeStart, 12);
});

/** A new lesson created, with `typed` in the box: what is stored as the Warm-Up. */
const created = async (typed) => {
  const { actions, errors } = actionsFor({ preflight: { mode: 'create' } });
  const count = app.recording.batched.length;
  await actions.confirmAssignmentPreflight({
    draft: { assignedClassIds: [], warmupEnabled: true, warmupMinutesBeforeStart: typed, warmupInstructionDate: DAY },
    assignmentV5: compileTeacherImport(LESSON).model.assignmentV5,
  });
  assert.deepEqual(errors, []);
  const made = app.recording.batched.slice(count).filter(({ data }) => data.sections);
  assert.equal(made.length, 1, 'one lesson');
  return made[0].data.warmup;
};

test('a new lesson stores 0, and so does its Duplicate', async () => {
  assert.equal((await created('0')).minutesBeforeStart, 0);

  const copy = actionsFor({ preflight: null });
  const count = app.recording.created.length;
  await copy.actions.handleDuplicateAssignment(stored(0));
  assert.deepEqual(copy.errors, []);
  assert.equal(app.recording.created.slice(count)[0].data.warmup.minutesBeforeStart, 0);
});

test('a 0-minute Warm-Up opens as class starts, and closing or reopening it in class keeps the 0', async () => {
  const lesson = { ...stored(0), warmup: await edited(0) };
  const timer = getWarmupState({
    assignment: lesson, schedule: { version: 2, dayTypeOverrides: { [DAY]: 'A' }, daySchedules: { A: { periods: { 'Period 1': { enabled: true, start: '09:00', end: '09:50' } } }, B: { periods: {} } } },
    classId: 'c1', classPeriod: 'Period 1', nowValue: new Date(`${DAY}T08:58:00`),
  });
  assert.equal(timer.opensAt.getTime(), new Date(`${DAY}T09:00:00`).getTime());
  const { warmup } = applyWarmupTeacherControl({
    assignment: lesson, classId: 'c1', action: 'reopen', nowMs: new Date(`${DAY}T09:20:00`).getTime(), dateKey: DAY, windowEndMs: new Date(`${DAY}T09:50:00`).getTime(),
  });
  assert.equal(warmup.minutesBeforeStart, 0, 'Close and Reopen in class keep it');
});

test('a new lesson saved with the box empty has the usual 7, as an edited one does', async () => {
  for (const typed of ['', ' ', null, undefined, 'soon']) assert.equal((await created(typed)).minutesBeforeStart, 7, `typed ${JSON.stringify(typed)}`);
  assert.equal((await created('-3')).minutesBeforeStart, 0);
  assert.equal((await created('12')).minutesBeforeStart, 12);
});

test("giving a lesson to a class opens the review with the lesson's own number", async () => {
  /** Dates & Classes saved with class c1 ticked: what the review opens with. */
  const opened = async (lesson) => {
    const reviews = [];
    const { actions, errors } = actionsFor({
      preflight: null, assignments: [lesson],
      scope: {
        openAssignmentPreflight: (_inspected, _source, draft) => { reviews.push(draft); return true; }, setEditingAssignmentId: () => {},
        editingAssignmentDates: { dueAt: `${DAY}T23:59`, lateDueAt: '', assignedClassIds: ['c1', ...(lesson.assignedClassIds || [])] },
      },
    });
    await actions.handleSaveAssignmentDates(lesson.id);
    assert.deepEqual(errors, []);
    assert.equal(reviews.length, 1, 'one review');
    return reviews[0].warmupMinutesBeforeStart;
  };
  const library = (minutes) => ({ ...stored(minutes), assignedClassIds: [], assignedClassPeriods: [] });
  const otherClass = (minutes) => ({ ...stored(minutes), assignedClassIds: ['c2'], assignedClassPeriods: ['Period 2'] });
  for (const kind of [library, otherClass]) {
    assert.equal(await opened(kind(0)), 0);
    assert.equal(await opened(kind(12)), 12);
    assert.equal(await opened({ ...kind(0), warmup: undefined }), 7, 'a lesson that holds no number');
  }
});

test('0 minutes reads "as class starts", to the student and to the teacher; any other number reads as it did', async () => {
  // The teacher's class controls, as they run.
  const lineFor = (minutesBeforeStart) => {
    const nowValue = new Date(`${DAY}T09:02:00`);
    const state = getWarmupState({
      assignment: stored(minutesBeforeStart), classId: 'c1', classPeriod: 'Period 1', nowValue,
      schedule: { version: 2, dayTypeOverrides: { [DAY]: 'A' }, daySchedules: { A: { periods: { 'Period 1': { enabled: true, start: '09:00', end: '09:50' } } }, B: { periods: {} } } },
    });
    return describeWarmupControl({ state, nowValue }).schedule;
  };
  assert.match(lineFor(0), /opens 9:00.{0,4} \(as class starts\), closes/);
  assert.match(lineFor(7), /opens 8:53.{0,4} \(7 min before class\), closes/);
  // The sentences inside screens: each says both, by the number.
  const source = (file) => readFileSync(path.join(repo, file), 'utf8');
  assert.ok(source('src/app/student/assignmentWorkspaceView.jsx').includes("`The Warm-Up opens ${warmupState.minutesBeforeStart ? `${warmupState.minutesBeforeStart} minutes before your class begins` : 'as class starts'}.`"));
  assert.ok(source('src/app/teacher/controls/warmupSectionControls.js').includes("`It opens ${state.minutesBeforeStart ? `${state.minutesBeforeStart} minutes before ${classLabel} begins` : `as ${classLabel} starts`}.`"));
  const review = source('src/components/teacher/LessonPreflightModal.jsx');
  // The box holds text once typed in, and an empty one is saved as 7.
  assert.ok(review.includes("const warmupLead = Number(String(draft.warmupMinutesBeforeStart ?? '').trim() || 7);"));
  assert.ok(review.includes("The Warm-Up opens {warmupLead > 0 ? `${warmupLead} minutes before that class begins` : 'as class starts'}, only on"));
});
