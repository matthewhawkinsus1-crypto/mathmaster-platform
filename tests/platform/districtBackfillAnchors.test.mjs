// THE BACKFILL FROM ANCHORS (scripts/lib/districtAnchors.mjs, scripts/lib/districtBackfillAnchors.mjs, the
// undo by line in scripts/lib/districtBackfillUndo.mjs; the design:
// docs/plans/2026-12-13-backfill-district-from-anchors-design.md). On the fake database, with two districts:
// tests/integration/districtBackfill/fromAnchors.test.mjs runs the real script in the emulator.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { ANCHOR_KIND, ANCHOR_ROWS, GONE, MISSING, UNPLACED_ASSIGNMENT_GONE, UNPLACED_CLASS_ONLY, UNPLACED_LIBRARY_DISTRICT, accountsNamed, anchorResolver, resolveRecord } from '../../scripts/lib/districtAnchors.mjs';
import { buildIncompleteAssignmentDraftRecord } from '../../src/platform/preflight/incompleteAssignmentDraft.js';
import { buildHelpAcknowledgement, buildTeacherQuestion } from '../../src/platform/supports/askTeacher.js';
import { membershipFieldsFor } from '../../functions/shared/classModel.mjs';
import { startLiveTeachingSession } from '../../src/platform/teacher/liveTeachingSession.js';
import { buildTeacherReviewScreenshotRecord } from '../../src/platform/preflight/teacherReviewScreenshot.js';
import {
  BACKFILL_REPORT_FILE, BACKFILL_REPORT_KIND, BACKFILL_STAMPED_LIST_FILE, DistrictBackfillRefused, backfillCollection, backfillPlan, collectionProblem,
} from '../../scripts/lib/districtBackfill.mjs';
import { ANCHORS_DRY_RUN_FILE, anchorsDryRun, anchorsSummaryLines, backfillFromAnchors, fallbackWords, parseExpectedDistricts } from '../../scripts/lib/districtBackfillAnchors.mjs';
import { BackfillUndoRefused, readRunForUndo, typedUndoProblems, undoBackfill } from '../../scripts/lib/districtBackfillUndo.mjs';
import { testDistrictRecord } from '../../scripts/lib/districtTestFixture.mjs';
import { FakeDistrictDatabase } from './helpers/fakeDistrictDatabase.mjs';

const EAST = 'east-test';
const WEST = 'west-test';
const PROJECT = 'demo-anchors-test';
const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'district-anchors-test-'));
test.after(() => fs.rmSync(temporary, { recursive: true, force: true }));
let made = 0;
const newDirectory = () => path.join(temporary, `out-${made += 1}`);

/** Auth as the Admin SDK answers getUsers: the accounts found; the calls kept. */
const fakeAuth = (users) => {
  const calls = [];
  return {
    calls,
    getUsers: async (identifiers) => {
      calls.push(identifiers.map((entry) => entry.uid));
      return { users: users.filter((user) => identifiers.some((entry) => entry.uid === user.uid)) };
    },
  };
};
const ACCOUNTS = [
  { uid: 'u-east', email: 'T.East@School.example' }, { uid: 'u-west', email: 't.west@school.example' },
  { uid: 'u-disabled', email: 't.east@school.example', disabled: true }, { uid: 'u-no-email' },
];

/** Two districts, each sound; their classes, staff, students and assignments; and anchors that say nothing. */
const anchorsOfTwo = () => {
  const seed = {};
  for (const district of [EAST, WEST]) {
    const { record, settings } = testDistrictRecord(district);
    seed[`districts/${district}`] = record;
    seed[`districts/${district}/settings/policy`] = settings;
  }
  Object.assign(seed, {
    'classes/c-east': { name: 'East 1', [DISTRICT_FIELD]: EAST },
    'classes/c-east2': { name: 'East 2', [DISTRICT_FIELD]: EAST },
    'classes/c-west': { name: 'West 1', [DISTRICT_FIELD]: WEST },
    'classes/c-none': { name: 'No district yet' },
    'teacherDirectory/t.east@school.example': { email: 't.east@school.example', [DISTRICT_FIELD]: EAST },
    'teacherDirectory/t.west@school.example': { email: 't.west@school.example', [DISTRICT_FIELD]: WEST },
    'teacherDirectory/t.none@school.example': { email: 't.none@school.example' },
    'grades/s-east': { classId: 'c-east', [DISTRICT_FIELD]: WEST }, // the row's own district is never used
    'grades/s-west': { classId: 'c-west' },
    'grades/s-none': { classId: null },
    'assignments/as-east': { assignedClassIds: ['c-east', 'c-east2'] },
    'assignments/as-west': { assignedClassIds: ['c-west'] },
    // Its own district read as well (the audit, 2026-12-16): one that disagrees with its classes is a disagreement;
    // one that agrees backs the answer.
    'assignments/as-west-wrong': { assignedClassIds: ['c-west'], [DISTRICT_FIELD]: EAST },
    'assignments/as-west-stamped': { assignedClassIds: ['c-west'], [DISTRICT_FIELD]: WEST },
    'assignments/as-mixed': { assignedClassIds: ['c-east', 'c-west'] },
    'assignments/as-library': { assignedClassIds: [] },
  });
  return seed;
};
const resolverOn = (db, auth = fakeAuth(ACCOUNTS)) => anchorResolver({ auth, readDocument: async (documentPath) => { const snapshot = await db.doc(documentPath).get(); return snapshot.exists ? snapshot.data() : null; } });

// One value of each kind for each answer an anchor can give.
const VALUE = {
  east: { class: 'c-east', staff: 't.east@school.example', student: 's-east', account: 'u-east', assignment: 'as-east' },
  west: { class: 'c-west', staff: 't.west@school.example', student: 's-west', account: 'u-west', assignment: 'as-west' },
  notFound: { class: 'c-ghost', staff: 'nobody@school.example', student: 's-ghost', account: 'u-ghost', assignment: 'as-ghost' },
};
const NOT_FOUND_IS = { class: MISSING.NOT_FOUND, staff: MISSING.NOT_FOUND, student: MISSING.NOT_FOUND, account: MISSING.NO_ACCOUNT, assignment: MISSING.NOT_FOUND };
/** `data` with `value` where the anchor reads it: at its path when it is nested (authoringReview.ownerEmail). */
const withAt = (data, anchor, value) => {
  if (!anchor.path) return { ...data, [anchor.field]: value };
  const copy = structuredClone(data);
  let at = copy;
  for (const key of anchor.path.slice(0, -1)) at = (at[key] = { ...at[key] });
  at[anchor.path.at(-1)] = value;
  return copy;
};
/** `data` without what the anchor reads. */
const withoutAt = (data, anchor) => {
  if (!anchor.path) { const { [anchor.field]: _dropped, ...without } = data; return without; }
  const copy = structuredClone(data);
  let at = copy;
  for (const key of anchor.path.slice(0, -1)) at = at?.[key];
  if (at) delete at[anchor.path.at(-1)];
  return copy;
};
/** A record of `collection` whose every anchor names `which`'s value; `id` is its document id. */
const recordFor = (collection, which, change = {}) => {
  let data = {};
  let id = 'r-1';
  for (const anchor of ANCHOR_ROWS[collection]) {
    if (anchor.people) continue; // the teachers an assignment names: their own test below
    const value = VALUE[which][anchor.kind];
    if (anchor.fromId) id = value;
    else data = withAt(data, anchor, anchor.list ? [value] : value);
  }
  return { id, data: { ...data, ...change } };
};
/** The rows whose record, with no teacher named, rests on an assignment's assignedClassIds alone. */
const CLASS_ONLY = new Set(['assignments', 'modelingLabDefinitions']);
const answerOf = async (collection, { id, data }, db = new FakeDistrictDatabase(anchorsOfTwo())) => resolveRecord({ collection, id, data, resolver: resolverOn(db) });

test('every anchor row: all anchors of one district give it; the row covers the design\'s collections, each one the backfill may stamp', async () => {
  assert.deepEqual(Object.keys(ANCHOR_ROWS).sort(), [
    'askTeacherQuestions', 'assignmentAuthoringDrafts', 'assignmentQuestionReviews', 'assignmentReviewScreenshots', 'assignments', 'grades', 'helpAcknowledgements',
    'liveSpotlightFrames', 'liveSpotlightRequests', 'modelingLabDefinitions', 'parentContactLogs', 'pathHistory', 'presence', 'studentResponseCheckpoints',
    'studentSupportEvents', 'studentWorkspaceDrafts', 'teacherPreferences', 'walkthroughSessions',
  ]);
  const planned = new Set(backfillPlan().map((entry) => entry.collection));
  for (const collection of Object.keys(ANCHOR_ROWS)) {
    assert.ok(planned.has(collection), `${collection} is one the backfill plans`);
    assert.equal(collectionProblem(collection, { browserCarriesDistrict: true }), null);
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual(await answerOf(collection, recordFor(collection, 'east')), { district: EAST, ownerOnly: false, classOnly: CLASS_ONLY.has(collection), classOnlyBacked: false, studentUnplaced: false, assignmentGone: false, libraryOwnDistrict: false }, collection);
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual(await answerOf(collection, recordFor(collection, 'west')), { district: WEST, ownerOnly: false, classOnly: CLASS_ONLY.has(collection), classOnlyBacked: false, studentUnplaced: false, assignmentGone: false, libraryOwnDistrict: false }, collection);
  }
});

