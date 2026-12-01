// Why a student's deadline moved, in words (owner 2026-11-30): what a student
// and their family read, and that nothing staff-only reaches them.
import assert from 'node:assert/strict';
import test from 'node:test';
import { buildExtensionGrantRecord } from '../../functions/shared/assignmentPrivacy.mjs';
import { describeExtensionReason, extensionReasonFromGrant, extensionReasonsByAssignment, repeatsExtensionGrant } from '../../functions/shared/extensionReasons.mjs';

const TZ = 'America/Chicago';
const grant = (extra = {}) => ({
  ...buildExtensionGrantRecord({
    studentId: 's1', classId: 'c1', assignmentId: 'lesson-4',
    details: { dateKey: '2026-11-20', meetingsGranted: 2, meetingsRequested: 2, resolved: true, sourceAbsenceDates: ['2026-11-18', '2026-11-16'] },
    lateDueAt: '2026-11-21T05:59:00.000Z', previousCutoffMs: Date.parse('2026-11-17T05:59:00Z'),
    grantedByEmail: 'teacher@school.org', teacherOfRecordEmail: 'teacher@school.org', grantedAtMs: 1000,
  }),
  ...extra,
});

test('a student reads the days they were marked absent, the amount and the new last day', () => {
  const said = describeExtensionReason(extensionReasonFromGrant(grant()), { classFinalAtMs: Date.parse('2026-11-17T05:59:00Z'), timeZone: TZ });
  assert.equal(said.why, 'You were marked absent on Mon, Nov 16 and Wed, Nov 18, so this assignment was extended by 2 class meetings.');
  // 05:59Z is still the evening before at school.
  assert.equal(said.when, 'Your last day to turn it in: Fri, Nov 20 (it was Mon, Nov 16).');
  assert.equal(said.text, `${said.why} ${said.when}`);
});

test('one day, three days, and staff wording', () => {
  const said = (dates, meetings, options) => describeExtensionReason(extensionReasonFromGrant(grant({ sourceAbsenceDates: dates, meetingsGranted: meetings })), { timeZone: TZ, ...options }).why;
  assert.equal(said(['2026-11-16'], 1), 'You were marked absent on Mon, Nov 16, so this assignment was extended by 1 class meeting.');
  assert.match(said(['2026-11-16', '2026-11-17', '2026-11-18'], 3), /on Mon, Nov 16, Tue, Nov 17, and Wed, Nov 18, so/);
  assert.equal(said(['2026-11-16'], 1, { who: 'student' }), 'Marked absent on Mon, Nov 16, so this assignment was extended by 1 class meeting.');
  assert.equal(said([], 1), 'This assignment was extended by 1 class meeting.', 'no day is invented');
});

test('a class date equal to the student\'s own is not called a change', () => {
  const said = describeExtensionReason(extensionReasonFromGrant(grant()), { classFinalAtMs: Date.parse('2026-11-21T01:00:00Z'), timeZone: TZ });
  assert.doesNotMatch(said.when, /it was/);
});

test('only the student\'s own facts leave a grant: no staff email, no reason for the absence, nothing extra', () => {
  const reason = extensionReasonFromGrant(grant({ excused: true, note: 'private', sourceAbsenceDates: ['2026-11-16', 'not a date', '2026-11-16'] }));
  assert.deepEqual(Object.keys(reason).sort(), ['absenceDates', 'assignmentId', 'finalAtMs', 'grantedAtMs', 'meetings']);
  assert.deepEqual(reason.absenceDates, ['2026-11-16']);
  assert.doesNotMatch(JSON.stringify(reason), /@|teacher|excused|private|s1/);
  assert.equal(extensionReasonFromGrant(null), null);
  assert.equal(extensionReasonFromGrant({ sourceAbsenceDates: ['2026-11-16'] }), null, 'a grant for no assignment is nothing');
});

