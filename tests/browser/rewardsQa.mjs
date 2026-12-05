// The rewards experience, end to end, in a real browser against a real
// Firestore — student and teacher, at phone, tablet and Chromebook sizes.
//
// HOW TO RUN (one command, it starts everything):
//
//   node tests/browser/rewardsQa.mjs [screenshotDir]
//
// What is real: the screens (rendered by the app's own components), every
// Firestore read and listener (against the emulator), and every reward
// transaction — a local server stands in for Cloud Functions' transport and
// calls functions/shared/rewardActionStore.mjs, the same module the callables
// call, against the same emulator. What is not: Firebase Auth (the harness
// passes the student/teacher identity the callables would read from the token).
//
// It walks the flows the rewards task requires — earn from a Challenge and a
// teacher, use a pass (double click included), refresh, history, an
// assignment that stops being eligible mid-dialog, a lost response and a
// retry, a teacher taking back and undoing, three Challenges in a row — and
// asserts the stored state after each. Exit code 0 means every check passed.

import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');
const PORT = Number(process.env.REWARDS_QA_PORT || 5197);
const API_PORT = Number(process.env.REWARDS_QA_API_PORT || 5299);
const EMULATOR = process.env.FIRESTORE_EMULATOR_HOST || 'localhost:8182';
const ORIGIN = `http://localhost:${PORT}`;
const shots = path.resolve(process.argv[2] || path.join(os.tmpdir(), 'mathmaster-rewards-qa'));
mkdirSync(shots, { recursive: true });

const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
const waitForHttp = async (url, attempts = 80) => {
  for (let i = 0; i < attempts; i += 1) {
    try { const response = await fetch(url); if (response.status < 500) return true; } catch { /* not up */ }
    await wait(500);
  }
  return false;
};
const started = [];
const stopAll = () => {
  for (const child of started) {
    try { process.kill(-child.pid, 'SIGKILL'); } catch { try { child.kill('SIGKILL'); } catch { /* gone */ } }
  }
};
process.on('exit', stopAll);
const shutdown = async () => {
  for (const child of started) { try { process.kill(-child.pid, 'SIGINT'); } catch { /* gone */ } }
  for (let i = 0; i < 20; i += 1) {
    try { await fetch(`http://${EMULATOR}/`); } catch { break; }
    await wait(250);
  }
  stopAll();
};

process.env.FIRESTORE_EMULATOR_HOST = EMULATOR;
const emulator = spawn('npx', ['firebase', 'emulators:start', '--only', 'firestore', '--project', 'mathmaster-game-harness', '--config', path.join(here, 'emulator/firebase.json')],
  { cwd: path.join(here, 'emulator'), stdio: 'ignore', detached: true });
started.push(emulator);
if (!await waitForHttp(`http://${EMULATOR}/`)) { console.error('Firestore emulator did not start.'); process.exit(2); }
await fetch(`http://${EMULATOR}/emulator/v1/projects/mathmaster-game-harness/databases/(default)/documents`, { method: 'DELETE' });

const vite = spawn('npx', ['vite', '--config', path.join(here, 'emulator/vite.config.mjs'), '--port', String(PORT), '--strictPort'],
  { cwd: repo, stdio: 'ignore', detached: true });
started.push(vite);
if (!await waitForHttp(`${ORIGIN}/`)) { console.error('Vite did not start.'); process.exit(2); }

const admin = require(path.join(repo, 'functions/node_modules/firebase-admin'));
if (!admin.apps.length) admin.initializeApp({ projectId: 'mathmaster-game-harness' });
const db = admin.firestore();
const store = await import(path.join(repo, 'functions/shared/rewardActionStore.mjs'));
const latePassStore = await import(path.join(repo, 'functions/shared/latePassStore.mjs'));
const delivery = await import(path.join(repo, 'functions/shared/liveChallengeClassPoints.mjs'));
const { buildMatchResult } = await import(path.join(repo, 'functions/shared/liveChallengeResults.mjs'));
const { runtimeIncludedQuestionIndicesForSection } = require(path.join(repo, 'functions/lib/assignmentRuntime.js'));

// ---------------------------------------------------------------------------
// The local stand-in for Cloud Functions' transport.
// ---------------------------------------------------------------------------
const TEACHER = 'ms.rivera@school.org';
const CLASS_ID = 'qa-class-p3';
const control = { dropResponses: 0, refuse: 0, beforeRedeem: null, calls: [] };
const latePassAssess = ({ assignment, classId }) => ({
  assignedToClass: (assignment.assignedClassIds || []).includes(classId),
  isAssessment: (assignment.sections || []).some((section) => ['quiz', 'test'].includes(section.role)),
  indicesByRole: Object.fromEntries(['warmup', 'classwork', 'practice', 'dol'].map((role) => [role, runtimeIncludedQuestionIndicesForSection(assignment, role)])),
  manuallyClosedRoles: [],
});
const assess = ({ assignment, classId }) => ({
  assignedToClass: (assignment.assignedClassIds || []).includes(classId),
  isTestCycleAssignment: false,
  practiceIndices: runtimeIncludedQuestionIndicesForSection(assignment, 'practice'),
});
const routes = {
  redeemPracticePass: ({ studentId, payload }) => store.redeemPracticePass(db, { studentId, assignmentId: payload.assignmentId, payWith: payload.payWith, preferredGrantId: payload.grantId, assess }),
  awardRewardGrant: ({ teacherEmail, payload }) => store.awardRewardGrant(db, { ...payload, teacher: { email: teacherEmail } }),
  revokeRewardGrant: ({ teacherEmail, payload }) => store.revokeRewardGrant(db, { ...payload, teacher: { email: teacherEmail } }),
  undoPracticePassRedemption: ({ teacherEmail, payload }) => store.undoPracticePassRedemption(db, { ...payload, teacher: { email: teacherEmail } }),
  getStudentRewards: ({ teacherEmail, payload }) => store.loadStudentRewardsForTeacher(db, { ...payload, teacher: { email: teacherEmail } }),
  // The Late Pass: the same store the callables call (functions/rewardsFunctions.js runLatePass).
  checkLatePassUse: ({ studentId, payload }) => latePassStore.spendLatePass(db, { studentId, assignmentId: payload.assignmentId, assess: latePassAssess, check: true }),
  useLatePass: ({ studentId, payload }) => latePassStore.spendLatePass(db, { studentId, assignmentId: payload.assignmentId, assess: latePassAssess }),
  // The teacher's side (phase 4), as functions/rewardsFunctions.js calls the store.
  undoLatePassUse: ({ teacherEmail, payload }) => latePassStore.undoLatePassUse(db, { useId: payload.useId, reason: payload.reason, teacher: { email: teacherEmail } }),
  setLatePassClassPolicy: ({ teacherEmail, payload }) => latePassStore.setLatePassClassPolicy(db, { ...payload, teacher: { email: teacherEmail } }),
  getLatePassClassSummary: ({ teacherEmail, payload }) => latePassStore.loadLatePassClassSummary(db, { classId: payload.classId, teacher: { email: teacherEmail } }),
};
const api = http.createServer(async (request, response) => {
  response.setHeader('access-control-allow-origin', '*');
  response.setHeader('access-control-allow-headers', 'content-type');
  if (request.method === 'OPTIONS') { response.end(); return; }
  const name = request.url.slice(1);
  let body = '';
  for await (const chunk of request) body += chunk;
  const input = JSON.parse(body || '{}');
  control.calls.push(name);
  if (control.refuse > 0) {
    control.refuse -= 1;
    response.statusCode = 503;
    response.end(JSON.stringify({ error: { code: 'unavailable', message: 'Service unavailable' } }));
    return;
  }
  try {
    if (name === 'redeemPracticePass' && control.beforeRedeem) {
      const hook = control.beforeRedeem;
      control.beforeRedeem = null;
      await hook();
    }
    const result = await routes[name](input);
    // The request committed, but its answer never reaches the browser.
    if (control.dropResponses > 0) { control.dropResponses -= 1; request.socket.destroy(); return; }
    response.setHeader('content-type', 'application/json');
    response.end(JSON.stringify(result));
  } catch (error) {
    response.statusCode = 400;
    response.end(JSON.stringify({ error: { code: error.code || 'internal', message: error.message } }));
  }
});
await new Promise((resolve) => { api.listen(API_PORT, resolve); });