test('every anchor of every row: one of another district disagrees; absent, it is missing unless optional; not found, it is missing', async () => {
  for (const [collection, row] of Object.entries(ANCHOR_ROWS)) {
    for (const anchor of row) {
      if (anchor.people) continue; // the teachers an assignment names: their own test below
      const base = recordFor(collection, 'east');
      const label = `${collection}.${anchor.field}`;
      // Skipped while the field it gives way to is present (walkthroughSessions: ownerUid unless teacherEmail).
      const skipped = anchor.unless && base.data[anchor.unless] !== undefined;
      const others = row.filter((other) => other !== anchor && !other.people && !(other.unless && base.data[other.unless] !== undefined));
      const swap = (which) => (anchor.fromId ? { id: VALUE[which][anchor.kind], data: base.data } : { id: base.id, data: withAt(base.data, anchor, anchor.list ? [VALUE[which][anchor.kind]] : VALUE[which][anchor.kind]) });
      // eslint-disable-next-line no-await-in-loop
      const west = await answerOf(collection, swap('west'));
      if (skipped) assert.deepEqual(west, { district: EAST, ownerOnly: false, classOnly: false, classOnlyBacked: false, studentUnplaced: false, assignmentGone: false, libraryOwnDistrict: false }, `${label} is not read while ${anchor.unless} is there`);
      else if (others.length) assert.deepEqual(west.disagree, [EAST, WEST].sort(), label);
      else assert.equal(west.district, WEST, label);
      // eslint-disable-next-line no-await-in-loop
      const ghost = await answerOf(collection, swap('notFound'));
      if (skipped) assert.equal(ghost.district, EAST, label);
      // D4: an assignment that is gone (here, deleted): the owner alone; the student (assignmentGone); or a lab listed apart.
      else if (anchor.whenGone === GONE.OWNER) assert.deepEqual(ghost, { district: EAST, ownerOnly: true, classOnly: false, classOnlyBacked: false, studentUnplaced: false, assignmentGone: false, libraryOwnDistrict: false }, `${label}: the owner alone`);
      else if (anchor.whenGone === GONE.STUDENT) assert.deepEqual(ghost, { district: EAST, ownerOnly: false, classOnly: false, classOnlyBacked: false, studentUnplaced: false, assignmentGone: true, libraryOwnDistrict: false }, `${label}: the student`);
      else if (anchor.whenGone === GONE.LAB) assert.deepEqual(ghost, { labWithoutClasses: true, reason: MISSING.NOT_FOUND, field: anchor.field }, `${label}: a lab listed apart`);
      else assert.deepEqual(ghost, { missing: anchor.roster ? MISSING.NOT_FOUND : NOT_FOUND_IS[anchor.kind], field: anchor.field }, label);
      if (anchor.fromId) continue;
      const without = withoutAt(base.data, anchor);
      // eslint-disable-next-line no-await-in-loop
      const absent = await answerOf(collection, { id: base.id, data: without });
      if (anchor.optional) {
        const remaining = others.length || (anchor.field === 'teacherEmail' && row.some((other) => other.unless === 'teacherEmail'));
        assert.deepEqual(absent, remaining ? { district: EAST, ownerOnly: false, classOnly: false, classOnlyBacked: false, studentUnplaced: false, assignmentGone: false, libraryOwnDistrict: false } : { missing: MISSING.NO_FIELD, field: null }, `${label} absent`);
      } else {
        assert.deepEqual(absent, { missing: anchor.list || anchor.roster ? MISSING.NO_CLASSES : MISSING.NO_FIELD, field: anchor.field }, `${label} absent`);
      }
      if (anchor.kind === ANCHOR_KIND.CLASS || anchor.kind === ANCHOR_KIND.STAFF) {
        const none = anchor.kind === ANCHOR_KIND.CLASS ? 'c-none' : 't.none@school.example';
        // eslint-disable-next-line no-await-in-loop
        const unstamped = await answerOf(collection, { id: base.id, data: withAt(base.data, anchor, anchor.list ? [none] : none) });
        assert.deepEqual(unstamped, { missing: MISSING.NO_DISTRICT, field: anchor.field }, `${label} names an anchor with no district`);
      }
    }
  }
});

// RECORDS AS THEIR REAL WRITERS MAKE THEM (the real-shape sweep): a row is checked against what the app writes, not
// against a record built from the row itself (recordFor above), which would agree with any field name.
const SALVAGEABLE_QUESTION = {
  questionId: 'q-1', type: 'algebra', prompt: 'Solve x + 2 = 5.', answer: '3', activityRole: 'classwork',
  alignments: [{ framework: 'teks', code: 'A.5A', role: 'primary', evidenceLevel: 'assessed' }],
};
const SALVAGEABLE_INTAKE = {
  ok: false, errors: ['Question 1 needs repair.'], warnings: [], sourceSchemaVersion: 5,
  parsed: {
    sourceSchemaVersion: 5, questions: [SALVAGEABLE_QUESTION],
    assignmentV5: {
      schemaVersion: 5,
      assignment: { title: 'Imported', courseId: 'algebra1', instructionalPurpose: 'lesson', gradingPurpose: 'classwork' },
      sections: [{ id: 'cw', role: 'classwork', title: 'Classwork', questions: [SALVAGEABLE_QUESTION] }],
    },
  },
};

test('D3: an incomplete assignment draft as the app saves it (buildIncompleteAssignmentDraftRecord) is decided by its owner, inside authoringReview', async () => {
  const draft = (ownerUid, ownerEmail) => buildIncompleteAssignmentDraftRecord({
    intakeResult: SALVAGEABLE_INTAKE, rawText: '{}', sourceName: 'imported.json', ownerUid, ownerEmail, nowIso: '2026-12-16T00:00:00.000Z',
  });
  const east = draft('u-east', 't.east@school.example');
  // The writer puts the owner in authoringReview and nowhere else: no top-level ownerEmail or ownerUid.
  assert.deepEqual([east.ownerEmail, east.ownerUid, east.authoringReview.ownerEmail, east.authoringReview.ownerUid], [undefined, undefined, 't.east@school.example', 'u-east']);
  assert.deepEqual(await answerOf('assignmentAuthoringDrafts', { id: 'd-1', data: east }), { district: EAST, ownerOnly: false, classOnly: false, classOnlyBacked: false, studentUnplaced: false, assignmentGone: false, libraryOwnDistrict: false });
  assert.equal((await answerOf('assignmentAuthoringDrafts', { id: 'd-2', data: draft('u-west', 't.west@school.example') })).district, WEST);
  // Its email and its account name one teacher; two teachers of two districts disagree.
  assert.deepEqual((await answerOf('assignmentAuthoringDrafts', { id: 'd-3', data: draft('u-west', 't.east@school.example') })).disagree, [EAST, WEST]);
  // The writer leaves the email null when the teacher has none: the draft is listed, not guessed.
  assert.deepEqual(await answerOf('assignmentAuthoringDrafts', { id: 'd-4', data: draft('u-east', null) }), { missing: MISSING.NO_FIELD, field: 'authoringReview.ownerEmail' });
  // A record with the owner at the top level is not what the app writes, and gives nothing.
  assert.deepEqual(await answerOf('assignmentAuthoringDrafts', { id: 'd-5', data: { ownerEmail: 't.east@school.example', ownerUid: 'u-east' } }), { missing: MISSING.NO_FIELD, field: 'authoringReview.ownerEmail' });
  // The account is asked of Auth with the page's others.
  assert.deepEqual(accountsNamed('assignmentAuthoringDrafts', [{ id: 'd-1', data: () => east }]), ['u-east']);
});

