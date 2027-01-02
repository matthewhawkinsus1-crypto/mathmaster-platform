// The teacher's goal evidence page in a real browser: who is offered it, what a printer gets, and how it fits.
//
// HOW TO RUN (it serves the screens itself; needs pdftotext and pdfinfo):
//   node tests/browser/goalEvidencePage.mjs [folder for pictures]
//
// The reports are the server rule's own answers (functions/shared/goalEvidence.mjs) over made-up goals. WHAT IT CHECKS:
//   1. The Goals button is there for a class's own teacher, and not for root or anyone else on another's class.
//   2. PAPER, by the browser's own Print: only the copy; no student until chosen, then initials or names, never an id;
//      the choice back at No after a print; the PDF's title names the class only; the line about the teacher's own evidence on paper, not on screen.
//   3. A copy without students: a skill fewer than 3 chose is not named; a class of two has no numbers, skills or levels, and
//      the screen says so beside the choice, before the print, while "No" is chosen.
//   4. Switching class while the first class's report is on its way never shows its students.
//   5. No sideways scroll, no control under 44 px, text at 4.5 to 1: phone and desk, light and dark. No page error.
import path from 'node:path';
import { assignmentEvidence, buildGoalEvidence } from '../../functions/shared/goalEvidence.mjs';
import { goalEndsAt, goalLastWeek } from '../../functions/shared/studentGoals.mjs';
import { MASTERY_STATUS_CODE } from '../../functions/shared/masteryHistory.mjs';
import { checks, fit, openScreens, printed, serveScreens } from './goalScreensSupport.mjs';

const { chromium } = await import('./guardedBrowser.mjs');

const pictures = process.argv[2] || null;
const DAY = 86400000;
const NOW = Date.now();
const TEACHER = { role: 'teacher', email: 'goals@example.test' };
const ROOT = { role: 'teacher', email: 'root@example.test' };
const PEOPLE = { c1: ['Rosa Maria Lopez', 'Dev Kapoor', 'Ana Diaz', 'Lee Park', 'Sam Osei'], c2: ['Mia Chen', 'Omar Haddad'] };
// Classmates with no goal, so the first class has ten: the fewest whose numbers may be on a copy without students.
const classmates = Array.from({ length: 5 }, (_, index) => ({ id: `22146${index}`, displayName: `Classmate ${'VWXYZ'[index]}`, classId: 'c1' }));
const students = Object.entries(PEOPLE).flatMap(([classId, names]) => names.map((displayName, index) => ({ id: `22145${classId.slice(1)}${index}`, displayName, classId })));
const reportFor = (classId) => {
  const roster = students.filter((student) => student.classId === classId);
  const goals = roster.map((student, index) => {
    const startsAt = NOW - (index === 1 ? 5 : 40) * DAY;
    return { id: `g${student.id}`, studentId: student.id, classId, standard: index < 3 ? 'A.3C' : 'A.5A', target: 'oneLevel', start: { status: 'Developing' }, startsAt, endsAt: goalEndsAt(startsAt), status: 'active' };
  });
  return { success: true, classId, ...buildGoalEvidence({
    now: NOW, students: [...roster, ...classmates.filter((student) => student.classId === classId)], goals, teacherEmail: TEACHER.email,
    histories: Object.fromEntries(goals.map((goal, index) => [goal.studentId, { weeks: { [goalLastWeek(goal)]: { skills: { [goal.standard]: [70, MASTERY_STATUS_CODE[index ? 'Developing' : 'Secure']] } } } }])),
    assignments: [assignmentEvidence({ id: 'a', assignment: { title: 'Slope from tables', releaseAt: new Date(NOW - 30 * DAY).toISOString(), sections: [{ questions: [{ standards: { primary: ['A.3C'] } }, {}] }] } })],
    recommendations: [{ studentId: roster[0].id, teacherEmail: TEACHER.email, teksCode: 'A.3C', action: 'recommend', createdAt: new Date(NOW - 20 * DAY).toISOString() }],
  }) };
};
const wait = {};
const answer = async (name, { data }) => {
  if (name !== 'getGoalEvidenceReport') throw Object.assign(new Error(`${name} is not this page's`), { code: 'internal' });
  await wait[data.classId];
  return reportFor(data.classId);
};
const CLASSES = [
  { classId: 'c1', name: 'Grade 8 Math', period: 'Period 3', teacherOfRecord: TEACHER.email },
  { classId: 'c2', name: 'Grade 8 Math', period: 'Period 5', teacherOfRecord: TEACHER.email },
];
const props = { classes: CLASSES, allStudents: students.map((student) => ({ ...student, status: 'active' })), assignments: [] };
const names = students.map((student) => student.displayName);
const ids = students.map((student) => student.id);
const has = (text, words) => words.filter((word) => text.includes(word));

