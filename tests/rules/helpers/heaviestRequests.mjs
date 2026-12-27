// HOW MUCH WORK A REQUEST IS FOR THE RULES, in the Firestore emulator.
//
// The service evaluates at most 1,000 expressions for one request and refuses
// the request beyond that, as a plain "permission denied". A rule that grows
// can therefore refuse a record it was written to accept, and nothing says so
// (audit four, 2026-12-27: a student's reduced-work record, with the district
// switch on).
//
// How it is measured. No tool reports the count, so known extra work is added
// to every granting `allow`, evaluated only once its own condition is true. A
// request that is still accepted with 150 expressions of extra work evaluates
// at most 850 of its own. What one term of extra work costs is measured the
// same way, on a rule that does nothing else (termsAtTheLimit).
//
// What is measured (every switch that adds work turned on):
//   - every request of the isolation matrix that district A's people are
//     allowed, on every collection (runIsolationMatrix, ASKERS_A);
//   - HEAVY_REQUESTS: the fullest record the app itself can send where a rule
//     checks fields that are often absent. The matrix's records are small, so
//     they cannot show these. A rule that gains optional fields gets a case
//     here.
//
// The emulator only. Synthetic identities only.

import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { Timestamp, doc, getDoc, serverTimestamp, setDoc, setLogLevel, updateDoc } from 'firebase/firestore';

import { EVIDENCE_VARIANCE_CODES, buildServiceLogEntry, buildStaffEvidenceEvent, buildStudentEvidenceEvent } from '../../../functions/shared/supportEvidenceModel.mjs';
import { buildRevisionDocument, normalizeSupportRevisionInput } from '../../../functions/shared/supportProfileModel.mjs';
import { maskRules } from '../../../scripts/lib/rulesPermissions.mjs';
import { ASKERS, DISTRICT_A } from './districtIsolationMatrix.mjs';
import { emulatorAddress } from './districtIsolationRunner.mjs';

export const EXPRESSION_LIMIT = 1000;
/** District A's own people: the ones with requests the rules accept. */
export const ASKERS_A = ASKERS.filter(({ column }) => column === 'districtA');

const sum = (terms) => ['1 == 1', ...Array(Math.floor(terms / 100)).fill('spareHundred()'), ...Array(Math.floor((terms % 100) / 10)).fill('spareTen()'), ...Array(terms % 10).fill('1 == 1')].join(' && ');
const spareFunctions = (terms) => `
    function spareTen() { return ${Array(10).fill('1 == 1').join(' && ')}; }
    function spareHundred() { return ${Array(10).fill('spareTen()').join(' && ')}; }
    function spareWork() { return ${sum(terms)}; }
`;

