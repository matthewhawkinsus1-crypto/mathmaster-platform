# Lesson hint wording

**Not applied.** Applies after the 17 files of `slice-patches/hints-join/`.

- **Base:** `main` at `06614a7ee2e2` with those 17 files, tree `ee900e707cdf`.
- **End tree:** `a0f8c947de44`. The switch ledger is at 0.
- **New release:** `course-path-v2-bd339dc1554ce860`.

```
for f in slice-patches/lesson-hint-wording/*.patch; do git apply --index "$f"; done
git write-tree    # a0f8c947de44...
```

| File | sha256 starts | Tree after |
| --- | --- | --- |
| `1-LESSON-HINT-WORDING` | `392868fbbb02` | `d5023d8b3902` |
| `2-PATH-HINT-WORDING` | `558151c18282` | `1d3efd566bae` |
| `3-BUILT-FILES-AFTER-HINT-WORDING` | `91b9b8c0cc34` | `a0f8c947de44` |
