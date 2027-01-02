// THE READINESS REPORT'S LINES (scripts/lib/districtReadiness.mjs readinessLines / readinessReport / readinessText).
// The emulator suite, tests/integration/districtReadiness/, runs the real script against the emulators; this holds
// each line's judgement on facts made up here, one line at a time:
//
//   0. a profile file: ready when sound, its problems when not;
//   1. the record: none, not valid, not active, or ready;
//   2. other records: none (ready), each valid (ready, with its status) or not (its problems);
//   3. completeness: one line per collection, with the count's age; a report handed in that fails its own
//      checks is its own not-ready line;
//   4. the settings copy: not copied and differing documents named (field names only), else ready;
//   5. the switches: NOTED and said to be this checkout's; a switch named by --expect gets its own judged line;
//   6. accounts: staff and students apart, counts only; NOTED with none yet; accounts that belong and lack the
//      label, or have neither a label nor a record, are not ready only with --expect issueDistrictClaim=true, else NOTED;
//   7. the rules' flag: NOTED, or judged against --expect enforced=…;
//   --expect: only this checkout's switch names and `enforced`, only true or false, one value per name;
//   8. known to the server: the server's own decision for a sign-in labelled with the district;
//   9. the scheduled jobs: the switches' own readiness rule (jobWalksReadiness), from this checkout's switches,
//      the active districts' records and the completeness count of the collections the jobs walk;
//  11. the standing count: records with no or an unknown district past their job's period, NOT READY once
//      scoped walks are to go on;
//  10. records no pass walks: NOTED, never judged: each walked collection's records of an ended, suspended or
//      unknown district, or of an active one in another letter case (report only);
//  14. typed goal words: deletion: NOTED with the words off (saying the policy's state), READY with them on and
//      the time-to-live policy ACTIVE, NOT READY with them on and the policy anything else or not known;
//      the reader says "not known" in the emulator and when its read fails, and asks the database's field settings;
//  15. student goals: stamping: NOTED with goals off; READY with goals on and stamping on (this checkout's, or
//      --expect stampNewWrites=true); NOT READY with goals on and stamping off;
//  19. roster rows not naming their class's teacher: counted with the server's own comparison (rosterMembership
//      teachersOfStudent / teachersOfClass), this district's classes only (and those with no district yet), by
//      reason; READY at none, NOT READY once issueDistrictClaim or requestDistrictFromAccount is on or expected,
//      else NOTED; counts only;
//  20. one active district until the rules enforce: READY at one active record or none, or with the rules' flag
//      enforced; more than one with the flag off is NOT READY once issueDistrictClaim or requestDistrictFromAccount
//      is on or expected, else NOTED; counts only;
//   the report is ready only when no line is NOT READY; the text ends saying which.

import assert from 'node:assert/strict';
import test from 'node:test';

import { ACCOUNTS_CODES, EXPECTABLE_NAMES, READINESS, RECORD_CODES, goalWordsTtlFieldName, readExpectations, readGoalWordsTtl, readinessLines, readinessReport, readinessText, rowsNotNamingTheirClassTeacher, EXPECTED_WITHOUT_DISTRICT_CODE, assignmentsInNoClassCount, rootAdministratorRecordFacts, countStaffRecords, staffRecordState } from '../../scripts/lib/districtReadiness.mjs';
import { DISTRICT_TENANCY } from '../../functions/shared/districtTenancy.mjs';
import { CURRENT_DISTRICT_ID } from '../../functions/shared/districtProfileData.mjs';
import { COPY_STATUS } from '../../scripts/lib/districtSettingsCopy.mjs';
import { readinessReasons } from '../../scripts/lib/districtRulesFlag.mjs';

const counts = (overrides = {}) => ({ accounts: 0, wouldClaim: 0, alreadyThisDistrict: 0, anotherDistrict: 0, noRole: 0, noRecord: 0, noRecordDisabled: 0, recordNamesNone: 0, couldNotBeClaimed: 0, ...overrides });
const READY_FACTS = () => ({
  district: 'district-a',
  project: 'demo-x',
  checkedAt: '2026-12-11T08:00:00.000Z',
  profileProblems: null,
  record: { id: 'district-a', found: true, status: 'active', problems: [], signIn: { allowed: true, code: 'active', reason: '' } },
  others: [],
  completeness: { handedIn: false, problems: [], minutesOld: 0, report: { countedAt: '2026-12-11T08:00:00.000Z', collections: [{ collection: 'classJoinCodes', none: 0 }, { collection: 'classes', none: 0 }, { collection: 'grades', none: 0 }] } },
  settings: [{ name: 'classSchedule', to: 'districts/district-a/settings/classSchedule', status: COPY_STATUS.EQUAL, differingFields: [] }, { name: 'gradingPeriods', to: 'x', status: COPY_STATUS.NO_SOURCE, differingFields: [] }],
  switches: { tenancy: { stampNewWrites: false, claimRequired: false, refuseInactiveDistrict: false, dualWriteDistrictSettings: true }, outsideIds: { lookup: false }, schools: { records: false }, browser: { BROWSER_CARRIES_DISTRICT: true, OWN_SETTINGS: 'saveBoth' } },
  accounts: { staff: counts({ alreadyThisDistrict: 3 }), students: counts({ alreadyThisDistrict: 20 }) },
  rulesFlag: { exists: false },
  known: { known: true },
  unwalked: { collections: [{ collection: 'presence', records: 4, none: 0, unwalked: {} }], byWhy: {}, unwalked: 0 },
  gradesInNoClass: { grades: 20, inNoClass: 0 },
  goalWords: { ownWords: false, ttl: { state: null, reason: 'the Firestore emulator has no time-to-live policies' } },
  rowsNotNamingClassTeacher: { grades: 20, judged: 20, rows: 0, namesNoTeacher: 0, classHasNoTeacher: 0, teachersDiffer: 0 },
  assignmentsInNoClass: { assignments: 5, inNoClass: 0, noDistrict: 0 },
  rootAdministratorRecord: { found: true, district: 'district-a' },
  staffRecords: { accounts: 3, thisDistrict: 3, anotherDistrict: 0, noVerifiedEmail: 0, noRecord: 0, recordNoDistrict: 0, recordDisagrees: 0 },
});
const topic = (lines, name) => lines.find((entry) => entry.topic === name);
const notReady = (lines) => lines.filter((entry) => entry.status === READINESS.NOT_READY).map((entry) => entry.topic);

test('a district with everything in place: every line ready or noted, and the report ready', () => {
  const facts = READY_FACTS();
  const report = readinessReport(facts);
  assert.equal(report.ready, true);
  assert.deepEqual(notReady(report.lines), []);
  assert.deepEqual(report.lines.map((entry) => [entry.number, entry.topic, entry.status]), [
    [1, 'record', 'ready'], [2, 'other records', 'ready'], [3, 'backfill classJoinCodes', 'ready'], [3, 'backfill classes', 'ready'], [3, 'backfill grades', 'ready'],
    [4, 'settings copy', 'ready'], [5, 'switches (this checkout)', 'noted'], [6, 'accounts: staff', 'ready'], [6, 'accounts: students', 'ready'],
    [7, 'rules flag', 'noted'], [8, 'known to the server', 'ready'], [9, 'scheduled jobs', 'ready'], [10, 'records no pass walks', 'noted'], [11, 'records stamped in time', 'ready'],
    [12, 'grades in no class', 'ready'], [13, 'first links: classes and class codes', 'ready'],
    // Line 14 (the goal-setting build): typed goal words are off for every district as shipped, so it is noted.
    [14, 'typed goal words: deletion', 'noted'],
    // Line 15 (the goal-setting build, S1): student goals are off for every district, so it is noted.
    [15, 'student goals: stamping', 'noted'],
    [19, 'roster rows not naming their class\'s teacher', 'ready'],
    // Line 20 (audit four's F1): one active district, the flag absent: READY.
    [20, 'one active district until the rules enforce', 'ready'],
    // Line 21: claimRequired only with requestDistrictFromAccount (both on here): READY.
    [21, 'claimRequired only with requestDistrictFromAccount', 'ready'],
    // Line 22: no assignment in no class: READY.
    [22, 'assignments in no class (before knownDistrictsFromRecords)', 'ready'],
    // Line 23: the root administrator's staff record carries this district: READY.
    [23, 'the root administrator\'s staff record exists and carries this district', 'ready'],
    // Line 24: every account labelled a teacher has a staff record carrying this district: READY.
    [24, 'every staff account\'s own staff record carries this district', 'ready'],
    [25, 'the scoped walks\' indexes are built', READINESS.NOTED],
  ]);
  assert.match(readinessText(report), /READY: no line is not ready\.\n$/);
  assert.match(readinessText(report), /READS ONLY: nothing was written\./);
});

test('0. a profile file: ready when sound, every problem when not', () => {
  assert.equal(topic(readinessLines({ ...READY_FACTS(), profileProblems: [] }), 'profile file').status, 'ready');
  const line = topic(readinessLines({ ...READY_FACTS(), profileProblems: ['name is required, as text.', 'Unknown field "x".'] }), 'profile file');
  assert.deepEqual([line.status, line.why], ['not ready', 'the file has 2 problems: name is required, as text. Unknown field "x".']);
  assert.equal(topic(readinessLines(READY_FACTS()), 'profile file'), undefined, 'no line when the district was named by its id');
});

test('1. the record: none, not valid, not active', () => {
  const lines = (record) => topic(readinessLines({ ...READY_FACTS(), record }), 'record');
  assert.deepEqual(Object.values(lines({ found: false })).slice(2), ['not ready', 'no record for "district-a"', 'no-record']);
  assert.deepEqual(Object.values(lines({ found: true, status: 'active', problems: ['id must be lowercase.'], signIn: { allowed: false } })).slice(2), ['not ready', 'the record is not valid: id must be lowercase.', 'not-valid']);
  assert.deepEqual(Object.values(lines({ found: true, status: 'suspended', problems: [], signIn: { allowed: false, reason: 'The district is suspended.' } })).slice(2),
    ['not ready', 'the record says "suspended": The district is suspended.', 'not-active']);
  assert.equal(lines(READY_FACTS().record).code, 'active');
});

test('1 and 2. a feature a record does not store is information on the record\'s own line (read as off), never a line of its own or a failure', () => {
  const NOTE_ONE = 'features not stored, read as off: aiAssist. Rewrite the record to store it when convenient.';
  const NOTE_TWO = 'features not stored, read as off: aiAssist, lmsSync. Rewrite the record to store each when convenient.';
  const facts = { ...READY_FACTS(), record: { ...READY_FACTS().record, unstoredFeatures: ['aiAssist'] },
    others: [{ id: 'district-b', found: true, status: 'setup', problems: [], unstoredFeatures: ['aiAssist', 'lmsSync'] }, { id: 'district-c', found: true, status: 'active', problems: [], unstoredFeatures: [] }] };
  const report = readinessReport(facts);
  assert.equal(report.ready, true);
  // Line 1 is still one line, READY, with its code: the rules-flag tool reads exactly one line 1 with a code.
  assert.deepEqual(report.lines.filter((entry) => entry.number === 1),
    [{ number: 1, topic: 'record', status: 'ready', why: 'the record exists, is valid and is active', code: RECORD_CODES.ACTIVE, info: NOTE_ONE }]);
  assert.deepEqual(report.lines.filter((entry) => entry.number === 2).map((entry) => [entry.topic, entry.status, entry.info]),
    [['other record district-b', 'ready', NOTE_TWO], ['other record district-c', 'ready', undefined]], 'line 2: one line a record, the note on it; none for a record that stores every feature');
  const storedAll = { ...facts, record: { ...facts.record, unstoredFeatures: [] }, others: facts.others.map((other) => ({ ...other, unstoredFeatures: [] })) };
  assert.deepEqual(report.lines.map(({ info, ...rest }) => rest), readinessLines(storedAll), 'the same lines as a record that stores every feature, with only the note added to them');
  assert.ok(readinessText(report).includes(`READY     1. record: the record exists, is valid and is active (note: ${NOTE_ONE})`), 'the text shows the note');
  assert.ok(readinessText(report).includes(`(note: ${NOTE_TWO})`));
  // A record not active keeps its note too; no note without a record, or when none is unstored.
  const notActive = readinessLines({ ...facts, record: { ...facts.record, signIn: { allowed: false, reason: 'set up' }, status: 'setup' } }).find((entry) => entry.number === 1);
  assert.deepEqual([notActive.status, notActive.info], ['not ready', NOTE_ONE]);
  assert.equal(readinessLines(READY_FACTS()).find((entry) => entry.number === 1).info, undefined, 'no note when the facts name none');
  assert.equal(readinessLines({ ...READY_FACTS(), record: { found: false, unstoredFeatures: ['aiAssist'] } }).find((entry) => entry.number === 1).info, undefined, 'no note without a record');
});

