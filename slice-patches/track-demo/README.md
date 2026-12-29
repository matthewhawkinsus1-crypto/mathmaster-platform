# Track 1, the demo: the line

Switch: `DEMO_FRONT` (`src/platform/demo/demoFrontSwitch.js`), off as shipped. The build makes it `globalThis.__DEMO_FRONT__`.

**The owner's yes, 29 December 2026 (lanes lead's board):** DM1, Demo Experience right after Home for every teacher, under that one name; DM2, the five-minute guide in place of the "Guided Presentation", in the words of `docs/handoffs/lanes/track-demo/TEACHER-FIVE-MINUTES.md`. It is a yes to the words and to building, switched off. It is not a yes to a merge, a release or turning it on. A changed sentence, other than the made-up names, is a new question.

**Order.** On `c7d76ab2144fbb693adca84636d7f500e1953a82` (tree `eb25ffd68496`), first track 2's nine patches, tree `e5b67bb346d00a47420ae89b5a1e5b8194704459` (`slice-patches/track-first-day/` on `claude/lane-new-teacher-first-day` at `bb1058190d8f`). Then:

| # | Patch | Needs | sha256 | Tree after |
| --- | --- | --- | --- | --- |
| 1 | `01-DEMO-TEACHER-FIVE-MINUTES.patch` | the base alone is enough | `a5145971263d51e5cf7fdb6715a556a1d365095f43d79bb6aec40d56fb834243` | `0329dd3498ad8272d12660b2a1aeefc395f8bdfb` (alone on the base: `21e932256f90af169e03a4737313db5a91eac775`) |
| 2 | `02-VITE-SWITCH-LINE.patch`, for the integrator to place | track 2's end | `4263c75fc79cb765d7235be0b52ae7cc3fb26ed1f6c47d26d0bf78fb5aefdb28` | `85612c44e72fbc73ce2ccefa97fa25141055d07e` |
| 3 | `03-DEMO-IN-FRONT-MENUS.patch` | track 2's end | `5bfe5f9542a2798879c404add6f78dadfbc7d9d9c40f5f7ab0c397bb7ca5c4b0` | `3e74f0161214be3d202ff541087a7efd50d0f34a` |

Lane 1c's two, as delivered (`claude/lane-demo-student-five-minutes` at `33bb28393`), then the placing of its button. Its own switch, `DEMO_STUDENT_FIRST_FIVE`, off:

| # | Patch | sha256 | Tree after |
| --- | --- | --- | --- |
| 4 | `04-DEMO-STUDENT-FIRST-FIVE.patch` | `e05962f27af9cd94e3a3a998cf56ae484a6ff66ee1d1ef821b2616a1b42f0d0d` | `789b3f9c96f391ef45778087d1741f3480a55f2e` |
| 5 | `05-STUDENT-VITE-SWITCH-LINE.patch`, for the integrator to place, with 4 | `6a6bfc7259567259e933196cf944f395cd4d40d64f0778b15befc4552c69b597` | `21a3b27f2dbf205b1a2e81e20d005e9d9d3a061a` |
| 6 | `06-STUDENT-GUIDE-IN-DEMO-EXPERIENCE.patch` | `7451648cb0b87f18e3c6285dc87a67e9979de59dce7c92541ea6e4bddff4c18d` | `b31f67a4dc4db664efcd460e72ee054977c78635` |
| 7 | `07-OWNER-GATED-STUDENT-GUIDE-ON-LAST-CARD.patch`, **OWNER-GATED: DM4** | `056bbebad7b4feb434da034dc6f1a32f038fbd66bb3606944a760a004119e0a3` | `535bf9a1f8153873e89bd43f85511ed9266c200f` |

7 stays last, so a no costs this one file. DM4: "May the last card of the teacher's guide also offer 'See what a student sees'?" Lane 1c's words are DS1. Lane 1b's patches go in before 7.

**Lane 1a's own end tree, 1 to 3: `3e74f0161214be3d202ff541087a7efd50d0f34a`.** Patch 1 without patch 2 is safe: the constant is undefined, which is off. If the owner says no to track 2's 04, 08 or 09, the trees are stated again.

