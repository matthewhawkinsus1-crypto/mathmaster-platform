/*
 * OPENS EVERY ELEMENT A STUDENT MEETS, IN THE NEW STUDENT VIEW PREVIEW, and
 * takes its picture (docs/preview/elements/, docs/preview/elements.md).
 *
 *   npm run demo:school -- --new-student-view      (in one terminal)
 *   node scripts/preview-elements-walk.mjs [--only=hint,tries]
 *
 * Each element is opened in a made-up school of its own, some with a setting
 * of the harness's (a class ending soon, a student with Spanish). It prints
 * one line for each, and fails if one is missing where the list says it works.
 */
import './lib/operatorLoadGuard.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SAME_SCHOOL } from './lib/demoSchoolPreviewPage.mjs';
import { installDeviceStorageFault, setDeviceStorageFull } from '../tests/browser/teacherWorkflow/deviceStorageFault.mjs';
import { STATES_ASSIGNMENTS as WORK } from '../tests/browser/teacherWorkflow/demoSchoolStates.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:8080';
const shots = path.join(root, 'docs/preview/elements');
const only = process.argv.find((entry) => entry.startsWith('--only='))?.slice(7).split(',');
fs.mkdirSync(shots, { recursive: true });
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});

const DEVON = '910029';
const OAKLEY = '910002';
const press = (page, name) => page.getByRole('button', { name }).filter({ visible: true }).first().click();
const place = (label) => (page) => page.locator('[data-student-frame-places]:visible .sv-place').filter({ hasText: label }).first().click();
const answerWrong = async (page) => {
  const type = async (text) => { await page.locator('[data-question-layout] input:visible, [data-question-layout] math-field:visible').first().click(); await page.keyboard.type(text); };
  await type('9');
  await press(page, 'Next part');
  await type('1');
  await press(page, /^Submit/);
};
const steps = async (page) => {
  for (let step = 0; step < 2; step += 1) { await page.locator('[data-example-dialog]').getByRole('button', { name: 'Next', exact: true }).click(); await page.waitForTimeout(1500); }
};
const store = (page, action, value) => page.evaluate(action, value);
const lobby = async (page) => {
  await store(page, () => {
    const db = globalThis.__mmHarnessStore;
    db.set('liveChallengeRooms/preview-room', { schemaVersion: 2, roomId: 'preview-room', title: 'Period 3 Live Challenge', status: 'lobby', roundCount: 2, roundSeconds: 30, currentRound: -1, currentQuestion: null, roundStartedAt: null, roundEndsAt: null });
    db.set('liveChallengeRooms/preview-room/players/preview-player', { playerKey: 'preview-player', alias: 'Swift Otter', joined: false, score: 0, correctCount: 0, roundsAnswered: 0, streak: 0, answeredRound: -1 });
    db.set('liveChallengeInvites/910002', { roomId: 'preview-room', title: 'Period 3 Live Challenge', alias: 'Swift Otter', playerKey: 'preview-player', status: 'invited' });
  });
  await press(page, /Challenge lobby open/);
  await press(page, /Enter Challenge Lobby/);
};
// The harness takes every write, offline too, so work that cannot be stored is shown with a device that is full.
const typeOnAFullDevice = async (page) => {
  await setDeviceStorageFull(page, true);
  await page.locator('[data-question-layout] input:visible, [data-question-layout] math-field:visible').first().click();
  await page.keyboard.type('9');
  await page.locator('[data-save-line]').filter({ hasText: /Not saved/ }).first().waitFor({ state: 'attached', timeout: 15000 });
};
const spotlight = async (page) => {
  await store(page, () => {
    const now = Date.now();
    globalThis.__mmHarnessStore.importDoc('liveSpotlightRequests/preview-spotlight', {
      studentId: '910003', classId: 'c-alg2-p3', assignmentId: 'a-today', status: 'requested', requestedAt: { __ts: now }, expiresAt: { __ts: now + 110000 },
    });
  });
  // It is drawn above the question, and the page opens scrolled past it (elements.md).
  await page.locator('[data-spotlight-request]').waitFor();
  await page.evaluate(() => globalThis.scrollTo(0, 0));
  await page.waitForTimeout(500);
};
const every = `${WORK.toDo}/classwork/`;

