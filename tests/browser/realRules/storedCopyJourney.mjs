// WHAT A BROWSER KEEPS OF A TEACHER'S RECORDS GOES WITH THE SIGN-OUT, AND WITH A STUDENT WHO LEAVES.
//
//   npm run test:stored-copy-browser:emulator
//
// The real app, the real Firestore library and its real store in a real browser (realRulesSchool.mjs), because
// src/app/teacher/storedCopy.js reads and deletes that store by the names the library gives it: a new version of
// the library that named them otherwise would fail here and nowhere else.
//
//   1. A teacher signs in, opens Grades, signs out: nothing is kept, and signing in again works.
//   2. A student is moved to another teacher: on the next opening Home deletes what was kept, once, and the student
//      is not in what is read again.
//   3. Two tabs: signing out in one takes the other with it, and nothing is kept.
//      A tab with a sign-in of its own is left alone (4); the last to sign out leaves nothing.
//   5. Another account's unsent work is in the store: signing out keeps it. Once it has gone, the next Home deletes.
//   6. A student signs out: their browser keeps what it kept before.
//   7. The code that deletes never arrives: signed out in a moment all the same, and the next Home deletes.
//   8. Something typed on Home, and its box left: Home does not load again over it. The next visit to Home does.
//
// Exit code 1 on any finding.
import { TEACHER_EMAIL } from '../teacherWorkflow/fixture.js';
import { PIN, newSchoolPage, openRealRulesSchool, signInStudent } from './realRulesSchool.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const PASSWORD = 'harness-only';
const MOVED = '910002';
const STUDENT = '910003';
const COLLEAGUE = 'second.teacher@harness.example';

