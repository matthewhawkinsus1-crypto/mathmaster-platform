# A record that each scheduled job finished (design, no code)

**The gap, checked on main `4d3a1e29f`.** `withEachDistrict`
(`functions/lib/districtRequest.js`) writes nothing when a pass succeeds. A
failed pass is logged and thrown, so Cloud Scheduler records it. Nobody is told,
because no alert is set up yet (`2026-12-22-monitoring-proposal.md`; its alert 4
would catch a thrown failure). A job that simply stops running raises nothing.

## The record

`scheduledJobRuns/{district}__{job}`, **one per job per district, overwritten**.
Fields: `job`, `district`, `lastFinishedAt`, `lastFailedAt`, `lastErrorCode` (a
code, never the message), `durationMs`. No student or staff data. Server only.
16 documents a district, so nothing to expire.

A document for every pass is the other choice. It keeps history, needs a 30-day
time-to-live policy, and adds about 180,000 documents a district a month. The
log already holds history, so this is not worth it.

## Writes per day, per district

By the schedules in the code there are about 6,000 passes a day, 4,320 of them
from the three jobs that run every minute.

| Choice | Writes a day |
|---|---|
| Write after every pass | about 6,000 |
| **Recommended:** a success at most once an hour per job (remembered by the instance, no read); every failure | about 260, more when instances restart |

## Where it is written and what it costs in time

In `withEachDistrict`, after each district's pass, so no job changes. One
awaited write on the passes that write, none on the rest (not measured; a single
Firestore write is usually tens of milliseconds). A failed record write is
logged and never fails the job. A record must be written for a failed pass too,
including a district refused before its pass.

## Who reads it

- **Readiness line** (the next free number): "each job finished a pass in the
  last 26 hours". The weekly job needs **8 days**, or the line is wrong six days
  in seven. NOT READY names the job and district. A job with no record yet reads
  NOTED for its first period.
- **Alert.** The monitoring proposal keys on logs and cannot read a record. Have
  one daily job read the records and log one `scheduledJobStale` line at ERROR,
  and add it as an alert there. If the scheduler itself stops, that job stops
  too; the proposal's alert 5 covers that case.
- **Administrator: no sentence.** The company is told, not the school. The
  school cannot act on it.

## Switch

Behind a switch, shipped off (`recordScheduledRuns`): off means no write and no
new read. The readiness line reads NOTED while it is off.

## What it does not catch

A job that catches its own per-item errors and returns is recorded as finished.
"Finished" is not "did all its work".

## As built (26 December 2026)

Built as the integrator asked, which differs from the above:

- **A record for every run,** not one per job, so a job that ran too few times
  shows. About 6,250 records a day a district, kept 14 days: about 87,500
  documents. Each takes two writes (about 12,500 a day a district).
- `scheduledJobRuns/{random id}`: `job`, `district`, `startedAt`, `endedAt`,
  `durationMs`, `outcome` (`started`, `ok`, `partial`, `failed`, `off`,
  `refused`), `counts`, `errorCode`, `expireAt`.
- Created as `started` when the pass begins (not waited for), then set over
  when it ends (waited for at most 2 seconds). Neither ever fails the job. A
  run killed part-way stays `started`.
- **Read by** `node scripts/scheduled-runs-report.mjs --project <id>
  --district <id>`: MISSING, FAILED and TOO FEW by name. It costs about one read
  per run of the last 26 hours.
  - MISSING: a daily or weekly job has no run since it last came due in its own
    time zone (called 15 minutes after).
  - FAILED: a run failed, counted something failed or refused, ran past its
    time limit, or is still `started` after it.
  - TOO FEW: under 9 in 10 of the scheduled runs, or a repeating job went more
    than 3 intervals without starting, inside its hours.
- **Not built:** the readiness line, the alert and the daily staleness job.
- **Not recorded:** a pass that never started because the list of districts
  could not be read (MISSING, or a gap).
- **Deploy apart from the code:** the time-to-live policy on `expireAt`
  (`firestore.indexes.json`). Without it records are kept. No rules change: the
  rules already refuse every browser.
