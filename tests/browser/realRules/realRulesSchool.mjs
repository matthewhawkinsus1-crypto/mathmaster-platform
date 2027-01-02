/*
 * A SCHOOL IN THE EMULATORS THAT A REAL BROWSER SIGNS IN TO, UNDER THE
 * REPOSITORY'S OWN firestore.rules. For journeys to build on.
 *
 * Run inside `firebase emulators:exec --only firestore,auth --project demo-…`
 * with the repository's root firebase.json (npm run
 * test:real-rules-browser:emulator). `openRealRulesSchool()` then:
 *
 *   rules      uploads the rules file it is given to the Firestore emulator
 *              (firestore.rules unless a journey names the district draft),
 *              and reads back that a signed-out read is refused;
 *   callables  loads the deployed functions in this process and serves them
 *              over HTTP exactly as tests/integration/callableBoundaries does
 *              (callableHost.mjs: real tokens, the real onCall wrapper,
 *              Google Classroom a recording stub), so the sign-in screen's
 *              studentSignIn is the real one;
 *   app        starts the dev server of vite.config.mjs here: the real app
 *              with one module replaced (emulator/firebaseRealRules.js);
 *   school     seeds the teacher-workflow harness's synthetic school
 *              (teacherWorkflow/fixture.js: invented names only) through the
 *              Admin SDK, and gives each student asked for a PIN.
 *
 * A journey then drives the app's own sign-in screen (`signInStudent`), and
 * sets the two assignment read switches the rules read
 * (`setAssignmentReadScope`: platformFlags/assignmentReadScope, written as
 * the Admin SDK writes it for the root administrator's callable).
 *
 * WHAT IS NOT REAL. The browser's clock is the school morning every teacher
 * harness uses (teacherWorkflow/schoolClock.mjs), so the school is seeded for
 * that morning; the functions and the emulators keep this machine's clock.
 * No Firestore trigger fires (the functions are hosted here, not in the
 * Functions emulator), and there is no Storage emulator.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isSdkProbe } from '../guardedBrowser.mjs';
import { commitWrites, createPageRefusals } from '../../support/realRulesPageRefusals.mjs';
import { newSchoolContext, schoolNow } from '../teacherWorkflow/schoolClock.mjs';
import { buildTeacherWorkflowFixture } from '../teacherWorkflow/fixture.js';
import { DISTRICT_FIELD } from '../../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
export const repo = path.resolve(here, '../../..');

export const PROJECT = String(process.env.GCLOUD_PROJECT || '');
const FIRESTORE = String(process.env.FIRESTORE_EMULATOR_HOST || '');
const AUTH = String(process.env.FIREBASE_AUTH_EMULATOR_HOST || '');
assert.match(PROJECT, /^demo-/, 'run under a demo- project id (firebase emulators:exec --project demo-…), which never reaches a real project');
assert.ok(FIRESTORE && AUTH, 'run inside firebase emulators:exec --only firestore,auth: both emulator hosts must be set');

const PORT = Number(process.env.REAL_RULES_PORT || 5186);
const CALLABLES_PORT = Number(process.env.REAL_RULES_CALLABLES_PORT || 5187);
export const ORIGIN = `http://127.0.0.1:${PORT}`;
export const PIN = '2468';
export const READ_SCOPE_FLAG = 'platformFlags/assignmentReadScope';

const requireFromFunctions = createRequire(path.join(repo, 'functions/package.json'));

/** Firestore refuses `undefined`; the fixture leaves some fields so. Dates and Timestamps are kept as they are. */
const withoutUndefined = (value) => {
  if (Array.isArray(value)) return value.map(withoutUndefined);
  if (!value || typeof value !== 'object' || Object.getPrototypeOf(value) !== Object.prototype) return value;
  return Object.fromEntries(Object.entries(value).filter(([, entry]) => entry !== undefined).map(([key, entry]) => [key, withoutUndefined(entry)]));
};

const emulatorRequest = async (url, options, what) => {
  const response = await fetch(url, options);
  assert.ok(response.ok, `${what}: the Firestore emulator answered ${response.status} ${await response.text()}`);
  return response;
};

/**
 * @param {object} [options]
 * @param {string} [options.rulesFile] the rules to load, relative to the repository
 * @param {string} [options.questions] the fixture's lesson (`?questions=` in the teacher harness)
 * @param {string[]} [options.pinStudents] students given the PIN
 */
