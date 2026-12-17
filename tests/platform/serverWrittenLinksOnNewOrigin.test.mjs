// EVERY LINK THE SERVER WRITES OPENS MATHMASTER'S OWN ADDRESS (decision 66, the
// owner's, 2026-12-12 13:52 UTC: "have the server write new links to it").
//
// The writers, each run here as production runs it (no emulator):
//   - oauthCallback: the return from connecting Google Classroom, connected,
//     declined, and the token exchange failing;
//   - resolveLaunchToken and resolveClassroomSectionLaunchToken: a student's
//     Classroom link, with a good token and a bad one;
//   - the launch links a Classroom post carries, and the weekly path's post:
//     on MathMaster's own address, behind firebase.json's rewrites, whatever a
//     stale FUNCTIONS_BASE_URL says.
// And both forms of a launch link work: one already posted (the function's own
// cloudfunctions.net address) and a new one (the same function, through the
// Hosting rewrite) reach the same function and land on the same assignment.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

import { documentDb, httpFunction, loadFunctionsModule, runOnce } from './helpers/wrappedFunctionsHarness.mjs';
import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { CURRENT_DISTRICT_ID } from '../../functions/shared/districtProfileData.mjs';
import { functionsBackendSource } from './helpers/functionsBackendSource.mjs';

const NEW_ORIGIN = 'https://app.mathmasterlearning.org';
const OLD_FUNCTIONS_BASE = 'https://us-central1-mathmaster-aleks.cloudfunctions.net';
const NOW = Date.parse('2026-12-04T15:00:00.000Z');

delete process.env.FUNCTIONS_EMULATOR;
Object.assign(process.env, {
  LINK_ENCRYPTION_KEY: '33'.repeat(32),
  GOOGLE_OAUTH_CLIENT_ID: 'test-client-id',
  GOOGLE_OAUTH_CLIENT_SECRET: 'test-client-secret',
  GOOGLE_OAUTH_REDIRECT_URI: `${NEW_ORIGIN}/oauthCallback`,
  // What a deploy that was never tidied would still say: production ignores both.
  APP_BASE_URL: 'https://mathmaster-aleks.web.app',
  FUNCTIONS_BASE_URL: OLD_FUNCTIONS_BASE,
});

const functionsRequire = createRequire(new URL('../../functions/index.js', import.meta.url));
const { encryptLaunchPayload } = functionsRequire('./lib/linkToken.js');
const config = functionsRequire('./lib/config.js');

const onNewOrigin = (url, what) => {
  const parsed = new URL(url);
  assert.equal(parsed.origin, NEW_ORIGIN, `${what}: ${url} is not on ${NEW_ORIGIN}`);
};

test('in production the app and the launch links are MathMaster\'s own address, whatever the deploy values say', () => {
  assert.equal(config.CANONICAL_STUDENT_APP_BASE_URL, NEW_ORIGIN);
  assert.equal(config.readStudentAppBaseUrl(), NEW_ORIGIN);
  assert.equal(config.readFunctionsBaseUrl(), NEW_ORIGIN);
  // The emulator may point at its own functions host, and only the emulator.
  process.env.FUNCTIONS_EMULATOR = 'true';
  try {
    process.env.FUNCTIONS_BASE_URL = 'http://127.0.0.1:5001/demo/us-central1/';
    assert.equal(config.readFunctionsBaseUrl(), 'http://127.0.0.1:5001/demo/us-central1');
    process.env.FUNCTIONS_BASE_URL = '';
    assert.equal(config.readFunctionsBaseUrl(), NEW_ORIGIN);
  } finally {
    delete process.env.FUNCTIONS_EMULATOR;
    process.env.FUNCTIONS_BASE_URL = OLD_FUNCTIONS_BASE;
  }
});

test('a student\'s Classroom link lands on MathMaster\'s own address, good token or bad', async () => {
  const whole = encryptLaunchPayload({ assignmentId: 'a-1', courseId: 'course-1', publicationId: 'pub-1' });
  const section = encryptLaunchPayload({ assignmentId: 'a-1', courseId: 'course-1', publicationId: 'pub-1', sectionKey: 'classwork' });
  const cases = [
    ['resolveLaunchToken', 'classroomFunctions.js', whole, `${NEW_ORIGIN}?launch=a-1&classroomCourse=course-1&classroomPublication=pub-1`],
    ['resolveLaunchToken', 'classroomFunctions.js', 'not-a-token', `${NEW_ORIGIN}?launchError=invalid_token`],
    ['resolveClassroomSectionLaunchToken', 'classroomSectionEntry.js', section, null],
    ['resolveClassroomSectionLaunchToken', 'classroomSectionEntry.js', 'not-a-token', `${NEW_ORIGIN}?launchError=invalid_token`],
  ];
  for (const [name, file, token, expected] of cases) {
    const loaded = loadFunctionsModule(file, { wrapped: true });
    const handlers = file === 'classroomSectionEntry.js' ? loaded.cloudFunctions : loaded;
    // eslint-disable-next-line no-await-in-loop
    const ran = await runOnce(httpFunction(handlers, name), name, { query: { token } }, { makeDb: () => documentDb({}), dump: (db) => db.dump(), nowMs: NOW });
    const { status, location } = ran.outcome.answered || {};
    assert.equal(status, 302, `${name}: a redirect (${JSON.stringify(ran.outcome.failed)})`);
    onNewOrigin(location, name);
    if (expected) assert.equal(location, expected, name);
    else assert.match(location, /^https:\/\/app\.mathmasterlearning\.org\?launch=a-1&/, `${name}: the section's assignment`);
  }
});