test('the newest grant stands, and one taken back to nothing is not shown as an extension', () => {
  const first = grant({ grantedAtMs: 1, meetingsGranted: 1, sourceAbsenceDates: ['2026-11-16'] });
  const second = grant({ grantedAtMs: 2 });
  for (const order of [[first, second], [second, first]]) assert.equal(extensionReasonsByAssignment(order)['lesson-4'].meetings, 2);
  const takenBack = grant({ grantedAtMs: 3, meetingsGranted: 0, sourceAbsenceDates: [], shortenedAfterReview: true });
  assert.deepEqual(extensionReasonsByAssignment([takenBack, first, second]), {});
  assert.deepEqual(Object.keys(extensionReasonsByAssignment([first, grant({ assignmentId: 'lesson-5' })])).sort(), ['lesson-4', 'lesson-5']);
});

/* ------------------------------------------------- the Academic Deep Dive */

const { analyzeAssignmentCompletion, extensionRowsFor } = await import('../../src/platform/caseReview/completionAnalysis.js');
const ms = (value) => Date.parse(value);
const analyzed = ({ grants = [grant()], completedAt = null, override = { lateDueAt: '2026-11-21T05:59:00.000Z' } } = {}) => ({
  ...analyzeAssignmentCompletion({
    row: { assignmentId: 'lesson-4', title: 'Lesson 4', attendanceFinalAtMs: ms('2026-11-21T05:59:00Z'), effectiveFinalAtMs: ms('2026-11-21T05:59:00Z'), releaseAtMs: ms('2026-11-13T14:00:00Z'), classDueAtMs: ms('2026-11-17T05:59:00Z'), status: 'completed' },
    questions: [], attemptEvents: [], ledgerDocs: [], supportEvidence: [], practice: null, receipts: null,
    studentOverride: override, extensionGrants: grants, recovery: null, challenge: null, nowValue: ms('2026-11-30T18:00:00Z'),
  }),
  assignmentId: 'lesson-4', title: 'Lesson 4', completed: completedAt !== null, completedAt: completedAt === null ? null : { atMs: completedAt },
});

test('the Deep Dive lists each extension with its days, amount, dates and whether the added time was used', () => {
  const [row] = extensionRowsFor([analyzed({ completedAt: ms('2026-11-19T20:00:00Z') })]);
  assert.deepEqual(row.absenceDates, ['2026-11-16', '2026-11-18']);
  assert.equal(row.meetings, 2);
  assert.equal(row.previousFinalAtMs, ms('2026-11-17T05:59:00Z'));
  assert.equal(row.finalAtMs, ms('2026-11-21T05:59:00Z'));
  assert.equal(row.usedAddedTime, true);
  assert.equal(extensionRowsFor([analyzed({ completedAt: ms('2026-11-16T20:00:00Z') })])[0].usedAddedTime, false, 'finished before the class\'s own last day');
  assert.equal(extensionRowsFor([analyzed()])[0].usedAddedTime, null, 'no finishing time is not "no"');
  assert.deepEqual(extensionRowsFor([analyzed({ grants: [], override: null })]), [], 'no extension, no row');
});

test('two grants read as one extension: the first moved the class date, the last is what stands', () => {
  const first = grant({ grantedAtMs: 1, meetingsGranted: 1, sourceAbsenceDates: ['2026-11-16'], lateDueAt: '2026-11-19T05:59:00.000Z' });
  const second = grant({ grantedAtMs: 2, previousCutoffMs: ms('2026-11-19T05:59:00Z') });
  const [row] = extensionRowsFor([analyzed({ grants: [second, first] })]);
  assert.deepEqual([row.grants, row.meetings, row.absenceDates.length], [2, 2, 2]);
  assert.equal(row.previousFinalAtMs, ms('2026-11-17T05:59:00Z'), 'what it was before any extension');
});

