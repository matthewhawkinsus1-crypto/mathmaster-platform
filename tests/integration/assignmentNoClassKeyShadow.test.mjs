/*
 * AN ASSIGNMENT IN NO CLASS UNDER R2 (the lead's ruling of 2026-12-21): its triggers give main's results.
 *
 * As shipped here (functions/shared/districtTenancy.mjs: requestDistrictFromAccount and stampNewWrites on,
 * knownDistrictsFromRecords off), every assignments/{id} trigger is wrapped by withRecordDistrict
 * (functions/lib/districtRequest.js), which takes the district from the assignment's anchors
 * (assignmentAnchorsDistrict): its classes decide, and a teacher it names refuses only by giving another
 * district. In no class, while the program's own list has one district and knownDistrictsFromRecords is off,
 * it is that district (only one district can be active until the rules enforce: F1).
 *
 * Each case runs the real triggers with the Admin SDK against the emulator, as shipped, and the same on a
 * twin document under main's switches (both R2 switches off), and compares:
 *   - a library save (no class): its key shadow at once, the same as a save in a class and as main's;
 *   - a server-made content release (no class, the district stamped): its key shadow, as main;
 *   - an assignment whose classes are all taken away, then edited: its shadow brought up to date, as main;
 *     and released then: its Classroom passback queued, as main (queueReleasedAssessmentGrades);
 *   - the absorber (absorbSharedStudentControls) on a library item: absorbed and stamped, as main;
 *   - an assignment IN a class naming a teacher whose account gives no district: its shadow, as main;
 *   - with knownDistrictsFromRecords on (R7), while one district is known, an assignment in no class is that
 *     district's: a library item gets its shadow, as main, with or without a district of its own;
 *   - once a second district is known: a library item with no district gets none (R7's precondition,
 *     readiness line 22); one carrying its district gets its shadow, as main, only while
 *     platformFlags/districtTenancy reads enforced (the owner's choice (C), Q93), the flag read as written.
 *   - on this tree nothing but the trigger touches assignmentKeys: no grader or student path reads it.
 * The fourth trigger, expediteCheckpointsOnSectionClose, is the wrapper's alone here: that it runs for these
 * shapes is tests/platform/districtRequest.test.mjs ("an assignment in no class ...").
 *
 * Own `akn-` ids only: every integration suite shares one emulator.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import { repairKnownFirestoreNestedArrays } from '../../src/platform/persistence/firestoreAssignmentSafety.js';
import { ASSIGNMENT_KEYS_COLLECTION } from '../../functions/shared/assignmentKeySplit.mjs';
import { DISTRICT_FIELD, DISTRICT_TENANCY, districtTenancy } from '../../functions/shared/districtTenancy.mjs';
import { standInOver } from '../platform/helpers/claimNotRequired.mjs';
import { standInDistrictsFromTheList } from '../platform/helpers/districtsFromTheList.mjs';
import { withActiveRecords, withSecondDistrict } from '../platform/helpers/knownDistricts.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION, studentAssignmentOverrideId } from '../../functions/shared/studentAssignmentOverrides.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');
const require = createRequire(import.meta.url);

assert.ok(
  process.env.FIRESTORE_EMULATOR_HOST,
  'FIRESTORE_EMULATOR_HOST must be set — run this through firebase emulators:exec, never against a real project.',
);

// R7 (knownDistrictsFromRecords on as shipped): the cases below that measure an assignment in no class UNDER R2
// stand knownDistrictsFromRecords in as off, by name: release R7's undo, with every assertion as it was. The last
// two cases stand it back on, over this, and measure what R7 ships (the owner's choice (C), Q93). Every stand-in
// in this file is made over this one (standInOver), so it is still there when a case's own is undone.
// Not undone: this file runs as its own process.
standInDistrictsFromTheList();

const entry = require(path.join(repo, 'functions/entry.js'));
const admin = require(path.join(repo, 'functions/node_modules', 'firebase-admin'));
const districtRequest = require(path.join(repo, 'functions/lib/districtRequest.js'));
const db = admin.firestore();

const DISTRICT = resolveDistrictProfile().id;
const CLASS_ID = 'akn-class';
const TEACHER_EMAIL = 'akn-teacher@example.test';
const TEACHER_UID = 'akn-teacher-uid';
const STRANGER_UID = 'akn-unlisted-uid';
const STUDENT_ID = 'akn-student';
const LESSON = 'teacher-import-jsons/algebra1-module2-topic2/L3_Slopes_of_Perpendicular_Lines_and_Horizontal_Vertical_Lines.json';

// A uid an assignment names is read as its Auth account's email (no Auth emulator here): the teacher's
// account gives the teacher's email; any other uid gives none, as a deleted account would.
districtRequest.standInAccountEmailReaderForTest(async (uid) => (uid === TEACHER_UID ? TEACHER_EMAIL : null));

/** The lesson as a save stores it: the V5 sections, in `classIds` (none: a library save), as the teacher. */
const storedLesson = ({ classIds = [], by = TEACHER_UID } = {}) => {
  const { assignmentV5 } = parseAssignmentBlueprintText(readFileSync(path.join(repo, LESSON), 'utf8'));
  return {
    ...JSON.parse(JSON.stringify(repairKnownFirestoreNestedArrays(assignmentV5).value)),
    assignedClassIds: classIds,
    assignedClassPeriods: classIds.length ? ['akn-period'] : [],
    // creationRecoveryContent's history row: the browser writes the teacher's uid at creation.
    recoveryContent: { schemaVersion: 1, bindings: {}, history: [{ version: 1, at: '2026-12-01T00:00:00.000Z', by, source: 'preflight' }] },
  };
};