// EVERY ROW, WITH A RECORD AS ITS REAL WRITER MAKES IT (the real-shape sweep's fixture row for this file). recordFor
// builds a record from the row itself, so it agrees with any field name; this table does not. Each entry is the
// writer's own builder where one is exported, else the writer's payload as written (file:line in the comment). The
// assignments row is K2's and is left out; a new row must add its real shape here.
const EAST_TEACHER = 't.east@school.example';
const REAL_EAST = () => ({
  // functions/accountsFunctions.js saveStudent / setStudentClass: classModel.mjs membershipFieldsFor(the class).
  grades: { id: 's-real', data: { name: 'Real', ...membershipFieldsFor({ classId: 'c-east', period: '1', teacherOfRecord: EAST_TEACHER }) } },
  // src/app/student/studentOutbox.js:124-134.
  studentResponseCheckpoints: { id: 's-east__as-east__q1', data: { schemaVersion: 2, documentId: 's-east__as-east__q1', studentId: 's-east', assignmentId: 'as-east', questionIndex: 0, classId: 'c-east', status: 'active' } },
  // src/platform/persistence/workspaceDraftSync.js:121-125 (a recovery draft names its assignment "-recovery").
  studentWorkspaceDrafts: { id: 'd', data: { studentId: 's-east', assignmentId: 'as-east-recovery', classId: 'c-east', updatedAt: 1 } },
  // src/App.jsx:3294-3304, keyed by the student.
  presence: { id: 's-east', data: { studentId: 's-east', classId: 'c-east', assignmentId: 'as-east', pageVisible: true, updatedAt: 1 } },
  askTeacherQuestions: (() => { const built = buildTeacherQuestion({ studentId: 's-east', classId: 'c-east', teacherEmail: EAST_TEACHER, assignmentId: 'as-east', questionIndex: 0, text: 'Why?', timestamp: 1 }); return { id: built.id, data: built.data }; })(),
  helpAcknowledgements: { id: 's-east', data: buildHelpAcknowledgement({ studentId: 's-east', assignmentId: 'as-east', helpRequestedAt: 5, status: 'seen', teacherEmail: EAST_TEACHER, timestamp: 6 }) },
  // src/app/student/useStudentSpotlight.js:49-56, in the keys firestore.rules allows.
  liveSpotlightFrames: { id: 'r-1', data: { schemaVersion: 1, requestId: 'r-1', studentId: 's-east', assignmentId: 'as-east', assignmentTitle: 'A', questionIndex: 0, studentLabel: 'S', question: 'Q', work: 'w', updatedAtMs: 1, updatedAt: 1, expiresAt: 2 } },
  // src/components/teacher/LiveClassMonitor.jsx:731-740.
  liveSpotlightRequests: { id: 'r-1', data: { schemaVersion: 1, requestId: 'r-1', classId: 'c-east', studentId: 's-east', studentLabel: 'S', teacherUid: 'u-east', teacherEmail: EAST_TEACHER, teacherLabel: 'T', status: 'requested', assignmentId: 'as-east', questionIndex: 0 } },
  walkthroughSessions: (() => { const session = startLiveTeachingSession({ classId: 'c-east', assignmentId: 'as-east', teacherUid: 'u-east', teacherEmail: EAST_TEACHER, nowValue: 1 }); return { id: session.sessionId, data: session }; })(),
  // src/platform/path/pathStore.js, keyed by the student.
  pathHistory: { id: 's-east', data: { updatedAt: 1 } },
  // src/platform/teacher/studentSupportStore.js:76-90 (the teacher's own email, lower-cased).
  studentSupportEvents: { id: 'e', data: { schemaVersion: 1, kind: 'note', studentId: 's-east', classId: 'c-east', originClassId: 'c-east', originTeacherEmail: EAST_TEACHER } },
  // src/platform/teacher/parentContactStore.js:16-24.
  parentContactLogs: { id: 'c', data: { schemaVersion: 1, studentId: 's-east', classId: 'c-east', recordType: 'contact', createdByEmail: EAST_TEACHER, originTeacherEmail: EAST_TEACHER, originClassId: 'c-east', authorizedTeacherEmails: [EAST_TEACHER] } },
  // src/app/teacher/workspaceAssignmentActions.js:654.
  modelingLabDefinitions: { id: 'm', data: { assignmentId: 'as-east' } },
  assignmentAuthoringDrafts: { id: 'd', data: buildIncompleteAssignmentDraftRecord({ intakeResult: SALVAGEABLE_INTAKE, ownerUid: 'u-east', ownerEmail: EAST_TEACHER, nowIso: '2026-12-16T00:00:00.000Z' }) },
  // src/platform/preflight/assignmentQuestionReviewStore.js:56-58.
  assignmentQuestionReviews: { id: 'v', data: { ownerUid: 'u-east', ownerEmail: EAST_TEACHER, assignmentId: 'as-east' } },
  // src/platform/classroom/teacherTopicStyle.js:33, keyed by the uid, in the keys firestore.rules allows.
  teacherPreferences: { id: 'u-east', data: { classroomTopicStyle: 'module', updatedAt: 1 } },
  assignmentReviewScreenshots: (() => { const shot = buildTeacherReviewScreenshotRecord({ dataUrl: 'data:image/png;base64,iVBORw0KGgo=', ownerUid: 'u-east', assignmentId: 'as-east' }); return { id: shot.id, data: shot }; })(),
});

test('every row, with a record as its real writer makes it, gives its district: no field name a writer does not write', async () => {
  const real = REAL_EAST();
  assert.deepEqual(Object.keys(real).sort(), Object.keys(ANCHOR_ROWS).filter((collection) => collection !== 'assignments').sort(), 'every row but assignments (K2) has its real shape here');
  for (const [collection, record] of Object.entries(real)) {
    // eslint-disable-next-line no-await-in-loop
    const answer = await answerOf(collection, record);
    assert.equal(answer.district, EAST, `${collection}: ${JSON.stringify(answer)}`);
    assert.equal(answer.studentUnplaced, false, collection);
  }
});

// D5: A STUDENT IN NO CLASS (the lead's rule of 2026-12-16). The roster row is the one the server leaves when a student
// is taken out of their class (functions/shared/classModel.mjs membershipFieldsFor(null)); the records are as their
// writers make them (askTeacher.js buildTeacherQuestion and buildHelpAcknowledgement; a checkpoint, a support event and
// presence in the shapes studentOutbox.js, studentSupportStore.js and App.jsx write).
const withUnplaced = () => new FakeDistrictDatabase({ ...anchorsOfTwo(), 'grades/s-left': { ...membershipFieldsFor(null), studentName: 'Left' } });
const checkpointOf = (studentId, assignmentId, classId) => ({ studentId, assignmentId, questionIndex: 0, classId, status: 'active', answer: 'x' });

test('D5: a student in no class sets the student aside; the record\'s other anchors decide, counted studentUnplaced; a class id the student\'s browser writes never decides alone', async () => {
  const db = withUnplaced;
  const leftRow = membershipFieldsFor(null);
  assert.deepEqual([leftRow.classId, leftRow.assignedTeacherEmail], [null, null], 'the writer leaves no class and no teacher');
  const question = buildTeacherQuestion({ studentId: 's-left', teacherEmail: 't.west@school.example', assignmentId: 'as-west', questionIndex: 0, text: 'Why?', timestamp: 1 });
  assert.deepEqual(await answerOf('askTeacherQuestions', { id: question.id, data: question.data }, db()), { district: WEST, ownerOnly: false, classOnly: false, classOnlyBacked: false, studentUnplaced: true, assignmentGone: false, libraryOwnDistrict: false });
  const acknowledged = buildHelpAcknowledgement({ studentId: 's-left', assignmentId: 'as-east', helpRequestedAt: 5, status: 'seen', teacherEmail: 't.east@school.example', timestamp: 6 });
  assert.deepEqual(await answerOf('helpAcknowledgements', { id: 's-left', data: acknowledged }, db()), { district: EAST, ownerOnly: false, classOnly: false, classOnlyBacked: false, studentUnplaced: true, assignmentGone: false, libraryOwnDistrict: false });
  // A support event the teacher wrote: its class and the teacher who wrote it decide.
  const support = { schemaVersion: 1, kind: 'note', studentId: 's-left', classId: 'c-west', originClassId: 'c-west', originTeacherEmail: 't.west@school.example' };
  assert.deepEqual(await answerOf('studentSupportEvents', { id: 'e', data: support }, db()), { district: WEST, ownerOnly: false, classOnly: false, classOnlyBacked: false, studentUnplaced: true, assignmentGone: false, libraryOwnDistrict: false });
  // A checkpoint: its assignment decides; the class id the browser wrote on it (none, for a student in no class) never
  // alone. An assignment with no teacher named and no district of its own (classOnly, unbacked) does not decide alone
  // either: listed, noted (the lead and the audit, 2026-12-16). One that carries the district itself does.
  assert.deepEqual(await answerOf('studentResponseCheckpoints', { id: 'k', data: checkpointOf('s-left', 'as-east', null) }, db()), { missing: MISSING.NO_CLASSES, field: 'assignmentId', note: UNPLACED_CLASS_ONLY });
  assert.deepEqual(await answerOf('studentResponseCheckpoints', { id: 'k', data: checkpointOf('s-left', 'as-west-stamped', null) }, db()), { district: WEST, ownerOnly: false, classOnly: true, classOnlyBacked: true, studentUnplaced: true, assignmentGone: false, libraryOwnDistrict: false });
  // Condition (b): what is present must agree; a fallback never overrides it.
  assert.deepEqual((await answerOf('studentResponseCheckpoints', { id: 'k', data: checkpointOf('s-left', 'as-west-stamped', 'c-east') }, db())).disagree, [EAST, WEST]);
  assert.deepEqual((await answerOf('studentSupportEvents', { id: 'e', data: { ...support, originTeacherEmail: 't.east@school.example' } }, db())).disagree, [EAST, WEST]);
  // Presence and Path history have nothing but the student (and presence a class id its browser wrote): still listed.
  assert.deepEqual(await answerOf('presence', { id: 's-left', data: { studentId: 's-left', classId: 'c-east', status: 'active' } }, db()), { missing: MISSING.NO_CLASSES, field: '(document id)' });
  assert.deepEqual(await answerOf('pathHistory', { id: 's-left', data: {} }, db()), { missing: MISSING.NO_CLASSES, field: '(document id)' });
  // A student whose row is not there stays missing; a placed student is decided as before, and not counted.
  assert.deepEqual(await answerOf('askTeacherQuestions', { id: 'q', data: { ...question.data, studentId: 's-ghost' } }, db()), { missing: MISSING.NOT_FOUND, field: 'studentId' });
  assert.deepEqual(await answerOf('askTeacherQuestions', { id: 'q', data: { ...question.data, studentId: 's-west' } }, db()), { district: WEST, ownerOnly: false, classOnly: false, classOnlyBacked: false, studentUnplaced: false, assignmentGone: false, libraryOwnDistrict: false });
});

// An assignment as the publish path writes it (src/app/teacher/workspaceAssignmentActions.js:571-600): its classes,
// periods and course, no teacher named; with the district on it once the browser carries its district, else none.
const published = (classId, district) => ({
  title: 'Slope', assignedClassIds: [classId], assignedClassPeriods: ['1'], sections: [], courseProfile: { course: 'algebra1', courseLevel: 'standard' },
  rigorVariant: 'standard', ...(district === undefined ? {} : { [DISTRICT_FIELD]: district }),
});

