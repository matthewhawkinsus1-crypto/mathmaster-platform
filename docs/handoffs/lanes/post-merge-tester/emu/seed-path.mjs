// Round 6: what one made-up student needs for a real My Math Path session, on top of seed.mjs.
//   node seed-path.mjs <checkout>
// The bank items are shaped as tests/integration/myPathJourney/journeyHarness.mjs writes them (authored number items).
import { createRequire } from 'node:module';
import path from 'node:path';

process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8180';
const require = createRequire(path.resolve(process.argv[2], 'functions/package.json'));
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const authLib = require(path.resolve(process.argv[2], 'functions/lib/auth'));
initializeApp({ projectId: 'demo-walk' });
const db = getFirestore();

const item = (code, index) => {
  const [a, b, x] = [2 + index, 3 + index, 4 + index];
  const id = `walk-${code.replace('.', '-')}-${index}`;
  return [id, {
    id, active: true, alignmentKeys: [`texas:${code}`], courseId: code.startsWith('A.') ? 'algebra1' : 'grade8',
    familyId: `mathmaster:${code}:walk:${index}`, familyVersion: 1, questionType: 'response', activityRole: 'practice',
    difficultyBand: 3, dok: 2 + (index % 2), calculatorPolicy: 'inherit', prompt: `Solve $${a}x + ${b} = ${a * x + b}$.`,
    responseFields: [{ id: 'answer', label: 'x =', inputProfile: 'number', expected: String(x) }],
    solutionReview: { headline: 'Undo the operations in reverse order.', reasoning: [`Subtract ${b}.`, `Divide by ${a}.`] },
  }];
};
for (const code of ['A.5A', '8.8C', 'A.12A', 'A.2A', 'A.3A']) {
  for (let i = 0; i < 12; i += 1) {
    const [id, data] = item(code, i);
    await db.doc(`pathQuestionBank/${id}`).set(data);
  }
}
await db.doc('pathCoverage/algebra1').set({ skills: Object.fromEntries(['A.5A', 'A.12A', 'A.2A', 'A.3A'].map((code) => [code, { displayCode: code, studentReady: true }])) });
await db.doc('pathCoverage/grade8').set({ skills: { '8.8C': { displayCode: '8.8C', studentReady: true } } });
await db.doc('settings/weeklyPathGoals').set({ byClass: { 'c-walk-a': { sessions: 1, selectionMode: 'automatic', dueDayOfWeek: 0, weekStartsOn: 1 } } });
const key = authLib.studentIdKey('920001');
await db.doc(`${authLib.CREDENTIALS_COLLECTION}/${key}`).set({ studentIdKey: key, ...authLib.hashPasscode('2468'), resetRequired: false, updatedAt: FieldValue.serverTimestamp(), createdAt: FieldValue.serverTimestamp() });
console.log('path seeded');