const assignmentRef = (id) => db.collection('assignments').doc(id);
const keysRef = (id) => db.collection(ASSIGNMENT_KEYS_COLLECTION).doc(id);
const IDS = [
  'akn-library', 'akn-in-class', 'akn-main-library', 'akn-release', 'akn-main-release', 'akn-unassigned', 'akn-main-unassigned',
  'akn-stranger', 'akn-main-stranger', 'akn-absorb-lib', 'akn-main-absorb-lib', 'akn-r7-library',
  'akn-r7-stamped', 'akn-r7-unenforced', 'akn-main-r7-stamped', 'akn-r7-one-library', 'akn-r7-one-stamped',
];
const PUSH_QUEUE = 'classroomPushQueue';

/** Run a trigger as Firestore would after a write: `before` (null on a create) and the document as it is now. */
const fire = async (trigger, id, before = null) => trigger.run({
  params: { assignmentId: id },
  data: { before, after: await assignmentRef(id).get() },
});
const fireShadow = (id, before) => fire(entry.shadowAssignmentKeys, id, before);
const keyDocument = async (id) => {
  const snapshot = await keysRef(id).get();
  if (!snapshot.exists) return null;
  const { updatedAt, ...rest } = snapshot.data();
  assert.ok(updatedAt, `${id}: a written key document carries its time`);
  return rest;
};
/**
 * Under main's switches (both R2 switches off); `stampNewWrites` (R1) keeps its value: the stand-in sets only these.
 * claimRequired, on as shipped since release R5, is named off with them: main has it off, and R5's undo comes
 * before R2's (with it on and requestDistrictFromAccount off, a trigger has no district and its shadow is not stored).
 */
const onMainSwitches = async (run) => {
  const restore = standInOver({ issueDistrictClaim: false, requestDistrictFromAccount: false, claimRequired: false });
  try { return await run(); } finally { restore(); }
};
/** The student ids queued for Classroom passback of one assignment. */
const queuedFor = async (id) => (await db.collection(PUSH_QUEUE).where('assignmentId', '==', id).get()).docs.map((doc) => doc.data().studentId).sort();

test.before(async () => {
  await db.collection('classes').doc(CLASS_ID).set({ name: 'No-class shadow class', status: 'active', period: 'akn-period', teacherOfRecord: TEACHER_EMAIL, [DISTRICT_FIELD]: DISTRICT });
  await db.doc(`teacherDirectory/${TEACHER_EMAIL}`).set({ email: TEACHER_EMAIL, active: true, [DISTRICT_FIELD]: DISTRICT });
  await Promise.all(IDS.flatMap((id) => [assignmentRef(id).delete(), keysRef(id).delete()]));
  for (const id of IDS) {
    // eslint-disable-next-line no-await-in-loop
    await db.collection(STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION).doc(studentAssignmentOverrideId(STUDENT_ID, id)).delete();
    // eslint-disable-next-line no-await-in-loop
    const queued = await db.collection(PUSH_QUEUE).where('assignmentId', '==', id).get();
    // eslint-disable-next-line no-await-in-loop
    await Promise.all(queued.docs.map((doc) => doc.ref.delete()));
  }
});

