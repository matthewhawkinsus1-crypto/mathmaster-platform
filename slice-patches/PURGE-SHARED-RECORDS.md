# PURGE-SHARED-RECORDS.patch: the student purge's plan equals its run

**Superseded: `PURGE-DELETION-LEFTOVERS.patch` contains this one. Take that instead.**

On main `0d0883f236ff`. sha256 `d0e19e44da46cf41f0e7622898d38532c74154f95a59bbf581b186dd30b3097c`; applied to main it gives tree `fd0f189de17177030b7e83aedc8fb646d397c96a`. Emulator and made-up data only. Not part of the preview: it is kept here for the audits.

| Point | What changed | Held by | On main |
| --- | --- | --- | --- |
| 1. Rewards jobs: plan cumulative | the dry run settles each shared job for all planned students, with the run's own function | deletion suite 48; purge suite 39 | red |
| 2. teamsSyncClasses gradebook, reportCard, mirror | the same | deletion suite 51 | red |
| 3. `--verify` line 4 | passes when the plan is right; when the run deleted more than planned, still fails, but gives that as the cause and not a missing receipt | purge suite 39, 41 | red |
| 4. Cleanup in a transaction | one transaction per job, judged as it is when written | deletion suite 50; `liveChallengeRewards` 17, 18 | red |
| 5. One sign-in account on two rows | counted once | deletion suite 52 | red |
| 6. Plans made ahead for several classes | CAN differ. Documented, not fixed: make each plan after the run before it; the run says so when it may be the cause | purge suite 41 (red); deletion suite 54 (green: it states the limit) | |
| 7. Jobs with no `studentIds` | they exist: a match that gave no award. Reported as "names nobody" at the plan and at `--verify`. One that names a planned student where the deletion does not look is warned of, and line 3 fails on it | purge suite 39, 40 | red |
| Receipt | `sharedRecordsDeleted`: per record deleted, how many held a place in it and how many of them were outside the plan; an outsider's award in a deleted job is a FAIL | deletion suite 53; purge suite 39, 42 | red |
| An outsider's award is never lost | the run already kept it, except in the race of point 4 | deletion suite 49 | green (goes red when the rule is broken) |

Other shared records with the same blind spot: none found beyond the two kinds above.

A plan made before this patch keeps its short count. Make a new plan; do not run the old one.

Seven deliberate faults, each caught by at least one of the new tests: settled always rewritten; settled always deleted; a job deleted while an outsider's award is left; outsiders miscounted; copies not settled; an account counted twice; the job written from the query and not from the transaction.

Changed tests: the "batches below the write limit" test is now "one job, one transaction" (there is no batch left to fill), and one list in `studentPurge.test.mjs` gained the new information line.
