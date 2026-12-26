// COMBINING TWO ACCOUNTS THAT BELONG TO ONE STUDENT (combineStudentAccounts).
//
// The production case, twice on 2026-12-02: a student signs into one account
// every day (KEEP: 12-14 graded assignments, but its stored district ID is a
// typo with one extra digit), and has a second, barely used account (RETIRE:
// 2-3 September assignments) whose ACCOUNT ID is the real district number.
// setStudentSisId refused the right number to KEEP, because RETIRE answered to
// it, and TEAMS and Grade Export dropped both students.
//
// Proven here, on the pure parts (functions/shared/studentAccountMerge.mjs and
// the holder rules in studentDistrictId.mjs):
//   * a record marked as combined into another account holds no number: the
//     duplicate rule, the TEAMS roster index, TEAMS attendance, Grade Export's
//     shared-ID check and outside-file matching all skip it;
//   * an assignment is one unit: only RETIRE's -> all of it is copied; both ->
//     KEEP's stays unless RETIRE's grade is strictly higher (as RETIRE shows
//     it AND as it would grade in KEEP's account), and then RETIRE's whole
//     bundle replaces KEEP's, never a mix of the two;
//   * the snapshot holds everything on KEEP that was overwritten or deleted,
//     survives the trip through text with its types, and splits into parts;
//   * every grades map and subcollection the platform has is classified, so a
//     new one cannot be silently left out of a merge.
// The callable itself, against a real Firestore, is
// tests/integration/studentAccountMerge/combineStudentAccounts.test.mjs.
//
// Every name and number here is invented.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import * as merge from '../../functions/shared/studentAccountMerge.mjs';
import {
  DISTRICT_ID_CONFLICT,
  districtIdHoldingRecords,
  districtIdMatchKeys,
  findDistrictStudentIdConflict,
  isMergedStudentRecord,
} from '../../functions/shared/studentDistrictId.mjs';
import { teamsRosterIndex } from '../../functions/shared/teamsSyncServer.mjs';
import { districtIdRosterIndex } from '../../functions/shared/teamsAttendance.mjs';
import { authoritativeSisStudentId, sharedSisStudentIds } from '../../src/platform/gradeTransfer/gradeTransferModel.js';
import { SERVER_ONLY_GRADE_FIELDS, SERVER_OWNED_GRADE_FIELDS, STUDENT_CLIENT_OWNED_GRADE_FIELDS } from '../../functions/shared/gradeDocumentAuthority.mjs';
import { functionsDeclaration } from './helpers/functionsBackendSource.mjs';
import { buildTeacherRosterSummaryRow, resolveStudentIdentity } from '../../functions/shared/studentIdentity.mjs';

const KEEP = 'jordan.example';
const RETIRE = '118122';
const TYPO = '1181222';
const DISTRICT = '118122';
const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

// ---------------------------------------------------------------------------
// The holder rules.
// ---------------------------------------------------------------------------

test('a record combined into another account is marked, and only a mark counts', () => {
  assert.equal(isMergedStudentRecord({ mergedInto: KEEP }), true);
  assert.equal(isMergedStudentRecord({ mergedInto: '  ' }), false);
  assert.equal(isMergedStudentRecord({ mergedInto: null }), false);
  assert.equal(isMergedStudentRecord({}), false);
  assert.equal(isMergedStudentRecord(null), false);
  assert.deepEqual(
    districtIdHoldingRecords([{ id: 'a' }, { id: 'b', mergedInto: KEEP }, null, 'c']).map((entry) => entry.id),
    ['a'],
  );
});

test('the duplicate rule: a combined record holds neither its stored district ID nor its account ID', () => {
  const asDistrictHolder = findDistrictStudentIdConflict({
    studentId: KEEP, districtId: DISTRICT, districtIdHolders: [{ id: RETIRE, mergedInto: KEEP }],
  });
  assert.equal(asDistrictHolder, null, 'a combined record storing the number does not block it');
  const asAccountHolder = findDistrictStudentIdConflict({
    studentId: KEEP, districtId: DISTRICT, accountIdHolders: [{ id: RETIRE, mergedInto: KEEP }],
  });
  assert.equal(asAccountHolder, null, 'a combined record whose account ID is the number does not block it');

  // Anyone else still does, as a record or as a bare id from an older caller.
  assert.equal(findDistrictStudentIdConflict({ studentId: KEEP, districtId: DISTRICT, accountIdHolders: [{ id: RETIRE }] }).kind, DISTRICT_ID_CONFLICT.ACCOUNT_ID_IN_USE);
  assert.equal(findDistrictStudentIdConflict({ studentId: KEEP, districtId: DISTRICT, accountIdHolders: [RETIRE] }).otherStudentId, RETIRE);
  const behind = findDistrictStudentIdConflict({
    studentId: KEEP, districtId: DISTRICT, districtIdHolders: [{ id: RETIRE, mergedInto: KEEP }, { id: 'someone.else' }],
  });
  assert.equal(behind.kind, DISTRICT_ID_CONFLICT.DISTRICT_ID_IN_USE);
  assert.equal(behind.otherStudentId, 'someone.else', 'a combined holder never hides a real one behind it');
  assert.equal(findDistrictStudentIdConflict({ studentId: KEEP, districtId: DISTRICT, districtIdHolders: [{ id: KEEP }] }), null, 'a student never conflicts with itself');
});

