# GEOMETRY-A6-SHAPES-SWITCH: delivery note

Shapes on the Plane gets a switch of its own, `SHAPES_TOOL`, which ships **off**. With it on, the tool can be used in grade 8 (8.10C) while Geometry and Precalculus stay off. On top of `GEOMETRY-B2-PROOF-LINES`.

- **Base:** `527e79ea4c03e5412549dc6e6d29c978ab3bfee2` (the head of GEOMETRY-B2), tree `fc8101acbe5cc81b6f06f02fb9eeba249d2b2ed1`.
- **Patch:** `slice-patches/GEOMETRY-A6-SHAPES-SWITCH.patch` (8 commits). `git am` on the base gives the same tree.
- **Head commit:** `30ce9a4750bd3febf3d987c5f50a79153dc6e0f6`; **tree:** `328b87835be370855e6f5a2ede8dffdbb5ca2e82`.
- **sha256:** `5fc176f828f80a2769df8dc204279dc1e40b9dddcd6343474ebf2a0e5dd19a8b`.

## The switch

One line, `export const SHAPES_TOOL = false;` in `functions/shared/newCoursesSwitch.mjs`. The tool is on when either switch is.

| | both off (as shipped) | `SHAPES_TOOL` only | `NEW_COURSES` |
|---|---|---|---|
| Shapes on the Plane | off | **on** | on |
| Geometry and Precalculus standards | off | off | on |
| Proof Builder, diagrams, exact answers, the proof tick in Pre-Flight | off | off | on |

With the tool alone, the catalog and the lines the teacher's AI is told say grade 8 only, not Geometry.

## First load, measured by content

Every file on each path, gzipped, with file-name fingerprints held still.

| Path | Both off | `SHAPES_TOOL` only | `NEW_COURSES` |
|---|---|---|---|
| Sign-in | 135,266 | 135,302 (+36) | 135,313 (+47) |
| Student home | 696,748 | 697,545 (**+797**) | 701,900 (+5,152) |
| Teacher home | 806,841 | 807,650 (**+809**) | 812,014 (+5,173) |

`budget:exact` with the tool alone: within baseline. With the courses on, the student's is still over its allowance, as reported before.

## For the grading audit

- `planeFigures` is graded when either switch is on; `submissionIngestion.mjs` asks the new `newCourseItemIsOff`. With the tool alone, a Shapes answer is graded, and a Proof Builder or exact answer is still held.
- A question that names both tools, or a Shapes question with an exact-answer box, is held while the courses are off.
- **A typed rule is now guarded like every typed box** (audit ten's finding on GEOMETRY-A2). Over 240 characters it is refused before it is read: 1,596 characters took 13 seconds. One full stop at the end is dropped, so "x+1." goes from wrong to right. The slowest rule found inside 240 characters takes 142 ms. The two rules are written in `planeFigureMarks.mjs`, not imported, because the import alone changes the off build; a test holds them equal to `typedEntryGuard.mjs`.
- On the screen, an unfinished or over-long rule cannot be submitted, the box says why, and no try is used.
- `pathQuestionQuality.mjs` no longer calls these questions `missing-grading` (the grades 6 to 8 lane's finding), nor the Proof Builder's with the courses on. That lane's patches 2 and 3 add lines to the same function: expect a small text conflict.
- No question in use names the tool, so no mark in use can change.

## What ran

| Check | Result |
|---|---|
| Off build against main with the three other lanes' patches PRECALCULUS-E names | all 782 files of `dist/` byte for byte the same (all but Vite's own manifest) |
| Full platform suite, on the final commit's code | 22,236 tests, 22,234 pass, 0 fail, 2 skipped |
| `tests/platform/shapesToolSwitch.test.mjs` (the tool alone) | passes: ten grade 8 questions on 8.10C import with no error or warning and are marked; and seven of the platform's own suites run again with the tool alone |
| Switch ledger | exit 0; every hunk box (b) |
| Lint | exit 0 |
| Planted faults | 52: every gate swapped for the other switch or left open, and the guard and the quality check taken out. 48 red; the other 4 are inner checks that an earlier gate already stops, and change nothing |
| Browser, keyboard only (`tests/browser/planeFigures.mjs`, `SHAPES_ONLY=1`) | pass at 1366x768 and 390x844, authored and as the server sends it |

## Also here, from audit eight

- The build plugin GEOMETRY-A2 put in `vite.config.js` is gone: the off build is the same without it. That file now has only the two switch constants.
- Every Geometry and Precalculus code is pinned by a test (P.5N turned into P.5O used to pass).

## Not done, not checked

- **Before this is turned on:** no teacher or student has tried the tool, and the ten example questions are labelled Geometry; the test relabels them to 8.10C. A grade 8 teacher should review a set of their own.
- `toolDraftSyncSweep.mjs --write` is still to run before either switch is turned on (two draft tests ask for it).
- Not allowed on a DOL, quiz or test yet, as before.
- Turning it on needs the site and the functions released together, like any tool's first release. No emulator, deploy or production project was used.