// [name, words or a selector that must be on the screen, { at: address after /assignments/, who, extra: harness settings, keep: leave a worked example open, act }]
const ELEMENTS = [
  ['start', /^Start/, { act: async () => {} }],
  ['sections', /Practice/, { at: `${every}3` }],
  ['notes', /Go to Classwork/, { at: `${every}1` }],
  ['moving-equation', '[data-example-dialog]', { at: `${every}1`, keep: true, act: async (page) => { await press(page, /Go to Classwork/); await steps(page); } }],
  ['moving-graph', '[data-example-dialog]', { at: `${every}2`, keep: true, act: async (page) => { await press(page, /Go to Classwork/).catch(() => {}); await steps(page); } }],
  ['step-algebra', /Undo/, { at: `${every}1`, act: (page) => press(page, /Go to Classwork/) }],
  ['typed', /Next part|Submit/, { at: `${every}3` }],
  ['one-choice', /They are equally steep/, { at: `${every}4` }],
  ['select-two', /represent the line/, { at: `${every}5` }],
  ['drop-down', /graph of/, { at: `${every}6` }],
  ['tiles', /slope/, { at: `${every}7` }],
  ['table', /In the solution set/, { at: `${every}8` }],
  ['graph-a-line', /Construct the line/, { at: `${every}9` }],
  ['balance-board', /Choose an operation/, { at: `${every}10` }],
  ['in-steps', /candle/, { at: `${every}11` }],
  ['calculator', /GRAPHING CALCULATOR|Graphing calculator/i, { at: `${every}3`, act: (page) => press(page, /^\W*Graphing calculator/i) }],
  ['no-calculator', /no calculator|not allowed|without a calculator/i, { at: `${every}4` }],
  ['references', /Reference Sheet/i, { at: `${every}3`, act: (page) => press(page, /^Reference/) }],
  ['scratchpad', /Scratchpad/, { at: `${every}3`, act: (page) => press(page, /^Scratchpad/) }],
  ['work-view', /Close|Exit|Done/, { at: `${every}9`, act: (page) => press(page, /Open Work View/) }],
  ['staar', /Notepad|Line reader/i, { at: `${WORK.toDo}/practice/2` }],
  ['hint', /Which number in each equation/, { at: `${every}4`, act: (page) => press(page, /^Show a hint/) }],
  ['tips', /Tips/, { at: `${every}1`, act: async (page) => { await press(page, /Go to Classwork/); await press(page, /^\W*Notes/); } }],
  ['not-quite', /Not quite|2 of 3/i, { at: `${every}3`, act: answerWrong }],
  ['read-aloud', /Read aloud|Stop/, { at: `${every}4`, act: (page) => press(page, /Read aloud/) }],
  ['translation', /Español|Spanish|Traduc/i, { at: 'a-eb/classwork/1', who: '910960', extra: 'eb=1', act: (page) => press(page, /Translate/) }],
  ['large-text-contrast', '[data-question-layout]', { at: 'a-today/classwork/1', who: '910005' }],
  ['warm-up', /Warm-Up open/, { at: 'a-today/warmup/1', who: OAKLEY }],
  ['exit-ticket', /Exit ticket/, { at: 'a-today/dol/1', who: OAKLEY, extra: 'p3StartMin=45&p3EndMin=9' }],
  ['exit-ticket-closed', /Time is up|closed|ended/i, { at: 'a-today/dol/1', who: OAKLEY, extra: 'p3Over=1' }],
  ['pack-up', '[data-pack-up-notice]', { at: 'a-today/classwork/1', who: '910003', extra: 'p3StartMin=45&p3EndMin=4' }],
  ['late-pass', /Use a Late Pass/, { at: `${WORK.reopenable}/classwork/2` }],
  ['recovery', /Recovery/, { at: 'a-section-doors/practice/1', who: '910982', extra: 'recovery=doors' }],
  ['my-answers', /My answers|answers and solutions/i, { at: `${WORK.done}/results`, act: (page) => page.getByRole('tab', { name: /My answers/ }).or(page.getByRole('button', { name: /My answers/ })).first().click() }],
  ['held-grade', /not released|teacher/i, { at: `${WORK.held}/results` }],
  ['grades', /How this grade is figured/, { act: place('Grades') }],
  ['rewards', /Late Pass/, { act: place('Rewards') }],
  ['my-math-path', /Start session 1/, { act: place('My Path') }],
  ['live-challenge', /Waiting for your teacher to start/, { at: 'a-today/classwork/1', who: OAKLEY, act: lobby }],
  ['test-cycle', /Corrections/, { extra: 'recovery=p0&innerScreens=1', who: '910975', url: '/test-cycle/a-unit4-test-cycle' }],
  ['not-saved', /Not saved/, { at: `${WORK.late}/classwork/1`, act: typeOnAFullDevice }],
  ['log-out-with-unsent-work', /Log out anyway/, { at: `${WORK.late}/classwork/1`, act: async (page) => { await typeOnAFullDevice(page); await press(page, 'Log Out'); } }],
  ['closed-work-answers', /answer|solution/i, { at: `${WORK.reopenable}/results`, act: (page) => page.getByRole('tab', { name: /My answers/ }).or(page.getByRole('button', { name: /My answers/ })).first().click() }],
  ['ask-my-teacher', /Leave a question for my teacher/, { at: `${every}3`, act: (page) => press(page, /^\W*Hint/) }],
  ['spotlight', /would like to show your current MathMaster work/, { at: 'a-today/classwork/1', who: '910003', act: spotlight }],
];

