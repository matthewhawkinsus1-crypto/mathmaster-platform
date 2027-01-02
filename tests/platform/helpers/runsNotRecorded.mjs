// recordScheduledRuns IS ON (functions/lib/scheduledRunRecord.js).
//
// As shipped, each pass of a scheduled job leaves one small record of itself
// (scheduledJobRuns): a write as it begins and one as it ends.
//
// Many proofs measure exactly what a job itself reads and writes, over a
// database of their own. Such a proof measures the job, not the record of its
// run. It stands recordScheduledRuns in as OFF, by name, through this helper,
// and every assertion in it stays exactly as it was. That is also the proof
// that the undo, a release with it off, behaves as before.
//
// What it does as shipped is measured where the record is the subject:
//   tests/platform/scheduledRunRecord.test.mjs (the record, and that a failed
//   or slow write changes nothing a job does), and
//   tests/integration/districtJobs/districtJobs.test.mjs (the emulator: each
//   of its fourteen jobs does with the record on what it does with it off, and
//   leaves one record).

import { createRequire } from 'node:module';

const requireFromFunctions = createRequire(new URL('../../../functions/index.js', import.meta.url));

/** recordScheduledRuns off, by name. */
export const RUNS_NOT_RECORDED = Object.freeze({ recordScheduledRuns: false });

/**
 * Stand it in as off until the returned function is called. A file whose cases measure what a job itself does
 * calls it once, before its first test:
 *   test.after(standInRunsNotRecorded());
 */
export const standInRunsNotRecorded = (records = requireFromFunctions('./lib/scheduledRunRecord.js')) => records.standInScheduledRunSwitchesForTest(RUNS_NOT_RECORDED);
