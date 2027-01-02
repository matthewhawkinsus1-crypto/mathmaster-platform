# The Monday list, closed and merged

**All 63 patches are on main** since 2 January 2027, 07:05 UTC: main `f53ee8e72f1da74497179b69b697ef8cd5b6b15a`, tree `261cd45ad920`, the end of `FINAL-LIST.tsv`. Nothing from this list is open.

**Not a deliverable.** The list closed on Friday 1 January 2027, 18:00 UTC. Each set goes to main as its own pull request, in this order; each is made on main after the one before it is there. This page says which patches, which tree each gives, and what was run on it.

Base: main `39c9edb0c258`. 63 patches, no clash. **End tree: `261cd45ad920`.** Every patch, its branch, its sha256 and the tree after it: `FINAL-LIST.tsv`. Apply each with `git apply -3 --index`.

| Pull request | Patches | Tree after it | Switch ledger, against the tree before it |
| --- | --- | --- | --- |
| 1. The keypad set, with `main-9` and `main-10`. **On main** since 2 January (`79087a5276b4`) | 16 | `1916d77183a1` | clean |
| 2. The new student view, with `main-11`, 19b, 57x, 19c and 19d. **On main** since 2 January (`39d45ba78f23`) | 25 | `6469ad86b0be` | clean |
| 3. The switch-on set, with the look-alike set. **On main** since 2 January (`f46240325025`) | 17 | `ca35b80d3408` | clean |
| 4. The export mend. **On main** since 2 January (`d70dfb3a1520`) | 1 | `e4135329d192` | clean |
| 5. The demo's patches 1 and 2. **On main** since 2 January (`17db22045680`) | 2 | `c54a79ac1c45` | clean |
| 6. The classic view is checked (tests only). **On main** since 2 January (pull request 1048, `c1cfe49fbc1f`) | 1 | `a709300a41d6` | clean |
| 7. Nothing on the graphing keys (19e). **On main** since 2 January (pull request 1048, `f53ee8e72f1d`) | 1 | `261cd45ad920` | clean |

**The ledger is clean only in this order.** Measured against today's main, the demo's tree is red: its hunks belong to screens the sets before it bring. So its pull request is opened when they are on main.

**After the close** six patches came in, each taken by an audit: first five, tests only. They change every tree after them; no other patch changed. The first two are last in the keypad set, for what its pull request showed in CI; the third is first in the new view's set, the fourth and fifth last in it.

- `main-9-GUARD-ON-CI-PLAYWRIGHT` (two files): without it every guarded browser script stops on CI's Playwright 1.55.0.
- `main-10-SDK-PROBE-FAILS-NOTHING` (five files): the database library's own question whether the network is up is still blocked and said, but no longer fails a run. Any other address still does.
- `main-11-A-HELD-FILE-WAITS-IN-THE-PAGE` (one browser script): on CI's Playwright the question script could stop half-way with "The object has been collected".
- `19c-SUPPORTS-CHECK-WAITS-FOR-TRANSLATE` (one browser script): the check looked for Translate a moment before it was offered. It now waits, and asks for Read aloud and Translate both, not for one of them.
- `19d-WEB-ADDRESS-JOB-IN-TWO` (the workflow and its test): the web-address job in CI took 23 to 25 of its 25 minutes. It is two jobs now; every step is kept and no limit is raised.

