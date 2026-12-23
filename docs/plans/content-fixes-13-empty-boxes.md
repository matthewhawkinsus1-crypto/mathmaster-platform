# Content fixes 13: an empty inequality box shows no sample answer

**What reaches students:** nothing when this is merged. A student sees it when a teacher re-imports the corrected lesson, or uses "Apply Corrected Question". Each needs the owner's yes. A published assignment keeps its own copy until then.

- **Patch:** `slice-patches/CONTENT-FIXES-13-EMPTY-BOXES.patch`, on top of `CONTENT-FIXES-12-NUMBERS.patch`.
- **Asked for by** the TOOL-SAMPLE lane, at the integrator's request (polish row 13).
- **Lessons:** Algebra 1 Module 3, Topic 2, Lessons 4 and 5, with their Honors versions.

## What was wrong

31 boxes that ask for the inequality a graph shows had "y ≥ 3x + 5" inside them. An empty box looked as if it was already answered. Nine more boxes had "y ≥ mx + b" there.

## The fix

The 40 boxes no longer carry an example of their own. The platform then gives its own, and it picks "y ≥ mx + b" when the prompt or the label names x and y. Some of these named neither letter and would have shown "a ≤ x ≤ b", the wrong shape. So their words now name the letters:

| Question | Before | After |
|---|---|---|
| L4 Classwork 12 | write a linear inequality for the graph | write a linear inequality in x and y for the graph |
| L4 Classwork 13 | Write a linear inequality for graphs a, b and c. | Write a linear inequality in x and y for graphs a, b and c. |
| L4 Practice 12 | Write the inequality the graph shows. | Write the inequality in x and y shown by the graph. |
| L4 Honors Practice 15 | Write the inequality. | Write the inequality in x and y. |
| L4 Honors Practice 16, label | With y alone | With y alone, in terms of x |
| L5 Classwork 15, two labels | … inequality with y alone | … inequality with y alone, in terms of x |
| L5 Practice 10 | Write the system the graph shows. | Write the system in x and y that the graph shows. |

L4 Practice 6 keeps its words. Its answers are x < 3 and y ≥ −2, so the one-letter example is the right shape. No key and no grader changes.

## Tests that changed

`algebra1Module3InequalityLessons.test.mjs` now also fails if any box in any version of Lesson 4 carries an example of its own. It checks Practice 6 for the one-letter example instead of the two-letter one, which another test already asks for (`inequalityExample.test.mjs`). It still checks that no example is any question's answer.

## Gates

One run covers 2-EXAM, 3-TO-5-EXAM and patches 6 to 13: it ran on the tree with all of them. The ledger was checked for each patch on its own.

- `npm run -s test:platform`: 22,460 tests, 22,458 pass, 0 fail, 2 skipped. The two skipped run only against an emulator, and are skipped on `main` too.
- `npm run lint` and `npm run build` exit 0.
- First load is within the baseline: sign-in 133.7 KB, student home 691.0 KB, teacher home 802.1 KB.
- `node scripts/switch-ledger.mjs --base 5f31f694e --head HEAD` exits 0.
