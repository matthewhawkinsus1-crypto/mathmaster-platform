// The Live Challenge shell — host console, projector, student screens — played
// in real browsers against the REAL server.
//
// HOW TO RUN (one command; it starts the emulator, the bridge and Vite):
//
//   node tests/browser/liveChallengeShellQa.mjs
//   SHELL_QA_SCENARIOS=classic,adversarial node tests/browser/liveChallengeShellQa.mjs
//   SHELL_QA_SHOTS=/some/dir node tests/browser/liveChallengeShellQa.mjs   # where screenshots go
//   SHELL_QA_ENDURANCE_GAMES=2 …            # a shorter endurance run
//   SHELL_QA_HEAP_SNAPSHOT=1 …              # endurance: save the console's heap after
//                                           # each game (detached trees tagged
//                                           # DetachedTreeTag; open in DevTools)
//
// WHAT IS REAL. The teacher's console and projector, the students' screens,
// the snapshot watchers, the Firestore emulator and every callable: each page
// posts its callables to a local bridge that runs the real handler from the
// deployed entry point (functions/platformEntry.js) under that page's identity.
// Bot students (a big class, late joiners) call the same handlers directly.
//
// WHAT IT CHECKS, scenario by scenario (each check names what it saw):
//   A classic      a whole Standard Challenge on a Chromebook, a phone and an
//                  iPad: lobby by name, 3-2-1-GO in step on projector and
//                  student, the round closing itself (deadline and everyone
//                  answered), results that agree with the server everywhere,
//                  a double-clicked Next Round, refreshes, End Game with its
//                  confirmation, the game's report on the console without a
//                  refresh (and its arrival said once in the console's live
//                  region), the podium, rewards delivered once, Play Again
//                  moving every screen into the new lobby
//   B scoring      Grand Prix and Correct Count read as what they are; ties
//   C rush         Graph Feature Rush inside the shell: countdown, no graph on
//                  the projector, results from the round's own document
//   D reconnect    offline and back, a second device, a student who goes quiet,
//                  a late joiner, the teacher refreshing on the finished podium
//                  (and the game's report, written after the console asked,
//                  showing with no second refresh);
//                  an answer over a slow link settles before the round is
//                  force-closed (support/submissionSettled.mjs)
//   L launch       a class of 40 launching (6 real screens, 34 bots): a 6×
//                  CPU-throttled Chromebook, a tab frozen through zero, a
//                  student offline at zero, one who opens during the countdown,
//                  a listener that attaches after the round is running, and a
//                  screen whose launch diagnostics never get through — every
//                  one reaches the round from the room, answers, and its
//                  telemetry stays within budget
//   E big class    32 players on a 1366×768 projector at 100/125/150% zoom,
//                  phone and tablet layouts, reduced motion
//   F repeat       four games in a row (incl. a mode switch and a rush) with
//                  the same open screens: clean every time, nothing piling up
//   G endurance    five whole games in a row on the same screens — Standard,
//                  Rush (Correct Count), Rush (Grand Prix), Solver Race, Rush —
//                  with students solving in the browser: open listeners per
//                  page, heap/listeners/DOM after a forced GC, names, board
//                  against the stored result, rewards delivered exactly once
//   P phone round  a Solver Race on two touch phones (390 x 844, 360 x 740):
//                  the question held to a pixel, read every frame, as real
//                  steps in the workspace bank points ("Points banked this
//                  round") and a real Submit's verdict takes them away; as the
//                  connection drops ("Offline — reconnecting…", the
//                  slow-connection line) and a round closes without them; and
//                  as they come back mid-round and are told so ("Round 2 closed
//                  while you were away") and press "Got it"
//   adversarial    double Start, two host tabs, End Round Now / End Game /
//                  Cancel confirmations, End Game during the countdown, an
//                  answer during the countdown, a refresh mid-countdown
//
// NOTHING TOUCHES PRODUCTION: firebase.js is swapped for an emulator module,
// the browsers block every non-local request, and the project id is
// throwaway. This is a QA tool, not part of the CI gate. It exits 1 when any
// check fails and writes findings.json beside the screenshots.

import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { randomUUID } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';

const require = createRequire(import.meta.url);
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');

// R5 (claimRequired on as shipped): every caller this driver hands the server carries the district's label, as a
// real sign-in does since R2, so the driver measures the server as R5 ships it.
const QA_DISTRICT = (await import(path.join(repo, 'functions/shared/districtProfile.mjs'))).resolveDistrictProfile().id;
const PROJECT = 'mathmaster-game-harness';
const EMULATOR = process.env.FIRESTORE_EMULATOR_HOST || 'localhost:8182';
const VITE_PORT = Number(process.env.SHELL_QA_VITE_PORT || 5198);
const BRIDGE_PORT = Number(process.env.SHELL_QA_BRIDGE_PORT || 5299);
const ORIGIN = `http://localhost:${VITE_PORT}`;
const BRIDGE = `http://localhost:${BRIDGE_PORT}`;
const SHOTS = process.env.SHELL_QA_SHOTS || path.join(repo, 'tests/browser/artifacts/live-challenge-shell');
const ONLY = (process.env.SHELL_QA_SCENARIOS || '').split(',').map((entry) => entry.trim()).filter(Boolean);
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

// Children run in their own process groups; see graphFeatureRushGame.mjs for
// why the emulator's CLI is asked to stop before it is killed.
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

// Transactions are re-run as production re-runs them. Under contention the
// emulator closes a transaction ("Transaction is invalid or closed") that
// production would re-run as expired, and the command fails instead: the
// adversarial scenario presses Start and Next Round from two tabs at once, so
// a press that lost the race was once answered 400, not "already applied".
// The integration suites load the same re-run.
await import(path.join(repo, 'tests/integration/support/emulatorTransactions.mjs'));
const functionsIndex = require(path.join(repo, 'functions/platformEntry.js'));
const admin = require(path.join(repo, 'functions/node_modules/firebase-admin'));
const db = admin.firestore();
const mathPath = require(path.join(repo, 'functions/lib/mathPath.js'));
const challenge = await import(path.join(repo, 'functions/shared/liveChallenge.mjs'));
const { PRESENCE_FRESH_MS } = await import(path.join(repo, 'functions/shared/liveChallengePresence.mjs'));
// What a results screen should say, from the same model the screens use.
const { roundPlacementSentence, roundResultsView } = await import(path.join(repo, 'src/platform/liveChallenge/challengeStandingsModel.js'));
const { leaderboardOptionsFor } = await import(path.join(repo, 'functions/shared/liveChallengeScoring.mjs'));
const { generateRushQuestion } = await import(path.join(repo, 'functions/shared/graphFeatureGenerator.mjs'));
const { rushLockoutMs } = await import(path.join(repo, 'functions/shared/graphFeatureRushRules.mjs'));
const { unitX, unitY } = await import(path.join(repo, 'src/platform/liveChallenge/rushGraphModel.js'));
const { awaitSettledSubmission } = await import(path.join(here, 'support/submissionSettled.mjs'));

const authFor = (identity = {}) => (identity.as === 'teacher'
  ? { uid: `${identity.email}-uid`, token: { district: QA_DISTRICT, role: 'teacher', email: identity.email, email_verified: true } }
  : { uid: `${identity.studentId}-uid`, token: { district: QA_DISTRICT, role: 'student', studentId: identity.studentId, email: `${identity.studentId}@example.com`, email_verified: true } });