test('2. other records: each valid, with its status, or its problems', () => {
  const lines = readinessLines({ ...READY_FACTS(), others: [
    { id: 'district-b', found: true, status: 'setup', problems: [] },
    { id: 'district-c', found: true, status: 'active', problems: ['status must be one of …'] },
    { id: 'district-d', found: false },
  ] });
  assert.equal(topic(lines, 'other records'), undefined);
  assert.deepEqual([topic(lines, 'other record district-b').status, topic(lines, 'other record district-b').why], ['ready', 'valid, "setup"']);
  assert.deepEqual([topic(lines, 'other record district-c').status, topic(lines, 'other record district-c').why], ['not ready', 'not valid: status must be one of …']);
  assert.equal(topic(lines, 'other record district-d').status, 'not ready');
});

test('3. completeness: per collection, with its age; a report that fails its own checks says so', () => {
  const fresh = READY_FACTS();
  fresh.completeness.report.collections.find((entry) => entry.collection === 'grades').none = 4;
  const lines = readinessLines(fresh);
  assert.deepEqual([topic(lines, 'backfill grades').status, topic(lines, 'backfill grades').why], ['not ready', '4 records without a district (counted now)']);
  assert.equal(topic(lines, 'backfill classes').status, 'ready');
  const handed = READY_FACTS();
  handed.completeness = { ...handed.completeness, handedIn: true, minutesOld: 1, problems: ['It counts the district "district-z", not "district-a".'] };
  const handedLines = readinessLines(handed);
  assert.deepEqual([topic(handedLines, 'completeness report').status, topic(handedLines, 'completeness report').why],
    ['not ready', 'the report handed in, counted 1 minute ago: It counts the district "district-z", not "district-a".']);
  assert.match(topic(handedLines, 'backfill classes').why, /\(the report handed in, counted 1 minute ago\)$/);
  handed.completeness.problems = [];
  assert.equal(topic(readinessLines(handed), 'completeness report'), undefined, 'no line for a report that passes its checks');
  // By kind: each is NOT READY, counts only.
  const grades = (kinds) => { const facts = READY_FACTS(); Object.assign(facts.completeness.report.collections.find((entry) => entry.collection === 'grades'), kinds); return topic(readinessLines(facts), 'backfill grades'); };
  assert.deepEqual([grades({ none: 3, emptyDistrict: 2, notText: 1, unknownDistrict: 4 }).status, grades({ none: 3, emptyDistrict: 2, notText: 1, unknownDistrict: 4 }).why],
    [READINESS.NOT_READY, '3 records without a district (2 with the field empty); 1 record whose district is no text; 4 records naming a district that has no record (counted now)']);
  for (const kinds of [{ notText: 1 }, { unknownDistrict: 1 }]) assert.equal(grades({ anotherDistrict: 1, ...kinds }).status, READINESS.NOT_READY);
  assert.deepEqual([grades({ inactiveDistrict: 1 }).status, grades({ inactiveDistrict: 1 }).why], [READINESS.NOT_READY, '1 record of a district whose record is not active (counted now)']);
});

test('13. first links: classes and class codes without a district are NOT READY once claimRequired is on or expected; otherwise noted', () => {
  const TOPIC = 'first links: classes and class codes';
  const facts = (noneOf, { claimRequired = false, expect = {} } = {}) => {
    const built = READY_FACTS();
    built.switches.tenancy.claimRequired = claimRequired;
    built.expect = expect;
    built.completeness.report.collections = Object.entries(noneOf).map(([collection, none]) => ({ collection, none }));
    return topic(readinessLines(built), TOPIC);
  };
  assert.deepEqual([facts({ classes: 0, classJoinCodes: 0 }).status, facts({ classes: 0, classJoinCodes: 0 }, { claimRequired: true }).status], ['ready', 'ready']);
  const WHY = 'classes: 2 records without a district; classJoinCodes: 1 record without a district. Under claimRequired a student\'s first Google link with a class code whose class (or, for a period-only code, the code itself) carries no district is refused';
  assert.deepEqual([facts({ classes: 2, classJoinCodes: 1 }).status, facts({ classes: 2, classJoinCodes: 1 }).why], ['noted', WHY]);
  assert.equal(facts({ classes: 2, classJoinCodes: 1 }, { claimRequired: true }).status, 'not ready', 'on in this checkout');
  assert.equal(facts({ classes: 2, classJoinCodes: 1 }, { expect: { claimRequired: true } }).status, 'not ready', 'expected on');
  assert.equal(facts({ classes: 0, classJoinCodes: 1 }, { expect: { claimRequired: true } }).status, 'not ready', 'the class codes alone');
  assert.equal(facts({ classes: 1, classJoinCodes: 0 }, { expect: { claimRequired: true } }).status, 'not ready', 'the classes alone');
  assert.equal(facts({ classes: 0, classJoinCodes: 0 }, { expect: { requestDistrictFromAccount: true } }).status, 'ready');
  const uncounted = facts({ classes: 0 }, { claimRequired: true });
  assert.deepEqual([uncounted.status, uncounted.why.split('.')[0]], ['not ready', 'classJoinCodes: not counted'], 'a collection not counted is not taken as complete');
  assert.equal(facts({ classes: 0 }).status, 'noted');
});

test('4. the settings copy: what is not copied, and what differs (field names only)', () => {
  const facts = READY_FACTS();
  facts.settings = [
    { name: 'classSchedule', status: COPY_STATUS.TO_COPY, differingFields: [] },
    { name: 'gradingPeriods', status: COPY_STATUS.DIFFERS, differingFields: ['periods', 'year'] },
    { name: 'courseProfiles', status: COPY_STATUS.EQUAL, differingFields: [] },
  ];
  const line = topic(readinessLines(facts), 'settings copy');
  assert.deepEqual([line.status, line.why], ['not ready', 'not copied: classSchedule; differs from its source: gradingPeriods (periods, year)']);
  // A copy that differs, with nothing left to copy, is still not ready.
  facts.settings[0].status = COPY_STATUS.EQUAL;
  const differsOnly = topic(readinessLines(facts), 'settings copy');
  assert.deepEqual([differsOnly.status, differsOnly.why], ['not ready', 'differs from its source: gradingPeriods (periods, year)']);
});

test('4. the settings copy is ready only while the server writes both copies (KG16): dual writes on, then the copy, then this line', () => {
  const facts = READY_FACTS();
  facts.switches.tenancy.dualWriteDistrictSettings = false;
  const STALE = 'every settings document the program copies is there and equal to its source, '
    + 'but dualWriteDistrictSettings is off: the next change is written to the shared document only, and the district\'s copy then differs. '
    + 'Release dualWriteDistrictSettings on first, then copy, then check';
  // Equal, dual writes off, and nothing reads the copies yet: noted (not ready, as the plan's check needs).
  const stale = topic(readinessLines(facts), 'settings copy');
  assert.deepEqual([stale.status, stale.why], ['noted', STALE]);
  // The copies are to be read (expected, or on in this checkout): not ready.
  for (const reading of [{ expect: { readDistrictSettings: true } }, { checkout: true }]) {
    const judged = READY_FACTS();
    judged.switches.tenancy.dualWriteDistrictSettings = false;
    if (reading.expect) judged.expect = reading.expect;
    else judged.switches.tenancy.readDistrictSettings = true;
    assert.deepEqual([topic(readinessLines(judged), 'settings copy').status, topic(readinessLines(judged), 'settings copy').why], ['not ready', STALE]);
    assert.equal(readinessReport(judged).ready, false);
  }
  // Expected on (the released code, named with --expect): judged by that; a checkout that differs shows on line 5.
  facts.district = CURRENT_DISTRICT_ID;
  facts.expect = { dualWriteDistrictSettings: true, readDistrictSettings: true };
  assert.equal(topic(readinessLines(facts), 'settings copy').status, 'ready');
  // Not copied yet, and dual writes off: both are said.
  delete facts.expect;
  facts.settings = [{ name: 'classSchedule', status: COPY_STATUS.TO_COPY, differingFields: [] }];
  const both = topic(readinessLines(facts), 'settings copy');
  assert.deepEqual([both.status, both.why], ['not ready', 'not copied: classSchedule; and dualWriteDistrictSettings is off: copy only once the server and the screens write both copies']);
});

test('4. the settings copy is not ready while the screens save the shared documents only', () => {
  const ONLY = 'every settings document the program copies is there and equal to its source, '
    + 'but OWN_SETTINGS is off in this checkout, so the screens save the shared documents only: the next change is written to the shared document only, and the district\'s copy then differs. '
    + 'Release OWN_SETTINGS \'saveBoth\' first, then copy, then check';
  const lineOf = (change) => {
    const facts = READY_FACTS();
    facts.switches.browser.OWN_SETTINGS = 'off';
    change(facts);
    const { status, why } = topic(readinessLines(facts), 'settings copy');
    return [status, why];
  };
  assert.deepEqual(lineOf(() => {}), ['noted', ONLY]);
  assert.deepEqual(lineOf((facts) => { delete facts.switches.browser; }), ['noted', ONLY], 'a checkout that does not say counts as off');
  assert.deepEqual(lineOf((facts) => { facts.expect = { readDistrictSettings: true }; }), ['not ready', ONLY]);
  assert.deepEqual(lineOf((facts) => { facts.settings[0].status = COPY_STATUS.TO_COPY; }),
    ['not ready', 'not copied: classSchedule; and OWN_SETTINGS is off in this checkout, so the screens save the shared documents only: copy only once the server and the screens write both copies']);
  // The screens already read the copies, and the server does not write them: not ready.
  assert.equal(lineOf((facts) => { facts.switches.browser.OWN_SETTINGS = 'readOwn'; facts.switches.tenancy.dualWriteDistrictSettings = false; })[0], 'not ready');
  for (const position of ['saveBoth', 'readOwn']) assert.equal(lineOf((facts) => { facts.switches.browser.OWN_SETTINGS = position; })[0], 'ready');
});

test('4. another district\'s settings are its own, compared with nothing once both the server and the screens read them', () => {
  const facts = READY_FACTS();
  facts.district = 'district-b';
  facts.settings = [{ name: 'classSchedule', status: COPY_STATUS.TO_COPY, differingFields: [] }, { name: 'gradingPeriods', status: COPY_STATUS.DIFFERS, differingFields: ['year'] }];
  assert.equal(topic(readinessLines(facts), 'settings copy').status, 'not ready', 'the server still reads the shared documents');
  facts.expect = { readDistrictSettings: true };
  const line = topic(readinessLines(facts), 'settings copy');
  assert.deepEqual([line.status, line.why], ['noted', 'this district keeps its own settings, and the shared documents are another district\'s: nothing to compare. Not set, so the built-in ones are used: classSchedule']);
  facts.settings[0].status = COPY_STATUS.EQUAL;
  assert.match(topic(readinessLines(facts), 'settings copy').why, /Every one is set$/);
});

test('5 and 7. without --expect, the switches and the rules flag are noted, not judged', () => {
  const facts = READY_FACTS();
  // claimRequired on only with requestDistrictFromAccount on (line 21).
  facts.switches.tenancy.claimRequired = true;
  facts.switches.tenancy.requestDistrictFromAccount = true;
  facts.rulesFlag = { exists: true, enforced: true };
  const lines = readinessLines(facts);
  const switches = topic(lines, 'switches (this checkout)');
  assert.equal(switches.status, 'noted');
  assert.equal(switches.why, 'DISTRICT_TENANCY: stampNewWrites off, claimRequired on, refuseInactiveDistrict off, dualWriteDistrictSettings on, requestDistrictFromAccount on. OUTSIDE_ID_SWITCHES: lookup off. SCHOOL_SWITCHES: records off. This is the code in this checkout, NOT what is deployed.');
  assert.deepEqual([topic(lines, 'rules flag').status, topic(lines, 'rules flag').why], ['noted', 'platformFlags/districtTenancy.enforced is true']);
  assert.equal(readinessReport(facts).ready, true, 'noted lines do not make a report not ready');
});