test('as shipped: requestDistrictFromAccount and stampNewWrites on, one district in the program\'s list; knownDistrictsFromRecords on since release R7, and named off for this file\'s R2 cases', async () => {
  assert.equal(districtTenancy().requestDistrictFromAccount, true);
  assert.equal(districtTenancy().issueDistrictClaim, true);
  assert.equal(districtTenancy().stampNewWrites, true);
  assert.equal(DISTRICT_TENANCY.knownDistrictsFromRecords, true, 'as shipped since release R7');
  assert.equal(districtTenancy().knownDistrictsFromRecords, false, 'named off for this file (above)');
  const { programDistrictIds } = await import('../../functions/shared/districtProfile.mjs');
  assert.deepEqual(programDistrictIds(), [DISTRICT]);
});

test('a library save gets its key shadow at once: the same as a save in a class, and as main\'s', async () => {
  await assignmentRef('akn-in-class').set(storedLesson({ classIds: [CLASS_ID] }));
  await fireShadow('akn-in-class');
  const inClass = await keyDocument('akn-in-class');
  assert.equal(inClass.status, 'split');
  assert.ok(Object.keys(inClass.keysByQuestionId).length > 0);
  assert.equal(inClass[DISTRICT_FIELD], DISTRICT);

  await assignmentRef('akn-library').set(storedLesson());
  await fireShadow('akn-library');
  assert.deepEqual(await keyDocument('akn-library'), inClass, 'a library save: the in-class save\'s key document, but for updatedAt');

  await assignmentRef('akn-main-library').set(storedLesson());
  await onMainSwitches(() => fireShadow('akn-main-library'));
  assert.deepEqual(await keyDocument('akn-main-library'), await keyDocument('akn-library'), 'main\'s: the same');

  // Assigned later by a write to the same document: the shadow is current, and stays as it was.
  const before = await assignmentRef('akn-library').get();
  await assignmentRef('akn-library').update({ assignedClassIds: [CLASS_ID], assignedClassPeriods: ['akn-period'] });
  await fireShadow('akn-library', before);
  assert.deepEqual(await keyDocument('akn-library'), inClass);
});

test('a server-made content release (no class, the district stamped) gets its key shadow, as main\'s', async () => {
  // createAssignmentContentVersion (functions/authoringFunctions.js) creates the release with assignedClassIds: []
  // (lib/assignmentContentVersion.js) and districtStampFor(request.auth).
  await assignmentRef('akn-release').set({ ...storedLesson(), [DISTRICT_FIELD]: DISTRICT });
  await fireShadow('akn-release');
  await assignmentRef('akn-main-release').set({ ...storedLesson(), [DISTRICT_FIELD]: DISTRICT });
  await onMainSwitches(() => fireShadow('akn-main-release'));
  const release = await keyDocument('akn-release');
  assert.equal(release.status, 'split');
  assert.deepEqual(release, await keyDocument('akn-main-release'));
});

