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
| 1 LEDGER-HISTORY | done, patch for main (re-issued with the spine's bytes) | `slice-patches/LEDGER-HISTORY.patch` (re-issued 2026-12-19: the spine's bytes for 16 files) | `fb879ab893bfe871c5006405d9b5b05aeb579481` | `aac98290d8117b989ac7e61f41659d8c3bf55a04` | `389fc5c021c4caa808578e0236fc92a4e5ff3c22` | `aaa1b99a560d0afec17b18e9a76d81ec771a41c1307cadc66dc09a253e2aef64` | the 16 files pr786–pr814 are `origin/claude/district-platform-phase2` (`b2c80c319`) byte for byte (`git diff` against it empty), each holding exactly the entries this lane moved (entry for entry: same count, same entries, same head, base and ledger; only `about` differs from the first cut); their spine hashes in ON_MAIN_SHA256; the other 20 files as first cut; `npm run ledger:switches` exit 0, 0 ON THE BASE; `switchLedger.test.mjs` 14/14, red with one entry's box changed in pr789.json (spine bytes) and in pr843.json (this lane's); `npm run test:platform` 21557 pass, 0 fail, 2 skipped; `git am` on origin/main gives the same tree. Replaces the first cut (`a0aa66af`, tree `a59b5ca8`, sha256 `820d7f8a…`). |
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