The sixth, `19e-NOTHING-ON-THE-GRAPHING-KEYS`, is the seventh pull request by itself, last in the order (the owner's Q1025). It changes what a student sees, so it is not tests only; no tree before it changes.

The six trees as the list closed: `4b5f75cb343e`, `240871cfe875`, `5e318f105eea`, `0a644ab1ec7a`, `c51c170b4713`, `d7572223fe2a`. With `main-9` alone: `3ff47d4cb7aa`, `bd552a154e4e`, `fbeff4fac107`, `9630ca6bb23e`, `200a9a42db04`, `fb5ed51eebb5`. With `main-10` too: `1916d77183a1`, `f4d91c88cb92`, `d47de585d0eb`, `6ecee9686ed9`, `6e79e55da89c`, `2e1afe3055ee`. With `main-11` too: `1916d77183a1`, `eb3def0c5324`, `71fb04752486`, `479508cc1cf6`, `84612a4ee9f8`, `bd3e3067376b`. With 19c too: `1916d77183a1`, `73fcd920c234`, `b49f7bf2aa15`, `3198cd74be39`, `63ade0af969a`, `804f32b3c087`.

**First load** against main, sign-in / student Home / teacher Home, compressed: **+340 / +2,195 / -27,422 bytes**.

## What was run

On `261cd45ad920`, the end tree, 2 January (the polish lane's run): platform suite 25,258 passed, 2 skipped, 0 failed. Here: 19e's own checks green; the whole question script 348 of 349, and the one red, a 60-second wait on a busy machine, green in 8 of 8 tries after.

On `a709300a41d6`, the tree after pull request 6, 2 January: platform suite 25,257 passed, 2 skipped; one test was red from a log file left in the folder by an earlier run, and is green without it. Lint without an error.

On `2e1afe3055ee`: the node test that `main-9` and `main-10` change, green.

On `d7572223fe2a`, the end tree as the list closed (without `main-9`):

- platform suite: 25,255 passed, 2 skipped, 0 failed; tools 2,165 passed; lint without an error.
- `firestore-certifications-districts`, with the demo district's rehearsal: green.
- `real-rules-browser`, with the demo district's walk: green, 7 steps. Database rules: 258 checks and 590 tests, all passed.
- CI's own `switch-ledger` job is red when this whole tree is measured at once against today's main. That is the order said above, not a fault of a patch: each pull request is clean against the one before it.
- All browser jobs of CI were started again on 1 January; begun again on `fb5ed51eebb5` (with `main-9`) with CI's Playwright 1.55.0, and carried on upon `2e1afe3055ee` `bd3e3067376b` (with `main-11`) and `a709300a41d6`. Ended 2 January: 97 jobs, 92 green here. The other five, four forced-colours jobs and Graph Feature Rush, are red on this machine only: CI shows all five green on main `39d45ba78f23`.

On `d2be595a9ad9`, which is the tree after pull request 4 without 19b (three test files):

- platform 25,233 passed, 2 skipped, 0 failed; tools 2,165; database rules 590.
- 97 browser and emulator jobs of CI, 89 green at the first or a repeated run. The 8 others:

| Red | What it is |
| --- | --- |
| four forced-colours jobs, and one scene of Graph Feature Rush | red on this machine on main too; not confirmed here, CI must show them |
| the secure Test step of the new view | the check read a count about 0.1 s too early, in either view; mended by 19b, then 8 of 8 green |
| Log Out from full screen on a laptop | the check looked at once, the browser needs up to 26 thousandths of a second; mended by 19b |
| a whole Live Challenge, its second lobby | seen once: the teacher's console did not count the student within 15 s. Not again in 10 more tries. **Unexplained.** These patches do not touch the console, its rules or its server code |

All browser jobs above used this machine's newer Playwright, not CI's 1.55.0. So they do not show that a job is green in CI.

Whole, on `7f01064137d2` with the classic view mend: `newStudentViewPlaces` 522 checks and `blankSubmit` 217, all green.

## Test names against main

The platform suite has 25,081 tests on main and 25,257 here: 202 names are new, 26 are gone. No test file is gone. Each of the 26 has a successor in the new ones: most said "ships off" and now say "ships on", the others were renamed with what they check.

<details><summary>The 26 names that are gone</summary>

- App.jsx reaches the new view in one folded statement, straight after the shell is made
- NEW_STUDENT_VIEW is off as shipped, and the build folds it
- RECORD ONLY: the entry gains the count of right answers by DOK and nothing else, and no screen changes
- a browser with no full screen, or one that refuses the press, gets no button
- as shipped (recommendations off), every caller is refused before the database is read
- both switches ship OFF, the build reads the same constants, and the rule does nothing without the recording
- it ships off, for the server and for the build
- it ships off: no tab, no address, and the build folds it out
- large text and high contrast reach the frame's own sizes and edges
- large text reaches every size the page sets for reading, and high contrast still shows the chosen tab
- not opted in reads off: no key, another value, blocked storage, no student
- not opted in, opens the link, is opted in on the next load (and the reverse with ?classic=1)
- off as shipped
- opting out removes the key, so "never opted in" and "out" are the same
- pass3-student-journeys and pass3-student-journeys-2 run each driver once between them, each within the limit the one job had
- shipped off: the handler's own promise comes back, no count is worked out and nothing is touched
- shipped off: the switch is false, and the grader reads exactly what it read before
- student-teacher-journeys.yml pass3-student-journeys runs teacherWorkflow/assignmentChromeJourneys, teacherWorkflow/studentNameJourneys, teacherWorkflow/fullStudentRecordJourneys, teacherWorkflow/draftSaveNoticeReloadJourneys, teacherWorkflow/phoneSaveLineJourneys (teacher)
- student-teacher-journeys.yml student-replays runs stepAlgebraReplay, radicalReplay, planeReplay, divisionReplay (plain)
- switched on: the 21 rows, audit three's pairs and the nested font groups, the same in every grader
- the chrome throws while drawing: today's screen is untouched and the device's opt-in is cleared
- the key carries the student, so a second student on the same Chromebook starts on today's view
- the switch is off as shipped, and every place that offers, saves or draws notes asks it first
- the switch is off as shipped, and the build is given the same constant
- the switch is off as shipped, and with it off the review asks about nothing
- today's Home has one new statement, folded away, and imports nothing of the new view (slice 4)

</details>
