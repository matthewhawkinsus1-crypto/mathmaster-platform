// THE DEMO PEOPLE WRITER, WITHOUT A DATABASE (docs/plans/2026-12-17-demo-people-writer-design.md, section 4).
// The plan, the shapes and every guard that needs no project. The writing itself, and the guards that read the
// project, are in the emulator suite: tests/integration/demoPeopleWriter/.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';

import {
  BATCH_MAX_WRITES, DEMO_DISTRICT_ID, DEMO_LIMITS, DEMO_STUDENT_ID_RANGE, INPUT_KIND, SERVER_TIME,
  buildPlan, enforcementProblems, existenceProblems, normalizeEmail, planCounts, planProblems, readInput, receiptOf,
  recordProblems, switchProblems, unstampedFromReport, classShape, rosterShape, teacherShape, aliasShape, deploymentProblems,
} from '../../scripts/lib/demoPeopleWriter.mjs';
import { addingProblems } from '../../scripts/lib/demoPeopleAdding.mjs';
import { DEMO_FIRST_NAMES, DEMO_LAST_NAMES } from '../../scripts/lib/demoPeopleNames.mjs';
import { readDistrictProfileFile } from '../../scripts/lib/districtProfileFile.mjs';
import { districtRecordWrites, writeDistrictRecord } from '../../scripts/lib/districtRecordWriter.mjs';
import { ACCOUNTS_CODES, READINESS_REPORT_KIND, RECORD_CODES } from '../../scripts/lib/districtReadiness.mjs';
import { JOB_WALKED_COLLECTIONS } from '../../functions/shared/districtTenancy.mjs';
import { programDistrictIds, resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { membershipFieldsFor, normalizeClassInput } from '../../functions/shared/classModel.mjs';

// The three callables' own literals on main, copied from functions/accountsFunctions.js (setTeacherAccess, saveClass,
// createStudentAccount). The emulator suite (tests/integration/demoPeopleWriter/demoPeopleShapes.test.mjs) holds the
// writer's shapes against what those callables really write, so a callable that changes its fields fails there.
const teacherRecord = (email, { at, by }) => ({ email: String(email).toLowerCase(), active: true, accessLevel: 'teacher', updatedAt: at, updatedBy: by });
const classRecord = (input, { at, by }) => ({ ...normalizeClassInput(input), createdAt: at, createdBy: by, updatedAt: at, updatedBy: by });
const rosterRow = ({ studentId, firstName, lastName, klass }, { at, by, byEmail }) => {
  const membership = membershipFieldsFor(klass);
  return {
    firstName, lastName, displayName: `${firstName} ${lastName}`.trim(),
    sisStudentId: studentId, sisStudentIdVerifiedAt: at, sisStudentIdVerifiedBy: byEmail,
    classId: membership.classId, classJoinedAt: at, classPeriod: membership.classPeriod, status: 'active',
    assignedTeacherEmail: membership.assignedTeacherEmail,
    profile: {}, gradesByAssignment: {}, assignmentActivity: {}, dolGradesByAssignment: {}, classworkGradesByAssignment: {}, supportUsageByAssignment: {},
    createdAt: at, createdBy: by,
  };
};

const require = createRequire(import.meta.url);
const DOMAIN = 'demo.example.org';
const PROJECT = 'demo-people-test';
const FIRST_DISTRICT = programDistrictIds()[0];

const inputOf = (overrides = {}) => ({
  kind: INPUT_KIND,
  district: DEMO_DISTRICT_ID,
  teachers: [`one@${DOMAIN}`, `two@${DOMAIN}`],
  classes: [
    { name: 'Demo Algebra I', course: 'algebra1', courseLevel: 'standard', period: '1', teacher: `one@${DOMAIN}`, students: 3 },
    { name: 'Demo Algebra II', course: 'algebra2', courseLevel: 'standard', period: '2', teacher: `two@${DOMAIN}`, students: 2 },
  ],
  ...overrides,
});
const planOf = (overrides = {}, project = PROJECT) => {
  const read = readInput(JSON.stringify(inputOf(overrides)));
  assert.deepEqual(read.problems, []);
  return buildPlan({ input: read.input, project, operatorEmail: 'operator@example.org' });
};

/** The demo district's two documents, from a profile file, as write-district-record.mjs makes them. */
const demoRecord = ({ demo = true, domains = [DOMAIN], status = 'active' } = {}) => {
  const read = readDistrictProfileFile(JSON.stringify({
    id: DEMO_DISTRICT_ID, name: 'MathMaster Demo District', shortName: 'Demo District', state: 'Texas',
    identity: { allowedEmailDomains: domains }, demo: true,
  }));
  assert.deepEqual(read.problems, []);
  const [record, settings] = districtRecordWrites(read.profile, { demo: read.demo, status });
  // The writer refuses to make this id without demo: true, so a record without the mark (one edited by hand) is
  // made by taking it off.
  const { demo: _mark, ...unmarked } = record.data;
  return { id: DEMO_DISTRICT_ID, record: demo ? record.data : unmarked, settings: settings.data };
};

const READY_SWITCHES = Object.freeze({
  stampNewWrites: true, issueDistrictClaim: true, claimRequired: true, requestDistrictFromAccount: true, knownDistrictsFromRecords: true,
  refuseInactiveDistrict: true, readDistrictSettings: false, dualWriteDistrictSettings: true, scopeJobWalks: true,
});
const ZERO_UNSTAMPED = Object.freeze(Object.fromEntries(JOB_WALKED_COLLECTIONS.map((name) => [name, 0])));

const readinessReport = ({ checkedAt = new Date().toISOString(), line7 = 'ready', project = PROJECT, district = FIRST_DISTRICT } = {}) => ({
  kind: READINESS_REPORT_KIND, district, project, checkedAt, ready: true,
  record: { found: true, valid: true, status: 'active', active: true },
  accounts: { staff: { carryLabel: 3, lackLabel: 0, anotherDistrict: 0, noRecord: 0 }, students: { carryLabel: 0, lackLabel: 0, anotherDistrict: 0, noRecord: 0 } },
  lines: [
    { number: 1, topic: 'record', status: 'ready', why: 'the record exists, is valid and is active', code: RECORD_CODES.ACTIVE },
    ...JOB_WALKED_COLLECTIONS.map((name) => ({ number: 3, topic: `backfill ${name}`, status: 'ready', why: 'every record carries a district (counted now)' })),
    { number: 6, topic: 'accounts: staff', status: 'ready', why: '3 carry the district\'s label', code: ACCOUNTS_CODES.ALL_LABELLED },
    { number: 6, topic: 'accounts: students', status: 'noted', why: 'no accounts yet', code: ACCOUNTS_CODES.NO_ACCOUNTS },
    { number: 7, topic: 'rules flag', status: line7, why: 'platformFlags/districtTenancy.enforced is true, expected true' },
  ],
});

test('the invented names are the demo school\'s own lists, held in one place outside tests/ (W6)', async () => {
  const had = Object.hasOwn(globalThis, 'window');
  const previous = globalThis.window;
  globalThis.window = { location: { search: '' } };
  try {
    const { FIRST, LAST } = await import('../browser/teacherWorkflow/fixture.js');
    assert.deepEqual([...DEMO_FIRST_NAMES], FIRST);
    assert.deepEqual([...DEMO_LAST_NAMES], LAST);
  } finally {
    if (had) globalThis.window = previous;
    else delete globalThis.window;
  }
});

test('an email is put in the staff directory\'s form by the same rule as functions/lib/auth.js', () => {
  const authLib = require('../../functions/lib/auth.js');
  for (const value of [' One@Demo.Example.org ', 'two@demo.example.org', 'no-at-sign', 'a/b@x.org', '', `${'a'.repeat(320)}@x.org`]) {
    let expected;
    try {
      expected = authLib.normalizeEmail(value);
    } catch {
      expected = null;
    }
    assert.equal(normalizeEmail(value), expected, value);
  }
});

test('the three shapes are the callables\' own literals, field for field (W6; pinned against the callables in the emulator)', () => {
  const at = new Date('2026-12-17T12:00:00Z');
  assert.deepEqual(teacherShape('t@demo.example.org', { at, by: 'u1' }), teacherRecord('t@demo.example.org', { at, by: 'u1' }));
  const input = { name: 'Demo Algebra I', course: 'algebra1', courseLevel: 'standard', period: '1', teacherOfRecord: 't@demo.example.org' };
  assert.deepEqual(classShape(input, { at, by: 'u1' }), classRecord(input, { at, by: 'u1' }));
  const klass = { classId: 'c1', ...classShape(input, { at, by: 'u1' }) };
  assert.deepEqual(
    rosterShape({ studentId: '900000001', firstName: 'Avery', lastName: 'Adler', displayName: 'Avery Adler', klass }, { at, by: 'u1', byEmail: 'op@x.org' }),
    rosterRow({ studentId: '900000001', firstName: 'Avery', lastName: 'Adler', klass }, { at, by: 'u1', byEmail: 'op@x.org' }),
  );
  assert.deepEqual(aliasShape('900000001', { at }), { key: '900000001', studentId: '900000001', createdAt: at });
});

test('the plan: one batch per class, every document carrying the demo district, the same fingerprint every time', () => {
  const plan = planOf();
  assert.equal(plan.fingerprint, planOf().fingerprint);
  assert.notEqual(plan.fingerprint, planOf({}, 'demo-other-project').fingerprint, 'the project is in the fingerprint');
  assert.deepEqual(planCounts(plan), { teachers: 2, classes: 2, students: 5, aliases: 5, auditEntries: 10, batches: 3, documents: 31, settings: 7 });
  for (const doc of plan.batches.flatMap((batch) => batch.docs)) assert.equal(doc.kind === 'setting' ? doc.path.split('/')[1] : doc.data.district, DEMO_DISTRICT_ID, doc.path);
  assert.deepEqual(plan.studentIds, ['900000000', '900000001', '900000002', '900000003', '900000004']);
  const row = plan.batches[0].docs.find((doc) => doc.kind === 'student').data;
  assert.equal(row.createdBy, null, 'W6: no administrator uid');
  assert.equal(row.sisStudentIdVerifiedBy, 'operator@example.org');
  assert.equal(row.createdAt, SERVER_TIME);
  const audit = plan.batches[0].docs.find((doc) => doc.kind === 'audit').data;
  assert.equal(audit.details.tool, 'write-demo-people', 'W6: inside details');
  assert.equal(audit.details.plan, plan.fingerprint);
  assert.equal(Object.hasOwn(audit, 'tool'), false);
  assert.deepEqual(planProblems(plan), []);
});

test('no credential, PIN, class code or work is ever planned (decision 71)', () => {
  const plan = planOf();
  const collections = new Set(plan.batches.flatMap((batch) => batch.docs.map((doc) => doc.path.split('/')[0])));
  assert.deepEqual([...collections].sort(), ['adminAuditLog', 'classes', 'districts', 'grades', 'studentAliases', 'teacherDirectory']);
  assert.deepEqual(plan.batches.flatMap((batch) => batch.docs).filter(({ path }) => path.startsWith('districts/')).map(({ path }) => path.split('/').slice(0, 3).join('/')), Array(7).fill(`districts/${DEMO_DISTRICT_ID}/settings`), 'the district\'s own settings, and nothing else of its record');
  assert.doesNotMatch(JSON.stringify(plan), /passcode|pin|hash|salt/i);
});

test('the plan refuses any district but the demo, ids outside the block, and sizes over the caps (W1, W3, W7, guard 15)', () => {
  assert.match(planProblems(planOf({ district: FIRST_DISTRICT })).join(' '), /writes only to the demo district/);
  assert.match(planProblems(planOf({ firstStudentId: String(DEMO_STUDENT_ID_RANGE.last) })).join(' '), /outside the made-up block/);
  assert.match(planProblems(planOf({ firstStudentId: '123456789' })).join(' '), /outside the made-up block/);
  const big = planOf({ classes: [{ name: 'Big', course: 'algebra1', courseLevel: 'standard', period: '1', teacher: `one@${DOMAIN}`, students: DEMO_LIMITS.studentsPerClass + 1 }] });
  assert.match(planProblems(big).join(' '), /at most 100 a class/);
  const full = planOf({ classes: [{ name: 'Full', course: 'algebra1', courseLevel: 'standard', period: '1', teacher: `one@${DOMAIN}`, students: DEMO_LIMITS.studentsPerClass }] });
  assert.deepEqual(planProblems(full), []);
  assert.ok(full.batches[0].docs.length <= BATCH_MAX_WRITES, `${full.batches[0].docs.length} writes in the fullest class`);
  const many = planOf({ classes: Array.from({ length: 3 }, (_, index) => ({ name: `C${index}`, course: 'algebra1', courseLevel: 'standard', period: String(index + 1), teacher: `one@${DOMAIN}`, students: 80 })) });
  assert.match(planProblems(many).join(' '), /240 students: at most 200/);
});

test('a class\'s period is stored under the name every screen knows, and one with no bell is refused', () => {
  assert.equal(planOf().batches[0].docs.find((doc) => doc.kind === 'class').data.period, 'Period 1', 'typed as "1"');
  for (const period of ['9', 'Third', undefined]) {
    const read = readInput(JSON.stringify(inputOf({ classes: [{ name: 'X', course: 'algebra1', courseLevel: 'standard', period, teacher: `one@${DOMAIN}`, students: 1 }] })));
    assert.deepEqual(read.problems, ['classes[0].period must be a period of the day, 1 to 8.'], String(period));
  }
});

test('the input refuses what it does not know, a teacher not listed, and a typed id', () => {
  assert.match(readInput(JSON.stringify({ ...inputOf(), studentIds: ['1'] })).problems.join(' '), /Unknown field "studentIds"/);
  assert.match(readInput(JSON.stringify(inputOf({ classes: [{ name: 'X', course: 'algebra1', courseLevel: 'standard', period: '1', teacher: 'stranger@x.org', students: 1 }] }))).problems.join(' '), /must be one of the teachers listed/);
  assert.match(readInput(JSON.stringify(inputOf({ firstStudentId: 900000000 }))).problems.join(' '), /nine digits, as text/);
  assert.match(readInput('{').problems.join(' '), /not JSON/);
});

test('the record: only the demo district, marked demo: true, active, with its one domain, held by no one else (W1, guard 10)', () => {
  const plan = planOf();
  assert.deepEqual(recordProblems({ plan, records: [demoRecord()] }), []);
  assert.match(recordProblems({ plan, records: [] }).join(' '), /has no record/);
  assert.match(recordProblems({ plan, records: [demoRecord({ demo: false })] }).join(' '), /does not carry demo: true/);
  assert.match(recordProblems({ plan, records: [demoRecord({ status: 'setup' })] }).join(' '), /not "active"/);
  assert.match(recordProblems({ plan, records: [demoRecord({ domains: [DOMAIN, 'other.example.org'] })] }).join(' '), /exactly one/);
  assert.match(recordProblems({ plan, records: [demoRecord({ domains: [] })] }).join(' '), /names 0 email domains/);
  const sharer = { ...demoRecord(), id: 'district-b', record: { ...demoRecord().record, id: 'district-b' } };
  assert.match(recordProblems({ plan, records: [demoRecord(), sharer] }).join(' '), /also named by district-b/);
  const offDomain = planOf({ teachers: [`one@${DOMAIN}`, 'two@school.example.org'], classes: [{ name: 'X', course: 'algebra1', courseLevel: 'standard', period: '1', teacher: 'two@school.example.org', students: 1 }] });
  assert.match(recordProblems({ plan: offDomain, records: [demoRecord()] }).join(' '), /not on the demo domain/);
  const firstDistrictPlan = planOf({ district: FIRST_DISTRICT });
  assert.match(recordProblems({ plan: firstDistrictPlan, records: [demoRecord()] }).join(' '), /program's own list/);
});

test('the switches: claimRequired, and the jobs\' own rule for two districts (W2)', () => {
  const ready = { switches: READY_SWITCHES, browserCarriesDistrict: true, unstamped: ZERO_UNSTAMPED };
  assert.deepEqual(switchProblems(ready), []);
  assert.match(switchProblems({ ...ready, switches: { ...READY_SWITCHES, claimRequired: false } }).join(' '), /claimRequired is off/);
  assert.match(switchProblems({ ...ready, switches: { ...READY_SWITCHES, scopeJobWalks: false } }).join(' '), /every job's pass walks every district's records/);
  assert.match(switchProblems({ ...ready, switches: { ...READY_SWITCHES, knownDistrictsFromRecords: false } }).join(' '), /knownDistrictsFromRecords is off/);
  assert.match(switchProblems({ ...ready, browserCarriesDistrict: false }).join(' '), /BROWSER_CARRIES_DISTRICT is off/);
  assert.match(switchProblems({ ...ready, unstamped: { ...ZERO_UNSTAMPED, presence: 2 } }).join(' '), /presence \(2\)/);
  assert.match(switchProblems({ ...ready, unstamped: null }).join(' '), /no count of records without a district/);
  assert.match(switchProblems({ ...ready, withoutActiveRecord: [FIRST_DISTRICT] }).join(' '), /no active, valid record/);
  assert.deepEqual(unstampedFromReport(readinessReport()), ZERO_UNSTAMPED);
});

test('enforcement: the flag enforced, and a fresh first-district report with line 7 READY (guard 12, the F1 order)', () => {
  const flag = { exists: true, data: { enforced: true } };
  const base = { flag, report: readinessReport(), project: PROJECT, firstDistrict: FIRST_DISTRICT };
  assert.deepEqual(enforcementProblems(base), []);
  assert.match(enforcementProblems({ ...base, flag: { exists: false, data: null } }).join(' '), /is not enforced/);
  assert.match(enforcementProblems({ ...base, flag: { exists: true, data: { enforced: false } } }).join(' '), /is not enforced/);
  assert.match(enforcementProblems({ ...base, report: readinessReport({ checkedAt: new Date(Date.now() - 31 * 60 * 1000).toISOString() }) }).join(' '), /more than 30 minutes ago/);
  assert.match(enforcementProblems({ ...base, report: readinessReport({ line7: 'noted' }) }).join(' '), /line 7 is not READY/);
  assert.match(enforcementProblems({ ...base, report: readinessReport({ project: 'demo-elsewhere' }) }).join(' '), /for the project "demo-elsewhere"/);
  assert.match(enforcementProblems({ ...base, report: readinessReport({ district: DEMO_DISTRICT_ID }) }).join(' '), /not the first district/);
  assert.match(enforcementProblems({ ...base, report: { kind: 'something else' } }).join(' '), /not a readiness report/);
});

test('nothing overwritten, nobody moved, no id taken (guards 9 and 11)', () => {
  const plan = planOf();
  assert.deepEqual(existenceProblems({ plan, existing: new Map() }), []);
  const at = (kind) => new Map([[plan.batches[0].docs.find((doc) => doc.kind === kind).path, {}]]);
  assert.match(existenceProblems({ plan, existing: at('teacher') }).join(' '), /already have a staff record/);
  assert.match(existenceProblems({ plan, existing: at('class') }).join(' '), /class id\(s\) are taken/);
  assert.match(existenceProblems({ plan, existing: at('student') }).join(' '), /already on the roster/);
  assert.match(existenceProblems({ plan, existing: new Map([[`districts/${DEMO_DISTRICT_ID}/settings/classSchedule`, {}]]) }).join(' '), /1 of the demo district's own settings are already there/);
  assert.match(existenceProblems({ plan, existing: at('audit') }).join(' '), /this plan has run/);
  assert.match(existenceProblems({ plan, existing: new Map(), sisHolders: ['x'] }).join(' '), /district id \(sisStudentId\)/);
  assert.match(existenceProblems({ plan, existing: new Map(), accountHolders: ['grades/0900000001'] }).join(' '), /other leading zeros/);
});

test('the receipt names nobody: no email, no id, no name (guard 14)', () => {
  const plan = planOf();
  const receipt = JSON.stringify(receiptOf({ plan, journal: { committed: [0, 1], startedAt: 's', finishedAt: 'f' }, outcome: 'written', operator: 'O', tool: {} }));
  for (const email of plan.teachers) assert.equal(receipt.includes(email), false, email);
  assert.equal(receipt.includes('operator@example.org'), false);
  for (const id of plan.studentIds) assert.equal(receipt.includes(id), false, id);
  for (const name of [...DEMO_FIRST_NAMES, ...DEMO_LAST_NAMES]) assert.equal(receipt.includes(`"${name}`), false, name);
});

test('an id that only looks like the demo district\'s is not it: refused when marked, and it waits 30 days', () => {
  for (const id of ['mathmaster-demo2', 'mathmaster-demo-isd', 'my-mathmaster-demo', 'mathmasterdemo']) {
    const { profile } = readDistrictProfileFile(JSON.stringify({ id, name: 'Z', shortName: 'Z', state: 'Texas' }));
    assert.throws(() => districtRecordWrites(profile, { demo: true }), refused(/may be marked demo: true/), id);
    assert.equal(districtRecordWrites(profile)[0].data.retention.purgeAfterEndDays, 30, id);
  }
});

test('with no list passed, as every real caller does, the program\'s own list is consulted, and it does not hold the demo', () => {
  // The default cannot be seen from outside while the shipped list holds no demo, so it is pinned where it is written.
  assert.match(districtRecordWrites.toString(), /programIds = programDistrictIds\(\)/);
  assert.equal(programDistrictIds().includes('mathmaster-demo'), false);
});

test('the receipt\'s note names the way back that works on the demo district', () => {
  const { note } = receiptOf({ plan: planOf(), journal: { committed: [0, 1], startedAt: 's', finishedAt: 'f' }, outcome: 'written', operator: 'O', tool: {} });
  assert.match(note, /end mark, export and purge-district-data for the students, classes and staff records, then purge-district-accounts/);
  assert.doesNotMatch(note, /purge-students/);
});

test('a profile file marks a demo district only with demo: true, and every other record is unchanged by the mark', () => {
  const file = { id: 'district-z', name: 'Z', shortName: 'Z', state: 'Texas' };
  assert.match(readDistrictProfileFile(JSON.stringify({ ...file, demo: false })).problems.join(' '), /demo, when given, must be true/);
  const plain = readDistrictProfileFile(JSON.stringify(file));
  assert.equal(plain.demo, false);
  const [record] = districtRecordWrites(plain.profile, {});
  assert.equal(Object.hasOwn(record.data, 'demo'), false, 'a record that is not a demo has no demo field at all');
  // The mark is the demo district's alone (Q121): any other id that says demo: true is refused, not written without it.
  const marked = readDistrictProfileFile(JSON.stringify({ ...file, demo: true }));
  assert.throws(() => districtRecordWrites(marked.profile, { demo: marked.demo }), /Only the demo district "mathmaster-demo" may be marked demo: true, and "district-z" is not it\. Nothing was written\./);
  const own = readDistrictProfileFile(JSON.stringify({ ...file, id: DEMO_DISTRICT_ID, demo: true }));
  assert.equal(districtRecordWrites(own.profile, { demo: own.demo })[0].data.demo, true);
});

/* ---- the demo district's 0-day wait (Q121) ---- */

const profileNamed = (id, extra = {}) => readDistrictProfileFile(JSON.stringify({ id, name: 'Made Up', shortName: 'Made Up', state: 'Texas', ...extra }));
const refused = (message) => (error) => error.name === 'DistrictRecordRefused' && message.test(error.message) && error.message.endsWith('Nothing was written.');

test('the demo district, marked demo: true, is written with a 0-day wait; every other record keeps 30', () => {
  const demo = profileNamed(DEMO_DISTRICT_ID, { demo: true });
  assert.equal(districtRecordWrites(demo.profile, { demo: demo.demo })[0].data.retention.purgeAfterEndDays, 0);
  assert.equal(districtRecordWrites(profileNamed('example-isd').profile)[0].data.retention.purgeAfterEndDays, 30);
  assert.equal(districtRecordWrites(resolveDistrictProfile())[0].data.retention.purgeAfterEndDays, 30);
});

test('another district that says demo: true is refused', () => {
  const file = profileNamed('example-isd', { demo: true });
  assert.throws(() => districtRecordWrites(file.profile, { demo: file.demo }), refused(/Only the demo district "mathmaster-demo" may be marked demo: true, and "example-isd" is not it/));
});

test('the demo id without demo: true is refused', () => {
  assert.throws(() => districtRecordWrites(profileNamed(DEMO_DISTRICT_ID).profile), refused(/"mathmaster-demo" is the demo district: its profile must say demo: true/));
});

test('the demo id in the program\'s own list of real districts is refused, marked or not', () => {
  const programIds = [FIRST_DISTRICT, DEMO_DISTRICT_ID];
  const demo = profileNamed(DEMO_DISTRICT_ID, { demo: true });
  for (const options of [{ demo: true }, {}]) {
    assert.throws(() => districtRecordWrites(demo.profile, options, { programIds }), refused(/is in the program's own list of districts: a real district, never the demo/));
  }
});

test('0 days asked for any district but the demo is refused', () => {
  assert.throws(() => districtRecordWrites(profileNamed('example-isd').profile, { purgeAfterEndDays: 0 }), refused(/may wait 0 days before its records are deleted, and "example-isd" is not it/));
  assert.throws(() => districtRecordWrites(resolveDistrictProfile(), { purgeAfterEndDays: 0 }), refused(/may wait 0 days/));
});

test('the writer refuses before it reads or writes anything', async () => {
  const file = profileNamed('example-isd', { demo: true });
  const db = new Proxy({}, { get: () => { throw new Error('the database was touched'); } });
  await assert.rejects(writeDistrictRecord({ db, profile: file.profile, options: { demo: true }, execute: true }), refused(/may be marked demo: true/));
});

test('at --execute against a live project, the checkout must be exactly what the deployed functions run (guard 16)', async () => {
  const head = 'a'.repeat(40);
  const clean = { headSha: head, porcelain: '', hidden: [], differs: [], unexpectedIgnored: [], untracked: [] };
  let asked = 0;
  const answering = (result) => async () => {
    asked += 1;
    return { ok: true, json: async () => ({ result }) };
  };
  const base = { execute: true, backend: 'live', project: 'mathmaster-live', checkout: clean };
  assert.deepEqual(await deploymentProblems({ ...base, fetchImpl: answering({ gitSha: head, treeClean: true }) }), []);
  assert.match((await deploymentProblems({ ...base, fetchImpl: answering({ gitSha: 'b'.repeat(40), treeClean: true }) })).join(' '), /this checkout is commit a{40}.*guard 16/);
  assert.match((await deploymentProblems({ ...base, fetchImpl: answering({ gitSha: head, treeClean: false }) })).join(' '), /uncommitted changes/);
  assert.match((await deploymentProblems({ ...base, checkout: { ...clean, porcelain: ' M scripts/x.mjs\n' }, fetchImpl: answering({ gitSha: head, treeClean: true }) })).join(' '), /not committed/);
  assert.match((await deploymentProblems({ ...base, checkout: { ...clean, untracked: ['scripts/planted.mjs'] }, fetchImpl: answering({ gitSha: head, treeClean: true }) })).join(' '), /untracked/);
  asked = 0;
  assert.deepEqual(await deploymentProblems({ ...base, execute: false, fetchImpl: answering({}) }), [], 'a dry run asks nothing');
  assert.deepEqual(await deploymentProblems({ ...base, backend: 'emulator', fetchImpl: answering({}) }), [], 'the emulators have no deployment');
  assert.equal(asked, 0);
});

test('the command itself refuses and exits on guard 16 before it opens the database (the first audit\'s ask: the function is tested above, this holds its use)', () => {
  const source = fs.readFileSync(new URL('../../scripts/write-demo-people.mjs', import.meta.url), 'utf8');
  const call = source.indexOf('const deployment = await deploymentProblems({ execute, backend: decision.backend, project, checkout: execute && decision.backend === \'live\' ? readCheckout(');
  const open = source.indexOf('const { db } = openDatabase(project);');
  assert.ok(call > 0, 'the command asks deploymentProblems, with --execute, the backend and this checkout read only for a live --execute');
  assert.ok(open > call, 'and asks it before the database is opened');
  const between = source.slice(call, open);
  assert.match(between, /\nif \(deployment\.length\) \{\n[^}]*process\.exit\(1\);\n\}\n/, 'a refusal from it ends the run, before anything opens');
  const decided = source.indexOf('const decision = decideBackend({ project, services: [\'firestore\'] });');
  assert.ok(decided > 0 && decided < call, 'the backend is decided first, from the project typed');
});

/* ---- adding people later (--add) ---- */

const THERE = Object.freeze({
  lastClass: 2, lastStudent: 900000004, undone: 0, held: { teachers: 2, students: 5 },
  classes: [
    { classId: `${DEMO_DISTRICT_ID}-class-1`, name: 'Demo Algebra I', period: 'Period 1', status: 'active', teacherOfRecord: `one@${DOMAIN}`, students: 3 },
    { classId: `${DEMO_DISTRICT_ID}-class-2`, name: 'Demo Algebra II', period: 'Period 2', status: 'archived', teacherOfRecord: `two@${DOMAIN}`, students: 2 },
  ],
  teachers: { [`one@${DOMAIN}`]: { own: true, active: true, accessLevel: 'teacher' } },
});
const newClass = (overrides = {}) => ({ name: 'Demo Grade 8', course: 'grade8', courseLevel: 'standard', period: '3', teacher: `one@${DOMAIN}`, students: 2, ...overrides });
const addPlanOf = ({ teachers = [`one@${DOMAIN}`], classes = [newClass()], there = THERE } = {}) => {
  const read = readInput(JSON.stringify({ kind: INPUT_KIND, district: DEMO_DISTRICT_ID, teachers, classes }), { add: true });
  assert.deepEqual(read.problems, []);
  return buildPlan({ input: read.input, project: PROJECT, operatorEmail: 'operator@example.org', add: there });
};

test('--add numbers on from what is there, and plans nothing for a teacher or a class that is there', () => {
  const plan = addPlanOf({ teachers: [`one@${DOMAIN}`, `three@${DOMAIN}`], classes: [newClass(), { addTo: `${DEMO_DISTRICT_ID}-class-1`, students: 1 }, newClass({ teacher: `three@${DOMAIN}`, period: '4' })] });
  assert.deepEqual(planProblems(plan), []);
  assert.deepEqual(plan.batches.map(({ classId }) => classId), [3, 1, 4].map((number) => `${DEMO_DISTRICT_ID}-class-${number}`));
  assert.deepEqual(plan.studentIds, ['900000005', '900000006', '900000007', '900000008', '900000009']);
  assert.deepEqual(planCounts(plan), { teachers: 1, classes: 2, students: 5, aliases: 5, auditEntries: 8, batches: 3, documents: 21, settings: 0 });
  assert.deepEqual(plan.batches[1].docs.map(({ kind }) => kind), ['student', 'alias', 'audit'], 'a class that is there: its new student only');
  const joined = plan.batches[1].docs[0].data;
  assert.deepEqual([joined.classId, joined.classPeriod, joined.assignedTeacherEmail], [`${DEMO_DISTRICT_ID}-class-1`, 'Period 1', `one@${DOMAIN}`]);
  // The names go on too: the sixth student is not the first one's namesake.
  const names = (from) => from.batches.flatMap((batch) => batch.docs).filter(({ kind }) => kind === 'student').map(({ data }) => data.displayName);
  assert.equal(new Set([...names(planOf()), ...names(plan)]).size, 10);
  assert.notEqual(plan.fingerprint, addPlanOf({ there: { ...THERE, undone: 1 } }).fingerprint);
});

test('--add refuses what is not new, not there, stopped, another district\'s, or over the caps with those there counted', () => {
  const problemsOf = (options) => planProblems(addPlanOf(options)).join(' ');
  assert.match(problemsOf({ classes: [newClass({ name: ' demo algebra i ', period: '1' })] }), /is there already \("mathmaster-demo-class-1"\).*use addTo/);
  assert.match(problemsOf({ teachers: [], classes: [{ addTo: 'c-elsewhere', students: 1 }] }), /"c-elsewhere" is not a class of the demo district/);
  assert.match(problemsOf({ teachers: [], classes: [{ addTo: `${DEMO_DISTRICT_ID}-class-2`, students: 1 }] }), /"archived", not active/);
  assert.match(problemsOf({ teachers: [], classes: [{ addTo: `${DEMO_DISTRICT_ID}-class-1`, students: 98 }] }), /would have 101 students: at most 100 a class/);
  assert.match(problemsOf({ teachers: [], classes: [1, 1].map((students) => ({ addTo: `${DEMO_DISTRICT_ID}-class-1`, students })) }), /is there twice/);
  assert.match(problemsOf({ teachers: [`one@${DOMAIN}`, `idle@${DOMAIN}`] }), /teachers\[1\] has no new class/);
  const staff = (record) => ({ ...THERE, teachers: { [`one@${DOMAIN}`]: { own: true, active: true, accessLevel: 'teacher', ...record } } });
  assert.match(problemsOf({ there: staff({ own: false }) }), /not the demo district's/);
  assert.match(problemsOf({ there: staff({ active: false }) }), /not as an active teacher/);
  assert.match(problemsOf({ there: { ...THERE, classes: [] } }), /holds no class yet/);
  assert.match(problemsOf({ there: { ...THERE, held: { teachers: 2, students: 199 } } }), /201 students: at most 200, those there included/);
  assert.match(problemsOf({ there: { ...THERE, held: { teachers: 10, students: 5 }, teachers: {} } }), /11 teachers: at most 10/);
  assert.match(problemsOf({ there: { ...THERE, lastStudent: DEMO_STUDENT_ID_RANGE.last } }), /outside the made-up block/);
  assert.match(addingProblems({ input: { teachers: [], classes: [] }, facts: THERE, limits: DEMO_LIMITS }).join(' '), /names no class/);
});

test('addTo and --add belong together: the first run takes no addTo, --add takes no firstStudentId', () => {
  const adding = { kind: INPUT_KIND, district: DEMO_DISTRICT_ID, teachers: [], classes: [{ addTo: `${DEMO_DISTRICT_ID}-class-1`, students: 1 }] };
  assert.match(readInput(JSON.stringify(adding)).problems.join(' '), /unknown field "addTo"/);
  assert.match(readInput(JSON.stringify({ ...adding, firstStudentId: '900000100' }), { add: true }).problems.join(' '), /Unknown field "firstStudentId"/);
  assert.match(readInput(JSON.stringify({ ...adding, classes: [{ addTo: 'a/b', students: 0, name: 'x' }] }), { add: true }).problems.join(' '), /only addTo and students, not "name".*must be a class id.*whole number/);
});
