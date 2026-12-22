// Seeds the emulators with the teacher-workflow harness's own synthetic school
// (nothing from production), plus class codes. Run with TZ=America/Chicago.
//   node seed.mjs [now-params, e.g. questions=real&p3StartMin=0]
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8080';
process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9099';
const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.resolve(here, '../../../../../functions/package.json'));
const { initializeApp, getApps } = require('firebase-admin/app');
const { getFirestore, Timestamp } = require('firebase-admin/firestore');
export const PROJECT = 'demo-chromebook-day';
const app = getApps()[0] || initializeApp({ projectId: PROJECT });
export const db = getFirestore(app);
db.settings({ ignoreUndefinedProperties: true });
export const TS = Timestamp;
globalThis.window = globalThis.window || undefined;

export async function wipe() {
  await fetch(`http://127.0.0.1:8080/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
  await fetch(`http://127.0.0.1:9099/emulator/v1/projects/${PROJECT}/accounts`, { method: 'DELETE' });
}
export async function seed(query = 'questions=real', { edit } = {}) {
  const { buildTeacherWorkflowFixture } = await import('../../../../../tests/browser/teacherWorkflow/fixture.js');
  await wipe();
  const fixture = buildTeacherWorkflowFixture({ now: Date.now(), Timestamp, params: new URLSearchParams(query) });
  Object.entries(fixture).filter(([p]) => /^classes\/[^/]+$/.test(p)).forEach(([p, data]) => {
    const classId = p.split('/')[1];
    fixture[`classJoinCodes/${({ 'c-alg2-p3': 'K7M4QP', 'c-alg1-p5': 'K7M4QR', 'c-alg1-p1': 'K7M4QT', 'c-lab-p3': 'K7M4QW' })[classId] || `CODE${classId.length}`}`] = {
      code: '', classId, classPeriod: data.period, className: data.name, active: true, teacherEmail: data.teacherOfRecord,
    };
  });
  // Every student but 910008 has signed in before: PIN 2580.
  const { hashPasscode } = require('./lib/auth.js');
  Object.keys(fixture).filter((p) => /^grades\/[^/]+$/.test(p) && !p.endsWith('/910008')).forEach((p) => {
    const key = p.split('/')[1].toUpperCase();
    fixture[`studentCredentials/${key}`] = { studentIdKey: key, ...hashPasscode('2580'), resetRequired: false };
  });
  if (edit) edit(fixture);
  const writer = db.bulkWriter();
  Object.entries(fixture).forEach(([p, data]) => { writer.set(db.doc(p), data); });
  await writer.close();
  return fixture;
}
// What the server holds for one student on one assignment.
export async function truth(id, assignment = 'a-today') {
  const g = (await db.doc(`grades/${id}`).get()).data() || {};
  const t = g.gradesByAssignment?.[assignment] || {};
  const brief = Object.fromEntries(Object.entries(t).map(([k, r]) => [k, r && typeof r === 'object' ? { status: r.status, tries: r.attemptCount ?? r.attempts ?? r.wrongAttempts, score: r.score ?? r.earned ?? r.pointsEarned, answer: r.answer ?? r.studentAnswer ?? r.lastAnswer, history: (r.attemptHistory || r.history || []).length } : r]));
  const receipts = (await db.collection('studentSubmissionReceipts').where('studentId', '==', id).get()).docs.map((d) => `${d.data().disposition}${d.data().reason ? `(${d.data().reason})` : ''}`);
  return { brief, raw: t, receipts };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const fixture = await seed(process.argv[2]);
  console.log(`${Object.keys(fixture).length} documents`);
  process.exit(0);
}
