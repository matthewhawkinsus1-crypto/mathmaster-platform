// The second teacher, on real rules: their own screens show only their class, and another teacher's records are refused.
//   node teachers.mjs <checkout> <shotsDir>
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';

const [checkout, shots] = process.argv.slice(2);
fs.mkdirSync(shots, { recursive: true });
const require = createRequire(path.resolve(checkout, 'package.json'));
const results = [];
const note = (id, name, ok, detail = '') => { results.push({ id, name, result: ok ? 'PASS' : 'FAULT', detail }); console.log(ok ? 'PASS' : 'FAULT', id, name, detail); };
const FOREIGN = { a: /Garza|Oakley|Tran, Quinn|Quinn Tran|Algebra II — Period 2|Walk Lesson Bravo/, b: /Flores|Finley|Hale, Devon|Devon Hale|Algebra I — Period 1|Walk Lesson Alpha/ };
const MINE = { a: /Flores|Hale/, b: /Garza|Tran/ };
const OWN = { a: /Algebra I — Period 1/, b: /Algebra II — Period 2/ };
const EMAIL = { a: 'enavarro@walk.example.com', b: 'mbellamy@walk.example.com' };

const browser = await chromium.launch();
for (const who of ['a', 'b']) {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  context.setDefaultTimeout(20000);
  await context.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (route) => route.abort());
  const page = await context.newPage();
  let errors = [];
  page.on('pageerror', (e) => errors.push(`page error: ${String(e).slice(0, 200)}`));
  page.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load resource/.test(m.text())) errors.push(m.text().slice(0, 200)); });
  try {
    await page.goto('http://127.0.0.1:8090/', { waitUntil: 'networkidle', timeout: 180000 });
    await page.getByRole('button', { name: /I'm a teacher/ }).click();
    await page.getByRole('button', { name: /email and password/i }).click();
    await page.locator('input[type="email"]').fill(EMAIL[who]);
    await page.locator('input[type="password"]').fill('walk-only-password');
    await page.locator('input[type="password"]').press('Enter');
    await page.getByText(/Instructor Dashboard/).waitFor({ timeout: 90000 });
    await page.waitForTimeout(6000);
  } catch (error) {
    await page.screenshot({ path: path.join(shots, `E-${who}-signin.png`) });
    note(`E-${who}0`, `teacher ${who} signs in`, false, `${String(error).split('\n')[0]} ${errors.slice(0, 3).join(' / ')}`);
    await context.close();
    continue;
  }
  note(`E-${who}0`, `teacher ${who} signs in`, true);
  let index = 0;
  for (const screen of ['Home', 'Classes', 'Assignments', 'Library', 'Students', 'Grades', 'TEKS & Mastery', 'Secure Exams', 'Live Challenge', 'Google Classroom', 'Action Center']) {
    index += 1;
    errors = [];
    const id = `E-${who}${index}`;
    try {
      await page.locator('button', { hasText: new RegExp(`^\\W*${screen}$`) }).first().click();
      await page.waitForTimeout(4000);
      const text = await page.locator('body').innerText();
      const options = (await page.locator('option').allInnerTexts()).join('\n');
      const all = `${text}\n${options}`;
      const leaked = all.match(FOREIGN[who])?.[0];
      const refusal = all.match(/[^\n]*(permission|insufficient permissions|FirebaseError)[^\n]*/i)?.[0];
      const bad = leaked ? `shows the other teacher's "${leaked}"` : refusal ? `on screen: ${refusal.slice(0, 160)}` : errors.length ? `console: ${[...new Set(errors)].slice(0, 2).join(' / ')}` : '';
      if (bad) await page.screenshot({ path: path.join(shots, `${id}.png`) });
      note(id, `teacher ${who}: ${screen}`, !bad, bad);
      // Positive control: a list that shows nobody would "not leak" either.
      if (screen === 'Students' && !MINE[who].test(all)) { await page.screenshot({ path: path.join(shots, `${id}.png`) }); note(`${id}b`, `teacher ${who} sees their own students`, false, 'none of their own students is listed'); }
      if (screen === 'Classes' && !OWN[who].test(all)) note(`${id}b`, `teacher ${who} sees their own class on Classes`, false, 'their own class is not listed');
    } catch (error) {
      await page.screenshot({ path: path.join(shots, `${id}.png`) });
      note(id, `teacher ${who}: ${screen}`, false, String(error).split('\n')[0]);
    }
  }
  await context.close();
}
await browser.close();

// The same teacher asks the database and the functions directly for the other teacher's records.
const { initializeApp } = require('firebase/app');
const { getAuth, connectAuthEmulator, signInWithEmailAndPassword } = require('firebase/auth');
const fsdk = require('firebase/firestore');
const app = initializeApp({ apiKey: 'demo-key', projectId: 'demo-walk' });
const auth = getAuth(app); connectAuthEmulator(auth, 'http://127.0.0.1:9199', { disableWarnings: true });
const db = fsdk.getFirestore(app); fsdk.connectFirestoreEmulator(db, '127.0.0.1', 8180);
await signInWithEmailAndPassword(auth, EMAIL.b, 'walk-only-password');
await auth.currentUser.getIdToken(true);
const asks = [
  ['read the other class record', () => fsdk.getDoc(fsdk.doc(db, 'classes/c-walk-a'))],
  ["read the other teacher's student row", () => fsdk.getDoc(fsdk.doc(db, 'grades/920001'))],
  ['list every class', () => fsdk.getDocs(fsdk.collection(db, 'classes'))],
  ['list every student row', () => fsdk.getDocs(fsdk.collection(db, 'grades'))],
  ["read the other teacher's lesson", () => fsdk.getDoc(fsdk.doc(db, 'assignments/walk-a'))],
  ["put own lesson on the other teacher's class", () => fsdk.updateDoc(fsdk.doc(db, 'assignments/walk-b'), { classIds: ['c-walk-b', 'c-walk-a'], assignedClassIds: ['c-walk-b', 'c-walk-a'] })],
];
for (const [index, [name, ask]] of asks.entries()) {
  try { const out = await ask(); note(`R-${index + 1}`, `second teacher is refused: ${name}`, false, `allowed${out?.size !== undefined ? ` (${out.size} documents)` : ''}`); }
  catch (error) { note(`R-${index + 1}`, `second teacher is refused: ${name}`, error.code === 'permission-denied', error.code); }
}
fs.writeFileSync(path.join(shots, 'results.json'), JSON.stringify(results, null, 1));
console.log(`${results.filter((r) => r.result === 'FAULT').length} FAULT of ${results.length}`);
process.exit(0);