const bridgeCalls = [];
const bridge = http.createServer(async (request, response) => {
  response.setHeader('access-control-allow-origin', '*');
  response.setHeader('access-control-allow-headers', 'content-type');
  response.setHeader('access-control-allow-methods', 'POST, OPTIONS');
  if (request.method === 'OPTIONS') { response.writeHead(204); response.end(); return; }
  const name = decodeURIComponent((request.url || '').replace(/^\/call\//, ''));
  let raw = '';
  for await (const chunk of request) raw += chunk;
  const { identity, data } = JSON.parse(raw || '{}');
  const handler = functionsIndex[name];
  const at = Date.now();
  if (!handler?.run) {
    response.writeHead(404, { 'content-type': 'application/json' });
    response.end(JSON.stringify({ code: 'not-found', message: `No callable ${name}` }));
    return;
  }
  try {
    const result = await handler.run({ auth: authFor(identity), data, rawRequest: { headers: {} } });
    bridgeCalls.push({ name, identity, data, at, ms: Date.now() - at, ok: true });
    response.writeHead(200, { 'content-type': 'application/json' });
    response.end(JSON.stringify({ data: result ?? null }));
  } catch (error) {
    bridgeCalls.push({ name, identity, data, at, ms: Date.now() - at, ok: false, code: error?.code, lifecycle: error?.details?.lifecycle || null });
    response.writeHead(400, { 'content-type': 'application/json' });
    response.end(JSON.stringify({ code: error?.code || 'internal', message: error?.message || String(error), details: error?.details ?? null }));
  }
});
await new Promise((resolve) => bridge.listen(BRIDGE_PORT, resolve));

const vite = spawn(
  'npx',
  ['vite', '--config', path.join(here, 'emulator/vite.bridge.config.mjs'), '--port', String(VITE_PORT), '--strictPort'],
  { cwd: repo, stdio: 'inherit', detached: true },
);
started.push(vite);
if (!await waitForHttp(`${ORIGIN}/`)) {
  console.error('Vite did not start.');
  process.exit(2);
}

/* ------------------------------ class and bank ------------------------------ */

const TEACHER = 'made-up-teacher@example.com';
const FIRST = ['Ana', 'Ben', 'Cara', 'Dev', 'Eli', 'Fay', 'Gus', 'Hana', 'Ivy', 'Jon', 'Kai', 'Lia', 'Max', 'Nia', 'Oli', 'Pia'];
const LAST = ['Rivera', 'Tran', 'Lopez', 'Patel', 'Brooks', 'Kim', 'Ortiz', 'Sato', 'Chen', 'Reyes'];
// The standings profile (`standings`, opt-in) plays one game per class size.
const STANDINGS_SIZES = (process.env.SHELL_QA_STANDINGS_SIZES || '5,15,25,35,45,64').split(',').map(Number).filter((size) => size >= 5);
const CLASSES = Object.freeze({ p3: { classId: 'made-up-p3', name: 'Period 3 Algebra I', period: 'P3', course: 'algebra1', size: 8 } });
const studentsOf = (key) => Array.from({ length: CLASSES[key].size }, (_, index) => `${CLASSES[key].classId}-s${String(index + 1).padStart(2, '0')}`);
const nameOf = (studentId) => {
  const index = Number(studentId.slice(-2)) - 1;
  return `${FIRST[index % FIRST.length]} ${LAST[(index + studentId.length) % LAST.length]}`;
};
for (const entry of Object.values(CLASSES)) {
  // Stamped as the backfill stamps every class: a student's district is read from their class.
  await db.collection('classes').doc(entry.classId).set({ teacherOfRecord: TEACHER, status: 'active', course: entry.course, period: entry.period, name: entry.name, [DISTRICT_FIELD]: resolveDistrictProfile().id });
}
for (const key of Object.keys(CLASSES)) {
  const batch = db.batch();
  studentsOf(key).forEach((studentId) => {
    const [firstName, lastName] = nameOf(studentId).split(' ');
    batch.set(db.collection('grades').doc(studentId), { assignedTeacherEmail: TEACHER, classId: CLASSES[key].classId, classPeriod: CLASSES[key].period, firstName, lastName });
  });
  await batch.commit();
}
const teacherProps = {
  email: TEACHER,
  classes: Object.values(CLASSES).map(({ classId, name, period, course }) => ({ classId, name, period, course, status: 'active' })),
  allStudents: Object.keys(CLASSES).flatMap((key) => studentsOf(key).map((id) => ({ id, studentId: id, classId: CLASSES[key].classId }))),
};

// Gradable choice questions, so a browser answers by clicking and a bot by
// sending the server's own expected value.
const bank = [];
for (const file of readdirSync(path.join(repo, 'functions/seeds/pathQuestionBank')).filter((name) => name.endsWith('.json'))) {
  const parsed = JSON.parse(readFileSync(path.join(repo, 'functions/seeds/pathQuestionBank', file), 'utf8'));
  for (const item of (Array.isArray(parsed) ? parsed : (parsed.documents || []))) {
    if (String(item.courseId || 'algebra1') !== 'algebra1') continue;
    const instantiated = await mathPath.instantiateQuestion(item, `shell-qa|${item.id}`);
    if (!instantiated?.question || !challenge.liveChallengeEligible(instantiated.question)) continue;
    if (!mathPath.isChoiceOnlyPathQuestion(instantiated.question)) continue;
    if (!Array.isArray(item.alignmentKeys) || !item.alignmentKeys.length) continue;
    if ((await mathPath.buildIssuePlan(instantiated.question)).issuable) bank.push(item);
    if (bank.length >= 400) break;
  }
  if (bank.length >= 400) break;
}
await Promise.all(bank.map((item) => db.collection('pathQuestionBank').doc(item.id).set({ ...item, courseId: 'algebra1', active: true }).catch(() => { bank.splice(bank.indexOf(item), 1); })));
log(`seeded ${bank.length} questions`);

/* ------------------------------ server views ------------------------------ */

const roomRef = (roomId) => db.collection('liveChallengeRooms').doc(roomId);
const roomOf = async (roomId) => (await roomRef(roomId).get()).data() || {};
const publicPlayers = async (roomId) => (await roomRef(roomId).collection('players').get()).docs.map((doc) => ({ id: doc.id, ...doc.data() }));
// The teacher's whole copy of a closed round (the class's copy lists only the public rows).
const roundDoc = async (roomId, roundIndex) => (await roomRef(roomId).collection('hostRounds').doc(String(roundIndex)).get()).data() || null;
const privatePlayer = async (roomId, studentId) => (await db.collection('liveChallengePrivate').doc(roomId).collection('players').doc(studentId).get()).data() || {};
const activeRoomId = async () => (await db.collection('liveChallengeTeacherActive').doc(TEACHER).get()).data()?.roomId || null;
const ms = (value) => value?.toMillis?.() || 0;
const waitForRoom = async (roomId, predicate, timeout = 30_000) => {
  const until = Date.now() + timeout;
  while (Date.now() < until) {
    const room = await roomOf(roomId);
    if (predicate(room)) return room;
    await wait(200);
  }
  return null;
};
const ordinal = (place) => {
  const tens = place % 100;
  if (tens >= 11 && tens <= 13) return `${place}th`;
  return `${place}${({ 1: 'st', 2: 'nd', 3: 'rd' })[place % 10] || 'th'}`;
};

/* ---------------------------------- bots ---------------------------------- */

const studentRequest = (studentId, data) => ({ auth: authFor({ as: 'student', studentId }), data, rawRequest: { headers: {} } });
const botCall = (name, studentId, data) => functionsIndex[name].run(studentRequest(studentId, data));
const botJoin = (roomId, studentId) => botCall('joinLiveChallenge', studentId, { roomId });
const expectedFor = async (roomId, roundIndex) => {
  const state = (await db.collection('liveChallengePrivate').doc(roomId).get()).data();
  const questionId = state.questionIds[roundIndex];
  const authored = state.roundQuestions?.[roundIndex] || (await db.collection('pathQuestionBank').doc(questionId).get()).data();
  const instantiated = await mathPath.instantiateQuestion(authored, `challenge|${roomId}|${roundIndex}|${questionId}`);
  return (await mathPath.buildIssuePlan(instantiated.question)).privateGrading.fields;
};
const botAnswer = async (roomId, studentId, { correct = true, humanElapsedMs = 2_000 } = {}) => {
  const room = await roomOf(roomId);
  const fields = await expectedFor(roomId, room.currentRound);
  return botCall('submitLiveChallengeResponse', studentId, {
    roomId,
    roundIndex: room.currentRound,
    roundVersion: room.roundVersion,
    roundToken: room.roundToken,
    submissionId: randomUUID(),
    humanElapsedMs,
    responsePayload: { responses: Object.fromEntries(fields.map((field) => [field.id, correct ? field.expected : '__not-an-answer__'])) },
  });
};
// Any one-question round: a bank question by its expected choice, a Solver
// Race workspace by its final relation.
const botAnswerAny = async (roomId, studentId, { correct = true, humanElapsedMs = 2_000 } = {}) => {
  const room = await roomOf(roomId);
  const state = (await db.collection('liveChallengePrivate').doc(roomId).get()).data();
  const questionId = state.questionIds[room.currentRound];
  const authored = state.roundQuestions?.[room.currentRound] || (await db.collection('pathQuestionBank').doc(questionId).get()).data();
  const instantiated = await mathPath.instantiateQuestion(authored, `challenge|${roomId}|${room.currentRound}|${questionId}`);
  const grading = (await mathPath.buildIssuePlan(instantiated.question)).privateGrading;
  const relation = grading?.definition?.expectedFinalRelation;
  const responsePayload = relation
    ? { raw: { finalRelation: correct ? relation : `${relation}+1` } }
    : { responses: Object.fromEntries((grading.fields || []).map((field) => [field.id, correct ? field.expected : '__not-an-answer__'])) };
  return botCall('submitLiveChallengeResponse', studentId, {
    roomId, roundIndex: room.currentRound, roundVersion: room.roundVersion, roundToken: room.roundToken, submissionId: randomUUID(), humanElapsedMs, responsePayload,
  });
};
const teacherCall = (name, data) => functionsIndex[name].run({ auth: authFor({ as: 'teacher', email: TEACHER }), data, rawRequest: { headers: {} } });

/* -------------------------------- browsers -------------------------------- */

const DEVICES = Object.freeze({
  chromebook: { viewport: { width: 1366, height: 768 } },
  projector: { viewport: { width: 1366, height: 768 } },
  zoom125: { viewport: { width: 1093, height: 614 } },
  zoom150: { viewport: { width: 911, height: 512 } },
  // A 1366×768 screen at reduced browser zoom shows more CSS pixels.
  zoom80: { viewport: { width: 1708, height: 960 } },
  zoom67: { viewport: { width: 2039, height: 1146 } },
  tabletLandscape: { viewport: { width: 1180, height: 820 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 },
  phoneLandscape: { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 },
  desktop: { viewport: { width: 1920, height: 1080 } },
  ipad: { viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 },
  phone: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 },
  smallPhone: { viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 },
  phone360: { viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 },
});
// CI's browser is Playwright's own headless Chromium; CHROMIUM_PATH runs another.
const browser = await chromium.launch({ args: ['--no-sandbox'], ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
const findings = [];
const notes = [];
const finding = (scenario, problem) => { findings.push({ scenario, problem }); log(`  ✗ ${scenario}: ${problem}`); };
const check = (scenario, condition, problem) => { if (!condition) finding(scenario, problem); return Boolean(condition); };
const note = (scenario, label, value) => { notes.push({ scenario, label, value }); log(`  · ${label}: ${typeof value === 'string' ? value : JSON.stringify(value)}`); };

const IGNORABLE_CONSOLE = /ERR_FAILED|ERR_INTERNET_DISCONNECTED|net::|Failed to fetch|WebChannel|transport errored|Could not reach|math fonts could not be loaded|Download the React DevTools|offline|unavailable/i;

// React reports every commit to the DevTools hook; counting them is how a
// re-render storm shows up.
const commitCounter = () => {
  window.__mmCommits = 0;
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
    supportsFiber: true,
    renderers: new Map(),
    isDisabled: false,
    inject(renderer) { this.renderers.set(this.renderers.size + 1, renderer); return this.renderers.size; },
    onCommitFiberRoot() { window.__mmCommits += 1; },
    onCommitFiberUnmount() {},
    onPostCommitFiberRoot() {},
    checkDCE() {},
    on() {},
    off() {},
    sub() { return () => {}; },
  };
};

// Every page a scenario opens, until it is closed. A scenario that throws, or
// fails in its setup before its own cleanup is reached, leaves pages behind
// (one CPU-throttled, one frozen), and they would run into the next scenario:
// run() closes whatever is still here when a scenario ends (CI08, A2-138).
const openContexts = new Set();

const openPage = async ({ device = 'chromebook', url, init = null, reducedMotion = 'no-preference' }) => {
  const context = await browser.newContext({ ...DEVICES[device], reducedMotion });
  openContexts.add(context);
  context.on('close', () => openContexts.delete(context));
  await context.route('**/*', (route) => (/^(http|ws)s?:\/\/(localhost|127\.0\.0\.1)[:/]/.test(route.request().url()) ? route.continue() : route.abort()));
  await context.addInitScript(commitCounter);
  if (init) await context.addInitScript(init.fn, init.arg);
  const page = await context.newPage();
  const errors = [];
  // "Failed to load resource" names its URL only in the message's location:
  // kept, so a 400 says whether the bridge refused a call or something else did.
  page.on('console', (message) => {
    if (message.type() !== 'error' || IGNORABLE_CONSOLE.test(message.text())) return;
    const failed = message.text().startsWith('Failed to load resource') ? message.location()?.url : '';
    errors.push(failed ? `${message.text()} at ${failed}` : message.text());
  });
  page.on('pageerror', (error) => errors.push(`pageerror: ${error?.message || error}`));
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  return { page, context, errors, device };
};
const studentUrl = (studentId) => `${ORIGIN}/tests/browser/graphFeatureRushStudent.html?studentId=${encodeURIComponent(studentId)}&emulator=${EMULATOR}&bridge=${BRIDGE}`;
const openStudent = async (studentId, device = 'chromebook', options = {}) => ({ ...(await openPage({ device, url: studentUrl(studentId), ...options })), studentId });
const openTeacher = async (device = 'chromebook') => openPage({
  device,
  url: `${ORIGIN}/tests/browser/graphFeatureRushTeacher.html?as=teacher&email=${encodeURIComponent(TEACHER)}&emulator=${EMULATOR}&bridge=${BRIDGE}`,
  init: { fn: (props) => { window.__mmTeacherProps = props; }, arg: teacherProps },
});
const textOf = async (handle) => (await handle.page.locator('body').innerText()).replace(/\s+/g, ' ');
const waitForText = async (handle, needle, timeout = 15_000) => {
  try {
    await handle.page.waitForFunction((value) => document.body.innerText.replace(/\s+/g, ' ').toLowerCase().includes(value.toLowerCase()), needle, { timeout });
    return true;
  } catch { return false; }
};
const attr = async (handle, selector, name) => handle.page.locator(selector).first().getAttribute(name, { timeout: 2_000 }).catch(() => null);
const waitForAttr = async (handle, selector, name, expected, timeout = 15_000) => {
  try {
    await handle.page.waitForFunction(({ selector: target, name: key, expected: values }) => {
      const value = document.querySelector(target)?.getAttribute(key);
      return values.includes(value);
    }, { selector, name, expected: [].concat(expected) }, { timeout });
    return true;
  } catch { return false; }
};
const waitForStudentStage = (handle, stage, timeout) => waitForAttr(handle, '[data-mm-student-stage]', 'data-mm-student-stage', stage, timeout);
const waitForArena = (handle, stage, timeout) => waitForAttr(handle, '[data-mm-arena-stage]', 'data-mm-arena-stage', stage, timeout);
const waitForConsole = (handle, stage, timeout) => waitForAttr(handle, '[data-mm-host-console]', 'data-mm-host-console', stage, timeout);
const shot = async (handle, name) => {
  await handle.page.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: false, animations: 'disabled' });
  const text = await handle.page.locator('body').innerText();
  writeFileSync(path.join(SHOTS, `${name}.txt`), text);
  const old = text.match(/[^\n]*(Timed Race|Pace Race|\b\d+ ?s each|~\d+s|Time per round|Race clock|undefined|NaN|CRASH)[^\n]*/g);
  if (old) note('words', `${name} OLD OR BROKEN WORDS`, old);
};
const selectInLabel = async (handle, labelStart, value) => {
  await handle.page.locator('label').filter({ hasText: new RegExp(`^${labelStart}`) }).locator('select').first().selectOption(String(value));
};
const overflowX = (handle) => handle.page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
const metrics = async (handle) => {
  const session = await handle.context.newCDPSession(handle.page);
  await session.send('HeapProfiler.collectGarbage').catch(() => {});
  await session.send('Performance.enable');
  const { metrics: list } = await session.send('Performance.getMetrics');
  const byName = Object.fromEntries(list.map((entry) => [entry.name, entry.value]));
  await session.detach().catch(() => {});
  return {
    heapMb: Math.round((byName.JSHeapUsedSize || 0) / 1e5) / 10,
    listeners: byName.JSEventListeners,
    nodes: byName.Nodes,
    scriptMs: Math.round((byName.ScriptDuration || 0) * 1000),
    commits: await handle.page.evaluate(() => window.__mmCommits || 0),
  };
};
const closeAll = (...handles) => Promise.all(handles.flat().filter(Boolean).map((handle) => handle.context.close().catch(() => {})));

/* ------------------------------ teacher actions ------------------------------ */

// Waits use locators, never page.waitForSelector: the element handle that
// returns is held by the DevTools protocol until disposed, so each wait kept
// a whole setup panel alive and the endurance run measured the harness's leak
// instead of the console's.
// `closingThreshold`: the console's "Round closing threshold" (default 70%:
// once that share of the class has answered, the round closes 5 seconds
// later). null leaves the console's default.
const createClassic = async (teacher, { classKey = 'p3', rounds = 5, seconds = 20, passPlaces = 0, closingThreshold = null } = {}) => {
  await teacher.page.locator('text=Create a challenge').first().waitFor({ timeout: 30_000 });
  await selectInLabel(teacher, 'Class', CLASSES[classKey].classId);
  await selectInLabel(teacher, 'Game type', 'standard');
  await selectInLabel(teacher, 'Rounds', rounds);
  await selectInLabel(teacher, 'Time per round', seconds);
  if (closingThreshold !== null) await teacher.page.getByLabel('Round closing threshold').selectOption(String(closingThreshold));
  await teacher.page.getByLabel('Practice Pass for').selectOption(String(passPlaces));
  await teacher.page.getByRole('button', { name: 'Create Lobby' }).click();
  if (!await waitForConsole(teacher, 'lobby', 30_000)) {
    await shot(teacher, `create-failed-${Date.now()}`);
    throw new Error(`no lobby after Create Lobby: ${JSON.stringify(bridgeCalls.slice(-3).map((call) => [call.name, call.code]))}`);
  }
  return activeRoomId();
};
const createRush = async (teacher, { classKey = 'p4', preset = 'Quick Algebra I', rounds = 1, seconds = 30, scoring = 'correctCount', passPlaces = null } = {}) => {
  await teacher.page.locator('text=Create a challenge').first().waitFor({ timeout: 30_000 });
  await selectInLabel(teacher, 'Class', CLASSES[classKey].classId);
  await selectInLabel(teacher, 'Game type', 'graphFeatureRush');
  await teacher.page.locator('text=Start from a preset').first().waitFor({ timeout: 15_000 });
  if (preset) await teacher.page.getByRole('button', { name: preset, exact: true }).click();
  await selectInLabel(teacher, 'Rounds', rounds);
  await selectInLabel(teacher, 'Time per round', seconds);
  await selectInLabel(teacher, 'Scoring', scoring);
  if (passPlaces !== null) await teacher.page.getByLabel('Practice Pass for').selectOption(String(passPlaces));
  await teacher.page.getByRole('button', { name: 'Create Lobby' }).click();
  if (!await waitForConsole(teacher, 'lobby', 30_000)) throw new Error('no rush lobby');
  return activeRoomId();
};
const createSolverRace = async (teacher, { classKey = 'p4', rounds = 5, seconds = 30, passPlaces = 0 } = {}) => {
  await teacher.page.locator('text=Create a challenge').first().waitFor({ timeout: 30_000 });
  await selectInLabel(teacher, 'Class', CLASSES[classKey].classId);
  await selectInLabel(teacher, 'Game type', 'solverRace');
  await selectInLabel(teacher, 'Race focus', 'linearEquation');
  await selectInLabel(teacher, 'Rounds', rounds);
  await selectInLabel(teacher, 'Time per round', seconds);
  await teacher.page.getByLabel('Practice Pass for').selectOption(String(passPlaces));
  await teacher.page.getByRole('button', { name: 'Create Lobby' }).click();
  if (!await waitForConsole(teacher, 'lobby', 30_000)) throw new Error('no Solver Race lobby');
  return activeRoomId();
};
const primary = (handle, command) => handle.page.locator(`[data-mm-primary-action="${command}"]`).first();
const confirmDialog = async (handle, label) => {
  const dialog = handle.page.getByRole('alertdialog');
  await dialog.waitFor({ timeout: 5_000 });
  await dialog.getByRole('button', { name: label, exact: true }).click();
};
const dismissDialog = async (handle) => {
  const dialog = handle.page.getByRole('alertdialog');
  await dialog.waitFor({ timeout: 5_000 });
  await dialog.locator('button').first().click();
};
const toProjector = async (teacher) => {
  await teacher.page.getByRole('button', { name: 'Projector View' }).click();
  await teacher.page.locator('[data-mm-arena-stage]').first().waitFor({ timeout: 10_000 });
};
// A ready worked solution takes the left of the projector's results and the
// round's own table stays in view beside it, above the standings
// (LiveChallengeArenaProjector ResultsView, LC03): no press of "Hide solution"
// is needed to read it. True once the table is on screen, in either layout.
const showRoundTable = async (teacher, timeout = 10_000) => {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    if (await teacher.page.locator('[data-mm-results-layout] [aria-label="Round results"]').count()) return true;
    await wait(150);
  }
  return false;
};
const toConsole = async (teacher) => {
  await teacher.page.getByRole('button', { name: 'Exit Projector View' }).click();
  await teacher.page.locator('[data-mm-host-console]').first().waitFor({ timeout: 10_000 });
};

