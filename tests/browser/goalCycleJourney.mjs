// ONE GOAL CYCLE, THROUGH BOTH SCREENS AND THE REAL FUNCTIONS, WITH MADE-UP PEOPLE: a teacher starts a cycle for a class;
// a student sets a goal (by keyboard alone); days pass and work comes due; the teacher confers with the student; the
// student sees what was agreed and looks back; the teacher closes the cycle and prints and saves the record.
//
// HOW TO RUN (Firestore emulator only; it serves the screens itself; needs pdftotext and pdfinfo):
//   npx firebase emulators:exec --only firestore --project mathmaster-finish-harness --config tests/browser/emulator/firebase.json \
//     "node --import ./tests/integration/support/emulatorTransactions.mjs tests/browser/goalCycleJourney.mjs [folder for pictures]"
//
// The screens' callables are answered by the functions themselves (functions/platformEntry.js) with student goals, goal
// cycles and district stamping stood in as on; the shipped switches are not touched. Everybody here is invented.
//
// "DAYS PASS" is the one thing done behind the screens: the cycle and the goal the screens made are written again as
// the store writes them, some days earlier, and two pieces of class work are put on record (one turned in on time,
// one late). Every figure then shown is the functions' own count of those records.
//
// Also checked on the way: a laptop and a phone, light and dark, for sideways scroll, small controls and dim text;
// WCAG 2.1 A and AA rules by axe on each screen; where focus goes; what is said to a screen reader; that the
// teacher's note is never sent to the student; and that four other people are refused by the server.
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { createServer } from 'vite';
import { checks, fit, openScreens, printed, root } from './goalScreensSupport.mjs';

const { chromium } = await import('./guardedBrowser.mjs');

assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'Run it in the Firestore emulator (see the top of this file).');
const pictures = process.argv[2] || null;
if (pictures) mkdirSync(pictures, { recursive: true });
const functionsRequire = createRequire(path.join(root, 'functions/index.js'));
const backend = functionsRequire('./platformEntry.js');
const { getFirestore } = functionsRequire('firebase-admin/firestore');
const db = getFirestore();
const tenancy = await import('../../functions/shared/districtTenancy.mjs');
const { standInDistrictFeaturesForTest } = await import('../../functions/shared/districtFeatureGate.mjs');
const { currentDistrictFeatures } = await import('../../functions/shared/districtFeatures.mjs');
const { resolveDistrictProfile } = await import('../../functions/shared/districtProfile.mjs');
const cycles = await import('../../functions/shared/goalCycles.mjs');
const kinds = await import('../../functions/shared/goalKinds.mjs');
const record = await import('../../functions/shared/goalCycleRecord.mjs');
standInDistrictFeaturesForTest({ ...currentDistrictFeatures(), studentGoals: true });
tenancy.standInDistrictTenancyForTest({ ...tenancy.DISTRICT_TENANCY, stampNewWrites: true });
cycles.standInGoalCyclesForTest({ on: true });

const DISTRICT = resolveDistrictProfile().id;
const DAY = 86400000;
const NOW = Date.now();
const CLASS = 'gcj-class';
const TEACHER = { role: 'teacher', email: 'gcj.teacher@example.test' };
// Invented names; nobody's.
const NAMES = [['Wrenna', 'Oduya'], ['Tobiah', 'Lindqvist'], ['Ximena', 'Farrow'], ['Idris', 'Kowalczyk'], ['Saoirse', 'Whitlock'], ['Caspian', 'Reyes-Holt'],
  ['Anneliese', 'Tran'], ['Bodhi', 'Marchetti'], ['Leocadia', 'Nwosu'], ['Fintan', 'Abara'], ['Marisol', 'Vantongeren'], ['Quillon', 'Desrosiers']];