**Third cut, 22:40 UTC, 29 December: 1, 3, 6 and 7.** The whole suite on the second (`7fca1392eefb`) had one red of this work's making: `pxFontSizeRatchet` could not read the guide's text sizes, which followed the text-size setting through a helper. They are now written as the rest of the code writes them; the test is not edited. In the same cut, leaving the guide from its last card opens the demo page at its top. 6 and 7 are the same changes on the new 1. The audit read what moved: TAKE on 1, 2, 3 and 6, and on 7 once the owner says yes to DM4.

**DO NOT TAKE 4 YET.** From 4 on, `singleClassGuard.test.mjs` is red (found by the audit; lane 1c's two files name `classPeriod`). Lane 1c sends a new 4; then the trees after 4 to 7 are stated again. 1 to 3 are not touched by it.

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

**On the third cut:**

- `demoTeacherTourJourneys.mjs` on the line's end `535bf9a1f815`, sealed rig ("proved"), CI's fonts: 60 of 60, classic, new view and phone. With the scroll taken out, the new step is red in classic and on the phone; at 1366x768 in the new view the page is too short to show it.
- `pxFontSizeRatchet`, the own tests, lane 1c's and `districtGradebookSeam`: 35 of 35. Switch ledger from the base in one step: 0 after every patch.

**On the second cut, `7fca1392eefb`:** the whole platform suite, 25,381 tests: 25,378 pass, 2 skipped, 1 fail (`pxFontSizeRatchet`, mended in the third cut). `tests/tools`: 2,165 of 2,165.

**Also on the second cut or before it:**

- Own tests: 9 of 9. Every platform test that names a changed file, and the switch ledger's: 438 of 438, on a cut whose only later changes are the browser walk and one table cell.
- `demoTeacherTourJourneys.mjs` on the end tree, sealed rig ("proved"), CI's fonts: 57 of 57, classic view, new view at 1366x768, and a phone. Eight breaks, each red: something kept under a key that holds the teacher's id, under an ordinary key, in sessionStorage, in IndexedDB, in a cookie; a web request; a record written; the question drawn over the top bar. The ordinary key was tried on the walk before its last change.
- Switch ledger from the base in one step: exit 0 for patch 1 alone and for the whole line.
- Lint, `validate:authoring-v5`, the two assignment-source audits, `audit:theme-colors`, `release:path:verify`: exit 0, on the first cut.
- No existing check was edited.
- **The audit's word (student-polish audit): TAKE on 1 to 6; TAKE on 7 once the owner says yes to DM4.** It also drove `13b3aac85276` on the sealed rig: the teacher's walk 57 of 57, lane 1c's check 115 of 115, and with both switches on, in classic, new view and phone, into the student's guide from the last card and back to it with focus on the button, nothing left behind.

## Owed

- CI's browser jobs that open Demo Experience or the new teacher view, and the plain checks again, on the end tree.
- The whole suite on the line's end, once, after lane 1b's patches. Ran so far on 6 and on 7: lane 1c's own tests and the guide's (18 of 18), ledger 0 from the base in one step. First load after 7, both switches off: 138,273 / 663,040 / 789,300, which is 2 bytes more at teacher Home than after 3 and the same as track 2's end.
- The owner's word on DM4 (patch 7).
- If track 3 lands first, 3 stops at one ledger record (`teacherNext.css.json`), which is then cut again.

## Before the switch is turned on

- With **both** switches on the three first loads grow by 113 / 2,018 / 2,062 bytes (the audit's measure): most of it is lane 1c's, and it needs the owner's yes too.
- The owner's yes to the 22 and 64 bytes (on the lanes lead's board, to be asked with the switch).
- Track 3's line lands: the player heads the guide's system of equations "Literal Equations" (`src/LiteralGrader.jsx:46`), as `new-4-answer-wrong.jpg` shows. Track 3 makes that heading "Your answer" (row 59, file 0038; Q541). Nothing is owed here.
- `newTeacherViewParityJourneys.mjs:242` looks for a tab named "Demo" under Setup.

## WORKFLOW, for the integrator to place, on any tree that holds patch 3

`WORKFLOW-03-DEMO-TEACHER-TOUR.patch`, sha256 `26f5367cade9ed38b102944d7b746043b77ed193a16d0304ea5da06d4f73a22f`. It adds the browser walk to the job `honors-ccmr` of `student-teacher-journeys.yml` (two steps today, a limit of 20 minutes, the same server) and its row to `pass3BrowserDriversInCi.test.mjs`. With it, that test, `ciWorkflow` and `ciPlan`: 168 of 168.
