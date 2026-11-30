// Why a student's deadline moved, in words (owner 2026-11-30): what a student
// and their family read, and that nothing staff-only reaches them.
import assert from 'node:assert/strict';
import test from 'node:test';
import { buildExtensionGrantRecord } from '../../functions/shared/assignmentPrivacy.mjs';
import { describeExtensionReason, extensionReasonFromGrant, extensionReasonsByAssignment } from '../../functions/shared/extensionReasons.mjs';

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