test('a grant saved twice is one grant in the Deep Dive: its table and its timeline (2026-12-01)', async () => {
  const { buildCaseTimeline } = await import('../../src/platform/caseReview/caseTimeline.js');
  const first = grant({ grantedAtMs: 1000 });
  // As the server stored it: the same last day, which is by then also the cutoff it "moved".
  const again = grant({ grantedAtMs: 2000, previousCutoffMs: ms('2026-11-21T05:59:00Z') });
  for (const grants of [[first, again], [again, first], [first, again, grant({ grantedAtMs: 3000, previousCutoffMs: ms('2026-11-21T05:59:00Z') })]]) {
    const result = analyzed({ grants });
    const [row] = extensionRowsFor([result]);
    assert.deepEqual([row.grants, row.grantedAtMs, row.previousFinalAtMs], [1, 1000, ms('2026-11-17T05:59:00Z')], 'the first save, and what it moved');
    const entries = buildCaseTimeline({ assignments: [{ row: { assignmentId: 'lesson-4', title: 'Lesson 4' }, completion: result }] }).entries;
    assert.equal(entries.filter((entry) => entry.kind === 'attendance-extension').length, 1);
  }
  // A grant for another reason, between two alike, leaves all three: it was given again.
  const other = grant({ grantedAtMs: 1500, sourceAbsenceDates: ['2026-11-18'], meetingsGranted: 1 });
  assert.equal(extensionRowsFor([analyzed({ grants: [first, other, again] })])[0].grants, 3);
  // Another assignment's grant is never the one it repeats.
  assert.equal(extensionRowsFor([analyzed({ grants: [grant({ assignmentId: 'lesson-5' }), again] })])[0].grants, 1);
});

test('only the same last day, date, amount and days repeat a grant, and never one a review shortened', () => {
  assert.equal(repeatsExtensionGrant(grant(), grant({ grantedAtMs: 9, previousCutoffMs: 5, grantedByEmail: 'other@school.org' })), true);
  assert.equal(repeatsExtensionGrant(grant(), grant({ sourceAbsenceDates: ['2026-11-18', '2026-11-16'] })), true, 'the order of the days is not a difference');
  assert.equal(repeatsExtensionGrant(grant({ sourceAbsenceDates: ['2026-11-18', '2026-11-16'] }), grant({ sourceAbsenceDates: ['2026-11-16', '2026-11-18'] })), true);
  const differences = {
    lateDueAt: '2026-11-22T05:59:00.000Z', dateKey: '2026-11-21', meetingsGranted: 3, meetingsRequested: 3,
    sourceAbsenceDates: ['2026-11-16'], assignmentId: 'lesson-5', studentId: 's2', undetermined: ['2026-11-19'], resolved: false, shortenedAfterReview: true,
  };
  Object.entries(differences).forEach(([field, value]) => {
    assert.equal(repeatsExtensionGrant(grant(), grant({ [field]: value })), false, `${field} differs`);
    assert.equal(repeatsExtensionGrant(grant({ [field]: value }), grant()), false, `${field} differs, the other way`);
  });
  const shortened = grant({ shortenedAfterReview: true });
  assert.equal(repeatsExtensionGrant(shortened, shortened), false, 'a teacher\'s review is always its own record');
  [[null, grant()], [grant(), null], [undefined, undefined], [{}, {}], [grant({ lateDueAt: null }), grant({ lateDueAt: null })]].forEach(([a, b]) => assert.equal(repeatsExtensionGrant(a, b), false));
});

test('an extension from before the grant history still shows the days its own copy kept', () => {
  const [row] = extensionRowsFor([analyzed({ grants: [], override: { lateDueAt: '2026-11-21T05:59:00.000Z', extension: { dateKey: '2026-11-20', grantedAt: 5, meetingsGranted: 1, sourceAbsenceDates: ['2026-11-16'] } } })]);
  assert.deepEqual([row.absenceDates, row.meetings], [['2026-11-16'], 1]);
});