const ONLY = process.env.STORED_COPY_ONLY || '';
const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${ok || !detail ? '' : ` — ${detail}`}`);
  if (!ok) failures.push(label);
};

const school = await openRealRulesSchool({ pinStudents: [STUDENT] });
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
const browser = await chromium.launch(launch);

/** What the browser keeps, read without the app: every stored record's path, or null when there is no store. */
const kept = (page) => page.evaluate(async () => {
  const entry = (await indexedDB.databases()).find(({ name }) => /^firestore\/.*\/main$/.test(name));
  if (!entry) return null;
  const db = await new Promise((resolve, reject) => { const r = indexedDB.open(entry.name); r.onupgradeneeded = () => r.transaction.abort(); r.onsuccess = () => resolve(r.result); r.onerror = () => (r.error?.name === 'AbortError' ? resolve(null) : reject(r.error)); });
  if (!db) return null; // deleted as this asked: opening it must not make an empty one
  try {
    const all = await new Promise((resolve, reject) => { const r = db.transaction('remoteDocumentsV14').objectStore('remoteDocumentsV14').getAll(); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });
    return all.filter((record) => record.document).map((record) => [...record.prefixPath, record.collectionGroup, record.documentId].join('/'));
  } finally { db.close(); }
});
const mark = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('mathmaster.storedCopy.v1')));
const until = async (read, ok, ms = 20_000) => {
  const end = Date.now() + ms;
  let last;
  while (Date.now() < end) {
    last = await read().catch(() => undefined);
    if (last !== undefined && ok(last)) return last;
    await new Promise((resolve) => { setTimeout(resolve, 200); });
  }
  return last;
};
const loadsOf = (page) => { const seen = { count: 0 }; page.on('load', () => { seen.count += 1; }); return seen; };
const atSignIn = (page) => page.getByPlaceholder('e.g. S1042').first().or(page.locator('.mm-login__submit').first()).or(page.getByText('Use email and password instead')).first().waitFor({ timeout: 60_000 });
const home = (page) => page.getByRole('button', { name: /^Log Out$/i }).first().waitFor({ timeout: 120_000 });
const signInTeacher = async (page, { remember = false } = {}) => {
  await page.goto(`${school.origin}/`, { timeout: 180_000 });
  await page.getByRole('button', { name: "I'm a teacher" }).click({ timeout: 180_000 });
  await page.getByRole('button', { name: 'Use email and password instead' }).click();
  await page.getByPlaceholder('you@school.org').fill(TEACHER_EMAIL);
  await page.locator('input[name="password"]').fill(PASSWORD);
  if (remember) await page.getByRole('checkbox').first().check();
  await page.locator('.mm-login__submit').first().click();
  await home(page);
};
const openGrades = async (page) => {
  await page.getByRole('button', { name: /^(Grades|Gradebook)/ }).first().click();
  return until(() => kept(page), (paths) => paths?.some((path) => path.startsWith(`grades/${MOVED}`)));
};
const goHome = (page) => page.getByRole('button', { name: /^(Home|Today)/ }).first().click();
const logOut = (page) => page.getByRole('button', { name: /^Log Out$/i }).first().click();
const gone = (paths) => paths === null || paths.length === 0;

try {
  await school.adminAuth.createUser({ uid: 'harness-teacher-uid', email: TEACHER_EMAIL, emailVerified: true, password: PASSWORD });
  const during = async (name, run) => {
    if (ONLY && !ONLY.includes(name[0])) return;
    console.log(`\n== ${name}`);
    await school.seed();
    await school.db.doc(`teacherDirectory/${TEACHER_EMAIL}`).set({ email: TEACHER_EMAIL, active: true });
    const { context, page } = await newSchoolPage(browser);
    try { await run(page, context); } catch (error) { if (process.env.REAL_RULES_SHOTS) await Promise.all(context.pages().map((each, index) => each.screenshot({ path: `${process.env.REAL_RULES_SHOTS}/${name.slice(0, 1)}-${index}.png` }).catch(() => {}))); console.log(page.realRules.refusals.slice(0, 4), page.realRules.pageErrors.slice(0, 4)); check(false, `${name}: ran to its end`, String(error?.message || error).slice(0, 400)); } finally { await context.close(); }
  };

  await during('1. signing out', async (page) => {
    await signInTeacher(page);
    check((await openGrades(page))?.some((path) => path.startsWith(`grades/${MOVED}`)), 'the browser keeps a student\'s record after Grades is opened');
    const loads = loadsOf(page);
    await logOut(page);
    const left = await until(() => kept(page), (paths) => gone(paths) && loads.count > 0);
    check(gone(left), 'after signing out nothing is kept', `${left?.length} records`);
    await atSignIn(page);
    check(loads.count === 1, 'the sign-in page loaded once', `${loads.count}`);
    check(await mark(page) === null, 'nothing is owed, and no student id is remembered');
    await signInTeacher(page);
    check(true, 'signing in again works');
  });

  await during('2. a student moves to another teacher', async (page) => {
    await signInTeacher(page);
    await openGrades(page);
    await goHome(page);
    const had = await until(() => mark(page), (value) => value?.ids?.includes(MOVED));
    check(had?.ids?.includes(MOVED) && !had.due, 'Home remembers the students it had');
    await school.db.doc(`grades/${MOVED}`).update({ assignedTeacherEmail: COLLEAGUE, classId: 'c-colleague-p3', classPeriod: 'Period 3' });
    const loads = loadsOf(page);
    await page.reload();
    await home(page);
    await until(async () => loads.count, (count) => count >= 2, 30_000);
    check(loads.count === 2, 'the next opening loads the page again, once', `${loads.count}`);
    await home(page);
    const now = await mark(page);
    check(now && !now.ids.includes(MOVED) && !now.due, 'the student is no longer remembered, and nothing is owed', JSON.stringify(now)?.slice(0, 200));
    await page.getByRole('button', { name: /^(Grades|Gradebook)/ }).first().click();
    const again = await until(() => kept(page), (paths) => paths?.some((path) => path.startsWith('grades/')));
    check(again?.some((path) => path.startsWith('grades/')) && !again.some((path) => path.split('/').includes(MOVED)), 'what is read again has the others and not that student', String(again?.filter((path) => path.includes(MOVED))));
    await goHome(page);
    await page.waitForTimeout(7000);
    check(loads.count === 2, 'and it does not load again', `${loads.count}`);
  });

  await during('3. two tabs', async (page, context) => {
    // Kept signed in, and each tab opened so: one sign-in for both. (Loaded again before the second opens: a tab
    // opened beside the one that typed the sign-in is refused its account here, with or without storedCopy.js.)
    await signInTeacher(page, { remember: true });
    await page.reload();
    await home(page);
    await openGrades(page);
    const other = await context.newPage();
    await other.goto(`${school.origin}/`, { timeout: 180_000 });
    await home(other);
    await other.waitForTimeout(8000); // the other tab's own copy of the module has loaded
    await logOut(page);
    const left = await until(() => kept(page), gone);
    check(gone(left), 'after signing out in one, nothing is kept', `${left?.length} records`);
    await atSignIn(other);
    check(true, 'the other tab is at the sign-in page');
  });

  await during('4. two tabs, each signed in for itself', async (page, context) => {
    await signInTeacher(page);
    await openGrades(page);
    const other = await context.newPage();
    await signInTeacher(other);
    await other.waitForTimeout(8000);
    const loads = loadsOf(other);
    await logOut(page);
    await atSignIn(page);
    await page.waitForTimeout(6000);
    check((await kept(other))?.length > 0 && loads.count === 0, 'signing out in one leaves the other as it was');
    check((await openGrades(other))?.length > 0, 'the other still reads');
    await logOut(other);
    const left = await until(() => kept(other), gone);
    check(gone(left), 'signing out in the last one leaves nothing', `${left?.length} records`);
  });

  await during('5. unsent work of another account', async (page) => {
    await signInTeacher(page);
    await openGrades(page);
    const unsent = (add) => page.evaluate(async (put) => {
      const { name } = (await indexedDB.databases()).find((entry) => /^firestore\/.*\/main$/.test(entry.name));
      const db = await new Promise((resolve) => { const r = indexedDB.open(name); r.onsuccess = () => resolve(r.result); });
      const change = db.transaction('mutations', 'readwrite');
      if (put) change.objectStore('mutations').add({ userId: 'student:somebody', batchId: 987654, localWriteTimeMs: Date.now(), baseMutations: [], mutations: [] });
      else change.objectStore('mutations').clear();
      await new Promise((resolve) => { change.oncomplete = resolve; });
      db.close();
    }, add);
    await unsent(true);
    await logOut(page);
    await atSignIn(page);
    await page.waitForTimeout(2000);
    check((await kept(page))?.length > 0, 'signing out keeps the store');
    check((await mark(page))?.due === true && (await mark(page)).ids.length === 0, 'the delete is owed, with no student id kept');
    await unsent(false);
    const loads = loadsOf(page);
    await signInTeacher(page);
    await until(async () => loads.count, (count) => count >= 2, 30_000);
    await home(page);
    check(!(await mark(page))?.due, 'once it has gone, the next Home deletes');
  });

  await during('6. a student signs out', async (page) => {
    await signInStudent(page, { studentId: STUDENT, pin: PIN });
    await until(() => kept(page), (paths) => paths?.length > 0);
    const loads = loadsOf(page);
    await page.getByText('Log Out').first().click();
    await atSignIn(page);
    await page.waitForTimeout(2000);
    check((await kept(page))?.length > 0 && loads.count === 0 && await mark(page) === null, 'nothing about a student\'s browser changes');
  });

  await during('7. the code that deletes never arrives', async (page) => {
    await page.route('**/teacher/storedCopy.js*', () => {}); // asked for, never answered
    await signInTeacher(page);
    await openGrades(page);
    const from = Date.now();
    await logOut(page);
    await atSignIn(page);
    check(Date.now() - from < 5000, 'signed out in a moment', `${Date.now() - from} ms`);
    check((await kept(page))?.length > 0 && (await mark(page))?.due === true, 'what is kept is still there, and owed');
    await page.unroute('**/teacher/storedCopy.js*');
    await page.reload();
    const loads = loadsOf(page);
    await signInTeacher(page);
    await until(async () => loads.count, (count) => count >= 2, 30_000);
    await home(page);
    check(loads.count === 2 && !(await mark(page))?.due, 'the next Home deletes', `${loads.count} loads`);
  });

  await during('8. something typed on Home', async (page) => {
    await signInTeacher(page);
    await openGrades(page);
    await page.evaluate(() => localStorage.setItem('mathmaster.storedCopy.v1', '{"ids":[],"due":true}'));
    const loads = loadsOf(page);
    await goHome(page);
    await page.waitForTimeout(1500); // Home is open, and its check has not come yet
    // In a box of the page's own making, so that this does not hang on what Home shows today; then left.
    await page.evaluate(() => { const box = document.createElement('textarea'); box.id = 'typed-here'; document.body.append(box); });
    await page.locator('#typed-here').pressSequentially('An answer');
    await page.evaluate(() => document.activeElement.blur());
    await page.waitForTimeout(12_000);
    check(loads.count === 0 && await page.locator('#typed-here').inputValue() === 'An answer', 'what was typed is still there', `${loads.count} loads`);
    check((await mark(page))?.due === true, 'the delete is still owed');
    await page.getByRole('button', { name: /^(Grades|Gradebook)/ }).first().click();
    await goHome(page);
    await until(async () => loads.count, (count) => count >= 1, 30_000);
    await home(page);
    check(loads.count === 1 && !(await mark(page))?.due, 'the next visit to Home deletes', `${loads.count} loads`);
  });
} catch (error) {
  check(false, 'the journey ran to its end', String(error?.stack || error));
} finally {
  await browser.close();
  await school.close();
}
console.log(failures.length ? `\n${failures.length} finding(s):\n${failures.map((line) => `  - ${line}`).join('\n')}` : '\nWhat is kept goes when it should, and stays when it must.');
process.exit(failures.length ? 1 : 0);
