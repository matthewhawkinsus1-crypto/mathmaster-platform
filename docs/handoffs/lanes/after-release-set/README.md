# One ordered set for the after-release line

Cut on `claude/lane-after-release-set` at `6d31bab28` (tree `a5b906d7033a`), 30 December, by the integrator's order. **Nothing here is merged or deployed, and no stored work is marked again.** The owner's yes, as the integrator told this lane: Q715 for rows 549, 554, 555, 556, 412 laptop and 324; Q716 for the tool sample, switch off. 8 is one test. 9, 10 and the two counts are not named in either.

Apply in this order. The third column is the tree after that patch.

| Patch | sha256 | Tree after | What a student or teacher sees |
| --- | --- | --- | --- |
| `1-ROW-549.patch` | `7a03c14f918d` | `0be53e9ba533` | `\|x-3\|/2`, typed as the teacher keyed it, is right |
| `2-ROW-554.patch` | `130678b0e348` | `35a8b1b1a848` | The Polynomial Workshop reads 3/2 in a coefficient list |
| `3-ROW-555.patch` | `52a3552c3b55` | `82202804ba04` | Domain and range, intercepts and excluded values read 3/2 |
| `4-ROW-556.patch` | `27f09a86ac4e` | `cd337e6e8f90` | A tool's number box takes 2/3; it was turned into 23 |
| `5-ROW-412-LAPTOP.patch` | `d79138061043` | `1b08c9a5af62` | At 200% text on a laptop the button bar does not cover the answer box |
| `6-ROW-324.patch` | `33a748beb182` | `0a02d2035b1f` | Refused work is not blamed on a closed assignment |
| `7-TOOL-SAMPLE-NEVER-GRADED.patch` | `416f70ba4b1d` | `2f8aa49873e5` | Import and Pre-Flight refuse a question whose numbers the tool cannot read. The student's half is behind `refuseToolSamples`, off |
| `8-ROW-343-TEST.patch` | `39152a57139c` | `d0080b6ce297` | Nothing: one test |
| `9-SIGN-ROUNDED-CANDIDATE.patch` | `4d4361a9c707` | `2a81063614e6` | 0.667 for 2/3 is a solution, not "extraneous" |
| `10-HALF-TYPED-INPUT.patch` | `b7e6e30b49d9` | `36f286413b13` | In the inverse lab, a chosen x of "2/" is called not a number yet; no mark changes |

Patches 1 to 4, 7, 9 and 10 need a Functions deploy, with or before Hosting.

## The two read-only counts, on their own

On the same tip: `count-1-stored-questions.patch` (`53b6c3e319dc`, tree `896ac2de9a49`), then `count-2-fraction-sum-keys.patch` (`3e90ffd69251`, tree `d821ef6afec3`). The app loads neither. Only the owner's terminal runs them.

- Patch 7 already holds the first count. If the pair lands first, use `7b-TOOL-SAMPLE-AFTER-THE-COUNTS.patch` (`2b52a944bee1`) in place of 7.
- Both ways end in the same tree, `721a35f35e53`: the ten and the second count, or the pair, 1 to 6, 7b, 8, 9 and 10.

## What the recut changed

- **549, 554, 555, 412:** joins only.
- **556:** the inverse lab's line after a miss is new on main and read a typed 1/2 as no number. It blamed the wrong thing and did not name an empty inverse box. Fixed, with a test.
- **324:** the two new states on main (held, blank) are kept.
- **Tool sample:** `requireStepWork` is gone from main, so it is gone here. Four new question fields have their rows. Two test questions name their model, which Pre-Flight now asks for. Main now holds an old plain-text answer, or none, with the switch off too; the test says so. Plane Space, calculator techniques and place-a-point (all off) are not in the list of fields. The first two have import checks of their own; place-a-point has one in the Path bank only.
- **9 is new.** The decision is asked of the exact candidate that the typed one is a rounding of. One line of `signSolutionAnalyzerSmallValues.test.mjs` had the fault written in as right, and is corrected. Three of its four tests fail without the mend. A student who wrote "extraneous" for a rounded real solution goes from right to wrong.

- **10 is new,** the line audit ten asked for: it is named, and what depends on that x is unfinished. No mark changes, but at a deadline a view with the right restriction and a half-typed x loses the part score it had, because unfinished work is not submitted. An empty box already works so.

## Checks

**Audit ten: TAKE** on 1 to 10 and both counts, as cut here. The first cut, on `4be36a3b6`, had its own full run. That run (tree `620afb99557c`) was not clean. What it found:

- **Two were this set's, both in 7, and are mended there.** The import said a Plane Space block "has no effect" while its switch is off; that block is now passed over until the switch is on. One test wanted the old opening words of a refusal; it now holds both sentences.
- **Two were the line's own** (a counter's kind, the goals page's colours). Both are mended on the newer tip, so the set is cut again there.
- **Six were this machine's:** the provider's package was not installed.

**The full run on tree `5ebb3420c8e0` is clean:** 25,763 platform tests, 25,761 passed, 0 failed, 2 skipped; tool tests 2,170 of 2,170; emulator 901 of 901; the ledger, the gates, lint and both builds.

**Then 7 was made smaller** (7 and 7b only; the end tree is now `721a35f35e53`). `ToolDataNotReady.jsx` loaded the settings file on demand, though Home has it already, and that alone cost 143 bytes. It is a plain import now; what it does is the same. The platform tests, run again on that tree, are clean: 25,763 tests, 25,761 passed, 0 failed, 2 skipped; lint, theme colours and the build too. The tool and emulator tests were not run again. Audit ten: TAKE on 7 and 7b.

**First load,** exact bytes against the tip: sign-in 138,273 (no change); a student's Home 663,109 (+74, was +225); a teacher's Home 789,294 (+92, was +242). Patches 1 to 8 alone cost the same.

No browser job was run on these trees.

## 11, after the eight, for the release that holds Grab the Graph

`11-GRAB-THE-GRAPH-FRACTIONS.patch`, sha256 `8fbb24a81d06444cebfb75ba9ec27e01347921114fad9ebd047a97628fe20491`. The integrator's OK, 30 Dec: Q715's own rule, no new yes.
Cut on `d84b42b9a` with the after-release list 02 to 32 (without 26 and 27) and 1 to 8: tree `3bcc2e3cc9a7`, after it `db3c179490ac`. It needs 4 (row 556) and Grab the Graph (24 there).

- **What it mends:** in Grab the Graph's a, h and k boxes a typed 1/2 became 12. `GRAB_THE_GRAPH` is off and stays off, so no student meets it.
- **How:** the boxes take fractions, and the model reads 1/2 as a half, so graph, handles and equation follow. A handle rewrites only a box whose number it changed: 1/2 typed for h stays through a drag straight up. A drag that changes it writes a decimal, as before.
- **Checked:** its tests, `toolNumberBoxFractions.test.mjs` green with no new exception, the whole Grab the Graph browser check, lint, its own ledger. With the switch off, two exact builds with and without it have no difference.
- **For the join:** counted from the whole list's base, its two source files need joined ledger records, as 24's do.
- **Audit ten: TAKE,** nothing owed; the Grab the Graph lane read and ran it, nothing to change. The whole suite has not run on it: the release that takes it needs one. On this list, 5 (`src/App.css`) needs joined ledger records besides 4.

