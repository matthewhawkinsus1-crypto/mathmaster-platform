# The rules promotion, final cut on main `09b0271d9` (2026-12-21)

`main` `09b0271d9281757a3d7f59d4f1fd5f1f524a7c13` (tree `b1eb76fef63e`) carries #867, #866 and #862. Each commit below was rebuilt from its patch file with `git am --committer-date-is-author-date` on a clean worktree of that commit (full history), and gave the same commit and tree.

| Patch | Applies on | Commit | Tree | sha256 |
|---|---|---|---|---|
| `DRAFTROSTER-as-applied.patch` (the readiness lane's DRAFTROSTER, unchanged: patch-id `c1a6032b8`) | `09b0271d9` | `bb8eb0152446111125e77969166136f71e35dae8` | `512bb222a6e2e0b28a0e9fe1337420e220d60b89` | `fa192589a9fd33bbd1233685f0edbcfd8f3a77e9771524da294d25ead8770957` |
| `RULESPROMO-4-ON-DRAFTROSTER.patch` (the promotion) | `bb8eb0152` | `bb4aac7c45984d214554bdb2bcfd9b3937bd75bd` | `f629dfbea6a07528622183085e463de6c5defc74` | `331815a8acb3c89c033f8d1827334745af41875bd330335a4b019019913614fb` |
| `RULESPROMO-4-ON-DRAFTROSTER-DISTRICT-TESTS.patch` (two commits, test only) | `bb4aac7c4` | `70c33cba4945a7f44cf0c5e4a07fda8e4a23b7cb` | `c7052b6bb22a62ba7edac373e497568e1080c8f3` | `b28ceb698321350231fe6934fb52e9e14746cc63c196ca55500080e2329a81c3` |

**Final tree: `c7052b6bb`.**

## The join with #862

#862 (lesson import) added four deny-all blocks to both rules files at the same place, after `familyMessages`: `aiLessonImports`, `aiUsageBudgets`, `aiUsageMonths` and `aiUsageLedger`. The `match` lines are identical in the two files. Only the comment above them differs: three lines in `firestore.rules`, one line in the draft.

The promotion makes `firestore.rules` the draft's text, so the blocks are the same and that comment is the draft's one line. Every request on those paths is still refused to every browser, and the matrix and `serverOnlyCollectionsRules` both say so.

Applying the cut met two conflicts, resolved as in every cut:
- the draft's deletion, because #862 changed the draft;
- the permissions page's generated section, regenerated from `node scripts/list-rules-permissions.mjs`.

`firestore.rules` merged automatically to #862's three-line comment, and was then set to the draft's text.

**The invariant, byte for byte:** `git show bb8eb0152:firestore.rules.district-draft | sed '116,118d' | cmp - firestore.rules` passes, and the draft file is deleted.

**Against the audited `d53b54bd3`:** in `firestore.rules`, `tests/rules/`, `tests/platform/tenancy/` and the matrix generator, six files differ. Each one's added and removed lines are exactly #862's own change, between `ac7449653` and `09b0271d9`, to that file; for `firestore.rules`, #862's change to the draft.

| File | Lines changed |
|---|---|
| `firestore.rules` | +5 |
| `tenancyInventory.mjs` | +14/−5 |
| `districtIsolationMatrix.expected.json` | +172 |
| `districtIsolationMatrix.enforced.expected.json` | +172 |
| `districtIsolationSeeds.mjs` | +4 |
| `serverOnlyCollectionsRules.test.mjs` | +4 |

Nothing else differs.

**State:** cut and gated. Every gate step returned 0 on `c7052b6bb`, in a clean worktree rebuilt from the three patch files on `09b0271d9` with `git am`. The trees matched exactly, and both installs were fresh `npm ci`.

| Step | Result |
|---|---|
| lint, ledger, manifest | 0 |
| test:rules | 426/426, plus storage 258/258 |
| isolation matrix, flag absent / false / true | each "matches the rules" |
| build, first-load budget | 0 |
| emulator: two-district rehearsal | 28/28 |
| emulator: lesson import | 6/6 |
| emulator: storage rules | 8/8 |
| emulator: district readiness | 9/9 |
| emulator: callable boundaries | 80/80 |
| emulator: callable isolation | 5/5 |
| emulator: retro | 2/2 |
| CI steps | 22/22, each 0 |
| test:platform | 21,957 passed, 0 failed, 2 skipped (21,959) |
| working tree after the run | clean |

Nothing was run against production, and nothing was deployed.

**Audit four, 2026-12-21:** TAKE on the final cut (tree `c7052b6bb`), nothing owed (`claude/lane-audit-four` `b7446438e`). Know before deploy: one extra billed rules read per request, even with the switch off; read the district flag before releasing the rules.
