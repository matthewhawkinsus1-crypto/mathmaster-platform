# Teacher Home: five patches that make it say only what is true

Lane: teacher view. 24 December 2026. **Not merged. Status: the full suite on all five together is still running; do not land them until this line says it is clean.**

Base: tree `272a602a8726` (main with #964, #925, #926 and #958). Apply in this order, each as its own merge: `git apply --index <file>`.

| Patch | Tree after it | File sha256 (first 16) |
|---|---|---|
| 01-home-says-who-is-behind.patch | `6eb3ff9e598e` | `7c385ee77e832559` |
| 02-productivity-review-not-read.patch | `fdd84f12f6ca` | `f8af1c321362255e` |
| 03-practice-excused-on-student-page.patch | `09c50139ef50` | `0795ffef6212b368` |
| 04-full-audit-asks-for-student-work.patch | `c9733d970ca1` | `886e4e3514a9992e` |
| 05-to-review-small-groups.patch | `42c0d8b6465b` | `6e2cde34146469ce` |

1. **Home says who is behind** on this week's learning path once a class is chosen, and what it did not check (Q349). The first question Release Feedback asks loads on the press (Q357).
2. **"Not checked: recent sessions could not be read."** in Grading, To review, after a failed read (Q357).
3. **"Practice excused · Pass"** on a student's page, Assignments (Q349, item 8). One question to the server for the class, when that tab opens.
4. **The full audit asks** the server whether students have worked on the lesson (Q349, item 7). No answer: the same caution as before.
5. **Suggested Small Groups in To review** can show a group (Q367). Its ledger record was written before that yes and still says it is needed.

Every change is box (a), in Classic too, except 2 and 5, which are in the new view only. Each merge is still the owner's own question.

## Checked

- Patch 1 alone: full suite 24,613 passed, 0 failed, 2 skipped; five browser journeys exit 0.
- Ledger: exit 0 for each patch on the one before it. As ONE pull request it exits 1, because 1 and 5 change neighbouring lines: two records would have to be joined.
- New tests: planted faults were caught in each of patches 1 to 4. For 5, the group was seen in the browser with the change and not without it.

## First load, against the base (bytes)

| Page | After patch 1, as written / as downloaded | After patch 4, as written / as downloaded |
|---|---|---|
| Sign-in | 0 / 0 | 0 / 0 |
| Student Home | -419 / -105 | -411 / -102 |
| Teacher Home | -2,999 / -815 | -2,916 / -792 |

Taken alone, 2 and 4 each add a little (2: teacher Home +75 / +23; 4: student Home +8 / +3), paid for by 1. So 1 lands first. Patch 5 is being measured.

## Not checked, or not covered

- Patch 4's new sentence was seen in tests, not in a browser.
- Patch 5 was seen with below-level profiles given by a script: the made-up school's students have too little graded work for a level. In a real school, a student whose only work is in lessons may have none until decision 69 (B).
- "Not finishing enough work to read" still never shows. Confirmed by running it; not part of these patches.
