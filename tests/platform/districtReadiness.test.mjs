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
//      label are not ready only with --expect issueDistrictClaim=true, else NOTED;
//   7. the rules' flag: NOTED, or judged against --expect enforced=…;
//   --expect: only this checkout's switch names and `enforced`, only true or false, one value per name;
//   8. known to the server: the server's own decision for a sign-in labelled with the district;
//   the report is ready only when no line is NOT READY; the text ends saying which.

import assert from 'node:assert/strict';
import test from 'node:test';

import { EXPECTABLE_NAMES, READINESS, readExpectations, readinessLines, readinessReport, readinessText } from '../../scripts/lib/districtReadiness.mjs';
import { DISTRICT_TENANCY } from '../../functions/shared/districtTenancy.mjs';
import { COPY_STATUS } from '../../scripts/lib/districtSettingsCopy.mjs';

const counts = (overrides = {}) => ({ accounts: 0, wouldClaim: 0, alreadyThisDistrict: 0, anotherDistrict: 0, noRole: 0, noRecord: 0, couldNotBeClaimed: 0, ...overrides });
const READY_FACTS = () => ({
  district: 'district-a',
  project: 'demo-x',
  checkedAt: '2026-12-11T08:00:00.000Z',
  profileProblems: null,
  record: { id: 'district-a', found: true, status: 'active', problems: [], signIn: { allowed: true, code: 'active', reason: '' } },
  others: [],
  completeness: { handedIn: false, problems: [], minutesOld: 0, report: { countedAt: '2026-12-11T08:00:00.000Z', collections: [{ collection: 'classes', none: 0 }, { collection: 'grades', none: 0 }] } },
  settings: [{ name: 'classSchedule', to: 'districts/district-a/settings/classSchedule', status: COPY_STATUS.EQUAL, differingFields: [] }, { name: 'gradingPeriods', to: 'x', status: COPY_STATUS.NO_SOURCE, differingFields: [] }],
  switches: { tenancy: { stampNewWrites: false, claimRequired: true, refuseInactiveDistrict: false }, outsideIds: { lookup: false }, schools: { records: false } },
  accounts: { staff: counts({ alreadyThisDistrict: 3 }), students: counts({ alreadyThisDistrict: 20 }) },
  rulesFlag: { exists: false },
  known: { known: true },
});
const topic = (lines, name) => lines.find((entry) => entry.topic === name);
const notReady = (lines) => lines.filter((entry) => entry.status === READINESS.NOT_READY).map((entry) => entry.topic);

test('a district with everything in place: every line ready or noted, and the report ready', () => {
  const facts = READY_FACTS();
  const report = readinessReport(facts);
  assert.equal(report.ready, true);
  assert.deepEqual(notReady(report.lines), []);
  assert.deepEqual(report.lines.map((entry) => [entry.number, entry.topic, entry.status]), [
    [1, 'record', 'ready'], [2, 'other records', 'ready'], [3, 'backfill classes', 'ready'], [3, 'backfill grades', 'ready'],
    [4, 'settings copy', 'ready'], [5, 'switches (this checkout)', 'noted'], [6, 'accounts: staff', 'ready'], [6, 'accounts: students', 'ready'],
    [7, 'rules flag', 'noted'], [8, 'known to the server', 'ready'],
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
  assert.deepEqual(Object.values(lines({ found: false })).slice(2), ['not ready', 'no record for "district-a"']);
  assert.deepEqual(Object.values(lines({ found: true, status: 'active', problems: ['id must be lowercase.'], signIn: { allowed: false } })).slice(2), ['not ready', 'the record is not valid: id must be lowercase.']);
  assert.deepEqual(Object.values(lines({ found: true, status: 'suspended', problems: [], signIn: { allowed: false, reason: 'The district is suspended.' } })).slice(2),
    ['not ready', 'the record says "suspended": The district is suspended.']);
});

test('1 and 2. a feature a record does not store is information on the record\'s own line (read as off), never a line of its own or a failure', () => {
  const NOTE_ONE = 'features not stored, read as off: aiAssist. Rewrite the record to store it when convenient.';
  const NOTE_TWO = 'features not stored, read as off: aiAssist, lmsSync. Rewrite the record to store each when convenient.';
  const facts = { ...READY_FACTS(), record: { ...READY_FACTS().record, unstoredFeatures: ['aiAssist'] },
    others: [{ id: 'district-b', found: true, status: 'setup', problems: [], unstoredFeatures: ['aiAssist', 'lmsSync'] }, { id: 'district-c', found: true, status: 'active', problems: [], unstoredFeatures: [] }] };
  const report = readinessReport(facts);
  assert.equal(report.ready, true);
  // Line 1 is still one line, READY: the rules-flag tool (with the two-district rules) reads exactly one line 1.
  assert.deepEqual(report.lines.filter((entry) => entry.number === 1),
    [{ number: 1, topic: 'record', status: 'ready', why: 'the record exists, is valid and is active', info: NOTE_ONE }]);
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
  fresh.completeness.report.collections[1].none = 4;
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

test('5 and 7. without --expect, the switches and the rules flag are noted, not judged', () => {
  const facts = READY_FACTS();
  facts.switches.tenancy.claimRequired = true;
  facts.rulesFlag = { exists: true, enforced: true };
  const lines = readinessLines(facts);
  const switches = topic(lines, 'switches (this checkout)');
  assert.equal(switches.status, 'noted');
  assert.equal(switches.why, 'DISTRICT_TENANCY: stampNewWrites off, claimRequired on, refuseInactiveDistrict off. OUTSIDE_ID_SWITCHES: lookup off. SCHOOL_SWITCHES: records off. This is the code in this checkout, NOT what is deployed.');
  assert.deepEqual([topic(lines, 'rules flag').status, topic(lines, 'rules flag').why], ['noted', 'platformFlags/districtTenancy.enforced is true']);
  assert.equal(readinessReport(facts).ready, true, 'noted lines do not make a report not ready');
});

test('5 and 7. with --expect, each named switch and the rules flag are judged against it', () => {
  const facts = READY_FACTS();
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
  facts.accounts = { staff: counts(), students: counts({ anotherDistrict: 4, noRecord: 1 }) };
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
    ['not ready', '5 carry the district\'s label; 0 belong to it by their record and do not; 1 could not be told; 2 carry another district\'s; 3 have no record to read']);
  facts.accounts.students = counts({ alreadyThisDistrict: 5, anotherDistrict: 2, noRecord: 3 });
  assert.equal(topic(readinessLines(facts), 'accounts: students').status, 'ready', 'another district\'s accounts and accounts with no record do not make it not ready');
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