test('5 and 7. with --expect, each named switch and the rules flag are judged against it', () => {
  const facts = READY_FACTS();
  // claimRequired on only with requestDistrictFromAccount on (line 21).
  facts.switches.tenancy.claimRequired = true;
  facts.switches.tenancy.requestDistrictFromAccount = true;
  facts.expect = { stampNewWrites: true, claimRequired: true, refuseInactiveDistrict: false };
  let lines = readinessLines(facts);
  assert.equal(topic(lines, 'switches (this checkout)').status, 'noted', 'the summary stays noted');
  assert.deepEqual([topic(lines, 'switch stampNewWrites (this checkout)').status, topic(lines, 'switch stampNewWrites (this checkout)').why],
    ['not ready', 'off in this checkout\'s code, expected on. This is the code in this checkout, NOT what is deployed.']);
  assert.deepEqual([topic(lines, 'switch claimRequired (this checkout)').status, topic(lines, 'switch claimRequired (this checkout)').why],
    ['ready', 'on in this checkout\'s code, expected on. This is the code in this checkout, NOT what is deployed.']);
  assert.equal(topic(lines, 'switch refuseInactiveDistrict (this checkout)').status, 'ready', 'refuseInactiveDistrict, a tenancy switch since piece 5, is judged too');
  facts.expect.lookup = true;
  assert.deepEqual([topic(readinessLines(facts), 'switch lookup (this checkout)').status, topic(readinessLines(facts), 'switch lookup (this checkout)').why],
    ['not ready', 'off in this checkout\'s code, expected on. This is the code in this checkout, NOT what is deployed.'], 'the outside-ids lookup\'s switch is judged too');
  delete facts.expect.lookup;
  facts.expect.records = true;
  assert.deepEqual([topic(readinessLines(facts), 'switch records (this checkout)').status, topic(readinessLines(facts), 'switch records (this checkout)').why],
    ['not ready', 'off in this checkout\'s code, expected on. This is the code in this checkout, NOT what is deployed.'], 'the school records\' switch is judged too');
  delete facts.expect.records;
  assert.equal(topic(lines, 'rules flag').status, 'noted', 'no --expect enforced: noted');
  assert.equal(lines.filter((entry) => entry.topic.startsWith('switch ')).length, 3, 'one line per expected switch, none for the others');
  assert.deepEqual(notReady(lines), ['switch stampNewWrites (this checkout)']);

  facts.expect = { enforced: false };
  facts.rulesFlag = { exists: false };
  lines = readinessLines(facts);
  assert.deepEqual([topic(lines, 'rules flag').status, topic(lines, 'rules flag').why],
    ['ready', 'platformFlags/districtTenancy does not exist (the rules do not enforce districts), expected false']);
  assert.deepEqual(lines.filter((entry) => entry.topic.startsWith('switch ')), [], 'enforced is the rules flag, not a switch line');
  facts.rulesFlag = { exists: true, enforced: true };
  assert.deepEqual([topic(readinessLines(facts), 'rules flag').status, topic(readinessLines(facts), 'rules flag').why],
    ['not ready', 'platformFlags/districtTenancy.enforced is true, expected false']);
  facts.expect = { enforced: true };
  assert.equal(topic(readinessLines(facts), 'rules flag').status, 'ready');
  facts.rulesFlag = { exists: true, enforced: 'true' };
  assert.equal(topic(readinessLines(facts), 'rules flag').status, 'not ready', 'only the value true counts as enforced');
  facts.rulesFlag = { exists: false };
  assert.equal(topic(readinessLines(facts), 'rules flag').status, 'not ready', 'no flag is not enforced');
});

test('--expect: this checkout\'s switch names and enforced, true or false, one value each; anything else is a problem', () => {
  assert.deepEqual(EXPECTABLE_NAMES, [...Object.keys(DISTRICT_TENANCY), 'lookup', 'records', 'enforced']);
  assert.ok(EXPECTABLE_NAMES.includes('refuseInactiveDistrict'), 'still expectable, now as a tenancy switch');
  assert.deepEqual(readExpectations(['stampNewWrites=true', 'enforced=false', 'stampNewWrites=true']),
    { expect: { stampNewWrites: true, enforced: false }, problems: [] });
  assert.deepEqual(readExpectations([]), { expect: {}, problems: [] });
  const { expect, problems } = readExpectations(['madeUpSwitch=true', 'stampNewWrites=on', 'claimRequired', 'issueDistrictClaim=true', 'issueDistrictClaim=false']);
  assert.deepEqual(expect, { issueDistrictClaim: true });
  assert.equal(problems.length, 4);
  assert.match(problems[0], /^--expect madeUpSwitch=true: "madeUpSwitch" is not a switch or flag this checkout has/);
  assert.match(problems[1], /^--expect stampNewWrites=on: write it as name=true or name=false\.$/);
  assert.match(problems[2], /^--expect claimRequired: write it as name=true or name=false\.$/);
  assert.equal(problems[3], '--expect issueDistrictClaim is given both true and false.');
  assert.equal(readExpectations(['constructor=true']).problems.length, 1, 'a name off the list is refused, whatever it is');
});

test('6. accounts: no accounts yet is noted; accounts lacking the label are noted unless --expect issueDistrictClaim=true', () => {
  const facts = READY_FACTS();
  facts.accounts = { staff: counts(), students: counts({ anotherDistrict: 4, noRecord: 1, noRecordDisabled: 1 }) };
  let lines = readinessLines(facts);
  assert.deepEqual([topic(lines, 'accounts: staff').status, topic(lines, 'accounts: staff').why],
    ['noted', 'no accounts yet: 0 carry the district\'s label; 0 belong to it by their record and do not; 0 could not be told; 0 carry another district\'s; 0 have no record to read']);
  assert.equal(topic(lines, 'accounts: students').status, 'noted', 'another district\'s accounts are not this district\'s');
  facts.expect = { issueDistrictClaim: true };
  assert.equal(topic(readinessLines(facts), 'accounts: staff').status, 'noted', 'none yet stays noted with the expectation too');

  facts.expect = {};
  facts.accounts = { staff: counts({ wouldClaim: 1 }), students: counts({ couldNotBeClaimed: 1 }) };
  lines = readinessLines(facts);
  assert.deepEqual([topic(lines, 'accounts: staff').status, topic(lines, 'accounts: staff').why],
    ['noted', 'some lack the label, not judged without --expect issueDistrictClaim=true: 0 carry the district\'s label; 1 belong to it by their record and do not; 0 could not be told; 0 carry another district\'s; 0 have no record to read']);
  assert.equal(topic(lines, 'accounts: students').status, 'noted');
  facts.expect = { issueDistrictClaim: false };
  assert.equal(topic(readinessLines(facts), 'accounts: staff').status, 'noted', 'expected off: still noted');
});

test('6. accounts: staff and students apart, counts only; with --expect issueDistrictClaim=true, not ready while one belongs and lacks the label', () => {
  const facts = READY_FACTS();
  facts.expect = { issueDistrictClaim: true };
  facts.accounts = { staff: counts({ alreadyThisDistrict: 2, wouldClaim: 1 }), students: counts({ alreadyThisDistrict: 5, couldNotBeClaimed: 1, anotherDistrict: 2, noRecord: 3 }) };
  const lines = readinessLines(facts);
  assert.deepEqual([topic(lines, 'accounts: staff').status, topic(lines, 'accounts: staff').why],
    ['not ready', '2 carry the district\'s label; 1 belong to it by their record and do not; 0 could not be told; 0 carry another district\'s; 0 have no record to read']);
  assert.deepEqual([topic(lines, 'accounts: students').status, topic(lines, 'accounts: students').why],
    ['not ready', '5 carry the district\'s label; 0 belong to it by their record and do not; 1 could not be told; 2 carry another district\'s; 3 have no record to read. Nothing can label an account with no record: put its record back, or disable or delete the account']);
  facts.accounts.students = counts({ alreadyThisDistrict: 5, anotherDistrict: 2 });
  assert.equal(topic(readinessLines(facts), 'accounts: students').status, 'ready', 'another district\'s accounts do not make it not ready');
});

test('6. accounts: one with neither the label nor a record is NOT READY with --expect issueDistrictClaim=true, staff and students apart; a disabled one is said and not judged', () => {
  for (const [kind, other] of [['staff', 'students'], ['students', 'staff']]) {
    const judged = (overrides, expect = { issueDistrictClaim: true }) => {
      const facts = { ...READY_FACTS(), expect };
      facts.accounts = { ...facts.accounts, [kind]: counts(overrides) };
      const lines = readinessLines(facts);
      assert.equal(topic(lines, `accounts: ${other}`).status, 'ready', 'the other kind is judged by its own');
      const { status, code, why } = topic(lines, `accounts: ${kind}`);
      return { status, code, why };
    };
    // The rehearsal's case: everybody else labelled, one with no record.
    const found = judged({ alreadyThisDistrict: 2, noRecord: 1 });
    assert.deepEqual([found.status, found.code], ['not ready', 'no-record'], kind);
    assert.match(found.why, /; 1 have no record to read\. Nothing can label an account with no record: put its record back, or disable or delete the account$/);
    assert.deepEqual([judged({ noRecord: 1 }).status, judged({ noRecord: 1 }).code], ['not ready', 'no-record'], 'the only account there is');
    assert.deepEqual([judged({ alreadyThisDistrict: 2, noRecord: 1 }, {}).status, judged({ alreadyThisDistrict: 2, noRecord: 1 }, {}).code], ['noted', 'not-judged'], 'not judged without the expectation');
    const disabled = judged({ alreadyThisDistrict: 2, noRecord: 2, noRecordDisabled: 2 });
    assert.deepEqual([disabled.status, disabled.code], ['ready', 'all-labelled']);
    assert.match(disabled.why, /; 2 have no record to read \(2 of them disabled, not judged\)$/);
    assert.equal(judged({ alreadyThisDistrict: 2, noRecord: 2, noRecordDisabled: 1 }).status, 'not ready', 'one of two is not disabled');
    const none = judged({ wouldClaim: 3, recordNamesNone: 2, noRecord: 1 });
    assert.deepEqual([none.status, none.code], ['not ready', 'lack-label']);
    assert.match(none.why, /; 3 belong to it by their record and do not \(2 by a record naming no district\); .*1 have no record to read/);
  }
});

test('the report is not ready when any line is not, and the text says how many', () => {
  const facts = READY_FACTS();
  facts.record = { found: false };
  facts.settings[0].status = COPY_STATUS.TO_COPY;
  const report = readinessReport(facts);
  assert.equal(report.ready, false);
  assert.deepEqual(notReady(report.lines), ['record', 'settings copy']);
  const text = readinessText(report);
  assert.match(text, /^NOT READY 1\. record: no record for "district-a"$/m);
  assert.match(text, /NOT READY: 2 lines not ready\.\n$/);
  assert.match(text, /^NOTED {5}5\. switches \(this checkout\): /m);
});

test('8. known to the server: ready when the server accepts a sign-in labelled with it, else why not', () => {
  const facts = READY_FACTS();
  facts.known = { known: false, reason: 'This account is not assigned to a district.' };
  const line = topic(readinessLines(facts), 'known to the server');
  assert.equal(line.status, 'not ready');
  assert.equal(line.why, 'a sign-in labelled with this district is refused by the server (this checkout\'s code: This account is not assigned to a district.); '
    + 'the server knows a district only from the program\'s own list until it learns districts from records (knownDistrictsFromRecords)');
  assert.equal(readinessReport(facts).ready, false);
});

test('9. the scheduled jobs: the switches\' readiness rule, judged on the active districts and the walked collections\' counts', () => {
  const facts = READY_FACTS();
  assert.equal(topic(readinessLines(facts), 'scheduled jobs').why, 'the switches\' rule for the scheduled jobs holds (1 active district)');
  // Stamping with a second active district, the walks unscoped.
  facts.switches.tenancy = { ...facts.switches.tenancy, stampNewWrites: true };
  facts.others = [{ id: 'district-b', found: true, status: 'active', problems: [] }, { id: 'district-c', found: true, status: 'ended', problems: [] }];
  const unscoped = topic(readinessLines(facts), 'scheduled jobs');
  assert.equal(unscoped.status, READINESS.NOT_READY);
  assert.equal(unscoped.why, 'Stamping is on with 2 active districts, and scopeJobWalks is off: every job\'s pass walks every district\'s records. '
    + '2 districts are active, and knownDistrictsFromRecords is off: every scheduled job runs for the current district only, and no other district\'s pass is run.');
  assert.equal(readinessReport(facts).ready, false);
  // The districts listed from their records, and the program's own district with no record: every job's run fails.
  facts.switches.tenancy = { ...facts.switches.tenancy, knownDistrictsFromRecords: true };
  const walks = 'Stamping is on with 2 active districts, and scopeJobWalks is off: every job\'s pass walks every district\'s records.';
  const ownMissing = `knownDistrictsFromRecords is on, and ${CURRENT_DISTRICT_ID}, of the program's own list, has no active, valid record: every scheduled job's run fails, and no district's pass is run.`;
  assert.equal(topic(readinessLines(facts), 'scheduled jobs').why, `${walks} ${ownMissing}`, 'no record');
  const others = facts.others;
  facts.others = [...others, { id: CURRENT_DISTRICT_ID, found: true, status: 'suspended', problems: [] }];
  assert.equal(topic(readinessLines(facts), 'scheduled jobs').why, `${walks} ${ownMissing}`, 'suspended');
  facts.others = [...others, { id: CURRENT_DISTRICT_ID, found: true, status: 'active', problems: ['status is missing'] }];
  assert.equal(topic(readinessLines(facts), 'scheduled jobs').why, `${walks.replace('2 active', '3 active')} ${ownMissing}`, 'marked active but malformed (counted active, never listed)');
  facts.others = [...others, { id: CURRENT_DISTRICT_ID, found: true, status: 'active', problems: [] }];
  // With its record active and valid, only the walks are named.
  assert.equal(topic(readinessLines(facts), 'scheduled jobs').why, `Stamping is on with 3 active districts, and scopeJobWalks is off: every job's pass walks every district's records.`);
  facts.others = others;
  // Scoped without the request's district from the account: named; the counts come from the completeness report.
  facts.switches.tenancy = { ...facts.switches.tenancy, scopeJobWalks: true };
  facts.completeness.report.collections = [...facts.completeness.report.collections, { collection: 'presence', none: 2 }];
  const scoped = topic(readinessLines(facts), 'scheduled jobs');
  assert.equal(scoped.status, READINESS.NOT_READY);
  assert.match(scoped.why, /requestDistrictFromAccount is off/);
  assert.match(scoped.why, /presence \(2\)/, 'a walked collection with records without a district');
  assert.match(scoped.why, /have no count of records without a district: classroomLinks, /, 'a walked collection the report does not count');
});