test('D5 refined: an assignment\'s own district is read: disagreeing, listed (a); agreeing, it backs a classOnly answer (b); carrying none, it does not decide alone for a student in no class (c)', async () => {
  const db = () => new FakeDistrictDatabase({
    ...anchorsOfTwo(), 'grades/s-left': membershipFieldsFor(null),
    'assignments/pub-none': published('c-east'), 'assignments/pub-agrees': published('c-east', EAST), 'assignments/pub-other': published('c-east', WEST),
  });
  const lab = (assignmentId) => answerOf('modelingLabDefinitions', { id: 'm', data: { assignmentId } }, db());
  const unplaced = (assignmentId) => answerOf('studentResponseCheckpoints', { id: 'k', data: checkpointOf('s-left', assignmentId, null) }, db());
  // (a) Another district than its classes give: a disagreement, whoever follows it.
  assert.deepEqual((await lab('pub-other')).disagree, [EAST, WEST]);
  assert.deepEqual((await unplaced('pub-other')).disagree, [EAST, WEST]);
  // (b) The same district: classOnly still, now backed; a student in no class may follow it, counted studentUnplaced.
  assert.deepEqual(await lab('pub-agrees'), { district: EAST, ownerOnly: false, classOnly: true, classOnlyBacked: true, studentUnplaced: false, assignmentGone: false, libraryOwnDistrict: false });
  assert.deepEqual(await unplaced('pub-agrees'), { district: EAST, ownerOnly: false, classOnly: true, classOnlyBacked: true, studentUnplaced: true, assignmentGone: false, libraryOwnDistrict: false });
  // (c) None: for a placed student's record or a lab, as before (classOnly, not backed); for a student in no class, listed.
  assert.deepEqual(await lab('pub-none'), { district: EAST, ownerOnly: false, classOnly: true, classOnlyBacked: false, studentUnplaced: false, assignmentGone: false, libraryOwnDistrict: false });
  assert.deepEqual(await unplaced('pub-none'), { missing: MISSING.NO_CLASSES, field: 'assignmentId', note: UNPLACED_CLASS_ONLY });
  // The dry run counts each apart, and lists the unplaced record with its note.
  const run = db();
  run.put('modelingLabDefinitions/m-none', { assignmentId: 'pub-none' });
  run.put('modelingLabDefinitions/m-agrees', { assignmentId: 'pub-agrees' });
  const labs = await anchorsDryRun({ db: run, auth: fakeAuth(ACCOUNTS), collection: 'modelingLabDefinitions', project: PROJECT, outDir: newDirectory(), expectDistricts: [EAST, WEST] });
  assert.deepEqual([labs.counters.classOnly, labs.counters.classOnlyStamped, labs.counters.classOnlyUnstamped], [2, 1, 1]);
  assert.ok(anchorsSummaryLines(labs).some((line) => line.includes('1 from an assignment carrying that district itself, 1 from one carrying none')));
  const checkpoints = db();
  checkpoints.put('studentResponseCheckpoints/k-none', checkpointOf('s-left', 'pub-none', null));
  checkpoints.put('studentResponseCheckpoints/k-agrees', checkpointOf('s-left', 'pub-agrees', null));
  const left = await anchorsDryRun({ db: checkpoints, auth: fakeAuth(ACCOUNTS), collection: 'studentResponseCheckpoints', project: PROJECT, outDir: newDirectory(), expectDistricts: [EAST, WEST] });
  assert.deepEqual([left.counters.studentUnplaced, left.counters.unplacedClassOnly, left.counters.missingAnchor], [1, 1, 1]);
  assert.deepEqual(left.listed.missingAnchor, [{ path: 'studentResponseCheckpoints/k-none', reason: MISSING.NO_CLASSES, field: 'assignmentId', note: UNPLACED_CLASS_ONLY }]);
  assert.ok(anchorsSummaryLines(left).some((line) => line.includes('1 of them a student in no class on an assignment with no teacher and no district')));
  assert.ok(anchorsSummaryLines(left).some((line) => line.includes('studentResponseCheckpoints/k-none: noClasses (assignmentId) [unplacedClassOnly]')));
});

// D4: LIBRARY AND DELETED ASSIGNMENTS (the lead's rules of 2026-12-16, option 2 for a library assignment's own district).
// A library assignment as the publish path writes it (workspaceAssignmentActions.js:571-600, assignedClassIds empty),
// with its own district or none; a deleted one is simply not there (the delete cascade leaves its records behind).
const library = (district) => ({ ...published('c-east', district), assignedClassIds: [], assignedClassPeriods: [] });
const withLibraries = () => new FakeDistrictDatabase({
  ...anchorsOfTwo(), 'grades/s-left': membershipFieldsFor(null),
  'assignments/lib-none': library(), 'assignments/lib-east': library(EAST), 'assignments/lib-unknown': library('no-such-district'),
});
const reviewOf = (owner, assignmentId) => ({ ownerUid: owner === 'east' ? 'u-east' : 'u-west', ownerEmail: owner === 'east' ? 't.east@school.example' : 't.west@school.example', assignmentId });
const SHOT = 'data:image/png;base64,iVBORw0KGgo=';

test('D4: a library assignment with no district, or a deleted one, is set aside: the owner, the student or a lab listed apart decide; never chained, never overriding', async () => {
  const of = (collection, data, id = 'r') => answerOf(collection, { id, data }, withLibraries());
  const fallbacks = (extra) => ({ ownerOnly: false, classOnly: false, classOnlyBacked: false, studentUnplaced: false, assignmentGone: false, libraryOwnDistrict: false, ...extra });
  // Reviews and screenshots: the owner alone (ownerOnly), for a library assignment with no district and a deleted one.
  assert.deepEqual(await of('assignmentQuestionReviews', reviewOf('west', 'lib-none')), { district: WEST, ...fallbacks({ ownerOnly: true }) });
  assert.deepEqual(await of('assignmentQuestionReviews', reviewOf('west', 'as-deleted')), { district: WEST, ...fallbacks({ ownerOnly: true }) });
  const shot = buildTeacherReviewScreenshotRecord({ dataUrl: SHOT, ownerUid: 'u-east', assignmentId: 'lib-none' });
  assert.deepEqual(await of('assignmentReviewScreenshots', shot, shot.id), { district: EAST, ...fallbacks({ ownerOnly: true }) });
  // Checkpoints, drafts and frames: the student decides (assignmentGone).
  assert.deepEqual(await of('studentResponseCheckpoints', checkpointOf('s-west', 'lib-none', 'c-west')), { district: WEST, ...fallbacks({ assignmentGone: true }) });
  assert.deepEqual(await of('liveSpotlightFrames', { ...REAL_EAST().liveSpotlightFrames.data, assignmentId: 'as-deleted' }), { district: EAST, ...fallbacks({ assignmentGone: true }) });
  // Never chained: a student in no class AND a gone assignment, with only the browser's class id left: listed, noted.
  assert.deepEqual(await of('studentResponseCheckpoints', checkpointOf('s-left', 'lib-none', 'c-east')), { missing: MISSING.NO_CLASSES, field: 'studentId', note: UNPLACED_ASSIGNMENT_GONE });
  // Labs: listed apart, whatever the reason.
  assert.deepEqual(await of('modelingLabDefinitions', { assignmentId: 'lib-none' }), { labWithoutClasses: true, reason: MISSING.NO_CLASSES, field: 'assignmentId' });
  assert.deepEqual(await of('modelingLabDefinitions', { assignmentId: 'as-deleted' }), { labWithoutClasses: true, reason: MISSING.NOT_FOUND, field: 'assignmentId' });
});

test('D4 (option 2): a library assignment carrying its own district decides with it, counted libraryOwnDistrict; never overriding what is present, never chained', async () => {
  const of = (collection, data, id = 'r') => answerOf(collection, { id, data }, withLibraries());
  const fallbacks = (extra) => ({ ownerOnly: false, classOnly: false, classOnlyBacked: false, studentUnplaced: false, assignmentGone: false, libraryOwnDistrict: false, ...extra });
  assert.deepEqual(await of('modelingLabDefinitions', { assignmentId: 'lib-east' }), { district: EAST, ...fallbacks({ libraryOwnDistrict: true }) });
  assert.deepEqual(await of('assignmentQuestionReviews', reviewOf('east', 'lib-east')), { district: EAST, ...fallbacks({ libraryOwnDistrict: true }) });
  assert.deepEqual(await of('studentResponseCheckpoints', checkpointOf('s-east', 'lib-east', 'c-east')), { district: EAST, ...fallbacks({ libraryOwnDistrict: true }) });
  // Never overriding: an owner, or a placed student, of another district disagrees.
  assert.deepEqual((await of('assignmentQuestionReviews', reviewOf('west', 'lib-east'))).disagree, [EAST, WEST]);
  assert.deepEqual((await of('studentResponseCheckpoints', checkpointOf('s-west', 'lib-east', 'c-west'))).disagree, [EAST, WEST]);
  // Never chained: a student in no class following only a library assignment's own district: listed, noted.
  assert.deepEqual(await of('studentResponseCheckpoints', checkpointOf('s-left', 'lib-east', null)), { missing: MISSING.NO_CLASSES, field: 'assignmentId', note: UNPLACED_LIBRARY_DISTRICT });
  // A district that is no sound, active one: the answer names it, and the run lists it as unknownDistrict.
  assert.equal((await of('modelingLabDefinitions', { assignmentId: 'lib-unknown' })).district, 'no-such-district');
});