// ---------------------------------------------------------------------------
// A class, a student, three assignments and some rewards.
// ---------------------------------------------------------------------------
const STUDENT = 'qa-ava';
const RIVAL = 'qa-ben';
const DAY = 86_400_000;
const NOW = Date.now();
const lesson = (id, title, extra = {}) => db.collection('assignments').doc(id).set({
  title,
  schemaVersion: 5,
  assignedClassIds: [CLASS_ID],
  releaseAt: new Date(NOW - DAY).toISOString(),
  dueAt: new Date(NOW + 3 * DAY).toISOString(),
  sections: [
    { id: 'cw', role: 'classwork', questions: [{ id: `${id}-q1`, activityRole: 'classwork', prompt: 'x' }] },
    { id: 'pr', role: 'practice', questions: [{ id: `${id}-q2`, activityRole: 'practice', prompt: 'y' }, { id: `${id}-q3`, activityRole: 'practice', prompt: 'z' }] },
  ],
  ...extra,
});
await db.collection('classes').doc(CLASS_ID).set({ teacherOfRecord: TEACHER, status: 'active', name: 'Algebra I — Period 3' });
for (const id of [STUDENT, RIVAL]) {
  // eslint-disable-next-line no-await-in-loop
  await db.collection('grades').doc(id).set({ classId: CLASS_ID, assignedTeacherEmail: TEACHER, displayName: id, gradesByAssignment: {} });
}
await lesson('qa-lesson-1', 'Lesson 2.3 — Slope from a Graph');
await lesson('qa-lesson-2', 'Lesson 2.4 — Slope-Intercept Form');
await lesson('qa-lesson-3', 'Lesson 2.5 — Point-Slope Form');
await lesson('qa-lesson-4', 'Lesson 2.6 — Standard Form');
await lesson('qa-quiz', 'Quiz 2 — Linear Functions', { sections: [{ id: 'q', role: 'quiz', questions: [] }, { id: 'pr', role: 'practice', questions: [{ id: 'qz', activityRole: 'practice' }] }] });
await db.collection('classPointAccounts').doc(`${STUDENT.length}:${STUDENT}:${CLASS_ID}`).set({ studentId: STUDENT, classId: CLASS_ID, balance: 140, lifetimeEarned: 140, lifetimeSpent: 0, authorizedTeacherEmails: [TEACHER], originTeacherEmail: TEACHER });

const POLICY = { rules: [
  { ruleId: 'challengeFinisher', criterion: { kind: 'participation', minAvailableRounds: 1 }, reward: { kind: 'classPoints', amount: 2 } },
  { ruleId: 'placementPracticePass', label: 'Live Challenge — 1st place', criterion: { kind: 'placement', maxRank: 1 }, reward: { kind: 'grant', rewardCode: 'practicePass', expiresInDays: 14 } },
  { ruleId: 'championBadge', label: 'Live Challenge — Champion', criterion: { kind: 'placement', maxRank: 1 }, reward: { kind: 'grant', rewardCode: 'badge', badgeCode: 'champion', label: 'Live Challenge Champion' } },
] };
const playMatch = async (roomId, title, winner, finalizedAtMs) => {
  const player = (studentId, score) => ({ studentId, joined: true, joinedAtRound: 0, score, correctCount: 1, roundsAnswered: 1, answeredRounds: [0], submissionReceipts: {} });
  const result = buildMatchResult({
    roomId, room: { classId: CLASS_ID, teacherEmail: TEACHER, roundCount: 1, currentRound: 0, title },
    privateState: { scheduledRoundCount: 1, questionIds: ['q0'] },
    players: [player(winner, 2400), player(winner === STUDENT ? RIVAL : STUDENT, 1200)],
    status: 'finished', finalizedAtMs,
  });
  await db.collection('liveChallengeMatchResults').doc(roomId).set({ ...result, studentIds: result.standings.map((entry) => entry.studentId), rewardPolicy: POLICY, effects: { rewards: 'done' } });
  // The finishing call, a host reconnect and the sweep: three deliveries.
  await Promise.all([1, 2, 3].map(() => delivery.processLiveChallengeMatchRewards(db, { matchResult: result, policy: POLICY })));
  return result;
};
const grantsOf = async (studentId) => (await db.collection('rewardGrants').where('studentId', '==', studentId).get()).docs.map((entry) => ({ id: entry.id, ...entry.data() }));
const statuses = async (studentId) => (await grantsOf(studentId)).filter((grant) => grant.rewardCode === 'practicePass').map((grant) => grant.status).sort();

const checks = [];
const check = async (name, fn) => {
  try { await fn(); checks.push(['ok', name]); console.log(`ok   ${name}`); } catch (error) { checks.push(['FAIL', name, error.message]); console.log(`FAIL ${name}\n     ${error.message}`); }
};

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const VIEWPORTS = { phone: { width: 390, height: 844 }, tablet: { width: 820, height: 1180 }, chromebook: { width: 1366, height: 768 } };
const url = (query) => `${ORIGIN}/tests/browser/rewardsQa.html?api=http://localhost:${API_PORT}&emulator=${EMULATOR}&class=${CLASS_ID}&${query}`;
const studentUrl = url(`view=student&student=${STUDENT}`);
const noSideScroll = async (page, label) => {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.ok(overflow <= 1, `${label}: page scrolls sideways by ${overflow}px`);
};
const smallTargets = async (page) => page.evaluate(() => [...document.querySelectorAll('button, [role="button"], summary, select, input[type="radio"] + span, label.rw-choice')]
  // The app-wide toast's close control is not part of the rewards UI.
  .filter((element) => element.offsetParent !== null && !element.closest('.mm-toast-viewport'))
  .map((element) => ({ text: (element.textContent || element.getAttribute('aria-label') || element.tagName).trim().slice(0, 40), height: element.getBoundingClientRect().height }))
  .filter((entry) => entry.height < 43.5));

const page = await (await browser.newContext({ viewport: VIEWPORTS.chromebook })).newPage();
page.setDefaultTimeout(20000);
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));

