# LATE-ANSWER-MOVES

An answer that arrived after the close waits for a teacher. When its student changed class, nobody could count or
decline it. Now it goes with the student: to the teacher of the class they are in now, and to the administrator
when they are in none. The owner said yes to this rule (Q450). **Box (a).** It also stops a second Enter from
confirming "Do not count" (row 581). **Box (d).** Merging needs the owner's yes by number.

![To review on a phone, with one answer from a student's earlier class](../docs/handoffs/lanes/blank-submit/late-answer-moves.png)

| | |
| --- | --- |
| Base | tree `1429c922c794c39a8c3726fc8ee51272476b7469`: main `df50a21a8` with #928, then #954, then the ten former-teacher files |
| Tree after it | `d93a0fae5d46a198a38bda018cfc12226efc26b8` |
| sha256 | `7d2f2210507c8f245b09404401e844ce1a7a6c4a82655a32b3075aff0ff00443` |
| Switch ledger | clean, measured from that base |

## What changes

- **List and decide** go by the student's class now, read each time. Nothing stored is moved, so answers already
  waiting are covered. No new index, collection or rule.
- **A former teacher** sees and decides nothing, even from an old page. The class is checked again in the
  transaction that decides, so a move at that moment decides nothing.
- **The administrator alone** sees answers of students in no class, in a class that no longer exists, or in a class
  with no teacher. An administrator who teaches no class now gets the list too, in both views.
- **Counting** uses the class the answer was held in: who was given the assignment, its open sections, the
  question's version, an extra DOL try. A Practice Pass used in either class excuses Practice.
- **Lists are read to their end** (up to 3,000 answers for each class or group of 30 students, and it says so when
  it stops), so answers that left with their students cannot hide the ones that stay.
- **Do not count:** focus goes to Cancel, a held Enter or a double click answers nothing, Cancel gives focus back,
  and after a decision focus goes to the line that says what was decided.
- In the former-teacher files, `list` had a filter by who teaches the student now. This rule replaces it there.
  That lane's test of it stays.

## Checks

- Real sign-ins against the real functions (`tests/integration/callableBoundaries/lateArrivals.test.mjs`): 30 of 30.
  An earlier version of this file, run on main without the fix, failed 10 of its 20 tests.
- Thirteen faults planted one at a time in the server's rule: each is caught by at least one test.
- Browser, today's `newTeacherViewParityJourneys.mjs`: `late`, `lateAdmin` and `held` pass at 1366x768 and 390x844,
  light and dark. With the old buttons, `late` fails: focus is on "Yes, do not count".
- `tests/platform/lateArrivals.test.mjs` 12 of 12. Lint 0.
- The first full run found that an earlier cut of this broke three tests that read the code. The code was put right,
  and the tests were not changed.
- Full platform suite on this tree: 23,037 tests, 23,035 pass, 2 skipped, 0 failed.
- Emulator suites on this tree: 151 of 151 for the callable boundaries, 136 of 136 for the submission files. The
  callable isolation table was made again and is unchanged.
- First load, downloaded, against its base: sign in 6 bytes less, student Home 28 less, teacher Home 36 less.
- Audit seven: TAKE, nothing owed.

`reviewLateAnswers` is a teacher's callable with one part for the administrator, so it is not on the list of
administrator-only operations that `tests/platform/rolePolicy.test.mjs` pins. It asks the same `isRootAdmin` rule
itself, and the boundary tests fail if that check goes.

## Where it applies

The patch file applies unchanged on each of these. The landing order is #988, then #990, then this.

| Base tree | What it is | Tree after |
| --- | --- | --- |
| `1429c922c794` | #928, #954 and the former-teacher files | `d93a0fae5d46`, all the checks above |
| `e22434cfb1c2` | the same, then student deletion runs faster (#990) | `3ba4f7794bd6`: late arrivals 30 of 30 and six platform files, 85 of 85 |
| `dfb14f067971` | main `96734c77e` with #988 and #990, without #954 | `50e2bdcb7286`: applied only, no test run |

## Limits

- A student in an archived class: the answer waits and nobody is shown it until the student is moved.
- A student with no roster row (the old id of a merged account): the same.
- The page sends its own students' ids; the server checks each. A student the page has not loaded is missing from
  the list until it has. Reading the roster on the server would cost a read for each student each time.
- HOME-SAYS-LATE-ANSWERS-WAIT must be cut again on this: its count on Home asks by class only, so it would leave
  out answers that came with a student.
