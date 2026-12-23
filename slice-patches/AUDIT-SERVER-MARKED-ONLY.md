# AUDIT-SERVER-MARKED-ONLY

Full Assignment Audit's two commits, `commitFullAssignmentRepair` and `createAssignmentContentVersion`, write
questions without going through Pre-Flight. Each now refuses a DOL or Quiz question MathMaster cannot mark
itself, by Pre-Flight's own rule and in its words, before anything is written.

| | |
| --- | --- |
| Base | main `32a5b9bb4` + DOL-QUIZ-SERVER-MARKED-ONLY (`a23c2cc54`) |
| Head | `d21651e6e7c16fd12fbd8dd8aa387b8a98fe935b` |
| Tree after it | `09de1b487abf9c10b18df4dd876cff99dc0653d4` |
| Patch | `AUDIT-SERVER-MARKED-ONLY.patch` |
| sha256 | `6220acbbe6dab657c9602cb597a49440c383d546e8d4f84dd162f87839807bc3` |
| Switch ledger | box (a), Q235; measure from `a23c2cc54` |

- Server files touched: `functions/authoringFunctions.js` and
  `functions/shared/serverGrading/serverMarkedSections.mjs`. No new file under `functions/lib`.
- Only the questions a repair changes are judged. An assignment that already holds such a question can still
  be repaired elsewhere.
- The message starts "Nothing was changed.", then Pre-Flight's sentence for each question.

## Checks

- Full platform suite: running on this cut with its neighbours; the result will be added here. The earlier cut
  (combined tree `5290b92e0b01`): 22,117 tests, 22,115 pass, 2 skipped, 0 failed.
- Signed-in callable suite with this cut and its neighbours: 117 of 117, 10 of them new
  (`serverMarkedRepair.test.mjs`: both callables, DOL and Quiz, nothing written anywhere).
- A generated test asks Pre-Flight and the repair rule about each kind of question in five sections: the
  same answer, in the same words. After audit ten: a role in capitals, a flat question list and an excluded
  generated question have tests too. Two of three planted faults turn them red. The third changes nothing:
  the shared rule lets an excluded question by on its own.
- With one callable's check removed, its three refusal tests fail. Lint 0, switch ledger 0.

## Not checked

- The Audit screen was not driven in a browser. Its code shows the server's message as it comes.
