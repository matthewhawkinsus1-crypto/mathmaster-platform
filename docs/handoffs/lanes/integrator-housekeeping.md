# Lane: integrator housekeeping

Brief from the integrator lead. Branch `claude/lane-integrator-housekeeping`, cut at
origin/main `fb879ab`. No pull request, merge or deploy from this lane.

## Plan

1. LEDGER-HISTORY: move the ON THE BASE switch-ledger entries of merged pull requests
   into `docs/plans/switch-ledger/on-main/pr<N>.json` with hashes; patch for main.
2. ROSTER-CREATE-TRACE: read-only report on browser writers of `grades/{studentId}`
   (`docs/plans/2026-12-19-roster-create-trace.md`); nothing for main.
3. PERF-DRIVER: diagnose `tests/browser/studentRuntimePerformance.mjs` at its hint step;
   a test-only patch only if the driver is stale.

## Status

| Job | State | Deliverable |
| --- | --- | --- |
| 1 LEDGER-HISTORY | done, patch for main (re-issued with the spine's bytes) | `slice-patches/ANSWER-HISTORY-TEST-ISOLATION.patch` (2 commits, tests only; cut on main 0d98233, after #847) | `0d98233056b03db7fdeea55a601d1b518bde6fb8` | `2d905033fb1280423d0a6aa2535fde581a30f062`, `d997368095fd2e39233972377a491f20b2981b75` | `b7f031c6cd94a033f5a31805a1f66bd1cddf3126` | `5ea7424793c7e0539301eb0dee31d4ad697ce6d8e04147e74d63b3cd0a37dff9` | (1) reduction test: reproduced on main, red before / green after (a stray 2026-27 record: `reduced 2, expected 1`, and that record cut to its first attempt); capture + reduction files together 20 runs in a row green (8/8 each); mutations red (store reducing another year: 3 tests red; re-reducing an already reduced record: 1 red); (2) My Path mask: 2.959% of 1,000,000 Firestore auto-ids escape the digit rule ((52/62)^20 = 2.966%), a run of the test fails 5.8%; reproduced every time with Firestore's id maker giving letters only, red before / green after; a different ordinary string in one run still red (digit-free and ordinary ids); the file 30 runs in a row green; `npm run test:challenge-finish` whole 664/664; `npm run test:my-path-journey:emulator` 12/12; lint exit 0; `git am` on 0d98233 gives the same tree. |
| `slice-patches/LEDGER-HISTORY.patch` (cut on main 870565b, after #846; the spine's bytes for 16 files) | `870565b4ee1b5808dd33bb4ae625cc343aa15c2c` | `5b7d7c5b7a485f08b7847ec5934f66c26c117f4f` | `98455f2349fdaf3106c70a32c299f51695cabf7a` | `b271704afb04abe8a90c3fb458461efcc92c00d07c3a0e9a6c568ddad9d1c5c4` | ledger re-run on 870565b before moving: the same 578 entries ON THE BASE as at fb879ab (#846 added none); after: exit 0, 0 ON THE BASE; the 16 files pr786–pr814 are the spine's (`b2c80c319`) bytes and hashes, entry for entry the entries moved; the other 20 as first cut; `switchLedger.test.mjs` 14/14, red with one box changed in pr805 (spine bytes), pr789 and pr843; `test:platform` in four shards, two at a time: 5319 + 5435 + 5467 + 5339 pass, 0 fail; `git am` on 870565b gives the same tree. Replaces the cuts on fb879ab (`a0aa66af`, `aac98290`). |
| `slice-patches/WORKED-EXAMPLE-LAZY.patch` (6 commits, PERF-DRIVER's first; cut on main 870565b) | `870565b4ee1b5808dd33bb4ae625cc343aa15c2c` | `ef9e4b8cda661ef63d2811a873bda1d9e5a33e5e` | `515cdf2a750483a362b21009f40921e8c84a7bb1` | `705b44dc6ad7f3a61fdae2dec9dd6ac18f1697a21c212d994b6892741636d0d9` | lint exit 0 (no new warning in a changed file); `npm run build` + `check-first-load-budget` within baseline (signIn 133.7 KB, studentHome 690.5 KB, teacherHome 801.6 KB gzip); `build:firebase` exit 0; `test:platform` four shards, two at a time: 5493 + 5228 + 5712 + 5136 pass, 0 fail (at `a903f39cd`; the last commit changes the browser driver only, and the 8 platform tests that read it or the fix ran again green, 87/87); ledger exit 0: 19 hunks in 3 files, all (d), none without a box; `workedExamplePlayedWhenWanted.test.mjs` 4/4, red under each of 5 mutations (played eagerly, option dropped, rule always true, examplePlayer ignoring the option, kept-played flag not set on open); `stepAlgebraReplayOnce.test.mjs` 3/3 over 922 examples, red when the solved-answer key drops the right side; journeys `workedExamplePlayer`, `stepAlgebraReplay`, `feedbackTeaches`, `feedbackTeachesHintPlace` all pass; the driver in counts mode, both devices: the flow finishes; exit 1 only for the auto-open step's budget (agreed: stays red), numbers in Job WORKED-EXAMPLE-LAZY below; `git am` on 870565b gives the same tree. No grading file, `.github` or `ciAreas` touched. |
| `slice-patches/PERF-DRIVER.patch` | `fb879ab893bfe871c5006405d9b5b05aeb579481` | `c10f6a9ff5e36c877ed44b642c13e31757d32662` | `c06cfe9dbabf7631274884ea69ddfcfcebe89917` | `6c4d21051d2579efa73c94ad4a9d0847013add602722baf30d6cb40a4dc83892` | driver on a production harness build of main, both devices, timing+counts: flow finishes (hint, hint-reveal, read-aloud, offline, online, clock-tick, clock-tick-class-ends all measured); mutant build with HintPanel's "Show a hint" a no-op: flow stops at hint-reveal (red); the 6 platform tests that read the driver 80/80; oxlint on the file exit 0; `git am` on origin/main gives the same tree |
| 2 ROSTER-CREATE-TRACE | done, report only | `docs/plans/2026-12-19-roster-create-trace.md` |
| 3 PERF-DRIVER | done, test-only patch for main + a CI proposal | `slice-patches/PERF-DRIVER.patch` |

## Patches

| Patch | Base (origin/main) | Commit | Tree | sha256 of the patch | What ran |
| --- | --- | --- | --- | --- | --- |
| `slice-patches/LEDGER-HISTORY.patch` | `fb879ab893bfe871c5006405d9b5b05aeb579481` | `a0aa66af6d63d8c39193a247787f6a20966587ff` | `a59b5ca888bf3ac1ad1796b0497957acd32d943c` | `820d7f8a249ce6c9bbf82005d1e08b0c02914271315d0f0ede85bb70ddd0583d` | `npm run ledger:switches` exit 0, 0 ON THE BASE (578 before); `switchLedger.test.mjs` 14/14, red (1 fail, "pr843.json was changed") with one moved entry's box changed c→e; `npm run test:platform` 21556 pass, 0 fail, 3 skipped; `git apply --check` + `git am` on origin/main gives the same tree |

## Job 1, LEDGER-HISTORY

Main's ledger at `fb879ab` listed **578** entries ON THE BASE, not only #835, #842 and #843:
the records of **36** merged pull requests (#786 to #843) had never been moved. All 578 are moved,
one file per pull request, `docs/plans/switch-ledger/on-main/pr<N>.json`, with 36 hashes added to
`ON_MAIN_SHA256`. Every live record file is then empty and is removed (as `be139de` did on 2026-12-15).
The patch touches only `docs/plans/switch-ledger/**` and that test's hash list. pr777, pr778, pr784
and pr785 are unchanged.

How each entry was assigned, without guessing. For each live record file, the script walks main's
first-parent history from newest to oldest. Each entry is filed under the merge that last introduced
its exact line: the line is in the merge, not in the merge's first parent, with trailing commas removed
as `splitAtBase` removes them. A second check found every one of the 578 lines in that pull request's
head (the merge's second parent). None came from a commit that was not a pull request merge. Counts:
#786 7, #787 2, #788 30, #789 82, #791 23, #792 44, #795 5, #798 4, #799 3, #805 45, #806 9, #807 11,
#808 13, #810 4, #812 6, #814 1, #816 6, #818 1, #819 32, #821 54, #822 7, #823 18, #824 13, #825 3,
#826 8, #827 5, #828 14, #829 15, #831 2, #832 22, #833 3, #835 16, #837 4, #839 7, #842 17, #843 42.
(#790 and #815 have no live entries. #815's entries were pruned by #825, and five of #821's by #832.
Entries pruned on main are not kept, and each file's `about` says so.)

Owed / for the integrator:
- The ledger document (`docs/plans/2026-12-11-what-changes-with-every-switch-off.md`) has a short
  history paragraph per merged pull request (as `be139de` added for #784 and #785). This patch adds
  none, because the brief limits the diff to `docs/plans/switch-ledger/**`. Say if you want that
  paragraph written as a separate documents-only patch.

## Job 2, ROSTER-CREATE-TRACE

Conclusion **(a)**: no browser path creates `grades/{studentId}`. The six browser writers of the row
(one by a student, five by teachers) are all `update`s, and an update fails when the row is missing.
At sign-in, a student whose row is missing is refused, and nothing is written. The Chrome extensions
have no Firebase SDK; they go through bridges in `src/` to callables. Only the server creates the row
(`createStudentAccount`). So `allow create: if false` would break nothing in the app or the extensions.
Rules tests that assert a client create succeeds would have to change; they are not checked case by case.

Corrections and side findings, all in the report:
- `rosterCreateNamesOnlyItsCreator` is only in `firestore.rules.district-draft`. Deployed rules allow
  any `teacher()` to create a row.
- The server's `linkClassroomRosterBatch` (`functions/classroomFunctions.js:1030`) uses `set` with merge on
  old students and does not check they still exist. It can write a stub row for a deleted student.
  This is a server path, outside Q17.

Nothing changed in the rules or the code.

## Job 3, PERF-DRIVER

**Where it stopped, and why.** On main (`fb879ab`) the driver was run as its header says: a
production harness build, `serve-static-spa` on 5303, chromebook, timing. Its first 21 steps pass,
through `workview-close-again`. At `hint` it presses the work bar's Hint and waits up to 30 s for
"Which operation is applied to x last" in `.mathmaster-question-engine`. That ends in
`page.waitForFunction: Timeout 30000ms exceeded`, the flow stops, and the driver exits 1.

A probe of the page shows why, on both devices:
- After the bar's Hint, the hint panel is open at the top of the work (`.mathmaster-top-panel-row`)
  and reads "A hint points you at the next move without giving the answer … Show a hint". No hint
  text is shown yet.
- After the panel's "Show a hint", the text is in the question engine.

So the product changed on purpose: Hint opens the panel ("Opened from the bar, the panel opens at
the top", FB10, `src/QuestionEngine.jsx`), and `HintPanel.jsx` reveals the hint. A student can reach
the hint in two presses. The driver was out of date, not the product.

**The fix (test file only).** `hint` is now the bar's press, ready when the top panel is open (or the
hint text is shown, for an older build). A new `hint-reveal` is the panel's "Show a hint", ready when
the hint is on screen. It is skipped when a build shows the hint on the first press. No earlier
measurement is removed, and the steps after the hint, never reached before, now run too.

**Found once the flow finishes (not the driver's, not fixed).** In a counts run with `PERF_DIST`, both
devices report "Next to Step Algebra ran mathjs parse 302 times (budget 100)", so the driver still
exits 1 on main. This is a product-performance budget, unrelated to the hint. Whoever owns Step
Algebra performance should decide whether it is a regression or a stale budget. A timing run (no
counts) exits 0.

**Does any workflow run it? No.**
- No file in `.github/workflows` names `studentRuntimePerformance`, `vite.production.config` or a
  production harness serve. `work-view-browser-matrix.yml` runs only `npm run certify:performance:load`,
  another script.
- `ciDriversInTheirArea.test.mjs` holds only drivers a workflow already runs.
- `pass3BrowserDriversInCi.test.mjs` pins its own list, and this driver is not on it.

So it ran by hand only, which is how the stop went unseen (the same story as the twenty pass-3
drivers that file was written for).

**Proposal for the integrator (not wired; .github is yours).** The smallest way this would have been
noticed is one job that checks the flow finishes:
- Build the production harness, serve it, and run
  `DEVICES=chromebook MODES=timing node tests/browser/teacherWorkflow/studentRuntimePerformance.mjs`
  without `PERF_DIST`.
- A timing run fails only when the flow cannot finish. It applies no machine-dependent budget, so it
  is not flaky on runner speed.
- Put it in the workflow that already runs `certify:performance:load` (`work-view-browser-matrix.yml`).
  Add `tests/browser/teacherWorkflow/studentRuntimePerformance.mjs`,
  `tests/browser/teacherWorkflow/studentRuntimeLesson.js` and
  `tests/browser/teacherWorkflow/vite.production.config.mjs` to that workflow's area in
  `scripts/lib/ciAreas.mjs`, so `ciDriversInTheirArea.test.mjs` holds it.
- The counts budgets (including the mathjs one above) should stay a by-hand certification until
  someone settles them.

## Owed

- The ledger document's per-pull-request history paragraph, if wanted (job 1).
- The CI job above, if wanted (integrator's to wire).
- The mathjs parse budget on Next to Step Algebra, to its owner (job 3 finding).

## Follow-ups from the integrator (2026-12-19)

- LEDGER-HISTORY re-issued with the spine's exact bytes for #786–#814 (row above). The per-pull-request
  history paragraph is not wanted. The CI job for the driver is not to be wired by this lane.
- The mathjs finding: `docs/plans/2026-12-19-step-algebra-parse-count.md` (read-only). About 200 of the
  302 parses come from QuestionEngine building the worked example's Step Algebra replay during render
  (`similarExample` → `workedExampleFor` → `familyReplay`). That takes 260–315 ms of a 570–640 ms long
  task on Next at 4× CPU, on both devices. The count went over the budget at #600 (`a1b4b97d9`,
  2026-11-22): 92 parses just before, 302 at the merge. Smallest fix, not made: build only the cheap
  form (`asReplay: false`) in render and the replay in idle time. A flag that builds the replay only
  when the example can open by itself was tried in a scratch build and did not help here (302, and 432
  with one variant). Also: the budget's simplify counter has been blind since #624.

## WORKED-EXAMPLE-LAZY: stopped, no patch (2026-12-20)

The brief asked for this: build the Step Algebra example's replay only when the student opens it, so
that Next onto the driver's Step Algebra question is back under its parse budget of 100. It also said
that nothing a student sees may change. **On the driver's question both cannot hold without touching
the solver, which is a grading file, so I stopped as the brief says.**

What I measured on main 870565b, with PERF-DRIVER applied:
- **The question is the first one on its skill, on Classwork, so its example opens by itself on
  arrival.** A scratch logging build shows `newSkill: true`, `exampleOpensNow: true`, then
  `workedExampleShown: true`. A MutationObserver shows the pop-up (`[data-example-dialog]`) in the same
  commit as the question: 554–570 ms after Next on the Chromebook profile, 474–797 ms on the phone. The
  student is shown the example on arrival, so its replay is needed on arrival.
- **Playing the replay once costs 210 parses** (176 ms in node, cold; 65 parses warm). The unplayed
  form (the sibling's text steps) costs 0. The board's own parses (about 84) come on top. So whenever
  the replay is built before the question and pop-up are on screen, the budget of 100 cannot be met.
- **The draft fix, `playStepAlgebra`** (saved as
  `docs/handoffs/lanes/integrator-housekeeping-worked-example-lazy.draft.diff`, not for main), plays
  the example only when it is opened, opens by itself, may open on a fade turn, or once the question is
  closed. It keeps availability, content and timing identical. On this question it changes nothing: 302
  parses, and question and pop-up arrive together at 586–655 ms (Chromebook), the same as today. It
  would help every Step Algebra question whose example does not open by itself (Practice, later
  Classwork questions). I did not measure that, because the driver has no such question.
- Moving the replay build to after the question paints would pass the driver's window. But the pop-up
  would then come about 0.2–0.3 s after the question instead of with it, and the main thread would stay
  busy meanwhile. That changes when the example appears, so I did not do it.

Ways forward (the owner's or the integrator's call):
1. **Make the replay cheaper.** Most of the 210 parses are inside the solver,
   `functions/shared/serverGrading/stepAlgebraEquationVerdict.mjs` (`applyBalancedOperation`,
   `getEquationAnalysis`, `isSolvedEquation`), which is a grading file. One non-grading saving:
   `stepAlgebraReplay.js` plays the moves twice, once in `stepAlgebraMovesFor` and again in
   `replayStepAlgebra`. Sharing the first play would cut part of the cost. Even so, the board plus one
   play stays over 100.
2. **Let the example arrive just after the question.** This is a visible timing change, about
   0.2–0.3 s at 4× CPU; the content is unchanged.
3. **Take the draft as it is.** It is a real saving wherever the example is offered on request, and
   the driver stays red on its auto-open question.

**CI proposal (not wired; .github and ciAreas are yours).** It only makes sense once the budget can
pass, so it waits on the choice above:
- a job beside `certify:performance:load` in `work-view-browser-matrix.yml` that runs
  `OUT_DIR=dist-harness/runtime npx vite build --config tests/browser/teacherWorkflow/vite.production.config.mjs`,
  then `node scripts/serve-static-spa.mjs dist-harness/runtime 5303 &`, then
  `PERF_ORIGIN=http://127.0.0.1:5303 PERF_DIST=dist-harness/runtime MODES=counts node tests/browser/teacherWorkflow/studentRuntimePerformance.mjs`
  (both devices);
- area lines in `scripts/lib/ciAreas.mjs` for that workflow:
  `tests/browser/teacherWorkflow/studentRuntimePerformance.mjs`,
  `tests/browser/teacherWorkflow/studentRuntimeLesson.js`,
  `tests/browser/teacherWorkflow/vite.production.config.mjs`,
  `tests/browser/support/{functionCallCounts,appRenderMeasures,sharedCodeCalls,cpuProfileNames}.mjs`,
  `src/platform/supports/workedExample/**`, `src/QuestionEngine.jsx`, `src/StepByStepAlgebraCore.jsx`,
  `functions/shared/algebra/**`.

A side note from the counts run with the draft: on the phone, "the middle Submit rendered App 5 times
(budget 4)" appeared once. I have not seen it on main's runs, and it was not reproduced or explained;
the draft does not touch App.

## WORKED-EXAMPLE-LAZY, the build (2026-12-20): stopped again, with measurements

I built the design the integrator specified on main 870565b, with PERF-DRIVER first. The render
builds only the unplayed form (`playStepAlgebra: false`). The played example is built when the student
opens it, or at idle when it is wanted soon. An example that opens by itself waits for it. Practise
one like this waits for it. The whole diff, including the driver's simplify counter, is in
`integrator-housekeeping-worked-example-lazy.draft.diff`; it is not a patch for main.

**The driver's simplify counter, corrected.** It now also counts `simplifyExpression` in
`functions/shared/algebra/simplifyFirstMatch.mjs`, the single simplify run since #624. **On main the
true count is 62 simplifies on Next to Step Algebra (budget 5)**, the same as the #600 bisect.
Unchanged budget: main goes red on it as well as on parse.

Next to the Step Algebra question, counts runs. "On screen" means until the driver sees the question.

| Build | parse on screen (budget 100) | simplify on screen (5) | QuestionEngine drawn (5) | components (320) | Question first on screen (Chromebook) | Pop-up opens by itself |
| --- | --- | --- | --- | --- | --- | --- |
| main 870565b | 302 | 62 | 4 | 214 | ≈347 ms | ≈513 ms |
| played at idle (draft) | **92** | **5** | **6** | 307 (phone 295) | ≈101–133 ms | **≈720–860 ms** |
| played right after first paint | 302 | 62 | 5 | 256 (phone 246) | ≈100 ms | not timed |

Why no variant passes everything:
- **This question's example opens by itself on arrival** (Classwork, first question on its skill). Its
  replay is needed then.
- Main opens it in the same flush as the Step Algebra tool's own setup updates (`answerState`, the two
  undo controllers, `toolHints`, `toolDirections`): one render.
- Played at idle, those updates render first, on their own (3 renders), and the opening comes after.
  QuestionEngine is then drawn 6 times. **The pop-up appears about 200–350 ms later than today**, so
  "nothing else visible changes" does not hold.
- Played right after the first paint, the render count is back to 5. But the replay runs before the
  driver's readiness poll can (the main thread is busy), so the driver counts it on screen: 302 / 62.
- In this harness the auto-opened pop-up is closed about 35 ms after it opens by
  `tests/browser/teacherWorkflow/skipOpenedExample.mjs`, the journeys' stand-in student pressing
  "Skip to my question". That is the render after the opening, on main as well. It is not a product bug.

Measured but not delivered: on questions whose example does **not** open by itself, the draft builds
nothing extra on arrival. Opening "Try a similar one" then plays it in the press, so the pop-up opens
about one replay later (≈176 ms in node, more at 4× CPU), with no loading text. The driver has no such
question, so that was not measured in the browser.

What would let a fix pass without changing a budget number:
- a cheaper replay, which is inside the solver (`functions/shared/serverGrading`: a grading file); or
- accepting that the pop-up comes about 0.2–0.35 s later on Classwork first-on-skill Step Algebra
  questions, plus one exception for the extra render; or
- a different question in the driver, which changes what is measured.

All three are the owner's or the integrator's choice, not mine. No patch is cut.

## WORKED-EXAMPLE-LAZY: delivered (2026-12-20), as the integrator chose: (A) and (B)

**(A): a Step Algebra example is played when it is wanted.** QuestionEngine renders the example
unplayed (`examplePlayer.js` `playStepAlgebra: false`), which is there exactly where the played one is.
It is played in the render that needs it:
- **where it may open by itself:** on arrival, exactly as before, so the pop-up and the question still
  arrive together;
- **when the student opens it;**
- **once the question is closed;**
- **and from then on for that question.**

**(B): the replay works each answer out once.** The moves themselves were already played once:
`playedMoves`, a correction to my report of 2026-12-19, which said they were played twice. What
repeated was `isSolvedEquation` on the same equations and reading the sibling's equation twice. Both
are now kept, which takes one example from 210 parses to 190. The output is byte for byte the same over
922 examples.

**The driver.**
- The dead simplify counter now also counts `simplifyFirstMatch.mjs`'s run.
- A new step, `arrive-practice-tool`, comes after every existing step and is held to no budget. It is
  Next to a Step Algebra question in the Practice section (`rt-practice-tool`, "Solve 4x + 7 = 23.").
  On Practice the example is offered on request, as on every Step Algebra question a student meets
  except the first two on a skill in Classwork.
- Before it the student answers "Yes, I'm Back!" (the bell step had moved the clock on 55 minutes).
- No budget number and no existing step changed.

**Measured, main 870565b against the patch.** Counts are from counts runs, which slow the window, on
both devices with the same numbers. The long-task ranges below are from timing runs, 2–4 each.

| Step | main: parse / simplify on screen | fix: parse / simplify on screen | main: long task on Next (Chromebook / phone) | fix: long task on Next (Chromebook / phone) |
| --- | --- | --- | --- | --- |
| (i) arrive-practice-tool: example on request | 298 / 61 | **85 / 4** (within 100 / 5) | 227–227 ms / 200–275 ms | **107–153 ms / 95–157 ms** |
| (ii) next-to-tool: auto-open, Classwork, first on its skill | 302 / 62 | **282 / 48** (over 100 / 5: stays red) | 432–539 ms / 432–512 ms | 393–492 ms / 379–487 ms |

- What the long task on Next measures after the fix:
  - On (i) it is the question's own first render and its board: the board's own ~84 parses and the
    tool's setup.
  - On (ii) it is that plus the example's replay, which is still needed on arrival because the example
    opens over the question at once.
  - (B) takes about 20 parses and 14 simplifies off (ii). The rest of the replay is the engine's own
    moves (`applyBalancedOperation`, `getEquationAnalysis`), inside
    `functions/shared/algebra/algebraAstEngine.mjs`, which I did not touch.
- The one timing a student can feel go the other way: pressing "Try a similar one" on a question whose
  example was not played yet plays it in that press.
  - The pop-up with the example opens in **196–228 ms instead of 62–104 ms** (Chromebook and phone,
    timing runs).
  - Nothing else is shown meanwhile; there is no loading text.
  - Its content is identical: the same "Solve $5 x+3 = -32$ …" example, 5 slides, in both builds.

**CI job I propose (not wired; `.github` and `ciAreas` are yours).** A job in
`work-view-browser-matrix.yml`, beside `certify:performance:load`, with `browser: "true"` setup:

```
OUT_DIR=dist-harness/runtime npx vite build --config tests/browser/teacherWorkflow/vite.production.config.mjs
node scripts/serve-static-spa.mjs dist-harness/runtime 5303 &
for i in {1..60}; do curl -fsS http://127.0.0.1:5303/tests/browser/teacherWorkflow/index.html >/dev/null && break; sleep 1; done
PERF_ORIGIN=http://127.0.0.1:5303 PERF_DIST=dist-harness/runtime MODES=counts node tests/browser/teacherWorkflow/studentRuntimePerformance.mjs
```

It runs both devices, about 6 minutes here. Its deterministic budgets are QuestionEngine and component
renders per key, Submit and Next, the clock ticks, App's own renders, and the mathjs counts on Next to
Step Algebra. It is red today only on that last one, the auto-open step, until the owner decides what
that step should hold. Until then it could run as a non-required job, or with that one finding
reported, not failed. Either way, not by lowering the number.

Area lines for that workflow in `scripts/lib/ciAreas.mjs`:
- `tests/browser/teacherWorkflow/studentRuntimePerformance.mjs`
- `tests/browser/teacherWorkflow/studentRuntimeLesson.js`
- `tests/browser/teacherWorkflow/vite.production.config.mjs`
- `tests/browser/support/functionCallCounts.mjs`, `appRenderMeasures.mjs`, `sharedCodeCalls.mjs`,
  `cpuProfileNames.mjs`
- `src/QuestionEngine.jsx`, `src/StepByStepAlgebraCore.jsx`, `src/platform/supports/workedExample/**`
- `functions/shared/algebra/**`

**When #847 (LEDGER-HISTORY) and this patch meet.**
- If #847 lands first, this patch's change to `docs/plans/switch-ledger/src/QuestionEngine.jsx.json`
  conflicts: #847 deletes that file (its entries move to `on-main/`). The resolution is the file holding
  this patch's 7 entries alone.
- The other two record files are new.

## ANSWER-HISTORY-TEST-ISOLATION (2026-12-20)

**1. `tests/integration/studentAnswerHistoryReduction.test.mjs`.**
- **The problem.** `reduceEndedAnswerHistory` reaches every unreduced record of an ended school year
  in the collection. `test:challenge-finish` runs every file at once on one emulator.
- **Reproduced on plain main.** A throwaway file left one record as the capture file writes it
  (2026-27, two attempts, not reduced):
  - The clock test failed: `reduced` was 2, expected 1.
  - That other record was cut to its first attempt. The capture file asserts two attempts on its own
    record, so **it can fail from the other side too**.
- **The fix, tests only.** Every record this file writes carries a district no other file uses
  (`answer-history-reduction-test`). The clock test and the two no-school-year tests pass it as
  `walkDistrict`, the scoped job walk's own filter. The scheduled-job test runs as shipped, unscoped.
  On the real clock nothing has ended before 2027-05-22, so it reads and writes nothing.
- **Still owed from 2027-05-22.** From that date the scheduled-job test will reduce every 2026-27
  record in the collection, so it needs scoping before then, for example with
  `standInDistrictTenancyForTest({ scopeJobWalks: true, requestDistrictFromAccount: true })` inside
  that district's pass. Not done: it cannot fail before that date.
- **Assertions.** Every one is as it was; the counts are exact (`=== 1`, `unknown === 1`,
  `unknown === 2`).

**2. `tests/integration/myPathJourney/pathAnswerHistory.test.mjs`.**
- **The cause.** `MADE_UP` needs a digit, and a Firestore auto-id has none 2.96% of the time
  (measured). There are two session ids per run, so a run fails about 5.8% of the time.
- **Which ids the pattern masks.** In a real run it masks the code's own prefixed ids (`ev_…`, `qi_…`,
  `submission_…`, `pathlock_…`), and the run's Firestore auto-ids, which are its 2 session ids. Only
  the auto-ids can be digit-free.
- **The fix.** Each run collects the ids Firestore made up in it: the document ids of that shape that
  were not there after the seed, so a fixed id is never masked. It masks those exactly; the pattern
  stays for the prefixed ones.
- **No other test uses a digit rule.** `studentAnswerHistoryCapture.test.mjs` masks document ids by
  `AUTO_ID = /^[A-Za-z0-9]{20}$/`, without a digit, and masks no ids in values.
