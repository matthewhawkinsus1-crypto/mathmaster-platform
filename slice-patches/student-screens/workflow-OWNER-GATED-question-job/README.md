# pass3-student-screens becomes two jobs: PROPOSED, NOT APPLIED, the owner's yes by number

**For the owner, in plain words:** One group of automatic checks of the student screens has grown close to its 35-minute
limit; this lets its longest check run on a second machine at the same time, so nothing is dropped, nothing a student or
teacher sees changes, and the answer comes sooner.

`WORKFLOW-SPLIT-PASS3-STUDENT-SCREENS.patch` (hashes in `SHA256SUMS`): the workflow and the two tests that list
CI's steps, together, because the tests are red without the workflow. Then
`WORKFLOW-SPLIT-THEN-ONE-TEST-LINE.patch`, a test only. **`pass3-student-question` is a new check name**,
for the list of required checks if that list names jobs.

## What moves

| Job | Steps | Limit |
| --- | --- | --- |
| `pass3-student-screens` | the ten others: submitNotQueued, toolDraftSyncSweep, matrixLabFeedback, day1SystemsJourney, newViewsSchoolHeights, day2NonuniqueJourneys, newStudentViewFrame, newStudentViewScreens, maintenanceNotice, newStudentViewGrades | 35, as now |
| `pass3-student-question` (new) | newStudentViewQuestion alone. It starts its own server, so the job starts none | 35, as now |

Every command is the one it was and runs once. One setting differs: the question frame check is first in its job now, so
it no longer says to run even if a step before it failed. If it outgrows its job, its own `--part` divides it.

## Minutes

**On this lane's machine, undivided:** 2,127 and 2,169 seconds of steps on two trees (36 minutes), the question frame
check 1,059 and 1,069 of them. **Divided**, the two side by side
(30 December, 23:02 to 23:22 UTC, sealed rig, no alarm, tree `33a7742af94e`): `pass3-student-screens` 19 minutes 32
seconds, `pass3-student-question` 18 minutes 12 seconds.

**One step failed in that run, and is to be run again before this is called ready:** the closing notice and closed screen
(`maintenanceNotice`), in `pass3-student-screens`: on the phone the closed screen did not come within 30 seconds. The nine
others and the question frame check passed. The same step passed in all three undivided runs. It starts its own server,
and its commands and settings are not changed here. The cause is not known yet. It stopped early, so a full run of that
job is about half a minute longer than the time above.

**On CI's own machine** (eight runs of 28 to 30 December, before the four new steps): the question frame check 542 to 795
seconds, the other six together 561 to 626, setting up 38 to 65. The four steps the launch list adds
(newViewsSchoolHeights, newStudentViewScreens, maintenanceNotice, newStudentViewGrades) have not run on CI on this line;
they are 327 seconds here, and CI has taken about 7/8 of this machine's time on the steps both have run, so about 285.
From the slowest of each:

| | CI, worked out |
| --- | --- |
| undivided, with the four new steps | about 29 and a half minutes of 35 |
| `pass3-student-screens`, divided | about 16 and a half |
| `pass3-student-question` | about 14 and a half |

So undivided it should still pass on CI. The split is for room, not a mend of something failing.

## Where it applies

Plain `git am`, alone or after track 3's `WORKFLOW-01` to `04` (row 63 divides the other job, `-2`; the two do not meet).

| On | After the split | After the one test line: END |
| --- | --- | --- |
| track 3's end `48cb80b8d047` | `196fead7adcc` | `0287d7674bee3424998e00b2cf9e348a041dee25` |
| the same after WORKFLOW-01 to 04 (`59a6b1e15db2`) | `ea509bcd0b4b` | `50075240b592221a77702fe06a99a81e24fa8217` |
| this lane's end `f8e9426c8788` | `9a20a4bd5ac4` | `c050f491495e6ed645b8d146804406e5fd01f4d2` |
| the same after WORKFLOW-01 to 04 | `33a7742af94e` | `59cfdde520a73c2e82d45367e219e2ab28fb6a45` |

It needs the launch list's four new steps under it: it does not apply on today's `main`, which has neither them nor the
time problem. Ledger from `23f5bdcca` on the last: 0.

## Checked

The two tests pass on all four ends; the 639 tests in files that read the workflows or the planner pass on the last.
Broken on purpose, each red: a dropped step, a step in both jobs, a 45-minute limit, no server for the ten, a step that
stops when the one before it fails, a changed command, no browser, the tests without the workflow. **One is not red:**
the workflow without the new test lines; so the file is one piece.

**Audit (student-polish auditor, 30 December, 23:34 UTC, `docs/handoffs/lanes/audit-r30-ci-split.md` on
`claude/lane-audit-t15c`): TAKE** of the split, `4f515c1f1dc4`. It found that `if: false` on the new job, or on its step,
turned no test red. The second file holds both in one line, each red when tried; the audit is asked to read it. The
timing runs were on the split's tree `33a7742af94e`; the second file changes no workflow and no browser check.