// 1. EARN: a teacher's pass, then a Challenge win, while the page is open.
await store.awardRewardGrant(db, { studentId: STUDENT, classId: CLASS_ID, rewardCode: 'practicePass', note: 'Helped a classmate all period', expiresInDays: 30, requestId: 'qa-1', teacher: { email: TEACHER } });
await page.goto(studentUrl, { waitUntil: 'domcontentloaded', timeout: 180000 });
await page.getByRole('heading', { name: 'My Rewards' }).waitFor();
await check('a reward earned before opening the page is counted, not re-announced as stale', async () => {
  await page.locator('.rw-count').first().filter({ hasText: '1' }).waitFor({ timeout: 10000 });
});
const firstMatch = await playMatch('qa-room-1', 'Friday Function Face-Off', STUDENT, NOW - 3000);
await check('a Challenge win appears at once, with a toast, and is delivered exactly once', async () => {
  await page.locator('.rw-count').first().filter({ hasText: '2' }).waitFor({ timeout: 10000 });
  await page.getByText(/You earned a Practice Pass in a Live Challenge!/).first().waitFor({ timeout: 10000 });
  assert.equal(await page.getByText(/You earned a Practice Pass in a Live Challenge!/).count(), 1, 'announced once');
  assert.deepEqual(await statuses(STUDENT), ['available', 'available']);
  assert.equal((await grantsOf(STUDENT)).filter((grant) => grant.rewardCode === 'badge').length, 1, 'one champion badge despite three deliveries');
  await page.locator('.rw-row__title', { hasText: 'Live Challenge Champion' }).waitFor();
});
await page.screenshot({ path: path.join(shots, '01-student-my-rewards-chromebook.png'), fullPage: true });

// 2. RESPONSIVE: no sideways scroll, no tiny targets, at every size.
for (const [name, viewport] of Object.entries(VIEWPORTS)) {
  // eslint-disable-next-line no-await-in-loop
  await page.setViewportSize(viewport);
  // eslint-disable-next-line no-await-in-loop
  await check(`My Rewards at ${name} width: no sideways scroll, every control at least 44px`, async () => {
    await noSideScroll(page, name);
    assert.deepEqual(await smallTargets(page), []);
  });
  // eslint-disable-next-line no-await-in-loop
  await page.screenshot({ path: path.join(shots, `02-student-my-rewards-${name}.png`), fullPage: true });
}
await page.emulateMedia({ colorScheme: 'dark' });
await page.screenshot({ path: path.join(shots, '02-student-my-rewards-chromebook-dark.png'), fullPage: true });
await page.emulateMedia({ colorScheme: 'light' });
await page.setViewportSize(VIEWPORTS.phone);

// 3. USE: the dialog lists only eligible work, confirms clearly, survives a double click.
await page.getByRole('button', { name: 'Use a Practice Pass' }).click();
await check('the dialog lists eligible assignments only (no quiz) and traps focus', async () => {
  const dialog = page.getByRole('dialog');
  await dialog.waitFor();
  const choices = await dialog.locator('label.rw-choice').allTextContents();
  assert.equal(choices.length, 4, choices.join(' | '));
  assert.ok(!choices.some((text) => /Quiz/.test(text)));
  for (let i = 0; i < 12; i += 1) await page.keyboard.press('Tab'); // eslint-disable-line no-await-in-loop
  assert.ok(await page.evaluate(() => document.querySelector('[role="dialog"]').contains(document.activeElement)), 'focus stays in the dialog');
});
await page.screenshot({ path: path.join(shots, '03-use-dialog-choose-phone.png'), fullPage: true });
await page.getByRole('dialog').getByText('Lesson 2.3 — Slope from a Graph').click();
await page.getByRole('button', { name: 'Next' }).click();
await check('the confirmation says what will happen and what it costs', async () => {
  await page.getByRole('heading', { name: 'Use a Practice Pass on Lesson 2.3 — Slope from a Graph?' }).waitFor();
  await page.getByText('Uses 1 Practice Pass.').waitFor();
  // Since 2026-12-04: excused in MathMaster, and what it does in TEAMS.
  await page.getByText(/In MathMaster, the Practice section of Lesson 2\.3 — Slope from a Graph will be marked Excused/).waitFor();
  // The confirm step's own list says what TEAMS gets (the card and the
  // "Practice excused" note say "counts as 100" too, so bind to the dialog's list).
  await page.getByRole('dialog').getByRole('listitem').filter({ hasText: /counts as 100/ }).waitFor();
});
await page.screenshot({ path: path.join(shots, '04-use-dialog-confirm-phone.png'), fullPage: true });
const confirm = page.getByRole('button', { name: 'Use 1 Practice Pass' });
await confirm.dblclick();
await check('a double click spends exactly one pass and the count drops at once', async () => {
  await page.getByText(/Done! Practice is excused for Lesson 2.3/).waitFor({ timeout: 10000 });
  assert.deepEqual(await statuses(STUDENT), ['available', 'redeemed']);
  assert.equal(control.calls.filter((name) => name === 'redeemPracticePass').length, 1, 'the second click never left the browser');
});
await page.screenshot({ path: path.join(shots, '05-use-dialog-done-phone.png'), fullPage: true });
await page.getByRole('button', { name: 'Done' }).click();
await check('the wallet shows the new count and what the pass did', async () => {
  await page.locator('.rw-count').first().filter({ hasText: '1' }).waitFor({ timeout: 10000 });
  await page.getByRole('heading', { name: 'Practice excused' }).waitFor();
  await page.getByText('Lesson 2.3 — Slope from a Graph').first().waitFor();
});

// 4. REFRESH: the state is the server's, not the page's.
await page.reload();
await check('after a refresh the count, the excused assignment and the badge are unchanged', async () => {
  await page.locator('.rw-count').first().filter({ hasText: '1' }).waitFor({ timeout: 10000 });
  await page.getByText('✓ Excused').waitFor();
  await page.locator('.rw-row__title', { hasText: 'Live Challenge Champion' }).waitFor();
  assert.equal(await page.locator('.mm-toast').count(), 0, 'nothing already announced is announced again');
});

// 5. HISTORY: opens on demand and keeps everything.
await page.getByText('Reward history').click();
await check('history lists the earned rewards and the use, with dates', async () => {
  await page.getByText(/Used on Lesson 2.3/).waitFor({ timeout: 10000 });
  assert.ok(await page.locator('.rw-chip', { hasText: 'Earned' }).count() >= 3);
});
await page.screenshot({ path: path.join(shots, '06-history-phone.png'), fullPage: true });