/** The rules with `terms` of extra work in every `allow` that can grant something, done last. */
export const withSpareWork = (rulesText, terms) => {
  if (!terms) return rulesText;
  // Same length as the text: `masked` has comments and strings blanked, so a semicolon in it ends the statement.
  const { clean, masked } = maskRules(rulesText);
  let out = '';
  let from = 0;
  for (const match of masked.matchAll(/\ballow\s+[a-z, ]+:\s*if\s([^;]*);/g)) {
    if (match[1].trim() === 'false') continue;
    const end = match.index + match[0].length - 1;
    const start = end - match[1].length;
    out += `${rulesText.slice(from, start)}(${clean.slice(start, end)}) && spareWork()`;
    from = end;
  }
  const text = out + rulesText.slice(from);
  const opening = /match\s+\/databases\/\{database\}\/documents\s*\{/.exec(text);
  const at = opening.index + opening[0].length;
  return text.slice(0, at) + spareFunctions(terms) + text.slice(at);
};

const withEnv = async (projectId, rules, work) => {
  setLogLevel('silent');
  const { host, port } = emulatorAddress();
  const env = await initializeTestEnvironment({ projectId, firestore: { rules, host, port } });
  try { return await work(env); } finally { await env.cleanup(); }
};

/** The most terms of extra work a request may carry when its rule does nothing else: what 1,000 expressions are, in terms. */
export const termsAtTheLimit = async () => {
  const accepted = (terms) => withEnv('mathmaster-spare-work-calibration', withSpareWork(`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /nothing/{id} { allow get: if true; }
  }
}
`, terms), (env) => getDoc(doc(env.unauthenticatedContext().firestore(), 'nothing/here')).then(() => true, () => false));
  let low = 1;
  let high = EXPRESSION_LIMIT;
  while (high - low > 1) {
    const middle = Math.floor((low + high) / 2);
    if (await accepted(middle)) low = middle; else high = middle;
  }
  return low;
};

// ---------------------------------------------------------------------------
// The fullest records.
// ---------------------------------------------------------------------------

const T_A = 'teacher.a@example.test';
const SIX = ['six-1', 'six-2', 'six-3', 'six-4', 'six-5', 'six-6'];
const row = (profile) => ({ classId: 'class-a', classPeriod: 'Period 1', assignedTeacherEmail: T_A, status: 'active', gradesByAssignment: {}, profile, district: DISTRICT_A });
const versioned = (entitledIds, more = {}) => ({
  inclusionStatus: false, accommodations: [], modifications: [], translationLanguage: null, ...more,
  supportPlan: { schemaVersion: 1, windows: [{ revisionId: 'r1', revision: 1, status: 'active', effectiveStart: '2026-08-17', effectiveEnd: null }], entitledIds, updatedAt: '2026-09-01T12:00:00.000Z' },
});

/** Written with the rules off before the requests. Every switch that adds work to a request is on. */
export const HEAVY_WORLD = [
  ['platformFlags/districtTenancy', { enforced: true, sharedSettingsDistrict: DISTRICT_A }],
  ['platformFlags/assignmentOverrideStorage', { sharedRetired: true }],
  ['classes/class-a', { name: 'Algebra I', period: '1', teacherOfRecord: T_A, district: DISTRICT_A }],
  ['grades/S_REDUCED', row(versioned(['reduced-item-count-same-rigor', 'text-to-speech']))],
  ['grades/S_LANGUAGE', row(versioned(['translation', 'glossary-lookup'], { translationLanguage: 'es' }))],
  // A profile from before profiles were versioned: the language alone says so.
  ['grades/S_LANGUAGE_BEFORE', row({ inclusionStatus: false, accommodations: [], modifications: [], translationLanguage: 'es' })],
  // Entitled by the inclusion setting, the last thing the rule asks.
  ['grades/S_INCLUSION', row({ inclusionStatus: true, accommodations: [], modifications: [], translationLanguage: 'es' })],
  ...SIX.map((id) => [`classes/${id}`, { name: id, period: '1', teacherOfRecord: `${id}@example.test`, district: DISTRICT_A }]),
  ['assignments/six', { title: 'Six classes', assignedClassIds: SIX, questions: [], district: DISTRICT_A }],
];

const student = (studentId) => ({ uid: `uid-${studentId}`, claims: { role: 'student', studentId, district: DISTRICT_A } });
const teacher = (email = T_A) => ({ uid: `uid-${email}`, claims: { role: 'teacher', email, email_verified: true, district: DISTRICT_A } });
const studentRecord = (studentId, event) => () => ({
  ...buildStudentEvidenceEvent({
    studentId, classId: 'class-a', assignmentId: 'asg-a', activityRole: 'classwork', questionIndex: 2, profileRevisionId: 'r1', assignedTeacherEmail: T_A, durationSeconds: 60, ...event,
  }).payload,
  occurredAt: serverTimestamp(),
});
const staffRecord = (event) => () => ({
  ...buildStaffEvidenceEvent({
    studentId: 'S_REDUCED', classId: 'class-a', assignmentId: 'asg-a', activityRole: 'classwork', questionIndex: 2, supportId: 'inclusion-support', actorEmail: T_A,
    actorType: 'provider', providerRole: 'inclusion-teacher', eventType: 'provider-documented', profileRevisionId: 'r1', note: 'Re-read the task aloud.', durationSeconds: 60, ...event,
  }).payload,
  occurredAt: serverTimestamp(),
});
const serviceEntry = (more = {}) => () => ({
  ...buildServiceLogEntry({
    studentId: 'S_REDUCED', classId: 'class-a', dateKey: '2026-09-28', startTime: '10:05', endTime: '10:50', serviceType: 'inclusion-support',
    providerRole: 'inclusion-teacher', providerLabel: 'Inclusion teacher', topic: 'Linear equations', note: 'Worked in a small group.', createdByEmail: T_A,
  }).payload,
  createdAt: serverTimestamp(), ...more,
});
const revision = () => ({
  ...buildRevisionDocument({
    revision: normalizeSupportRevisionInput({
      effectiveStart: '2026-08-17', effectiveEnd: '2027-05-28', sourceLabel: 'IEP, annual review', sourceNote: 'teacher-only note',
      accommodations: [{ id: 'text-to-speech' }, { id: 'extra-time' }, { id: 'calculator' }], modifications: [{ id: 'reduce-complexity' }], translationLanguage: 'es',
      serviceExpectations: [{ serviceType: 'inclusion-support', minutesPerWeek: 100 }],
    }).revision,
    studentId: 'S_REDUCED', classId: 'class-a', revisionNumber: 2, supersedesRevisionId: 'r1', createdByEmail: T_A,
  }),
  createdAt: serverTimestamp(),
});
const REDUCED = {
  targetPercent: 50, originalCount: 40, assignedCount: 20, actualPercentTenths: 500, variance: [...EVIDENCE_VARIANCE_CODES],
  contentFingerprint: 'abcdef0123456789', algorithmVersion: 2, omittedIndices: Array.from({ length: 200 }, (_, index) => index + 100),
};
const LANGUAGE = { language: 'es', provider: 'curated', coverage: 'full', surface: 'rich-tool', toolType: 'graphing2', deliveryMode: 'on-demand' };
const SUPPORT_EVIDENCE = 'grades/supportEvidence';

/** [collection, what it is, who asks, the operation, the document, the data]. Every one is accepted. */
export const HEAVY_REQUESTS = [
  [SUPPORT_EVIDENCE, 'reduced work, provided, every reason for a difference', student('S_REDUCED'), 'create', 'grades/S_REDUCED/supportEvidence/provided', studentRecord('S_REDUCED', { supportId: 'reduced-item-count-same-rigor', eventType: 'provided', details: REDUCED })],
  [SUPPORT_EVIDENCE, 'reduced work, provided, rounded', student('S_REDUCED'), 'create', 'grades/S_REDUCED/supportEvidence/rounded', studentRecord('S_REDUCED', { supportId: 'reduced-item-count-same-rigor', eventType: 'provided', details: { ...REDUCED, variance: ['rounding'], omittedIndices: [1, 5, 9] } })],
  [SUPPORT_EVIDENCE, 'reduced work, not applicable, too few items', student('S_REDUCED'), 'create', 'grades/S_REDUCED/supportEvidence/too-few', studentRecord('S_REDUCED', { supportId: 'reduced-item-count-same-rigor', eventType: 'not-applicable', details: { ...REDUCED, variance: ['too-few-items'], omittedIndices: [], reason: 'too-few-items' } })],
  [SUPPORT_EVIDENCE, 'reduced work, not resolved', student('S_REDUCED'), 'create', 'grades/S_REDUCED/supportEvidence/unresolved', studentRecord('S_REDUCED', { supportId: 'reduced-item-count-same-rigor', eventType: 'unavailable', details: { reason: 'projection-not-resolved' } })],
  [SUPPORT_EVIDENCE, 'translation, a versioned profile', student('S_LANGUAGE'), 'create', 'grades/S_LANGUAGE/supportEvidence/translated', studentRecord('S_LANGUAGE', { supportId: 'translation', eventType: 'available', details: { ...LANGUAGE, reason: 'partial-resource', itemCount: 3 } })],
  [SUPPORT_EVIDENCE, 'translation, a profile from before versions', student('S_LANGUAGE_BEFORE'), 'create', 'grades/S_LANGUAGE_BEFORE/supportEvidence/translated', studentRecord('S_LANGUAGE_BEFORE', { supportId: 'translation', eventType: 'available', details: { ...LANGUAGE, reason: 'partial-resource', itemCount: 3 } })],
  [SUPPORT_EVIDENCE, 'larger text, by the inclusion setting', student('S_INCLUSION'), 'create', 'grades/S_INCLUSION/supportEvidence/larger', studentRecord('S_INCLUSION', { supportId: 'large-text', eventType: 'provided', details: { algorithmVersion: 2 } })],
  [SUPPORT_EVIDENCE, 'a provider\'s record, every field', teacher(), 'create', 'grades/S_REDUCED/supportEvidence/documented', staffRecord()],
  [SUPPORT_EVIDENCE, 'a correction of it', teacher(), 'create', 'grades/S_REDUCED/supportEvidence/corrected', staffRecord({ voidsEventId: 'documented', note: 'Entered in error' })],
  ['grades/supportServiceLog', 'a service entry, every field', teacher(), 'create', 'grades/S_REDUCED/supportServiceLog/entry', serviceEntry()],
  ['grades/supportServiceLog', 'a correction of it', teacher(), 'create', 'grades/S_REDUCED/supportServiceLog/corrected', serviceEntry({ minutes: 0, startMinute: null, endMinute: null, voidsEntryId: 'entry' })],
  ['grades/supportProfileRevisions', 'a new version of a profile, every field', teacher(), 'create', 'grades/S_REDUCED/supportProfileRevisions/r2', revision],
  ['assignments', 'a lesson of six classes, changed by the sixth\'s teacher', teacher('six-6@example.test'), 'update', 'assignments/six', () => ({ title: 'Six classes, renamed' })],
];

/** Send every heavy request under `rulesText`. Answers, per request, { path, what, accepted, error }. */
export const runHeavyRequests = ({ rulesText, projectId }) => withEnv(projectId, rulesText, async (env) => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    for (const [path, data] of HEAVY_WORLD) await setDoc(doc(context.firestore(), path), data);
  });
  const results = [];
  for (const [path, what, { uid, claims }, op, at, data] of HEAVY_REQUESTS) {
    const ref = doc(env.authenticatedContext(uid, claims).firestore(), at);
    const error = await (op === 'create' ? setDoc(ref, data()) : updateDoc(ref, data())).then(() => null, (refusal) => refusal);
    results.push({ path, what, accepted: !error, error: error?.message ?? null });
    // A refused record another request reads is put there, so one refusal is reported as one.
    if (error && op === 'create') {
      await env.withSecurityRulesDisabled((context) => setDoc(doc(context.firestore(), at), { ...data(), ...(path === SUPPORT_EVIDENCE ? { occurredAt: Timestamp.now() } : {}) }));
    }
  }
  return results;
});
