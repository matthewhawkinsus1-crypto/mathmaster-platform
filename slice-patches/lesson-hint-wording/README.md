# Lesson hint wording

**Not applied.** Applies after the 17 files of `slice-patches/hints-join/`.

- **Base:** `main` at `06614a7ee2e2` with those 17 files, tree `ee900e707cdf`.
- **End tree:** `a0f8c947de44`.
- **The switch ledger, and how it lands:**
  - The 17 files merged first, this folder in its own merge after them: use files 1 to 3. The ledger is at 0 from that `main`.
  - All in one merge: use files 1 to 4. The ledger is at 0 from `06614a7ee2e2`, end tree `419e9641905c`. Without file 4 the ledger check fails.
- **New release:** `course-path-v2-bd339dc1554ce860`.

```
for f in slice-patches/lesson-hint-wording/[123]-*.patch; do git apply --index "$f"; done
git write-tree    # a0f8c947de44...
git apply --index slice-patches/lesson-hint-wording/4-ONE-LANDING-LEDGER.patch    # one merge only
git write-tree    # 419e9641905c...
```

| File | sha256 starts | Tree after |
| --- | --- | --- |
| `1-LESSON-HINT-WORDING` | `392868fbbb02` | `d5023d8b3902` |
| `2-PATH-HINT-WORDING` | `558151c18282` | `1d3efd566bae` |
| `3-BUILT-FILES-AFTER-HINT-WORDING` | `91b9b8c0cc34` | `a0f8c947de44` |
| `4-ONE-LANDING-LEDGER` (records only) | `7cbd18912f70` | `419e9641905c` |
