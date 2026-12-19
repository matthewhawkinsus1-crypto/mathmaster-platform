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
