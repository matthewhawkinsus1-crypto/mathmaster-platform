// "Check delivered rigor" (#906) on real rules: the owning teacher reads their students' history, the other teacher is refused.
//   node rigor.mjs <checkout> <shotsDir>      after seed.mjs, with the emulators and the app of run.sh
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';

const [checkout, shots] = process.argv.slice(2);
fs.mkdirSync(shots, { recursive: true });
process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8180';
const admin = createRequire(path.resolve(checkout, 'functions/package.json'));
const require = createRequire(path.resolve(checkout, 'package.json'));
const { initializeApp: adminApp } = admin('firebase-admin/app');
const { getFirestore, Timestamp } = admin('firebase-admin/firestore');
adminApp({ projectId: 'demo-walk' });
const store = getFirestore();
// Assignment answers: they carry no authorizedTeacherEmails list, the case #906 opens to the current teacher.
for (const id of ['920001', '920002']) {
  for (let i = 0; i < 4; i += 1) {
    await store.doc(`grades/${id}/evidenceEvents/walk-${i}`).set({ eventKey: `walk-${i}`, studentId: id, assignmentId: 'walk-a', source: { assignmentId: 'walk-a' }, occurredAt: Timestamp.fromMillis(Date.now() - i * 60000), questionSnapshot: { adapted: i === 0, assignedDifficultyBand: 3, difficultyBand: i === 0 ? 4 : 3 } });
  }
}
const results = [];
const note = (id, name, ok, detail = '') => { results.push({ id, name, result: ok ? 'PASS' : 'FAULT', detail }); console.log(ok ? 'PASS' : 'FAULT', id, name, detail); };

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
context.setDefaultTimeout(30000);
const outside = [];
await context.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (route) => { outside.push(route.request().url().slice(0, 120)); return route.abort(); });
const page = await context.newPage();
const errors = [];
page.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load resource/.test(m.text())) errors.push(m.text().slice(0, 200)); });
try {
  await page.goto('http://127.0.0.1:8090/', { waitUntil: 'networkidle', timeout: 180000 });
  await page.getByRole('button', { name: /I'm a teacher/ }).click();
  await page.getByRole('button', { name: /email and password/i }).click();
  await page.locator('input[type="email"]').fill('enavarro@walk.example.com');
  await page.locator('input[type="password"]').fill('walk-only-password');
  await page.locator('input[type="password"]').press('Enter');
  await page.getByText(/Instructor Dashboard/).waitFor({ timeout: 90000 });
  await page.waitForTimeout(5000);
  await page.locator('button', { hasText: /^\W*Classes$/ }).first().click();
  await page.waitForTimeout(3000);
  const card = page.locator('main button').filter({ hasText: 'Algebra I — Period 1' }).first();
  if (await card.count()) { await card.click(); await page.waitForTimeout(4000); }
  const check = page.getByRole('button', { name: 'Check delivered rigor' });
  if (!(await check.count())) {
    await page.getByRole('button', { name: /View Full Gradebook/ }).click().catch(() => {});
    await page.waitForTimeout(3000);
    const pick = page.locator('select').filter({ has: page.locator('option', { hasText: 'Walk Lesson Alpha' }) }).first();
    if (await pick.count()) { await pick.selectOption({ label: (await pick.locator('option', { hasText: 'Walk Lesson Alpha' }).first().innerText()) }); await page.waitForTimeout(3000); }
  }
  await check.first().click();
  await page.waitForTimeout(6000);
  await page.screenshot({ path: path.join(shots, 'rigor-after.png'), fullPage: true });
  const text = (await page.locator('main').innerText()).replace(/\s+/g, ' ');
  const found = text.match(/\d+% of delivered questions were adapted[^.]*|RIGOR VARIED[^.]*\.|SAME RIGOR[^.]*\./)?.[0];
  note('G-1', 'owning teacher presses "Check delivered rigor" and the history is read', Boolean(found) && !errors.some((e) => /permission/i.test(e)), found || `${text.slice(0, 200)} ${errors.slice(0, 2).join(' / ')}`);
} catch (error) {
  await page.screenshot({ path: path.join(shots, 'rigor-fault.png') });
  note('G-1', 'owning teacher presses "Check delivered rigor" and the history is read', false, String(error).split('\n')[0]);
}
await browser.close();

const { initializeApp } = require('firebase/app');
const { getAuth, connectAuthEmulator, signInWithEmailAndPassword } = require('firebase/auth');
const fsdk = require('firebase/firestore');
const app = initializeApp({ apiKey: 'demo-key', projectId: 'demo-walk' });
const auth = getAuth(app); connectAuthEmulator(auth, 'http://127.0.0.1:9199', { disableWarnings: true });
const db = fsdk.getFirestore(app); fsdk.connectFirestoreEmulator(db, '127.0.0.1', 8180);
const history = () => fsdk.getDocs(fsdk.query(fsdk.collection(db, 'grades', '920001', 'evidenceEvents'), fsdk.orderBy('occurredAt', 'desc'), fsdk.limit(300)));
for (const [id, email, allowed] of [['G-2', 'enavarro@walk.example.com', true], ['G-3', 'mbellamy@walk.example.com', false]]) {
  await signInWithEmailAndPassword(auth, email, 'walk-only-password');
  await auth.currentUser.getIdToken(true);
  const name = allowed ? "the student's own teacher lists the history" : 'the other teacher is refused the history';
  try { const out = await history(); note(id, name, allowed && out.size === 4, `allowed (${out.size} documents)`); }
  catch (error) { note(id, name, !allowed && error.code === 'permission-denied', error.code); }
}
fs.writeFileSync(path.join(shots, 'rigor.json'), JSON.stringify({ results, refusedOutside: outside }, null, 1));
console.log(`${results.filter((r) => r.result === 'FAULT').length} FAULT of ${results.length}`);
process.exit(0);