const ROSTER = NAMES.map(([firstName, lastName], index) => ({ studentId: String(9915501 + index), firstName, lastName }));
const STUDENT = { role: 'student', studentId: ROSTER[0].studentId };
const FULL_NAME = `${ROSTER[0].firstName} ${ROSTER[0].lastName}`;
const NOTE = 'Agreed to ask sooner when stuck.';
const PLAN = { when: 'getOneWrong', will: 'askMyTeacher' };
const put = (at, data) => db.doc(at).set({ [tenancy.DISTRICT_FIELD]: DISTRICT, ...data });
const all = async (collection, field, value) => (await db.collection(collection).where(field, '==', value).get()).docs.map((doc) => ({ id: doc.id, ...doc.data() }));

await put(`classes/${CLASS}`, { classId: CLASS, name: 'Algebra I', period: 'Period 3', teacherOfRecord: TEACHER.email, status: 'active', course: 'algebra1' });
await put('classes/gcj-other', { classId: 'gcj-other', name: 'Algebra I', period: 'Period 5', teacherOfRecord: 'gcj.other@example.test', status: 'active', course: 'algebra1' });
await Promise.all(ROSTER.map((student) => put(`grades/${student.studentId}`, { classId: CLASS, status: 'active', firstName: student.firstName, lastName: student.lastName, assignedTeacherEmail: TEACHER.email })));
await put('grades/9915599', { classId: 'gcj-other', status: 'active', firstName: 'Elsewhere', lastName: 'Madeup', assignedTeacherEmail: 'gcj.other@example.test' });

const calls = [];
const sent = []; // every answer that went to the student's screen, to look for the teacher's note in
const answer = async (name, { as, data }) => {
  calls.push(name);
  const token = as.role === 'student' ? { role: 'student', studentId: as.studentId } : { role: as.role, email: as.email, email_verified: true };
  try {
    const result = await backend[name].run({ auth: { uid: as.studentId || as.email, token: { [tenancy.DISTRICT_FIELD]: as.district || DISTRICT, ...token } }, data });
    if (as.role === 'student') sent.push(JSON.stringify(result));
    return result;
  } catch (error) {
    throw Object.assign(new Error(error.message), { code: error.code, details: error.details });
  }
};

const { check, done } = checks();
const PORT = 5234;
const server = await createServer({ configFile: path.join(root, 'tests/browser/goalCycleScreens.vite.config.mjs'), root, logLevel: 'error', server: { host: '127.0.0.1', port: PORT, strictPort: true, hmr: false } });
await server.listen();
const origin = `http://127.0.0.1:${PORT}`;
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const axeSource = readFileSync(functionsRequire.resolve('axe-core/axe.min.js', { paths: [root] }), 'utf8');

