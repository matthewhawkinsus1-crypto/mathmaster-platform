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

