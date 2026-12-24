# Teacher Home: five patches, and a sixth after them, that make it say only what is true

Lane: teacher view. 24 December 2026. **Not merged. Patches 1 to 5: audit eleven says take, and the owner said yes to each merge in this order (Q411).**

Base: main `df50a21a8c9c`, tree `1219022437d207805610eaa78e33c4acf79bf1bd`. The nine merges before it touch no file these patches touch, so the patch files did not change; only the trees did. Apply in this order, each as its own merge: `git apply --index <file>`.

| Patch | Tree after it | File sha256 (first 16) |
|---|---|---|
| 01-home-says-who-is-behind.patch | `b9edab177df906ea19df66222093ea1eb8ddf813` | `7c385ee77e832559` |
| 02-productivity-review-not-read.patch | `4e5613b8119539e1384548c496b5e7e2a93be46b` | `f8af1c321362255e` |
| 03-practice-excused-on-student-page.patch | `ef97c946d9f037b8a9bb2a594244fc34b14b6afa` | `0795ffef6212b368` |
| 04-full-audit-asks-for-student-work.patch | `cf794267bb11c157f3697263bf3e434a0e8c076b` | `886e4e3514a9992e` |
| 05-to-review-small-groups.patch | `5b79468cf48445038f83859ad4976dca2ef35b9e` | `6e2cde34146469ce` |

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

- On this base: patches 1 to 8 each build, each ledger exits 0, and lint on all eight exits 0. **Full suite on the five (tree `5b79468cf484`): 24,950 passed, 0 failed, 2 skipped; five browser journeys exit 0.** **On 6 alone (tree `e623c55e1f2b`): 24,975 passed, 0 failed, 2 skipped; five browser journeys exit 0.** **On 8, with 7 inside it (tree `626497b18d92`): 24,982 passed, 0 failed, 2 skipped; five browser journeys exit 0.**
- On the base before it (#958, tree `04ea7fc6b030`): full suite on all five (tree `c4199a2648b8`): 24,630 passed, 0 failed, 2 skipped. Five browser journeys and lint exit 0.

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
- "Not finishing enough work to read" never shows with these five. Patch 6 is its answer.
- **A side effect of 1, with the owner now:** Home's Parent Follow-Up card can list a student who has one teacher-confirmed off-task day and is behind on the week's path. The card's rule always said so; the signal never fired before. Being behind alone lists nobody. Run on the rule itself, not seen on the screen.

## After the five: 06-to-review-unfinished-work.patch

File sha256 (first 16): `10de4d644055319b`. Base: the tree after patch 5. Tree after it: `e623c55e1f2bda630aae9fc2463886222dd8ecc3`. **Audit eleven: take, when the full suite on this tree alone is clean. Its merge is its own question.** Full suite before that change (tree `d6793adcc5c4`): 24,650 passed, 0 failed, 2 skipped. Five browser journeys and lint exit 0.

- New view only, Grading, To review: a section "Not finishing enough work", drawn only when it has someone to name (Q376, Q377, Q412). The rule is in `docs/plans/switch-ledger/notes/unfinished-due-work.md`.
- The change: a lesson the teacher archived, paused or still has as a draft is in neither number, because a student cannot open it. A student whose sign-in is turned off is not named.
- 24 tests; every rule was broken on purpose and a test failed each time. No outside connection. Ledger 0, lint 0, build 0.
- Browser: seen for all classes and for one class, with some finished work taken away from four students by script (the test school's own students all finish most of theirs). The one with exactly half is not named. Pressing a name opens the student.
- First load, as written / as downloaded: sign-in 0 / 0, student Home +24 / +7, teacher Home +72 / +16. With the five, all are still at or below the base.
- 165 students and 100 lessons take about 1.2 s to count on this machine, in turns that hold the page for 41 ms at most.
- Also in it: a test audit eleven asked for, that the full audit's answer is only used for its own lesson (patch 4).
- When excused work or Practice Passes cannot be read, the class names nobody and the section says "Not checked: excused work could not be read.", only if someone there might have been named. Seen in the browser with the records forced unreadable.
- Lessons due before a student joined the class do count (Q413).

## 07-practice-test-student-box.patch and 08-class-page-no-classes.patch

**Audit eleven: take, when the full suite is clean. The owner said yes to both changes, Classic too (Q434, Q435); each merge is a later yes.** Each builds, and its ledger exits 0. First load: 0 bytes for all three, on top of patch 6. Both seen in the browser, new view.

| Patch | Tree after it | File sha256 (first 16) |
|---|---|---|
| 07 | `21e72377092cf61b24fd949fa561f2d71f216951` | `3901c89890b974f8` |
| 08 | `626497b18d923553fd5cec35363c39415b9a397b` | `46872d00234e279e` |

- 07 (N51), Grading, Tests, "Create a practice test": the Student box lists and starts on the chosen class's students. Before, it listed everyone and started on the first of them, so a test could be made for a student of another class. "All classes" is unchanged.
- 08 (N10), Class page: a school with no classes reads "No classes yet. Rosters, pacing, grades and weekly goals all belong to a class. Only an administrator can create one." (Home's words) instead of eight empty cards, "Period 1" to "Period 8". A school whose students have periods but no class records keeps the cards of those periods. The empty school was given by script in the browser.

Pictures of 6, 7 and 8, all in the made-up test school: `pictures/`. For 6, finished work was taken away from students by script; for 8, the classes were.

## Audit eleven's note on patch 1

"A student with no saved goal who has finished sessions still reads 0 of 4." It cannot happen: the server refuses to start an assigned weekly session until that week's goal is saved (`authorizeWeeklySlotLaunch`, `week-not-assigned`), and any other finished session is counted without one (2 finished read as "2 of 4").
