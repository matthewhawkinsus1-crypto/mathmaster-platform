import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  assertFails, assertSucceeds, initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  FieldPath, deleteField, doc, getDoc, runTransaction, setDoc, updateDoc, writeBatch,
} from 'firebase/firestore';

import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { writeTrackerSplit, writeTrackerWhole } from '../../src/platform/grades/responseDetailStore.js';
import { saveSupportProfileRevision } from '../../src/platform/supportEvidence/supportEvidenceStore.js';

// A ROSTER ROW'S `district` IS THE SERVER'S, ON EVERY BROWSER UPDATE
// (the update half of docs/plans/2026-12-19-roster-district-rules-proposal.md;
// the lead's ruling, 2026-12-19).
//
// The server writes a student's roster row's district (grades/{studentId}:
// the creation stamps and the backfill). In the grades block of firestore.rules
// and of firestore.rules.district-draft, rosterDistrictUnchanged() keeps it on
// every browser update. Proven here, by the database, under today's rules and
// the draft with its switch absent, off and on:
//
//   - no browser update sets, changes or removes it: the teacher, the student,
//     a district administrator, the root administrator;
//   - the app's six writes to a roster row (audit three's list: the browser's
//     writes to the row itself, every one a partial update) still pass on a
//     stamped row, and leave its district where it was.
//
// THE CREATE IS NOT CHANGED, and the last test records it: a browser create
// carrying a district is allowed today (with the draft's switch on, only the
// caller's own). Whether a browser create may carry one is an open question
// for the owner (slice-patches/README.md, ROSTERDISTRICT).
//
// Synthetic identities only. Each case has its own projectId: node --test runs
// rules suites in parallel against the same emulator.

const TEACHER_A = 'teacher.a@example.test';
const ROOT = 'root.admin@example.test';
const HERE = 'district-here';
const ELSEWHERE = 'district-elsewhere';

const CASES = [
  { name: 'today\'s rules', file: 'firestore.rules', flag: undefined },
  { name: 'the draft, switch absent', file: 'firestore.rules.district-draft', flag: undefined },
  { name: 'the draft, switch off', file: 'firestore.rules.district-draft', flag: false },
  { name: 'the draft, switch on', file: 'firestore.rules.district-draft', flag: true },
];

const membership = { classId: 'class-a', classPeriod: 'Period 1', assignedTeacherEmail: TEACHER_A, status: 'active' };
// One question record stored whole (no detailRef): what the browser writes back.
const record = { status: 'attempted', attemptCount: 1, totalAttempts: 1, partialCredit: 50, bestPartialCredit: 50, variantIndex: 0 };
const stampedRow = () => ({
  ...membership, firstName: 'Ada', lastName: 'Testerling',
  gradesByAssignment: { a1: { 0: { ...record } } }, [DISTRICT_FIELD]: HERE,
});

// A roster row as a browser could create one: the isolation matrix's (tests/rules/helpers/districtIsolationSeeds.mjs).
const rosterCreate = () => ({
  status: 'active', classId: 'class-a', classPeriod: '1', assignedTeacherEmail: TEACHER_A,
  profile: { accommodations: [], modifications: [] }, gradesByAssignment: {}, assignmentActivity: {},
});

let projectCount = 0;
const withRules = async (rulesCase, run) => {
  projectCount += 1;
  const env = await initializeTestEnvironment({
    projectId: `mathmaster-roster-district-${projectCount}`,
    firestore: { rules: await readFile(new URL(`../../${rulesCase.file}`, import.meta.url), 'utf8'), host: '127.0.0.1', port: 8181 },
  });
  try {
    await env.clearFirestore();
    const seed = (path, data) => env.withSecurityRulesDisabled((context) => setDoc(doc(context.firestore(), path), data));
    const stored = async (path) => {
      let data;
      await env.withSecurityRulesDisabled(async (context) => { data = (await getDoc(doc(context.firestore(), path))).data(); });
      return data;
    };
    if (rulesCase.flag !== undefined) await seed('platformFlags/districtTenancy', { enforced: rulesCase.flag });
    await seed('classes/class-a', { name: 'Algebra 1', teacherOfRecord: TEACHER_A, status: 'active', [DISTRICT_FIELD]: HERE });
    // The root administrator's own class: in the draft with the switch on, a teacher's new row names only a class
    // they teach, in their district (rosterCreateClassIsCallersOwn), the root administrator's sign-in included.
    await seed('classes/class-root', { name: 'Geometry', teacherOfRecord: ROOT, status: 'active', [DISTRICT_FIELD]: HERE });
    await seed('grades/STUDENT_A', stampedRow());
    // With the switch on, a sign-in reaches its district by its claim; today none carries one.
    const claim = rulesCase.flag === true ? { [DISTRICT_FIELD]: HERE } : {};
    const as = {
      teacher: () => env.authenticatedContext('uid-ta', { role: 'teacher', email: TEACHER_A, ...claim }).firestore(),
      student: () => env.authenticatedContext('uid-sa', { role: 'student', studentId: 'STUDENT_A', ...claim }).firestore(),
      districtAdministrator: () => env.authenticatedContext('uid-da', { districtAdmin: true, email: 'district.admin@example.test', [DISTRICT_FIELD]: HERE }).firestore(),
      rootAdministrator: () => env.authenticatedContext('uid-root', { role: 'teacher', admin: true, rootAdmin: true, email: ROOT, ...claim }).firestore(),
    };
    await run({ as, seed, stored });
  } finally {
    await env.cleanup();
  }
};

