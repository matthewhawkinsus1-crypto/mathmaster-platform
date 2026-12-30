# Lane: the made-up school filled (track 1b, Q691)

Branch `claude/lane-demo-school-filled`. Base `c7d76ab2144fbb693adca84636d7f500e1953a82` (tree `eb25ffd68496`). Newest first.

## 30 December 2026, 12:00 UTC: the ten apply on the launch line, as lane 1a cut them

Rebuilt from the pushed files alone: `claude/lane-after-release-set`, then `slice-patches/track-demo-on-launch-line/` on `claude/track-demo` (`d082e0e83`). Every sha256 there checks.

| Base | Base tree | End tree | |
| --- | --- | --- | --- |
| `af75ff2df5c7` with 02 to 45 | `6b749e4c8a91` | `65ccb558d583` | all 18 trees as lane 1a states them |
| `af75ff2df5c7` with 02 to 33b | `eb7a89040faf` | `bdfa8dcedba4` | all 18 trees as lane 1a states them |
| **The newest line, `0a79d6cda89c` with 02 to 52** (moved since the cut) | `1d456c1f318e` | `94aef0d0a377` | all 18 apply, in order, with no change |

- **Take the ten from lane 1a's folder on that line, not from here.** Eight are the same bytes. 01 (its 07) and 04 (its 10) are its own cuts, because lines around them moved; their added and removed lines are this lane's, every one.
- **On the newest line's end, `94aef0d0a377`:** the demo's tests 103 of 103, by the clock and at three other times (29 December 23:50, 30 December 00:20, 1 March 17:00 UTC); the administrator's walk, 36 of 36 steps; the switch ledger exits 0. **Not run there by this lane:** the whole suite and CI's browser jobs, which lane 1a runs on `65ccb558d583`.

## 30 December 2026, 11:52 UTC: DONE. On the end tree `6a5a6604a05f`, no red is this lane's

| Run | Result |
| --- | --- |
| Whole suite, normal clock | 25,366 platform tests pass, 0 fail, 2 skip themselves; `tests/tools` 2,165 of 2,165 |
| Whole suite, clock shifted to 2026-12-29T23:50Z | 20 red in seven files, none of them this lane's, none caused by it (below) |
| The demo's own tests | 45 of 45 at six clock times, here and on the demo line with 07B and 07C (`6f754c38ba3a`) |
| The demo's walk | 36 of 36 steps |
| Access rules; the 18 plain checks, the ledger among them | green |
| First load | +0 / +0 / +0 bytes |
| Browser jobs, the 60 | 55 PASS, 5 red, none this lane's (below) |
| Browser jobs, extra | `live-challenge-option-b`, the 8 of `work-view-stage-4-certification`, `path-tool-browser-contract`, `systems-substitution-browser`, `question-family-cases-browser`: 12 of 12 PASS |
| Browser jobs, CI's other 16 for this change (all `student-teacher-journeys`) | 16 of 16 PASS, 10:18 to 11:50 UTC: `teacher`, `teacher-case-review`, `teacher-drafts`, `question-editor`, `district-id`, `honors-ccmr`, `radical-server-grading`, `submit-and-finish`, `private-controls`, `restored-draft-focus`, `step-algebra-operand`, `app-urls`, `student-grade-journeys`, `pass3-student-journeys`, `pass3-student-journeys-2`, `teacher-new-view` |
| **CI's 76 browser jobs for this change, together** | **71 PASS, 5 red, all run on this tree** |

**The five red browser jobs:**

- **`full-platform-suite/real-rules-browser`: red on the base, green with the base's cure.** `newClassJourney.mjs:118` waits for a `pattern` that `4f978af2d` took off the student ID box. With `REAL-RULES-STUDENT-ID-BOX.patch` (sha256 `5b8824ff74ac...`, on `claude/lane-new-district-setup`) on top, tree `338b0616c0a9`, the whole job passes, 8 of 8 commands. **On this base that patch must go beside 01 to 08.** `main` never lost the attribute.
- **The four `theme-certification/forced-colours` jobs:** only `forcedColorsSelfTest.mjs`, `math-fixed-colour light found nothing`: the row in the rig's `KNOWN-LOCAL-RESULTS.md`, red on `main` in this container and green on CI. `forcedColorsCertification.mjs` passes in all four.

