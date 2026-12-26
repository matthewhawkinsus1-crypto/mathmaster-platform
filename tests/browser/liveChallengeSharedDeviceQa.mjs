// TWO STUDENTS, ONE BROWSER: a shared Chromebook, played in a real browser
// against the REAL server code. What one student left on the device must never
// be sent, shown or scored as the next student's.
//
//   node tests/browser/liveChallengeSharedDeviceQa.mjs
//   SHARED_DEVICE_SHOTS=/some/dir …      # where screenshots go
//
// It starts the emulator, the bridge and Vite, on the ports the other emulator
// suites use, so run one at a time. For each kind of round, Ana plays with her
// connection down and leaves; then Ben opens the same game in the same browser
// profile. The bridge records every call and who made it.
//
// NOTHING TOUCHES PRODUCTION: firebase.js is swapped for an emulator module,
// the browser refuses every address but this machine and counts what it asked
// for, and the project id is throwaway. A QA tool, not part of the CI gate: it
// exits 1 when a check fails.

import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { balancedMove } from './stepAlgebraDriver.mjs';

const require = createRequire(import.meta.url);
// PLAYWRIGHT_MODULE, else the project's playwright (CI installs it), else
// the global install of a development container.
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
  .catch(() => import('/opt/node22/lib/node_modules/playwright/index.mjs'));

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');
const PROJECT = 'mathmaster-game-harness';
const EMULATOR = process.env.FIRESTORE_EMULATOR_HOST || 'localhost:8182';
const VITE_PORT = Number(process.env.SHARED_DEVICE_VITE_PORT || 5198);
const BRIDGE_PORT = Number(process.env.SHARED_DEVICE_BRIDGE_PORT || 5299);
const ORIGIN = `http://localhost:${VITE_PORT}`;
const BRIDGE = `http://localhost:${BRIDGE_PORT}`;
const SHOTS = process.env.SHARED_DEVICE_SHOTS || path.join(repo, 'tests/browser/artifacts/live-challenge-shared-device');
mkdirSync(SHOTS, { recursive: true });

const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
const log = (...parts) => console.log(`[${new Date().toISOString().slice(11, 19)}]`, ...parts);
const waitForHttp = async (url, attempts = 80) => {
  for (let index = 0; index < attempts; index += 1) {
    try {
      const response = await fetch(url);
      if (response.status < 500) return true;
    } catch { /* not up yet */ }
    await wait(500);
  }
  return false;
};

const started = [];
const killAll = () => {
  for (const child of started) {
    try { process.kill(-child.pid, 'SIGKILL'); } catch { /* gone */ }
  }
};
const stopAll = async () => {
  const exited = started.map((child) => new Promise((resolve) => {
    if (child.exitCode !== null) resolve();
    else child.once('exit', resolve);
  }));
  for (const child of started) {
    try { process.kill(-child.pid, 'SIGINT'); } catch { /* gone */ }
  }
  await Promise.race([Promise.all(exited), wait(10_000)]);
  killAll();
};
process.on('exit', killAll);

/* ------------------------------ the emulator ------------------------------ */