for (const rulesCase of CASES) {
  test(`${rulesCase.name}: no browser update sets, changes or removes a roster row's district`, async () => {
    await withRules(rulesCase, async ({ as, seed, stored }) => {
      for (const [who, db] of Object.entries(as)) {
        for (const [how, write] of [
          ['merges another district', (ref) => setDoc(ref, { [DISTRICT_FIELD]: ELSEWHERE }, { merge: true })],
          ['updates it', (ref) => updateDoc(ref, { [DISTRICT_FIELD]: ELSEWHERE })],
          ['deletes it', (ref) => updateDoc(ref, { [DISTRICT_FIELD]: deleteField() })],
          ['sets it to null', (ref) => updateDoc(ref, { [DISTRICT_FIELD]: null })],
          ['rewrites the row without it', (ref) => { const { [DISTRICT_FIELD]: _dropped, ...rest } = stampedRow(); return setDoc(ref, rest); }],
        ]) {
          // eslint-disable-next-line no-await-in-loop
          await assertFails(write(doc(db(), 'grades/STUDENT_A')), `${who} ${how}`);
        }
      }
      assert.equal((await stored('grades/STUDENT_A'))[DISTRICT_FIELD], HERE);
      // Nor sets one on a row the server has not stamped yet.
      const { [DISTRICT_FIELD]: _none, ...unstamped } = stampedRow();
      await seed('grades/STUDENT_A', unstamped);
      for (const [who, db] of Object.entries(as)) {
        // eslint-disable-next-line no-await-in-loop
        await assertFails(setDoc(doc(db(), 'grades/STUDENT_A'), { [DISTRICT_FIELD]: HERE }, { merge: true }), `${who} sets one`);
      }
      assert.equal((await stored('grades/STUDENT_A'))[DISTRICT_FIELD], undefined);
    });
  });

  test(`${rulesCase.name}: the app's six writes to a roster row still pass on a stamped row, and leave its district`, async () => {
    await withRules(rulesCase, async ({ as, stored }) => {
      const tracker = { 0: { ...record, attemptCount: 2 } };
      // workspaceAssignmentActions.js (a live correction): the tracker whole, then the release signal, in one transaction.
      const teacherDb = as.teacher();
      await assertSucceeds(runTransaction(teacherDb, async (transaction) => {
        const studentRef = doc(teacherDb, 'grades/STUDENT_A');
        await transaction.get(studentRef);
        writeTrackerWhole({ db: teacherDb, writer: transaction, studentId: 'STUDENT_A', assignmentId: 'a1', tracker });
        transaction.update(studentRef, { classroomReleaseSignals: { a1: { reason: 'manual-retry', requestedAt: new Date().toISOString(), source: 'question-weight-change' } } });
      }));
      // workspaceAssignmentActions.js (a library content repair): one question reset, the derived summary removed.
      const repair = writeBatch(teacherDb);
      repair.update(doc(teacherDb, 'grades/STUDENT_A'), { 'gradesByAssignment.a1.0': { status: 'not_started', attemptCount: 0 }, 'classworkGradesByAssignment.a1': deleteField() });
      await assertSucceeds(repair.commit());
      // supportEvidenceStore.js: a support profile revision and its projection, in one batch.
      await assertSucceeds(saveSupportProfileRevision({
        db: teacherDb, student: { id: 'STUDENT_A', classId: 'class-a' }, teacherEmail: TEACHER_A, existingRevisions: [],
        input: { effectiveStart: '2026-12-01', sourceLabel: 'IEP — annual review' },
      }));
      // responseDetailStore.js writeTrackerSplit (App.jsx, a current-grader repair), on a batch.
      const split = writeBatch(teacherDb);
      writeTrackerSplit({ db: teacherDb, writer: split, studentId: 'STUDENT_A', assignmentId: 'a1', tracker, splitAll: false });
      await assertSucceeds(split.commit());
      // responseDetailStore.js writeTrackerWhole, on a batch.
      const whole = writeBatch(teacherDb);
      writeTrackerWhole({ db: teacherDb, writer: whole, studentId: 'STUDENT_A', assignmentId: 'a1', tracker });
      await assertSucceeds(whole.commit());
      // assignmentActivity.js: the student's engagement time.
      await assertSucceeds(updateDoc(doc(as.student(), 'grades/STUDENT_A'), new FieldPath('assignmentActivity', 'a1'), { totalTimeSeconds: 45 }));

      const row = await stored('grades/STUDENT_A');
      assert.equal(row[DISTRICT_FIELD], HERE);
      assert.equal(row.assignmentActivity.a1.totalTimeSeconds, 45);
      assert.equal(row.gradesByAssignment.a1[0].attemptCount, 2);
    });
  });

  test(`${rulesCase.name}: a browser create carrying a district is unchanged: ${rulesCase.flag === true ? 'the caller\'s own allowed, another refused' : 'allowed, whichever district'} (an open question, not built)`, async () => {
    await withRules(rulesCase, async ({ as, stored }) => {
      for (const who of ['teacher', 'rootAdministrator']) {
        for (const district of [HERE, ELSEWHERE]) {
          const path = `grades/NEW_BY_${who}_${district}`;
          const expect = rulesCase.flag === true && district !== HERE ? assertFails : assertSucceeds;
          const ownClass = who === 'rootAdministrator' ? { classId: 'class-root', assignedTeacherEmail: ROOT } : {};
          // eslint-disable-next-line no-await-in-loop
          await expect(setDoc(doc(as[who](), path), { ...rosterCreate(), ...ownClass, [DISTRICT_FIELD]: district }), `${who} creates with ${district}`);
          // eslint-disable-next-line no-await-in-loop
          if (expect === assertSucceeds) assert.equal((await stored(path))[DISTRICT_FIELD], district);
        }
      }
    });
  });
}
