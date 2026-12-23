# DOL-QUIZ-SERVER-MARKED-ONLY (the owner's Q235)

Pre-Flight refuses a DOL or Quiz question that MathMaster cannot mark itself, names it, and says what to do.
In every other section it stays the note it was.

| | |
| --- | --- |
| Base | main `e9327740c` + #929's commit + SERVER-DECIDES-EVERY-MARK (tree `bcaaf6b3f75be1ab08bf24aec5f8c8c6527fab20`) |
| Tree after it | `8126fe67dccb33d369d45717791392a492e0b955` |
| Patch | `DOL-QUIZ-SERVER-MARKED-ONLY.patch` |
| sha256 | `8ac3edcfc71995ff0651d3a94593f67a1304a87b4fe833330507d74012736059` |
| The cut the auditors read | `89825882fde4`; every added and removed line is the same, only the lines around them moved |
| Switch ledger | box (a), Q235 |

**What a teacher reads:**

> Question 8 (DOL Q3) cannot be in a DOL: MathMaster cannot check its answer, so the score would come from
> the student's device. Use another question type, or move this question to Classwork or Practice.

For a question written in the student's browser, the last sentence is:

> Use a Question Family, write one question with its answer, or move this question to Classwork or Practice.

**Recut after audit ten.** It refuses everything MathMaster cannot mark, whatever the reason: a question whose
answer it cannot find (a formula with only `answer`), one with no equation it can read, and a type it does not
know. Let by: a question the teacher left out, and a secure one, which a Test marks itself.

Three older test files had a DOL question with no equation, which this refuses. The question now carries the
equation its prompt states; no check in those files changed.

A picture of both is on `docs/handoffs/lanes/blank-submit.md`.

**What it costs:** a teacher who edits or republishes an older assignment that already holds such a question is
stopped until it is changed. None of the repository's 57 lesson files (1,729 questions, 136 of them in a DOL)
has one. No file has a Quiz section.

The rule and the sentence are in `functions/shared/serverGrading/serverMarkedSections.mjs`, so the server
reads the same ones.

## Publishing routes that do not pass Pre-Flight

| Route | Now |
| --- | --- |
| Full Assignment Audit's two commits | Closed by `AUDIT-SERVER-MARKED-ONLY`, on top of this |
| Repair from Library | Open; what closing it takes is on the lane page |
| Live content upgrade | Open; what closing it takes is on the lane page |

The teacher's own question repair runs Pre-Flight on its screen. Its callable does not check this again.

## Checks

- Full platform suite, once on all of this lane's patches together: 22,166 tests, 22,164 pass, 2 skipped,
  0 failed.
  Audit ten's own run on this patch and its pair: 22,109 tests, 22,107 pass, 2 skipped, 0 failed.
- Its own tests: 18 of 18. Planted faults turned them red. Lint 0, switch ledger 0.
