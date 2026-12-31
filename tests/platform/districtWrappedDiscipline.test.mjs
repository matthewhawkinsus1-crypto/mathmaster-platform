// functions/disciplineFunctions.js UNDER THE REQUEST WRAPPER behaves exactly
// as before (functions/lib/districtRequest.js; the lead's standard: the module
// run wrapped and as it was, on the same inputs, for nine callers,
// tests/platform/helpers/wrappedFunctionsProof.mjs). Fourteen callables and
// the scheduled form submission. The district's Google Form is stood in for at
// the network: nothing leaves the test, and every request made to it is
// compared side by side.

import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';

import { documentDb } from './helpers/wrappedFunctionsHarness.mjs';
import { AS_SHIPPED_DIFFERENCES, CALLERS, CURRENT, RAN, TEACHER, WROTE, callerRequest, compareCase, proveIdentical, runAsShipped, standInR2SwitchesOff, standInSwitches, stateAfter, tableOf, expectClaimRequiredFindings, OWN_SETTINGS_RUNS } from './helpers/wrappedFunctionsProof.mjs';

// "Exactly as before" is the module before R2: R2's two switches (issueDistrictClaim, requestDistrictFromAccount)
// stood in as off for every test here, whatever ships. Each case is also run once more, wrapped, with them as
// shipped; the last test pins what that changes (wrappedFunctionsProof.mjs AS_SHIPPED_DIFFERENCES).
let restoreR2Switches = () => {};
before(() => { restoreR2Switches = standInR2SwitchesOff(); });
after(() => { restoreR2Switches(); });

const NOW = Date.parse('2026-12-04T15:00:00.000Z');
const TODAY = '2026-12-04';
const network = [];
const DISCIPLINE = {
  file: 'disciplineFunctions.js',
  nowMs: NOW,
  // The district form, as Google serves it: a page with no recognisable questions, and a response it accepts.
  fetch: async (url, init = {}) => {
    const { host, pathname } = new URL(String(url));
    network.push({ host, pathname, method: init.method || 'GET' });
    return { ok: true, status: 200, url: String(url), headers: new Map(), text: async () => '<html><body>A form</body></html>', json: async () => ({}) };
  },
};
const incident = (extra = {}) => ({
  classId: 'c1', classPeriod: '1', classLabel: 'Period 1', studentId: 'u-ada', type: 'tardy', detail: '',
  occurredAtMs: NOW - 3_600_000, dateKey: TODAY, teacherEmail: TEACHER, form: { state: 'unknown', reason: 'no reply' }, source: 'teacher',
  ...extra,
});
/** The teacher's class, one student, a violation of today whose form state is unknown, the teacher's settings. */
const disciplineDb = () => documentDb({
  'classes/c1': { name: 'Period 1', period: '1', teacherOfRecord: TEACHER },
  'grades/u-ada': { classId: 'c1', firstName: 'Ada', lastName: 'Lovelace', sisStudentId: '1500101' },
  'disciplineIncidents/i1': incident(),
  'disciplineIncidents/i2': incident({ type: 'dressCode', form: { state: 'pending' } }),
  [`disciplineSettings/${TEACHER}`]: { teacherName: 'Mr. Hawkins', principalEmail: 'principal@example.com' },
  'disciplineStatus/familyMessaging': { mode: 'on' },
});

// With the database down the wrapper's read of which districts' records are active (claimRequired on) fails too and
// is logged; the job's own failure is the same.
expectClaimRequiredFindings({
  'submitDisciplineFormsOnSchedule, the database down': 'the database is unavailable Wrote nothing. Differs: log, requests.',
});

