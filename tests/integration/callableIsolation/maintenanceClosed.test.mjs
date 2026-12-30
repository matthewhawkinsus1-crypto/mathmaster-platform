import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { standInDistrictTenancyForTest } from '../../../functions/shared/districtTenancy.mjs';

// WHILE MATHMASTER IS CLOSED, NOTHING ANYBODY ASKS THE SERVER FOR WRITES ANYTHING, AND AFTERWARDS THE SAME
// WORK GOES IN (docs/plans/2026-12-28-maintenance-mode.md; functions/lib/maintenance.js, the hold stood in as on).
//
// Every driven callable of the isolation baseline, over the real callable protocol with real sign-ins, on its own
// freshly seeded world and with a request its owner may really make (callableIsolationCases.mjs). The closing is the
// real record, platformFlags/maintenance, in the emulator:
//
//   closed    district A's teacher and student, and a browser not signed in, send it: each is refused as
//             "unavailable" and the WHOLE project is the same before and after;
//   reopened  its owner sends the same request again, on the same world: it is answered as the checked-in table says
//             it is with no closing at all (callableIsolation.expected.json).
//
// It measures the server's functions, and nothing else (the design, section 5; Q669).
//
//   npm run test:callable-isolation:emulator     Synthetic people only; nothing outside this machine is reached.

const { CALLABLES } = await import('./callableIsolationCases.mjs');
await import('./networkGuard.mjs');
const { harness, SWITCHES_MEASURED } = await import('./callableIsolationRunner.mjs');
const { A, B } = await import('./callableIsolationWorld.mjs');
const { ROOT_ADMIN_EMAIL } = await import('../../support/standInAdministrator.mjs');
const { host, seedWorld } = harness;

const requireFromFunctions = createRequire(path.join(host.repo, 'functions/package.json'));
const { Timestamp } = requireFromFunctions('firebase-admin/firestore');
const { standInMaintenanceForTest } = requireFromFunctions('./lib/maintenance.js');

const FLAG = 'platformFlags/maintenance';
const MINUTE = 60_000;
const here = path.dirname(fileURLToPath(import.meta.url));
let people;
let expected;
let restoreSwitches = () => {};
let restoreHold = () => {};

/** The hold on, reading the real record, with nothing remembered from before. */
const forgetTheFlag = () => { restoreHold(); restoreHold = standInMaintenanceForTest({ on: true }); };
const close = async () => {
  const at = (minutes) => Timestamp.fromMillis(Date.now() + minutes * MINUTE);
  await host.writeDocuments([[FLAG, { closed: true, kind: 'release', setAt: at(-1500), noticeFrom: at(-1500), confirmedAt: at(-6), closesAt: at(-1), reopensAt: at(60) }]]);
  forgetTheFlag();
};
const reopen = async () => { await host.db.doc(FLAG).delete(); forgetTheFlag(); };
const outcomeOf = (promise) => promise.then(() => ({ outcome: 'accepted' }), (error) => ({ outcome: `refused: ${String(error?.code).replace(/^functions\//, '')}`, message: String(error?.message), details: error?.details }));

before(async () => {
  restoreSwitches = standInDistrictTenancyForTest(SWITCHES_MEASURED);
  expected = JSON.parse(await readFile(path.join(here, 'callableIsolation.expected.json'), 'utf8'));
  // The baseline's own file, run before this one on the same emulator, leaves the same made-up people's accounts.
  const emptied = await fetch(`http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}/emulator/v1/projects/${host.PROJECT}/accounts`, { method: 'DELETE' });
  assert.equal(emptied.ok, true, 'the emulator\'s accounts emptied');
  people = {
    ownerTeacher: await host.signedIn({ label: 'closed-teacher', email: A.teacherEmail, claims: { role: 'teacher' } }),
    ownerStudent: await host.signedIn({ label: 'closed-student', email: 'student.alpha@district-a.test', claims: { role: 'student', studentId: A.student } }),
    administrator: await host.signedIn({ label: 'closed-administrator', email: ROOT_ADMIN_EMAIL, claims: { role: 'teacher', admin: true, rootAdmin: true } }),
    signedOut: host.browser('closed-signed-out'),
  };
});
after(async () => {
  restoreHold();
  restoreSwitches();
  await host.shutdown();
});

const driven = Object.entries(CALLABLES).filter(([, entry]) => entry.kind === 'drive').sort(([a], [b]) => a.localeCompare(b));