test('an assignment whose classes are all taken away: an edit brings its shadow up to date, and a release queues its Classroom passback, as main\'s', async () => {
  const { assignmentKeysSourceHash } = require(path.join(repo, 'functions/lib/assignmentKeyShadow.js'));
  const run = async (id, wrap) => {
    // A quiz (its feedback held for the teacher's release), in the class, with a student's grade on it.
    await assignmentRef(id).set({ ...storedLesson({ classIds: [CLASS_ID] }), activityRole: 'quiz' });
    await wrap(() => fireShadow(id));
    await db.doc(`grades/${STUDENT_ID}`).set({ classId: CLASS_ID, assignedTeacherEmail: TEACHER_EMAIL, [DISTRICT_FIELD]: DISTRICT, gradesByAssignment: { [id]: { score: 1 } } }, { merge: true });
    // Dates & Classes with every class unticked writes assignedClassIds: [] to the same document.
    let before = await assignmentRef(id).get();
    await assignmentRef(id).update({ assignedClassIds: [], assignedClassPeriods: [] });
    await wrap(() => fireShadow(id, before));
    // A content edit while it is in no class.
    before = await assignmentRef(id).get();
    const sections = before.data().sections;
    const question = sections.flatMap((section) => section.questions).find((entry) => entry.answerFields?.some((field) => typeof field.answer === 'string'));
    question.answerFields.find((field) => typeof field.answer === 'string').answer = 'akn edited answer';
    await assignmentRef(id).update({ sections });
    await wrap(() => fireShadow(id, before));
    // The teacher releases its feedback.
    before = await assignmentRef(id).get();
    await assignmentRef(id).update({ feedbackReleased: true });
    await wrap(() => fire(entry.queueReleasedAssessmentGrades, id, before));
    return { hash: (await keysRef(id).get()).data().sourceContentHash, expected: await assignmentKeysSourceHash(sections), queued: await queuedFor(id) };
  };
  const shipped = await run('akn-unassigned', (fn) => fn());
  const main = await run('akn-main-unassigned', onMainSwitches);
  assert.equal(shipped.hash, shipped.expected, 'the shadow is the split of the edited sections');
  assert.equal(main.hash, main.expected);
  assert.deepEqual(shipped.queued, [STUDENT_ID], 'the release queued the student\'s passback');
  assert.deepEqual(main.queued, shipped.queued, 'as main\'s');
});

test('the absorber on a library item: a stale client\'s per-student field absorbed, the item stamped, as main\'s', async () => {
  const overrideRef = (id) => db.collection(STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION).doc(studentAssignmentOverrideId(STUDENT_ID, id));
  const run = async (id, wrap) => {
    await assignmentRef(id).set(storedLesson());
    const before = await assignmentRef(id).get();
    await assignmentRef(id).update({ excusedStudentIds: [STUDENT_ID] });
    await wrap(() => fire(entry.absorbSharedStudentControls, id, before));
    const data = (await assignmentRef(id).get()).data();
    return { district: data[DISTRICT_FIELD], excused: data.excusedStudentIds ?? null, absorbed: (await overrideRef(id).get()).exists };
  };
  const shipped = await run('akn-absorb-lib', (fn) => fn());
  const main = await run('akn-main-absorb-lib', onMainSwitches);
  assert.equal(shipped.absorbed, true, 'absorbed into the student\'s own record');
  assert.equal(shipped.district, DISTRICT, 'stamped with the one known district');
  assert.deepEqual([main.absorbed, main.excused], [shipped.absorbed, shipped.excused], 'as main\'s');
});

test('an assignment IN a class naming a teacher whose account gives no district: its key shadow, as main\'s', async () => {
  // recoveryContent.history[].by is an anchor (assignmentTeachers); a uid with no account gives no district,
  // which is no evidence against the class's.
  await assignmentRef('akn-stranger').set(storedLesson({ classIds: [CLASS_ID], by: STRANGER_UID }));
  await fireShadow('akn-stranger');
  await assignmentRef('akn-main-stranger').set(storedLesson({ classIds: [CLASS_ID], by: STRANGER_UID }));
  await onMainSwitches(() => fireShadow('akn-main-stranger'));
  const stranger = await keyDocument('akn-stranger');
  assert.equal(stranger.status, 'split');
  assert.deepEqual(stranger, await keyDocument('akn-main-stranger'));
});

test('with knownDistrictsFromRecords on (R7), a library item gets its key shadow while one district is known, as main; none once a second is known: R7\'s precondition (readiness line 22)', async () => {
  const restore = standInOver({ knownDistrictsFromRecords: true });
  try {
    // One district known, its record active: the item is its.
    await withActiveRecords([DISTRICT], async () => {
      await assignmentRef('akn-r7-one-library').set(storedLesson());
      await fireShadow('akn-r7-one-library');
    });
    await withSecondDistrict(async () => {
      await assignmentRef('akn-r7-library').set(storedLesson());
      await fireShadow('akn-r7-library');
    });
  } finally {
    restore();
  }
  const one = await keyDocument('akn-r7-one-library');
  assert.equal(one?.status, 'split');
  assert.deepEqual(one, await keyDocument('akn-main-library'), 'one district known: main\'s');
  assert.equal(await keyDocument('akn-r7-library'), null, 'a second district known: refused');
});

