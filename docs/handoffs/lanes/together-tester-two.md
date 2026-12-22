# Together tester two: the integrator's switches, all on at once

Branch `claude/lane-together-tester-two`. Base: `main` `3c11bfcefb1f` (tree `ea6e56bc51e6`). Newest first. No product patch is cut here. The assembled trees live in scratch and are not pushed. Drivers and pictures: `docs/handoffs/lanes/together-tester-two/`.

## Step 2, part one: every switch OFF

Every built site here was built once, with one fixed build stamp.

| What was compared, by content with file names held still | Result |
|---|---|
| The tree without the teacher patches, against `main` + SV-0 + TV-1 + grades 6-8 patch 1 | Identical, file for file (`diff -r`). So the new student view, Grab the Graph, Plane Space, Shapes, data displays and place a point together change nothing while off |
| The same tree against `main` | 5 files: `App` (TV-1, the owner's Q189), and `Graphing2`, `pathToolContracts`, `PathCoverageAudit`, `editorPreflightWorker` (grades 6-8 patch 1, which has no switch) |
| The whole tree against `main` | 48 files changed, 4 added: the teacher patches P1 to P25 as well, some of which show in the classic view on purpose (P25) |
| First load, whole tree against `main`, gzip | sign-in 0; student Home +2; teacher Home -101 |

Exit 0: lint, build, first-load budget, `build:firebase`, writing check. The switch ledger exits 1 (finding M2).

## Step 1: what is in the tree

**All six switches can be built, and are in one tree.** Product tree `cfb58c4d3a13`. With the demo school on it (test files only, the six-lesson Library): `16ebfd9e313f`. Every patch's sha256 matched its lane's page, and each stack, rebuilt alone on its own base, gave the lane's stated tree.

| Order | What | From | Tree after | Turned on by |
|---|---|---|---|---|
| 1 | New student view, the combined copy (28 patches) | `claude/lane-student-view-places` | `c884d542765d`, as the lane states | `NEW_STUDENT_VIEW`, then `?studentView=new` on the device |
| 2 | New teacher view: T1, P1 to P25. Not the held default flip | `claude/lane-teacher-view-standard` | `cf98248c5339` | the teacher's own choice in the app; no build switch |
| 3 | Grab the Graph 01, 02 | `claude/lane-build-grab-the-graph` | `64abe7b31387` | `GRAB_THE_GRAPH` |
| 4 | Plane Space 1 to 6, the content lane's `SYSTEMS-3X3-LESSON`, Plane Space 7 | `claude/lane-build-plane-space`, `claude/lane-content-fixes` | `af7a3cccc32f` | `PLANE_SPACE` |
| 5 | Grades 6-8 patches 1, 2, 3 | `claude/lane-grades-6-8-tools` | `80777d2ddd12` | `PATH_DATA_DISPLAYS` (`PLACE_A_POINT` stays off: not one of the six) |
| 6 | Shapes on the Plane: A, A2, the ten 8.10C drafts, A-TESTS | `claude/lane-new-courses-geometry-precalc-calculus`, `claude/lane-grades-6-8-tools` | `cfb58c4d3a13` | `NEW_COURSES`, which also turns on 106 Geometry and Precalculus standards |
| 7 | The demo school (test files only) | `claude/district-platform-phase2`, with the preview branch's `demoBoardWorkSteps.js`, since `committedWorkSteps.js` is not on `main` | `16ebfd9e313f` | `&demo=1` |

## Findings

### For the merge order only (no visitor sees these)

| # | Rate | What |
|---|---|---|
| M1 | SERIOUS | **Plane Space and Shapes do not apply one after the other.** They add lines at the same places in ten code and test files plus `vite.config.js`: the grading manifest and graders, `submissionIngestion.mjs`, five tool registry files, V5 authoring and Pre-Flight. Place a point and Shapes meet in `pathToolContracts.mjs` and two test helpers. Resolved here by keeping both sides; `submissionIngestion.mjs` and `authoringIntentV5Core.js` also need a closing brace put back by hand. Whichever lands second is cut again |
| M2 | MINOR | The switch ledger exits 1 on the joined tree: 30 hunks without a box, 145 recorded hunks gone. The joining does this; the records are owed at the merge |
| M3 | MINOR | `grab-02` and the student view add steps at the same place in `student-runtime-browser-gates.yml`; the "every switch off" page and `vite.config.js` clash for every tool. Both sides kept |

## Polish notes

The walk has not run yet. Every row names the switches that were on.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
|---|---|---|---|---|---|
