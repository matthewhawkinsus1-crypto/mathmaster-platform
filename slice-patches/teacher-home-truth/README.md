# Teacher Home: five patches that make it say only what is true

Lane: teacher view. 24 December 2026. **Not merged. Ready for audit; not ready to land until the last line under "Checked" says the full suite on this base is clean.**

Base: tree `04ea7fc6b030756bad2d2a09c1d286ff0f54fe78` (#958 joined to main `60a4f37aa616`). Apply in this order, each as its own merge: `git apply --index <file>`.

| Patch | Tree after it | File sha256 (first 16) |
|---|---|---|
| 01-home-says-who-is-behind.patch | `486aabe2eda0ee3ab6da93e5d17a226243ff0450` | `7c385ee77e832559` |
| 02-productivity-review-not-read.patch | `8f0a522fc0c1850704f9c7535cca720ad352492c` | `f8af1c321362255e` |
| 03-practice-excused-on-student-page.patch | `009b01b2f08d8a6397eed8184bd01183a8dd8099` | `0795ffef6212b368` |
| 04-full-audit-asks-for-student-work.patch | `49338a4ff92c4fcbb642b4b6ae654e92ed7318c9` | `886e4e3514a9992e` |
| 05-to-review-small-groups.patch | `c4199a2648b85fb128c23516a764e7e22f4e7be5` | `6e2cde34146469ce` |

1. **Home says who is behind** on this week's learning path once a class is chosen, and what it did not check (Q349). The first question Release Feedback asks loads on the press (Q357).
2. **"Not checked: recent sessions could not be read."** in Grading, To review, after a failed read (Q357).
3. **"Practice excused · Pass"** on a student's page, Assignments (Q349, item 8). One question to the server for the class, when that tab opens.
4. **The full audit asks** the server whether students have worked on the lesson (Q349, item 7). No answer: the same caution as before.
5. **Suggested Small Groups in To review** can show a group (Q367). Its ledger record was written before that yes and still says it is needed.

Every change is box (a), in Classic too, except 2 and 5, which are in the new view only. Each merge is still the owner's own question.

## Checked

- On the earlier base, tree `272a602a8726` (before #965 and #966): full suite on patch 1 alone 24,613 passed, 0 failed, 2 skipped; on all five 24,622 passed, 0 failed, 2 skipped. Browser: five journeys on patch 1, and four checks on all five, exit 0.
- Ledger: exit 0 for each patch on the one before it. As ONE pull request it exits 1, because 1 and 5 change neighbouring lines: two records would have to be joined.
- New tests: planted faults were caught in each of patches 1 to 4. For 5, the group was seen in the browser with the change and not without it.

- On this base: each patch builds, and its ledger exits 0. **Full suite and browser journeys on this base: running.**

## First load, against this base (bytes, as written / as downloaded)

| After patch | Sign-in | Student Home | Teacher Home |
|---|---|---|---|
| 1 | 0 / 0 | -419 / -105 | -2,999 / -815 |
| 2 | 0 / 0 | -419 / -105 | -2,924 / -792 |
| 3 | 0 / 0 | -419 / -105 | -2,924 / -792 |
| 4 | 0 / 0 | -411 / -102 | -2,916 / -792 |
| 5 | 0 / 0 | -396 / -94 | -2,901 / -784 |

Taken alone, 2, 4 and 5 each add a few bytes, paid for by 1. So 1 lands first.

## Not checked, or not covered

- Patch 4's new sentence was seen in tests, not in a browser.
- Patch 5 was seen with below-level profiles given by a script: the made-up school's students have too little graded work for a level. In a real school, a student whose only work is in lessons may have none until decision 69 (B).
- "Not finishing enough work to read" still never shows. Confirmed by running it; not part of these patches.
- **A side effect of 1, with the owner now:** Home's Parent Follow-Up card can list a student who has one teacher-confirmed off-task day and is behind on the week's path. The card's rule always said so; the signal never fired before. Being behind alone lists nobody. Run on the rule itself, not seen on the screen.
