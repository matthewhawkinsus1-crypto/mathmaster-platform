# Plane Space ("Turn the Planes"): what was built and how it was checked

Lane `claude/lane-build-plane-space`, 22 December 2026. Nothing here is merged or deployed. Every patch ships with the switch `PLANE_SPACE` off.

## What it is

A new tool for the Algebra II lesson "3×3 Systems: Planes & Elimination" (TEKS A2.3B), with two activities:

- **Build it.** Three planes in a box. The student tilts and slides them until they meet the way the task asks (in one point; through a starred point; no solution with no two parallel; sharing one line). The browser sends twelve whole numbers. The server works out how the planes meet in exact whole-number arithmetic and marks it. Many builds are right.
- **Turn the planes.** A system of three equations. The student adds a multiple of one equation to another, one move at a time, and watches that plane turn about the line it shares with the other, while the point where all three meet stays put. The browser sends the list of moves. The server holds its own copy of the system, replays the moves, refuses one that is not legal, and checks that x, y and z each stand alone at the end.

No answer key exists in the browser for either. The picture is a plain 2D canvas; there is no 3D library.

The design and the prototype it grew from are `docs/plans/2026-12-22-tools-reimagined.md` (concept 1) and `prototypes/tools-reimagined/` on the branch `claude/lane-tools-think-tank`. The new files' headers cite that plan; it is not on main at this base.

The owner's decisions of 22 December that this follows: the meeting point is a dot with no numbers, and is never shown in a test; "many right answers" is accepted, and View Student Work shows what the student built; sound yes, off by default; school Chromebooks have no touch screens, so everything works by mouse and by keyboard.

## The patches


| Patch | Applies onto | Last commit on the branch | Tree after | sha256 of the file | Commits | Full platform suite on that tree |
|---|---|---|---|---|---|---|
| `PLANE-SPACE-1-SWITCH.patch` | main `32a5b9bb41f4809e9dcc977dc7a7a56eb9b48ea9` | `44bf2ffac3cc1dec7b088f35ef34fd4c67df63e7` | `e8efa1fd451f36cc603946b3c32e532d391bafce` | `ac8ac5406d41c424407f1dfae4db536bc5e41ce54acb78ec139ea52e7922fa6f` | 3 | not run yet |
| `PLANE-SPACE-2-BUILD.patch` | `PLANE-SPACE-1-SWITCH` (`44bf2ffac3cc`) | `c23c7e35273332576005bb2d75d872945b1c72d8` | `759a6b7b08844056306cff9c38cda65683e100f9` | `4d8992aab572d67fefe8591ec0f70c0c54583bba680c541bfe323bc5362b875b` | 3 | not run yet |
| `PLANE-SPACE-3-TURN.patch` | `PLANE-SPACE-2-BUILD` (`c23c7e352733`) | `e16b6aee60127c50f9d87a48e78382a3b7056177` | `c486077da8f794a530622f881471ec7cdf927b6b` | `87732ed492aa0fbe60af17a8ed09d5231f3ea37aa7d2bd24ec2346dd5085c3fa` | 2 | not run yet |
| `PLANE-SPACE-4-FIT.patch` | `PLANE-SPACE-3-TURN` (`e16b6aee6012`) | `eee58c04d94d5cbb2881e4520a20611387a4be62` | `511fc23b76fcc9c8681ded07ce6d6d2dbff5797f` | `f94f27a7e0a46aec00ab2d0c25bf101a3e6a92ed058c912483889a7acea1d272` | 3 | not run yet |
| `PLANE-SPACE-5-TEACHER.patch` | `PLANE-SPACE-4-FIT` (`eee58c04d94d`) | `daba40ced2868b48daeae63e8667cba09be86dcc` | `5f6308fc732a1a93bba09895a6a5f7be3267dea3` | `a37e5df0a2ffff5f4dd304a9ee0f3d2d25e84c245b167af06b7f5fdef3e23ad2` | 2 | not run yet |

Patches 1 to 5 are the tool. Patch 6 is the lesson and can be left out: the tool lands without it.

## How the switch keeps it off

`PLANE_SPACE = false` in `functions/shared/learningDesignSwitches.mjs`. Every place the tool is registered or read asks `(globalThis.__PLANE_SPACE__ ?? PLANE_SPACE)`, and `vite.config.js` gives the build that value as a constant, so an off build folds all of it away.

Proof for every patch: a build with a fixed stamp is compared, file by file, with the same build of main (783 files). There is no difference in any patch. Nothing joins the first load.

