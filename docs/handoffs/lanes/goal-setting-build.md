# Lane: student goal setting (BUILD, switched off)

Branch `claude/lane-goal-setting-build`, cut from `main` 0d98233056b03db7fdeea55a601d1b518bde6fb8.
Design: `docs/plans/2026-12-20-student-goal-setting-design.md` on `claude/lane-goal-setting-design` (head `b9d04778`), accepted by the owner (Q48).
No pull request, merge or deploy; emulators only. Lane session: session_01L3q7PNWPALV1sYnTgD3gWU.

**Reporting** (from 12:28 UTC on 2026-12-20, "The hand-over of 20 December 2026" in `docs/handoffs/two-leads.md` on
`claude/district-platform-phase2`). The integrator, session_01CM3eFmViZa1oFVoRnsQaUK, alone merges and opens pull
requests; it cannot message this lane, so it reads THIS FILE. The lanes lead, session_01L3q7PSFDwqr47go616HEWT, rules on
this lane's day-to-day questions by message (its board: `docs/handoffs/lanes-lead.md` on `claude/lanes-lead`). Every
delivery and question goes to both: by message to the lanes lead, and in full here, newest at the top, UTC from the clock.
Standing ruling: **hold after S1b; S2 does not start.**

## 2026-12-21 13:20 UTC: the goal-setting stack recut on `main` f3156b0b (GOALS-0 merged as #858)

