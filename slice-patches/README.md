# Slice patches on `claude/lane-rules-promotion`

## RULESPROMO: the two-district rules become `firestore.rules`

| | |
| --- | --- |
| Patch | `slice-patches/RULESPROMO.patch` (`git format-patch --stdout`, one commit) |
| sha256 | `61704729fe5c177adc56b918c51ab6defeaaac794a8c273226eb7158a8b84cad` |
| Base | `main` `a53a3ab0d7fcafb34b53d13f114beba96505336f` (tree `6a702bffd09e3467b9b026489d184688c5079313`), `main`'s head when cut and when gated |
| Commit | `420070766882494de3d22b0fff6cedfd42318c36` (as `git am --committer-date-is-author-date` gives it) |
| Tree | `c8dd0dc23575160c98ab3f7036cd1d1989dece3a` |
| Size | 47 files: 42 changed, 4 added, 1 deleted (`firestore.rules.district-draft`); +1,137 −3,647 |

To reproduce: `git worktree add --detach <dir> a53a3ab0d && cd <dir> && git am --committer-date-is-author-date <this branch>/slice-patches/RULESPROMO.patch`, then `git rev-parse HEAD HEAD^{tree}`.

**What it is.** `firestore.rules` becomes the text of `main`'s `firestore.rules.district-draft`, less the draft's three comment lines (a blank comment line and "A DRAFT FOR REVIEW: not to be merged or deployed until the lead has read it and the design's step 1 is met"). The draft file is deleted. Nothing changes under `src/` or `functions/`. Everything else is in `docs/plans/2026-12-19-rules-promotion.md`, which is part of the patch.

**The claim, and its proof** (emulator only; nothing run against any real project):