## 12, a fault in 7, found by audit ten

`12-RECOVERY-READS-THE-SETTING-AFTER-REFUSING.patch`, sha256 `0cf08f979519d63cd0fdd0057e1a0b9196ffd97c919e41fbe5c779812453dfb6`.
Cut on the third step's end, tree `1e519f6047f2`; after it `591ef27f6721`. (An earlier version of this page said `8655ac457665`: that tree held a newer copy of the list's own folder.)

- **The fault:** 7 read `settings/serverGrading` in `advanceSectionRecovery` before the call refuses a student whose class does not have the assignment: 10 reads where `touchedBeforeRefusing.expected.json` allows 9. `test:callable-isolation:emulator` was red: 4 of 5.
- **The mend:** the read moves inside the transaction, after the refusal for the class and before any write (Recovery can still refuse later, on its own rules). The table is not changed. A test holds the order. A call that is not refused reads and does what it did.
- **Seen:** that suite is 4 of 5 without the mend and 5 of 5 with it. Lint and its own ledger are clean. Audit ten: TAKE, on the runs being clean.
- **A correction:** "emulator 901 of 901" above was `test:challenge-finish` alone. CI runs about 40 more emulator suites. Now run on 12's tree: every CI emulator suite without a browser, but the storage rules: 37 suites, none failed. Platform tests that name Recovery or this code: 4,789, none failed.
- **`12b-Ledger-joined-record-for-12.patch`**, sha256 `76a2c4cdf6258428b08faff6d0993ff2dfae2312d8fc092ab2a7a427a9bce139`, straight after 12, records only. CI counts the ledger from main (`23f5bdcca`): with 12 alone two records are left over, with 12b it exits 0. Tried on the line's tip `694dccb80` with 34 to 57w.

## 13, browser checks that looked for the old number boxes

`13-BROWSER-CHECKS-FIND-THE-TEXT-BOXES.patch`, sha256 `d16bb68262108e4e3338ab82332e8dd1560cae663662954e0383d08c63e8117f`. Tests only: seven browser scripts, 47 lines, each a changed lookup and nothing else. Cut on the third step's end, tree `95651a536786`.

Row 556 (4) made the tools' number boxes text boxes, so `getByRole('spinbutton')` no longer finds them. Found by audit four.

- Now `'textbox'`: `assessmentLeakGates` (2), `unansweredChoiceGates` (21), `captureToolResponses` (8), `graphKeyboardRoute` (11), `figureDescriptions` (2), `readAloudTranslate` (2). `blankSubmit` looked for `input[type=number]`; it looks for the fraction box now.
- Left as they are: Data Modeling's "Correlation coefficient r" and "Predicted y", still number boxes.
- **Two checks would have stayed green while checking nothing,** both in `unansweredChoiceGates`, scene `systems-linear`: "x and y wait for the classification" (line 194) and "Undo takes the classification back to unanswered" (line 203). Both want no x box.

| Planted in `SystemsWorkspace.jsx` | Old lookup | New lookup |
| --- | --- | --- |
| nothing | 12 of 12 | 12 of 12 |
| the boxes show before a choice | 12 of 12, green | 2 red: lines 194 and 203 |
| the boxes stay after Undo | 12 of 12, green | 1 red: line 203 |

**Run with it:** `unansweredChoiceGates` 79 checks, `assessmentLeakGates` 273, `graphKeyboardRoute` 124, `figureDescriptions`, `readAloudTranslate` and `blankSubmit`: all pass. `captureToolResponses` ends red: it cannot drive `relationMapping`, `intervalNumberLine`, `intervalNumberLineRays` and `functionInvestigation`. It fails on the same four without any of this set, and CI runs it for two other tools only. The tools changed here are captured, and the stored captures do not change.

## For main: the whole set on `39c9edb0c258` (31 December, 15:40 UTC). Use this table

Tree of that main: `64c2a6711931`. Apply in this order; the third column is the tree after each patch. The sections below keep the trees on the main before (`06614a7ee2e2`).

