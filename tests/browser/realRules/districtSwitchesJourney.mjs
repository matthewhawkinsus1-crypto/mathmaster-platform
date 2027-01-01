// THE FIRST DISTRICT'S STUDENTS, TEACHER AND ADMINISTRATOR WITH THE BROWSER'S TWO DISTRICT SWITCHES ON,
// AND A MADE-UP SECOND DISTRICT BESIDE THEM.
//
//   npm run test:district-switches-browser:emulator
//
// The real app, a real sign-in and real rules (realRulesSchool.mjs). The switches are the ones the build ships
// (src/platform/district/browserCarriesDistrict.js: vite.config.mjs here reads them), and the journey stops at once
// if they are off. Every account is labelled with its district by the real sign-in callables, and the school is
// stamped, as the backfill leaves a real one. Two students, the teacher and the root administrator are signed in side
// by side, once for each set of rules:
//
//   today's rules        firestore.rules with its district flag off: what a school meets on the day the switches ship;
//   the district's rules the same file with its flag on: what the lists' switch is for. Every list that does not ask as
//                        those rules need is refused, so a screen that forgot shows here.
//
//   S  a student signs in, is offered the lesson, opens it, types and submits an answer
//   Q  another student leaves their teacher a question
//   T  the teacher opens every page of the menu, and records a contact with a family
//   A  the root administrator opens every page of the menu
//
// And the district's settings (src/platform/district/ownSettingsSwitch.js), in the position the build ships, or
// REAL_RULES_OWN_SETTINGS=saveBoth|readOwn: the district's own bell schedule carries a mark the shared one does not, so
// who reads it is seen; the teacher then saves the schedule, and both documents are equal, with the mark of the one
// that was read.
//
// Then, for everyone: nothing refused, no error on a page, and no request off this machine. Nothing of the made-up
// district is in the browser's own store, whichever rules are loaded: its lesson names the first district's class, which
// any browser of that district could write. Nor is it on any page, or in anything the server answers: release R2 holds
// the server's listSignInAccess to the caller's own district, the root administrator's too.
// And in the database: every top-level record of a district carries one, and no record under a roster row does.
//
// Exit code 1 on any finding. REAL_RULES_SHOTS=<dir> saves screenshots; DISTRICT_JOURNEY_RULES=today|district runs one.
import { mkdirSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { ROOT_ADMIN_EMAIL } from '../../support/standInAdministrator.mjs';
import { TEACHER_EMAIL } from '../teacherWorkflow/fixture.js';
import { STUDENT_HOME, newSchoolPage, openRealRulesSchool, probe, signInStudent } from './realRulesSchool.mjs';
import { BROWSER_CARRIES_DISTRICT, QUERIES_ASK_BY_DISTRICT } from '../../../src/platform/district/browserCarriesDistrict.js';
import { OWN_SETTINGS } from '../../../src/platform/district/ownSettingsSwitch.js';
import { DISTRICT_FIELD, placeIsStamped, standInDistrictTenancyForTest } from '../../../functions/shared/districtTenancy.mjs';
import { CURRENT_DISTRICT_ID } from '../../../functions/shared/districtProfileData.mjs';

const { chromium } = await import('../guardedBrowser.mjs');

// The position the built app runs in (vite.config.mjs).
const POSITION = process.env.REAL_RULES_OWN_SETTINGS || OWN_SETTINGS;
if (!['saveBoth', 'readOwn'].includes(POSITION)) throw new Error('This journey is for a build that saves the district\'s own settings.');
if (!BROWSER_CARRIES_DISTRICT || !QUERIES_ASK_BY_DISTRICT) throw new Error('This journey is for a build that ships both district switches on.');
// The sign-in labels each account, and each request goes by its account's district: what release R2 turns on.
standInDistrictTenancyForTest({ issueDistrictClaim: true, requestDistrictFromAccount: true });

const SHOTS = process.env.REAL_RULES_SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const PASSWORD = 'harness-only';
const STUDENT = '910002';
const ASKER = '910020';
const LESSON = 'a-today';
const NEIGHBOUR = 'made-up-neighbour';
const NEIGHBOUR_WORDS = 'Neighbour District';
// The district's own bell schedule.
const OWN_SCHEDULE = `districts/${CURRENT_DISTRICT_ID}/settings/classSchedule`;
const MISSING = { refused: 'permission-denied' };

/** The made-up district: its lesson names the first district's class, and its class and student sit beside theirs. */
const neighbours = (fixture) => ({
  'assignments/nb-lesson': { ...fixture[`assignments/${LESSON}`], title: `${NEIGHBOUR_WORDS} Lesson`, teacherEmail: 'teacher@neighbour.example', [DISTRICT_FIELD]: NEIGHBOUR },
  'classes/nb-class': { ...fixture['classes/c-alg2-p3'], name: `${NEIGHBOUR_WORDS} Class`, teacherOfRecord: 'teacher@neighbour.example', [DISTRICT_FIELD]: NEIGHBOUR },
  'grades/990001': { ...fixture[`grades/${STUDENT}`], displayName: `${NEIGHBOUR_WORDS} Student`, firstName: NEIGHBOUR_WORDS, lastName: 'Student', classId: 'nb-class', assignedTeacherEmail: 'teacher@neighbour.example', [DISTRICT_FIELD]: NEIGHBOUR },
});

const RULES = [
  { key: 'today', name: 'today\'s rules', enforced: false, flag: { enforced: false } },
  // As the flag's own tool writes it (scripts/set-district-rules-flag.mjs), with the district the shared settings are.
  { key: 'district', name: 'the district\'s rules', enforced: true, flag: { enforced: true, sharedSettingsDistrict: CURRENT_DISTRICT_ID } },
].filter(({ key }) => !process.env.DISTRICT_JOURNEY_RULES || process.env.DISTRICT_JOURNEY_RULES === key);

const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${ok || !detail ? '' : ` — ${detail}`}`);
  if (!ok) failures.push(`${label}${detail ? `: ${detail}` : ''}`);
};

const school = await openRealRulesSchool({ pinStudents: [STUDENT, ASKER] });
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
const browser = await chromium.launch(launch);

const signInStaff = async (page, email) => {
  await page.goto(`${school.origin}/`, { timeout: 180_000 });
  await page.getByRole('button', { name: "I'm a teacher" }).click({ timeout: 180_000 });
  await page.getByRole('button', { name: 'Use email and password instead' }).click();
  await page.getByPlaceholder('you@school.org').fill(email);
  await page.locator('input[name="password"]').fill(PASSWORD);
  await page.locator('.mm-login__submit').first().click();
  await page.getByRole('button', { name: /^Log Out$/i }).first().waitFor({ timeout: 120_000 });
};
const labelOf = async (uid) => (await school.adminAuth.getUser(uid)).customClaims?.[DISTRICT_FIELD];
/** The paths this browser's Firestore keeps (its own store, read without the app). */
const kept = (page) => page.evaluate(async () => {
  const entry = (await indexedDB.databases()).find(({ name }) => /^firestore\/.*\/main$/.test(name));
  const db = await new Promise((resolve, reject) => { const r = indexedDB.open(entry.name); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });
  const all = await new Promise((resolve, reject) => { const r = db.transaction('remoteDocumentsV14').objectStore('remoteDocumentsV14').getAll(); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });
  db.close();
  return all.filter((record) => record.document).map((record) => [...record.prefixPath, record.collectionGroup, record.documentId].join('/'));
});
const showsNeighbour = (page) => page.evaluate((words) => document.body.innerText.includes(words), NEIGHBOUR_WORDS);

/** Every page of the teacher's menu, one after another; the names of those that showed the made-up district. */
const walkTheMenu = async (page, seen) => {
  const menu = page.locator('nav, aside').first().getByRole('button');
  const names = (await menu.allInnerTexts()).map((text) => text.replace(/[^\p{L}\p{N}&, ]/gu, ' ').replace(/\s+/g, ' ').trim());
  for (const [index, name] of names.entries()) {
    if (!name) continue; // the button that folds the menu away
    // eslint-disable-next-line no-await-in-loop
    await menu.nth(index).evaluate((button) => button.click()); // some pages lay a sheet of their own over the menu
    // eslint-disable-next-line no-await-in-loop
    await page.waitForTimeout(1200); // its own reads go out and are answered
    // eslint-disable-next-line no-await-in-loop
    if (await showsNeighbour(page)) seen.push(name);
  }
  return names.filter(Boolean);
};

const PEOPLE = {
  student: async (page, say) => {
    await signInStudent(page, { studentId: STUDENT });
    say(await labelOf(`student:${STUDENT}`) === CURRENT_DISTRICT_ID, 'the sign-in labelled the student');
    await page.getByRole('button', { name: /^(Continue|Resume Question|Start)/ }).first().click({ timeout: 60_000 });
    await page.locator('.mathmaster-question-stage').first().waitFor({ timeout: 60_000 });
    say(true, 'the student is offered the lesson and opens it');
    say(!(await showsNeighbour(page)), 'the student sees nothing of the made-up district');
    const box = page.locator('.mathmaster-question-stage math-field, .mathmaster-question-stage input[type="text"]').first();
    await box.click({ timeout: 20_000 });
    await page.keyboard.type('3/4', { delay: 60 });
    await page.waitForTimeout(3000); // what is typed is kept on the server
    await page.getByRole('button', { name: /^Submit/ }).first().click({ timeout: 20_000 });
    await page.waitForTimeout(4000);
    // What was typed is in the stored draft, whatever became of the save that first made it (tests/support/realRulesPageRefusals.mjs).
    const draft = (await school.db.doc(`studentWorkspaceDrafts/${STUDENT}__${LESSON}`).get()).data();
    const typed = (draft?.entries || []).map(({ valueJson }) => String(valueJson));
    say(typed.some((value) => value.replace(/\\/g, '').includes('frac34')) && draft[DISTRICT_FIELD] === CURRENT_DISTRICT_ID, 'what the student typed is in the stored draft, with the district', JSON.stringify(typed).slice(0, 300));
  },
  asker: async (page, say) => {
    await signInStudent(page, { studentId: ASKER });
    await page.locator(STUDENT_HOME).getByRole('button', { name: /^(Continue|Resume Question|Start)/ }).first().click({ timeout: 60_000 });
    const help = page.locator('[data-hint-control]:visible').first();
    await help.waitFor({ timeout: 60_000 });
    if ((await help.getAttribute('aria-expanded')) !== 'true') await help.click();
    const panel = page.locator('[data-hint-panel]:visible').first();
    await panel.getByRole('button', { name: /Leave a question for my teacher/ }).click({ timeout: 20_000 });
    await panel.getByLabel('Your question for your teacher').fill('Why do I divide both sides?');
    await panel.getByRole('button', { name: 'Send to my teacher' }).click();
    const waiting = panel.locator('[data-ask-teacher-status="waiting"]');
    const notSent = panel.getByRole('alert').filter({ hasText: 'could not be sent' });
    await waiting.or(notSent).first().waitFor({ timeout: 20_000 });
    // This school's day is not the emulator's, so the rules refuse the minutes a lesson counts (engagementMinutes),
    // and a refusal closes the browser's write channel. A question stored in that instant is sent a second time and
    // refused as a repeat: the page says it was not sent, over a question that is. The student saves it once more.
    // A question the rules really refuse is never stored, and fails here either way.
    if (await notSent.count()) {
      console.log('     the question was stored, sent again by the browser and refused as a repeat: saved once more');
      await panel.getByRole('button', { name: 'Save my question' }).click({ timeout: 20_000 });
      await waiting.waitFor({ timeout: 20_000 });
    }
    const stored = (await school.db.collection('askTeacherQuestions').where('studentId', '==', ASKER).get()).docs.map((entry) => entry.data());
    say(stored.length === 1 && stored[0].text === 'Why do I divide both sides?' && stored[0][DISTRICT_FIELD] === CURRENT_DISTRICT_ID, 'a student leaves the teacher a question, and it is stored with the district', JSON.stringify(stored).slice(0, 300));
  },
  teacher: async (page, say) => {
    await signInStaff(page, TEACHER_EMAIL);
    say(await labelOf('harness-teacher-uid') === CURRENT_DISTRICT_ID, 'the sign-in labelled the teacher');
    const seen = [];
    const pages = await walkTheMenu(page, seen);
    say(pages.length > 15 && seen.length === 0, 'the teacher opens every page of the menu, and none shows the made-up district', `${pages.length} pages; shown on ${seen.join(', ')}`);
    await page.locator('nav, aside').first().getByRole('button', { name: /Parent Contacts/ }).click();
    const form = page.locator('form', { has: page.getByRole('button', { name: 'Save contact' }) });
    await form.locator('select[required]').selectOption({ index: 1 }, { timeout: 20_000 });
    await form.locator('textarea').nth(0).fill('Asked about the missing lesson.');
    await form.locator('textarea').nth(1).fill('Left a message.');
    await form.getByRole('button', { name: 'Save contact' }).click();
    await page.getByText('No contacts recorded yet.').waitFor({ state: 'detached', timeout: 20_000 });
    // The list shows the browser's own copy before the server answers, so the record is looked for in the store.
    let stored = [];
    for (let left = 40; left > 0 && !stored.length; left -= 1) {
      // eslint-disable-next-line no-await-in-loop
      stored = (await school.db.collection('parentContactLogs').get()).docs;
      // eslint-disable-next-line no-await-in-loop
      if (!stored.length) await page.waitForTimeout(500);
    }
    say(stored.length === 1 && stored[0].data()[DISTRICT_FIELD] === CURRENT_DISTRICT_ID, 'the teacher records a contact with a family, and it is stored with the district', `${stored.length} stored`);
    page.on('dialog', (dialog) => dialog.accept());
    await page.evaluate(() => [...document.querySelectorAll('nav button, aside button')].find((button) => /Class.*(Setting|Schedule)|Bell/i.test(button.innerText))?.click());
    await page.getByRole('button', { name: /^Save.*Schedule/i }).first().click({ timeout: 20_000 });
    await page.getByText('A/B schedule saved').first().waitFor({ timeout: 20_000 });
    const [own, shared] = (await Promise.all([OWN_SCHEDULE, 'settings/classSchedule'].map((path) => school.db.doc(path).get()))).map((entry) => entry.data());
    say(isDeepStrictEqual(own, shared) && own.ownMark === (POSITION === 'readOwn' ? 'own' : undefined), `the teacher saves the bell schedule, and the district's own copy and the shared one are equal (${POSITION})`, JSON.stringify([own?.ownMark, shared?.ownMark]));
  },
  administrator: async (page, say) => {
    await signInStaff(page, ROOT_ADMIN_EMAIL);
    say(await labelOf('harness-admin-uid') === CURRENT_DISTRICT_ID, 'the sign-in labelled the administrator');
    const seen = [];
    const pages = await walkTheMenu(page, seen);
    say(pages.length > 15 && seen.length === 0, 'the administrator opens every page of the menu, and none shows the made-up district', `${pages.length} pages; shown on ${seen.join(', ')}`);
  },
};