test('the return from connecting Google Classroom lands on MathMaster\'s own address: connected, declined, or the exchange failing', async () => {
  const STATE = 'aa11bb22cc33dd44ee55ff6677889900';
  const standIns = (fails) => ({
    './lib/classroom': (real) => ({
      ...real,
      exchangeCodeForTokens: async () => { if (fails) throw new Error('refused'); return { access_token: 'a', refresh_token: 'r', scope: real.SCOPES.join(' ') }; },
      fetchGoogleAccountEmail: async () => 'teacher.google@example.test',
    }),
  });
  const withState = () => documentDb({ [`oauthStates/${STATE}`]: { createdAt: new Date(NOW - 60_000), expiresAt: NOW + 5 * 60_000, createdBy: 'teacher-uid-1', [DISTRICT_FIELD]: CURRENT_DISTRICT_ID } });
  const cases = [
    ['connected', false, { code: 'code-1', state: STATE }, `${NEW_ORIGIN}?classroomConnected=1`],
    ['declined', false, { error: 'access_denied', state: STATE }, `${NEW_ORIGIN}?classroomError=access_denied`],
    ['the exchange failing', true, { code: 'code-2', state: STATE }, `${NEW_ORIGIN}?classroomError=token_exchange_failed`],
  ];
  for (const [label, fails, query, expected] of cases) {
    const handlers = loadFunctionsModule('classroomFunctions.js', { wrapped: true, standIns: standIns(fails) });
    // eslint-disable-next-line no-await-in-loop
    const ran = await runOnce(httpFunction(handlers, 'oauthCallback'), 'oauthCallback', { query }, { makeDb: withState, dump: (db) => db.dump(), nowMs: NOW });
    const { status, location } = ran.outcome.answered || {};
    assert.equal(status, 302, `${label}: a redirect (${JSON.stringify(ran.outcome.failed)})`);
    assert.equal(location, expected, label);
  }
});

test('every launch link the server writes is built on readFunctionsBaseUrl(), and every app link on readStudentAppBaseUrl()', () => {
  const readFunctions = (file) => readFileSync(new URL(`../../functions/${file}`, import.meta.url), 'utf8');
  // The domain modules, and the Classroom section entries they load beside them.
  const server = [functionsBackendSource(), readFunctions('classroomSectionEntry.js'), readFunctions('classroomSectionForceEntry.js')].join('\n');
  // Each launch link: `${<base>}/resolve…LaunchToken?token=`.
  const launchLinks = [...server.matchAll(/`\$\{([^}]+)\}\/(resolveLaunchToken|resolveClassroomSectionLaunchToken)\?token=/g)];
  assert.ok(launchLinks.length >= 4, `the launch links are found (${launchLinks.length})`);
  for (const [, base] of launchLinks) assert.match(base, /^(functionsBaseUrl|functionsBaseUrl\(\)|sectionFunctionsBaseUrl\(\))$/, `a launch link is built on ${base}`);
  for (const declared of server.matchAll(/(?:const functionsBaseUrl = ([^;]+);|function (?:section)?[fF]unctionsBaseUrl\(\) \{([^}]+)\})/g)) {
    assert.match(declared[1] || declared[2], /readFunctionsBaseUrl\(\)/, `a launch-link base reads readFunctionsBaseUrl(): ${declared[0]}`);
  }
  assert.doesNotMatch(server, /readPublicEnv\("FUNCTIONS_BASE_URL"\)(?!;\s*\n\s*checks\.functionsBaseUrl)/, 'FUNCTIONS_BASE_URL is only reported by the diagnostics, never used for a link');
  // No link names a host of its own: every redirect is to ${appBaseUrl}…, and the weekly path's post to readStudentAppBaseUrl().
  for (const [redirect] of server.matchAll(/res\.redirect\(302, [^)]*\)/g)) assert.match(redirect, /^res\.redirect\(302, `\$\{appBaseUrl\}\?/, redirect);
  const paths = readFunctions('mathPathFunctions.js');
  const weekly = [...paths.matchAll(/launchUrl: ([^,\n]+)/g)].map((match) => match[1]);
  assert.ok(weekly.length >= 2, 'the weekly path post\'s launch links are found');
  for (const value of weekly) assert.equal(value, 'readStudentAppBaseUrl()');
  assert.doesNotMatch(server + paths, /mathmaster-aleks\.web\.app|cloudfunctions\.net/, 'no server code names the old address or the function host');
});

test('both forms of a launch link reach the same function: one already posted, and one on MathMaster\'s own address', () => {
  const hosting = JSON.parse(readFileSync(new URL('../../firebase.json', import.meta.url), 'utf8')).hosting;
  const manifest = JSON.parse(functionsRequire('node:child_process').execFileSync(process.execPath, ['scripts/functions-manifest.mjs'], { cwd: new URL('../../', import.meta.url), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] }));
  for (const name of ['resolveLaunchToken', 'resolveClassroomSectionLaunchToken', 'oauthCallback']) {
    // The new form: the first rewrite that takes /<name> is the function's own, in its region.
    const taking = hosting.rewrites.find((rule) => (rule.source ? rule.source === `/${name}` : new RegExp(rule.regex).test(`/${name}`)));
    assert.deepEqual(taking, { source: `/${name}`, function: { functionId: name, region: 'us-central1' } }, `${NEW_ORIGIN}/${name} reaches the function`);
    // The old form: the function itself, still an https function of that name, open to anyone, in that region.
    const endpoint = manifest[name]?.endpoint;
    assert.ok(endpoint?.httpsTrigger, `${OLD_FUNCTIONS_BASE}/${name} is still an https function`);
    assert.deepEqual(endpoint.httpsTrigger.invoker, ['public'], `${name} answers a student who is not signed in, and Hosting`);
    assert.deepEqual(endpoint.region, ['us-central1'], `${name} is where the rewrite looks`);
  }
});