test('D4: the dry runs count assignmentGone and libraryOwnDistrict per district, list the labs apart without failing the run, and say in words that each still blocks completeness and how to clear it', async () => {
  const labs = withLibraries();
  labs.put('modelingLabDefinitions/m-lib', { assignmentId: 'lib-none' });
  labs.put('modelingLabDefinitions/m-gone', { assignmentId: 'as-deleted' });
  labs.put('modelingLabDefinitions/m-own', { assignmentId: 'lib-east' });
  const found = await anchorsDryRun({ db: labs, auth: fakeAuth(ACCOUNTS), collection: 'modelingLabDefinitions', project: PROJECT, outDir: newDirectory(), expectDistricts: [EAST, WEST] });
  assert.equal(found.outcome, 'complete', 'labs listed apart do not fail the run');
  assert.deepEqual([found.counters.labWithoutClasses, found.counters.libraryOwnDistrict, found.counters.stamped], [2, 1, 1]);
  assert.deepEqual(found.labWithoutClasses, [{ path: 'modelingLabDefinitions/m-gone', reason: MISSING.NOT_FOUND, field: 'assignmentId' }, { path: 'modelingLabDefinitions/m-lib', reason: MISSING.NO_CLASSES, field: 'assignmentId' }]);
  assert.equal(found.byDistrict[EAST].libraryOwnDistrict, 1);
  assert.equal(fallbackWords(found), '1 record was decided by a fallback: 1 by a library assignment\'s own district. 2 modeling labs were left unstamped, listed apart: their assignment has no classes and no district, or is deleted. Each still blocks the completeness count before a second district: delete the lab, or give its library assignment a district and re-run.');
  assert.ok(anchorsSummaryLines(found).some((line) => line === '  labWithoutClasses: 2, modeling labs whose assignment has no classes and no district, or is deleted: listed apart; each still blocks the completeness count before a second district (delete the lab, or give its library assignment a district and re-run)'));
  const unknown = withLibraries();
  unknown.put('modelingLabDefinitions/m-unknown', { assignmentId: 'lib-unknown' });
  const listed = await anchorsDryRun({ db: unknown, auth: fakeAuth(ACCOUNTS), collection: 'modelingLabDefinitions', project: PROJECT, outDir: newDirectory(), expectDistricts: [EAST, WEST] });
  assert.deepEqual(listed.listed.unknownDistrict, [{ path: 'modelingLabDefinitions/m-unknown', district: 'no-such-district' }]);
  const checkpoints = withLibraries();
  checkpoints.put('studentResponseCheckpoints/k-gone', checkpointOf('s-west', 'lib-none', 'c-west'));
  const gone = await anchorsDryRun({ db: checkpoints, auth: fakeAuth(ACCOUNTS), collection: 'studentResponseCheckpoints', project: PROJECT, outDir: newDirectory(), expectDistricts: [EAST, WEST] });
  assert.deepEqual([gone.counters.assignmentGone, gone.byDistrict[WEST].assignmentGone], [1, 1]);
  assert.ok(anchorsSummaryLines(gone).some((line) => line.includes(`${WEST}: would stamp 1 (1 with their assignment library or deleted, from the student)`)));
});

test('D5: the dry run counts studentUnplaced per district, and says in words how many records a fallback decided', async () => {
  const db = withUnplaced();
  const asked = (studentId, teacherEmail) => buildTeacherQuestion({ studentId, teacherEmail, assignmentId: 'as-x', questionIndex: 0, text: 'Why?', timestamp: 1 });
  for (const question of [asked('s-east', 't.east@school.example'), asked('s-left', 't.west@school.example')]) db.put(`askTeacherQuestions/${question.id}`, question.data);
  const found = await anchorsDryRun({ db, auth: fakeAuth(ACCOUNTS), collection: 'askTeacherQuestions', project: PROJECT, outDir: newDirectory(), expectDistricts: [EAST, WEST] });
  assert.equal(found.outcome, 'complete');
  assert.equal(found.counters.studentUnplaced, 1);
  assert.deepEqual(found.byDistrict, { [EAST]: { stamped: 1, alreadyStamped: 0, ownerOnly: 0, classOnly: 0, studentUnplaced: 0, assignmentGone: 0, libraryOwnDistrict: 0 }, [WEST]: { stamped: 1, alreadyStamped: 0, ownerOnly: 0, classOnly: 0, studentUnplaced: 1, assignmentGone: 0, libraryOwnDistrict: 0 } });
  assert.equal(fallbackWords(found), '1 record was decided by a fallback: 1 by the record\'s other anchors, its student in no class.');
  assert.ok(anchorsSummaryLines(found).some((line) => line.includes(`${WEST}: would stamp 1 (1 with their student in no class, from the record's other anchors)`)));
  assert.equal(fallbackWords({ counters: { ownerOnly: 0, studentUnplaced: 0, assignmentGone: 0, libraryOwnDistrict: 0 } }), 'No record was decided by a fallback.');
});

test('the chains: a student by its class, an assignment by every class, an account by its email, never a record\'s own district', async () => {
  // s-east's row says WEST, its class EAST: EAST. as-west says EAST, its class WEST: WEST.
  assert.equal((await answerOf('pathHistory', { id: 's-east', data: {} })).district, EAST);
  assert.equal((await answerOf('modelingLabDefinitions', { id: 'm', data: { assignmentId: 'as-west' } })).district, WEST);
  assert.deepEqual(await answerOf('modelingLabDefinitions', { id: 'm', data: { assignmentId: 'as-mixed' } }), { disagree: [EAST, WEST], fields: { assignmentId: [EAST, WEST] } });
  // D4: a lab of a library assignment carrying no district: listed apart, never stamped and never a failure.
  assert.deepEqual(await answerOf('modelingLabDefinitions', { id: 'm', data: { assignmentId: 'as-library' } }), { labWithoutClasses: true, reason: MISSING.NO_CLASSES, field: 'assignmentId' });
  assert.deepEqual(await answerOf('assignments', { id: 'as-x', data: { assignedClassIds: ['c-east', 'c-west'] } }), { disagree: [EAST, WEST], fields: { assignedClassIds: [EAST, WEST] } });
  assert.deepEqual(await answerOf('pathHistory', { id: 's-none', data: {} }), { missing: MISSING.NO_CLASSES, field: '(document id)' });
  assert.deepEqual(await answerOf('grades', { id: 's-none', data: { classId: null } }), { missing: MISSING.NO_CLASSES, field: 'classId' });
  // An account: its email trimmed and lower-cased; disabled, or with no email, it gives no anchor.
  assert.equal((await answerOf('teacherPreferences', { id: 'u-east', data: {} })).district, EAST);
  for (const uid of ['u-disabled', 'u-no-email', 'u-ghost']) assert.deepEqual(await answerOf('teacherPreferences', { id: uid, data: {} }), { missing: MISSING.NO_ACCOUNT, field: '(document id)' }, uid);
  // A recovery draft names its assignment with "-recovery" on the end.
  assert.equal((await answerOf('studentWorkspaceDrafts', { id: 'd', data: { studentId: 's-east', assignmentId: 'as-east-recovery' } })).district, EAST);
  // walkthroughSessions: every field may be null; with none, nothing to go on.
  assert.deepEqual(await answerOf('walkthroughSessions', { id: 'w', data: { teacherEmail: null, ownerUid: null, classId: null } }), { missing: MISSING.NO_FIELD, field: null });
  assert.equal((await answerOf('walkthroughSessions', { id: 'w', data: { ownerUid: 'u-west' } })).district, WEST);
  // A screenshot: its assignment not there yet, the owner alone; the owner missing too, left; an assignment that exists must agree.
  assert.deepEqual(await answerOf('assignmentReviewScreenshots', { id: 'p', data: { ownerUid: 'u-west', assignmentId: 'as-not-yet' } }), { district: WEST, ownerOnly: true, classOnly: false, classOnlyBacked: false, studentUnplaced: false, assignmentGone: false, libraryOwnDistrict: false });
  assert.deepEqual(await answerOf('assignmentReviewScreenshots', { id: 'p', data: { ownerUid: 'u-ghost', assignmentId: 'as-not-yet' } }), { missing: MISSING.NO_ACCOUNT, field: 'ownerUid' });
  assert.deepEqual((await answerOf('assignmentReviewScreenshots', { id: 'p', data: { ownerUid: 'u-west', assignmentId: 'as-east' } })).disagree, [EAST, WEST]);
  // A collection with no row is never guessed.
  await assert.rejects(answerOf('classes', { id: 'c', data: {} }), /has no anchor row/);
});

