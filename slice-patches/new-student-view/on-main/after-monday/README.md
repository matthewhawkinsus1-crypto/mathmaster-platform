# After Monday: the checks that saw only today's student view

Tests only. No line of the app, a rule, a function or a stored record. Not for the release of Monday 4 January. They go on 01 to 19d, in this order.

| Patch | sha256 | Tree after 19d (`6469ad86b0be`) |
| --- | --- | --- |
| `20-RISKIEST-CHECKS-ON-BOTH-VIEWS.patch` | `d4ff306e225bc3146f8891ed8935cae0b69a0c4ba130e3bf7c16025e7564d357` | `07a9cb296672` |
| `21-GRADES-PATH-AND-SCREENS-ON-BOTH-VIEWS.patch` | `e321a166affa45d0f7c0cce293f4675b168d3c60ce10b66d0a671abc7b07a40f` | `df7696aa3b9d` |
| `22-ADDRESSES-AND-LATE-WORK-ON-BOTH-VIEWS.patch` | `b9a6df3cd948d48225739d9bc0f0c28e90f7a9533435f6de1a018f2fd7bbe921` | `404bb155389e` |

**22 was cut again on 2 January.** Its division of the web-address job went ahead of it, alone, as 19d. What is left is its four checks, the same lines as audited.

- **20, the riskiest first.** Unfinished answers on another Chromebook, Warm-Up reopened, a family's numbers, the question list after a reload, Recovery answers saved and held, radical grading by the server, half-typed algebra, supports and own due dates, private accommodations on a shared Chromebook, a prerequisite met early.
- **21.** Teacher signals, the student's TEAMS grade (five checks), "My year", district IDs and lists, case review, My Math Path in words, the week as the teacher set it, and five checks of the question's screen. The nightly endurance run too.
- **22.** Addresses, sign-in and sign-out, late and reopened work, the scratchpad, the weekly Path.

**Result: every one passes in the new view, and passes in today's view after the edits. No fault in the app was found.** Each failure on the way was the check looking for a button or words only today's view has.

Four checks ask something different in the new view, because the screen is designed differently, and say so beside the line:

- `teamsGrade`: the MathMaster grade stands beside the TEAMS one, not under it. With no TEAMS answer the Report card tab says there is no TEAMS grade yet; today's screen says nothing.
- `noDatabaseText`: the new view has read the record before the Path shows, so there is no second read to watch.
- `findWork`: a section of its own for the new view. Buttons are 44 px on a phone and at least 32 px on a laptop, the new view's own rule.
- `scratchpadKept`: of its three places, only the Recovery is drawn inside a view. The other two run once.

A check's own exit code is passed on by `studentView.mjs` now ("no such journey" is 2, not a failed check).

One test that reads a check's words (`openingWatch`, in 20) names the shared sign-in mark now, and holds what that mark is in each view.

## Two nightly runs stay on today's view

The throttled Warm-Up (four shards, two of them up to 39 of 45 minutes) and the algebra race of 50 (37 of 60) have no room for both. `STUDENT_VIEW: classic` keeps them exactly as they are. The same checks, unthrottled, run on both views on every change.

## GitHub's minutes

| Job | Before 20 | After 22 | Limit |
| --- | --- | --- | --- |
| `teacher` | 19 | 25 | 35 |
| `teacher-case-review` | 11 | 18 | 35 |
| `teacher-drafts` | 12 | 23 | 35 |
| `private-controls` | 10 | 19 | 30 |
| `radical-server-grading` | 2 | 3.5 | 20 |
| `step-algebra-operand` (nightly) | 40 | 43 | 60 |
| `polish-screens` | 10 | 11 | 30 |
| `polish-screens-2` | 12 | 15 | 30 |
| `district-id` | 4 | 5.5 | 20 |
| `student-grade-journeys` | 9.4, at most 11.6 in its last 33 green runs | 16, at most 18 | 20 |
| `pass3-student-journeys-2` | 22 | 23 | 30 |
| `app-urls` | 22 | 13 | 25 |
| `app-urls-2` (new) | none | 21 | 25 |

The division of `app-urls` is 19d's (the owner's yes: Q950); without it that job would take about 32 minutes. The first column is the last full run on GitHub, with the time 15 and 16 add; the second adds each check's own time once more.

**Whole test set on the last tree:** 25,211 tests, 25,209 pass, none fail, 2 skipped. Lint 0, switch ledger 0. (Before the second cut of 20, which changed two browser checks only; the 218 tests that read those files pass after it.)

**Audit six, 1 January:** all three TAKE. 20 was cut again for two things they found: the question list's check raced the laptop's list (it waits for the list now), and "OPEN NOW" can never be on the new Home, so the check of a prerequisite not met looks for the new Home's own words, "○ Due …".

**Audit six, 2 January:** 22 as cut again, TAKE.

**To watch on 22's first run on GitHub:** `app-urls-2` takes about 10 minutes now and may take 21 or 22 of its 25 on both views. If it is over 20, "Real URLs" (nearly 8 minutes on one view) goes to a job of its own.