/* ------------------------------ student actions ------------------------------ */

// Clicks the server's expected choice (or another one), then locks it in.
// Returns when the click lands, NOT when the answer reaches the server: a
// scenario that then moves the round on waits for submissionSettled first.
const answerInBrowser = async (handle, roomId, { correct = true } = {}) => {
  // Where this answer's call will appear in the page's own call record.
  handle.answerCallsFrom = await handle.page.evaluate(() => window.__mmBridgeCalls?.length || 0);
  const room = await roomOf(roomId);
  const fields = await expectedFor(roomId, room.currentRound);
  const expected = String(fields[0]?.expected ?? '');
  const choices = room.currentQuestion?.responseFields?.[0]?.choices || room.currentQuestion?.choices || [];
  let index = choices.findIndex((choice) => String(choice?.id ?? choice?.value) === expected);
  if (!correct) index = (Math.max(0, index) + 1) % Math.max(1, choices.length);
  await handle.page.locator('[data-mm-game] [role="radio"]').nth(Math.max(0, index)).click({ timeout: 5_000 });
  await handle.page.getByRole('button', { name: 'Lock In Answer' }).click({ timeout: 5_000 });
};

// The answer the last answerInBrowser locked in has reached the server and
// been accepted. Throws (never-sent / hung / refused / unrecorded) otherwise:
// see support/submissionSettled.mjs. Call it before anything that can make
// that answer stale, such as a forced close.
const submissionSettled = (handle, { timeoutMs = 15_000 } = {}) => awaitSettledSubmission({
  readClientCalls: () => handle.page.evaluate(() => (window.__mmBridgeCalls || []).map(({ name, payload, ok, error }) => ({ name, payload: { submissionId: payload?.submissionId }, ok, error }))),
  serverCalls: bridgeCalls,
  studentId: handle.studentId,
  fromIndex: handle.answerCallsFrom || 0,
  timeoutMs,
});