const { check, done } = checks();
const screens = await serveScreens(5232);
const browser = await chromium.launch({ args: ['--no-sandbox'] });
try {
  const { page, errors, show, close } = await openScreens(browser, screens.origin, answer);
  const button = page.getByRole('button', { name: 'Goals', exact: true });
  await show(ROOT, props);
  await page.getByRole('button', { name: 'TEKS Registry' }).waitFor();
  check(await button.count() === 0, 'root is not offered the goals of another teacher\'s classes');
  await show(ROOT, { ...props, classes: [CLASSES[0], { ...CLASSES[1], teacherOfRecord: ROOT.email }] });
  await button.click();
  await page.locator('[data-goal-evidence]').getByText('2 students in the class').waitFor();
  check(await page.getByRole('combobox').count() === 0, 'root as a class\'s own teacher sees that class, and is offered no other');

  await show(TEACHER, props);
  await button.click();
  await page.locator('[data-goal-evidence]').getByText('10 students in the class').waitFor();
  const screen = await page.locator('[data-goal-evidence-page]').innerText();
  check(has(screen, PEOPLE.c1).length === 5 && !has(screen, ids).length && !/T-TESS|appraisal|%/.test(screen), 'the screen shows the class\'s students, no id, no percentage, and leaves the line about evidence to the copy');
  check(screen.includes('This page is not a rating, of a student or of a teacher.'), 'the screen says it is not a rating');

  let copy = await printed(page, pictures && path.join(pictures, 'copy-without-students.pdf'));
  check(!has(copy.text, [...names, ...ids, 'R. M. L.']).length, `by default no student is on the paper: ${copy.text.slice(0, 120)}…`);
  check(copy.text.includes('This page is not a rating') && copy.text.includes('I may use this page as my own evidence for my appraisal. It is not a rating.'), 'both "not a rating" lines and the line about evidence are on the paper');
  check(!/Back to TEKS|Include students|My notes for this copy|Print or save/.test(copy.text), 'nothing of the screen is on the paper');
  check(copy.text.includes('A.3C') && !copy.text.includes('A.5A') && copy.text.includes('Other skills, fewer than 3 students each'), 'a skill 2 students chose is not named');
  check(copy.title === 'Goals: Period 3, Grade 8 Math', `the PDF is titled by the class only: "${copy.title}"`);

  await page.getByLabel('Initials').check();
  copy = await printed(page);
  check(copy.text.includes('R. M. L.') && !has(copy.text, [...names, ...ids]).length, 'with Initials chosen: initials, no name, no id');
  check(await page.getByLabel('No', { exact: true }).isChecked(), 'the choice is back at No after a print');
  copy = await printed(page);
  check(!copy.text.includes('R. M. L.'), 'and the next print has no student');
  await page.getByLabel('Names').check();
  await page.getByLabel('My notes for this copy').fill('We regrouped after this.');
  copy = await printed(page, pictures && path.join(pictures, 'copy-with-names.pdf'));
  check(has(copy.text, PEOPLE.c1).length === 5 && !has(copy.text, [...PEOPLE.c2, ...ids]).length && copy.text.includes('We regrouped after this.'), 'with Names chosen: this class\'s names, no id, and the notes');
  check(!has(copy.title, names).length, 'no student in the PDF\'s title');

  let release;
  wait.c1 = new Promise((resolve) => { release = resolve; });
  await page.getByRole('combobox').selectOption('c2');
  await page.locator('[data-goal-evidence]').getByText('2 students in the class').waitFor();
  check(!has(await page.locator('body').innerText(), PEOPLE.c1).length, 'the second class shows none of the first\'s students');
  const beside = page.getByRole('group', { name: 'Include students' }).getByText('Too few students to show numbers without names.');
  check(await beside.isVisible(), 'the screen says beside the choice that this copy will have no numbers');
  await page.getByLabel('Initials').check();
  check(await beside.count() === 0, 'and not with Initials chosen');
  await page.getByLabel('No', { exact: true }).check();
  copy = await printed(page);
  check(copy.text.includes('Too few students to show numbers without names.') && !/students? in the class|reached|not yet|A\.3C|A\.5A|Secure|Developing/.test(copy.text), 'a copy of a class of two has no number, no skill and no level');
  await page.getByRole('combobox').selectOption('c1');
  await page.getByText('Loading the goals of Period 3').waitFor();
  check(!has(await page.locator('body').textContent(), names).length, 'while a class loads, no student is on the page or its copy');
  await page.getByRole('combobox').selectOption('c2');
  release();
  await page.locator('[data-goal-evidence]').getByText('2 students in the class').waitFor();
  await page.waitForTimeout(500);
  check(!has(await page.locator('body').textContent(), PEOPLE.c1).length, 'the first class\'s late answer is never shown');
  await page.getByRole('button', { name: /Back to TEKS/ }).click();
  await page.getByRole('button', { name: 'TEKS Registry' }).waitFor();
  check(await page.locator('.goal-evidence-copy').count() === 0, 'leaving the page leaves no copy behind, so other screens print as before');
  check(!errors.length, `no page error ${errors.join(' | ')}`);
  await close();

  for (const [name, viewport, colorScheme] of [['phone light', { width: 375, height: 812 }, 'light'], ['phone dark', { width: 375, height: 812 }, 'dark'], ['desk light', { width: 1366, height: 900 }, 'light'], ['desk dark', { width: 1366, height: 900 }, 'dark']]) {
    const at = await openScreens(browser, screens.origin, answer, { viewport, colorScheme });
    await at.show(TEACHER, props);
    await at.page.getByRole('button', { name: 'Goals', exact: true }).click();
    await at.page.locator('[data-goal-evidence]').getByText('10 students in the class').waitFor();
    const seen = await fit(at.page, '[data-goal-evidence-page]');
    check(seen.sideways <= 0 && !seen.small.length && !seen.dim.length && !at.errors.length, `${name}: fits, 44 px, readable ${JSON.stringify(seen)}`);
    check((await at.page.evaluate(() => document.activeElement.textContent)).startsWith('Goals'), `${name}: focus is on the page's heading`);
    if (pictures) await at.page.locator('[data-goal-evidence-page]').screenshot({ path: path.join(pictures, `${name.replace(' ', '-')}.png`) });
    await at.close();
  }
} finally {
  await browser.close();
  await screens.close();
}
process.exit(done());
