// THE DEMO DISTRICT IN A REAL BROWSER, UNDER THE TWO-DISTRICT RULES, WITH THE LATER RELEASES ON.
//
//   npm run test:demo-district-browser:emulator
//
// Beside the harness's made-up school (district one, every record stamped) stands the demo district, with one teacher,
// one class, one student and one lesson. The rules are firestore.rules with the district flag on, the browser's
// two district switches are on, and the server's are read as on (tests/integration/demoDistrictRehearsal/laterSwitchesOn.mjs).
//   - the demo's student types an ID and PIN, sees the demo lesson and opens it to a question;
//   - the demo's teacher opens the teacher's screens: their class and lesson, and no name of district one on any of them;
//   - district one's teacher opens the same screens: no name of the demo on any of them.
// It prints what each screen shows and which refusals the app logs. DEMO_DISTRICT_SHOTS=<dir> saves pictures.
// Exit code 1 on any finding. What it does not try: sign-in with Google (the teacher is handed a token), a phone.
import { mkdirSync, readFileSync } from 'node:fs';
import { ROOT_ADMIN_EMAIL } from '../../support/standInAdministrator.mjs';
import { newSchoolPage, openRealRulesSchool, probe, repo, signInStudent } from './realRulesSchool.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const { CURRENT_DISTRICT_ID, DISTRICT_PROFILE_DATA } = await import('../../../functions/shared/districtProfileData.mjs');
const { buildDistrictProfile } = await import('../../../functions/shared/districtProfile.mjs');
const { placeIsStamped } = await import('../../../functions/shared/districtTenancy.mjs');
const { districtRecordWrites } = await import('../../../scripts/lib/districtRecordWriter.mjs');
const { demoSettingsDocuments } = await import('../../../scripts/lib/demoSettings.mjs');

const SHOTS = process.env.DEMO_DISTRICT_SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const ONE = CURRENT_DISTRICT_ID;
const DEMO = 'mathmaster-demo';
const KID = '900000001';
const DEMO_TEACHER = 'one@demo.example.org';
const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? `: ${detail}` : ''}`);
  if (!ok) failures.push(label);
};

const school = await openRealRulesSchool({ pinStudents: [KID] });
const browser = await chromium.launch({ args: ['--no-sandbox'], ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
const shot = async (page, name) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` }); };

