# A small fault: Inspect Response on a right answer

Row 333 of the polish walk (`claude/lane-polish-walk`, `docs/handoffs/lanes/polish-walk.md`). One patch on main `5f52032a5c5c`, `slice-patches/two-small-faults/INSPECT-A-RIGHT-ANSWER.patch`. It is not behind a switch: **a teacher sees the change as soon as it merges, so it needs the owner's yes first.** Nothing is merged or deployed, and nothing was written to production data.

**Row 336 is withdrawn.** The question-screen lane holds it. The patch I had cut, with its test, is in this branch's history at `f3dfb7950` if that lane wants it: `slice-patches/two-small-faults/ONLY-THE-CHOSEN-OPTION.patch`.

## What changes

- The heading asked "Why was this marked wrong?" on every answer. On one the platform marked right, it now reads "Automatic Result".
- The lesson's database id no longer follows its title. It is kept under "Underlying values and technical details", for support.
- An answer marked wrong or partly right keeps its question. The heading follows the platform's own mark, not a grade the teacher gave later.

## For the owner

1. **May this change go live?** I recommend yes.
2. **The heading on a right answer.** I used "Automatic Result" because the same screen already uses those words, so nothing new was written. The other choice is a new heading, "Why was this marked right?". I recommend "Automatic Result".

## The patch

| File | sha256 | Tree after, alone on `5f52032a5c5c` |
| --- | --- | --- |
| `INSPECT-A-RIGHT-ANSWER.patch` | `5eb2a379b7dfd613ba9fc19b0681c3811b8653f9a66dd0acbc8a6f795bea6901` | `e56e33f673fe4a2c198c0629261e4fdf0f207bd7` |

Apply with `git apply --index`. It also applies to main `06dfdc163`, and after the polish lane's `COMBINED-FIFTEEN.patch`. That lane's `VIEW-STUDENT-WORK.patch` edits the same browser check and does not apply to main `5f52032a5c5c` by itself, so the two were not tried together.

## Checks

| Check | Result |
| --- | --- |
| Full platform suite, run with the withdrawn patch also in | 22,134 tests: 22,132 pass, 0 fail, 2 skipped. The ledger records and notes were added after it started; the ledger and writing tests were then run on this patch and pass |
| New tests | 5, all pass |
| Faults planted, one at a time | 7 planted, all 7 turned a new test red |
| First load, added (file names held still) | 0 bytes for sign-in, student home and teacher home |
| First load as downloaded | Sign-in +3, student +8, teacher +8 bytes: only the changed file names, which compress differently. Within the budget; no baseline raised |
| Files that differ from main's build | `StudentResponseInspector` (+54 bytes) |
| Lint, switch ledger | Lint exits 0; the ledger exits 0 |
| `responseInspectorJourneys.mjs`, laptop and phone | All 4 runs pass |
| Shared accessibility walk (Inspect Response, assignment tools) | Passes, nothing new |
| Shared forced colours walk (the same screens) | Passes: 24 readings |
| Shared large text walk (the same screens) | Passes |
| Inspect Response in the made-up school, right and wrong answers: light, dark, forced colours, phone | The right heading each time; the accessibility scan finds nothing |
| Inspect Response at 200% text | No sideways scroll |

My own Inspect Response check used the local-only browser guard: every request went to this machine and none was refused. The shared walks use their own browser, against the same in-memory school.

**Not checked:** a real Chromebook or screen reader, the emulator suites (no server file changes), and the platform suite on this patch alone.

## Polish notes

| Where | What a visitor sees | Embarrassing in a demo | Who sees it |
| --- | --- | --- | --- |
| Exit ticket already open on the student's screen, laptop | "Exit ticket (DOL) is open — start now" pops up over the question the student is answering | yes | student |
| Any lesson question scrolled down, laptop | The exit ticket's notice shows cut in half behind the fixed task card | yes | student |
| An exit ticket's choice question after a miss, dark theme | One piece of text is below the contrast rule, the same on main | no | student |
| Inspect Response, the line under the lesson's title | The question's database id is shown ("Question a-today-c1"). Row 333 names only the lesson's id, so this was left | no | teacher |
| Inspect Response on a right answer, Grading Actions | The reason is already set to "Correct response was incorrectly graded", and "Grant Full Credit" can be pressed on a full score | no | teacher |
