# Track 15, SAT hints: four patches, not applied

**OWNER-GATED.** Nothing here is on the line. A student sees no change until the owner says yes and the question bank is published after that.

Base: `3c48a26ae7e4`, tree `b2ba46937cc0`. Apply with `git apply --index`, in this order. Each patch needs the one before it.

| Patch | Families read | Hints written again | Tree after |
| --- | --- | --- | --- |
| `1-HINTS-SAT-FLAGGED-AND-FIRST-40.patch` | 40, with all 14 the program flagged | 18 | `af9db42773a4` |
| `2-HINTS-SAT-NEXT-41.patch` | 41 | 8 | `14e8527e1418` |
| `3-HINTS-SAT-NEXT-43.patch` | 43 | 10 | `7fa5eec4fdd2` |
| `4-HINTS-SAT-LAST-42.patch` | 42 | 10 | `07c02b030b54` |

All 166 SAT families that allow three tries were read: 46 have a new hint and 120 keep theirs. ACT, TSIA2 and ASVAB have no family that allows three tries, so nothing is changed there.

No prompt, number, key, accepted answer or grader changes. In the bank, only `supportHints` and `familyVersion` differ.

**Four lesson files change too.** They are built from this bank, and tests hold most of them equal to it. A teacher's copy changes only if they import the file again.

| File, in `teacher-import-jsons/` | Patch | What changes |
| --- | --- | --- |
| `algebra1-dol5/Algebra1_DOL5_Review_Honors.json` | 1 and 2 | a hint in each of two questions |
| `algebra1-module4/T1_L3_..._Honors.json` | 3 | a version number |
| `algebra2-honors-dol2/District_DOL2_..._Review.json` | 3 | one hint |
| `thanksgiving-packet/Algebra2_Honors_Thanksgiving_Packet.json` | 4 | two hints |

**Pinned values that move with a hint:** the digests in `ccmrContentFixPins.json`, `ccmrSolutionReviewPins.json` and `ccmrVisualPromisePins.json`, and two version numbers in `ccmrContentFixes.test.mjs`.

**Not rebuilt, on purpose:** both `PATH_BANK_COVERAGE_MANIFEST.json`, `coursePathReleaseV2.manifest.json`, `pathReleaseManifest.generated.js`, their ledger records, and `long-explanations.txt`. `npm run release:path:build` was tried on all four patches and changed no file. `long-explanations.txt` still lists the old hints that were too long; whoever joins the patches can run `npm run check:writing -- --shrink`.

## For the auditor

- `sheet-batch-1.md` to `sheet-batch-4.md`: every family of the batch, changed or not. First the questions, then the hints (new where they changed), then the keys. Work the questions before reading on.
- `sat-before-and-after.txt`: the 46 old hints, the new ones, and why each changed.
- `solve-all.mjs`: the lane's own working of all 166, from the words of each question. Do not read it before your own.
- `sat-hints.mjs`: the new hints as data. `check-hints.mjs`: the first lane's check, unchanged. `count.mjs`: the count of three-try families.

When was a hint sent back? When it named every step so that only arithmetic was left, stated the fact the question is about, was not true for every draw, was too long, held a number that can be the answer, or was shared with another family. A hint may repeat a step the question itself states, such as "observed minus predicted".