With the switch on (measured on a build made for the purpose, never shipped): the tool is its own chunk, loaded only when a Plane Space question is opened. The first load grows by about 0.2 KB.

## Existing files changed

No file of today's planes tool (the Systems Workspace's 3D model) is touched, and nothing in `CoordinatePlane.jsx` or the Transformations Lab.

- Patch 1, one switched line or block each: `functions/shared/learningDesignSwitches.mjs`, `vite.config.js`, `src/tools/toolCatalog.js`, `toolRegistry.js`, `toolCapabilities.js`, `toolSchemas.js`, `toolStatePersistence.js`, `workViewInventory.js`, `src/platform/mobile/mobileToolProfiles.js`, `src/dev/MathToolsLab.jsx`, `functions/shared/questionValue.mjs`, `functions/shared/serverGrading/gradingManifest.mjs`, `functions/shared/serverGrading/toolGraders.mjs`, `functions/shared/submissionIngestion.mjs`, and a row in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`.
- Patch 5, one switched line or block each: `src/platform/contract/authoringIntentV5Core.js` (two places), `src/platform/preflight/assignmentV5PreflightModel.js`, `functions/shared/responseInspectorView.mjs`.
- Patch 6: `docs/assignments/Algebra_II_Honors_3x3_Systems_Day1_V5_FINAL.json`.

Everything else is a new file.

## What the lesson patch does

Of the lesson's four multiple-choice plane questions:

- Classwork 1 carries a `planeSpace` block for Build it (three stacked planes to bring to exactly one point).
- Practice 4 carries one for Turn the planes, on the system the question always had. Its one solution is (1, 2, −1), inside the picture. A student can finish it in eight moves.
- Classwork 3 and the exit ticket's second question stay as written reflection. The right option is now third on one and second on the other.

The blocks are read only while the switch is on. With it off the lesson compiles to exactly what it did before, apart from the order of those two option lists.

Three things to know:

1. **Turning the switch on does not change lessons already saved.** A lesson imported while the switch is off is stored with the multiple-choice questions. After the switch is turned on, the lesson has to be imported again for the two questions to become Plane Space. Assignments already given to a class stay as they are.
2. **While the switch is off, classwork 1 and practice 4 are still multiple choice with the right option first.** The decision named only the two that stay. Moving the right option on these two as well is a two-line change if wanted.
3. **A stored question names its planes A, B and C** (`{ "A": [2, 3, -1, 9], "B": [...], "C": [...] }`), because the database cannot hold a list inside a list. Pre-Flight refuses planes written as a list of lists and says why.

## How each patch was checked

For every patch, on a clean checkout of its last commit: lint; all of `tests/tools`; the full platform suite; the off build compared with main's; the first-load budget, off and on; the Firebase hosting build; the functions manifest against main; the writing check; the theme-colour audit; the switch ledger. The exact output is at the end of this page.

The switch ledger: each patch's records are keyed against the patch before it, which is the tree it lands on. Checked with `node scripts/switch-ledger.mjs --base <patch before> --head <this patch>`; every hunk has a box.

Each patch has tests that fail without it. They are in `tests/tools/planeSpace*.test.mjs` and `tests/platform/planeSpace*.test.mjs` (79 tests by patch 6). For the lesson, the tests were run against the lesson as it was and six failed.

In a browser (Chromium, 1366 by 768, a dev server with the switch on, the item mounted through the app's own question engine):

- `tests/browser/planeSpace.mjs`: Build it by keyboard alone, then by mouse alone, and the starred point.
- `tests/browser/planeSpaceTurn.mjs`: Turn the planes by keyboard alone, then by mouse alone.
- `tests/browser/planeSpaceFit.mjs`: inside the assignment's header, sticky navigator and support bar, the picture and every control including Submit are on screen at once, in the light, dark and high-contrast themes; Tab alone reaches every control and none is under a bar; plane colours against the background and ink (3 to 1 and 4.5 to 1); forced colours; reduced motion; sound silent until turned on; the picture's text alternative and the live description; the teacher's note. The fit and contrast checks were each broken on purpose once and failed.
- `tests/browser/planeSpaceLesson.mjs`: the real lesson, imported as a teacher's paste is. Classwork 1 built by keyboard alone and marked right; practice 4 solved in eight moves by mouse alone and marked right; both fit between the app's bars.

All four pass on the final tree.

## What was not checked

- **A real Chromebook.** Everything was run in desktop Chromium at 1366 by 768.
- **A screen reader.** The names, roles, the live region and the picture's text alternative were checked as the browser exposes them. Nobody listened to it with ChromeVox, NVDA or VoiceOver.
- **The real signed-in app.** The browser checks mount the question through the app's question engine, with a copy of the assignment screen's bars built from the app's own class names. They do not sign in, load an assignment from the database, or call a deployed function.
- **The grading function as deployed.** The grader was run as the shared module the server calls. It was not run through the Functions emulator.
- **The teacher's screens in a browser.** Pre-Flight and View Student Work were tested as the data those screens draw. The screens themselves were not opened with a Plane Space item.
- **Firestore rules tests** (`npm run test:rules`). Not run. No rules file is changed.
- **Printing** a Plane Space question, a phone or a touch screen, and any browser other than Chromium.
- **Students.** Nobody has used it.

## With the switch on: tests that would need their lists extended

These are written for the off state and pass. When the owner turns the switch on, they will need Plane Space added to a fixture or a count, the same as for any new tool: the `toolDraftSyncContract` and `enterContractSurvey` fixtures; the count of 26 tools in `accessibilityCertificationContract` and `studentFocusNotObscured`; the gates that read `toolRegistry.js` as text (`toolDraftPersistenceContract`, `serverGradingCoverageGate`, `drawnQuestionKind`); the example in `assignmentKeySplitCoverageGate`; `SERVER_GRADING_COVERAGE.md`; and `SWITCH_DEFINES` and `TOOL_DRAFT_SWITCHED_SCENES` in `tests/platform/helpers/toolDraftRender.mjs`.

## Polish notes

Things passed by that a person would notice. None stops the tool working.

| Screen, and how to reach it | What a person sees | Why it reads as unfinished | Who meets it |
|---|---|---|---|
| Either activity, on a 1366 by 768 screen | The picture is a 378-pixel square beside the controls. | It is sized so that nothing is ever cut off and Submit stays on screen. On a larger screen it grows to 560, but on a Chromebook it is smaller than the prototype's. | Students |
| Turn the planes, after Submit | The three result lines appear under the buttons, and the page needs a small scroll to read the last one. | Before Submit everything fits; the result does not. | Students |
| Either activity, press Sound, go to the next question | Sound is off again. | The choice is not remembered from one question to the next. | Students who want sound |
| Build it, in an exit ticket | The words under the equations say "All three meet in one point" as soon as they do. | Where verdicts are held back the dot is hidden, but the live description still says how the planes meet. It is the screen-reader route to the picture, so hiding it would shut those students out. A decision for the owner: accept it, or keep Build it out of exit tickets. | Students, in an exit ticket |
| Turn the planes, a student who wants 13 times an equation | The dial stops at 12. | The student has to find another route (there always is one, and Start over is there). Nothing explains why the dial stops. | Students on harder systems |
| Turn the planes, Rename | Only "× (−1)", "× 2", "× 3" and one divide button. | To multiply by 5 a student has to go another way. The server accepts any whole multiplier to 12; the screen offers three. | Students |
| Teacher's preview of the item | The note "For the teacher" adds about 80 pixels under the buttons, so on a 1366 by 768 screen the whole tool may no longer be on screen at once. | The fit was held for the student's screen only. | Teachers |
| Either activity, a student whose profile names Spanish | The tool's own words (buttons, the description of how the planes meet) are in English. | No translation of the tool's words was written. The question's prompt follows the lesson. | Spanish-speaking students |
| Either activity, Help or Hint | No hint of the tool's own. | The lesson's plane questions had none, and none was written. | Students |
| Turn the planes, a long session | The move log is one running line: "Moves (9 of 40): 1. …; 2. …". | It wraps and is hard to scan after about ten moves. | Students |
| Math Tools Lab (developers' page), switch on | One sample item. | Only Build it has a sample there. | Developers |
| The browser checks | The assignment's bars are a copy made from the app's class names. | If the real bars change height, the copy will not know. | Whoever maintains the checks |

## The gates, as run

### PLANE-SPACE-1-SWITCH

The gates for this patch have not finished yet. This page is updated when they do.

### PLANE-SPACE-2-BUILD

The gates for this patch have not finished yet. This page is updated when they do.

### PLANE-SPACE-3-TURN

The gates for this patch have not finished yet. This page is updated when they do.

### PLANE-SPACE-4-FIT

The gates for this patch have not finished yet. This page is updated when they do.

### PLANE-SPACE-5-TEACHER

The gates for this patch have not finished yet. This page is updated when they do.

### PLANE-SPACE-6-LESSON

The gates for this patch have not finished yet. This page is updated when they do.

