// The measurements' made-up school, on the Chromebook lane's rig (branch claude/lane-review-student-chromebook-day,
// docs/handoffs/lanes/review-student-chromebook-day/rig, used as it is). RIG names that folder in a checkout.
// It refuses to start unless the project is a demo- one and both emulators answer on this computer.
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const RIG = process.env.RIG;
if (!RIG) { console.error('RIG=<the rig folder> is needed. Nothing was read or written.'); process.exit(2); }
const load = (file) => import(pathToFileURL(path.join(path.resolve(RIG), file)));
for (const port of [8080, 9099]) {
  if (!await fetch(`http://127.0.0.1:${port}/`).then(() => true, () => false)) { console.error(`No emulator on 127.0.0.1:${port}. Nothing was read or written.`); process.exit(2); }
}
const { PROJECT, seed } = await load('seed.mjs');
if (!PROJECT.startsWith('demo-')) { console.error(`${PROJECT} is not a demo- project. Nothing was read or written.`); process.exit(2); }

export const QUESTIONS = 20;
/** Made-up questions, typed and choice in turn. */
const madeUp = (role) => Array.from({ length: QUESTIONS }, (_, n) => (n % 2
  ? { questionId: `${role}-c${n}`, activityRole: role, type: 'multiAnswer', prompt: `Made-up question ${n + 1}: which number is ${40 + n} plus 2?`, answerFields: [{ id: 'pick', label: 'Choice', answer: String(42 + n), options: [String(42 + n), String(52 + n), String(62 + n)] }] }
  : { questionId: `${role}-t${n}`, activityRole: role, type: 'literal', prompt: `Made-up question ${n + 1}: solve x - ${n + 1} = 30 for x.`, solveFor: 'x', acceptedAnswers: [String(31 + n)] }));
export const answerOf = (n) => (n % 2 ? String(42 + n) : String(31 + n));
export const LESSON = { dol: 'a-today', quiz: 'a-prereq-quiz' };

/** Empty the emulators and seed the school, with an open Exit Ticket and an open Quiz of made-up questions. */
export const seedMadeUp = () => seed('questions=real&prereq=1&p3StartMin=20&p3EndMin=9.9', {
  edit: (fixture) => {
    const lesson = fixture[`assignments/${LESSON.dol}`];
    lesson.sections.find((section) => section.role === 'dol').questions = madeUp('dol');
    const quiz = fixture[`assignments/${LESSON.quiz}`];
    quiz.sections[0].questions = madeUp('quiz');
    delete quiz.prerequisiteAssignmentId;
    for (const name of ['releaseAt', 'dueAt', 'lateDueAt']) quiz[name] = lesson[name];
  },
});
export const student = () => load('work.mjs');
/** Answer question n on screen, without pressing Submit. */
export const answer = async (page, n) => {
  const stage = page.locator('.mathmaster-question-stage');
  if (n % 2) await stage.getByText(answerOf(n), { exact: true }).first().click();
  else {
    const box = stage.locator('math-field').first();
    await box.click();
    await page.keyboard.press('Control+a');
    await page.keyboard.type(answerOf(n), { delay: 15 });
  }
  await stage.locator('button:enabled', { hasText: /^Submit/ }).last().waitFor({ timeout: 8000 });
  await page.waitForTimeout(250);
};
export const submit = (page) => page.locator('.mathmaster-question-stage button', { hasText: /^Submit/ }).last();