// A rush graph is solved the way a student does it: tap each target where it
// is drawn (or press "Does Not Exist"). The question is regenerated from the
// room's secret, exactly as the server grades it.
const rushQuestionOnScreen = async (handle, roomId) => {
  const attribute = await handle.page.locator('.mm-rush-graph-frame').getAttribute('data-question-index', { timeout: 1_500 }).catch(() => '');
  if (attribute === '' || attribute == null) return null;
  const secret = (await db.collection('liveChallengePrivate').doc(roomId).get()).data()?.graphFeatureRush;
  const room = await roomOf(roomId);
  if (!secret) return null;
  return generateRushQuestion({ seed: secret.seed, studentKey: handle.studentId, roundIndex: room.currentRound, questionIndex: Number(attribute), config: secret.config });
};
const tapRushGraph = async (handle, view, point) => {
  const box = await handle.page.locator('svg.mm-rush-graph').boundingBox();
  const x = box.x + unitX(view, point.x) * box.width;
  const y = box.y + unitY(view, point.y) * box.height;
  if (DEVICES[handle.device]?.hasTouch) await handle.page.touchscreen.tap(x, y);
  else await handle.page.mouse.click(x, y);
};
const solveRushUntil = async (handle, roomId, untilMs, { missEvery = 0 } = {}) => {
  let solved = 0;
  while (Date.now() < untilMs) {
    const question = await rushQuestionOnScreen(handle, roomId);
    if (!question) { await wait(250); continue; }
    if (missEvery && solved % missEvery === missEvery - 1) {
      await tapRushGraph(handle, question.view, { x: question.view.xMin + 0.02 * (question.view.xMax - question.view.xMin), y: question.view.yMax - 0.02 * (question.view.yMax - question.view.yMin) });
      await wait(rushLockoutMs(1) + 120);
    }
    if (!question.targets.length) await handle.page.getByRole('button', { name: 'Does Not Exist' }).click().catch(() => {});
    else for (const target of question.targets) { await tapRushGraph(handle, question.view, target); await wait(90); }
    try {
      await handle.page.waitForFunction((from) => document.querySelector('.mm-rush-graph-frame')?.getAttribute('data-question-index') !== String(from), question.questionIndex, { timeout: 3_000 });
      solved += 1;
    } catch { break; }
  }
  return solved;
};
// What a page's DOM is made of: elements counted by tag and class, so growth
// between two samples names what is piling up rather than a total.
const domCensus = (handle) => handle.page.evaluate(() => {
  const counts = {};
  for (const element of document.body.getElementsByTagName('*')) {
    const className = typeof element.className === 'string' ? element.className.split(/\s+/).filter(Boolean).slice(0, 2).join('.') : '';
    const key = `${element.tagName.toLowerCase()}${className ? `.${className}` : ''}`;
    counts[key] = (counts[key] || 0) + 1;
  }
  return counts;
});
// DOM nodes no longer on the page but still held by something (after a
// forced GC), grouped by the detached subtree's root: a leak names itself.
const detachedCensus = async (handle) => {
  const session = await handle.context.newCDPSession(handle.page);
  try {
    await session.send('HeapProfiler.collectGarbage').catch(() => {});
    const { result: prototype } = await session.send('Runtime.evaluate', { expression: 'Node.prototype' });
    const { objects } = await session.send('Runtime.queryObjects', { prototypeObjectId: prototype.objectId });
    const { result } = await session.send('Runtime.callFunctionOn', {
      objectId: objects.objectId,
      returnByValue: true,
      functionDeclaration: `function () {
        // Only nodes JavaScript has touched are listed, but that includes the
        // root of every detached tree something still holds.
        const roots = new Set();
        for (const node of this) {
          let connected = true;
          try { connected = node.isConnected; } catch { continue; }
          if (connected) continue;
          let root = node;
          while (root.parentNode) root = root.parentNode;
          if (root.nodeType === 9) continue;
          roots.add(root);
        }
        const sizeOf = (root) => {
          let count = 1;
          const walker = document.createTreeWalker(root, NodeFilter.SHOW_ALL);
          while (walker.nextNode()) count += 1;
          return count;
        };
        const describe = (root) => {
          if (root.nodeType !== 1) return root.nodeName + ' "' + String(root.textContent || '').replace(/\\s+/g, ' ').slice(0, 50) + '"';
          const attrs = [...root.attributes].filter((a) => a.name.startsWith('data-') || a.name === 'role' || a.name === 'aria-label' || a.name === 'class').map((a) => a.name + '=' + a.value.slice(0, 30)).join(' ');
          return root.tagName.toLowerCase() + (attrs ? '[' + attrs + ']' : '') + ' "' + String(root.textContent || '').replace(/\\s+/g, ' ').slice(0, 60) + '"';
        };
        const groups = {};
        let detached = 0;
        const touched = new Map();
        for (const node of this) {
          let connected = true;
          try { connected = node.isConnected; } catch { continue; }
          if (connected || node.nodeType !== 1) continue;
          let root = node;
          while (root.parentNode) root = root.parentNode;
          const list = touched.get(root) || [];
          if (list.length < 12) list.push(node.tagName.toLowerCase() + (node.getAttribute('type') ? '[type=' + node.getAttribute('type') + ']' : '') + ' "' + String(node.textContent || node.getAttribute('aria-label') || '').replace(/\\s+/g, ' ').slice(0, 30) + '"');
          touched.set(root, list);
        }
        for (const root of roots) {
          const size = sizeOf(root);
          detached += size;
          const key = describe(root);
          groups[key] = groups[key] || { trees: 0, nodes: 0, touched: touched.get(root) || [] };
          groups[key].trees += 1;
          groups[key].nodes += size;
        }
        return { detached, top: Object.entries(groups).sort((a, b) => b[1].nodes - a[1].nodes).slice(0, 8) };
      }`,
    });
    await session.send('Runtime.releaseObject', { objectId: objects.objectId }).catch(() => {});
    return result.value;
  } finally {
    await session.detach().catch(() => {});
  }
};
const censusGrowth = (before = {}, after = {}) => Object.entries(after)
  .map(([key, count]) => [key, count - (before[key] || 0)])
  .filter(([, grown]) => grown > 0)
  .sort((left, right) => right[1] - left[1])
  .slice(0, 8);
