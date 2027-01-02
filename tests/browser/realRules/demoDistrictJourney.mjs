// THE DEMO DISTRICT IN A REAL BROWSER, UNDER THE TWO-DISTRICT RULES, WITH THE DEMO'S OWN SCREENS ON.
//
//   npm run test:demo-district-browser:emulator
//
// Beside the harness's made-up school (district one, every record stamped) stands the demo district, with one teacher,
// one class, one student and one lesson. The rules are firestore.rules with the district flag on. The district
// switches are as shipped, but for SCREENS_FOLLOW_DISTRICT, which this file reads as on.
//   - the demo's student types an ID and PIN, sees the demo lesson and opens it to a question;
//   - the demo's teacher opens the teacher's screens: their class and lesson, and no name of district one on any of them;
//   - district one's teacher opens the same screens: no name of the demo on any of them.
// It prints what each screen shows and which refusals the app logs. DEMO_DISTRICT_SHOTS=<dir> saves pictures.
// DEMO_DISTRICT_VIEWPORT=390x844 walks at another size (under 700 wide: as a phone, with touch) and lists what is cut off sideways.
// Exit code 1 on any finding. What it does not try: sign-in with Google (the teacher is handed a token), a phone.
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync } from 'node:fs';
import { ROOT_ADMIN_EMAIL } from '../../support/standInAdministrator.mjs';
import { newSchoolPage as openPage, openRealRulesSchool, probe, repo, signInStudent, signedInHere } from './realRulesSchool.mjs';

const { chromium } = await import('../guardedBrowser.mjs');
const { CURRENT_DISTRICT_ID, DISTRICT_PROFILE_DATA } = await import('../../../functions/shared/districtProfileData.mjs');
const { buildDistrictProfile } = await import('../../../functions/shared/districtProfile.mjs');
const { placeIsStamped } = await import('../../../functions/shared/districtTenancy.mjs');
const { districtRecordWrites } = await import('../../../scripts/lib/districtRecordWriter.mjs');
const { buildRewardGrant } = await import('../../../functions/shared/rewardGrants.mjs');
const { demoSettingsDocuments } = await import('../../../scripts/lib/demoSettings.mjs');