| Check | Result |
| --- | --- |
| `diff <(git show a53a3ab0d:firestore.rules.district-draft) firestore.rules` | Exactly those three lines (draft lines 116–118), nothing else |
| Isolation matrix, promoted file, flag absent, against today's table | 0 differences (12,960 requests) |
| The same, flag `enforced: false` | 0 differences |
| The same, flag `enforced: true`, against the enforced table | 0 differences. Today's and the enforced table differ by 451 cells, listed in `RULESPROMO-flag-on-cells.txt` |
| Live rules (`33782fbd1`) against today's table | 96 cells, all a district administrator's (#811, slice R); no student, teacher or administrator cell |
| Manifest (`district-rules-draft-manifest.mjs`) | No difference |
| Permission kinds (`rulesPermissions`), before and after | 256 statements both times, none changes kind |
| The flag's extra read (`RULESPROMO-read-count.mjs`, rules coverage) | Student journey: 12 of 13 requests read the flag; teacher: 9 of 11 accepted. Owner-tied lists read none. Flag absent and off alike |

**Gate, on tree `c8dd0dc23` in a worktree of its own:**

| Step | Result |
| --- | --- |
| `npm run lint` | exit 0 (warnings only; none new in this patch's files) |
| `npm run ledger:switches` (committed HEAD) | exit 0: nothing under `functions/` or `src/` beyond `main` |
| `node scripts/functions-manifest.mjs --compare origin/main` | exit 0: 268 and 268, every definition identical |
| `npm run test:rules` | exit 0: `tests/firestore-rules.test.mjs` 258 of 258; `tests/rules` 404 of 404 (398 on `main`, plus 6 new) |
| `npm run test:platform` (once) | exit 0: 21,379 tests, 21,377 passed, 0 failed, 2 skipped |
| CI job "Tool tests, audits, builds and lint", all 22 `run:` steps | each exit 0 (tool tests 2,001 of 2,001; both builds; first-load budget within baseline; lint) |
| `npm run build`; `npm run check:first-load` | exit 0; first-load budget within baseline. The tree stayed clean after every step |
| Emulator suites | two-district rehearsal 28 of 28; callable isolation 5 of 5; district readiness 7 of 7; callable boundaries 80 of 80 |

**Mutations, each red:** the flag on when its document is absent (matrix and flag-off suites); the flag on for any value but `false` ("true", 1 and null cases); one statement's district check removed (enforced matrix; manifest and coverage tests); an update allowed to change `district` (two suites); the draft's name added to a test (guard); the past-pull-request map removed (`testsAffected`); and one for each re-anchored platform assertion, on the rules and on the isolation tables (attempt signals ×3, gradebook snapshots ×2, CCMR plans ×2, workspace drafts, the roster row's profile, presence, the work list's line, the question's answer keys).

**Tests changed, and why** (none skipped, none loosened in what it protects):
- Read `firestore.rules` where they read the draft: 4 scripts, 13 test files and one helper.
- Ran "today's file and the draft"; now run the one file with the flag absent, off and on: `browserDistrictKeyRules`, `classJoinedAtRules`, `districtAdminRules` (both), `sharedBankRules`, `unverifiedEmailRules`. Each keeps every case; all but `sharedBankRules` (which had it) gain a flag-off run.
- Pinned an `allow` line's wording, which now carries `&& (…InCallerDistrict…)`. Who may read or write is now asked of the measured isolation tables (new helper `tests/platform/helpers/isolationTables.mjs`), with the statement's grants still named: `attemptSignalsNeverGrade`, `caseReviewRulesParity`, `ccmrPlanServerWiring`, `liveSpotlight`. A structural assertion is anchored where the statement now ends: `askMyTeacherAnswersBack`, `feedbackThatTeaches`, `supportEvidenceRulesParity`, `districtRulesWorklist`.
- `districtRulesDraftManifest` compared two files; it now holds the one file to its manifest.
- `testsAffected`: a past pull request that changed the draft is read as a change to `firestore.rules`.
- New: `tests/rules/districtSwitchOnlyTrue.test.mjs` and `tests/platform/rulesOneFile.test.mjs`. The isolation runner takes an optional `flagDocument`.

**`main` moved during the gate** to `c72bdc1b0` (#824, the Solver Race repeat fix: 7 files, none of this patch's, no rules file). The patch applies there unchanged (`git am`, tree `70219faf37b3f463846cbf911ac7772c29b7a193`); there the guard test, #824's two test files (50 of 50) and the ledger pass. The whole gate was not repeated on it.

**To know:** ROSTERCREATE (the rules lane's patch, not on `main`) and slice V change both rules files. Whichever reaches `main` second is re-cut on the first. Nine files on the spine name the draft and are for the next integration. Retiring the rules-change work list is the lead's call.


## ROSTERDISTRICT: a roster row's `district` is unchanged on every browser update

What it builds: the UPDATE HALF of `docs/plans/2026-12-19-roster-district-rules-proposal.md` (on `claude/lane-first-release-readiness`, confirmed by audit three), on the lead's ruling of 2026-12-19. Every create line is left exactly as it is. Not a yes to open, merge or deploy.

| Patch | Applies on | Commit | Tree | sha256 |
|---|---|---|---|---|
| `ROSTERDISTRICT.patch`: both rules files, identically | main `94ba51c2b` | `182a3b7599682ec79573bf14993b415622a53835` | `4c63094c8faee71cc6d4030af2e5e24f05b4d532` | `fe2e9d51643089db3c59ba0ad0291184fff7a00301e1e771611b21042fcd7923` |
| `ROSTERDISTRICT-onefile.patch`: for after #840 merges | #840's head `a47a29ba6` | `ca352343f2153da6bec8d2d5a6d95886eaf2f742` | `2a6319c50a39704d244b42153aefddf8850e1a02` | `a83f5316c31b533b6da236def85c9d6bfe0b1ee6d9bb5c8a9167c06e3aad29cf` |

Both were cut with `git format-patch --stdout`. `git am --committer-date-is-author-date` reproduces each commit and tree. The two-file commit also merges cleanly onto main `322ee727a`, which landed after the cut.

**The change.** It adds 5 lines to the `grades/{studentId}` block of `firestore.rules`, and the same 5 to `firestore.rules.district-draft` in the two-file form. The helper `rosterDistrictUnchanged()` sits beside `rosterAuthorizationUnchanged()` on `allow update`: the row's `district` after the write must equal the stored one (missing counts as `null`). So a browser update can't set, change or remove it.

The helper compares the request with the stored document, so no `get()` or `exists()` is added and no read is billed. In the one-file form, `firestore.rules` equals the two-file draft minus its lines 116–118, as RULESPROMO does.

**No isolation cell moves.** Both tables were dry-run against the rules after the change (`--flag absent`, `true` and `false`) in both forms, and each "matches the rules". No pinned expectation and no table was rewritten.

**Tests.**
- `tests/rules/rosterDistrictServerOnly.test.mjs` (new). It has 12 cases in the two-file form (today's rules, and the draft with the switch absent, off and on) and 9 in the one-file form (switch absent, off and on).
  - No browser update sets, changes or removes the field. The four callers are the teacher, the student, a district administrator and the root administrator. The six ways are a merge, an update, a delete, a null, a whole rewrite, and setting one on a row with none.
  - The app's six writes to a roster row (audit three's list) pass on a stamped row and leave its district. Two are replayed with the app's own payloads; the other four call the app's code: `writeTrackerWhole` twice, `writeTrackerSplit` and `saveSupportProfileRevision`.
  - A browser create carrying a district is recorded as UNCHANGED: allowed today whichever district, and with the switch on only the caller's own.
- **Turned round (red before, green after):** `districtStampRules` "KNOWN GAP" (a teacher's merge of another district is now refused, and the stored value is unchanged), and `districtStampRulesDraft`'s switch-off twin.

**Mutations, each red.**

| Mutation | Red |
|---|---|
| The update line removed, today's file | the gap test, and the suite's today case |
| The update line removed, the draft | the switch-off twin, and the absent and off cases |
| The helper too strict (refuses any update that keeps a district) | the six writes, `districtStampRules` "ordinary saves", and the update case |
| The helper lets a removal through (`\|\| … == null`) | the update case |
| The create closed to a district (the create half, put in by mistake) | the "create unchanged" case |

**The gate**, on commit 182a3b759 (tree 4c63094c8), in its own worktree built with `git am`. Every step exited 0, and the tree was clean after:
- `npm run lint` (no warning in a changed file);
- `npm run ledger:switches`, its exit code read on the committed head;
- `node scripts/functions-manifest.mjs --compare origin/main`: 269 functions, every definition identical;
- `npm run test:rules`: 258/258 and 410/410;
- the emulator suites: two-district rehearsal 28, district readiness 7, callable boundaries 80, callable isolation 5, all with 0 failed;
- every step of the CI job "Tool tests, audits, builds and lint", 22 of 22 (tool tests 2,001/2,001; both builds; first-load within baseline; lint);
- `npm run build` and `npm run check:first-load` (within baseline);
- `npm run test:platform`, once: 21,440 tests, 21,438 pass, 0 fail, 2 skipped.

The one-file form was not given a full gate. These were run on it: the new suite and both stamp tests (16/16), all three matrix dry runs (matching), and the platform tests that read the rules, including the one-file guard (1,161/1,161).

**Not regenerated:** `docs/plans/2026-12-10-rules-permissions-sorted.md`. It was already stale on main (generated at `059ec8d54`), and this change moves only line numbers.

**Audit two:** TAKE, nothing owed, on 182a3b75 / 4c63094c. All five claims hold: audit two listed every browser write to `grades/{id}` (six, all updates). Its 4 rules mutations were all red; rules 258 + 410; the whole suite 21,440 with 0 failed. Still to do: audit the one-file form as a delta after #840.

### Open for the owner: the create half (not built)

Today a browser create of a roster row may carry `district`, so a teacher can create a row naming any district. With the switch on, it must already name the caller's own. The proposal's create line (`rosterDistrictAbsentOnClientCreate()`) would refuse any create that carries one. The app makes no browser create of a roster row (audit three): the server creates them (`createStudentAccount`), and the rules do not apply to it. Built and measured on 2026-12-19, then withdrawn:

| Option | Today's table (switch absent or off) | Enforced table (switch on) | Also changes |
|---|---|---|---|
| **1. In both files** | `grades` create allowed → refused, 11 cells: teacher, administrator and district administrator in district A, district B and a different person of B; root administrator in district A and B | `grades` create allowed → refused, 2 cells: teacher and root administrator in district A. With the switch on, no browser could create a roster row at all | 4 pinned expectations: `districtListQueries` ×2 (a teacher's own-district create), `DISTRICT_A_MOVES` (2 entries go), slice R's count (110 → 108). Also the matrix's contract, that a create refused only for the stamp must open with the switch on |
| **2. In today's `firestore.rules` only** | the same 11 cells | none | The draft keeps today's design, so promotion (#840) would drop the create half unless it is carried into the draft |

**For the owner** (the two sentences): Nothing a teacher can do in the app changes. The rules now refuse only a browser changing or removing a student's district on their roster record, which the app never does: only the server sets it.

## RULESPROMO-2: the promotion re-cut on main `e281c2f33` (2026-12-20)

| Patch | Base | Commit (`git am --committer-date-is-author-date`) | Tree | sha256 |
|---|---|---|---|---|
| `RULESPROMO-2.patch` (one commit) | main `e281c2f33c483529aae51ee86dcca6b5aaa9e33f` | `d6f7f7789756a8e5f3e8b00576cb0511dc57eff3` | `0145bb6bf7b08e3d01ca503cfc58c2ba36a98f46` | `ec3eea800a094601450d1a4a924e9a88584aa0ca6b6a6ba89cba4dd079aacbf4` |

The commit was made in a local worktree as `959e82e9e`, with the same tree and a different committer date. `git am` reproduces `d6f7f7789`. It supersedes `RULESPROMO.patch`, which is kept as the record of the first cut.

**Every commit since `a53a3ab0d` that touched the rules, the rules tests or the matrix** (91 commits on main; three touch them):
- `7fe77c39c` (#843, answer history): a server-only `match /studentAnswerHistory/{recordId} { allow read, write: if false; }`, identical in both files. It adds its rows to both tables, refused for everyone, so no flag-on cell. `serverOnlyCollectionsRules` read both files for it; re-pointed (below).
- `d48648cfa` (#844, ROSTERDISTRICT, this lane's update half; same patch-id as `182a3b759`): `rosterDistrictUnchanged()`, identical in both files. `rosterDistrictServerOnly` read both files; re-pointed (below).
- `7758b0c67`: the merge of #844 into the answer-history branch. It adds nothing of its own to the rules.

**The re-cut**, the first cut's commit cherry-picked onto `e281c2f33`, with four conflicts resolved:
- `firestore.rules` = `e281c2f33`'s draft minus its lines 116–118 (byte for byte, checked with `diff`);
- the draft file deleted;
- `districtStampRulesDraft` as in #840 plus the roster change;
- the permissions page's generated section regenerated.

Two more tests read the draft and were re-pointed:
- `tests/rules/rosterDistrictServerOnly.test.mjs` runs `firestore.rules` with the switch absent, off and on;
- `tests/rules/serverOnlyCollectionsRules.test.mjs`'s answer-history case runs `firestore.rules` with the switch absent and on. It ran both files with no flag before, so this covers at least as much.

The promotion page now names the new base and the 163-path matrix, and says what #843 and #844 add to the first release.

**Merging `main` into #840's head** (`a47a29ba6`) stops on the same four conflicts. Resolved as above, the tree is `c7b39856`, **not** RULESPROMO-2's. It differs in exactly the three files above (the two re-pointed tests and the page). Without them, `test:rules` would fail, because both tests read the deleted draft. With those three files in the merge, the tree is `0145bb6bf`, RULESPROMO-2's exactly.

**Proved again on the re-cut tree:**

| Check | Result |
|---|---|
| Matrix, the promoted `firestore.rules`, flag absent, against today's table | **0 differences** (163 paths, 13,040 requests) |
| The same, flag `enforced: false` | **0 differences** |
| The same, flag `enforced: true`, against the enforced table | **0 differences** |
| `main`'s own `firestore.rules` (`e281c2f33`), against today's table | 0 differences |
| The live build's rules (`33782fbd1`), against today's table | 96 differences, all district administrator (95 allowed → refused, 1 allowed without the record → refused), as before |
| Flag-on cells (today's table against the enforced one) | **451**, cell for cell and outcome for outcome the same as `RULESPROMO-flag-on-cells.txt` |
| The read count, flag absent and off alike | student: 13 requests, 13 accepted, 12 read the flag; teacher: 12 requests, 11 accepted, 9 read it (as before) |
| `npm run test:rules` | 258/258 and 414/414 |
| The rules-reading platform tests | 1,164/1,164 |

**Mutations, each red on the re-cut:**

| Mutation | Red |
|---|---|
| The switch reads on when absent | the flag-absent matrix ×2 and the roster suite |
| The switch truthy | `districtSwitchOnlyTrue`: `"true"`, `1` and `null` |
| The roster line removed | the switch-off twin and the roster suite ×2 |
| `districtUnchanged()` always true | "no write the rules allow can name another district" |
| A draft mention added to `src/App.jsx` | the one-file guard |
| An enforced-table cell changed | `attemptSignalsNeverGrade` |
| The tests-affected map broken | `testsAffected` |

One weakening, from #844 and not from this patch: the enforced suite's "an update may not change a record's district" test only tries a roster row. #844's line now guards that row whatever the flag says, so that test alone no longer catches a broken `districtUnchanged()`. Another test still does (above).

**The gate**, on commit `d6f7f7789` (tree `0145bb6bf`), in its own worktree built with `git am` from the patch. Every step exited 0, and the tree was clean after:

| Step | Result |
|---|---|
| Lint, the switch ledger, the functions manifest | exit 0 each |
| `test:rules` | 414/414 (the 258 rules tests are among them), 0 skipped |
| Both builds (standard and Firebase production), first-load budget | exit 0; within baseline (sign-in 133.7 KB, student 690.6 KB, teacher 801.7 KB gzip) |
| `test:platform` | 21,566 tests: 21,564 passed, 0 failed, 2 skipped |
| The 2 skipped (`retroactiveAccommodationEmulator`, which skip without an emulator) | run under the emulator: 2/2 |
| Emulator suites: two-district rehearsal, district readiness, callable boundaries, callable isolation | 28/28, 8/8, 80/80, 5/5 |
| The 22 CI steps run locally (functions install to lint) | all exit 0 |

**Not run:** `tests/browser/accommodationReviewQa.mjs` (CI runs it after the two emulator tests above) and any other browser journey; nothing against any real project.

**ROSTERDISTRICT:** already on `main` (#844). RULESPROMO-2 carries it, so neither of its forms is to be applied again.

## RULESPROMO-2-ON-GOALS0 and RULESPROMO-2-NONROSTER-TEST (2026-12-20)

Both are on the lead's message of 2026-12-20. RULESPROMO-2 above is unchanged.

| Patch | Base | Commit (`git am --committer-date-is-author-date`) | Tree | sha256 |
|---|---|---|---|---|
| `RULESPROMO-2-ON-GOALS0.patch` (one commit) | `e281c2f33` with GOALS-0 applied: tree `ced929180c6cd11e95a0f0c5094db53fb7dadcc4` | `a01db434c47eff3f8e00d0d985e455f2760712d3` | `3dc15b178c1899ca4acc2566edeaed1dc70b8ea4` | `9b531813ce7c08ecfc9820224d1d2ef12784b84a20888c8730b8d2ba6f2e6928` |
| `RULESPROMO-2-NONROSTER-TEST.patch` (one commit, test only) | RULESPROMO-2, `d6f7f7789` (tree `0145bb6bf`) | `f2db6f064b3ee257bd8ccf32de01aa13211de56a` | `9f524617fbb6e3c6dd590b177184974210f7fe08` | `fc9b7c248cba507ea5d9889aef2c8e492643a963baf20872925fe2a670f7aa1e` |

**The GOALS-0 base.** GOALS-0 is a plain diff (`claude/lane-goal-setting-build`, `slice-patches/GOALS-0.patch`, sha256 `1e27409a844799f93ec69b35d15f469e43f6ddc997777d4f3528341704555e88`, checked). `git apply --index` on `e281c2f33` gives its recorded tree `ced929180`. Here it was committed as `f9880fb9e` so the promotion has a parent. That commit's id depends on who commits it; its tree does not, and the promotion's tree is the same on any commit with tree `ced929180`.

**RULESPROMO-2-ON-GOALS0** is RULESPROMO-2 cherry-picked onto that base. The same four conflicts were resolved the same way:
- `firestore.rules` becomes the GOALS-0 draft less lines 116 to 118 (the same three comment lines, checked);
- the draft is deleted;
- the permissions page's generated section is regenerated.

GOALS-0's three deny-all goal blocks come over with the draft. Two more tests read the deleted draft. They now read `firestore.rules` alone:
- `studentGoalsRulesBlocks`: its file list.
- `studentGoalsRules`: the one file with the switch off and on. That replaces today's file off plus the draft off and on, so no switch state is lost, and each test's label now names its switch state.

The promotion page's status line names this patch.

**Proved on a worktree built from the patch with `git am`:**
- The three matrix dry runs: flag absent and false match today's table, and true matches the enforced table.
- `test:rules`: 416/416.
- The platform guards `studentGoalsRulesBlocks`, `rulesOneFile` and `testsAffected`: 10/10.
- Not run: the full gate, the mutations and the read count.

**RULESPROMO-2-NONROSTER-TEST** adds one test to `tests/rules/districtIsolationMatrixEnforced.test.mjs`: with the switch on, an update may not change or drop the district of a record that is not a roster row. It checks two records:
- a teacher's own preferences (top level, `recordInCallerDistrict`);
- a scratchpad under a roster row (`rosterInCallerDistrict`).

A district A teacher's update that drops or changes the district is refused, and the same update without it is allowed. No rules change.

The suite passes 7/7, and `test:rules` 415/415. Lint (`oxlint`) exits 0.

Mutations, each run on the enforced suite. Each turns the new test red with "Expected request to fail, but it succeeded", while the old roster-row test stays green, which is the gap closed:

| Mutation | Result |
|---|---|
| `districtUnchanged()` always true | new test red; old test green |
| `districtUnchanged()` removed from `recordInCallerDistrict` alone | new test red; old test green |
| `districtUnchanged()` removed from `rosterInCallerDistrict` alone | new test red; old test green |

It also applies with `git am` on RULESPROMO-2-ON-GOALS0 (tree `a7be1a320c2a5f2cdd6a4ed9abbe250f5639a949`); not run there.

## RULESPROMO-2 over DRAFTROSTER, with and without GOALS-0 (2026-12-20)

DRAFTROSTER is the readiness lane's draft rule: with the switch on, a teacher's new roster row names only their own class, in their district. It is on `claude/lane-first-release-readiness` at `4a212efab` as `slice-patches/DRAFTROSTER.patch`, sha256 `2e5b353d3e489b09286b5418f4b4bce1676bb0c46394f58e9c2272e81e47395f`. Applied with `git am --committer-date-is-author-date` on `e281c2f33`, it gives the commit its patch names, `8bb996648`, with tree `0cabc61f9d94c008681e97245e9ed46b34736bda`.

GOALS-0 and DRAFTROSTER give the same tree in either order, `ff5b4516e430baa7111699b6e88e1be3c7e68726`. So one variant with GOALS-0 covers both orders.

| Patch | Base | Commit (`git am --committer-date-is-author-date`) | Tree | sha256 |
|---|---|---|---|---|
| `RULESPROMO-2-ON-DRAFTROSTER.patch` | `8bb996648` (`e281c2f33` + DRAFTROSTER), tree `0cabc61f9` | `ea2322815d724d198a5163f09d8d3e21c8148291` | `43a23bf6cd939904519c9ae780e613b2bf76d515` | `9987c38cc4193b14bee5efd2788e464a3d23b3ccf8ce7d7e2a9bc30569c99c9a` |
| `RULESPROMO-2-ON-GOALS0-DRAFTROSTER.patch` | any commit with tree `ff5b4516e` (here `92f84b774`: GOALS-0's `f9880fb9e`, then DRAFTROSTER by `git am`) | `0ddf4827bb76ffacc49b31b45ffdf60a47ee5ade` | `4a8953993322339da8674717bad11bf912ae5783` | `c807ccfd6e4d579134de90a62e8c649ea0f089017b04629705d12370591bd26d` |

**The cut.** It is the same as RULESPROMO-2 and RULESPROMO-2-ON-GOALS0. The only conflict is the draft's deletion:
- `firestore.rules` becomes the draft less lines 116 to 118 (the same comment, checked);
- the permissions page's generated section is regenerated;
- the promotion page's status line names the patch.

DRAFTROSTER's rule comes over with the draft. Its test, `rosterCreateClassDistrictRules`, compared the draft with `firestore.rules`. It now runs `firestore.rules` with the switch absent, off and on.
- The switch-off answer for its twelve teacher creates is what `firestore.rules` decided before the promotion. I measured it on `8bb996648`: every one allowed. It is pinned in the test, so a self-comparison doesn't stand in for it.
- Two comments no longer say "in the draft": one in that test, one in `rosterDistrictServerOnly`.

**Proved, each on a worktree built from its patch with `git am`:**

| | absent / false / true matrices | `test:rules` | platform guards (`rulesOneFile`, `testsAffected`, `rulesPermissions`, and `studentGoalsRulesBlocks` where GOALS-0 is in) |
|---|---|---|---|
| On DRAFTROSTER | all match | 422/422 | 14/14 |
| On GOALS-0 + DRAFTROSTER | all match | 424/424 | 16/16 |

**Mutation, on the DRAFTROSTER variant:** I removed the switch guard (`!districtEnforced() ||`) from `rosterCreateClassIsCallersOwn`. The pinned switch-off test goes red: district B's class becomes refused with the switch off.

**Not run:** the full gate, the read count, and the other mutations.

`RULESPROMO-2-NONROSTER-TEST.patch` also applies with `git am` on both: trees `ab4a29752` and `ca00b5353`. It was not run there.

## Audit four on RULESPROMO-2, and the test it owed (2026-12-20)

**Audit four: TAKE WITH CHANGES, small** (its commit `40852dda9`).
- It reproduced commit `d6f7f7789` and tree `0145bb6bf`, and claim 1 holds byte for byte.
- Its own isolation matrix runs, absent, false and true, each exit 0. Its `test:platform` run passed 21,564, 0 failed.
- Seven of its eight mutations went red. R7, which removes `callerDistrict() != ''` from `isCallerDistrict`, stayed green.

**Owed, and now cut:** a test that, with the switch on, a sign-in with no district claim is refused on a record whose district is empty.

| Patch | Base | Commit(s) | Tree | sha256 |
|---|---|---|---|---|
| `RULESPROMO-2-EMPTYDISTRICT-TEST.patch` (one commit, test only) | RULESPROMO-2 `d6f7f7789` | `a58057d3b6a4d4862bb869f8d67b8bf33be14916` | `1339ff93e37c8b59702198939038375cf7446f4d` | `2064a291c46cb5b516adba481bb698fdba3c17c3b1a7ceadb8eed16b59f5528d` |
| `RULESPROMO-2-DISTRICT-TESTS.patch` (two commits: the non-roster test `f2db6f064`, then this one) | RULESPROMO-2 `d6f7f7789` | head `f25b26d7e9ef618da6e2fd1d0b38b61c02331dc7` | `c9a4e4f71d089cb102f670a13127d42c5ff47885` | `ada741d2be8d9f2f12b57a31b04f80684ec288e67f2d98cfc93c4e8d1655af6a` |

The two single test patches change the same import line, so they don't apply on top of each other. To land both, use the two-commit series.

**The test** is in `tests/rules/districtIsolationMatrixEnforced.test.mjs`. With the switch on, two sign-ins are refused: one with no district claim, and one with an empty district claim. Each is refused when it:
- gets its own preferences record that has no district;
- gets its own preferences record whose district is empty;
- creates its own preferences record without a district.

With the switch off, the same reads and the create are allowed.

**Results:**
- Lint exits 0.
- `test:rules`: 415/415 for the single patch, 416/416 for the series.
- R7 turns the new test red, and only that test, on both the single patch and the series.

**The series on the other promotion versions:** it applies with `git am` on each, but was not run there.

| Version | Tree |
|---|---|
| ON-GOALS0 | `4871d2e10` |
| ON-DRAFTROSTER | `d275338c3` |
| ON-GOALS0-DRAFTROSTER | `d53b54bd3` |

**To know before deploy** (audit four): `districtEnforced()` uses `exists()`. That is one billed document read on every request that reaches it, even when the flag document is absent, and it counts toward the rules' limit of 10 document accesses per request, or 20 in a batch or transaction. The read count above measures it per view.

## The district tests on every version, the billed read, and the gate on the version that lands (2026-12-20)

**Audit four on `RULESPROMO-2-DISTRICT-TESTS`:** TAKE (its commit `f7235eefd`). Tree `c9a4e4f71` reproduced. R7 is red now, and its R8 is red in that file too.

**The two district tests on each version** (the series applied with `git am --committer-date-is-author-date`, then cut from that version):

| Patch | Applies on | Head | Tree | sha256 |
|---|---|---|---|---|
| `RULESPROMO-2-DISTRICT-TESTS.patch` | RULESPROMO-2 `d6f7f7789` | `f25b26d7e` | `c9a4e4f71d089cb102f670a13127d42c5ff47885` | `ada741d2be8d9f2f12b57a31b04f80684ec288e67f2d98cfc93c4e8d1655af6a` |
| `RULESPROMO-2-ON-g0-DISTRICT-TESTS.patch` | ON-GOALS0 `a01db434c` | `cbc1dc8b02fb4fb6f70d0dd974fec7b9548a4b3a` | `4871d2e107d728364f39937bb7dde4230031eec2` | `5c2793333b9ae373cc2792965fee20e76b860a0e8d67a6a07aa5e83388c67a66` |
| `RULESPROMO-2-ON-dr-DISTRICT-TESTS.patch` | ON-DRAFTROSTER `ea2322815` | `610edf8de1724ee4d15828cfb04e3fd2c12c36fc` | `d275338c3d97ad8d05f73e06b64cb1d0adffd3da` | `05debbabc12b378f291a391acef53ed9fd6410ab0ae58966797e99c2d00c2bb2` |
| `RULESPROMO-2-ON-g0dr-DISTRICT-TESTS.patch` | ON-GOALS0-DRAFTROSTER `0ddf4827b` | `816f9f58b4552c63acea811d132a7c0d108529c5` | `d53b54bd3d4add3580529aae5c2c86ccca0e001a` | `da2c4dadd6922e9d804d79c8857c5f98d5481b00ce85e52dcb57e50ec9ace638` |

On the GOALS-0 and DRAFTROSTER versions, the enforced suite passes 8/8. Audit four's R7 (`callerDistrict() != ''` removed) turns the new test red there, and only that test. The GOALS-0 + DRAFTROSTER version is covered by the gate and mutations below.

**The version that lands, gated:** GOALS-0 + DRAFTROSTER + the promotion + the two tests. Head `816f9f58b`, tree `d53b54bd3`, in its own worktree with fresh `npm ci` installs. Every step exited 0, and the tree was clean after.

| Step | Result |
|---|---|
| Lint, switch ledger, functions manifest | exit 0 each |
| `test:rules` | 426/426 |
| Both builds, first-load budget | exit 0 |
| Emulator suites: two-district rehearsal, readiness, callable boundaries, callable isolation | 28, 9, 80 and 5, all passed |
| The 22 CI steps run locally | all exit 0 |
| `test:platform` | 21,572 tests: 21,570 passed, 0 failed, 2 skipped |
| The 2 skipped, under the emulator | 2/2 |

**The read count, on this version:** with the flag absent or off, 12 of the student's 13 requests read the flag, and 9 of the teacher's 12. The same as RULESPROMO-2.

**Mutations, on this version, all 13 red.** The rules mutations were each run against the whole of `test:rules`:

| Mutation | Red |
|---|---|
| R1 the switch on when its document is absent | `firestore-rules.test.mjs`: 59 checks fail, which stops the run |
| R2 any value but false counts as on | 3 (`"true"`, 1, null) |
| R3 `districtUnchanged()` always true | 2 (the non-roster test, "no write … can name another district") |
| R4 the roster line removed | 4 |
| R5 no district claim matches an empty district (audit four's R7) | 1 (the new test) |
| R6 `districtUnchanged()` removed from the top-level helper | 2 |
| R7 `districtUnchanged()` removed from the roster helper | 2 |
| R8 DRAFTROSTER's switch guard removed | 15 |
| R9 browsers may write `platformFlags` | 8 |
| R10 a goals deny block removed | 2 (`studentGoalsRulesBlocks`) |
| P1 the draft named in `src/App.jsx` | `rulesOneFile` |
| P2 an enforced-table cell changed | `attemptSignalsNeverGrade` |
| P3 the past-pull-request map emptied | `testsAffected` |

**Not run:** the browser QA journeys, and anything against a real project.

**Every document the rules read** (`slice-patches/RULESPROMO-read-total.mjs`, the read-count journeys, emulator):

| | Today's `firestore.rules` (`e281c2f33`) | After the promotion, switch absent | Switch off |
|---|---|---|---|
| Student, 13 requests | 14 documents | 26 (+12) | 26 |
| Teacher, 12 requests | 4 documents | 13 (+9) | 13 |

The added documents are exactly the requests that read the flag. The flag is read once per request, even where the rules also call `get()` on it.

**Audit four on the version that lands** (RULESPROMO-2-ON-GOALS0-DRAFTROSTER plus the g0dr district tests): **TAKE, by delta, nothing owed.**
- Its record is on `claude/lane-audit-four` at `08e1b990a`.
- The final tree is `d53b54bd3`, and all four intermediate trees match.
- The delta against `c9a4e4f71` is as stated, and `firestore.rules` is the GOALS-0 + DRAFTROSTER draft less the three comment lines.
- Its own runs: all three matrices match; targeted rules suites 27/27 and 5/5; its mutations 4/4 red.