/** WCAG 2.1 A and AA by axe, inside `selector`: the rules broken, each with how many places. */
const axe = async (page, selector) => {
  await page.evaluate(axeSource);
  return page.evaluate(async (within) => {
    const result = await window.axe.run(within, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
    return result.violations.map((found) => `${found.id} (${found.nodes.length}: ${found.nodes[0].html.slice(0, 80)})`);
  }, selector);
};
const shot = async (page, name) => { if (pictures) await page.screenshot({ path: path.join(pictures, `${name}.png`), fullPage: true }); };
/** Tab until the focused control reads `words` (its label or its own text); false if forty presses do not reach it. */
const tabTo = async (page, words) => {
  for (let press = 0; press < 40; press += 1) {
    await page.keyboard.press('Tab'); // eslint-disable-line no-await-in-loop
    const at = await page.evaluate(() => { const node = document.activeElement; return `${node?.closest?.('label')?.textContent || ''} ${node?.textContent || ''} ${node?.getAttribute?.('aria-label') || ''}`; }); // eslint-disable-line no-await-in-loop
    if (at.includes(words)) return true;
  }
  return false;
};
const focusedText = (page) => page.evaluate(() => document.activeElement?.textContent || '');
const dashboard = { classes: [{ classId: CLASS, name: 'Algebra I', period: 'Period 3', teacherOfRecord: TEACHER.email }], allStudents: ROSTER.map((student) => ({ id: student.studentId, displayName: `${student.firstName} ${student.lastName}`, classId: CLASS, status: 'active' })), assignments: [] };
const SIZES = [['laptop', { viewport: { width: 1366, height: 768 } }], ['phone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }]];
/** The screen as it stands, on a laptop and a phone, light and dark: how it fits, and axe. */
const everyWay = async (who, props, selector, label, ready) => {
  for (const [size, options] of SIZES) {
    for (const theme of ['light', 'dark']) {
      const view = await openScreens(browser, origin, answer, { ...options, colorScheme: theme, deviceScaleFactor: pictures ? 2 : 1 }); // eslint-disable-line no-await-in-loop
      await view.show(who, props); // eslint-disable-line no-await-in-loop
      await ready(view.page); // eslint-disable-line no-await-in-loop
      const found = await fit(view.page, selector); // eslint-disable-line no-await-in-loop
      const broken = await axe(view.page, selector); // eslint-disable-line no-await-in-loop
      check(found.sideways <= 0 && !found.small.length && !found.dim.length, `${label}, ${size}, ${theme}: no sideways scroll, no control under 44 px, no dim text ${JSON.stringify(found.sideways > 0 || found.small.length || found.dim.length ? found : '')}`);
      check(!broken.length, `${label}, ${size}, ${theme}: axe finds no WCAG 2.1 A or AA problem ${broken.join('; ')}`);
      check(!view.errors.length, `${label}, ${size}, ${theme}: no page error ${view.errors.join(' | ')}`);
      await shot(view.page, `${label.replace(/[^a-z0-9]+/gi, '-')}-${size}-${theme}`); // eslint-disable-line no-await-in-loop
      await view.close(); // eslint-disable-line no-await-in-loop
    }
  }
};
const openGoals = async (page) => {
  await page.getByRole('button', { name: 'Goals', exact: true }).click();
  await page.locator('[data-goal-cycle]').waitFor();
};

try {
  // ---- 1. THE TEACHER STARTS A CYCLE --------------------------------------------------------------------------------
  const teacher = await openScreens(browser, origin, answer);
  await teacher.show(TEACHER, dashboard);
  await openGoals(teacher.page);
  const cycleCard = teacher.page.locator('[data-cycle-card]');
  check((await cycleCard.innerText()).includes('No goal cycle is running for this class.'), 'the teacher is told no cycle is running, and is offered to start one');
  check(!calls.includes('getGoalEvidenceReport'), 'with cycles on, the Goals page shows the class cycle, not the earlier report');
  await cycleCard.getByRole('button', { name: 'Change settings first' }).click();
  const groups = await cycleCard.locator('fieldset[data-cycle-setting]').evaluateAll((nodes) => nodes.map((node) => node.dataset.cycleSetting));
  check(JSON.stringify(groups) === JSON.stringify(cycles.cycleSettingsList().map((setting) => setting.key)), `the settings form is the server's own list: ${groups.join(', ')}`);
  await cycleCard.locator('[data-cycle-setting="weeks"]').getByLabel('2 weeks').check();
  await cycleCard.locator('[data-cycle-setting="reflectionOpensDaysBefore"]').getByLabel('7 days before').check();
  await teacher.page.evaluate(() => { const button = [...document.querySelectorAll('button')].find((node) => node.textContent === 'Start with these settings'); button.click(); button.click(); });
  await cycleCard.getByText(/^Goal cycle 1: started/).waitFor();
  let stored = await all('classGoalCycles', 'classId', CLASS);
  check(stored.length === 1 && stored[0].settings.weeks === 2 && stored[0].settings.reflectionOpensDaysBefore === 7 && stored[0][tenancy.DISTRICT_FIELD] === DISTRICT, 'one cycle is on record with the chosen settings and its district, though Start was pressed twice');
  check((await teacher.page.locator('[data-goal-cycle] [role="status"]').first().innerText()).includes('The goal cycle has started.'), 'a screen reader is told the cycle has started');
  check((await focusedText(teacher.page)).includes('The goal cycle has started.'), 'and focus is on that message');
  check((await teacher.page.locator('[data-cycle-students]').innerText()).includes('0 of 12 students have set a goal.'), 'the class is listed: 0 of 12 students have set a goal');
  await shot(teacher.page, 'teacher-1-cycle-started');

  // ---- 2. THE STUDENT SETS A GOAL, BY KEYBOARD ALONE ----------------------------------------------------------------
  const student = await openScreens(browser, origin, answer);
  await student.show(STUDENT);
  const panel = student.page.locator('[data-cycle-goal-panel]');
  await panel.locator('[data-cycle-line]').waitFor();
  check((await panel.locator('[data-cycle-line]').innerText()).startsWith('Goal cycle 1. Last day: '), `the student sees the class's cycle: "${await panel.locator('[data-cycle-line]').innerText()}"`);
  check((await panel.innerText()).includes('Your teacher can see your goals and may use them to show how our class is learning.'), 'and is told, before setting one, that the teacher can see goals');
  await panel.getByRole('button', { name: 'Set a goal' }).focus();
  await student.page.keyboard.press('Enter');
  await panel.locator('[data-cycle-goal-step="1"]').waitFor();
  check((await focusedText(student.page)) === 'Step 1 of 3: what kind of goal?', 'keyboard: after Enter on "Set a goal", focus is on the step\'s heading');
  check(await tabTo(student.page, 'Get better at one skill') || await tabTo(student.page, 'Turn in my work on time'), 'keyboard: Tab reaches the kinds of goal');
  // Arrow keys move through one group of radios until the wanted one is chosen.
  for (let press = 0; press < 6 && !(await panel.getByLabel(/Turn in my work on time/).isChecked()); press += 1) await student.page.keyboard.press(press ? 'ArrowDown' : 'Space'); // eslint-disable-line no-await-in-loop
  check(await panel.getByLabel(/Turn in my work on time/).isChecked(), 'keyboard: Space and the arrow keys choose "Turn in my work on time"');
  check(await tabTo(student.page, 'Next'), 'keyboard: Tab reaches Next');
  await student.page.keyboard.press('Enter');
  await panel.locator('[data-cycle-goal-step="2"]').waitFor();
  check((await focusedText(student.page)) === 'Step 2 of 3: my goal', 'keyboard: focus is on step 2\'s heading');
  await tabTo(student.page, 'Turn in all my work on time');
  await student.page.keyboard.press('Space');
  check(await tabTo(student.page, 'Next'), 'keyboard: Tab reaches Next again');
  await student.page.keyboard.press('Enter');
  await panel.locator('[data-cycle-goal-step="3"]').waitFor();
  await tabTo(student.page, 'get one wrong');
  for (let press = 0; press < 6 && !(await panel.getByLabel('feel stuck').isChecked()); press += 1) await student.page.keyboard.press(press ? 'ArrowDown' : 'Space'); // eslint-disable-line no-await-in-loop
  await tabTo(student.page, 'look at a worked example');
  for (let press = 0; press < 6 && !(await panel.getByLabel('use Ask my teacher').isChecked()); press += 1) await student.page.keyboard.press(press ? 'ArrowDown' : 'Space'); // eslint-disable-line no-await-in-loop
  check(await tabTo(student.page, 'Set my goal'), 'keyboard: Tab reaches "Set my goal" once a plan is chosen');
  await student.page.keyboard.press('Enter');
  await student.page.keyboard.press('Enter');
  await panel.locator('[data-cycle-goal="running"]').waitFor();
  let goals = await all('studentGoals', 'studentId', STUDENT.studentId);
  check(goals.length === 1 && goals[0].kind === 'onTime' && goals[0].aim === 'all' && goals[0].cycleId === stored[0].id && goals[0][tenancy.DISTRICT_FIELD] === DISTRICT && goals[0].plan.when === 'feelStuck' && goals[0].plan.will === 'askMyTeacher',
    'one goal is on record, in the class\'s cycle, with its district and the plan chosen, though Enter was pressed twice');
  check((await panel.locator('[data-cycle-goal-figure]').innerText()).includes('No work has come due yet.'), 'the card says, truthfully, that no work has come due yet');
  await shot(student.page, 'student-1-goal-set');

  // ---- 3. DAYS PASS (behind the screens; see the top of this file) ---------------------------------------------------
  const settings = stored[0].settings;
  let earlier = null;
  let daysAgo = 8;
  for (; daysAgo <= 13; daysAgo += 1) {
    earlier = cycles.buildCycleRecord({ classId: CLASS, teacherEmail: TEACHER.email, number: 1, settings, now: NOW - daysAgo * DAY });
    if (cycles.cycleState(earlier, NOW) === cycles.GOAL_CYCLE_STATE.LOOKING_BACK) break;
  }
  assert.equal(cycles.cycleState(earlier, NOW), cycles.GOAL_CYCLE_STATE.LOOKING_BACK, 'a start day is found on which the cycle is in its looking-back days today');
  await put(`classGoalCycles/${stored[0].id}`, earlier);
  const goalAs = (studentId, choice, setDaysAgo) => kinds.buildCycleGoalRecord({ studentId, classId: CLASS, cycleId: stored[0].id, choice: { plan: PLAN, ...choice }, start: null, now: NOW - setDaysAgo * DAY, endsAt: earlier.endsAt, teacherEmails: [TEACHER.email] });
  await put(`studentGoals/${goals[0].id}`, goalAs(STUDENT.studentId, { kind: 'onTime', aim: 'all', plan: goals[0].plan }, daysAgo - 0.5));
  // Five more students of the class set goals too (as the store writes them), so the class has numbers to show.
  const others = [{ kind: 'onTime', aim: 'allButOne' }, { kind: 'pathWeeks', aim: 'all' }, { kind: 'testScore', aim: 80 }, { kind: 'onTime', aim: 'all' }, { kind: 'pathWeeks', aim: 'allButOne' }];
  await Promise.all(others.map((choice, index) => put(`studentGoals/gcj-goal-${index + 2}`, goalAs(ROSTER[index + 1].studentId, choice, daysAgo - 1))));
  const work = (id, dueDaysAgo) => put(`assignments/${id}`, { schemaVersion: 5, title: id, assignedClassIds: [CLASS], dueAt: new Date(NOW - dueDaysAgo * DAY).toISOString(), sections: [{ id: 's1', role: 'classwork', questions: [0, 1].map((index) => ({ id: `q${index}`, activityRole: 'classwork', prompt: 'made up' })) }] });
  const finished = (finishedDaysAgo) => Object.fromEntries([0, 1].map((index) => [index, { status: index ? 'expired' : 'correct', totalAttempts: 1, lastAttemptAt: new Date(NOW - finishedDaysAgo * DAY - index * 1000).toISOString() }]));
  await work('gcj-work-1', 6);
  await work('gcj-work-2', 5);
  await db.doc(`grades/${STUDENT.studentId}`).update({ gradesByAssignment: { 'gcj-work-1': finished(7), 'gcj-work-2': finished(3) } });

  await student.show(STUDENT);
  await panel.locator('[data-cycle-goal="running"]').waitFor();
  const studentFigure = (await panel.locator('[data-cycle-goal-figure]').innerText()).replace(/^So far: /, '');
  check(studentFigure === '1 of 2 pieces of work due were turned in on time.', `the student's card counts the work on record: "${studentFigure}"`);
  check((await panel.innerText()).includes(kinds.FIGURE_SOURCE.onTime), `and says where the figure comes from: "${kinds.FIGURE_SOURCE.onTime}"`);

  // ---- 4. THE TEACHER CONFERS WITH THE STUDENT -----------------------------------------------------------------------
  await teacher.show(TEACHER, dashboard);
  await openGoals(teacher.page);
  const row = teacher.page.locator(`[data-cycle-row="${STUDENT.studentId}"]`);
  await row.waitFor();
  const rowText = await row.innerText();
  check(rowText.includes(FULL_NAME) && rowText.includes('Turn in all my work on time') && rowText.includes(studentFigure), 'the teacher sees the same goal and the same figure as the student');
  check((await teacher.page.locator('[data-cycle-students]').innerText()).includes('6 of 12 students have set a goal.'), 'and the class: 6 of 12 students have set a goal');
  await row.getByRole('button', { name: `Confer with ${FULL_NAME}` }).click();
  const form = teacher.page.locator(`[data-cycle-conference="${STUDENT.studentId}"]`);
  await form.waitFor();
  check((await focusedText(teacher.page)) === `Conference with ${FULL_NAME}`, 'focus moves to the conference\'s heading');
  check(await form.getByRole('button', { name: 'Save the conference' }).isDisabled(), 'the conference cannot be saved before something is agreed');
  await form.getByLabel('Change the plan').check();
  await form.getByLabel('get one wrong').check();
  await form.getByLabel('do my Corrections').check();
  await form.getByLabel(/My note/).fill(NOTE);
  await shot(teacher.page, 'teacher-2-conference');
  await form.getByRole('button', { name: 'Save the conference' }).click();
  await teacher.page.locator('[data-goal-cycle] [role="status"]').first().getByText('The conference is saved.').waitFor();
  const checkIns = await all('studentGoalCheckIns', 'studentId', STUDENT.studentId);
  check(checkIns.length === 1 && checkIns[0].agreed === 'changePlan' && checkIns[0].note === NOTE && checkIns[0][tenancy.DISTRICT_FIELD] === DISTRICT, 'one conference is on record, with what was agreed, the teacher\'s note and its district');
  goals = await all('studentGoals', 'studentId', STUDENT.studentId);
  check(goals[0].plan.when === 'getOneWrong' && goals[0].plan.will === 'doCorrections', 'and the goal\'s plan is the one agreed');
  const conferredCell = row.locator('td').nth(3);
  await conferredCell.getByText('Not yet').waitFor({ state: 'detached', timeout: 15000 }).catch(() => {});
  check(/^[A-Z][a-z]+ \d+/.test(await conferredCell.innerText()), `the row shows the day of the conference: "${await conferredCell.innerText()}"`);

  // ---- 5. THE STUDENT SEES WHAT WAS AGREED, AND LOOKS BACK ----------------------------------------------------------
  sent.length = 0;
  await student.show(STUDENT);
  await panel.locator('[data-cycle-goal-conferences]').waitFor();
  const talks = await panel.locator('[data-cycle-goal-conferences]').innerText();
  check(talks.includes('you and your teacher agreed: Change the plan.'), `the student sees what was agreed: "${talks.replace(/\s+/g, ' ')}"`);
  check((await panel.innerText()).includes('When I get one wrong, I will do my Corrections.'), 'and the new plan');
  check(sent.length > 0 && !sent.some((text) => text.includes(NOTE) || /"note"/.test(text)) && !(await student.page.content()).includes(NOTE), 'the teacher\'s note is in nothing sent to the student, and nowhere on the student\'s page');
  await panel.getByRole('button', { name: 'Look back on my goal' }).click();
  const lookBack = panel.locator('[data-cycle-look-back]');
  check(await lookBack.getByRole('button', { name: 'Save my look back' }).isDisabled(), 'the look back cannot be saved until each question has an answer');
  const questions = await lookBack.locator('fieldset').count();
  for (let index = 0; index < questions; index += 1) await lookBack.locator('fieldset').nth(index).getByRole('radio').first().check(); // eslint-disable-line no-await-in-loop
  await shot(student.page, 'student-2-look-back');
  await lookBack.getByRole('button', { name: 'Save my look back' }).click();
  await lookBack.getByRole('button', { name: 'Change my answers' }).waitFor();
  const reflections = (await all('studentGoalCheckIns', 'studentId', STUDENT.studentId)).filter((entry) => entry.type === 'reflection');
  check(questions === 3 && reflections.length === 1 && reflections[0][tenancy.DISTRICT_FIELD] === DISTRICT, 'three questions, one look back on record, with its district');
  check(!student.errors.length, `the student's screen: no page error ${student.errors.join(' | ')}`);

  // ---- 6. EVERY WAY THE SCREENS ARE SEEN -----------------------------------------------------------------------------
  await everyWay(STUDENT, undefined, '[data-cycle-goal-panel]', 'student panel with a goal', (page) => page.locator('[data-cycle-goal="running"]').waitFor());
  await everyWay({ role: 'student', studentId: ROSTER[11].studentId }, undefined, '[data-cycle-goal-panel]', 'student panel setting a goal', async (page) => {
    await page.locator('[data-cycle-goal-panel]').getByRole('button', { name: 'Set a goal' }).click();
    await page.locator('[data-cycle-goal-step="1"]').waitFor();
  });
  await everyWay(TEACHER, dashboard, '[data-goal-cycle]', 'teacher class cycle', async (page) => {
    await openGoals(page);
    await page.locator(`[data-cycle-row="${STUDENT.studentId}"]`).waitFor();
    await page.locator(`[data-cycle-row="${ROSTER[1].studentId}"]`).getByRole('button').click();
    await page.locator('[data-cycle-conference]').waitFor();
    await page.locator('[data-cycle-card]').getByRole('button', { name: 'Change settings' }).click();
    await page.locator('[data-cycle-setting="kinds"] button[aria-pressed]').first().waitFor();
  });

  // ---- 7. THE TEACHER CLOSES THE CYCLE, AND PRINTS AND SAVES THE RECORD ----------------------------------------------
  await teacher.show(TEACHER, dashboard);
  await openGoals(teacher.page);
  await row.waitFor();
  check((await row.innerText()).includes('Yes'), 'the teacher sees that the student has looked back');
  await cycleCard.getByRole('button', { name: 'Close the cycle', exact: true }).click();
  check((await cycleCard.innerText()).includes('Closing ends the cycle today.'), 'closing is explained, and asked for a second time, before it happens');
  await cycleCard.getByRole('button', { name: 'Close the cycle now' }).click();
  await cycleCard.getByText('No goal cycle is running for this class.').waitFor();
  stored = await all('classGoalCycles', 'classId', CLASS);
  check(stored.length === 1 && stored[0].status === cycles.GOAL_CYCLE_STATUS.CLOSED && Number(stored[0].closedAt) > 0, 'the cycle on record is closed');
  const ended = await teacher.page.locator('[data-cycle-students]').innerText();
  check(ended.includes('It has ended.') && ended.includes(FULL_NAME), 'the ended cycle is still shown, with its students');
  check(await row.getByRole('button').count() === 0, 'and nobody can be conferred with in an ended cycle');

  const card = teacher.page.locator('[data-cycle-record]');
  await card.getByLabel('My notes for this copy').fill('Cycle 1, made-up class.');
  const beforeCopies = JSON.stringify([await all('classGoalCycles', 'classId', CLASS), await all('studentGoals', 'classId', CLASS), await all('studentGoalCheckIns', 'classId', CLASS)]);
  const everyName = new RegExp(ROSTER.flatMap((entry) => [entry.firstName, entry.lastName, entry.studentId]).join('|'));
  await teacher.page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  let copy = await printed(teacher.page, pictures ? path.join(pictures, 'record-no-students.pdf') : null);
  check(!everyName.test(copy.text) && !copy.text.includes(NOTE), 'the copy with "No": no student\'s name, no id, and no conference note');
  check(copy.text.includes(record.NOT_A_RATING) && copy.text.includes(record.EVIDENCE_LINE) && copy.text.includes('Cycle 1, made-up class.'), 'it carries the owner\'s two sentences and the teacher\'s notes for this copy');
  check([record.RECORD_HEADINGS.process, record.RECORD_HEADINGS.outcomes, record.RECORD_HEADINGS.sources].every((heading) => copy.text.includes(heading)), `it has its parts: ${record.RECORD_HEADINGS.process}; ${record.RECORD_HEADINGS.outcomes}; ${record.RECORD_HEADINGS.sources}`);
  check(copy.title.startsWith('Goal cycle 1') && copy.title.includes('Period 3'), `a PDF would be saved as "${copy.title}"`);
  check(!/because|caused|thanks to|led to|as a result/i.test(copy.text.replace(record.IN_ORDER, '')) && !/detect|cheat/i.test(copy.text), 'it says what happened and never why; nothing about one thing causing another');
  check(!/Set a goal|Standards|Close the cycle|Include students/.test(copy.text), 'nothing of the screen is on the paper');
  await card.getByLabel('Names', { exact: true }).check();
  await card.getByRole('button', { name: 'Include my conference notes' }).click();
  check(await card.getByRole('button', { name: 'Include my conference notes', pressed: true }).count() === 1, 'a screen reader is told the conference notes are included');
  copy = await printed(teacher.page, pictures ? path.join(pictures, 'record-names-and-notes.pdf') : null);
  check(copy.text.includes(FULL_NAME) && copy.text.includes(NOTE) && copy.text.includes('Turn in all my work on time') && !copy.text.includes(STUDENT.studentId), 'with Names and notes asked for: the student, the goal, the note; still no id');
  await card.getByLabel('Initials', { exact: true }).check();
  copy = await printed(teacher.page);
  check(copy.text.includes('W. O.') && !everyName.test(copy.text.replace(/W\. O\./g, '')), 'with Initials: initials only');
  await teacher.page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  check(await card.getByLabel('No', { exact: true }).isChecked(), 'after a print the students choice is back at No');

  await card.getByLabel('Names', { exact: true }).check();
  const [download] = await Promise.all([teacher.page.waitForEvent('download'), card.getByRole('button', { name: 'Save as text' }).click()]);
  const text = readFileSync(await download.path(), 'utf8');
  check(/^goal-cycle-1-.*\.txt$/.test(download.suggestedFilename()) && text.includes(FULL_NAME) && text.includes(record.EVIDENCE_LINE) && text.includes(record.RECORD_HEADINGS.process), `"Save as text" gives a plain file, ${download.suggestedFilename()}, with the same record`);
  check(await card.getByLabel('No', { exact: true }).isChecked(), 'and the students choice is back at No after it');
  check(JSON.stringify([await all('classGoalCycles', 'classId', CLASS), await all('studentGoals', 'classId', CLASS), await all('studentGoalCheckIns', 'classId', CLASS)]) === beforeCopies, 'printing and saving changed nothing on record');
  const kept = await teacher.page.evaluate(() => JSON.stringify([Object.keys(localStorage), Object.keys(sessionStorage), document.cookie]));
  check(!/goal|cycle|record/i.test(kept), `nothing of the record is kept on the device: ${kept}`);
  await shot(teacher.page, 'teacher-3-ended-with-record');
  check(!teacher.errors.length, `the teacher's screen: no page error ${teacher.errors.join(' | ')}`);

  // ---- 8. FOUR OTHER PEOPLE, REFUSED BY THE SERVER -------------------------------------------------------------------
  const refused = async (who, name = 'getClassGoalProgress', data = { classId: CLASS }) => { try { await answer(name, { as: who, data }); return 'answered'; } catch (error) { return error.code; } };
  check(await refused({ role: 'teacher', email: 'gcj.other@example.test' }) === 'permission-denied', 'another teacher is refused the class\'s goals');
  check(await refused({ role: 'admin', email: 'gcj.admin@example.test' }) === 'permission-denied', 'an administrator is refused them');
  check(await refused(STUDENT) === 'permission-denied', 'a student is refused them');
  check(['permission-denied', 'not-found'].includes(await refused({ ...TEACHER, district: 'another-district' })), 'the same teacher\'s sign-in from another district is refused them');
  const elsewhere = await answer('getMyGoalCycle', { as: { role: 'student', studentId: '9915599' }, data: {} });
  check(elsewhere.cycle === null && !JSON.stringify(elsewhere).includes(ROSTER[0].lastName), 'a student of another class sees no cycle and nobody of this class');
  await teacher.close();
  await student.close();
} finally {
  await browser.close();
  await server.close();
}
process.exit(done());