test('10. records no pass walks: noted with what holds them, never judged', () => {
  const facts = READY_FACTS();
  assert.equal(topic(readinessLines(facts), 'records no pass walks').why, 'every record in the collections the scheduled jobs walk carries an active district, exactly, or none');
  facts.unwalked = {
    unwalked: 5,
    collections: [
      { collection: 'presence', records: 9, none: 1, unwalked: { 'district-d': { why: 'ended', records: 2, spellings: ['district-d'] }, 'district-a': { why: 'letter case', records: 1, spellings: ['District-A'] } } },
      { collection: 'examSessions', records: 3, none: 0, unwalked: { 'gone-district': { why: 'unknown', records: 2, spellings: ['gone-district', 'GONE-district'] } } },
      { collection: 'classroomLinks', records: 1, none: 0, unwalked: {} },
    ],
  };
  const line = topic(readinessLines(facts), 'records no pass walks');
  assert.equal(line.status, READINESS.NOTED);
  assert.equal(line.why, '5 records carry a district no scheduled job\'s pass runs for (report only; nothing is changed): '
    + 'presence: 1 of "district-a" (letter case; written "District-A"), 2 of "district-d" (ended); '
    + 'examSessions: 2 of "gone-district" (unknown; written "gone-district", "GONE-district")');
  assert.equal(readinessReport(facts).ready, true, 'reported, not judged');
});

test('10. records of no active district: unknown or mis-cased judged NOT READY once stamping, scoped walks or the rules\' flag is to go on (expected, or on in this checkout); ended and suspended stay noted', () => {
  const unwalked = {
    unwalked: 4,
    collections: [{ collection: 'grades', records: 9, none: 0, unwalked: {
      'district-d': { why: 'ended', records: 2, spellings: ['district-d'] },
      'district-a': { why: 'letter case', records: 1, spellings: ['District-A'] },
      gone: { why: 'unknown', records: 1, spellings: ['gone'] },
    } }],
  };
  const judged = (setup) => {
    const facts = READY_FACTS();
    facts.unwalked = unwalked;
    setup(facts);
    return topic(readinessLines(facts), 'records no pass walks');
  };
  assert.equal(judged(() => {}).status, READINESS.NOTED, 'nothing about to go on: reported only');
  for (const [label, setup] of [
    ['--expect stampNewWrites=true', (facts) => { facts.expect = { stampNewWrites: true }; }],
    ['--expect scopeJobWalks=true', (facts) => { facts.expect = { scopeJobWalks: true }; }],
    ['--expect enforced=true', (facts) => { facts.expect = { enforced: true }; }],
    ['stamping on in this checkout', (facts) => { facts.switches.tenancy = { ...facts.switches.tenancy, stampNewWrites: true }; }],
  ]) {
    const line = judged(setup);
    assert.equal(line.status, READINESS.NOT_READY, label);
    assert.match(line.why, /^2 records carry a district that is no known active district \(unknown or in other letters\), which no trigger or pass may act on: /, label);
  }
  // Only ended and suspended: noted whatever is to go on.
  const onlyEnded = { unwalked: 2, collections: [{ collection: 'grades', records: 2, none: 0, unwalked: { 'district-d': { why: 'ended', records: 2, spellings: ['district-d'] } } }] };
  const facts = READY_FACTS();
  facts.unwalked = onlyEnded;
  facts.expect = { stampNewWrites: true };
  assert.equal(topic(readinessLines(facts), 'records no pass walks').status, READINESS.NOTED);
});

test('3. records with no district on grades and assignments are NOT READY (line 3): so a second district\'s record is never made active over them', () => {
  const facts = READY_FACTS();
  facts.others = [{ id: 'district-b', found: true, status: 'active', problems: [] }];
  facts.completeness.report.collections = [{ collection: 'grades', none: 3 }, { collection: 'assignments', none: 1 }];
  const lines = readinessLines(facts);
  assert.equal(topic(lines, 'backfill grades').status, READINESS.NOT_READY);
  assert.equal(topic(lines, 'backfill assignments').status, READINESS.NOT_READY);
  assert.equal(readinessReport(facts).ready, false);
});

test('11. the standing count: records with no district, or an unknown one, older than their job\'s period are NOT READY once scoped walks are on or expected; otherwise noted', () => {
  const standing = (overdue, setup = () => {}) => {
    const facts = READY_FACTS();
    facts.unwalked = { ...facts.unwalked, overdue, collections: [{ collection: 'presence', records: 4, none: overdue, unwalked: {}, overdue }] };
    setup(facts);
    return topic(readinessLines(facts), 'records stamped in time');
  };
  assert.deepEqual([standing(0).status, standing(0).why], [READINESS.READY, 'no record in a walked collection has gone without a known district past its job\'s period']);
  assert.equal(standing(3).status, READINESS.NOTED, 'scoped walks not to go on: reported');
  for (const setup of [(facts) => { facts.expect = { scopeJobWalks: true }; }, (facts) => { facts.switches.tenancy = { ...facts.switches.tenancy, scopeJobWalks: true }; }]) {
    const line = standing(3, setup);
    assert.equal(line.status, READINESS.NOT_READY);
    assert.equal(line.why, '3 records in walked collections have no known district past their job\'s period, so a scoped pass has missed them: presence (3)');
  }
});

test('12. grades in no class: counted; NOTED while one district is known, and NOT READY with an R2 switch on or expected once a second is known or being made, or when one names another district; knownDistrictsFromRecords on or expected does not make a second', () => {
  const classless = (inNoClass, setup = () => {}) => {
    const facts = READY_FACTS();
    facts.gradesInNoClass = { grades: 20, inNoClass };
    setup(facts);
    return topic(readinessLines(facts), 'grades in no class');
  };
  assert.deepEqual([classless(0).status, classless(0).why], [READINESS.READY, 'every student record is in a class, so the grade triggers can decide its district']);
  assert.equal(classless(2).status, READINESS.NOTED, 'the switch not to go on: reported');
  const UNTIL = 'Only one district is known, so they are taken as in it; as soon as a second is known they are refused, so none may be left before it is made';
  const REFUSED = 'while issueDistrictClaim or requestDistrictFromAccount is on, such a student cannot sign in and the grade triggers (syncGradeToClassroom, syncSectionGradeToClassroom) do not run for them. Put each in a class';
  assert.equal(classless(2).why, `2 student records are in no class. ${UNTIL}`);
  const on = (facts) => { facts.switches.tenancy = { ...facts.switches.tenancy, issueDistrictClaim: true, requestDistrictFromAccount: true }; };
  assert.equal(classless(2, on).status, READINESS.NOTED, 'R2 on, one district: they sign in');
  const other = (status) => (facts) => { facts.others = [{ id: 'district-b', found: true, status, problems: [] }]; };
  for (const status of ['suspended', 'ended']) assert.equal(classless(2, (facts) => { on(facts); other(status)(facts); }).status, READINESS.NOTED, status);
  const recordsExpected = (facts) => { facts.expect = { ...facts.expect, knownDistrictsFromRecords: true }; };
  const recordsOn = (facts) => { facts.switches.tenancy = { ...facts.switches.tenancy, knownDistrictsFromRecords: true }; };
  // knownDistrictsFromRecords on or expected, one district known: still served, so noted (release R7).
  for (const records of [recordsExpected, recordsOn]) {
    assert.equal(classless(2, records).status, READINESS.NOTED, 'neither switch to go on: reported');
    const line = classless(2, (facts) => { on(facts); records(facts); });
    assert.deepEqual([line.status, line.why], [READINESS.NOTED, `2 student records are in no class. ${UNTIL}`]);
  }
  const secondWith = (records) => (facts) => { records(facts); other('active')(facts); };
  for (const second of [other('active'), other('setup'), secondWith(recordsExpected), secondWith(recordsOn)]) {
    assert.equal(classless(2, second).status, READINESS.NOTED, 'neither switch to go on: reported');
    const line = classless(2, (facts) => { on(facts); second(facts); });
    assert.deepEqual([line.status, line.why], [READINESS.NOT_READY, `2 student records are in no class, and a second district is known or being made: ${REFUSED}`]);
  }
  assert.equal(classless(3, (facts) => { on(facts); facts.gradesInNoClass.inDeletedClass = 1; }).why, `3 student records are in no class, counting 1 whose class no longer exists. ${UNTIL}`);
  const naming = classless(2, (facts) => { on(facts); facts.gradesInNoClass.namesAnother = 1; });
  assert.deepEqual([naming.status, naming.why], [READINESS.NOT_READY, `2 student records are in no class, 1 of them naming another district: ${REFUSED}, or correct the district`]);
  for (const setup of [(facts) => { facts.expect = { requestDistrictFromAccount: true }; }, (facts) => { facts.switches.tenancy = { ...facts.switches.tenancy, requestDistrictFromAccount: true }; }]) {
    const facts = READY_FACTS();
    other('setup')(facts);
    facts.gradesInNoClass = { grades: 20, inNoClass: 1 };
    setup(facts);
    assert.equal(readinessReport(facts).ready, false);
  }
  // Not counted (facts from an older report): never ready, and judged like a count above none.
  const uncounted = READY_FACTS();
  delete uncounted.gradesInNoClass;
  const line = topic(readinessLines(uncounted), 'grades in no class');
  assert.deepEqual([line.status, line.why], [READINESS.NOTED, 'not counted']);
  uncounted.expect = { requestDistrictFromAccount: true };
  assert.equal(topic(readinessLines(uncounted), 'grades in no class').status, READINESS.NOT_READY);
});