try {
  const fixture = await school.seed();
  const { db, adminAuth } = school;
  const put = (docPath, data) => db.doc(docPath).set(data);
  // District one: every record of the school says it.
  for (const docPath of Object.keys(fixture)) if (docPath.split('/').length === 2 && placeIsStamped(docPath)) await db.doc(docPath).set({ district: ONE }, { merge: true });
  const demoProfile = JSON.parse(readFileSync(`${repo}/tests/integration/demoDistrictRehearsal/demo-district.profile.json`, 'utf8'));
  for (const [id, data] of [[ONE, DISTRICT_PROFILE_DATA[ONE]], [DEMO, demoProfile]]) {
    const { id: _id, demo, retention: _retention, ...profile } = data;
    for (const write of districtRecordWrites(buildDistrictProfile(id, profile), demo ? { demo } : {})) await put(write.path, write.data);
  }
  await put('platformFlags/districtTenancy', { enforced: true, sharedSettingsDistrict: ONE });
  for (const { path: docPath, data } of demoSettingsDocuments(DEMO, [{ classId: 'demo-class', period: fixture['classes/c-alg2-p3'].period, course: 'algebra2', courseLevel: 'standard' }])) await put(docPath, data);
  // The demo district: the shapes of the fixture's own class, student and lesson, under its own ids.
  const like = (docPath) => structuredClone(JSON.parse(JSON.stringify(fixture[docPath])));
  await put(`teacherDirectory/${DEMO_TEACHER}`, { email: DEMO_TEACHER, active: true, accessLevel: 'teacher', district: DEMO });
  await put('classes/demo-class', { ...like('classes/c-alg2-p3'), classId: 'demo-class', name: 'Demo Algebra II', teacherOfRecord: DEMO_TEACHER, district: DEMO });
  await put(`grades/${KID}`, {
    firstName: 'Quincy', lastName: 'Fairlane', displayName: 'Quincy Fairlane', sisStudentId: KID, status: 'active', classId: 'demo-class',
    classPeriod: fixture['classes/c-alg2-p3'].period, assignedTeacherEmail: DEMO_TEACHER, profile: {}, gradesByAssignment: {}, district: DEMO,
  });
  await put(`studentAliases/${KID}`, { key: KID, studentId: KID, district: DEMO });
  await db.doc(`studentCredentials/${KID}`).set({ district: DEMO }, { merge: true });
  await put('assignments/demo-lesson', {
    ...fixture['assignments/a-today'], id: 'demo-lesson', title: 'Demo lesson: lines', assignedClassIds: ['demo-class'], createdBy: DEMO_TEACHER, teacherEmail: DEMO_TEACHER, district: DEMO,
  });

  const lessonsOfOne = Object.keys(fixture).filter((docPath) => /^assignments\/[^/]+$/.test(docPath)).map((docPath) => fixture[docPath].title);
  const namesOfOne = Object.keys(fixture).filter((docPath) => /^grades\/[^/]+$/.test(docPath)).map((docPath) => fixture[docPath].displayName || `${fixture[docPath].firstName} ${fixture[docPath].lastName}`).filter((name) => name && !/undefined/.test(name));
  const classesOfOne = Object.keys(fixture).filter((docPath) => /^classes\/[^/]+$/.test(docPath)).map((docPath) => fixture[docPath].name).filter((name) => name && name !== 'Demo Algebra II');
  // A lesson of the demo is a copy of a-today: its questions are the same, its title and people are not.
  const ofOne = [...new Set([...lessonsOfOne, ...namesOfOne, ...classesOfOne])];
  const ofDemo = ['Demo lesson', 'Demo Algebra', 'Quincy Fairlane', DEMO_TEACHER];

  /* the demo's student */
  {
    const { context, page } = await newSchoolPage(browser);
    await signInStudent(page, { studentId: KID });
    await page.getByText('Demo lesson: lines').first().waitFor({ timeout: 60_000 }).then(() => check(true, 'the demo student sees the demo lesson'), () => check(false, 'the demo student sees the demo lesson'));
    const text = await page.locator('body').innerText();
    check(!ofOne.some((word) => text.includes(word)), 'the demo student sees nothing of district one', ofOne.filter((word) => text.includes(word)).join(', '));
    await shot(page, 'demo-student-home');
    for (const place of ['assignments/a-today', 'grades/910002', 'classes/c-alg2-p3']) check((await probe(page, 'readOne', place)).refused === 'permission-denied', `the demo student is refused ${place}`);
    await page.getByRole('button', { name: /^(Continue|Resume Question|Start)/ }).first().click({ timeout: 60_000 });
    await page.locator('.mathmaster-question-stage').first().waitFor({ timeout: 60_000 }).then(() => check(true, 'the demo lesson opens to a question'), () => check(false, 'the demo lesson opens to a question'));
    await page.waitForTimeout(2000);
    await shot(page, 'demo-student-lesson');
    check(page.realRules.pageErrors.length === 0, 'the demo student: no error on the page', page.realRules.pageErrors.slice(0, 2).join(' | '));
    console.log(`     refusals the app logged for the demo student:\n${[...new Set(page.realRules.refusals)].map((line) => `       ${line}`).join('\n') || '       none'}`);
    await context.close();
  }

  /* a teacher of each district, on the same screens */
  const teacherOfOne = String(fixture['classes/c-alg2-p3'].teacherOfRecord);
  for (const [who, email, district, mine, theirs] of [['demo', DEMO_TEACHER, DEMO, ofDemo, ofOne], ['district one', teacherOfOne, ONE, ofOne, ofDemo]]) {
    if (email.toLowerCase() !== ROOT_ADMIN_EMAIL) await db.doc(`teacherDirectory/${email}`).set({ email, active: true, accessLevel: 'teacher', district }, { merge: true });
    const { uid } = await adminAuth.createUser({ email, emailVerified: true });
    const { context, page } = await newSchoolPage(browser);
    await page.goto(`${school.origin}/`, { timeout: 180_000 });
    await page.getByPlaceholder('e.g. S1042').first().waitFor({ timeout: 180_000 });
    const answered = await probe(page, 'signInWithToken', await adminAuth.createCustomToken(uid, { role: 'teacher', email, email_verified: true, district }));
    check(answered.uid === uid, `the ${who} teacher is signed in`, JSON.stringify(answered));
    await page.waitForTimeout(8000);
    const navigation = await page.locator('nav button, nav a, [role="tab"]').allInnerTexts();
    const names = [...new Set(navigation.map((name) => name.replace(/\s+/g, ' ').trim()).filter((name) => /^\p{Extended_Pictographic}/u.test(name)))]; // the menu's own places
    console.log(`     the ${who} teacher's places: ${names.join(' | ')}`);
    const seen = new Set();
    const crossed = {};
    for (const [index, name] of ['(first screen)', ...names].entries()) {
      if (index) {
        // The icon and the words are two elements: the words find the button.
        const button = page.locator('nav button, nav a, [role="tab"]').filter({ hasText: name.replace(/^[^\p{L}]+/u, '') }).first();
        // Math Tools Lab opens its first tool over the whole page: close it to reach the menu.
        const over = page.getByRole('button', { name: /^Close full screen/ }).first();
        if (await over.isVisible()) await over.click();
        const opened = await button.click({ timeout: 8000 }).then(() => true, () => false);
        if (!opened) { check(false, `the ${who} teacher opens ${name}`); continue; }
        await page.waitForTimeout(1800);
      }
      const text = await page.locator('body').innerText();
      mine.filter((word) => text.includes(word)).forEach((word) => seen.add(word));
      const found = theirs.filter((word) => text.includes(word));
      if (found.length) crossed[name] = found;
      const connectors = ['TEAMS', 'Google Classroom', 'Discipline', 'AI'].filter((word) => new RegExp(`\\b${word}\\b`).test(text));
      console.log(`     ${who} teacher, ${name}: ${text.length} characters${connectors.length ? `; names ${connectors.join(', ')}` : ''}${/not turned on for your district/i.test(text) ? '; says "not turned on for your district"' : ''}${/something went wrong|couldn.t load|could not load/i.test(text) ? '; SAYS IT COULD NOT LOAD' : ''}`);
      await shot(page, `${who.replace(' ', '-')}-teacher-${String(index).padStart(2, '0')}-${name.replace(/[^a-z0-9]+/gi, '-').toLowerCase().slice(0, 30)}`);
    }
    check(seen.size > 0, `the ${who} teacher sees their own`, [...seen].slice(0, 6).join(', '));
    check(Object.keys(crossed).length === 0, `the ${who} teacher sees nothing of the other district`, JSON.stringify(crossed));
    check(page.realRules.pageErrors.length === 0, `the ${who} teacher: no error on the page`, page.realRules.pageErrors.slice(0, 2).join(' | '));
    console.log(`     refusals the app logged for the ${who} teacher:\n${[...new Set(page.realRules.refusals)].slice(0, 12).map((line) => `       ${line}`).join('\n') || '       none'}`);
    await context.close();
  }
} catch (error) {
  check(false, `the journey ran to its end: ${String(error?.stack || error)}`);
} finally {
  await browser.close();
  await school.close();
}
console.log(failures.length ? `\n${failures.length} finding(s)` : '\nThe two districts\' people see their own in the browser, and nothing of the other\'s.');
process.exit(failures.length ? 1 : 0);
