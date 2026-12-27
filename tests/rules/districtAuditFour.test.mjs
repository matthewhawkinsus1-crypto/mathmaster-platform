import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, getDoc, serverTimestamp, setDoc, setLogLevel } from 'firebase/firestore';

import { REDUCED_WORKLOAD_SUPPORT_ID, WORKLOAD_STATUS } from '../../functions/shared/reducedWorkload.mjs';
import { buildStudentEvidenceEvent } from '../../functions/shared/supportEvidenceModel.mjs';
import { launchSupportRecords } from '../../src/platform/supportEvidence/studentSupportTelemetry.js';
import { DISTRICT_A, DISTRICT_B } from './helpers/districtIsolationMatrix.mjs';
import { emulatorAddress } from './helpers/districtIsolationRunner.mjs';

// WHAT AUDIT FOUR FOUND WITH THE DISTRICT SWITCH ON (2026-12-27), through the
// real Security Rules in the Firestore emulator:
//   - a student's own support records are accepted, as the app builds them:
//     the reduced-work ones and a translation on an older profile;
//   - a path history is made only by the district its student's roster row is
//     in, whatever the new record says, and the student's own is then saved;
//   - a district that is missing, null, blank or not text matches nothing.
//
// Synthetic identities only. Own projectId: rules suites run in parallel
// against one emulator.

const TEACHER_A = 'teacher.a@example.test';
const FLAG = 'platformFlags/districtTenancy';
const SWITCH = { absent: null, off: { enforced: false }, on: { enforced: true, sharedSettingsDistrict: DISTRICT_A } };

let env;
const server = (work) => env.withSecurityRulesDisabled((context) => work(context.firestore()));
const signIn = (uid, token) => env.authenticatedContext(uid, { email: `${uid}@example.test`, email_verified: true, ...token }).firestore();
const student = (studentId, district = DISTRICT_A) => signIn(`uid-${studentId}`, { role: 'student', studentId, district });
const administrator = (district) => signIn(`uid-admin-${district}`, { role: 'teacher', admin: true, districtAdmin: true, district });
const row = (profile, district = DISTRICT_A) => ({ classId: 'class-a', assignedTeacherEmail: TEACHER_A, status: 'active', district, profile });
const versioned = (more) => ({
  inclusionStatus: false, modifications: [], translationLanguage: null, ...more,
  supportPlan: { schemaVersion: 1, windows: [{ revisionId: 'r1', revision: 1, status: 'active', effectiveStart: '2026-08-17', effectiveEnd: null }], entitledIds: more.accommodations, updatedAt: '2026-09-01T12:00:00.000Z' },
});
const REDUCED = versioned({ accommodations: [REDUCED_WORKLOAD_SUPPORT_ID] });
const OLDER = { inclusionStatus: false, accommodations: [], modifications: [], translationLanguage: 'es' };