/** Every record in the database, as [path, data], one level under a roster row included. */
const everyRecord = async () => {
  const found = [];
  for (const collection of await school.db.listCollections()) {
    const { docs } = await collection.get(); // eslint-disable-line no-await-in-loop
    docs.forEach((entry) => found.push([entry.ref.path, entry.data()]));
    if (collection.id === 'grades') {
      const under = await Promise.all(docs.map(async (entry) => Promise.all((await entry.ref.listCollections()).map((each) => each.get())))); // eslint-disable-line no-await-in-loop
      under.flat().forEach((snapshot) => snapshot.docs.forEach((entry) => found.push([entry.ref.path, entry.data()])));
    }
  }
  return found;
};

try {
  for (const [uid, email] of [['harness-teacher-uid', TEACHER_EMAIL], ['harness-admin-uid', ROOT_ADMIN_EMAIL]]) {
    await school.adminAuth.createUser({ uid, email, emailVerified: true, password: PASSWORD }); // eslint-disable-line no-await-in-loop
  }
  for (const rules of RULES) {
    console.log(`\n== ${rules.name}`);
    /* eslint-disable no-await-in-loop */
    const fixture = await school.seed();
    const extra = neighbours(fixture);
    await Promise.all([
      ...Object.entries(extra).map(([path, data]) => school.db.doc(path).set(JSON.parse(JSON.stringify(data)))),
      ...[TEACHER_EMAIL, ROOT_ADMIN_EMAIL].map((email) => school.db.doc(`teacherDirectory/${email}`).set({ email, active: true, [DISTRICT_FIELD]: CURRENT_DISTRICT_ID })),
      // The harness gives each student a PIN as it was before stamping: labelled here, as the backfill labels it.
      ...(await school.db.collection('studentCredentials').get()).docs.map((entry) => entry.ref.update({ [DISTRICT_FIELD]: CURRENT_DISTRICT_ID })),
      school.db.doc('platformFlags/districtTenancy').set(rules.flag),
      school.db.doc(OWN_SCHEDULE).set({ ...JSON.parse(JSON.stringify(fixture['settings/classSchedule'])), ownMark: 'own' }),
    ]);
    const before = new Set((await everyRecord()).map(([path]) => path));
    await Promise.all(Object.entries(PEOPLE).map(async ([who, run]) => {
      const { context, page } = await newSchoolPage(browser);
      const say = (ok, label, detail) => check(ok, `${rules.name}: ${label}`, detail);
      const answered = new Set();
      page.on('response', async (response) => {
        const name = /\/us-central1\/(\w+)$/.exec(response.url())?.[1];
        if (name && (await response.text().catch(() => '')).includes(NEIGHBOUR_WORDS)) answered.add(name);
      });
      try {
        await run(page, say);
        const paths = await kept(page);
        say(paths.some((path) => path.startsWith('assignments/')) && !paths.some((path) => /(^|\/)(nb-|990001)/.test(path)), `${who}: the browser keeps lessons, and nothing of the made-up district`, `${paths.length} records; ${paths.filter((path) => /(^|\/)(nb-|990001)/.test(path)).join(', ')}`);
        // A teacher's browser keeps what it saved, in either position.
        say(paths.includes(OWN_SCHEDULE) === (POSITION === 'readOwn' || who === 'teacher'), `${who}: the district's own bell schedule is read exactly in readOwn (${POSITION})`, paths.filter((path) => /settings\//.test(path)).join(', '));
        say(answered.size === 0, `${who}: the server answers with nothing of the made-up district`, [...answered].join(', '));
        // The rules in force, asked with this browser's own token: the made-up district's lesson.
        if (who === 'student') {
          const answer = await probe(page, 'readOne', 'assignments/nb-lesson');
          say(JSON.stringify(answer) === JSON.stringify(rules.enforced ? MISSING : { exists: true }), rules.enforced ? 'the rules refuse the made-up district\'s lesson' : 'the rules do not look at districts yet', JSON.stringify(answer));
        }
      } catch (error) {
        say(false, `${who}: ran to its end`, String(error?.message || error).slice(0, 400));
      }
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/${rules.key}-${who}.png` }).catch(() => {});
      await page.realRules.settled();
      const { refusals, pageErrors, askedOutside } = page.realRules;
      say(refusals.length === 0, `${who}: nothing refused`, [...new Set(refusals)].slice(0, 5).join(' | '));
      say(pageErrors.length === 0 && askedOutside.length === 0, `${who}: no error on a page, and nothing asked for off this machine`, [...pageErrors, ...askedOutside].slice(0, 5).join(' | '));
      await context.close();
    }));
    const records = await everyRecord();
    const made = records.filter(([path]) => !before.has(path)).map(([path]) => path);
    console.log(`     new records: ${[...new Set(made.map((path) => path.split('/').filter((part, index) => index % 2 === 0).join('/')))].sort().join(', ')}`);
    const without = records.filter(([path, data]) => placeIsStamped(path) && !data[DISTRICT_FIELD]).map(([path]) => path);
    check(without.length === 0, `${rules.name}: every record of a district carries one`, without.join(', '));
    const under = records.filter(([path, data]) => path.split('/').length > 2 && Object.hasOwn(data, DISTRICT_FIELD)).map(([path]) => path);
    check(under.length === 0, `${rules.name}: no record under a roster row carries one`, under.join(', '));
    for (const collection of ['parentContactLogs', 'askTeacherQuestions', 'studentWorkspaceDrafts', 'presence']) {
      check(made.some((path) => path.startsWith(`${collection}/`)) || records.some(([path]) => path.startsWith(`${collection}/`)), `${rules.name}: ${collection} was written`);
    }
    /* eslint-enable no-await-in-loop */
  }
} catch (error) {
  check(false, 'the journey ran to its end', String(error?.stack || error));
} finally {
  await browser.close();
  await school.close();
}

console.log(failures.length ? `\n${failures.length} finding(s):\n${failures.map((line) => `  - ${line}`).join('\n')}` : '\nThe first district works with the browser\'s district switches on, under both sets of rules, and sees nothing of the made-up one.');
process.exit(failures.length ? 1 : 0);
