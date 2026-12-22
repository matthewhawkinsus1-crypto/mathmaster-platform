/*
 * Q107 / Q132 MEASUREMENT (not part of any patch): the Monday job publishWeeklyPathGrades run a second time, by
 * hand, for a closed week it has already published. Two classes. Prints a JSON report; asserts only what makes
 * the measurement valid.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { standInClaimNotRequired } from '../../platform/helpers/claimNotRequired.mjs';

standInClaimNotRequired();
const h = await import('./journeyHarness.mjs');
const grade = await import('../../../functions/shared/weeklyPathGrade.mjs');
const { districtTenancy } = await import('../../../functions/shared/districtTenancy.mjs');
const { Timestamp } = (await import('node:module')).createRequire(`${h.repo}/functions/package.json`)('firebase-admin/firestore');

const CLASS2 = 'journey-class-2';
const COURSE2 = 'journey-course-2';
const A = [{ id: 'jr-meets', googleUserId: 'g-meets' }, { id: 'jr-half', googleUserId: 'g-half' }, { id: 'jr-opened-only', googleUserId: 'g-opened' }];
const twin = (id) => id.replace(/^jr-/, 'k2-');
const RIGHT = Array(8).fill(true);
const report = { switches: { scopeJobWalks: districtTenancy().scopeJobWalks, claimRequired: districtTenancy().claimRequired, stampNewWrites: districtTenancy().stampNewWrites } };

// Document ids that name no student (a session's, a submission's) get a new id too, replaced wherever they are named.
const otherIds = new Map();
const reKey = (value) => {
  if (value instanceof Timestamp) return value;
  if (typeof value === 'string') {
    let out = value.replaceAll('jr-', 'k2-').replaceAll(h.CLASS_ID, CLASS2).replaceAll('g-', 'h-');
    for (const [from, to] of otherIds) out = out.replaceAll(from, to);
    return out;
  }
  if (Array.isArray(value)) return value.map(reKey);
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) return Object.fromEntries(Object.entries(value).map(([k, v]) => [reKey(k), reKey(v)]));
  return value;
};
const snapshotOf = async () => {
  const syncs = Object.fromEntries((await h.db.collection('weeklyPathClassroomSyncs').get()).docs.map((d) => [d.id, d.data()]));
  return {
    published: JSON.stringify(Object.fromEntries(Object.entries(syncs).map(([id, s]) => [id, s.publishedByStudentId || {}])), null, 1),
    classroom: JSON.stringify([...h.classroomGrades.entries()].sort()),
    syncs,
  };
};
const callsSince = (mark) => {
  const counts = {};
  h.googleCalls.slice(mark).forEach((c) => { counts[c.call] = (counts[c.call] || 0) + 1; });
  return counts;
};
const runJob = async (label) => {
  const mark = h.googleCalls.length;
  await h.fns.publishWeeklyPathGrades.run({});
  const after = await snapshotOf();
  report[label] = { googleCalls: callsSince(mark), gradeWrites: h.googleCalls.slice(mark).filter((c) => c.call === 'patchGrade').map((c) => [c.userId, c.grade]) };
  return after;
};

test('the job twice for the same closed week, two classes; then late work', async () => {
  await h.emptyProject();
  await h.writeAll(h.classWorld(A));
  const goals = {};
  for (const s of A) goals[s.id] = (await h.freezeWeek(s.id)).goal;
  const weekKey = goals['jr-meets'].weekKey;
  const slot = (id, i) => ({ weekKey, weeklySlotKey: goals[id].sessions[i].weeklySlotKey });
  for (let i = 0; i < 3; i += 1) await h.workSession('jr-meets', { ...slot('jr-meets', i), answers: RIGHT });
  await h.workSession('jr-half', { ...slot('jr-half', 0), answers: RIGHT });
  const halfSecond = await h.workSession('jr-half', { ...slot('jr-half', 1), answers: [true, true] });
  assert.equal(halfSecond.session.status, 'active');
  await h.moveWeekBack(A.map((s) => s.id), 1);
  const closed = grade.closedWeekKeyFor(Date.now());
  report.closedWeek = closed;

  // The second class: the first's records, copied under new ids. Both classes' sync config carries the district.
  const copies = [];
  const found = [];
  for (const name of [...h.MOVED_COLLECTIONS, 'grades']) {
    (await h.db.collection(name).get()).docs.filter((d) => /jr-/.test(d.id) || /jr-/.test(JSON.stringify(d.data()?.studentId || ''))).forEach((d) => found.push([name, d]));
  }
  found.filter(([, d]) => !/jr-|journey-class/.test(d.id)).forEach(([, d]) => otherIds.set(d.id, `k2x${d.id}`));
  found.forEach(([name, d]) => copies.push([`${name}/${reKey(d.id)}`, reKey(d.data())]));
  const originalsBefore = JSON.stringify(await Promise.all(found.map(async ([, d]) => (await d.ref.get()).data())));
  for (const s of A) (await h.db.collection('grades').doc(s.id).collection('evidenceEvents').get()).docs.forEach((d) => copies.push([`grades/${twin(s.id)}/evidenceEvents/${reKey(d.id)}`, reKey(d.data())]));
  const world = Object.fromEntries(h.classWorld([]));
  const settings = (await h.db.doc('settings/weeklyPathGoals').get()).data();
  await h.writeAll([
    ...copies,
    [`classes/${CLASS2}`, { ...world[`classes/${h.CLASS_ID}`], classId: CLASS2, name: 'Journey Algebra 2nd class', period: '4' }],
    ['settings/weeklyPathGoals', { byClass: { ...settings.byClass, [CLASS2]: settings.byClass[h.CLASS_ID] } }],
    [`weeklyPathClassroomConfig/${h.CLASS_ID}`, { ...world[`weeklyPathClassroomConfig/${h.CLASS_ID}`], district: world[`classes/${h.CLASS_ID}`].district }],
    [`weeklyPathClassroomConfig/${CLASS2}`, { ...world[`weeklyPathClassroomConfig/${h.CLASS_ID}`], classId: CLASS2, district: world[`classes/${h.CLASS_ID}`].district }],
    [`classroomCourseMappings/${COURSE2}`, { ...world[`classroomCourseMappings/${h.COURSE_ID}`], classId: CLASS2, courseId: COURSE2 }],
  ]);
  report.copiedDocuments = copies.length;
  assert.equal(new Set(copies.map(([p]) => p)).size, copies.length);
  assert.ok(copies.every(([p]) => !found.some(([name, d]) => `${name}/${d.id}` === p)), 'no copy lands on an original');
  assert.equal(JSON.stringify(await Promise.all(found.map(async ([, d]) => (await d.ref.get()).data()))), originalsBefore, 'the first class is untouched by the copy');

  report.dry1 = (await h.asTeacher('runWeeklyPathClassroomSyncNow', { classId: h.CLASS_ID, weekKey: closed, dryRun: true }));
  report.dry2 = (await h.asTeacher('runWeeklyPathClassroomSyncNow', { classId: CLASS2, weekKey: closed, dryRun: true }));
  const first = await runJob('run1');
  report.run1.published = JSON.parse(first.published);
  assert.equal(Object.keys(first.syncs).length, 2, `both classes were run: ${Object.keys(first.syncs)}`);
  const second = await runJob('run2');
  report.run2.publishedIdentical = second.published === first.published;
  report.run2.classroomIdentical = second.classroom === first.classroom;
  report.run2.syncFieldsThatChanged = Object.fromEntries(Object.keys(second.syncs).map((id) => [id, Object.keys(second.syncs[id]).filter((k) => JSON.stringify(second.syncs[id][k]) !== JSON.stringify(first.syncs[id][k]))]));

  // LATE WORK 1: through the real callables, the half student tries to work a slot of the closed week now.
  const lateTry = await h.workSession('jr-half', { weekKey: closed, weeklySlotKey: halfSecond.session.weeklySlotKey, answers: RIGHT });
  report.lateThroughCallables = lateTry.started?.refused ? { refused: lateTry.started.message || lateTry.started } : { status: lateTry.session?.status, weekKey: lateTry.session?.weekKey, sameSession: lateTry.sessionId === halfSecond.sessionId };
  const third = await runJob('run3_afterLateWorkThroughCallables');
  report.run3_afterLateWorkThroughCallables.publishedIdentical = third.published === second.published;
  report.run3_afterLateWorkThroughCallables.classroomIdentical = third.classroom === second.classroom;
  report.run3_afterLateWorkThroughCallables.half = JSON.parse(third.published)[`${h.CLASS_ID}__${closed}`]?.['jr-half'];

  // LATE WORK 2: the record itself changed (as a correction would): the twin's unfinished session reads completed, on time.
  const twinSessions = (await h.db.collection('pathSessions').where('studentId', '==', 'k2-half').get()).docs;
  const done = twinSessions.find((d) => d.data().status === 'completed');
  const open = twinSessions.find((d) => d.data().status === 'active');
  await open.ref.update({ status: 'completed', completedAt: done.data().completedAt, updatedAt: done.data().updatedAt, summary: done.data().summary ?? null });
  const fourth = await runJob('run4_afterARecordChanged');
  report.run4_afterARecordChanged.publishedIdentical = fourth.published === third.published;
  report.run4_afterARecordChanged.classroomIdentical = fourth.classroom === third.classroom;
  report.run4_afterARecordChanged.twinHalfBefore = JSON.parse(third.published)[`${CLASS2}__${closed}`]?.['k2-half'];
  report.run4_afterARecordChanged.twinHalfAfter = JSON.parse(fourth.published)[`${CLASS2}__${closed}`]?.['k2-half'];
  writeFileSync(process.env.PROBE_OUT, `${JSON.stringify(report, null, 1)}\n`);
});