test('TEAMS grades and attendance: a combined record neither blocks the number nor gets a row of its own', () => {
  const keep = { id: KEEP, sisStudentId: DISTRICT };
  const retired = { id: RETIRE, sisStudentId: DISTRICT, mergedInto: KEEP };
  const classmate = { id: 'u-ben', sisStudentId: '1500102' };

  const before = teamsRosterIndex([keep, { id: RETIRE, sisStudentId: DISTRICT }, classmate]);
  assert.deepEqual([...before.keys()], ['u-ben'], 'two live records under one number: both held back, as before');
  const after = teamsRosterIndex([keep, retired, classmate]);
  assert.deepEqual([...after.entries()], [[KEEP, DISTRICT], ['u-ben', '1500102']]);
  assert.deepEqual([...teamsRosterIndex([keep, classmate], { sharedWith: [retired] }).keys()], [KEEP, 'u-ben'], 'a combined record elsewhere on the teacher\'s roster blocks nothing');

  const attendance = districtIdRosterIndex([keep, retired, classmate]);
  assert.deepEqual([...attendance.entries()], [[DISTRICT, KEEP], ['1500102', 'u-ben']]);
  assert.deepEqual([...districtIdRosterIndex([keep, classmate], { sharedWith: [{ id: RETIRE, sisStudentId: DISTRICT }] }).keys()], ['1500102'], 'a live second holder still blocks');
});

test('Grade Export: a combined record exports under no number and makes no number shared', () => {
  const keep = { id: KEEP, sisStudentId: DISTRICT };
  const retired = { id: RETIRE, mergedInto: KEEP };
  assert.equal(authoritativeSisStudentId(retired), '', 'its all-digit account ID is not a district ID any more');
  assert.equal(authoritativeSisStudentId({ id: RETIRE }), RETIRE, 'a live legacy record still exports under its account ID');
  assert.deepEqual([...sharedSisStudentIds([keep, retired])], []);
  assert.deepEqual([...sharedSisStudentIds([keep, { id: RETIRE }])], [DISTRICT], 'two live records under one number are still held back');
});

test('outside files (case review, Classroom roster) are never matched to a combined record', () => {
  assert.deepEqual(districtIdMatchKeys({ id: RETIRE, sisStudentId: DISTRICT, mergedInto: KEEP }), []);
  assert.deepEqual(districtIdMatchKeys({ id: RETIRE }), [RETIRE]);
});

// ---------------------------------------------------------------------------
// The plan.
// ---------------------------------------------------------------------------

const record = (status, extra = {}) => ({ status, totalAttempts: 1, variantIndex: 0, partialCredit: status === 'correct' ? 100 : 0, ...extra });
const evidence = (studentId, assignmentId, id) => ({ id, data: { studentId, source: { assignmentId }, authorizedTeacherEmails: ['old.teacher@example.test'], originTeacherEmail: 'old.teacher@example.test', classId: 'class-old' } });

const keepAccount = (overrides = {}) => ({
  id: KEEP,
  data: {
    sisStudentId: TYPO,
    classId: 'class-p6',
    status: 'active',
    profile: { accommodations: ['extended-time'], workloadCorrections: { shared: { eventId: 'keep-event' } } },
    gradesByAssignment: {
      shared: { 0: record('attempted'), 1: record('attempted') },
      daily: { 0: record('correct') },
    },
    classworkGradesByAssignment: { shared: { score: 40 }, daily: { score: 100 } },
    assignmentActivity: { shared: { totalTimeSeconds: 900 }, daily: { totalTimeSeconds: 60 } },
    teacherGradeOverridesByAssignment: { shared: { 0: { active: true, score: 50, totalAttempts: 1, variantIndex: 0 } } },
    classroomSyncStatusByAssignment: { shared: { grade: 40, state: 'synced' } },
    ...overrides,
  },
  docs: {
    responseDetail: [{ id: 'shared', data: { studentId: KEEP, assignmentId: 'shared', questions: { 0: { detailRef: 'k0' } } } }],
    evidenceEvents: [evidence(KEEP, 'shared', 'ev-keep-1')],
    engagementMinutes: [{ id: 'shared__20300', data: { studentId: KEEP, assignmentId: 'shared', utcDay: 20300, minutes: [1, 2] } }],
  },
});

const retireAccount = (overrides = {}) => ({
  id: RETIRE,
  data: {
    sisStudentId: RETIRE,
    classId: 'class-p6',
    status: 'active',
    profile: { accommodations: [] },
    gradesByAssignment: {
      shared: { 0: record('correct', { detailRef: 'r0' }), 1: record('correct') },
      september: { 0: record('correct'), 1: record('attempted') },
    },
    dolGradesByAssignment: { september: { '2026-09-10': { score: 80 } } },
    assignmentActivity: { shared: { totalTimeSeconds: 300 }, september: { totalTimeSeconds: 1200 } },
    classroomSyncStatusByAssignment: { september: { grade: 50, state: 'synced' } },
    ...overrides,
  },
  docs: {
    responseDetail: [
      { id: 'shared', data: { studentId: RETIRE, assignmentId: 'shared', questions: { 0: { detailRef: 'r0' } } } },
    ],
    evidenceEvents: [evidence(RETIRE, 'shared', 'ev-retire-1'), evidence(RETIRE, 'september', 'ev-retire-2'), { id: 'ev-path', data: { studentId: RETIRE, source: { kind: 'path' } } }],
    heldEvidenceEvents: [evidence(RETIRE, 'september', 'ev-retire-held')],
    engagementMinutes: [{ id: 'september__20340', data: { studentId: RETIRE, assignmentId: 'september', utcDay: 20340, minutes: [5] } }],
  },
});

