# The tests that must move with the switch-on release (Q921)

For the integrator, asked for by the lanes lead, 31 December 2026. **A list, no patch.** Tried in scratch on bare main `39c9edb0c258`, the whole unit suite with `tests/tools`: 2,901 files. Each file with a red test ran again on the same main with nothing turned on.

## Run 1: `MOVING_EXPLANATIONS` alone

One line changed: `functions/shared/learningDesignSwitches.mjs` line 41, `false` to `true`. Tree `aa2d54d1441f`. 27,246 tests, 27,238 pass, **6 fail**, 2 skipped; lint 0. With nothing turned on the same three files pass, 20 of 20.

**Holds the switch off, must move with it: all 6.**

| File | Test | What it needs |
| --- | --- | --- |
| `tests/platform/movingExplanationsOff.test.mjs` | "the switch is off as shipped, and the build is given the same constant" | `false` becomes `true`; the line that wants the global undefined goes |
| the same | "off, a replay carries nothing to move" | `globalThis.__MOVING_EXPLANATIONS__ = false;` at the top of the file, so that off stays tried |
| the same | "off, the player draws the still lines and none of the moving picture, even if handed the parts" | its own server is told so too: `define: { 'globalThis.__MOVING_EXPLANATIONS__': 'false' }` |
| `tests/platform/stepAlgebraReplayOnce.test.mjs` | "every Step Algebra example plays byte for byte as it did before" | see below |
| the same | "played a second time, in another order, every example is still the same" | see below |
| `tests/platform/switchLedger.test.mjs` | "every switch the code ships has a row in the ledger, …" | the row of `MOVING_EXPLANATIONS` in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md` says "on" |

**The two in `stepAlgebraReplayOnce.test.mjs` are no fault of the mathematics.** They compare each of 922 examples with a stored mark. On, a step also carries how it moves (`stage`), and 857 marks differ. With `stage` alone taken out, **all 922 are byte for byte what they were.** So the stored marks need not be made again: the same line at the top of the file, `globalThis.__MOVING_EXPLANATIONS__ = false;`, is enough.

**Anything else: none.**

## Run 2: `MOVING_EXPLANATIONS` and `CLASSWORK_NOTES`

Two lines changed: line 41 and line 52 of the same file. Tree `8e1867fd4fea`. 27,246 tests, 27,237 pass, **7 fail**, 2 skipped; lint 0. With nothing turned on the same four files pass, 30 of 30.

**Holds a switch off, must move with it: all 7.** The six of run 1, and one more:

| File | Test | What it needs |
| --- | --- | --- |
| `tests/platform/classworkNotes.test.mjs` | "the switch is off as shipped, and every place that offers, saves or draws notes asks it first" | `false` becomes `true` in its first line; the rest of it passes |

In `switchLedger.test.mjs` the row of `CLASSWORK_NOTES` must say "on" too.

**Anything else: none.**

**Tried in scratch, with both on:** with the changes named in the two tables, each of the seven passes. Nothing was hidden behind a first failing line.

## Run 3: CI's browser jobs, both switches on

Asked for by the lanes lead, 31 December 2026, 19:14 UTC: every CI browser job that opens a worked example or the notes. On the shared sealed rig, one job at a time, on bare main `39c9edb0c258` with both switches on, in scratch. Nothing outside was reached. Of CI's 90 browser jobs, **42 were run: 39 pass, 3 are red.** The other 48 are named below.

**This goes beyond the two lines and the seven test changes.** Three test servers do not pass these two switches on, so moving examples and the notes stay off in them whatever the constants say. For the jobs marked "switches really on in its server", these lines were added in scratch:

| File | Lines added |
| --- | --- |
| `tests/browser/teacherWorkflow/vite.config.mjs` and `tests/browser/realRules/vite.config.mjs` | `import { MOVING_EXPLANATIONS, CLASSWORK_NOTES } from '../../../functions/shared/learningDesignSwitches.mjs';` and, inside `define`, `'globalThis.__MOVING_EXPLANATIONS__': JSON.stringify(MOVING_EXPLANATIONS),` and `'globalThis.__CLASSWORK_NOTES__': JSON.stringify(CLASSWORK_NOTES),` |
| `tests/browser/emulator/vite.config.mjs` | the same import, and a new `define: { … }` block with the same two lines, after `root: repo,` |

**Without those lines on `main`, CI will go on testing the app journeys with both features off after the switch-on.** With the lines in and both switches off, one job for each file passes: `honors-ccmr`, `real-rules-browser` and `accommodation-review`. With them in and both on, the moving board and the note cards were seen in a browser on all three servers.

### The three red

| Job | What is red | What it is |
| --- | --- | --- |
| `student-teacher-journeys/student-replays` | `stepAlgebraReplay.mjs` and `planeReplay.mjs` | They read the still board, which the moving board replaces. **They must move with the switch:** served with it held off, as the two moving checks already have a server with it on. With both switches off the job passes, 6 of 6 |
| `theme-certification/forced-colours/desktop` and `/phone` | `forcedColorsSelfTest.mjs`, the one case `math-fixed-colour`, light | A known red of the rig, green on CI (`KNOWN-LOCAL-RESULTS.md`, by its exact message). The real forced-colours check passes in both. A formula that keeps its old colour when the contrast theme changes would probably not show here |

`planeReplay.mjs` stops at its first moving slide, so the rest of what it checks was tried in scratch with moving on. That found one fault a student would meet, a long equation cut off at 200% text on small phones: `slice-patches/moving-step-wide-words/`.

### Each job

| Job | Commands passed | Its server |
| --- | --- | --- |
| `accessibility-certification/browser-accessibility-contrast-and-targets` | 3 of 3 | switches really on in its server |
| `accessibility-certification/browser-accessibility-contrast-dark` | 2 of 2 | switches really on in its server |
| `accessibility-certification/browser-accessibility-keyboard-and-names` | 25 of 25 | switches really on in its server |
| `accessibility-certification/browser-accessibility-new-teacher-view` | 1 of 1 | switches really on in its server |
| `accessibility-certification/browser-accessibility-ratchet` | 3 of 3 | switches really on in its server |
| `accessibility-certification/browser-focus-not-obscured` | 1 of 1 | switches really on in its server |
| `accessibility-certification/browser-large-text/1` | 1 of 1 | switches really on in its server |
| `accessibility-certification/browser-large-text/2` | 1 of 1 | switches really on in its server |
| `accessibility-certification/browser-large-text/3` | 1 of 1 | switches really on in its server |
| `accessibility-certification/browser-teacher-a11y-sweep/1` | 1 of 1 | switches really on in its server |
| `accessibility-certification/browser-teacher-a11y-sweep/2` | 1 of 1 | switches really on in its server |
| `accessibility-certification/browser-teacher-a11y-sweep/3` | 1 of 1 | switches really on in its server |
| `accessibility-certification/browser-teacher-large-text/1` | 1 of 1 | switches really on in its server |
| `accessibility-certification/browser-teacher-large-text/2` | 1 of 1 | switches really on in its server |
| `accessibility-certification/browser-teacher-large-text/3` | 1 of 1 | switches really on in its server |
| `full-platform-suite/real-rules-browser` | 6 of 6 | switches really on in its server |
| `student-runtime-browser-gates/pass3-student-screens` | 7 of 7 | switches really on in its server |
| `student-runtime-browser-gates/pass3-student-screens-2` | 21 of 21 | switches really on in its server |
| `student-runtime-browser-gates/student-runtime-2` | 8 of 8 | the app's own |
| `student-teacher-journeys/app-urls` | 19 of 19 | switches really on in its server |
| `student-teacher-journeys/every-question-renders` | 1 of 1 | the app's own |
| `student-teacher-journeys/honors-ccmr` | 2 of 2 | switches really on in its server |
| `student-teacher-journeys/pass3-student-journeys` | 8 of 8 | switches really on in its server |
| `student-teacher-journeys/pass3-student-journeys-2` | 12 of 12 | switches really on in its server |
| `student-teacher-journeys/polish-screens` | 28 of 28 | switches really on in its server |
| `student-teacher-journeys/polish-screens-2` | 31 of 31 | switches really on in its server |
| `student-teacher-journeys/private-controls` | 1 of 1 | switches really on in its server |
| `student-teacher-journeys/radical-server-grading` | 1 of 1 | switches really on in its server |
| `student-teacher-journeys/restored-draft-focus` | 1 of 1 | switches really on in its server |
| `student-teacher-journeys/step-algebra-operand` | 1 of 1 | switches really on in its server |
| `student-teacher-journeys/student-grade-journeys` | 8 of 8 | switches really on in its server |
| `student-teacher-journeys/student-replays` | **4 of 6** | the app's own |
| `student-teacher-journeys/student-teaching` | 7 of 7 | the app's own |
| `student-teacher-journeys/submit-and-finish` | 1 of 1 | switches really on in its server |
| `student-teacher-journeys/teacher` | 10 of 10 | switches really on in its server |
| `student-teacher-journeys/teacher-case-review` | 9 of 9 | switches really on in its server |
| `student-teacher-journeys/teacher-drafts` | 4 of 4 | switches really on in its server |
| `student-teacher-journeys/teacher-new-view` | 3 of 3 | switches really on in its server |
| `theme-certification/browser-readability` | 2 of 2 | switches really on in its server |
| `theme-certification/forced-colours/desktop` | **1 of 2** | switches really on in its server |
| `theme-certification/forced-colours/phone` | **1 of 2** | switches really on in its server |
| `work-view-browser-matrix/work-view-opener-cover` | 1 of 1 | switches really on in its server |
**What a green app journey shows:** that nothing breaks with both features in the page. In those journeys a student closes an example the moment it opens by itself, so they do not look at the moving picture. `student-replays`, `student-teaching` and the scratch checks do.

**The notes' own check, `tests/browser/classworkNotes.mjs`, is in no CI job.** Run here with both switches on: 23 checks, 0 fail.

### The first load, both on against both off

Measured with `slice-patches/first-load-bytes/measure.mjs`: sign-in +15 bytes, student Home +1,722, teacher Home +1,738 (gzip). The first-load budget check passes with both on.

### Judged not to touch either switch, and not run: 48

Judged by reading what each opens, not by running it.

**The Math Tools Lab only: no lesson, so no example and no notes** (5):
- `accessibility-certification/browser-accessibility-math-tools-lab`
- `accessibility-certification/browser-accessibility-math-tools-lab-contrast`
- `accessibility-certification/browser-accessibility-math-tools-lab-contrast-dark`
- `theme-certification/forced-colours-lab/desktop`
- `theme-certification/forced-colours-lab/phone`

**One question or one tool at a time on a page of its own, with no lesson around it, so no example opens; no driver asks for one** (19):
- `accessibility-certification/browser-keyboard-sweep/chromebook-1`
- `accessibility-certification/browser-keyboard-sweep/chromebook-2`
- `accessibility-certification/browser-keyboard-sweep/chromebook-3`
- `accessibility-certification/browser-keyboard-sweep/phone-1`
- `accessibility-certification/browser-keyboard-sweep/phone-2`
- `accessibility-certification/browser-keyboard-sweep/phone-3`
- `interactive-capability-certification/certify/capabilities`
- `interactive-capability-certification/certify/question-family-cases`
- `interactive-capability-certification/certify/work-view`
- `path-tool-browser-contract/secured-tool-browser-contract`
- `question-family-cases-browser/journeys`
- `work-view-stage-4-certification/certify/android-landscape`
- `work-view-stage-4-certification/certify/android-narrow`
- `work-view-stage-4-certification/certify/chromebook`
- `work-view-stage-4-certification/certify/iphone-landscape`
- `work-view-stage-4-certification/certify/iphone-portrait`
- `work-view-stage-4-certification/certify/laptop`
- `work-view-stage-4-certification/certify/tablet-landscape`
- `work-view-stage-4-certification/certify/tablet-portrait`

**Live Challenge and its games: no worked examples, no notes** (5):
- `live-challenge-option-b/browser`
- `student-pass3-emulator-journeys/pass3-graph-feature-rush`
- `student-pass3-emulator-journeys/pass3-graph-the-line`
- `student-pass3-emulator-journeys/pass3-live-challenge-shell`
- `student-pass3-emulator-journeys/pass3-systems-rush-screens`

**Tests: no example and no notes there. `secureExamNavigation` checks that no example is offered on a test** (3):
- `student-pass3-emulator-journeys/pass3-test-cycle-lifecycle`
- `student-pass3-emulator-journeys/pass3-test-cycle-rich-tools`
- `student-runtime-browser-gates/pass3-secure-screens`

**Student questions on pages of their own, with no lesson around them, so no example opens; no driver asks for one** (12):
- `student-runtime-browser-gates/radical-step-algebra/misses`
- `student-runtime-browser-gates/radical-step-algebra/solves`
- `student-runtime-browser-gates/radical-step-algebra/versions`
- `student-runtime-browser-gates/radical-workshop`
- `student-runtime-browser-gates/response-formats`
- `student-runtime-browser-gates/student-runtime`
- `student-runtime-browser-gates/student-runtime-3`
- `student-runtime-browser-gates/student-runtime-4`
- `student-teacher-journeys/student`
- `student-teacher-journeys/student-representations`
- `systems-substitution-browser/substitution-browser`
- `work-view-browser-matrix/work-view-matrix`

**Teacher and family screens that open neither an assignment nor the lesson review** (4):
- `student-teacher-journeys/accommodation-review`
- `student-teacher-journeys/district-id`
- `student-teacher-journeys/question-editor`
- `student-teacher-journeys/teams-family-emails`

## Not run

The commands CI runs only at night. The emulator suites other than those in the browser jobs above. Safari and Firefox. `NOTES_WATCH_IT` and the other notes switches are not on this main.
