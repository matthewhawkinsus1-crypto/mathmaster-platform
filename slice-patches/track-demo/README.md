# Track 1, the demo: the line

Switch: `DEMO_FRONT` (`src/platform/demo/demoFrontSwitch.js`), off as shipped. The build makes it `globalThis.__DEMO_FRONT__`.

**The owner's yes, 29 December 2026 (lanes lead's board):** DM1, Demo Experience right after Home for every teacher, under that one name; DM2, the five-minute guide in place of the "Guided Presentation", in the words of `docs/handoffs/lanes/track-demo/TEACHER-FIVE-MINUTES.md`. It is a yes to the words and to building, switched off. It is not a yes to a merge, a release or turning it on. A changed sentence, other than the made-up names, is a new question.

**Order.** On `c7d76ab2144fbb693adca84636d7f500e1953a82` (tree `eb25ffd68496`), first track 2's nine patches, tree `e5b67bb346d00a47420ae89b5a1e5b8194704459` (`slice-patches/track-first-day/` on `claude/lane-new-teacher-first-day` at `bb1058190d8f`). Then:

| # | Patch | Needs | sha256 | Tree after |
| --- | --- | --- | --- | --- |
| 1 | `01-DEMO-TEACHER-FIVE-MINUTES.patch` | the base alone is enough | `a5145971263d51e5cf7fdb6715a556a1d365095f43d79bb6aec40d56fb834243` | `0329dd3498ad8272d12660b2a1aeefc395f8bdfb` (alone on the base: `21e932256f90af169e03a4737313db5a91eac775`) |
| 2 | `02-VITE-SWITCH-LINE.patch`, for the integrator to place | track 2's end | `4263c75fc79cb765d7235be0b52ae7cc3fb26ed1f6c47d26d0bf78fb5aefdb28` | `85612c44e72fbc73ce2ccefa97fa25141055d07e` |
| 3 | `03-DEMO-IN-FRONT-MENUS.patch` | track 2's end | `5bfe5f9542a2798879c404add6f78dadfbc7d9d9c40f5f7ab0c397bb7ca5c4b0` | `3e74f0161214be3d202ff541087a7efd50d0f34a` |

Lane 1c's two, as delivered (`claude/lane-demo-student-five-minutes` at `071807a19`), then the placing of its button. Its own switch, `DEMO_STUDENT_FIRST_FIVE`, off:

| # | Patch | sha256 | Tree after |
| --- | --- | --- | --- |
| 4 | `04-DEMO-STUDENT-FIRST-FIVE.patch` | `11906abdc779f641d1f99e7da1cf7b5674b0095735682bcd8ba006ae00a5e922` | `f069e23b7554cc4c8a552c7c609b6b9029ca793f` |
| 5 | `05-STUDENT-VITE-SWITCH-LINE.patch`, for the integrator to place, with 4 | `6a6bfc7259567259e933196cf944f395cd4d40d64f0778b15befc4552c69b597` | `1298f889101920a0c75deb40a24bb97908164318` |
| 6 | `06-STUDENT-GUIDE-IN-DEMO-EXPERIENCE.patch` | `7451648cb0b87f18e3c6285dc87a67e9979de59dce7c92541ea6e4bddff4c18d` | `3faf8d2f65ec68b882b033baca27dc500cdbb766` |

Lane 1b's seven, as delivered (`claude/lane-demo-school-filled` at `9bc9502b7`, its 01 to 07). Tests, `package.json`, `.gitignore` and `scripts/demo-school.mjs` only: nobody in the app sees anything.

| # | Patch | sha256 | Tree after |
| --- | --- | --- | --- |
| 7 | `07-SCHOOL-MADE-UP-SCHOOL.patch` | `b2677f2ea0427fa1c552dfdf5e996a5c211839b4c2347f4ab3dd86d30c5ff5d6` | `29d714b0b23b7aef892da8a139d88b803f70785c` |
| 8 | `08-SCHOOL-NAMES-SIZES-SPREAD.patch` | `caf74996ecf56336403de9c52b456816b2a91bcf38cc4c6e0ec738a2a2bc8324` | `53bce13ee02ee415af8fa9310bba0bdc26cc4b21` |
| 9 | `09-SCHOOL-DAILY-RECORDS.patch` | `9429fb652d24b9749b888eeb9018f30eca735eb75a3b320775a6b18ad2e46944` | `7a4c6208dd583df124035126c71960fc32db8b81` |
| 10 | `10-SCHOOL-TEST-AND-CHALLENGE.patch` | `08349fa5c48acad32c890cd8629dfa04192b21c3850d0c3f4f024ba1f3247c65` | `d60d851ee55c27b6df44a4b51dade538a796cdb6` |
| 11 | `11-SCHOOL-KEPT-APART-PROOF.patch` | `46c2c475884c85dc48d7cee69af199aa3a0a05c5b6984c5d41820b762a69a227` | `87d6468d54215fb2b1d11719c4f7db52414867ad` |
| 12 | `12-SCHOOL-AUDIT-CHANGES.patch` | `5c56aed05452c409bf99f1e7b2382774e90c9ce05d3722d809401f9eda61942c` | `8c4e6b6d4c8bca4c66c5d1a878611e60b17c1896` |
| 13 | `13-SCHOOL-ACTION-CENTER-WAITS.patch` | `c86e4c1a191bfd9c09f9c60439cd78d3065bfd8298048b47351e4ccc86b35795` | `8b2261e15258960e3fe54473d1aca884720960a6` |

