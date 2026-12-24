# The student purge: what its students share (plan equals run): why each box

Cut on `main` `0d0883f236ff`. Every hunk is (d), a fix: no switch is involved, and each changes only a permanent deletion, which only the root administrator (`permanentlyDeleteStudent`) or the operator's `scripts/purge-students.mjs` runs.

The cause (the scratch rehearsal of 2026-12-23, confirmed by audit seven): a dry run previews one student at a time and writes nothing, so no student sees a shared record as the students before leave it. The plan said 1 rewards job deleted and 32 rewritten; the run deleted 33. The run was right.

- **`functions/lib/studentDeletionShared.js` (new)**: the deletion reports here each record its students share that it changes. After the last student of a dry run, `settle` gives each record two or more of them share the one outcome the run gives it, asking the run's own functions (`jobWithoutStudent`, `teamsCopyWithout`). It also holds the sign-in accounts a dry run has counted, and, in a real run, how many held a place in each shared record deleted and how many of those were outside the plan: numbers.
- **`functions/shared/liveChallengeClassPoints.mjs`**: `cleanupStudentLiveChallengeAchievements` reads and writes each job in its own transaction. Before, a write to the job between its query and its batch was lost (an award of a student not in the plan among them, or the whole job deleted). What it does to a job is `jobWithoutStudent`, as before, and pure. The old test of the 450-write batches is now "one job, one transaction": there is no batch to fill.
- **`functions/lib/studentSharedRecordScrub.js`**: what is done to a copy of TEAMS's page is `teamsCopyWithout`, moved out unchanged and pure; `onCopy` is told of each copy changed.
- **`functions/accountsFunctions.js`**: passes the batch's record through, and in a dry run counts a sign-in account once however many planned rows name its address. `permanentlyDeleteStudent` passes none and is as it was.
- **`functions/lib/studentDeletionBatch.js`**: settles the dry run's `byCollection`; a real run answers `sharedDeleted`. Each student's own dry-run counts stay what a deletion of that student alone would do.

Which records can differ between plan and run: the rewards jobs, and the `teamsSyncClasses` gradebook, reportCard and mirror copies (one planned student's row naming another). No other shared record is deleted by the last student out; the others are rewritten whoever is taken out.

Plans made ahead for several classes: a job shared by students of two plans is rewritten by the first run and deleted by the last, so a plan made before the first run is short there. Not fixed, because a plan cannot know which other plans will run: the runbook says to make each plan after the run before it, and the run says so when it may be the reason for a mismatch. What is deleted is right either way.

A rewards job with no `studentIds`: every writer on main fills the list from the job's awards, so today's jobs without one hold no award (a match that gave none). The deletion's comment records an older version that could write a job back without the list. The tool counts the jobs that name nobody, and warned of any that names a planned student where the deletion does not look; `--verify` line 3 fails on such a job. (Later the same day the deletion was made to look there: `student-deletion-leftovers.md`.)

Held by `tests/integration/studentDeletion` and `tests/integration/studentPurge` (39 to 42), and `tests/platform/liveChallengeRewards.test.mjs`, red on `main` except the test that no outsider's award is lost by the run itself and the two-plans test, which describe what already held.
