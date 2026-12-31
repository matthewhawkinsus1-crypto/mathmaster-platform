# The one WORKFLOW file for track 8: the teacher's pages on a phone, lanes A, B and C

**JOINING THE THREE LANES FIRST (this file goes on after them, and AFTER LANE C'S HELPER CURE: see "Place it" below):**

1. `src/platform/teacher/phone/phoneLayouts.js`: lanes B and C both add lines after `exams`. Keep both sides.
2. **One `gradeTransfer` line only.** Lane C's C1 adds it and its C6 changes it to bring a second sheet. Keep C6's, the one that names `filesPhone.css` and `teamsPhone.css`. **No unit test catches a mistake here** (tried; the TEAMS browser check should, not tried): with both left in, lint only warns ("Duplicate key"), and if C1's comes last the TEAMS tabs lose their layout on a phone.
3. `docs/plans/switch-ledger/src/platform/teacher/phone/phoneLayouts.js.json`: one record per state of the file, so the joined file needs a record of its own. **All three lanes in one landing: copy in the finished one from `../records-for-one-landing/` and skip the rest of this step.** Otherwise: **COMMIT the join first:** the ledger counts what is committed, and run before that `--prune` takes other lanes' records out. Then run `npm run ledger:switches -- --write-pending --prune`, give the new record box `b` with the text of the old ones, and run it again.

**TWO FILES HERE, PLACE ONE, NEVER BOTH:**

| Lane B's 15 (mathematics on a phone) | Place | sha256 |
| --- | --- | --- |
| is NOT beneath | `WORKFLOW-TEACHER-PHONE-CHECKS.patch` | `fc8570e268e7` READY |
| IS beneath | `WORKFLOW-TEACHER-PHONE-CHECKS-WITH-15.patch` | `aec46f990c19d8983d84d9bc5582afe818445c21444cc8542174944b2f1bc227` audit TAKE, 05:46 UTC. READY, once 15 is |

The second is the first with one step more in `teacher-phone-making`, "Mathematics in a lesson on a phone", 19 checks in all. The test in it is the same. Each is red in the other's place, as it should be. The Live room's file (`19a3cf57b2e1`) goes on after either, unchanged. With 15's second cut (`9f306264d17f`), all of track 8 together, tree `b0d82998c78a`: ledger 0; **the four jobs, sealed rig, 05:53 to 06:07 UTC, two at a time: 4 of 4, 20 of 20 checks,** `-grading` 4.7 minutes, `-making` 7.5 (1.6 of them the new check), `-class` 7.4, `-setup` 6.6; no mathematics font refused. With 15's first cut, tree `a7a633558cc4`: 613 of 613 phone, ledger and workflow tests; 6 breaks of the new step, 6 red. The whole suites were not run with 15. All below is about the first.

`WORKFLOW-TEACHER-PHONE-CHECKS.patch`, sha256 `fc8570e268e7e865e4a698d5f4fc151dc1876c683f86ac85984e12db398b55af`. (`a010106264ec` is WITHDRAWN: its test could let a waiting check stay out for ever, and a check whose failure is let through. The workflow part is the same.) For the integrator to place. It changes `.github/workflows/student-teacher-journeys.yml` and adds one test, `tests/platform/teacherPhoneChecksInCi.test.mjs`. No app code.

**Place it AFTER lane A's 01 to 05, lane B's 06 to 12 with 12b and 12c, and lane C's C1 and C3 to C7, AND lane C's `C7C-ONE-CLOCK-TESTS-ONLY.patch` (`77fc1316f832`, on `claude/lane-t08c-teacher-phone-live`; both pages read one clock, the words are compared exactly as before; audit TAKE, lane C's word 03:51 UTC. `4b80bf07282d` is WITHDRAWN): the audit's cure for three of lane C's checks (Class page, Files, Setup and Families), which go red when the phone page opens a minute after the laptop page. Without it `-setup` and `-class` fail by chance.** Before any of them its test is red, because a check it names is not there. It replaces `WORKFLOW-TEACHER-PHONE-CHECK.patch`.

- **Four jobs, side by side,** because the eighteen checks take about twenty minutes in a row (`docs/ci.md`: split past about ten): `teacher-phone-grading` (6 checks), `-making` (5), `-class` (5), `-setup` (2). Limit 20 minutes each. They run when a pull request changes this workflow's area, as `teacher-new-view` does. The cost: about a minute of set-up for each job.
- **The test** reads the folder: every `teacherPhone*Journeys.mjs` runs in exactly one job, after a failure too, on the harness with the layout on. A new check that nobody wired is red.
- **When lane C's C8 (the Live room) lands,** the test is red until its check has a step in `teacher-phone-class` and its line under `WAITING` is gone. C8 must bring both.
- **`newViewPhoneFaultsJourneys` (LC5)** is not here: it needs the plain harness, so its place is `teacher-new-view`.
- **Run so far:** 439 of 439 CI and workflow tests on lanes A, B and C together (`afc3f8d44` beneath); 9 breaks of the workflow and the folder, 9 red. It applies on the line's tip `a3d74e2c1`.
- **The four jobs, as CI would run them, sealed rig, one at a time, 31 December, 00:51 to 01:14 UTC: 4 of 4 pass, 18 of 18 checks,** no call to an outside address. `-grading` 4.4 minutes, `-making` 5.4, `-class` 5.9, `-setup` 6.4.
- **Again with everything in place,** lane B's 13 and 14, C7C, C8 and the Live room's step too, tree `dda85bb4b57f`, 03:13 to 03:26 UTC, two at a time: 4 of 4, 19 of 19 checks.
- **What the first run ran on:** lanes A, B and C put together here for the first time, on `afc3f8d44`.
- **The audit, 01:54 UTC: TAKE WITH CHANGES on `a010106264ec`** (`docs/handoffs/lanes/audit-t10.md` on `claude/lane-audit-t10`, `7862e396f`). Its change to the test is in this cut, with the one it offered; **its word on this cut, 01:59 UTC: TAKE** (page at `0bdf7207e`), to be placed only after lane C's clock cure, lane C's C7C. It ran the four jobs too, two at a time, and saw `-setup` red once by the clock.
- **Not run:** the whole suites on the three lanes together, GitHub's own runners.
