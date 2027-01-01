# Lesson hint wording

**Not applied.** Applies after the 17 files of `slice-patches/hints-join/`.

- **Base:** `main` at `39c9edb0c258` with those 17 files, tree `ab737109008c`. The same files also apply on `06614a7ee2e2`, as they are.
- **End tree:** `3b9364deea09`.
- **The switch ledger, and how it lands:**
  - **Two merges, the simplest:** the 17 files first, this folder after them. Use files 1 to 3. The ledger is at 0 from that `main`.
  - **One merge:** use files 1 to 4. The ledger is at 0 from `39c9edb0c258`, end tree `b1ba58b652b6`. Without file 4 the ledger check fails.
- **A merge does not publish the Path release.** An administrator does, once the code is deployed (`docs/PATH_RELEASE_V2.md`). Two merges, then one deploy and one publish, publish it once, under the name below.
- **New release:** `course-path-v2-bd339dc1554ce860`.

```
for f in slice-patches/lesson-hint-wording/[123]-*.patch; do git apply --index "$f"; done
git write-tree    # 3b9364deea09...
git apply --index slice-patches/lesson-hint-wording/4-ONE-LANDING-LEDGER.patch    # one merge only
git write-tree    # b1ba58b652b6...
```

| File | sha256 starts | Tree after, on `39c9edb0c258` | On `06614a7ee2e2` |
| --- | --- | --- | --- |
| `1-LESSON-HINT-WORDING` | `392868fbbb02` | `409c5ab4cc59` | `d5023d8b3902` |
| `2-PATH-HINT-WORDING` | `558151c18282` | `c8e11948814e` | `1d3efd566bae` |
| `3-BUILT-FILES-AFTER-HINT-WORDING` | `91b9b8c0cc34` | `3b9364deea09` | `a0f8c947de44` |
| `4-ONE-LANDING-LEDGER` (records only) | `7cbd18912f70` | `b1ba58b652b6` | `419e9641905c` |

## Checked, on `b1ba58b652b6`, all 21 files as one commit on `main`

- The whole unit suite: 27,298 tests, 27,296 pass, none fail, 2 skipped (they need the Firestore emulator). The Algebra I certification, the switch ledger and the release check pass.
- The 15 emulator suites of the join's README: none fail.
- The join's browser jobs: 37 of 37 with both switches off, 12 of 12 with them on.
- Not run: the same list as in the join's README.