test('an assignment: every teacher it names must agree with its classes; with none named it rests on its classes alone (classOnly)', async () => {
  const of = (data) => answerOf('assignments', { id: 'as-x', data });
  // The probe: east's teacher, a class of west's. Never west: listed as disagreeing.
  assert.deepEqual(await of({ teacherEmail: 't.east@school.example', assignedClassIds: ['c-west'] }), { disagree: [EAST, WEST], fields: { assignedClassIds: WEST, teacherEmail: EAST } });
  assert.deepEqual(await of({ teacherEmail: 'T.East@School.example ', assignedClassIds: ['c-east'] }), { district: EAST, ownerOnly: false, classOnly: false, classOnlyBacked: false, studentUnplaced: false, assignmentGone: false, libraryOwnDistrict: false });
  assert.deepEqual(await of({ assignedClassIds: ['c-east'] }), { district: EAST, ownerOnly: false, classOnly: true, classOnlyBacked: false, studentUnplaced: false, assignmentGone: false, libraryOwnDistrict: false });
  assert.deepEqual((await of({ assignedClassIds: ['c-east', 'c-west'], teacherEmail: 't.east@school.example' })).disagree, [EAST, WEST], 'classes of two districts: listed');
  // Every identity the code stores is an anchor: an email, or a uid by its account.
  for (const [label, data] of [
    ['ownerEmail', { ownerEmail: 't.west@school.example' }],
    ['archivedBy', { archivedBy: 't.west@school.example' }],
    ['unpublishedBy', { unpublishedBy: 'u-west' }],
    ['lifecycleHistory[1].by', { lifecycleHistory: [{ by: 't.west@school.example' }, { by: 'u-west' }] }],
    ['recoveryContent.history[0].by', { recoveryContent: { history: [{ by: 'u-west' }] } }],
  ]) {
    // eslint-disable-next-line no-await-in-loop
    const answer = await of({ assignedClassIds: ['c-east'], ...data });
    assert.deepEqual(answer.disagree, [EAST, WEST], label);
    assert.equal(answer.fields[label], WEST, label);
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual(await of({ assignedClassIds: ['c-west'], ...data }), { district: WEST, ownerOnly: false, classOnly: false, classOnlyBacked: false, studentUnplaced: false, assignmentGone: false, libraryOwnDistrict: false }, `${label} agrees`);
  }
  // A teacher named who gives no district: listed, never stamped from the classes alone.
  assert.deepEqual(await of({ assignedClassIds: ['c-east'], recoveryContent: { history: [{ by: 'u-ghost' }] } }), { missing: MISSING.NO_ACCOUNT, field: 'recoveryContent.history[0].by' });
  assert.deepEqual(await of({ assignedClassIds: ['c-east'], teacherEmail: 't.none@school.example' }), { missing: MISSING.NO_DISTRICT, field: 'teacherEmail' });
  // No classes: a teacher named does not make up for them.
  assert.deepEqual(await of({ assignedClassIds: [], teacherEmail: 't.east@school.example' }), { missing: MISSING.NO_CLASSES, field: 'assignedClassIds' });
  // A record anchored on the assignment alone follows it, classOnly included.
  const labs = new FakeDistrictDatabase({
    ...anchorsOfTwo(),
    'assignments/as-probe': { teacherEmail: 't.east@school.example', assignedClassIds: ['c-west'] },
    'assignments/as-named': { recoveryContent: { history: [{ by: 'u-west' }] }, assignedClassIds: ['c-west'] },
  });
  const lab = (assignmentId) => answerOf('modelingLabDefinitions', { id: 'm', data: { assignmentId } }, labs);
  assert.deepEqual((await lab('as-probe')).disagree, [EAST, WEST]);
  assert.deepEqual(await lab('as-named'), { district: WEST, ownerOnly: false, classOnly: false, classOnlyBacked: false, studentUnplaced: false, assignmentGone: false, libraryOwnDistrict: false });
  assert.deepEqual(await lab('as-west'), { district: WEST, ownerOnly: false, classOnly: true, classOnlyBacked: false, studentUnplaced: false, assignmentGone: false, libraryOwnDistrict: false });
  // With another anchor of its own (a student), a record does not rest on the classes alone.
  assert.deepEqual(await answerOf('studentWorkspaceDrafts', { id: 'd', data: { studentId: 's-west', assignmentId: 'as-west' } }, labs), { district: WEST, ownerOnly: false, classOnly: false, classOnlyBacked: false, studentUnplaced: false, assignmentGone: false, libraryOwnDistrict: false });

  // The runs: the probe listed and never written; classOnly counted, and every path of it kept; the dry run
  // says so first, and the run does what it said.
  const seed = () => new FakeDistrictDatabase({
    ...anchorsOfTwo(),
    'assignments/as-probe': { teacherEmail: 't.east@school.example', assignedClassIds: ['c-west'] },
    'assignments/as-named': { recoveryContent: { history: [{ by: 'u-west' }] }, assignedClassIds: ['c-west'] },
    'assignments/as-null': { assignedClassIds: ['c-east'], [DISTRICT_FIELD]: null },
    'assignments/as-null-library': { assignedClassIds: [], [DISTRICT_FIELD]: null },
    // The audit's case (K2): the probe, already carrying the class's district. Its anchors disagree: listed, with
    // what it carries, and never counted alreadyStamped.
    'assignments/as-probe-stamped': { teacherEmail: 't.east@school.example', assignedClassIds: ['c-west'], [DISTRICT_FIELD]: WEST },
  });
  const found = await anchorsDryRun({ db: seed(), auth: fakeAuth(ACCOUNTS), collection: 'assignments', project: PROJECT, outDir: newDirectory(), expectDistricts: [EAST, WEST] });
  assert.deepEqual(found.classOnly, [{ path: 'assignments/as-east', district: EAST }, { path: 'assignments/as-west', district: WEST }]);
  // An assignment stamped from its classes alone carries no district yet: each is counted as from one carrying none.
  assert.deepEqual([found.counters.classOnly, found.counters.classOnlyStamped, found.counters.classOnlyUnstamped], [2, 0, 2]);
  assert.deepEqual(found.listed.anchorsDisagree.map((entry) => entry.path), ['assignments/as-mixed', 'assignments/as-probe', 'assignments/as-probe-stamped']);
  assert.deepEqual(found.listed.anchorsDisagree.at(-1), { path: 'assignments/as-probe-stamped', carries: WEST, districts: [EAST, WEST], fields: { assignedClassIds: WEST, teacherEmail: EAST } });
  // A stored district: null is never stamped: listed when its anchors give a district; missing one, listed with
  // what it carries (K2: no longer counted alreadyStamped under "null").
  assert.deepEqual(found.listed.recordDisagrees, [{ path: 'assignments/as-null', carries: null, anchorsGive: EAST }, { path: 'assignments/as-west-wrong', carries: EAST, anchorsGive: WEST }]);
  assert.deepEqual(found.listed.missingAnchor.filter((entry) => Object.hasOwn(entry, 'carries')), [{ path: 'assignments/as-null-library', carries: null, reason: MISSING.NO_CLASSES, field: 'assignedClassIds' }]);
  assert.equal(found.byDistrict.null, undefined);
  // West's one already stamped is as-west-stamped (its own district is its classes'); the stamped probe is not counted.
  assert.equal(found.byDistrict[WEST]?.alreadyStamped ?? 0, 1, 'one already stamped in west: as-west-stamped alone, never the stamped probe');
  const db = seed();
  const report = await runAnchors(db, { collection: 'assignments', browserCarriesDistrict: true });
  assert.deepEqual([report.counters, report.byDistrict, report.classOnly], [{ ...found.counters }, found.byDistrict, found.classOnly]);
  assert.deepEqual(written(db).map((call) => call.path).sort(), ['assignments/as-east', 'assignments/as-named', 'assignments/as-west']);
  assert.equal(db.dump()['assignments/as-probe'][DISTRICT_FIELD], undefined, 'the probe: never west');
  assert.equal(db.dump()['assignments/as-null'][DISTRICT_FIELD], null);
  const shown = anchorsSummaryLines(report).join('\n');
  assert.match(shown, /east-test: stamped 1 \(1 from assignedClassIds alone, no teacher named\)/);
  assert.match(shown, /classOnly: 2, stamped from assignedClassIds alone[^\n]*: 0 from an assignment carrying that district itself, 2 from one carrying none\n {4}assignments\/as-east: east-test\n {4}assignments\/as-west: west-test/);
  // Killed after the batch that stamped the classOnly record, and resumed: the report still keeps its path.
  const killedDb = seed();
  const readAll = killedDb.getAll.bind(killedDb);
  let dead = false;
  killedDb.getAll = async (...refs) => {
    if (dead) throw new Error('killed');
    return readAll(...refs);
  };
  killedDb.beforeUpdate = (documentPath) => {
    if (documentPath === 'assignments/as-named') dead = true; // the second batch of 3
  };
  const killedDir = newDirectory();
  await assert.rejects(runAnchors(killedDb, { collection: 'assignments', outDir: killedDir }), /killed/);
  dead = false;
  killedDb.beforeUpdate = null;
  const resumed = await runAnchors(killedDb, { collection: 'assignments', outDir: killedDir, resume: true });
  assert.deepEqual([resumed.counters, resumed.byDistrict, resumed.classOnly], [report.counters, report.byDistrict, report.classOnly]);
  // The uids an assignment names are asked of Auth with the page's.
  assert.deepEqual(accountsNamed('assignments', [{ id: 'a', data: () => ({ archivedBy: 'u-1', lifecycleHistory: [{ by: 'x@y.example' }], recoveryContent: { history: [{ by: 'u-2' }] } }) }]), ['u-1', 'u-2']);
});

test('each anchor is read once per run, and Auth is asked 100 uids at a time', async () => {
  const db = new FakeDistrictDatabase(anchorsOfTwo());
  const auth = fakeAuth(Array.from({ length: 150 }, (_, index) => ({ uid: `u-${index}`, email: 't.east@school.example' })));
  const resolver = resolverOn(db, auth);
  await resolver.prefetchAccounts(Array.from({ length: 150 }, (_, index) => `u-${index}`));
  assert.deepEqual(auth.calls.map((call) => call.length), [100, 50]);
  for (let index = 0; index < 150; index += 1) {
    // eslint-disable-next-line no-await-in-loop
    assert.equal((await resolveRecord({ collection: 'teacherPreferences', id: `u-${index}`, data: {}, resolver })).district, EAST);
  }
  for (let index = 0; index < 3; index += 1) {
    // eslint-disable-next-line no-await-in-loop
    await resolveRecord({ collection: 'presence', id: 's-east', data: { classId: 'c-east' }, resolver });
  }
  assert.equal(auth.calls.length, 2, 'no account asked about twice');
  assert.deepEqual(resolver.reads, { class: 1, staff: 1, student: 1, assignment: 0, accountCalls: 2 });
});

// ---- The runs ----------------------------------------------------------------------------------------

