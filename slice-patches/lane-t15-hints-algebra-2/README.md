# Track 15, Algebra II hints: four patches, not applied

**OWNER-GATED.** Nothing here is on the line. A student sees no change until the owner says yes, and then only after a further step (last column).

Base: `225bf1b91d64`, tree `73912a073639`. Apply with `git apply --index`, in this order.

| File | What it changes | Tree after | Reaches a student when |
| --- | --- | --- | --- |
| `1-HINTS-ALGEBRA-2-FIRST-TWELVE.patch` | the 12 families whose hint gave an answer away in words | `854e88dc2589` | the question bank is published |
| `2-HINTS-ALGEBRA-2-FLAGGED.patch` | the other 59 families the program flagged | `b41746b3cab3` | the question bank is published |
| `3-HINTS-ALGEBRA-2-READ-BY-HAND.patch` | 72 more families, found by reading the other 169 | `1ad4bc09e300` | the question bank is published |
| `4-HINTS-ALGEBRA-2-LESSON-2-DAY-2.patch` | one hint on each of 3 questions of Honors Module 1, Lesson 2 Day 2 | see below | a teacher imports the lesson again |

**Patch 4 goes on top of the Algebra I lesson patch** (`2-HINTS-ALGEBRA-1-LESSON-3.patch`, sha256 `15a1e6f88350`, on `claude/lane-t15-hints`), because both change the same counts in two tests. With it, the tree is `371daa18379e` after patches 1 to 3, or `a93c51cc53ad` on the base alone.

In the drafts and both copies of the bank, only `supportHints` and `familyVersion` (up by one) change. No prompt, number, key, accepted answer or grader changes.

Patch 3 also moves one check in `algebra2FidelityV2Staged.test.mjs`. It wanted the rule for the root of a square in a hint, where the rule gave away the right diagnosis. It now wants the rule in the solution review of every draw, and not in the hint. Breaking either one turns it red.

## Owed by whoever joins these

No patch carries the files a tool writes, as in all three hint lanes. Until they are rebuilt, the tests that compare them with the bank are red. After applying and committing, run the first lane's script (on `claude/lane-t15-hints`), then commit what it stages:

    node slice-patches/lane-t15-hints/rebuild.mjs --base <commit under the patches> --name HINTS-ALGEBRA-2

I ran it on all four patches: 143 families, only hints and versions differ, the switch ledger is at 0, and the release id is `course-path-v2-60e6d4c113d18f7c`.

**If PR-10 to PR-12 go in first,** patches 1 to 3 clash with them. Do not join by hand. Run these on top instead. For each patch, the script writes the hints and the second line takes its tests:

    cd <the checkout>
    for n in 1 2 3; do
      node slice-patches/lane-t15-hints-algebra-2/apply-hints.mjs $n
      git apply --include='tests/*' slice-patches/lane-t15-hints-algebra-2/$n-*.patch
    done

I tried this: no error, and the new test passed 3 of 3. Four families are changed by both sets. They gain versions there, the versions take the new hint, and I read that hint for the added bases 10 and e: it fits.

## The other files

- `algebra2-before-and-after.txt`: each old hint, the new one, and why it changed.
- `hints.mjs`: the new hints as data. `apply-hints.mjs` writes them into the files.
- `sheet.mjs`: the reading sheet, in three lists (questions, hints, keys).
- `words.mjs`: number words in a hint that match an answer, for a person to judge.