const problems = [];
const one = async ([name, expected, { at, url, who = DEVON, extra = '', keep = false, act }]) => {
  const context = await browser.newContext({ timezoneId: 'America/Chicago', viewport: { width: 1366, height: 768 }, deviceScaleFactor: 2 });
  await context.addInitScript((value) => { globalThis.__mmKeepExample = value; }, keep);
  await installDeviceStorageFault(context);
  const page = await context.newPage();
  page.setDefaultTimeout(9000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error).slice(0, 160)));
  const student = `as=student&studentId=${who}&studentView=new`;
  let found = false;
  let note = '';
  try {
    await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&${SAME_SCHOOL}&${extra}&${student}`);
    await page.locator('[data-student-frame-places]:visible').first().waitFor({ timeout: 30000 });
    await page.waitForTimeout(900);
    if (at || url) {
      await page.goto(`${ORIGIN}${url || `/assignments/${at}`}?${SAME_SCHOOL}&${extra}&${student}`);
      await page.waitForTimeout(1200);
      await page.getByText(/^(Loading|Opening)/).filter({ visible: true }).first().waitFor({ state: 'hidden', timeout: 20000 });
      await page.waitForTimeout(500);
    }
    if (act) await act(page);
    await page.waitForTimeout(1200);
    await page.getByText(/^(Loading|Opening)/).filter({ visible: true }).first().waitFor({ state: 'hidden', timeout: 20000 });
    await page.waitForTimeout(500);
    const target = typeof expected === 'string' ? page.locator(expected) : page.getByText(expected).or(page.getByRole('button', { name: expected }));
    found = await target.filter({ visible: true }).first().waitFor({ timeout: 5000 }).then(() => true, () => false);
  } catch (error) { note = String(error.message).split('\n')[0].slice(0, 160); }
  await page.screenshot({ path: path.join(shots, `${name}.jpg`), type: 'jpeg', quality: 70 }).catch(() => {});
  const text = await page.evaluate(() => globalThis.document.body.innerText).catch(() => '');
  if (/could not be displayed|Something went wrong|did not finish loading|cannot show/i.test(text)) note += ' [the page says something could not be shown]';
  if (errors.length) note += ` [${errors[0]}]`;
  console.log(`${found && !note ? 'yes   ' : 'LOOK  '} ${name}${note ? `: ${note}` : ''}`);
  if (!found || note) problems.push(name);
  await context.close();
};
const queue = ELEMENTS.filter(([name]) => !only || only.includes(name));
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await one(queue.shift()); }));
await browser.close();
if (problems.length) { console.error(`Look at: ${problems.join(', ')}`); process.exit(1); }
