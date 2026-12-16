# Slice patches

| Slice | Base | Slice head commit | Tree of the slice head | sha256 of the patch | Contains |
|---|---|---|---|---|---|
| O | `7309f4dc9` (main) | `54fc6830eb65bd6b7b04967dd748d04acf4da6ee` | `1d4a93d78bc2e9f67fa3dce549dca1300b0fc5ce` | `a3cd7d5eaa54b281360e5698df708c97bf97714c8f84351b89bd8017948044ae` | O only: 1 commit |
| O2 | `b6054d704` (#O's branch, `claude/pr-o-decision-69`) merged with main `3170010e9`, the ledger document taken from main whole; that merge's tree `71e33d099816d505d8156f3297c54c688b20fee9` | `84133294f98d15d7e49d502f50d8b12d29ade3ff` | `1c66a866d2f050b238d7952a4a81b4d4ad39c3c3` | `71d4f6e651f5a6ff73c344a9d5c2597ec28e5abf32281494283c378d60310bc2` | one commit: O's two prose lines back in the ledger document (below) |
| TC | `7309f4dc9` (main) | `449a24d09d3c0429c74447fbee03ed1994d600ae` | `baab9213107f7ba7aea7b3b31777fec727074042` | `01f6c8288adfe73d967b281d4c315c7d6b5a9101be47f9874d07f49cbac04391` | one commit: the Test Cycle journey's driver (below) |
| S6 | `ae250b639` (main, with #789 I) | `b691043366c974c1026f7dcead16c63d5662375e` | `9f228dcec7cf8d5a7eafee6789cb7c5acdb1da21` | `9ff899339af3ac1f749e66827a75462609a98402435ac1d9ad1b7a1e15b6f0eb` | one commit: section 6 of the two-district rehearsal (below) |

Apply a patch with `git am` on a checkout of its base, then confirm that `git rev-parse HEAD^{tree}` equals the tree above. This folder is not for the spine; remove it once the slices are open. `B-prepared-not-approved/` is not a slice: see its own README.

## S6.patch: section 6 of the two-district rehearsal (the student purge, on main with I)

| | |
|---|---|
| Base: main | `ae250b639` |
| Slice commit (local, never pushed) | `b691043366c974c1026f7dcead16c63d5662375e` |
| Slice head's tree | `9f228dcec7cf8d5a7eafee6789cb7c5acdb1da21` |
| `S6.patch` sha256 | `9ff899339af3ac1f749e66827a75462609a98402435ac1d9ad1b7a1e15b6f0eb` |

```
git checkout --detach ae250b639
sha256sum slice-patches/S6.patch                    # must be 9ff89933…15b6f0eb
git am slice-patches/S6.patch
git rev-parse HEAD^{tree}                           # must be 9f228dcec7cf8d5a7eafee6789cb7c5acdb1da21
```

Checked: `git am` onto a fresh `ae250b639` gives tree `9f228dce…`. It changes only `tests/integration/twoDistrictRehearsal/twoDistrictRehearsal.rehearsal.mjs` (+42): section 6 runs the purge tool on A after every undo, planned (nothing deleted) then carried out with `--delete-kept-records`; no roster row is left; the teacher's class, directory entry and assignment (less the purged students' entries) are as they were, and the teacher still signs in. One made-up kept record of each kind (a contact log, a family message, a discipline incident) is seeded and must be gone after. On the slice head: `npm run test:two-district-rehearsal:emulator` 28/28 (twice), `npm run lint` 0, `npm run ledger:switches` OK. Mutations, each red: a purge that skips a student; a purge without `--delete-kept-records` (27/1, "the kept records went too"). The spine's copy of section 6 is the same text (spine-based `eea4a094f`).

## O.patch: TEKS & Mastery fills from today's lessons (decision 69)

**What it is.** One commit, made with `git format-patch --binary` on `main` `7309f4dc9`, which already has C (#781). It brings the spine's commit `15e59c171`: the four paths of the plan's section O, identical to the spine's text, which no later spine commit has changed. It also brings that change's ledger records and notes, taken whole from the spine:
- `src/TexasStandardsDashboard.jsx` (4 hunks) and `src/platform/mastery/teksDashboardAssignments.js` (new, 1 hunk), each boxed (a), decision 69;
- `tests/platform/teksDashboardAssignments.test.mjs` (new) and `tests/platform/serverMasteryRecord.test.mjs`;
- the ledger records `docs/plans/switch-ledger/src/TexasStandardsDashboard.jsx.json` and `.../src/platform/mastery/teksDashboardAssignments.js.json`, whose keys match the hunks on `main`;
- the notes `docs/plans/switch-ledger/notes/two-district-rehearsal-decision-69.md`;
- the ledger document's generated blocks (5 (a) hunks), with its list of visible changes now naming decision 69.

The notes cite `docs/plans/2026-12-12-decision-69b-assignment-work-in-mastery.md`, which is not in O. It is on the spine, and documents reach `main` with T.

**What a teacher notices the day it ships:** the TEKS & Mastery screen counts graded work on today's TEKS-tagged lessons. Its Student Matrix and Item Analysis, and their exports, fill where they read "0 question records". **A student notices nothing.** My Path, mastery bands, the adaptive profile and learning paths do not change.

**Checked on `main` + O alone** (`54fc6830e`):
- lint, `npm run build` and `npm run build:firebase` pass;
- the four platform shards: 5,412 / 5,045 / 5,289 / 5,206 pass, 0 fail;
- the function manifest against `main` is identical for `functions` (267) and `functions-path-admin` (4);
- `npm run ledger:switches` passes, with 5 hunks, each (a), none unexplained;
- `check-text-pinned-tests` is OK;
- no rules, indexes or workflow change, so `test:rules` and the isolation tables are untouched. No deployed function changes, so no emulator suite exercises it.

**First-load bytes, exact** (the fixed stamp, built twice each, identical):

| | sign-in | student home | teacher home |
|---|---|---|---|
| `main` `7309f4dc9` | 136,826 (20 files) | 706,953 (193) | 821,787 (233) |
| `main` + O | 136,819 (20) | 706,955 (193) | 821,783 (233) |

The dashboard is not in the first load: the differences of -7, +2 and -4 bytes are file names changing in the chunks that point at it. `budget:exact` reads "within baseline".

## O2.patch: O's prose lines on main's new ledger document

**Why.** Main `3170010e9` (#790) no longer keeps the ledger's answer as generated blocks. Merging it into O's branch `b6054d704` conflicts in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`. Resolve it by taking main's side whole (`git checkout --theirs` on that file); the merge's tree is then `71e33d099816d505d8156f3297c54c688b20fee9`. That drops O's two hand-written lines, and O2 puts them back on top: "**Not yet on `main`: decision 69 (the owner, 2026-12-12, choice (A))**" and its teacher bullet, under "What a person in today's district can see change", just before "Everyone (the sign-in page)". Nothing else changes. O's records and notes are untouched.

**Checked on the merge + O2** (`84133294f`):
- `npm run ledger:switches` prints O's 5 hunks, each (a), none unexplained, and none of its recorded hunks gone.
- Lint passes.
- `teksDashboardAssignments`, `serverMasteryRecord` and the switch-ledger tests pass: 20, 0 fail.
- `check-text-pinned-tests` is OK.

## TC.patch: the Test Cycle journey's "Try a fresh question" race (driver only)

**What it is.** One commit, cut on main `7309f4dc9` (`449a24d09` there). It changes only `tests/browser/testCycleLifecycleQa.mjs`. Apply it with `git am slice-patches/TC.patch`. The same change for the spine is `1c86ad5e9`, on `fbe56ae4d`.

**Why.** On #785, the CI job "Student Pass 3 Emulator Journeys / pass3-test-cycle-lifecycle" failed once and then passed on its re-run. In the corrections loop, the driver checked that "Try a fresh question" was visible and then clicked it. The button detached in between, and the click waited 30 s. That is a check-then-act race in the driver, but a product defect is behind it:

- A correct answer always closes the question (`functions/testCycleFunctions.js`, `questionClosed`). So `TestCycleCorrections` offers "Try a fresh question" after every correct answer.
- When that answer finishes the skill, the card reloads (`onProgress`). The next skill (its reflection or its question) then replaces the button without the student acting.
- A click in that window asks for a question on the finished skill. The server answers "That correction is already complete."

**What the driver does now.** It clicks with a 5 s timeout. If the click fails and the button is gone, that counts as the advance only when the skill's heading is no longer the one answered (read before the answer was sent), or the card has left corrections. Anything else is rethrown, and so is a button still on screen that cannot be clicked. The comment names the product defect, so this does not read as the end of it. The product fix is separate and waits for the owner's decision.

**Checked against the emulators, on main with the patch:**

| Run | What was changed for the run only | Result |
|---|---|---|
| plain, 3 times | nothing | green, 81 checks, 0 findings |
| forced | the card's reload slowed 3 s; the driver waits for the button to detach before its click | green; the advance was taken 3 times, at each skill hand-off |
| disabled | the button rendered `disabled` | **red**: click timeout, the button still on screen |
| covered | a full-screen layer over the button | **red**: click timeout, the button still on screen |
| gone | the button removed after 1 s with the skill unchanged | **red**: the button is gone but the skill did not change |

On the spine with `1c86ad5e9`: green twice, plain. Lint passes; `ciWorkflow` and `ciPlan` pass 43/43.

---

# Slice patches from the connectors lane

Each patch is one commit, made with `git format-patch --binary` against the base named below. It is to be applied with `git am` by the lead, who confirms the tree and pushes the pull-request branch. This lane never pushes a slice itself.

## I3.patch: the sweep's list in #789's slice notes (docs only)

| | |
|---|---|
| Base: `claude/pr-i-student-purge` (#789's head, I2 applied) | `73edc3877` |
| Slice commit (local, never pushed) | `c6e5203c6` |
| Slice head's tree | `c79b52295499464a38aec453dd646abf7265c67a` |
| `I3.patch` sha256 | `bee1d44b507df2625f9d5d63ed7ed84a549898f1c0ae3139c5f26dac8033f629` |

```
git checkout claude/pr-i-student-purge             # head must be 73edc3877
sha256sum slice-patches/I3.patch                    # must be bee1d44b…8033f629
git am slice-patches/I3.patch
git rev-parse HEAD^{tree}                           # must be c79b52295499464a38aec453dd646abf7265c67a
```

Checked: `git am` onto a fresh `73edc3877` gives tree `c79b5229…`. It changes only `docs/plans/switch-ledger/notes/student-purge-slice-i.md`: the list of the sweep (item 7 of I2), added under the I2 bullets. On the slice head: `npm run lint` 0; `npm run ledger:switches` OK.

## I2.patch: the fix for #789's P1, widened by the audit

One commit on the head of #789, for the lead to `git am` onto that branch. The same change is on this lane as `d8b0eb56f`, for the spine.

| | |
|---|---|
| Base: `claude/pr-i-student-purge` (#789's head) | `5d77b6f8e609515cdc33b4008cf2f28fea5e0a73` |
| Slice commit (local, never pushed) | `2714ac381` |
| Slice head's tree | `5caec797e934fda66f532338191d3a7ae56d025e` |
| `I2.patch` sha256 | `c0491f7d5910aa5605a2fb410e41a0e81734ca1d86bf4b6469a3f2f21ea24fe7` |

### Applying it

```
git checkout claude/pr-i-student-purge             # head must be 5d77b6f8e
sha256sum slice-patches/I2.patch                    # must be c0491f7d…21ea24fe7
git am slice-patches/I2.patch
git rev-parse HEAD^{tree}                           # must be 5caec797e934fda66f532338191d3a7ae56d025e
```

Checked: `git am` of this file onto a fresh checkout of `5d77b6f8e` gives tree `5caec797…`.

### What it changes

- **The plan.** A dry-run answer of failed, out of scope or not found, or no answer at all, for any student refuses the plan. The screen shows counts by reason, never ids. `--out` is left as it was found. A planned answer without its counts, or a dry run without totals or byCollection, refuses it too.
- **--execute.** It refuses a dry-run file that has no entry marked `planned` for any student of the plan. A file in the older shape is refused.
- **The receipt.** Any false in actualEqualsPlanned gives the status `done-with-mismatch` and a note naming the collections. KG23 counts that status as what it actually deleted, never as planned. asPlanned comes from the dry-run file as read at the start. A finished student with no planned entry gives no asPlanned and a note, never a zero.
- **--verify line 2** FAILs unless every planned student's verify-time answer is planned or not found. Line 3 FAILs on a search without byCollection.
- **The run.** A student the batch's answer leaves out counts as failed, with "no answer".
- The slice notes (`docs/plans/switch-ledger/notes/student-purge-slice-i.md`) give the before and after of three unit cases that now read `done-with-mismatch`. The sweep's list was missing from them in I2 (the audit's nit); I3 adds it. It is the same list as here:
  - The sweep (item 7): every `??` and `?.` in `scripts/lib/studentPurge.mjs` that reads the rule's answer (the plan's dry run, a run's answer, `--verify`'s dry run and its search), and what became of each.
    - **Fixed: the plan's dry run.**
      - A student missing from `results` was read as nothing. It is now "no answer", and the plan is refused.
      - `totals` or `byCollection` missing, or `byCollection` without object `deleted` and `rewritten` groups: the plan is refused.
      - A planned answer without object `counts.wouldDelete` and `counts.wouldRewrite` is "planned without its counts", and the plan is refused. The `entry.counts?.wouldDelete ?? {}` that builds byStudent stays, but it now reads only answers already checked to have both.
    - **Fixed: a run's answer.**
      - A student missing from `results` is failed with "no answer", where it used to be dropped.
      - A run whose answer has no `byCollection` gets a note, "actual leaves out what that run deleted", and makes the status `done-with-mismatch`. It is no longer read as a run that deleted nothing.
      - asPlanned no longer adds `byStudent[id] ?? {}` for a finished student without a planned entry. It is null, with a note.
    - **Fixed: `--verify`.**
      - Line 2: a planned student missing from the dry run's `results` is "no answer" and FAILs the line. So do failed and out of scope answers. A dry run whose `byCollection` is not shaped FAILs the line too, where `?? {}` used to read it as touching nothing.
      - Line 3: a search without `byCollection` throws, so the line FAILs. It used to read as finding nothing.
    - **Left, with the reason.**
      - KG23's `theirs.byCollection?.deleted ?? {}` and `receipt.actual?.deleted ?? {}` (another plan's receipt): a missing value subtracts nothing, so line 4 can only get stricter, never pass a loss.
      - `actualEqualsPlanned`'s `?? 0` per collection: in a shaped byCollection, a collection absent from one side means none there. Both sides are checked first: the plan's at the plan, and the run's by the note above.
      - `wouldTouch`'s `?? {}` in line 2: it runs only where the shape check has already failed the line, or on a shaped byCollection.
      - `dryRunProblem`'s `error?.code ?? 'unknown'` and `reason ?? 'unknown'`, and the same in the run's failure counts: these are words in a reason, never a count.
      - `found?.read ?? 'every'` in line 3: the wording of a PASS that the shape check has already earned.
      - `collectionsAtPlan`, `fingerprintsAtPlan` and `dry.byCollection?.deleted?.[c] ?? 0` in line 4: the tool's own file, written at the plan from an answer already shape-checked. A file without the counts FAILs line 4. The fingerprints are information only.
      - The journal, the reviewed plan and the receipt (`journal?.finished ?? {}`, `reviewed.leftOutForClass ?? []`, `row.createTime ?? null`, `receipt.dryRunSha256 ?? null` and the like): these are the tool's own files, not the rule's answer, and each is held by its own refusal.

### Checked on the slice head

- `npm run lint`: 0.
- `npm run test:rules`: 338 pass, 0 fail.
- `npm run test:platform`, 4 shards: 5513, 5356, 4919, 5254 tests, 0 fail.
- `npm run test:student-deletion:emulator`: 46 pass, 0 fail.
- `npm run test:student-purge:emulator`: 27 pass, 0 fail (19 before; tests 20 to 27 are new).
- `npm run budget:exact`: within the baseline.
  - Exact first load, fixed-stamp build: signIn 136,826, studentHome 706,953, teacherHome 821,787 bytes. These equal `main`'s.
- `node scripts/functions-manifest.mjs --compare origin/main`: 267 and 267, every definition identical. With `--dir functions-path-admin`: 4 and 4, identical.
- `node scripts/check-text-pinned-tests.mjs`: 26 findings, all in the baseline.
- `npm run ledger:switches`: OK.
- Every new test was mutation-checked: each mutation of the change was caught.

## I.patch: the student deletion runner and the scoped student purge

| | |
|---|---|
| Base: `main` | `7309f4dc949b5435b6ea7d977716214c8dc34b2c` |
| Base: `claude/pr-h-operator-load-guard` (slice H, second cut H2) | `589f09e14582e63695f3a8747225f7c9fb7fa009` |
| Base merge (local, never pushed; no conflicts) | `b3b4e4b23`, parents `7309f4dc9` and `589f09e14`, tree `13923f99383e80f3aacb3fee392e96dd0ec60974` |
| Slice commit (local, never pushed) | `538d24755` |
| Slice head's tree | `92ae4fa7306d31e87e796189310ed287174df5e4` |
| `I.patch` sha256 | `5ef26def254f1366a5c6fed76d0273047a513bdce0a7f5e4ab8616ac4e384d49` |

### Applying it

```
git checkout -b <pull-request branch> 7309f4dc9
git merge --no-edit 589f09e14                      # tree must be 13923f99383e80f3aacb3fee392e96dd0ec60974
sha256sum slice-patches/I.patch                     # must be 5ef26def…384d49
git am slice-patches/I.patch
git rev-parse HEAD^{tree}                           # must be 92ae4fa7306d31e87e796189310ed287174df5e4
```

The merge's own sha differs from `b3b4e4b23` (its author and time differ), but its tree does not. Checked: `git am` of this file onto a fresh checkout of `b3b4e4b23` gives tree `92ae4fa7…`.

This is the second cut. The first cut sat on H's first head `1cb24b0c3`. It was re-cut on H2 by cherry-picking the same commit, which applied with no conflicts; nothing in the slice changed.

### Checked on the slice head

- `npm run lint`: 0.
- `npm run test:rules`: 338 pass, 0 fail.
- `npm run test:platform`, 4 shards: 5513, 5349, 4919, 5254 tests, 0 fail.
- `npm run test:student-deletion:emulator`: 46 pass, 0 fail.
- `npm run test:student-purge:emulator`: 19 pass, 0 fail.
- `npm run budget:exact`: within the baseline.
  - Exact first load, fixed-stamp build (`VITE_MATHMASTER_GIT_SHA=000000000000`, `VITE_MATHMASTER_BUILT_AT=2026-01-01T00:00:00.000Z`): signIn 136,826, studentHome 706,953, teacherHome 821,787 bytes. These equal `main`'s; the slice changes nothing under `src/`.
- `node scripts/functions-manifest.mjs --compare origin/main`: 267 and 267, every definition identical. With `--dir functions-path-admin`: 4 and 4, identical.
- `node scripts/check-text-pinned-tests.mjs`: 26 findings, all in the baseline.
- `npm run ledger:switches`: 82 hunks, (b) 2, (d) 80, (e) 0. The reasons are in `docs/plans/switch-ledger/notes/student-purge-slice-i.md`.

### What differs from the plan

- **Added, needed by the purge.**
  - `scripts/lib/purgeVouch.mjs` and `tests/platform/purgeVouch.test.mjs`: P4, the live-project vouch.
  - `functions/shared/connectionProbe.js`: KG20, box b, loaded by nothing deployed.
- **Added, needed by the slice's own tests.**
  - `tests/platform/rolePolicy.test.mjs`, taken whole from the audit lane's `643755509`. Main's scan found callables by the text `exports.X = onCall(` and lost `permanentlyDeleteStudent` once it became `Object.assign(onCall(…))`: it found 31, against 32 expected.
  - The re-anchors of `assignmentPrivacy`, `preproductionReset` and `studentAssignmentOverrides`, from the audit lane's `19914f26c`. These tests read the deletion from its gate to the callable; their assertions are unchanged.
  - All four tests are red on the slice without these changes, and each is mutation-checked on the slice.
- **Left out.**
  - The pilot report (slice Q): its `pilotMembers` stage in `studentDeletionStages.js` and its hook in `accountsFunctions.js`, the 3 pilot cases of the deletion suite, and the pilot member in its seed.
  - The creation stamps' hunks in `platformFunctions.js` (slice J).
  - The new lines of `studentDeletionCoverage.test.mjs` (slices P and Q).
  - The `set-district-rules-flag` rows of `operatorToolDefaults.test.mjs` (slice M).
- **Re-cut by the pilot's removal.** Six ledger hunks of `accountsFunctions.js` and the new `studentDeletionStages.js` differ in their lines from the lane branch. Their box is (d), with the same reason.

---

# From the switches lane (came with its package, 9ce5083a7)

## Slice patches (main-alone sets), for the lead to apply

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
