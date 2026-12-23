// Round 9 targets on real rules (emulators of run.sh): #914 sign-in address, #913 emptied scratchpad page, #911 missing Live Challenge room.
//   node targets-r9.mjs <checkout> <shotsDir>      after seed.mjs and seed-path.mjs (student 920001, PIN 2468)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';

const [checkout, shots] = process.argv.slice(2);
fs.mkdirSync(shots, { recursive: true });
process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8180';
process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9199';
const admin = createRequire(path.resolve(checkout, 'functions/package.json'));
const require = createRequire(path.resolve(checkout, 'package.json'));
const { initializeApp: adminApp } = admin('firebase-admin/app');
const { getAuth: adminAuth } = admin('firebase-admin/auth');
const { getFirestore: adminStore } = admin('firebase-admin/firestore');
adminApp({ projectId: 'demo-walk' });
const store = adminStore();
const results = [];
const note = (id, name, ok, detail = '') => { results.push({ id, name, result: ok ? 'PASS' : 'FAULT', detail }); console.log(ok ? 'PASS' : 'FAULT', id, name, detail); };

// ---- the database asked directly ----
const { initializeApp } = require('firebase/app');
const { getAuth, connectAuthEmulator, signInWithEmailAndPassword, signInWithCustomToken } = require('firebase/auth');
const fsdk = require('firebase/firestore');
const client = async (name, signIn) => {
  const app = initializeApp({ apiKey: 'demo-key', projectId: 'demo-walk' }, name);
  const auth = getAuth(app); connectAuthEmulator(auth, 'http://127.0.0.1:9199', { disableWarnings: true });
  const db = fsdk.getFirestore(app); fsdk.connectFirestoreEmulator(db, '127.0.0.1', 8180);
  await signIn(auth);
  return db;
};
// Run twice on a fresh emulator: the teacher's role claim is set by their first sign-in through the app (the #911 part).
const teacher = await client('t', (auth) => signInWithEmailAndPassword(auth, 'enavarro@walk.example.com', 'walk-only-password'));
const token = await adminAuth().createCustomToken('walk-student-920001', { role: 'student', studentId: '920001' });
const student = await client('s', (auth) => signInWithCustomToken(auth, token));
const expect = async (id, name, ask, allowed) => {
  try { await ask(); note(id, name, allowed, 'allowed'); } catch (error) { note(id, name, !allowed && error.code === 'permission-denied', error.code || error.message); }
};
for (const [who, db] of [['teacher', teacher], ['student', student]]) {
  const row = fsdk.doc(db, 'grades/920001');
  await expect(`S-${who}-1`, `#914 ${who} cannot write the sign-in address`, () => fsdk.updateDoc(row, { linkedEmail: 'other@walk.example.com' }), false);
  await expect(`S-${who}-2`, `#914 ${who} cannot slip it in beside another field`, () => fsdk.setDoc(row, { walkMark: 1, linkedEmail: 'other@walk.example.com' }, { merge: true }), false);
}
await expect('S-control', '#914 control: the teacher can still write an ordinary field on the row', () => fsdk.updateDoc(fsdk.doc(teacher, 'grades/920001'), { walkMark: 2 }), true);
await expect('S-control-2', '#914 control: the student can still write their own activity field', () => fsdk.updateDoc(fsdk.doc(student, 'grades/920001'), { assignmentActivity: { walk: { at: 1 } } }), true);
const pad = fsdk.doc(student, 'grades/920001/scratchpads/walk-pad__p2');
await expect('P-1', '#913 student saves a second scratchpad page', () => fsdk.setDoc(pad, { assignmentId: 'walk-a', questionIndex: 0, dataUrl: 'data:image/png;base64,AAAA', updatedAt: 1 }), true);
await expect('P-2', '#913 student still cannot delete the page', () => fsdk.deleteDoc(pad), false);
await expect('P-3', '#913 student can write over it with no image', () => fsdk.setDoc(pad, { assignmentId: 'walk-a', questionIndex: 0, updatedAt: 2, dataUrl: '', removed: true }), true);

// ---- #911 on screen ----
const browser = await chromium.launch();
const outside = [];
const open = async () => {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  context.setDefaultTimeout(30000);
  await context.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (route) => { outside.push(route.request().url().slice(0, 120)); return route.abort(); });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:8090/', { waitUntil: 'networkidle', timeout: 180000 });
  return { context, page };
};
const words = async (page) => (await page.locator('body').innerText()).replace(/\s+/g, ' ');
try {
  const { context, page } = await open();
  await page.getByRole('button', { name: /I'm a teacher/ }).click();
  await page.getByRole('button', { name: /email and password/i }).click();
  await page.locator('input[type="email"]').fill('enavarro@walk.example.com');
  await page.locator('input[type="password"]').fill('walk-only-password');
  await page.locator('input[type="password"]').press('Enter');
  await page.getByText(/Instructor Dashboard/).waitFor({ timeout: 90000 });
  await page.waitForTimeout(5000);
  await page.evaluate(() => window.sessionStorage.setItem('mathmaster.liveChallenge.host.lastRoom', JSON.stringify({ roomId: 'walk-room-gone', savedAt: Date.now() })));
  await page.locator('button', { hasText: /^\W*Live Challenge$/ }).first().click();
  await page.waitForTimeout(10000);
  await page.screenshot({ path: path.join(shots, 'host-room-gone.png') });
  const seen = await words(page);
  const left = await page.evaluate(() => window.sessionStorage.getItem('mathmaster.liveChallenge.host.lastRoom'));
  note('L-1', '#911 host: a remembered room that is gone says so and is forgotten', /no longer available/i.test(seen) && !left, seen.match(/.{0,40}no longer available.{0,40}/i)?.[0] || seen.slice(-300));
  await context.close();
} catch (error) { note('L-1', '#911 host: a remembered room that is gone', false, String(error).split('\n')[0]); }
try {
  await store.doc('liveChallengeInvites/920001').set({ roomId: 'walk-room-gone', studentId: '920001', status: 'open', classId: 'c-walk-a', teacherEmail: 'enavarro@walk.example.com' });
  const { context, page } = await open();
  await page.getByRole('button', { name: /I'm a student/ }).click();
  await page.locator('input[type="text"], input:not([type])').first().fill('920001');
  await page.locator('input[type="password"]').first().fill('2468');
  await page.locator('input[type="password"]').first().press('Enter');
  await page.waitForTimeout(15000);
  await page.screenshot({ path: path.join(shots, 'student-room-gone.png') });
  const before = await words(page);
  console.log('SEEN student home', before.slice(0, 500));
  const join = page.getByRole('button', { name: /join|live challenge/i }).filter({ visible: true }).first();
  if (await join.count()) {
    await join.click(); await page.waitForTimeout(10000);
    await page.screenshot({ path: path.join(shots, 'student-room-gone-2.png') });
    console.log('SEEN student after press', (await words(page)).slice(0, 600));
  }
  await context.close();
} catch (error) { console.log('SEEN student error', String(error).split('\n')[0]); }
await store.doc('liveChallengeInvites/920001').delete();
await browser.close();
console.log('outside', outside.length);
fs.writeFileSync(path.join(shots, 'targets.json'), JSON.stringify(results, null, 1));
console.log(`${results.filter((r) => r.result === 'FAULT').length} FAULT of ${results.length}`);
process.exit(0);
