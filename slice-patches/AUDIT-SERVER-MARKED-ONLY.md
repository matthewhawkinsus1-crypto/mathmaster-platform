# AUDIT-SERVER-MARKED-ONLY

Full Assignment Audit's two commits, `commitFullAssignmentRepair` and `createAssignmentContentVersion`, write
questions without going through Pre-Flight. Each now refuses a DOL or Quiz question MathMaster cannot mark
itself, by Pre-Flight's own rule and in its words, before anything is written.

| | |
| --- | --- |
| Base | DOL-QUIZ-SERVER-MARKED-ONLY's new cut (tree `8126fe67dccb33d369d45717791392a492e0b955`) |
| Tree after it | `95c42716f5d33e1641eaca445aeceb09f2ef7216` |
| Patch | `AUDIT-SERVER-MARKED-ONLY.patch` |
| sha256 | `8d38977689b8eda83e4ed29d3873125513a511e5e5273381a36f48559e27b550` |
| Switch ledger | box (a), Q235; measure from its base |
| The cut the auditors read | `6220acbbe6da`; every added and removed line is the same, only the lines around them moved |

- Server files touched: `functions/authoringFunctions.js` and
  `functions/shared/serverGrading/serverMarkedSections.mjs`. No new file under `functions/lib`.
- Only the questions a repair changes are judged. An assignment that already holds such a question can still
  be repaired elsewhere.
- The message starts "Nothing was changed.", then Pre-Flight's sentence for each question.

**Landing:** after DOL-QUIZ-SERVER-MARKED-ONLY, not beside it. Its ledger records count from there.

## Checks

- Full platform suite, once on all of this lane's patches together: 22,166 tests, 22,164 pass, 2 skipped,
  0 failed.
  Audit ten's own run on this patch and its pair: 22,109 tests, 22,107 pass, 2 skipped, 0 failed.
- Signed-in callable suite with this cut and its neighbours: 117 of 117, 10 of them new
  (`serverMarkedRepair.test.mjs`: both callables, DOL and Quiz, nothing written anywhere).
- A generated test asks Pre-Flight and the repair rule about each kind of question in five sections: the
  same answer, in the same words. After audit ten: a role in capitals, a flat question list and an excluded
  generated question have tests too. Two of three planted faults turn them red. The third changes nothing:
  the shared rule lets an excluded question by on its own.
- With one callable's check removed, its three refusal tests fail. Lint 0, switch ledger 0.

## Not checked

- The Audit screen was not driven in a browser. Its code shows the server's message as it comes.