// The Live Challenge listeners a page has open right now, by kind.
const watchersOf = (handle) => handle.page.evaluate(() => Object.fromEntries(Object.entries(window.__mmWatchers?.open || {}).filter(([, count]) => count > 0)));
const watcherTotal = (open) => Object.values(open).reduce((sum, count) => sum + count, 0);

/* ------------------------------ run a scenario ------------------------------ */

// When the scenario now running began, so a console error can be matched to
// the calls the bridge refused in it.
let scenarioStartedAt = 0;
const run = async (name, scenario) => {
  if (ONLY.length && !ONLY.includes(name)) return;
  log(`▶ ${name}`);
  scenarioStartedAt = Date.now();
  const before = findings.length;
  try {
    await scenario(name);
  } catch (error) {
    finding(name, `threw: ${error?.stack || error}`);
  }
  // Leave no page and no game running for the next scenario.
  await Promise.all([...openContexts].map((context) => context.close().catch(() => {})));
  const leftover = await activeRoomId();
  if (leftover) await teacherCall('cancelLiveChallenge', { roomId: leftover }).catch(() => {});
  log(`${findings.length === before ? '✓' : '✗'} ${name}`);
};

// The bridge answers a refused callable with a 400, which the browser logs
// only as "Failed to load resource": name the refusals behind such an error.
const refusedSinceScenarioStart = () => bridgeCalls
  .filter((call) => !call.ok && call.at >= scenarioStartedAt)
  .map((call) => ({ name: call.name, code: call.code, lifecycle: call.lifecycle, who: call.identity?.studentId || call.identity?.role || 'teacher' }));
