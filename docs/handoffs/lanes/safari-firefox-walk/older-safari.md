# The app on Safari before 16.4: re-checked, and a held cure

**THE CUT NOW (24 December, on `main` `498674247c56`), after its audit.** It replaces the hashes, trees and byte counts further down, which name older bases.

| Patch | sha256 | Tree after |
|---|---|---|
| `open-on-older-safari.patch` | `ee7f4fb78406cb6b7e0b049a301fb454f29579974d9ed2ff8336472519811e0d` | `66f27f737e51` |
| `device-too-old-notice.patch`, over it | `2b702b34552774aab2fec3c7df6fea3f0208ae79e9d27f102bc897b89a83f765` | `4e2dc712ea52` (alone, without the cure: `285fa85ea518`) |

- **The cure:** the app's files are as the audit read them. One line more in its test: the "sticky" setting, which no pattern in the source uses today.
- **The notice: a fault the audit found, cured with its three lines.** An iPad the cure can serve was told "too old" when only the stand-in's file failed to arrive, on weak Wi-Fi. Now it goes on, and the app's own Reload may bring the file. A device before 15.4 is still told. One new test case.
- **On `main` `60a4f37aa616` as well:** both apply as they are, trees `e63151d82af4` and `dd63498d839d`, ledger clean, own tests 16 of 16. The long checks run on `498674247c56`.
- **Ran on this cut:** both tests, 16 of 16; lint; the ledger. Broken on purpose, each red: sticky ignored, the three lines gone, a device before 15.4 excused, the wrong file name.
- **Ran on this cut, on `498674247c56`, both patches together (tree `4e2dc712ea52`), 24 December:**
  - full platform suite: 22,565 tests, 22,562 pass, 2 skipped, 1 red, `testsAffected`, which is red on `main` here too (this checkout holds too little history);
  - `tests/tools` and CI's other plain checks: 21 of 21;
  - emulator suites: 34 of 38 pass. The other 4 (`storage-rules`, `demo-people-writer`, `district-export-purge`, `two-district-rehearsal`) did not run: they need Google's storage emulator, which is not on this machine;
  - first load by content, names held still: sign-in 0, student Home +114, teacher Home +114. `index.html` itself: 2,232 to 2,711 bytes compressed, +479, on every page load.
- **CI's 48 browser jobs, on the same tree, finished 24 December 07:49 UTC (old rig): 44 pass, 4 red, all four known:** the `forced-colours` jobs, only `forcedColorsSelfTest.mjs`, which is red here on `main` alone too. No alarm in any of the 147 commands. The audit has read this cut and confirmed it. Nothing more is owed on it here.
- **The audit went further than Chromium pretending:** the real JavaScriptCore, the engine inside Safari, from before it knew look-behind, run on Linux. It refused 25 of 693 built files; with the cure, none; and on this `main`, 697 of 697 read. 5.07 million calls through the stand-in and the browser's own: no difference. It is not Safari and not an iPad. Page: `ll-audit-student-polish.md`.
- **First load, as the audit measured it on `5083a3cd6aac`:** sign-in 0, student and teacher Home +114 with the cure, `index.html` +108, with the notice +343 (before the three lines).
- **Classic or new teacher view:** neither patch touches a teacher screen. The notice stands in place of sign-in, before either view is chosen. **The new view was opened too,** on `main` `df50a21a8c9c` with both patches (tree `645155fdade1`), the real build on the emulators, one made-up class with no lessons: a teacher signs in, presses "Try the new teacher view", and every place and tab opens, 96 screens over 1366x768, 1024x768 and 390x844. In Chromium copying old Safari and in Chromium as it is: no page error, no "could not be shown", the same length of text on all 96. Of the 32 pictures at 1366x768, 30 are the same to the byte; Home and the first Families tab differ, and on Home I see no difference by eye. Screens were opened, not worked in. This is not Safari.
- **One consequence for secure Tests:** detail with the owner.

**Not for landing: two offered drafts.** The cure opens the app on iPadOS 15.4 to 16.3. The notice tells everyone the app still cannot serve. The lanes lead ruled on 23 December that both are kept as drafts and audited; the owner decides.

**HELD DRAFT.** Main `e9327740c`. Nothing here was seen in Safari: Chromium was made to copy it.

## Re-checked on today's main

- **104 look-behinds in 41 files**, 19 of them in 7 files loaded before a student or a teacher sees Home. The full list is at the end.
- **It is what stops the app.** Chromium made to refuse look-behinds, and any file holding one as a literal: none of the six sign-in steps gets in.
- **Nothing else in the JavaScript's syntax does, down to Safari 15.4.** Built for 15.4, the only files that change are those holding a look-behind, and one more where variables get other names. Built-in functions and styles that old browsers lack are a separate question: see `engine-list.md`.

## The cure: `slice-patches/open-on-older-safari.patch`

