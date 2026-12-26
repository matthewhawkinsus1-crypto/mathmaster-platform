import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { Timestamp, doc, getDocs, setDoc } from 'firebase/firestore';

import { studentsInClass } from '../../functions/shared/classModel.mjs';
import { activeTeacherSpotlightQueries, spotlightWatchableStudents } from '../../src/platform/liveSpotlightQueries.js';

// One student on the class's roster by PERIOD ONLY (no class id) refused the
// Spotlight listener of every student in their group of eight
// (docs/handoffs/lanes/review-rules-reads.md, finding 6). The monitor now names
// only students whose own row holds the class id, the field the rule reads.
// Synthetic identities only. Own projectId: suites share one emulator.

const TEACHER = 'teacher.a@example.test';
const CLASS = { classId: 'class-a', period: 'Period 1', teacherOfRecord: TEACHER, status: 'active' };
const inClass = Array.from({ length: 7 }, (_, index) => ({ id: `S_${index}`, classId: 'class-a', classPeriod: 'Period 1', assignedTeacherEmail: TEACHER }));
const byPeriod = { id: 'S_PERIOD', classPeriod: 'Period 1', assignedTeacherEmail: TEACHER };
let env;

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'mathmaster-spotlight-class-group',
    firestore: { rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8181 },
  });
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, 'classes/class-a'), CLASS);
    await Promise.all([...inClass, byPeriod].map(({ id, ...row }) => setDoc(doc(db, `grades/${id}`), row)));
    await setDoc(doc(db, 'liveSpotlightRequests/r1'), {
      requestId: 'r1', teacherEmail: TEACHER, classId: 'class-a', studentId: 'S_3', status: 'accepted',
      requestedAt: Timestamp.now(), expiresAt: Timestamp.fromMillis(Date.now() + 120_000),
    });
  });
});
after(async () => { await env?.cleanup(); });

test('the class\'s students on screen include one by period alone; the group that names them is refused, the watchable group is not', async () => {
  const db = env.authenticatedContext('uid-ta', { role: 'teacher', email: TEACHER }).firestore();
  const queriesFor = (students) => activeTeacherSpotlightQueries(db, { teacherEmail: TEACHER, classId: 'class-a', studentIds: students.map(({ id }) => id) });
  const onScreen = studentsInClass({ students: [...inClass, byPeriod], classes: [CLASS], classId: 'class-a' });
  assert.equal(onScreen.length, 8, 'the premise: the app\'s own class roster holds the student placed by period');
  await assertFails(getDocs(queriesFor(onScreen)[0]));

  const watchable = spotlightWatchableStudents(onScreen, 'class-a');
  assert.deepEqual(watchable.map(({ id }) => id), inClass.map(({ id }) => id));
  const [only, ...rest] = queriesFor(watchable);
  assert.equal(rest.length, 0);
  assert.deepEqual((await assertSucceeds(getDocs(only))).docs.map((entry) => entry.id), ['r1']);
});
