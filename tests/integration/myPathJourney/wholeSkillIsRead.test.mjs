// My Math Path looks at every question a skill has, not the first forty of them:
// the real callables, with the whole bundled bank in Firestore.
//
// HOW TO RUN:  npm run test:my-path-journey:emulator
//
// A skill can hold a hundred questions: its own course's few, and many for the
// ACT, the SAT, the ASVAB and the TSIA2. Forty in the order of their ids can be
// one exam's alone, and then the student is told there is nothing to practise.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { asStudent, db, emptyProject } from './journeyHarness.mjs';
import { DISTRICT_FIELD } from '../../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const { compilePathRecordForStorage } = createRequire(import.meta.url)(path.join(repo, 'functions/lib/pathFirestoreShape.js'));

await emptyProject();

const directory = path.join(repo, 'functions/seeds/pathQuestionBank');
const BANK = readdirSync(directory).filter((name) => name.endsWith('_seed.json'))
  .flatMap((name) => { const parsed = JSON.parse(readFileSync(path.join(directory, name), 'utf8')); return Array.isArray(parsed) ? parsed : parsed.documents; });
// Twenty at a time: some families are large, and the emulator never answers a write over 4 MB.
for (let start = 0; start < BANK.length; start += 20) {
  const batch = db.batch();
  for (const item of BANK.slice(start, start + 20)) {
    const { ok, document, errors } = compilePathRecordForStorage(item);
    assert.ok(ok, `${item.id}: ${JSON.stringify(errors)}`);
    batch.set(db.collection('pathQuestionBank').doc(item.id), document);
  }
  await batch.commit(); // eslint-disable-line no-await-in-loop
}
const byId = new Map(BANK.map((item) => [item.id, item]));

let students = 0;
/** Start practice on a skill, for an exam or the course, and take the first question. */
const firstQuestion = async (skill, assessmentFramework) => {
  students += 1;
  const studentId = `whole-skill-${students}`;
  await db.collection('grades').doc(studentId).set({ studentId, assignedTeacherEmail: 'whole-skill@example.test', classId: 'whole-skill-class', classPeriod: '1' });
  const started = await asStudent(studentId, 'startMyMathPathSession', { targetAlignmentKey: `texas:${skill}`, ...(assessmentFramework ? { assessmentFramework } : {}) });
  if (started.refused) return started;
  const sessionId = started.sessionId || started.session.sessionId;
  const issued = await asStudent(studentId, 'issueNextQuestion', { sessionId });
  if (issued.refused) return issued;
  const stored = (await db.collection('pathSessions').doc(sessionId).get()).data().currentQuestion;
  const from = byId.get(stored.bankQuestionId);
  return { skill: from.alignmentKeys.includes(`texas:${skill}`), framework: from.assessmentContext?.framework || null };
};

// Stamped with the district as the backfill stamps every class; the roster rows name its teacher, as the server writes them.
await db.collection('classes').doc('whole-skill-class').set({ [DISTRICT_FIELD]: resolveDistrictProfile().id, teacherOfRecord: 'whole-skill@example.test', status: 'active', course: 'algebra2', period: '1', name: 'Whole skill' });

for (const skill of ['6.2A', '7.7', '8.8C', 'A2.7G']) {
  test(`${skill}: ordinary practice gives one of the skill's own course questions`, async () => {
    assert.deepEqual(await firstQuestion(skill, null), { skill: true, framework: null });
  });
}

for (const [skill, frameworks] of [['A2.7G', ['act', 'digitalSAT', 'asvab', 'tsia2']], ['A2.7H', ['act', 'asvab', 'tsia2']]]) {
  for (const framework of frameworks) {
    test(`${skill}: ${framework} practice gives a question written for that exam`, async () => {
      assert.deepEqual(await firstQuestion(skill, framework), { skill: true, framework });
    });
  }
}