const ASSIGNMENTS = {
  shared: { id: 'shared', title: 'Lesson 4: Slope' },
  september: { id: 'september', title: 'Lesson 1: Variables' },
};

const plan = ({ keep = keepAccount(), retire = retireAccount(), grades, assignments = ASSIGNMENTS, holders, ...rest } = {}) => merge.planStudentAccountMerge({
  keep,
  retire,
  districtId: DISTRICT,
  grades: grades ?? { shared: { keep: 60, retire: 95, moved: 95 }, september: { keep: null, retire: 75, moved: 75 } },
  assignments,
  holders: holders ?? { accountIdHolders: [{ id: RETIRE, sisStudentId: RETIRE }], districtIdHolders: [{ id: RETIRE, sisStudentId: RETIRE }] },
  reauthorize: (data) => ({ classId: 'class-p6', authorizedTeacherEmails: [data.originTeacherEmail, 'teacher.p6@example.test'] }),
  ...rest,
});

const rowFor = (result, assignmentId) => result.assignments.find((row) => row.assignmentId === assignmentId);
const rootWrite = (result, ...path) => result.writes.keepRoot.find((write) => write.path.join('/') === path.join('/'));
const docWrite = (result, collection, id) => result.writes.keepDocs.find((write) => write.collection === collection && write.id === id);

test('an assignment only the retired account has: all of its work is copied, renamed to the kept account', () => {
  const result = plan();
  assert.equal(result.ok, true, result.blocking.join('\n'));
  const row = rowFor(result, 'september');
  assert.equal(row.holders, 'retire-only');
  assert.equal(row.winner, 'retire');
  assert.equal(row.copied, true);
  assert.match(row.reason, /Only 118122 has work on this assignment/);

  const retire = retireAccount();
  assert.deepEqual(rootWrite(result, 'gradesByAssignment', 'september').value, retire.data.gradesByAssignment.september);
  assert.deepEqual(rootWrite(result, 'dolGradesByAssignment', 'september').value, retire.data.dolGradesByAssignment.september);
  assert.deepEqual(rootWrite(result, 'assignmentActivity', 'september').value, retire.data.assignmentActivity.september);
  assert.equal(rootWrite(result, 'classroomSyncStatusByAssignment', 'september'), undefined, 'what RETIRE\'s Classroom entry received is not KEEP\'s');

  const copiedEvidence = docWrite(result, 'evidenceEvents', 'ev-retire-2');
  assert.equal(copiedEvidence.data.studentId, KEEP, 'a copy names the kept account');
  assert.deepEqual(copiedEvidence.data.source, { assignmentId: 'september' });
  assert.deepEqual(copiedEvidence.data.authorizedTeacherEmails, ['old.teacher@example.test', 'teacher.p6@example.test'], 'and the kept account\'s teacher can read it');
  // A Quiz answer still waiting for its release waits on the kept account too.
  const copiedHeld = docWrite(result, 'heldEvidenceEvents', 'ev-retire-held').data;
  assert.equal(copiedHeld.studentId, KEEP);
  assert.deepEqual(copiedHeld.source, { assignmentId: 'september' });
  assert.deepEqual(copiedHeld.authorizedTeacherEmails, copiedEvidence.data.authorizedTeacherEmails);
  assert.equal(docWrite(result, 'evidenceEvents', 'ev-retire-held'), undefined);
  assert.equal(docWrite(result, 'engagementMinutes', 'september__20340').data.studentId, KEEP);
  assert.equal(docWrite(result, 'evidenceEvents', 'ev-path'), undefined, 'My Math Path evidence belongs to no assignment and stays');

  // Nothing existed on KEEP for it, and the snapshot says so.
  assert.ok(result.before.keepRoot.some((entry) => entry.path.join('/') === 'gradesByAssignment/september' && entry.absent === true));
  assert.ok(result.before.keepDocs.some((entry) => entry.collection === 'evidenceEvents' && entry.id === 'ev-retire-2' && entry.absent === true));
});