| | |
|---|---|
| sha256 | `a0bbac88b485162f23e5ecd927083f42cdf8fea6740104f5d8b552b592f6c913` (re-cut 23 December; until then `528e9489e13a…`, same app files, one test entry more) |
| Base | `dc8f618d28a3` (main) |
| Tree after | `02fadccf64f70a85d3d6ecc65e572132dd8f41a8`; with the notice over it `1c9879e11523d4bcb2be3f24549c4bba9433b397` |
| Files | `vite.config.js` (two settings), `index.html` (two lines), new `public/look-behind-for-old-safari.js`, new `tests/platform/lookBehindForOldSafari.test.mjs` |
| Server functions touched | none |
| First load, by content, names held still | sign-in 0; student Home +93; teacher Home +93. `index.html` itself +107, which the budget does not count |
| Ledger | passes; no `src/` or `functions/` hunk |

**How it works.** The build is told to support Safari 16.3, one step below Vite's own list, so it writes every look-behind as `new RegExp("…")`. `index.html` asks the browser whether it can read one. Only a browser that cannot loads a 4.0 kB stand-in, before the app.

**No source file changes, grading included.** A rewrite by hand would have touched 41 files, 16 of them under `functions/shared`.

**For today's browsers** the patterns are the same. The styles come out identical. A pattern made each time it is used is a little dearer than a literal: 0.42 against 0.29 ms per 1,000 uses, one pattern timed in Node. Not timed in the app.

### Audited

The audit passed the second cut (`4680a496…`) as a draft, with one fix, made in this cut: the stand-in had a fixed address, so after a later release an old iPad could have run a new app with an old copy of it. Its address now carries the file's own fingerprint, and the test fails when the two part. The audit also put 5.8 million real calls from 36 grading and reading test files through the stand-in and the browser's own, and found no difference. **This cut, with the new address, has not been audited.** Its page: `ll-audit-browser-walk.md`, fourth verdict.

**The 63 steps need one thing more.** The demo school has a page and a build file of its own. I gave its build the same setting and its page the same line, in scratch; without them the school does not open for the copied old Safari. The patch does not change those files.

### Can a typed text hang the page on the stand-in?

No. Every loop moves forward by at least one character each time round. The hang in my list of breaks came from taking out the line that does so.

It could be slow, and the first cut was: its time grew with the square of the length. The second cut fixed most of that. The slowest single pattern, in Node on this machine; an old iPad will be several times slower:

| Length | Slowest pattern | Note |
|---|---|---|
| 240, the limit on a typed answer | 2 ms | |
| 2,000 | 14 ms | |
| 20,000 | 1.3 s | one pattern, `functions/shared/pathSolutionSupport.mjs:127`, which reads authored text |

### What I ran

| Check | Result |
|---|---|
| The new test: every look-behind in the source, over about 700 texts (real lesson texts, written and made ones), used in each way the app can use one, against Node's own | 8 of 8 pass |
| Breaks on purpose in the stand-in, `index.html`, the build setting, and a new unreadable look-behind added to the source | red, but for one: searching long texts the slow way changes no result, only speed, and the test's time limit is too loose to see it |
| Sign-in on the real server functions (emulators), old Safari copied, 1024x768; this cut, with the notice: six of six | without: nobody gets in. With: all six steps work |
| All 63 demo-school steps (fake Firebase), old Safari copied, 1024x768: teacher, grading and print, math box, Warm-Up, exit ticket, balance board, the 27 tools; this cut, with the notice | 63 of 63 |
| Tests that name `index.html` or `vite.config` | 295 of 296. The one, in `testsAffected`, is red on main here too: this checkout holds too little history |
| Lint | exit 0 |

The full platform suite on both patches together (tree `1b4d75a5`, the first cut on `e9327740c`; not run again since): 22,174 tests, 22,171 pass, 2 skipped, 1 fails: `testsAffected`, red on `main` here too.

**Not run:** the browser drivers, a real old iPad, Safari itself.

**Limits.** The editor's background check runs in a worker, which the stand-in does not reach; by reading, the page does that work itself when the worker fails. Below iPadOS 15.4 other things are missing too. On 15.4 to 16.3 some narrow layouts and scroll shadows will still be off.

**Integrator's files:** `vite.config.js` and `index.html` are shared by everyone. I changed them only in the patch.

**For the owner:** "Today MathMaster does not open on an iPad older than iPadOS 16.4: people sign in and see an error. We can make it open. It adds under 200 bytes to the first page for everyone. Do you want older iPads supported?"

## The notice: `slice-patches/device-too-old-notice.patch`

**Offered, not delivered: `index.html` is the integrator's.** It touches that file and one new test, `tests/platform/deviceTooOldNotice.test.mjs`.

| | |
|---|---|
| sha256 | `597c52a94c0c3282945d3349ff75986a0886ef96b963a6739b611e0466aaf673` |
| Base, tree after | `e9327740ce0d`, `a04a833d8f68c5e1e3c825c0bce7843bf54cf32b` |
| Over the cure, tree after | `1b4d75a5f77112d850d1154dbd234c8db397ef9a` |
| First load | the three measured paths: 0. `index.html` itself: +253 bytes compressed (580 raw), on every page load |

**One patch, right with the cure and without it.** It asks for two things the app cannot open without: a look-behind, which the cure supplies, and `Object.hasOwn` (Safari 15.4), which nothing supplies. It replaces the sign-in page, so nobody types a PIN for nothing, and the app does not start.

