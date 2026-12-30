# Plane Space ("Turn the Planes"): what was built and how it was checked

Lane `claude/lane-build-plane-space`, 22 December 2026. Nothing here is merged or deployed. Every patch ships with the switch `PLANE_SPACE` off.

## Patch 17: the screen check runs in a workflow (30 December)

Owed before `PLANE_SPACE` goes on, named by the grading audit of the flip; cut on the integrator's word, **not placed until the owner's yes (asked as Q775)**.

`PLANE-SPACE-17-SCREEN-CHECK-IN-CI.patch` applies after patch 16 (it needs 16's Quiz in the check); tree after `0928548c53f4bf8561f18994646663ff73124205`; sha256 `a6770c36e24344243447b97b90c29d7c2b70ea111a55fc446c736077ce709f66`; 3 files, +69. No file of the app is touched.
- `.github/workflows/student-teacher-journeys.yml`, job `polish-screens-2`: one step among the harness starts serves the app with the one switch on (port 5198), and one step at the end runs `tests/browser/planeSpaceScreen.mjs` against it. Two existing shared files are changed: this one and `scripts/lib/ciAreas.mjs` (one line, so a pull request that changes only the check's own files runs it).
- `tests/platform/planeSpaceScreenInCi.test.mjs` (3 tests) holds the step, its server, that no other job runs it, that the area reaches it, and that the check drives the Exit Ticket, the Quiz and the Test.
- Measured here, on 4 cores, as the workflow's own commands: the server answers in about 1.5 seconds from a cold cache; the check takes 52 seconds the first time and 50 the second. The job was measured at 9 minutes 29 seconds of its 30 on 25 December (the workflow's own note), so it stays well inside. Not measured on a GitHub runner: no workflow was run.
- **Grading audit: take, nothing owed.** It ran the check against the server the step starts (exit 0, 52 seconds), and five faults in the wiring all turned a test red. It asks that the job's first run on a GitHub runner be looked at. The owner's yes is Q775.
- Checked on a clean worktree of its commit: lint exit 0; tools tests 2170 of 2170; off build 830 files, every file the launch tip's; bytes off 0 / 0 / 0; `build:firebase` 0; `check:writing` 0; `npm run test:platform` 25582 tests, 25579 pass, 1 fail (the same base failure), 2 skipped; emulator 29 of 29; ledger clean over 9 to 17 in one step. **The functions manifest step read differently this time, and why:** it compares with `origin/main`, and this container's `origin/main` had been moved to `23f5bdcca7c9` by a fetch made to answer the integrator; main has 287 functions and the launch line 292, so it said five were added. Compared with the launch base `4be36a3b6949` itself: 292 and 292, every definition identical. The patch touches no file under `functions/`.
- On the after-release lane's third-step end (tree `4650195cd6e8`, rebuilt here) the same file applies unchanged, giving tree `29c64408edf3`; 219 of 219 CI-rule and Plane Space tests pass there. That lane places it after its track 3 and asks for one more try on that end.

## Patches 15 and 16: the reworded sentence, and the flip (30 December)

The owner said yes to both (Q767 the sentence, Q766 the flip), relayed by the integrator. The flip must land with or after patches 9 to 15; it goes to the after-release lane's third step.

`PLANE-SPACE-15-OUTSIDE-THE-BOX.patch` applies after patch 14; tree after `8da08b012705df0c2bb5af9b37668ff661eff0f6`; sha256 `68c7330bc96680a04e2c2da77340dc5304519bc5ac459d999cae571740f3e714`; 5 files, +25 −7. Switch off; the graded-check flag not changed.
- Was: "It crosses the x-axis at 7, outside the box, the y-axis at −7, outside the box and the z-axis at 3.5."
- Now: "It crosses the x-axis at 7, the y-axis at −7 and the z-axis at 3.5. The x-axis and y-axis crossings are outside the box." One crossing: "The x-axis crossing is outside the box." Three: "The x-axis, y-axis and z-axis crossings are outside the box." It comes before "It does not cross …".
- **Screen audit: take.** It ran the sentence against the arithmetic over 44,408 whole-number planes, 0 wrong.
- **The accessibility lane listened to 9 to 15** (Orca 46.1, Chromium, eSpeak; the log read and the pauses measured, not by ear; not ChromeVox, NVDA, JAWS or VoiceOver): nothing against it. All three forms heard in the picture's list and the status box, one and two after a move (three cannot happen in that item). About 300 ms before the new sentence, against 100 to 160 ms inside the one before. Patch 14's heading space heard cured on the patch itself. Its one small note: read line by line, a line can break inside "y-axis", by the window's width.
- Checked on a clean worktree of its commit: lint exit 0; tools tests 2170 of 2170; off build 830 files, every file the launch tip's; first-load budget within baseline off and on; bytes by `measure.mjs` off 0 / 0 / 0, on +6 / +5 / +307; `build:firebase` 0; 292 functions identical; `check:writing` 0; `npm run test:platform` 25578 tests, 25575 pass, 1 fail (the same base failure), 2 skipped; emulator 29 of 29; ledger clean over 9 to 15. The five Plane Space browser checks pass at 1366 by 768.

`PLANE-SPACE-16-FIT-FOR-ONE-TRY.patch` is the flip. Applies after patch 15; tree after `591b7b1381364d6745d70465e8ca9887394c3407`; sha256 `5478c9b90b99256c01d13d4a0cb65ab3612801d68e59433bfad7b2502d2c3fc8`; 11 files, +123 −81. `PLANE_SPACE` itself stays off. Both audits took this cut. Checked on a clean worktree of its commit: lint exit 0; tools tests 2170 of 2170; off build 830 files, every file the launch tip's; first-load budget within baseline off and on; bytes by `measure.mjs` off 0 / 0 / 0, on +6 / +4 / +306; `build:firebase` 0; 292 functions identical; `check:writing` 0; `npm run test:platform` 25579 tests, 25576 pass, 1 fail (the same base failure), 2 skipped; emulator 29 of 29; ledger clean over 9 to 16 in one step. The five Plane Space browser checks pass at 1366 by 768, the screen check with the Quiz.
- `PLANE_SPACE_FIT_FOR_GRADED_CHECKS` and the tool's declared `supportsAssessmentMode` become true together.
- Pre-Flight then passes a Plane Space item in an Exit Ticket or a Quiz, and a Warm-Up or Exit Ticket item that Section Recovery can deal again (Q237's refusal was built to lift with Q226's).
- **A Test section is still refused**, by a new rule that does not read the constant ("… is a Plane Space item in a Test section. Plane Space is never on a Test. …"), as a Test Cycle and an assessment context already are. This keeps the owner's "never in a Test" (Q211).
- One existing file that is not the lane's own is changed: `src/tools/toolCapabilities.js`, the `planeSpace` line only (false to true).
- **Cut twice.** The first cut (sha256 `b446dbc5558b…`, tree `1733d92c50ad`) was taken by the grading audit, and by the screen audit with one change: no test held the Test Cycle refusal, which after the flip is the only thing keeping the tool out of an Exit Ticket or Quiz section of a Test Cycle. This cut adds that test (both ways a Test Cycle is declared, every role; with the rule taken out it fails), adds the Quiz to `planeSpaceScreen.mjs`, and mends the comment above the capability. No other line differs.
- **Owed before `PLANE_SPACE` goes on (the grading audit):** no workflow runs `planeSpaceScreen.mjs`, the only check on what is withheld. Not done here: it means a new step in a shared workflow file.
- Six tests that held the refusal now hold the new rule; none is skipped. The refusals the constant lifts are still in the source, and a test reads that they are. With the Test rule taken out, five tests fail.

## Patch 14: the space after the status heading (30 December)

**Screen audit, patch 13: take.** One note for polish: where verdicts are withheld the box says the plane's name twice ("Plane B is chosen. Plane B: y + z = 0."). Left; it is in the table below.

**The accessibility lane listened again, with patch 13 applied** (Orca 46.1, Chromium, six pages, reading the log of what was sent to the voice; not by ear, and not ChromeVox, NVDA, JAWS or VoiceOver):
- Read down the page, every sentence of the status box is now said, on all six pages. Cured.
- Where verdicts are withheld the chosen plane is said first, as meant, and nothing told how the student's planes meet.
- Not cured: the heading still ran into the sentence when the box was announced ("How the planes meet.A and B"). The space was inside the bold heading, at its end, and was dropped there.

`PLANE-SPACE-14-HEADING-SPACE.patch` applies after patch 13; tree after `e8ebe1899281d0d958a6c9e15135b091f1e9637c`; sha256 `fa242274ec3e21247b41dc4188fd24582f97a9ebf51f36e88d3515abc8841e66`; 5 files, +21 −10. Switch off; the graded-check flag not changed.
- The space now comes just after the heading, not inside it (two lines of `PlaneSpace.jsx`). The words on screen are the same.
- The accessibility lane tried exactly these two lines on this lane's page before the patch was cut and heard the stop and the space; it said it need not listen again if that is all that changes. It has not listened to the patch file itself.
- The platform test holds where the space is in the source; `planeSpaceScreen.mjs` holds, in the browser, that the heading ends in a full stop and that the next thing after it is a space.

Checked on a clean worktree of its commit: lint exit 0; tools tests 2169 of 2169; off build 830 files, every file the launch tip's; first-load budget within baseline off and on; bytes by `measure.mjs` off 0 / 0 / 0, on +6 / +5 / +306 against the launch tip switched on; `build:firebase` 0; 292 functions identical; `check:writing` 0; `npm run test:platform` 25578 tests, 25575 pass, 1 fail (the same base failure, `recordsWithoutDistrict.test.mjs`), 2 skipped; emulator 29 of 29; ledger clean over patches 9 to 14 in one step. The five Plane Space browser checks pass at 1366 by 768.

Still nobody has tried ChromeVox, which is what a school Chromebook has, and nobody has heard any of this by ear.

## Patch 13: what was heard, and the status box (30 December)

**Screen audit, patch 12: take, two notes** (nothing in a browser held that the list reaches a screen reader: with `hidden` planted on it the browser check stayed green; and a comment said the audit "heard" nine sentences when it counted them). It also notes the ledger records fit the set measured from the base, not each patch from the one before; the patches are meant to land together.

**The accessibility lane listened to patches 9 to 12** with Orca 46.1 in Chromium on Linux, by real key presses, reading the log of what Orca sent to its voice. Nobody heard it by ear, and NVDA, JAWS, VoiceOver and ChromeVox (the one on a school Chromebook) were not tried. What it found:
- The picture's name is short: "Three planes in a box; plane A is chosen. image."
- Orca says "has details in The picture in words, one plane at a time list.", then one item for each press, then "leaving details."
- Exit ticket and Test, Build it and Turn the planes: three items, never a fourth; in 7 runs with moves (3 of them also after Submit) no phrase said how the student's planes meet.
- Two faults in the status box: its heading ran into its first sentence ("How the planes meetA and B meet in a line"), and read down the page only the heading was said.
- Smaller: in the withheld roles each change said all three equations before the news; and after Submit in the withheld roles Orca said nothing for 6 seconds.

`PLANE-SPACE-13-STATUS-BOX-HEARD.patch` applies after patch 12; tree after `580ca5ac3a5bd66591bec6db06819460c4883825`; sha256 `31e41bfe8c20a70126ad52ee3b11705288ce6171c5b9b6f41aecbe60b21b7f40`; 7 files, +64 −19. Switch off; the graded-check flag not changed.
- The status box is one paragraph, heading and sentences together, and the heading ends in a full stop ("How the planes meet. ", "What you have built. ", "Where you are. "). The one-paragraph form is what the accessibility lane saw Orca read whole on a page of its own; it has not yet been listened to on this page.
- Where verdicts are withheld the chosen plane comes first ("Plane B is chosen. Plane B: … It crosses …"), then the other two.
- `planeSpaceScreen.mjs` now reads the browser's accessibility tree for the status box and for the picture's list. Planted: the list given `hidden`, red (it was green before); the heading with no stop, red.
- The comment says "counted".

Checked on a clean worktree of its commit: lint exit 0; tools tests 2169 of 2169; off build 830 files, every file the launch tip's; first-load budget within baseline off and on; bytes by `measure.mjs` off 0 / 0 / 0, on +6 / +6 / +308 against the launch tip switched on (one byte more than patch 12 on two of them); `build:firebase` 0; 292 functions identical; `check:writing` 0; `npm run test:platform` 25578 tests, 25575 pass, 1 fail (the same base failure), 2 skipped; emulator 29 of 29; ledger clean over patches 9 to 13 in one step. The five Plane Space browser checks pass at 1366 by 768.

Left as they are, and why:
- **"outside the box" runs together by ear** ("at −7, outside the box, the y-axis at 7, outside the box and…"). The accessibility lane measured that a sentence of its own gives a clear break ("… The x-axis and y-axis crossings are outside the box."). That changes the words a student reads, so it is the owner's to say.
- **Nothing is said after Submit where verdicts are withheld.** Looked at: on the check page the tool shows nothing new after Submit in those roles (it is given no result to show), so there is nothing of the tool's to announce. What the real app's own bars say then, and whether that is announced, was not checked here.

## Patch 12: the picture in words, in pieces (30 December)

The integrator's word after the screen audit of patch 10: no flip yet; first cut the picture's label down so it is heard in short pieces, then have the accessibility lane listen.

`PLANE-SPACE-12-PICTURE-IN-PIECES.patch` applies after patch 11; tree after `8ce44637a2cea0c8032c6b106b7b1b354717197c`; sha256 `f20fa5e393754b57c0436184e7ff129e8abb0bbcc83bd509128b0cb3d9b9d6ed`; 10 files, +98 −14. The switch stays off and `PLANE_SPACE_FIT_FOR_GRADED_CHECKS` is not changed.

- The picture's name is one sentence: "Three planes in a box; plane A is chosen."
- The rest is a list beside the picture, not drawn (`mm-visually-hidden`), named "The picture in words, one plane at a time", with one item for each plane (its equation and where it sits). The picture points at it with `aria-details`, and it comes next in reading order. Where verdicts are told, a last item begins "How the planes meet:"; where they are withheld there is no such item.
- `aria-describedby` is deliberately not used: it would say every piece in one go again.

Checked on a clean worktree of its commit: lint exit 0; tools tests 2169 of 2169; off build 830 files, every file the launch tip's; first-load budget within baseline off and on; bytes by `measure.mjs` off 0 / 0 / 0, on +6 / +5 / +307 (unchanged); `build:firebase` 0; 292 functions identical; `check:writing` 0; `npm run test:platform` 25577 tests, 25574 pass, 1 fail (the same base failure), 2 skipped; emulator 29 of 29; ledger clean over patches 9 to 12 in one step. The five Plane Space browser checks pass at 1366 by 768, by mouse and by keyboard as before; `planeSpaceScreen.mjs` holds the new shape in every role, and two planted faults (a withheld role given the "How the planes meet" item; the label made long again) each turned it red. `tests/platform/planeSpacePictureInPieces.test.mjs` (3 tests) holds it from the source for CI. The checks that read the label now read the name and the items together (`tests/browser/planeSpacePictureWords.mjs`).

**Not checked, and it is the point of this patch: nobody has listened.** Whether a screen reader says "has details", or steps into the list after the picture, differs by screen reader; ChromeVox on a Chromebook was not tried. `aria-details` is the less widely supported of the two ways to tie a description to a picture; the list being next in reading order is the fallback. Sent to the accessibility lane to listen.

## Patch 11, and the audits' words on 9 and 10 (30 December)

**Grading audit, patch 9: take, switch off.** It named two things owed before `PLANE_SPACE` goes on. **Screen audit, patch 10: take.** It ran `planeSitsWords` over 13,851 whole-number planes and found no wrong sentence, and none that tells how the planes meet. Its yes does **not** cover lifting `PLANE_SPACE_FIT_FOR_GRADED_CHECKS`: nobody has listened in a screen reader, and the picture's label is nine sentences in one go. That is the owner's to decide; the flag is still false and no patch flips it.

`PLANE-SPACE-11-STUDENT-WORK-OWED.patch` is the two owed things. Applies after patch 10; tree after `493d82bfd38b5ee54aeb64af1e50dec28828cefa`; sha256 `ae5999a7e881f8ba7187438b17b1927eff14ad3b382889a430ef831c1e8c3547`; 6 files, +154 −6. No existing file of the app is touched.

1. When `inspectStudentResponse` fails, the section says "If this is a Plane Space question, what the student built could not be opened, so it is not known whether the student built anything. Close this and try again." It drew nothing before, and the teacher read "No saved scratchpad" alone. The file cannot know the question's kind when the call fails, so the note shows for any kind of question then (switch on only), and says "if".
2. `tests/platform/planeSpaceStudentWorkDrawn.test.mjs` (4 tests) draws the real dialog in node, switch on and off, and finds the holder between the heading and the scratchpad. With the audit's fault planted (`parts.length !== 2` made 3) it fails; so the platform suite, which CI runs, now sees the section leave. It also holds the note: with the failure branch taken out, it fails.

Checked on a clean worktree of its commit: lint exit 0; tools tests 2169 of 2169; off build 830 files, every file the launch tip's; first-load budget within baseline off and on; bytes by `measure.mjs` off 0 / 0 / 0, on +6 / +5 / +307 against the launch tip switched on (unchanged from patch 9; the note is in the lazy chunk, 1796 to 2167 bytes); `build:firebase` 0; 292 functions identical; `check:writing` 0; `npm run test:platform` 25574 tests, 25571 pass, 1 fail (the same base failure), 2 skipped; emulator 29 of 29; ledger clean over all three patches in one step. The browser journey, with a new step where the harness's server misses the assignment once: 8 steps pass at 1366 by 768 (the note is non-interactive; the dialog still opens and closes by keyboard). Not checked: as for patches 9 and 10.

**Grading audit, patch 11: take, switch off; nothing owed, both items on patch 9 closed.** The CI job `polish-screens` on the end tree `493d82bfd38b`: 59 checks, 59 pass.

Still open from the grading audit, as polish: ask the server only for Plane Space questions (needs the question's kind where the dialog is opened, in files this lane has not touched).

## Patches 9 and 10, on the launch line (30 December)

The owner's yes to Q722, and the words rework of Q226. Both are cut on the launch line's tip as the integrator named it, `origin/claude/lane-after-release-set` at `4be36a3b6949fde5d3e85ef23196ca739345da8b`, one commit each, and apply by plain `git am` in order. `PLANE_SPACE` stays off; `PLANE_SPACE_FIT_FOR_GRADED_CHECKS` stays false.

| Patch | Applies onto | Tree after | sha256 of the file | Files, lines |
|---|---|---|---|---|
| `PLANE-SPACE-9-STUDENT-WORK.patch` | launch tip `4be36a3b6949` | `2c8b61c475ac90375d64161d0d938d2bc64b0cd7` | `086d56e75eda18d18c181f800ca6d09e45662482fc1bf58ce3112d0059814018` | 13 files, +586 −3 |
| `PLANE-SPACE-10-WORDS.patch` | patch 9 | `ce2bb4427a03af13bb908ae1e381c90a9939fbb4` | `0cdc663c734e69b39d0ebb97ef38d3764c6167218b2da7ef720a803daf4047f1` | 9 files, +145 −9 |

Both also apply, unchanged, on that lane's later tip `ef61311633` (tree after both `813a9af3850b`); nothing was gated there.

**Patch 9: View Student Work shows what the student built (Q722).** The Gradebook's View Student Work opened the scratchpad alone, so for a Plane Space answer a teacher met "No saved scratchpad". With the switch on, the same dialog now lists, between its heading and the scratchpad, the three equations and how the planes meet ("What the student built"), or where a turn started, each move and where it ended ("What the student did"). It reads the Response Inspector's own model through the `inspectStudentResponse` callable, which decides who may see the answer. A question that is not Plane Space, and an answer not yet submitted, show the scratchpad alone as before.

One existing file is changed, `src/app/teacher/controls/teacherDialogViews.jsx` (+50 −1; no other lane had it in flight, by the launch lane's word and the open pull requests). It gains no import. A helper that is `null` unless the switch is on puts an empty holder into the drawn dialog, and the code that fills it is asked for only then. Every file of an off build is the launch tip's, byte for byte. Three earlier forms were measured and taken out (an import from `react`: 94 bytes; an import of the app's on-demand helper: a chunk moved; a child inside the dialog's JSX: 3 bytes), and a fourth that put the switch in the factory's return line broke five existing tests that hold that line (`tests/platform/helpers/appScreens.mjs`); the full suite found it and the patch was cut again.

**Patch 10: the picture in words says where each plane sits (Q226).** `planeSitsWords` in `functions/shared/toolMath/planeSpace/planeSpaceMath.mjs` says, for one plane, where it crosses each axis ("It crosses the x-axis at −3 and the z-axis at −3. It does not cross the y-axis."), or for a plane through the centre, the centre and one or two other points it holds. The picture's label now carries those words after each equation, in every role; the status line that withholds how the planes meet says which plane is chosen and where it sits; after a move in Turn the planes the announcement adds where the turned plane now sits. None of these words says how the planes meet. **The flag is not flipped**: whether these words meet Q226's bar is the screen audit's to judge, and `PLANE_SPACE_FIT_FOR_GRADED_CHECKS` and `supportsAssessmentMode` change together in a later patch only after that. Two older browser checks (`planeSpaceFit.mjs`, `planeSpaceTurn.mjs`) pinned the old label and announcement; their pinned words were updated to the new ones, which is a change of behaviour and not a loosened check.

**How each was checked** (each on a clean worktree of its own commit):

| Gate | Patch 9 | Patch 10 |
|---|---|---|
| `npm run lint` | exit 0 | exit 0 |
| `node --test tests/tools/*.test.mjs` | 2165 tests, 2165 pass | 2169 tests, 2169 pass |
| Off build against the launch tip's, fixed stamp, `diff -r` | 830 files, no difference | 830 files, no difference |
| First-load budget, off and on | within baseline, both | within baseline, both |
| First-load bytes by `slice-patches/first-load-bytes/measure.mjs`, off (sign-in / student Home / teacher Home) | 138273 / 663035 / 789202, change 0 / 0 / 0 | the same, change 0 / 0 / 0 |
| The same, switch on, against the launch tip switched on (138273 / 663417 / 789601) | 138279 / 663422 / 789908, change +6 / +5 / +307 | the same as patch 9 (the words are in the tool's own chunks, not in a first load) |
| `npm run build:firebase` | exit 0 | exit 0 |
| Functions manifest against the launch tip | 292 functions, every definition identical | the same |
| `npm run check:writing` | exit 0 | exit 0 |
| `npm run test:platform` | 25570 tests, 25567 pass, 1 fail, 2 skipped | 25570 tests, 25567 pass, 1 fail, 2 skipped |
| Grading function and inspector on the Firestore emulator (switch on, switch off, grade-authority suite) | 29 tests, 29 pass | 29 tests, 29 pass |
| Switch ledger from the launch tip | every hunk has a box | every hunk has a box (measured over both patches in one step) |

The one failing platform test, on both, is `tests/platform/recordsWithoutDistrict.test.mjs` ("every kind the server writes without a district is on the list"). It fails the same way on the launch tip `4be36a3b6949` with neither patch, and that lane's later tip changes that test and its list. `npm run audit:theme-colors` also exits 1 on the launch tip itself (`GoalEvidencePage.jsx`), likewise fixed on the later tip. Neither is touched here.

Tests that fail without the change: `tests/platform/planeSpaceStudentWork.test.mjs` (6) and three new cases in `tests/integration/planeSpaceServerGrading.test.mjs` for patch 9; four new tests in `tests/tools/planeSpaceMath.test.mjs` and new assertions in `tests/browser/planeSpaceScreen.mjs` for patch 10 (two planted faults, the words taken out of the label and out of the status line, each turned it red).

In a browser, 1366 by 768, desktop Chromium:
- Patch 9: `tests/browser/teacherWorkflow/planeSpaceStudentWorkJourneys.mjs` against the teacher harness built with the switch on (`tests/browser/teacherWorkflow/planeSpace.vite.config.mjs`). A made-up student submits Build it and one move of Turn the planes; the teacher presses the real View Student Work button by mouse, and opens and closes it by keyboard alone (Enter, Escape). 6 steps pass. The harness's stand-in server does not keep the grading evidence the real function writes, so the journey keeps it itself; the real function writing and the real inspector reading are held on the emulator instead.
- Patch 10: the five tool checks (`planeSpace`, `planeSpaceTurn`, `planeSpaceFit`, `planeSpaceScreen`, `planeSpaceLesson`) pass, by mouse and by keyboard as they did.
- The CI job `polish-screens`, run here on the end tree `ce2bb4427a03`: its 59 browser checks, 59 pass.

Not checked, for these two: a real Chromebook; a screen reader (nobody listened to the new words; they were read as the browser exposes them); the signed-in live app and the deployed function; `npm run test:rules`; the new teacher views with a Plane Space answer other than through the harness.

## Ready on main's tip (25 December)

By the integrator's rule of 25 December the base is main's tip, `bbd2fce5a9fd`. All eight files apply there by plain `git am`, with the same sha256s; the lesson patch is already on main. Trees: `262686120ec8`, `ceab3e91a36d`, `836245d8c1f7`, `ff2a6ba3251b`, `cb1cc25cdbef`, `5fe3840c0d43`, `ecb6587d5f62`, and `4e4dad8a9f4d49432c0b2f520d58a818e1889bca` after patch 8. The switch ledger, measured from main over the whole set in one step, exits 0. The CI job `polish-screens`, run here on the end tree (its 54 browser checks against the teacher harness): 54 pass, 0 fail. No full suite was run on this tree; the last clean full run is the one recorded below, on the tree of 23 December.

## On the firm base, and inside the new views (24 December)

The integrator's firm base is commit `0ebb7031917e` on `claude/lane-blank-submit` (tree `62ee00308b54`). All eight files apply there by plain `git am` with the same sha256s. The content fixes lane's lesson patch is already in that base, so it is not applied again before patch 7. Trees: `3fbf17e7946e`, `cf29aadc4680`, `da4803bae9bc`, `17135e85e67b`, `3b8255f6c226`, `4b353c20689c`, `5e6ac0d462ad`, and `d674224facc9` after patch 8. The ledger check for the whole branch exits 0. No suite was run there.

The tool was then opened in the real app, in the teacher-workflow test harness with both switches on, at 1366 by 768, with the harness's made-up school. A teacher on the new teacher view pasted the real lesson, Pre-Flight said it was ready, it was assigned, and a student opened it on the new student view. Marking there is the harness's copy of the server's marking, not the real function. Nothing was fixed; these are findings.

1. New student view only: keyboard focus goes behind the sticky task card. Tabbing into the tool, the Plane A, B and C buttons and the first row take focus fully hidden. The classic view scrolls them into sight. The cause is the new view's own scroll padding (`studentNext.css`), so any tool under that card would have it. Not this lane's file.
2. Both views: with a "Warm-Up active" banner showing, the tool is 7 pixels taller than the room and the five View buttons sit 13 pixels under the bottom bar. The picture, the steppers and Submit stay in sight.
3. Both views: for the harness student with large text and heavy borders the bottom bar is 133 pixels tall, and in Turn the planes the lower 27 pixels of Submit are under it.
4. Both views: after Submit the page jumps and the top of the tool goes under the bars; the verdict and the Next button stay in sight.
5. Both teacher views: the student preview inside Pre-Flight's dialog is too small for the tool, so the picture and Submit are never on screen together, and the Build it number labels are clipped there.
6. Both teacher views, and a claim of this page that was wrong: the Gradebook button named "View Student Work" opens the scratchpad and shows nothing about planes. What the student built (the three equations, every move) is shown under "Inspect Response / Override Grade". The tool's own note to the teacher says "View Student Work shows…", which is not true of that button. The owner's decision named View Student Work, so this is a gap, not yet built.
7. Both teacher views, general to tools: cards are headed with the internal name `planeSpace`; record-only parts get the same green tick as marked parts; a "Why was this marked wrong?" heading shows on a right answer.

What worked in the new student view: the tool mounts in the frame with no sideways scroll and nothing under the side rail; the lowest text contrast measured was 4.51 to 1; mouse drag; keyboard alone to a right answer; both questions marked right and saved; no page errors.

Not checked there: an Honors class (the harness has no stand-in for it), wrong answers and later tries, an exit ticket, dark themes, other widths, a screen reader.

## Cut for the joined tree (23 December, evening): a straight line, no merge step

Pull request 954 is to be joined with main once pull requests 925, 926 and 958 are on it (joined tree `29a1c4f6fc05d3c5e0627e929a9b9e672d97c8a7`, rebuilt here from the teacher view lane's and the tool-sample lane's own recipes). On that tree only patch 1 needed cutting again, in its ledger records only: two records that main now also writes (`src/dev/MathToolsLab.jsx.json`, which pull request 926 adds, and `functions/shared/submissionIngestion.mjs.json`). The base's entries are kept byte for byte (43 entries in the shared records, none lost). Patches 2 to 8 are the same files as before. No source line and no test changed: the lines added and removed outside the ledger are the same, patch 1 alone and all seven together, as on the cut before.

Apply with `git am`, in order, straight onto the joined tree. This replaces the section below: the merge step is no longer needed.

| Patch | sha256 of the file | Tree after |
|---|---|---|
| 1 (cut again, records only) | `cbe333241a8a8a6b42067ff93199746cfb1d4d9f389ef01597cd3e26b4f1d516` | `07b8baead841b30fdfefbd9cdb3424193a1ff013` |
| 2 | `f6e876cf80ad…` unchanged | `a52373cc8e32c4de4b4a2caf63c9c9c2c220a6f7` |
| 3 | `14ee94e7a328…` unchanged | `0b3e30ac515a6220088c6156f8176bb30aaa2f05` |
| 4 | `72b11d6a8943…` unchanged | `f8de2d928ac42b72430f8a816e44b5b18c24f4d7` |
| 5 | `15597f51272e…` unchanged | `91c7e49db2605f470e7459f2bd50e2cbe75a7f4c` |
| 6 | `c75a56d51eda…` unchanged | `17b763f3f7f9016254574236efe71d154840c3ba` |
| 7, after the content fixes lane's lesson patch `968f4b89…` | `0b78e0074698…` unchanged | `a8a1423eb3c7cad2af9a3aaacba2ec41ecf1840c` |
| 8 | `169034dd8a62…` unchanged | `5d9404240ce76b70d8eebe056b36a1cb419fe98e` |

Checked on these trees: the ledger check passes patch to patch, and for the whole branch against the joined tree it exits 0 after patch 8; its test passes 14 of 14.

Run on the final tree `5d9404240ce7` (the joined tree, the eight and the lesson patch), the first full run on the joined tree by anyone: lint 0; tests/tools 2,103 of 2,103; the switch-off build 797 files with no line different from the joined tree's own build; first load within baseline, off (sign-in 133.9 KB in 19 files, student Home 690.8 in 193, teacher Home 802.9 in 233) and on (133.9 in 19, 691.4 in 194, 803.5 in 234); the firebase build 0; all 281 functions' definitions identical; the writing and theme checks pass; the emulator 26 of 26; the five browser checks pass at 1366 by 768, by keyboard alone and by mouse alone. The full platform suite: 22,728 tests, 22,725 pass, **1 fail**, 2 skipped. The one failure is not this lane's: `tests/platform/administrationPlainWords.test.mjs` (from pull request 954) fails on the joined tree with none of these patches applied and passes on pull request 954 alone. It finds a heading in `src/SignInAccess.jsx` by its exact text, and main has since changed that line; the sentence it guards is still there. It is the tool-sample lane's to mend in the join; this lane did not touch it. Patches 1 to 7 were not run one by one on these trees. The earlier patch 1 file (`e184ca11…`) is superseded and does not apply here.

Later the same evening the tool-sample lane mended that test in the join: the joined tree is now `5484d6cba793` (join patch sha256 `cddf6727bb34…`), and it differs from `29a1c4f6fc05` in that one test file only. The eight files apply unchanged, in the same straight line; only the trees move: `d075ea743f08`, `841585573a47`, `fd015b9360cb`, `d6dd43d44482`, `160d551efe9a`, `79532824f937`, `6b6efb095dbc` after patch 7, and `171b781f996ba4fe4c2fdda287135ac40078361c` after patch 8. On that final tree the mended test passes, the ledger check for the whole branch exits 0 and its test passes 14 of 14. Every gate was then run again on that final tree, clean: lint 0; tests/tools 2,103 of 2,103; the switch-off build 797 files with no line different from the joined tree's own build; first load within baseline off and on, at the same sizes as above; the firebase build 0; all 281 functions' definitions identical; the writing and theme checks pass; the full platform suite 22,728 tests, 22,726 pass, 0 fail, 2 skipped; the emulator 26 of 26. The browser checks were not run again there; they passed on the tree before, which differs in that one test file.

Later again, pull request 954 gained one tests-only commit (head `d7198e8d83ab`); its join is now tree `6d49b3ce52b6`, differing from `5484d6cba793` in `tests/browser/accessibilityTeacherScreens.mjs` and `tests/platform/accessibilityCertificationContract.test.mjs` only. The eight files apply unchanged in the same straight line: `952262701ddc`, `3a96f9835dd4`, `9c6948459e36`, `f80fe9b03c42`, `975501b18bd5`, `6e35ca55f105`, `64879640a1db` after patch 7, and `008d7cd78ab230971f0d1f9ad83eef4afbbc6947` after patch 8. On that final tree the changed platform test and the ledger test pass (40 of 40 together) and the ledger check for the whole branch exits 0. No full run there, by the integrator's word: only those two test files differ from the tree of the clean run.

And once more (24 December, early): pull request 954's head is `19680aa779e2` and its join is tree `015254d46c12`, differing from `6d49b3ce52b6` in two browser test files only (`tests/browser/teacherWorkflow/dol2ReviewHonorsJourneys.mjs`, `honorsCcmrJourneys.mjs`). The eight files apply unchanged in the same straight line: `2beed44cd211`, `a2159a820d4b`, `19d09b049901`, `bffe0adedac2`, `743813c09c0e`, `e938a51763d5`, `f1317e802a4c` after patch 7, and `c87711c04f119abe91f2013b3c0365498332ffe5` after patch 8. The ledger check for the whole branch exits 0 and its test passes 14 of 14. No full run there.

## How the seven land: one pull request (23 December, latest)

The integrator's decision: all seven go in ONE pull request, with the content fixes lane's lesson patch in its place before patch 7, and one more patch at the end, `PLANE-SPACE-8-LEDGER.patch`. The seven files and their sha256s are unchanged; the switch stays off.

Why an eighth patch: each patch's switch-ledger records are keyed against the patch before it, so the seven pass the ledger check landed one at a time. In one branch the check reads the whole branch against main, and from patch 2 on it exits 1 (106 recorded hunks gone, 9 with no box). Patch 8 is records only: 9 files under `docs/plans/switch-ledger`, 11 lines in and 106 out, no source line and no test. With it the check for the whole branch exits 0; without it, 1. The screen audit rebuilt it and confirmed both.

The order that keeps every file as audited (patch 1 does not apply by `git am` on main once pull request 954 is merged in: a later change on main to one ledger record clashes with a middle commit inside patch 1, though the end state merges with no clash):

| Step | Tree after |
|---|---|
| Start at pull request 954, head `96ae078d0775` | `f2eb32d13037` |
| `git am` patch 1 | `241bcf61c5da` |
| `git am` patch 2 | `764c4942736b` |
| `git am` patch 3 | `a065c126a55f` |
| `git am` patch 4 | `ac4ede76527f` |
| `git am` patch 5 | `0e78c0dfd69d` |
| `git am` patch 6 | `cfd7f60252e9` |
| The content fixes lane's `SYSTEMS-3X3-LESSON.patch` (sha256 `968f4b89…`), then `git am` patch 7 | `6f5400011a15` |
| Merge main `6cfea1a5890e` in (no clash) | `160415587fb9ca83697ab54ef4924494a5c01a90` |
| `git am` patch 8, sha256 `169034dd8a623a8a219b294928dbfa0fdebdfe03fc802f322d9a813d531add0c` | `d37c94959a57572508f41d71bbbc80b286b3b712` |

Where each patch's gates were last run. The base moved four times in the day, so the runs are on two bases; the patch files are the same on both.

| Patch | Gated on | Tree gated | tests/tools | Full platform suite | Emulator |
|---|---|---|---|---|---|
| 1 | main `0d0883f236ff` with pull request 946 and the tool-sample patches (tree `0ef74fe77a54`; without pull request 936) | `090a5dc81d06` | 2,062 pass | 22,398 tests, 22,396 pass, 0 fail, 2 skipped | not part of this patch |
| 2 | the same | `6ac72992d226` | 2,083 pass | 22,398 tests, 22,396 pass, 0 fail, 2 skipped | not part of this patch |
| 3 | the same | `b85bc88cd289` | 2,091 pass | 22,398 tests, 22,396 pass, 0 fail, 2 skipped | not part of this patch |
| 4 | pull request 954 at `84647eb8e541` (tree `e4f8b7afb528`) | `82aa855720ce` | 2,091 pass | 22,403 tests, 22,401 pass, 0 fail, 2 skipped | not part of this patch |
| 5 | the same | `dd4060a919b6` | 2,099 pass | 22,423 tests, 22,421 pass, 0 fail, 2 skipped | not part of this patch |
| 6 | the same | `82e5ffc07c24` | 2,103 pass | 22,426 tests, 22,424 pass, 0 fail, 2 skipped | 26 of 26 |
| 7 | the same, with the lesson patch before it | `1da47e609053` | 2,103 pass | 22,437 tests, 22,435 pass, 0 fail, 2 skipped | 26 of 26 |

On every one of those runs: lint 0; the switch-off build 787 files with no line different from the base's build; first load within baseline with the switch off and on; the firebase build 0; all 280 functions' definitions identical to the base's; the writing and theme checks pass.

Not run on pull request 954 at `96ae078d0775`, nor on the final tree `d37c94959a57`: the build, the full suite, the browser checks. What was run there: the seven apply unchanged, they share no file with the 137 files that head changed, the ledger check and its test (14 of 14), and the merge with main. The browser checks at 1366 by 768 were last run on the trees of the earlier base (20 of 20). Patch 8 changes ledger records only, which no build reads.

## Cut again on the new main (23 December)

The integrator asked for all seven to be cut again on main `474dd9eef5ed`, 80 commits on from the `32a5b9bb4` they were first cut and gated on, and ruled two things: the blank rule moves into patch 1, and the three test-support lines in patch 2 stay.

- **What clashed:** patch 1 only, in three places: the table of switches and `vite.config.js` (other lanes had added their own switches beside mine; both sides are kept, and my import stays on its own line), and two ledger record files that main now also has (main's entries kept byte for byte, mine added).
- **What moved:** the declaration's `blank` rule is now in patch 1. Its test, `tests/tools/planeSpaceBlank.test.mjs`, stays in patch 6: on patch 1's tree one of its four cases fails, because the opening planes written by name are read from patch 5 on.
- **What did not change:** measured file by file, the lines each of the 56 changed files gains or loses against the new main are the same lines as against the old one. None of main's ledger entries is lost.
- **Gated again from the start.** The results on the old main are kept below for the record; the table and the gates at the foot of this page are for the new cut. A patch whose row says "not run yet" has not been gated on the new main.

Results on the old main `32a5b9bb4`, before this cut (each a full platform suite on a clean checkout, 0 failures): patch 1, 22,117 tests; 2, 22,117; 3, 22,117; 4, 22,117; 5, 22,137; 6, 22,140 and the emulator 26 of 26; 7, 22,151 and the emulator 26 of 26. Both audits had taken patches 1 to 6 on that cut.

**Cut a second time the same day, for patches 5 to 7.** Pull request 946 is approved and lands first, and it clashes with patch 5. The integrator asked for 5, 6 and 7 on main `0d0883f236ff` with 946 (`4b07fd7176`) merged in. Patches 1 to 4 are the same files (they apply unchanged; their trees move with the base). 946's two ledger entries for `authoringIntentV5Core.js` are kept byte for byte, and each of the 56 files still gains and loses the same lines. The table below is for this base. The list that follows was measured before this cut and is kept for the record.

**The tool-sample lane's later patches** (2, 6, 10, 11, 12, 13b, 14, 15 on `claude/lane-tool-sample-never-graded`), tried both ways round on that base. Theirs first: all of theirs apply, then patches 1 to 4 apply and patch 5 clashes in one ledger record only, so 5 to 7 would be cut once more. These first: their 11, 14 and 15 apply; their 2, 6, 10, 12 and 13b clash with patch 5. The integrator decides the order.

**The integrator's order: theirs first.** So patches 5 to 7 were cut a third time, on main `0d0883f236ff` + 946 + the tool-sample lane's 2, 6, 10, 11, 12, 13b, 14, 15 (branch `claude/lane-tool-sample-never-graded` at `9a078e256`); base tree `0ef74fe77a54`. Records only: every one of the 56 files still gains and loses the same lines, and none of the base's ledger entries is lost. The table and the gates below are for this base. If their 13b changes, the records of 5 to 7 are cut again. Known from the grading auditor: the polish lane's SUBMIT-STAYS-READY and these patches write the same ledger record, `src/QuestionEngine.jsx.json`; whichever lands second writes it again.

**What would force another cut**, tried by merging each open pull request onto main `0d0883f236ff` and applying these patches on top:

- #944: already merged; all seven still apply.
- #946 (function notation, literal equations and capitals): **clashes at patch 5**, in `src/platform/contract/authoringIntentV5Core.js` and its ledger record. If it lands first, patches 5, 6 and 7 are cut again.
- #950 (student view, group 2): shares the table of switches with patch 1, and all apply.
- #941 (content fixes 1): shares no file, and all apply, the lesson patch too.
- #901 (a teacher sees only their own classes): does not itself merge onto main as it stands, so not tried; it shares no file with these patches.

## What it is

A new tool for the Algebra II lesson "3×3 Systems: Planes & Elimination" (TEKS A2.3B), with two activities:

- **Build it.** Three planes in a box. The student tilts and slides them until they meet the way the task asks (in one point; through a starred point; no solution with no two parallel; sharing one line). The browser sends twelve whole numbers. The server works out how the planes meet in exact whole-number arithmetic and marks it. Many builds are right.
- **Turn the planes.** A system of three equations. The student adds a multiple of one equation to another, one move at a time, and watches that plane turn about the line it shares with the other, while the point where all three meet stays put. The browser sends the list of moves. The server holds its own copy of the system, replays the moves, refuses one that is not legal, and checks that x, y and z each stand alone at the end.

No answer key exists in the browser for either. The picture is a plain 2D canvas; there is no 3D library.

The design and the prototype it grew from are `docs/plans/2026-12-22-tools-reimagined.md` (concept 1) and `prototypes/tools-reimagined/` on the branch `claude/lane-tools-think-tank`. The new files' headers cite that plan; it is not on main at this base.

**Where it may be given (the owner, Q226, 22 December).** Warm-Up, Classwork and Practice. It is kept out of exit tickets, and any other graded check with one try, until its screen-reader words describe the picture without saying how the planes meet. Pre-Flight refuses a Plane Space item in any section whose role gives one try (Exit Ticket, Quiz, Test), reading the number of tries from the role's own policy, and tells the teacher to move the question or use the written one. The screen auditor found two ways round the first form of this rule, and both are closed in patch 5: every one of a question's `variants` is checked as the question it becomes (the app lays one over the question when a student opens it), and the role is the one the app's own resolver gives, with an unknown role word refused outright. The refusal reads one constant, `PLANE_SPACE_FIT_FOR_GRADED_CHECKS` in the maths module, and a test holds the tool's declared `supportsAssessmentMode: false` equal to it, so the two change together when the tool is fit for graded checks. The repair routes that write questions without Pre-Flight are covered by the server rule in another lane, not here. Reworking the words for graded use is a later patch, to go to audit eleven before the tool is offered there. It is not in these seven.

**Section Recovery counts as one try (the owner, Q237).** A Warm-Up or Exit Ticket a student missed can come back as a Recovery, dealt again from a question family and answered once. An Exit Ticket is refused already. Pre-Flight also refuses a Warm-Up Plane Space item that a Recovery could deal again: one built from a question family (`questionFamily`), or one whose Recovery slot, read with Recovery's own `assessRecoverySlot`, is a Plane Space item. A Warm-Up Plane Space question with fixed numbers stays, because a Recovery does not deal it again: it either leaves that question out or deals the bound family's question, and no question family builds a Plane Space item. What Pre-Flight cannot know, and the server rule must hold: a replacement question a teacher issues inside a held Recovery, and any question written by a route that does not run Pre-Flight.

The owner's decisions of 22 December that this follows: the meeting point is a dot with no numbers, and is never shown in a test; "many right answers" is accepted, and View Student Work shows what the student built; sound yes, off by default; school Chromebooks have no touch screens, so everything works by mouse and by keyboard.

## The patches


**Cut again on 23 December for main as it then was** (the integrator's word, after 80 commits landed). The branch itself still starts from the older main `32a5b9bb41f4` and is not rebased; the patch files are what apply to the new one. Every patch was assembled in a scratch worktree of the new main from this branch's commits. Patches 2 to 7 are in delivery order, not branch order, because later fixes (two of them asked for by the grading auditor) were committed on the branch after other work, and history on the branch is never rewritten. They were put together in a scratch worktree by replaying the branch's own commits. Patch 7 is cut on the content fixes lane's lesson: apply that lane's patch with `git apply` after patch 6, then `git am` patch 7. Its "tree after" includes that lane's patch. The branch's tip holds the same code as the seven patches, without that lane's patch.

| Patch | Applies onto | Made from (commits on the branch) | Tree after | sha256 of the file | Commits in the file | Full platform suite on that tree |
|---|---|---|---|---|---|---|
| `PLANE-SPACE-1-SWITCH.patch` | main `0d0883f236ff` with pull request 946 (`4b07fd7176`) merged in and then the tool-sample patches 2, 6, 10, 11, 12, 13b, 14, 15; tree `0ef74fe77a54` | `32a5b9bb4..44bf2ffac` picked onto the new main (two clashes, both sides kept), then the blank rule from patch 6's commit and the ledger records keyed again | `090a5dc81d065dae9801ecaecbe44bb38e69de67` | `e184ca11b56d4b2c0ece7f1de79df4ab0990c93e535545a816de414121744f7c` | 5 | 22398 tests, 22396 pass, 0 fail, 2 skipped |
| `PLANE-SPACE-2-BUILD.patch` | `PLANE-SPACE-1-SWITCH` | `44bf2ffac..c23c7e352`, `b3a9f836c`, `5291bf28d` , `ebe544735` and `0acface7f` (the parts for this patch) | `6ac72992d226a18004082a1f475552e787cccce9` | `f6e876cf80ad7fd0da4fd259426d7637f842def56f3e911c5da2809c9a992f9f` | 6 | 22398 tests, 22396 pass, 0 fail, 2 skipped |
| `PLANE-SPACE-3-TURN.patch` | `PLANE-SPACE-2-BUILD` | `c23c7e352..e16b6aee6`, `5291bf28d` , `ebe544735` and `0acface7f` (the parts for this patch) | `b85bc88cd2891bb9cac37cce7330ae4349d2e9a8` | `14ee94e7a3288699f9a50c885dc47c6b328e6db821ffd0f50d796ff2e3651514` | 3 | 22398 tests, 22396 pass, 0 fail, 2 skipped |
| `PLANE-SPACE-4-FIT.patch` | `PLANE-SPACE-3-TURN` | `e16b6aee6..eee58c04d` | `d91bf3b052e45b74fb386600d6bcb992151622fd` | `72b11d6a89430abcf19c432f29005b77eb37bf6e1e6c5edcc0174e5f9e653f41` | 4 | not run yet |

Patches 1 to 6 are the tool and its tests. Patch 7 is the lesson, lands last, and can be left out: the tool lands without it.

## How the switch keeps it off

`PLANE_SPACE = false` in `functions/shared/learningDesignSwitches.mjs`. Every place the tool is registered or read asks `(globalThis.__PLANE_SPACE__ ?? PLANE_SPACE)`, and `vite.config.js` gives the build that value as a constant, so an off build folds all of it away.

Proof for every patch: a build with a fixed stamp is compared, file by file, with the same build of main (783 files). There is no difference in any patch. Nothing joins the first load.

With the switch on (measured on a build made for the purpose, never shipped): the tool is its own chunk, loaded only when a Plane Space question is opened. The first load grows by about 0.2 KB.

## Existing files changed

No file of today's planes tool (the Systems Workspace's 3D model) is touched, and nothing in `CoordinatePlane.jsx` or the Transformations Lab.

- Patch 1, one switched line or block each: `functions/shared/learningDesignSwitches.mjs`, `vite.config.js`, `src/tools/toolCatalog.js`, `toolRegistry.js`, `toolCapabilities.js`, `toolSchemas.js`, `toolStatePersistence.js`, `workViewInventory.js`, `src/platform/mobile/mobileToolProfiles.js`, `src/dev/MathToolsLab.jsx`, `functions/shared/questionValue.mjs`, `functions/shared/serverGrading/gradingManifest.mjs`, `functions/shared/serverGrading/toolGraders.mjs`, `functions/shared/submissionIngestion.mjs`, and a row in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`.
- Patch 2, test support only, not yet seen by the integrator: `tests/platform/forcedColorsStylesheet.test.mjs` (one line in `CANVASES`), `tests/platform/fixtures/toolDraftScenes.mjs` (one scene in `TOOL_DRAFT_SWITCHED_SCENES`; a second in patch 3; both re-shaped to named planes in patch 5), `tests/platform/helpers/toolDraftRender.mjs` (one line in `SWITCH_DEFINES`).
- Patch 5, agreed by the integrator, one switched line or block each (line numbers as on the branch's tip):
  - `src/platform/contract/authoringIntentV5Core.js`: line 28 (the import); lines 1205 to 1209 (a question with a `planeSpace` block goes to the tool); lines 2461 to 2466 (the block is compiled to the tool's question).
  - `src/platform/preflight/assignmentV5PreflightModel.js`: lines 35 and 36 (two imports); lines 321 to 323 (the Plane Space check joins Pre-Flight).
  - `functions/shared/responseInspectorView.mjs`: lines 37 and 38 (two imports); lines 574 to 577 (View Student Work reads the work as equations and moves).
- Patch 7: `docs/assignments/Algebra_II_Honors_3x3_Systems_Day1_V5_FINAL.json`.

Everything else is a new file.

## What the lesson patch does

It is cut on the content fixes lane's lesson (tree `1b973d894` on main; `SYSTEMS-3X3-LESSON.patch`, sha256 `968f4b89…a27d70`), applied after patch 6. That patch is still with its auditors. If it changes, this one is cut again. That lane's tests of the lesson pass with the blocks in place.

Of the lesson's four multiple-choice plane questions:

- Classwork 1 carries a `planeSpace` block for Build it (three stacked planes to bring to exactly one point).
- Practice 4 carries one for Turn the planes, on the system the question always had. Its one solution is (1, 2, −1), inside the picture. A student can finish it in eight moves. The block has a hint of its own.
- Classwork 3 and the exit ticket's second question stay as written reflection. This patch does not touch them: moving their right option off first place is the content fixes lane's change.

The blocks are read only while the switch is on. With it off the lesson compiles to exactly what it did before.

Four things to know:

0. **Words written for the multiple-choice form do not travel.** The content fixes lane gave practice 4 a hint about hiding and showing planes. With the switch on, the tool's item takes its hint, review and translations from the `planeSpace` block only, so that hint is not shown on Turn the planes.
1. **Turning the switch on does not change lessons already saved.** A lesson imported while the switch is off is stored with the multiple-choice questions. After the switch is turned on, the lesson has to be imported again for the two questions to become Plane Space. Assignments already given to a class stay as they are.
2. **While the switch is off, classwork 1 and practice 4 are still multiple choice.** Where their right option sits is whatever the content fixes lane leaves.
3. **A stored question names its planes A, B and C** (`{ "A": [2, 3, -1, 9], "B": [...], "C": [...] }`), because the database cannot hold a list inside a list. Pre-Flight refuses planes written as a list of lists and says why.

## The grading function, and a blank answer

Patch 6 runs the real `ingestStudentSubmissions` function on the Firestore emulator, against an assignment stored the way a lesson is.

- Switch on: a build that meets in one point is recorded correct, and so is a quite different one; a build that shares a line is recorded as a wrong try. Eight legal moves that leave x, y and z alone are recorded correct. A verdict sent by the browser is ignored. A made-up system sent by the browser is ignored: the server replays on the stored one. A move that is not legal, or stopping early, is a wrong try. A wrong try followed by a right one ends correct.
- Switch off, as it ships: the same right answers are held for the teacher (`needs-review`, reason `plane-space-off`) and nothing is recorded.

**What a blank Plane Space answer is.** Build it: the three planes exactly as the question opened them. Turn the planes: no moves. The tool's declaration carries this as `blank: { ignore: [], opening }` in the shape the blank-submit lane's `blankWork.mjs` reads. That module is not on main at this base, so nothing reads the key yet. It was tried against that lane's own module: opening planes blank, one number changed not blank, no moves blank, one move not blank.

Until that lane's patch lands, the screen stops a blank Submit ("Nothing has been moved yet") but the server does not: an untouched build or an empty list of moves sent straight to the server is marked wrong and uses a try. The emulator test shows this.

## How each patch was checked

For every patch, on a clean checkout of the tree it leaves: lint; all of `tests/tools`; the full platform suite; the off build compared with main's; the first-load budget, off and on; the Firebase hosting build; the functions manifest against main; the writing check; the theme-colour audit; the switch ledger; and from patch 6 on, the emulator suites. The exact output is at the end of this page.

The switch ledger: each patch's records are keyed against the patch before it, which is the tree it lands on. Checked with `node scripts/switch-ledger.mjs --base <patch before> --head <this patch>`; every hunk has a box.

Each patch has tests that fail without it. They are in `tests/tools/planeSpace*.test.mjs` and `tests/platform/planeSpace*.test.mjs` (99 tests by patch 7). For the lesson, the tests were run against the lesson as it was and six failed.

In a browser (Chromium, 1366 by 768, a dev server with the switch on, the item mounted through the app's own question engine):

- `tests/browser/planeSpace.mjs`: Build it by keyboard alone, then by mouse alone, and the starred point.
- `tests/browser/planeSpaceTurn.mjs`: Turn the planes by keyboard alone, then by mouse alone.
- `tests/browser/planeSpaceScreen.mjs` (patch 4 on): by keyboard, focus stays on a button that turns itself off, and goes to the app's Next button when a right Submit closes the question; by mouse, the words and the label follow a drag while it is held; the dot is not drawn in an exit ticket and is drawn in practice, and on an exit ticket no word tells how the planes meet; what is sent is the work and nothing else.
- `tests/browser/planeSpaceFit.mjs`: inside the assignment's header, sticky navigator and support bar, the picture and every control including Submit are on screen at once, in the light, dark and high-contrast themes; Tab alone reaches every control and none is under a bar; plane colours against the background and ink (3 to 1 and 4.5 to 1); forced colours; reduced motion; sound silent until turned on; the picture's text alternative and the live description; the teacher's note. The fit and contrast checks were each broken on purpose once and failed.
- `tests/browser/planeSpaceLesson.mjs`: the real lesson, imported as a teacher's paste is. Classwork 1 built by keyboard alone and marked right; practice 4 solved in eight moves by mouse alone and marked right; both fit between the app's bars.

All four pass on the final tree.

## What was not checked

- **A real Chromebook.** Everything was run in desktop Chromium at 1366 by 768.
- **A screen reader.** The names, roles, the live region and the picture's text alternative were checked as the browser exposes them. Nobody listened to it with ChromeVox, NVDA or VoiceOver.
- **The real signed-in app.** The browser checks mount the question through the app's question engine, with a copy of the assignment screen's bars built from the app's own class names. They do not sign in, load an assignment from the database, or call a deployed function.
- **The grading function as deployed.** The real function was run in the test process against the Firestore emulator (patch 6). It was not deployed, and not called over the network from a browser.
- **Whether a refused Turn the planes system truly has no way through.** Pre-Flight refuses a system when the tool's route finder finds no way to finish it in 40 moves. The finder tries six plain routes, so a refusal is not proof that there is no way; it errs toward refusing. On systems with numbers up to 5 it passed all 3,000 tried; up to 10, 2,995 of 3,000; up to 99, about one in nine.
- **The server does not itself refuse a Plane Space answer from a one-try section.** The refusal is in Pre-Flight, where the tool is offered. A lesson cannot be given with the tool in an exit ticket, but if one were stored some other way the server would mark it.
- **The teacher's screens in a browser.** Pre-Flight and View Student Work were tested as the data those screens draw. The screens themselves were not opened with a Plane Space item.
- **Firestore rules tests** (`npm run test:rules`). Not run. No rules file is changed.
- **Printing** a Plane Space question, a phone or a touch screen, and any browser other than Chromium.
- **Students.** Nobody has used it.

## With the switch on: tests that would need their lists extended

These are written for the off state and pass. When the owner turns the switch on, they will need Plane Space added to a fixture or a count, the same as for any new tool: the `toolDraftSyncContract` and `enterContractSurvey` fixtures; the count of 26 tools in `accessibilityCertificationContract` and `studentFocusNotObscured`; the gates that read `toolRegistry.js` as text (`toolDraftPersistenceContract`, `serverGradingCoverageGate`, `drawnQuestionKind`); the example in `assignmentKeySplitCoverageGate`; `SERVER_GRADING_COVERAGE.md`; and `SWITCH_DEFINES` and `TOOL_DRAFT_SWITCHED_SCENES` in `tests/platform/helpers/toolDraftRender.mjs`.

## The switch-off build, measured on patches 5, 6 and 7

**A fault of mine, found by the grading auditor, and a wrong statement of mine, corrected.** For a time patch 5's switch-off build differed from main's in 450 of 783 files. The cause was one line: Pre-Flight imported `toolCapabilities.js`, which registers tools as it loads, so it was pulled into the built app. I had measured the off build before adding that line and not after, and I then blamed the difference on the content fixes lane's lesson patch. That was wrong: their patch changes no built file.

Fixed in patch 5: Pre-Flight reads one constant in the maths module, and a test holds the tool's declared capability equal to it and fails if Pre-Flight imports that file again. Measured after the fix, each built with the switch off and compared file by file:

- patches 1 to 5 against main: 0 of 783 files differ;
- patches 1 to 6 against main: 0;
- patches 1 to 6 plus the content lane's lesson patch against main: 0;
- the same plus patch 7 against main: 0.

Every gate below makes the same comparison against main.

## What the full suite found, and the fixes

A fourth fault came from a full run on the final tree: the move log put a label on a bare paragraph, which a screen reader does not read (`rolelessLabels.test.mjs`). The log is now a named group (patch 3).

### On patch 5

The first full run on patch 5's final tree failed 1 of 22,137 tests (22,134 pass, 2 skipped). It was real, and mine: `switchLedger.test.mjs` finds every true-or-false constant the code ships and wants a row for it among the switches, and `PLANE_SPACE_FIT_FOR_GRADED_CHECKS`, added when Pre-Flight stopped importing the capability file, had none. It is a switch in all but name (the owner's Q226; it ships off), so it now has its row in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`: what it lets through when on, and the tests that hold it off. No test was changed. Only that document differs from the tree that failed.

### On patch 6: files that should not have been in it

Every cut of patch 6 until now carried eight files that are not part of the tool: old copies of the first five patch files, a patch file under a name no longer used, the index, and this page. They came from one of this lane's own documentation commits, picked up when the patch was assembled. Landed, they would have put stale copies on main. I found it while listing each patch's files for the screen auditor; neither auditor had raised it. Patch 6 is now six files: the declaration, three files of emulator tests, the blank-answer test, and the teacher's-note test the screen auditor asked for. No code in it changed. Patches 1 to 5 never carried such files (measured: none in any). After all seven are applied from main, nothing is under `slice-patches/` and this page is not on the tree.

### The browser checks, on each patch's own tree

Every browser check that exists at a patch was run against a dev server built from that patch's tree, at 1366×768: Build it (keyboard alone, mouse alone) on patches 2 to 7; Turn the planes (keyboard alone, mouse alone) on 3 to 7; the fit, themes, forced colours, reduced motion and sound check on 4 to 7; the screen check (focus, a drag, the dot, what is sent) on 4 to 7; the real lesson on 7. All passed.

Getting there found a slip in the mouse check itself, not in the tool: it saved the picture's position once, and a line of words coming or going above the picture moves the picture a little, so a later press could miss the knob and slide the plane. The check now finds the picture afresh before each press. The small move of the picture is in the Polish notes.

### On patch 2

The first full run on patch 2's tree failed 3 of 22,117 tests. All three were real, and none was loosened:

1. **Two Undo buttons.** The tool drew its own Undo beside the work bar's (`oneUniversalUndo.test.mjs`). The tool's button is gone. Its history was already the work bar's, so the work bar's Undo takes back one drag or one move. The browser checks now press that button.
2. **The canvas was not listed.** `forcedColorsStylesheet.test.mjs` keeps a list of every canvas a screen paints and what each draws under a contrast theme. The picture's canvas is added, one line: every colour is read from the page's theme each time it paints.
3. **No scene opened the tool's draft fields.** The damaged-draft sweep (`toolDraftRestoreSweep.test.mjs`) reaches a switched tool through `tests/platform/fixtures/toolDraftScenes.mjs` and the switch's define in `tests/platform/helpers/toolDraftRender.mjs`. Two scenes and one define are added, each on its own line. The sweep then held the tool's `planes` and `moves` to every kind of damaged draft, and they passed.

These three are existing test files this lane had not touched before: one added line in the first, two scenes in the second, one line in the third. Other lanes that add a switched tool add lines beside them.

## From the screen audit of patch 2

Audit eleven took patch 2 for the screen with the switch off, and asked for three changes before the switch goes on. They are in **patch 4**, the keyboard patch, so patches 2 and 3 stay as gated. On the trees of patches 2 and 3 alone the faults below are still there; the switch is off, so no one can reach them.

1. **Focus lost when a button turned itself off.** By keyboard, pressing "x: 1 more" until it reached 3, or pressing Start over, left focus on the page with nothing chosen. The same was true of "Do this move" and the multiple in Turn the planes. Those buttons are now the app's own focus-safe button (`FocusSafeButton.jsx`): while it has focus it stays there and says it is unavailable.
2. **Focus after a right Submit.** This one is the app's, for every tool: when a question closes, the question engine locks the whole tool inside a disabled group, so nothing in the tool can hold focus, and then puts focus on its own "Next question" button (`QuestionEngine.jsx`, "focus goes where the student goes next"). The auditor saw focus on nothing because the test page had no next question. The test page can now have one (`?next=1`), and the check confirms focus lands on Next and that the tool does not get in the way. A tool that grabbed focus for itself there would stop the app's move, so the tool does nothing.
3. **Four planted faults that no check caught.** Each now turns `tests/browser/planeSpaceScreen.mjs` red: the dot drawn where verdicts are withheld; the words, and the picture's label, reading the planes from before a drag; and the work sent carrying more than the twelve numbers. The fourth, the tool's own group not disabled when locked, cannot be shown to fail: the app's group round every tool already disables every control, so the tool's is a second guard behind it. Said plainly, not tested.

**A fault of my own that the new check found.** During a drag the picture compared each step with the planes on screen, which by then were the dragged ones. So on every other mouse move the picture flicked back to where it started, and a drag that ended on the wrong step was dropped. The earlier "A is tilted" failure in the mouse check, which I put down to the picture shifting by a line, was more likely this. A drag is now measured from where it began. Planted back, the check is red.

Ten faults planted against the new check, ten red: a plain button in place of each focus-safe one (stepper, Start over, Do this move, the multiple), the drag measured against the screen, the dot shown where withheld, the words reading the old planes, the label reading the old planes, and the chosen plane sent with the work.

**The integrator's ruling, built into patch 4.** Where verdicts are withheld (a secure Test, an exit ticket) the dot was held back, but the words "All three meet in one point." were on screen, in the live region a screen reader hears, and in the picture's label. For the one-point task those words are the verdict. There the three places now say what the student built (the three equations) and which plane is chosen, and nothing about how the planes meet. The count "2 of 3 equations name one letter alone" in Turn the planes is held back there too. Practice and classwork keep every word. The check plants a fault in each of the three places, and one that drops the live region: four planted, four red. It also reads every word in the tool before and after Submit on an exit ticket; the one line left out of that sweep is the note about a single plane and an axis ("runs parallel to the x-axis"), which says nothing of how the three meet.

Pre-Flight still refuses the tool in every one-try section (the owner's Q226). Lifting that is a separate, later patch that goes to audit eleven first; this ruling is most of what it needs, but it has not been judged as that. Turn the planes was not driven on an exit ticket in a browser.

## From the screen audit of patch 3

Audit eleven took patch 3 for the screen with the switch off, with three changes. All are in patch 4, so patch 3 stays as gated; patches 3 and 4 should land together with the switch off between them.

1. **The two focus losses** (the multiple at 12, and Do this move): fixed in patch 4, above.
2. **The forty-first move refused on screen:** the check makes forty moves, tries a forty-first of each kind, and confirms the count stays at forty, the planes do not change, the note says why, and forty are sent.
3. **What is sent is the moves and nothing else:** the check reads the work as the app hands it on and fails if any other key is there.

The auditor's other two planted faults were left to my judgement. Both are worth a check and both now have one: a plane is never offered as its own partner, and choosing another plane or partner puts the multiple back to 0. Four faults planted for these, four red. Of them, "the rows sent with the moves" goes red because the page fails to draw, not on the assertion written for it.

A polish note the auditor sent on, which is right: on a phone-width screen (390 wide) the picture scrolls off above the buttons, so a turn cannot be watched. The lesson is for Chromebooks, and this lane did not fit the tool to a phone.

## From the screen audit of patch 4

The integrator's word on landing: **patches 2, 3 and 4 land together, with the switch off.**

Audit eleven took patch 4 for the screen with the switch off, and closed the focus changes it had asked of patches 2 and 3. It asked two changes, both now in patch 4:

1. **Turn the planes driven where verdicts are withheld.** The check drives it as practice, an exit ticket and a test: before any move and after one, no count of letters standing alone, no word of how the planes meet, the label silent, the dot off. Practice keeps the count and the words. Red on a fault planted for each of the auditor's two (the count said after a move; the count shown before one).
2. **The opening sentence.** Before the first move a Test or exit ticket reads "All three planes meet in one point. Each move keeps that point where it is." The auditor asked the integrator, who ruled that it **stays**: it is the task's premise, true of every system given, and no verdict on the student's work. What is held back is whatever changes with what the student has done. For about half an hour one cut of patch 4 held the sentence back; that cut is superseded. The check asserts the premise in every role.

Smaller, left to my judgement: a fit check at a shorter window. Measured by hand, not added as a check: the tool shrinks with the window (430 pixels tall at 768, 412 at 700, 380 at 657 and at 620), and at each of those heights it is shorter than the room under the app's bars. A Chromebook's browser shows less than 768 pixels of page, so this matters, and the automated fit check still runs only at 1366 by 768.

## From the screen audit of patch 5

Audit eleven took patch 5 for the screen with the switch off, with one test owed, in a later patch if I wished: "a student's screen never carries the teacher's note, a teacher's preview does" was held only by a browser check that no script runs. It is now in the platform suite, in **patch 6**: `tests/platform/planeSpaceTeacherNote.test.mjs` renders the tool as a student and as a teacher for each activity. Planted: the note always shown, 3 of 3 red; never shown, 2 of 3 red.

Not measured by the auditor or by me: Turn the planes at its fullest in the teacher's preview; the note under the dark and high-contrast themes; the signed-in app. The auditor also notes that the lab sample's shape and the note's box style could be changed back with nothing going red, and asks nothing on those.

## From the grading audit of patch 1

Audit ten took patch 1 (switch off) with nothing owed, and asked for three things later. All are done or noted:

1. **Patch 2:** a test that misses the point on each plane in turn (`tests/tools/planeSpaceThroughPoint.test.mjs`). The planes still meet in one point each time, so only the per-plane check can catch it. It fails when plane C's check is skipped.
2. **Patch 5:** a system with large numbers may need more than the 40 moves an answer holds. Rather than a smaller number limit, Pre-Flight now gives no Turn the planes system unless a way to finish it inside the limit is known (`findTurnRoute` in `planeSpaceMath.mjs`; `tests/tools/planeSpaceRoute.test.mjs`). The grader and the screen never read the route.
4. **Patch 5, raised later:** a Turn the planes system that opens with a letter already alone would have that part marked right after any one move. Pre-Flight refuses such a system.
3. **Landing:** `vite.config.js` must end with ONE import of `CALCULATOR_TECHNIQUES`. This lane's line there is a separate import of `PLANE_SPACE`. When it is merged with another lane's change to the same lines, keeping both sides as they are imports `CALCULATOR_TECHNIQUES` twice.

## Polish notes

Things passed by that a person would notice. None stops the tool working.

| Screen, and how to reach it | What a person sees | Why it reads as unfinished | Who meets it |
|---|---|---|---|
| Build it, patches 2 and 3, when a note appears or clears | The picture moves down or up by about a line of text. | The note's line is not given its room in advance. Patch 4 fits the tool to the screen and holds the picture steadier. Not measured on its own. | Students |
| Either activity, on a 1366 by 768 screen | The picture is a 378-pixel square beside the controls. | It is sized so that nothing is ever cut off and Submit stays on screen. On a larger screen it grows to 560, but on a Chromebook it is smaller than the prototype's. | Students |
| Turn the planes, after Submit | The three result lines appear under the buttons, and the page needs a small scroll to read the last one. | Before Submit everything fits; the result does not. | Students |
| Turn the planes on a phone-width screen (390 wide) | The picture is above the buttons and scrolls off, so pressing a move does not show the plane turning. | The tool was fitted to 1366 by 768, not to a phone. Found by the screen auditor. | A student on a phone |
| Either activity, press Sound, go to the next question | Sound is off again. | The choice is not remembered from one question to the next. | Students who want sound |
| A teacher who puts a Plane Space question in an Exit Ticket | Pre-Flight refuses it and says to move the question or use the written one. | The tool cannot be used for a graded check yet. The words under the equations say how the planes meet ("All three meet in one point"), which is the screen-reader route to the picture and also gives the answer away. Reworking them is the later patch the owner asked for. | Teachers |
| Turn the planes, a student who wants 13 times an equation | The dial stops at 12. | The student has to find another route (there always is one, and Start over is there). Nothing explains why the dial stops. | Students on harder systems |
| Turn the planes, Rename | Only "× (−1)", "× 2", "× 3" and one divide button. | To multiply by 5 a student has to go another way. The server accepts any whole multiplier to 12; the screen offers three. | Students |
| Teacher's preview of the item | The note "For the teacher" adds about 80 pixels under the buttons, so on a 1366 by 768 screen the whole tool may no longer be on screen at once. | The fit was held for the student's screen only. | Teachers |
| Either activity, a student whose profile names Spanish | The tool's own words (buttons, the description of how the planes meet) are in English. | No translation of the tool's words was written. The question's prompt follows the lesson. | Spanish-speaking students |
| Build it in the lesson, Hint | No hint. | Turn the planes has one of its own in the lesson; Build it has none, and the tool has no built-in hints. | Students |
| Turn the planes, a long session | The move log is one running line: "Moves (9 of 40): 1. …; 2. …". | It wraps and is hard to scan after about ten moves. | Students |
| Math Tools Lab (developers' page), switch on | One sample item. | Only Build it has a sample there. | Developers |
| The browser checks | The assignment's bars are a copy made from the app's class names. | If the real bars change height, the copy will not know. | Whoever maintains the checks |
| Gradebook, View Student Work on a Plane Space answer (patch 9, switch on) | The scratchpad drops by about 88 pixels a moment after the dialog opens, when the list of planes arrives (about 300 ms the first time, under 100 after). | No room is kept for the list, because the dialog does not know the question is Plane Space until the server answers. | Teachers |
| The same dialog | Its title is still "Student Scratchpad", above a list of planes or moves. | The title was not changed; it is the dialog's own, in a file this lane changed as little as it could. | Teachers |
| The same dialog, when the server cannot be reached (after patch 11) | A note beginning "If this is a Plane Space question", on any kind of question. | The dialog does not know the kind of question when the server does not answer. | Teachers |
| Any View Student Work, any question, switch on | Nothing to see; one more read-only call to the server each time the dialog opens. | The dialog asks before it knows whether the question is Plane Space. | Nobody sees it; it is a cost |
| Either activity with a screen reader (after patch 12) | The picture says one sentence; the words on each plane are a hidden list after it. | A student has to know to read on, or to follow "has details" where the screen reader says it. Not listened to by anyone. | Students who use a screen reader |
| A plane far from the box, with a screen reader | "at 40, outside the box, the y-axis at 40, outside the box and…" | It runs together by ear (the screen audit of patch 10). Not reworded. | Students who use a screen reader |
| Exit ticket or Test, with a screen reader, after choosing a plane (patch 13) | "Plane B is chosen. Plane B: y + z = 0." | The name is said twice running. Found by the screen audit of patch 13. | Students who use a screen reader |

- From the screen audit, on the lesson patch: in the teacher's preview of question 3x3-d1-pr-4 at 1366 by 768, the last 10 pixels of the teacher's note sit under the support bar. Not fixed.
- `tests/browser/planeSpaceLesson.mjs` is run by hand; no workflow runs it.

## The gates, as run

### PLANE-SPACE-1-SWITCH

```
PATCH PLANE-SPACE-1-SWITCH  head 41df5d79581ca78826f00966d2e37986dc485d58  tree 090a5dc81d065dae9801ecaecbe44bb38e69de67
started 13:46:11Z
lint: exit 0 ; lines naming planeSpace: 0
tests/tools: exit 0 ; # tests 2062 # pass 2062 # fail 0 # skipped 0 
off build: exit 0 ; files 787
off build against main's, every file: diff exit 0 ; lines of difference 0
first load, off: exit 0 ; studentHome: 689.1 KB gzip in 191 files teacherHome: 800.7 KB gzip in 231 files teacherHome is 0.6 KB below its baseline — lower it with --write-baseline. First-load budget: within baseline. 
on build: exit 0 ; files 791
first load, on: exit 0 ; studentHome: 689.6 KB gzip in 192 files teacherHome: 801.2 KB gzip in 232 files teacherHome is 0.0 KB below its baseline — lower it with --write-baseline. First-load budget: within baseline. 
on build, files naming the tool: 3 ; PlaneSpace-DbNdLOJV.js 733B planeSpace-Bb69cLyF.js 692B planeSpace-CWm9VTSl.js 264B 
build:firebase: exit 0
functions manifest against main: exit 0 ; functions: 280 function(s) at origin/main, 280 in this checkout. Every function's definition is identical. 
check:writing: exit 0 ; Every text over a limit is on the list (7899 lines).
audit:theme-colors: exit 0 ; Theme color audit passed (133 black/white, 82 light-palette and 41 indirect legacy groups; reductions are allowed).
test:platform: exit 0 ; # tests 22398 # pass 22396 # fail 0 # cancelled 0 # skipped 2 # todo 0  ; real	45m53.942s
finished 14:35:44Z
```

### PLANE-SPACE-2-BUILD

```
PATCH PLANE-SPACE-2-BUILD  head a89dfa0fdde0122cbfc4dd7169bdaeb867b306b7  tree 6ac72992d226a18004082a1f475552e787cccce9
started 14:36:01Z
lint: exit 0 ; lines naming planeSpace: 0
tests/tools: exit 0 ; # tests 2083 # pass 2083 # fail 0 # skipped 0 
off build: exit 0 ; files 787
off build against main's, every file: diff exit 0 ; lines of difference 0
first load, off: exit 0 ; studentHome: 689.1 KB gzip in 191 files teacherHome: 800.7 KB gzip in 231 files teacherHome is 0.6 KB below its baseline — lower it with --write-baseline. First-load budget: within baseline. 
on build: exit 0 ; files 792
first load, on: exit 0 ; studentHome: 689.6 KB gzip in 192 files teacherHome: 801.2 KB gzip in 232 files teacherHome is 0.1 KB below its baseline — lower it with --write-baseline. First-load budget: within baseline. 
on build, files naming the tool: 5 ; PlaneSpace-D3_kVVzT.js 17916B PlaneSpace-u3gQ9V6Z.css 4175B planeSpace-59HaI2eb.js 776B planeSpace-VXwWSx5M.js 694B planeSpaceMath-ICOc_aIv.js 6109B 
build:firebase: exit 0
functions manifest against main: exit 0 ; functions: 280 function(s) at origin/main, 280 in this checkout. Every function's definition is identical. 
check:writing: exit 0 ; Every text over a limit is on the list (7899 lines).
audit:theme-colors: exit 0 ; Theme color audit passed (133 black/white, 82 light-palette and 41 indirect legacy groups; reductions are allowed).
test:platform: exit 0 ; # tests 22398 # pass 22396 # fail 0 # cancelled 0 # skipped 2 # todo 0  ; real	46m52.345s
finished 15:26:50Z
```

### PLANE-SPACE-3-TURN

```
PATCH PLANE-SPACE-3-TURN  head 290504e1e051c1adbc5be33ddf6084a1b104ebd8  tree b85bc88cd2891bb9cac37cce7330ae4349d2e9a8
started 15:26:55Z
lint: exit 0 ; lines naming planeSpace: 0
tests/tools: exit 0 ; # tests 2091 # pass 2091 # fail 0 # skipped 0 
off build: exit 0 ; files 787
off build against main's, every file: diff exit 0 ; lines of difference 0
first load, off: exit 0 ; studentHome: 689.1 KB gzip in 191 files teacherHome: 800.7 KB gzip in 231 files teacherHome is 0.6 KB below its baseline — lower it with --write-baseline. First-load budget: within baseline. 
on build: exit 0 ; files 792
first load, on: exit 0 ; studentHome: 689.6 KB gzip in 192 files teacherHome: 801.2 KB gzip in 232 files teacherHome is 0.1 KB below its baseline — lower it with --write-baseline. First-load budget: within baseline. 
on build, files naming the tool: 5 ; PlaneSpace-hRLxy9AD.js 24184B PlaneSpace-zLFFyL0C.css 4862B planeSpace-BE5siTSS.js 1965B planeSpace-VXwWSx5M.js 694B planeSpaceMath-DOZmM4eq.js 8425B 
build:firebase: exit 0
functions manifest against main: exit 0 ; functions: 280 function(s) at origin/main, 280 in this checkout. Every function's definition is identical. 
check:writing: exit 0 ; Every text over a limit is on the list (7899 lines).
audit:theme-colors: exit 0 ; Theme color audit passed (133 black/white, 82 light-palette and 41 indirect legacy groups; reductions are allowed).
test:platform: exit 0 ; # tests 22398 # pass 22396 # fail 0 # cancelled 0 # skipped 2 # todo 0  ; real	45m52.927s
finished 16:16:57Z
```

### PLANE-SPACE-4-FIT

The gates for this patch have not finished yet. This page is updated when they do.

### PLANE-SPACE-5-TEACHER

The gates for this patch have not finished yet. This page is updated when they do.

### PLANE-SPACE-6-SERVER

The gates for this patch have not finished yet. This page is updated when they do.

### PLANE-SPACE-7-LESSON

The gates for this patch have not finished yet. This page is updated when they do.

