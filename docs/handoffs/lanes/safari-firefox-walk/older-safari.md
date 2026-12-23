# The app on Safari before 16.4: re-checked, and a held cure

**Not for landing.** I cut this before I had read the lanes lead's ruling of 04:37 UTC, "do NOT draft a rewrite of the patterns (it touches grading)". It rewrites none and touches no grading file, but whether it is kept at all is the lead's to say. The lead's chosen way is a sentence on the first page that says the device is too old.

**HELD DRAFT.** Main `e9327740c`. Nothing here was seen in Safari: Chromium was made to copy it.

## Re-checked on today's main

- **104 look-behinds in 41 files**, 19 of them in 7 files loaded before a student or a teacher sees Home. The full list is at the end.
- **It is what stops the app.** Chromium made to refuse look-behinds, and any file holding one as a literal: none of the six sign-in steps gets in.
- **Nothing else in the JavaScript's syntax does, down to Safari 15.4.** Built for 15.4, the only files that change are those holding a look-behind, and one more where variables get other names. Built-in functions and styles that old browsers lack are a separate question: see `engine-list.md`.

## The cure: `slice-patches/open-on-older-safari.patch`

| | |
|---|---|
| sha256 | `d1bce0e68d1cf9581831f9693391f8abbfb2f1df0c2da78c09f8c7126911756c` |
| Base | `e9327740ce0d` (main) |
| Tree after | `63f9eb5b24427c7e7b3403bdadcfb494966672ee` |
| Files | `vite.config.js` (two settings), `index.html` (two lines), new `public/look-behind-for-old-safari.js`, new `tests/platform/lookBehindForOldSafari.test.mjs` |
| Server functions touched | none |
| First load, by content, names held still | sign-in 0; student Home +93; teacher Home +93. `index.html` itself +97, which the budget does not count |
| Ledger | passes; no `src/` or `functions/` hunk |

**How it works.** The build is told to support Safari 16.3, one step below Vite's own list, so it writes every look-behind as `new RegExp("…")`. `index.html` asks the browser whether it can read one. Only a browser that cannot loads a 3.4 kB stand-in, before the app.

**No source file changes, grading included.** A rewrite by hand would have touched 41 files, 16 of them under `functions/shared`.

**For today's browsers** the patterns are the same. The styles come out identical. A pattern made each time it is used is a little dearer than a literal: 0.42 against 0.29 ms per 1,000 uses, one pattern timed in Node. Not timed in the app.

### What I ran

| Check | Result |
|---|---|
| The new test: every look-behind in the source, over about 700 texts (real lesson texts, written and made ones), used in each way the app can use one, against Node's own | 7 of 7 pass |
| Nine breaks on purpose, in the stand-in, `index.html`, the build setting, and a new unreadable look-behind added to the source | all red; splitting on an empty match needed a made-up pattern to be caught, now in the test. That break makes the test hang rather than fail |
| Sign-in on the real server functions (emulators), old Safari copied, 1024x768 | without: nobody gets in. With: all six steps work |
| Lessons on the demo school (fake Firebase), old Safari copied, 1024x768: math box, Warm-Up, exit ticket, balance board | 20 of 20 |
| Tests that name `index.html` or `vite.config` | 295 of 296. The one, in `testsAffected`, is red on main here too: this checkout holds too little history |
| Lint | exit 0 |

**Not run:** the full platform suite, the browser drivers, a real old iPad, Safari itself.

**Limits.** The editor's background check runs in a worker, which the stand-in does not reach; by reading, the page does that work itself when the worker fails. Below iPadOS 15.4 other things are missing too. On 15.4 to 16.3 some narrow layouts and scroll shadows will still be off.

**Integrator's files:** `vite.config.js` and `index.html` are shared by everyone. I changed them only in the patch.

**For the owner:** "Today MathMaster does not open on an iPad older than iPadOS 16.4: people sign in and see an error. We can make it open. It adds under 200 bytes to the first page for everyone. Do you want older iPads supported?"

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