const consoleErrors = (S, handles) => {
  for (const handle of handles) {
    const clean = check(S, handle.errors.length === 0, `console errors on ${handle.device}${handle.studentId ? ` (${handle.studentId})` : ''}: ${handle.errors.slice(0, 3).join(' | ')}`);
    if (!clean && handle.errors.some((text) => /status of 400/.test(text))) note(S, 'calls the bridge refused in this scenario', refusedSinceScenarioStart());
  }
};

/* ================================ scenarios ================================ */


const PACE_SAY = async (handle, words, where) => check('words', await waitForText(handle, words, 8_000), `${where}: does not say "${words}"`);
const see = async (handle, selector) => { await handle.page.locator(selector).first().scrollIntoViewIfNeeded().catch(() => {}); };
const label = (handle, start) => handle.page.locator('label').filter({ hasText: new RegExp(`^${start}`) }).first();
const pick = async (teacher, pace) => teacher.page.locator('[data-mm-clock-pace]').selectOption(pace);
const setup = async (teacher) => { await teacher.page.locator('text=Create a challenge').first().waitFor({ timeout: 30_000 }); };
const lobby = async (teacher) => { await teacher.page.getByRole('button', { name: 'Create Lobby' }).click(); if (!await waitForConsole(teacher, 'lobby', 30_000)) { await shot(teacher, 'create-failed'); throw new Error(`no lobby ${JSON.stringify(bridgeCalls.slice(-3))}`); } return activeRoomId(); };
const { carefulSecondsFor } = await import(path.join(repo, 'functions/shared/liveChallengeRoundTiming.mjs'));
const PLAY = (process.env.PARTS || 'setup,full,noclock,race,rush').split(',');
let teacher;
const ids = studentsOf('p3');
const students = [];
const openClass = async () => { for (const id of ids) students.push(await openStudent(id, 'chromebook')); };

