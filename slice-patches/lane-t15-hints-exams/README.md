# Track 15, SAT hints: four patches, not applied

**OWNER-GATED.** Nothing here is on the line. A student sees no change until the owner says yes and the question bank is published after that.

Base: `3c48a26ae7e4`, tree `b2ba46937cc0`. Apply with `git apply --index`, in this order. Each patch needs the one before it.

| Patch | Families read | Hints written again | Tree after |
| --- | --- | --- | --- |
| `1-HINTS-SAT-FLAGGED-AND-FIRST-40.patch` | 40, with all 14 the program flagged | 18 | `642c8ea2e6ed` |
| `2-HINTS-SAT-NEXT-41.patch` | 41 | 10 | `57c03f63d360` |
| `3-HINTS-SAT-NEXT-43.patch` | 43 | 15 | `a823c6996ae9` |
| `4-HINTS-SAT-LAST-42.patch` | 42 | 12 | `56d82838ac6c` |

All 166 SAT families that allow three tries were read: 55 have a new hint and 111 keep theirs. ACT, TSIA2 and ASVAB have no family that allows three tries, so nothing is changed there.

No prompt, number, key, accepted answer or grader changes. In the bank, only `supportHints` and `familyVersion` differ.

**Four lesson files change too.** They are built from this bank, and tests hold most of them equal to it. A teacher's copy changes only if they import the file again.

| File, in `teacher-import-jsons/` | Patch | What changes |
| --- | --- | --- |
| `algebra1-dol5/Algebra1_DOL5_Review_Honors.json` | 1 and 2 | a hint in each of two questions |
| `algebra1-module4/T1_L3_..._Honors.json` | 3 | a version number |
| `algebra2-honors-dol2/District_DOL2_..._Review.json` | 3 | one hint |
| `thanksgiving-packet/Algebra2_Honors_Thanksgiving_Packet.json` | 4 | two hints |

**Build these four again after the Algebra hint patches go in**, because they take questions from more than one bank:

```
node scripts/content/build-algebra1-dol5-review.mjs
node scripts/content/build-algebra1-m4-exponents-radicals.mjs
node scripts/content/build-algebra2-honors-thanksgiving-packet.mjs
python3 scripts/content/build_algebra2_honors_dol2_review.py
```

**Pinned values that move with a hint:** the digests in `ccmrContentFixPins.json`, `ccmrSolutionReviewPins.json` and `ccmrVisualPromisePins.json`, two version numbers in `ccmrContentFixes.test.mjs`, and one hint recorded twice in `module2SupportSurfaces.json` (patch 3, from the DOL #2 review).

**Left out, on purpose:** the files a tool writes: the release identity, the coverage manifest, `long-explanations.txt` and the switch-ledger record. Without them the ledger is red. To test or to join: apply and commit the patches, then run the first lane's `slice-patches/lane-t15-hints/rebuild.mjs --base <commit under the patches> --name HINTS-SAT` (on `claude/lane-t15-hints`) and commit what it stages.

**Use the form its auditor trusts:** commit `254dbf3bc`, file sha256 `5d8a8d11af60`, or a later one that auditor has passed. That auditor ran it on patches 1 to 4: ledger 0, 110 records, release id unchanged. Give it the exact commit under the patches as `--base`. A ledger at 0 is not proof by itself. The proof that does not use it is `only-hints-moved.py`, which compares every changed bank and draft file with the base: 44 files and 55 families in patches 1 to 4, with only the hint and version moved; 6 families in patch 5, with only `\hline` taken out and the version moved. The script was run on patches 1 to 4: 55 families, 110 ledger records, ledger at 0. The release id stays `course-path-v2-65a44afd38ab611f`, because that release holds no exam bank.

## Patch 5: six SAT tables print raw code

`5-SAT-TABLES-PRINT-NO-CODE.patch`, OWNER-GATED, not applied. It goes on after patches 1 to 4; tree after `fcd91a4720c1`. To send it first, it must be cut again on the base, because one question is in both.

- **The fault.** In My Math Path, six SAT questions show `\hline` beside a table row. MathLive, which draws the mathematics, has no such command and prints it. See `5-tables-before-and-after.png`: before on the left, after on the right.
- **The cure is in the content.** The command is taken out of the six prompts. No player file changes. The numbers, keys and choices stay, and the words a screen reader speaks are the same.
- **The rebuild script refuses this patch,** and should: it changes prompts. After patches 1 to 5, box its hunks with `npm run ledger:switches -- --write-pending` (box d). Tried: the ledger ends at 0.
- **Assignments were never wrong.** They turn these tables into real ones, and give the same table before and after.
- **No other bank has it.** The new test asks MathLive about every formula in every version of every question in all nine banks. It failed on these six alone.

## Patch 6: one line shown after a miss

`6-SAT-CIRCLE-FEEDBACK.patch`, OWNER-GATED, not applied. It goes on after patch 5; tree after `c2beb725c8d9`. It changes one SAT question, `native_circles_ch1_central-inscribed-algebra`. The line shown after a first miss stated the fact its new hint asks about.

- **Old:** A central angle is twice an inscribed angle that intercepts the same arc.
- **New:** Both angles share an arc, but they are not the same size. Check how you compared them.

Only that line and `familyVersion` change. The worked solution still states the fact, once the question is closed. The hint test now reads this line too, for all 48 families on its list; it was red on this one before the change. One family, `A2_6L_product-structure-parameter`, is named there as an exception: its line is a general sentence that holds the word "product" and does not say what to do. The rebuild script is expected to refuse this patch, as it does patch 5; box its records by hand (box d).

## For the auditor

- `sheet-batch-1.md` to `sheet-batch-4.md`: every family of the batch, changed or not. First the questions, then the hints (new where they changed), then the keys. Work the questions before reading on.
- `sat-before-and-after.txt`: the 55 old hints, the new ones, and why each changed.
- `solve-all.mjs`: the lane's own working of all 166, from the words of each question. Do not read it before your own.
- `sat-hints.mjs`: the new hints as data. `check-hints.mjs`: the first lane's check, unchanged. `count.mjs`: the count of three-try families.

When was a hint sent back? When it named every step so that only arithmetic was left, stated the fact the question is about, was not true for every draw, was too long, held a number that can be the answer, or was shared with another family. A hint may repeat a step the question itself states, such as "observed minus predicted".