test('19. roster rows not naming their class\'s teacher: the server\'s own comparison, this district\'s classes only, by reason; NOT READY once issueDistrictClaim or requestDistrictFromAccount is on or expected', async (t) => {
  const TOPIC = 'roster rows not naming their class\'s teacher';
  await t.test('the count: as the server judges it, trimmed and lower-cased, by reason, this district\'s classes and those with none yet', () => {
    const classes = [
      { id: 'here', data: { district: 'district-a', teacherOfRecord: '  Teacher.One@Example.test ' } },
      { id: 'unstamped', data: { teacherOfRecord: 'teacher.one@example.test' } },
      { id: 'empty-district', data: { district: '', teacherOfRecord: 'teacher.one@example.test' } },
      { id: 'no-teacher', data: { district: 'district-a' } },
      { id: 'blank-teacher', data: { district: 'district-a', teacherOfRecord: '   ' } },
      { id: 'elsewhere', data: { district: 'district-b', teacherOfRecord: 'teacher.two@example.test' } },
      { id: 'unread', data: undefined },
    ];
    const students = [
      { classId: 'here', assignedTeacherEmail: 'teacher.one@example.test' }, // agrees: the class's email is trimmed and lower-cased
      { classId: 'here', assignedTeacherEmail: ' TEACHER.ONE@EXAMPLE.TEST' }, // agrees: so is the row's
      { classId: 'here' }, // names no teacher
      { classId: 'here', assignedTeacherEmail: '' }, // names no teacher
      { classId: 'here', assignedTeacherEmail: 7 }, // not text: names no teacher
      { classId: 'here', assignedTeacherEmail: 'teacher.two@example.test' }, // teachers differ
      { classId: 'unstamped', assignedTeacherEmail: 'teacher.two@example.test' }, // a class with no district yet: counted, teachers differ
      { classId: 'empty-district', assignedTeacherEmail: 'teacher.one@example.test' }, // agrees
      { classId: 'no-teacher', assignedTeacherEmail: 'teacher.one@example.test' }, // class has no teacher of record
      { classId: 'blank-teacher', assignedTeacherEmail: 'teacher.one@example.test' }, // class has no teacher of record
      { classId: 'no-teacher' }, // both: counted once, as naming no teacher
      { classId: 'unread', assignedTeacherEmail: 'teacher.one@example.test' }, // a class read with no fields: no teacher of record
      { classId: 'elsewhere', assignedTeacherEmail: 'teacher.one@example.test' }, // another district's class: its report's
      { classId: 'no-such-class', assignedTeacherEmail: 'teacher.one@example.test' }, // a class id naming no class: not judged
      { assignedTeacherEmail: 'teacher.one@example.test' }, // in no class: line 12's
      { classId: '   ' }, // in no class: line 12's
    ];
    assert.deepEqual(rowsNotNamingTheirClassTeacher(students, classes, 'district-a'),
      { grades: 16, judged: 12, rows: 9, namesNoTeacher: 4, classHasNoTeacher: 3, teachersDiffer: 2, neitherNamesOne: 1, namesAnotherDistrictsTeacher: 0 });
    // The other district's report judges its own class, and the class with no district yet, and none of district-a's.
    assert.deepEqual(rowsNotNamingTheirClassTeacher(students, classes, 'district-b'),
      { grades: 16, judged: 4, rows: 3, namesNoTeacher: 0, classHasNoTeacher: 1, teachersDiffer: 2, neitherNamesOne: 0, namesAnotherDistrictsTeacher: 0 });
    assert.deepEqual(rowsNotNamingTheirClassTeacher([], classes, 'district-a'), { grades: 0, judged: 0, rows: 0, namesNoTeacher: 0, classHasNoTeacher: 0, teachersDiffer: 0, neitherNamesOne: 0, namesAnotherDistrictsTeacher: 0 });
    // Another district's teacher, by their staff record, named by the row (two) or by the class alone (the last).
    const staff = (email) => new Map([[email, 'district-b'], ['someone.else@example.test', 'district-c']]);
    assert.equal(rowsNotNamingTheirClassTeacher(students, classes, 'district-a', staff('teacher.two@example.test')).namesAnotherDistrictsTeacher, 2);
    assert.equal(rowsNotNamingTheirClassTeacher(students, classes, 'district-a', new Map([['teacher.two@example.test', 'district-a'], ['teacher.one@example.test', '']])).namesAnotherDistrictsTeacher, 0);
    assert.equal(rowsNotNamingTheirClassTeacher([{ classId: 'here' }], classes, 'district-a', staff('teacher.one@example.test')).namesAnotherDistrictsTeacher, 1);
    // Fixed: the row names its class's teacher, in any letters and spacing.
    assert.deepEqual(rowsNotNamingTheirClassTeacher([{ classId: 'here', assignedTeacherEmail: 'Teacher.One@example.TEST  ' }], classes, 'district-a'),
      { grades: 1, judged: 1, rows: 0, namesNoTeacher: 0, classHasNoTeacher: 0, teachersDiffer: 0, neitherNamesOne: 0, namesAnotherDistrictsTeacher: 0 });
  });
  const standing = (counted, setup = () => {}) => {
    const facts = READY_FACTS();
    if (counted === undefined) delete facts.rowsNotNamingClassTeacher;
    else facts.rowsNotNamingClassTeacher = counted;
    setup(facts);
    return { line: topic(readinessLines(facts), TOPIC), ready: readinessReport(facts).ready, text: readinessText(readinessReport(facts)) };
  };
  const off = (facts) => { facts.switches.tenancy = { ...facts.switches.tenancy, issueDistrictClaim: false, requestDistrictFromAccount: false }; };
  await t.test('none: READY, whatever the switches', () => {
    for (const setup of [off, (facts) => { facts.switches.tenancy = { ...facts.switches.tenancy, issueDistrictClaim: true, requestDistrictFromAccount: true }; facts.expect = { requestDistrictFromAccount: true }; }]) {
      const { line, ready } = standing({ grades: 20, judged: 20, rows: 0, namesNoTeacher: 0, classHasNoTeacher: 0, teachersDiffer: 0 }, setup);
      assert.deepEqual([line.number, line.status, line.why], [19, READINESS.READY, 'every student record in a class of this district names its class\'s teacher of record, so a student\'s district can be taken from their class']);
      assert.equal(ready, true);
    }
  });
  const second = (facts) => { facts.others = [{ id: 'district-b', found: true, status: 'setup', problems: [] }]; };
  const ONE = { grades: 20, judged: 20, rows: 1, namesNoTeacher: 0, classHasNoTeacher: 0, teachersDiffer: 1, neitherNamesOne: 0, namesAnotherDistrictsTeacher: 0 };
  const UNTIL = 'Only one district is known, so they are taken as in it; as soon as a second is known they are refused, so none may be left before it is made';
  const ONE_SERVED = `1 student record in a class of this district does not name its class's teacher of record (1 names a teacher other than its class's). ${UNTIL}. Correct each record, or explain it. Student records in no class are line 12's`;
  const ONE_WHY = '1 student record in a class of this district does not name its class\'s teacher of record (1 names a teacher other than its class\'s): while issueDistrictClaim or requestDistrictFromAccount is on, that student\'s sign-in is refused "unavailable". Correct each record, or explain it, before either switch goes on. Student records in no class are line 12\'s';
  const on = (facts) => { facts.switches.tenancy = { ...facts.switches.tenancy, issueDistrictClaim: true, requestDistrictFromAccount: true }; };
  await t.test('above none, one district known: NOTED, with the counts by reason, whatever the switches (the server serves them)', () => {
    for (const setup of [off, on, (facts) => { off(facts); facts.expect = { issueDistrictClaim: true, requestDistrictFromAccount: true }; }]) {
      const { line } = standing(ONE, setup);
      assert.deepEqual([line.status, line.why], [READINESS.NOTED, ONE_SERVED]);
    }
    assert.equal(standing(ONE, off).ready, true);
    const counted = (facts) => standing({ ...ONE, ...facts }, on).line.why.split('). Only')[0];
    assert.equal(counted({ rows: 6, namesNoTeacher: 3, classHasNoTeacher: 2 }),
      '6 student records in a class of this district do not name their class\'s teacher of record (3 name no teacher; 2 are in a class with no teacher of record; 1 names a teacher other than its class\'s');
    assert.equal(counted({ classHasNoTeacher: 1, teachersDiffer: 0 }), '1 student record in a class of this district does not name its class\'s teacher of record (1 is in a class with no teacher of record');
  });
  await t.test('one naming another district\'s teacher: NOT READY once either switch is on or expected, one district known or not', () => {
    const facts = { ...ONE, rows: 3, namesNoTeacher: 2, namesAnotherDistrictsTeacher: 1 };
    const { line, ready } = standing(facts, on);
    assert.deepEqual([line.status, ready], [READINESS.NOT_READY, false]);
    assert.match(line.why, /1 of them names, or its class names, a teacher whose staff record is another district's: while issueDistrictClaim or requestDistrictFromAccount is on, that student's sign-in is refused "unavailable"\. The others are not refused until a second district is known\./);
    assert.equal(standing(facts, off).line.status, READINESS.NOTED);
    // Facts that did not count them are not taken as none.
    assert.equal(standing({ ...ONE, namesAnotherDistrictsTeacher: undefined }, on).line.status, READINESS.NOT_READY);
  });
  await t.test('above none, a second district known or being made: NOT READY once either switch is on in this checkout or expected, and the report not ready', () => {
    for (const setup of [
      (facts) => { off(facts); facts.switches.tenancy.issueDistrictClaim = true; },
      (facts) => { off(facts); facts.switches.tenancy.requestDistrictFromAccount = true; },
      (facts) => { off(facts); facts.expect = { issueDistrictClaim: true }; },
      (facts) => { off(facts); facts.expect = { requestDistrictFromAccount: true }; },
    ]) {
      const { line, ready, text } = standing(ONE, (facts) => { setup(facts); second(facts); });
      assert.deepEqual([line.status, line.why], [READINESS.NOT_READY, ONE_WHY]);
      assert.equal(ready, false);
      assert.ok(text.includes(`NOT READY 19. ${TOPIC}: ${ONE_WHY}\n`), text);
    }
    assert.equal(standing({ ...ONE, namesNoTeacher: 1, teachersDiffer: 0, neitherNamesOne: 1 }, (facts) => { on(facts); second(facts); }).line.status, READINESS.NOT_READY);
    // Expected off is not "to go on": noted.
    assert.equal(standing(ONE, (facts) => { off(facts); second(facts); facts.expect = { issueDistrictClaim: false, requestDistrictFromAccount: false }; }).line.status, READINESS.NOTED);
  });
  await t.test('not counted (facts from an older report): noted, and NOT READY once either switch is to go on', () => {
    assert.deepEqual([standing(undefined, off).line.status, standing(undefined, off).line.why], [READINESS.NOTED, 'not counted']);
    const { line, ready } = standing(undefined, (facts) => { off(facts); facts.expect = { requestDistrictFromAccount: true }; });
    assert.deepEqual([line.status, line.why], [READINESS.NOT_READY, 'not counted']);
    assert.equal(ready, false);
  });
});

test('20. one active district until the rules enforce: more than one active record with the rules\' flag off is NOT READY once issueDistrictClaim or requestDistrictFromAccount is on or expected; READY at one or none, or with the flag enforced', () => {
  const TOPIC = 'one active district until the rules enforce';
  const other = (id, status) => ({ id, found: true, status, problems: [] });
  const off = (facts) => { facts.switches.tenancy = { ...facts.switches.tenancy, issueDistrictClaim: false, requestDistrictFromAccount: false }; };
  const judged = (setup) => {
    const facts = READY_FACTS();
    setup(facts);
    const report = readinessReport(facts);
    return { line: topic(report.lines, TOPIC), ready: report.ready, text: readinessText(report) };
  };
  const TWO_WHY = '2 district records say active, and the rules\' flag does not read enforced (it does not exist): a teacher\'s browser can create a roster row naming another district\'s class and its teacher, and while issueDistrictClaim or requestDistrictFromAccount is on, that student signs in in the other district. Only one district\'s record is active until the flag reads enforced: turn the flag on (scripts/set-district-rules-flag.mjs) before either switch goes on';
  // READY: one active (others not active, or none), or none at all.
  for (const [why, setup, expected] of [
    ['one active, no other', (facts) => { facts.switches.tenancy.issueDistrictClaim = true; }, '1 district record says active, and the rules\' flag does not read enforced: no second district exists to be reached'],
    ['one active, others set up, suspended, ended or unreadable', (facts) => {
      facts.switches.tenancy.issueDistrictClaim = true;
      facts.others = [other('district-b', 'setup'), other('district-c', 'suspended'), other('district-d', 'ended'), { id: 'district-e', found: false }];
    }, '1 district record says active, and the rules\' flag does not read enforced: no second district exists to be reached'],
    ['none active', (facts) => { facts.switches.tenancy.issueDistrictClaim = true; facts.record = { found: false }; facts.others = [other('district-b', 'setup')]; },
      '0 district records say active, and the rules\' flag does not read enforced: no second district exists to be reached'],
  ]) {
    const { line } = judged(setup);
    assert.deepEqual([line.number, line.status, line.why], [20, READINESS.READY, expected], why);
  }
  // Two active, the flag enforced: READY, whatever the switches.
  for (const tenancy of [{ issueDistrictClaim: true, requestDistrictFromAccount: true }, { issueDistrictClaim: false, requestDistrictFromAccount: false }]) {
    const { line } = judged((facts) => { Object.assign(facts.switches.tenancy, tenancy); facts.others = [other('district-b', 'active')]; facts.rulesFlag = { exists: true, enforced: true }; });
    assert.deepEqual([line.status, line.why], [READINESS.READY, 'the rules\' flag reads enforced, so the rules keep the 2 active districts apart']);
  }
  // Two active, the flag off (absent, false, or not exactly true), either switch on in this checkout or expected: NOT READY.
  for (const setup of [
    (facts) => { off(facts); facts.switches.tenancy.issueDistrictClaim = true; },
    (facts) => { off(facts); facts.switches.tenancy.requestDistrictFromAccount = true; },
    (facts) => { off(facts); facts.expect = { issueDistrictClaim: true }; },
    (facts) => { off(facts); facts.expect = { requestDistrictFromAccount: true }; },
  ]) {
    const { line, ready, text } = judged((facts) => { setup(facts); facts.others = [other('district-b', 'active')]; });
    assert.deepEqual([line.number, line.status, line.why], [20, READINESS.NOT_READY, TWO_WHY]);
    assert.equal(ready, false);
    assert.ok(text.includes(`NOT READY 20. ${TOPIC}: ${TWO_WHY}\n`), text);
  }
  for (const [flag, words] of [[{ exists: true, enforced: false }, 'enforced is false'], [{ exists: true, enforced: 'true' }, 'enforced is "true"'], [{ exists: true }, 'enforced is null']]) {
    const { line } = judged((facts) => { facts.switches.tenancy.issueDistrictClaim = true; facts.others = [other('district-b', 'active'), other('district-c', 'active')]; facts.rulesFlag = flag; });
    assert.equal(line.status, READINESS.NOT_READY, JSON.stringify(flag));
    assert.ok(line.why.startsWith(`3 district records say active, and the rules' flag does not read enforced (${words}): `), line.why);
  }
  // Neither switch on nor expected on: NOTED, the same words; expected off is not "to go on".
  for (const setup of [off, (facts) => { off(facts); facts.expect = { issueDistrictClaim: false, requestDistrictFromAccount: false }; }]) {
    const { line, ready } = judged((facts) => { setup(facts); facts.others = [other('district-b', 'active')]; });
    assert.deepEqual([line.status, line.why], [READINESS.NOTED, TWO_WHY]);
    assert.equal(ready, true);
  }
  // Counts only: no person, and no district id but in a topic.
  const { line } = judged((facts) => { facts.switches.tenancy.issueDistrictClaim = true; facts.others = [other('district-b', 'active')]; });
  assert.doesNotMatch(line.why, /district-a|district-b|@/);
});