test('an assignment both have: a strictly higher retired grade replaces the kept work as one unit, never mixed', () => {
  const result = plan();
  const row = rowFor(result, 'shared');
  assert.equal(row.holders, 'both');
  assert.equal(row.winner, 'retire');
  assert.match(row.reason, /grade \(95\) is higher than jordan\.example's \(60\)/);

  const keep = keepAccount();
  const retire = retireAccount();
  // Every work map now holds exactly RETIRE's entry, or none where RETIRE has none.
  for (const name of merge.ASSIGNMENT_WORK_MAPS) {
    assert.deepEqual(result.keepAfter[name]?.shared, retire.data[name]?.shared, `${name}.shared is RETIRE's, whole`);
  }
  assert.equal(rootWrite(result, 'classworkGradesByAssignment', 'shared').delete, true, 'KEEP\'s classwork projection is not left beside RETIRE\'s records');
  assert.equal(rootWrite(result, 'teacherGradeOverridesByAssignment', 'shared').delete, true, 'a correction of KEEP\'s attempt never applies to RETIRE\'s');
  assert.equal(rootWrite(result, 'profile', 'workloadCorrections', 'shared').delete, true);
  assert.deepEqual(result.keepAfter.profile.accommodations, ['extended-time'], 'the rest of KEEP\'s support profile is untouched');
  assert.deepEqual(result.keepAfter.gradesByAssignment.daily, keep.data.gradesByAssignment.daily, 'an assignment only KEEP has is untouched');
  assert.deepEqual(result.keepAfter.classroomSyncStatusByAssignment, keep.data.classroomSyncStatusByAssignment, 'KEEP\'s Classroom receipts stay, so the triggers send the new grade');

  // Documents: KEEP's for this assignment go, RETIRE's arrive; detail travels with its summary.
  assert.equal(docWrite(result, 'evidenceEvents', 'ev-keep-1').delete, true);
  assert.equal(docWrite(result, 'engagementMinutes', 'shared__20300').delete, true);
  const detail = docWrite(result, 'responseDetail', 'shared');
  assert.equal(detail.delete, undefined);
  assert.equal(detail.data.studentId, KEEP);
  assert.equal(detail.data.questions[0].detailRef, result.keepAfter.gradesByAssignment.shared[0].detailRef, 'summary and detail still join');

  // The snapshot holds what KEEP had.
  const before = (path) => result.before.keepRoot.find((entry) => entry.path.join('/') === path);
  assert.deepEqual(before('gradesByAssignment/shared').value, keep.data.gradesByAssignment.shared);
  assert.deepEqual(before('teacherGradeOverridesByAssignment/shared').value, keep.data.teacherGradeOverridesByAssignment.shared);
  assert.deepEqual(before('profile/workloadCorrections/shared').value, { eventId: 'keep-event' });
  assert.deepEqual(result.before.keepDocs.find((entry) => entry.id === 'ev-keep-1').data, keep.docs.evidenceEvents[0].data);
  assert.deepEqual(result.before.keepDocs.find((entry) => entry.collection === 'responseDetail').data, keep.docs.responseDetail[0].data);
});

test('an assignment both have: the kept work stays unless the retired grade is strictly higher, both ways it is read', () => {
  const kept = (grades, why) => {
    const result = plan({ grades: { shared: grades, september: { retire: 75, moved: 75 } } });
    const row = rowFor(result, 'shared');
    assert.equal(row.winner, 'keep', why);
    assert.equal(row.copied, false, why);
    assert.equal(result.writes.keepRoot.some((write) => write.path[1] === 'shared'), false, `${why}: nothing of KEEP's is touched`);
    assert.equal(result.writes.keepDocs.some((write) => write.id === 'ev-keep-1' || write.id === 'ev-retire-1'), false, why);
    return row;
  };
  kept({ keep: 80, retire: 80, moved: 80 }, 'a tie keeps KEEP\'s');
  kept({ keep: 80, retire: 80, moved: 85 }, 'a tie as RETIRE\'s account shows it keeps KEEP\'s, whatever it would grade in KEEP\'s');
  kept({ keep: 80, retire: 85, moved: 80 }, 'a tie once in KEEP\'s account keeps KEEP\'s');
  kept({ keep: 90, retire: 70, moved: 70 }, 'a lower grade keeps KEEP\'s');
  const wouldDrop = kept({ keep: 80, retire: 85, moved: 78 }, 'higher in RETIRE\'s account but lower once in KEEP\'s (a Practice Pass that does not travel)');
  assert.match(wouldDrop.reason, /would grade 78 in jordan\.example's account/);
  kept({ keep: 80, retire: null, moved: null }, 'no grade never beats a grade');
  kept({ keep: null, retire: null, moved: null }, 'no grade against no grade keeps KEEP\'s');

  const fromNothing = rowFor(plan({ grades: { shared: { keep: null, retire: 0, moved: 0 }, september: { retire: 75, moved: 75 } } }), 'shared');
  assert.equal(fromNothing.winner, 'retire', 'a grade, even 0, beats no grade');
  const different = rowFor(plan({ grades: { shared: { keep: 60, retire: 95, moved: 90 }, september: { retire: 75, moved: 75 } } }), 'shared');
  assert.equal(different.winner, 'retire');
  assert.match(different.note, /grades 90/, 'the dry run says when the grade differs once copied');
});

test('a secure Test Cycle is never copied, and the plan says so', () => {
  const retire = retireAccount({ testCycleGrades: { unit2: { recordedGrade: 88 } }, gradesByAssignment: { unit2: { 0: record('correct') } } });
  const result = plan({ retire, grades: {}, assignments: { unit2: { id: 'unit2', title: 'Unit 2 Test', assessmentPolicy: { mode: 'testCycle' } } } });
  const row = rowFor(result, 'unit2');
  assert.equal(row.copied, false);
  assert.match(row.reason, /secure Test Cycle/);
  assert.equal(result.writes.keepRoot.some((write) => write.path[1] === 'unit2'), false);
  assert.ok(result.warnings.some((warning) => /Unit 2 Test/.test(warning)));
});

test('the district number: the retired account may hold it, a combined third record may, nobody else may', () => {
  assert.equal(plan().ok, true, 'RETIRE holding the number as its account ID and stored ID is the usual case');
  assert.equal(plan().warnings.some((warning) => /neither/.test(warning)), false);
  const elsewhere = merge.planStudentAccountMerge({ keep: keepAccount(), retire: retireAccount(), districtId: '5550001', grades: {}, assignments: ASSIGNMENTS });
  assert.equal(elsewhere.ok, true, 'a number nobody holds is allowed');
  assert.match(elsewhere.warnings.join(' '), /5550001 is neither 118122's account ID nor its stored district ID/, 'but the dry run says it is not the retired account\'s');
  const third = plan({ holders: { accountIdHolders: [{ id: RETIRE }], districtIdHolders: [{ id: 'old.copy', mergedInto: 'someone' }] } });
  assert.equal(third.ok, true, third.blocking.join('\n'));
  const other = plan({ holders: { accountIdHolders: [{ id: RETIRE }], districtIdHolders: [{ id: 'another.student', sisStudentId: DISTRICT }] } });
  assert.equal(other.ok, false);
  assert.match(other.blocking.join(' '), /held by another MathMaster student \(another\.student\)/);
});

test('the plan refuses what cannot be a merge, and says why', () => {
  const reasons = (args) => plan(args).blocking.join(' ');
  assert.match(reasons({ keep: { ...keepAccount(), id: RETIRE } }), /same account/);
  assert.match(reasons({ keep: { ...keepAccount(), data: { ...keepAccount().data, mergedInto: 'x' } } }), /was itself combined into x/);
  assert.match(reasons({ retire: { ...retireAccount(), data: { ...retireAccount().data, mergedInto: 'x' } } }), /already combined into x/);
  assert.match(reasons({ keep: { ...keepAccount(), data: { ...keepAccount().data, status: 'disabled' } } }), /is deactivated/);

  // A copy would land on a document KEEP uses for another assignment.
  const keep = keepAccount();
  keep.docs.evidenceEvents.push(evidence(KEEP, 'daily', 'ev-retire-2'));
  assert.match(reasons({ keep }), /already has evidenceEvents\/ev-retire-2 for another assignment \(daily\)/);
});

test('the kept grades record must stay well under Firestore\'s 1 MiB limit', () => {
  const at = (bytes) => plan({ measure: () => bytes });
  assert.equal(at(500_000).ok, true);
  assert.equal(at(500_000).warnings.some((warning) => /1 MiB/.test(warning)), false);
  assert.match(at(800_000).warnings.join(' '), /76% of Firestore's 1 MiB/);
  assert.equal(at(800_000).ok, true);
  assert.equal(at(950_000).ok, false);
  assert.match(at(950_000).blocking.join(' '), /91% of Firestore's 1 MiB limit/);
  let measured = null;
  plan({ measure: (path, data) => { measured = { path, data }; return 1; } });
  assert.equal(measured.path, `grades/${KEEP}`);
  assert.ok(measured.data.gradesByAssignment.september, 'it measures the record as it will be after the merge');
});

test('the plan the administrator reviews is the plan that runs: its key moves with every decision, and only then', () => {
  const key = plan().decisionKey;
  assert.equal(plan().decisionKey, key, 'the same accounts plan the same');
  assert.notEqual(plan({ grades: { shared: { keep: 61, retire: 95, moved: 95 }, september: { retire: 75, moved: 75 } } }).decisionKey, key, 'a grade moved');
  const retire = retireAccount();
  retire.docs.evidenceEvents.push(evidence(RETIRE, 'september', 'ev-retire-3'));
  assert.notEqual(plan({ retire }).decisionKey, key, 'a record appeared');
  const keep = keepAccount();
  keep.data.gradesByAssignment.daily[1] = record('correct');
  assert.equal(plan({ keep }).decisionKey, key, 'work on an assignment the merge does not touch changes nothing');
});

// ---------------------------------------------------------------------------
// The snapshot.
// ---------------------------------------------------------------------------

class FakeTimestamp {
  constructor(seconds, nanoseconds) { this.seconds = seconds; this.nanoseconds = nanoseconds; }

  toDate() { return new Date(this.seconds * 1000); }
}
class FakeGeoPoint {
  constructor(latitude, longitude) { this.latitude = latitude; this.longitude = longitude; }

  isEqual(other) { return other.latitude === this.latitude && other.longitude === this.longitude; }
}

test('the snapshot text keeps Firestore\'s types and never confuses data with a type tag', () => {
  const value = {
    at: new FakeTimestamp(1_790_000_000, 123_000_000),
    when: new Date('2026-09-10T15:00:00.250Z'),
    bytes: Uint8Array.from([0, 1, 2, 250, 255]),
    where: new FakeGeoPoint(32.6, -96.8),
    ref: { path: 'grades/x', collection: () => null },
    list: [1, 'two', null, { nested: new FakeTimestamp(1, 2) }],
    tricky: { __mmType: 'timestamp', seconds: 'not one' },
    nan: Number.NaN,
    skipped: undefined,
  };
  const types = { Timestamp: FakeTimestamp, GeoPoint: FakeGeoPoint, reference: (path) => ({ path }), bytes: (array) => array };
  const back = merge.decodeSnapshotValue(JSON.parse(JSON.stringify(merge.encodeSnapshotValue(value))), types);
  assert.ok(back.at instanceof FakeTimestamp);
  assert.deepEqual([back.at.seconds, back.at.nanoseconds], [1_790_000_000, 123_000_000]);
  assert.deepEqual([back.when.seconds, back.when.nanoseconds], [Date.parse('2026-09-10T15:00:00Z') / 1000, 250_000_000]);
  assert.deepEqual([...back.bytes], [0, 1, 2, 250, 255]);
  assert.ok(back.where instanceof FakeGeoPoint);
  assert.deepEqual(back.ref, { path: 'grades/x' });
  assert.ok(back.list[3].nested instanceof FakeTimestamp);
  assert.deepEqual(back.tricky, { __mmType: 'timestamp', seconds: 'not one' }, 'a real object with the tag key comes back as the object');
  assert.ok(Number.isNaN(back.nan));
  assert.equal(Object.hasOwn(back, 'skipped'), false);
});

test('the snapshot splits into parts under the size limit and joins back whole', () => {
  const text = `${'a'.repeat(10)}é€😀${'b'.repeat(7)}`;
  const chunks = merge.chunkText(text, 8);
  assert.equal(chunks.join(''), text);
  chunks.forEach((chunk) => assert.ok(Buffer.byteLength(chunk, 'utf8') <= 8, `${chunk} is at most 8 bytes`));
  assert.ok(chunks.some((chunk) => chunk.includes('😀')), 'a character is never cut in two');
  assert.deepEqual(merge.chunkText(''), ['']);

  const result = plan();
  const keepBefore = merge.fieldsBefore(keepAccount().data, merge.KEEP_FIELDS_CHANGED);
  assert.deepEqual(keepBefore, { sisStudentId: { value: TYPO }, sisStudentIdVerifiedAt: { absent: true }, sisStudentIdVerifiedBy: { absent: true } }, 'a field that was not there is marked absent, not null');
  const payload = merge.mergeSnapshotPayload({ plan: result, keepBefore, retireBefore: merge.fieldsBefore(retireAccount().data, merge.RETIRE_FIELDS_CHANGED) });
  const parts = merge.snapshotParts(payload, 300);
  assert.ok(parts.length > 1);
  parts.forEach((part) => assert.ok(Buffer.byteLength(part, 'utf8') <= 300));
  const back = merge.snapshotFromParts(parts);
  assert.equal(back.keepId, KEEP);
  assert.deepEqual(back.keepFieldsBefore.sisStudentId, { value: TYPO });
  assert.deepEqual(back.retireFieldsBefore.classId, { value: 'class-p6' });
  assert.deepEqual(back.retireFieldsBefore.deactivatedAt, { absent: true });
  assert.deepEqual(back.retireFieldsBefore.classJoinedAt, { absent: true });
  // A join time the retired account had is kept, so the way back can set it again (UNDO_STEPS' last step).
  const joinedAt = { seconds: 1797000000, nanoseconds: 0 };
  assert.deepEqual(merge.fieldsBefore({ ...retireAccount().data, classJoinedAt: joinedAt }, merge.RETIRE_FIELDS_CHANGED).classJoinedAt, { value: joinedAt });
  // The steps are stored with every merge: the time is put back AFTER setStudentClass, which writes a new one.
  const putBackInClass = merge.UNDO_STEPS.findIndex((step) => step.includes('setStudentClass (this gives its teacher back'));
  const putBackTime = merge.UNDO_STEPS.findIndex((step) => /classJoinedAt back from retireFieldsBefore, or delete it/.test(step));
  assert.ok(putBackInClass >= 0 && putBackTime > putBackInClass);
  // So is when sign-in was off (Q475), which turning sign-in back on writes in the step before.
  assert.deepEqual(back.retireFieldsBefore.signInOff, { absent: true });
  const away = [{ from: joinedAt, to: joinedAt }];
  assert.deepEqual(merge.fieldsBefore({ ...retireAccount().data, signInOff: away }, merge.RETIRE_FIELDS_CHANGED).signInOff, { value: away });
  assert.ok(merge.UNDO_STEPS.findIndex((step) => step.includes('Do the same with its signInOff')) > merge.UNDO_STEPS.findIndex((step) => step.includes('with setStudentAccountStatus')));
  assert.deepEqual(back.keepRootBefore, JSON.parse(JSON.stringify(result.before.keepRoot)));
  assert.deepEqual(back.keepDocsBefore, JSON.parse(JSON.stringify(result.before.keepDocs)));
  assert.ok(merge.SNAPSHOT_PART_MAX_BYTES < 1_048_576 * 0.8, 'a part stays far below Firestore\'s 1 MiB');
});

// ---------------------------------------------------------------------------
// Nothing the platform keeps per assignment is left unclassified.
// ---------------------------------------------------------------------------

test('every map on grades/{id} that grows with assignments is either copied with its assignment, or deliberately stays', () => {
  const classified = new Set([...merge.ASSIGNMENT_WORK_MAPS, ...merge.ASSIGNMENT_DELIVERY_MAPS, merge.TEST_CYCLE_MAP]);
  const indexes = JSON.parse(read('firestore.indexes.json'));
  const exempted = (indexes.fieldOverrides || []).filter((entry) => entry.collectionGroup === 'grades').map((entry) => entry.fieldPath);
  assert.ok(exempted.length >= 11);
  for (const name of exempted) assert.ok(classified.has(name), `grades.${name} is not classified in studentAccountMerge.mjs`);
  for (const name of [...SERVER_OWNED_GRADE_FIELDS, ...SERVER_ONLY_GRADE_FIELDS, ...STUDENT_CLIENT_OWNED_GRADE_FIELDS]) {
    assert.ok(classified.has(name), `grades.${name} (gradeDocumentAuthority.mjs) is not classified in studentAccountMerge.mjs`);
  }
  // No map is both.
  merge.ASSIGNMENT_WORK_MAPS.forEach((name) => assert.ok(!merge.ASSIGNMENT_DELIVERY_MAPS.includes(name)));
});

// The teacher's notes about how an attempt went may be named by no server code
// at all (attemptSignalsNeverGrade.test.mjs): they stay with the retired
// account, and the merge module does not name them.
const NEVER_NAMED_BY_THE_SERVER = new Set(['attemptSignals']);

test('every subcollection of grades/{id} in firestore.rules is either copied with its assignment, or deliberately stays', () => {
  const rules = read('firestore.rules');
  const opening = 'match /grades/{studentId} {';
  const start = rules.indexOf(opening) + opening.length;
  const end = rules.indexOf('match /studentSupportEvents/{eventId}', start);
  const block = rules.slice(start, end);
  const subcollections = [...block.matchAll(/match \/(\w+)\/\{\w+\}/g)].map((match) => match[1]);
  assert.ok(subcollections.length >= 14, `found ${subcollections.join(', ')}`);
  const copied = new Set(merge.ASSIGNMENT_WORK_SUBCOLLECTIONS.map((sub) => sub.name));
  for (const name of NEVER_NAMED_BY_THE_SERVER) {
    assert.ok(subcollections.includes(name), `${name} is still a grades subcollection`);
    assert.ok(!copied.has(name) && !Object.hasOwn(merge.ACCOUNT_SUBCOLLECTIONS_THAT_STAY, name), `${name} is never copied, nor named`);
  }
  for (const name of subcollections.filter((entry) => !NEVER_NAMED_BY_THE_SERVER.has(entry))) {
    assert.ok(copied.has(name) || Object.hasOwn(merge.ACCOUNT_SUBCOLLECTIONS_THAT_STAY, name), `grades/{id}/${name} is not classified in studentAccountMerge.mjs`);
    assert.ok(!(copied.has(name) && Object.hasOwn(merge.ACCOUNT_SUBCOLLECTIONS_THAT_STAY, name)), `${name} is classified twice`);
  }
});

// ---------------------------------------------------------------------------
// The callable's gate and order (its behaviour is the emulator suite's).
// ---------------------------------------------------------------------------

test('only the root administrator may combine accounts, and a dry run is the default', () => {
  const source = functionsDeclaration('combineStudentAccounts');
  assert.match(source, /^exports\.combineStudentAccounts = onCall\(\{[^}]*\}, async \(request\) => \{\n {2}const actor = await requireRootAdmin\(request\);/);
  assert.match(source, /const dryRun = request\.data\?\.dryRun !== false;/);
  assert.match(source, /if \(planDigest !== expectedDigest\) \{\n\s+throw new HttpsError\(/, 'a real run refuses a plan that is not the one reviewed');
});

// ---------------------------------------------------------------------------
// The name: carried to the kept account only when it has none.
//
// Seen live on 2026-12-03: both kept accounts had no name stored anywhere, the
// retired ones had the student's name only as a Google name, and after
// combining, teacher screens showed "Name unavailable".
// ---------------------------------------------------------------------------

// What a teacher screen shows for the kept account once the plan is written:
// the roster projection every teacher screen joins names from.
const shownOnTeacherScreens = (result, keepData) => buildTeacherRosterSummaryRow(KEEP, { ...keepData, sisStudentId: DISTRICT, ...(result.carriedName?.fields || {}) });

test('the kept account has no name and the retired one has only a Google name: the name is carried, in the fields teacher screens read', () => {
  const keep = keepAccount();
  const before = shownOnTeacherScreens({ carriedName: null }, keep.data);
  assert.deepEqual([before.nameMissing, before.displayName], [true, null], 'the bug: no name anywhere on the kept account');

  const result = plan({ keep, retire: retireAccount({ googleName: 'Jordan Example' }) });
  assert.equal(result.ok, true, result.blocking.join('\n'));
  assert.deepEqual(result.carriedName, {
    fromStudentId: RETIRE,
    source: 'googleName',
    displayName: 'Jordan Example',
    firstName: 'Jordan',
    lastName: 'Example',
    fields: { firstName: 'Jordan', lastName: 'Example', displayName: 'Jordan Example' },
  });
  // The fields setStudentName writes, and their stamp, are in the snapshot's list.
  assert.deepEqual(merge.keepFieldsChanged(result), [...merge.KEEP_FIELDS_CHANGED, 'firstName', 'lastName', 'displayName', 'nameUpdatedAt', 'nameUpdatedBy', 'identityBackfill']);
  assert.deepEqual(merge.fieldsBefore(keep.data, merge.keepFieldsChanged(result)).displayName, { absent: true }, 'undoing deletes the name again');

  const after = shownOnTeacherScreens(result, keep.data);
  assert.deepEqual([after.nameMissing, after.displayName, after.firstName, after.lastName, after.nameSource], [false, 'Jordan Example', 'Jordan', 'Example', 'structured']);
  assert.equal(resolveStudentIdentity({ ...keep.data, ...result.carriedName.fields, studentId: KEEP }).hasName, true);
});

test('a carried name keeps what the retired account really stores: first and last as stored, and no guessed split', () => {
  const structured = plan({ retire: retireAccount({ firstName: 'Mary Ann', lastName: 'Example', displayName: 'Example, Mary Ann' }) }).carriedName;
  assert.deepEqual(structured.fields, { firstName: 'Mary Ann', lastName: 'Example', displayName: 'Mary Ann Example' });
  assert.equal(structured.source, 'structured');

  // "Mary Ann Example" could split two ways: display name only, nothing guessed.
  const keep = keepAccount();
  const unsplit = plan({ keep, retire: retireAccount({ googleName: 'Mary Ann Example' }) });
  assert.deepEqual(unsplit.carriedName.fields, { displayName: 'Mary Ann Example' });
  assert.deepEqual([unsplit.carriedName.firstName, unsplit.carriedName.lastName], [null, null]);
  assert.deepEqual(merge.keepFieldsChanged(unsplit), [...merge.KEEP_FIELDS_CHANGED, 'displayName', 'nameUpdatedAt', 'nameUpdatedBy', 'identityBackfill']);
  const shown = shownOnTeacherScreens(unsplit, keep.data);
  assert.deepEqual([shown.nameMissing, shown.displayName], [false, 'Mary Ann Example']);

  // A profile name, and a lone stored first name, are still the student's name.
  assert.deepEqual(plan({ retire: retireAccount({ profile: { displayName: 'Jordan Example' } }) }).carriedName.source, 'profileName');
  assert.deepEqual(plan({ retire: retireAccount({ firstName: 'Jordan' }) }).carriedName.fields, { firstName: 'Jordan' });
});

test('both accounts have a name: the kept account\'s name stays, whatever field holds it', () => {
  const retire = () => retireAccount({ firstName: 'Jordan', lastName: 'Retired', displayName: 'Jordan Retired', googleName: 'Jordan Retired' });
  const keptNames = [
    { firstName: 'Jordan', lastName: 'Example', displayName: 'Jordan Example' },
    { displayName: 'Jordan Example' },
    { googleName: 'Jordan Example' },
    { name: 'Jordan Example' },
    { firstName: 'Jordan' },
  ];
  for (const name of keptNames) {
    const keep = keepAccount(name);
    const result = plan({ keep, retire: retire() });
    assert.equal(result.carriedName, null, `${JSON.stringify(name)} is a name on file`);
    assert.deepEqual(merge.keepFieldsChanged(result), [...merge.KEEP_FIELDS_CHANGED], 'no name field is written or snapshotted');
    assert.equal(result.decisionKey, plan({ keep, retire: retireAccount() }).decisionKey, 'and the plan is the one with no name involved');
  }
  // A profile name counts too (keepAccount's overrides replace profile whole).
  assert.equal(plan({ keep: keepAccount({ profile: { displayName: 'Jordan Example' } }), retire: retire() }).carriedName, null);
});

test('neither account has a name: nothing is carried, and an ID or a placeholder is never carried as one', () => {
  const none = plan();
  assert.equal(none.carriedName, null);
  assert.deepEqual(merge.keepFieldsChanged(none), [...merge.KEEP_FIELDS_CHANGED]);
  for (const notAName of [
    { displayName: RETIRE },
    { displayName: 'Name unavailable' },
    { googleName: 'jordan.second@students.example.test' },
    { displayName: `Student ${RETIRE}` },
    // The kept account's own ID, and the number it is being given.
    { displayName: KEEP },
    { displayName: `ID ${DISTRICT}` },
    { firstName: 42, lastName: null },
  ]) {
    assert.equal(plan({ retire: retireAccount(notAName) }).carriedName, null, `${JSON.stringify(notAName)} is not a name`);
  }
});

test('a carried name is part of the reviewed plan: the key moves when the name appears, changes, or stops being needed', () => {
  const without = plan().decisionKey;
  const carried = plan({ retire: retireAccount({ googleName: 'Jordan Example' }) }).decisionKey;
  assert.notEqual(carried, without, 'a plan that carries a name is not the plan that carries none');
  assert.notEqual(plan({ retire: retireAccount({ googleName: 'Jordan Sample' }) }).decisionKey, carried, 'the name changed since the dry run');
  assert.equal(
    plan({ keep: keepAccount({ displayName: 'Jordan Example' }), retire: retireAccount({ googleName: 'Jordan Example' }) }).decisionKey,
    without,
    'a teacher named the kept account since the dry run: nothing is carried, so a real run with the old digest is refused',
  );
});

test('the callable shows the carried name in the dry run, and writes, records and audits it in the merge\'s one transaction', () => {
  const source = functionsDeclaration('combineStudentAccounts');
  const dryRun = source.slice(source.indexOf('if (dryRun) {'), source.indexOf('const mergeRef ='));
  assert.match(dryRun, /nameCarried: nameCarriedSummary\(plan\),/, 'the dry run returns the name that will be carried');
  assert.doesNotMatch(dryRun, /transaction|\.set\(|\.update\(/, 'and writes nothing');
  const real = source.slice(source.indexOf('db.runTransaction('));
  assert.match(real, /merge\.fieldsBefore\(keepData, merge\.keepFieldsChanged\(plan\)\)/, 'the snapshot holds the name fields as they were');
  assert.match(real, /if \(plan\.carriedName\) \{\n\s+Object\.entries\(plan\.carriedName\.fields\)\.forEach\(\(\[name, value\]\) => keepUpdates\.push\(name, value\)\);\n\s+keepUpdates\.push\(\n\s+"nameUpdatedAt", FieldValue\.serverTimestamp\(\),\n\s+"nameUpdatedBy", actor\.email,\n\s+"identityBackfill", FieldValue\.delete\(\),\n\s+\);\n\s+\}\n\s+transaction\.update\(keepRef, \.\.\.keepUpdates\);/, 'name fields are written only when the plan carries a name, with setStudentName\'s stamp');
  assert.equal(real.match(/\bnameCarried,/g)?.length, 3, 'in the merge record, the audit entry and the result');
});