// 6. INELIGIBLE MID-DIALOG.
// (a) The browser can see it: Practice gets answered in another tab while
//     the confirm step is open. The dialog must say so, not go blank.
await page.getByRole('button', { name: 'Use a Practice Pass' }).click();
await page.getByRole('dialog').getByText('Lesson 2.4 — Slope-Intercept Form').click();
await page.getByRole('button', { name: 'Next' }).click();
await db.collection('grades').doc(STUDENT).update({ 'gradesByAssignment.qa-lesson-2': { 1: { totalAttempts: 1, status: 'correct' } } });
await check('an assignment that stops being eligible while confirming is explained, and cannot be spent on', async () => {
  await page.getByRole('alert').filter({ hasText: /can.t use a Practice Pass right now[\s\S]*Nothing was used/ }).waitFor({ timeout: 10000 });
  assert.equal(await page.getByRole('button', { name: 'Use 1 Practice Pass' }).isDisabled(), true);
});
await page.screenshot({ path: path.join(shots, '07a-no-longer-eligible-phone.png'), fullPage: true });
await page.getByRole('button', { name: 'Back' }).click();
// (b) Only the server can see it: Practice is answered at the same moment
//     the request arrives.
await page.getByRole('dialog').getByText('Lesson 2.5 — Point-Slope Form').click();
await page.getByRole('button', { name: 'Next' }).click();
control.beforeRedeem = () => db.collection('grades').doc(STUDENT).update({ 'gradesByAssignment.qa-lesson-3': { 1: { totalAttempts: 1, status: 'correct' } } });
await page.getByRole('button', { name: 'Use 1 Practice Pass' }).click();
await check('a server refusal says why and that nothing was used; nothing was spent', async () => {
  await page.getByRole('alert').filter({ hasText: /already started this Practice[\s\S]*Nothing was used/ }).waitFor({ timeout: 10000 });
  assert.deepEqual(await statuses(STUDENT), ['available', 'redeemed']);
});
await page.screenshot({ path: path.join(shots, '07b-refused-nothing-used-phone.png'), fullPage: true });
await page.getByRole('button', { name: 'Back' }).click();

// 7. NETWORK: refused at the door, then a lost answer after the commit.
await page.getByRole('dialog').getByText('Lesson 2.6 — Standard Form').click();
await page.getByRole('button', { name: 'Next' }).click();
control.refuse = 1;
await page.getByRole('button', { name: 'Use 1 Practice Pass' }).click();
await check('a failed request says retrying is safe; nothing was spent', async () => {
  await page.getByRole('alert').filter({ hasText: /never use two passes/ }).waitFor({ timeout: 10000 });
  assert.deepEqual(await statuses(STUDENT), ['available', 'redeemed']);
});
control.dropResponses = 1;
await page.getByRole('button', { name: 'Try again' }).click();
// The request commits but its answer is lost. Chrome may retry it on its own
// (a reset keep-alive connection); otherwise the student sees the transport
// error and presses Try again. Either way the retry is answered "already
// excused" — never a second spend.
const excusedMessage = page.getByText(/Practice is excused for Lesson 2.6[\s\S]*up to date/);
const transportError = page.getByRole('alert').filter({ hasText: /never use two passes/ });
await Promise.race([excusedMessage.waitFor({ timeout: 15000 }), transportError.waitFor({ timeout: 15000 })]);
if (!(await excusedMessage.isVisible())) await page.getByRole('button', { name: 'Try again' }).click();
await check('a lost answer, then a retry: one pass spent, the student told the truth', async () => {
  await excusedMessage.waitFor({ timeout: 10000 });
  assert.deepEqual(await statuses(STUDENT), ['redeemed', 'redeemed']);
  const excused = await db.collection('classPointRewardRedemptions').where('studentId', '==', STUDENT).get();
  assert.equal(excused.size, 2, 'Lesson 2.3 and Lesson 2.6, once each');
});
await page.getByRole('button', { name: 'Done' }).click();
await check('with no passes left, the card offers trading 100 points instead', async () => {
  await page.getByRole('button', { name: 'Trade 100 points for a pass' }).waitFor({ timeout: 10000 });
});
await page.screenshot({ path: path.join(shots, '08-no-passes-points-offer-phone.png'), fullPage: true });

// 8. TEACHER: see everything, give, take back, undo, diagnose.
const teacherPage = await (await browser.newContext({ viewport: VIEWPORTS.chromebook })).newPage();
teacherPage.on('pageerror', (error) => errors.push(`teacher: ${error.message}`));
await playMatch('qa-room-2', 'Monday Slope Sprint', RIVAL, NOW - 2000);
await playMatch('qa-room-3', 'Wednesday Graph Gauntlet', STUDENT, NOW - 1000);
await teacherPage.goto(url(`view=teacher&student=${STUDENT}&teacher=${encodeURIComponent(TEACHER)}`));
await check('the teacher sees ready, used and the Challenge explanation per match', async () => {
  await teacherPage.getByText(/Practice Pass(es)? ready/).waitFor({ timeout: 10000 });
  await teacherPage.getByText('Lesson 2.3 — Slope from a Graph').waitFor();
  await teacherPage.getByText('Live Challenge rewards — what was earned and why').click();
  await teacherPage.getByText('Monday Slope Sprint').waitFor();
  await teacherPage.getByText(/Finished 2nd/).first().waitFor();
});
await teacherPage.screenshot({ path: path.join(shots, '09-teacher-panel-chromebook.png'), fullPage: true });
await teacherPage.getByText(/^Give Ava a reward$/).click();
await teacherPage.getByLabel('Reward', { exact: true }).selectOption('badge');
await teacherPage.getByLabel('Badge name').fill('Great explainer');
await teacherPage.getByRole('button', { name: 'Give reward' }).dblclick();
await check('a teacher gives a badge once, even on a double click', async () => {
  await teacherPage.getByText('Badge given.').waitFor({ timeout: 10000 });
  assert.equal((await grantsOf(STUDENT)).filter((grant) => grant.label === 'Great explainer').length, 1);
});
const usedRow = teacherPage.locator('li.rw-row', { hasText: 'Lesson 2.3 — Slope from a Graph' }).first();
await usedRow.getByRole('button', { name: 'Undo' }).click();
await usedRow.getByLabel(/Reason/).fill('Meant to use it on Lesson 2.4');
await usedRow.getByRole('button', { name: 'Undo this use' }).click();
await check('undoing a use lifts the waiver and gives the student a pass back', async () => {
  await teacherPage.locator('li.rw-row', { hasText: 'Meant to use it on Lesson 2.4' }).getByText('Undone', { exact: true }).waitFor({ timeout: 10000 });
  const undone = (await db.collection('classPointRewardRedemptions').where('studentId', '==', STUDENT).get()).docs.map((entry) => entry.data()).find((entry) => entry.assignmentId === 'qa-lesson-1');
  assert.equal(undone.status, 'reversed');
  const passes = await statuses(STUDENT);
  assert.equal(passes.filter((status) => status === 'available').length, 2, 'the Wednesday win + the returned pass');
});
const passRow = teacherPage.locator('section[aria-label="Rewards ready to use"] li.rw-row', { hasText: 'Practice Pass' }).first();
await passRow.getByRole('button', { name: 'Take back' }).click();
await passRow.getByLabel(/Reason/).fill('Duplicate award');
await passRow.getByRole('button', { name: 'Take back' }).last().click();
await check('taking back a pass keeps it in history as taken back', async () => {
  await teacherPage.getByText('History: taken back, expired and Class Points').click();
  await teacherPage.getByText(/Duplicate award/).waitFor({ timeout: 10000 });
  assert.equal((await statuses(STUDENT)).filter((status) => status === 'revoked').length, 1);
});
await teacherPage.screenshot({ path: path.join(shots, '10-teacher-after-actions-chromebook.png'), fullPage: true });
await teacherPage.setViewportSize(VIEWPORTS.phone);
await check('the teacher panel works at phone width', async () => { await noSideScroll(teacherPage, 'teacher phone'); });
await teacherPage.screenshot({ path: path.join(shots, '11-teacher-panel-phone.png'), fullPage: true });

