# Slice patches (main-alone sets), for the lead to apply

Each patch is `git format-patch --binary` of one slice against `main` at `644199b57`. Apply it with `git am` on a checkout of that commit, then confirm that `git rev-parse HEAD^{tree}` equals the tree below. This folder is not for the spine; remove it once the slices are open.

`main` has since moved to `7309f4dc9` (C as #781, B as #782). B changed only the rules, the draft, two rules test files, the isolation tables, the draft manifest and the permissions table. F, G and E touch none of those, so they keep the base `644199b57`, and their patches apply on C's branch (`f6088189d`) as they are.

| Slice | Base | Slice head commit | Tree of the slice head | sha256 of the patch | Contains |
|---|---|---|---|---|---|
| C | `644199b57` | `9283ab63696a69ed5a3700fe39aef1e217fd64af` | `33462f8360e0c3a10f5ac24575be3931c3b24d99` | `f935dfa4ff747535918869f9f0c36abbb3e1daa70e44aec58a03d2b4403a6a18` | C only (1 commit) |
| F | `644199b57` | `68c6edb52d3d2ed2a667552f7cdf3cb53cc728ac` | `75bb9e8fd509726eb38c1fa05408eb8883361f19` | `9503578184dad2536d4afa68cf92e08927d40d157ec6eda246a58a837c61aa14` | C's commit (9283ab636), then F's: 2 commits |
| G | `644199b57` | `633ada917c063ad22b95bb087dd47fd0599e18ba` | `68aad39bb0a6d0b6d871b0a017b67e1268f096e4` | `24ce17505484a2979a979fdb353846bd3738d729c74b9e9b5ecb913cb461a5a2` | C's commit (9283ab636), then G's: 2 commits |
| G2 | `61f050876` (the lead's G branch) | `530aebcb527f37147cc1db2fe006cbe04393eec3` | `ab0e38097ce2f5d641cd88620d579b2055669acc` | `04c9308a2c7d34e910b98463dd51614aef0e2e0f310cdef2f72b5fa6dbe10a4e` | one commit: G's ledger notes file |
| G3 | `7395b0065` (the lead's G branch, #786) | `67738564183b68aa5eefbf15fdcf07a470230101` | `2a8b14e973d1d3ad63312cdbcae8fbb8642d8343` | `79f05a8a8358ba6250e85a9f7c1013f9daf4c89b93af7a4c035f522d7f4bbc2d` | one commit: CI runs the My Math Path freeze driver |
| E | `644199b57` | `ffdaefb898d3760642d3ba924bdbadc5b47d2740` | `c36fd722e1cf6b2f459591cc1db9d5f4f9f32b3e` | `d0a38662df3324e5f03dabd92fc2a4dc570c7fa79f1d1c823d7a32933971c4f6` | C's commit (9283ab636), then E's with its notes file: 2 commits |
| E2 | `22639a638` (the lead's E branch) | `05160d4f401af70c3e83dd048a7640b0a49a4568` | `288325a576537ce2b2b7f627e89f99b6f99eadf5` | `ec7b4a15fb7421dab9615c80f7f1169292687e33395ebeee78d2ec2e562aa402` | one commit: the jobs suite's two pass-A expectations |
| W | `7309f4dc9` | `24d6dd0224b34591ab9768787b9bdd7ad25b929e` | `4031bffcba27aeb7348f1d0ac68186f3ba211af2` | `817d123eeda6c0d8c532c85b0beb1a05f9e7d1569a23113a1837dc6fd95b8baa` | one commit: the ledger check prints the answer, and counts only a branch's own entries. No `functions/` or `src/` hunk, so no records and no notes file. Needs the audit's review and the owner's yes |
| T | `7309f4dc9` | `c2911056e64ea77e9fa72aa37868f93ded3ad747` | `07a510d442f97e331fbdc116ba1a83b602e062d8` | `4b3f96a1b5b68994430989779e90b3d4fcaed7b26afa55d68255d771b2d0417b` | one commit: documents only, 195 added and 14 updated; 32 carry the "not all on main" line. Outside B–L: needs the owner's yes |

## W: the ledger's answer is printed, not tracked

`npm run ledger:switches` exits as follows, before and after W:

| Case | Before W | After W |
| --- | --- | --- |
| Every hunk has a box, none is (e), none of the branch's recorded hunks is gone | 0 | 0 |
| A hunk with no entry, or with box `null` | 1 | 1 |
| A hunk boxed (e) | 1 | 1 |
| An entry the branch added or changed whose hunk is gone (not pruned) | 1 | 1 |
| `--write-pending --prune` run with gone hunks | 0 (when nothing else fails) | 0 (when nothing else fails) |
| git cannot answer (a bad ref, say) | 2 | 2 |
| The document's generated blocks differ from the records | 1 | the case no longer exists: the document has no generated block |
| An entry byte for byte at the merge base whose hunk is gone (a merged pull request's records, not yet in `on-main/`) | 1 (GONE) | **0**, listed "ON THE BASE" |
| An entry byte for byte at the merge base that matches one of the branch's hunks | 0 (it boxed the hunk) | **1** (NO BOX): stricter |

The only exit that goes from 1 to 0 is the merged pull request's records. The only exits that are new are stricter ones.

Each rule was mutation-checked against `tests/platform/switchLedger.test.mjs`. Every mutation below makes the tests fail:

| Mutation | Tests failing |
| --- | --- |
| The base's entries counted as the branch's own | 3 |
| The base's entries used to box the branch's hunks | 2 |
| The branch's own gone entry passes | 2 |
| An (e) passes | 1 |
| A hunk without a box passes | 5 |
| An entry counted as the base's by key, not byte for byte | 3 |
| The base's lines taken from any record file, not the same one | 1 |
| The answer not written to the CI summary | 1 |
| `--write-pending` drops the base's entries | 1 |

W's slice gate on `7309f4dc9` + W:
- lint 0 (warnings only, all already on `main`); `build` and `build:firebase` 0; first-load budget within baseline. The built browser files are byte for byte `main`'s; only `.vite/manifest.json` differs.
- `test:rules` 338/338.
- Platform shards 5410, 5006, 5293 and 5246 (+2 skipped); 0 fail.
- functions-manifest against `7309f4dc9`: 267 = 267 and 4 = 4, every definition identical. No function added.
- text-pinned OK; `ledger:switches` exit 0.
- No emulator suite exercises the ledger.

## T: documents, and which of them describe what is not yet on main

T is documents only: 195 added and 14 updated, from the working branch (`claude/district-platform-phase2` at `a7f0004b0`). The spine-to-main plan is taken from this lane as it is now. Nothing T adds is code, a test, a rule or a workflow.

**32 pages describe work that has not all reached `main`.** A reader of `main` could take them as describing `main`. Each starts, under its title, with this line:

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

The 32:

- `docs/commercial/owner-decisions.md`
- `docs/handoffs/district-platform-lead.md`
- `docs/handoffs/lanes/connectors-rostering.md`
- `docs/handoffs/lanes/export-purge.md`
- `docs/handoffs/lanes/pilot-report.md`
- `docs/handoffs/lanes/rostering-designs.md`
- `docs/handoffs/lanes/rules-matrix.md`
- `docs/plans/2026-12-11-district-go-ahead-runbooks-DRAFT.md`
- `docs/plans/2026-12-11-my-path-journey.md`
- `docs/plans/2026-12-11-operator-tools-safety-audit.md`
- `docs/plans/2026-12-11-pilot-results-report-design.md`
- `docs/plans/2026-12-11-student-deletion-trace.md`
- `docs/plans/2026-12-11-two-district-rehearsal.md`
- `docs/plans/2026-12-12-client-set-district.md`
- `docs/plans/2026-12-12-decision-69b-assignment-work-in-mastery.md`
- `docs/plans/2026-12-12-demo-school.md`
- `docs/plans/2026-12-12-fresh-start-break-plan.md`
- `docs/plans/2026-12-12-fresh-start-runbook-DRAFT.md`
- `docs/plans/2026-12-12-pilot-report-adversarial-read.md`
- `docs/plans/2026-12-13-backfill-district-from-anchors-design.md`
- `docs/plans/2026-12-13-break-plan-corrections.md`
- `docs/plans/2026-12-13-break-rehearsal-findings.md`
- `docs/plans/2026-12-13-browser-district-key.md`
- `docs/plans/2026-12-13-deletion-and-purge-state.md`
- `docs/plans/2026-12-13-deletion-learns-outside-ids-design.md`
- `docs/plans/2026-12-13-first-sign-in-security-pass.md`
- `docs/plans/2026-12-13-shared-banks.md`
- `docs/plans/2026-12-14-demo-district-next-steps.md`
- `docs/plans/2026-12-14-labelling-old-records-owner-page.md`
- `docs/plans/2026-12-14-spine-to-main-pull-requests.md`
- `docs/plans/2026-12-14-switches-off-audit.md`
- `docs/plans/README-district-platform.md`

**9 pages carry no such line.** They are designs, pictures or plans, which describe nothing as built:

- `docs/design/student-view-2026-12/README.md`
- `docs/plans/2026-12-11-report-a-bad-question-design.md`
- `docs/plans/2026-12-13-demo-district-design.md`
- `docs/plans/2026-12-13-first-sign-in-day-screen.md`
- `docs/plans/2026-12-13-modeling-lab-evaluation-lost.md`
- `docs/plans/2026-12-13-roster-import-design.md`
- `docs/plans/2026-12-14-student-view-build-plan.md`
- `docs/plans/2026-12-14-student-view-design.md`
- `docs/plans/2026-12-14-student-view-inventory.md`

The evidence files under `docs/` (transcripts `.txt`, screenshots `.png`, scripts kept as `.mjs.txt`) have no line either. They are records of a run, each named by the page that cites them.

**Left as `main` has them:**
- The switch ledger's records and document (`docs/plans/switch-ledger/**`, `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`). They travel with each slice and with W.
- The two pages generated from code: `docs/commercial/data-map.md` and `docs/plans/2026-12-10-rules-permissions-sorted.md`. The spine's versions describe collections and rules that are not on `main`, and their tests (`districtDataMap`, `rulesPermissions`) fail with them. Each goes with the pull request that changes the code it is generated from.
- The draft-rules lane's three documents (owner-tied lists, district queries plan, January switch order). They go with M.

**Checks on `7309f4dc9` + T:**
- lint 0; `ledger:switches` exit 0.
- Every platform test that reads `docs/` (244 files, 2,892 tests): all pass.
- The first run failed 4 tests, all on the two generated pages above; they were then left as `main` has them.
- `git am` on `7309f4dc9` gives the tree above. Its whitespace warnings are from evidence transcripts, kept as they were.
