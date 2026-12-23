# Two small faults: Inspect Response, and the outlines on a marked choice

Rows 333 and 336 of the polish walk (`claude/lane-polish-walk`, `docs/handoffs/lanes/polish-walk.md`). Two patches on main `5f52032a5c5c`, in `slice-patches/two-small-faults/`. Neither is behind a switch: **each changes what people see as soon as it merges, so each needs the owner's yes first.** Nothing is merged or deployed, and nothing was written to production data.

## What changes

**Row 333, Inspect Response on a right answer** (`INSPECT-A-RIGHT-ANSWER.patch`)

- The heading asked "Why was this marked wrong?" on every answer. On one the platform marked right, it now reads "Automatic Result".
- The lesson's database id no longer follows its title. It is kept under "Underlying values and technical details", for support.
- An answer marked wrong or partly right keeps its question. The heading follows the platform's own mark, not a grade the teacher gave later.

**Row 336, a miss on a choice question** (`ONLY-THE-CHOSEN-OPTION.patch`)

- After a miss, every option the student did not choose was outlined in red, and the one they chose in blue. Now only the chosen option is red.
- The same line had the opposite fault on a right answer: the options not chosen were green. Now only the chosen option is green.
- This is every marked choice question that shows its result, not only the exit ticket. No mark, try or grade changes.

## For the owner

1. **May these two changes go live?** I recommend yes to both.
2. **The heading on a right answer.** I used "Automatic Result" because the same screen already uses those words, so nothing new was written. The other choice is a new heading, "Why was this marked right?". I recommend "Automatic Result".

## The patches

| File | sha256 | Tree after, alone on `5f52032a5c5c` |
| --- | --- | --- |
| `INSPECT-A-RIGHT-ANSWER.patch` | `5eb2a379b7dfd613ba9fc19b0681c3811b8653f9a66dd0acbc8a6f795bea6901` | `e56e33f673fe4a2c198c0629261e4fdf0f207bd7` |
| `ONLY-THE-CHOSEN-OPTION.patch` | `2fb149127bda1325049d3225d50eb2c3cb3164ed76990fbc368bcaee6cbdbfbf` | `89ec768591c875e5b2c5da002d6ced235889c9cf` |

Apply with `git apply --index`. They share no file and go in either order; both together give `ecd06cdef1f7aa44497facf3e5eace7a6dc05ac3`. Both also apply after the polish lane's `COMBINED-FIFTEEN.patch`. That lane's `VIEW-STUDENT-WORK.patch` edits the same browser check as the first patch and does not apply to this main by itself, so the two were not tried together.

## Checks

| Check | Result |
| --- | --- |
| Full platform suite, both patches together | 22,134 tests: 22,132 pass, 0 fail, 2 skipped. The ledger records and notes were added after it started; the ledger and writing tests were then run on each patch and pass |
| New tests | 5 for row 333, 4 for row 336, all pass |
| Faults planted, one at a time | 12 planted, all 12 turned a new test red |
| First load, added by either patch (file names held still) | 0 bytes for sign-in, student home and teacher home |
| First load as downloaded, both together | sign-in +2, student +23, teacher +34 bytes: only the changed file names, which compress differently. Within the budget; no baseline raised |
| Files that differ from main's build | `StudentResponseInspector` (+54 bytes) and `QuestionEngine` (0 bytes) |
| Lint, switch ledger | Lint exits 0; the ledger exits 0 for each patch |
| `responseInspectorJourneys.mjs`, laptop and phone | All 4 runs pass |
| Shared accessibility walk (Inspect Response, assignment tools) | Passes, nothing new |
| Shared forced colours walk (the same screens) | Passes: 24 readings |
| Shared large text walk (the same screens) | Passes |
| Exit ticket miss in the made-up school: light, dark, forced colours, phone | Only the chosen option is red. In forced colours the outlines are the system's, and the tick and "Check this" carry the meaning, as on main |
| The same exit ticket, and Inspect Response, at 200% text | Nothing cut off, no sideways scroll |

My own exit ticket and Inspect Response checks used the local-only browser guard: every request went to this machine and none was refused. The shared walks use their own browser, against the same in-memory school.

The shared walks have no scene with a marked choice question, so my own check covers that one.

**Not checked:** a real Chromebook or screen reader, the emulator suites (no server file changes), and the platform suite on each patch alone.

## Polish notes

| Where | What a visitor sees | Embarrassing in a demo | Who sees it |
| --- | --- | --- | --- |
| Exit ticket already open on the student's screen, laptop | "Exit ticket (DOL) is open — start now" pops up over the question the student is answering | yes | student |
| Any lesson question scrolled down, laptop | The exit ticket's notice shows cut in half behind the fixed task card | yes | student |
| An exit ticket's choice question after a miss, dark theme | One piece of text is below the contrast rule, the same on main | no | student |
| Inspect Response, the line under the lesson's title | The question's database id is shown ("Question a-today-c1"). Row 333 names only the lesson's id, so this was left | no | teacher |
| Inspect Response on a right answer, Grading Actions | The reason is already set to "Correct response was incorrectly graded", and "Grant Full Credit" can be pressed on a full score | no | teacher |
