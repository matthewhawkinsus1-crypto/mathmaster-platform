# Lane: the answer checker's findings

- **Branch:** `claude/lane-checker-findings-build`, from main `3c11bfcef`.
- **Task:** the 25 rows in `docs/plans/content-fixes-checker-findings.md` (branch `claude/lane-content-fixes`). Rows 7, 26 and 43 belong to others.
- **Reports to:** the lanes lead.
- **Cut so far:** nothing delivered. Group A (A1 to A3) and group B (B1 to B5) are drafts in `slice-patches/wip/`, waiting for the go-ahead and the owner's yes. Nothing may apply them.

## Polish notes

Newest first. Raised only, unless the row is in this lane's own files.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
|---|---|---|---|---|---|
| Teacher, "View as Student" on a phone (seen in the harness at 390 by 844, classic and new view, light and dark: Assignments, a lesson's menu, "View as Student", any question) | The blue "Teacher review" button lies over Submit, all of it (five points across it, all under the other button), so a tap on Submit opens the teacher panel instead. At 820 and 1366 wide it is clear | yes | teacher | `src/components/teacher/TeacherQuestionReviewPanel.jsx:844`; held by polish fixes, `20-TEACHER-REVIEW-CLEARS-SUBMIT` (Q441); the same on main alone, so from no patch of this lane | the harness's made-up teacher and lesson |
| Student, a lesson question after the page is reloaded or opened by its address (seen on main in the sealed rig, `Algebra1_DOL5_Review`, Practice Q26, twice at 1366 and once at 390 wide) | About a second after a complete answer is typed, Submit goes grey and stays grey for at least 5 seconds, with "Draft saved." and nothing to say why. By the question menu it stays on. Whether typing again brings it back was not tried | yes | student | not looked for | Sam Example, Period 1 |
| Lesson question `m3t2l5-cw-15` and its Honors twin, "Get to Know the Region". Read from the lesson file, not seen on a screen | "Rewrite each system with y alone", though some of the printed inequalities, such as 10 − 3x > y, already have y alone | no | student, teacher | `teacher-import-jsons`, T2 L5 Systems of Linear Inequalities | none |
| My Math Path, grade 8 mean absolute deviation (`mm_gen_8_8_11B_table-deviation`, `context-mad`, `mad-symmetric`), grade 7 `mm_gen_7_7_3A_mixed-operation`, grade 6 `mm_gen_6_6_2C_greatest-rational`. Read from the bank, not seen on a screen | Where the screen shows the stored answer, it is a fraction not worked out, such as 30/3 for 10 | yes, if the answer is shown | student, teacher | `functions/seeds/pathQuestionBank`, the grade 6, 7 and 8 files | none |

## A4, held (23 December, 10:04 UTC)

The rule enforced: equivalent radical forms are graded alike. A held draft on A1. It waits for the integrator's word on `simplestRadicalFormEquivalence.mjs` by name and for the owner's yes.

| What ran | Result |
|---|---|
| Right today and wrong with it, 34,740 answers in 1,783 boxes, screen and server | 0; screen and server never differ |
| Wrong today and right with it, each worked again by a separate evaluator | 63; all have the key's value |
| 200,000 random answers, each in both spellings | the two spellings never differ |
| New test file, 5 tests; mutations | pass; 6 of 6 caught |
| The tests that name this reader, the ledger or the writing rules | 1,757 pass, 0 fail |
| Lint, build, first-load check, switch ledger | exit 0 each |
| First load by content | 0 bytes, no first-load file changed |

**Not run on A4:** the full suite, the emulator suites and CI's browser checks. They follow group B's.

## Rulings received

- **2026-12-22, the lanes lead's brief.** Triage first; design only until the integrator's written go-ahead for each file by name; then wait before cutting. `functions/lib/mathPath.js` is closed for now. So are `fieldUnits.mjs`, `fieldUnitReading.mjs`, `formSpecificFieldGrading.mjs`, `teacherPathRuntime.js`, the Live Challenge draw files, the Path bank seeds and the regression tolerance files.

- **2026-12-22, 21:43 UTC, the lanes lead.** "Cut nothing until I bring the go-ahead and the owner's yes. While you wait, in scratch only: (1) prepare group A as TWO stacked patches so the integrator can take the smaller first: A1 = rows 9, 33, 13 (files 1 and 6, 0 bytes); A2 = rows 11, 29 with the helper move (files 2 to 5); each with its own sweep table, tests and mutations; (2) for group B, write the owner's page [...] and the proof that Solver Race's unsolved steps are untouched; (3) keep group C as a list only." The lead has put the six files, the collision with the new-courses lane and the owner's questions on its board.

- **2026-12-22, 21:45 UTC, the owner's standing instruction, relayed.** Note anything that lacks commercial polish, in looks or function, under `## Polish notes`, one row each, in the shape above. Do not stop to fix it. Made-up data only. A security weakness goes to the lead by message, never in a row.
- **2026-12-22, 22:13 UTC, the lanes lead.** Push both draft patches under `slice-patches/wip/`, marked as drafts; they are not offered until the go-ahead by file and the owner's yes are both given. While waiting: the heavy runs on A1, one at a time, and the server functions it reaches; find where group B's 69 bytes come from and whether a form at 0 exists; polish rows.

- **2026-12-23, 01:10 UTC, the integrator (its page, State 01:10 UTC).** "Checker group A: yes to `answerEquivalence.mjs` and `algebraicForm.mjs`. Know that my tool-sample lane works in the same typed-answer comparison [...] Checker A lands first because it is drafted; my lane re-cuts on it."
- **2026-12-23, 02:05 UTC, the lanes lead, for information.** The owner's Q260 is yes: an answer that is a fraction plus or minus something is read in the normal order of operations. The integrator's side holds that change. Say if any draft or later group touches it, and do not build a second form.
- **2026-12-23, 01:15 UTC, the lanes lead.** Row 29 goes to the owner as its own question. Deliver A2 with row 29 and with row 11 alone, so that either can be taken. The review list may lose only the answers A2 truly fixes; the audit will check the 39 and the 19. Then: "you are right, and right to hold: the go-ahead names two files only." It is asking the integrator for the other names and the owner for rows 9, 11, 13, 29 and 33. Keep the patches as drafts; the audit can read drafts meanwhile.
- **2026-12-23, 01:11 UTC, the lanes lead.** Cut A1 and A2 as delivered patches on main `5f52032a5c5c`, with sha256, trees, ledger, A2's full suite count, the emulator suites that reach those functions and the first load by content; it goes to audit one. Say whether A1 or A2 meets or contradicts Q247 or Q248. Group B still waits for the owner.

- **2026-12-23, 02:14 UTC, the lanes lead.** Stop the suites, build the audit's changes on top of the recut, run the full suites once on the result and send those hashes. The older three hashes are dropped.

- **2026-12-23, 04:07 UTC, the lanes lead.** Group A's suites received; audit one's verdict is TAKE on all three; they wait for the integrator's files and the owner's rows. Build group B as held drafts on the newest main, one small patch per finding, right answers marked wrong first, with the same checks. Do not touch how a fraction plus or minus something is read (Q260, Q261) or function notation in a key (Q271).
- **2026-12-23, 04:12 UTC, the lanes lead.** The file list is agreed. "Agreed that 'none right to wrong' cannot hold for B2 to B5: for those, list every right-to-wrong answer, show each is unfinished work and that no key is refused, and write the one sentence the owner would say yes to for each." State the moved expectation in B2's note and tell the solver lane. Deliveries to audit one after A.

- **2026-12-23, 07:46 UTC, the lanes lead, to every build lane. A new rule** (`docs/handoffs/lanes/lane-rules.md` on `claude/lanes-lead`): a patch is not delivered until every CI browser check that touches a file it changes, or types an answer into a box it affects, has run on main alone and with the patch, behind the shared rig. Each check is named with its exit code on both. A check red on main too is said to be so, with the proof. A check that turns red is never edited to pass.

- **2026-12-23, 08:15 UTC, the lanes lead.** None of B1 to B6 is a TAKE yet, only because the list of CI's browser checks is not in. Main's own CI run on `2e9ff54b9` (51261092933, green) may stand for main alone. Give each of B1 to B6 its own first-load bytes and bring each to 0 by itself where possible. Say the audit's four small things plainly in the owner's rows. Look at the new hold sentence in the real app, from the first try, before it is offered.

- **2026-12-23, 09:52 UTC, the lanes lead.** Prepare a held patch on A1 with the note naming only the rule, "equivalent radical forms are graded alike". It does not land without the integrator's word for that file and the owner's yes. It goes ahead of group B's CI list.

- **2026-12-23, 10:17 UTC, the lanes lead, to every lane.** Main moved to `c9734b4b6bbe`. Do not stop a running check. Then apply every patch on it, alone and in stack; report which apply unchanged and which need a re-cut, and whether a merge does what one of these does or changes the sweep's counts. Results on `2e9ff54b9927` are evidence for that base only. Ready needs, on the new main: the apply, `tests/platform`, `tests/tools`, CI's plain checks (`audit:answer-acceptance` above all) and CI's browser jobs. Main alone may cite CI's run on `c9734b4b6bbe` only once the lead reports it green.

- **2026-12-23, 11:36 UTC, the lanes lead, to every lane.** Main moved to `5e709c6d28ac` (#940). Do not restart a run in progress on `c9734b4b6bbe`: finish it and label every result with that base. Then apply every patch on `5e709c6d28ac`, record the final tree, and run there `tests/tools`, CI's plain checks, `tests/platform/switchLedger.test.mjs` and anything `functionOperationsMath.mjs` touches. Re-cut only what no longer applies. Main's own CI runs on both commits had not finished: cite neither as green.

- **2026-12-23, 12:55 UTC, the lanes lead, to every lane.** CI's own run on `c9734b4b6bbe` (51305968648) is green: 101 jobs passed, 0 failed, 3 nightly ones skipped. It may be cited for main alone on that commit; I read the run's result on GitHub too. Main moved to `480698680928` (#943, #902), which changes server functions and the Firestore rules. Do not restart a run in progress. On the new main: apply, record the tree, run `tests/tools`, CI's plain checks, `ledger:switches` on the whole stack and the platform tests near the patches. A lane whose patches touch `functions/` also runs the rules suite, the emulator suites that read a changed file and the nearest emulator-backed browser jobs. `5e709c6d28ac` will never have a CI result. The run on `480698680928` (51336252151) is queued: do not cite it.

- **2026-12-23, 13:01 UTC, the lanes lead.** Do not wait to be asked. Prepare the records-only join for the two likely shapes: (a) A1 to B6 as one pull request, (b) B1 to B6 as one on top of a landed group A. Ledger records only; exit 1 without, 0 with. Send both to audit one and write the three landing routes here. "The integrator chooses the shape; we give it every route ready."

- **2026-12-23, 13:16 UTC, the lanes lead, to every lane.** Main moved to `474dd9eef5ed` (#942, the new student view's first group). Take the hash from `git ls-remote`, not from a message. Do not restart a run in progress; label it by its base. On the new main: apply, record the tree, run `tests/tools`, CI's plain checks, `ledger:switches` on the whole stack, the first-load check by content and the platform tests near the patches. The only green main to cite is still `c9734b4b6bbe` (run 51305968648).

- **2026-12-23, 14:12 UTC, the lanes lead, to every lane and audit.** The shared rig drew in Inter; CI draws in DejaVu Sans, which is wider. Take the rig at `933dde7ac` or later. A layout result made in Inter is **not counted**, neither pass nor fail: text size, clipping, wrapping, overlap, position, contrast, target size, focus, keyboard sweeps, forced colours, rush and Live Challenge screens. Run those again in CI's fonts first, on the tree they last ran on. A check that reads only behaviour or data keeps its result, labelled "drawn in Inter". Mark every picture taken so far as drawn in Inter, and retake the ones meant for the owner when next touched.

- **2026-12-23, 14:36 UTC, the lanes lead, to every lane and audit.** With `ciFonts.conf` these containers draw what CI draws; the runner lane compared them with CI's own pictures. Layout results from the rig at `933dde7ac` or later stand as "in CI's fonts". Use `d0076d4e5` for anything started from now. A correction: some text is narrower on CI than in Inter, so an Inter result says little either way. Anything changed or held because of a layout red in Inter must be run again first. "page.goto: Timeout 8000ms exceeded" on a driver's first page is a chance red: run it again alone and report both. CI on `480698680928` is green (run 51336252151); I read that on GitHub too. `474dd9eef5ed` will never have a CI result.
  - **For this lane:** nothing was changed or held because of a layout red in Inter; there was none. No patch changes any text style. The layout run in progress stays on `933dde7ac`; the other 40 jobs, and the nine on `480698680928`, start on `d0076d4e5`.

- **2026-12-23, 14:58 UTC, the lanes lead, to every lane and audit.** A second font fault: where a tree gets `node_modules` through a symlink, the teacher harness's dev server refuses the math fonts (403) and every formula is drawn in a stand-in. A layout result that depends on a formula's size, made that way, is not counted. The cure is a real copy.
  - **For this lane: no result waits.** My checkouts do use a symlink, but the rig binds the packages into each job, so the dev server sees a real folder. Checked inside the two jobs running at 15:00 UTC: both dev servers (5188 and 5199) give `KaTeX_Main-Regular.woff2` as a font, 26,272 bytes. B2's hold sentence was looked at on built pages that hold the font files, and its phone picture shows the formula in the math font.

- **2026-12-23, 15:20 UTC, the lanes lead, to every lane and audit.** Main moved to `dc8f618d28a3` (#936 Live Challenge on a shared device, #946 function notation, literal formulas and capital letters in answers). Say whether each patch still applies, with its tree and the ledger. A browser list under a quarter done moves to the new main. Say at once if a patch clashes; do not hand-resolve by taking a whole file. The rig at `0464cf0ad` refuses to run without the math font. Two jobs at most and one rig at a time on a machine. A first-page timeout under load is not a verdict; one alone after a "[rig] warmed" line is a real red.

- **2026-12-23, 15:23 UTC, the lanes lead.** The plan is right. For a hand-resolved merge: start from main's file and lay the diff on top. The audit runs both sides' checks: #946's own tests must pass unedited on the stack. The README says, per patch, which of #946's wrapped functions the hunk sits inside or beside, with one test per such function that a capital-letter or function-notation answer still gets #946's verdict. The whole platform suite on the top of the stack before any hash is called ready.
- **2026-12-23, 16:40 UTC, the lanes lead, to every lane and audit.** Main moved at 16:32 UTC to `c31cb695c453` (#948 a reopened Warm-Up, #941 content fixes 1). A browser list already running finishes on its base and is not restarted. Check now, and say only what changed: (1) does every patch still apply, same sha256, what tree, ledger on its parent and on the whole stack; (2) does a patch touch the server files, the Path bank or its release identity, a lesson file or `fakeServer.js`; (3) after the running list ends, run again on the newest main only the jobs that load a built file that differs. Mains with finished green CI: `c9734b4b6bbe`, `480698680928`, `0d0883f236ff`. The run on `dc8f618d28a3` was not finished at 16:15. Two chance reds to know: `newStudentViewSecureTest.mjs`, "a course Test at 1366: trying every way out is as many integrity events as today", is red on main alone two times in three, so run it again on main alone and report both; and the first-page timeout in `afterLastMiss.mjs` and `unansweredChoiceGates.mjs` under load is not a verdict, so run it alone on a warmed rig.
- **2026-12-23, 16:43 UTC, the lanes lead, to every lane and audit.** Which browser jobs need the newest main after a running list ends. Between `dc8f618d28a3` and `c31cb695c453` one built file differs, `assets/PathCoverageAudit.js` (Administration, "Path coverage"), and it is not in the first load; found by the goal lane and the row 167 lane, all 740 files compared. Run again only: (a) jobs that open Path coverage; (b) jobs that drive the demo school or the teacher-workflow harness through a submit or a mark, since `fakeServer.js` runs the changed marking code; (c) jobs that read a lesson file, a draft or the Path bank that changed. Name the jobs and why. Everything else stands on `dc8f618d28a3`.
- **2026-12-23, 16:45 UTC, the lanes lead.** "Yes: stop the list (no job has finished) and run all 70 once on c31cb695c453, after your answer sweep and the whole suite there, two jobs at most. The rule exists to save work, not to spend it; where nearly every job would run twice and nothing is finished, moving is right. Write the reason in your status file. Once it has started there it stays there, whatever main does."
- **2026-12-23, 16:49 UTC, the lanes lead.** "Choice 1, with conditions, because choice 2 changes a grading file that is the integrator's by name and A2 must not grow to get its own test green." (a) A2's product code unchanged. (b) The expression example comes from a real shipped box A2 still repairs, shown red without A2. (c) `a2r2-cw-8` is pinned as it is on main, in a test whose name says it is a known gap and not a wanted result; when the radical reader learns the comma the test is turned round, not deleted. "This narrows what A2 claims; it does not loosen a check on main: say so, with old and new line, in the README." (d) A2's words for the owner gain the limit, in plain words a teacher would understand. (e) Row 11's count is taken again on this main and stated. New sha256 to audit one. Teaching the radical reader the comma changes `simplestRadicalFormEquivalence.mjs`, and is the integrator's and the owner's to order.
- **2026-12-23, 16:54 UTC, the lanes lead, to every lane and audit.** (1) The shared rig had a fault that can cause false reds: two jobs at once shared the harnesses' build caches. It is cured in `5b720c821` on `claude/lane-safari-firefox-walk`. Take the new rig for the next run and do not stop a running list. A pass stands. A red made two at a time on an older rig is run again on the new one before it is believed, and the lead is told what it was. Never run two checkouts at once on one shared `node_modules`. (2) Two additions to which jobs need the newest main: jobs that run the real server functions (`live-challenge-option-b`, `pass3-test-cycle-lifecycle`, `pass3-live-challenge-shell` and the like), and accessibility jobs whose drivers import `accessibilityTeacherScreens.mjs`, which opens Administration's "Path content coverage". (3) A finished job keeps its result on its tree. A job not yet started that needs the newest main runs once, there. A list may rest on two trees, each job labelled with its own. No job runs twice only to keep a list on one tree.
- **2026-12-23, 17:18 UTC, the lanes lead, to every lane and audit.** Main moved at 17:09 UTC to `6cfea1a5890e` (#952, delete sees moved students): `functions/authoringFunctions.js`, its ledger record and note, and three platform tests. Nothing moves; a running or started browser list stays. Check that the patches apply and write it here; tell the lead only if a patch touches `authoringFunctions.js` or its record, or one of the three tests is red on the stack. Only jobs that delete or archive a lesson through the real server functions or the demo school's test server need this main. Mains with finished green CI: `c9734b4b6bbe`, `480698680928`, `0d0883f236ff` and now `dc8f618d28a3` (run 51364901775: 101 success, 0 failed, 3 skipped). `c31cb695c453` will never have one; its run was cancelled. The run on `6cfea1a5890e`, 51390600156, has only started. Every lane compares its list with CI's: the browser list with no filter, and the node side too, since `full-platform-suite.yml` runs more emulator suites than six. "Nothing is ready on a short list." First-load bytes are always given with the main they were measured on.
- **2026-12-23, 18:17 UTC, the lanes lead, to every lane and audit.** Main moved at 18:02 UTC to `716113f5d045` (#949, odd root powers in step algebra): `stepAlgebraEquivalence.mjs`, `algebraRelationFoundation.mjs`, their records and a new test. Nothing moves; a started browser list stays. Check that the patches apply and write it here. Tell the lead only if a patch touches one of the two files or their records, or the new test is red on the stack. The first lane to build both mains with name and time held still tells the lead which built files differ. Jobs that need this main: those that mark a step-algebra or radical answer. Green CI: `c9734b4b6bbe`, `480698680928`, `0d0883f236ff`, `dc8f618d28a3`. The run on `6cfea1a5890e` had 93 success, 0 failed, 7 running at 18:16. `c31cb695c453` has none. The new main's run, 51401644596, is pending.
- **2026-12-23, 18:21 UTC, the lanes lead.** Eight lanes agree: between `6cfea1a5890e` and `716113f5d045` two built files differ, `stepAlgebraEquationVerdict.js` and `editorPreflightWorker.js`, and nothing in the first load. Which jobs need `716113f5d045`: (1) a job not yet started runs once there. (2) A finished browser job keeps its result on its tree unless it marks a step-algebra or radical step; opens the step solver, multi-relation algebra, the systems workspace, the Representation Bridge, the worked-example player or step algebra's checkpoint words; or runs the question editor's check or Pre-Flight. That one runs again once there. (3) A finished job that only opens a question screen stands; this is the lead's judgement and not something the build proves, and the integrator may ask for more. (4) A finished emulator or platform run on an older main stands for now with its main named, and "the top tree of your landing order still owes one run on the newest main before READY". Every result is labelled with its main and tree.
- **2026-12-23, 18:23 UTC, the lanes lead, adding to rule 2 of 18:21.** These finished jobs open the step solver, the systems workspace, the Representation Bridge or Pre-Flight, so they run again once on `716113f5d045`: the accessibility jobs (ratchet, contrast-and-targets, contrast-dark, keyboard-and-names, large-text/1 to /3, teacher-large-text/1 and /2, forced colours); the Lab's jobs; Work View stage 4 and the Work View matrix; `workViewOpenerCover.mjs`; `student-runtime` (`toolFocusAndUndo.mjs`); `student-teaching`. "A job you cannot place: run it again, do not guess." Earlier results stay in the file as evidence for their own mains. This lane kept no finished job, so nothing changes here.
- **2026-12-23, 18:23 UTC, the lanes lead, one more job under rule 2.** `pass3-secure-screens`: its driver `secureExamNavigation.mjs` makes moves in Step Algebra inside a secure Test, so a finished one runs again once on `716113f5d045`. "Do not decide by the job's name or by one word in the driver; search the driver and the pages it opens, ignoring case, for step algebra, radical, systems workspace, Representation Bridge, worked example and Pre-Flight." This lane's `pass3-secure-screens` had not started, and runs there once with the rest.
- **2026-12-23, 18:24 UTC, the lanes lead: rule 2 is turned round.** Every finished browser job runs again once on `716113f5d045`, last in the queue, unless the lane's page shows a search of its driver, its helpers and the pages it opens, ignoring case, that finds none of: step algebra, radical, systems workspace, Representation Bridge, worked example, Pre-Flight, `equationWorkspacePlanner`, `stepAlgebraDriver`. A job that stands is listed with that search. The case that led to it: `pass3-live-challenge-shell` solves a Solver Race in Step Algebra's real workspace through the helper `equationWorkspacePlanner.mjs`. This lane leaves no job standing on an older main, so it needs no such search: all 70 run on `716113f5d045`.
- **2026-12-23, 19:17 UTC, the lanes lead, for every lane and every later move of main.** Main moved at 19:13 UTC to `7ce89961f5ce` (#951, step credit is for progress toward the answer). (1) Stop nothing: a run that is going is fixed on its main and ends there, each result labelled with main and tree. (2) In a pause, say whether each patch applies with the same sha256, whether it touches a file the new main changed or its record, and the ledger result. A patch that does not apply, or shares a file, is re-cut from main's file, reported at once, and goes to the audit again. (3) After the list ends, on the newest main then, run again only: (a) the browser jobs that a build comparison names, by the search in the 18:24 rule; (b) the jobs whose test server or real server functions mark a step; (c) the top tree's platform suite and emulator suites, once. (4) The runner lane builds `716113f5d045` against `7ce89961f5ce`; others need not. Finished green CI is on five mains, the newest `6cfea1a5890e` (run 51390600156: 101 success, 0 failed, 3 skipped).
- **2026-12-23, 19:20 UTC, the lanes lead.** The runner lane's build comparison, `716113f5d045` against `7ce89961f5ce`: 34 built files differ by hash and three in what they do, `StepByStepAlgebraCore`, `MultiRelationAlgebraCore` and `QuestionEngine` (the linear-intercepts screen). The other 31 differ only in the short names the build gives to imports. First load of main itself, by content: sign-in 0, student home +8, teacher home +8 bytes. After the list ends, run again once on the newest main then: (a) every browser job that opens the step solver, multi-relation algebra or linear intercepts, or reaches them through `equationWorkspacePlanner` or `stepAlgebraDriver`, by the 18:24 search with linear intercepts added and Pre-Flight, the systems workspace and the Representation Bridge taken out unless they open one of the three; (b) every job that marks a step through a test server or the real functions; (c) the top tree's platform and emulator suites, once. A job that only opens other question screens stands, by the lead's judgement.
- **2026-12-23, 19:22 UTC, the lanes lead, a saving for every lane.** A job that has not started and falls under (a) or (b) of the 19:20 ruling may run once, on `7ce89961f5ce`, in place of running on `716113f5d045` and again afterwards. Such jobs go to the end of the queue and run on the newest main at that time. Every other job finishes on the main the list is fixed on. Nothing running is stopped. Each result is labelled with main and tree, and the page says which jobs were moved.
- **2026-12-23, 19:43 UTC, the lanes lead, to every lane.** Main moved at 19:27 UTC to `5083a3cd6aac` (#901, a teacher sees their own classes): `classModel.mjs`, `App.jsx`, `TeacherHome.jsx`, many files of the teacher workspace, two new ones, their records and tests. (1) Stop nothing. (2) Say whether each patch applies with the same sha256, whether it shares a file or record, and the ledger result; a clash is cut again from main's file and audited again. The class lists in `TeacherWorkspace`, Home and the class pickers are the integrator's. (3) "THE PASS NOW RUNNING IS THE LAST FULL PASS of your browser list." For this move and every later one, after the list ends, run on the newest main then only: (a) the browser jobs the move truly reaches, decided by reading the driver; (b) jobs whose servers run changed code; (c) the top tree's platform and emulator suites, once. Jobs not started that fall under (a) or (b) run once, at the end, on the newest main. "CI's own run on the pull request is the final word before a merge." (4) The runner lane makes the one build comparison. **Here:** no clash and no shared file, and this lane's last full pass is already the one on `5083a3cd6aac`.
- **2026-12-23, 19:44 UTC, the lanes lead.** The runner lane's build comparison for #901, `7ce89961f5ce` against `5083a3cd6aac`: 14 built files differ, all in content, all teacher screens, the app shell or the class model; no question tool and no marking file. First load of main itself, by content: sign-in +24 bytes, student home +653, teacher home +970, so first-load bytes are always given with the main they were built on. #901 reaches every job on the teacher test school, the teacher journeys, the accessibility jobs on teacher screens, the new-teacher view, and any job that opens Pre-Flight or the student profile drawer. CI has one new command, `colleagueClassJourneys.mjs`. `7ce89961f5ce` will have no CI result. "Do NOT pause ci.mjs (kill -STOP) to hold or re-order a queue; the system ends a paused runner and the jobs in hand lose their result. Stop it and run the same line again: what passed is kept."

- **2026-12-24, 00:55 UTC, the lanes lead, to every lane.** Main moved three times, to `498674247c56`, tree `74a92766b67d` (#964, #925, #926); 245 files differ from `5083a3cd6aac`. Its own CI run, 51477178190, had not finished; `5083a3cd6aac` is still the newest main seen green. "Nothing is released." CI has new browser checks on it: the job `student-teacher-journeys/teacher-new-view`, and in existing jobs `supportReportPrintJourneys`, `createAndAssignWordsJourneys`, `classroomStepsJourneys`, `fullStudentRecordJourneys` and `calculatorKeypadJourneys`. (1) Now, minutes only: try every patch there and write the sha256, tree and ledger; a patch already on main through these is dropped; one that no longer applies is cut again once and audited again as a second form. (2) A list, suite or emulator run under way "stays on the main it runs on and is not stopped." (3) Anything not yet started runs once on `498674247c56`: the platform suite, tools and plain checks, the 38 emulator suites, first-load bytes, and only the browser jobs that hold the patch's own checks, whose drivers open a screen the patch changes, or that are among the six new ones and open such a screen. "CI on the pull request is the last word for the rest; write the risk on your page in one line." (4) "No READY from me on a tree whose suite did not run on the exact cut." Send only: what no longer applies, what is now on main, and any red.
  - *This lane:* (1) is done, in the 01:05 entry: nothing clashes, and none of these patches is on main. The browser list was under way and stays.

- **2026-12-24, 01:16 UTC, the lanes lead, to every lane: a rule from audit three's finding.** #926 put a new teacher view on main with screens and a stylesheet of its own, so a patch that changes a classic teacher screen may be missing, hidden or look different there. "For every patch that changes anything a TEACHER sees: write on your page, in the patch's row, which view you checked: classic, new, or both, and what a teacher sees in each. If you checked only one, say so, and check the other on 498674247c56 before you call the patch ready." In a browser, with non-local requests blocked and logged. No file of the new view is edited here; findings go to the lead. "Student-only patches: nothing to do. Send me only differences between the two views."
  - *This lane:* no patch edits a teacher screen or a style, but a teacher meets the changed marking when trying a question. The rows are in `slice-patches/wip/README.md`, "What a teacher sees, by view". **Neither view is checked in a browser yet.** Owed on `498674247c56` when the browser list ends, one rig at a time.

- **2026-12-24, 01:20 UTC, the lanes lead, to every lane: four working rules, and the answers of Q356.** The rules, "adopted by the owner on 24 December 2026": "(1) Every question for the owner comes to ME by message. Never ask it in your own chat. Keep working on something else meanwhile. [...] (2) I sweep every lane each hour for one stopped on a question or a permission prompt. Before you send me a question, check the decisions page. (3) Where your own permission check refuses an action: STOP, do not try another way, and tell me exactly what was refused. (4) Only where the owner's own answer in YOUR chat can clear something: make that one question the LAST message in your chat", standing by itself, four short lines at most, ending in a plain yes or no, nothing posted after it until the answer, and tell the lead so. "Unchanged: every merge, pull request, release, rules deploy and switch needs the owner's own yes by number." Q356's twelve items are named by lane. "Anything of yours it does NOT name is still not approved."
  - *This lane:* not named in Q356. `owner-decisions.md` on `claude/district-platform-phase2`, searched at `3ae908d2b`, shows no answer for rows 9, 11, 13, 33, 29, A4 or B1 to B6. All still wait for the owner's yes.

- **2026-12-24, 02:38 UTC, the lanes lead, to every lane.** Main `498674247c56` is green: CI run 51477178190, first attempt, 102 success, 0 failed, 3 skipped. Main moved to `60a4f37aa616`, tree `65da90c03a85` (#966, deletion leftovers; #965, the calculator closes on Escape), 54 files; its CI run, 51492563184, had not finished. Try the patches there; "tell me ONLY if one no longer applies, changes hash, or is now on main." Results on `498674247c56` count, unless a patch touches a file this move changed or a screen that draws `CalculatorPanel.jsx`, the sign-in screens or the administrator's deletion words; then, after the present run, only the lane's own tests and the jobs that open that screen run again.

- **2026-12-24, 02:50 UTC, the lanes lead, to every lane.** A re-cut in another lane joined a ledger record and left its entries out of key order: `ledger:switches` exited 0 and `tests/platform/switchLedger.test.mjs` was red, hours later. "For every second form you cut on 498674247c56 or 60a4f37aa616 (any patch whose ledger record you joined by hand or by script), run tests/platform/switchLedger.test.mjs on the tree after that patch, now, before any long run. If it is green, send me nothing."
- **2026-12-24, 05:06 UTC, the lanes lead, to every lane.** "1. Do not put the word "asvab" in the name of a checkout's folder: one of main's tests (ccmrV21ProductionReleaseContent.test.mjs) reads each file's whole path and goes red on it. It is not a fault in any patch. 2. main is still 60a4f37aa6169f4d318b66ae6d9a402c39324525 (green). The preview branch claude/preview-new-student-view moved to c8b6caff9e92; lanes cut on it, try your patches there and tell me what changed. 3. The decisions page is read through Q429 (c06c552eb). None of our open questions is answered there yet. Keep working on what does not wait." (This lane is cut on main, not on the preview branch.)
- **2026-12-24, 05:38 UTC, the lanes lead.** "Thank you; logged, and your two needs stand on my board (the five files by name for the integrator; O34 for the owner, with the three new pictures). Do not sit idle. Take the phone fault you found: on a phone (390 wide), "View as Student" has "Teacher review" lying over Submit (TeacherQuestionReviewPanel.jsx:844), both teacher views. First read docs/handoffs/lanes/polish-walk/ on claude/lane-polish-walk (rows 577 and 578, gather of 04:55) to see whether a lane on the integrator's side already holds a fix; if one does, stop and tell me. If not: a draft patch of its own on main 60a4f37aa616, smallest change that leaves Submit and "Teacher review" both whole and pressable at 320, 390 and 1366 wide, light and dark, classic and new view, without editing any new-view file (if the cure needs one, stop and name the file for the integrator). Its own browser check, proved red without the fix; ledger 0 and tests/platform/switchLedger.test.mjs; first-load bytes; before-and-after pictures. Then to audit one. It changes what a teacher sees, so it is a question for the owner before it can land; write the one-line question for me."
- **2026-12-24, 05:56 UTC, the lanes lead, to every lane.** Main is `df50a21a8c9c` after nine merges (#958, #959, #963, #945, #967, #969, #956, #957, #968); 539 files differ from `60a4f37aa616`; its CI (run 51521541943) "has only started; it is NOT known green". "1. Try every patch you hold on df50a21a8c9c at once [...] 2. A run that is under way on 60a4f37aa616 or 498674247c56 stays and counts for what it is (both were green). A run not yet started runs once, on df50a21a8c9c. Do not start a second full pass of something already clean; rerun only your own tests and the browser jobs for screens the nine merges touched. CI on the pull request is the last word. 3. A patch that no longer applies is cut again and goes back to its audit as a new cut, with the ledger-order test. 4. #959 is in: the forms cut "after #959" are now the forms to use. #967 is in: forms cut "after #967" likewise. Say which of your files those are. 5. Audits: confirm trees on df50a21a8c9c for what you have taken, cheapest first. Unchanged: push only to your own branch; no pull request, no merge; questions for the owner come to me by message; a refused permission stops you and you tell me."
- **2026-12-24, 06:07 UTC, the lanes lead.** "On the "Teacher review" button over Submit: the owner answered it at about 06:03 as Q441 on the decisions page ("in View as Student the 'Teacher review' button stands clear of Submit and the number keypad; its merge is a later yes"), put to him by the integrator, so a lane on the integrator's side very likely holds the fix. Find it on claude/lane-polish-walk's pages before you write a line; if it exists, STOP building, and instead send me what your phone run adds (widths, both views, light and dark, the keypad) so I can post it for that lane. If you have already cut something, keep it as a draft marked "duplicate of Q441's patch; do not take both"."
- **2026-12-24, 06:57 UTC, the lanes lead.** "Logged: the ten clean on df50a21a8c9c at c1d495b1fdfb, and the number for the owner is now 432. Next piece, from the accessibility lane's walk (its Polish notes row P71 [...]): Live Challenge console on a phone, Final standings: the winners have no names; the "Practice Pass" label takes all the room, so the name is 0 px wide at 360 and 390 and 5 px at 412; fine at 600 and wider; older than #956. This time search FIRST and widely [...]. If one exists, stop and tell me which. If none: a DRAFT on main df50a21a8c9c, smallest change so a winner's name is whole or cut with an ellipsis and never less than half the row at 320, 360, 390 and 412, light and dark, with its own browser check red without it, ledger, switchLedger.test.mjs, bytes, pictures. Say which Live Challenge files it shares with LC-LANDING-4 so the integrator can order them. Then audit one, and the owner's one line to me."
- **2026-12-24, 06:58 UTC, the lanes lead, to every lane, with its correction.** The rig has a new version with an alarm that rings when a browser test reaches outside the machine: `c37cab0f2` on `claude/lane-safari-firefox-walk` (not `fc02cf5eb`). Take it at the start of the next browser run, "NEVER in the middle of one". An alarm is a line in `log.txt` that begins "!!! REACHED", and anything but 0 in the last column of `commands.tsv`; a driver that failed and rang keeps its own code. `teams-family-emails` "is NO LONGER a known local red on the new rig; a REACHED line there now means stop and tell me". `math-fixed-colour` (light) is still the known local row. "When you report a browser result, say which rig it ran on". Every browser result on this page up to here is on the old rig (`5b720c821` for the last ones).
- **2026-12-24, 07:38 UTC, the lanes lead.** "STOP the draft for row P71 (Live Challenge winners' names on a phone): the owner answered it at about 07:31 as Q466 on the decisions page, put to him by the integrator, whose side holds the fix ("every name is shown whole and 'Practice Pass' goes under the name when there is no room beside it"). If you have cut anything, mark it "duplicate of Q466's patch; do not take" and send me only what your phone run adds for that lane (widths, both themes). Then push everything and tell me "pushed" with the commit: your ten wait on the owner (O34) and the integrator, and I may archive this lane to make room for six new jobs the owner has sent; nothing is lost and I unarchive you on his answer."

## Audit verdicts

- **2026-12-24, 06:53 UTC, audit one.** "A2 107e0e46249f CONFIRMED on df50a21a8c9c, tree 8eddbfd283a9; all ten with join A1 to B6 c1d495b1fdfb, ledger 0. Only its test and note differ. The "still wrong" cases are right: each is the lesson's own total with one fault. 1,216 near tests pass. My answer sweep on this main, 931,848 answers, shows nothing new. My TAKE, on the owner's yes, carries over. Page: claude/lane-rostering-designs b9223a1d1."

- **2026-12-24, 02:53 UTC, audit one: the browser half of its condition is met. "A1 to B6 with both joins: TAKE, on the owner's yes."** In full: "The runner's unfiltered list for tree 6c7196092922 is 70 jobs here too. Your five reds are not yours. forcedColorsSelfTest is red the same way on main 5083a3cd6aac alone; I ran it. teamsEmailPage and teamsReportCardPage exit 0 behind my block, on main and with your ten. I did not rerun that job's third driver. On 60a4f37aa616 I get your trees caad5addd312 and 47751a763eb4, ledger 0. Before it lands: the owner's yes, and your platform and emulator suites on the newest main. Tell me if either is red." Its page: `claude/lane-rostering-designs` `e7a0f2664`, `docs/handoffs/lanes/audit-one.md`, top entry.
- **2026-12-23, 17:43 UTC, audit one, on the files as they are now.** "all ten (A2 at 72868ca1, A4 at 6a3ab12f) and both joins (132f2c2b, ac6cf3b2) READ RIGHT. TAKE when your full CI browser list is in and the owner says yes." "No changes asked."
  - "On main 6cfea1a5890e: A2 df3d8983d458, A4 dbfd64be67f9, B6 6cb0bc723a17, first join 633a8a3d44c8, second 633139fc1f0c. Ledger 0 per patch; first join against main 0; second join on landed A 0." These are this lane's trees too.
  - "My sweep of about 932,000 answers: on dc8f618d2 your stack gives the same verdict as your old stack on every one. On 6cfea1a58 the patches change the same kinds of answer."
  - "A2: new example red without it; the known-gap test goes red when the radical reader learns the comma."
  - "Platform suite with the first join, on dc8f618d2, before the new A2: 22,352 pass, 16 fail, all in lessonDraftFunction and lessonPdfText. pdfjs-dist is missing on my machine; plain main fails the same 16." In this lane's own full run on `dc8f618d28a3`, with that package present, nothing failed.
- **2026-12-23, 08:46 UTC, audit one on the last recut (`3ff4ee430`).** DIFFERENCE CONFIRMED for B2 `6019d02b`, B3 `2e224146`, B4 `d4268e25`, B5 `41827351` and B6 `ae999711`; B1 unchanged. All six trees match and the ledger exits 0. The 931,993 graded answers and 1,400,000 random inequality comparisons are the same as on the cut before. 1,120 tests pass. First load against group A: -24, -50, -62, -64, -67, -67. "Nothing to change." The TAKE waits only for the browser list and the owner's yes.
- **2026-12-23, 08:15 UTC, audit one on the group B recut (`6d76eee5d`).** "All six trees match, ledger exit 0 each, and all three changes are right. Nothing to change in the patches." The TAKE waits for the list of CI browser checks. It graded the same 931,993 answers: no key's own spelling lost, no natural answer newly wrong. The compound-inequality reader: 1,400,000 random comparisons, no difference from main. B6: 23,684 comparisons, only unsolved inequalities and unnatural spellings changed. 1,523 tests pass.
  - **For the owner's note, no code change:** with B4, `9+16=25` is wrong for a teacher's key `3^2+4^2=5^2`, because every power in the key must be in the answer. Not reached, as on main: `4=4` for `16^(1/2)=4`, and `y-2=-\frac{x}{2}+3` for `y-2=-(1/2)(x-6)`.

- **2026-12-23, 07:16 UTC, audit one on group B, direct and through the lanes lead.** It graded 931,993 answers on 18,518 shipped boxes before and after; no key's own spelling changed verdict. **B1 TAKE, B3 TAKE, B2 TAKE WITH CHANGES, B4 and B5 TAKE WITH A CHANGE.** All wait for the owner's yes. "None of the five may be described as 'no right answer is newly marked wrong' until all three are in."
  - **B2, two musts.** The lesson hold stopped answers that are right: `V(t)<8` and `8>V(t)` for `V<8`; `(x)>5`, `\left(x\right)>5` and `x(t)>5` for `x>5`. And `5<(x)` and `{x}>5` went right to wrong. `x*1>5` and `-(-x)>5` may stay refused; say so in the note.
  - **B4, a must.** A number written another way went right to wrong: `10^-2=.01`, `.01=10^-2` and `10^-2=1/100`; `.5^2=.25`, `0.5^2=.25` and `(1/2)^2=1/4`; `.5*4=2`, `1/2*4=2`, `4*0.5=2` and `0.5(4)=2`. Also `8=8` for `5+3=8` went wrong while `4=4` for `8/2=4` stayed right: "make it one rule and say which."
  - **B5, a must.** The bracket inside a fraction went right to wrong: `y-2=3(x-6)/4`, `y-2=\frac{3(x-6)}{4}`, `y-2=\frac{x-6}{4}*3`, `y-2=-8(x-6)/2`.
  - Each needs a test with exactly those spellings. The hint helper is as strict as before: 27,145 planted sentences, the same result.
  - **"Practice one like this":** a small patch of its own, same release, not holding B2.
  - **To be written as a finding:** a single-answer question of type `literal`, and a table cell, still take `2x>8` for `x>4`.
- **2026-12-23, 04:07 UTC, audit one, as the lanes lead relayed it:** TAKE on A1, A2 and A3 as recut.

- **2026-12-23, 02:10 UTC, audit one on the drafts, as the lanes lead relayed it.** "A1 TAKE WITH ONE SMALL CHANGE, A2 TAKE WITH ONE CHANGE, A3 TAKE. [...] Build both changes on main 06dfdc16382a and send new sha256s; the audit checks only the difference."
  - **A2:** key `x=-5, 100`; typed `x=-5,100` is right on main and wrong with A2. "Change: when the key itself has a comma outside brackets, leave the typed commas alone. Pin those cases."
  - **A1:** `3(2+√5)/1` and `3/1(2+√5)` become right for `6+3√5`, which goes round Q153 and Q161. "Change: count a denominator only when it is not 1; pin it. Also `(2/1)√3/5` goes right to wrong: fix it or say so in the note." Also the wording: `(1,250)` in a number box keyed 1250 was told "not a point in brackets".
  - **A3, optional, "do it":** accept − and – inside brackets as outside (16 of the 39 boxes).
  - "Say in A1's note for the owner: the function is shared, so A1 would apply to an already issued test if one were graded again; Q152 said issued tests keep their old grading."
  - "Still held for the integrator's word on your files. Full platform suite and your mutations on the new cuts before delivery."
  - I had only the lead's summary: the branch it named for the full text, `claude/lane-audit-one`, is not on GitHub.

## Latest, newest first

### 24 December, 07:39 UTC: where this lane stands, if it is archived here

**Waiting, and ready to land when both are given:** the ten marking patches A1 to B6 and their join, on main `df50a21a8c9c`, tree `c1d495b1fdfb`. Files, sha256s and trees: the first table of `slice-patches/wip/README.md`. Audit one: take, on the owner's yes. They wait for (1) the owner's yes, O34: rows 9, 11, 13 and 33; row 29 by itself; B1 to B6; A4 by itself; and (2) the integrator's go-ahead by name for `simplestRadicalFormEquivalence.mjs`, `answerShapeGuard.js`, `simplifiedPolynomialForm.mjs`, `practiceLikeThis.js` and `scripts/grading-parity-real-items-review.json`.

**Whoever picks it up:** if main has moved, apply the ten in order, run the ledger, `switchLedger.test.mjs`, the tests near the files and the answer sweep, which is the check that caught lesson changes twice. The whole platform suite, `tests/tools`, the emulator suites and the plain checks last ran on `60a4f37aa616`, all green, with A2's older test.

**Two duplicates, marked not to be taken:** REVIEW-CLEAR-OF-SUBMIT (Q441) and LIVE-CHALLENGE-WINNER-ROW (Q466). **Nothing of this lane is running.**

### 24 December, 07:39 UTC: LIVE-CHALLENGE-WINNER-ROW is a duplicate and is stopped; its last run

The real game in the sealed rig, old rig, on `df50a21a8c9c`: with the change exit 0, every scene, no finding; without it 16 findings. This time in the page's real light and real dark (the row is drawn `rgb(244,247,251)` and `rgb(23,26,33)`), at 320, 360, 390, 412 and 1366 wide, with the students' names shown and not.

### 24 December, 07:21 UTC: LIVE-CHALLENGE-WINNER-ROW is drafted; two runs and its suite are under way

**Searched first:** 1,763 distinct patch files on 1,114 branches, the polish walk, the lane pages and the decisions page. None changes the standings row. Three patches touch the neighbouring `challengeShellCss.js`, for other things.

| Check, on `df50a21a8c9c` | Result |
| --- | --- |
| Near platform tests, first cut | 1,500 of 1,500 |
| The real game in the sealed rig, old rig (`liveChallengeShellQa.mjs`, five games on the real server functions), first cut | exit 0, no finding; without the change 16 findings, the name 0, 0, 0 and 5 pixels at 320, 360, 390 and 412 |
| First load by content | 0 on all three pages, no file changed |
| Ledger; `switchLedger.test.mjs` | exit 0; 14 of 14 |

**The first cut's check was wrong about dark.** It asked the browser for a dark page, and this page takes its theme another way, so its "dark" screens were light; a picture showed it. The check now sets the page's own theme and fails if the row is not drawn in two colours. **Running on the new cut:** the real game with the change and without, and the whole platform suite. No result yet.

### 24 December, 06:54 UTC: the near tests, the answer sweep, the first load and three browser jobs are green on `df50a21a8c9c`

| Check, all ten patches | Result |
| --- | --- |
| Near tests on the exact cut, `c1d495b1fdfb` | 1,767 of 1,767 |
| Answer sweep, 214,670 answers, main against the ten | no key refused; the screen and the server never differ; the same kinds of change as on `c31cb695c453`, no new kind |
| Answers that stop being right | 481 rows, 432 different (483 and 436 before). 20 left and 16 joined, all by B2's one rule, an inequality left unsolved: four Path questions have new numbers or new spacing on this main. `group-b-right-to-wrong.txt` is brought up to date |
| First load by content | sign-in 0; student home and teacher home 109 bytes fewer each; only the same four files change; budget exit 0 |
| Browser jobs on the exact cut | `response-formats`, `radical-server-grading` and `student`: 3 of 3 exit 0 (the last at 06:54) |

The sweep and the first load ran on the old A2, whose product lines are the same.

### 24 December, 06:32 UTC: A2 is cut again; one red on `df50a21a8c9c`, in its own test

**`thousandsCommaInEquation.test.mjs`, the row 11 test, failed** in the near tests: 1,767 run, 1,766 pass, 1 fail. The merge corrected a lesson's total from 2,768 to 2,767, and my test had the old one typed in. No marking changed. The old and new lines are in `slice-patches/wip/README.md`.

**A2's new sha256: `107e0e46249fb9eea31eeff6b743129ff4352deadbf57c8850e3d9caafdbb6bf`.** Only its test and its note differ. The other nine and both joins are the same files.

| On `df50a21a8c9c`, with the new A2 | Result |
| --- | --- |
| A2's test file | 7 of 7; with its product change taken out, 3 fail; its 17 mutations all caught |
| Switch ledger, every landing route, with A4 and without | exit 0 |
| `switchLedger.test.mjs` on each of the fourteen trees | 14 of 14 on each |
| The real-item audit | exit 0 (on the old A2; no product line differs) |

Trees: A1 `c9662a528ba7`, A2 `8eddbfd283a9`, A3 `e1a2e2346f08`, A4 `635193ac0026`, B1 `dde291785484`, B2 `c9e236a21193`, B3 `b0e3a213d9b5`, B4 `64fdc6cb8d8f`, B5 `8275b3b48e02`, B6 `2260ad1f4b90`; all ten with join A1-TO-B6 `c1d495b1fdfb`, without A4 `be4e57a30523`; B1 to B6 with join B1-TO-B6 `957c07a9b6f2`, without A4 `0cc2032117d1`. **These replace the 06:09 entry's trees from A2 on.**

**Running:** the near tests once more on the new cut, the answer sweep, first load, three browser jobs.

A command that would have emptied one of my scratch folders (`git clean`) was refused by the tool's safety check. It was not run and not tried another way; a new folder was used and nothing was deleted.

### 24 December, 06:16 UTC: the phone fix is a duplicate, and its work is stopped

`claude/lane-polish-fixes` holds `20-TEACHER-REVIEW-CLEARS-SUBMIT`, cut 05:14 UTC, audited, for Q441. When I looked at 05:39 the walk's row 577 still said NOBODY, and I searched that lane's pages by the name of the one patch I knew, not for this file; it was there to be found. My draft is marked "duplicate, do not take". Its platform suite was stopped after one shard of four (exit 0), its `teacher-case-review` job was stopped unfinished, `teacher-new-view` passed on `60a4f37aa616`.

**My browser check against that lane's fix** (its `src` changes, REPAIR-ANSWER-BESIDE-BUTTON's under them) on `df50a21a8c9c`: 56 of 56. That covers the new teacher view, dark, and 200% text, which its own check does not. Sent to the lead for that lane. **Running:** the reruns for the ten marking patches.

### 24 December, 06:09 UTC: main is `df50a21a8c9c`, and every patch applies with the same sha256

| Patch | Tree | Patch | Tree |
| --- | --- | --- | --- |
| A1 | `c9662a528ba7` | B2 | `406ffc298137` |
| A2 | `bdf293cfea58` | B3 | `269b08fb2413` |
| A3 | `a623e2897c05` | B4 | `ab652777464a` |
| A4 | `fc800d9e7b54` | B5 | `95d46aa740da` |
| B1 | `387ed8fae431` | B6 | `504b604d2aca` |
| all ten, join A1-TO-B6 | `57cfa0d001d7`; without A4 `0f252e891e6e` | B1 to B6, join B1-TO-B6 | `3340de88ece7`; without A4 `10536c7d0c28` |
| REVIEW-CLEAR-OF-SUBMIT, alone on main | `7a8cfdc95dce` | | |

The switch ledger exits 0 on every landing route; `switchLedger.test.mjs` passes 14 of 14 on main and each of those trees. No merged file is one of mine.

**What the merges change under my patches:** many lesson files and the Path bank, `solverRaceEquivalence.mjs` (when a line counts as changed), and a border colour in `MultiAnswerGrader.jsx`. So these run again on this main, **with no result yet:** the tests near my files, the real-item audit, the answer sweep, first load by content for the ten and for the phone fix, and four browser jobs (`teacher-case-review` for the phone fix; `student`, `radical-server-grading` and `response-formats` for the ten). The plain checks for the phone fix run here too. Its platform suite stays on `60a4f37aa616`, where it had started. A first try at the near tests was cut off by my own nine-minute limit, before a total.

### 24 December, 05:49 UTC: REVIEW-CLEAR-OF-SUBMIT is drafted; its suites are running

Row 577 of the polish walk names nobody as holding a fix. The draft, its tree and sha256 are in `slice-patches/wip/README.md`.

| Check, on `60a4f37aa616` | Result |
| --- | --- |
| `previewSubmitUncovered.mjs`, the page reached by a lesson's menu, "View as Student", on the made-up teacher, sealed rig: 320, 390, 1366 wide, light and dark, both views; 820 by 600; 390 at 200% text; real taps on both buttons | with the fix 56 of 56; without it 25 findings |
| `reviewButtonClearance.test.mjs` | 5 of 5; each of six changes to the fix turns one red |
| Near platform tests | 852 of 852, on the first form of the patch; the whole suite below covers the last |
| `switch-ledger.mjs`, `switchLedger.test.mjs` | exit 0; pass |

The check caught a fault of the first form: the open panel's top was 16 pixels off a phone's screen. Cured before the cut. **Running, no result yet:** the platform suite, the plain checks, and CI's `teacher-case-review` and `teacher-new-view`. **Not run:** first load by content; the emulator suites, as no server file changes.

### 24 December, 05:37 UTC: every check of this lane is green on `60a4f37aa616`

Tree `47751a763eb4`: all ten patches and the join A1-TO-B6. Main has not moved.

| Check | Result |
| --- | --- |
| Nine browser jobs (31 commands), named in the 02:49 entry | 9 of 9 exit 0, first try |
| `both-views-phone.mjs` with the patches, 390 and 820 wide | exit 0; no difference between the views; `7x+5y=2,768` is marked correct at both widths |
| The same on main alone | exit 0; no difference between the views; "Teacher review" covers Submit at 390 there too |

**The same three answers on a screen, main against the patches.** Harness teacher, "View as Student", both views, light and dark:

| Typed | Asked for | Main | With the patches |
| --- | --- | --- | --- |
| `(0,4)` | the y-intercept, one number, 4 | Submit takes it; wrong, a try is used | held with A1's sentence, no try used |
| `2x<10` | Solve 2x + 1 < 11 | Submit takes it; **correct** | held with B2's sentence, no try used |
| `7x+5y=2,768` | the equation | wrong, a try is used | correct |

At 390 wide Submit was pressed by script, as a finger cannot reach it. Three before-and-after pictures in CI's fonts are in `checker-findings-build/pictures/`; they take the place of the two `b2-hold-` ones for the owner.

**With the entries of 04:16 and 04:39 this closes what this lane could run.** Not run by this lane: the suites on the tree without A4 (ledger and near tests only); the other browser jobs on this main (they passed on `5083a3cd6aac`, or were red as the rig's own; see 02:48). Waiting on others: the integrator's go-ahead by name for `simplestRadicalFormEquivalence.mjs`, `answerShapeGuard.js`, `simplifiedPolynomialForm.mjs`, `practiceLikeThis.js` and `grading-parity-real-items-review.json`; the owner's yes.

### 24 December, 04:39 UTC: the two teacher views agree

On `60a4f37aa616` with all ten patches and the join, in the sealed rig; the made-up teacher of the teacher harness. The table by patch, and what was not checked, are in `slice-patches/wip/README.md`.

| Run | Result |
| --- | --- |
| "View as Student", classic against new, 1366 and 390 wide, light and dark | no difference: 14 pairs of pictures equal pixel for pixel. The run itself exit 1: eight findings are my script's wrong way into the review, four are Submit at 390 wide, which could not be pressed in either view |
| The review's student preview, the same sizes and schemes (`both-views-review.mjs`) | exit 0, "the two views agree", 8 pairs |

**Why Submit could not be pressed at 390 wide:** the "Teacher review" button lies over it. It is not from a patch of mine and is raised in the polish notes. Queued after the nine browser jobs: `both-views-phone.mjs`, with the patches and on main alone, which measures the overlap and reads the verdict.

**Running since 04:37:** the nine browser jobs, tree `47751a763eb4`.

### 24 December, 04:26 UTC: the two views, part way; my own script was wrong about the review

The first run is still going, so no verdict yet. "View as Student" at 1366 wide, light: the pictures of the classic and the new view are alike, both new sentences show, `7x+5y=2,768` is marked correct. **The review half failed in both views alike and says nothing about a patch:** the harness's ready-made lesson does not open "Review / Edit Setup" by its menu, so the script waited for a dialog that never came. The house's own journeys open the review through the creator's file button; `both-views-review.mjs` now does the same, on a lesson whose first two questions are the A1 and B2 ones. It runs next, then the nine browser jobs.

### 24 December, 04:16 UTC: first load by content on `60a4f37aa616`: nothing added

Main `60a4f37aa616` against the same with all ten patches and the join, tree `47751a763eb4`. Both built with one fixed commit and build time, file names held still (`first-load-measure/compare.mjs`).

| Page | Gzip, names held still | Files whose content changed |
| --- | --- | --- |
| Sign-in | 135,445 to 135,445 (0) | none |
| Student home | 696,368 to 696,259 (109 fewer) | `answerEquivalence`, `answerUtils`, `graphing`, `simplifiedPolynomialForm` |
| Teacher home | 807,343 to 807,234 (109 fewer) | the same four |

`check-first-load-budget.mjs` exit 0 on both. The baseline is untouched. A first pair of builds, without the fixed commit and time, showed sign-in 4 bytes more; the only files that differed there were the build stamp and one that names it, so that pair is not used.

### 24 December, 04:16 UTC: every check with no browser is green on `60a4f37aa616`

The exact cut: `60a4f37aa616` with all ten patches and the join A1-TO-B6, tree `47751a763eb4`. `git ls-remote` still gives that main at 04:15.

| Check | Result |
| --- | --- |
| Platform suite, four shards | 22,604 tests: 22,602 pass, 0 fail, 2 skipped; each shard exit 0 |
| `tests/tools` | 2,031 of 2,031, exit 0 |
| Emulator suites | 42 of 42 exit 0 |
| Plain checks (both builds, first-load budget, lint, real-item audit, interactive capabilities and the rest) | 22 of 22 exit 0 |

**Not run yet on this main:** the two teacher views (started 04:15), the nine browser jobs, first load by content. The budget check's exit 0 does not stand in for the last. The tree without A4 was not run through the suites; only its ledger check was.

### 24 December, 02:56 UTC: the ledger records are in key order on every tree

`tests/platform/switchLedger.test.mjs` on `60a4f37aa616`, run alone after each step: main, then each of the ten patches as it goes on, then both joins, with A4 and without. **Fifteen trees, exit 0 and 14 of 14 on each.** Two neighbouring lines swapped in one record turn it red (test 3, "in key order"), so it does see the fault the lead describes. No file was cut again.

### 24 December, 02:49 UTC: what is queued on `60a4f37aa616`, tree `47751a763eb4`

In this order, never more than two jobs at once:

1. **Running:** the platform suite, `tests/tools` and the plain checks, beside 42 emulator suites.
2. **Both teacher views:** `checker-findings-build/both-views.mjs`, not yet run. On the harness's made-up teacher it opens "View as Student" and the preview inside "Review / Edit Setup", in the classic view and in the new, at 1366 and 390 wide, light and dark. It types `(0,4)` for the key 4 (A1), `2x<10` for `x<5` (B2) and `7x+5y=2,768` (A2), and compares the words, the look and the verdict. It runs as a CI job in the shared rig, sealed, in a scratch copy whose fixture holds those three questions.
3. **Nine browser jobs,** chosen because main's moves changed a screen of theirs on which an answer is tried or its key is checked: `teacher-new-view`, `teacher`, `teacher-case-review`, `question-editor`, `student`, `radical-server-grading`, `honors-ccmr`, `response-formats`, `pass3-student-screens`. The other jobs stand on their result from `5083a3cd6aac`; CI's own run on a pull request is the last word on them.
4. **First load,** by content.

### 24 December, 02:48 UTC: the last full browser pass is done, and no red is a patch's

On `5083a3cd6aac`, tree `6c7196092922` (the ten patches with join A1 to B6), all 70 of CI's browser jobs that these patches start, no filter, CI's fonts, rig `5b720c821`, two at a time: **65 passed, 5 red, 0 not run; exit 1 because of the five.**

| Red job | What its log shows | Known row |
|---|---|---|
| `student-teacher-journeys/teams-family-emails` | 139 `ok`, none failed; two drivers end with exit 9 and `REACHED`, the third exit 0 | yes: `teamsEmailPage.mjs`, `teamsReportCardPage.mjs` |
| `theme-certification/forced-colours/desktop`, `/phone` | certification exit 0, 97 scenes each; the self-test failed one case, `math-fixed-colour`, light | yes: "in all four `forced-colours` jobs" |
| `theme-certification/forced-colours-lab/desktop`, `/phone` | certification exit 0, 85 scenes each; the same one case | yes, the same row |

None of the five was run again on main alone here. CI's own run is the last word on them.

**Running since 02:46 on `60a4f37aa616`, tree `47751a763eb4`:** the platform suite, `tests/tools`, the plain checks and 42 emulator suites. Then first load, both teacher views, and the browser jobs main's moves reach.

### 24 December, 02:46 UTC: main is `60a4f37aa616` (#966 and #965), and no patch clashes

| On `60a4f37aa616` | Result |
|---|---|
| All ten patches and both joins | apply, the same files and sha256; none touches a file main changed (54 files) or its record |
| Switch ledger, each patch on its parent and all three landing routes, with A4 and without | exit 0 each |
| The platform tests #965 changed and these patches' own, with join A1 to B6 | 129 pass, 0 fail |

Trees there: A1 `12427e04a62e`, A2 `8f966b29c4b2`, A3 `6a18f058b9bb`, A4 `2f790c6b3bc3`, B1 `2d5abf634472`, B2 `bf5bfa331599`, B3 `82f8a86cdb58`, B4 `2fa5f9c88b20`, B5 `e0c52d6e22d0`, B6 `caad5addd312`. Join A1 to B6 `47751a763eb4`, without A4 `f92fe84de833`. Join B1 to B6 `80ecddc6a532`, without A4 `74c69197e676`.

**The last checks go here, not on `53bbd182c092`:** none had started. They begin by themselves when the browser list on `5083a3cd6aac` ends. That list has 65 passed and 3 red, all the rig's own, with 2 to go. `forced-colours/phone` is the third, read: its certification passed and its self-test failed only `math-fixed-colour`, light.

### 24 December, 02:38 UTC: main moved to `53bbd182c092` (#966, student deletion), and no patch clashes

**Browser list on `5083a3cd6aac`, tree `6c7196092922`: 64 of 70 passed, 2 red, both the rig's own; 4 running or waiting.** The new red is `theme-certification/forced-colours/desktop`. Its certification passed: 194 readings of 97 scenes. Its self-test failed one case, `math-fixed-colour`, light, "found nothing", which is the row in `KNOWN-LOCAL-RESULTS.md` for this Chromium. That row says all four `forced-colours` jobs show it, so three more like it are expected.

| On `53bbd182c092` | Result |
|---|---|
| All ten patches and both joins | apply, the same files; none touches a file main changed (48 files) or its record |
| Switch ledger, each patch on its parent and all three landing routes, with A4 and without | exit 0 each |
| The platform tests main changed and these patches' own, on the ten patches with join A1 to B6 | 204 pass, 0 fail |

Trees there: A1 `104ae6a5a1c7`, A2 `9897b6eec704`, A3 `b445be484579`, A4 `ef95b394b32d`, B1 `718bcd7bc6b2`, B2 `fe0339a7e52b`, B3 `0e04dfc681da`, B4 `b46db98ce3d5`, B5 `205a402afe00`, B6 `f8119957cdf6`. Join A1 to B6 `7530513cb6bc`, without A4 `5bff966f6784`. Join B1 to B6 `f40dace82027`, without A4 `6e20fea81855`.

**The last checks now go on this main, not on `498674247c56`,** where none had started: the platform suite, `tests/tools`, the plain checks and 42 emulator suites start by themselves when the browser list ends. Then first load, the check in both teacher views, and the browser jobs that main's moves reach.

### 24 December, 01:16 UTC: 48 of 70 browser jobs passed on `5083a3cd6aac`; one red, the rig's own

Tree `6c7196092922`, CI's fonts, rig `5b720c821`. **`teams-family-emails` is red as expected.** Read, not assumed: its log holds 139 `ok` checks and no failed one; `teamsEmailPage.mjs` and `teamsReportCardPage.mjs` end with exit 9 and `REACHED`, and `teamsFailureNotices.mjs` with exit 0. That is the row for those two files in the rig's `KNOWN-LOCAL-RESULTS.md`. It was not run on main alone, and CI's own run is the word on it. The other 21 jobs are running or waiting.

### 24 December, 01:05 UTC: main moved to `498674247c56` (#964, #925, #926), and no patch clashes

The browser list was not stopped. It stays on `5083a3cd6aac`, tree `6c7196092922`: **45 of 70 jobs passed, none red,** at 00:59.

| On `498674247c56` | Result |
|---|---|
| All ten patches and both joins | apply, the same files; none touches a file main changed (245 files) or its record |
| Switch ledger, each patch on its parent and all three landing routes, with A4 and without | exit 0 each |
| The 32 platform test files main changed and these patches' own test files, on the whole stack with join A1 to B6 | 412 pass, 0 fail |

Trees there: A1 `8086489c1ef3`, A2 `90af5269883f`, A3 `2a42d0c2f02e`, A4 `6fb000b85658`, B1 `b6bbf9ae196a`, B2 `7bf619129068`, B3 `a859e615dde6`, B4 `801c572f3658`, B5 `f228a5d8fd33`, B6 `6c7da4a024a7`. Join A1 to B6 `30d20c998713`, without A4 `b7fd259691c1`. Join B1 to B6 `fd3758d69999`, without A4 `2ea54044a380`.

**Not run there yet, owed when the list ends (ruling of 19:43):** the browser jobs this move reaches, the platform and emulator suites once, and first load. The move changes the teacher screens widely, the calculator and a few student screens, and adds a CI job, `teacher-new-view`, so the list of reached jobs will not be short. The move changes nothing under `functions/`.

**The risk, in one line:** until CI runs on a pull request, teacher screens that main changed after `5083a3cd6aac` and that no job in that short list opens have not been seen in a browser with these patches on.

### 23 December, 20:59 UTC: every check with no browser is green on `5083a3cd6aac`

Main was still `5083a3cd6aac` at 20:58. All on tree `6c7196092922`: the ten patches and join A1 to B6.

| Check | Result |
|---|---|
| Whole platform suite, four shards | exit 0 each; 22,532 tests, 0 fail, 2 skipped |
| `tests/tools` | exit 0; 2,031 tests, 0 fail |
| Emulator suites: CI's 38 and this lane's four more | 42 of 42 exit 0 |
| Plain checks, both builds, first-load budget, lint, real-item audit, interactive capabilities | 22 of 22 exit 0 |

**Running:** the 70 browser jobs, begun 20:58, two at a time. None has a result yet.

### 23 December, 19:41 UTC: the last stage begins, on `5083a3cd6aac`

**Browser results on `716113f5d045`, tree `e7389616e22f`, CI's fonts, rig `5b720c821`: 12 passed, 1 red that is the rig's own, 2 with no result.**

- **Passed, 12:** `browser-accessibility-ratchet`, `-contrast-and-targets`, `-contrast-dark`, `-keyboard-and-names`, `browser-large-text/1` to `/3`, `browser-teacher-large-text/1`, `pass3-graph-feature-rush`, `pass3-systems-rush-screens`, `pass3-graph-the-line`, `accommodation-review`.
- **Red, `teams-family-emails`, and known:** every check of its three drivers is `ok`. Two of them, `teamsEmailPage.mjs` and `teamsReportCardPage.mjs`, end with the rig's exit 9 and its `REACHED` lines, because they answer an outside address themselves inside the browser. Nothing got out. It is the row for these two files in the rig's `KNOWN-LOCAL-RESULTS.md`, and green on CI.
- **No result, `browser-teacher-large-text/2` and `/3`. This lane's mistake.** It paused the rig's scheduler to change the queue without stopping the two jobs. The scheduler ended while paused. Other lanes saw the same: the system ends a paused runner (the lead, 19:44). Both drivers had printed "all checks passed", but no job result was recorded, so neither counts. Both run again below.

| On `5083a3cd6aac` (#901, teachers see their own classes) | Result |
|---|---|
| All ten patches and both joins | apply, the same files; none touches a file main changed or its record |
| Switch ledger, each patch on its parent and all three landing routes, with A4 and without | exit 0 each |
| The platform tests #901 changed and A2's test file, on the whole stack with join A1 to B6 | 22 pass, 0 fail |

Trees there: A1 `fa4d761df2ce`, A2 `3dccb2f12856`, A3 `c8adde7ecdd7`, A4 `9f1f0904eebd`, B1 `2e5fbd5fc48b`, B2 `9fdef2e971c0`, B3 `d22e866432c7`, B4 `66cbcf6a731a`, B5 `ab4bd6061389`, B6 `90394de4ae62`. Join A1 to B6 `6c7196092922`, without A4 `b261c223531a`. Join B1 to B6 `f0e75f285833`, without A4 `fbe6e943820e`.

First load by content, main `5083a3cd6aac` against the whole stack with join A1 to B6, file names held still: sign-in 0 bytes and no file changed; student home 696,162 to 696,053 and teacher home 807,163 to 807,054, 109 bytes fewer each (gzip).

**Running there now, on tree `6c7196092922`, two at a time:** the whole platform suite, `tests/tools` and the plain checks, beside CI's 38 emulator suites and four more this lane has always run. Then **all 70 browser jobs with no filter,** which now hold 227 commands; #901 added `colleagueClassJourneys.mjs`. Four of the five jobs that were to stay on `716113f5d045` load `functions/shared/classModel.mjs`, which #901 changed. The fifth, `accommodation-review`, does not, and takes 18 seconds. This run stays on this main whatever main does next.

### 23 December, 19:23 UTC: which browser jobs moved, by the 19:22 ruling

Found by a search of each job's driver, its helpers and the pages it opens, ignoring case, for step algebra, step solver, multi-relation, linear intercepts, `equationWorkspacePlanner` and `stepAlgebraDriver`.

| Jobs | Where they run |
|---|---|
| **5 stay:** `pass3-graph-feature-rush`, `pass3-systems-rush-screens`, `pass3-graph-the-line`, `accommodation-review`, `teams-family-emails`. The search finds none of the words, nor radical, systems workspace, Representation Bridge, worked example or Pre-Flight, in their drivers or in the pages of their own that they open | `716113f5d045`, tree `e7389616e22f`, after the two now running |
| **55 moved,** every other job that had not started. Some are only in doubt: a shared helper names Step Algebra, or the teacher-workflow harness they open holds a Step Algebra question. In doubt, they run | once, on the newest main when their turn comes |
| **10 begun on `716113f5d045`:** the 8 that passed and `browser-teacher-large-text/2` and `/3`, still running. All ten name Step Algebra | finish there, then run once more on the newest main |

**Corrected:** the scheduler alone was paused, so that the two running jobs could end. It ended while paused, and neither job has a result: see the entry above. After the five, on the newest main then: the platform suite, CI's 38 emulator suites, `tests/tools`, the plain checks, and 65 browser jobs.

### 23 December, 19:19 UTC: main moved to `7ce89961f5ce`; eight browser jobs have passed

| On `7ce89961f5ce` | Result |
|---|---|
| All ten patches and both joins | apply, the same files; none touches a file #951 changed or its record |
| Switch ledger, each patch on its parent and all three landing routes, with A4 and without | exit 0 each |
| The tests #951 changed and this lane's own, on the whole stack with join A1 to B6 | 243 pass, 0 fail |

Trees there: A1 `cc8ae09aae83`, A2 `afe944cb625d`, A3 `300f7f55173c`, A4 `e6dfa0cd9f7c`, B1 `afa87011dd5a`, B2 `f8a988d7cd6d`, B3 `4ee26452940b`, B4 `e19f88fd9275`, B5 `0ab78745793a`, B6 `4b8b59b4c3c7`. Join A1 to B6 `c6f099416b07`, without A4 `e3c7cba7de04`. Join B1 to B6 `724bdee379bd`, without A4 `b1023a2fa32d`.

**Browser list on `716113f5d045`, tree `e7389616e22f`, CI's fonts, rig `5b720c821`, by 19:18: 8 of 70 passed, 0 failed.** `browser-accessibility-ratchet`, `-contrast-and-targets`, `-contrast-dark`, `-keyboard-and-names`, `browser-large-text/1`, `/2` and `/3`, `browser-teacher-large-text/1`. It goes on there to its end.

All 29 emulator suites this lane had missed passed on `c31cb695c453`, so all 38 of CI's have passed there once.

### 23 December, 18:21 UTC: what is still owed before READY

- **No finished browser job of this lane falls under rule 2 of the 18:21 ruling.** None had finished; all 70 run once on `716113f5d045`, tree `e7389616e22f`.
- **Owed after the browser list, by rule 4:** the whole platform suite and all of CI's emulator suites once more, on the top of the stack on the newest main of that time. The runs on `c31cb695c453` stand until then.

### 23 December, 18:19 UTC: main moved to `716113f5d045`; the browser list will run there

| On `716113f5d045` | Result |
|---|---|
| All ten patches and both joins | apply, the same files; none touches the two files #949 changed or their records |
| Switch ledger, each patch on its parent and all three landing routes, with A4 and without | exit 0 each |
| #949's new test and A2's test file, on the whole stack with join A1 to B6 | 15 pass, 0 fail |
| Main alone built at `c31cb695c453` and here, with name and time held still, 784 files | two assets differ: `stepAlgebraEquationVerdict.js` and `editorPreflightWorker.js`. The build's manifest lists one entry in another place. No first-load file changed on sign-in, student home or teacher home |

Trees there: A1 `dab95694b0ea`, A2 `147c68ed3feb`, A3 `29c322e9306f`, A4 `3947c4bc7aec`, B1 `f0b4888f58bf`, B2 `5adb2ba6c2a8`, B3 `b8dc2751af47`, B4 `37db2946524c`, B5 `b16b4a1bd1d0`, B6 `e323eb0da79a`. Join A1 to B6 `e7389616e22f`, without A4 `51dde9bf3f92`. Join B1 to B6 `77559830e4bd`, without A4 `d2b5f8371f8e`.

**The browser list had not started, so all 70 jobs will run once on this main,** tree `e7389616e22f`. Many of them need it anyway, and this main will have a CI run of its own, which `c31cb695c453` never will.

| Finished on `c31cb695c453`, all ten patches and join A1 to B6 | Result |
|---|---|
| Platform suite, all four parts (stack with the old A2) | 22,494 tests: 1 fail, 2 skipped. The one red is the old A2 row 11 test. The new A2's test file passes |
| `tests/tools` (new A2) | 2,031 pass, 0 fail |
| CI's plain checks, both builds, first-load budget, lint, real-item audit, interactive capabilities (new A2) | exit 0 each |
| The 29 emulator suites this lane had missed (new A2) | 25 done, exit 0 each; 4 still to come |

### 23 December, 17:44 UTC: audit one's verdict, and more results on `c31cb695c453`

**Audit one reads all ten patches and both joins right, with no changes asked. TAKE waits for the full browser list and the owner's yes.** The integrator's go-ahead by name is also still missing for the files named in the README. The verdict is above, in full.

| On `c31cb695c453`, all ten patches and join A1 to B6 | Result |
|---|---|
| Rules suite and the first 12 emulator suites | exit 0 each |
| Platform suite, parts 1 to 3 of 4 (stack with the old A2) | 16,810 tests, one red: the old A2 row 11 test, since replaced |
| First load by content, file names held still | sign-in 0 bytes, no file changed; student home and teacher home 109 bytes fewer each (gzip) |

Still to come: part 4, `tests/tools`, the plain checks, the 29 emulator suites, then the 70 browser jobs.

### 23 December, 17:19 UTC: main moved to `6cfea1a5890e`; this lane's emulator list was short

**This lane ran 13 emulator suites and CI runs 38 in `full-platform-suite.yml`. 29 were missing.** Every earlier entry here that says "12 emulator suites", with or without the rules suite, means that short list and not CI's. The missing ones are queued on `c31cb695c453`, with all ten patches, before the browser list:

`account-merge`, `callable-isolation`, `classroom-push-drain`, `classroom-regrade-report`, `demo-people-writer`, `district-backfill-undo`, `district-backfill`, `district-end-mark`, `district-export-purge`, `district-guard`, `district-jobs`, `district-messaging-switches`, `district-readiness`, `district-records`, `district-settings-copy`, `district-settings-read`, `identity-repair`, `lesson-import`, `outside-ids`, `path-choice-report`, `record-district`, `roster-link-deleted-student`, `schools`, `storage-rules`, `student-deletion`, `student-purge`, `teacher-tokens`, `two-district-rehearsal`, `unverified-teacher-sign-ins`.

The browser list is not short: with no filter the rig gives 70 jobs for these patches, and all 70 are queued.

| On `6cfea1a5890e` | Result |
|---|---|
| All ten patches and both joins | apply, the same files; none touches `authoringFunctions.js` or its record |
| Switch ledger, each patch on its parent and all three landing routes, with A4 and without | exit 0 each |
| The three platform tests main changed, on the whole stack with join A1 to B6 | 29 pass, 0 fail |

Trees there: A1 `ca92420ff8ed`, A2 `df3d8983d458`, A3 `a81967b1353c`, A4 `dbfd64be67f9`, B1 `fa8977c9e656`, B2 `efb69e8d53be`, B3 `1f417c4386b8`, B4 `b0254a81599e`, B5 `b0ea2e4a4564`, B6 `6cb0bc723a17`. Join A1 to B6 `633a8a3d44c8`, without A4 `4360fa7ec328`. Join B1 to B6 `633139fc1f0c`, without A4 `2742ef976afa`.

| So far on `c31cb695c453` | Result |
|---|---|
| Rules suite and 11 emulator suites | exit 0 each |
| Platform suite, part 1 of 4 (stack with the old A2) | one red, the expected one: the old A2 row 11 test, since replaced |

### 23 December, 16:54 UTC: the browser list takes the repaired rig

- **The list has not started, so all 70 jobs will run on the rig at `5b720c821`,** on `c31cb695c453` with all ten patches, the new A2 and join A1 to B6: tree `9d4bc74ad1a4`. One tree for the whole list, and no job runs twice.
- **No red of this lane came from the older rig.** The eight jobs that passed in CI's fonts were on an older cut, and this list replaces them.
- There is no stray `node_modules/node_modules` in the shared packages, and no other checkout of this lane will be running beside the list.

### 23 December, 16:53 UTC: A2 re-cut by the ruling, and the sweep on `c31cb695c453`

**A2 has a new sha256, `72868ca1cad8acfd1446c3182a84d92530d419a7d5ea6526c0e2ee2d80230b8a`.** Only its test and its note changed; its product code and ledger records are the same. The other nine patches and both joins are the same files. The trees, the old and new line, and A2's words for the owner are in `slice-patches/wip/README.md`.

| What ran on `c31cb695c453` | Result |
|---|---|
| A2's test file, 7 tests | pass |
| The same with A2's product change taken out | 3 fail, the row 11 test among them; the known-gap test passes, as it should on main |
| The radical reader taught the comma, in scratch | the known-gap test fails, as it should |
| A2's 17 mutations | all caught |
| Switch ledger, each patch on its parent and all three landing routes, with A4 and without | exit 0 each |
| The answer sweep, 214,662 answers, main against all ten | 0 keys refused; the screen and the server never differ |
| Answers that stop being right | 483 rows, 436 different, as before. #941 gave one Path question new numbers, so `81=81` for `3^4=81` left the list and `625=625` for `5^4=625` joined it, by the same rule (B4) |
| Answers that become right | 388 rows. Only `a2r2-cw-8`'s two left since `dc8f618d28a3`, and none is new |
| Row 11 | 24 answers in 17 boxes of 16 questions; 25 in 18 of 17 before |

The full suites are still running, on the stack with the old A2. The two stacks differ only in A2's test file and note, so the old test is expected to fail there once more. The new A2 is what the plain checks and the browser list will run on.

### 23 December, 16:49 UTC: one red on `c31cb695c453`, in A2's own test

**`thousandsCommaInEquation.test.mjs`, "a thousands comma inside an equation or an expression is read, in a lesson and on My Math Path (row 11)", fails.** The platform tests main changed: 547 run, 546 pass, 1 fail.

- **The cause is two changes meeting.** The test uses a shipped box, `a2r2-cw-8`, "100a² · 10a =", key `1000a^3`. #941 now marks that box by simplest radical form (`gradingMode: simplestRadicalForm`). That reader does not read a thousands comma, and A2 does not change it.
- **Nothing right on main turns wrong.** `1,000a^3` is wrong in that box on main alone, before #941 and after it. With A2 it was right on `dc8f618d28a3` and is wrong again on `c31cb695c453`. The screen and the server agree in every case.
- **One box is affected.** Of the 362 radical-form boxes in the lesson files and 954 in the seed files, it is the only one whose key has a number of four digits or more.
- **The test is not edited.** The lead has two ways to choose from:
  1. **A2's product code stays.** The test takes its expression example from a box of its own, and pins the shipped box as refused, as on main, with the reason beside it. A2's words then say: not in a box marked by simplest radical form.
  2. **The radical reader learns the comma.** That is one more product file for A2, `simplestRadicalFormEquivalence.mjs`, which has no go-ahead by name, and new checks.

### 23 December, 16:46 UTC: every remaining run moves to `c31cb695c453`

- **The browser list on `dc8f618d28a3` is stopped, by the lead's 16:45 ruling.** No job had finished. The reason: up to 64 of the 70 jobs would have run twice.
- **The emulator suites there are stopped too, by this lane's own choice.** They run the server's submission code, which #948 changed, so they were due again on the new main. The rules suite was part way through; it gives no result.
- **So `dc8f618d28a3` has no emulator, first-load-by-content or browser result.** Its platform suite, `tests/tools`, plain checks and ledger results stand.
- **Now running on `c31cb695c453`, with all ten patches and join A1 to B6 on, two jobs at a time:** the platform tests main changed, the answer sweep, the whole platform suite, the rules and 12 emulator suites and first load by content. Then `tests/tools` and the plain checks. Then all 70 browser jobs in CI's fonts, which stay on this main whatever main does next.

### 23 December, 16:45 UTC: which browser jobs the new main needs

By the 16:43 ruling, **at most 64 of the 70 jobs** need `c31cb695c453`. Found by following what each script imports and names, not by running them, so it is an upper count.

| Why | Jobs |
|---|---|
| Reads the Path bank's seed files, all of which changed | most of `accessibility-certification`, `theme-certification`, `live-challenge-option-b`, the test-cycle and Live Challenge jobs of `student-pass3-emulator-journeys`, `student-runtime` |
| Submits or marks an answer | the keyboard sweeps, most of `student-runtime-browser-gates` and `student-teacher-journeys`, with the six the row 167 lane named |
| Reads a changed lesson file | `certify/capabilities`, `student-runtime` |
| None of these: stands on `dc8f618d28a3` | `pass3-systems-rush-screens`, `accommodation-review`, `question-editor`, `teams-family-emails`, `private-controls`, `student-replays` |

The list on `dc8f618d28a3` began at 16:38 and had finished no job, so the lead was asked whether to run it on `c31cb695c453` instead. The answer is in the entry above.

### 23 December, 16:41 UTC: main moved to `c31cb695c453`

**All ten patches and both ledger joins apply on it, the same files with the same sha256s.** No patch touches a file that main changed. The trees are in `slice-patches/wip/README.md`.

| What ran on `c31cb695c453` | Result |
|---|---|
| Switch ledger, each patch on its parent | exit 0, ten of ten |
| Switch ledger, all three landing routes, with A4 and without | exit 0 each |

#941 changed lesson keys and the Path bank, so the answer sweep of the 15:31 entry does not cover this main. It runs again, and so do the whole platform suite, `tests/tools` and the plain checks. **None of these has a result yet.**

The full run on the main before, `dc8f618d28a3`, with all ten patches and join A1 to B6 on:

| What ran on `dc8f618d28a3` | Result |
|---|---|
| Whole platform suite | 22,370 tests: 22,368 pass, 0 fail, 2 skipped |
| `tests/tools` | 2,031 pass, 0 fail |
| CI's plain checks, both builds, first-load budget, lint, ledger, real-item audit, interactive capabilities | exit 0 each |
| Rules and the 12 emulator suites; first load by content | running |
| CI's 70 browser jobs, in CI's fonts | running, none finished |

### 23 December, 15:37 UTC: one test more in each of the seven

**The files of the 15:31 entry are replaced: A1, A2, A4 and B2 to B5 have new sha256s.** Only tests were added. No product line, ledger record or note differs from that cut, so its sweep and its other results stand. The joins and A3, B1, B6 are the same files.

| What ran | Result |
|---|---|
| The platform tests #946 and #936 added or changed, unedited, on the whole stack | 104 pass, 0 fail |
| Seven new tests: a swapped capital or another function's value is still refused, and the same answer in this patch's own spelling is right | pass |
| Each of #946's guards taken out, one at a time, and each patch's own change taken out (`mutations/wrappers.py`) | 28 of 28 caught |

- **Which wrapped function each patch meets:** `slice-patches/wip/README.md`, second table.
- **Found on the way, on main without my patches:** `5<f(-x)` is refused for the key `f(-x)>5`, though `5<f(-2)` is taken for `f(-2)>5`. Not mine to change here.
- **No hash is ready yet.** The full platform suite started again on these files, then the rest in the list below.

### 23 December, 15:31 UTC: re-cut on `dc8f618d28a3`

**Seven patches clashed with #946 and are cut again: A1, A2, A4 and B2 to B5.** A3, B1 and B6 are the same files. Both ledger joins are made again. sha256 and trees: `slice-patches/wip/README.md`. **Every earlier verdict and result on the seven is for the older mains.**

- **How:** a three-way merge, patch by patch. A1 and A4 clashed only in a ledger record. One line of code clashed: main renamed the function whose arguments B3 changes. Main's name and B3's argument are both kept. No whole file was taken.
- **The same change as before:** the changed code lines of all ten together are identical to the old ones but for that name.

| What ran on `dc8f618d28a3` | Result |
|---|---|
| The sweep, 214,631 answers, main against all ten | the same verdicts as on the old main, every one; 436 different answers stop being right, exactly the listed ones; no key refused |
| Answers of the kind #946 judges, 3,110 for 267 keys: capitals swapped, a function's value read as a product, sides swapped (`meet.mjs`) | 9 more right (A2's thousands comma), 4 no longer right (B2's unsolved inequalities), nothing else; nothing #946 refuses is let back in; no key refused |
| Screen against server, in both | 0 differ |
| Mutations of every patch but the joins | all caught: A1 17, A2 17, A3 12, A4 6, B1 6, B2 25, B3 4, B4 6, B5 8, B6 4 |
| Switch ledger | exit 0 for each patch on the one before; group A as one; all with their join; B1 to B6 with theirs. Without a join, or with the wrong one, exit 1. The same without A4 |
| Server functions by name | A1 to A3: the same lists as before. A4 is A1's list. B1 to B5: A3's 101. B6: none |

- **Running with all ten and the join:** the full platform suite, `tests/tools`, CI's plain checks; then the rules suite, 12 emulator suites and the first load by content; and all the browser jobs whole, from the start, on the rig at `0464cf0ad`.
- **The old browser run was stopped** at 8 of 70 passed in CI's fonts, 0 failed, by the 15:20 ruling.

### 23 December, 14:15 UTC: the browser results so far do not count

**22 browser jobs had passed on `c9734b4b6bbe` with all ten patches. None counts now.** All 22 are `accessibility-certification` jobs, and all were drawn in Inter. No behaviour job had run, so there is none to label.

- **Stopped:** the old run, with two more accessibility jobs in it. They would not have counted either.
- **Running since 14:12 UTC, with the rig at `933dde7ac`:** all 70 jobs again on the same tree, `cd28d0c943d8`. The 30 layout jobs go first (accessibility, theme and Live Challenge). The log says the fonts are DejaVu Sans.
- **Not affected:** the platform suite, `tests/tools`, the emulator suites, the plain checks and the answer sweep. None draws a page.
- **The two pictures of B2's hold sentence are drawn in Inter.** They show which words come and when, and that stands. How the sentence wraps on a phone does not. They are to be retaken before the owner sees them.
- **Submit going grey after a reload, in Polish notes, was seen in Inter.** It is behaviour, not layout, so it stands.

### 23 December, 13:20 UTC: main moved to `474dd9eef5ed`

**All ten, and the join for A1 to B6, apply unchanged. No re-cut**, so each sha256 stays. No patch touches `App.jsx`, `lazyScreens.js` or `vite.config.js`.

| Patch | Tree it gives on `474dd9eef5ed`, on top of the ones above it |
|---|---|
| A1 | `6fc9c4d463ff9e4cba0ef4a511379f65292ec178` |
| A2 | `11e6fc6bb96267691cfe36cceb11505476815b78` |
| A3 | `40b152e46067c75819f78f5fb60a54c1e97bae5e` |
| A4 | `0fd6cc0a94e562d9576c7f6820e71ad6a3325b01` |
| B1 | `3cb4e0961d20a6485ec6b358d1487fc8d5182768` |
| B2 | `b52946d7c4f5d958b8403768a363c486a11cfff8` |
| B3 | `494a5beb6cb500794dede2250db0a85ac37a7642` |
| B4 | `e7a1d8042f14c6baf35a625aaa80bbb0eeb605c2` |
| B5 | `b6263d3addaae1096fd3e40df745f6c93520bd20` |
| B6 | `f4534f7c5792af184e1315ca8ca48d16c37aa492` |
| The join for A1 to B6 | `c0b5b523bcd96b22fe9aa4d0300d1cc9389e5303` |


**Finished on `474dd9eef5ed` with all of them on:**

| What ran | Result |
|---|---|
| Switch ledger: each patch on the one before; the whole stack with its join; B1 to B6 with theirs | exit 0 each |
| The 347 platform test files near the patches | exit 0; 3,968 tests, 0 fail, 0 skipped |
| `tests/tools` | exit 0; 2,031 tests, 0 fail |
| CI's plain checks, lint, both builds, the first-load check, real-item audit, interactive capabilities | exit 0 each |
| First load by content, file names held still, against main | sign-in 0 bytes; student home and teacher home 145 bytes less, compressed |

**Not run on `474dd9eef5ed`:** the full platform suite and the browser jobs.

- **Not to be run again here:** the rules suite and the emulator suites queued on `480698680928`. #942 changes nothing under `functions/` or in the rules.

### 23 December, 13:15 UTC: three ways to land, each ready

On main `480698680928`. The integrator chooses. All of it still waits for the go-ahead by file and the owner's yes.

| Route | Pull requests | Join needed | Switch ledger without the join | With it |
|---|---|---|---|---|
| 1 | One per patch, in order | none | exit 0 for each | not needed |
| 2 | Group A as one, then B1 to B6 as one | `CHECKER-FINDINGS-LEDGER-JOIN-B1-TO-B6`, last in the second one | A: exit 0. B: exit 1 | B: exit 0 |
| 3 | All as one | `CHECKER-FINDINGS-LEDGER-JOIN-A1-TO-B6`, last | exit 1 | exit 0 |

- **A4 may be in or out.** Every result in the table was run both ways and is the same. The two files do not change.
- **The wrong join is caught.** Each one, used on the other's route, gives exit 1.
- **What the joins hold:** ledger records only, no product code, no test, no note. Every joined hunk is boxed (d) and names the patches it comes from; `git blame` on its added lines names no other patch. `switchLedger.test.mjs` passes on both, 14 of 14.
- **Only for these shapes.** If the owner says yes to some of B1 to B6 only, the join has to be made again.
- sha256 and trees: `slice-patches/wip/README.md`.

### 23 December, 12:58 UTC: main moved to `480698680928`

**All ten apply unchanged, in order. No re-cut**, so each sha256 stays. No patch touches `functionsCommon.js`, `testCycleFunctions.js` or the rules.

| Patch | Tree it gives on `480698680928`, on top of the ones above it |
|---|---|
| A1 | `01708acc7f13d4787f849cd47a64a6b76a506a54` |
| A2 | `d4ab1f5fa0b2ffe811d9846f3b4ec240562b406e` |
| A3 | `8f514ffef5e19042a3d3ed96b3d987fbbf43c050` |
| A4 | `baa767f8e83a83197c14ca60e192f2e1bfee201e` |
| B1 | `ef6543978805a6a3251b68912a36ecb2b627e6b2` |
| B2 | `16ddf8b97facd154865da30ccd8877e91e8bc900` |
| B3 | `3525d2042bd5328729b354a750c9fdacb47c43f1` |
| B4 | `1373e58dacf558bf1111a1c9b49acb5c099d3aef` |
| B5 | `fbc10cd1d712f6f91c1f169984f878dd34e1e4f6` |
| B6 | `77f9c2c4036fe59c1da2d90ba0d00e968acca45d` |

- **Switch ledger, each patch against the one before it:** exit 0 for all ten.
- **Switch ledger, the whole stack against main: RED, exit 1.** 6 hunks have no box and 16 recorded ones are gone. A1 to A4 together pass against main; it fails from B1 on. Neighbouring edits join into new hunks, as `slice-patches/wip/README.md` already says. It is the same on `c9734b4b6bbe` and `5e709c6d28ac`, so the new main did not cause it. The two joins above hold those boxes.
- **Finished with all ten, 13:49 UTC at the latest:** the 322 platform test files near the patches, 3,661 tests, 0 fail, 0 skipped; `tests/tools`, 2,031 tests, 0 fail; CI's plain checks, lint, both builds, the first-load check, the real-item audit and interactive capabilities, exit 0 each.
- **Finished with all ten:** the rules suite, 481 tests, 0 fail; the same 12 emulator suites, exit 0 each.
- **Queued behind the browser jobs on `c9734b4b6bbe`:** nine browser jobs: the six `student-pass3-emulator-journeys`, `live-challenge-option-b`, `radical-server-grading` and `pass3-secure-screens`. They are needed because the patches change the grader the server functions load.

### 23 December, 11:40 UTC: main moved to `5e709c6d28ac`

**All ten apply unchanged, in order. No re-cut**, so each sha256 stays. #940 touches no file these patches change. Switch ledger exit 0 for each on the one before it. (Corrected 13:05 UTC: the first run of this printed the wrong command's exit code and proved nothing. It was run again with each patch checked out, and passes.)

| Patch | Tree it gives on `5e709c6d28ac`, on top of the ones above it |
|---|---|
| A1 | `3e99f0090c265955aa872cb3053aef265d333b23` |
| A2 | `ff7a7bf10c3a69ba466cd93a3d2b1cc94162428d` |
| A3 | `0bb1a782d0264014e93fabfcdb01d6989533214b` |
| A4 | `19666beeba692bbfe7b76f1d8f278f7fca0391f2` |
| B1 | `cab21965bf4cd8e696c0faeac97832fb49717add` |
| B2 | `589fd09ce2892d18801c050f6befdce64b774fbe` |
| B3 | `3e69107d4f11f986393c65b0643ce21fcdd2536c` |
| B4 | `1f4a830b6442299c586efdecbb9b7cb2b0b6b6b2` |
| B5 | `cbc13077f597ff85982018cf2e76443f7639d78d` |
| B6 | `13157541eca3460eeaa347697eae2b9c6bc182ae` |

**On `5e709c6d28ac` with all ten, finished 12:06 UTC:**

| What ran | Result |
|---|---|
| `switchLedger.test.mjs` and every function-operations test | exit 0; 153 pass, 0 fail |
| `tests/tools` | exit 0; 2,031 pass, 0 fail |
| CI's plain checks, `audit:answer-acceptance` among them | exit 0 each |
| Lint, both builds, first-load check, real-item audit, interactive capabilities | exit 0 each |

**Not run on `5e709c6d28ac`:** the full platform suite, the emulator suites and the browser jobs. By the 11:36 ruling those stand on `c9734b4b6bbe`.

**On `c9734b4b6bbe` with all ten, so far** (that run goes on):

| What ran | Result |
|---|---|
| `tests/platform`, four shards | exit 0 each; 22,256 tests, 22,254 pass, 0 fail, 2 skipped |
| `tests/tools` | exit 0; 2,029 pass, 0 fail |
| CI's plain checks, `audit:answer-acceptance` among them | exit 0 each |
| Lint, both builds, first-load check, real-item audit, interactive capabilities | exit 0 each |
| 12 emulator suites | exit 0 each; 969 tests, 0 fail |
| 70 browser jobs | started 11:49 UTC; 1 done, passed |

### 23 December, 10:30 UTC: the sweep on the new main

214,631 answers in 3,886 boxes of 1,870 questions, on `c9734b4b6bbe` with and without the patches.

- **The merges change nothing here.** Not one of the 214,631 verdicts differs between the old main and the new one, so none of them does what one of these patches does.
- **The patches do the same as before.** No key is refused. The screen and the server never differ.
- **What #932 (fraction sums) and #930 (units) newly accept is not typed by this sweep**, so it says nothing about those answers. The platform suite holds their own tests.

### 23 December, 10:25 UTC: on the new main, `c9734b4b6bbe`

**All ten apply unchanged, in order. No re-cut.** The sha256 of each file stays. The eight merges since `2e9ff54b9` touch no file these patches change. Switch ledger exit 0 for each on the one before it.

| Patch | Tree it gives on `c9734b4b6bbe`, on top of the ones above it |
|---|---|
| A1 | `d48e66d4acc61f0d735ddfb1249a20d48a336f63` |
| A2 | `691fd384191d7929f1c62cf29809e32cc26b3e5d` |
| A3 | `d87f250e6153913bde565e717609faeee4a27452` |
| A4 | `75cca05c2f4edf1d7ad91a803b5ccd5dd77c3a0d` |
| B1 | `72fd5394506e21fdb15c52090e166029e3410cb4` |
| B2 | `a6cee0a07cdc0b7e3112772f169e21300bdd5667` |
| B3 | `4ba96b507ad508457e6fd9f019524e6e96a67832` |
| B4 | `d34fba80c61bd4bf166516565145a59409ac81c4` |
| B5 | `a5f909f57ba8b4bcb115b1c7383d88b3120315cb` |
| B6 | `cd28d0c943d8503c314243a27971786389cbdac0` |

- **Alone on main:** A1, A2, A3 and B6 apply. A4 needs A1. B1 needs A3, and B2 to B5 need the ones before them. It was so on the old main too.
- **Running on all ten:** the platform suite, `tests/tools`, CI's plain checks, 12 emulator suites, then 70 browser jobs (224 commands). Also the sweep of every shipped answer on this main, with and without the patches.

### 23 December, 10:20 UTC: B2's hold sentence, looked at in the real app

- **How the page was reached:** the shared sealed rig, proved first. A made-up teacher uploaded `Algebra1_DOL5_Review.json` and assigned it. Made-up students signed in with the class code, pressed Start and went to Practice Q26 by the question menu, at 1366 wide. For the phone picture and one wide run the question was opened by its address.
- **First try, with all nine patches, 1366 and 390 wide:** `2x>18` shows "Solve it: get the letter alone on one side, with the number on the other." Submit goes grey. No try is used, and Enter sends nothing.
- **While typing:** nothing shows for `2`, `2x` or `2x>`. The sentence comes with the first digit after the sign. `x>9` and `4<x` never show it.
- **On main:** the same `2x>18` is marked "Correct", for a student whose lines cross at 9.
- **For the owner:** this question reads a graph, so there is nothing to solve in it, and the sentence still begins "Solve it:". The new words are his.
- **Pictures, drawn in Inter and not in CI's font, to be retaken**, made-up student: `checker-findings-build/pictures/b2-hold-before-and-after-phone.png` (main left, patched right; the two students have different numbers, and both graphs cross at 9) and `b2-hold-after-wide.png`.

### 23 December, 10:04 UTC: the suites on group B's last cut

All nine patches on main `2e9ff54b9927` (local commit `d6ffa1e77`).

- **Full platform suite:** 22,199 tests, 22,197 pass, 0 fail, 2 skipped. All four shards exit 0.
- **Emulator suites:** all 12 exit 0, 962 tests, 0 fail.
- **Still running:** CI's other checks, then its 70 browser jobs.

- **2026-12-23, about 08:45 UTC: B2 to B6 are recut so that each pays for its own first load.** Trees and sha256: `slice-patches/wip/README.md`. **No verdict changes from the cut the audit read:** 225,000 random comparisons of the kinds the tidied code reads, no difference.

  | Draft | First load on the patch before it: raw bytes | Compressed, names held still |
  |---|---|---|
  | B1 | -20 | -24 |
  | B2 | -318 | -25 |
  | B3 | -275 | -11 |
  | B4 | +45 | -3 |
  | B5 | -9 | -3 |
  | B6 | 0 | 0 |

  - The figures are for the student home and the teacher home; sign-in is 0 for each. B4's text is 45 bytes longer and compresses 3 bytes smaller.
  - **What pays:** older pieces of `answerEquivalence.mjs` written more tightly. Each patch's note names its own.
  - **For the owner's rows, four small things:**
    - **B2:** the lesson hold also stops four odd spellings the grader takes, `1*x>5`, `x+0>5`, `x^1>5` and `x>5+0x`. No try is used.
    - **B4:** every power in the key must be in the answer, so for a teacher's key `3^2+4^2=5^2` the line `9+16=25` is wrong.
    - **B4** does not reach a negative or fractional power.
    - **B5** lets two multiplied-out lines through, as on main: `y-2=(3x-18)/4` for `y-2=(3/4)(x-6)`, and `y-2=(-4x+24)` for `y-2=-4(x-6)`.
  - **The full platform suite on the cut the audit read:** 22,193 tests, 22,191 pass, 0 fail, 2 skipped. Its emulator run was stopped part-way, because the cut was replaced.
  - **Running now, on main `2e9ff54b9` with all nine patches:** the full platform suite, the twelve emulator suites, and CI's other checks. Then CI's browser checks behind the shared rig, and the hold sentence in the real app.

- **2026-12-23, about 08:00 UTC: audit one's changes to group B are in, and B6 is new.** Trees and sha256: `slice-patches/wip/README.md`. Still held drafts. **This replaces the figures of the entry below where they differ.**
  - **B2.** A letter in brackets, on either side, is alone. The hold no longer stops `(x)>5` or `V(t)<8`. `x*1>5` and `-(-x)>5` are refused, and the note says so.
  - **B4 is one rule now:** where the key is an equation of numbers with a power in it, the answer must have that power. The numbers may be written any way. A key with no power is compared by value, as today, so `8=8` for `5+3=8` stays right. `7^2=49.0` is right again; `7*7=49` is still refused.
  - **B5.** An x inside any bracket or fraction counts as not multiplied out. So `y-2=(3x-18)/4` for `y-2=(3/4)(x-6)` stays right, as today.
  - **Every spelling the audit named is a test.** `aud2.mjs` prints them all for one checkout.
  - **B3's rule is the same;** its file moves only because it sits on B2.
  - **B6** is the practice screen: a part with no box of its own sends an unsolved inequality with the right solutions to the worked solution. Its file, `practiceLikeThis.js`, is new to this lane and **needs the integrator's go-ahead by name.**
  - **The sweep gives the same boxes as before,** and the same 436 answers stop being right (439 with B5's three). No key is refused. Solver Race is the same.
  - **Mutations:** B1 6, B2 25, B3 4, B4 6, B5 8, B6 4, all caught. Mutations that no test caught at first showed code that did nothing; it is gone.
  - **First load against main, group A included:** B2 -721 bytes, B3 -632, B4 -528, B5 and B6 -381; compressed with names held still -147, -98, -79, -22. Ledger exit 0 patch by patch; lint, build and budget exit 0. All nine patches apply on main `2e9ff54b9`.
  - **Running now:** the full platform suite on all nine patches, then twelve emulator suites. **Not run:** a browser check on a screen.

- **Finding, raised by audit one, not fixed: two kinds of box do not follow B2, B4 or B5.** A single-answer question of type `literal`, and a table cell, are compared without the setting that says an answer was typed. They would still take `2x>8` for `x>4`, `49=49` for `7^2=49`, and a point-slope line multiplied out. No shipped lesson has such a key; a teacher's own question could.

- **2026-12-23, about 05:00 UTC: group B is built as five held drafts, B1 to B5,** on main `e9327740c` with group A applied. Trees and sha256: `slice-patches/wip/README.md`. Nothing is applied anywhere.

  **What the owner would say yes to:**

  | Draft | The sentence |
  |---|---|
  | B1 | "Where a box asks for a simplified polynomial, one pair of brackets round a one-term answer, `(-12x^7)`, is right." |
  | B2 | "Where the answer is a solved inequality such as `m > 175`, the student must get the letter alone: a lesson says 'Solve it' and uses no try, and My Math Path marks it wrong." |
  | B3 | "Where a box asks for the equation after substituting, its solution, `x = 2`, is not the answer." |
  | B4 | "Where a box asks for `7^2 = 49`, `49 = 49` is not the answer." To know: every power in the key must be there, so `9 + 16 = 25` is wrong for a teacher's key `3^2 + 4^2 = 5^2`. |
  | B5 | "Where a box asks for point-slope form, `y - 2 = -4x + 24`, with the bracket multiplied out, is not the answer." |

  **The sweep, group A against group B** (214,631 answers, 3,886 boxes):

  | Draft | Boxes that gain a right answer | Boxes where a right answer stops being right | Keys refused |
  |---|---|---|---|
  | B1 | 10 | 0 | 0 |
  | B2 | 0 | 78: 37 in lessons, held with no try used; 41 on My Math Path, marked wrong | 0 |
  | B3 | 0 | 6: 5 in lessons, 1 on My Math Path | 0 |
  | B4 | 0 | 3, all on My Math Path | 0 |
  | B5 | 0 | 3, all on My Math Path (asked directly; the sweep has no such entry) | 0 |

  - **Every answer that stops being right is listed** in `checker-findings-build/group-b-right-to-wrong.txt`, 439 different ones. None of B2's has its letter alone. B3's are the solution, B4's the worked-out number, B5's the bracket multiplied out.
  - **30,000 random equations and inequalities, main against group B:** every change is one of those kinds. Two spellings also go: `7*7=49` and `7^2=49.0` for `7^2=49`.
  - **The sweep found a fault in my first B5,** which refused the key with its sides swapped. It is fixed and pinned.
  - **A correction to A3's words.** I had listed `+(-63)` as a constant written that way. It is a constant inside a sum, `n^2-2n+(-63)`, with a sign left to tidy, so B1 leaves it refused. The known-mistakes list goes from 19 answers to 10.
  - **One expectation moved in B1:** a lone `(x)`, refused since a code review in October. In B2 the words of `solverRace.test.mjs:556` move and no check does; the solver lane is told.
  - **Solver Race is the same** on 680 rounds and 3,600 answers. Tools, answer choices and keys in function notation are not touched, and neither are Q260, Q261 and Q271.
  - **Mutations:** 6, 22, 4, 4 and 6, all caught.
  - **First load against main, group A included, student and teacher homes:** B1 -249 bytes, B2 -607, B3 -518, B4 -503, B5 -380; compressed with names held still -80, -120, -72, -78, -25. Sign-in 0. B3, B4 and B5 each add to the patch before them and stay below main. B2 pays by writing one reader more tightly: 247,438 texts read the same.
  - **Ledger** exit 0 for each against the patch before it. Lint, build and budget exit 0.
  - **Server functions:** 101, in `checker-findings-build/server-functions.txt`.
  - **The first full suite found one thing to change in B2, and B2 to B5 are recut.** A test helper, `inequalityAnswersStated.mjs`, asks a box's grader whether a hint gives the answer away, and with B2 a hint could state `3 > 2k - 1` for `k < 2`. The helper now compares the solutions too, so it is as strict as before. No expectation moved and no product code changed.
  - **That first run:** 22,187 tests, 22,184 pass, 1 fail (the one above), 2 skipped. **Twelve emulator suites on the same product code:** 959 tests, all pass.
  - **Full platform suite on the recut, all eight patches together:** 22,187 tests, 22,185 pass, 0 fail, 2 skipped (the same two as in group A).
  - **Main is now `2e9ff54b9`.** All eight still apply.
  - **Not run:** a browser check on a screen.

- **2026-12-23, about 02:50 UTC: every change audit one asked for is in, on main `06dfdc163`.** Trees and sha256: `slice-patches/wip/README.md`. Still drafts.
  - **A1.** A bracket over 1 is a product to multiply out, so `3(2+√5)/1`, `3/1(2+√5)` and `-3(2+√5)/(-1)` are refused. The new reading runs only when main's reading refuses, so it can turn a no into a yes and never the reverse; `(2/1)√3/5` stays right. The hold now says "Write only one number, without brackets around it." The note has the issued-test paragraph for the owner.
  - **A2.** Commas are dropped only from the typed answer, and only when the key has no comma of its own outside brackets. Keys written `{,}` are covered too.
  - **A3.** All of −, – and — are read inside the brackets. The file's own copy of the spelling step is gone, which pays for it.
  - **The sweep:** 214,631 answers in 3,886 boxes, main against all three. 64 boxes gain a right answer (57 lesson, 6 My Math Path, 1 secure test). In 2,009 number boxes a typed point is held instead of marked wrong. Nothing right became wrong, every key is still right, and the screen and server never differ.
  - **Random answers, main against all three:** radicals 120,000, commas 150,000, polynomials 400,000: none right to wrong.
  - **Q260:** the 205,800 pairs still give the same verdicts as main.
  - **Mutations:** 17 of 17, 17 of 17 and 12 of 12 caught.
  - **First load against main, with file names held still:** A1 0; A1 and A2 -21 bytes; all three -229 bytes on the student and teacher homes, 0 at sign-in. Build and budget exit 0. Ledger exit 0 against each parent and main. Lint: no error.
  - **Applies** on top of `GRADER-READER-KNOWS-FUNCTIONS` with no conflict in a three-way apply; no test was run on that combination.
  - **Full platform suite, all three together (`38c4b91e3`, on main `06dfdc163`):** 22,167 tests, 22,165 pass, 0 fail, 2 skipped. The two skipped are the grade-export callable transaction tests, which skip themselves in this run.
  - **Twelve emulator suites, same commit:** 959 tests, all pass. callable-boundaries 101, canonical-persistence 35, challenge-finish 699, grade-authority 14, line-graph-launch 4, live-challenge-launch 11, my-path-journey 12, path-release 4, secure-exam-auto-finalize 11, secure-exam-navigation 26, test-cycle-certification 41, warmup-reopen 1.
  - **Main is now `44403d0d1`.** It changes none of these files and all three patches still apply, so there is no recut.
  - **Not run:** no browser check on a screen, and no full suite on A1 alone or on A1 with A2.

- **2026-12-23, about 02:30 UTC: the three drafts are recut on main `06dfdc163`, and none of them touches Q260.**
  - **Q260** (an answer such as `2/x + 1` is read in the normal order of operations; the integrator's side builds it). I graded 205,800 pairs of such answers and keys on main and with each draft: every verdict is the same. On main it is the `equivalentExpression` setting that takes `2/x+1` for `2/(x+1)`. No draft touches `equivalentExpression.mjs`, and neither does group B or the plan for group C.
  - **Why a recut.** GRADER-FUNCTION-NAME-FORMS merged into `answerEquivalence.mjs`, the file A2 changes. The code merged without a conflict; one ledger record needed both lanes' entries.
  - **The sweep on the new main** gives the same 64 boxes, nothing newly wrong and no key refused.
  - **First load against the new main:** A1 0, A1 with A2 -48, all three -1.
  - **Ledger** exit 0 for each against its parent and main; lint and build exit 0; mutations still 13, 14 and 7, all caught.
  - **The first suite run was stopped,** because it was testing the old main. Its first three shards had passed. It has started again on the recut.

- **2026-12-23, about 01:45 UTC: group A is now three stacked drafts, one question each.** Row 29 waits for its own answer, so it is its own patch. This replaces the earlier A2.

  | | A1: rows 9, 33, 13 | A2: row 11 | A3: row 29 |
  |---|---|---|---|
  | Product files | `simplestRadicalFormEquivalence.mjs`, `answerShapeGuard.js` | `answerEquivalence.mjs` | `simplifiedPolynomialForm.mjs` |
  | Boxes newly right | 7 | 18 | 39 |
  | Newly wrong, or a key refused | 0 | 0 | 0 |
  | First load against main, with those before it | 0 | -47 bytes | 0 |
  | Its own tests | 6 | 5 | 3 |
  | Mutations caught | 13 of 13 | 14 of 14 | 7 of 7 |
  | Ledger, against its parent and main | exit 0 | exit 0 | exit 0 |

  - **Fewer files.** `algebraicForm.mjs` and `equivalentExpression.mjs` are no longer touched. The saving now comes from three second copies of helpers inside `answerEquivalence.mjs`.
  - **The two readers rewritten or changed were compared with main's.** Bracket helpers: every text of up to eight characters from a small alphabet, 2,015,539 texts, no difference. Polynomial reader: 400,000 entries, 8,015 changed, each one pair of brackets round a simplified sum.
  - **A weak check, redone.** My earlier comparison for group B's inequality reader used a poor random generator that repeated itself. With a proper one it still finds no difference on 247,438 texts.
  - Trees and full sha256: `slice-patches/wip/README.md`. All three apply on top of the new-courses lane's two grader patches.
  - **Running now:** the full platform suite on A3 (with A1 and A2) and on A2 (with A1), then twelve emulator suites on A3. A1's code is what its full suite ran on.

- **2026-12-23, about 01:35 UTC: both drafts are recut on main `5f52032a5`, and still drafts.** The code is identical to the cuts whose full suites ran.
  - **Why they are not delivered.** The integrator's yes names two of the six product files, `answerEquivalence.mjs` and `algebraicForm.mjs`. This lane needs each file named. The other four, both of A1's among them, are asked for. The decisions page has no answer from the owner on rows 9, 11, 13, 29 or 33.
  - **On the new base:** A1 tree `c92a1693c`, A2 tree `62fcc1f5c`; sha256 in `slice-patches/wip/README.md`. Ledger exit 0 for each against its parent and against main; lint and build exit 0; first load 0 bytes for A1 and -5 for A1 with A2.
  - **The emulator suites that reach the graders are running;** their counts follow here.
  - **The owner's answers of tonight:** Q247 (equal formulas on literal questions), Q248 and Q249 (capitals). Neither draft meets or contradicts them. `algebraicForm.mjs`, `simplestRadicalFormEquivalence.mjs` and `simplifiedPolynomialForm.mjs` each lower-case letters themselves, which matters to whoever builds Q249.

- **2026-12-23, 01:25 UTC: A2's full platform suite found one thing to change, and A2 is recut.** New tree `0de016a43`, sha256 `6ff2d683…a7bf`. No product code changed in the recut.
  - **Counts,** on tree `32835dc3c`: shards of 5,471, 5,506, 5,501 and 5,641 tests, 22,119 in all: 22,116 passed, 2 skipped, 1 failed. A container restart cut shard 4 off part-way, so shard 4 was run again from the start.
  - **The failure was A2's own:** `gradingParityRealItems.test.mjs`. The repository keeps a list of known checker mistakes, each of which must still happen. Row 29 is on it, and A2 fixes 39 of its 58 answers. The entry now names only the 19 that are left: one term in brackets, and a constant written `+(-63)`.
  - **Row 29 needs its own yes.** That entry, from an audit on 28 November, left the case for the owner's ruling. The triage page now asks it separately.
  - **After the recut:** that test file, A2's own tests and the writing standard, 28 of 28 pass; the full real-item audit exit 0, with no disagreement between screen and server; ledger exit 0 against A1 and against main. The grader fuzz, run on `32835dc3c`, gives the same output as on A1. The full suite was not run again: the recut changes one list file and one note.
  - Both drafts apply on main `5f52032a5`.

- **2026-12-22, 23:46 UTC: A1's full platform suite is clean.** Run on tree `5f4caac37`, four shards one after another: 5,366, 5,609, 5,461 and 5,676 tests, 22,112 in all.
  - 22,108 passed, 3 were skipped and 1 failed: `testsAffected.test.mjs`, which reads 80 past merges. This clone held too few, and it failed the same way on plain main. With 600 more commits fetched, that file passes on both, 5 of 5.
  - The 3 skipped: one needs a commit this clone did not have; two are the "real callable" tests, which print no reason.
  - Both drafts still apply on main `870b3d781`. None of the six files changed there.
  - **Not run on A1:** the emulator suites and a real browser. **A2 and group B** have not had the full suite.

- **2026-12-22, 22:25 UTC: A1's heavy runs, and group B at no cost to the first load.**
  - **A1:** lint exit 0, build exit 0, first load 0 bytes by content, budget check exit 0. The full platform suite is in the entry above.
  - **Server functions:** A1 reaches 97 and A2 reaches 102, by the release tool's import graph. The names are in `checker-findings-build/server-functions.txt`.
  - **Group B's draft now takes 5 bytes off the first load** (it added 69). The one-letter inequality reader is written more tightly; 247,438 texts read the same as before. It is in scratch only.
  - **Group B would move one existing expectation:** `solverRace.test.mjs:556` pins that lessons and My Math Path accept an unsolved inequality. It guarded the scope of the 17 December change; it is not a ruling of its own.
  - **Group B reaches further than I first said:** up to 20 domain and range answers inside tools. Both points are on the owner's page.

- **2026-12-22, later: A1 and A2 are ready in scratch, and group B's owner page is written.** Nothing is cut.

  | | A1: rows 9, 33, 13 | A2: rows 11, 29, on top of A1 |
  |---|---|---|
  | Files | `simplestRadicalFormEquivalence.mjs`, `answerShapeGuard.js` | `answerEquivalence.mjs`, `simplifiedPolynomialForm.mjs`, `algebraicForm.mjs`, `equivalentExpression.mjs` |
  | Base | main `3c11bfcef` | A1 |
  | Tree | `5f4caac37` | `0de016a43` (was `32835dc3c`) |
  | sha256 | `a60574ec7d798a85aba9fa62d780e77b51b55896d140ab72a8ec723963236d56` | `6ff2d683690e57c30634c5117197bb2480a86a0a36f4482ba70bd3366b48a7bf` |
  | Newly right | 7 boxes | 57 more |
  | Newly held (wrong before) | 2,009 number boxes | 0 more |
  | Newly wrong, or a key refused | 0 | 0 |
  | Its own tests | 6 | 7 |
  | Mutations caught | 13 of 13 | 15 of 15 |
  | First load, both homes, against main | 0 bytes | -5 bytes |
  | Switch ledger | exit 0 | exit 0, against A1 and against main |
  | Existing tests | 32 files, 395 pass, 0 fail | with A1: 165 files, 1,984 pass, 0 fail, 1 skipped |
  | New-courses lane's two patches | touches neither of their files; applies on top | shares two files; applies on top |

  - One expectation moved, in A1, with its reason beside it: `7(3-√7)/2` and `7/2(3-√7)`.
  - Two mutations in A1's first round were dropped: one showed a line that did nothing, now removed; the other cannot change a verdict.
  - **Not run at that time:** the full platform suite, the emulator suites, a real browser.
  - **Group B:** `docs/plans/2026-12-22-solved-inequality-owner-page.md`. 78 boxes. The draft adds 69 bytes to the first load, still to be offset.
  - **Correction to my first message to the lead:** an unsolved step is not a right answer in Solver Race. It earns part credit. The owner required solved form there on 17 December.

- **2026-12-22: the triage page is written.** `docs/plans/2026-12-22-checker-findings-triage.md`.
  - All 25 rows reproduce on main `3c11bfcef`.
  - Group A works in a scratch copy: 64 boxes newly take a right answer, none loses one, and the first load is 5 bytes smaller.
  - **Another lane is in the same files.** The new-courses lane's GRADER-FUNCTION-NAME-FORMS changes `answerEquivalence.mjs`, and its GRADER-READER-KNOWS-FUNCTIONS changes `algebraicForm.mjs` and `factoredPolynomialExpressionEquivalence.mjs`. Group A applies on top of both with the same results.
  - Existing tests on the scratch copy: 155 test files that reach the changed modules: 1,818 tests, 1,817 pass, 1 fail. The one is the row 9 expectation that must move
  - **Not run:** the full platform suite, lint, the switch ledger, the emulator suites, a real browser.
  - **Waiting for:** the go-ahead on group A's files, and the owner's answers.

## Scripts

In `docs/handoffs/lanes/checker-findings-build/`, all read only. Set `MM_ROOT` to a checkout with `node_modules`.

| Script | What it does |
|---|---|
| `reproduce.mjs` | Every row, with its key; output in `reproduce.out.txt` |
| `dump.mjs <shard> <shards> <out>` | The sweep's verdicts for one checkout. Run it on two and compare with `cmp.py` |
| `wide.mjs` | The narrower counts; output in `wide.out.txt` |
| `raceproof.mjs`, with `race.mjs` | Solver Race's verdicts, part credit and step counts as one fingerprint; run it on two checkouts |
| `csi.mjs <old checkout> <new checkout>` | The one-letter inequality reader, old against new. `D` names the folder with the sweep's output |
| `toolkeys.mjs` | Solved inequality keys inside tool questions |
| `fnsel.mjs <base> <head>` | The server functions a change reaches. Run it from the root of a checkout |
| `spf.mjs`, `brk.mjs <old checkout> <new checkout>` | The simplified-polynomial reader, and the bracket helpers, old against new |
| `eqs.mjs`, `eqfuzz.mjs`, `cmpd.mjs`, `csib.mjs`, `spf1.mjs` | Group B: every equation box; random equations and inequalities; the compound and one-letter inequality readers; one term in brackets |
| `mutations/run.py <checkout> <list>` | Runs a list of mutations and says which the tests catch |
| `q260.mjs <out>` | Verdicts on answers such as `2/x+1`, to compare two checkouts |
| `lib.mjs`, `lib-path.mjs` | The answer-checker lane's harness, copied unchanged |

`dump.mjs` and `wide.mjs` need `scripts/lib/answerCheckerSurvey/` from `claude/lane-answer-checker-survey` in that checkout. `wide.mjs` was run on a scratch copy with the trial changes behind switches; on plain main, every "fixed" or "after" figure equals the "before" one.
