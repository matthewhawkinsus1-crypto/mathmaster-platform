/*
 * WHAT A TEACHER CAN SEE OF MY MATH PATH (npm run test:my-path-journey:emulator).
 *
 * Students practise My Path through the real callables; then the teacher's
 * TEKS dashboard is computed exactly as the browser computes it
 * (src/TexasStandardsDashboard.jsx: buildClassMasteryProfiles from
 * src/masteryEngine.js, over the class's grades documents, which the teacher
 * loads by assignedTeacherEmail, src/App.jsx, and the class's assignments).
 * F4 (docs/plans/2026-12-11-my-path-journey.md), built: the server's record
 * reaches it as its own labelled source, never folded into the assignment evidence.
 */
import test from 'node:test';
import assert from 'node:assert/strict';

const h = await import('./journeyHarness.mjs');
const { buildClassMasteryProfiles, collectStudentEvidence } = await import('../../../src/masteryEngine.js');
const { serverRecordCodes, serverRecordFor, serverRecordsByStudentId } = await import('../../../src/platform/mastery/serverMasteryRecord.js');

const students = [{ id: 'jt-one' }, { id: 'jt-two' }];

test('Path practice reaches the teacher\'s TEKS dashboard as the MathMaster record, beside the assignment evidence (F4)', async () => {
  await h.emptyProject();
  await h.writeAll(h.classWorld(students));
  for (const s of students) await h.workSession(s.id, { answers: Array(8).fill(true) });

  // What the server holds: evidence, and mastery for the Path skill.
  for (const s of students) {
    assert.ok((await h.db.collection('grades').doc(s.id).collection('evidenceEvents').get()).size >= 5);
    assert.equal((await h.db.collection('studentMasteryProfiles').doc(s.id).get()).data().profiles[h.SKILL].mastery.estimate, 100);
  }
  // What the teacher's browser loads for the dashboard: the class's grades documents, by assignedTeacherEmail.
  const loaded = (await h.db.collection('grades').where('assignedTeacherEmail', '==', h.TEACHER.email).get()).docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  assert.deepEqual(loaded.map((s) => s.id).sort(), students.map((s) => s.id).sort());
  // The assignment evidence is computed exactly as before, and holds none of it: the record is never folded in.
  const profiles = buildClassMasteryProfiles({ students: loaded, assignments: [] });
  assert.deepEqual(profiles.map((p) => p.evidenceCount), [0, 0]);
  for (const student of loaded) assert.deepEqual(collectStudentEvidence({ student, assignments: [] }), []);
  // RIGHT (F4, built; the owner, 2026-12-11): the dashboard's own read, studentMasteryProfiles where
  // authorizedTeacherEmails array-contains the teacher (the query the rules allow, tests/rules/
  // studentMasteryProfilesTeacherQueryRules.test.mjs), gives each Path-only student a MathMaster record, shown as its
  // own source: they no longer read as having no evidence.
  const read = (await h.db.collection('studentMasteryProfiles').where('authorizedTeacherEmails', 'array-contains', h.TEACHER.email).get()).docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  const records = serverRecordsByStudentId(read);
  for (const s of students) {
    assert.equal(serverRecordFor(records, s.id, h.SKILL).estimate, 100, s.id);
    assert.equal(serverRecordCodes(records, [s.id], (code) => code.startsWith('A.')).length, 1);
  }
  // Nothing of Path is in the grades documents the assignment evidence is built from.
  for (const student of loaded) {
    assert.deepEqual(Object.keys(student).filter((key) => /path|mastery|evidence/i.test(key)), []);
  }
});