// Beside the lines, the record and line 6's counts as facts, for a tool that must not read the lines' words
// (scripts/lib/districtRulesFlag.mjs: another district's record valid whatever its status; line 6 NOTED only for no accounts).
test('the report\'s facts: the record (found, valid, status, active) and line 6\'s counts for each kind of account', () => {
  const ready = readinessReport({ ...READY_FACTS(), checkedAt: 'T' });
  assert.deepEqual(ready.record, { found: true, valid: true, status: 'active', active: true });
  assert.deepEqual(ready.accounts, {
    staff: { carryLabel: 3, lackLabel: 0, anotherDistrict: 0, noRecord: 0, noRecordDisabled: 0 },
    students: { carryLabel: 20, lackLabel: 0, anotherDistrict: 0, noRecord: 0, noRecordDisabled: 0 },
  });
  const ended = readinessReport({
    ...READY_FACTS(), checkedAt: 'T',
    record: { id: 'district-a', found: true, status: 'ended', problems: [], signIn: { allowed: false, code: 'ended', reason: 'The district has ended.' } },
    accounts: { staff: counts({ wouldClaim: 1, couldNotBeClaimed: 2, anotherDistrict: 4, noRecord: 5 }), students: counts() },
  });
  assert.deepEqual(ended.record, { found: true, valid: true, status: 'ended', active: false });
  assert.deepEqual(ended.accounts.staff, { carryLabel: 0, lackLabel: 3, anotherDistrict: 4, noRecord: 5, noRecordDisabled: 0 });
  assert.deepEqual(ended.accounts.students, { carryLabel: 0, lackLabel: 0, anotherDistrict: 0, noRecord: 0, noRecordDisabled: 0 });
  assert.deepEqual(readinessReport({ ...READY_FACTS(), checkedAt: 'T', record: { found: true, status: 'active', problems: ['id must be lowercase.'], signIn: { allowed: true } } }).record,
    { found: true, valid: false, status: 'active', active: false });
  assert.deepEqual(readinessReport({ ...READY_FACTS(), checkedAt: 'T', record: { found: false } }).record, { found: false, valid: false, status: null, active: false });
});

test('the machine-readable reason of line 1 and line 6 (`code`), beside the words', () => {
  assert.deepEqual({ ...RECORD_CODES }, { NO_RECORD: 'no-record', NOT_VALID: 'not-valid', NOT_ACTIVE: 'not-active', ACTIVE: 'active' });
  assert.deepEqual({ ...ACCOUNTS_CODES }, { NO_ACCOUNTS: 'no-accounts', NOT_JUDGED: 'not-judged', LACK_LABEL: 'lack-label', NO_RECORD: 'no-record', ALL_LABELLED: 'all-labelled' });
  const staff = (accounts, expect = {}) => {
    const entry = topic(readinessLines({ ...READY_FACTS(), expect, accounts: { staff: accounts, students: counts({ alreadyThisDistrict: 1 }) } }), 'accounts: staff');
    return [entry.status, entry.code];
  };
  assert.deepEqual(staff(counts({ alreadyThisDistrict: 2 })), ['ready', 'all-labelled']);
  assert.deepEqual(staff(counts()), ['noted', 'no-accounts']);
  assert.deepEqual(staff(counts({ anotherDistrict: 3, noRecord: 1, noRecordDisabled: 1 })), ['noted', 'no-accounts'], 'accounts of another district, or disabled with no record, are not this district\'s');
  assert.deepEqual(staff(counts({ alreadyThisDistrict: 2, noRecord: 1 }), { issueDistrictClaim: true }), ['not ready', 'no-record']);
  assert.deepEqual(staff(counts({ alreadyThisDistrict: 2, wouldClaim: 1 })), ['noted', 'not-judged']);
  assert.deepEqual(staff(counts({ couldNotBeClaimed: 1 }), { issueDistrictClaim: true }), ['not ready', 'lack-label']);
  for (const entry of readinessLines(READY_FACTS()).filter((line) => ![1, 6].includes(line.number))) assert.equal(entry.code, undefined, `${entry.number} ${entry.topic}`);
});

test('9. the scheduled jobs: with the walks scoped, the browser\'s own switch (BROWSER_CARRIES_DISTRICT) is judged with the tenancy\'s', () => {
  const BROWSER = 'BROWSER_CARRIES_DISTRICT is off';
  const facts = READY_FACTS();
  facts.switches.tenancy = { ...facts.switches.tenancy, scopeJobWalks: true, stampNewWrites: true, requestDistrictFromAccount: true, issueDistrictClaim: true };
  // The browser's switch as the gatherer hands it in (facts.switches.browser), absent, off and on.
  for (const [browser, named] of [[undefined, true], [{ BROWSER_CARRIES_DISTRICT: false }, true], [{ BROWSER_CARRIES_DISTRICT: true }, false]]) {
    facts.switches.browser = browser;
    const line = topic(readinessLines(facts), 'scheduled jobs');
    assert.equal(line.why.includes(BROWSER), named, JSON.stringify(browser));
  }
  // The walks unscoped (as shipped): the browser's switch is not asked for.
  facts.switches.tenancy = { ...facts.switches.tenancy, scopeJobWalks: false };
  facts.switches.browser = { BROWSER_CARRIES_DISTRICT: false };
  assert.equal(topic(readinessLines(facts), 'scheduled jobs').why.includes(BROWSER), false);
});

test('14. typed goal words: deletion is judged only when the district turns the words on, and only ACTIVE is ready', () => {
  const line14 = (goalWords) => topic(readinessLines({ ...READY_FACTS(), goalWords }), 'typed goal words: deletion');
  const off = line14({ ownWords: false, ttl: { state: 'CREATING', reason: '' } });
  assert.deepEqual([off.number, off.status], [14, 'noted']);
  assert.match(off.why, /are off for this district; the time-to-live policy on studentGoalWords\.expireAt is CREATING\. They may be turned on only once it is ACTIVE/);
  assert.equal(line14({ ownWords: true, ttl: { state: 'ACTIVE', reason: '' } }).status, 'ready');
  for (const ttl of [{ state: 'CREATING', reason: '' }, { state: 'NEEDS_REPAIR', reason: '' }, { state: 'NONE', reason: '' }, { state: null, reason: 'the Firestore emulator has no time-to-live policies' }]) {
    const on = line14({ ownWords: true, ttl });
    assert.equal(on.status, 'not ready', `words on with the policy ${ttl.state ?? 'not known'}`);
    assert.match(on.why, /words on a goal nobody reads again would never be deleted/);
  }
  assert.equal(readinessReport({ ...READY_FACTS(), goalWords: { ownWords: true, ttl: { state: 'CREATING', reason: '' } } }).ready, false, 'one not-ready line makes the report not ready');
  assert.equal(line14(undefined).status, 'noted', 'facts gathered before line 14 existed read as words off');
});

test('14. the reader: not known in the emulator or when the read fails, else the field\'s own ttlConfig state, asked by its full name', async () => {
  // The one opener hands no reader against the emulator (scripts/lib/districtDataCli.mjs openServices).
  assert.deepEqual(await readGoalWordsTtl({ project: 'p', readField: null }), { state: null, reason: 'the Firestore emulator has no time-to-live policies' });
  const asked = [];
  const reader = (answer) => async (name) => { asked.push(name); return answer(); };
  assert.deepEqual(await readGoalWordsTtl({ project: 'demo-x', readField: reader(() => ({ ttlConfig: { state: 'ACTIVE' } })) }), { state: 'ACTIVE', reason: '' });
  assert.deepEqual(asked, ['projects/demo-x/databases/(default)/collectionGroups/studentGoalWords/fields/expireAt']);
  assert.equal(goalWordsTtlFieldName('demo-x'), asked[0]);
  assert.deepEqual(await readGoalWordsTtl({ project: 'demo-x', readField: reader(() => ({})) }), { state: 'NONE', reason: '' }, 'a field with no policy');
  const failed = await readGoalWordsTtl({ project: 'demo-x', readField: reader(() => { throw new Error('PERMISSION_DENIED'); }) });
  assert.equal(failed.state, null);
  assert.match(failed.reason, /could not be read: PERMISSION_DENIED/);
});

test('15. student goals only once stamping is on: goals on with stamping off is NOT READY; an --expect decides as the checkout would', () => {
  const line15 = (facts) => topic(readinessLines({ ...READY_FACTS(), ...facts }), 'student goals: stamping');
  assert.equal(line15({}).status, 'noted', 'goals off (facts gathered before line 15 read as off)');
  const off = line15({ goalsOn: true });
  assert.deepEqual([off.number, off.status], [15, 'not ready']);
  assert.match(off.why, /refuse to write until stampNewWrites is on/);
  assert.equal(line15({ goalsOn: true, switches: { ...READY_FACTS().switches, tenancy: { ...READY_FACTS().switches.tenancy, stampNewWrites: true } } }).status, 'ready');
  assert.equal(line15({ goalsOn: true, expect: { stampNewWrites: true } }).status, 'ready', 'the runbook says stamping goes on in the same step');
  assert.equal(line15({ goalsOn: true, expect: { stampNewWrites: false }, switches: { ...READY_FACTS().switches, tenancy: { ...READY_FACTS().switches.tenancy, stampNewWrites: true } } }).status, 'not ready');
  assert.equal(readinessReport({ ...READY_FACTS(), goalsOn: true }).ready, false);
});

test('3. authThrottle records without a district are expected: said apart on a READY line, which never makes line 3 NOT READY, and the rules-flag tool accepts it; every other collection stays strict', () => {
  const facts = READY_FACTS();
  facts.completeness.report.collections.push({ collection: 'authThrottle', none: 3 });
  const lines = readinessLines(facts);
  const throttle = topic(lines, 'backfill authThrottle');
  assert.deepEqual([throttle.status, throttle.code], [READINESS.READY, EXPECTED_WITHOUT_DISTRICT_CODE]);
  assert.equal(throttle.why, '3 records without a district, expected and not counted against readiness: a wrong guess made before anything says a district (a student ID on no roster, or a sign-in still awaiting its district) is counted with none: nothing says which district it belongs to (counted now)');
  assert.ok(lines.filter((entry) => entry.number === 3).every((entry) => entry.status === READINESS.READY), 'line 3 stays READY');
  const report = readinessReport(facts);
  const lineThree = readinessReasons({ report, project: facts.project, district: facts.district, now: new Date(facts.checkedAt) }).filter((reason) => /line 3/.test(reason));
  assert.deepEqual(lineThree, [], 'the rules-flag tool finds nothing on line 3');
  // The same count in any other collection is NOT READY, and the tool refuses it.
  facts.completeness.report.collections.find((entry) => entry.collection === 'classes').none = 3;
  assert.deepEqual([topic(readinessLines(facts), 'backfill classes').status, topic(readinessLines(facts), 'backfill classes').why], [READINESS.NOT_READY, '3 records without a district (counted now)']);
  assert.match(readinessReasons({ report: readinessReport(facts), project: facts.project, district: facts.district, now: new Date(facts.checkedAt) }).join(' '), /Readiness line 3 \(backfill classes\) is NOT READY: 3 records without a district/);
  assert.equal(topic(readinessLines(facts), 'backfill authThrottle').status, READINESS.READY);
});