export async function openRealRulesSchool({ rulesFile = 'firestore.rules', questions = 'real', pinStudents = [] } = {}) {
  // The functions' own port, fixed so the dev server can pass callables on to it.
  process.env.CALLABLE_BOUNDARIES_FUNCTIONS_PORT = String(CALLABLES_PORT);
  const host = await import('../../integration/callableBoundaries/callableHost.mjs');
  assert.equal(host.functionsHost.port, CALLABLES_PORT);
  const { db, adminAuth, writeDocuments } = host;
  const { Timestamp } = requireFromFunctions('firebase-admin/firestore');
  const authLib = requireFromFunctions('./lib/auth.js');

  const loadRules = async (file) => {
    await emulatorRequest(`http://${FIRESTORE}/emulator/v1/projects/${PROJECT}:securityRules`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rules: { files: [{ name: 'firestore.rules', content: readFileSync(path.join(repo, file), 'utf8') }] } }),
    }, `loading ${file}`);
  };
  await loadRules(rulesFile);

  const seed = async () => {
    await emulatorRequest(`http://${FIRESTORE}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' }, 'emptying the emulator');
    const fixture = buildTeacherWorkflowFixture({ now: schoolNow(), Timestamp, params: new URLSearchParams({ questions }) });
    // Each class carries its district, as the backfill stamps every class before R2: a student signs in in their class's.
    const inDistrict = (docPath) => (/^classes\/[^/]+$/.test(docPath) ? { [DISTRICT_FIELD]: resolveDistrictProfile().id } : {});
    await writeDocuments(Object.entries(fixture).map(([docPath, data]) => [docPath, { ...withoutUndefined(data), ...inDistrict(docPath) }]));
    await writeDocuments(pinStudents.map((studentId) => [
      `${authLib.CREDENTIALS_COLLECTION}/${authLib.studentIdKey(authLib.normalizeStudentId(studentId))}`,
      { studentIdKey: authLib.studentIdKey(authLib.normalizeStudentId(studentId)), ...authLib.hashPasscode(PIN), resetRequired: false },
    ]));
    return fixture;
  };

  const { createServer } = await import('vite');
  const server = await createServer({ configFile: path.join(here, 'vite.config.mjs'), logLevel: 'warn' });
  await server.listen();

  return {
    db,
    adminAuth,
    origin: ORIGIN,
    loadRules,
    /** Empty the database and seed the school again, as it is on the school morning. */
    seed,
    /** The two switches the rules read. `null` removes the record: the state the live project is in today. */
    setAssignmentReadScope: async (flags) => {
      if (flags === null) await db.doc(READ_SCOPE_FLAG).delete();
      else await db.doc(READ_SCOPE_FLAG).set({ studentListScoped: flags.studentListScoped === true, studentGetScoped: flags.studentGetScoped === true });
    },
    close: async () => {
      await server.close();
      await host.shutdown();
    },
  };
}

/**
 * A school Chromebook's page: the school's clock and zone, and no request leaves this machine
 * (anything else is refused and recorded in `page.realRules.blocked`; `askedOutside` is that list without the
 * Firestore SDK's own question to Google, which no page asks: isSdkProbe in guardedBrowser.mjs).
 */
export async function newSchoolPage(browser, options = {}) {
  const context = await newSchoolContext(browser, { viewport: { width: 1280, height: 800 }, ...options });
  const page = await context.newPage();
  const judged = createPageRefusals();
  const seen = { blocked: [], pageErrors: [], get refusals() { return judged.refusals; }, get askedOutside() { return this.blocked.filter((address) => !isSdkProbe(address)); } };
  await context.route(() => true, (route) => {
    const { hostname } = new URL(route.request().url());
    if (hostname === '127.0.0.1' || hostname === 'localhost') return route.continue();
    seen.blocked.push(route.request().url());
    return route.abort();
  });
  page.on('pageerror', (error) => seen.pageErrors.push(String(error?.message || error)));
  // What the app itself logs when the rules refuse it something (a refusal, or a rule that could not be
  // evaluated, which refuses too). A refusal the app swallows without a word is not seen here. A draft's save that was
  // already there is judged by what became of it (tests/support/realRulesPageRefusals.mjs).
  page.on('console', (message) => judged.logged(message.text()));
  page.on('response', async (response) => {
    if (!/\/documents:commit\b/.test(response.url())) return;
    const body = response.request().postData() || '';
    judged.answered(body, response.status());
    if (response.status() !== 409) return;
    const { requestStart, responseStart, connectStart } = response.request().timing();
    const answer = (await response.text().catch(() => '(not readable)')).replace(/\s+/g, ' ').slice(0, 400);
    console.log(`     a save was answered 409: ${commitWrites(body)?.join(', ') || body.slice(0, 200)}; ${Math.round(responseStart - requestStart)} ms, on ${connectStart < 0 ? 'a connection already open' : 'a new connection'}; ${answer}`);
  });
  page.realRules = Object.assign(seen, { settled: judged.settled });
  return { context, page };
}

/** Somebody is signed in: the classic views show Log Out, and the new student view its places. */
export const signedInHere = (page) => page.getByText('Log Out')
  .or(page.locator('[data-student-frame-places] .sv-place')).filter({ visible: true }).first().waitFor({ timeout: 120_000 });
/** A student's Home, in either view. */
export const STUDENT_HOME = 'section[aria-labelledby="what-now-heading"], [data-student-next="home"]';
/** Logs out as the person does: the new student view keeps Log Out under the student's initials. */
export async function logOutHere(page) {
  const mine = page.locator('.sv-account__me:visible').first();
  const out = page.getByRole('button', { name: /^Log Out$/i }).or(page.getByRole('menuitem', { name: /^Log Out$/i })).filter({ visible: true }).first();
  await out.or(mine).first().waitFor({ timeout: 120_000 });
  if (!(await out.count())) await mine.click();
  await out.click({ timeout: 60_000 });
}

/** The app's own sign-in screen: student ID and PIN, then the signed-in app. */
export async function signInStudent(page, { studentId, pin = PIN, origin = ORIGIN }) {
  await page.goto(`${origin}/`, { timeout: 180_000 });
  await page.getByPlaceholder('e.g. S1042').first().fill(studentId, { timeout: 180_000 });
  await page.getByLabel('PIN', { exact: true }).fill(pin);
  await page.locator('.mm-login__submit').first().click();
  await signedInHere(page);
}

/** What the rules answer this browser (emulator/firebaseRealRules.js). */
export const probe = (page, call, argument) => page.evaluate(([name, value]) => window.__realRulesProbe[name](value), [call, argument]);
