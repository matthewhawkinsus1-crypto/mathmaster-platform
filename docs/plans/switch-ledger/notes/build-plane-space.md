# Plane Space build lane: why each hunk is in its box

Design: `docs/plans/2026-12-22-tools-reimagined.md`, concept 1 ("Plane Space"). The owner said yes on 22 December 2026 (his answer to Q211).

The switch is `PLANE_SPACE` in `functions/shared/learningDesignSwitches.mjs`, **off as shipped**. The build defines `globalThis.__PLANE_SPACE__` from it (`vite.config.js`).

Every hunk of this lane is box **b**: behind that switch, or a new file that only switched code loads.

## How "off changes nothing" was checked

1. `tests/platform/planeSpaceSwitch.test.mjs`: the build's value is the constant; the tool is in no registry; an item naming it cannot be validated; the server holds a submitted one (`plane-space-off`); nothing an off build must drop runs at import.
2. Two builds with the same fixed stamp (`VITE_MATHMASTER_GIT_SHA=000000000000 VITE_MATHMASTER_BUILT_AT=2026-01-01T00:00:00.000Z vite build --outDir <dir>`), one of `main` and one of `main` plus the slice, in checkouts set up alike. `diff -r` of the two folders prints nothing, the manifest included. The count of files is in the lane's page for each slice (`docs/handoffs/lanes/build-plane-space.md`).

## PLANE-SPACE-1-SWITCH: the switch and the registration

- `learningDesignSwitches.mjs`: the constant, `planeSpaceOn()` and `isPlaneSpaceItem()`.
- One switched line or block in each registry: `toolCatalog.js`, `toolRegistry.js`, `toolCapabilities.js`, `toolSchemas.js` (the id, and the question check), `toolStatePersistence.js`, `workViewInventory.js`, `mobileToolProfiles.js`, `MathToolsLab.jsx` (a sample question), `questionValue.mjs`, `gradingManifest.mjs`, `toolGraders.mjs`. Each has an import of the constant or of a function called only in the switched branch; the build drops both.
- `submissionIngestion.mjs`: while the switch is off, a submitted Plane Space item is held for the teacher. No question of today's is one: the tool schema refuses the id while off.
- New files, loaded only by switched code: `toolMath/planeSpace/planeSpaceMath.mjs` (tests: `tests/tools/planeSpaceMath.test.mjs`), `serverGrading/declarations/planeSpace.mjs`, `serverGrading/tools/planeSpace.mjs`, `src/tools/planeSpace/PlaneSpace.jsx`, `planeSpaceToolLoader.js`, `planeSpacePersistence.js`.
- With the switch on: `tests/platform/planeSpaceRegistration.test.mjs`.

## PLANE-SPACE-2-BUILD: "Build it"

- `serverGrading/tools/planeSpace.mjs`: the build mode now grades. The work is `{ planes }`, twelve whole numbers; each requirement of the goal is one part, worked out in exact whole-number arithmetic (`planeSpaceMath.mjs`). No answer is stored. Tests: `tests/tools/planeSpaceSharedGrading.test.mjs` (the browser path and the server path agree).
- `planeSpaceMath.mjs`: one sentence reworded (`axisNote`).
- `src/tools/planeSpace/PlaneSpace.jsx`: the Build it screen. New files it alone imports: `planeSpaceScene.js` (the picture, a plain 2D canvas; tests: `tests/tools/planeSpaceScene.test.mjs`) and `planeSpace.css`.
- `planeSpacePersistence.js`: names the three `useState` values that are not an answer.
- Every one of these is reached only through the switched loader or the switched registration. Checked again by the two-build comparison: 783 files, `diff -r` prints nothing.
- In a browser with the switch on: `tests/browser/planeSpace.mjs` (1366 by 768, keyboard alone and mouse alone).
- These records are keyed against the tree this slice lands on, `main` with PLANE-SPACE-1-SWITCH applied: `node scripts/switch-ledger.mjs --base <PLANE-SPACE-1-SWITCH's last commit> --head <this slice's last commit>` exits 0. Each later slice of this lane is recorded the same way, against the slice before it.