const PRESENCE = {
  'presence/s-east': { classId: 'c-east' },                 // stamped EAST
  'presence/s-west': { classId: 'c-west' },                 // stamped WEST
  'presence/s-ghost': { classId: 'c-east' },                // no such student: missingAnchor notFound
  'presence/s-none': {},                                    // a student in no class: missingAnchor noClasses
  'presence/s-west-2': { classId: 'c-east' },               // its student's class WEST, its own EAST: anchorsDisagree
  'presence/s-east-done': { classId: 'c-east', [DISTRICT_FIELD]: EAST }, // already
  'presence/s-east-wrong': { classId: 'c-east', [DISTRICT_FIELD]: WEST }, // recordDisagrees: never overwritten
};
const twoDistrictsWithPresence = (extra = {}) => {
  const seed = { ...anchorsOfTwo(), 'grades/s-east-done': { classId: 'c-east' }, 'grades/s-east-wrong': { classId: 'c-east' }, 'grades/s-west-2': { classId: 'c-west' }, ...PRESENCE, ...extra };
  return new FakeDistrictDatabase(seed);
};
const written = (db) => db.calls.filter((call) => call.op === 'update');
const runAnchors = (db, options = {}) => backfillFromAnchors({
  db, auth: fakeAuth(ACCOUNTS), collection: 'presence', project: PROJECT, operator: 'Pat Operator', outDir: newDirectory(), confirmWrites: true, stampingOn: true,
  browserCarriesDistrict: true, expectDistricts: [EAST, WEST], batchSize: 3, pauseMs: 0, sleep: async () => {}, ...options,
});

test('the dry run reads only, and says what the run then does: per district, and every record it leaves, with why', async () => {
  const db = twoDistrictsWithPresence();
  const before = db.dump();
  const outDir = newDirectory();
  const found = await anchorsDryRun({ db, auth: fakeAuth(ACCOUNTS), collection: 'presence', project: PROJECT, outDir, expectDistricts: [EAST, WEST], pageSize: 3 });
  assert.deepEqual(db.dump(), before, 'nothing written');
  assert.deepEqual(written(db), []);
  assert.deepEqual(found.byDistrict, { [EAST]: { stamped: 1, alreadyStamped: 1, ownerOnly: 0, classOnly: 0, studentUnplaced: 0, assignmentGone: 0, libraryOwnDistrict: 0 }, [WEST]: { stamped: 1, alreadyStamped: 0, ownerOnly: 0, classOnly: 0, studentUnplaced: 0, assignmentGone: 0, libraryOwnDistrict: 0 } });
  assert.deepEqual(found.missingByReason, { noField: 0, noClasses: 1, notFound: 1, noDistrict: 0, noAccount: 0 });
  assert.deepEqual(found.listed.anchorsDisagree, [{ path: 'presence/s-west-2', districts: [EAST, WEST], fields: { '(document id)': WEST, classId: EAST } }]);
  assert.deepEqual(found.listed.recordDisagrees, [{ path: 'presence/s-east-wrong', carries: WEST, anchorsGive: EAST }]);
  assert.equal(found.outcome, 'not-complete');
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(outDir, ANCHORS_DRY_RUN_FILE), 'utf8')), found, 'every path in the file');
  assert.equal(fs.statSync(path.join(outDir, ANCHORS_DRY_RUN_FILE)).mode & 0o777, 0o600, 'private');

  // The written run does what the dry run said, and writes only the two it would stamp, each its own district.
  const outRun = newDirectory();
  const report = await runAnchors(db, { outDir: outRun });
  assert.deepEqual(report.byDistrict, found.byDistrict);
  assert.deepEqual(report.listed, found.listed);
  assert.deepEqual(report.counters, { ...found.counters, changedAndReread: 0, gone: 0, couldNotBeStamped: 0 });
  assert.deepEqual(written(db).map((call) => call.path).sort(), ['presence/s-east', 'presence/s-west']);
  assert.deepEqual([db.dump()['presence/s-east'][DISTRICT_FIELD], db.dump()['presence/s-west'][DISTRICT_FIELD]], [EAST, WEST]);
  assert.equal(db.dump()['presence/s-east-wrong'][DISTRICT_FIELD], WEST, 'a record that disagrees is never overwritten');
  for (const left of ['presence/s-ghost', 'presence/s-none', 'presence/s-west-2']) assert.equal(db.dump()[left][DISTRICT_FIELD], undefined, left);
  assert.equal(report.outcome, 'not-complete');
  // Its list names each record's district.
  const lines = fs.readFileSync(path.join(outRun, BACKFILL_STAMPED_LIST_FILE), 'utf8').trim().split('\n').map((line) => JSON.parse(line)).filter((line) => !line.intent);
  assert.deepEqual(lines.map((line) => [line.path, line.district]).sort(), [['presence/s-east', EAST], ['presence/s-west', WEST]]);
  assert.equal(report.mode, 'anchors');
});

test('it refuses without the expected districts, and never stamps one not named; an unsound district is unknown', async () => {
  const db = twoDistrictsWithPresence();
  await assert.rejects(runAnchors(db, { expectDistricts: [] }), (error) => error instanceof DistrictBackfillRefused && /--expect-districts/.test(error.message));
  await assert.rejects(runAnchors(db, { expectDistricts: [EAST, 'north-test'] }), /north-test has none/);
  for (const [option, pattern] of [[{ confirmWrites: false }, /--i-understand-this-writes/], [{ stampingOn: false }, /Stamping of new records is off/], [{ operator: '' }, /name of the person/], [{ project: '' }, /project id/], [{ collection: 'classes' }, /no anchor row/], [{ browserCarriesDistrict: false }, /rewritten whole by the browser/]]) {
    // eslint-disable-next-line no-await-in-loop
    await assert.rejects(runAnchors(db, option), pattern);
  }
  assert.deepEqual(written(db), [], 'nothing written by any refused run');
  // West not named: its record is left, listed as unexpected; east stamped.
  const report = await runAnchors(db, { expectDistricts: [EAST] });
  assert.deepEqual(report.listed.unexpectedDistrict, [{ path: 'presence/s-west', district: WEST }]);
  assert.deepEqual(written(db).map((call) => call.path), ['presence/s-east']);
  // West's record stops being sound: its records are unknown, never stamped.
  const unsound = twoDistrictsWithPresence();
  unsound.put(`districts/${WEST}`, { ...unsound.dump()[`districts/${WEST}`], status: 'ended' });
  const found = await anchorsDryRun({ db: unsound, auth: fakeAuth(ACCOUNTS), collection: 'presence', project: PROJECT, outDir: newDirectory() });
  assert.deepEqual(found.listed.unknownDistrict, [{ path: 'presence/s-west', district: WEST }]);
  assert.deepEqual(parseExpectedDistricts(' b, a ,b'), ['a', 'b']);
});

test('a record changed between its read and its write is judged again from its fields as they are now', async () => {
  const db = twoDistrictsWithPresence();
  db.beforeUpdate = (documentPath, store) => {
    if (documentPath === 'presence/s-east' && !store.moved) {
      store.moved = true;
      store.put('presence/s-east', { classId: 'c-west' }); // now its anchors disagree
    }
  };
  const report = await runAnchors(db);
  assert.equal(report.counters.changedAndReread, 1);
  assert.ok(report.listed.anchorsDisagree.some((entry) => entry.path === 'presence/s-east'), 'judged again: its anchors now disagree, and it is left');
  assert.equal(db.dump()['presence/s-east'][DISTRICT_FIELD], undefined);
});

test('a stamp that committed and lost its answer: counted stamped with its district\'s stamp line, equal to the dry run, and the undo removes it', async () => {
  const found = await anchorsDryRun({ db: twoDistrictsWithPresence(), auth: fakeAuth(ACCOUNTS), collection: 'presence', project: PROJECT, outDir: newDirectory(), expectDistricts: [EAST, WEST], pageSize: 3 });
  const db = twoDistrictsWithPresence();
  const readAt = db.documents.get('presence/s-west').updateTime;
  db.loseAnswer = { 'presence/s-west': { code: 14, message: 'UNAVAILABLE: the answer was lost' } };
  const outDir = newDirectory();
  const report = await runAnchors(db, { outDir });
  const stored = db.documents.get('presence/s-west');
  assert.equal(stored.data[DISTRICT_FIELD], WEST);
  assert.ok(stored.updateTime.seconds > readAt.seconds);
  assert.deepEqual(report.counters, { ...found.counters, changedAndReread: 0, gone: 0, couldNotBeStamped: 0 }, 'every counter, as the dry run said');
  assert.deepEqual(report.byDistrict, found.byDistrict);
  const stampLines = fs.readFileSync(path.join(outDir, BACKFILL_STAMPED_LIST_FILE), 'utf8').trim().split('\n').map((line) => JSON.parse(line)).filter((line) => !line.intent);
  assert.equal(report.counters.stamped, stampLines.length);
  const line = stampLines.find((entry) => entry.path === 'presence/s-west');
  assert.deepEqual(line, { path: 'presence/s-west', district: WEST, stampedAt: `${stored.updateTime.seconds}.${String(stored.updateTime.nanoseconds).padStart(9, '0')}` });
  // The undo finds it by its line: the district and the time match the record.
  const undone = await undoBackfill({ db, runDir: outDir, project: PROJECT, collection: 'presence', deleteField: '(the field removed)' });
  assert.equal(undone.counters.wouldRemove, 1, 's-west, the one line with a time of a write (the fake gives the others none)');

  // Not committed (the record does not carry the district afterwards): couldNotBeStamped, no stamp line.
  const failed = twoDistrictsWithPresence();
  failed.rejectUpdate = { 'presence/s-west': { code: 4, message: 'DEADLINE_EXCEEDED' } };
  const failedOut = newDirectory();
  const left = await runAnchors(failed, { outDir: failedOut });
  assert.equal(left.counters.couldNotBeStamped, 1);
  assert.equal(left.counters.stamped, found.counters.stamped - 1);
  assert.ok(!fs.readFileSync(path.join(failedOut, BACKFILL_STAMPED_LIST_FILE), 'utf8').includes('"path":"presence/s-west","district"'));
});

