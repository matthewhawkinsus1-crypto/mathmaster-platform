/*
 * WHAT A TEACHER CAN SEE OF MY MATH PATH (npm run test:my-path-journey:emulator).
 *
 * Students practise My Path through the real callables; then the teacher's
 * TEKS dashboard is computed exactly as the browser computes it
 * (src/TexasStandardsDashboard.jsx: buildClassMasteryProfiles from
 * src/masteryEngine.js, over the class's grades documents, which the teacher
 * loads by assignedTeacherEmail, src/App.jsx, and the class's assignments).
 * FINDING F4 (docs/plans/2026-12-11-my-path-journey.md): none of the Path work
 * reaches it, nor its CSV and JSON exports (built from the same profiles).
 */
import test from 'node:test';
import assert from 'node:assert/strict';

const h = await import('./journeyHarness.mjs');
const { buildClassMasteryProfiles, collectStudentEvidence } = await import('../../../src/masteryEngine.js');

const students = [{ id: 'jt-one' }, { id: 'jt-two' }];

test('Path practice and its mastery never reach the teacher\'s TEKS dashboard', async () => {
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
  // FINDING F4: the dashboard's profiles hold no evidence and no standard for any of it.
  const profiles = buildClassMasteryProfiles({ students: loaded, assignments: [] });
  assert.deepEqual(profiles.map((p) => p.evidenceCount), [0, 0], 'FINDING F4 pinned');
  for (const student of loaded) assert.deepEqual(collectStudentEvidence({ student, assignments: [] }), []);
  // Nothing of Path is in the documents the dashboard reads.
  for (const student of loaded) {
    assert.deepEqual(Object.keys(student).filter((key) => /path|mastery|evidence/i.test(key)), []);
  }
});