process.env.FIRESTORE_EMULATOR_HOST = EMULATOR;
process.env.GCLOUD_PROJECT = PROJECT;
process.env.GOOGLE_CLOUD_PROJECT = PROJECT;
process.env.FIREBASE_CONFIG = JSON.stringify({ projectId: PROJECT });
if (!await waitForHttp(`http://${EMULATOR}/`, 2)) {
  const emulator = spawn(
    'npx',
    ['firebase', 'emulators:start', '--only', 'firestore', '--project', PROJECT, '--config', path.join(here, 'emulator/firebase.json')],
    { cwd: path.join(here, 'emulator'), stdio: 'ignore', detached: true },
  );
  started.push(emulator);
  if (!await waitForHttp(`http://${EMULATOR}/`)) {
    console.error('Firestore emulator did not start.');
    process.exit(2);
  }
}
await fetch(`http://${EMULATOR}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });

/* -------------------- the real server, behind a bridge -------------------- */

// Transactions are re-run as production re-runs them: the emulator closes a
// contended one that production would re-run, and the command fails instead
// (liveChallengeShellQa.mjs; the integration suites load the same re-run).
await import(path.join(repo, 'tests/integration/support/emulatorTransactions.mjs'));
const functionsIndex = require(path.join(repo, 'functions/platformEntry.js'));
const admin = require(path.join(repo, 'functions/node_modules/firebase-admin'));
const db = admin.firestore();
const mathPath = require(path.join(repo, 'functions/lib/mathPath.js'));
const challenge = await import(path.join(repo, 'functions/shared/liveChallenge.mjs'));

const authFor = (identity = {}) => (identity.as === 'teacher'
  ? { uid: `${identity.email}-uid`, token: { role: 'teacher', email: identity.email, email_verified: true } }
  : { uid: `${identity.studentId}-uid`, token: { role: 'student', studentId: identity.studentId, email: `${identity.studentId}@example.com`, email_verified: true } });

// Every callable the browser made, as whom, and what came back.
const calls = [];
const cutOff = new Set();

const bridge = http.createServer(async (request, response) => {
  response.setHeader('access-control-allow-origin', '*');
  response.setHeader('access-control-allow-headers', 'content-type');
  response.setHeader('access-control-allow-methods', 'POST, OPTIONS');
  if (request.method === 'OPTIONS') { response.writeHead(204); response.end(); return; }
  const name = decodeURIComponent((request.url || '').replace(/^\/call\//, ''));
  let raw = '';
  for await (const chunk of request) raw += chunk;
  const { identity, data } = JSON.parse(raw || '{}');
  // A student whose connection is down: the answer leaves the screen and never arrives.
  if (name.startsWith('submit') && cutOff.has(identity?.studentId)) { request.socket.destroy(); return; }
  const call = { name, as: identity?.studentId || 'teacher', data, ok: null };
  calls.push(call);
  const handler = functionsIndex[name];
  if (!handler?.run) {
    response.writeHead(404, { 'content-type': 'application/json' });
    response.end(JSON.stringify({ code: 'not-found', message: `No callable ${name}` }));
    return;
  }
  try {
    const result = await handler.run({ auth: authFor(identity), data, rawRequest: { headers: {} } });
    call.ok = true;
    call.result = result;
    response.writeHead(200, { 'content-type': 'application/json' });
    response.end(JSON.stringify({ data: result ?? null }));
  } catch (error) {
    call.ok = false;
    call.error = error?.message;
    response.writeHead(400, { 'content-type': 'application/json' });
    response.end(JSON.stringify({ code: error?.code || 'internal', message: error?.message || String(error), details: error?.details ?? null }));
  }
});
await new Promise((resolve) => bridge.listen(BRIDGE_PORT, resolve));

const vite = spawn(
  'npx',
  ['vite', '--config', path.join(here, 'liveChallengeTeachingQa.vite.config.mjs'), '--port', String(VITE_PORT), '--strictPort'],
  { cwd: repo, stdio: 'ignore', detached: true },
);
started.push(vite);
if (!await waitForHttp(`${ORIGIN}/`)) {
  console.error('Vite did not start.');
  process.exit(2);
}

/* ------------------------------ class and bank ------------------------------ */

const TEACHER = 'shared-device-teacher@example.com';
const CLASS_ID = 'shared-device-p2';
const ANA = `${CLASS_ID}-ana`;
const BEN = `${CLASS_ID}-ben`;
await db.collection('classes').doc(CLASS_ID).set({ teacherOfRecord: TEACHER, status: 'active', course: 'algebra1', period: 'P2', name: 'Period 2 Algebra I' });
for (const [id, firstName] of [[ANA, 'Ana'], [BEN, 'Ben']]) {
  await db.collection('grades').doc(id).set({ assignedTeacherEmail: TEACHER, classId: CLASS_ID, classPeriod: 'P2', firstName, lastName: 'Student' });
}

// Gradable choice questions, so a browser answers by clicking and a bot by
// sending the server's own expected value.
const bank = [];
for (const file of readdirSync(path.join(repo, 'functions/seeds/pathQuestionBank')).filter((name) => name.endsWith('.json'))) {
  const parsed = JSON.parse(readFileSync(path.join(repo, 'functions/seeds/pathQuestionBank', file), 'utf8'));
  for (const item of (Array.isArray(parsed) ? parsed : (parsed.documents || []))) {
    if (String(item.courseId || 'algebra1') !== 'algebra1') continue;
    const instantiated = await mathPath.instantiateQuestion(item, `shared-device|${item.id}`);
    if (!instantiated?.question || !challenge.liveChallengeEligible(instantiated.question)) continue;
    if (!mathPath.isChoiceOnlyPathQuestion(instantiated.question)) continue;
    if (!Array.isArray(item.alignmentKeys) || !item.alignmentKeys.length) continue;
    if ((await mathPath.buildIssuePlan(instantiated.question)).issuable) bank.push(item);
    if (bank.length >= 30) break;
  }
  if (bank.length >= 30) break;
}
await Promise.all(bank.map((item) => db.collection('pathQuestionBank').doc(item.id).set({ ...item, courseId: 'algebra1', active: true })));
log(`seeded ${bank.length} questions`);

/* -------------------------------- the game -------------------------------- */

const roomOf = async (roomId) => (await db.collection('liveChallengeRooms').doc(roomId).get()).data() || {};
const receiptsOf = async (roomId, studentId) => Object.values((await db.collection('liveChallengePrivate').doc(roomId).collection('players').doc(studentId).get()).data()?.submissionReceipts || {});
const teacherCall = (name, data) => functionsIndex[name].run({ auth: authFor({ as: 'teacher', email: TEACHER }), data, rawRequest: { headers: {} } });
const studentCall = (name, studentId, data) => functionsIndex[name].run({ auth: authFor({ as: 'student', studentId }), data, rawRequest: { headers: {} } });

const LOCAL = /^(https?|wss?):\/\/(localhost|127\.0\.0\.1)[:/]|^(data|blob|about):/;
const asked = { local: 0, refused: [] };
const browser = await chromium.launch({ args: ['--no-sandbox', '--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'] });
const checks = [];
const check = (ok, what) => { checks.push({ ok: Boolean(ok), what }); log(`  ${ok ? '✓' : '✗'} ${what}`); return Boolean(ok); };

const newDevice = async () => {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, serviceWorkers: 'block' });
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (LOCAL.test(url)) { asked.local += 1; return route.continue(); }
    asked.refused.push(url);
    return route.abort();
  });
  return context;
};
const openAs = async (context, studentId) => {
  const page = await context.newPage();
  await page.goto(`${ORIGIN}/tests/browser/liveChallengeTeachingQaStudent.html?studentId=${studentId}&emulator=${EMULATOR}&bridge=${BRIDGE}`, { waitUntil: 'domcontentloaded' });
  return page;
};
const textOf = async (page) => (await page.locator('body').innerText()).replace(/\s+/g, ' ');
const kept = (page) => page.evaluate(() => Object.fromEntries(Object.entries(window.localStorage)));
// The page compiles as it is first opened: on a busy machine that is slow.
const FIRST_LOOK_MS = 120_000;
let openRoom = null;
const begin = async (settings) => {
  const { roomId } = await teacherCall('createLiveChallenge', { classId: CLASS_ID, courseId: 'algebra1', roundCount: 2, roundSeconds: 180, ...settings });
  openRoom = roomId;
  for (const id of [ANA, BEN]) await studentCall('joinLiveChallenge', id, { roomId });
  await teacherCall('startLiveChallenge', { roomId });
  const room = await roomOf(roomId);
  await wait(Math.max(0, room.startsAt.toMillis() - Date.now()) + 1_200);
  return roomId;
};
const end = async (roomId) => {
  openRoom = null;
  await teacherCall('cancelLiveChallenge', { roomId }).catch((error) => check(false, `the room was not ended: ${error.message}`));
};
const sentAs = (from, studentId, name) => calls.slice(from).filter((call) => call.as === studentId && call.name === name);
const shot = (page, name) => page.screenshot({ path: path.join(SHOTS, `${name}.png`), animations: 'disabled' }).catch(() => {});
const only = (process.env.SHARED_DEVICE_ONLY || '').split(',').filter(Boolean);
const scenario = async (name, run) => {
  if (only.length && !only.includes(name)) return;
  log(name);
  cutOff.clear();
  const context = await newDevice();
  try { await run(context); } catch (error) { check(false, `${name} threw: ${error?.stack || error}`); }
  // A scene that threw leaves its room open, and the next one could not start.
  if (openRoom) await end(openRoom);
  await context.close().catch(() => {});
};

const lockInAChoice = async (page, timeout = FIRST_LOOK_MS) => {
  await page.locator('[data-mm-game] [role="radio"]').first().click({ timeout });
  await page.getByRole('button', { name: 'Lock In Answer' }).click({ timeout: 5_000 });
};

/* ---- a locked answer that never arrived ---- */
await scenario('locked', async (context) => {
  const roomId = await begin({ standardCode: 'mixed', questionStyle: 'noTools' });
  const ana = await openAs(context, ANA);
  cutOff.add(ANA);
  await lockInAChoice(ana);
  await wait(1_500);
  await ana.close();
  const from = calls.length;
  const ben = await openAs(context, BEN);
  await ben.locator('[data-mm-game] [role="radio"]').first().waitFor({ timeout: 20_000 }).catch(() => {});
  await wait(3_000);
  await shot(ben, 'locked-ben');
  const sent = sentAs(from, BEN, 'submitLiveChallengeResponse');
  check(sent.length === 0, `Ben pressed nothing, and nothing was sent as Ben (${sent.map((call) => `sent, ${call.ok ? 'accepted' : `refused: ${call.error}`}`).join('; ') || 'none'})`);
  check((await receiptsOf(roomId, BEN)).length === 0, 'the server holds no answer of Ben\'s');
  check(!/locked in|Round complete/i.test(await textOf(ben)), 'Ben\'s round is open to answer');
  const own = calls.length;
  await lockInAChoice(ben, 20_000).catch(() => {});
  await wait(1_500);
  check(sentAs(own, BEN, 'submitLiveChallengeResponse').some((call) => call.ok) && (await receiptsOf(roomId, BEN)).length === 1, 'Ben can answer for himself');
  await ben.close();
  // Ana signs in again: her own locked answer still goes, once, as hers.
  cutOff.clear();
  const back = await openAs(context, ANA);
  await wait(4_000);
  check((await receiptsOf(roomId, ANA)).length === 1, 'Ana comes back, and her own locked answer is sent as hers');
  await back.close();
  await end(roomId);
});

/* ---- a result the server gave the first student ---- */
await scenario('result', async (context) => {
  const roomId = await begin({ standardCode: 'mixed', questionStyle: 'noTools' });
  const ana = await openAs(context, ANA);
  await lockInAChoice(ana);
  await wait(2_000);
  await ana.close();
  const ben = await openAs(context, BEN);
  await ben.locator('[data-mm-game] [role="radio"]').first().waitFor({ timeout: 20_000 }).catch(() => {});
  await wait(1_500);
  await shot(ben, 'result-ben');
  check(!/Round complete/i.test(await textOf(ben)), 'Ben does not see Ana\'s result');
  // Before Ben answers: the round closes once everyone has.
  const again = await openAs(context, ANA);
  await wait(3_000);
  check(/Round complete/i.test(await textOf(again)), 'Ana comes back to her own result');
  await again.close();
  await lockInAChoice(ben, 20_000).catch(() => {});
  await wait(1_500);
  check((await receiptsOf(roomId, BEN)).length === 1, 'Ben can answer');
  await end(roomId);
});

/* ---- unsent presses in a rush, and unsent answers in Graph the Line ---- */
for (const [name, settings, answer, submit] of [
  ['rush', { challengeMode: 'systemsRush', systemsRush: { questions: ['solution'], kinds: ['slanted', 'parallel'], difficulty: 'easy' } }, async (page) => page.locator('button.mm-rush-dne:visible').first().click({ timeout: FIRST_LOOK_MS }), 'submitGraphFeatureRushAttempts'],
  ['line', { challengeMode: 'lineGraphClassic', lineGraph: { itemTypes: ['name'], forms: ['slopeIntercept'], nameStyle: 'choice', triesPerItem: 1, difficulty: 'easy' } }, async (page) => page.locator('[data-mm-game] [role="radio"], [data-mm-line-choice], .mm-line-choice').first().click({ timeout: FIRST_LOOK_MS }), 'submitLineGraphAttempts'],
]) {
  await scenario(name, async (context) => {
    const roomId = await begin(settings);
    const ana = await openAs(context, ANA);
    cutOff.add(ANA);
    await answer(ana).catch(async (error) => { await shot(ana, `${name}-ana`); log(await ana.locator('button').evaluateAll((all) => all.map((one) => `${one.className}|${one.innerText}`).join(' ; '))); throw error; });
    const check_ = ana.getByRole('button', { name: /^(Check|✓ Check|Submit)/ }).first();
    if (name === 'line' && await check_.isVisible().catch(() => false)) await check_.click();
    await wait(2_000);
    check(Object.keys(await kept(ana)).some((key) => /queue/.test(key)), 'Ana\'s unsent work is kept on the device');
    await ana.close();
    const from = calls.length;
    const ben = await openAs(context, BEN);
    await wait(6_000);
    await shot(ben, `${name}-ben`);
    const sent = sentAs(from, BEN, submit);
    check(sent.length === 0, `Ben pressed nothing, and nothing was sent as Ben (${sent.map((call) => `${call.data.attempts.length} sent, ${call.ok ? `accepted: ${JSON.stringify(call.result?.verdicts?.map((one) => one.verdict))}` : `refused: ${call.error}`}`).join('; ') || 'none'})`);
    check((await receiptsOf(roomId, BEN)).length === 0, 'the server holds nothing of Ben\'s');
    await ben.close();
    cutOff.clear();
    const back = await openAs(context, ANA);
    await wait(5_000);
    check((await receiptsOf(roomId, ANA)).length > 0, 'Ana comes back, and her own work is sent as hers');
    await back.close();
    await end(roomId);
  });
}

/* ---- work begun and not sent, in a tool ---- */
await scenario('draft', async (context) => {
  const roomId = await begin({ challengeMode: 'solverRace', solverRaceFocus: 'mixed', solverRaceDifficulty: 'foundation', roundSeconds: 45 });
  const ana = await openAs(context, ANA);
  const host = ana.locator('[data-mm-game]');
  await host.locator('button[aria-label="Choose Subtract operation"]').first().waitFor({ timeout: FIRST_LOOK_MS });
  await balancedMove(ana, host, 'Subtract', '777');
  await ana.getByRole('button', { name: 'Keep as written' }).click({ timeout: 10_000 });
  await wait(1_200);
  await shot(ana, 'draft-ana');
  check(Object.entries(await kept(ana)).some(([key, raw]) => key.includes(roomId) && /777/.test(JSON.stringify(JSON.parse(raw).value?.equation))), 'Ana\'s step is kept on the device');
  await ana.close();
  const from = calls.length;
  const ben = await openAs(context, BEN);
  await wait(3_000);
  await shot(ben, 'draft-ben');
  check(!/777/.test(await textOf(ben)), 'Ben\'s round opens with none of Ana\'s work');
  const room = await roomOf(roomId);
  await wait(Math.max(0, room.roundEndsAt.toMillis() - Date.now()) + 3_000);
  // The tool sends its equation at the buzzer, untouched or not; it must be the untouched one.
  const sent = sentAs(from, BEN, 'submitLiveChallengeResponse').map((call) => JSON.stringify(call.data.responsePayload));
  check(!sent.some((payload) => /777/.test(payload)), `at the buzzer none of Ana's work is sent as Ben's (${sent.join('; ') || 'nothing sent'})`);
  await end(roomId);
});

check(asked.refused.length === 0, `the browser asked only this machine (${asked.local} requests, ${asked.refused.length} elsewhere)`);
await browser.close();
const failed = checks.filter((entry) => !entry.ok);
writeFileSync(path.join(SHOTS, 'findings.json'), JSON.stringify({ checks }, null, 2));
log(failed.length ? `${failed.length} of ${checks.length} checks failed; screenshots in ${SHOTS}` : `all ${checks.length} checks passed; screenshots in ${SHOTS}`);
bridge.close();
await stopAll();
process.exit(failed.length ? 1 : 0);