before(async () => {
  setLogLevel('silent');
  const { host, port } = emulatorAddress();
  env = await initializeTestEnvironment({ projectId: 'mathmaster-district-audit-four', firestore: { rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8'), host, port } });
});
after(async () => { await env?.cleanup(); });
beforeEach(async () => {
  await env.clearFirestore();
  await server(async (db) => {
    await setDoc(doc(db, FLAG), SWITCH.on);
    await setDoc(doc(db, 'grades/S_REDUCED'), row(REDUCED));
    await setDoc(doc(db, 'grades/S_OLDER'), row(OLDER));
    await setDoc(doc(db, 'classes/class-a'), { teacherOfRecord: TEACHER_A, district: DISTRICT_A });
  });
});
const setSwitch = (data) => server((db) => (data === null ? env.clearFirestore().then(() => setDoc(doc(db, 'grades/S_REDUCED'), row(REDUCED))).then(() => setDoc(doc(db, 'grades/S_OLDER'), row(OLDER))) : setDoc(doc(db, FLAG), data)));

/** What the app sends for a record it decided to make (src/App.jsx recordSupportEvidence). */
const sent = (studentId, record) => ({
  ...buildStudentEvidenceEvent({
    studentId, classId: 'class-a', assignmentId: 'asg-a', activityRole: 'classwork', assignedTeacherEmail: TEACHER_A,
    supportId: record.supportId, eventType: record.eventType, details: record.details ?? null, profileRevisionId: record.profileRevisionId ?? 'r1', questionIndex: record.questionIndex ?? null,
  }).payload,
  occurredAt: serverTimestamp(),
});
const summary = (variance, more = {}) => ({
  targetPercent: 50, originalCount: 40, assignedCount: 20, actualPercentTenths: 500, variance, contentFingerprint: 'abcdef0123456789', algorithmVersion: 2, revisionId: 'r1',
  omittedIndices: Array.from({ length: 20 }, (_, index) => index * 2 + 1), ...more,
});
const launched = (workload) => launchSupportRecords({
  profile: REDUCED, assignment: { id: 'asg-a' }, roles: ['classwork'], workload, largerTextOn: false, declutterOn: false, nowValue: Date.parse('2026-10-01T12:00:00Z'),
}).records.find((record) => record.supportId === REDUCED_WORKLOAD_SUPPORT_ID);

for (const [position, flag] of Object.entries(SWITCH)) {
  test(`switch ${position}: a student's reduced-work records are saved, as the app builds them`, async () => {
    await setSwitch(flag);
    const cases = {
      provided: { status: WORKLOAD_STATUS.APPLIED, workload: summary([]) },
      rounded: { status: WORKLOAD_STATUS.APPLIED, workload: summary(['rounding']) },
      'four reasons': { status: WORKLOAD_STATUS.APPLIED, workload: summary(['rounding', 'coverage', 'indivisible-group', 'answered-before-reduction']) },
      'too few items': { status: WORKLOAD_STATUS.NOT_APPLICABLE, workload: summary(['too-few-items'], { originalCount: 1, assignedCount: 1, actualPercentTenths: 1000, omittedIndices: [] }) },
      'not resolved': { failed: true },
    };
    for (const [what, workload] of Object.entries(cases)) {
      const record = launched(workload);
      if (what === 'not resolved' && !record) continue; // Decided by the plan's own parameters, not by the rules.
      assert.ok(record, `${what}: the app makes no record`);
      const id = `reduced-${what.replaceAll(' ', '-')}`;
      await assertSucceeds(setDoc(doc(student('S_REDUCED'), 'grades/S_REDUCED/supportEvidence', id), sent('S_REDUCED', record))).catch((error) => assert.fail(`${what}: ${error.message}`));
    }
    // The bounds hold as before.
    const good = sent('S_REDUCED', launched(cases.rounded));
    const refused = (id, details) => assertFails(setDoc(doc(student('S_REDUCED'), 'grades/S_REDUCED/supportEvidence', id), { ...good, details: { ...good.details, ...details } }));
    await refused('bad-percent', { targetPercent: 101 });
    await refused('bad-percent-text', { targetPercent: '50' });
    await refused('bad-reason', { variance: ['because'] });
    await refused('bad-reason-text', { variance: 'rounding' });
    await refused('bad-reasons', { variance: Array(9).fill('rounding') });
    await refused('bad-indices', { omittedIndices: '1,5,x' });
    await refused('bad-indices-list', { omittedIndices: [1, 5] });
    await refused('bad-fingerprint', { contentFingerprint: 'abcdef01234567890' });
    await refused('bad-field', { answer: '4' });
    await refused('bad-surface', { surface: 'elsewhere' });
  });

  test(`switch ${position}: a translation on a profile from before versions is recorded`, async () => {
    await setSwitch(flag);
    const details = { language: 'es', provider: 'curated', coverage: 'full', surface: 'rich-tool', toolType: 'graphing2', deliveryMode: 'on-demand' };
    const record = (more = {}) => sent('S_OLDER', { supportId: 'translation', eventType: 'available', details, profileRevisionId: null, questionIndex: 2, ...more });
    await assertSucceeds(setDoc(doc(student('S_OLDER'), 'grades/S_OLDER/supportEvidence/available'), record()));
    await assertSucceeds(setDoc(doc(student('S_OLDER'), 'grades/S_OLDER/supportEvidence/used'), record({ eventType: 'used' })));
    for (const [id, bad] of Object.entries({ language: { language: 'x'.repeat(13) }, provider: { provider: 7 }, coverage: { coverage: 'most' }, count: { itemCount: 1001 }, reason: { reason: 'x'.repeat(49) } })) {
      await assertFails(setDoc(doc(student('S_OLDER'), `grades/S_OLDER/supportEvidence/bad-${id}`), { ...record(), details: { ...details, ...bad } }));
    }
  });
}

test('the question and the seconds of a record keep their bounds', async () => {
  const good = sent('S_OLDER', { supportId: 'translation', eventType: 'used', questionIndex: 2 });
  const save = (id, more) => setDoc(doc(student('S_OLDER'), 'grades/S_OLDER/supportEvidence', id), { ...good, ...more });
  for (const [id, more] of Object.entries({ first: { questionIndex: 0 }, last: { questionIndex: 999 }, none: { questionIndex: null }, second: { durationSeconds: 1 }, day: { durationSeconds: 86400 } })) await assertSucceeds(save(id, more));
  for (const [id, more] of Object.entries({ under: { questionIndex: -1 }, over: { questionIndex: 1000 }, part: { questionIndex: 1.5 }, text: { questionIndex: '2' }, zero: { durationSeconds: 0 }, long: { durationSeconds: 86401 } })) await assertFails(save(`bad-${id}`, more));
});

test('each list of a profile entitles by itself, and none of them does for another support', async () => {
  const profiles = {
    accommodations: { accommodations: ['text-to-speech'] },
    modifications: { modifications: ['text-to-speech'] },
    entitled: { supportPlan: { entitledIds: ['text-to-speech'] } },
  };
  for (const [which, profile] of Object.entries(profiles)) {
    const id = `S_${which.toUpperCase()}`;
    await server((db) => setDoc(doc(db, 'grades', id), row(profile)));
    const save = (supportId) => setDoc(doc(student(id), 'grades', id, 'supportEvidence', supportId), sent(id, { supportId, eventType: 'available' }));
    await assertSucceeds(save('text-to-speech')).catch((error) => assert.fail(`${which}: ${error.message}`));
    await assertFails(save('calculator'));
  }
});

test('a path history is made only in the district its student\'s roster row is in', async () => {
  const path = 'pathHistory/S_REDUCED';
  // The record says district B; the student is district A's.
  await assertFails(setDoc(doc(administrator(DISTRICT_B), path), { events: [], district: DISTRICT_B }));
  await assertFails(setDoc(doc(administrator(DISTRICT_B), path), { events: [] }));
  await server(async (db) => assert.equal((await getDoc(doc(db, path))).exists(), false));
  // The student's own is saved, first and again, carrying their district as the browser sends it.
  await assertSucceeds(setDoc(doc(student('S_REDUCED'), path), { events: [{ skill: 'a' }], district: DISTRICT_A }, { merge: true }));
  await assertSucceeds(setDoc(doc(student('S_REDUCED'), path), { events: [{ skill: 'a' }, { skill: 'b' }] }, { merge: true }));
  // District A's own administrator as before.
  await assertSucceeds(setDoc(doc(administrator(DISTRICT_A), path), { events: [], district: DISTRICT_A }));
  await assertFails(setDoc(doc(administrator(DISTRICT_B), path), { events: [], district: DISTRICT_B }));
});

test('a district that is null, blank or not text matches nothing, whatever the record says', async () => {
  for (const value of [null, '', 7, true]) {
    await server(async (db) => {
      await setDoc(doc(db, FLAG), { enforced: true, sharedSettingsDistrict: value });
      await setDoc(doc(db, 'grades/S_NONE'), row(OLDER, value));
      await setDoc(doc(db, 'pathHistory/S_NONE'), { events: [], district: value });
      await setDoc(doc(db, 'settings/classSchedule'), { of: 'the shared one' });
    });
    for (const db of [student('S_NONE', value), administrator(value)]) {
      const what = `district ${JSON.stringify(value)}`;
      await assertFails(getDoc(doc(db, 'grades/S_NONE'))).catch((error) => assert.fail(`${what}, a roster row: ${error.message}`));
      await assertFails(getDoc(doc(db, 'pathHistory/S_NONE'))).catch((error) => assert.fail(`${what}, a path history: ${error.message}`));
      await assertFails(getDoc(doc(db, 'settings/classSchedule'))).catch((error) => assert.fail(`${what}, a shared setting: ${error.message}`));
      await assertFails(setDoc(doc(db, 'settings/classSchedule'), { of: 'changed' }));
    }
  }
});
