# Slice patches

| Slice | Base | Slice head commit | Tree of the slice head | sha256 of the patch | Contains |
|---|---|---|---|---|---|
| O | `7309f4dc9` (main) | `54fc6830eb65bd6b7b04967dd748d04acf4da6ee` | `1d4a93d78bc2e9f67fa3dce549dca1300b0fc5ce` | `a3cd7d5eaa54b281360e5698df708c97bf97714c8f84351b89bd8017948044ae` | O only: 1 commit |
| TC | `7309f4dc9` (main) | `449a24d09d3c0429c74447fbee03ed1994d600ae` | `baab9213107f7ba7aea7b3b31777fec727074042` | `01f6c8288adfe73d967b281d4c315c7d6b5a9101be47f9874d07f49cbac04391` | one commit: the Test Cycle journey's driver (below) |

Apply a patch with `git am` on a checkout of its base, then confirm that `git rev-parse HEAD^{tree}` equals the tree above. This folder is not for the spine; remove it once the slices are open. `B-prepared-not-approved/` is not a slice: see its own README.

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
