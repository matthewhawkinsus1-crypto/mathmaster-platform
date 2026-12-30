// WHICH SCHEDULED JOBS A CLOSING SKIPS, BY NAME (scripts/lib/maintenanceJobs.mjs;
// docs/plans/2026-12-28-maintenance-mode.md, section 6: "any skipped job is listed by name").
import test from 'node:test';
import assert from 'node:assert/strict';

import { listDeployableFunctions } from '../../scripts/lib/functionsInventory.mjs';
import { JOB_SCHEDULES, closedSpan, jobLines, jobsSkipped } from '../../scripts/lib/maintenanceJobs.mjs';
import { schoolTimeMs } from '../../scripts/lib/maintenanceMode.mjs';

const t = (text) => { const ms = schoolTimeMs(text); assert.ok(ms, text); return ms; };
const names = (from, to) => jobsSkipped({ fromMs: t(from), toMs: t(to) }).map(({ name }) => name);
const at = (ms) => ({ toMillis: () => ms });

test('the list is the deployed one: every job, with its own schedule', () => {
  const deployed = Object.fromEntries(listDeployableFunctions().functions.filter((entry) => entry.trigger === 'schedule').map((entry) => [entry.name, entry.schedule]));
  assert.deepEqual(Object.fromEntries(Object.entries(JOB_SCHEDULES).map(([name, job]) => [name, job.schedule])), deployed);
});

test('a job with a set time inside the closing is skipped; one that runs all the time only waits', () => {
  assert.deepEqual(names('2027-01-13 22:30', '2027-01-14 00:30'), []);
  assert.deepEqual(names('2027-01-14 03:00', '2027-01-14 03:30'), ['expireAskTeacherQuestions', 'purgeExpiredLessonImports']);
  assert.deepEqual(names('2027-01-13 22:30', '2027-01-14 05:00'), ['expireAskTeacherQuestions', 'purgeExpiredLessonImports', 'prunePlatformHealth', 'reduceStudentAnswerHistory'], 'in the order of the night');
  assert.deepEqual(names('2027-01-14 03:17', '2027-01-14 03:18'), ['expireAskTeacherQuestions', 'purgeExpiredLessonImports'], 'the closing minute itself is closed');
  assert.deepEqual(names('2027-01-14 03:00', '2027-01-14 03:17'), [], 'at the return time it is open');
});

test('the weekly grades: only a Monday at 07:00, summer and winter', () => {
  assert.deepEqual(names('2027-01-18 06:30', '2027-01-18 07:30'), ['publishWeeklyPathGrades']);
  assert.deepEqual(names('2027-01-19 06:30', '2027-01-19 07:30'), [], 'a Tuesday');
  assert.deepEqual(names('2027-06-14 06:30', '2027-06-14 07:30'), ['publishWeeklyPathGrades']);
});

test('the two nights the clocks change: each nightly job once, at its own time', () => {
  const night = ['expireAskTeacherQuestions', 'purgeExpiredLessonImports', 'prunePlatformHealth', 'reduceStudentAnswerHistory'];
  assert.deepEqual(names('2027-03-13 22:30', '2027-03-14 05:00'), night, 'an hour shorter');
  assert.deepEqual(names('2027-11-06 22:30', '2027-11-07 05:00'), night, 'an hour longer');
});

test('how long it was really closed: from its time to its opening; never, if nobody looked again', () => {
  const closes = t('2027-01-14 03:00');
  const MIN = 60_000;
  const record = (changes = {}) => ({ closed: true, kind: 'release', setAt: at(closes - 1500 * MIN), noticeFrom: at(closes - 1500 * MIN), closesAt: at(closes), reopensAt: at(closes + 60 * MIN), confirmedAt: at(closes - 5 * MIN), ...changes });
  assert.deepEqual(closedSpan(record(), closes + 20 * MIN), { fromMs: closes, toMs: closes + 20 * MIN }, 'opened by hand now');
  assert.deepEqual(closedSpan(record(), closes + 600 * MIN), { fromMs: closes, toMs: closes + 60 * MIN }, 'it opened by itself');
  assert.deepEqual(closedSpan(record({ kind: 'data' }), closes + 6000 * MIN), { fromMs: closes, toMs: closes + 720 * MIN }, 'work on records: 12 hours');
  assert.equal(closedSpan(record({ confirmedAt: undefined }), closes + 20 * MIN), null, 'it never closed');
  assert.equal(closedSpan(record(), closes - MIN), null, 'not yet');
  assert.equal(closedSpan(null, closes), null);
});

test('what is said: each skipped job with its time and what follows; and when none was', () => {
  const said = jobLines({ fromMs: t('2027-01-18 03:30'), toMs: t('2027-01-18 07:30') });
  assert.equal(said.length, 4);
  assert.match(said[0], /prunePlatformHealth, at 2027-01-18 3:41 AM\. .*next night/);
  assert.match(said[2], /publishWeeklyPathGrades, at 2027-01-18 7:00 AM\. .*by hand/);
  assert.match(said[3], /^The other 14 jobs/);
  assert.deepEqual(jobLines({ fromMs: t('2027-01-13 22:30'), toMs: t('2027-01-14 00:30') }), ['No daily or weekly job falls inside. All 17 jobs go on by themselves at their next time after opening.']);
});
