# The one WORKFLOW file for track 8: the teacher's pages on a phone, lanes A, B and C

`WORKFLOW-TEACHER-PHONE-CHECKS.patch`, sha256 `a010106264ecb7c5a602a3f1b8e563110378040fb68bc57e4511b9a61c6c9a61`. For the integrator to place. It changes `.github/workflows/student-teacher-journeys.yml` and adds one test, `tests/platform/teacherPhoneChecksInCi.test.mjs`. No app code.

**Place it AFTER lane A's 01 to 05, lane B's 06 to 12 with 12b and 12c, and lane C's C1 and C3 to C7.** Before any of them its test is red, because a check it names is not there. It replaces `WORKFLOW-TEACHER-PHONE-CHECK.patch`.

- **Four jobs, side by side,** because the eighteen checks take about twenty minutes in a row (`docs/ci.md`: split past about ten): `teacher-phone-grading` (6 checks), `-making` (5), `-class` (5), `-setup` (2). Limit 20 minutes each. They run when a pull request changes this workflow's area, as `teacher-new-view` does. The cost: about a minute of set-up for each job.
- **The test** reads the folder: every `teacherPhone*Journeys.mjs` runs in exactly one job, after a failure too, on the harness with the layout on. A new check that nobody wired is red.
- **When lane C's C8 (the Live room) lands,** its check goes into `teacher-phone-class` and its line under `WAITING` in the test comes out.
- **`newViewPhoneFaultsJourneys` (LC5)** is not here: it needs the plain harness, so its place is `teacher-new-view`.
- **Run so far:** 439 of 439 CI and workflow tests on lanes A, B and C together (`afc3f8d44` beneath); 6 breaks of the workflow, 6 red. It applies on the line's tip `a3d74e2c1`. **The four jobs themselves are running on the sealed rig; not to be placed before their result is written here.**
