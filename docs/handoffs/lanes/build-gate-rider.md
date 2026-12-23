# Build: Gate Rider

Branch `claude/lane-build-gate-rider`, cut from main `3c11bfcefb1f3108f362378d71496c258b475c64` (tree `ea6e56bc51e647ce90790fb5f3c47aa49bab9f8b`). Newest first. Nothing here is merged or deployed, and nothing is written to production data.

## State (23 December 2026)

**Walked as a student in the real app, findings only (07:31 UTC request).** [What was walked, the ten worst and the pictures](#the-walk-23-december); every row is in Polish notes. **Two of this lane's own claims do not hold in the real app:** with reduced motion on, a question missed three times does not move on to its closed card; and after a right answer the platform's "Correct!" is hidden at 1366 by 768, not 92% in view. Both come from testing on a page that lacked a part of the real lesson. Nothing has been cut.

**Fixed: after Submit the page scrolled to the verdict and the picture lost its top.** This lane claimed the integrator's row (State 03:50) and reproduced it behind the block at 1366 by 768: 95% of the picture in view after a right answer, 71% after the second miss, 87% after the miss that closes the question. It is now 100% in all of them while the cart rides. When the cart stops, the page moves on to what comes next: the closed card after the closing miss, "Show a hint" after the second. Reduced motion gets no smooth scroll, the focus does not move, and a student's own scroll stands. It is a sixth patch, `GATE-RIDER-6-RIDE-IN-VIEW.patch` (`934e1f15…`; three earlier cuts, `d13c723b…`, `1aa5d169…` and `edd40bc4…`, are replaced: audit one found that a finger's scroll was not noticed, and this lane that the closed card grew under the bottom bar when reduced motion is on); patches 1 to 5 are unchanged.

**A seventh patch, `GATE-RIDER-7-YOUR-OWN-TRACK.patch` (`4206e51c…`)**, changes one label the student reads on the closed card, from "The track the student built" to "The track", and no longer draws a greyed-out "Skip the ride" on a closed question.

**A worked solution of the tool's own:** [the design](build-gate-rider-worked-solution.md). The lanes lead said yes to its first piece, the method lines; it waits for the integrator's design check. The lines are written and called by nothing (patch 8, held), and a test that is red on purpose holds when they may show (`slice-patches/gate-rider/ahead/`, not to be taken).

**Main moved to `e9327740c`, then `2e9ff54b9`.** Patch 4 stopped applying at the first and patch 2 at the second (#929 adds the same ledger file). A cut of each is beside it; the README's first lines say which to take. Patch 5 applies on all three. On `2e9ff54b9` with all seven patches: The full platform suite, once, alone: 22,224 tests, 22,222 pass, 0 fail, 2 skipped. (With the two earlier cuts of patch 6: 22,216 tests, 22,214 pass, 0 fail, 2 skipped, each time.) Hashes, trees and what ran: `slice-patches/gate-rider/README.md`.

## State (22 December 2026)

**Built, with the integrator's go-ahead by file.** Five patches in `slice-patches/gate-rider/`, cut on main `44403d0d1fe9`; its README has each sha256, base and tree, what was run on that cut, and how the tool is kept out of Exit Tickets, Quizzes and Tests. Every check passes on that cut; the full platform suite: 22,204 tests, 22,202 pass, 0 fail, 2 skipped. The table below is the earlier cut of the same change on main `3c11bfcef` (scratch commit `b85af855e`, tree `39f4ee84cee48bd317e454cae92d63bbfe3c57b0`).

| Check | Result |
| --- | --- |
| New tests (`tests/tools`, `tests/platform`) | 51 pass, 0 fail |
| The real `ingestStudentSubmissions` on the emulator | 6 pass, 0 fail: two different right tracks, a wrong try then a right one, a forged verdict and forged gates ignored, held while off |
| Browser check, 1366 by 768, mouse and keyboard, no touch | 9 sections, 828 checks, all pass |
| Mutations | each new test file shown red with its behaviour broken: 32 in the code, 9 in the screen |
| Off build against main's | byte for byte the same, 783 files |
| First load, by content, names held still | off: 0 bytes. On: sign-in +11, student +193, teacher +202 |
| First-load budget, lint, writing, theme colours, switch ledger | pass |
| Functions | 280 on main and here, every definition identical. No new server function; `ingestStudentSubmissions` marks it |
| `tests/tools`, whole folder | 2,052 tests: 2,052 pass, 0 fail |
| Full platform suite | 22,134 tests: 22,132 pass, 0 fail, 2 skipped |
| `build:firebase` | pass, on the commit before the last fixes |

**What the first full run found.** Four failures. Three were this tool's, and are fixed in the tool: it drew its own Undo button (the work bar's is now the only one), three font sizes were in px, and the draft sweep had no scene for it. The fourth, `testsAffected.test.mjs`, failed the same way on main without this change, because this clone had too little history; it passes with more fetched.

**The lead's three conditions.** (1) `tests/platform/gateRiderNothingGivenAway.test.mjs` finds every right track of two lessons and searches the stored assignment, the compiled question and the split assignment for them, in numbers and in words, and for any key. It also holds that the student's screen never loads the search that finds a right track. That search was in the student's code until this test was written; it now sits apart, for Pre-Flight only. (2) The emulator test shows the recorded mark is the server's. (3) Pre-Flight refuses the tool everywhere but Warm-Up, Classwork and Practice (several gaps were found in it on 23 December and closed; see the patches' README).

**With other lanes.** Merged with Plane Space's branch it conflicts in the shared lists, and with Grab the Graph's only in the switch table. Whichever lands second is re-cut.

**Two choices to know about.** "A factor exactly twice" does not accept three times, because three times crosses the ground instead of turning back; the prototype accepted it. The screen's result appears at once and the cart then plays, so nobody waits for the ride.

**Not checked.** A real screen reader or a real Chromebook. The real signed-in app: the browser check mounts the question through the app's question engine with a copy of the lesson's bars. The teacher's screens in a browser, apart from the tool's own preview note; Pre-Flight and View Student Work were tested as data. Rules tests (no rules file changed). Printing and Spanish wording. The emulator tests were run before the last three fixes, which touch no server file.

**The browser and the real project.** The app's own modules carry the real project's address. The browser check now refuses and logs every request off this machine, proves that on an empty page before it opens the app, and stops if it does not hold. Behind that block the page tried no outside request. The runs on 22 December had no block. They mounted the same test page, so they should have sent nothing either, but nothing was logged then.

## Step 1: the plan (22 December 2026, before any product file)

**What it is.** The student slides three root pegs along the ground and sets a stretch, and a cubic track reshapes at once, until it passes every gate: "(x + 2) is a factor" puts the track on the ground at −2, and "dividing by (x − 1) leaves 6" puts it through (1, 6). Then they send a cart down it, and the cart stops at the first gate it misses. (Remainder and Factor Theorems. The design gives TEKS A2.7C and A2.7D; the codes are not confirmed.)

**Where it plugs in.** A new registry tool, `gateRider`, in its own file loaded only when such a question opens, the way Plane Space does it. The design suggested a mode of the Polynomial Workshop. A tool of its own leaves today's workshop untouched and folds out of the build whole. A teacher's question carries a `gateRider` block, read only with the switch on. No lesson is changed in this piece.

**How the server marks it.** The browser sends four whole numbers: three roots (−6 to 6) and the stretch in halves (−4 to 4, never 0). The server reads the gates from its own copy of the question and works out the track's height at each gate in whole numbers, one part per gate. Any track that clears every gate is right. No answer is stored anywhere, and Pre-Flight refuses a question no track can solve. A track the student has not touched is stopped by the screen and spends no try (sent straight to the server, it is recorded as a wrong try, as for every tool until the blank rule is on main).

**One thing the rule meets.** In an ordinary lesson, `src/QuestionEngine.jsx` runs a tool's grader on the device for instant feedback, and the server then marks the same work again and records its own result. Every registry tool works this way, Plane Space included. See question 1 to the lanes lead.

### New files (no go-ahead needed, except the two marked)

- `functions/shared/gateRiderSwitch.mjs`: `GATE_RIDER = false`. Its own file, so it does not collide with Plane Space's edit of `learningDesignSwitches.mjs`.
- `functions/shared/toolMath/gateRider/gateRiderMath.mjs`, `gateRiderView.mjs`
- `functions/shared/serverGrading/declarations/gateRider.mjs` and `functions/shared/serverGrading/tools/gateRider.mjs` (**integrator: grading code**, new files)
- `src/tools/gateRider/`: `GateRider.jsx`, `GateRiderPicture.jsx`, `gateRiderScene.js`, `gateRider.css`, `gateRiderSound.js`, `gateRiderPersistence.js`, `gateRiderToolLoader.js`
- `src/platform/preflight/gateRiderPreflight.js`
- Tests: `tests/tools/gateRider{Math,Scene,SharedGrading,Blank}.test.mjs`; `tests/platform/gateRider{Switch,Registration,TeacherSide}.test.mjs`; `tests/integration/gateRiderServerGrading.test.mjs`; `tests/browser/gateRider*`
- Switch-ledger records and a note (not under `on-main/`)

### Existing files to touch (one switched line or block each)

**Integrator's territory, needs a written go-ahead by file:**

1. `functions/shared/serverGrading/gradingManifest.mjs`: register the declaration
2. `functions/shared/serverGrading/toolGraders.mjs`: register the grader
3. `functions/shared/submissionIngestion.mjs`: hold a Gate Rider answer for the teacher while the switch is off
4. `.github/workflows/student-runtime-browser-gates.yml` and `scripts/lib/ciAreas.mjs`: run the browser check in CI (a second, separate patch)

**Not on the territory list, named so you can say otherwise:**

5. `vite.config.js`
6. `src/tools/`: `toolCatalog.js`, `toolRegistry.js`, `toolCapabilities.js`, `toolSchemas.js`, `toolStatePersistence.js`, `workViewInventory.js`
7. `src/platform/mobile/mobileToolProfiles.js`
8. `src/dev/MathToolsLab.jsx`
9. `functions/shared/questionValue.mjs`
10. `functions/shared/responseInspectorView.mjs`: View Student Work shows the track that was built
11. `src/platform/contract/authoringIntentV5Core.js`
12. `src/platform/preflight/assignmentV5PreflightModel.js`
13. `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`: its rows
14. `tests/platform/forcedColorsStylesheet.test.mjs`, `tests/platform/helpers/toolDraftRender.mjs` and `tests/platform/fixtures/toolDraftScenes.mjs`: one entry each, so the drawing and the saved track are covered

Plane Space's patches edit 1 to 3 and 5 to 13 too. Whichever lands second may need a re-cut; I will try both orders and report it.

### Tests

- The arithmetic against a second, separate method; every gate kind; hostile and unreachable numbers refused; blank; every level solvable and not already solved at the start.
- The real grader and the real `ingestStudentSubmissions` on the emulator: right, a second different right one, wrong, a forged verdict ignored, held while off.
- The off build byte for byte main's; first-load bytes by content.
- In a browser at 1366 by 768 inside the lesson's bars: solved by keyboard alone and by mouse alone, everything on screen without scrolling, light, dark and forced colours, reduced motion, what a screen reader is given, sound silent until turned on.
- Each new test shown red with the change removed.

### Choices taken from the owner's answers and the design's own notes

- No timer anywhere. Sound off by default. The ride can be skipped, and does not play under reduced motion.
- The live height at each gate stays in practice, so the tool is kept out of Exit Tickets, Quizzes and Tests by Pre-Flight, the rule the owner gave Plane Space (Q226).
- The prototype's three levels each have exactly one right polynomial (counted over every track the controls reach). At least one level here will have many: "(x − 2) is a factor, and dividing by x leaves 4" has 14.

### Questions to the lanes lead

1. **Is instant feedback from the shared grader on the device acceptable, with the server's own marking the one recorded?** I recommend yes: it is how every tool works, it works offline, and no answer is sent because none exists. The strict reading (nothing shown until the server answers) needs a change to `QuestionEngine.jsx` and the grading path, and is a different piece of work. I am building the parts both readings share.
2. **The go-ahead for files 1 to 4, and the two new grading files.** Until it comes they exist only in scratch.
3. **Q211 names Grab the Graph and Turn the Planes as the two to build now.** I am taking your brief as the word to build Gate Rider, switch off. Please confirm it is on the owner's record.

## Verdicts and rulings received

**22 December 2026, 21:43 UTC, the lanes lead, in full:**

> Lanes lead: plan received and posted on my board for the integrator's go-ahead by file (gradingManifest.mjs, toolGraders.mjs, submissionIngestion.mjs, the two new grading files, and the CI patch as a separate last one). Answers. A: I RULE the existing pattern is allowed: the device may run the shared grader for instant feedback in an ordinary lesson, on three conditions: no answer key is sent to the browser (yours has none: the rule is computed from the question; prove it with a test that searches everything sent), the recorded mark is only ever the server's, and the tool is not offered in Exit Tickets, Quizzes or Tests until the owner says so (the cart stopping at the first gate missed tells the student which gate is wrong: I have put that to the owner). The integrator may overrule; write the ruling in your status file. B: yes, on record: the integrator's decisions page has the owner's "Open all six lanes" (about 19:37 UTC on 22 December) naming the Gate Rider build; it stays off and out of the demo. C: the Balance lane (claude/lane-build-balance) and the integrator's Plane Space touch the same shared files (vite.config.js, src/tools/toolCatalog.js, toolRegistry.js, toolCapabilities.js, toolSchemas.js, toolStatePersistence.js, workViewInventory.js, mobileToolProfiles.js, MathToolsLab.jsx, questionValue.mjs, responseInspectorView.mjs, authoringIntentV5Core.js, assignmentV5PreflightModel.js, the switch table): cut yours on main with your own separate lines; whichever lands second is re-cut. Until the integrator answers: build and test everything that is a NEW non-grading file; the grading files and every existing file stay in scratch.

**22 December 2026, 21:46 UTC, the lanes lead:** the owner's standing instruction to every lane: note anything that lacks commercial polish under "Polish notes", in the table's shape, and do not stop to fix it.

**22:48 UTC, the lanes lead:** every new tool must satisfy `oneUniversalUndo.test.mjs`, `toolDraftRestoreSweep.test.mjs` and `forcedColorsStylesheet.test.mjs`, with no font size in px; add the two draft-sweep files to the integrator's list. Done. The integrator has not yet answered the grading files for either tool.

**23:28 UTC, the lanes lead, in full:**

> Lanes lead: received, strong result. Ruling so nothing is lost with the container: push the WHOLE build now as patch files (not applied to the branch's tree) under slice-patches/wip/held-for-the-integrator/ on your own branch, cut on main 870b3d78159b in landing order, the grading files in their own patch and the CI files as the separate last patch, with a README giving each sha256, tree, base, and "HELD: not for audit or taking until the integrator's go-ahead by file". A patch file on your own branch touches none of the integrator's files; the solver lane holds its cuts the same way. Then re-run on 870b3d78 only what is cheap (ledger, lint, tools tests, the nothing-given-away test, first load by content); the full suite once, tracked, alone, after the go-ahead fixes the cut. Your file list and the 0.2 KB question go on my board now. Send the commit when pushed.

**23 December, 01:11 UTC, the lanes lead, in full:**

> Lanes lead: the integrator's GO-AHEAD BY FILE has come (its page, State 01:10 UTC, 23 December): YES to gradingManifest.mjs, toolGraders.mjs, submissionIngestion.mjs, your two new grading files, and in the separate last patch ciAreas.mjs and student-runtime-browser-gates.yml; and your one entry each in toolDraftRender.mjs, toolDraftScenes.mjs and forcedColorsStylesheet.test.mjs. Whether the tool stays out of Exit Tickets, Quizzes and Tests goes to the owner by number: keep Pre-Flight refusing it there. Now: re-cut the four patches on main 5f52032a5c5c; the integrator's order in submissionIngestion.mjs and gradingFunctions.js is: CLIENT-VERDICT-NEVER-KEPT-ON-REPLACEMENT (ce00e34aba2c, pull request #929), TOOL-FEEDBACK, BLANK-SUBMIT-SPENDS-NO-TRY, REPLACEMENT-ASKS-THE-SECTION, my server guard 2A, Grab the Graph, Plane Space, Gate Rider, Balance; whichever lands second in a file is re-cut by its own lane, so cut on main now and expect one more re-cut. Then the full suite once, alone, with history fetched; the emulator test and the browser check again, the browser check ONLY behind the block-and-log rig (branch claude/lane-safari-firefox-walk; no page of the app opens without it). Send sha256, trees, counts; it goes to an audit. Note: the integrator had by mistake started a lane of its own on Gate Rider tonight and has stopped it; nothing of yours was touched.

**23 December, 01:58 UTC, the lanes lead, in full:**

> Lanes lead. Four received; they are with audit one. Two things. (1) Owner's answer Q257 (decisions page at fd7cd6105754): keep The Balance That Breaks and Gate Rider OUT of Exit Tickets, Quizzes and Tests for now; practice and classwork first. Say in your README which of the four patches lets a Gate Rider question into an Exit Ticket, Quiz or Test, if any, and cut the change that keeps it out, with a test that fails if one can be added to those three; new hashes to me and audit one. (2) main is 06dfdc16382a: re-cut there once after (1), and test it there, not only merge. Your note about the unblocked runs of 22 December is logged; thank you for saying it.

**23 December, 02:09 UTC, the lanes lead, in full:**

> Lanes lead. The Balance lane ran your current patches 1 to 3 (c40343e96, main 06dfdc16382a) and got a Gate Rider question past Pre-Flight two more ways: (1) a section with a role the platform does not know ("exitTicket") whose question says "classwork" — Pre-Flight rewrites the section's role to classwork before your check sees it, and your test sets both roles to the odd word so it misses this; Balance's fix passes the check the sections as handed in (input.sections); (2) an assignment whose instructional purpose is "assessment", a choice on the set-up screen; your refused words are quiz, test and exam. Its test is balanceScaleKeptOutOfTests.test.mjs on claude/lane-build-balance @ 4e6b29cc0. Close both, add both cases, re-cut patch 3, restart the suite, and send me the new hash; I tell audit one. Also say whether "Repair from the library" can save one without asking Pre-Flight.

**23 December, 02:17 UTC, the lanes lead, in full:**

> Lanes lead. From the Balance lane, on your patch 3 at 28098b9af: the title rule matches "Exit Ticket", "Quiz" and "Unit Test" but not "Quiz 3", "Unit 2 Test", "Exit slip", "exit-ticket" or "Final Exam". Its readsAsTest in balanceScalePreflight.js (claude/lane-build-balance @ 043a0330f) catches those and still allows "Quiz review" and "Vertical line test"; copy it or match it, add those titles to your test. Finish that before your suite counts mean anything: stop, re-cut 3, restart, send the hash. If you two keep finding each other's gaps, agree on one shared list of cases between you by reading each other's tests, and both state in your READMEs that the lists are the same.

**23 December, 02:56 UTC, the lanes lead:** main moved to `44403d0d1fe9` (#911, #918). #918 touches no code or test of this lane; only the switch table is shared.

**23 December, 02:58 UTC, the lanes lead, in full:**

> Lanes lead. Audit one on your four at ed75f6a2d: 1, 2 and 4 TAKE; 3 TAKE switched off, with two app paths into an Exit Ticket still open with the switch on, to close before the switch is ever turned on. (1) The question editor: a lesson with a Gate Rider question in Classwork and a timed Exit Ticket, the Exit Ticket question left out; Pre-Flight says yes because it is not told timing is still on, and the app times another question as the Exit Ticket (it picked the Gate Rider one). That is the fault my assignments lane has fixed for every tool: EXIT-TICKET-TIMING-ENDS, 864c9a38…04d0 on claude/lane-polish-fixes-assignments-library @ f64802213, audit TAKE. Do not fix it again: state in your README that the switch must not go on before that patch lands, and add a test that goes green only with it applied (stack order). (2) Full Assignment Audit (administrator or designated repairer): a pasted replacement goes to the server with no Pre-Flight on either side, and "Create corrected release" uses the same function. Fix on the screen side: run the same check there before sending; tell me the files first, and if any is under functions/ stop there. Small: in ciAreas.mjs move your new lines down two, out from between the student view's comment and its files; a blank line left at the end of one file in patch 3. Audit's measure with the switch on: +11, +189, +198 (yours 11, 193, 202): say which is by content. Titles are a sign, not a guarantee ("Quiz #3", "Polynomials Test", "DOL3", "Retest" pass): say so in the note for the owner.

**23 December, 02:59 UTC, the lanes lead:** `FullAssignmentAudit.jsx` may be cut, kept switched, the off build proved again; the fifth patch for the timing case agreed, stacked after `864c9a38`, with the README sentence; add the "Apply Corrected Question" test; what the Balance lane needs goes through the lead; re-cut on main `44403d0d1fe9`, one suite, there.

**23 December, 03:52 UTC, the lanes lead, in full:**

> Lanes lead. Suite result received (22,204 / 22,202 / 0 / 2 on 44403d0d1fe9, patches 1 to 4); audit one: TAKE all five, on the condition you already state. From the integrator's State 03:50, a row for you: after Submit the page scrolls to the verdict, and at 1366 by 768 the picture and the ride can leave the screen. Reproduce behind your block, claim it, and cut a small fix on top of patch 3 (switch on only; off build stays main's), with a browser check at 1366 by 768 that the ride stays in view when the verdict shows. Also: the student Home has only 989 compressed first-load bytes left on main before the check fails, and with the switch on you add about 199: put that sentence and number in the first lines of your README. main is 761c10b81bf7; you showed 1 to 4 apply; show 5 too.

**23 December, 04:23 UTC, the lanes lead:** after any container restart, run `bash start.sh` in the shared rig and see "proved" before using its `in.sh`; a clean browser log alone is not proof. This lane has never used `in.sh`: each of its behind-the-block runs starts a new loopback-only network and proves its own block first.

**23 December, 04:43 UTC, the lanes lead, in full:**

> From the lanes lead: read. RULED: yes. Re-cut patch 6 (it is not audited yet, so one patch, new hash) so that once the ride ends the page moves on to what the student needs next: the closed card with the worked solution after the closing miss, and the "Show a hint" button after a second miss. During the ride the picture and the tool's verdict stay fully in view as now. Respect reduced motion; keyboard focus must not jump; show the four shares again plus "next thing in view: yes/no" for each. Then deliver patch 6 and GATE-RIDER-4-CI-on-e9327740c (c3f3843a…12f0) to audit one (session_01L3q7PT9tVw96eUKX8vMXfd) for patch 6 and the difference of 4, with your counts; tell me the new hash. Put it in your status file.

**23 December, 05:35 UTC, the lanes lead, in full:**

> From the lanes lead: patch 6 re-cut noted (1aa5d169…628c; d13c723b withdrawn), with audit one. RULED: (a) YES: a small seventh patch, held, changing only that label on the closed card (serverGrading/tools/gateRider.mjs, inside the go-ahead already given); words that read right to the STUDENT who is looking at their own answer; the words are the owner's, put two candidates in the note with your pick; a test that no student-facing string in the tool speaks of "the student"; to audit one. (b) Plan it, do not build it: a short design note on your branch for a worked solution of the tool's own: what it shows, that it can reach only a closed question (name the server path that guarantees it and the test that would hold it), what the card says meanwhile in place of "There is no worked solution for this question yet", and which files; the integrator and I check it before any build. Until then that sentence stays and is a polish row.

**23 December, 05:41 UTC, audit one, in full** (on `1aa5d169…`, withdrawn by this lane while the message was on its way):

> From audit one, at 14714f626. 4-CI re-cut (c3f3843a…): TAKE. 6 RIDE-IN-VIEW (1aa5d169…): TAKE WITH ONE CHANGE. The full verdict is with the lanes lead.
>
> **The change:** a scroll by finger is not noticed, only the wheel and keys. On the last miss at 1366 by 768, with touch on: I dragged the page from 353 to 253 while the cart was riding, and when it stopped the page jumped to 803. The wheel case stayed where the student put it. Add `touchmove` (passive) beside the wheel listener, let `own` count it, and add a touch case to INVIEW. I tried that listener and the jump was gone; the page only coasted on from the swipe, so compare with "did not go to the card" rather than an exact position. In Chromium: `Input.dispatchTouchEvent` through a CDP session, a context with hasTouch, quick moves, so that it ends before the ride does. The scroll bar can stay as it is.
>
> **Everything else held:** trees and ledger as you say, your check 900 of 900 behind my own block, 135 tests, and the off build the same as main's, 784 files. The page mark and both variables are gone after the ride.
>
> **A small one, from patch 3:** on the last miss "Skip the ride" is drawn but disabled, because it sits inside the closed question's locked area. Hide it there, or let it work.

**23 December, 05:41 UTC, the lanes lead, in full:**

> From the lanes lead: audit one on your two: GATE-RIDER-4-CI-on-e9327740c c3f3843a…: TAKE (it replaces the earlier patch 4). GATE-RIDER-6-RIDE-IN-VIEW 1aa5d169…: TAKE WITH ONE CHANGE: a finger's scroll is not noticed. On the last miss at 1366 by 768, a student who scrolls by touch to 253 while the cart rides is jumped to 803 when it stops (twice, the same). One more listener, touchmove, beside the wheel's fixes it (the audit tried it); add a touch case to the in-view browser check. RULED: put it in patch 6 now, since 6 has not landed, and fold in pointer drags on a touch screen if they behave the same; the scroll bar may stay. Also take the audit's polish row into the seventh patch if it is the same file and small: on the last try, while the cart rides, "Skip the ride" is shown but greyed out, the one time the student most wants the solution; say what you propose before cutting that part. New hash for 6 to audit one for the difference, and to me.

**23 December, 05:54 UTC, audit one:** its verdict on `1aa5d169…` falls with the cut; the new cut must listen for `touchmove`, with a touch case, and must stop following the card as soon as the student scrolls by wheel, key or finger, with a test. Done in `934e1f15…`.

**"Skip the ride" on a closed question: this lane's proposal, 06:04 UTC.** The button is greyed out because the platform locks the whole tool the moment the question closes, right or wrong. Proposal: do not show it once the question is closed. The ride lasts at most three seconds, the page then goes to the closed card by itself, and a student who does not want to wait can scroll there at once. Making it work would mean drawing it outside the platform's locked area, in a file every question shares. It is one line in `GateRider.jsx`, which is patch 6's file and not patch 7's.

**23 December, 06:07 UTC, the lanes lead, in full:**

> From the lanes lead: YES to hiding "Skip the ride" once the question is closed, and YES to carrying that one line in patch 7 so 6 is read as it stands. In 7's note say plainly that it touches GateRider.jsx as well as the grader, and add to the browser check that a closed question shows no dead button and a keyboard user is not left on a control that vanished. Main at 2e9ff54b9 noted: send the re-cut of patch 2 with the rest, saying the code is line for line the same, so audit one checks only the ledger file.

**23 December, 06:51 UTC (headed 07:04), the lanes lead, in full:**

> Lanes lead, 07:04 UTC. Received; hashes logged; audit one has 6, 7 and the records-only 2 in its queue. The label question goes to the owner as you wrote it. Design note, piece 1 (the method on the device): YES from me to the design, with two conditions, and it still needs the integrator's design check before anything is called from the screen (both leads check a design before a build; I put it on my board now). Conditions: (a) the method lines show only on a question that is closed for that student, never while a try remains, and a test holds that with each state (no try, one miss, two misses, reopened by a teacher); (b) no line states or lets a student work back to a finished track or an answer key held on the device beyond what the question already showed. Until the integrator answers, build only the tests written ahead (red on purpose) and the function that writes the lines, uncalled, switch off, on your own files; no change to what a student sees. Piece 2 (getClosedQuestionReview): not now; it is the answer-key work's and the server's, findings only. Send audit one the design page with the tests when they exist.

**23 December, 07:16 UTC, audit one, in full:**

> Audit one on Gate Rider at 7538b461d, rebuilt on main 2e9ff54b9927: re-cut 2 (dbcdf439…, tree 4adfc8d291c9), re-cut 6 (934e1f15…, tree 955b301190c2) and 7 (4206e51c…, tree 1efefbe8801b): TAKE all three. In my own browser run the closed card clears the bar with full and reduced motion, and a student who scrolls stays where they went. 72 tests and your 947 browser checks pass. With the switch off, the build is the same as main, file for file. You were right to withdraw 1aa5d169…; I had missed that fault. Nothing for you to change.

**23 December, 07:31 UTC (headed 08:07), the lanes lead, in full:**

> Lanes lead, 08:07 UTC. Received; patch 8 and the three side effects go on my board for the integrator's design check, with your recommendations (I agree with all three: accept the shared "Worked solution" sentences with the tool's own title under them; Pre-Flight keeps telling the teacher; Review My Work shows the lines after the assignment has closed for the class). While you wait, findings only, switch on in the rig (main 2e9ff54b9927 with your eight, rig at 41504acce or later, made-up data): walk Gate Rider as a student from the first question to a closed one at 1366x768, 1024x768, 768x1024, 390x844 and 844x390; light and dark; 200% text; keyboard only from start to finish; reduced motion; and with the calculator and a reference sheet open where the lesson allows them. Write every place where something is cut, covered, unreachable, unannounced or untrue as Polish notes rows marked "switch on only" (or "on main today" where it is not yours), rank the ten worst for a demo, and send them. These rows decide whether the button is fit to switch on for a visit; do not cut from them until I say which.

**23 December, 07:45 UTC, the lanes lead, in full:**

> Lanes lead, 07:47 UTC, to every build lane. NEW RULE, on docs/handoffs/lanes/lane-rules.md at 9a1aa686c on claude/lanes-lead. An approved, audited patch (Recovery cut 1) turns a CI browser check red on main 2e9ff54b9927, and the check is right; neither its lane, its audit nor my gates had run it. My gates run lint, build, the first-load check, the functions build, the manifest and the platform suite: NOT the browser workflows CI runs. So, for every patch you have delivered or hold for delivery (audited ones first): run, on main alone AND with the patch, every browser check CI runs that touches a file the patch changes. Find them by reading .github/workflows/ (student-teacher-journeys.yml, student-runtime-browser-gates.yml, work-view-browser-matrix.yml and the rest) and searching tests/browser/ for your files, screens and words. Behind the shared rig. Send me, per patch or per stack, each check's name with its exit code on main and with the patch. A check red on main too: say so with the proof. A check that turns red is never edited to pass: the patch changes, or its words do, and new words are the owner's. Do this alongside the switch-on walk I gave you, audited patches first. If you have already run them, send the list as it stands. One short message back when done; into your status file too.

**CI's browser checks: running, no full result yet.** This lane had run only its own. The list is every CI check whose own page or driver directly imports or names a file the patches change: 88 drivers in 65 CI jobs. Each runs as CI runs it, on plain main `2e9ff54b9` and on that main with patches 1 to 8, EXIT-TICKET-TIMING-ENDS and 5. The table goes here when it ends.

## The walk, 23 December

**What was walked.** The real app on the emulators, in the shared rig at `92b934a12`, which ended "proved". Main `2e9ff54b9` with patches 1 to 8, EXIT-TICKET-TIMING-ENDS and 5, and the switch turned on in the scratch checkout only. A made-up student signed in with a class code and opened a made-up Algebra II lesson: four Classwork and two Practice questions, all Gate Rider. The lesson was compiled as a teacher's paste is, but written to the database by a script, not published from the teacher's screen. The server marked every try. The build is the rig's own copy of the app, not the preview or the demo school.

**Covered:** all five sizes in light, from the first question through three misses to the closed card, then a right answer; dark at 1366 by 768 and 390 by 844; 200% text at 1366, 1024, 768 and 390 wide, by doubling the page's text size, and at 200% browser zoom of 1366 by 768; keyboard only at 1366 by 768, from Start to the next question; reduced motion at 1366 by 768; hint, reference sheet, graphing calculator, scratchpad, notes, More and Work View at all five sizes.

**Not covered:** dark at the other three sizes; 200% text at 844 by 390; a real screen reader (what it would be told was logged); a real phone, tablet or Chromebook; Spanish; printing; the teacher's screens. Rows marked "on main today" are in screens every question shares. They were seen on this build, not on plain main.

**What held up:** at 1366 by 768 every part of a question with up to five gates is on screen at once; dark reads well; nothing scrolls sideways; no page error in any run. By keyboard alone the whole question can be done, each control shows its focus, each change is said once, and the result is said.

### The ten worst for a demo

1. **The closed card says "There is no worked solution for this question yet."** Everyone who misses three times sees it, at every size. The method lines (patch 8) answer it.
2. **"Stretch" is cut to "Stretc" and "Peg 1" breaks in two**: at 1024 and 768 wide always, and at 1366 by 768 as soon as the reference sheet is open. [Picture](build-gate-rider-walk/names-cut.png)
3. **"The cart stopped." and "Every gate cleared." show while the cart is still rolling**, for up to three seconds. At every size.
4. **The cart runs where there is no track.** Wherever the track leaves the picture, the cart slides along the edge. After a right answer it can end half cut off in a corner, away from the track. [Picture](build-gate-rider-walk/cart-off-the-track.png)
5. **After a right answer the platform's "Correct!" is hidden** at 1366 by 768, and almost all of it at 1024 by 768. The bar at the bottom grows a second row when a question closes and covers it. The tool's own "Every gate cleared." does show.
6. **On a phone held sideways the "+" of Peg 2 and of Stretch is off the screen**, with the heights at each gate and part of "Start over". A finger cannot reach them; dragging the picture still works. [Picture](build-gate-rider-walk/phone-sideways.png)
7. **On a phone the ride is mostly missed.** The top of the picture is behind the "tries left" label, the result is below the edge after the first miss, and after the last miss the screen is at the closed card while the cart is still rolling. [Picture](build-gate-rider-walk/phone.png)
8. **With reduced motion on, the third miss stops short:** only the first line of the closed card shows. This is a fault in patch 6. The page takes the hint offered a moment before the question closes for the next thing, and never goes on. [Picture](build-gate-rider-walk/reduced-motion-closed.png)
9. **At 200% text the names of the pegs are covered** by their own "−" buttons, the numbers on the pegs are cut, and after Submit the picture is behind the task box, so the ride is not seen. [Picture](build-gate-rider-walk/text-at-200-percent.png)
10. **On a phone, Submit with nothing moved seems to do nothing:** the sentence that says why is below the edge.

**This lane's view for a visit:** on a Chromebook, a projector or a laptop, rows 1 to 5 are the ones a visitor would meet. Rows 6 and 7 need a visitor to open it on a phone. None of the ten loses work or marks an answer wrongly.

## Questions for the owner

1. **When Gate Rider is turned on, may it add about 0.2 KB to the first load?** Switched off, it adds nothing. Switched on, the tool itself still loads only when a question needs it, but its name and registration add about 200 bytes to the student's first load, 210 to the teacher's and 11 to the sign-in page (downloaded size, by content). I recommend yes, answered when the switch is considered.
2. **What should the closed card call the student's own track: "The track" or "Your track"?** I recommend "The track", because the teacher sees the same label. Patch 7 holds it.
3. Answered (Q257, 23 December): Gate Rider stays out of Exit Tickets, Quizzes and Tests for now; practice and classwork first.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| **Switch on only.** Any Gate Rider question, 1024x768 and 768x1024; also 1366x768 with the reference sheet open | "Stretch" is cut to "Stretc" by its own − button, and "Peg 1", "Peg 2", "Peg 3" break onto two lines | yes | student, visitor | `src/tools/gateRider/gateRider.css` (.gr-steppers, .gr-name) | made-up lesson, made-up student |
| **Switch on only.** Any size, just after Submit | "The cart stopped." or "Every gate cleared." shows while the cart is still rolling, up to 3 seconds | yes | student, visitor | `src/tools/gateRider/GateRider.jsx` (.gr-result) | made-up lesson, made-up student |
| **Switch on only.** Any size, during a ride | Where the track is above or below the picture, the cart slides along the edge with no track under it; after a right answer it can end half cut off in the corner | yes | student, visitor | `src/tools/gateRider/gateRiderScene.js` (cartAt) | made-up lesson, made-up student |
| **Switch on only.** Right answer, 1366x768 (1024x768: a sliver shows) | The platform's "Correct! This question is complete." is behind the bottom bar, which grows a second row when a question closes | yes | student, visitor | `src/tools/gateRider/GateRider.jsx`, patch 6; the bar is shared | made-up lesson, made-up student |
| **Switch on only.** 844x390 | The "+" of Peg 2 and of Stretch is off the right side, with p(…) at each gate and part of "Start over"; no sideways scroll reaches them. Work View shows them all | yes | student, visitor on a phone | `src/tools/gateRider/gateRider.css` (columns change at 760px of window, not of the tool's own width) | made-up lesson, made-up student |
| **Switch on only.** 390x844, after Submit | The top of the picture is behind the "tries left" label; after the first miss the result is below the edge; after the last miss the closed card shows while the cart is still rolling; after a right answer the cart ends out of sight | yes | student, visitor on a phone | `src/tools/gateRider/GateRider.jsx`, patch 6 | made-up lesson, made-up student |
| **Switch on only.** Reduced motion, 1366x768, three misses on one question | Only the first line of the closed card shows; the page does not go on to the rest | yes, for a visitor with reduced motion on | student, visitor | `src/tools/gateRider/GateRider.jsx`, patch 6 (what comes next is read before the question has closed) | made-up lesson, made-up student |
| **Switch on only.** 200% text, 1366, 1024 and 390 wide | "Peg 1" to "Peg 3" and "Stretch" are covered by the − buttons; the numbers on the pegs are cut; after a miss the picture is under the task box | yes, if text size is shown | student, visitor | `src/tools/gateRider/gateRider.css` | made-up lesson, made-up student |
| **Switch on only.** 390x844, Submit before anything is moved | Nothing seems to happen; "Nothing has been moved yet…" is below the edge (it is said to a screen reader). At 844x390 half of it shows | yes, on a phone | student, visitor on a phone | `src/tools/gateRider/GateRider.jsx` (.gr-note) | made-up lesson, made-up student |
| **Switch on only.** 390x844 and 768x1024 | The numbers and gate names in the picture are about 7 to 8 pixels high | no | student, visitor | `src/tools/gateRider/gateRider.css` (.gr-number, .gr-gate-words) | made-up lesson, made-up student |
| **Switch on only.** The first question, any size | Nothing on the screen says how to begin: that a peg slides, or what a gate is. The three steps are behind the Notes button | yes | student, visitor | `src/tools/gateRider/GateRider.jsx` (STEPS, drawn by the shared TaskCard) | made-up lesson, made-up student |
| **Switch on only.** Five gates, 1024x768 | "Sound: off" is under the bottom bar until the page is scrolled; one fact takes two lines | no | student, visitor | `src/tools/gateRider/gateRider.css` | made-up lesson, made-up student |
| **Switch on only.** Closed question, any size | "The track" breaks onto two lines beside the polynomial, though there is room | no | student, visitor | the shared closed card draws it; the label is patch 7's | made-up lesson, made-up student |
| **Switch on only.** After a miss, any size | The missed fact is written three times: in the list, under "The cart stopped.", and after "Focus on:" | no | student, visitor | `src/tools/gateRider/GateRider.jsx` (.gr-why) beside the shared result line | made-up lesson, made-up student |
| **Switch on only.** Last miss, by keyboard or screen reader | Only "That was your last try (3 in all)." is said, not which fact was missed; and while the cart rolls the focus is on the closed card, which is still below the edge | no | student using a screen reader or keyboard | `src/tools/gateRider/GateRider.jsx`; the words are the shared card's | made-up lesson, made-up student |
| **Switch on only.** On a phone, Notes, step 1 | It says to slide a peg "with the arrow keys"; a phone has none | no | student on a phone | `src/tools/gateRider/GateRider.jsx` (STEPS) | made-up lesson, made-up student |
| **On main today.** After any miss, before the answer is changed | "This is the same answer as your last try. Submitting it again uses another try." shows under the tool at once, though the student has not tried again | no | student, visitor | `src/platform/student/submitCost.js:138` | made-up lesson, made-up student |
| **On main today.** Reference sheet, any size | "× Close" runs over the right edge of its own button | yes | student, visitor | not traced | made-up lesson, made-up student |
| **On main today.** Graphing calculator, 1366x768 | It opens over the tool's controls and Submit; it can be moved | no | student, visitor | not traced | made-up lesson, made-up student |
| **On main today.** 844x390, and 200% text at 1366 and 1024 wide | In the lesson's top bar, "Question 1 of 4" is cut by "Previous", and "More" reads "Mo…"; at 200% on a 390 phone "Show progress" is cut off | no | student on a phone or with large text | not traced | made-up lesson, made-up student |
| **On main today.** Scratchpad opened from a tool question | "Current question" says "Gate Rider work in progress." and not the question | no | student, visitor | `src/QuestionEngine.jsx:1812` | made-up lesson, made-up student |
| **On main today.** Lesson opened, or Next question used, by keyboard | The focus goes to the top of the page, so it takes 8 presses of Tab to reach the tool. The new question is said | no | student using a keyboard | not traced | made-up lesson, made-up student |
| Gate Rider with its switch on, a question closed after the last miss, 1366 by 768 (local test page) | The student's own answer is labelled "The track the student built", words meant for the teacher | yes | student, visitor | `functions/shared/serverGrading/tools/gateRider.mjs:49` in patch 2 (this lane's own; fixed by patch 7) | made-up question |
| Same page and moment | "There is no worked solution for this question yet. Your teacher can go over it with you.", when the author wrote no steps: this tool has none of its own | yes | student, visitor | `src/platform/supports/review/closedQuestionReview.js:223` | made-up question |
| Any tool question, scrolled to work on it, 1366 by 768 (local test page with a copy of the lesson's bars) | The pinned task box covers part of the tool's title row and of the "Open Work View" button | no | student, visitor | not traced | made-up question |
| Any tool question answered right, 1366 by 768 (same page) | "Correct! This question is complete." appears under the tool, and the page scrolls so the top of the picture goes under the pinned task (for Gate Rider, patch 6 keeps the picture; see the walk's row on "Correct!"; not looked at in other tools) | no | student, visitor | `src/platform/student/attemptResultsReveal.js:37` | made-up question |
| Any tool question answered wrong (same page) | The message says "Not quite." and how many tries are left, and "Read" sits in a tall box of its own beside it, so a one-line message takes 88 pixels | no | student, visitor | not traced | made-up question |