## PLANE-SPACE-3-TURN: "Turn the planes"

- `serverGrading/tools/planeSpace.mjs`: the turn mode now grades. The work is `{ moves }`. The grader replays them on the question's own system in whole numbers, refuses an illegal move (and with it the answer), and marks one part for each of x, y and z standing alone. Nothing the browser says about the system is read. Tests: `tests/tools/planeSpaceTurnGrading.test.mjs`.
- `src/tools/planeSpace/PlaneSpace.jsx` now holds both activities; the picture moved to `PlaneSpacePicture.jsx` and the buttons to `planeSpaceControls.jsx`, both new and imported only by it. `planeSpace.css` and `planeSpacePersistence.js` follow.
- All of it is reached only through the switched loader or the switched registration. Checked again by the two-build comparison (the count of files is in the lane's page).
- In a browser with the switch on: `tests/browser/planeSpaceTurn.mjs` (1366 by 768, keyboard alone and mouse alone).
- Recorded against PLANE-SPACE-2-BUILD's last commit.

## PLANE-SPACE-4-FIT: the fit at 1366 by 768, themes, motion and sound

- `planeSpace.css`: the picture is sized to the window once the app's bars are counted, and the three plane buttons share one row. `PlaneSpace.jsx`: a Sound button, off to begin with. New file `planeSpaceSound.js`, imported only by the component. `planeSpacePersistence.js` names the new `useState`.
- All of it is reached only through the switched loader. Checked again by the two-build comparison.
- In a browser with the switch on: `tests/browser/planeSpaceFit.mjs`.
- Recorded against PLANE-SPACE-3-TURN's last commit.

## PLANE-SPACE-5-TEACHER: review before assigning, and View Student Work

- Three files that are always loaded gain a switched line each: `authoringIntentV5Core.js` (a lesson question's `planeSpace` block is read, in two places), `assignmentV5PreflightModel.js` (the Plane Space check joins Pre-Flight), `responseInspectorView.mjs` (View Student Work reads the work as equations and moves). Each is inside `(globalThis.__PLANE_SPACE__ ?? PLANE_SPACE)`, so an off build folds it away with its imports.
- New files reached only through those lines: `planeSpacePreflight.js`, `planeSpaceView.mjs`.
- `planeSpaceMath.mjs` reads a question's planes named A, B, C (the form Firestore can store) as well as listed; `PlaneSpace.jsx` and its CSS gain the teacher's note; the loader's sample question uses the named form. All behind the switched loader.
- Off is proved two ways: `tests/platform/planeSpaceTeacherSideOff.test.mjs` (a lesson with the block compiles, stores and passes Pre-Flight exactly as the same lesson without it), and the two-build comparison (783 files, no difference from main).
- Recorded against PLANE-SPACE-4-FIT's last commit.

## PLANE-SPACE-6-SERVER: the blank rule on the declaration

- `functions/shared/serverGrading/declarations/planeSpace.mjs` gains the `blank` rule and the few lines that read a question's opening planes. The declaration is still built on first use and called only inside the switched registration, so an off build drops all of it. Checked again by the two-build comparison.
- The rest of the patch is tests (the emulator suites and `tests/tools/planeSpaceBlank.test.mjs`).
- Recorded against PLANE-SPACE-5-TEACHER's tree. The lesson commits that sit between them on the branch change no file under `src/` or `functions/`.

## PLANE-SPACE-9-STUDENT-WORK (the owner's yes, Q722)

The Gradebook's View Student Work dialog (`src/app/teacher/controls/teacherDialogViews.jsx`) gains three hunks, all box b: a helper that is `null` unless `globalThis.__PLANE_SPACE__`, and the two ends of `renderTeacherScratchpadDialog`, which now names what it drew (`const shown = (…)`) and hands back `globalThis.__PLANE_SPACE__ ? withPlaneSpaceStudentWork(shown, teacherScratchpadDialog) : shown`. Off, the build folds the helper away and the hand-back to `return (…)`, as it was. What `createTeacherDialogViews` returns is untouched: the three names App takes, by position (`tests/platform/helpers/appScreens.mjs` holds that, and a first cut that put the switch in that return line broke five tests there). The file gains no import line. Three earlier forms were measured and taken out: `import { Suspense, lazy } from 'react'` left 94 bytes in one teacher chunk of an off build; importing the app's own on-demand helper moved that helper into a chunk of its own; and a `{switch && <holder />}` child inside the dialog's JSX left a `false` (3 bytes). As cut, every file of the off build is the base's, byte for byte. The three new files (`planeSpaceStudentWorkMount.jsx`, `PlaneSpaceStudentWork.jsx`, `planeSpaceStudentWorkFacts.js`) are reached only through the `import()` inside the helper.

## PLANE-SPACE-10-WORDS (the owner, Q226)

Seven hunks in two files the tool already owned, all box b: `planeSitsWords` in `functions/shared/toolMath/planeSpace/planeSpaceMath.mjs` (where one plane sits in the box, in words), and its three uses in `src/tools/planeSpace/PlaneSpace.jsx`. Both files reach a browser only through the tool's switched loader, so every file of an off build is still the base's. `PLANE_SPACE_FIT_FOR_GRADED_CHECKS` stays `false`: only the note above it is reworded. Lifting it is a later patch, after the screen audit has judged these words.

## PLANE-SPACE-11-STUDENT-WORK-OWED (owed to the grading audit of patch 9)

`src/tools/planeSpace/PlaneSpaceStudentWork.jsx`, a file patch 9 added, box b: when the `inspectStudentResponse` call fails the section now says the planes could not be opened, where it drew nothing. The file is reached only through the `import()` inside the dialog's switched helper, so an off build has no line of it; the off build is again the base's, byte for byte. No existing file of the app is touched. The rest of the patch is tests: `tests/platform/planeSpaceStudentWorkDrawn.test.mjs` draws the real dialog in node with the switch on and off, so the platform suite goes red if the holder leaves the drawn dialog.

## PLANE-SPACE-12-PICTURE-IN-PIECES (the integrator, after the screen audit of patch 10)

Hunks in two files the tool already owned (`src/tools/planeSpace/PlaneSpace.jsx`, `PlaneSpacePicture.jsx`), all box b: the picture's label becomes one sentence, and the words on each plane move to a list beside the picture that is not drawn. Both files are in the tool's own chunks, which an off build does not have; the off build is again the base's, byte for byte. `PLANE_SPACE_FIT_FOR_GRADED_CHECKS` is not changed.

## PLANE-SPACE-13-STATUS-BOX-HEARD (from listening with a screen reader, and the screen audit of patch 12)

Hunks in three files the tool already owned (`PlaneSpace.jsx`, `planeSpace.css`, and a comment), all box b: the status box becomes one paragraph whose heading ends in a full stop, and where verdicts are withheld the chosen plane comes first. The tool's own chunks only; the off build is again the base's, byte for byte.

The records are keyed to the set measured from the base (patches 9 to 13 in one step), as every earlier patch of this lane was. Measured from one patch to the next the ledger reports a record of the earlier patch as gone, because a later patch moves the same hunk (the screen audit of patch 12 saw this for 11 and 12). The patches are meant to land together.

## PLANE-SPACE-14-HEADING-SPACE (from the second listening)

Two lines of `src/tools/planeSpace/PlaneSpace.jsx`, box b: the space after the status box's heading moves outside the `<strong>`. The tool's own chunk only; the off build is again the base's, byte for byte.

## PLANE-SPACE-15-OUTSIDE-THE-BOX (the owner, Q767)

One hunk of `functions/shared/toolMath/planeSpace/planeSpaceMath.mjs`, box b: in `planeSitsWords`, "outside the box" leaves the middle of the crossings sentence and becomes a sentence of its own that names the axes. The words are said only by the tool, which is behind `PLANE_SPACE`; the off build is again the base's, byte for byte.