await run('all', async (S) => {
  teacher = await openTeacher('desktop');
  await setup(teacher); await selectInLabel(teacher, 'Class', CLASSES.p3.classId);
  if (PLAY.includes('setup')) {
    for (const pace of ['quick', 'regular', 'more', 'none']) {
      await pick(teacher, pace); await see(teacher, '[data-mm-clock-pace]'); await wait(300);
      note(S, `setup ${pace}`, `${await teacher.page.locator('[data-mm-game-length]').innerText()} | ${(await label(teacher, 'Pace').innerText()).replace(/\s+/g, ' ')} | threshold ${await label(teacher, 'Round closing threshold').locator('select').inputValue()}`);
      await shot(teacher, `01-setup-${pace}`);
    }
    await pick(teacher, 'none');
    for (const pace of ['none', 'regular']) {
      await pick(teacher, pace);
      await teacher.page.getByRole('button', { name: 'Try it yourself first' }).click();
      await teacher.page.getByText('Live Challenge dry run').waitFor(); await wait(1500);
      await shot(teacher, `02-practice-${pace}-student-side`);
      const side = teacher.page.getByRole('button', { name: 'Your control screen' });
      if (await side.count()) { await side.click(); await wait(500); await teacher.page.getByText('In a real game').first().scrollIntoViewIfNeeded().catch(() => {}); await shot(teacher, `02-practice-${pace}-teacher-side`); }
      else finding(S, 'no teacher side button in the practice run');
      await teacher.page.reload(); await setup(teacher); await selectInLabel(teacher, 'Class', CLASSES.p3.classId);
    }
  }
  await openClass();

  if (PLAY.includes('full')) {
    // THE FULL GAME, every setting as the form opens.
    const roomId = await lobby(teacher);
    for (const student of students) check(S, await waitForText(student, 'You are in as', 30_000), `${student.studentId} no lobby`);
    await PACE_SAY(students[0], 'each question has its own time', 'student lobby'); await waitForText(teacher, '8 of 8 joined', 15_000);
    const made = await roomOf(roomId); note(S, 'room', { rounds: made.roundCount, clockPace: made.clockPace, roundSeconds: made.roundSeconds, timingMode: made.timingMode, threshold: made.roundClosingThreshold ?? 'off', scoring: made.scoringStrategyId });
    await shot(teacher, '03-lobby-console'); await shot(students[0], '03-lobby-student');
    await toProjector(teacher); await shot(teacher, '03-lobby-projector');
    await teacher.page.getByRole('button', { name: 'Start Challenge' }).click();
    const began = Date.now(); const table = [];
    for (let round = 0; round < made.roundCount; round += 1) {
      const room = await waitForRoom(roomId, (value) => value.status === 'running' && Number(value.currentRound) === round && value.roundState === 'open', 30_000);
      if (!check(S, room, `round ${round + 1} never opened`)) break;
      if (round === 0) { await wait(900); await shot(teacher, '04-countdown-projector'); await shot(students[0], '04-countdown-student'); }
      await wait(Math.max(0, ms(room.startsAt) - Date.now()) + 400);
      const state = (await db.collection('liveChallengePrivate').doc(roomId).get()).data(); const qid = state.questionIds[round];
      const authored = state.roundQuestions?.[round] || (await db.collection('pathQuestionBank').doc(qid).get()).data();
      const q = (await mathPath.instantiateQuestion(authored, `challenge|${roomId}|${round}|${qid}`)).question;
      const careful = carefulSecondsFor(q); const clockS = Math.round((ms(room.endsAt) - ms(room.startsAt)) / 1000);
      if (round < 2) { await shot(teacher, `05-round${round + 1}-projector`); await shot(students[0], `05-round${round + 1}-student`); }
      if (round === 2) { await toConsole(teacher); await wait(400); await shot(teacher, '05-round3-console'); }
      // Six work at about the careful speed, s7 guesses at once and wrong, s8 misses every third round.
      const away = round % 3 === 0;
      const plans = students.map((student, index) => (async () => {
        if (index === 7 && away) return 'away';
        const at = index === 6 ? 1.5 : careful * (0.6 + index * 0.12);
        await wait(Math.max(0, ms(room.startsAt) + Math.min(at, clockS - 4) * 1000 - Date.now()));
        try { await answerInBrowser(student, roomId, { correct: index === 6 ? false : (index + round) % 10 !== 9 }); await submissionSettled(student); return 'ok'; }
        catch (error) { finding(S, `round ${round + 1} ${student.studentId}: ${String(error.message).slice(0, 200)}`); await shot(student, `fault-r${round + 1}-s${index + 1}`); return 'fault'; }
      })());
      if (round === 0) { await plans[0]; await wait(700); await shot(students[0], '06-answered-waiting-student'); await Promise.all(plans); await wait(Math.max(0, ms(room.endsAt) - Date.now() - 6_000)); await shot(teacher, '06-last-seconds-projector'); await shot(students[7], '06-last-seconds-student'); }
      await Promise.all(plans);
      const closed = await waitForRoom(roomId, (value) => value.roundState === 'closed' || value.status === 'finished', (clockS + 25) * 1000);
      if (!check(S, closed, `round ${round + 1} never closed`)) break;
      table.push({ round: round + 1, dok: q.dok ?? authored.dok, skill: (authored.alignmentKeys || [])[0], careful: Math.round(careful), clock: clockS, ran: Math.round((ms(closed.roundClosedAt) - ms(room.startsAt)) / 100) / 10 });
      log('  round', JSON.stringify(table.at(-1)));
      await wait(1_500);
      if (round === 0) { await shot(teacher, '07-results-projector'); await shot(students[0], '07-results-student'); }
      if (round === 2) { await shot(teacher, '07-results-console'); await toProjector(teacher); }
      const next = teacher.page.locator('[data-mm-primary-action]').first(); await next.waitFor({ timeout: 10_000 }); await wait(800); await next.click();
    }
    const finished = await waitForRoom(roomId, (value) => value.status === 'finished', 30_000); check(S, finished, 'the game never finished');
    note(S, 'rounds', table); note(S, 'game took, start to finish (s)', Math.round((Date.now() - began) / 1000));
    for (const student of students) check(S, await waitForStudentStage(student, 'completed', 20_000), `${student.studentId} no final screen`);
    await wait(2_500); await shot(teacher, '08-final-projector'); await shot(students[0], '08-final-student');
    await toConsole(teacher); await waitForText(teacher, 'After the game', 15_000); await shot(teacher, '08-final-console');
    await PACE_SAY(teacher, 'Regular', 'Play again');
    const again = teacher.page.getByText(/Standard Challenge · 10 rounds/).first(); if (await again.count()) { await again.scrollIntoViewIfNeeded(); await shot(teacher, '08-play-again'); note(S, 'play again', await again.innerText()); } else finding(S, 'no Play again line found');
    const board = (await db.collection('liveChallengeMatchResults').doc(roomId).get()).data(); note(S, 'final', (board?.standings || []).map((row) => [row.studentId.slice(-3), row.rank, row.score]));
    for (const handle of [teacher, ...students]) { await handle.page.reload(); } await wait(2000);
    const leave = teacher.page.getByRole('button', { name: /New Challenge|Set up|Different game|new game/i }).first(); note(S, 'buttons on the finished console', (await teacher.page.getByRole('button').allInnerTexts()).slice(0, 30));
    if (await leave.count()) await leave.click();
  }

  if (PLAY.includes('noclock')) {
    await setup(teacher); await selectInLabel(teacher, 'Class', CLASSES.p3.classId); await selectInLabel(teacher, 'Rounds', 5); await pick(teacher, 'none');
    const roomId = await lobby(teacher);
    await PACE_SAY(students[0], 'No clock', 'student lobby'); await waitForText(teacher, '8 of 8 joined', 20_000);
    await shot(teacher, '11-noclock-lobby-console'); await shot(students[0], '11-noclock-lobby-student');
    await teacher.page.getByRole('button', { name: 'Start Challenge' }).click();
    const room = await waitForRoom(roomId, (value) => value.status === 'running' && value.roundState === 'open'); await wait(Math.max(0, ms(room.startsAt) - Date.now()) + 600);
    await shot(students[1], '12-noclock-round-student'); note(S, 'no clock: seconds the speed points are measured against', { activeRoundSeconds: room.activeRoundSeconds, speedInfluencePercent: room.speedInfluencePercent, endsAt: room.endsAt || null });
    for (const student of students.slice(0, 5)) { await answerInBrowser(student, roomId, { correct: true }); await submissionSettled(student); }
    await PACE_SAY(students[0], 'this round has no clock', 'student who answered'); await PACE_SAY(teacher, 'Still working (3)', 'console');
    await students[0].page.getByText('this round has no clock').first().scrollIntoViewIfNeeded(); await shot(students[0], '12-noclock-answered-student'); await shot(teacher, '12-noclock-round-console');
    await toProjector(teacher); await wait(600); await shot(teacher, '12-noclock-round-projector'); await PACE_SAY(teacher, 'No clock', 'projector'); await toConsole(teacher);
    await students[1].page.reload(); await waitForStudentStage(students[1], 'roundActive', 15_000); await wait(1200); await shot(students[1], '12-noclock-answered-after-refresh-student');
    await teacher.page.getByRole('button', { name: 'End Round Now' }).first().click(); await wait(500); await shot(teacher, '13-noclock-end-round-asked');
    const dialog = teacher.page.getByRole('alertdialog'); if (await dialog.count()) await dialog.getByRole('button').last().click();
    check(S, await waitForRoom(roomId, (value) => value.roundState === 'closed', 20_000), 'the No clock round never closed'); await wait(1200); await shot(teacher, '13-noclock-results-console');
    await teacher.page.getByRole('button', { name: 'End Game' }).first().click(); await confirmDialog(teacher, 'End Game'); await waitForRoom(roomId, (value) => value.status === 'finished'); await waitForText(teacher, 'After the game'); await PACE_SAY(teacher, 'No clock', 'Play again, no clock');
    const again = teacher.page.getByText(/Standard Challenge · 5 rounds/).first(); if (await again.count()) { await again.scrollIntoViewIfNeeded(); note(S, 'play again, no clock', await again.innerText()); await shot(teacher, '13-noclock-play-again'); }
    const leave = teacher.page.getByRole('button', { name: /New Challenge|Set up|Different game|new game/i }).first(); if (await leave.count()) await leave.click();
  }

  if (PLAY.includes('race')) {
    await setup(teacher); await selectInLabel(teacher, 'Class', CLASSES.p3.classId); await selectInLabel(teacher, 'Game type', 'solverRace'); await selectInLabel(teacher, 'Race focus', 'linearEquation'); await selectInLabel(teacher, 'Rounds', 5); await pick(teacher, 'quick');
    await see(teacher, '[data-mm-clock-pace]'); await shot(teacher, '21-race-setup');
    const roomId = await lobby(teacher); await waitForText(teacher, '8 of 8 joined', 20_000); await shot(teacher, '21-race-lobby-console'); await shot(students[0], '21-race-lobby-student');
    await teacher.page.getByRole('button', { name: 'Start Challenge' }).click();
    for (let round = 0; round < 5; round += 1) {
      const room = await waitForRoom(roomId, (value) => value.status === 'running' && Number(value.currentRound) === round && value.roundState === 'open', 30_000); if (!check(S, room, `race round ${round + 1} never opened`)) break;
      await wait(Math.max(0, ms(room.startsAt) - Date.now()) + 700); if (round === 0) await shot(students[0], '22-race-round-student');
      note(S, `race round ${round + 1} clock (s)`, Math.round((ms(room.endsAt) - ms(room.startsAt)) / 1000));
      for (const id of ids) await botAnswerAny(roomId, id, { correct: id !== ids[6] });
      check(S, await waitForRoom(roomId, (value) => value.roundState === 'closed' || value.status === 'finished', 90_000), 'race round never closed'); await wait(1500);
      const next = teacher.page.locator('[data-mm-primary-action]').first(); await next.waitFor(); await wait(700); await next.click();
    }
    check(S, await waitForRoom(roomId, (value) => value.status === 'finished', 30_000), 'the race never finished'); await waitForText(teacher, 'After the game'); await wait(1500);
    const leave = teacher.page.getByRole('button', { name: /New Challenge|Set up|Different game|new game/i }).first(); if (await leave.count()) await leave.click();
    await teacher.page.reload(); await setup(teacher); await selectInLabel(teacher, 'Class', CLASSES.p3.classId); await selectInLabel(teacher, 'Game type', 'solverRace'); await wait(2500);
    const card = teacher.page.locator('[data-mm-class-memory]').first(); if (await card.count()) { await card.scrollIntoViewIfNeeded(); note(S, 'last-time card', (await card.innerText()).slice(0, 500)); } else finding(S, 'no last-time card'); await shot(teacher, '23-race-last-time-card');
  }

  if (PLAY.includes('rush')) {
    await setup(teacher); await selectInLabel(teacher, 'Class', CLASSES.p3.classId);
    for (const [game, name] of [['inequalityRush', 'inequality'], ['systemsRush', 'systems'], ['graphTheLine', 'line'], ['lineGraph', 'line'], ['graphFeatureRush', 'graph']]) {
      const has = await label(teacher, 'Game type').locator(`option[value="${game}"]`).count(); if (!has) continue;
      await selectInLabel(teacher, 'Game type', game); await wait(1500); const words = teacher.page.getByText(/second try|two tries|Two points/).first(); if (await words.count()) await words.scrollIntoViewIfNeeded(); await shot(teacher, `31-guess-setup-${name}`);
    }
    await teacher.page.getByRole('button', { name: 'Quick Algebra I', exact: true }).click(); await selectInLabel(teacher, 'Rounds', 1); await selectInLabel(teacher, 'Scoring', 'correctCount');
    const roomId = await lobby(teacher); await waitForText(teacher, '8 of 8 joined', 20_000); await toProjector(teacher); await teacher.page.getByRole('button', { name: 'Start Challenge' }).click();
    const room = await waitForRoom(roomId, (value) => value.status === 'running' && value.roundState === 'open'); await wait(Math.max(0, ms(room.startsAt) - Date.now()) + 500);
    const until = ms(room.endsAt) - 2500; const guess = students[6];
    // The guesser: one wrong tap, then a second, on the same graph.
    const guessing = (async () => { for (const n of [1, 2]) { const q = await rushQuestionOnScreen(guess, roomId); if (!q) break; await tapRushGraph(guess, q.view, { x: q.view.xMin + 0.02 * (q.view.xMax - q.view.xMin), y: q.view.yMax - 0.02 * (q.view.yMax - q.view.yMin) }); await wait(450); await shot(guess, `32-rush-wrong-try${n}-student`); await wait(1200); } })();
    const solved = await Promise.all([...students.slice(0, 3).map((student) => solveRushUntil(student, roomId, until)), guessing.catch((error) => finding(S, `guesser: ${error.message}`))]); note(S, 'graphs solved by three students', solved.slice(0, 3));
    check(S, await waitForRoom(roomId, (value) => value.roundState === 'closed' || value.status === 'finished', 60_000), 'the rush round never closed'); await wait(1800); await shot(teacher, '33-rush-results-projector'); await shot(students[0], '33-rush-results-student');
  }
  for (const handle of [teacher, ...students]) if (handle.errors.length) finding(S, `console errors ${handle.studentId || 'teacher'}: ${handle.errors.slice(0, 3).join(' | ')}`);
  note(S, 'calls the server refused', bridgeCalls.filter((call) => !call.ok).map((call) => [call.name, call.code, call.lifecycle, call.identity?.studentId || 'teacher']));
});
writeFileSync(path.join(SHOTS, 'findings.json'), JSON.stringify({ findings, notes }, null, 1));
console.log(`FINDINGS ${findings.length}`);
await browser.close(); bridge.close(); await stopAll(); process.exit(findings.length ? 1 : 0);