test('with knownDistrictsFromRecords on (R7), a second district known and the rules enforced, a library item carrying its district gets its key shadow, as main; not enforced, none (the owner\'s choice (C), Q93); one district known, the flag is not asked', async () => {
  const FLAG = db.doc('platformFlags/districtTenancy');
  const flagBefore = await FLAG.get();
  const stamped = () => ({ ...storedLesson(), [DISTRICT_FIELD]: DISTRICT });
  await onMainSwitches(async () => {
    await assignmentRef('akn-main-r7-stamped').set(stamped());
    await fireShadow('akn-main-r7-stamped');
  });
  const restore = standInOver({ knownDistrictsFromRecords: true });
  const restoreProfiles = districtRequest.standInDistrictRecordProfilesForTest(async () => ({ [DISTRICT]: {} }));
  try {
    await withSecondDistrict(async () => {
      // Not enforced: no flag, then the flag saying false. Refused, as before.
      await FLAG.delete();
      await assignmentRef('akn-r7-unenforced').set(stamped());
      await fireShadow('akn-r7-unenforced');
      assert.equal(await keyDocument('akn-r7-unenforced'), null, 'no flag: refused');
      await FLAG.set({ enforced: false });
      await fireShadow('akn-r7-unenforced');
      assert.equal(await keyDocument('akn-r7-unenforced'), null, 'enforced false: refused');
      // The enforced rules need exactly true (districtEnforced()): any other value the server refuses too.
      for (const enforced of ['true', 1, 'yes', {}]) {
        // eslint-disable-next-line no-await-in-loop
        await FLAG.set({ enforced });
        // eslint-disable-next-line no-await-in-loop
        await fireShadow('akn-r7-unenforced');
        // eslint-disable-next-line no-await-in-loop
        assert.equal(await keyDocument('akn-r7-unenforced'), null, `enforced ${JSON.stringify(enforced)}: not true, refused`);
      }
      // Enforced: the stamped one runs as its own district, the same shadow as main's; one with none is refused still.
      await FLAG.set({ enforced: true });
      await assignmentRef('akn-r7-stamped').set(stamped());
      await fireShadow('akn-r7-stamped');
      await fireShadow('akn-r7-library');
    });
    // While one district is known the flag is not asked: not enforced, the stamped one runs.
    await FLAG.delete();
    await withActiveRecords([DISTRICT], async () => {
      await assignmentRef('akn-r7-one-stamped').set(stamped());
      await fireShadow('akn-r7-one-stamped');
    });
  } finally {
    await (flagBefore.exists ? FLAG.set(flagBefore.data()) : FLAG.delete());
    restoreProfiles();
    restore();
  }
  const shadow = await keyDocument('akn-r7-stamped');
  assert.equal(shadow?.status, 'split');
  assert.deepEqual(shadow, await keyDocument('akn-main-r7-stamped'));
  assert.equal(await keyDocument('akn-r7-library'), null, 'no district of its own: refused while enforced');
  assert.deepEqual(await keyDocument('akn-r7-one-stamped'), await keyDocument('akn-main-r7-stamped'), 'one district known, not enforced: main\'s');
});

test('(b) on this tree nothing but the shadow trigger touches assignmentKeys: no grader or student path reads it', () => {
  const sourceFiles = (dir) => readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (name === 'node_modules' || name.startsWith('.')) return [];
    if (statSync(full).isDirectory()) return sourceFiles(full);
    return /\.(m?js|jsx)$/.test(name) ? [full] : [];
  });
  const touching = [...sourceFiles(path.join(repo, 'functions')), ...sourceFiles(path.join(repo, 'src'))]
    .filter((file) => /ASSIGNMENT_KEYS_COLLECTION|['"`]assignmentKeys['"`/]/.test(readFileSync(file, 'utf8')))
    .map((file) => path.relative(repo, file))
    .sort();
  assert.deepEqual(touching, ['functions/lib/assignmentKeyShadow.js', 'functions/shared/assignmentKeySplit.mjs']);
});