test('21. claimRequired only with requestDistrictFromAccount: the pair claimRequired on, requestDistrictFromAccount off is NOT READY (every PIN sign-in refused), in this checkout or expected; every other pair is READY', () => {
  const TOPIC = 'claimRequired only with requestDistrictFromAccount';
  const judged = (tenancy, expect = {}) => {
    const facts = READY_FACTS();
    Object.assign(facts.switches.tenancy, tenancy);
    facts.expect = expect;
    const entry = topic(readinessLines(facts), TOPIC);
    return [entry.number, entry.status, entry.why, readinessReport(facts).ready];
  };
  const PAIR = 'a sign-in with no district is refused and nothing reads one from the account, so every PIN sign-in is refused. Never release this pair: requestDistrictFromAccount goes on first (R2), claimRequired after it';
  // In this checkout.
  assert.deepEqual(judged({ claimRequired: true, requestDistrictFromAccount: false }),
    [21, READINESS.NOT_READY, `claimRequired is on (this checkout) and requestDistrictFromAccount off (this checkout): ${PAIR}`, false]);
  assert.deepEqual(judged({ claimRequired: true }), [21, READINESS.NOT_READY, `claimRequired is on (this checkout) and requestDistrictFromAccount off (this checkout): ${PAIR}`, false], 'absent reads as off');
  assert.deepEqual(judged({ claimRequired: true, requestDistrictFromAccount: true }).slice(0, 2), [21, READINESS.READY]);
  assert.deepEqual(judged({ claimRequired: false, requestDistrictFromAccount: false }).slice(0, 2), [21, READINESS.READY], 'both off, as on main');
  assert.deepEqual(judged({ claimRequired: false, requestDistrictFromAccount: true }).slice(0, 2), [21, READINESS.READY], 'R2 without claimRequired');
  // Expected values decide over this checkout's: the release being planned.
  assert.deepEqual(judged({ claimRequired: false, requestDistrictFromAccount: true }, { claimRequired: true, requestDistrictFromAccount: false }),
    [21, READINESS.NOT_READY, `claimRequired is on (expected) and requestDistrictFromAccount off (expected): ${PAIR}`, false]);
  assert.deepEqual(judged({ claimRequired: false, requestDistrictFromAccount: false }, { claimRequired: true }).slice(0, 2), [21, READINESS.NOT_READY], 'claimRequired expected on over a checkout with requestDistrictFromAccount off');
  assert.equal(judged({ claimRequired: true, requestDistrictFromAccount: false }, { requestDistrictFromAccount: true })[2],
    'claimRequired is on (this checkout) and requestDistrictFromAccount on (expected): not the pair that refuses every PIN sign-in');
});

