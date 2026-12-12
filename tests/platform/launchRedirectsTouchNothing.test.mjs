// THE TWO CLASSROOM LAUNCH REDIRECTS TOUCH NOTHING, SO THEY STAY OUTSIDE THE
// REQUEST WRAPPER (the lead's decision of 2026-12-11; UNWRAPPED_BY_DESIGN in
// districtRequestCoverage.test.mjs).
//
// resolveLaunchToken (classroomFunctions.js) and resolveClassroomSectionLaunchToken
// (classroomSectionEntry.js) are a student's Classroom link: they decrypt the
// link's token and redirect to the app, before anyone signs in. Held here:
//   - their code names no database, no sign-in service and no district stamp;
//   - run against a database that fails every read, a sign-in service that
//     records every call, and a network that is refused, a good token and a bad
//     one each redirect exactly as before, and nothing is read, written, called
//     or fetched.
// The day one of them reads a record, this fails, and it needs the wrapper.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

import { documentDb, httpFunction, loadFunctionsModule, runOnce } from './helpers/wrappedFunctionsHarness.mjs';
import { topLevelDeclaration } from './helpers/functionsBackendSource.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const functionsRequire = createRequire(new URL('../../functions/index.js', import.meta.url));
Object.assign(process.env, { LINK_ENCRYPTION_KEY: '22'.repeat(32) });
const { encryptLaunchPayload } = functionsRequire('./lib/linkToken.js');
const { readStudentAppBaseUrl } = functionsRequire('./lib/config.js');

const read = (file) => readFileSync(new URL(`../../functions/${file}`, import.meta.url), 'utf8');
const REDIRECTS = [
  ['resolveLaunchToken', 'classroomFunctions.js', 'exports.resolveLaunchToken'],
  ['resolveClassroomSectionLaunchToken', 'classroomSectionEntry.js', 'resolveClassroomSectionLaunchToken'],
];

test('the two redirects name no database, no sign-in service, no district stamp and no request wrapper', () => {
  for (const [name, file, form] of REDIRECTS) {
    const code = executableSource(topLevelDeclaration(executableSource(read(file)), form));
    assert.match(code, /\bonRequest\(/, `${name} is an http function`);
    for (const touch of [/getFirestore/, /getAuth/, /districtStampFor/, /\bstamp\(/, /\bdb\./, /with(?:Caller|Record|Each)District|withRequestBeforeSignIn/]) {
      assert.doesNotMatch(code, touch, `${name} names ${touch}`);
    }
  }
});

test('run against a failing database, a recording sign-in service and a refused network, each redirects as before and touches nothing', async () => {
  const appBaseUrl = readStudentAppBaseUrl();
  const whole = encryptLaunchPayload({ assignmentId: 'a-1', courseId: 'course-1', publicationId: 'pub-1' });
  const section = encryptLaunchPayload({ assignmentId: 'a-1', courseId: 'course-1', publicationId: 'pub-1', sectionKey: 'classwork' });
  const cases = [
    ['resolveLaunchToken', 'classroomFunctions.js', 'a good token', whole, { status: 302, location: `${appBaseUrl}?launch=a-1&classroomCourse=course-1&classroomPublication=pub-1` }],
    ['resolveLaunchToken', 'classroomFunctions.js', 'a bad token', 'not-a-token', { status: 302, location: `${appBaseUrl}?launchError=invalid_token` }],
    ['resolveClassroomSectionLaunchToken', 'classroomSectionEntry.js', 'a bad token', 'not-a-token', { status: 302, location: `${appBaseUrl}?launchError=invalid_token` }],
    ['resolveClassroomSectionLaunchToken', 'classroomSectionEntry.js', 'a section token', section, null],
  ];
  for (const [name, file, label, token, expected] of cases) {
    const loaded = loadFunctionsModule(file, { wrapped: true });
    const handlers = file === 'classroomSectionEntry.js' ? loaded.cloudFunctions : loaded;
    // eslint-disable-next-line no-await-in-loop
    const ran = await runOnce(httpFunction(handlers, name), name, { query: { token } }, {
      makeDb: () => documentDb({}, { failing: true }), dump: (db) => db.dump(), nowMs: Date.parse('2026-12-04T15:00:00.000Z'),
    });
    assert.ok(ran.outcome.answered, `${name}, ${label}: answered (${JSON.stringify(ran.outcome.failed)})`);
    if (expected) assert.deepEqual(ran.outcome.answered, expected, `${name}, ${label}: the redirect`);
    else {
      assert.equal(ran.outcome.answered.status, 302, `${name}, ${label}: a redirect`);
      assert.ok(ran.outcome.answered.location.startsWith(`${appBaseUrl}?`), `${name}, ${label}: to the app`);
      assert.doesNotMatch(ran.outcome.answered.location, /launchError/, `${name}, ${label}: the token was read`);
    }
    assert.deepEqual(ran.touched, { reads: 0, writes: 0, auth: 0, network: 0 }, `${name}, ${label}: nothing read, written, called or fetched`);
    // (A bad token logs a warning: it is logged outside any request.)
    ran.requests.forEach((seen) => assert.equal(seen, null, `${name}, ${label}: never inside a request`));
  }
});
