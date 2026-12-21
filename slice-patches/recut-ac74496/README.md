# The rules promotion, re-cut on main `ac7449653` (2026-12-21)

Every commit was rebuilt from these files with `git am --committer-date-is-author-date` on a fresh worktree of `ac7449653` (tree `616132513d75`, full history), and gave the commit and tree below.

| Patch | Applies on | Commit | Tree | sha256 |
|---|---|---|---|---|
| `DRAFTROSTER-as-applied.patch` (the readiness lane's patch, unchanged: same patch-id `c1a6032b8`; only the index abbreviations differ) | `ac7449653` | `b1ecbbdaee1af5733c42c90359b571f349faa0ec` | `d4e5e2750f41aca863a9ef76f9b3fdfa5ce45905` | `d0fb607ac367569f5d4bc4d3e614be34d08e9887c6b2279ed92cca0e7e83f77f` |
| `RULESPROMO-3-ON-DRAFTROSTER.patch` (the promotion) | `b1ecbbdae` | `e2262311dacb369ab54224d56881aca9baf4840d` | `ed34bb3b9d4652f6c172a1754d7ba5fa4e882601` | `a0357e47332327f26c859f41744ea3bf2b5b49954d1277a4a3dd38e37745f044` |
| `RULESPROMO-3-ON-DRAFTROSTER-DISTRICT-TESTS.patch` (two commits, test only) | `e2262311d` | `c218859df88a61052c07569b98f8ac43a470e21a` | `cff9e0e100faa51cc4ea20a9846617654a17c2e8` | `f8c362a8280efba5e4d91a695c395b29467a6564dc226d712de6ce457edf9a60` |
| `RULESPROMO-3.patch` (the promotion on main alone, without DRAFTROSTER) | `ac7449653` | `cfd7e13f850a4de80cbdbc39dbccd92928129d1e` | `2c7c2ebf8938b587626f7624dfd9e8345701c7ca` | `070d397ce0504c852df4be5efe8a883e4f065f0e8506eef7ef324c03321c5865` |
| `RULESPROMO-3-DISTRICT-TESTS.patch` (two commits, test only) | `cfd7e13f8` | `b7a8697bad08033bf6b59e7ef48bd8adaad7a9b7` | `98010c5bfcced4f06ad8c7dd1530505f769108cd` | `efe57d5d5f0400a5c24533a93e15f629ee135929ceaba71d791cd4806635d341` |

The landing order is DRAFTROSTER, then the promotion, then the tests: final tree `cff9e0e10`.

**The invariant, checked byte for byte on both promotion versions:** `firestore.rules` after the patch is the base's `firestore.rules.district-draft` without lines 116 to 118 (the "A DRAFT FOR REVIEW" comment), and the draft file is deleted:
`git show <base>:firestore.rules.district-draft | sed '116,118d' | cmp - firestore.rules`

**The gate, on the landing version** (`c218859df`, tree `cff9e0e10`), in its own worktree built from these patches with fresh `npm ci` installs. Every step exited 0, and the tree was clean after:

| Step | Result |
|---|---|
| `ledger:switches`, lint, functions manifest | exit 0 each |
| `test:rules` | 426/426 |
| Isolation matrix dry runs, flag absent / false / true | each matches its table (163 paths, 13,040 requests) |
| Both builds, first-load budget | exit 0; within baseline |
| Emulator suites: two-district rehearsal, district readiness, callable boundaries, callable isolation | 28, 9, 80 and 5, all passed |
| The 22 CI steps run locally | all exit 0 |
| `test:platform` | 21,750 tests: 21,748 passed, 0 failed, 2 skipped |
| The 2 skipped (they need an emulator), under the emulator | 2/2 |

**The main-alone version** (`b7a8697ba`, tree `98010c5bf`): the three matrix dry runs match, and `test:rules` is 418/418. Not run: the rest of the gate.

**Not run:** the browser QA journeys, the read count and the mutations on this cut, and anything against a real project. The rules, rules tests and tables are byte-identical to the 20 December tree `d53b54bd3`, where the read count and all 13 mutations were run, and which audit four took.

## What changed since `d53b54bd3`

**Conflicts:** none. Applied on `ac7449653`, every patch went in cleanly.

**Rules main added since `e281c2f33`:** one merge only, #858 (GOALS-0, `cc568423c`). Its rules files, goals tests, tables, seeds and tenancy inventory are byte-identical to the GOALS-0 patch the 20 December cut was built on. So nothing new must come over with the draft.

Between `d53b54bd3` and `cff9e0e10`, `firestore.rules`, `tests/rules/`, the tenancy inventory and the matrix generator are identical. In the promotion's own files, only two lines differ: the promotion page's status line and the permissions page's generated stamp. The other 133 differing files are main's own merges.

**Main or the stack:** cut on main alone. The stack drafts touch no rules file and no test the promotion changes:
- R1 to R4 and claims are #869 to #873, HOLD drafts based on `c451f27ec` and on each other.
- The only files they share with the promotion are two planning documents: `docs/plans/2026-12-11-what-changes-with-every-switch-off.md` (#869 to #872) and `docs/plans/2026-12-14-january-switch-order.md` (#870, #873).
- The January order (the promotion at step 14, after R4) is an order of release, not of code. Cutting over the drafts would tie the promotion to code that is on hold and not yet approved.
- Whichever lands second may meet a text conflict in those two documents only.

**Today's three:**
- #862 (lesson import) changes `firestore.rules`, the draft, both isolation tables, the seeds, the tenancy inventory, `serverOnlyCollectionsRules` and the permissions page. The final cut must be made on it.
- #866 and #867 touch no rules file and no rules test.

**#840** (`claude/pr-rules-promotion`, head `a47a29ba6` on `94ba51c2b`, one commit, 47 files) is the first cut. Every file it changes is in the re-cut:
- 41 of the 47 are changed in exactly the same way.
- The other 6 differ only because main moved: the rules files, the permissions page and the stamp test. The two tests and the promotion page's status and counts were updated by this lane.
- No line in #840 is missing from the re-cut except its old status and old counts.
- The re-cut adds 6 files #840 lacks: the two goals tests, the DRAFTROSTER test, the roster and server-only tests (#843, #844), and the enforced table.

The re-cut replaces it.

**Readiness lines 1, 3 and 6:**
- **Releasing the promoted rules with the switch absent:** none of them is needed, because no decision changes (the flag-absent and flag-false matrices).
- **Turning the switch on:** `scripts/set-district-rules-flag.mjs` refuses without lines 1, 3 and 6 READY (`scripts/lib/districtRulesFlag.mjs:22`). They are also what the rules need:
  - line 1: the district's record is active;
  - line 3: every record carries a district;
  - line 6: every account carries the district label, so no caller has an empty claim.
- Line 3 walks the same collection inventory as the isolation matrix (`tests/platform/tenancy/tenancyInventory.mjs`).
- Line 7 reads the flag back after the write.
- Line 14 (new with GOALS-0) is about goal words, not the rules.