| Build | Browser copied in Chromium | What came up |
|---|---|---|
| without the cure | Safari before 16.4 | the notice, no box to type in |
| without the cure | today's | sign-in |
| with the cure | Safari 15.4 to 16.3 | sign-in |
| with the cure | Safari before 15.4 | the notice, no box to type in |
| with the cure | today's | sign-in |

Picture: `pictures/notice-placeholder.png`. The test, 7 of 7, alone and over the cure; five breaks on purpose all red. Tests that name `index.html`: 112 of 112, leaving out `testsAffected`, red on main here. The full platform suite on both patches together (tree `1b4d75a5`, the first cut on `e9327740c`; not run again since): 22,174 tests, 22,171 pass, 2 skipped, 1 fails: `testsAffected`, red on `main` here too.

**The words are the owner's.** The sentence is a marked placeholder, and one test fails the day it is written, so that it cannot be forgotten. They should also fit an old Chromebook or an old Firefox: a browser missing either thing sees it (from memory, Chrome before 93 and Firefox before 92). **For the owner:** "What should we say to someone whose device is too old?"

## Every look-behind in the source

One line per pattern as written (a line can hold two). "First load" = loaded before a person sees Home. Lines in **bold** have the look-behind in the middle of the pattern; all others have it at the start.

104 patterns in 41 files; 19 patterns in 7 files are in the first load.

| File | Lines | Loaded with |
|---|---|---|
| `functions/shared/algebraicForm.mjs` | 155, 157, 161 | **student Home** |
| `functions/shared/answerEquivalence.mjs` | 289, 294, 368, 453, 456, 465, 474, 475, 500, 1248, 1357 | **student Home** |
| `functions/shared/attemptPolicy.mjs` | 281 | **student Home** |
| `functions/shared/functionNameForms.mjs` | 26 | **student Home** |
| `functions/shared/stackDivisions.mjs` | 279 | **student Home** |
| `functions/shared/typedEntryGuard.mjs` | 79 | **student Home** |
| `src/platform/language/mathSafeText.js` | 579 | **student Home** |
| `functions/shared/algebra/latexToExpression.mjs` | 55, 56, 57, 93 | later |
| `functions/shared/answerFormRules.mjs` | **71**, 123 | later |
| `functions/shared/asvabFidelity.mjs` | 410 | later |
| `functions/shared/followThroughNames.mjs` | 18 | later |
| `functions/shared/lessonRedaction.mjs` | 18 | later |
| `functions/shared/pathSolutionSupport.mjs` | 127 | later |
| `functions/shared/pathToolContracts.mjs` | 408 | later |
| `functions/shared/questionValue.mjs` | 135 | later |
| `functions/shared/toolMath/algebra-literal/literalWorkspace.mjs` | 44 | later |
| `functions/shared/toolMath/representationBridge/lmrProcessVerify.mjs` | 445 | later |
| `src/components/common/mathSegments.js` | 267, **308**, 434 | later |
| `src/mathDisplayFormat.js` | 206 | later |
| `src/platform/assessment/secureAnswerEntry.js` | 230 | later |
| `src/platform/assessment/unfinishedAnswer.js` | 37 | later |
| `src/platform/contract/relationGivenProducts.js` | 38 | later |
| `src/platform/contract/semanticValidation.js` | **38** | later |
| `src/platform/gradeTransfer/teamsGradebookMirror.js` | 66 | later |
| `src/platform/interaction/answerEntryTools.js` | 89, 131, 132 | later |
| `src/platform/interaction/answerFormatHints.js` | 170 | later |
| `src/platform/interaction/keypadConstants.js` | 30, 34, 35 | later |
| `src/platform/interaction/withheldVerdictKeypad.js` | 68 | later |
| `src/platform/language/speechText.js` | 201, 206, 214, 220, 227, 228, 235, 256, 410, 432, 1035, 1124, **1136**, 1156, 1210, 1245, 1280, 1284, 1287, 1288, 1341, 1348, 1402, 1498, 1713, 1770, 1897, 1931, 2022, 2048, **2134**, **2135**, 2208, 2233, 2378 | later |
| `src/platform/supports/families/fractions.js` | 868 | later |
| `src/platform/supports/families/functionFeatures.js` | 3822, 3995 | later |
| `src/platform/supports/families/inverseComposition.js` | 312, 356, 375, 2436 | later |
| `src/platform/supports/families/linesAndSlope.js` | 2105 | later |
| `src/platform/supports/families/perpendicularLines.js` | 1273 | later |
| `src/platform/supports/families/pointsAndIntervals.js` | 729, 1905 | later |
| `src/platform/supports/hints/hintLeakGuard.js` | 194, 224, 276 | later |
| `src/platform/supports/review/closedQuestionReview.js` | 169 | later |
| `src/platform/supports/workedExample/authoredExampleGuard.js` | 272 | later |
| `src/platform/supports/workedExample/practiceLikeThis.js` | **435** | later |
| `src/platform/supports/workedExample/radicalVariant.js` | 525 | later |
| `src/tools/systemsWorkspace/inequalityModelCheck.js` | 120 | later |
