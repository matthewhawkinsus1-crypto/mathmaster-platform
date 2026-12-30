# Track 15, Algebra II hints: four patches, not applied

**OWNER-GATED.** Nothing here is on the line. A student sees no change until the owner says yes, and then only after a further step (last column).

Base: `225bf1b91d64`, tree `73912a073639`. Apply with `git apply --index`, in this order.

| File | What it changes | Tree after | Reaches a student when |
| --- | --- | --- | --- |
| `1-HINTS-ALGEBRA-2-FIRST-TWELVE.patch` | the 12 families whose hint gave an answer away in words | `9b26bf12889d` | the question bank is published |
| `2-HINTS-ALGEBRA-2-FLAGGED.patch` | the other 59 families the program flagged | `c785d5fd185d` | the question bank is published |
| `3-HINTS-ALGEBRA-2-READ-BY-HAND.patch` | 72 more families, found by reading the other 169 | `6a1798475916` | the question bank is published |
| `4-HINTS-ALGEBRA-2-LESSON-2-DAY-2.patch` | one hint on each of 3 questions of Honors Module 1, Lesson 2 Day 2 | see below | a teacher imports the lesson again |

**Patch 4 goes on top of the Algebra I lesson patch** (`2-HINTS-ALGEBRA-1-LESSON-3.patch`, sha256 `299b1f388243`, on `claude/lane-t15-hints`), because both change the same counts in two tests. With it, the tree is `6e2f0f974fa9` after patches 1 to 3, or `eff9d417fcb8` on the base alone.

In the drafts and both copies of the bank, only `supportHints` and `familyVersion` (up by one) change. No prompt, number, key, accepted answer or grader changes.

Patches 2 and 3 also move the family versions recorded in four older tests (`pathRecapWithheld` and three named `pathTemplateWidening_a2...`), as earlier hint changes did.

Patch 3 also moves one check in `algebra2FidelityV2Staged.test.mjs`. It wanted the rule for the root of a square in a hint, where the rule gave away the right diagnosis. It now wants the rule in the solution review of every draw, and not in the hint. Breaking either one turns it red.

## Owed by whoever joins these

No patch carries the files a tool writes, as in all three hint lanes. Until they are rebuilt, the tests that compare them with the bank are red. After applying and committing:

1. `npm run release:path:build`. The release id I got is `course-path-v2-653fd71d0f7b7182`.
2. `npm run check:writing -- --shrink`.
3. The switch-ledger records. **Do not use the first lane's `rebuild.mjs` for this until that lane says it is mended and audited:** its auditor found that it writes boxes for changes it should stop.

**If PR-10 to PR-12 go in first,** patches 1 to 3 clash with them. Do not join by hand. Run these on top instead. For each patch, the script writes the hints and the second line takes its tests:

    cd <the checkout>
    for n in 1 2 3; do
      node slice-patches/lane-t15-hints-algebra-2/apply-hints.mjs $n
      git add drafts seed functions
      git apply --3way --include='tests/*' slice-patches/lane-t15-hints-algebra-2/$n-*.patch
    done

I tried this: no error and no clash, and the new test, `pathRecapWithheld`, `pathOffVersionsAlgebra2` and `pathTemplateWidening_a2GraphAttributes` pass. Four families are changed by both sets. They gain versions there, the versions take the new hint, and I read that hint for the added bases 10 and e: it fits.

## The other files

- `algebra2-before-and-after.txt`: each old hint, the new one, and why it changed.
- `hints.mjs`: the new hints as data. `apply-hints.mjs` writes them into the files.
- `sheet.mjs`: the reading sheet, in three lists (questions, hints, keys).
- `words.mjs`: number words in a hint that match an answer, for a person to judge.
