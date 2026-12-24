# AUDIT-SERVER-MARKED-ONLY

Full Assignment Audit's two commits, `commitFullAssignmentRepair` and `createAssignmentContentVersion`, write
questions without going through Pre-Flight. Each now refuses a DOL or Quiz question MathMaster cannot mark
itself, by Pre-Flight's own rule and in its words, before anything is written.

| | |
| --- | --- |
| Base | The end of the landing order: main with #954, #988, #990, LATE-ANSWER-MOVES, HOME-SAYS-LATE-ANSWERS-WAIT, #955, #960, #962 and polish set A (tree `c8c7f3daa0b0b8f90c34019446260c81ce04a128`) |
| Tree after it | `1561596618f3864364438b4c9d0945d14a939824` |
| Patch | `AUDIT-SERVER-MARKED-ONLY.patch` |
| sha256 | `531187fc7358b516b7225228218219c7abf771c5f6d1489f3fce6bfe93884e3c` |
| Switch ledger | box (a), Q235, clean from its base |
| Against the cut before (`99b1e9ec8a5a`) | Every added and removed line outside the ledger is the same |

- Server files touched: `functions/authoringFunctions.js` and
  `functions/shared/serverGrading/serverMarkedSections.mjs`. No new file under `functions/lib`.
- Only the questions a repair changes are judged. An assignment that already holds such a question can still
  be repaired elsewhere.
- The message starts "Nothing was changed.", then Pre-Flight's sentence for each question.

**Landing:** DOL-QUIZ-SERVER-MARKED-ONLY (#945) is on main, so this one can follow. It needs the two functions
deployed with a release.

## Checks

- On this cut: its own platform files, 4 of 4; the signed-in callables of `serverMarkedRepair.test.mjs`, 10 of 10; lint 0.
- Full platform suite, on this cut but for the order of six rows in one ledger file: 23,254 tests, 23,251 pass, 2 skipped,
  1 failed. The failure was that order (`switchLedger.test.mjs`). The rows are sorted now, and every ledger test passes,
  with this patch's own file, 18 of 18. The suite was not run again after that. The lines below are from the cuts before.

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