**GOALS-0 as merged is exactly GOALS-0 FINAL.** Pull request #858's head `cc568423` has tree
`ced929180c6cd11e95a0f0c5094db53fb7dadcc4`, the GOALS-0 FINAL tree, on `e281c2f33`. Every one of the 38 paths GOALS-0
touches has the same blob at #858's head as at `5d06786e`. On `main` f3156b0b, 37 of them are the same. The 38th is
`docs/plans/2026-12-11-what-changes-with-every-switch-off.md`, where another pull request (#861, the new student view)
added its own `NEW_STUDENT_VIEW` and `vite.config.js` rows. The goal rows there are unchanged.

**How the stack was rebuilt.** Each old patch was applied with `git apply --index` (no 3-way, no fuzz) on a local branch
at `main` f3156b0b, one slice after another, and committed. The chain was then merged into this branch, so its commits are
pushed. Each new patch is `git diff --binary <base> <head>`, and its tree was reproduced by applying it to a clean
checkout of its base.

| Slice | Patch | Base | Head | Tree of base + patch | sha256 |
| --- | --- | --- | --- | --- | --- |
| S1 | `slice-patches/S1.patch` | `main` `f3156b0b3927023562dc2a7988ade0728235befc` | `00b40c7614eee7e8548792e0fd61914052224e46` | `10d60416016198f45186dae130ff1e09f2fe14a1` | `5eb8283b3c9d786af5d382ec14a1be835ac23428f774bd3abaa57b7efb967e10` |
| S1b | `slice-patches/S1b.patch` | S1 `00b40c7614eee7e8548792e0fd61914052224e46` | `5408e41abfddd0b864daa62a4fd4f327450c0810` | `bfc223644a5d3016fcdc100b8618f65216302930` | `b75ad6b25be533af21a976b00e74b204cfb3c6402db7c14fbd9a6d59f0986909` |
| S1c | `slice-patches/S1c.patch` | S1b `5408e41abfddd0b864daa62a4fd4f327450c0810` | `ae4fff915296549370369662e9d0004e5e08fcb0` | `d23a2c7d6d1e9180f7820a50e7e5b617dfacb52f` | `3a34eb21cca466961e311e0e59611c123d8026721f67611c937bc9d8c6259af7` |

Old sha256s: S1 `cc6b784a…ea0c`, S1b `e421e408…08cf`, S1c `3a34eb21…9af7`.

### S1 (was `cc6b784a…ea0c`)
- **Hunk by hunk:** every hunk of the old patch applies unchanged. One hunk, in the switch-off document, sits one line
  lower, because of #861's row. One ledger record is re-keyed (commit `00b40c76`): the hunk listing the three goal
  callables in `districtFeatureGate.mjs` now removes `studentGoals: Object.freeze([])`, which is on main since #858. Its
  box is the same, (b). So the patch differs from the old one by that record's key and the one hunk position.
- **Server functions:** new `suggestMyGoals`, `setMyGoal` and `getMyGoal`, all behind `studentGoals` (off). None changed.
- **Gates on `00b40c76`:** lint 0; build 0; first-load budget within baseline (signIn 133.7 KB, studentHome 691.0 KB, teacherHome 802.1 KB gzip; no file
under `src/` changes); build:firebase 0; `test:platform` 21,683 tests, 21,680 passed, 0 failed, 3 skipped; `test:rules` 258 of 258 and 414 of 414;
student-deletion emulator 46 of 46; account-merge emulator 7 of 7; callable-isolation emulator 5 of 5;
challenge-finish 672 of 672. The answer-history tests (`studentAnswerHistory.test.mjs`, which covers pathAnswerHistory and the
reduction and capture tests; #853 is on main): 58 passing, 0 failing. `ledger:switches`
  against `main`: every hunk boxed.

### S1b (was `e421e408…08cf`)
- **Hunk by hunk:** every hunk of the old patch applies unchanged, one hunk one line lower (the same document).
- **Ledger, stacked** (`--base` S1), commit `5408e41a`. Against S1, `studentGoalStore.js` and `studentGoals.mjs` are no
  longer whole new files but edits, so their whole-file entries are replaced by five hunk entries:
  - `goalsAtMerge` (c);
  - the store's header comment (c);
  - the `GOAL_WRITES_UNLOCKED` comment (c);
  - the 21-to-28-days comment (c);
  - `GOAL_WRITES_UNLOCKED = true` (b).
  So the patch differs from the old one in those two record files.
- **Server functions:** none new. Changed: `combineStudentAccounts` and `resetPreproductionTestData`, as before (Q75, Q76
  with the owner). No change to either.
- **Gates on `5408e41a`:** lint 0; build 0; first-load budget within baseline (signIn 133.7 KB, studentHome 691.0 KB, teacherHome 802.1 KB gzip; no file
under `src/` changes); build:firebase 0; `test:platform` 21,685 tests, 21,682 passed, 0 failed, 3 skipped; `test:rules` 258 of 258 and 414 of 414;
student-deletion emulator 46 of 46; account-merge emulator 10 of 10; callable-isolation emulator 5 of 5;
challenge-finish 672 of 672. The answer-history tests (`studentAnswerHistory.test.mjs`, which covers pathAnswerHistory and the
reduction and capture tests; #853 is on main): 58 passing, 0 failing. `ledger:switches --base`
  S1: every hunk boxed.

### S1c (was `3a34eb21…9af7`)
- **Applies unchanged:** the new patch is byte-identical to the old one (same sha256). Only its base, head and tree are
  new.
- **Server functions:** none new, none changed.
- **Gates on `ae4fff91`:** lint 0; build 0; first-load budget within baseline (signIn 133.7 KB, studentHome 691.0 KB, teacherHome 802.0 KB gzip; no file
under `src/` changes); build:firebase 0; `test:platform` 21,685 tests, 21,682 passed, 0 failed, 3 skipped; `test:rules` 258 of 258 and 414 of 414;
student-deletion emulator 47 of 47; account-merge emulator 10 of 10; callable-isolation emulator 5 of 5;
challenge-finish 672 of 672. The answer-history tests (`studentAnswerHistory.test.mjs`, which covers pathAnswerHistory and the
reduction and capture tests; #853 is on main): 58 passing, 0 failing.
  The teacherHome reading (802.0 against 802.1) moved with no `src/` change, so it is build noise.
- **`ledger:switches --base` S1b FAILS with one line:** "GONE: functions/lib/admin.js +159,5 [47d439a2]". Every hunk has a
  box; nothing is unboxed.
  - The cause: S1c rewords the box (a) text of an S1b hunk (the reset list) to name Q75. The tool counts an entry that
    differs from the base's record as the branch's own, and that hunk is S1b's, so in S1c's own diff it is "gone".
  - `--prune` would delete the Q75 entry, so it was not run.
- **Question (recommendation first):** move the Q75 wording into S1b's record. Then S1b's and S1c's stacked checks both
  pass, and S1c no longer touches that record. That changes S1b's patch by one ledger line, and S1b is not otherwise
  changed. The alternative is to leave it, with this line explained.

### Not run
The browser journeys; the student-purge suite (not in the gate list).

S2 does not start.

## 2026-12-20 17:10 UTC: GOALS-0 is open as pull request #858

- **GOALS-0 is OPEN as pull request #858**: branch `claude/pr-goal-setting-foundation` into `main`, tree `ced929180c6c` on
  `main` `e281c2f33`. The integrator opened it on the owner's yes to Q70. This lane checked its state with the GitHub
  API: open, not merged.
- The pull request is the integrator's to look after. This lane never pushes to that branch; a fix for it comes from
  here as a ready row.
- It is not approved to merge, and there is no merge before the release.
- S1, S1b and S1c are ready rows stacked behind it, and the integrator is rebuilding them.
- **Expect overlap:** the solver-as-a-support lane will cut a district switch in the same `district*` files, on top of
  GOALS-0's tree.
- Holding: S2 does not start.

## 2026-12-20 14:07 UTC: S1c audit TAKE; the lanes lead's last S1c change was already in recut 2, and re-checked as ruled

- **Verdict:** S1c audit TAKE, read on the first cut (`e8653783`). The lanes lead ruled in one last change: the new test
  must empty the emulators first, as one new commit on `ef4eae28`. That commit is `0ec4014d`. Its parent is `2682ee6d`, which changes only the row and this file after `ef4eae28`, both of which the patch leaves out. It is already
  cut as **S1c recut 2**: sha256 `3a34eb21cca466961e311e0e59611c123d8026721f67611c937bc9d8c6259af7`, tree
  `b7a2d9834d8cfb627e29104d49cc52ae2c433110` on `fa634f61a214`. The patch is unchanged by the re-check below. That is the
  last change to S1c.
- **Re-checked as ruled, on `0ec4014d`.** Both file orders were run as two separate `node --test` runs in one emulator
  session, so the order is certain:
  - the reset test first: 1 of 1, then the deletion file 46 of 46;
  - the deletion file first: 46 of 46, then the reset test 1 of 1.
  Each of the three goal collections was taken off the reset list only (`studentGoals`, `studentGoalCheckIns`,
  `studentGoalWords`). Each turned this test alone red (1 of 47), and was then restored.
- Holding: S2 does not start.

## 2026-12-20 13:48 UTC: answers to the lanes lead's two S1c questions; S1c recut again (test only)

| Slice | Patch | Base | Commit | Tree of base + patch | sha256 |
| --- | --- | --- | --- | --- | --- |
| S1c recut 2 | `slice-patches/S1c.patch` | S1b recut `fa634f61a214b14c72674a97fa2ea47bc58cac15` | `0ec4014d16643579174044304ac0b744786b6a23` | `b7a2d9834d8cfb627e29104d49cc52ae2c433110` | `3a34eb21cca466961e311e0e59611c123d8026721f67611c937bc9d8c6259af7` |

1. **Is "Q75" in the record?** Yes. The two messages crossed: S1c had already been recut with Q75 at `ef4eae28`
   before the question arrived. The record for `functions/lib/admin.js` says "named to the owner with the pull request as
   Q75 (the questions page; not yet answered)".
2. **Does the reset in the shared suite wipe what the other file needs, or depend on file order?** Not now. Before
   this recut, my test depended on what the other file left behind:
   - `studentDeletion.test.mjs` empties both emulators (its `clearEmulators`) at the start of every world it seeds:
     `seedWorld`, `seedWorlds`, and `deleteAndRead`, which calls `seedWorld`. Its one test that seeds nothing only
     checks argument refusals. So it never relies on anything left from before, and the reset cannot harm it.
   - My first cut cleared nothing first. Its "the preview counts exactly what was seeded" check would have failed if
     the other file had left goal documents behind. The suite passed only because, on that run, the other file left
     none.
   - Fix (commit `0ec4014d`, test file only): my test now empties both emulators first, the same way.
   - Checks:
     - the suite gave 47 of 47;
     - with the two files named in the reverse order on the command line, it also gave 47 of 47;
     - mutation: `studentGoalWords` taken off the reset list only turned this test red (1 of 47), then restored.
   - `ledger:switches`: every hunk boxed. lint: 0.
   - No product code changed since `dcf0b270`, so `test:platform` (21,590 passed, 0 failed) still stands.

Holding: S2 does not start.

## 2026-12-20 13:39 UTC: S1c recut, with Q75 in the reset preview's ledger box

| Slice | Patch | Base | Commit | Tree of base + patch | sha256 |
| --- | --- | --- | --- | --- | --- |
| S1c recut | `slice-patches/S1c.patch` | S1b recut `fa634f61a214b14c72674a97fa2ea47bc58cac15` | `ef4eae288d7516122509e8e2504515d1af9cab47` | `824e01d7ff482f961e9adc39bbfad63ebb6d4672` | `761ff2ac29e1bacb3ca66d622949b0fabc9e110e00eab2a58f05eb58db6f9ec9` |

- **What changed since the first S1c cut (`dcf0b270`):** one commit, `ef4eae28`. The switch-ledger record for
  `functions/lib/admin.js` now names its box (a) decision: **Q75**, on the integrator's questions page, not yet put to the
  owner. The lane's ledger notes say the same. Only the record and the notes changed; no code or test changed. Checks:
  `ledger:switches` boxes every hunk, and `switchLedger.test.mjs` passes 14 of 14. The suites in the S1c row below ran on
  `dcf0b270`. S1b is not recut.
- **Q76 and Q77 are on the integrator's questions page, not yet asked.** Q76 is the owner question in the handover
  section: a merge deletes the retired account's typed words, and undo does not restore them.
- **Expect a possible GOALS-0 re-cut.** The integrator's readiness lane will add a grades-create rule to
  `firestore.rules.district-draft`, which GOALS-0 also edits. Whichever lands second is re-cut on the other.
- Holding: S2 does not start.

## 2026-12-20 13:39 UTC: S1c delivered (the S1b audit's two notes, on the lanes lead's ruling of 12:50 UTC)

| Slice | Patch | Base | Commit | Tree of base + patch | sha256 |
| --- | --- | --- | --- | --- | --- |
| S1c | `slice-patches/S1c.patch` | S1b recut `fa634f61a214b14c72674a97fa2ea47bc58cac15` | `dcf0b27094a08189d6d8897880aca3e4834a1cb9` | `40b75c892e21e0d24c6a5888fd566041e0b6ce47` | `e86537833ad7200252e21fecaee038fc890c5306eb766ef1f01ce9491d6fb729` |

Server functions: none new, none changed. Product change: one comment, above `UNDO_STEPS` in
`functions/shared/studentAccountMerge.mjs`. It says the undo steps do not undo the goals' handling at a merge. `UNDO_STEPS` itself is
unchanged, so no merge record changes. No file under `src/` changes.

New test: `tests/integration/studentDeletion/studentGoalsReset.test.mjs`, in the `test:student-deletion:emulator` suite's
glob. CI runs it in `.github/workflows/full-platform-suite.yml`, job `firestore-certifications-classes`. What it does:
- It seeds the three goal collections, a roster row, and configuration that must be kept (a class, a setting, a
  question-bank item, and the grades connection-test sentinel).
- A teacher who is not the root administrator is refused, and nothing is deleted.
- The root administrator's dry run counts exactly what was seeded.
- The real `resetPreproductionTestData` then empties the three collections, reports the preview's counts as deleted, and
  keeps the configuration.

Mutation: `studentGoalCheckIns` taken off `PREPRODUCTION_RESET_COLLECTIONS` only (the reset list; the name is also on the
deletion list, which was left alone). Result: this test alone went red (1 of 47), then restored.

What ran, on `dcf0b270`:
- `npm run test:platform`: 21,593 tests, 21,590 passed, 0 failed, 3 skipped (existing).
- `npm run test:student-deletion:emulator`: 47 of 47 (46 plus the new one).
- `npm run lint`: 0.
- `npm run ledger:switches`: every hunk boxed. The tool asked for one new box: the comment, (c).

Not run: the other emulator suites (no other file changed), and the browser journeys.

S1b.patch is untouched. Holding: S2 does not start.

## 2026-12-20 12:50 UTC: S1b audit TAKE

- **Verdict (relayed by the lanes lead):** S1b audit **TAKE** (sha256 `e421e408b58657440869d61637a262e271b02dfe99fc93284695986187c508cf`, tree `cd8ca9a3833ca88cafe98bdb8466557528da79c5`). `S1b.patch` is not to be touched again. The lanes lead is running its own checks.
- **Owed by the next cut that touches these files (not a recut):** one line where the merge's undo steps are documented (`functions/shared/studentAccountMerge.mjs`, the comment above `UNDO_STEPS`, about line 792), saying that settling goals as switched and deleting the typed words is not undone by those steps. It goes in as a COMMENT, not as a new `UNDO_STEPS` entry: `UNDO_STEPS` is stored in every merge record, so a new entry would change every merge's record with the switch off.
- **The reset against an emulator: no such test in this lane.** No emulator test runs `resetPreproductionTestData`, in this lane or elsewhere: `grep -rln resetPreproductionTestData tests/integration` finds only the callable-isolation table, which checks who may call it, not what it deletes. What exists is the platform tests: `studentGoalsMergeReset.test.mjs` ("the reset lists the three goal collections") and `preproductionReset.test.mjs` (the reset deletes every listed collection and preserves the configuration ones). The reset deletes each listed name through the same loop as every other collection (`functions/accountsFunctions.js`, `for (const collectionName of adminPolicy.PREPRODUCTION_RESET_COLLECTIONS)`). An emulator test seeding the three collections and running the real reset can be written on request; recommendation: add it in the next cut that touches these files.
- Holding: S2 does not start.

## 2026-12-20 12:35 UTC: lanes lead restored for this lane

The lanes lead (session_01L3q7PSFDwqr47go616HEWT) rules on this lane again; the integrator reads this file. The
reset-preview ledger box (a) stays "decision number to come" until the lanes lead sends the number (it is asked of the
integrator on the lanes lead's board). Holding: S1b is with the audit; S2 not started.

## 2026-12-20 12:11 UTC: handover to the new integrator: every delivery, ruling and verdict so far

### State
- **GOALS-0 FINAL**: audit TAKE (09:07 UTC); the previous integrator's own checks passed; put to the owner as **Q70**. Not to be touched again.
- **S1 recut**: audit TAKE (11:12 UTC); nothing owed (its two comment notes are in S1b). Not to be touched again.
- **S1b recut**: with the audit (sha256 `e421e408…08cf`). Verdict owed.
- **HOLD**: S2 does not start until the audit has spoken on S1b and a ruling names this lane.

### Delivery rows (each patch: `git diff --binary <base> <commit> -- . ':(exclude)docs/handoffs/lanes' ':(exclude)slice-patches'`; tree = `git apply --index` on a clean checkout of the base, then `git write-tree`)

| Slice | Patch | Base | Commit | Tree of base + patch | sha256 |
| --- | --- | --- | --- | --- | --- |
| GOALS-0 FINAL (the integrator's territory: rules blocks, indexes, the time-to-live policy, readiness, runbook Block 8; no screen, no function) | `slice-patches/GOALS-0.patch` | `main` `e281c2f33c483529aae51ee86dcca6b5aaa9e33f` | `5d06786ec76f6b86c1437e8db77f6489e1bf615a` | `ced929180c6cd11e95a0f0c5094db53fb7dadcc4` | `1e27409a844799f93ec69b35d15f469e43f6ddc997777d4f3528341704555e88` |
| S1 recut (records and the student's three functions) | `slice-patches/S1.patch` | GOALS-0 FINAL `5d06786e…` | `911ca000a9d85797f75d5584c33e8ba59f510bc4` | `719617aecf210b653c9668a9ab690c3cae153672` | `cc6b784a0ca07dfad0cb934cf9127fa701e597fe2a8f5a6f9d7c81ac2b69ea0c` |
| S1b recut (merges and resets handle goal records; goals may be set) | `slice-patches/S1b.patch` | S1 recut `911ca000…` | `fa634f61a214b14c72674a97fa2ea47bc58cac15` | `cd8ca9a3833ca88cafe98bdb8466557528da79c5` | `e421e408b58657440869d61637a262e271b02dfe99fc93284695986187c508cf` |

**GOALS-0 FINAL.** Server functions: none. Changes `firestore.rules`, `firestore.rules.district-draft` (three deny-all
blocks), `firestore.indexes.json` (three composite indexes and the first time-to-live policy, `studentGoalWords.expireAt`).
Merging deploys nothing. What ran (lane, on `5d06786e`): lint 0; ledger 0; rules 258/258 and 414/414; readiness emulator
9/9; platform 21,570 tests, 21,567 passed, 0 failed, 3 skipped. First load against `main` `48dc73cc`: +3, +15, +25 bytes
(signIn, studentHome, teacherHome), and every first-load file is identical once content-hash names are normalised
(accepted by the previous integrator). Previous integrator's checks on `e281c2f33`, tree `ced929180c6c`: rules 258/258
and 414/414, platform 21,568 passed and 0 failed, first load within the baseline. Not run: the browser journeys.

**S1 recut.** New server functions: `suggestMyGoals`, `setMyGoal`, `getMyGoal` (`functions/mathPathFunctions.js`), behind
`studentGoals` (off for every district) and the known-district check; functions manifest 272 → 275, exactly these three.
No file under `src/` changes, so the browser build and first load are GOALS-0's. What ran (lane, on `911ca000`):
platform 21,591 tests, 21,588 passed, 0 failed, 3 skipped; student purge 29/29; lint 0; ledger every hunk boxed; on
`589f2ca5` (the two later commits change one test list and one document): challenge-finish 672/672, student deletion 46/46,
callable isolation 5/5. Previous integrator's checks on its GOALS-0 rebuild: platform 21,589 passed and 0 failed, rules
414/414, challenge-finish 672/672, deletion 46/46. Every audit fix with its test and mutation: `slice-patches/README.md`,
"S1 recut". Not run: the browser journeys.

**S1b recut.** New server functions: none. Changed: `combineStudentAccounts` and `resetPreproductionTestData`
(below). No file under `src/` changes. What ran (lane, on `8dfb58b8`; the recut adds only a comment and its ledger
entry, re-checked with `studentGoals*.test.mjs` and `switchLedger.test.mjs` 41/41 and ledger every hunk boxed):
platform 21,593 tests, 21,590 passed, 0 failed, 3 skipped; account merge emulator 10/10 (3 new,
`tests/integration/studentAccountMerge/studentGoalsMerge.test.mjs`); student deletion 46/46; challenge-finish 672/672;
callable isolation 5/5; lint 0; functions manifest 275 (S1's three). Mutations: `slice-patches/README.md`, "S1b".
Not run: student purge on S1b, and the browser journeys.

**An existing function whose answer changes with the switch off (to name to the owner with the pull request):**
`resetPreproductionTestData`. The root-only reset preview shows three more lines, each at zero (`studentGoals`,
`studentGoalCheckIns`, `studentGoalWords`). Its switch-ledger box is (a) with "decision number to come"; the number is
filled in, by a commit, before the pull request is opened. The previous integrator ruled: no recut for it.

### The previous integrator's rulings on S1b (09:15 UTC)
- `GOAL_WRITES_UNLOCKED` may be set to true, held by its pinned test. Done.
- **Q1 (b), `combineStudentAccounts`:** the dry run lists the goal collections among what stays only when `studentGoals`
  is on for the caller's district, so with the switch off the answer is byte for byte today's. Done
  (`collectionsThatStayFor`, tested on the platform and in the emulator).
- **Q1 (a), `resetPreproductionTestData`:** the three collections are listed unconditionally (a root-only tool with no
  district), named to the owner as above. Done.
- **Q2, the merge:** the goals stay with the retired account and are never re-keyed; the typed words are deleted and the
  running goals settled as switched. Done, **inside the merge's own transaction** (read before its first write). Undo does
  not restore the words, and they stay deleted (the merge's snapshot holds neither goals nor words). Test: after a merge
  no `studentGoalWords` document of the retired id exists; leaving one undeleted turns it red.

### Question for the owner (recommendation: yes, as built)
With goals on, combining two accounts deletes the typed words on the retired account's goals, and undoing the merge does
not bring them back. The goals themselves stay, ended as "switched". Recommendation: accept. The words are the student's
own free text, kept only while a goal runs; deleting them at the merge is what the time-to-live policy would do at the
goal's end anyway. Nothing reaches a district until `studentGoals` is turned on.

### A note for the tenancy work (not changed by this lane)
98 calls to `districtStampFor()` with no argument, in 25 files under `functions/` (`grep -rn "districtStampFor()" functions`).
With `requestDistrictFromAccount` off, as shipped, they behave as today. With it on, each would stamp the CURRENT
district rather than the caller's, unless its caller hands in a stamp: the same shape as the S1 audit's defect A. The goal
store is not among them: it calls `districtStampFor(auth)`.

## Status (older)
- GOALS-0 (the integrator's territory, a proposal): final cut, commit 5d06786e on `main` e281c2f3, row in `slice-patches/README.md`. Audit TAKE; put to the owner as Q70.
- S1: recut with every fix from the S1 audit (commit 911ca000, on GOALS-0 final). The integrator's audit says TAKE; the patch is not to be touched again.
- S1b (merge and reset handle the three goal collections; `GOAL_WRITES_UNLOCKED` on): READY on the S1 recut (commit fa634f61, with the S1 audit's comment note), row in `slice-patches/README.md`. With the audit. If the S1 audit asks for changes, they come as new commits under S1b, and both are recut.
- The reset-preview change keeps ledger box (a) with "decision number to come": the integrator puts it to the owner with the pull request and fills the number in then (no recut for it).
- HOLD: S2 does not start until the audit has spoken on S1b.
- S3 to S6 not started. Slices 8 and 9 of the design deferred.

## How to resume
Check out this branch; read this file and `slice-patches/README.md`; the next slice is the first not marked done.
