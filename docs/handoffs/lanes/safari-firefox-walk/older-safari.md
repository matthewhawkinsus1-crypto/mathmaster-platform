# The app on Safari before 16.4: re-checked, and a held cure

**Not for landing: two offered drafts.** The cure opens the app on iPadOS 15.4 to 16.3. The notice tells everyone the app still cannot serve. The lanes lead ruled on 23 December that both are kept as drafts and audited; the owner decides.

**HELD DRAFT.** Main `e9327740c`. Nothing here was seen in Safari: Chromium was made to copy it.

## Re-checked on today's main

- **104 look-behinds in 41 files**, 19 of them in 7 files loaded before a student or a teacher sees Home. The full list is at the end.
- **It is what stops the app.** Chromium made to refuse look-behinds, and any file holding one as a literal: none of the six sign-in steps gets in.
- **Nothing else in the JavaScript's syntax does, down to Safari 15.4.** Built for 15.4, the only files that change are those holding a look-behind, and one more where variables get other names. Built-in functions and styles that old browsers lack are a separate question: see `engine-list.md`.

## The cure: `slice-patches/open-on-older-safari.patch`

| | |
|---|---|
| sha256 | `4680a496579d7eb4b9b294ee35500b45495c22909b8d1e4930095a97eeab4428` |
| Base | `e9327740ce0d` (main) |
| Tree after | `55b642b4f4f7473abc5a0aa2eea881733c04bac0` |
| Files | `vite.config.js` (two settings), `index.html` (two lines), new `public/look-behind-for-old-safari.js`, new `tests/platform/lookBehindForOldSafari.test.mjs` |
| Server functions touched | none |
| First load, by content, names held still | sign-in 0; student Home +93; teacher Home +93. `index.html` itself +97, which the budget does not count |
| Ledger | passes; no `src/` or `functions/` hunk |

**How it works.** The build is told to support Safari 16.3, one step below Vite's own list, so it writes every look-behind as `new RegExp("…")`. `index.html` asks the browser whether it can read one. Only a browser that cannot loads a 4.0 kB stand-in, before the app.

**No source file changes, grading included.** A rewrite by hand would have touched 41 files, 16 of them under `functions/shared`.

**For today's browsers** the patterns are the same. The styles come out identical. A pattern made each time it is used is a little dearer than a literal: 0.42 against 0.29 ms per 1,000 uses, one pattern timed in Node. Not timed in the app.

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
| Sign-in on the real server functions (emulators), old Safari copied, 1024x768; the first cut (`d1bce0e6…`) | without: nobody gets in. With: all six steps work |
| Lessons on the demo school (fake Firebase), old Safari copied, 1024x768: math box, Warm-Up, exit ticket, balance board; the first cut | 20 of 20 |
| Tests that name `index.html` or `vite.config` | 295 of 296. The one, in `testsAffected`, is red on main here too: this checkout holds too little history |
| Lint | exit 0 |

**Not run:** the full platform suite, the browser drivers, a real old iPad, Safari itself.

**Limits.** The editor's background check runs in a worker, which the stand-in does not reach; by reading, the page does that work itself when the worker fails. Below iPadOS 15.4 other things are missing too. On 15.4 to 16.3 some narrow layouts and scroll shadows will still be off.

**Integrator's files:** `vite.config.js` and `index.html` are shared by everyone. I changed them only in the patch.

**For the owner:** "Today MathMaster does not open on an iPad older than iPadOS 16.4: people sign in and see an error. We can make it open. It adds under 200 bytes to the first page for everyone. Do you want older iPads supported?"

## The notice: `slice-patches/device-too-old-notice.patch`

**Offered, not delivered: `index.html` is the integrator's.** It touches that file and one new test, `tests/platform/deviceTooOldNotice.test.mjs`.

| | |
|---|---|
| sha256 | `ea6a722c3496398136cc0da8fe8b682f4b1c169032d78f89f83c75dcb1a04f80` |
| Base, tree after | `e9327740ce0d`, `fa274f75c1485beed6b0db295023509ba7e54721` |
| Over the cure, tree after | `1caf897840f15e867ae70f4cec95fbcd0e0a95fd` |
| First load | the three measured paths: 0. `index.html` itself: +253 bytes compressed (580 raw), on every page load |

**One patch, right with the cure and without it.** It asks for two things the app cannot open without: a look-behind, which the cure supplies, and `Object.hasOwn` (Safari 15.4), which nothing supplies. It replaces the sign-in page, so nobody types a PIN for nothing, and the app does not start.

| Build | Browser copied in Chromium | What came up |
|---|---|---|
| without the cure | Safari before 16.4 | the notice, no box to type in |
| without the cure | today's | sign-in |
| with the cure | Safari 15.4 to 16.3 | sign-in |
| with the cure | Safari before 15.4 | the notice, no box to type in |
| with the cure | today's | sign-in |

Picture: `pictures/notice-placeholder.png`. The test, 7 of 7, alone and over the cure; five breaks on purpose all red. Tests that name `index.html`: 112 of 112, leaving out `testsAffected`, red on main here. The full suite was not run.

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