/** One callable: closed for everybody with nothing written, then open again for its owner. What went wrong, in words. */
const drive = async (name, entry) => {
  const wrong = [];
  await reopen();
  await seedWorld({ teacherUid: people.ownerTeacher.uid });
  const nowMs = Date.now();
  const extras = entry.prepare ? await entry.prepare({
    A,
    call: (callable, data) => people.ownerTeacher.call(callable, data),
    callAsStudent: (callable, data) => people.ownerStudent.call(callable, data),
    callAsAdministrator: (callable, data) => people.administrator.call(callable, data),
  }).catch(() => null) : null;
  const data = entry.data(A, extras, { nowMs });

  await close();
  const beforeCalls = await host.projectSnapshot();
  for (const who of ['ownerTeacher', 'ownerStudent', 'signedOut']) {
    const answer = await outcomeOf(people[who].call(name, data)); // eslint-disable-line no-await-in-loop
    if (answer.outcome !== 'refused: unavailable' || answer.details?.reason !== 'maintenance') wrong.push(`${name}, closed, ${who}: ${answer.outcome} ${answer.message ?? ''}`);
  }
  const wrote = host.changesBetween(beforeCalls, await host.projectSnapshot());
  for (const [how, paths] of Object.entries(wrote)) if (paths.length) wrong.push(`${name}, closed, ${how}: ${paths.join(', ')}`);

  await reopen();
  // Its owner: the control the table says is answered; where no control is, there is no work to lose.
  const row = expected.callables[name];
  const owner = ['ownerTeacher', 'ownerStudent', 'administrator'].find((who) => row[who].outcome === 'accepted');
  if (!owner) return { wrong, answered: false };
  const again = await outcomeOf(people[owner].call(name, data));
  if (again.outcome !== 'accepted') wrong.push(`${name}, open again, ${owner}: ${again.outcome} ${again.message}`);
  return { wrong, answered: true };
};

test('closed: every driven callable refuses its own teacher, its own student and a browser not signed in, and nothing in the whole project changes; open again, its owner\'s same request is answered', async () => {
  const wrong = [];
  let answered = 0;
  for (const [name, entry] of driven) {
    const result = await drive(name, entry); // eslint-disable-line no-await-in-loop
    wrong.push(...result.wrong);
    if (result.answered) answered += 1;
  }
  console.log(`Closed: ${driven.length} callables, three callers each. Open again: ${answered} answered to their owner.`);
  assert.deepEqual(wrong, []);
  assert.ok(driven.length > 150, `${driven.length} driven`);
  assert.ok(answered > driven.length * 0.9, `${answered} of ${driven.length} have an owner whose work could be lost`);
});

test('an answer handed in while closed goes in once after reopening, however often the page tries', async () => {
  await reopen();
  await seedWorld({ teacherUid: people.ownerTeacher.uid });
  const entry = CALLABLES.ingestStudentSubmissions;
  const data = entry.data(A, null, { nowMs: Date.now() });
  const answersOf = async () => [...(await host.projectSnapshot()).keys()].filter((where) => where.includes(A.student)).sort();
  const start = await answersOf();
  await close();
  for (let attempt = 0; attempt < 3; attempt += 1) {
    assert.equal((await outcomeOf(people.ownerStudent.call('ingestStudentSubmissions', data))).outcome, 'refused: unavailable'); // eslint-disable-line no-await-in-loop
  }
  assert.deepEqual(await answersOf(), start, 'closed: nothing of the student\'s was made');

  await reopen();
  assert.equal((await outcomeOf(people.ownerStudent.call('ingestStudentSubmissions', data))).outcome, 'accepted');
  const once = await host.projectSnapshot();
  assert.notDeepEqual(await answersOf(), start, 'open again: the answer is in');
  assert.equal((await outcomeOf(people.ownerStudent.call('ingestStudentSubmissions', data))).outcome, 'accepted');
  const twice = host.changesBetween(once, await host.projectSnapshot());
  assert.deepEqual([twice.added, twice.removed], [[], []], 'sent again, it is the same answer and not a second one');
});

test('closed: the administrator works on, and the closing covers a stranger to the class too', async () => {
  await reopen();
  await seedWorld({ teacherUid: people.ownerTeacher.uid });
  await close();
  assert.equal((await outcomeOf(people.administrator.call('listClasses', {}))).outcome, 'accepted');
  assert.equal((await outcomeOf(people.ownerTeacher.call('listClasses', {}))).outcome, 'refused: unavailable');
  assert.equal((await outcomeOf(people.signedOut.call('studentSignIn', { studentId: B.student, pin: '000000' }))).outcome, 'refused: unavailable');
  assert.equal((await outcomeOf(people.signedOut.call('platformBuildInfo', {}))).outcome, 'accepted', 'a release can still be proved');
});