`interactive-capability` and `pass3-test-cycle-rich-tools` were cut off once by a pause of the queue; every command in both passed on this tree, in two runs.

**The seven red files, each run again with a mended clock tool, on the end tree and on the base:** `classroomCheckpointScans`, `teamsExtensionAdapter`, `canonicalRecordReconciliation`, `stepAlgebraOperationEdit` and `toolDraftPersistence` are green on both (the tool had overridden tests that set their own clock). `ciPlan` has the same one red on both: it starts a child process the shift does not reach. `districtWrappedTestCycle` runs out of memory on both, only under the shifted clock; why is not known, so that file has no evening result here.

**Audit two, 02:21 UTC:** TAKE on 07B and 07C, on condition of this suite and the browser jobs.

## 30 December 2026: a browser job red, and it was mine. Mended by 07C; checks running on the new end

**`work-view-browser-matrix/work-view-matrix`, red on `cd27235803d7`** at "Certify IndexedDB reload recovery": `page.goto: net::ERR_ABORTED`. The steps after it were skipped there; all pass on the new end. **Cause:** `demoDistrictPage.js` imported `virtual:demo-district`, a name only the teacher harness's own server knows. The app's own server reads every page under `tests/` before it starts, and stopped there; a dependency was then prepared late and the page reloaded while it was being opened. **Shown with the server alone:** the base reads clean, the school with 07B fails, with 07C it reads clean. It has been there since 01. The shipped app never had it.

| Place | Patch | sha256 | Tree after it |
| --- | --- | --- | --- |
| after 07 | `07B-NO-TWO-CLASSES-ALIKE.patch` | `42034330f78931980dacd06b9f523466e2627c0697eb5f0f36f4d85285bd4202` | `c58b02ca4d8e` |
| then | `07C-FOUND-BY-EVERY-SERVER.patch` | `c316699f9e5d681bfbd5542f667607b62350d4edb329ce37c1993363b60d1954` | `2810da228b3b` |
| then | `08-OWNER-GATED-DEMO-EXPERIENCE.patch`, the same bytes | `d605d4231f3fd11f752c49f89ee714bfd2b052ec329e0c587f05d9534322e657` | **`6a5a6604a05f`, the end** |

**Every server in the repository, started one at a time (22 configurations):** without 07C, 13 fail that first reading, the app's own `vite.config.js` among them; with it, all 22 are clean. **The shipped app:** a production build has 3,613 modules, none from `tests/`, with and without 07C.

**The browser jobs outside this lane's 27 were wrongly called unaffected** (tables below). Most of them start one of those 13 servers. Of CI's 76 for this change, 60 are to run on the new end: the two work-view jobs first, the other 58 after the suites. The remaining 16 start only the teacher harness's own servers and ran green on `cd27235803d7`; those servers read clean before and after.

On the demo line, 07B then 07C apply unchanged after lane 1a's 16 (`662a74952250`), giving `6f754c38ba3a`. A new check holds that no file of the harness imports a name of that kind.

## 30 December 2026: a test that went red by the hour, mended by a ninth patch, 07B

Lane 1c found `demoSchoolAdministrator.test.mjs`, "no two classes do alike", red at 23:50 UTC and green at 00:20. The test has a date of its own, but `src/masteryEngine.js` weighs an answer by its age on the computer's clock. **Holding the clock was not enough: held at the test's own date it was always red.** Three of the 13 classes really had the same middle score (88), and two more shared 74.3 in the evening. No screen found prints a class's middle score (read in the source, not opened).

| Place | Patch | sha256 | Tree after it |
| --- | --- | --- | --- |
| after 07 | `07B-NO-TWO-CLASSES-ALIKE.patch` | `42034330f78931980dacd06b9f523466e2627c0697eb5f0f36f4d85285bd4202` | `c58b02ca4d8e` |
| then | `08-OWNER-GATED-DEMO-EXPERIENCE.patch`, the same bytes | `d605d4231f3fd11f752c49f89ee714bfd2b052ec329e0c587f05d9534322e657` | `426f44e8e979` (07C now comes between) |