test('a student reads their own extensions only: the id is the signed-in one, and the fields are the model\'s', async () => {
  const { functionsDeclaration } = await import('./helpers/functionsBackendSource.mjs');
  const { executableSource } = await import('./helpers/sourceContract.mjs');
  const source = executableSource(functionsDeclaration('loadMyExtensionReasons'));
  assert.match(source, /const \{ studentId \} = requireStudent\(request\);/);
  assert.match(source, /collection\("grades"\)\.doc\(studentId\)\s*\.collection\(privacy\.ATTENDANCE_EXTENSION_GRANTS_COLLECTION\)/);
  assert.doesNotMatch(source, /request\.data/, 'nothing the request says chooses whose record is read');
  assert.match(source, /return \{ reasons: extensionReasonsByAssignment\(/, 'never the grants themselves');
});

/* -------------------------------------------------- the student's screens */

const { extensionWordsFor } = await import('../../src/platform/student/extensionWords.js');
const { buildWhatChanged } = await import('../../src/platform/student/whatChangedModel.js');
const lesson4 = { id: 'lesson-4', title: 'Lesson 4', status: 'published', classId: 'c1', assignedClassIds: ['c1'], releaseAt: '2026-11-13T14:00:00Z', dueAt: '2026-11-17T05:59:00Z', lateDueAt: '2026-11-17T05:59:00Z' };
const held = { 'lesson-4': { lateDueAt: '2026-11-21T05:59:00.000Z', extension: { dateKey: '2026-11-20', grantedAt: ms('2026-11-18T20:00:00Z') }, excused: false } };
const reasons = () => extensionReasonsByAssignment([grant()]);

test('a student\'s words name the days, the amount and the last day their other screens show', () => {
  const words = extensionWordsFor({ studentId: 's1', reasons: reasons(), assignments: [lesson4], byAssignmentId: held });
  assert.match(words['lesson-4'].why, /^You were marked absent on Mon, Nov 16 and Wed, Nov 18, so this assignment was extended by 2 class meetings\.$/);
  assert.equal(words['lesson-4'].title, 'Lesson 4');
  // A later control than the grant history's last day: the control is what they have.
  const moved = extensionWordsFor({ studentId: 's1', reasons: reasons(), assignments: [lesson4], byAssignmentId: { 'lesson-4': { ...held['lesson-4'], lateDueAt: '2026-11-24T18:00:00.000Z' } } });
  assert.match(moved['lesson-4'].when, /Tue, Nov 24/);
});

test('an accommodation\'s later deadline is the last day named, never the earlier extension', () => {
  // Middays: the sentence is in the device's own zone, as the card's date is,
  // so the days must be the same wherever this runs (CI is UTC).
  const supported = {
    ...lesson4, dueAt: '2026-11-16T18:00:00.000Z', lateDueAt: '2026-11-16T18:00:00.000Z',
    studentOverrides: { s1: { ...held['lesson-4'], supportFinalAt: '2026-11-25T18:00:00.000Z' } },
  };
  const words = extensionWordsFor({ studentId: 's1', reasons: reasons(), assignments: [supported], byAssignmentId: held });
  assert.match(words['lesson-4'].when, /Wed, Nov 25 \(it was Mon, Nov 16\)/);
});

test('nothing is said for work with no extension now, or that is excused', () => {
  assert.deepEqual(extensionWordsFor({ studentId: 's1', reasons: reasons(), assignments: [lesson4], byAssignmentId: {} }), {});
  assert.deepEqual(extensionWordsFor({ studentId: 's1', reasons: reasons(), assignments: [lesson4], byAssignmentId: { 'lesson-4': { ...held['lesson-4'], excused: true } } }), {});
  assert.deepEqual(extensionWordsFor({ studentId: 's1', reasons: {}, assignments: [lesson4], byAssignmentId: held }), {}, 'no reason is invented while they load');
});

test('What changed says why, and only for that extension', () => {
  const input = { studentId: 's1', classId: 'c1', assignments: [lesson4], controlsByAssignmentId: held, nowValue: ms('2026-11-19T18:00:00Z') };
  const item = (extra) => buildWhatChanged({ ...input, ...extra }).find((entry) => entry.kind === 'extended');
  const words = extensionWordsFor({ studentId: 's1', reasons: reasons(), assignments: [lesson4], byAssignmentId: held });
  assert.match(item({}).text, /You have more time on Lesson 4/);
  assert.equal(item({}).whyText, undefined, 'the line stands on its own until the reason loads');
  assert.equal(item({ extensionWordsByAssignmentId: words }).whyText, words['lesson-4'].why);
  assert.equal(item({ extensionWordsByAssignmentId: { other: words['lesson-4'] } }).whyText, undefined);
});