test('disciplineFunctions: the fourteen callables, wrapped, behave exactly as before', async () => {
  const cases = [
    ['recordDisciplineIncident', { 'a tardy': { classId: 'c1', studentId: 'u-ada', tapId: 'tap-000001', type: 'tardy' }, 'no student': { classId: 'c1' } }],
    ['voidDisciplineIncident', { 'the violation': { incidentId: 'i1' }, 'a missing one': { incidentId: 'nope' } }],
    ['setDisciplineIncidentDetail', { 'a detail of its type': { incidentId: 'i2', detail: 'swapping' }, 'a detail of no type': { incidentId: 'i1', detail: 'Arrived 5 minutes late.' }, 'no violation': {} }],
    ['listDisciplineIncidents', { today: { fromDateKey: TODAY, toDateKey: TODAY }, 'no range': {} }],
    ['loadStudentConductEvidence', { 'the student, today': { studentId: 'u-ada', fromDateKey: TODAY, toDateKey: TODAY }, 'nothing asked': {} }],
    ['getDisciplineSettings', { settings: {} }],
    ['recordPrincipalReportSent', { 'one student': { students: [{ studentId: 'u-ada', coveredThroughMs: NOW - 1000 }] }, 'no students': {} }],
    ['saveDisciplineSettings', { 'a principal': { principalEmail: 'principal@example.com', teacherName: 'Mr. Hawkins' }, 'no principal': {} }],
    ['submitDisciplineFormsNow', { 'the class today': { classId: 'c1', dateKey: TODAY }, 'a bad date': { dateKey: 'Friday' } }],
    ['resolveDisciplineFormState', { resubmit: { action: 'resubmit', incidentIds: ['i1'] }, 'an unknown action': { action: 'explode', incidentIds: ['i1'] } }],
    ['queueFamilyMessages', { today: { classId: 'c1', dateKey: TODAY }, 'no date': { classId: 'c1' } }],
    ['resolveFamilyMessage', { 'cancel a missing message': { action: 'cancel', messageId: 'nope' }, 'an unknown action': { action: 'explode' } }],
    ['familyMessageOutbox', { status: { action: 'status' }, 'an unknown action': { action: 'explode' } }],
    ['setFamilyMessagingMode', { off: { mode: 'off' }, 'a bad mode': { mode: 'loud' } }],
  ];
  // Per input, one letter per caller in the order of CALLERS: no sign-in,
  // student, student unknown district, teacher, teacher unknown district,
  // teacher this district, another teacher, root administrator, root unknown
  // district. A answered; U unauthenticated; P permission-denied; I
  // invalid-argument; N not-found; F failed-precondition. Behind the district's
  // switch (the tracker, family messages), an unknown district is refused by
  // the switch after the teacher check, as before; reading conduct evidence
  // has no switch and answers it, as before.
  const expected = {
    recordDisciplineIncident: { 'a tardy': 'U P P A P A P A P', 'no student': 'U P P I P I P I P' },
    voidDisciplineIncident: { 'the violation': 'U P P A P A P A P', 'a missing one': 'U P P N P N N N P' },
    setDisciplineIncidentDetail: { 'a detail of its type': 'U P P A P A P A P', 'a detail of no type': 'U P P I P I P I P', 'no violation': 'U P P I P I I I P' },
    listDisciplineIncidents: { today: 'U P P A P A A A P', 'no range': 'U P P I P I I I P' },
    loadStudentConductEvidence: { 'the student, today': 'U P P A A A P A A', 'nothing asked': 'U P P I I I I I I' },
    getDisciplineSettings: { settings: 'U P P A P A A A P' },
    recordPrincipalReportSent: { 'one student': 'U P P A P A A A P', 'no students': 'U P P I P I I I P' },
    saveDisciplineSettings: { 'a principal': 'U P P A P A A A P', 'no principal': 'U P P A P A A A P' },
    submitDisciplineFormsNow: { 'the class today': 'U P P A P A P A P', 'a bad date': 'U P P I P I I I P' },
    resolveDisciplineFormState: { resubmit: 'U P P A P A P A P', 'an unknown action': 'U P P I P I I I P' },
    queueFamilyMessages: { today: 'U P P F P F P P P', 'no date': 'U P P I P I P P P' },
    resolveFamilyMessage: { 'cancel a missing message': 'U P P N P N N N P', 'an unknown action': 'U P P I P I I I P' },
    familyMessageOutbox: { status: 'U P P A P A A A P', 'an unknown action': 'U P P I P I I I P' },
    setFamilyMessagingMode: { off: 'U P P P P P P A P', 'a bad mode': 'U P P P P P P I P' },
  };
  for (const [name, inputs] of cases) {
    network.length = 0;
    // Any request to the district's form is compared too, side by side.
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual(tableOf(inputs, await proveIdentical(DISCIPLINE, name, inputs, disciplineDb, { extra: () => network.splice(0) })), expected[name], name);
  }
  // The dual write, as shipped (dualWriteDistrictSettings on; R2's switches stood in as off, as in every test here):
  // written to the district's own copy too, the same.
  const seedOf = (db) => Object.fromEntries(db.dump());
  const setMode = async () => (await stateAfter(DISCIPLINE, 'setFamilyMessagingMode', { data: { mode: 'off' }, auth: CALLERS['root administrator'], rawRequest: { headers: {} } }, seedOf(disciplineDb()))).seed;
  const shipped = await setMode();
  assert.equal(shipped['disciplineStatus/familyMessaging'].mode, 'off', 'the shared document is written');
  assert.deepEqual(shipped[`districts/${CURRENT}/status/familyMessaging`], shipped['disciplineStatus/familyMessaging'], 'and the district\'s own copy, the same');
  // With the dual write off (a release with it off is the undo): the same proof, and only the shared document.
  const restore = standInSwitches({ dualWriteDistrictSettings: false });
  try {
    const [name, inputs] = cases.find(([entry]) => entry === 'setFamilyMessagingMode');
    network.length = 0;
    assert.deepEqual(tableOf(inputs, await proveIdentical(DISCIPLINE, name, inputs, disciplineDb, { extra: () => network.splice(0) })), expected[name], `${name}, the dual write off`);
    const undone = await setMode();
    assert.equal(undone['disciplineStatus/familyMessaging'].mode, 'off', 'the shared document is written');
    assert.ok(!Object.keys(undone).some((docPath) => docPath.startsWith('districts/')), 'no district\'s copy');
  } finally {
    restore();
  }
});

