# Q107 / Q132: the weekly Path grades job run a second time for a week it has already published. Measured.

Asked by the lead (22 December 2026) before the owner relies on "a by-hand run on Sunday 10 January changes no grade". Emulator only (Firestore emulator, Google Classroom stood in by the My Path journey harness, which records every call). Not part of any patch.

**Stack:** the claims tip `7d8dd99b` + R5-PRE3 + R5-PRE4 + R5 + R6, as restacked locally (not yet gated): `scopeJobWalks` on as shipped, `stampNewWrites` on, `claimRequired` stood in off by name as the harness's other files do. The probe: [`secondRun.probe.mjs`](secondRun.probe.mjs), dropped into `tests/integration/myPathJourney/` and run as that suite runs. Its output: [`report.json`](report.json).

**Set up:** two classes with weekly Path sync enabled, three students each (one met the goal, one did one session and left a second unfinished, one opened My Path and did nothing). The second class is the first's records copied under new ids; the probe checks no copy lands on an original. The week is moved back to be the closed week.

| Run of `publishWeeklyPathGrades` | Classes run | Grades written to Classroom | Calls to Classroom | Our published records |
| --- | --- | --- | --- | --- |
| 1, the first publish | 2 | 6 (50, 23.34, 0 in each class) | 2 client, 2 find course work, 2 create course work, 6 find submission, 6 grade, 6 return | written |
| 2, again, nothing changed | 2 | **0** | 2 client, 2 find course work, 6 find submission (reads only) | every student's score, points and grade moment **byte for byte the same**; only `lastRunAt` and the two counts of the run change |
| 3, after a student finished the unfinished session late (through the real callables, after the week closed) | 2 | **0** | the same 10 reads | the same, byte for byte: the late session does not count (the grade is as of its first publish's moment) |
| 4, after a record of the closed week was changed to read as finished on time (as a correction to the data would) | 2 | **1**: that student, 23.34 to 36.67 | the 10 reads, 1 grade, 1 return | that student's record changes; the others are the same |

**So:** a second run for a published week writes no grade and changes no published record when nothing dated before the first publish has changed. It calls Classroom to read: once per class for the client, once per class to find the course work, once per student to find the submission. Work finished after the first publish does not move the grade. **A grade does move** if a record dated before the first publish's moment has changed since (run 4): the second run sends the corrected grade. That is the job's design (it is what Monday's own run would do), not something the by-hand run adds, but it is the one case where "changes no grade" is not true.

Not measured: a teacher's own edit in Classroom between the runs (the suite's `classWeek.test.mjs`, "a re-run, the Monday job, and a teacher's own edit in Classroom", holds that the job leaves it alone); a class whose week starts on Sunday; anything against Google itself.
