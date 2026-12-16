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
| W | `53943fb2b` | `346f9491810875127448ffc7c0b1d486aa345d31` | `72325b2b7226c82fdf150e19a3d16c8a0370f4a5` | `7e508d9b437f489c8da7a6364eadde4a143cb8df3d5c94af2c364010315e323d` | one commit, re-cut on `main` after #785 (earlier cuts: `24d6dd022` on `7309f4dc9`, `b6fb8655c` on `5e38fb903`): the ledger check prints the answer, and counts only a branch's own entries; also moves the records of #784 and #785 to `on-main/pr784.json` and `pr785.json`, with their hashes. No `functions/` or `src/` hunk, so no records and no notes file. Needs the audit's review and the owner's yes |
| T | `7309f4dc9` | `e1e32e73ab0a671a7fc8e8cfac1b7d78e024081a` | `7392def01da365a1275774052072defaecade371` | `0e970d45ab5c18399d00e09f2bae39f4d986706cd693659db203b598a91c6a24` | one commit, the tree of the pushed `claude/pr-t-documents` at `f6a9af553` (the audit's TAKE, with its two fixes); documents only, 106 added and 14 updated; 32 carry the "not all on main" line. Needs the owner's yes |
| K2 | `f4414c760` (#791's head) | `0c83f6fc0d426037c6a9a4cb06a616ac21dc4e1` | `36b0fd50bfe8ea6fa67892bc393267f3567de808` | `61c71591485d4f79160e2ec5bcf91d970e38cfcb5efbf7210916048cbcf2da65` | one commit (K2), then main `ae250b639` merged in by the steps in the K2 section: merge commit `c81076b9b`, tree `fd6aca232a4060acf07ef49e317130cc9af09e71` |
| CI-rehearsal | `9865dcece` | `9766efd9d7222a2987313b4d08cdaf7eb93f9038` | `94bb1e087a3e842a3beeed9b60f39badd09a352f` | `c822e857f8c0f3a2edf286aed58baef99a13b82b0cd287f80fc23e90a4a839e1` | one commit, `CI-rehearsal.patch` (see the CI-rehearsal section); the audit said TAKE |
| CI-reading | `c0801f902` | `7fcec50645d0fa681aba71c86e9ec27dbacfb335` | `626b90a8e09d8a1ef8aea7976e8febd0fa9d8135` | `bf279e8ce57986aeae7a0e78a011f252a6ab80ac5cf284b0eeebd47decc6d030` | one commit, `CI-reading.patch` (see the CI-reading section) |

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

W's slice gate on `53943fb2b` + W (the final cut, after #785):
- lint 0 (warnings only, all already on `main`); `build` and `build:firebase` 0; first-load budget within baseline. W changes no file under `src/` or `functions/`, no `index.html`, no build configuration and no package file.
- `test:rules` 345/345.
- Platform shards 5403 (+2 skipped), 5276, 4958 and 5320; 0 fail.
- functions-manifest against `53943fb2b`: 267 = 267 and 4 = 4, every definition identical.
- text-pinned OK; `ledger:switches` exit 0.
- `git am` on `53943fb2b` gives the tree above.
- #785's history: `on-main/pr785.json` (head `3e8665070`, base `5e38fb903`): F's four record files as on `main`, 12 hunks (7 c, 5 d, 0 e). Its four live record files are deleted.

The cut on `5e38fb903` (after #784) had the same gate, green: rules 345/345; shards 5403 (+2), 5275, 4956, 5320.
- lint 0 (warnings only, all already on `main`); `build` and `build:firebase` 0; first-load budget within baseline. W changes no file under `src/`, no `index.html`, no build configuration and no package file, so the built browser files are `main`'s.
- `test:rules` 345/345.
- Platform shards 5403 (+2 skipped), 5275, 4956 and 5320; 0 fail.
- functions-manifest against `5e38fb903`: 267 = 267 and 4 = 4, every definition identical. No function added.
- text-pinned OK; `ledger:switches` exit 0.
- `git am` on `5e38fb903` gives the tree above.

The re-cut differs from the first cut only by:
- the ledger document, where `main` had changed only the generated blocks W removes;
- #784's housekeeping: `docs/plans/switch-ledger/on-main/pr784.json` (head `c5dfd2081`, base `7309f4dc9`, one entry, key `1eba78285200de33`), its sha256 in `ON_MAIN_SHA256`, the live record deleted, and a line of history in the ledger document.

The test file's rules are unchanged, so the mutation checks above still stand.

The first cut's gate on `7309f4dc9` + W: rules 338/338; shards 5410, 5006, 5293 and 5246 (+2 skipped), 0 fail; manifests identical; built files byte for byte `main`'s except `.vite/manifest.json`.
- No emulator suite exercises the ledger.

## T: documents, and which of them describe what is not yet on main

T is documents only: 106 added and 14 updated, about 1.6 MB (the patch is 1.1 MB), from the working branch (`claude/district-platform-phase2` at `a7f0004b0`). The spine-to-main plan is taken from this lane as it is now. Nothing T adds is code, a test, a rule or a workflow.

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

**5 pages carry no such line.** They are designs or plans, which describe nothing as built:

- `docs/plans/2026-12-11-report-a-bad-question-design.md`
- `docs/plans/2026-12-13-demo-district-design.md`
- `docs/plans/2026-12-13-first-sign-in-day-screen.md`
- `docs/plans/2026-12-13-modeling-lab-evaluation-lost.md`
- `docs/plans/2026-12-13-roster-import-design.md`

The evidence files under `docs/` (transcripts `.txt`, scripts kept as `.mjs.txt`) have no line either. T now carries no picture and no PDF. They are records of a run, each named by the page that cites them.

**Left as `main` has them:**
- The switch ledger's records and document (`docs/plans/switch-ledger/**`, `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`). They travel with each slice and with W.
- The two pages generated from code: `docs/commercial/data-map.md` and `docs/plans/2026-12-10-rules-permissions-sorted.md`. The spine's versions describe collections and rules that are not on `main`, and their tests (`districtDataMap`, `rulesPermissions`) fail with them. Each goes with the pull request that changes the code it is generated from.
- The draft-rules lane's three documents (owner-tied lists, district queries plan, January switch order). They go with M.
- **Left on the spine, re-cut 2026-12-15 (89 files, 6.7 MB of the first cut's 9.2 MB):**
  - The student-view design (`docs/design/student-view-2026-12/`, 84 files, 5.6 MB of pictures, mockups and a PDF) and its three plans (`2026-12-14-student-view-build-plan.md`, `-design.md`, `-inventory.md`). The build plan says no code is written and nothing is built before the multi-district work is done. They go with that build's first slice.
  - The My Path journey's two screenshots (`docs/plans/2026-12-11-my-path-journey-f1f2/`, 1.1 MB). They go with My Path's slice.
  - Two bannered pages name those paths: `owner-decisions.md` (the phone design sent to the owner) and `handoffs/lanes/rules-matrix.md` (F2). On `main` the paths do not exist until those slices land. Both pages already say that not all of them is on `main`.

**The audit's TAKE (2026-12-15), with two fixes** that the lead applied on the pushed branch as `f6a9af553`, and that `T.patch` now carries (one commit, the same tree):
- The repository's address reads `<owner>/mathmaster-platform` in `docs/handoffs/district-platform-lead.md` and `docs/plans/2026-12-12-demo-school.md` (2 places).
- Session scratch paths read `<scratch>` in the three evidence scripts `vouch5.mjs.txt`, `mutateDeletion5.sh.txt` and `mutateStore5.mjs.txt` (14 places).
- The patch still shows the old address once, as a removed line: it is `main`'s own copy of the lead handoff, which T changes.
- The first cut's slice head was `58cbb2113`, tree `c4f670e79`.

**Checks on `7309f4dc9` + T (re-cut, slice head `58cbb2113`):**
- lint 0; `ledger:switches` exit 0; `check-text-pinned-tests` OK.
- Every platform test that reads `docs/` (244 files): 2,892 tests, all pass.
- The first cut's first run failed 4 tests, all on the two generated pages above; they were then left as `main` has them.
- `git am` on `7309f4dc9` gives the tree above. It also applies cleanly on `main` at `5e38fb903` (after #784). Its whitespace warnings are from evidence transcripts, kept as they were.

**The ten largest files in T** (every one is a page `main` needs; the pictures and the PDF are no longer in T):

| File | Bytes |
| --- | --- |
| `docs/handoffs/lanes/export-purge.md` | 139,468 |
| `docs/handoffs/lanes/connectors-rostering.md` | 105,484 |
| `docs/commercial/owner-decisions.md` | 85,956 |
| `docs/plans/2026-12-11-operator-tools-safety-audit.md` | 73,980 |
| `docs/plans/2026-12-11-pilot-results-report-design.md` | 68,542 |
| `docs/plans/2026-12-14-spine-to-main-pull-requests.md` | 67,519 |
| `docs/plans/2026-12-12-pilot-report-adversarial-read.md` | 60,964 |
| `docs/handoffs/district-platform-lead.md` | 46,224 |
| `docs/plans/2026-12-11-student-deletion-trace.md` | 42,769 |
| `docs/handoffs/lanes/rules-matrix.md` | 36,120 |

**What T must not carry: the scan.** Each pattern was searched with `grep -I -o -i -E` over all 120 files T adds or changes, as whole files. Every hit was then read.

| Looked for | Pattern | Hits | What they are |
| --- | --- | --- | --- |
| Email addresses | `[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}` | 30 | All on reserved example domains (`example.org`, `.test`, `.example`, `gmail.example`), except `enavarro@demo.mathmasterlearning.org`: the demo school's invented teacher, on MathMaster's own domain; the page says every name is invented and it is not a mailbox |
| The owner's name or account handle | the owner's first name, last name and account handle (not repeated here) | 2 | The repository's own GitHub address (in a clone command and an API path). The audit had both changed to `<owner>/mathmaster-platform` (below) |
| Personal matters | `divorce`, `wife`, `husband`, `my son/daughter/kids`, `medical`, `doctor`, `hospital`, `diagnos…`, `salary`, `bank account`, `ssn`, `social security`, `home address`, `birthday` | 3 | All technical: `liveChallengeRooms/diagnostics` (2), and a note that a game alias can be a student's real name |
| Phone numbers | `\(?[0-9]{3}\)?[-. ][0-9]{3}[-. ][0-9]{4}` | 0 | |
| Real person names | every capitalised word pair (103 distinct), checked by hand and against a list of common first names | 5 names | Elena Navarro, Devon Hale, Finley Flores, Oakley Garza: the demo school's invented roster; Quillon Vantress: a probe account already in `main`'s tests |
| Google API keys | `AIza[0-9A-Za-z_-]{35}` | 0 | |
| Private keys | `-----BEGIN [A-Z ]*PRIVATE KEY` | 0 | |
| Service-account fields | `"private_key"\|private_key_id\|client_secret\|serviceAccountKey` | 0 | |
| GitHub, AWS, Slack and `sk-` tokens | `gh[pousr]_…`, `AKIA[0-9A-Z]{16}`, `xox[abprs]-…`, `sk-[A-Za-z0-9_-]{20,}` | 0 | |
| A password, secret, key or token with a value | `(password\|passwd\|secret\|api[_-]?key\|token)…[:=]…[A-Za-z0-9_-]{12,}` | 0 | |
| Firebase web config | `apiKey\|appId\|measurementId\|messagingSenderId` | 0 | |
| Project ids and hosts | `*.firebaseapp.com`, `*.web.app`, `*.cloudfunctions.net`, `*.run.app`, `--project <id>`, `projects/<id>` | 22 (and 12 where `--project` is followed by another option) | Emulator ids only (`demo-pilot-report`, `demo-student-deletion`, `demo-pilot3`, `demo-pilot-attack`, `projects/demo`) and the placeholder `mm-prod-x` |
| Model names and identifiers | `claude\|anthropic\|opus\|sonnet\|haiku\|fable\|gpt-?[0-9]\|chatgpt\|openai\|gemini\|llama\|mistral` | 125 | No model identifier and no model that wrote anything. `claude` (100): branch names `claude/…` and session scratch paths, which now read `<scratch>` (below). `anthropic` (8), `openai` (9), `gemini` (8): the owner's decision on the platform's AI provider (question 46), naming vendors; the lead kept them as a recorded business decision |
| Attribution lines | `co-authored-by` | 0 | |

## K2: an assignment's district by its classes and the teachers it names (on #791)

Three fixes from the bot review of #791, with the audit's two notes folded in. The audit said TAKE. Behind switches that are off, or in hand-run tools that default to a dry run: nothing changes as shipped.

**1. K2.** Apply `K2.patch` with `git am` on `f4414c760`. The tree is `36b0fd50b…`, commit `0c83f6fc0`. The ledger is 23 hunks: b 15, c 7, d 1, e 0.

**2. Main `ae250b639` into it.** On that commit:

```
git merge --no-commit ae250b639
git checkout 0c83f6fc0 -- scripts/lib/districtReadiness.mjs tests/platform/helpers/fakeDistrictDatabase.mjs tests/platform/districtReadiness.test.mjs tests/integration/districtReadiness/districtReadiness.test.mjs
git apply K2-merge-resolution.patch     # sha256 7047f020b2d455f37e095ad59651515080d028940205d3e9c247359aa510bf5c
git add -A
git commit                              # tree fd6aca232a4060acf07ef49e317130cc9af09e71 (the lane's commit: c81076b9b)
```

**The resolution** covers three files. The fake database resolves to K2's own side, so the patch carries no change for it.
- `scripts/lib/districtReadiness.mjs`: the spine's resolution. K's line codes and U's note of unstored features go together. `line()` takes a code and a note, and line 2 passes no code.
- U's two tests of line 1 (`tests/platform/districtReadiness.test.mjs`, and the readiness emulator suite) expect K's code, `active`, beside the note.

**The ledger** on the merged head, against `main` `ae250b639`, exits 0 with the same 23 hunks. No entry needed a new box, so there is no re-box commit.

**Checks.**
- On K2's commit, the full gate: shards 5513 / 5135 (+2 skipped) / 5164 / 5238, 0 fail; rules 345/345; record-district 10/10; every emulator suite exit 0; functions 267 = 267 against `f4414c760`, every definition identical.
- On the merged head, the full gate: lint 0; builds 0; first-load within baseline; shards 5558 / 5368 / 4934 (+2 skipped) / 5256, 0 fail; rules 345/345; readiness 7/7; record-district 10/10; every emulator suite exit 0; text-pinned OK; ledger 0; functions 267 = 267 against `ae250b639`, every definition identical.
- `git am` on `f4414c760` reproduces `36b0fd50b`, and the steps reproduce `fd6aca232`.

## CI-rehearsal: CI runs the two-district rehearsal

`test:two-district-rehearsal:emulator` was run by no workflow. Its file is `tests/integration/twoDistrictRehearsal/twoDistrictRehearsal.rehearsal.mjs`, and `tests/platform/integrationSuiteCoverage.test.mjs`, which exists to catch exactly this, read only `.test.mjs` files.

**What changes.**
- A step in `full-platform-suite.yml`'s `firestore-certifications` job, after the student purge, with a 10-minute limit.
- That job's cap goes from 30 to 45 minutes. Main's run of 2026-12-16 at 12:27 (`c16f8f2d8`) took 28.4 of its 30 minutes before this step, so the cap is nearly reached on main already.
- The coverage test counts every `.mjs` under `tests/integration` that imports `node:test`.
- CI only: no code that runs in the product.

**The rehearsal on `9865dcece`: 27 of 27.**
- 1, 2a, 2b, 2b2, 2c, 2d, 2d2, 2e;
- 3a, 3b, 3b2, 3c, 3d, 3e;
- 4a, 4b, 4c, 4d, 4e;
- 5a, 5a2, 5a3, 5a4, 5b, 5c, 5d, 5e.

**Checks on the slice head.**
- lint 0; builds 0; first-load within baseline.
- rules 345/345.
- shards 5433 (+2 skipped) / 5251 / 5175 / 5283, 0 fail.
- functions 267 = 267 and 4 = 4 against `9865dcece`, every definition identical.
- text-pinned OK; ledger 0.
- Mutation: with the step removed, the coverage test fails, naming the rehearsal.
- `git am` on `9865dcece` reproduces `94bb1e087…`. The re-cut (only the cap's comment) was checked by lint and the CI tests.

It needs the owner's yes.

## pending-spine-ci-rehearsal.patch: for the lane itself, not for main

Two code commits on the lane's `9ce5083a7`, not gated yet: `ce15002dd` (the spine's version of CI-rehearsal) and `c4f4b3d76` (the coverage test reads only what a step can run). They waited for integration G. Spent: the first is on `main` as #797; the second is the lane's `21ca9ddfb`. `git am` on `9ce5083a7` gives tree `6ad66d540edddf91ec8bff740bf57c45880e6ff9`; sha256 `cc9418ed43a4b0d41a70c659a72babef5c17a03730d7af8c2a4b3bff07f8e41e`. See `docs/handoffs/lanes/district-switches.md`, "Where the lane stands".

## CI-reading: the coverage test counts only what a workflow step can run

`integrationSuiteCoverage.test.mjs` took a suite as run in CI when `npm run X` appeared anywhere in a workflow's text. So a YAML comment naming the suite passed, and so did a step with `if: false` (the audit showed both green).

**What changes.** Two test files only:
- `tests/platform/helpers/ciWorkflows.mjs` gains `runCommandsOf`. It returns each step's `run:` (one line or a block), without its shell comment lines, and skips a step or a job whose `if:` is `false`. It is built on the existing `jobsOf`/`stepsOf`, with no new YAML dependency.
- The coverage test reads `runInCi` from `runCommandsOf`. A unit test covers each case.

**On the real workflows.** It finds every suite the old reading found, apart from one name only a comment mentions (`audit:every-question.`): 52 of 53 on `main`.

**Mutations, each failing:**
- the two-district rehearsal's step replaced by a YAML comment naming it;
- the same step with `if: false`.

**Checks.**
- Full slice gate on `88f2b6c1a` (commit `bfc1ca917`): lint 0; builds 0; first-load within baseline; rules 348/348; shards 5433 (+2 skipped) / 5314 / 5098 / 5302, 0 fail; functions 267 = 267 and 4 = 4, every definition identical; text-pinned OK; ledger 0.
- On the current `main` `c0801f902` (#798 J and #799 A2 since; neither touches these files or the workflows): the commit applies cleanly; lint 0; `integrationSuiteCoverage`, `ciWorkflow` and `ciPlan` pass 48/48; both mutations fail; `git am` reproduces `626b90a8e…`.

It needs the audit, then the owner's yes.