// The harness reads these switches as on (vite.config.mjs beside this file), when the command names no others.
process.env.REAL_RULES_BROWSER_SWITCHES ||= 'BROWSER_CARRIES_DISTRICT,QUERIES_ASK_BY_DISTRICT,SCREENS_FOLLOW_DISTRICT';
// Every other switch as the app is built with it, so the student's screens are the ones a visitor gets.
process.env.REAL_RULES_AS_BUILT ||= '1';
const SHOTS = process.env.DEMO_DISTRICT_SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const ONE = CURRENT_DISTRICT_ID;
const DEMO = 'mathmaster-demo';
const KID = '900000001';
const NEW_KID = '900000002';
const DEMO_TEACHER = 'one@demo.example.org';
/** The systems and tools the demo does not have, as the screens name them. */
const NOT_IN_THE_DEMO = /\bTEAMS\b|Frontline|SchoolStatus|Google Classroom|Discipline Tracker/;
const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? `: ${detail}` : ''}`);
  if (!ok) failures.push(label);
};

const school = await openRealRulesSchool({ pinStudents: [KID, '910002'] });
const browser = await chromium.launch({ args: ['--no-sandbox'], ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
const [WIDE, HIGH] = (process.env.DEMO_DISTRICT_VIEWPORT || '1280x800').split('x').map(Number);
assert.ok(WIDE >= 320 && HIGH >= 480, 'DEMO_DISTRICT_VIEWPORT is written as 390x844');
const newSchoolPage = (within) => openPage(within, { viewport: { width: WIDE, height: HIGH }, ...(WIDE < 700 ? { isMobile: true, hasTouch: true } : {}) });
/**
 * What a reader cannot reach sideways. The app's page cuts what is too wide (overflow-x: clip on the page itself), so a
 * page that does not scroll proves nothing: this lists what lies past the right edge with no box around it that scrolls,
 * and every box that cuts its own contents without the three dots. The outermost of each, by its words.
 */
const offThePage = (page) => page.evaluate(() => {
  const edge = window.visualViewport ? Math.min(document.documentElement.clientWidth, Math.round(window.visualViewport.width)) : document.documentElement.clientWidth;
  const within = (item, test) => { for (let up = item.parentElement; up && up !== document.documentElement; up = up.parentElement) if (test(getComputedStyle(up))) return true; return false; };
  const scrolls = (style) => /auto|scroll/.test(style.overflowX);
  const seen = (item, box, style) => box.width > 2 && box.height > 2 && style.visibility !== 'hidden' && style.opacity !== '0' && !/inset\(50%\)/.test(style.clipPath);
  const all = [...document.body.querySelectorAll('*')].filter((item) => !item.closest('svg, .katex, .sr-only'));
  const past = all.filter((item) => {
    const [box, style] = [item.getBoundingClientRect(), getComputedStyle(item)];
    return seen(item, box, style) && box.right > edge + 1 && box.left < edge && !within(item, scrolls);
  });
  const cut = all.filter((item) => {
    const [box, style] = [item.getBoundingClientRect(), getComputedStyle(item)];
    return seen(item, box, style) && /hidden|clip/.test(style.overflowX) && style.textOverflow !== 'ellipsis' && item.scrollWidth > item.clientWidth + 2 && item.clientWidth > 40 && box.left < edge && !within(item, scrolls);
  });
  const say = (kind, list, over) => list.filter((item) => !list.includes(item.parentElement)).slice(0, 4).map((item) => `${kind} ${item.tagName.toLowerCase()}${typeof item.className === 'string' && item.className ? `.${item.className.split(' ')[0]}` : ''} +${Math.round(over(item))} "${(item.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 50)}"`);
  return [...say('past the edge:', past, (item) => item.getBoundingClientRect().right - edge), ...say('cut by its box:', cut, (item) => item.scrollWidth - item.clientWidth)];
});
const wide = [];
const shot = async (page, name) => {
  const off = await offThePage(page);
  if (off.length) wide.push(`${name}: ${off.join(' | ')}`);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` });
};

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
  // One more made-up student, who has never signed in.
  await put(`grades/${NEW_KID}`, {
    firstName: 'Marlow', lastName: 'Fairlane', displayName: 'Marlow Fairlane', sisStudentId: NEW_KID, status: 'active', classId: 'demo-class',
    classPeriod: fixture['classes/c-alg2-p3'].period, assignedTeacherEmail: DEMO_TEACHER, profile: {}, gradesByAssignment: {}, district: DEMO,
  });
  await put(`studentAliases/${NEW_KID}`, { key: NEW_KID, studentId: NEW_KID, district: DEMO });
  await put('assignments/demo-lesson', {
    ...fixture['assignments/a-today'], id: 'demo-lesson', title: 'Demo lesson: lines', courseId: 'algebra2', course: 'algebra2', assignedClassIds: ['demo-class'], createdBy: DEMO_TEACHER, teacherEmail: DEMO_TEACHER, district: DEMO,
    gradingPeriod: { ...fixture['assignments/a-today'].gradingPeriod, id: 'marking-period-4', label: 'Marking Period 4' },
    // Whole enough for the editor and the lesson check to open it: a course (above) and an expected answer for every question.
    sections: fixture['assignments/a-today'].sections.map((section) => ({ ...section, questions: section.questions.map((question) => (question.type === 'literal' && !question.answer ? { ...question, answer: String(question.acceptedAnswers?.[0] || 'x') } : question)) })),
  });

  await put('rewardGrants/demo-pass', { ...buildRewardGrant({ grantId: 'demo-pass', rewardCode: 'practicePass', studentId: KID, classId: 'demo-class', source: { type: 'teacher', id: 'demo-pass' }, originTeacherEmail: DEMO_TEACHER, authorizedTeacherEmails: [DEMO_TEACHER] }), district: DEMO });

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
    // The new view on a phone: Home names the lesson, and Start is on the lesson's own page.
    const start = page.getByRole('button', { name: /^(Continue|Resume Question|Start)/ }).first();
    if (!(await start.waitFor({ timeout: 10_000 }).then(() => true, () => false))) await page.getByText('Demo lesson: lines').first().click();
    await start.click({ timeout: 60_000 });
    await page.locator('.mathmaster-question-stage').first().waitFor({ timeout: 60_000 }).then(() => check(true, 'the demo lesson opens to a question'), () => check(false, 'the demo lesson opens to a question'));
    await page.waitForTimeout(2000);
    await shot(page, 'demo-student-lesson');
    /* The student's other screens, by their addresses. A red notice, or the name of a tool the demo does not have, is a finding. */
    const studentSays = [];
    for (const place of ['assignments', 'grades', 'rewards', 'path', 'path/progress', 'tests', 'live']) {
      await page.goto(`${school.origin}/${place}`, { timeout: 180_000 });
      await signedInHere(page);
      await page.waitForTimeout(5000);
      let words = await page.locator('body').innerText();
      // The new view's Grades: every tab's words too.
      for (const id of await page.locator('[data-grades-tab]').evaluateAll((tabs) => tabs.map((tab) => tab.getAttribute('data-grades-tab')))) {
        await page.locator(`[data-grades-tab="${id}"]`).first().click();
        await page.waitForTimeout(1500);
        words += `\n${await page.locator('body').innerText()}`;
        await shot(page, `demo-student-grades-${id}`);
      }
      const alerts = (await page.locator('[role="alert"]').allInnerTexts()).map((line) => line.replace(/\s+/g, ' ').trim().slice(0, 160)).filter(Boolean);
      console.log(`     demo student, /${place}: ${words.length} characters${alerts.length ? `; ALERTS ${alerts.join(' | ')}` : ''}`);
      const lines = words.split('\n');
      const named = lines.find((line) => NOT_IN_THE_DEMO.test(line) || /not turned on for your district/i.test(line));
      if (named) studentSays.push(`/${place}: ${named.slice(0, 160)}`);
      await shot(page, `demo-student-${place.replace('/', '-')}`);
    }
    /* A Practice Pass, used from My Rewards: the words before, on the way and after. */
    {
      await page.goto(`${school.origin}/rewards`, { timeout: 180_000 });
      await signedInHere(page);
      await page.waitForTimeout(5000);
      const words = async (step) => {
        await page.waitForTimeout(2500);
        const line = (await page.locator('body').innerText()).split('\n').find((entry) => NOT_IN_THE_DEMO.test(entry) || /not turned on for your district/i.test(entry));
        if (line) studentSays.push(`a Practice Pass, ${step}: ${line.slice(0, 160)}`);
        await shot(page, `demo-student-pass-${step.replace(/ /g, '-')}`);
      };
      const dialog = page.getByRole('dialog');
      await page.getByRole('button', { name: /^Use (a |1 )?(Practice )?Pass/i }).first().click({ timeout: 20_000 });
      await words('choosing');
      const pick = dialog.getByRole('radio').first();
      if (await pick.count()) await pick.evaluate((item) => item.click());
      const next = dialog.getByRole('button', { name: /Continue|Next|Review/i }).first();
      if (await next.count()) await next.click();
      await words('before it is used');
      await dialog.getByRole('button', { name: /^Use 1 Practice Pass/ }).click({ timeout: 20_000 });
      const used = await dialog.getByText('Practice Pass used').waitFor({ timeout: 30_000 }).then(() => true, () => false);
      check(used, 'the demo student uses a Practice Pass', used ? '' : (await dialog.innerText().catch(() => 'no dialog')).slice(0, 300));
      await words('after');
      if (used) await dialog.getByRole('button', { name: 'Done' }).click();
      await words('in My Rewards');
    }
    check(studentSays.length === 0, 'no screen of the demo student names a tool the demo does not have', studentSays.join(' | '));
    check(page.realRules.pageErrors.length === 0, 'the demo student: no error on the page', page.realRules.pageErrors.slice(0, 2).join(' | '));
    console.log(`     refusals the app logged for the demo student:\n${[...new Set(page.realRules.refusals)].map((line) => `       ${line}`).join('\n') || '       none'}`);
    await context.close();
  }

  /* The server never says which tools the demo has: its student goes in all the same, with every tool hidden. District one's is not held up. */
  for (const [who, studentId, lesson] of [['demo', KID, 'Demo lesson: lines'], ['district one', '910002', null]]) {
    const { context, page } = await newSchoolPage(browser);
    let asked = 0;
    let from = 0;
    await page.route(/resolveSignedInRole/, () => { asked += 1; /* no answer, ever */ });
    page.on('response', (answer) => { if (/studentSignIn/.test(answer.url()) && answer.request().method() === 'POST') from = Date.now(); });
    await signInStudent(page, { studentId });
    const waited = Date.now() - from;
    const inside = await (lesson ? page.getByText(lesson).first().waitFor({ timeout: 60_000 }) : signedInHere(page)).then(() => true, () => false);
    check(inside, `the ${who} student goes in though the server never answers`, `${waited} ms after the PIN was accepted`);
    check(who === 'demo' ? asked > 0 : asked === 0, `the ${who} student ${who === 'demo' ? 'had asked' : 'asks nothing'}`, `${asked} questions`);
    if (who === 'demo' && inside) {
      await page.goto(`${school.origin}/rewards`, { timeout: 180_000 });
      await signedInHere(page);
      await page.waitForTimeout(5000);
      const line = (await page.locator('body').innerText()).split('\n').find((entry) => NOT_IN_THE_DEMO.test(entry));
      check(!line, 'and My Rewards names no tool the demo does not have', line || '');
      await shot(page, 'demo-student-no-answer');
    }
    await context.close();
  }

  /* A second student signs in on the same page while the first one's question is still out: the late answer must not put the first one back. */
  {
    const { context, page } = await newSchoolPage(browser);
    let held = null;
    await page.route(/resolveSignedInRole/, async (route) => {
      if (held || route.request().method() !== 'POST') return route.fallback();
      held = route;
      return undefined;
    });
    const token = (studentId) => adminAuth.createCustomToken(`student:${studentId}`, { role: 'student', studentId, district: DEMO });
    await page.goto(`${school.origin}/`, { timeout: 180_000 });
    await page.getByPlaceholder('e.g. S1042').first().waitFor({ timeout: 180_000 });
    await probe(page, 'signInWithToken', await token(KID));
    for (let tries = 0; !held && tries < 40; tries += 1) await page.waitForTimeout(100);
    check(Boolean(held), 'the first student waits for their tools');
    await probe(page, 'signInWithToken', await token(NEW_KID));
    await page.waitForTimeout(1500);
    await held.fallback();
    await page.waitForTimeout(7000);
    // textContent: the new view keeps the student's name in a folded panel.
    const text = await page.locator('body').evaluate((body) => body.textContent);
    check(/Marlow/.test(text) && !/Quincy|could not load/i.test(text), 'the second student stays in when the first one\'s answer comes late', text.replace(/\s+/g, ' ').slice(0, 200));
    await shot(page, 'demo-second-student-stays');
    await context.close();
  }

  /* a teacher of each district, on the same screens */
  const teacherOfOne = String(fixture['classes/c-alg2-p3'].teacherOfRecord);
  for (const [who, email, district, mine, theirs] of [['demo', DEMO_TEACHER, DEMO, ofDemo, ofOne], ['district one', teacherOfOne, ONE, ofOne, ofDemo]]) {
    if (email.toLowerCase() !== ROOT_ADMIN_EMAIL) await db.doc(`teacherDirectory/${email}`).set({ email, active: true, accessLevel: 'teacher', district }, { merge: true });
    const { uid } = await adminAuth.createUser({ email, emailVerified: true });
    const { context, page } = await newSchoolPage(browser);
    // Every callable the server refused because the district does not have the tool: a screen asked for it all the same.
    const askedForOff = new Set();
    page.on('response', async (response) => {
      if (response.status() !== 400 || !response.url().includes('/us-central1/')) return;
      if (/districtFeatureOff/.test(await response.text().catch(() => ''))) askedForOff.add(response.url().split('/').pop());
    });
    await page.goto(`${school.origin}/`, { timeout: 180_000 });
    await page.getByPlaceholder('e.g. S1042').first().waitFor({ timeout: 180_000 });
    const answered = await probe(page, 'signInWithToken', await adminAuth.createCustomToken(uid, { role: 'teacher', email, email_verified: true, district }));
    check(answered.uid === uid, `the ${who} teacher is signed in`, JSON.stringify(answered));
    await page.waitForTimeout(8000);
    const navigation = await page.locator('nav button, nav a, [role="tab"]').allInnerTexts();
    const names = [...new Set(navigation.map((name) => name.replace(/\s+/g, ' ').trim()).filter((name) => /^\p{Extended_Pictographic}/u.test(name)))]; // the menu's own places
    console.log(`     the ${who} teacher's places: ${names.join(' | ')}`);
    const saysOff = [];
    const redNotices = [];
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
      if (NOT_IN_THE_DEMO.test(text) || /not turned on for your district/i.test(text)) saysOff.push(name);
      const connectors = ['TEAMS', 'Google Classroom', 'Discipline', 'AI'].filter((word) => new RegExp(`\\b${word}\\b`).test(text));
      console.log(`     ${who} teacher, ${name}: ${text.length} characters${connectors.length ? `; names ${connectors.join(', ')}` : ''}${/not turned on for your district/i.test(text) ? '; says "not turned on for your district"' : ''}${/something went wrong|couldn.t load|could not load/i.test(text) ? '; SAYS IT COULD NOT LOAD' : ''}`);
      await shot(page, `${who.replace(' ', '-')}-teacher-${String(index).padStart(2, '0')}-${name.replace(/[^a-z0-9]+/gi, '-').toLowerCase().slice(0, 30)}`);
    }
    /* The screens of the tools that are off, by their addresses: a bookmark, or a link from another school's teacher. */
    if (who === 'demo') {
      for (const place of ['classroom', 'discipline', 'grade-transfer']) {
        await page.goto(`${school.origin}/teacher/${place}`, { timeout: 180_000 });
        await page.locator('.mm-dashboard-content').waitFor({ timeout: 120_000 });
        await page.waitForTimeout(5000);
        const words = (await page.locator('.mm-dashboard-content').innerText()).split(/\s+/).filter(Boolean).length;
        check(words > 12, `the address /teacher/${place} shows a screen`, `${words} words`);
        if (NOT_IN_THE_DEMO.test(await page.locator('body').innerText())) saysOff.push(`/teacher/${place}`);
        await shot(page, `demo-teacher-address-${place}`);
      }
    }
    /* The demo's own bells: shown, changed and saved, and district one's settings not moved. */
    if (who === 'demo') {
      const settingsOf = async (place) => Object.fromEntries((await db.collection(place).get()).docs.map((entry) => [entry.id, JSON.stringify(entry.data())]));
      const [ones, demos] = [await settingsOf('settings'), await settingsOf(`districts/${DEMO}/settings`)];
      await page.goto(`${school.origin}/teacher/classes`, { timeout: 180_000 });
      const save = page.getByRole('button', { name: 'Save A/B Schedule' });
      await save.waitFor({ timeout: 60_000 });
      await page.waitForTimeout(4000);
      const times = page.locator('.mm-dashboard-content input[type="time"]');
      check(await times.first().inputValue() === '08:15', 'the demo teacher sees the demo\'s own bells', await times.first().inputValue());
      await times.first().fill('08:10');
      await save.click();
      await page.getByText('A/B schedule saved').first().waitFor({ timeout: 20_000 }).then(() => check(true, 'the demo teacher saves a bell'), () => check(false, 'the demo teacher saves a bell'));
      const after = await settingsOf(`districts/${DEMO}/settings`);
      check(/08:10/.test(after.classSchedule), 'the bell is saved in the demo\'s own settings');
      check(Object.keys(demos).every((name) => name === 'classSchedule' || demos[name] === after[name]), 'and nothing else of the demo\'s settings moves');
      assert.deepEqual(await settingsOf('settings'), ones, 'district one\'s settings moved');
      check(true, 'district one\'s settings do not move');
    }
    /* The guide's steps for a visitor who wants to be a student: a class code from the teacher's screen, then the sign-in page. */
    if (who === 'demo') {
      await page.goto(`${school.origin}/teacher/access`, { timeout: 180_000 });
      await page.getByRole('button', { name: 'Create code' }).first().click({ timeout: 60_000 });
      const said = page.getByText(/join code is now/).first();
      await said.waitFor({ timeout: 30_000 });
      const code = /join code is now (\w+)/.exec(await said.innerText())?.[1];
      await page.getByText(NEW_KID).first().waitFor({ timeout: 30_000 }).then(() => check(true, 'the Accounts screen shows the made-up student and their ID'), () => check(false, 'the Accounts screen shows the made-up student and their ID'));
      await shot(page, 'demo-teacher-accounts');
      const visitor = await newSchoolPage(browser);
      await visitor.page.goto(`${school.origin}/`, { timeout: 180_000 });
      await visitor.page.getByText('First time here?').first().click({ timeout: 60_000 });
      await visitor.page.getByLabel('Student ID').first().fill(NEW_KID);
      await visitor.page.getByLabel('Class code').first().fill(code);
      await visitor.page.locator('input.mm-login__pin').nth(0).fill('4826');
      await visitor.page.locator('input.mm-login__pin').nth(1).fill('4826');
      await visitor.page.locator('.mm-login__submit').first().click();
      const inside = await visitor.page.getByText('Demo lesson: lines').first().waitFor({ timeout: 120_000 }).then(() => true, () => false);
      check(inside, 'a visitor signs in as a made-up student with the code from the teacher\'s screen', inside ? '' : (await visitor.page.locator('body').innerText()).slice(0, 200));
      await shot(visitor.page, 'demo-visitor-as-student');
      await visitor.context.close();
    }
    /* What the menu does not open: writing to a family, a lesson's own menu, its editor and its check before publishing. */
    if (who === 'demo') {
      const look = async (name) => {
        await page.waitForTimeout(2500);
        const text = await page.locator('body').innerText();
        if (NOT_IN_THE_DEMO.test(text) || /not turned on for your district/i.test(text)) saysOff.push(`${name}: ${text.split('\n').find((line) => NOT_IN_THE_DEMO.test(line) || /not turned on for your district/i.test(line)).slice(0, 140)}`);
        const alerts = (await page.locator('[role="alert"]').allInnerTexts()).map((line) => line.replace(/\s+/g, ' ').trim().slice(0, 160)).filter(Boolean);
        console.log(`     demo teacher, ${name}: ${text.length} characters${alerts.length ? `; ALERTS ${alerts.join(' | ')}` : ''}`);
        await shot(page, `demo-teacher-deep-${name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`);
      };
      const press = async (pattern, within = '.mm-dashboard-content') => {
        const button = page.locator(within).getByRole('button', { name: pattern }).first();
        const there = await button.waitFor({ timeout: 15_000 }).then(() => true, () => false);
        check(there, `the demo teacher finds ${pattern}`, there ? '' : (await page.locator(`${within} button`).allInnerTexts()).slice(0, 40).join(' | '));
        if (there) await button.evaluate((item) => item.click());
        return there;
      };
      await page.goto(`${school.origin}/teacher/parent-contacts`, { timeout: 180_000 });
      await page.waitForTimeout(5000);
      if (await press(/^Message a family/)) await look('Message a family');
      await page.goto(`${school.origin}/teacher/assignments`, { timeout: 180_000 });
      await page.waitForTimeout(5000);
      for (const [index, item] of [null, 'Edit Questions', 'Review / Edit Setup', 'Dates & Classes'].entries()) {
        if (index) { await page.goto(`${school.origin}/teacher/assignments`, { timeout: 180_000 }); await page.waitForTimeout(5000); }
        if (!await press(/More|actions|⋯|⋮/i)) break;
        await page.waitForTimeout(800);
        if (!item) { await look('the lesson menu'); continue; }
        const entry = page.getByText(item, { exact: true }).last();
        const there = (await entry.count()) > 0;
        check(there, `the lesson menu has ${item}`);
        if (there) { await entry.evaluate((node) => node.click()); await look(item); }
        const refused = await page.getByText(/^Could not (open|review)/).allInnerTexts();
        check(!refused.length, `${item} opens`, refused.length ? (await page.locator('body').innerText()).split('Could not').at(-1).slice(0, 400) : '');
        if (there && item === 'Review / Edit Setup') {
          const box = await page.locator('section[aria-label="Details"]').innerText({ timeout: 30_000 }).catch((error) => String(error.message).slice(0, 160));
          check(/Student notes\. MathMaster saves the notes plan with this lesson\./.test(box) && !/Classroom/.test(box), "the lesson check's Details speak of the notes alone", box.slice(0, 200));
          await look("the lesson check's Details");
        }
      }
    }
    /* The new teacher view: every place and tab, with a class chosen, folded parts opened, and one student's page. */
    await page.evaluate((id) => window.localStorage.setItem(`mathmaster:newTeacherView:${id}`, 'on'), uid);
    await page.goto(`${school.origin}/`, { timeout: 180_000 });
    await page.locator('.tn-top').waitFor({ timeout: 120_000 });
    await page.waitForTimeout(6000);
    const chooser = page.locator('.tn-class__select');
    if (await chooser.count()) await chooser.selectOption(who === 'demo' ? 'demo-class' : 'c-alg2-p3');
    const readScreen = async (name) => {
      await page.waitForTimeout(1500);
      await page.evaluate(() => document.querySelectorAll('.mm-dashboard-content details:not([open])').forEach((item) => { item.open = true; }));
      await page.waitForTimeout(1200);
      const text = await page.locator('body').innerText();
      if (NOT_IN_THE_DEMO.test(text) || /not turned on for your district/i.test(text)) saysOff.push(`new view, ${name}: ${text.split('\n').find((line) => NOT_IN_THE_DEMO.test(line) || /not turned on for your district/i.test(line)).slice(0, 140)}`);
      const found = theirs.filter((word) => text.includes(word));
      if (found.length) crossed[`new view, ${name}`] = found;
      const alerts = (await page.locator('[role="alert"]').allInnerTexts()).map((line) => line.replace(/\s+/g, ' ').trim().slice(0, 120)).filter(Boolean);
      if (alerts.length) redNotices.push(`${name}: ${alerts.join(' | ')}`);
      console.log(`     ${who} teacher, new view, ${name}: ${text.length} characters${alerts.length ? `; ALERTS ${alerts.join(' | ')}` : ''}`);
      await shot(page, `${who.replace(' ', '-')}-teacher-new-${name.replace(/[^a-z0-9]+/gi, '-').toLowerCase().slice(0, 40)}`);
      await page.evaluate(() => document.querySelectorAll('.mm-dashboard-content details[open]').forEach((item) => { item.open = false; }));
    };
    const newPlaces = await page.locator('.tn-rail > .tn-rail__item').evaluateAll((items) => items.map((item) => [item.dataset.place, item.innerText.trim()]));
    check(newPlaces.length > 4, `the ${who} teacher's new view has its places`, newPlaces.map(([, label]) => label).join(' | '));
    for (const [place, label] of newPlaces) {
      await page.locator(`.tn-rail > .tn-rail__item[data-place="${place}"]`).evaluate((item) => item.click());
      // The place has changed once the rail marks it; until then the tabs are the place's before it.
      await page.locator(`.tn-rail > .tn-rail__item[data-place="${place}"][aria-current="page"]`).waitFor({ state: 'attached', timeout: 60_000 });
      await page.waitForTimeout(400);
      const tabs = await page.locator('.tn-tab').allInnerTexts();
      for (const tab of tabs.length ? tabs : [null]) {
        if (tab) await page.locator('.tn-tab').getByText(tab, { exact: true }).evaluate((item) => item.click());
        await readScreen(`${label}${tab ? ` > ${tab}` : ''}`);
        if (/^Students$/.test(tab || label)) {
          const one = page.getByRole('button', { name: who === 'demo' ? /Fairlane/ : /, / }).first();
          if (await one.count()) { await one.evaluate((item) => item.click()); await readScreen("one student's page"); await page.keyboard.press('Escape'); }
        }
      }
    }
    if (who === 'demo') {
      check(!names.some((name) => /Google Classroom|Discipline/.test(name)), 'the demo teacher\'s menu leaves out the tools that are off');
      check(redNotices.length === 0, 'the demo teacher\'s new view shows no red notice', redNotices.join('; '));
      check(saysOff.length === 0, 'no screen of the demo names a tool it does not have, or says one is off', saysOff.join(', '));
    } else check(names.some((name) => /Google Classroom/.test(name)) && names.some((name) => /Discipline/.test(name)), 'the district one teacher\'s menu has every tool it had');
    check(askedForOff.size === 0, `the ${who} teacher's screens ask the server for nothing that is off`, [...askedForOff].join(', '));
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
console.log(`\nAt ${WIDE} by ${HIGH}, out of a reader's reach sideways: ${wide.length ? `\n${wide.map((line) => `  ${line}`).join('\n')}` : 'nothing'}`);
console.log(failures.length ? `\n${failures.length} finding(s)` : '\nThe two districts\' people see their own in the browser, and nothing of the other\'s.');
process.exit(failures.length ? 1 : 0);