test('killed inside a batch and resumed: stamped is what the list\'s stamp lines say, and the run equals the dry run', async () => {
  const found = await anchorsDryRun({ db: twoDistrictsWithPresence(), auth: fakeAuth(ACCOUNTS), collection: 'presence', project: PROJECT, outDir: newDirectory(), expectDistricts: [EAST, WEST], pageSize: 3 });
  const db = twoDistrictsWithPresence();
  // The kill: once presence/s-east (the first of the first batch of 3) is stamped, the next read dies.
  const getAll = db.getAll.bind(db);
  let dying = false;
  db.getAll = async (...refs) => {
    if (dying) throw new Error('killed');
    return getAll(...refs);
  };
  db.beforeUpdate = (documentPath) => {
    if (documentPath === 'presence/s-east') dying = true;
  };
  const outDir = newDirectory();
  await assert.rejects(runAnchors(db, { outDir }), /killed/);
  assert.equal(db.dump()['presence/s-east'][DISTRICT_FIELD], EAST, 'stamped before the kill');
  assert.equal(fs.existsSync(path.join(outDir, BACKFILL_REPORT_FILE)), false);
  dying = false;
  db.beforeUpdate = null;
  const resumed = await runAnchors(db, { outDir, resume: true });
  assert.equal(resumed.resumed, true);
  const stampLines = fs.readFileSync(path.join(outDir, BACKFILL_STAMPED_LIST_FILE), 'utf8').trim().split('\n').map((line) => JSON.parse(line)).filter((line) => !line.intent);
  assert.equal(resumed.counters.stamped, stampLines.length, 'stamped == the list\'s stamp lines');
  assert.deepEqual(stampLines.map((line) => [line.path, line.district]).sort(), [['presence/s-east', EAST], ['presence/s-west', WEST]]);
  assert.deepEqual(resumed.byDistrict, found.byDistrict, 'per district, as the dry run said');
  assert.deepEqual(resumed.counters, { ...found.counters, changedAndReread: 0, gone: 0, couldNotBeStamped: 0 }, 'every counter, as the dry run said');
  assert.deepEqual(resumed.listed, found.listed);
  // A record that already carried its district before the run is still alreadyStamped on a resume.
  assert.equal(resumed.byDistrict[EAST].alreadyStamped, 1);

  // The screenshot stamped from its owner alone, then the kill: still counted ownerOnly once resumed.
  const shots = () => new FakeDistrictDatabase({
    ...anchorsOfTwo(),
    'assignmentReviewScreenshots/p-1': { ownerUid: 'u-west', assignmentId: 'as-not-yet' },
    'assignmentReviewScreenshots/p-2': { ownerUid: 'u-ghost', assignmentId: 'as-not-yet' },
    'assignmentReviewScreenshots/p-3': { ownerUid: 'u-east', assignmentId: 'as-east' },
  });
  const options = { collection: 'assignmentReviewScreenshots', browserCarriesDistrict: false };
  const whole = await runAnchors(shots(), options);
  const killed = shots();
  const read = killed.getAll.bind(killed);
  let dead = false;
  killed.getAll = async (...refs) => {
    if (dead) throw new Error('killed');
    return read(...refs);
  };
  killed.beforeUpdate = (documentPath) => {
    if (documentPath === 'assignmentReviewScreenshots/p-1') dead = true;
  };
  const shotsDir = newDirectory();
  await assert.rejects(runAnchors(killed, { ...options, outDir: shotsDir }), /killed/);
  dead = false;
  killed.beforeUpdate = null;
  const again = await runAnchors(killed, { ...options, outDir: shotsDir, resume: true });
  assert.deepEqual([again.counters, again.byDistrict], [whole.counters, whole.byDistrict]);
  assert.equal(again.byDistrict[WEST].ownerOnly, 1);
});

test('the screenshot taken before its assignment: stamped from its owner and counted ownerOnly; with no owner, left', async () => {
  const db = new FakeDistrictDatabase({
    ...anchorsOfTwo(),
    'assignmentReviewScreenshots/p-1': { ownerUid: 'u-west', assignmentId: 'as-not-yet' },
    'assignmentReviewScreenshots/p-2': { ownerUid: 'u-ghost', assignmentId: 'as-not-yet' },
    'assignmentReviewScreenshots/p-3': { ownerUid: 'u-east', assignmentId: 'as-east' },
  });
  const report = await runAnchors(db, { collection: 'assignmentReviewScreenshots', browserCarriesDistrict: false });
  assert.deepEqual(report.byDistrict, { [EAST]: { stamped: 1, alreadyStamped: 0, ownerOnly: 0, classOnly: 0, studentUnplaced: 0, assignmentGone: 0, libraryOwnDistrict: 0 }, [WEST]: { stamped: 1, alreadyStamped: 0, ownerOnly: 1, classOnly: 0, studentUnplaced: 0, assignmentGone: 0, libraryOwnDistrict: 0 } });
  assert.equal(report.counters.ownerOnly, 1);
  assert.deepEqual(report.listed.missingAnchor, [{ path: 'assignmentReviewScreenshots/p-2', reason: MISSING.NO_ACCOUNT, field: 'ownerUid' }]);
  assert.equal(db.dump()['assignmentReviewScreenshots/p-1'][DISTRICT_FIELD], WEST);
});

test('the typed run: unchanged with one district; refused, naming the anchors mode, once a second district has a record', async () => {
  const typed = (db) => backfillCollection({ db, collection: 'classes', district: EAST, project: PROJECT, operator: 'Pat', outDir: newDirectory(), confirmWrites: true, stampingOn: true, sleep: async () => {} });
  const one = anchorsOfTwo();
  delete one[`districts/${WEST}`];
  delete one[`districts/${WEST}/settings/policy`];
  delete one['classes/c-west'];
  const single = new FakeDistrictDatabase(one);
  const report = await typed(single);
  assert.deepEqual([report.outcome, report.counters.stamped, report.counters.alreadyStamped], ['complete', 1, 2]);
  const two = new FakeDistrictDatabase(anchorsOfTwo());
  const before = two.dump();
  await assert.rejects(typed(two), (error) => error instanceof DistrictBackfillRefused && /Another district has a record \(west-test\)[\s\S]*--district-from-anchors/.test(error.message));
  assert.deepEqual(two.dump(), before);
  assert.deepEqual(written(two), []);
});

// ---- The undo, by line ---------------------------------------------------------------------------------

test('the undo of a run from anchors: each record\'s district from its own line; no --district may be typed', async () => {
  const db = twoDistrictsWithPresence();
  const outDir = newDirectory();
  await runAnchors(db, { outDir });
  // The fake gives no write time: each line is given its record's update time, as the real database's write gives.
  const lines = fs.readFileSync(path.join(outDir, BACKFILL_STAMPED_LIST_FILE), 'utf8').trim().split('\n').map((line) => JSON.parse(line))
    .map((line) => (line.intent ? line : { ...line, stampedAt: `${db.documents.get(line.path).updateTime.seconds}.${String(db.documents.get(line.path).updateTime.nanoseconds).padStart(9, '0')}` }));
  const text = lines.map((line) => `${JSON.stringify(line)}\n`).join('');
  fs.writeFileSync(path.join(outDir, BACKFILL_STAMPED_LIST_FILE), text);
  const report = JSON.parse(fs.readFileSync(path.join(outDir, BACKFILL_REPORT_FILE), 'utf8'));
  report.stampedList = { ...report.stampedList, lines: lines.length, sha256: createHash('sha256').update(text).digest('hex') };
  fs.writeFileSync(path.join(outDir, BACKFILL_REPORT_FILE), JSON.stringify(report));
  const run = readRunForUndo(outDir);
  assert.deepEqual(run.stamped.map((entry) => [entry.path, entry.district]).sort(), [['presence/s-east', EAST], ['presence/s-west', WEST]]);
  const typed = { project: PROJECT, collection: 'presence' };
  assert.deepEqual(typedUndoProblems({ report: run.report, ...typed }), []);
  assert.match(typedUndoProblems({ report: run.report, ...typed, district: EAST }).join(' '), /Give no --district/);
  // East's record is then given another district by hand, its update time unchanged.
  const stored = db.documents.get('presence/s-east');
  stored.data[DISTRICT_FIELD] = WEST; // the same update time, another district: not this line's
  const dry = await undoBackfill({ db, runDir: outDir, ...typed, deleteField: Symbol('delete') });
  assert.deepEqual([dry.counters.wouldRemove, dry.counters.notThisDistrict], [1, 1], 'west\'s by its line; east\'s no longer names its line\'s district');
  // A typed run's list may not carry districts, and an anchors run's must.
  const forged = path.join(temporary, `forged-${made += 1}`);
  fs.mkdirSync(forged);
  const forgedText = `${JSON.stringify({ path: 'presence/s-east', stampedAt: '1.000000000' })}\n`;
  fs.writeFileSync(path.join(forged, BACKFILL_STAMPED_LIST_FILE), forgedText);
  fs.writeFileSync(path.join(forged, BACKFILL_REPORT_FILE), JSON.stringify({ kind: BACKFILL_REPORT_KIND, mode: 'anchors', project: PROJECT, collection: 'presence', stampedList: { lines: 1, sha256: createHash('sha256').update(forgedText).digest('hex') } }));
  assert.throws(() => readRunForUndo(forged), BackfillUndoRefused);
});
