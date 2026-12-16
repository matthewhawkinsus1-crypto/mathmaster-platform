# Slice patches from the connectors lane

Each patch is one commit, made with `git format-patch --binary` against the base named below. It is to be applied with `git am` by the lead, who confirms the tree and pushes the pull-request branch. This lane never pushes a slice itself.

## D1.patch: the student purge's --assume-current-district, checked (the real-shape sweep's D1)

One commit on `main`, for a small pull request. It needs the owner's yes to open. The same change is on the spine as `47c8a6732` (this lane's `9ce54d54e`, merged).

| | |
|---|---|
| Base: `main` | `ae250b639` |
| Slice commit (local, never pushed) | `e01b16866` |
| Slice head's tree | `b0caeefb7214a4693fdfe6bff08d8036ebf46121` |
| `D1.patch` sha256 | `8cacacaa0e3243b36b7019694f9d3fad8a93d8b6ff4c52b59ed86d109eaff03f` |

```
git checkout -b <pull-request branch> ae250b639
sha256sum slice-patches/D1.patch                    # must be 8cacacaa…9eaff03f
git am slice-patches/D1.patch
git rev-parse HEAD^{tree}                           # must be b0caeefb7214a4693fdfe6bff08d8036ebf46121
```

Checked: `git am` of this file onto a fresh checkout of `ae250b639` gives tree `b0caeefb…`.

### What it changes

- `scripts/lib/studentPurge.mjs`: `assumeCurrentCheck`, called by the plan, the run (and resume) and `--verify` before anything else. Under `--assume-current-district`, it refuses unless:
  - the named district is `resolveDistrictProfile().id`;
  - `programDistrictIds()` has no other id;
  - nothing else is under `districts/` (`listDocuments`, as the district purge).

  The refusal names districts only, and ends "Nothing was planned or deleted." Without the flag, nothing new is asked. This file is byte-identical to the spine's.
- `functions/shared/districtProfile.mjs`: `programDistrictIds()`, the spine's one-line function, taken whole: main had none. Nothing in the browser calls it, so the exact first load is unchanged (below). Ledger box c, key `4443e82781979fcc`; the reason is in `docs/plans/switch-ledger/notes/purge-assume-current.md`.
- Tests:
  - the unit test "the real-shape sweep's D1": each condition alone, `--verify`, and the flag's absence;
  - purge emulator test 29: another district's record refuses the plan, the run and `--verify`, writes nothing and puts no student on screen; once the record is gone, the plan's sha is the same as before.
- Mutation-checked on this slice, each caught: each of the three conditions off; the run's call removed; verify's call removed; the check asked without the flag.

### Checked on the slice head

- `npm run lint`: 0.
- `npm run test:rules`: 345 pass, 0 fail.
- `npm run test:platform`, 4 shards: 5471, 5372, 5320, 4907 tests, 0 fail.
- `npm run test:student-deletion:emulator`: 46 pass, 0 fail.
- `npm run test:student-purge:emulator`: 29 pass, 0 fail (test 29 is new).
- `npm run budget:exact`: within the baseline. Exact first load, fixed-stamp build: signIn 136,821, studentHome 706,540, teacherHome 821,372 bytes, equal to `ae250b639`'s own build, measured the same way.
- `node scripts/functions-manifest.mjs --compare origin/main`: 267 and 267, identical. With `--dir functions-path-admin`: 4 and 4, identical.
- `node scripts/check-text-pinned-tests.mjs`: 26 findings, all in the baseline.
- `npm run ledger:switches`: OK.

## I5.patch: an untyped --verify with no dry-run file says "(no dry-run file)"

One commit on the head of #789, for the lead to `git am` onto that branch. The same change is on this lane as `0feefac94`, for the spine.

