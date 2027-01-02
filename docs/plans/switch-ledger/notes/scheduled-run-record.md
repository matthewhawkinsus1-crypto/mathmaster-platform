# Scheduled run record (`recordScheduledRuns`; it came off)

One record per scheduled job run (`functions/lib/scheduledRunRecord.js`,
design `docs/plans/2026-12-22-scheduled-run-record-design.md`).

- **(b)** The recorder, the hook in `withEachDistrict`, and each job's
  `countRun()` / `runIsOff()` line. Off, `recordedPass` calls the handler and
  returns its own promise, `countRun` does not call the function it is given,
  and `runIsOff` does nothing.
- **(b)** Two `.catch` handlers became blocks so a swallowed failure can be
  counted; what they log and return is unchanged.
- **(b)** The counts audit seven asked for. `retryPendingLiveChallengeAchievementJobs`
  and `runLiveChallengeFinalizationEffects` now have their results kept in a
  name so they can be counted; nothing else reads it.
- **(c)** The imports.

## The switch on, as a patch of its own

**(a)**; Q914. Nobody in a school sees a change. Each scheduled job leaves one small record a run: its name, when it ran, how it ended and its counts; no person. About 6,250 records a day for one district (12,500 writes). `node scripts/scheduled-runs-report.mjs` reads them.

It needs a server release. The rule that deletes a record after 14 days is in `firestore.indexes.json` and is deployed apart from the code, first: without it the records are kept. To turn it back: the constant to false, and a server release.