| Patch | sha256 | Tree after |
| --- | --- | --- |
| `main-1-BROWSER-SCRIPTS-STAY-HERE.patch` | `6139750402c0ccacb2ae06828ee8dc30c6d064eda694b80fff3086d113e671d1` | `d7678534a22e` |
| `main-1b-CLOSE-THE-WAYS-ROUND.patch` | `b968bc9b7396323770b60e2447dded2f9c9cc8d66fdf214b66268f031e80f3d6` | `31dab1b9012a` |
| `main-1c-ONE-DASH.patch` | `3cf734d3f86b8bf6fe762b5d96943ddba7592050b7ea1be65493c4db78d2b0da` | `c93907300ef5` |
| `main-1d-ONE-CI-JOB-LOOKS-FOR-NO-EMULATOR.patch` | `59412dcd64a3cc606f15b78a0e2e01b3548872cdd861a66865affb96672074b2` | `6eb0595d49b2` |
| `main-2-SLOW-PHONE-BOX-ABOVE-THE-KEYPAD.patch` | `4acc6721b87d25dfba5ae9a0651ccbeca9a2046ade1e7134e89090acf8bdb115` | `681b3e269a17` |
| `main-2b-STEADY-CHECK.patch` | `63ea9f39b731ca46b886f46e81b47c52415eb3272a72ed87f1d4c1e7e2891855` | `c4bdffe20757` |
| `main-2c-OPENER-CHECK-READS-THE-ARRIVAL.patch` | `88754edd6f4b59afcc839d0e43050117a40bdc0ec4f65f9a49f42e584a9eeb2f` | `c9105d9f300d` |
| `main-2d-THE-SAME-ON-A-BUILT-COPY-IN-CI.patch` | `9d5663ac7fb2ca78d76125874f3613e09040b51d6bf331ad469262a30e2d0375` | `46f49ac3c2a8` |
| `main-3-after-2-TURNED-TABLET-KEEPS-THE-KEYPAD.patch` | `be088177faca76fbebcdf8fdfef96a539d5985456f7c8b8a20cfe89a45a36a96` | `421ca26d28b1` |
| `main-4-BOX-IN-SIGHT-ABOVE-THE-KEYPAD.patch` | `4df034c1e195fb16e58319ba27ba418d5294e7959a6966d0bc2cd095fddde21a` | `3d40053c008c` |
| `main-5-EXAMPLE-CLOSES-ON-THE-HEADING.patch` | `58c6b0df342ad599af8beadcba554b379db557ea10c1415afc482d0bbffbbb77` | `480135f5744c` |
| `main-6-TASK-GIVES-ITS-SPACE.patch` | `9a1aebf5e880f2840677e6a62a48cfa8ecc21e938c1473a88f3bed9d142ba84b` | `d8c454e61115` |
| `main-8-LANGUAGE-TOOLS-KEEP-THEIR-PLACE.patch` (Q942) | `96c1c337190af0a1bc414c77de0d20b7abdae471d09af94e0306a83bd3bfefe1` | `ac7ae5b9bf62` |
| `main-7-EXAMPLE-HEADER-AT-LARGE-TEXT.patch` (Q947) | `8d2549aadcaae3a57bcc20f9e518b8804da26efdb65dabdade2858d461b1ba56` | `4b5f75cb343e` |
| `main-9-GUARD-ON-CI-PLAYWRIGHT.patch` (pull request 1043's red) | `961564c3f34c0e30da3d1f741af41f1579d7c72a4bd93cf1536bb8315d9a26df` | `3ff47d4cb7aa` |
| `main-10-SDK-PROBE-FAILS-NOTHING.patch` (pull request 1043's second red) | `d06523150fe66f92e57e0a99c21afbc01ab7103c565e6ec1239b08a68e8497dd` | `1916d77183a1` |

- **`main-1` changed:** three context lines in `districtSwitchesJourney.mjs`, which that main rewrote just below the line the patch changes. The lines it adds and takes away are the same.
- **`main-5` changed:** `exampleClosesPhone.mjs` loads the guarded browser the way `main-1`'s test asks (that test was red without it), and `newStudentViewQuestion.mjs` (in CI) looks on a phone for what Q905 decides: two checks named the answer box and Tools, now the step's heading, with no keypad up, and the work's first heading. A laptop's two are as they were. No code of the app changed.
- **`main-6` changed:** the same one line in `taskGivesRoomPhone.mjs`. It also holds two unit tests for `main-4`, raised by audit ten: a control taller than the room above the keys, and Work View's own scroller. Each is red without its condition.
- The other eight are the audited files, byte for byte.
- `main-1`, `main-4`, `main-5` and `main-6` on this main: TAKE by audit ten. `main-4` has the owner's yes (Q931); 5 and 6 wait for his.
- After a clean `npm ci`, on the end tree: platform 25,106 tests, 25,104 passed, 2 skipped, 0 failed (before the two new tests, which pass); tools 2,165, all passed. Phone checks on built copies: 150 of 150, 54 of 54, 9 of 9, and the opener's room check. Phone scenes on the dev servers: 16 scripts, all pass, 0 tries to reach outside; one check in `newStudentViewQuestion.mjs` was red first, because it did not count a `role="heading"` as a heading, and its part passes 42 of 42 since.
- **`main-1d` is new, and `main-1`, `1b`, `1c` do not merge without it.** With them the CI job `accommodation-review` went red (found by the records lane): `accommodationReviewQa.mjs` watches for late answers at an emulator that job does not run, the Firestore SDK then asks Google whether the network is up, and the guard stops the run. The page now gets the stand-in, by name. One test script, no app code, no workflow. The job's own command: red 3 of 3 before, clean 4 of 4 with it.
- **Every other script on the emulator and forced-colours stubs** was run on main and this set with nothing at port 8182, where an emulator left running hides this fault: 0 tries. Of the sharded ones (`studentShellLargeText`, `keyboardSweep`) one shard ran, not all three. `forcedColorsSelfTest.mjs` is red on this machine on plain main too (a planted colour not found, 3 of 3).

## For main: browser scripts stay on this machine

`main-1-BROWSER-SCRIPTS-STAY-HERE.patch`, sha256 `7b0a187777b2539029e8dbf67bd3bd0fc6e56702d51d796edc4ded3149f164b3`. Cut on main `06614a7ee2e2`; tree after it `9ae3e8efea6f`. Tests only: 382 files, all under `tests/`. No product code, no switch.

**Why.** The plain dev server serves the app's real Firebase module. A test page on it that reads or calls anything asks the live project, signed out, and the run never said so.

**What it does.**

- `tests/browser/guardedBrowser.mjs` is the browser every script now opens. Everything but this machine goes to a proxy that is not there. A page that tries an outside address fails the run, and the address is named at the first try, so a run that is stopped early has said it too.
- `tests/platform/browserScriptsStayOnThisMachine.test.mjs` fails if a script opens a browser any other way, or loads Playwright itself.
- `answerNothing` gives a page a stand-in for the Firebase module: the same SDK, an invented project, switched off. A script asks for it by name.
- `answerHere` lets a script answer another site's address itself. The test names the four scripts and two addresses that may.

**The true list: what pages on main ask for today.** Every one of the 378 scripts that open a browser was run under the guard. Main moved from `666581f983f9` to `06614a7ee2e2` meanwhile; none of the 20 files that changed is a browser script or a page.

| Script | Tried | Now |
| --- | --- | --- |
| `familyPinContainment` | the live database, 4 reads. **Runs in CI**, so CI has asked it too | stand-in; 77 checks pass |
| `recoveryDiscovery` | the live database, 36 listeners | stand-in; passes |
| `warmupChallengeRender` | the live database, 2 listeners, and the Live Challenge clock function, 2 calls. It stopped them itself already | stand-in; passes |
| `liveChallengeAutoSubmit` | Google's sign-in script, 4 times, from a phone page | stand-in; passes |
| `studentShellLargeText` | Google's "is the network up" picture, 27 times, only when it is run without the emulator | stand-in; passes |
| `liveChallengeShellQa`, `liveChallengeTeachingQa` | the same picture, 21 and 5 times, when they cut the connection on purpose. They stopped it themselves already | answered in the script; pass |
| `teamsEmailPage`, `teamsReportCardPage` | nothing: they serve made-up pages at the Teams address | say so by name; pass |

The four first named are the only ones that ask MathMaster's project or Google for anything it uses. None is signed in.

**From the polish lane's list of 20:** 18 are scripts and none tries anything on main. The other two, `accessibilitySecureExam` and `accessibilityFixesPath`, are pages other scripts open.

**Limits.** `renderAudit` was stopped after 2,600 of its 3,354 questions, with nothing tried.

**Scripts that end red, none with an outside attempt.**

- The same on main without the guard, run beside it: `graphFeatureRushGame` (runs in CI; scene `inequality-phones`: no prompt of one line and one of two came), `forcedColorsSelfTest` (runs in CI), `recoveryReadiness`, `mobileLayoutAudit`, `toolOpenAudit`, `answerRoundTrip`, `editorKeyRoundTrip`, `calculatorTechniqueAnswerChoices`, `teacherGuides/walk`, `testCycleSecureWorkflowQa`, `rewardsQa`.
- `captureToolResponses`: the four tools it could not drive before either.
- Not run beside it: `thanksgivingPacketCheck`, `teacherWorkflow/studentRuntimePerformance` and `teacherWorkflow/sessionReadsProbe` (over their own budgets). None is in CI.

**Checks.** The 343 platform test files that read browser scripts: 3,426 passed, 0 failed (on `666581f983f9`). The guard's own 7 pass on `06614a7ee2e2`; the ledger exits 0. No full run.

**Audit seven: TAKE, nothing blocks it.** It found ways round the guard and the static test that no script uses today. They are closed in a follow-up:

`main-1b-CLOSE-THE-WAYS-ROUND.patch`, sha256 `b968bc9b7396323770b60e2447dded2f9c9cc8d66fdf214b66268f031e80f3d6`, straight after `main-1`; tree after it `f70651034d34`. Two files, tests only.

- **The guard:** every argument about proxies is dropped, a context's own proxy too, and Playwright's own arguments cannot be left out. `browser.browserType()` leads back to the guarded launch. The script's own requests (`context.request`) are named.
- **WebRTC, settled:** it does go past the proxy. With `main-1` alone 3 UDP packets reached a listener on this machine's outer address; with the follow-up, none. Nothing in `src`, `functions` or the scripts uses WebRTC.
- **The static test** also refuses `browserType(`, `launchPersistentContext`, `launchServer`, `connectOverCDP`, `.launch(` on any other name, firefox, webkit, puppeteer, and the browser started as a program.
- **Left, and said in the file:** a SharedWorker's requests and WebTransport are blocked but not named. Nothing uses either.
- **Checks:** the guard's 9 tests; each way tried in the real browser; `familyPinContainment`, `recoveryDiscovery`, `warmupChallengeRender` and `teamsEmailPage` pass on it.

**Audit seven on `main-1b` and `main-1c`: TAKE.** One spelling was left: Chromium also reads `-proxy-server=` with one dash. `main-1c-ONE-DASH.patch`, sha256 `3cf734d3f86b8bf6fe762b5d96943ddba7592050b7ea1be65493c4db78d2b0da`, straight after `main-1b`, tree `27247dff8d4e`: the change as audit seven worded it, and its case in the test, which fails without it. No script writes it.

**For placing:** a browser script added the old way turns the static test red when it joins; it needs the one import line. Audit seven found open pull requests 989, 973, 947 (two scripts), 934 and 872, and this set's `4` (`toolNumberBoxFractions`), which version 14 for the list covers.

## For main: on a slow phone the box being typed into stays above the keypad

`main-2-SLOW-PHONE-BOX-ABOVE-THE-KEYPAD.patch`, sha256 `4acc6721b87d25dfba5ae9a0651ccbeca9a2046ade1e7134e89090acf8bdb115`. Cut on main `06614a7ee2e2`; tree after it `11a19fb50413`. It applies untouched to pull request 1041's merged tree `64c2a6711931`, giving `8073cc222722`. A fix, no switch. It does not need `main-1` and goes with it.

- **The fault, on main today:** in a staged Work View on a small phone, the opening keypad brings the box into view; then the step finds it has too little room and is laid out at its full height, which moves the box down. On a slow phone that comes last and nothing scrolls again: at 390x664 the box ends at 566 to 610 with the keys from 390. Seen with the processor slowed 8 times (1 of 3) and 12 times (2 of 2), not at 1, 4 or 6. No real phone tried.
- **The mend:** while the keypad is up, `MobileViewportContainer.jsx` watches the step's `data-step-room` and brings what has focus into view again when it changes. A box already in view is not moved.
- **The test, a new scene `keypad-slow`** in `studentUxPlatform.mjs`, slowed 20 times. On main it fails at 390x664. With the mend the box ends above the keys at 390x664 and 375x667, and at 768x1024 and 844x390 it is moved once, to the same place as on main. `keypad-short` is unchanged.
- **Checks:** `studentUxPlatform.mjs` whole, 17 scenes, all pass. Platform suite, 25,068 tests: 25,060 passed, 2 skipped, 6 failed; the 6 need the AI provider's package, which this machine lacks, and fail on main here too. Ledger exits 0; lint clean.
- **First load,** by measure.mjs: sign-in 137,745 to 137,746, a student's Home 667,380 to 667,381, a teacher's Home 788,057 unchanged. The one file whose size changed is `ToolShell.js` (200 bytes before compression), which is not in the first load.

**Audit ten: TAKE.** The same slowed tap 16 times each: main left the box under the keys 4 times, the patch 0. A box scrolled away on purpose, a turned phone, another box and Done all do what main does. For the notes: where a tapped button takes no focus (Safari, imitated), opening Help with the keypad up now also brings the box into view; the hint stays in view.

`main-2b-STEADY-CHECK.patch`, sha256 `63ea9f39b731ca46b886f46e81b47c52415eb3272a72ed87f1d4c1e7e2891855`, straight after `main-2`; tree after it `568e69d9ca01`. One test file, asked for by audit ten: `keypad-slow` depends on timing and can pass without the mend. It now also puts the box under the keys at full speed, says the step's room again, and wants the box back up. On main's code that part failed at both sizes in 3 runs of 3, one of them a run the timed part missed; with the mend 3 of 3 pass.

`main-1`, `main-1b`, `main-1c`, `main-2`, `main-2b` and `main-3-after-2` go on `06614a7ee2e2` in that order; tree after all six `3293e95fe6c3`.

## For main: a tablet turned on its side and back keeps the keypad on its fraction boxes

`main-3-TURNED-TABLET-KEEPS-THE-KEYPAD.patch`, sha256 `1d00de1de928b49d4ed48f6867a897a08ef54eed1cbc9ecaf3b9ea2c24e6b127`. Cut on main `06614a7ee2e2`; tree after it `26487a0ed8a4`. A fix, no switch.
If `main-2` goes in first, take `main-3-after-2-TURNED-TABLET-KEEPS-THE-KEYPAD.patch` instead, sha256 `be088177faca76fbebcdf8fdfef96a539d5985456f7c8b8a20cfe89a45a36a96`: the same code, with one ledger record joined. Tree after both `4edae74131fe`.

- **The fault, on main today:** upright, a tablet has the phone layout and MathMaster's keypad. Turned on its side the layout ends and the boxes are given back. A fraction box lost the mark that says it takes the keypad, so when the tablet was turned back it was not found: no MathMaster keypad on it for the rest of the question. Plain number boxes are found by their type and were not touched by this.
- **Seen in a built app:** `linearTableWorkbench` at 768x1024, turned to 1024x768 and back, with and without the fix. Without it the keypad does not open after the turn; with it, it does. No real tablet tried.
- **The mend:** `keypadBoxes` in `numberEntry.js` remembers each box as it came and gives it back so, its own mark included. `MobileViewportContainer.jsx` uses it.
- **The test:** `fractionBoxKeepsKeypadAfterTurn.test.mjs`, which fails without the mend. `longSessionResources.test.mjs` reads the source, and now reads it where the code went.
- **Checks on `06614a7ee2e2`:** the 307 platform tests in files that name this code pass, alone and after `main-2`; ledger exits 0 both ways; `keypad-slow` and `keypad-short` pass with both patches. First load by measure.mjs: 0, +1 and +1 byte. No full run on this one.
- **Audit ten: TAKE, both forms, nothing owed.** After five turns each box is as on a page freshly opened that way round, a box redrawn on its side included. 6 of 7 planted faults turn the tests red; the seventh changes nothing a student meets.
- **A correction, 31 Dec:** the first `main-3-after-2` (sha256 `e062d952...`) had its joined ledger record out of key order, my mistake, and `switchLedger.test.mjs` is red on it. The full run below found it. Recut with the ledger's own writer: five lines of that one record moved, nothing else changed. `main-2` and `main-3` alone never had it.
- **The full run,** on `main-2`, `main-2b` and the first `main-3-after-2`, after a clean `npm ci` in the root, `functions` and `functions-path-admin`: platform 25,071 tests, 25,068 passed, 2 skipped, 1 failed, the one above. Tools 2,165, all passed. The 6 package failures are gone. After the recut (tree `4fe2ef6721c4`) the 602 tests in files that read the ledger or this code pass.
- **First load** with all three: 137,745 / 667,380 / 788,057, the same as main.

## For main: the opener check reads the question as it opens (before or with `main-3`)

Two patches, in this order. Nothing in either is met by a student.

| Patch | sha256 | On main alone | After `main-1`, `1b`, `1c` | After `main-2`, `2b` | After `main-2`, `2b`, `main-3-after-2` |
| --- | --- | --- | --- | --- | --- |
| `main-2c-OPENER-CHECK-READS-THE-ARRIVAL.patch` | `88754edd6f4b59afcc839d0e43050117a40bdc0ec4f65f9a49f42e584a9eeb2f` | `f11ea0f00ab7` | `54bec11a3b03` | `8dea5ef787f8` | `2ff1c16b1d32` |
| `main-2d-THE-SAME-ON-A-BUILT-COPY-IN-CI.patch` | `9d5663ac7fb2ca78d76125874f3613e09040b51d6bf331ad469262a30e2d0375` | `edc90d337a67` | `f476034ee20c` | `dfc55b94597d` | `632d5dfdab09` |

`main-2c` is the browser check and its platform test, and is what `main-3` needs. **`main-2d` changes a workflow** (`work-view-browser-matrix.yml`, one step added, and the test that holds it), so it waits for the owner's own yes; `main-2c` and `main-3` do not need it. They replace two earlier cuts, `ed808d32f622...` and the undivided `b95ec80ad0e8...`; the end tree is the undivided one's.

- **Without it `main-3` turns `workViewOpenerCover` red** (scene `room`, seven phone sizes, "no action bar to read"). That check runs in CI. The full platform run does not see it.
- **Why CI was green:** the dev server runs each effect twice, and that set off the very fault `main-3` mends: the box had lost its keypad. CI read a bar that a student who has just skipped the example does not have. A built copy of main shows it today, with or without `main-3`.
- **What it now asserts,** at the seven upright phone sizes, before anything is pressed: after the example is skipped, if the keypad is up, Done and the box being typed into are whole and in reach; after Done the keypad is gone and Submit is back; opened with no example, no keypad and Submit in reach. All the old readings follow, unchanged.
- **One entry is named on every run, not passed over:** 320x568 at normal text (below). The run fails once it no longer happens, so the entry cannot go stale.
- **A built copy as well, and why not StrictMode off:** a build is what a student is given. Turning the double run off in the harness would change every other journey that uses it. `main-2d` has CI build the harness with its own production config and run `--check=room` on it: here 5 seconds to build and about 75 to run. Not timed on CI.
- **Audit ten: TAKE on `main-2c` and `main-2d`.** `main-3` is clear to go in with `main-2c` before it.
- **Every phone check I found that opens a student's work, 66 scripts, with `main-2`, `2b`, `main-3`:** all pass. Two needed a second run, both my own servers' doing: `assignmentChromeJourneys` had no server on its port, and `studentShellLargeText` had the seven secure exam scenes on a server without the exam's stand-in. On the server its header names, those scenes pass on main and with `main-3`; every other scene had passed.
- **Checks:** 9 of 9 sizes pass on four: main and main with `main-2`, `2b`, `main-3`, each on the dev server and built. The platform tests that read this check or the workflows pass, 299 of 299.

### What a student sees on arrival, on live's code today

Read on a built copy of main `06614a7ee2e2`, not on the live site. Pictures in `arrival-320x568/`.

- **The question opens with no example before it:** no keypad, no cursor in a box, Submit in reach. Good at all seven sizes.
- **An example opened by itself first** (Classwork, the first question on a new skill, sometimes the second) **and the student closes it:** the cursor is in the first box and the keypad is up. The step's heading has scrolled away. Submit, Hint and the tools are gone until Done. Done is in view. The student has not asked to type.
  - 320x568, large text: one empty box between the task and the keys.
  - 320x568, normal text: 12px between the task and the keys. **The box cannot be seen at all,** and the page has nothing to scroll.
  - The other sizes: the box is in sight.
- **Is it meant? The two rules disagree.** `aacc19399` (29 September) and `b800534b1` (5 September) say a phone or tablet puts no cursor in a box as a question opens, because the keypad covers work not yet read (`shouldFocusAnswerOnOpen`). `30a3385fd` (21 November) puts the cursor in the first answer box after "Your turn", so focus never lands on the page body. It does not mention phones. `f2670f364` (2 December) made that example a pop-up over the question, closed by "Skip to my question", which takes the same way. So it is meant for a keyboard; nothing says it was meant for a phone.
- **A way that keeps both rules,** not built: on a phone or tablet put focus on the step's heading, which that code already does when there is no box.
- **Also seen, not looked into:** at 320x568 with 200% text the example's title and its "Skip to my question" button are drawn over each other, and the keypad's "Clear" and "Done" run past their keys.

## For main: three more for phones, `main-4`, `main-5`, `main-6`

In this order, after `main-1`, `1b`, `1c`, `main-2`, `2b`, `2c` and `main-3-after-2` (tree `5e574dcbb357`). Fixes, no switch, no workflow change. Each needs the owner's own yes to merge.

| Patch | sha256 | Tree after it |
| --- | --- | --- |
| `main-4-BOX-IN-SIGHT-ABOVE-THE-KEYPAD.patch` | `4df034c1e195fb16e58319ba27ba418d5294e7959a6966d0bc2cd095fddde21a` | `af52436069fa` |
| `main-5-EXAMPLE-CLOSES-ON-THE-HEADING.patch` (Q905) | `58c6b0df342ad599af8beadcba554b379db557ea10c1415afc482d0bbffbbb77` | see the table for `39c9edb0c258` |
| `main-6-TASK-GIVES-ITS-SPACE.patch` (Q911) | `9a1aebf5e880f2840677e6a62a48cfa8ecc21e938c1473a88f3bed9d142ba84b` | see the table for `39c9edb0c258` |

### `main-4`: the box being typed into is in sight above the keypad

| Built copies | Without | With |
| --- | --- | --- |
| 25 questions at 360x640, 375x667, 390x664, 390x844, 768x1024, 844x390 | 39 of 150 hidden | 0 |
| The same at four sizes, processor slowed 8x | 31 of 100 | 0 |
| The list, today's view and the new student view, two phones and a tablet turned and back | 21 of 156 | 0 |
| Audit ten's count, keypad's sides checked (watched re-check) | 2 at 390x844, 1 at 740x360 | 0 |

Five causes, one rule: the work, then the page, moves only when the box would otherwise be hidden, and only by what it is short of.
1. Under My Math Path's header a short phone left no room above the keys: the page lifts the question.
2. Filling the last box shortens the work and dropped the box under the keys: it is looked at again after each key.
3. The inequality builder's pinned graph covered the box, at 390x844 too: it lets go when the keys leave no room.
4. With the phone on its side, the last rows had no scroll left to clear the keypad: they have, as upright.
5. In the watched re-check the question is in a dialog of its own: that dialog scrolls, never the page behind it.

The new student view had the same fault, and the same code mends it. Full run: platform 25,090 tests, 25,088 passed, 2 skipped, 0 failed; tools 2,165, all passed. First load 0 / +1 / +1 bytes. Its browser check is `keypadShortPhone.mjs`, which needs `main-1`'s guard and is not in CI.

### `main-5`: on a phone, closing the example leaves the cursor on the step's heading

- Else the heading the first box is under ("Part 1 of 2"), else the first heading of the work a student can see, else the task. Skip, Escape and "Your turn" all do it.
- "A phone" is the platform's own rule, the one that decides the keypad: 768px wide or less, or 500px high or less and 1,024 wide or less. **A tablet held upright and a narrow Chromebook window count.** A laptop and a full Chromebook window keep the cursor in the first box.
- `exampleClosesPhone.mjs`, built copy, four phone sizes, a laptop, a touch Chromebook: without 36 of 54 fail (every phone case), with it 0. A screen reader is given the heading with its level and words, and the next Tab goes into the work.
- `workViewOpenerCover` (in CI) now fails on a keypad that is up as the example closes. First load 0 bytes with `main-4`.

### `main-6`: on the smallest phones the task gives its space to the work while the keypad is up

- At 320x568, normal text, 12px were left between the task and the keys, and the box could not be seen while typing. The task's area now folds while the keypad is up **and a box does not fit**; Done brings it back.
- `taskGivesRoomPhone.mjs`, built copy: without it 320x568 fails for all three boxes, with it nine of nine sizes pass. At 360x640, 375x667, 390x844, 412x915, 740x360 and two at 200% text the task does not move, and every picture is byte for byte the one before.
- The language tools are reached after Done. Folded, the task is still read by a screen reader in the same order, and focus going into it opens it.
- `KNOWN_ARRIVAL` in the opener check is empty now.

**Raised by audit ten, not owed, for a later patch in these files:** the new view's first check could name the work's area before its heading; no scene has the step's heading out of sight as the example closes; no node test holds `taskAboveWork` (the browser check does).

## For pull request 1043: `main-9`, the guard on CI's Playwright

`main-9-GUARD-ON-CI-PLAYWRIGHT.patch`, sha256 `961564c3f34c0e30da3d1f741af41f1579d7c72a4bd93cf1536bb8315d9a26df`, on `4b5f75cb343e`: tree `3ff47d4cb7aa`. Tests only, no app code, no workflow. TAKE by audit ten, 1 Jan.

- **Fault, mine, in `main-1`:** CI installs Playwright 1.55.0; every run of mine used 1.63.0. 1.55.0 adds `<-loopback>` at the end of the guard's bypass list, Chromium's last matching rule wins, and this machine's own address goes to the proxy that is not there. Every guarded script fails on its first page, every time. 1.63.0 leaves the rule off when the list names 127.0.0.1.
- **Mend:** the list begins with `<-loopback>`, and this machine comes after it. Neither version then adds its own.
- **Measured,** ten tries each, Chromium 153: with 1.55.0, 127.0.0.1 and localhost opened 0 of 10 before and 10 of 10 after. With 1.63.0, 10 of 10 both ways. example.com is blocked 10 of 10 in all four. 127.0.0.2 and 169.254.1.1, which 1.63.0 let past the proxy, are now blocked too.
- `everyQuestionRenders.mjs --self-test` on 1.55.0: GitHub's own error before, passes after. A new check in `browserScriptsStayOnThisMachine.test.mjs` is red without the mend.
- **The two jobs that were red, run here step for step on 1.55.0:** every-question-renders in its CI mode, and the six real-rules journeys on the emulators: all pass. Workers and WebSockets: this machine opens, example.com and 127.0.0.2 are blocked, on both versions. The release lane found the same cause and mend independently.
- **Raised by audit ten, both older than `main-9`, neither mended:** a script's own `context.request` to this machine that is answered with a redirect follows it outside, unnamed; and full Chrome, which `CHROMIUM_PATH` can name, sends WebRTC packets past the block (the headless shell sends none).
- **Not run:** GitHub's own browser build (Chromium 140): its download is blocked here. `[::1]`: this machine has no IPv6.

## For set 2, its first row: `main-11`, a file held back waits in the page

`main-11-A-HELD-FILE-WAITS-IN-THE-PAGE.patch`, sha256 `1ad1e3e61cf2ab7e0e178f27be8f212e29a54517e619b365e9c3e060ba1d2985`, on `main-10` (`1916d77183a1`): tree `9b5e8892dd9b`. One browser script, no app code, no workflow. TAKE by audit ten on this sum, 1 Jan.

- **Fault:** the guard listens to every request. Playwright 1.55.0 (CI's) then keeps an object for each, and past 10,000 alive it throws away the oldest. `newStudentViewQuestion.mjs` holds one request open on purpose, and now and then that one goes: "The object has been collected". The run dies there.
- **How often:** on 1.55.0 here, 5 of 5 runs with the guard died; on main without it, 0 of 1. On GitHub with the guard it passed the one time it ran (289 of 289, job 164707252221). About 17 pages are open at once, and this machine is at the 10,000 from early on (about 50 clear-outs before it dies), so it turns on how many requests come while the one is held. Likely less often on GitHub; not measured.
- **Mend:** the file is answered at once with a module that waits in the page until it is told to go on. Nothing is held open. The real file and its style sheet are asked for after the wait, so both are late, as on a slow connection.
- **First cut withdrawn** (`12ede265efa8`): it loaded the real file before the wait, so the style sheet was early, and a planted fault in it went unseen (found by audit ten). With this cut that fault, `#root{padding-top:900px}` in `studentQuestion.css`, is red again.
- **After it,** the first cut: 4 of 4 full runs reach the end, three on 1.55.0 and one on 1.63.0; 289 of 289 once, 288 three times. This cut: 3 of 3 full runs reach the end: 289 and 288 of 289 on 1.55.0, 289 on 1.63.0. The one red, Log Out in full screen, is red now and then on plain main here too; the polish lane's `19b` mends it.
- **With the view's patches:** 01 to 12, 12b, 13 to 19, 19b, and 20 to 22 apply after it unchanged. Trees: 14 `4e8f4e4f68b7`, 19 `0b3c5d0100ee`, 19b `470590d713e3`, 22 `e509e2e84c36`.
- **Not taken:** letting the guard listen for failed requests only. It would miss one sent as a page closes (7 of 10 tries).
- **Two other scripts** hold a request the same way (`assignmentGraphingCalculator.mjs`, `languageToolsKeepTheirPlace.mjs`). The second passes on 1.55.0; the first was not run on it.

## For pull request 1043: `main-10`, the SDK's own question to Google

`main-10-SDK-PROBE-FAILS-NOTHING.patch`, sha256 `d06523150fe66f92e57e0a99c21afbc01ab7103c565e6ec1239b08a68e8497dd`, on `main-9` (`3ff47d4cb7aa`): tree `1916d77183a1`. Tests only, no app code, no workflow. TAKE by audit ten, 1 Jan (raised: its tests put the SDK's question first and the other address second, never the other way round; the patch is right in that order too).

- **What it is:** `https://www.google.com/images/cleardot.gif?zx=...` is asked for in one place, the Firestore SDK's own channel code (`@firebase/webchannel-wrapper`, error 2, "request failed"). It is not a slow line: a channel request failed and is not tried again.
- **What sets it off:** caught here in 1 of 6 runs without this patch. At a sign-in the emulator answered 400 on a Listen channel just opened; the SDK said "transport errored", asked Google, and opened a new channel at once.
- **Older than the guard:** the journey's own list of blocked addresses fails on it too. In the 31 GitHub runs of `districtSwitchesJourney` whose logs were read, 3 had it: 28 December, 30 December (both before the guard) and 1 January. The guard spreads it to every script that runs the real SDK on an emulator: by search, the six real-rules journeys and 13 others, two of which (`liveChallengeShellQa`, `liveChallengeTeachingQa`) already answer it.
- **Mend:** that exact address stays blocked, is said and counted, and fails nothing. `realRulesSchool.mjs` still records every blocked address; the two journeys that judge the list leave this one out. Every other address still fails, ten near ones tried. A test reads the address in the installed SDK.
- **On GitHub:** pull request 1043 with `main-9` and `main-10` is green, run 53195143923, 1 January.
- **Forced,** a 400 to the first Listen request of each page: four pages asked; red without the patch, green with it, and red again with a real request to example.com beside it. `studentLessonJourney` is green with it too. 3,562 related tests pass, no old one changed.
- **First cut withdrawn:** `aaba8cfa0f1e` turned `realRulesBrowserHarness.test.mjs` red, because it changed the line that records.
- **What it gives up:** a script that looks for an emulator that is not running is no longer found by this question alone (how `main-1d`'s fault was found).

## For main, Monday's list, after `main-8`: `main-7`, the example's title and button at large text

`main-7-EXAMPLE-HEADER-AT-LARGE-TEXT.patch`, sha256 `8d2549aadcaae3a57bcc20f9e518b8804da26efdb65dabdade2858d461b1ba56`. On the set above, after `main-8` (`ac7ae5b9bf62`): tree `4b5f75cb343e`, same patch. A fix, no switch, no workflow. Found by audit seven. TAKE by audit ten (five title and button pairs, 15 widths, 100% to 300% text: 20 of 525 bad without, 0 with). The owner said yes: **Q947, on Monday's list after `main-8`**. Audit ten: TAKE on this sum and this end tree, 1 Jan.

**The full run on Monday's set, `main-7` last (tree `4b5f75cb343e`), 1 Jan, is clean, first time:** platform 25,113 tests, 25,111 passed, 2 skipped, 0 failed; tools 2,165 of 2,165; 21 browser scripts on the dev server (this patch's own in both student views) and 6 checks on the built app, all pass, 0 tries to reach outside; ledger 0. Lint was run by audit ten. Not run on this tree: the emulator tests, the budget gates, Safari, Firefox.

- **Fault:** with the browser's text at 150% or 200% on a phone, "Skip to my question" lay over "A similar problem, worked out", and at 320 wide at 200% it left the screen. The title could shrink to nothing; the button could not.
- **Mend:** `SupportSheet.css`. The title is never narrower than its longest word; where the button does not fit beside that, it takes a row of its own, and it stays inside the screen. The Notes pop-up has the same header.
- **`exampleHeaderLargeText.mjs`**, built copies, today's view and the new student view (`--view=new`), ten sizes each: without it 4 of 10 fail in each (320 at 150% and 200%, 360 and 390 at 200%), with it 0. The pictures at the usual text size on three phones and a laptop, and at 200% on a phone on its side and a laptop, are byte for byte the same.
- The browser check is not in CI. `supportSheetHeader.test.mjs` is, and is red without the rules.

## For main: `main-8`, a tap lost as the language tools arrive

`main-8-LANGUAGE-TOOLS-KEEP-THEIR-PLACE.patch`, sha256 `96c1c337190af0a1bc414c77de0d20b7abdae471d09af94e0306a83bd3bfefe1`. A fix, no switch, no workflow. It applies as it is after `main-7` (tree `4b5f75cb343e`), after `main-6` (`ac7ae5b9bf62`) or on `39c9edb0` alone (`43882095bcf5`). The owner said yes: **Q942, in Monday's set after `main-6`**. Found by the records lane.

- **Fault, on live main too:** "Language tools: Vocabulary" is a file of its own and can come after the question. On a phone the work then moves down 44px; a finger already on an operation comes up on something else, and nothing happens. A second tap works; no work is lost.
- **Who, in a lesson:** a student whose own plan gives them a language tool, on the first question that has to fetch the row. Everyone else has the folded button on a phone, there from the start. **On a phone in either student view; on a laptop only in the new one** (44px, tap lost; 0 in today's view).
- **Who, on My Math Path** (audit ten): every student in practice. The answers move 98px at 320 and 390 wide, 52 on a laptop.
- **How often:** rare, and no commoner on Monday's candidate. Phone at a quarter speed, all on one machine, half of each count under a heavy load:

| | Lost | From the question to the move: middle, longest |
|---|---|---|
| main `39c9edb0`, first count | 0 of 60 | 267 ms, 920 ms |
| main, again beside the candidate | **1 of 60** | 279 ms, 887 ms |
| the keypad set, `d8c454e61115` | 0 of 60 | 274 ms, 1004 ms |
| the keypad set without `main-5` | 0 of 60 | 270 ms, 424 ms |
| the candidate `ff3247690ee7`, today's view (as the records lane ran it) | 0 of 60 | 275 ms, 950 ms |
| the candidate, new view and its switches on, as students get it | 0 of 60 | 280 ms, 1031 ms |

  (First and third to fourth rows: the times are from the 30 runs under load.) The records lane's 3 of 25 was on the plain harness, which shows today's view. Forced (the row let in while a finger is down), every version loses the tap every time.
- **On the candidate `ff3247690ee7`** it applies as it is: tree `10b8748af9d3`, ledger clean. New view, forced: without it both phones and the laptop lose the tap, with it none.
- **Mend:** `StudentSupportTools.jsx`. The question that has to wait holds an unseen row of the size of the one coming, until the question changes. If no tool then applies, that one question keeps an empty line.
- **`languageToolsKeepTheirPlace.mjs`:** 390 and 320 wide, 320 with a row of two lines, and a laptop, dev server and built copy: moved 0, tap kept. Without it both phones move 44px and lose the tap. Not in CI; `languageToolsPlace.test.mjs` is.
- **Not held:** Break it down and Say it, which only the row itself can decide, can still move the work when they come (Break it down by 150 to 420px, audit ten). At 200% text the held line is up to 2px a line short.
- **TAKE by audit ten.**
- **The full run on Monday's set, `main-8` last (tree `ac7ae5b9bf62`), 31 Dec:** platform 25,111 tests, 25,108 passed, 2 skipped, 1 failed; tools 2,165 of 2,165; 20 browser scripts on the dev server, and 5 checks on the built app (`keypadShortPhone` only there). Two entries were red in that run, and both pass alone, with no file of the tree changed:
  - `deploymentVouches.test.mjs` found two ignored log files an 18:51 emulator run of mine had left in the worktree. With them moved out, 13 of 13. The whole platform suite was not run again.
  - `studentUxPlatform.mjs`, scene `open-laptop`, the first page opened, waited past its 120 seconds while the platform suite ran beside it. Alone it passes twice, in 66 and 65 seconds. Its other 16 scenes passed the first time.
  - Not run on this tree: the emulator tests, lint, and the budget gates.

## 14, for the list: browser scripts stay on this machine, and the turned tablet's keypad

Two patches, at the END of step 3, in this order. The set's `4` (57h) and `7` (the tool-sample patch) do not go without them.

| Patch | sha256 | Tree on step 3's end `9d1c79f0a314` | On step 4's end `d2941fbe7e47` |
| --- | --- | --- | --- |
| `list-14a-BROWSER-SCRIPTS-STAY-HERE.patch` | `9ea9135f4c37532131649c1add744315cfd752f13913e70613e17a3e70205c6a` | `d0b854155833` | `a92472d552db` |
| `list-14b-TURNED-TABLET-KEEPS-THE-KEYPAD.patch` | `2581df03da9e3f2be115197e74ff8e7b84bcc6fc0af90ffd6050489b82be2161` | `f88a0377992a` | `6ee193b1afd5` |

- **14a touches only `tests/`** (411 files): the guard of `main-1`, `1b` and `1c` over the list's own browser scripts, and the opener check of `main-2c`. 14b is `main-3`'s code, its tests and its ledger records.
- **A stand-in for the setting** is on every list page found to read `settings/serverGrading`: `toolFocusAndUndo`, `toolNumberBoxFractions`, `feedbackReasons2`, `toolChoiceGroups`, `workViewCertification`, `studentGoalPanel`. Without 14a, three CI jobs would open such pages on a plain server: `student-runtime-browser-gates`, `work-view-stage-4` and `theme-certification`.
- **CORRECTED 31 Dec, 14:15 UTC. `workViewOpenerCover` does reach outside on the list** (7 tries in CI, found by the release lane): the tool-sample patch's notice reads `settings/serverGrading`, and I had run this script with its audit pages on another server config than CI's, which hid it. The release lane has the mend (tests only). Every script CI serves from the emulator or forced-colours stub is being run again on CI's own configs.
- **The other browser scripts on the list were run under the guard:** 0 reached outside, on the servers I used. Those that fail (`answerRoundTrip`, `editorKeyRoundTrip`, `captureToolResponses`, `mobileLayoutAudit`, `recoveryReadiness`, `toolOpenAudit`, `thanksgivingPacketCheck`) fail on main too. `mobileLayoutAudit` has one finding more on the list, `dataModelingLab` 771 against 620px: only inside the audit's own sequence; opened alone the plot sits where it did.
- **The number boxes, on a built copy, both student views,** at 390x844, 360x640 and 768x1024 turned and back: the keypad opened on every box of 25 questions, and 2/3 typed on it was kept. Some boxes end under the keys there. So they do on main, and that is the next fix, not part of this.
- **Tests:** the 404 platform test files that read browser scripts, 4,008 of 4,008, before the opener check's last cut; that check's own tests, the guard, the keypad and the ledger again after it, on both steps, 48 of 48. The ledger exits 0 from `23f5bdcca` on step 4. No full run on the list.
- **Audit ten: TAKE, both, nothing owed.** Trees rebuilt on both steps; 9 of 9 planted faults turn the tests red. On a built step 4, a 768x1024 tablet turned and back: without 14b all 7 boxes lose the keypad, with it all 7 keep it.
- **For whoever joins main with the list** (audit ten's reading): 12 files collide, tests and ledger only. Keep the list's side of `feedbackReasons2`, `toolFocusAndUndo`, `toolChoiceGroups` and `workViewCertification`.
- **Files in 14a that main's copy does not carry** (31): `accessibilityLessonNotesPdf.mjs`, `accessibilityReportGaps.mjs`, `districtAdminScreens.mjs`, `goalEvidenceNewTeacherView.mjs`, `goalEvidencePage.mjs`, `goalJourney.mjs`, `goalScreensSupport.mjs`, `grabTheGraph.mjs`, `maintenanceNotice.mjs`, `movingNotesInNewView.mjs`, `notesExamples.mjs`, `notesProgress.mjs`, `notesWatchIt.mjs`, `ownNumbersKeepAnswer.mjs`, `realRules/sharedDeviceSignOut.mjs`, `realRules/studentFirstSignIn.mjs`, `studentGoalNewView.mjs`, `studentGoalPanel.mjs`, `teacherFirstDay/journeys.mjs`, `teacherWorkflow/classRulesJourneys.mjs`, `teacherWorkflow/districtSetupJourneys.mjs`, `teacherWorkflow/latePassChoicesJourneys.mjs`, `teacherWorkflow/latePointsJourneys.mjs`, `teacherWorkflow/manyClassJourneys.mjs`, `teacherWorkflow/ownClassChoicesJourneys.mjs`, `teacherWorkflow/planeSpaceStudentWorkJourneys.mjs`, `teacherWorkflow/teachingSettingsAiJourneys.mjs`, `toolNumberBoxFractions.mjs`, `platform/fractionBoxKeepsKeypadAfterTurn.test.mjs`, `platform/longSessionResources.test.mjs`, `platform/workViewOpenerCover.test.mjs`. Main's copy of `toolFocusAndUndo`, `feedbackReasons2`, `toolChoiceGroups` and `workViewCertification` lacks the list's stand-in, so those four need 14a as well.

## Which of my own runs reached the live database

Before the guard, some of my browser runs asked the live database for one setting. All of it was signed out, all of it was that one read, and nothing was written. The path is `settings/serverGrading` only. The rules refuse it to someone who is not signed in.

- **Why:** patch 7's `ToolDataNotReady.jsx` reads that setting when a question's numbers are missing. The plain page server serves the app's real Firebase module, so a test page with such a question asked the live one.
- **When:** 30 December, 18:55 to 22:55 UTC, on one tree, the only one of mine that held patch 7 and ran on the plain server with the network open.

| Run (UTC) | Scripts whose pages asked | Pages that asked |
| --- | --- | --- |
| 18:55 to 20:53 | `toolNumberBoxFractions`, `toolFocusAndUndo`, `feedbackReasons2`, `workViewCertification`, `workViewOpenerCover` | about 20 |
| 20:57 to 22:52 | the first three again; `workViewOpenerCover` too if it was on the plain server, which I did not write down | 5 to 12 |
| about 22:53 | one page opened by hand to look for what kept it busy | 1 |

- **How the pages were counted:** not at the time. The same scripts were run again on the list with every outside address blocked, and the guard counted the pages that opened a listener: 2, 2, 8 and 7. `toolNumberBoxFractions` ran out of time under the guard, so it is counted as 1, the least it can be. One page can send more than one request, so requests may be more.
- **Not these:** 18:18 to 18:28 the same scripts stopped within seconds, before a page was up. 18:29 to 18:49 ran other scripts, which ask for nothing. 22 December: my test page answered the setting itself. 22 to 24 December and the comparison trees on the 30th did not hold patch 7, and none of the four scripts that ask on main was among the runs.
- **Since 23:03 UTC on 30 December** every run has been blocked from outside addresses. Every try since was stopped on this machine.
