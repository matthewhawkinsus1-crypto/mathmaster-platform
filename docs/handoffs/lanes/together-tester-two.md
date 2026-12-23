# Together tester two: the integrator's switches, all on at once

Branch `claude/lane-together-tester-two`. Base: `main` `3c11bfcefb1f` (tree `ea6e56bc51e6`). Newest first. No product patch is cut here. The assembled trees live in scratch and are not pushed. Drivers and pictures: `docs/handoffs/lanes/together-tester-two/`.

## Plane Space and Shapes in Exit Tickets, Quizzes and Tests

A separate order: [kept-out-of-tests.md](together-tester-two/kept-out-of-tests.md). Re-run on `main` `06dfdc16382a`: nothing changed. One real hole, Shapes as a version of a quiz question; the server marks it, and a teacher can reach it by hand through Paste AI Replacement, not by uploading. A title or a purpose can be set to exit ticket or test by hand, and the work stays Classwork. One decision for the owner. On the way: F6.

## Step 3: the walk, every switch on

Demo school, 1366 by 768, no touch screen, the school's own clock (a December Wednesday morning). Teacher Elena Navarro in the new teacher view; students Kai Adler and Quinn Adler (Algebra II, Period 3) in the new student view. A scratch-only change lets the school open (F0). `new-tools-tour.json` is a lesson I wrote for the walk: two graph matches and five Shapes questions.

| Step | Result |
|---|---|
| Sign in; new teacher Home; a class; Students; Library | Works |
| Assign a Library lesson to Algebra I, Period 1 | Works to the end |
| Upload the new-tools lesson, review it, give it to Algebra II, Period 3 | Works |
| Grab the Graph by mouse: a wrong try, then right | Marked "Not quite", then "Correct!" (F3, F4) |
| Shapes by mouse: place the image and write the rule (wrong, then right), name the moves | All marked correct at the end |
| Plane Space by mouse: Build it, Turn the planes, in the demo's own 3x3 Systems lesson | Both marked correct (F1, F2) |
| Each of those six by keyboard alone | All marked correct |
| The teacher: gradebook, the student's work, the inspector on all six | Right credit; the answers are in words a teacher can read |
| Mastery | Opens on another course than the class (polish row) |
| Dark theme; Larger text | Every tool opens; F1 and F2 are worse with Larger text |
| A secure Test in the new student view | The frame lane's driver, with everything on: 193 checks, all pass, a course Test and a practice test, 1366 and 390 wide. I did not walk one by hand |
| Data displays, on the emulator rig (the real rules and functions; My Math Path has no published practice in the demo school) | A bar graph and box plots drawn, answered wrong and right; the server marks both as it should. The questions are the 21 drafts, put in the rig's bank by my script. Dot plots, histograms and stem-and-leaf plots were not reached |

## Shapes on the Plane on a phone, `NEW_COURSES` on

390 by 844, touch, every switch on, new student view and today's. It works although it has no phone profile (M8). The grid is 294 px square, nothing runs off the side, no control is under 32 px, a finger places the three points, and the rule and the moves can be entered. All three are marked correct in both views, one run each. Submit is a scroll away on two of the three (937 and 852 of 844), as is usual on a phone.

## How the walks are run now

Every driver of mine starts with `drivers/guard.mjs`: it refuses and logs any request that is not to this machine, and stops unless it has first seen real addresses refused. `drivers/inNoNetwork.sh` runs a driver, its server and the emulators in a network with no way out. Example: `BUILD=<built demo school> TREE=<checkout> GUARD_LOG=<file> ./inNoNetwork.sh ./school.sh node studentTools.mjs`. Repeated behind both, with the same results as before: the demo school opening, the new tools by mouse, and data displays on the emulator rig.

`planeSpace.mjs` failed once in four runs with all on ("A is tilted", a mouse drag), and passed the other three: a check to watch, not a finding.

## Step 2, part two: every switch ON

Tree `694cb12562bf` (the five build switches set to true). Exit 0: lint, build, `build:firebase`. The first-load check fails (M4).