// 9. STUDENT SEES THE TEACHER'S CHANGES LIVE.
await check('the student wallet shows the returned pass and the new badge without a refresh', async () => {
  await page.locator('.rw-count').first().filter({ hasText: '1' }).waitFor({ timeout: 10000 });
  await page.locator('.rw-row__title', { hasText: 'Great explainer' }).waitFor({ timeout: 10000 });
  await page.getByText('🏅 New badge: Great explainer — from your teacher!').waitFor({ timeout: 10000 });
  assert.equal(await page.getByText('✓ Excused').count(), 1, 'Lesson 2.3 is no longer excused; 2.5 still is');
});
await page.screenshot({ path: path.join(shots, '12-student-after-teacher-phone.png'), fullPage: true });

// 10. CHALLENGE RESULTS: each match shows only its own rewards.
const challengePage = await (await browser.newContext({ viewport: VIEWPORTS.phone })).newPage();
for (const [room, expectPass] of [['qa-room-1', false], ['qa-room-2', false], ['qa-room-3', true]]) {
  // eslint-disable-next-line no-await-in-loop
  await challengePage.goto(url(`view=challenge&student=${STUDENT}&room=${room}`));
  // eslint-disable-next-line no-await-in-loop
  await check(`match ${room}: its results card shows its own rewards only`, async () => {
    await challengePage.getByRole('heading', { name: 'Rewards earned' }).waitFor();
    await challengePage.getByText(/\+2 Class Points/).waitFor({ timeout: 10000 });
    // Match 1's pass was used and its badge is held; the card reads the live
    // inventory, so a used pass is (correctly) no longer "in" the wallet.
    const card = challengePage.locator('section[aria-labelledby="challenge-rewards-heading"]');
    assert.equal(await card.getByText('Practice Pass', { exact: false }).count() > 0, expectPass);
  });
  // eslint-disable-next-line no-await-in-loop
  await challengePage.screenshot({ path: path.join(shots, `13-challenge-${room}-phone.png`), fullPage: true });
}
// A match that gave this student nothing says what it offered — so nobody
// waits for a reward that is not coming — and a match that offered no
// rewards shows no rewards card at all.
await challengePage.goto(url(`view=challenge&student=${STUDENT}&room=qa-room-none&offered=${encodeURIComponent('Top 3: Practice Pass each')}`));
await check('a match that gave this student nothing says what it offered', async () => {
  await challengePage.getByRole('heading', { name: 'Rewards earned' }).waitFor({ timeout: 10000 });
  await challengePage.getByText(/This game.s rewards: Top 3: Practice Pass each\./).waitFor({ timeout: 10000 });
});
await challengePage.screenshot({ path: path.join(shots, '13-challenge-nothing-earned-phone.png'), fullPage: true });
await challengePage.goto(url(`view=challenge&student=${STUDENT}&room=qa-room-none&offered=`));
await check('a match that offered no rewards shows no rewards card', async () => {
  await challengePage.locator('[data-qa="challenge-view"]').waitFor({ timeout: 10000 });
  await challengePage.waitForTimeout(1500);
  assert.equal(await challengePage.getByRole('heading', { name: 'Rewards earned' }).count(), 0);
});
await challengePage.goto(url('view=create'));
await challengePage.screenshot({ path: path.join(shots, '14-challenge-reward-choice-phone.png'), fullPage: true });

await check('no page threw an error', async () => { assert.deepEqual(errors, []); });
void firstMatch;