test('Send now: a teacher sends for the students they teach now, an administrator for the class; the schedule for everyone', async () => {
  const asked = [];
  const spec = { ...DISCIPLINE, modules: undefined, load: { standIns: { './lib/disciplineFormBatch': (real) => ({ ...real, submitDisciplineForms: async ({ scope, force }) => { asked.push({ scope, force }); return { submitted: [], unknown: [], failed: [] }; } }) } } };
  const press = async (caller, data) => {
    asked.length = 0;
    const ran = await stateAfter(spec, 'submitDisciplineFormsNow', { data, auth: CALLERS[caller] }, Object.fromEntries(disciplineDb().dump()));
    assert.ok(ran.outcome.answered, JSON.stringify(ran.outcome.failed));
    return asked[0];
  };
  assert.deepEqual(await press('teacher', { classId: 'c1' }), { force: true, scope: { teacherEmail: TEACHER, taughtBy: TEACHER, classIds: ['c1'] } });
  assert.deepEqual(await press('teacher', {}), { force: true, scope: { teacherEmail: TEACHER, taughtBy: TEACHER } });
  assert.deepEqual(await press('root administrator', { classId: 'c1' }), { force: true, scope: { teacherEmail: TEACHER, classIds: ['c1'] } });
  assert.equal('taughtBy' in (await press('root administrator', {})).scope, false);
  asked.length = 0;
  await stateAfter(spec, 'submitDisciplineFormsOnSchedule', { scheduleTime: '2026-12-04T15:00:00.000Z' }, {});
  assert.deepEqual(asked, [{ scope: undefined, force: undefined }]);
});

test('disciplineFunctions: the scheduled form submission, wrapped, behaves exactly as before', async () => {
  const name = 'submitDisciplineFormsOnSchedule';
  const outcomes = [];
  for (const [label, setup] of [['a violation waiting', disciplineDb], ['nothing waiting', () => documentDb()], ['the database down', () => documentDb({}, { failing: true })]]) {
    network.length = 0;
    // eslint-disable-next-line no-await-in-loop
    const ran = await compareCase(DISCIPLINE, name, { scheduleTime: '2026-12-04T15:00:00.000Z' }, setup, { district: CURRENT, name, unknownDistrict: false }, `${name}, ${label}`, { extra: () => network.splice(0) });
    outcomes.push([label, ran.outcome.failed ? (ran.outcome.failed.theSharedFailure ? 'the database\'s own error' : ran.outcome.failed.message) : 'done', ran.extra.length, ran.logged.length]);
  }
  // The current district has no form configured, so nothing is sent over the network either way; the run's own summary is logged.
  assert.deepEqual(outcomes, [
    ['a violation waiting', 'done', 0, 1],
    ['nothing waiting', 'done', 0, 1],
    ['the database down', 'the database\'s own error', 0, 0],
  ]);
});

