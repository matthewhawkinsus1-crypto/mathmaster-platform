# AUDIT-SERVER-MARKED-ONLY

Full Assignment Audit's two commits, `commitFullAssignmentRepair` and `createAssignmentContentVersion`, write
questions without going through Pre-Flight. Each now refuses a DOL or Quiz question MathMaster cannot mark
itself, by Pre-Flight's own rule and in its words, before anything is written.

| | |
| --- | --- |
| Base | main `32a5b9bb4` + DOL-QUIZ-SERVER-MARKED-ONLY (`cf9720182`) |
| Head | `75b989e05bff31a70bbd7f59cdfdfbcac5914499` |
| Tree after it | `fd2cbf4df3423b198a8e960434c93eba007ccecd` |
| Patch | `AUDIT-SERVER-MARKED-ONLY.patch` |
| sha256 | `c72e643ed861ea2f9bdc8088b4e82e18a64eb78334858d5b9e913d1cd1d17b56` |
| Switch ledger | box (a), Q235; measure from `cf9720182` |

- Server files touched: `functions/authoringFunctions.js` and
  `functions/shared/serverGrading/serverMarkedSections.mjs`. No new file under `functions/lib`.
- Only the questions a repair changes are judged. An assignment that already holds such a question can still
  be repaired elsewhere.
- The message starts "Nothing was changed.", then Pre-Flight's sentence for each question.

## Checks

- Full platform suite, run once on this patch merged with its two neighbours (combined tree `5290b92e0b01`): 22,117
  tests, 22,115 pass, 2 skipped, 0 failed.
- Signed-in callable suite on the same combined tree: 114 of 114, 10 of them new
  (`serverMarkedRepair.test.mjs`: both callables, DOL and Quiz, nothing written anywhere).
- A generated test asks Pre-Flight and the repair rule about eight kinds of question in five sections: the
  same answer, in the same words.
- With one callable's check removed, its three refusal tests fail. Lint 0, switch ledger 0.

## Not checked

- The Audit screen was not driven in a browser. Its code shows the server's message as it comes.