// ---------------------------------------------------------------------------
// THE LATE PASS (docs/plans/2026-12-04-late-pass.md, phase 3): a student with
// two Late Passes reopens a closed lesson; another is refused and nothing is
// spent. At 1440×900 and 390×844, light and dark. Screenshots go to
// LATE_PASS_SHOTS (the PR keeps them in docs/screenshots/claude/<branch>/).
// ---------------------------------------------------------------------------
{
  const lpShots = path.resolve(process.env.LATE_PASS_SHOTS || path.join(shots, 'late-pass'));
  mkdirSync(lpShots, { recursive: true });
  const LP = 'qa-lp-maya';
  const LP2 = 'qa-lp-noah';
  const closedLesson = (id, title, daysAgo) => lesson(id, title, {
    releaseAt: new Date(NOW - (daysAgo + 3) * DAY).toISOString(),
    dueAt: new Date(NOW - daysAgo * DAY).toISOString(),
    sections: [
      { id: 'wu', role: 'warmup', questions: [{ id: `${id}-w`, activityRole: 'warmup', prompt: 'w' }] },
      { id: 'cw', role: 'classwork', questions: [{ id: `${id}-c`, activityRole: 'classwork', prompt: 'c' }] },
      { id: 'pr', role: 'practice', questions: [{ id: `${id}-p`, activityRole: 'practice', prompt: 'p' }] },
      { id: 'dl', role: 'dol', questions: [{ id: `${id}-d`, activityRole: 'dol', prompt: 'd' }] },
    ],
  });
  await closedLesson('qa-closed-1', 'Lesson 4.3 — Solving Systems by Substitution', 2);
  await closedLesson('qa-closed-2', 'Lesson 4.2 — Solving Systems by Graphing', 5);
  await lesson('qa-closed-quiz', 'Quiz 4 — Systems', { dueAt: new Date(NOW - 3 * DAY).toISOString(), sections: [{ id: 'q', role: 'quiz', questions: [{ id: 'qq', activityRole: 'quiz' }] }] });
  for (const id of [LP, LP2]) {
    // eslint-disable-next-line no-await-in-loop
    await db.collection('grades').doc(id).set({ classId: CLASS_ID, assignedTeacherEmail: TEACHER, displayName: id, gradesByAssignment: {} });
  }
  const latePassGrant = (grantId, studentId) => db.collection('rewardGrants').doc(grantId).set({
    schemaVersion: 1, grantId, rewardCode: 'latePass', category: 'pass', label: 'Late Pass', studentId, classId: CLASS_ID, status: 'available',
    source: { type: 'program', id: 'late-pass-2026-27-mp3' }, note: 'Given to every student', awardedAt: new Date(NOW - DAY).toISOString(),
    expiresAt: new Date(NOW + 90 * DAY).toISOString(), history: [{ status: 'available', at: new Date(NOW - DAY).toISOString(), actorType: 'system', reason: 'awarded' }],
    originTeacherEmail: TEACHER, authorizedTeacherEmails: [TEACHER],
  });
  await latePassGrant('qa-lp-1', LP);
  await latePassGrant('qa-lp-2', LP);
  await latePassGrant('qa-lp-3', LP2);
  // Noah opened the worked solutions for Lesson 4.3: a Late Pass cannot reopen it.
  await db.collection('grades').doc(LP2).collection('reviewMyWorkOpens').doc('qa-closed-1').set({ assignmentId: 'qa-closed-1', firstOpenedAtMs: NOW - DAY });
  const lpGrants = async (studentId) => (await grantsOf(studentId)).filter((grant) => grant.rewardCode === 'latePass');
  const theme = async (target, mode) => target.evaluate((value) => { document.documentElement.dataset.theme = value; }, mode);
  const lpUrl = (studentId) => url(`view=student&student=${studentId}`);

  const desk = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })).newPage();
  desk.setDefaultTimeout(20000);
  desk.on('pageerror', (error) => errors.push(error.message));
  await desk.goto(lpUrl(LP), { waitUntil: 'domcontentloaded', timeout: 180000 });

  await check('Late Pass: the card shows the two passes, in plain words', async () => {
    const card = desk.locator('[data-qa="late-pass-card"]');
    await card.waitFor();
    assert.match(await card.innerText(), /Late Pass[\s\S]*2\s*available[\s\S]*Reopens one closed assignment for 24 hours\. Finish it and it counts as on time\./);
    await desk.screenshot({ path: path.join(lpShots, 'late-pass-card-1440-light.png'), fullPage: false });
  });

  await check('Late Pass: the list offers closed lessons only, never the quiz', async () => {
    await desk.getByRole('button', { name: 'Use a Late Pass' }).click();
    const dialog = desk.getByRole('dialog');
    await dialog.getByText('Closed work you can reopen').waitFor();
    const text = await dialog.innerText();
    assert.match(text, /Lesson 4\.3/);
    assert.match(text, /Lesson 4\.2/);
    assert.doesNotMatch(text, /Quiz 4/);
    assert.doesNotMatch(text, /Lesson 2\.3/, 'an open lesson is not offered');
    await desk.screenshot({ path: path.join(lpShots, 'late-pass-pick-1440-light.png') });
  });

  await check('Late Pass: the confirm step is the server\'s own answer, and says what stays closed', async () => {
    const dialog = desk.getByRole('dialog');
    await dialog.getByLabel(/Lesson 4\.3/).check();
    await dialog.getByRole('button', { name: 'Next' }).click();
    await dialog.getByRole('heading', { name: /^Reopen Lesson 4\.3 .* until / }).waitFor();
    const text = await dialog.innerText();
    assert.match(text, /Uses 1 Late Pass\. You will have 1 left\./);
    assert.match(text, /Classwork and Practice open\. The Warm-Up and exit ticket stay closed\./);
    assert.match(text, /Doing the Practice can unlock their Recovery\./);
    assert.match(text, /Your grade can only go up\./);
    assert.equal((await lpGrants(LP)).filter((grant) => grant.status === 'available').length, 2, 'the check spent nothing');
    await desk.screenshot({ path: path.join(lpShots, 'late-pass-confirm-1440-light.png') });
    await theme(desk, 'dark');
    await desk.screenshot({ path: path.join(lpShots, 'late-pass-confirm-1440-dark.png') });
    await theme(desk, 'light');
  });

  await check('Late Pass: a double click spends one pass and opens 24 hours for this student only', async () => {
    const dialog = desk.getByRole('dialog');
    const button = dialog.getByRole('button', { name: 'Use my Late Pass' });
    await button.dblclick();
    await dialog.getByRole('heading', { name: /is open$/ }).waitFor();
    assert.match(await dialog.innerText(), /Finish by .* and it counts as on time\./);
    const grants = await lpGrants(LP);
    assert.equal(grants.filter((grant) => grant.status === 'redeemed').length, 1);
    assert.equal(grants.filter((grant) => grant.status === 'available').length, 1);
    const uses = (await db.collection('latePassUses').where('studentId', '==', LP).get()).docs.map((entry) => entry.data());
    assert.equal(uses.length, 1);
    const hours = (Date.parse(uses[0].windowEndsAt) - Date.parse(uses[0].usedAt)) / 3_600_000;
    assert.equal(hours, 24);
    const overrides = await db.collection('studentAssignmentOverrides').where('studentId', '==', LP).get();
    assert.equal(overrides.docs[0]?.data()?.lateDueAt, uses[0].windowEndsAt);
    await desk.screenshot({ path: path.join(lpShots, 'late-pass-done-1440-light.png') });
    await dialog.getByRole('button', { name: 'Done' }).click();
  });

  await check('Late Pass: My Rewards then shows the open window first, and no second pass can start', async () => {
    const open = desk.locator('[data-qa="late-pass-open"]');
    await open.waitFor();
    assert.match(await open.innerText(), /^Open: Lesson 4\.3 .*\. (24|23) hours left\. Finish by /);
    assert.equal(await desk.getByRole('button', { name: 'Use a Late Pass' }).isDisabled(), true);
    await desk.locator('[data-qa="late-pass-card"]').screenshot({ path: path.join(lpShots, 'late-pass-open-1440-light.png') });
    await theme(desk, 'dark');
    await desk.screenshot({ path: path.join(lpShots, 'late-pass-open-1440-dark.png') });
  });

  const phone = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })).newPage();
  phone.setDefaultTimeout(20000);
  phone.on('pageerror', (error) => errors.push(error.message));
  await phone.goto(lpUrl(LP2), { waitUntil: 'domcontentloaded', timeout: 180000 });

  await check('Late Pass (phone): a refusal is one plain sentence and nothing is spent', async () => {
    await phone.locator('[data-qa="late-pass-card"]').waitFor();
    await noSideScroll(phone, 'late pass card, phone');
    await phone.getByRole('button', { name: 'Use a Late Pass' }).click();
    const dialog = phone.getByRole('dialog');
    await dialog.getByLabel(/Lesson 4\.3/).check();
    await phone.screenshot({ path: path.join(lpShots, 'late-pass-pick-390-light.png') });
    await dialog.getByRole('button', { name: 'Next' }).click();
    await dialog.getByRole('heading', { name: /can't take a Late Pass$/ }).waitFor();
    assert.match(await dialog.innerText(), /You opened the solutions for this one, so it cannot be reopened\. Nothing was used\./);
    assert.equal(await dialog.getByRole('button', { name: 'Use my Late Pass' }).count(), 0);
    assert.equal((await lpGrants(LP2)).filter((grant) => grant.status === 'available').length, 1);
    await noSideScroll(phone, 'late pass refusal, phone');
    await phone.screenshot({ path: path.join(lpShots, 'late-pass-refused-390-light.png') });
    await theme(phone, 'dark');
    await phone.screenshot({ path: path.join(lpShots, 'late-pass-refused-390-dark.png') });
  });

  await check('Late Pass (phone): the other closed lesson can be reopened, every button is a full-size target', async () => {
    const dialog = phone.getByRole('dialog');
    await dialog.getByRole('button', { name: 'Back' }).click();
    await dialog.getByLabel(/Lesson 4\.2/).check();
    await dialog.getByRole('button', { name: 'Next' }).click();
    await dialog.getByRole('heading', { name: /^Reopen Lesson 4\.2/ }).waitFor();
    assert.deepEqual(await smallTargets(phone), []);
    await noSideScroll(phone, 'late pass confirm, phone');
    await phone.screenshot({ path: path.join(lpShots, 'late-pass-confirm-390-dark.png') });
    await theme(phone, 'light');
    await phone.screenshot({ path: path.join(lpShots, 'late-pass-confirm-390-light.png') });
  });

  await check('Late Pass: two passes every student was given arrive as one toast that says so', async () => {
    const fresh = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
    await fresh.goto(lpUrl('qa-lp-zoe'), { waitUntil: 'domcontentloaded', timeout: 180000 });
    await fresh.getByRole('heading', { name: 'My Rewards' }).waitFor();
    await db.collection('grades').doc('qa-lp-zoe').set({ classId: CLASS_ID, assignedTeacherEmail: TEACHER, gradesByAssignment: {} });
    await latePassGrant('qa-lp-z1', 'qa-lp-zoe');
    await latePassGrant('qa-lp-z2', 'qa-lp-zoe');
    await fresh.getByText('You have 2 new Late Passes.').waitFor();
    const toasts = await fresh.locator('.mm-toast-viewport').innerText();
    assert.doesNotMatch(toasts, /from your teacher/);
    assert.equal((toasts.match(/Late Pass/g) || []).length, 1, toasts);
  });

  await check('Late Pass: a student with no Late Pass sees no card', async () => {
    const other = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
    await other.goto(lpUrl(RIVAL), { waitUntil: 'domcontentloaded', timeout: 180000 });
    await other.getByRole('heading', { name: 'My Rewards' }).waitFor();
    await other.waitForTimeout(800);
    assert.equal(await other.locator('[data-qa="late-pass-card"]').count(), 0);
  });

  await check('Late Pass: no page threw an error', async () => {
    assert.deepEqual(errors, []);
  });
}

// ---------------------------------------------------------------------------
// THE LATE PASS, THE TEACHER'S SIDE (docs/plans/2026-12-04-late-pass.md,
// phase 4): the class line, the class settings (and another teacher refused by
// the server), Maya's use in her Rewards with Undo, giving one, and the
// Assignment Review switch. At 1440×900 and 390×844, light and dark.
// Screenshots go to LATE_PASS_TEACHER_SHOTS.
// ---------------------------------------------------------------------------
{
  const tShots = path.resolve(process.env.LATE_PASS_TEACHER_SHOTS || path.join(shots, 'late-pass-teacher'));
  mkdirSync(tShots, { recursive: true });
  const LP = 'qa-lp-maya';
  const OTHER = 'mr.other@school.org';
  const theme = async (target, mode) => target.evaluate((value) => { document.documentElement.dataset.theme = value; }, mode);
  const teacherUrl = (query, who = TEACHER) => url(`${query}&teacher=${encodeURIComponent(who)}`);
  const terrors = [];
  const open = async (viewport, address) => {
    const target = await (await browser.newContext({ viewport, deviceScaleFactor: 2 })).newPage();
    target.setDefaultTimeout(20000);
    target.on('pageerror', (error) => terrors.push(error.message));
    await target.goto(address, { waitUntil: 'domcontentloaded', timeout: 180000 });
    return target;
  };
  // Maya answered the reopened Classwork inside her window (index 1); Practice (index 2) is still blank.
  await db.collection('grades').doc(LP).set({ gradesByAssignment: { 'qa-closed-1': { 1: { status: 'correct', bestPartialCredit: 100, attemptCount: 1, lastAttemptAt: new Date().toISOString() } } } }, { merge: true });
  const [mayaUse] = (await db.collection('latePassUses').where('studentId', '==', LP).get()).docs.map((entry) => ({ id: entry.id, ...entry.data() }));
  const overrideOf = async () => (await db.collection('studentAssignmentOverrides').where('studentId', '==', LP).get()).docs[0]?.data()?.lateDueAt;
  const cutoffBefore = await overrideOf();

  const desk = await open({ width: 1440, height: 900 }, teacherUrl('view=latePassTeacher'));
  await check('Late Pass teacher: the gradebook line counts this marking period\'s use', async () => {
    const line = desk.locator('[data-qa="late-pass-class-line"]');
    await line.waitFor();
    assert.equal((await line.innerText()).trim(), '⏰ Late Passes this marking period: 1 used, 0 finished in time, 1 still open.');
  });
  await check('Late Pass teacher: the class settings open at the defaults and save through the server', async () => {
    const panel = desk.locator('[data-qa="late-pass-class-settings"]');
    await panel.getByLabel('Students can use Late Passes in this class').waitFor();
    assert.equal(await panel.getByLabel('Students can use Late Passes in this class').isChecked(), true);
    assert.equal(await panel.getByLabel('Open at one time').inputValue(), '1');
    // The default is 4 a week (owner, 2026-12-04).
    assert.equal(await panel.getByLabel('Uses a week').inputValue(), '4');
    assert.equal(await panel.getByRole('button', { name: 'Save' }).isDisabled(), true, 'nothing to save yet');
    // The class at its defaults: 1 open at a time, 4 a week.
    await desk.screenshot({ path: path.join(tShots, 'class-settings-1440-light.png'), fullPage: true });
    await panel.getByLabel('Uses a week').selectOption('1');
    await panel.getByText('Not saved yet.').waitFor();
    await panel.getByRole('button', { name: 'Save' }).dblclick();
    await panel.getByText('Saved. It applies to the next Late Pass a student uses.').waitFor();
    const stored = (await db.collection('latePassClassPolicies').doc(CLASS_ID).get()).data();
    assert.deepEqual([stored.enabled, stored.openAtOnce, stored.perWeek, stored.pricePoints, stored.updatedByEmail], [true, 1, 1, null, TEACHER]);
    assert.ok(stored.revision >= 1);
    // Back to the owner's 4 a week, saved through the server again.
    await panel.getByLabel('Uses a week').selectOption('4');
    await panel.getByText('Not saved yet.').waitFor();
    await panel.getByRole('button', { name: 'Save' }).click();
    await panel.getByText('Saved. It applies to the next Late Pass a student uses.').waitFor();
    assert.equal((await db.collection('latePassClassPolicies').doc(CLASS_ID).get()).data().perWeek, 4);
    await theme(desk, 'dark');
    await desk.screenshot({ path: path.join(tShots, 'class-settings-1440-dark.png'), fullPage: true });
    await theme(desk, 'light');
  });
  await check('Late Pass teacher: the Assignment Review switch offers three plain choices, and on a quiz says why there is none', async () => {
    const review = desk.locator('[data-qa="assignment-review"]');
    const select = review.getByLabel('Can a student use a Late Pass on this assignment?');
    assert.deepEqual(await select.locator('option').allInnerTexts(), ['Yes (not if it is a make-up)', 'Yes, even as a make-up', 'No']);
    await select.selectOption({ label: 'No' });
    await review.getByText('Saved as: off').waitFor();
    await review.getByText('Never on a quiz, a test or a Test Cycle. Students use the retest instead.').waitFor();
    assert.equal(await review.getByLabel('Can a student use a Late Pass on this assignment?').count(), 1, 'the quiz has no choice');
    await review.screenshot({ path: path.join(tShots, 'assignment-switch-1440-light.png') });
    await theme(desk, 'dark');
    await review.screenshot({ path: path.join(tShots, 'assignment-switch-1440-dark.png') });
    await theme(desk, 'light');
  });

  await check('Late Pass teacher: another class\'s teacher is refused by the server, and nothing changes', async () => {
    const before = (await db.collection('latePassClassPolicies').doc(CLASS_ID).get()).data();
    const other = await open({ width: 1440, height: 900 }, teacherUrl('view=latePassTeacher', OTHER));
    const panel = other.locator('[data-qa="late-pass-class-settings"]');
    await panel.getByLabel('Uses a week').waitFor();
    await panel.getByLabel('Uses a week').selectOption('7');
    await panel.getByRole('button', { name: 'Save' }).click();
    await panel.getByRole('alert').filter({ hasText: "Only this class's teacher of record can do that." }).waitFor();
    assert.deepEqual((await db.collection('latePassClassPolicies').doc(CLASS_ID).get()).data(), before);
    assert.equal(await other.locator('[data-qa="late-pass-class-line"]').count(), 0, 'no class line for another teacher');
    await other.close();
  });

  const drawer = await open({ width: 1440, height: 900 }, teacherUrl(`view=teacher&student=${LP}`));
  await check('Late Pass teacher: the student\'s Rewards list the use with its window, before and now, and Open', async () => {
    const section = drawer.locator('[data-qa="teacher-late-passes"]');
    await section.waitFor();
    const text = await section.innerText();
    assert.match(text, /Lesson 4\.3 — Solving Systems by Substitution/);
    assert.match(text, /Opened \w{3} \d{1,2}:\d{2} [ap]m · closes \w{3} \d{1,2}:\d{2} [ap]m/);
    assert.match(text, /Reopened work: 0% before, 50% now/);
    assert.match(text, /Open · (24|23) h left/);
    assert.match(await drawer.getByText(/Late Pass(es)? ready/).first().innerText(), /1 Late Pass ready/);
    await drawer.screenshot({ path: path.join(tShots, 'drawer-uses-1440-light.png'), fullPage: true });
    await theme(drawer, 'dark');
    await drawer.screenshot({ path: path.join(tShots, 'drawer-uses-1440-dark.png'), fullPage: true });
    await theme(drawer, 'light');
  });
  await check('Late Pass teacher: Undo says what it does, needs a reason, then returns the pass and leaves the window', async () => {
    const section = drawer.locator('[data-qa="teacher-late-passes"]');
    await section.getByRole('button', { name: 'Undo' }).click();
    assert.match(await section.innerText(), /The student gets the pass back\. The assignment stays open for them until \w{3} \d{1,2}:\d{2} [ap]m, and work done in the 24 hours still counts\./);
    await section.getByRole('button', { name: 'Undo and return the pass' }).click();
    await section.getByRole('alert').filter({ hasText: 'Add a short reason. The student will see it.' }).waitFor();
    assert.equal((await db.collection('latePassUses').doc(mayaUse.id).get()).data().status, 'redeemed', 'nothing undone without a reason');
    await section.getByLabel('Reason (the student sees this)').fill('Meant to use it on Lesson 4.2');
    assert.equal(await section.getByText('Add a short reason. The student will see it.').count(), 0, 'typing a reason clears the error');
    await drawer.screenshot({ path: path.join(tShots, 'drawer-undo-confirm-1440-light.png'), fullPage: true });
    await section.getByRole('button', { name: 'Undo and return the pass' }).dblclick();
    await section.getByText('Undone', { exact: true }).waitFor();
    assert.match(await section.innerText(), /Meant to use it on Lesson 4\.2/);
    const after = (await db.collection('latePassUses').doc(mayaUse.id).get()).data();
    assert.equal(after.status, 'reversed');
    const restored = (await db.collection('rewardGrants').doc(after.reversal.restoredGrantId).get()).data();
    assert.equal(restored.status, 'available');
    assert.equal((await grantsOf(LP)).filter((grant) => grant.rewardCode === 'latePass' && grant.status === 'available').length, 2, 'one held + one returned');
    assert.equal(await overrideOf(), cutoffBefore, 'the window is not cut short');
  });
  await check('Late Pass teacher: Give a reward gives a Late Pass, always with an end date', async () => {
    await drawer.getByText(/^Give qa-lp-maya a reward$|^Give Ava a reward$/).click();
    await drawer.getByLabel('Reward', { exact: true }).selectOption('latePass');
    const expiry = drawer.getByLabel('Expires after');
    assert.equal(await expiry.inputValue(), '14');
    assert.deepEqual(await expiry.locator('option').allInnerTexts(), ['7 days', '14 days', '30 days']);
    await drawer.screenshot({ path: path.join(tShots, 'drawer-give-1440-light.png'), fullPage: true });
    await drawer.getByRole('button', { name: 'Give reward' }).dblclick();
    await drawer.getByText('Late Pass given. The student sees it right away.').waitFor();
    const given = (await grantsOf(LP)).filter((grant) => grant.rewardCode === 'latePass' && grant.source?.type === 'teacher');
    assert.equal(given.length, 1, 'one pass, even on a double click');
    const days = (Date.parse(given[0].expiresAt) - Date.now()) / 86_400_000;
    assert.ok(days > 13.9 && days <= 14, `ends in 14 days (${days})`);
  });

  const phone = await open({ width: 390, height: 844 }, teacherUrl(`view=teacher&student=${LP}`));
  await check('Late Pass teacher (phone): the uses fit at phone width', async () => {
    const section = phone.locator('[data-qa="teacher-late-passes"]');
    await section.waitFor();
    await noSideScroll(phone, 'teacher late passes, phone');
    await phone.screenshot({ path: path.join(tShots, 'drawer-uses-390-light.png'), fullPage: true });
    await theme(phone, 'dark');
    await phone.screenshot({ path: path.join(tShots, 'drawer-uses-390-dark.png'), fullPage: true });
  });
  const phoneSettings = await open({ width: 390, height: 844 }, teacherUrl('view=latePassTeacher'));
  await check('Late Pass teacher (phone): the class line after the undo, the settings and the switch fit', async () => {
    await phoneSettings.locator('[data-qa="late-pass-class-line"]').waitFor();
    assert.equal((await phoneSettings.locator('[data-qa="late-pass-class-line"]').innerText()).trim(), '⏰ Late Passes this marking period: none used yet.');
    await phoneSettings.getByLabel('Uses a week').waitFor();
    assert.equal(await phoneSettings.getByLabel('Uses a week').inputValue(), '4', 'the saved setting comes back');
    await noSideScroll(phoneSettings, 'late pass settings, phone');
    assert.deepEqual(await smallTargets(phoneSettings), []);
    await phoneSettings.screenshot({ path: path.join(tShots, 'class-settings-390-light.png'), fullPage: true });
    await theme(phoneSettings, 'dark');
    await phoneSettings.screenshot({ path: path.join(tShots, 'class-settings-390-dark.png'), fullPage: true });
  });

  await check('Late Pass teacher: no page threw an error', async () => { assert.deepEqual(terrors, []); });
}

await browser.close();
api.close();
await shutdown();
const failed = checks.filter(([status]) => status === 'FAIL');
console.log(`\n${checks.length - failed.length}/${checks.length} checks passed. Screenshots: ${shots}`);
process.exit(failed.length ? 1 : 0);