- **On the demo line** it applies unchanged after lane 1a's 16 (tree `662a74952250`), giving `8a9d7f814ae1` (before 07C).
- **The numbers** (`level` in `demoDistrict.js`): seven classes moved, middle at 17:00 UTC on 20 January before and after: Whistlemoor 2, 88 to 83; Lindenfold 1, 88 to 90; Ravenquay 1, 87 to 86; Ravenquay 4, 77 to 76; Estermoss 5, 73 to 68; Fernmoor 4, 74 (moved so it stays clear in the evening); Navarro's Algebra I Period 5, 79 to 72. **The other six are the same, byte for byte,** with Estermoss Period 2, which the script opens. None of the seven is named or numbered in the demo script, the guides or the training guide.
- **By the hour:** 328 moments, every day from 26 October to 14 June with the hour moving on, and four whole days: no two alike, and never less than one whole point between two.
- **The tests:** both that work scores out (`demoSchoolAdministrator`, `demoSchoolFilled`) hold the clock at their date; the strict check is as it was. A new check holds all 13 apart at three hours on three days, by half a point or more. Two classes put back on their old level: red. The evening pair put back: red.
- **Red times:** the lane's own runs before this were green by luck of the clock.

## 29 December 2026: TAKE from audit two. The whole suite is green on the end tree; the 27 browser jobs are running on it

Claimed at 20:26 UTC; the files found later were claimed at 21:04, after I had changed them, which is the wrong order: the claim comes first. Eight patches in `slice-patches/demo-school-filled/`, in this order, cut on `c7d76ab2144f`:

| Patch | sha256 | Tree after it |
| --- | --- | --- |
| `01-MADE-UP-SCHOOL.patch` | `b2677f2ea0427fa1c552dfdf5e996a5c211839b4c2347f4ab3dd86d30c5ff5d6` | `9236ee0bb3dd` |
| `02-NAMES-SIZES-SPREAD.patch` | `caf74996ecf56336403de9c52b456816b2a91bcf38cc4c6e0ec738a2a2bc8324` | `e977c7a65cc7` |
| `03-DAILY-RECORDS.patch` | `9429fb652d24b9749b888eeb9018f30eca735eb75a3b320775a6b18ad2e46944` | `4218709c7bd3` |
| `04-TEST-AND-CHALLENGE.patch` | `08349fa5c48acad32c890cd8629dfa04192b21c3850d0c3f4f024ba1f3247c65` | `f45683e5bd6c` |
| `05-KEPT-APART-PROOF.patch` | `46c2c475884c85dc48d7cee69af199aa3a0a05c5b6984c5d41820b762a69a227` | `2b19d5ee93fc` |
| `06-AUDIT-CHANGES.patch` | `5c56aed05452c409bf99f1e7b2382774e90c9ce05d3722d809401f9eda61942c` | `689f7b71f5e6` |
| `07-ACTION-CENTER-WAITS.patch` | `c86e4c1a191bfd9c09f9c60439cd78d3065bfd8298048b47351e4ccc86b35795` | `a3f55fdd6a25` |
| `08-OWNER-GATED-DEMO-EXPERIENCE.patch` | `d605d4231f3fd11f752c49f89ee714bfd2b052ec329e0c587f05d9534322e657` | `cd27235803d7` |