test('22. assignments in no class: counted (with how many carry no district); once knownDistrictsFromRecords will be on and a second district is known or being made, NOT READY while one carries no district or the rules\' flag does not read enforced (the owner\'s choice (C), Q93: then each runs as its own district); with one district known, noted with it on or expected; otherwise noted; READY at none', () => {
  const TOPIC = 'assignments in no class (before knownDistrictsFromRecords)';
  assert.deepEqual(assignmentsInNoClassCount([{ assignedClassIds: ['c1'] }, { assignedClassIds: [] }, {}, { assignedClassIds: [' '], district: 'district-a' }, { assignedClassIds: ['c2'], district: 'district-a' }]),
    { assignments: 5, inNoClass: 3, noDistrict: 2 }, 'a blank class id is no class; a district on one is counted apart');
  const judged = (counts, { tenancy = {}, expect = {}, rulesFlag = { exists: false }, others = [] } = {}) => {
    const facts = READY_FACTS();
    facts.assignmentsInNoClass = counts;
    facts.rulesFlag = rulesFlag;
    facts.others = others;
    Object.assign(facts.switches.tenancy, tenancy);
    facts.expect = expect;
    const entry = topic(readinessLines(facts), TOPIC);
    return [entry.number, entry.status, entry.why];
  };
  const other = (status) => [{ id: 'district-b', found: true, status, problems: [] }];
  const SECOND = other('active');
  const ENFORCED = { exists: true, enforced: true };
  const SOME = { assignments: 9, inNoClass: 3, noDistrict: 2 };
  const TAIL = 'with knownDistrictsFromRecords on, such an assignment runs as its own district only while the rules are enforced, and every trigger on one is refused otherwise (its stale per-student fields are not absorbed into private storage, it is never stamped, its answer-key shadow is not written, and a release of one whose classes were all removed queues no Classroom passback). ';
  const ONE_KNOWN = 'only one district is known, so each is taken as in it; once a second is known, ';
  const WHY = (missing, one = '') => `3 assignments are in no class (2 of them with no district): ${one}${TAIL}`
    + `Before a second district is made active: ${missing} (docs/plans/2026-12-21-assignment-district-without-a-class.md)`;
  const MISSING = '2 carry no district (stamp them: scripts/backfill-district.mjs with --district, then count again); and the rules\' flag does not read enforced (line 7)';
  const BOTH = WHY(MISSING);
  const BOTH_ONE = WHY(MISSING, ONE_KNOWN);
  assert.deepEqual(judged(SOME), [22, READINESS.NOTED, BOTH_ONE], 'knownDistrictsFromRecords off, one district: noted');
  assert.deepEqual(judged(SOME, { others: SECOND }), [22, READINESS.NOTED, BOTH], 'knownDistrictsFromRecords off, a second district: noted');
  for (const [label, others] of [['active', SECOND], ['setup', other('setup')]]) {
    assert.deepEqual(judged(SOME, { tenancy: { knownDistrictsFromRecords: true }, others }), [22, READINESS.NOT_READY, BOTH], `on in this checkout, a second district ${label}`);
    assert.deepEqual(judged(SOME, { expect: { knownDistrictsFromRecords: true }, others }), [22, READINESS.NOT_READY, BOTH], `expected on, a second district ${label}`);
  }
  assert.deepEqual(judged(SOME, { tenancy: { knownDistrictsFromRecords: true } }), [22, READINESS.NOTED, BOTH_ONE], 'on in this checkout, one district');
  assert.deepEqual(judged(SOME, { expect: { knownDistrictsFromRecords: true } }), [22, READINESS.NOTED, BOTH_ONE], 'expected on, one district');
  for (const status of ['suspended', 'ended']) assert.deepEqual(judged(SOME, { expect: { knownDistrictsFromRecords: true }, others: other(status) }), [22, READINESS.NOTED, BOTH_ONE], `another district ${status} is no second`);
  assert.equal(judged(SOME, { tenancy: { knownDistrictsFromRecords: true }, expect: { knownDistrictsFromRecords: false }, others: SECOND })[1], READINESS.NOTED, 'expected off decides over the checkout');
  // Enforced, but some carry none: NOT READY with a second district, naming only what is missing.
  const UNSTAMPED = '2 carry no district (stamp them: scripts/backfill-district.mjs with --district, then count again)';
  assert.deepEqual(judged(SOME, { expect: { knownDistrictsFromRecords: true }, rulesFlag: ENFORCED, others: SECOND }),
    [22, READINESS.NOT_READY, WHY(UNSTAMPED)]);
  assert.deepEqual(judged(SOME, { expect: { knownDistrictsFromRecords: true }, rulesFlag: ENFORCED }),
    [22, READINESS.NOTED, WHY(UNSTAMPED, ONE_KNOWN)]);
  const ONE = { assignments: 9, inNoClass: 1, noDistrict: 1 };
  for (const [others, status] of [[SECOND, READINESS.NOT_READY], [[], READINESS.NOTED]]) {
    const [, got, why] = judged(ONE, { expect: { knownDistrictsFromRecords: true }, rulesFlag: ENFORCED, others });
    assert.equal(got, status);
    assert.match(why, /Before a second district is made active: one carries no district \(stamp them/);
  }
  // Every one stamped: READY only while the flag reads enforced, as the server reads it.
  const STAMPED = { assignments: 9, inNoClass: 1, noDistrict: 0 };
  for (const others of [SECOND, []]) {
    assert.deepEqual(judged(STAMPED, { expect: { knownDistrictsFromRecords: true }, rulesFlag: ENFORCED, others }),
      [22, READINESS.READY, '1 assignment is in no class (0 of them with no district), and the rules\' flag reads enforced: with knownDistrictsFromRecords on, each runs as its own district']);
  }
  for (const rulesFlag of [{ exists: false }, { exists: true, enforced: false }, { exists: true, enforced: 'true' }, { exists: true }]) {
    for (const [others, expected] of [[SECOND, READINESS.NOT_READY], [[], READINESS.NOTED]]) {
      const [, status, why] = judged(STAMPED, { expect: { knownDistrictsFromRecords: true }, rulesFlag, others });
      assert.equal(status, expected, `stamped, flag ${JSON.stringify(rulesFlag)}, ${others.length ? 'a second district: refused under R7' : 'one district'}`);
      assert.match(why, /Before a second district is made active: the rules' flag does not read enforced \(line 7\) \(docs/);
    }
  }
  assert.equal(judged(STAMPED, { expect: { knownDistrictsFromRecords: true, enforced: true }, others: SECOND })[1], READINESS.NOT_READY, 'the flag as read, not as expected: the server reads the flag');
  assert.equal(judged(STAMPED, { expect: { knownDistrictsFromRecords: true, enforced: true } })[1], READINESS.NOTED, 'one district');
  for (const others of [SECOND, []]) assert.deepEqual(judged({ assignments: 9, inNoClass: 0, noDistrict: 0 }, { expect: { knownDistrictsFromRecords: true }, others }), [22, READINESS.READY, 'none of 9 assignments is in no class']);
  assert.deepEqual(judged(undefined, { expect: { knownDistrictsFromRecords: true }, rulesFlag: ENFORCED, others: SECOND }), [22, READINESS.NOT_READY, 'not counted']);
  assert.deepEqual(judged(undefined, { expect: { knownDistrictsFromRecords: true }, rulesFlag: ENFORCED }), [22, READINESS.NOTED, 'not counted']);
  assert.deepEqual(judged(undefined), [22, READINESS.NOTED, 'not counted']);
});

test('23. the root administrator\'s staff record: only the district it names is judged (LINE23B). READY when it carries this district; no record, no district, or a district with no record, an unsound one or one not active NOT READY once claimRequired will be on (their sign-in is refused everywhere), otherwise noted; another sound, active district NOTED, not judged (Q4); the address is never printed', () => {
  const TOPIC = 'the root administrator\'s staff record exists and carries this district';
  const judged = (record, { tenancy = {}, expect = {}, others = [] } = {}) => {
    const facts = READY_FACTS();
    facts.rootAdministratorRecord = record;
    facts.others = others;
    // requestDistrictFromAccount on, so line 21 never decides the report here.
    Object.assign(facts.switches.tenancy, { requestDistrictFromAccount: true }, tenancy);
    facts.expect = expect;
    const entry = topic(readinessLines(facts), TOPIC);
    // Whether any line but 5 is NOT READY (line 5 judges an expected switch against this checkout on its own).
    const otherwiseReady = readinessReport(facts).lines.every((other) => other.number === 5 || other.status !== READINESS.NOT_READY);
    return [entry.number, entry.status, entry.why, otherwiseReady];
  };
  const AFTER = ': with claimRequired on, the root administrator\'s sign-in is refused. Before claimRequired goes on, that record must exist '
    + '(their own sign-in writes it, with no district) and carry their own district (the backfill stamps it: scripts/backfill-district.mjs)';
  const ON = [{ tenancy: { claimRequired: true } }, { expect: { claimRequired: true } }];
  const other = (fields) => ({ id: 'district-b', found: true, status: 'active', problems: [], unstoredFeatures: [], ...fields });
  // Refused everywhere: NOT READY once claimRequired will be on, noted otherwise. Run for district-a.
  const REFUSED = [
    [{ found: false, district: null }, [], 'the root administrator has no staff record'],
    [{ found: true, district: null }, [], 'the root administrator\'s staff record carries no district'],
    [{ found: true, district: 'district-b' }, [], 'the root administrator\'s staff record carries the district "district-b", which has no record'],
    [{ found: true, district: 'district-b' }, [other({ found: false })], 'the root administrator\'s staff record carries the district "district-b", whose record cannot be read'],
    [{ found: true, district: 'district-b' }, [other({ problems: ['status must be one of …'] })], 'the root administrator\'s staff record carries the district "district-b", whose record is not valid'],
    [{ found: true, district: 'district-b' }, [other({ status: 'setup' })], 'the root administrator\'s staff record carries the district "district-b", whose record says "setup", not active'],
    [{ found: true, district: 'district-b' }, [other({ status: 'ended' })], 'the root administrator\'s staff record carries the district "district-b", whose record says "ended", not active'],
  ];
  for (const [record, others, state] of REFUSED) {
    for (const options of ON) {
      const [number, status, why] = judged(record, { ...options, others });
      assert.deepEqual([number, status, why], [23, READINESS.NOT_READY, `${state}${AFTER}`], `${state}: claimRequired on (${JSON.stringify(options)})`);
    }
    assert.deepEqual(judged(record, { others }).slice(0, 3), [23, READINESS.NOTED, `${state}${AFTER}`], `${state}: claimRequired off, as shipped: noted`);
    assert.equal(judged(record, { tenancy: { claimRequired: true }, expect: { claimRequired: false }, others })[1], READINESS.NOTED, `${state}: expected off decides over the checkout`);
  }
  // Their own district is another sound, active one: not judged here, NOTED whatever claimRequired will be, and never READY.
  const ELSEWHERE = 'not judged here: the root administrator\'s staff record carries the district "district-b", their own, and their sign-in is judged by readiness for that district. '
    + 'It does not depend on this one. In this district they have no standing access (decision Q4): they come in only through a staff entry, which is not built';
  for (const options of [{}, ...ON]) {
    assert.deepEqual(judged({ found: true, district: 'district-b' }, { ...options, others: [other({}), other({ id: 'district-c', status: 'setup' })] }).slice(0, 3), [23, READINESS.NOTED, ELSEWHERE], `another active district (${JSON.stringify(options)})`);
  }
  // The other district's record is found by id: another district's being active does not count.
  assert.equal(judged({ found: true, district: 'district-b' }, { expect: { claimRequired: true }, others: [other({ id: 'district-c' })] })[1], READINESS.NOT_READY);
  // This district's record: READY whatever claimRequired will be.
  for (const options of [{}, ...ON]) {
    assert.deepEqual(judged({ found: true, district: 'district-a' }, options), [23, READINESS.READY, 'the root administrator\'s staff record carries "district-a"', true]);
  }
  // Not read: not judged ready.
  assert.deepEqual(judged(undefined, { expect: { claimRequired: true } }).slice(0, 2), [23, READINESS.NOT_READY]);
  assert.deepEqual(judged(undefined).slice(0, 2), [23, READINESS.NOTED]);
  // The fact, from the record as read: a blank or non-text district is none.
  const snapshot = (data) => ({ exists: data !== null, get: (field) => data?.[field] });
  assert.deepEqual(rootAdministratorRecordFacts(snapshot(null)), { found: false, district: null });
  assert.deepEqual(rootAdministratorRecordFacts(snapshot({})), { found: true, district: null });
  assert.deepEqual(rootAdministratorRecordFacts(snapshot({ district: '' })), { found: true, district: null });
  assert.deepEqual(rootAdministratorRecordFacts(snapshot({ district: 7 })), { found: true, district: null });
  assert.deepEqual(rootAdministratorRecordFacts(snapshot({ district: 'district-b' })), { found: true, district: 'district-b' });
  // No person in any output: the line never names the address.
  const facts = READY_FACTS();
  facts.rootAdministratorRecord = { found: false, district: null };
  facts.expect = { claimRequired: true };
  assert.doesNotMatch(readinessText(readinessReport(facts)), /@/);
});

test('24. every staff account\'s own staff record: each account labelled a teacher, its record found as the server finds it; another district\'s not judged; no verified email, no record, no district, or a record disagreeing with the label NOT READY once claimRequired will be on, otherwise noted; what the tool cannot see is said', async () => {
  const TOPIC = 'every staff account\'s own staff record carries this district';
  const user = (claims, email = 't@example.test', emailVerified = true) => ({ customClaims: { role: 'teacher', ...claims }, email, emailVerified });
  // One account at a time, every state.
  assert.equal(staffRecordState(user({ district: 'district-a' }), { district: 'district-a' }, 'district-a'), 'thisDistrict');
  assert.equal(staffRecordState(user({}), { district: 'district-a' }, 'district-a'), 'thisDistrict', 'no label, the record decides');
  assert.equal(staffRecordState(user({ district: 'district-b' }), { district: 'district-b' }, 'district-a'), 'anotherDistrict');
  assert.equal(staffRecordState(user({}), { district: 'district-b' }, 'district-a'), 'anotherDistrict', 'no label, a record of another district');
  assert.equal(staffRecordState(user({ district: 'district-b' }), null, 'district-a'), 'anotherDistrict', 'another district\'s label, no record: that district\'s report');
  assert.equal(staffRecordState(user({ district: 'district-a' }), { district: 'district-b' }, 'district-a'), 'recordDisagrees');
  assert.equal(staffRecordState(user({ district: 'district-a' }), null, 'district-a'), 'noRecord', 'labelled this district (line 6 counts it labelled), no record');
  assert.equal(staffRecordState(user({}), null, 'district-a'), 'noRecord', 'no label and no record (line 6\'s "no record")');
  assert.equal(staffRecordState(user({ district: 'district-a' }), {}, 'district-a'), 'recordNoDistrict');
  assert.equal(staffRecordState(user({}), { district: '' }, 'district-a'), 'recordNoDistrict', 'a blank district is none');
  assert.equal(staffRecordState(user({ district: 'district-a' }, 't@example.test', false), null, 'district-a'), 'noVerifiedEmail');
  assert.equal(staffRecordState(user({}, null), null, 'district-a'), 'noVerifiedEmail', 'no email at all');

  // The reads, page by page: the record by the verified email, trimmed and lower-cased; none read for an unverified one.
  const users = [user({ district: 'district-a' }, ' Ready@Example.test '), user({}, 'missing@example.test'), user({}, 'unstamped@example.test'),
    user({ district: 'district-a' }, 'unverified@example.test', false), user({ district: 'district-b' }, 'other@example.test')];
  const records = { 'teacherDirectory/ready@example.test': { district: 'district-a' }, 'teacherDirectory/unstamped@example.test': {}, 'teacherDirectory/unverified@example.test': { district: 'district-a' } };
  const read = [];
  const db = {
    doc: (where) => ({ path: where }),
    getAll: async (...refs) => refs.map((ref) => { read.push(ref.path); return { ref, exists: Object.hasOwn(records, ref.path), data: () => records[ref.path] }; }),
  };
  const auth = { listUsers: async (size, token) => (token ? { users: users.slice(2), pageToken: undefined } : { users: users.slice(0, 2), pageToken: 'next' }) };
  assert.deepEqual(await countStaffRecords({ auth, db, district: 'district-a', pageSize: 2 }),
    { accounts: 5, thisDistrict: 1, anotherDistrict: 1, noVerifiedEmail: 1, noRecord: 1, recordNoDistrict: 1, recordDisagrees: 0 });
  assert.equal(read.includes('teacherDirectory/unverified@example.test'), false, 'an unverified email finds no record, so none is read');

  // The line.
  const judged = (counts, { tenancy = {}, expect = {} } = {}) => {
    const facts = READY_FACTS();
    facts.staffRecords = counts;
    Object.assign(facts.switches.tenancy, { requestDistrictFromAccount: true }, tenancy);
    facts.expect = expect;
    const entry = topic(readinessLines(facts), TOPIC);
    const otherwiseReady = readinessReport(facts).lines.every((other) => other.number === 5 || other.status !== READINESS.NOT_READY);
    return [entry.number, entry.status, entry.why, otherwiseReady];
  };
  const UNSEEN = 'This reads only accounts labelled a teacher. It cannot see an address the functions let in with no staff record and no label: '
    + 'INITIAL_TEACHER_EMAILS on the deployed functions, and the root administrator before a first sign-in (line 23). Check those by hand at the claimRequired step';
  const ALL = { accounts: 3, thisDistrict: 2, anotherDistrict: 1, noVerifiedEmail: 0, noRecord: 0, recordNoDistrict: 0, recordDisagrees: 0 };
  const allWhy = 'of 3 accounts labelled a teacher, 2 have a staff record carrying "district-a"; 1 are another district\'s (not judged here); 0 have no verified email, so the server finds no staff record; 0 have no staff record; 0 have one with no district; 0 are labelled "district-a" with a record naming another district';
  for (const options of [{}, { tenancy: { claimRequired: true } }, { expect: { claimRequired: true } }]) {
    assert.deepEqual(judged(ALL, options), [24, READINESS.READY, `${allWhy}. ${UNSEEN}`, true], 'another district\'s accounts do not hold this one');
  }
  for (const state of ['noVerifiedEmail', 'noRecord', 'recordNoDistrict', 'recordDisagrees']) {
    const counts = { ...ALL, accounts: 4, [state]: 1 };
    assert.equal(judged(counts, { tenancy: { claimRequired: true } })[1], READINESS.NOT_READY, `${state}: claimRequired on`);
    assert.equal(judged(counts, { expect: { claimRequired: true } })[1], READINESS.NOT_READY, `${state}: claimRequired expected on`);
    assert.equal(judged(counts, { expect: { claimRequired: true } })[3], false, `${state}: the report is not ready`);
    assert.equal(judged(counts)[1], READINESS.NOTED, `${state}: claimRequired off: noted`);
    assert.equal(judged(counts, { tenancy: { claimRequired: true }, expect: { claimRequired: false } })[1], READINESS.NOTED, `${state}: expected off decides`);
  }
  const SOME = { accounts: 7, thisDistrict: 2, anotherDistrict: 1, noVerifiedEmail: 1, noRecord: 1, recordNoDistrict: 1, recordDisagrees: 1 };
  assert.deepEqual(judged(SOME, { expect: { claimRequired: true } }), [24, READINESS.NOT_READY,
    'of 7 accounts labelled a teacher, 2 have a staff record carrying "district-a"; 1 are another district\'s (not judged here); 1 have no verified email, so the server finds no staff record; 1 have no staff record; 1 have one with no district; 1 are labelled "district-a" with a record naming another district: '
    + 'with claimRequired on, each of those 4 is refused at sign-in (or, with no verified email, is not a teacher). Before claimRequired goes on, each must have a staff record carrying this district (the backfill stamps a record: scripts/backfill-district.mjs). '
    + UNSEEN, false]);
  assert.deepEqual(judged(undefined, { expect: { claimRequired: true } }).slice(0, 3), [24, READINESS.NOT_READY, `not counted. ${UNSEEN}`]);
  assert.deepEqual(judged(undefined).slice(0, 2), [24, READINESS.NOTED]);
});

test('the report says what claimRequired was judged as: the expected value when one is given, else this checkout\'s', () => {
  // The release that turns claimRequired on reads this (scripts/lib/releaseReadinessGate.mjs).
  const facts = READY_FACTS();
  assert.deepEqual(readinessReport({ ...facts, expect: { claimRequired: true } }).judgedWith, { claimRequired: true });
  assert.deepEqual(readinessReport({ ...facts, expect: { claimRequired: false }, switches: { ...facts.switches, tenancy: { ...facts.switches.tenancy, claimRequired: true } } }).judgedWith, { claimRequired: false });
  assert.deepEqual(readinessReport({ ...facts, expect: {}, switches: { ...facts.switches, tenancy: { ...facts.switches.tenancy, claimRequired: true } } }).judgedWith, { claimRequired: true });
  assert.deepEqual(readinessReport({ ...facts, expect: {}, switches: { ...facts.switches, tenancy: { ...facts.switches.tenancy, claimRequired: false } } }).judgedWith, { claimRequired: false });
});

test('line 25, the scoped walks\' indexes: not read unless the project\'s list is handed in; then judged once scopeJobWalks will be on', () => {
  const line25 = (facts) => readinessLines(facts).find((entry) => entry.number === 25);
  const facts = READY_FACTS();
  const scoped = (value) => ({ ...facts.switches, tenancy: { ...facts.switches.tenancy, scopeJobWalks: value } });
  // No list handed in: noted, whatever the switch, so no report's verdict changes for want of a file.
  for (const value of [true, false]) {
    const entry = line25({ ...facts, switches: scoped(value) });
    assert.equal(entry.status, READINESS.NOTED);
    assert.match(entry.why, /^not read: the tool reads no index\. Hand in the project's own list \(--indexes <file>\) to have the 7 judged$/);
  }
  assert.equal(line25({ ...facts, walkIndexes: null }).status, READINESS.NOTED);
  // All seven there and built.
  const built = line25({ ...facts, walkIndexes: { readable: true, missing: [], building: [] } });
  assert.deepEqual([built.status, built.why], [READINESS.READY, "all 7 are in the project's list and built"]);
  // One missing, one still building: NOT READY once the switch will be on (this checkout's, or expected), noted before.
  const short = { readable: true, missing: ['presence'], building: [{ collectionGroup: 'examSessions', state: 'CREATING' }] };
  const on = line25({ ...facts, switches: scoped(true), walkIndexes: short });
  assert.equal(on.status, READINESS.NOT_READY);
  assert.match(on.why, /^missing: presence; not built yet: examSessions \(CREATING\)\. With scopeJobWalks on, each of those collections' scheduled job fails at its first run/);
  assert.equal(line25({ ...facts, switches: scoped(false), walkIndexes: short }).status, READINESS.NOTED);
  assert.equal(line25({ ...facts, switches: scoped(false), expect: { scopeJobWalks: true }, walkIndexes: short }).status, READINESS.NOT_READY);
  assert.equal(line25({ ...facts, switches: scoped(true), expect: { scopeJobWalks: false }, walkIndexes: short }).status, READINESS.NOTED);
  assert.equal(readinessReport({ ...facts, switches: scoped(true), walkIndexes: short }).ready, false);
  // A file that is not the list is never in order.
  for (const value of [true, false]) {
    const entry = line25({ ...facts, switches: scoped(value), walkIndexes: { readable: false, missing: [], building: [] } });
    assert.deepEqual([entry.status, entry.why], [READINESS.NOT_READY, "the file handed in (--indexes) is not the project's index list"]);
  }
});