| | |
|---|---|
| Base: `claude/pr-i-student-purge` (#789's head: I4, then main `3170010e9` merged) | `9387c205b` |
| Slice commit (local, never pushed) | `fc1b24fb6` |
| Slice head's tree | `03283c5007741aeb4485103700e8a7054b17f141` |
| `I5.patch` sha256 | `30f72e4b03d77d68fe3c041554ee39354a83bbc2b825e9fea57225a30b5e2687` |

```
git checkout claude/pr-i-student-purge             # head must be 9387c205b
sha256sum slice-patches/I5.patch                    # must be 30f72e4b…2b825e9fea57225a30b5e2687
git am slice-patches/I5.patch
git rev-parse HEAD^{tree}                           # must be 03283c5007741aeb4485103700e8a7054b17f141
```

Checked: `git am` of this file onto a fresh checkout of `9387c205b` gives tree `03283c50…`.

### What it changes

- The audit's nit on I4: an untyped `--verify` with the dry-run file missing printed "sha256 null". It now prints "The dry-run file checked against: none (no dry-run file) (no --dry-run-sha256 was typed: compare it with the ticket)."
- The line is one library function, `checkedAgainstLine`, used by the command line.
- Held by the unit test "the audit's nit on I4…", which takes the real path (a plan, its dry-run file removed, an untyped `--verify`) and pins the line's three shapes. Emulator test 28 gains a last step for the same path.
- Mutation-checked, each caught: the null branch removed (the unit test fails); the command line printing the old inline line (emulator test 28 fails).
- The slice notes gain an I5 bullet.

### Checked on the slice head

- `npm run lint`: 0.
- `npm run test:rules`: 345 pass, 0 fail.
- `npm run test:platform`, 4 shards: 5419, 5379, 5319, 4936 tests, 0 fail.
- `npm run test:student-deletion:emulator`: 46 pass, 0 fail.
- `npm run test:student-purge:emulator`: 28 pass, 0 fail.
- `npm run budget:exact`: within the baseline. Exact first load, fixed-stamp build: signIn 136,824, studentHome 706,552, teacherHome 821,394 bytes. The slice changes nothing under `src/`.
- `node scripts/functions-manifest.mjs --compare origin/main`: 267 and 267, identical. With `--dir functions-path-admin`: 4 and 4, identical.
- `node scripts/check-text-pinned-tests.mjs`: 26 findings, all in the baseline.
- `npm run ledger:switches`: OK.

## I4.patch: --verify takes the ticket's --dry-run-sha256

One commit on the head of #789, for the lead to `git am` onto that branch. The same change is on this lane as `451da4268`, for the spine.

| | |
|---|---|
| Base: `claude/pr-i-student-purge` (#789's head, I3 applied) | `ad3cdb459` (tree `c79b5229…`, the same as I3's slice head) |
| Slice commit (local, never pushed) | `d6d730ebd` |
| Slice head's tree | `09932743f68633dc8b868520520a8f68d64d6347` |
| `I4.patch` sha256 | `cb3591009ba8204d80f3a07bb3c1582e4d24e3de8afa1c66196e8fd86e209f3e` |

```
git checkout claude/pr-i-student-purge             # head must be ad3cdb459
sha256sum slice-patches/I4.patch                    # must be cb359100…6e209f3e
git am slice-patches/I4.patch
git rev-parse HEAD^{tree}                           # must be 09932743f68633dc8b868520520a8f68d64d6347
```

Checked: `git am` of this file onto a fresh checkout of `ad3cdb459` gives tree `09932743…`.

### What it changes

- `--verify` takes `--dry-run-sha256`, as `--execute` does. When it is typed and the dry-run file on disk is not that file (edited after the plan, or not there), `--verify` refuses before it reads anything, exit 1. It prints the sha it checked against: "(the one typed)", or "(no --dry-run-sha256 was typed: compare it with the ticket)". `--dry-run-sha256` without `--execute` or `--verify` is still refused.
- Held by purge emulator test 28 and the unit test "the audit's low, carried twice…". Mutation-checked, each caught: the library check off; a missing file passing; the command line not passing the sha; the command line refusing the flag with `--verify`.
- The slice notes gain an I4 bullet.
- Unlike the lane commit, the slice does not touch the runbook draft (`docs/plans/2026-12-12-fresh-start-runbook-DRAFT.md`), which is not on #789. On the lane, its step 4b2 now types `--dry-run-sha256` with `--verify`.

### Checked on the slice head

- `npm run lint`: 0.
- `npm run test:rules`: 338 pass, 0 fail.
- `npm run test:platform`, 4 shards: 5513, 5357, 4919, 5254 tests, 0 fail.
- `npm run test:student-deletion:emulator`: 46 pass, 0 fail.
- `npm run test:student-purge:emulator`: 28 pass, 0 fail (test 28 is new).
- `npm run budget:exact`: within the baseline. Exact first load, fixed-stamp build: signIn 136,826, studentHome 706,953, teacherHome 821,787 bytes, equal to `main`'s.
- `node scripts/functions-manifest.mjs --compare origin/main`: 267 and 267, identical. With `--dir functions-path-admin`: 4 and 4, identical.
- `node scripts/check-text-pinned-tests.mjs`: 26 findings, all in the baseline.
- `npm run ledger:switches`: OK.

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