- **The audit, 22:26 UTC** (`docs/handoffs/lanes/audit-two.md` on `claude/lane-audit-two`): 01 to 05 TAKE WITH CHANGES, Demo Experience TAKE WITH CHANGES and then the owner's yes. The changes are **06** (the staff's surnames are invented too, but Elena Navarro's; no file names a document that is not on this base; a check that only the administrator's page takes the live project's name) and inside **08**, then 07 (the new Algebra II classmates have only their own course's work). 01 to 05 are the bytes it read. **22:46 UTC, its second reading:** 08, then 07, TAKE once the owner says yes; 01 to 06 TAKE WITH CHANGES, one line of the walk: Action Center was read before it had drawn, red in two of its four runs. That line is **07**, a patch of its own, so 01 to 06 keep the bytes it read. **22:48 UTC, its last word: TAKE** on everything up to tree `a3f55fdd6a25` (01 to 07 here; it read 06 and 07 as one file, with the same tree), and on Demo Experience once the owner says yes, tree `cd27235803d7`.
- **On the end tree `cd27235803d7`:** the teacher's walk with the new line, 3 of 3. **On `46e3c5b09b72`, which differs in that one line of a browser driver:** the whole walk, 36 steps; first load +0 / +0 / +0; the rules suite; the 18 plain checks. **On 06's tree before that line, `689f7b71f5e6`** (the end if the owner says no to 08): the demo's own tests and the 18 plain checks. **The whole suite on `cd27235803d7`, 23:34 UTC:** 25,366 platform tests, 25,364 pass, 0 fail, 2 skip themselves; `tests/tools` 2,165 of 2,165. **Running on it since 23:37:** the 27 browser jobs. **Lane 1a has 01 to 08 on the demo line, unchanged** (its places 7 to 14). The table below is the run on `01c2523f1ca2`, before the audit's changes.
- **01 to 07 change tests and the demo's own files only.** Nobody in the app sees anything; no first load holds any of it.
- **08: THE OWNER SAID YES** (DM3, in the lanes lead's chat, 29 December, sent on at 23:27 UTC): Demo Experience shows whole classes of 9 to 15 made-up students, in place of 5, 2, 1 and 1. It is a yes to the words and the building; the merge and the release are asked for separately. The file keeps its name, and its bytes. It is inside the app, with no switch. Picture: `demo-school-filled/demo-experience.jpg`.
- **DM3b, NO:** Elena Navarro and the four students the script names keep their names.

**The school now** (20 January 2027 as "today"): 13 classes of 10 to 30; class middles 51% to 88%; not started 4% to 19%; of 252 students about 1 in 4 strong (88% or more) and 1 in 6 under 60%.

| Screen | What is in it |
| --- | --- |
| Home, Classes, Grades, TEKS & Mastery, Weekly Path | Eight weeks of lessons, a class meeting now |
| Action Center | Returned after absence, retests, two calls due, one export waiting for each class |
| Attendance, Parent Contacts, Discipline Tracker | Six days of roll, calls home, one student late three times |
| Tests | A unit Test in each course: about 7 in 10 passed, the rest correcting or retested. Six practice tests |
| Live Challenge | Three classes' last game, with what to try next; points paid to students |
| Supports | Three full plans, tools used, minutes of support |
| Student | Home, assignments, grades, rewards, My Math Path, and a Test opened with their own answers |

**Two students a teacher should notice:** Logan Orchardby (did well, then stopped handing work in, out three days of five, missed the Test) and Rashad Lumenfield (does nearly everything, gets most of it wrong, has a support plan).

**A new address.** Attendance, calls home and conduct belong to the teacher who recorded them, so an administrator's own lists are empty, as in the product. `&school=full` opens the same school as its teacher, or with `&as=student&studentId=910029` as a student. `npm run demo:administrator` prints all three.

**The script's line that changes** (the integrator owns the script): "Search *Adeyemi*" becomes "Search *Quaverley*" (four students). Devon Hale, Finley Flores, Tatum Lopez and Oakley Garza keep their names.

**Names to use** (lanes 1a and 1c): the invented surnames are `DEMO_LAST_NAMES` in `tests/browser/teacherWorkflow/demoSchool.js` (72; none is among the 162,254 surnames of the 2010 US census). In Demo Experience: Alex Quillmere, Jordan Fennabrook, Sam Brindlequay, Morgan Larkenfold, Taylor Emberlough, Riley Hazelquist, Casey Thistlequay, Drew Silverquill. Their first names, ids and lessons are as they were; `equations-classwork` and its questions are not touched.

| Ran | Result |
| --- | --- |
| The walk of every screen in the script, sealed network, administrator, teacher and student (before the last change to 04, which took a repeated sentence out of a solution) | 36 steps, all pass |
| The demo school's own tests and Demo Experience's | pass; 18 planted breaks, all caught |
| Under the district rules, in the emulator (`tests/rules/demoSchoolKeptApart.test.mjs`) | 4 of 4: whatever the demo's people open is refused to another district, and the other way round |
| Ledger, in one step from the base | exit 0 |
| Whole platform suite on `01c2523f1ca2`, in CI's four parts | 25,365 tests: 25,363 pass, 0 fail, 2 skip themselves |
| `tests/tools` | 2,165 of 2,165 |
| First-load bytes, before and after (sign-in / student Home / teacher Home) | 138,273 / 663,040 / 789,205 both times: **+0 / +0 / +0** |
| CI's plain checks with lint and the ledger, 18 | all exit 0 |
| The whole rules suite | 616 of 616 |
| Pages of the harness that are not the demo school, 17 kinds | the school each opens on is the same, byte for byte, before and after |
| CI's browser jobs that open the teacher harness (`student-teacher-journeys`, two of `work-view-browser-matrix`) | running |
| CI's other browser jobs, which the planner names only because `package.json` gained four script lines | not run |
| The other emulator suites: no file they read has changed | not run |
| The audit | not yet |

**Edited checks:** `demoSchoolFixture.test.mjs` (surnames: the invented list, was the harness's); `demoSchoolAdministrator.test.mjs` (the two Tests' titles are allowed beside MathMaster's own lessons); `demoExperiencePlainWords.test.mjs` ("1 student" is now read from a school kept with one student in each class, as no class has one any more); `demoAdministratorJourneys.mjs` (254 students, was 240; *Quaverley*, was *Adeyemi*).

## 29 December 2026: the claim. Nothing is edited until the lanes lead answers "claimed"

**Where demo data lives today: two places.**

| | The made-up school | Demo Experience (in the app) |
| --- | --- | --- |
| Data | `demoDistrict.js`, `demoDistrictSeed.js`, `demoDistrictLessons.mjs`, `demoSchool*.js`, `demoOwnLessons.js` in `tests/browser/teacherWorkflow/`, on `claude/lane-demo-school-administrator` only | `src/demo/demoExperienceData.js`, `src/demo/demoAssignmentBank.json`, on the base |
| Size | 13 classes, 240 students, 17 lessons, about 10 weeks | 4 classes of 5, 2, 1 and 1; 14 lessons |
| Loaded | Its own page; never in the app's build | With the Demo Experience screen, not on a first load |

**Measured on the made-up school, 20 January 2027 as "today":** class middles 52% to 94%; not started 4% to 27%; class sizes 4 to 30; best class (Honors) has a student at 100%. No Test, no Live Challenge, no support log for the district's classes, no pacing of its own.

**It does not apply to this base as it is:** four files meet (`fakeAuth.js`, `fakeFirestore.js`, `fixture.js`, `vite.config.mjs`), each side adding lines. And the harness labels its records with the current district; the demo page must carry the demo district's own label.

**The school to build** (change from today in the last column)

| Class | Students | Middle | Change |
| --- | --- | --- | --- |
| Quillfen, Algebra II, Period 3 (meeting now) | 28 to 30 | about 74% | Test given, Live Challenge played, supports used |
| Quillfen, Algebra I, Period 1 | 12, then about 20 | about 80% | more students; the script's own students kept |
| Quillfen, Algebra I, Period 5 | 18 | about 75% | a Live Challenge |
| Quillfen, Algebra II Lab, Period 7 | 4, then about 10 | about 58% | more students, raised a little |
| The nine other classes | 17 to 22 | 65% to 88% | a Test each course; the Honors class eased below 90% |

Over all: eight weeks of lessons; about one in six strong, two in three middling, one in six struggling; 5% to 20% of work missing by class; two students who need attention, with a reason a teacher can see; no class at 100%.

**Not known yet:** whether Analytics, Demand & Complexity and CCMR Readiness fill on this base (they were empty on the school's old base). Checked first after the claim.

## The one check edited for patch 08

`tests/platform/demoExperiencePlainWords.test.mjs`. **Old, line 20:** the opening page, as it first opens, says "1 student". **New, line 28:** the same words are asked of the page opened on a school kept with one student in each class, and "1 students" is refused there too. Why: no class has one student any more. No looser: "1 students" is still refused on the page as it first opens. On patch 08 the base's own copy is red at that one line and nowhere else.

## Polish notes

| where | what a visitor sees | embarrassing in a demo | who sees it | file and line | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Analytics; TEKS & Mastery, Demand & Complexity and CCMR Readiness; Students, Mastery; Weekly Path, Academic profile | Empty, or "Establishing Baseline" for everyone. They do not read today's lessons; EV-1 and EV-2 do, behind a switch that is off | yes | teacher, administrator | `src/masteryEngine.js:168` | the whole school |
| Curriculum Pacing | The first district's calendar, for every class, whatever the class's own pacing says | yes | teacher, administrator | the calendar for each district is built, off | the whole school |
| Grade Export | "Needs review" on a finished lesson when one student never started it: 12 lessons here | no | teacher | `src/platform/gradeTransfer/gradeTransferModel.js:327` | the whole school |
| Secure Exams, a Test | "Secure preflight passed", "randomized from approved families" | yes | teacher | `src/components/teacher/TestCycleControls.jsx` | the unit Tests |