// EVERY WRITER DRIVEN TO A WRITE (the lead, 2026-12-10). The states are built
// by the platform's own functions; each writer is then proven, wrapped and as
// it was, from the state it needs.
test('disciplineFunctions: every writer that can write, driven to a write, wrapped, behaves exactly as before', async () => {
  let seed = {
    'classes/c1': { name: 'Period 1', period: '1', teacherOfRecord: TEACHER },
    'grades/u-ada': { classId: 'c1', firstName: 'Ada', lastName: 'Lovelace', sisStudentId: '1500101' },
    [`disciplineSettings/${TEACHER}`]: { teacherName: 'Mr. Hawkins' },
    'disciplineStatus/familyMessaging': { mode: 'live' },
  };
  const step = async (name, data) => {
    const ran = await stateAfter(DISCIPLINE, name, { data, auth: CALLERS.teacher }, seed);
    assert.ok(ran.outcome.answered, `${name} answered while building the state: ${JSON.stringify(ran.outcome.failed)}`);
    const added = Object.keys(ran.seed).filter((path) => !(path in seed));
    seed = ran.seed;
    return { answered: ran.outcome.answered, added };
  };
  const prove = async (name, data) => {
    const ran = await compareCase(DISCIPLINE, name, { data, auth: CALLERS.teacher, rawRequest: { headers: {} } }, () => documentDb(seed), callerRequest(name, CALLERS.teacher), `${name}, its success path`);
    assert.ok(ran.outcome.answered && ran.wrote, `${name} reaches a write: ${JSON.stringify(ran.outcome.failed ?? null)}`);
  };
  // The teacher taps a tardy (the platform records it); the day's message to the family is queued.
  await step('recordDisciplineIncident', { classId: 'c1', studentId: 'u-ada', tapId: 'tap-000001', type: 'tardy' });
  await prove('queueFamilyMessages', { classId: 'c1', dateKey: TODAY });
  const { added } = await step('queueFamilyMessages', { classId: 'c1', dateKey: TODAY });
  const messageId = added.find((path) => path.startsWith('familyMessages/')).split('/')[1];
  // The extension claims it (a lease), and the teacher can cancel it.
  await prove('familyMessageOutbox', { action: 'claim', runnerId: 'ext-runner-a' });
  await prove('resolveFamilyMessage', { action: 'cancel', messageId });
});

test('disciplineFunctions: which functions reached a write in this proof, and why the others do not write', () => {
  // Reads by design: their success path is an answer, which their tables show.
  // The form submission (now and on schedule) writes only when the district has
  // a discipline form to post to; the current district has none configured, so
  // it answers with nothing posted and nothing written.
  assert.deepEqual([...RAN].filter((name) => !WROTE.has(name)).sort(), [
    'getDisciplineSettings', 'listDisciplineIncidents', 'loadStudentConductEvidence', 'submitDisciplineFormsNow', 'submitDisciplineFormsOnSchedule',
  ]);
});

test('disciplineFunctions as shipped (R2 on), one district: every case above answers the same for every caller; outside a request the form is refused', async () => {
  // Every case above was also run wrapped with R2's switches as shipped, on the same database, and compared with
  // its wrapped run as before (wrappedFunctionsProof.mjs compareCase): nothing differs, for any caller.
  assert.deepEqual(Object.fromEntries(AS_SHIPPED_DIFFERENCES), {});
  // As shipped, the discipline form is read only inside a district's request (functions/lib/disciplineFormBatch.js):
  // the module as it was before the wrapper, run outside any request, is refused and writes nothing. Wrapped
  // (above), the same call is a request of the teacher's district, and answers.
  const outside = await runAsShipped(DISCIPLINE, 'recordDisciplineIncident', { data: { classId: 'c1', studentId: 'u-ada', tapId: 'tap-000001', type: 'tardy' }, auth: CALLERS.teacher, rawRequest: { headers: {} } }, { makeDb: disciplineDb }, { unwrapped: true });
  assert.equal(outside.outcome.failed?.message, 'The discipline form is read only inside a district\'s request (a callable, or one district\'s pass of a job). Nothing was sent.');
  assert.equal(outside.wrote, false);
  assert.deepEqual(outside.requests.filter(Boolean), [], 'outside any request');
  network.length = 0;
});

test('the same cases with the district\'s own settings read (the second settings release): each the same, and nobody is newly refused', () => {
  // compareCase holds each case to it (wrappedFunctionsProof.mjs sameWithTheDistrictsOwnSettings).
  assert.ok(OWN_SETTINGS_RUNS.same > 0);
  assert.ok(OWN_SETTINGS_RUNS.withCopies > 0, 'some of them over a database with copies in it');
  assert.deepEqual([...OWN_SETTINGS_RUNS.refused].sort(), []);
});