**The last two, answered by the owner on 29 December 2026 (lanes lead's board): YES to DM3 and YES to DM4.** Words and building only; not a merge, a release or a switch. **DM3b, no:** the demo's teacher and the four students the script names keep their names, as they do on this line. The files keep the names they were audited under.

| # | Patch | Question | sha256 |
| --- | --- | --- | --- |
| 14 | `14-OWNER-GATED-DM3-DEMO-EXPERIENCE-WHOLE-CLASSES.patch` (lane 1b's 08; **no switch**: today's teachers see it) | DM3 | `d605d4231f3fd11f752c49f89ee714bfd2b052ec329e0c587f05d9534322e657` |
| 15 | `15-OWNER-GATED-DM4-STUDENT-GUIDE-ON-LAST-CARD.patch` (was 07 here) | DM4 | `056bbebad7b4feb434da034dc6f1a32f038fbd66bb3606944a760a004119e0a3` |

**After them:**

| # | Patch | sha256 | Tree after |
| --- | --- | --- | --- |
| 16 | `16-SIGN-IN-NAMES-FROM-THE-DEMO.patch`, lane 1c's (`10d2cee23`) | `a4b43298af73b21ab01f990c0f3bb13be3349c28a18738ac4479ff7f824e38fa` | `662a749522501e3a3ed89bbbe9cc8fb4a595252b` |
| 17 | `17-NOT-YET-NO-TWO-CLASSES-ALIKE.patch`, lane 1b's `07B` (`9b4fe0c58`), under `tests/` only. **NOT TO BE TAKEN until audit two has read it** | `42034330f78931980dacd06b9f523466e2627c0697eb5f0f36f4d85285bd4202` | `8a9d7f814ae169bdac939e78861cb912f3b5c1e9` |
| 18 | `18-NOT-YET-FOUND-BY-EVERY-SERVER.patch`, lane 1b's `07C` (`a55736a08`), under `tests/` only: the mend of the red browser job. **NOT TO BE TAKEN until audit two has read it** | `c316699f9e5d681bfbd5542f667607b62350d4edb329ce37c1993363b60d1954` | `6f754c38ba3a965c7ac5848e57e0af1a0d63463e` |

**THE LINE'S END WITH THESE 15 IS `2a98bc1cfdc7e04e412f73b1a4cad3896b7378d1`, with both** (16 is on it; 17 and 18 wait for their audit). The other three are kept for the record (switch ledger from the base in one step: exit 0 in all four):

| DM3 | DM4 | End tree |
| --- | --- | --- |
| yes | yes | `2a98bc1cfdc7e04e412f73b1a4cad3896b7378d1` |
| yes | no | `005f1af15c0edc6062bbc799c913fde1b5251ae0` |
| no | yes | `e2fb5a88e5e4f172bca9534d4d2700386c97185f` |
| no | no | `8b2261e15258960e3fe54473d1aca884720960a6` |

DM3: "Do you say yes to Demo Experience showing whole classes of 9 to 15 made-up students, in place of 5, 2, 1 and 1?" DM4: "May the last card of the teacher's guide also offer 'See what a student sees'?"

**Lane 1a's own end tree, 1 to 3: `3e74f0161214be3d202ff541087a7efd50d0f34a`.** Patch 1 without patch 2 is safe: the constant is undefined, which is off. The owner said yes to track 2's 04, 08 and 09 (FD5 to FD7) the same day.

**Third cut, 22:40 UTC, 29 December: 1, 3, 6 and the one that is now 15 (then 7).** The whole suite on the second (`7fca1392eefb`) had one red of this work's making: `pxFontSizeRatchet` could not read the guide's text sizes, which followed the text-size setting through a helper. They are now written as the rest of the code writes them; the test is not edited. In the same cut, leaving the guide from its last card opens the demo page at its top. 6 and 15 are the same changes on the new 1. The audit read what moved: TAKE on 1, 2, 3 and 6, and on 15 once the owner says yes to DM4.

**4 replaced, 23:00 UTC.** The one before, `e05962f27af9`, turned `singleClassGuard.test.mjs` red (a field named `classPeriod`); the new one renames the field. 5, 6 and what is now 15 are the same files, on new trees. The audit says TAKE on it.

**Second cut, 21:20 UTC, 29 December.** The first (`99e7899b89f0`) turned two existing tests red, `districtGradebookSeam` and `switchLedger`; neither test is edited. Changed since it: the order in the classic menu is made as each group is drawn; `DEMO_FRONT` has its row in the switches' table; the class is lane 1b's; the browser walk reads five more places a guide could leave something (the audit's change), and its top-bar check, which could not fail, now can.

## What changes with the switch on

- Demo Experience is right after Home in the classic menu and in the new view, under that one name.
- It opens on a guide of five steps, six presses from the menu to its end (seven on a phone, where More comes first).
- The guide takes the place of the four-step "Guided Presentation". "Look around on your own" opens today's demo.

Only what a teacher can do today is shown. The plan said "give practice to the students who missed it"; MathMaster has no way to assign a lesson to picked students, so the guide assigns it to the class.

## What changes with it off

Nothing a person sees. Two unused rules stay in the new view's own stylesheet, 57 bytes compressed, outside every first load.

## First load, gzip bytes (`measure.mjs`; sign-in / student Home / teacher Home)

| | |
| --- | --- |
| base | 138,273 / 663,040 / 789,205 |
| track 2's end | 138,273 / 663,040 / 789,300 (the 95 are track 2's) |
| this line's end, off | 138,273 / 663,040 / 789,298: nothing added |
| this line's end, **switch on** | 138,273 / 663,062 / 789,364: **22 more at student Home, 64 more at teacher Home** |

**The 22 and 64 bytes need the owner's yes before the switch is turned on**, not before landing.

Off, two built files differ from track 2's: the Demo Experience screen (15 bytes, uncompressed) and `teacherNext.css`.

## What ran

**With 16 on it, `662a74952250`:** ledger from the base in one step 0. The app built with both switches off is the same, byte for byte, as after 15, so the first load is too. Sealed rig ("proved"): the teacher guide's walk 60 of 60, lane 1c's check 117 of 117. The demo track's nine platform test files, 65 tests, with the clock set to six times: green at four, and at two near midnight UTC one test red, the one 17 is for. Lane 1c ran the whole suite there: 25,433 pass, 2 skipped, 1 fail, the same test.

**On the line's end with both gated patches in, `2a98bc1cfdc7`:** the tests nearest every lane's patches, 138 of 138. First load, both switches off: 138,273 / 663,040 / 789,300, the same as track 2's end. The guide's 22 students are the made-up school's Algebra I, Period 2 at Tarnwick, name for name. **The whole platform suite: 25,435 tests, 25,433 pass, 0 fail, 2 skipped. `tests/tools`: 2,165 of 2,165.** In the browser, sealed rig ("proved"): the teacher guide's walk 60 of 60, lane 1c's check 115 of 115. CI's four browser jobs that open a screen of 1 to 3, by `ci.mjs`: 4 of 4 green, no alarm.

**On the third cut:**

- `demoTeacherTourJourneys.mjs` on the line's end as it was with the old 4, `535bf9a1f815`, sealed rig ("proved"), CI's fonts: 60 of 60, classic, new view and phone. With the scroll taken out, the new step is red in classic and on the phone; at 1366x768 in the new view the page is too short to show it.
- **CI's browser jobs**, those that load the two built files 1 to 3 change with the switches off, by the rig's `ci.mjs` on `535bf9a1f815` (the line's end with the old 4): 4 of 4 green, 57 commands, no alarm. `browser-accessibility-keyboard-and-names`, `browser-accessibility-new-teacher-view`, `polish-screens`, `teacher-new-view`. The other browser jobs are left to CI.
- **CI's plain checks** on the line's end `1bfa6728027e`: 20 of 20 exit 0 (the seeds' and releases' `--check` and `--strict` scripts, `release:path:verify`, `validate:authoring-v5`, the four audits, lint, build, the first-load check, `build:firebase`).
- With the new 4, on the line's end: `singleClassGuard`, `pxFontSizeRatchet`, the own tests and lane 1c's, 29 of 29; ledger 0. Lane 1c's browser check there, by its word: 115 of 115.
- Before it: `pxFontSizeRatchet`, the own tests, lane 1c's and `districtGradebookSeam`: 35 of 35. Switch ledger from the base in one step: 0 after every patch.

**On the second cut, `7fca1392eefb`:** the whole platform suite, 25,381 tests: 25,378 pass, 2 skipped, 1 fail (`pxFontSizeRatchet`, mended in the third cut). `tests/tools`: 2,165 of 2,165.

**Also on the second cut or before it:**

- Own tests: 9 of 9. Every platform test that names a changed file, and the switch ledger's: 438 of 438, on a cut whose only later changes are the browser walk and one table cell.
- `demoTeacherTourJourneys.mjs` on the end tree, sealed rig ("proved"), CI's fonts: 57 of 57, classic view, new view at 1366x768, and a phone. Eight breaks, each red: something kept under a key that holds the teacher's id, under an ordinary key, in sessionStorage, in IndexedDB, in a cookie; a web request; a record written; the question drawn over the top bar. The ordinary key was tried on the walk before its last change.
- Switch ledger from the base in one step: exit 0 for patch 1 alone and for the whole line.
- No existing check was edited.
- **The audits' words.** Student-polish audit: TAKE on 1 to 6, the new 4 included, and on 15 (then 07) once DM4 is yes; with them, before lane 1b's, every test that reads a source folder: 3,361 of 3,361. Audit two: lane 1b's 7 to 13 confirmed, 14 once DM3 is yes (by the lanes lead's word). It also drove `13b3aac85276` on the sealed rig: the teacher's walk 57 of 57, lane 1c's check 115 of 115, and with both switches on, in classic, new view and phone, into the student's guide from the last card and back to it with focus on the button, nothing left behind.

## Owed

- **RED, lane 1b's, from 7 on; 18 is its mend, not yet proved on the job itself. Do not take 7 to 18 before that and audit two's word.** CI's browser job `work-view-browser-matrix/work-view-matrix` fails on lane 1b's end (`cd27235803d7`), at `durableOutboxRecovery.mjs`: a page file of the made-up school named a module only the teacher harness's own Vite knows, so the app's own test server reloaded the page mid-open. Tests' tooling, not the app. **1 to 6 do not hold it.**
- **Running on the end with 18, `6f754c38ba3a`** (ledger 0): the whole suite, then the guide's walk, lane 1c's check and `work-view-matrix`. They count if audit two takes these bytes.
- **Two more patches, then one run on the new end:** 16, lane 1c's, is placed; 17, lane 1b's, is here and waits for its audit's word. With 17 on, `8a9d7f814ae1`: ledger 0; `demoSchoolAdministrator.test.mjs` 10 of 10 with the clock at 23:50 and 00:05 UTC, at 23:55 in February, and at two ordinary times; the whole suite was begun there and moved to the end with 18. 17 also moves seven made-up classes' numbers apart; the class of 22 is the same.
- **Known red, by the hour:** `demoSchoolAdministrator.test.mjs`, "no two classes do alike", fails at some times of day on this end too (found by lane 1c, and the same here with the clock set: red at 23:50 and 00:05 UTC, green at 23:42, 00:20 and 12:00). The whole suite above ran when it was green. 17 mends it in the test.
- Lane 1b's 27 browser jobs, on its own end tree.
- If track 3 lands first, 3 stops at one ledger record (`teacherNext.css.json`), which is then cut again.

DS1, the student guide's words: the owner said yes. His one point, the teacher's name on its sign-in card, is ruled right as it is (lanes lead's board, 23:38 UTC, 29 December).

**16, lane 1c's,** makes the card read its names from `demoExperienceData.js`, with a test, and takes "Period 2" off the made-up student's account menu. No other word changes. The audit: TAKE.

## Before the switch is turned on

- With **both** switches on the three first loads grow by 113 / 2,018 / 2,062 bytes (the audit's measure): most of it is lane 1c's, and it needs the owner's yes too.
- The owner's yes to the 22 and 64 bytes (on the lanes lead's board, to be asked with the switch).
- Track 3's line lands: the player heads the guide's system of equations "Literal Equations" (`src/LiteralGrader.jsx:46`), as `new-4-answer-wrong.jpg` shows. Track 3 makes that heading "Your answer" (row 59, file 0038; Q541). Nothing is owed here.
- `newTeacherViewParityJourneys.mjs:242` looks for a tab named "Demo" under Setup.

## WORKFLOW, for the integrator to place, on any tree that holds patch 3

`WORKFLOW-03-DEMO-TEACHER-TOUR.patch`, sha256 `26f5367cade9ed38b102944d7b746043b77ed193a16d0304ea5da06d4f73a22f`. It adds the browser walk to the job `honors-ccmr` of `student-teacher-journeys.yml` (two steps today, a limit of 20 minutes, the same server) and its row to `pass3BrowserDriversInCi.test.mjs`. With it, that test, `ciWorkflow` and `ciPlan`: 168 of 168.
