/*
 * EVERY STUDENT JOURNEY, ON BOTH STUDENT VIEWS.
 *
 * A journey that imports this runs twice: on the new view, which is where a
 * student starts (src/platform/student/newStudentViewSwitch.js), then on
 * today's, opened as a student goes back to it, with ?classic=1.
 * STUDENT_VIEW=new or STUDENT_VIEW=classic runs one of them.
 *
 * The harness these journeys use (vite.config.mjs) does not
 * define the build's switch, so each page is given it before the app runs
 * (dressForStudentView, called by newSchoolContext).
 *
 * What a journey does is the same on both; only the way there differs (the
 * places, Home's rows, the account menu), and that is what is here.
 */
import { spawnSync } from 'node:child_process';

const VIEWS = ['new', 'classic'];
if (!process.env.STUDENT_VIEW) {
  const failed = VIEWS.filter((view) => {
    console.log(`\n######## ${view === 'new' ? 'the new student view' : "today's view, by ?classic=1"}`);
    return spawnSync(process.execPath, process.argv.slice(1), { stdio: 'inherit', env: { ...process.env, STUDENT_VIEW: view } }).status !== 0;
  });
  console.log(failed.length ? `\nFailed on: ${failed.join(', ')}` : '\nBoth student views passed.');
  process.exit(failed.length ? 1 : 0);
}
if (!VIEWS.includes(process.env.STUDENT_VIEW)) throw new Error(`STUDENT_VIEW is ${VIEWS.join(' or ')}`);

export const NEW_VIEW = process.env.STUDENT_VIEW === 'new';

const START = /^(Continue|Resume Question|Start)/;
const HOME = '[data-student-next="home"]';

/** The student is signed in and their view is drawn. */
export const studentSignedIn = async (page, timeout = 180000) => {
  if (NEW_VIEW) await page.locator('[data-student-frame-places] .sv-place:visible').first().waitFor({ timeout });
  else await page.getByText('Log Out').first().waitFor({ timeout });
};

/** Home's own way into the work it offers first. A phone's new Home is a list: its first row opens the assignment's page, which has the button. */
export const openFromHome = async (page, name = START) => {
  if (NEW_VIEW) {
    await page.locator(`${HOME} button:visible`).first().waitFor({ timeout: 60000 });
    if (!(await page.getByRole('button', { name }).filter({ visible: true }).count())) {
      await page.locator(`${HOME} [data-next-row]:visible`).first().click();
      await page.getByRole('button', { name: /^(Continue|Resume|Start) (?!.*Recovery)/ }).filter({ visible: true }).first().click();
      return;
    }
  }
  await page.getByRole('button', { name }).filter({ visible: true }).first().click();
};

const PLACES = { Home: 'home', Assignments: 'assignments', Grades: 'grades', 'My Rewards': 'rewards', 'My Math Path': 'mathPath', 'Tests & Exams': 'secureExams' };
/** One of the student's places, by today's name for it; the button that opens it, with a phone's More opened when it is in there. */
export const placeControl = async (page, label) => {
  if (!NEW_VIEW) return page.locator('nav[aria-label="Student navigation"]').filter({ visible: true }).first().locator('a', { hasText: label }).first();
  const place = page.locator(`[data-place="${PLACES[label]}"]:visible`).first();
  if (!(await place.count())) await page.locator('[data-place="more"]:visible').click();
  return place;
};

/** Log Out, where a student finds it: in sight today, in the account menu on the new view. */
export const logOutControl = async (page) => {
  if (NEW_VIEW) await page.locator('.sv-account__me:visible').first().click();
  return page.getByRole('button', { name: /^Log Out$/i }).or(page.getByRole('menuitem', { name: /^Log Out$/i })).filter({ visible: true }).first();
};

/** A phone's question tools: on the new view they are behind the bar's Tools button. */
export const openPhoneTools = async (page) => {
  const tools = page.locator('[data-question-tools]:visible');
  if (NEW_VIEW && await tools.count() && (await tools.first().getAttribute('aria-expanded')) !== 'true') await tools.first().click();
};

/** The question list, opened or folded. A laptop's new view has it in sight all the time: there is nothing to press. */
export const showQuestionList = async (page, open = true) => {
  const button = page.locator('.mathmaster-focus-view-button');
  if (NEW_VIEW && !(await button.isVisible())) return;
  if (NEW_VIEW && /show progress/i.test(await button.innerText()) !== open) return;
  await button.click();
  await page.waitForTimeout(500);
};

// Runs in each page before the app.
const giveTheSwitch = (classic) => {
  globalThis.__NEW_STUDENT_VIEW__ = true;
  const query = new URLSearchParams(globalThis.location.search);
  if (!classic || query.get('as') !== 'student' || query.has('classic')) return;
  query.set('classic', '1');
  globalThis.history.replaceState(globalThis.history.state, '', `${globalThis.location.pathname}?${query}${globalThis.location.hash}`);
};
export const dressForStudentView = (context) => context.addInitScript(giveTheSwitch, !NEW_VIEW);