**The features' own browser checks, one at a time: 15 of 16 pass.** Plane Space (4 files), Shapes, Grab the Graph (58 checks), the new student view (secure Test 193, question frame 263, frame 110, Grades 89, places 421, bar text 12), the new teacher view (96, widths, a plain district).

The one red, `newStudentViewScreens.mjs`, 75 of 76: "and Grades knows it is hidden". Red in four runs, with all on, with the new student view alone, and on the student-view lanes' own copy (`c884d542765d`). **The product is right; the check is wrong.** On a phone the button's words wrap, and the check looks for "Show grade" on one line. Walked by hand at both sizes: no grade is shown on Grades or Home once hidden, and it stays hidden.

**Student Home's first load, by content with file names held still** (`compare.mjs`, given my tree's own `firstLoadBudget.mjs`, since `main`'s does not count the new view's Home). Whole set built twice, each pair identical:

| On | Bytes gzip against all off (697,350) |
|---|---|
| All five | **+34,341** |
| New student view alone | +29,367 |
| `NEW_COURSES` alone (Shapes) | +4,496 |
| `PLANE_SPACE` alone | +472 |
| Data displays alone; Grab the Graph alone | 0; 0 |
| The four without the new student view | +4,956 |

The single switches were built once each.

**Emulator suites with all on, each run once, one at a time: all 17 exit 0.** Rules 440; My Math Path journey 12; secure navigation 26; auto-finalize 11; test cycle 41; lesson import 6; canonical persistence 35; grade authority 14; Warm-Up reopen 1; Path release 4; callable isolation 5; callable boundaries 101; record district 13; district records 6; readiness 9; guard 11; Live Challenge launch 11. Plane Space's server tests: with all off 12 of 12; with all on 9 of 12, the three being its "the switch ships off" tests, which cannot pass on this tree.

**`tests/tools` with all on: 2,083 of 2,084, exit 1.** The one is M8.

**Not run with all on:** the other emulator suites of `full-platform-suite.yml` (exports, purges, backfills, account merge, storage rules and the like), and the accessibility, contrast and capability browser workflows. The platform suite is below.

### The platform suite with all on

Tree `694cb12562bf`, one run, alone: **22,505 tests, 22,439 passed, 64 failed, 2 skipped, exit 1.** The 39 files with a red were then run with each switch on alone. **No test is red only because the switches are on together.** I sorted them by reading each failure's message; I did not try a fix for any.

| Pile | Tests | What |
|---|---|---|
| Red with all off too | 2 | M6 and M7 |
| Pins a switch off, as it should | 23 | Shapes 9, Plane Space 9, new student view 2, data displays 1, Grab the Graph 1, and the page that says how each switch ships |
| Holds today's lists, counts, source text or words; changes with the switch | 17 | Plane Space's lesson blocks change five counts and readings; four tests read the tool registry as text or name its tools; two expect today's student screens; one lists the tools with an Undo history; one generated page is out of date; four use G.9A as a standard with no name, and Shapes gives it one |
| Real work owed before a switch goes on | 22 | below |

| Owed | Switch | Tests |
|---|---|---|
| The demo school cannot be built (F0) | Plane Space | 10 |
| No phone profile (M8); no Work View entry; no workload profile for how much a question counts | Shapes | 1; 2; 1 |
| Fields the grader reads (`goal`, `startPlanes`) with no decision on whether they stay public; no example question for Shapes | Plane Space; Shapes | 1; 1 |
| Not in the accessibility scenes, the Enter-key survey or the draft-saving sweep | both | 1; 1; 1 |
| The button says "Submit" where a press spends no try; every other tool says "Check" there | both | 1 |
| Declared exempt from Work View, a status kept for tools that are not graded | Plane Space | 1 |
| The public page's "272 Texas math expectations" becomes 378 | Shapes | 1 |

## Step 2, part one: every switch OFF

Every built site here was built once, with one fixed build stamp.

