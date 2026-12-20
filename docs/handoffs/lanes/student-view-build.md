# Lane: the student view build

Branch `claude/lane-student-view-build`. Led by the builder lead. It was cut from `main` `10052c787` (#844), then main was merged in by merge commits, never a rebase: `7001f5fb6` (#843) in `64aa1a6b`, and **`fb879ab89` (#845) in `ac705f92`**.
This builds the student view redesign the owner approved on 14 December ("Go with all 8", "Go with all 4") and said to build ("Start the UI build").

Nothing here is deployed. Nothing writes to production data. Nothing the current district sees changes.

## Where it stands (19 December, 23:10 UTC)

**BUILD for slices 0, 1a, 1b and 1c.** The integrator wrote it at 19:35 UTC, with six conditions (`docs/handoffs/district-platform-lead.md` on `claude/district-platform-phase2`); the builder lead passed it on at 19:41 UTC.

The order:
1. Slice 0.
2. Slice 1a, alone.
3. After 1a is delivered, **wait for its audit before 1b**.

`NEW_STUDENT_VIEW` stays `false` in every patch.

**Code for slices 0 and 1a is written, tested and pushed.** Neither is delivered yet: each delivery waits for its whole run on base `fb879ab89`, and none of those runs has finished (see "The whole runs").

## The deliveries (base `main` `fb879ab89`)

| Patch | Slice | Commits on this branch (made on `7001f5fb6`) | Tree when applied to `fb879ab89` (`git am`) | sha256 of the patch file |
| --- | --- | --- | --- | --- |
| `slice-patches/SV-0.patch` | 0: the runtime driver measures Grades (`open-grades`, `open-grades-teams`) and 360x740 and 430x932. No product code | `d59879a2` | `e2e47de1a69421961d01b8d3fc9eb52ed6c60bef` | `1258dc2ebe2a098f3f84de0397093eeb5fb3dc4f62e9259b00b6309c89bb99e8` |
| `slice-patches/SV-1a.patch` | 1a: the switch, the one `define` entry, the fold, `studentFrameSlot.js`, the opt-in and the link, the boundary, a chrome that draws nothing yet; tests; ledger records and notes | `728600d2`, `5a17f907` | `9ad9b1d4b531e9df53d2aff101d39a307f7f3c99` | `f3164cd8bd2ccc673ed2d9fd378ce22b1a9aa498ced33b5ae4434d7aebe5e901` |

Each patch was made with `git format-patch --base=fb879ab89 fb879ab89..HEAD`, in a worktree of `fb879ab89` where `git am` had applied that slice's commits. **Each applies to `fb879ab89` alone**: SV-1a does not need SV-0. The commit ids inside a patch belong to those scratch worktrees. The tree above is the identity to check.

### What each slice has already shown (on `7001f5fb6`; #845 changed none of these files)

**Slice 1a:**
- **Off, byte for byte `main`.** Two exact builds were made from two worktrees set up alike, one of main and one of main plus SV-1a (`slice-patches/runner/exactbuild.sh`, the stamp `budget:exact` uses). `diff -r` found **no difference in any file**, the manifest included.
- **`npm run budget:exact`, off:** `signIn` 133.7 KB in 19 files, `studentHome` 690.5 KB in 193, `teacherHome` 801.5 KB in 232, within the baseline, exit 0.
- **`npm run budget:exact`, on** (the switch flipped in a scratch copy only): 133.8, 691.5 and 802.5 KB in the same 19, 193 and 232 files, exit 0.
- **On, exact gzip bytes per path** (`slice-patches/runner/exactbytes.mjs`): `signIn` +174, **`studentHome` +990**, `teacherHome` +982. App's own file is +2,008 raw and +836 gzip.
- **Switch ledger:** `npm run ledger:switches` exits 0, with 7 hunks in 5 files, all box (b). Notes: `docs/plans/switch-ledger/notes/student-view-build.md`.
- **The switch's row** is in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md` ("The switches", and `vite.config.js` under "Outside functions/ and src/"). `switchLedger.test.mjs` passes.
- **New tests**, all passing:
  - `tests/platform/newStudentViewFold.test.mjs` (4): the switch is false, the define, the fold's one shape, and the slot leaves nothing behind;
  - `newStudentViewOptIn.test.mjs` (7): includes "not opted in, opens the link, is opted in on the next load";
  - `studentFrameSlot.test.mjs` (3): React is mounted in node. A half-typed answer, the same field and its focus survive the chrome arriving, failing to download, and throwing. A crash clears the opt-in; a failed download does not.
- **The 20 mutations**, each run and seen red, with the test that caught it. Every one was applied to the source, its test run, and the source restored:

  | # | Mutation | Test that went red |
  | --- | --- | --- |
  | M1 | the switch on | the fold test, test 1 |
  | M2 | the `define` line removed | the fold test, test 1 |
  | M3 | the shell function renamed, as a wrapper would | the fold test, tests 2 and 3 |
  | M4 | the fold's terms reordered | the fold test, test 2 |
  | M5 | `today` is a `<section>`, not the shell's `<div>` | the fold test, tests 2 and 3 |
  | M6 | the switch read outside the fold | the fold test, test 3 |
  | M7 | an unfolded `lazy()` | the fold test, test 4 |
  | M8 | an unfolded `import()` | the fold test, test 4 |
  | M9 | a static import of `clientDiagnostics.js` | the fold test, test 4 |
  | M10 | the link not read | the opt-in test, tests 5 and 6 |
  | M11 | the link applied but not saved | the opt-in test, tests 5 and 6 |
  | M12 | `?studentView=new` winning over `?classic=1` | the opt-in test, test 4 |
  | M13 | a key that does not carry the student | the opt-in test, tests 1, 3 and 5 to 7 |
  | M14 | the opt-in decided on every call | the opt-in test, test 7 |
  | M15 | today's screen inside the chrome's Suspense | the slot test, all 3 |
  | M16 | today's screen moving when the chrome arrives | the slot test, all 3 |
  | M17 | a crash that keeps the opt-in | the slot test, test 3 |
  | M18 | a failed download that clears the opt-in | the slot test, test 2 |
  | M19 | no boundary at the slot | the slot test, tests 2 and 3 |
  | M20 | the chrome not marking the page | the slot test, test 1 |

- **The 26 test files that read the shell** (`grep -rlE "studentShellViews|createStudentShellViews" tests/platform`, minus the new fold test) all pass unchanged: 323 tests, 0 failing. **None needed rewriting**, because the fold keeps today's `<div data-authenticated-student-shell>` and its content inside the same function.
- **Lint:** `npm run lint` exits 0. No warning is in a new file.
- **Doc tests:** 1848 of 1848 pass.

**Slice 0:**
- Today's numbers are in `docs/plans/2026-12-19-student-view-slice0-today.md`.
- The six platform tests that read the driver as text pass (63 tests).

## The whole runs, one per final head

Each slice's whole run has five commands: `npm run test:platform`, `npm run test:rules`, `npm run build`, `npm run build:firebase`, and every job of `node scripts/run-ci-plan-locally.mjs --base origin/main`, run one by one with `--only <job>`. SV-0's plan has 54 jobs and SV-1a's has 69. Results are kept in `slice-patches/runs/<worktree>/summary.txt`, one line per command or job: `<label> => exit <code> (<seconds>s)`.

**Finished: none.** Two earlier attempts on `7001f5fb6` were killed when the container was reclaimed while the session was idle: a detached process does not keep it alive. The current attempt started at 22:46 UTC on `fb879ab89`, as a harness-tracked task, with SV-0 first and then SV-1a.

**SV-0 so far (20 December, 00:55 UTC):** `test:platform`, `test:rules`, `build`, `build:firebase`, and the jobs `platform-tests`, `live-challenge-launch` and `firestore-certifications-isolation` exit 0. Three jobs exited 1. **None of the three comes from slice 0**, which changes only the perf driver. They are being run again:
- **`firestore-certifications-rules` and `-districts`: my set-up.** The worktrees had `node_modules` as a symlink to the checkout's. The operator load guard resolves real paths (`scripts/lib/operatorLoadGuard.mjs:116-121`) and refused a package outside the tree: "REFUSED: tests/firestore-rules.test.mjs loads @firebase/rules-unit-testing (../../../../../../home/user/mathmaster-platform/node_modules/…)". A CI job's `npm ci` through the symlink had also emptied the checkout's `functions/node_modules`; it is reinstalled. `mkwt.sh` now makes hard-linked copies instead. The failed lines are kept in `run-wt-SV-0/symlink-node-modules-failures.txt`.
- **`live-challenge-finish`: a test that depends on the date and on other files, from #843.** `tests/integration/studentAnswerHistoryReduction.test.mjs:60` expects 1 record reduced and got 2. The reduction reads every record of year `2026-27` in the collection (`functions/lib/studentAnswerHistoryStore.js:285-287`). The job runs all of `tests/integration/*.test.mjs` at once on one emulator. Today, 20 December 2026, falls in `2026-27` (`functions/shared/studentAnswerHistory.mjs:347-349`), so a record another file writes at the same moment, such as `studentAnswerHistoryCapture.test.mjs`, is counted too. This is not this lane's to fix (see "Found").

**To resume, or to start on a fresh machine** (from the repository root, on this branch):

```
npm ci && npm --prefix functions ci                   # once
npx firebase setup:emulators:firestore                # once, for test:rules
export S=/tmp/student-view-runs
slice-patches/runner/mkwt.sh wt-SV-0 fb879ab89        # a worktree of main, node_modules hard-linked
git -C $S/wt-SV-0 am "$PWD/slice-patches/SV-0.patch"
slice-patches/runner/mkwt.sh wt-SV-1a fb879ab89
git -C $S/wt-SV-1a am "$PWD/slice-patches/SV-1a.patch"
git -C $S/wt-SV-0 rev-parse 'HEAD^{tree}'             # must be e2e47de1…
git -C $S/wt-SV-1a rev-parse 'HEAD^{tree}'            # must be 9ad9b1d4…
mkdir -p $S/run-wt-SV-0 $S/run-wt-SV-1a               # to keep recorded results, copy slice-patches/runs/<wt>/summary.txt here
slice-patches/runner/wholerun.sh wt-SV-0 wt-SV-1a      # resumable: a finished command or job is not run again
```

Run the last command from a session that stays active, such as a tracked background task.

## The integrator's six conditions, and where each is answered

| # | Condition | Where |
| --- | --- | --- |
| 1 | Re-base on `main` (now `fb879ab89`); read what #843 put on `main` for the student's own view; correct the slot so nothing is drawn twice | Merges `64aa1a6b` and `ac705f92`. Design check, "Third commit" and section 4: #843 draws nothing for a student (no `src/` file changed, `firestore.rules:2298-2299` refuses every browser, no read function), so nothing is drawn twice. The slot stays an empty place |
| 2 | Say where `?studentView=new` is read | Design check, section 2, "Where the link is read": `studentViewOptedIn`, the shell's folded call, not the later file. Tested in `newStudentViewOptIn.test.mjs` |
| 3 | `NEW_STUDENT_VIEW` false in every patch, pinned by a test; first-load bytes with it on, measured on the real code | `newStudentViewFold.test.mjs` test 1. On: `studentHome` +990 gzip bytes (above) |
| 4 | No preview build deployed by anyone | Nothing deployed. Runs are local only. The owner is to be shown pictures |
| 5 | `vite.config.js`: one added `define` line, nothing moved | **Two lines are added: the `define` entry and its `import` of the switch.** Nothing moved. Said plainly, since the define needs the import |
| 6 | One slice per delivery, 1a first and alone, cut on the `main` of the time; name the shell-reading tests rewritten | Separate patches, each applying to `fb879ab89` alone. None of the 26 needed rewriting (above) |

## Found, and not this lane's to fix

**The runtime driver stops at its hint step, on `main` as well.**
- **Where:** `tests/browser/teacherWorkflow/studentRuntimePerformance.mjs` on `7001f5fb6`, lines 564-565, the `hint` step on the Step Algebra question.
- **What it does:** it presses the first button matching `/^(💡 )?Hint$|Show a hint/`, which is the tool bar's "💡 Hint". It then waits for 'Which operation is applied to x last' in `.mathmaster-question-engine` and times out after 30 s.
- **What happens:** the panel that opens shows "Show a hint", but no hint text, even when "Show a hint" is pressed.
- **CI does not run this driver:** no file under `.github/` names it, nor does `ciAreas.mjs` or `package.json`.
- **The fix is the integrator's** (builder lead, 21:42 UTC). Slice 0 measures Grades in flows of their own, so it does not depend on this step.

**The answer-history reduction test can fail when run beside the other integration files, from now until 21 May 2027.** It is `tests/integration/studentAnswerHistoryReduction.test.mjs:60` (#843), with the reason under "The whole runs". Nothing in slices 0 or 1a touches it or what it reads. It has not been run on plain `main` here, so that it would fail there too is reasoned, not seen. The fix is the test's owner's, for instance a district or student filter on its query or its own collection.

**A rule this lane broke.** The merge commit `64aa1a6b` was made with `--no-edit`, so its message has no session link. The builder lead noted it, and it is not rewritten. Later merges carry the link.

## Next

1. When SV-0's whole run finishes, deliver slice 0 to the builder lead (`session_01CM3eFmViZa1oFVoRnsQaUK`) and the audit lane (`session_01CM3eFkfFWpqKWDxQzifquH`): the patch, base, tree, sha256, what ran, first-load bytes (unchanged: no product code) and new server functions (none).
2. When SV-1a's finishes, deliver slice 1a the same way, with the mutation table and the 26 tests named. **Then stop until its audit.**
3. Slices 1b, then 1c, each after the one before it is audited (design check, section 8).
4. **Owed before slice 2b is briefed** (the audit's N1): how a new Grades screen replaces today's without drawing twice, with one mechanism and the same byte-identity and no-remount tests.

## Done earlier

| What | Where |
| --- | --- |
| The three 14 December pages and their pictures, unchanged | commit `2988459d` |
| The design check both leads read | `docs/plans/2026-12-19-student-view-build-design-check.md` (C1 to C7 answered; conditions 1 and 2; slice 1a as built) |

## How to verify the documents

```
grep -rlE --include=*.test.mjs "docs/plans|docs/handoffs" tests/platform | xargs node --test
```

(Needs `npm ci` and `npm --prefix functions ci` first.)
