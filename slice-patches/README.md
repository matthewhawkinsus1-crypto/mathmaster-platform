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
