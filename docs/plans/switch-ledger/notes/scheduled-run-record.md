# Scheduled run record (`recordScheduledRuns`, off)

One record per scheduled job run (`functions/lib/scheduledRunRecord.js`,
design `docs/plans/2026-12-22-scheduled-run-record-design.md`).

- **(b)** The recorder, the hook in `withEachDistrict`, and each job's
  `countRun()` / `runIsOff()` line. Off, `recordedPass` calls the handler and
  returns its own promise, `countRun` does not call the function it is given,
  and `runIsOff` does nothing.
- **(b)** Two `.catch` handlers became blocks so a swallowed failure can be
  counted; what they log and return is unchanged.
- **(c)** The imports.
