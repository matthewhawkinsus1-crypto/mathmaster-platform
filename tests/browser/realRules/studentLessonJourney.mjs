// A STUDENT SIGNS IN AND OPENS A LESSON, IN A REAL BROWSER, UNDER THE REAL firestore.rules.
//
//   npm run test:real-rules-browser:emulator
//
// The rules tests (tests/rules) ask the rules one request at a time, and the
// browser journeys run the app on rules that allow everything or on no
// Firestore at all. Neither shows whether the app a student really loads still
// works when a rule starts refusing something. This does, for the two
// assignment read switches (firestore.rules: studentAssignmentListScoped,
// studentAssignmentGetScoped), which REMOVE access when they are turned on:
//
//   student 910002 (Algebra II, Period 3) types their ID and PIN into the
//   app's own sign-in screen; studentSignIn (the real callable) mints the
//   token; the app loads their roster row, their class's lessons and the
//   lesson of the day, and they open it to its first question.
//
// Twice, on a school seeded afresh each time: with the switch record absent
// (the live project today) and with both switches on. Each time the journey
// also asks the rules, with the app's own Firestore and the student's own
// token, what a student may read, so that a run on the wrong rules or with a
// switch that was never read cannot pass:
//
//                                     switches off      both on
//   another class's lesson, by id     allowed           REFUSED
//   every lesson, listed              allowed           REFUSED
//   another class's lessons, listed   allowed           REFUSED
//   their own class's lessons, listed allowed           allowed (the same four)
//   their own lesson, by id           allowed           allowed
//   another student's PIN record      REFUSED           REFUSED
//   anything, signed out              REFUSED           REFUSED
//
// Exit code 1 on any finding. REAL_RULES_SHOTS=<dir> saves a screenshot of each lesson.
import { mkdirSync } from 'node:fs';
import { newSchoolPage, openRealRulesSchool, probe, signInStudent } from './realRulesSchool.mjs';
import { NEW_STUDENT_VIEW } from '../../../src/platform/student/newStudentViewSwitch.js';

const { chromium } = await import('../guardedBrowser.mjs');

const SHOTS = process.env.REAL_RULES_SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

const STUDENT = '910002';
const OWN_CLASS = 'c-alg2-p3';
const OTHER_CLASS = 'c-alg1-p5';
const OWN_LESSON = 'a-today';
const OTHER_LESSON = 'a-p5';
const OWN_CLASS_LESSONS = ['a-lastweek', 'a-mp1', 'a-today', 'a-yesterday'];
const EVERY_LESSON = ['a-lastweek', 'a-library', 'a-mp1', 'a-p1-ready', 'a-p5', 'a-today', 'a-yesterday'];
const REFUSED = { refused: 'permission-denied' };

const STATES = [
  { name: 'switches off (no switch record)', flags: null, narrowed: false },
  { name: 'both switches on', flags: { studentListScoped: true, studentGetScoped: true }, narrowed: true },
];

const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(`${label}${detail ? `: ${detail}` : ''}`);
  return Boolean(ok);
};
const same = (actual, expected, label) => check(JSON.stringify(actual) === JSON.stringify(expected), label, `rules answered ${JSON.stringify(actual)}`);

const school = await openRealRulesSchool({ pinStudents: [STUDENT] });
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
const browser = await chromium.launch(launch);
const refusalsSeen = {};

try {
  for (const state of STATES) {
    console.log(`\n== ${state.name}`);
    const fixture = await school.seed();
    await school.setAssignmentReadScope(state.flags);
    const { context, page } = await newSchoolPage(browser);
    try {
      // Signed out, on the sign-in screen: the rules give nothing away.
      await page.goto(`${school.origin}/`, { timeout: 180_000 });
      await page.getByPlaceholder('e.g. S1042').first().waitFor({ timeout: 180_000 });
      same(await probe(page, 'readOne', `assignments/${OWN_LESSON}`), REFUSED, `${state.name}: signed out, a lesson is refused`);

      await signInStudent(page, { studentId: STUDENT });
      check(await probe(page, 'signedInAs') === `student:${STUDENT}`, `${state.name}: the sign-in screen signed the student in`, String(await probe(page, 'signedInAs')));

      check(Boolean(await page.locator('[data-student-frame-places]').count()) === NEW_STUDENT_VIEW, `${state.name}: they are on the ${NEW_STUDENT_VIEW ? 'new' : 'classic'} student view, the one a school gets`);

      const title = fixture[`assignments/${OWN_LESSON}`].title;
      await page.getByText(title).first().waitFor({ timeout: 60_000 }).then(
        () => check(true, `${state.name}: the student's lesson is on their screen`),
        () => check(false, `${state.name}: the student's lesson is on their screen`, `"${title}" never appeared`),
      );

      // What the rules answer the student's own browser.
      const open = (ids) => (state.narrowed ? REFUSED : { ids });
      same(await probe(page, 'readOne', `assignments/${OWN_LESSON}`), { exists: true }, `${state.name}: their own lesson, by id`);
      same(await probe(page, 'listLessonsOfClass', OWN_CLASS), { ids: OWN_CLASS_LESSONS }, `${state.name}: their own class's lessons, listed`);
      same(await probe(page, 'readOne', `assignments/${OTHER_LESSON}`), state.narrowed ? REFUSED : { exists: true }, `${state.name}: another class's lesson, by id`);
      same(await probe(page, 'listAll', 'assignments'), open(EVERY_LESSON), `${state.name}: every lesson, listed`);
      same(await probe(page, 'listLessonsOfClass', OTHER_CLASS), open([OTHER_LESSON]), `${state.name}: another class's lessons, listed`);
      same(await probe(page, 'readOne', 'studentCredentials/910003'), REFUSED, `${state.name}: another student's PIN record`);

      // The lesson opens to its first question.
      await page.getByRole('button', { name: /^(Continue|Resume Question|Start)/ }).first().click({ timeout: 60_000 });
      await page.locator('.mathmaster-question-stage').first().waitFor({ timeout: 60_000 }).then(
        () => check(true, `${state.name}: the lesson opens to a question`),
        () => check(false, `${state.name}: the lesson opens to a question`, 'no question appeared'),
      );
      await page.waitForTimeout(2500);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/${state.narrowed ? 'on' : 'off'}-lesson.png` });

      check(page.realRules.pageErrors.length === 0, `${state.name}: no error on the page`, page.realRules.pageErrors.slice(0, 3).join(' | '));
      check(page.realRules.askedOutside.length === 0, `${state.name}: the page asked for nothing off this machine`, page.realRules.askedOutside.slice(0, 3).join(' | '));
      await page.realRules.settled();
      refusalsSeen[state.name] = [...new Set(page.realRules.refusals)].sort();
      console.log(`     refusals the app logged: ${refusalsSeen[state.name].length ? '' : 'none'}`);
      refusalsSeen[state.name].forEach((line) => console.log(`       ${line}`));
    } finally {
      await context.close();
    }
  }
  // Turning the switches on takes nothing away that the app, for a rostered student, asks for.
  const [off, on] = STATES.map((state) => refusalsSeen[state.name] || []);
  const added = on.filter((line) => !off.includes(line));
  check(added.length === 0, 'with the switches on the app logs no refusal it did not log with them off', added.join(' | '));
} catch (error) {
  check(false, 'the journey ran to its end', String(error?.stack || error));
} finally {
  await browser.close();
  await school.close();
}

console.log(failures.length ? `\n${failures.length} finding(s):\n${failures.map((line) => `  - ${line}`).join('\n')}` : '\nA student signs in and opens their lesson under the real rules, switches off and on.');
process.exit(failures.length ? 1 : 0);
