# After Monday: the checks that saw only today's student view

Tests only. No line of the app, a rule, a function or a stored record. Not for the release of Monday 4 January. They go on 01 to 19, in this order.

| Patch | sha256 | Tree on `5345eedd37a9` | Tree on `952a2808bc54` (with `main-7`) |
| --- | --- | --- | --- |
| `20-RISKIEST-CHECKS-ON-BOTH-VIEWS.patch` | `a6ebaf480af49961e01e7d88f0d0c1beb720b576b9eb8a2a295e4c0479011b2e` | `d8f9ea22d386` | `265500360055` |
| `21-GRADES-PATH-AND-SCREENS-ON-BOTH-VIEWS.patch` | `e321a166affa45d0f7c0cce293f4675b168d3c60ce10b66d0a671abc7b07a40f` | `7b53e749f538` | `32583ad71cfc` |
| `22-ADDRESSES-AND-LATE-WORK-ON-BOTH-VIEWS.patch` | `a88fa36ad930dc7434aadef983f968cabe0d010fb9075d4d8a597c8e28aa57e5` | `7af0d3f94218` | `eaa28d4d34d0` |

- **20, the riskiest first.** Unfinished answers on another Chromebook, Warm-Up reopened, a family's numbers, the question list after a reload, Recovery answers saved and held, radical grading by the server, half-typed algebra, supports and own due dates, private accommodations on a shared Chromebook, a prerequisite met early.
- **21.** Teacher signals, the student's TEAMS grade (five checks), "My year", district IDs and lists, case review, My Math Path in words, the week as the teacher set it, and five checks of the question's screen. The nightly endurance run too.
- **22, needs the owner's yes: it divides a job.** Addresses, sign-in and sign-out, late and reopened work, the scratchpad, the weekly Path.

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
| `student-grade-journeys` | 9.4 | 16 | 20 |
| `pass3-student-journeys-2` | 22 | 23 | 30 |
| `app-urls` | 22 | 13 | 25 |
| `app-urls-2` (new) | none | 21 | 25 |

Without the division `app-urls` would take about 32 minutes. Four of its steps move to `app-urls-2` unchanged, no check goes and no limit is raised. The first column is the last full run on GitHub, with the time 15 and 16 add; the second adds each check's own time once more.

**Whole test set on the last tree:** 25,211 tests, 25,209 pass, none fail, 2 skipped. Lint 0, switch ledger 0.
