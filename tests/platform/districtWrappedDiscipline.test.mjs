// functions/disciplineFunctions.js UNDER THE REQUEST WRAPPER behaves exactly
// as before (functions/lib/districtRequest.js; the lead's standard: the module
// run wrapped and as it was, on the same inputs, for nine callers,
// tests/platform/helpers/wrappedFunctionsProof.mjs). Fourteen callables and
// the scheduled form submission. The district's Google Form is stood in for at
// the network: nothing leaves the test, and every request made to it is
// compared side by side.

import test from 'node:test';
import assert from 'node:assert/strict';

import { documentDb } from './helpers/wrappedFunctionsHarness.mjs';
import { CURRENT, TEACHER, compareCase, proveIdentical, tableOf } from './helpers/wrappedFunctionsProof.mjs';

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
  [`disciplineSettings/${TEACHER}`]: { teacherName: 'Mr. Hawkins', principalEmail: 'principal@desotoisd.org' },
  'disciplineStatus/familyMessaging': { mode: 'on' },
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
    ['saveDisciplineSettings', { 'a principal': { principalEmail: 'principal@desotoisd.org', teacherName: 'Mr. Hawkins' }, 'no principal': {} }],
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