| What was compared, by content with file names held still | Result |
|---|---|
| The tree without the teacher patches, against `main` + SV-0 + TV-1 + grades 6-8 patch 1 | Identical, file for file (`diff -r`). So the new student view, Grab the Graph, Plane Space, Shapes, data displays and place a point together change nothing while off |
| The same tree against `main` | 5 files: `App` (TV-1, the owner's Q189), and `Graphing2`, `pathToolContracts`, `PathCoverageAudit`, `editorPreflightWorker` (grades 6-8 patch 1, which has no switch) |
| The whole tree against `main` | 48 files changed, 4 added: the teacher patches P1 to P25 as well, some of which show in the classic view on purpose (P25) |
| First load, whole tree against `main`, gzip | sign-in 0; student Home +2; teacher Home -101 |

**Full platform suite, all off, on the first tree `16ebfd9e313f`: 22,499 tests, 22,491 passed, 6 failed, 2 skipped, exit 1.** Bisected: four came with Plane Space (three fixed by its newest cut, M6 is left), one was my own joining of two import lines (fixed in my tree; a test reads them as two lines), one is M7. 

**The newest tree `e63afc07170e`, all off, no seed workaround, one run alone: 22,504 tests, 22,500 passed, 2 failed, 2 skipped, exit 1.** The two are M6 and M7; nothing new.

Exit 0: lint, build, first-load budget, `build:firebase`, writing check. The switch ledger exits 1 (finding M2).

## Step 1: what is in the tree

**Rebuilt at about 22:55 UTC with Plane Space patches 2 to 7 and the 8.10C drafts as re-cut that evening; nothing else had moved.** Product tree now `d7e0b54b5bc7`, with the demo school `e63afc07170e`; five switches on, `694cb12562bf`. The table below is the first assembly; the order is the same.

**All six switches can be built, and are in one tree.** First product tree `cfb58c4d3a13`. With the demo school on it (test files only, the six-lesson Library): `16ebfd9e313f`. Every patch's sha256 matched its lane's page, and each stack, rebuilt alone on its own base, gave the lane's stated tree.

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

### What a visitor sees

**The scratch-only workaround for F0 was in force for every finding and polish row from builds with Plane Space on** (the demo seed answers the two Plane Space questions; it is not on this branch and will not be). Every one: demo school, 1366 by 768. "All off" is my tree with every build switch off.

| # | Rate | Switches | What a visitor sees |
|---|---|---|---|
| F0 | BLOCKER, for the demo school only | `PLANE_SPACE` alone is enough. Fine with all off, and with the other four on | **The demo school does not open.** A blank page for the teacher, and for a student in either view. The seed has to make up class work for the two questions that became Plane Space, and stops: "no way to answer a planeSpace question" (`demoSchoolAlgebraTwo.js`, `demoResponse`). With an answer given for them (scratch only) all three open |
| F1 | SERIOUS | New student view and `PLANE_SPACE` together. Not in today's view | **In "Build it", the words naming the four number controls are hidden under the minus buttons**: "x nu", "eq". The words end at 852, the button begins at 820. [Picture](together-tester-two/pictures/F1-build-it-labels-under-buttons.png) |
| F2 | SERIOUS | The same pair | **"Turn the planes" opens with Submit below the screen** (764 to 808 of 768), with Start over and Sound. In today's view Submit is on the screen, but the picture's turn buttons and Reset view are cut (736 to 780). [Picture](together-tester-two/pictures/F2-turn-the-planes-submit-below.png) |
| F3 | SERIOUS for a demo | All off too; worse in the new student view. Not caused by Grab the Graph | **After Submit on a graph match, the graph leaves the screen.** "Correct!" is read under an empty panel. All off, a strip of the graph is left (-248 to 132, under the bars); in the new view none (-461 to -227). The long "Transformation bridge" panel pushes the verdict down. One Submit in each of four builds, three with all on. [Picture](together-tester-two/pictures/F3-correct-under-an-empty-panel.png) |
| F4 | SERIOUS for a demo | All off too | **The graph to match is squashed.** A unit up is 62% of a unit across, so y = \|x\| is not at 45 degrees; 54% with Grab the Graph. The new view keeps the shape but the grid is 291 by 156 px, so Grab's half step up is about 5 px. Measured twice in the new view with Grab, once in each other build. [Picture](together-tester-two/pictures/F4-squashed-graph.png) |
| F5 | MINOR, reported, not bisected here | All on. The grades 6-8 lane reports the same button covering long questions, without these switches | **A bar-graph question opens with its answer box behind "Check my answer".** The button floats at 710 to 758; the box begins at 746, and its label is hidden. Scrolling shows it. Two students. [Picture](together-tester-two/pictures/F5-display-answer-box-under-button.png) |
| F6 | SERIOUS when it happens; it needs an AI reply that leaves out the question's role, which the copied request asks it to keep | **All off too: plain `main` `06dfdc16382a`, one run; two runs with all on.** Not caused by any switch | **A quiz question repaired by pasting an AI reply leaves the quiz.** The editor says "Question replacement accepted", with no word about the section; after Save the lesson holds an empty Quiz and a new Practice section with the question in it. Elena Navarro, new teacher view, 1366 by 768: a quiz kept in the Library, its question editor, Repair / Rewrite with AI, Paste AI Replacement, Save. [Picture, accepted](together-tester-two/pictures/F6-pasted-main.png). What a student is then given was not opened |

### For the merge order only (no visitor sees these)

| # | Rate | What |
|---|---|---|
| M1 | SERIOUS | **Plane Space and Shapes do not apply one after the other.** They add lines at the same places in ten code and test files plus `vite.config.js`: the grading manifest and graders, `submissionIngestion.mjs`, five tool registry files, V5 authoring and Pre-Flight. Place a point and Shapes meet in `pathToolContracts.mjs` and two test helpers. Resolved here by keeping both sides; `submissionIngestion.mjs` and `authoringIntentV5Core.js` also need a closing brace put back by hand. Whichever lands second is cut again |
| M2 | MINOR | The switch ledger exits 1 on the joined tree: 30 hunks without a box, 145 recorded hunks gone. The joining does this; the records are owed at the merge |
| M4 | SERIOUS, at switch-on | First-load check with all on: student Home 725.5 KB against a baseline of 685.0 (8.0 allowed), so it fails. Alone: new student view 720.5, `NEW_COURSES` 695.5 (both fail); Plane Space 691.5; data displays and Grab the Graph 691.0, as off. One build each |
| M8 | SERIOUS, at switch-on | With `NEW_COURSES` on, alone or with the rest, Shapes on the Plane has no phone profile: `representationBridgeAuthoringV5.test.mjs`, "has a valid mobile interaction profile", names `planeFigures`. Four runs, all red; green with the other four switches, each alone. Not looked at on a phone |
| M5 | MINOR | Plane Space's newest cut (patch 5, `085302385cbe`) no longer leaves the off build as it was: three files differ on its own base, +39 raw bytes in `assignmentV5PreflightModel`, teacher Home +14 and student Home +2 gzip |
| M6 | MINOR | Still red on Plane Space's newest cut, on its own stack: `rolelessLabels.test.mjs`. The move log is a plain `<p>` with an `aria-label` (`planeSpaceControls.jsx:119`) |
| M7 | MINOR | The demo school's files on `main` need `T1_L1_Solving_Linear_Equations.json` in `DRIVER_LESSONS` (`ciPlan.test.mjs`) |
| M3 | MINOR | `grab-02` and the student view add steps at the same place in `student-runtime-browser-gates.yml`; the "every switch off" page and `vite.config.js` clash for every tool. Both sides kept |

## Polish notes

Raise only. Each row was seen on one walk, in the new teacher and student views; only the rows also listed under Findings were bisected.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
|---|---|---|---|---|---|
| Edit questions on a Library lesson, ↓ on the last question of a section | The card moves below the next section's question; Save puts it back and says nothing | no | teacher | `AssignmentQuestionEditorBase.jsx:320` | Elena Navarro; a made-up two-section lesson; all on |
| Edit questions, after an AI reply is pasted | The green "Question replacement accepted" notice, which says to save, lies over Save Assignment Questions. [Picture](together-tester-two/pictures/F6-pasted-main.png) | yes | teacher | | Elena Navarro; plain `main`, all off |
| Last question of a section, new student view, after Submit | "Continue to your results" is cut off in the right-hand column: "Continue to your re" | yes | student | | Kai Adler; all on; one look |
| Plane Space or Shapes, student with the Larger text support, new student view | Buttons and tabs grow a great deal; the task, the directions and the words beside the controls do not. "More" is cut to "Mo…", "Assignments" fills the rail edge to edge. [Picture](together-tester-two/pictures/P-larger-text-plane-space.png) | yes | student | `studentQuestion.css` | Quinn Adler; all on |
| Any question, new student view, while the Warm-Up is open | "Warm-Up is active" lies over half of Submit in Build it until it is closed | yes | student | | Kai Adler; all on |
| Any question, new student view | "Warm-Up open" twice and "Full screen" twice on one screen; "Open Work View" hangs over the edge of the tool's blue title bar | yes | student | | Kai Adler; all on |
| Graph match, as opened | The words "vertex" and "arm" lie on the axis numbers and touch each other | yes | student | `GrabTheGraph.jsx` | New Tools Tour, question 1; all on |
| Graph match, right after a wrong Submit | "This is the same answer as your last try. Submitting it again uses another try." shows at once, before the student has done anything | no | student | | the same; all on |
| Shapes, "Name one move, or two in a row" | The image is labelled A″, B″, C″, which says two moves were used | no | student | `PlaneFigures.jsx:46` | New Tools Tour, question 4; all on |
| Plan → Library | Each lesson says "onTime" or "closed", a code word. Five of the six lessons have no button to assign them. The most visible button beside "Library" is "Repair Center". [Picture](together-tester-two/pictures/P-library-ontime.png) | yes | teacher, visitor | | six-lesson demo Library; all on |
| Plan → Assignments | "ONTIME" on every lesson, also on one "not assigned" | yes | teacher, visitor | | demo school; all on |
| Right after Create & Assign | Four notices down the right side, over the search box and the lessons; the good news is last, under a warning about Google Classroom. [Picture](together-tester-two/pictures/P-four-notices-after-assigning.png) | yes | teacher, visitor | | Two-Step Equations: Practice; all on |
| Grading → Mastery, class "Algebra II, Period 3" chosen | The page opens on Algebra I and "All classes": three different answers to "which class is this?" Every student reads "Insufficient". [Picture](together-tester-two/pictures/P-mastery-wrong-course.png) | yes | teacher, visitor | | demo school; all on |
| A student's work, View Student Work, on any new tool | "No saved scratchpad is available for this question", though the work is there: it is under Inspect Response | yes | teacher, visitor | | Kai Adler; all on |
| A student's work, the list of questions | Tools by their code names: "transformationsLab", "planeFigures" | yes | teacher, visitor | | Kai Adler; all on |
| Inspect Response on a right answer | "Why was this marked wrong?" under a question marked Correct; "Recorded grader response (legacy)"; the lesson's database id beside its title | yes | teacher, visitor | | Kai Adler; all on |
| A student's work, top | "Back to class list" is a grey browser button; the student's name and score are centred in one half of a wide blue box. [Picture](together-tester-two/pictures/P-back-to-class-list.png) | yes | teacher | | Kai Adler; all on |
| Students | "Compact roster first. Open a student only when you need details.": a designer's note, not a teacher's words. Every row says "Establishing Baseline" twice | yes | teacher, visitor | | demo school; all on |
| Class, "All classes" | Each card says the period twice; its typeface is not the rest of the page's | no | teacher | | demo school; all on |
| My Path, a session, a wrong answer on a data display | One amber line, "The bar gives a number of students, not a percent." Nothing says the answer was wrong, and the count of tries has scrolled away | yes | student | | the rig's made-up student; all on |
| My Path, any question before an answer is typed | "Check my answer" is white on pale grey: it looks missing, not waiting | yes | student | | the same |
| Grades on a phone, new student view | "Hide grade" wraps onto three lines: an eye, "Hide", "grade" | no | student | `[data-hide-grade]` | Kai Adler; all on |
| Shapes on the Plane on a phone | The directions tell a phone's owner to "focus the grid and use the arrow keys and Enter" | no | student | | New Tools Tour, question 2; all on, both student views |
| Shapes, name the moves, on a phone | With a second move open, the triangle and its image have scrolled away, so the moves are chosen without seeing them. [Picture](together-tester-two/pictures/P-shapes-moves-phone.png) | no | student | | New Tools Tour, question 4; all on, both student views |
