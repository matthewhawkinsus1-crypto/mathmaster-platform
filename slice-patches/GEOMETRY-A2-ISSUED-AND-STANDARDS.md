# GEOMETRY-A2-ISSUED-AND-STANDARDS: delivery note

On top of `GEOMETRY-A-SHAPES-ON-THE-PLANE`, behind the same switch, `NEW_COURSES`, which ships **off**. Three things: the platform knows the Geometry and Precalculus standards, Shapes on the Plane can be given with its answer kept on the server, and a generator makes items for it. The last two are the server piece the Live Challenge game **Move It** needs.

- **Base:** `2d0ced810da2a6d45a7420ee4b387e3bab1cc158` (the head of GEOMETRY-A), tree `e39ec778a138758b7e691be3b47eff0185391da6`.
- **Patch:** `slice-patches/GEOMETRY-A2-ISSUED-AND-STANDARDS.patch` (13 commits). `git am` on the base gives the same tree.
- **Head commit:** `99803550891fe886967bd1fc88c40d3df9fd50a6`; **tree:** `711c126702313ad684289279f73bd0b4c9c7423c`.
- **sha256:** `ec2dcc41375c0370f9e76a79cb0711d63b8399582eeacec2c277221e827ffc69`.

## What it does with the switch on

**Standards.** 106 Geometry and Precalculus standards (19 TAC §111.41 and §111.42), in `functions/shared/texasHighSchoolStandards.mjs`.

**The answer stays on the server.** My Math Path and secure tests can issue the tool.

| Kind | The browser gets | It never gets |
|---|---|---|
| Place the image | the drawn figure, the grid, and the moves **in words** | the moves as data, or any vertex of the answer |
| Name the moves | both figures, and how many moves the author used | the moves |
| Write the rule | both figures | the rule |

The words do say the moves, as any question a student can read must. In an ordinary assignment the browser still holds the whole question, so Pre-Flight still stops the tool on a DOL, a quiz or a test.

**Items.** `functions/shared/toolMath/planeFigures/planeFigureItems.mjs`, used by nothing in the app yet:

- `planeFigureItem({ seed, tier })`: easy, standard or challenge, with an expected time. The same seed, tier and version always make the same item, so a server can make it again to mark it.
- `publicPlaneFigureItem(item)`: all a browser may have.
- `gradePlaneFigureItem(item, { points })`: one call, exact.

The expected times (20 to 50 seconds) are estimates. No student has been timed.

## For the grading audit

GEOMETRY-A's marking has **moved, not changed**: from `serverGrading/tools/planeFigures.mjs` to `toolMath/planeFigures/planeFigureMarks.mjs`. The lesson, My Math Path and the item generator all mark from there. The full suite caught why it had to move: My Math Path was loading the lesson's grader, so a change to any lesson grader would have redeployed functions that grade nothing, such as the one that opens a Live Challenge room. My Math Path adds up the parts itself (`toolMath/partMarks.mjs`), and a test holds that sum to the lesson's for every mix of three parts.

What is new is the contract (`functions/shared/pathPlaneFiguresGrading.mjs`): what is sent, what is kept, and which response is well formed. No mark in use can change: nothing in use names the tool, and with the switch off there is no contract for it.

## What ran

| Check | Result |
|---|---|
| Off build against main | all 782 files of `dist/` byte for byte the same (all but Vite's own manifest). `vite.config.js` gained one plugin for this: it leaves the contract file out whole while the switch is off |
| Full platform suite, on the final commit's code | 22,126 tests, 22,124 pass, 0 fail, 2 skipped |
| Switch ledger | exit 0; every hunk box (b) |
| Lint | exit 0 |
| Planted faults | 50, all red, after tests were added for the ones that first came back green. After the marking moved, 11 more on it: 10 red, and one that changes no verdict |
| Browser, keyboard only, 1366x768 and 390x844, authored and issued | pass |

## Before the switch is turned on

These hold today only because it is off:

1. **A student's first load would be 2.4 KB over its limit:** 10.4 KB over the baseline, where 8.0 is allowed. Most of it is the 106 standards' text, which must load later.
2. **The public page says "272 Texas math expectations"**, and a test holds that number to the list. It needs new words.
3. Two draft-saving tests need their recorded sweep written again with the new tools in it.

## Not done, not checked

- Move It's second version, where the student clicks two points on the mirror line.
- Nothing was built in the Live Challenge server; another lane owns it.
- No emulator, deploy or production project. No teacher or student has tried it.
