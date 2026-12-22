# Lesson files name no real district

**What reaches students:** nothing when this is merged. One question students read changes, in the Algebra II Honors DOL #2 review, and only for a class whose teacher imports the file again; that step is the owner's yes. A published assignment keeps its own copy, and no stored work is touched.

- **Patch:** `slice-patches/LESSON-FILES-NO-DISTRICT-NAME.patch`, on top of `SYSTEMS-3X3-LESSON.patch`. The two share no file, so it also applies on `main` alone.
- **The count:** 2 lesson files named the first district, 4 times in all. 3 lesson pages and 1 builder named it too. No lesson named a school, and no question bank named the district.

| File | Where | After |
|---|---|---|
| `algebra2-honors-dol2/District_DOL2_Absolute_Value_and_3x3_Systems_Review.json` | a playoff question students read (the team's name) | "a basketball team" |
| the same file | the teacher's notes, and the source note | "the district's …", "District …" |
| `algebra2-honors-module1/L1_Absolute_Value_Transformations_Bridge_20260828.json` | the source note | "District source lesson" |
| `scripts/content/build_algebra2_honors_dol2_review.py` | the same texts; it still writes the review exactly | the same |
| `README.md` in `algebra1-dol3`, `algebra1-dol5`, `algebra2-honors-dol2` | the first line | "the district's DOL" |

No number, key or accepted answer changes.

**Left alone:** the name is also in code, tests and planning pages, which are not lessons. It also stays in the repository's history.

## Proof

`tests/platform/lessonFilesNameNoDistrict.test.mjs` (new) reads every lesson, lesson page, lesson builder and question bank. It takes the name from the platform's own district record, so the test does not hold it. Without the patch it finds the six files; with it, none.

## Gates

One run covers this patch and SYSTEMS-3X3-LESSON together: it ran on the tree with both.

- `npm run -s test:platform`: 22,107 tests, 22,105 pass, 0 fail, 2 skipped. The two skipped run only against an emulator, and are skipped on `main` too.
- `npm run lint` and `npm run build` exit 0.
- First load is within the baseline: sign-in 133.7 KB, student home 691.0 KB, teacher home 802.0 KB.
- `node scripts/switch-ledger.mjs --base d5181292f --head HEAD` exits 0.
