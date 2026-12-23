# DOL-QUIZ-SERVER-MARKED-ONLY (the owner's Q235)

Pre-Flight refuses a DOL or Quiz question that MathMaster cannot mark itself, names it, and says what to do.
In every other section it stays the note it was.

| | |
| --- | --- |
| Base | main `32a5b9bb4` |
| Head | `a23c2cc54573ba547ffc53883dbb74144226a249` |
| Tree after it | `a1e58540ddfbf28a75d795fcfdf1dc9b4132e88b` |
| Patch | `DOL-QUIZ-SERVER-MARKED-ONLY.patch` |
| sha256 | `dd587c6469b705c30db1bcd7af8129ff64d21d168de24646ac91de88de59569a` |
| Switch ledger | box (a), Q235 |

**What a teacher reads:**

> Question 8 (DOL Q3) cannot be in a DOL: MathMaster cannot check its answer, so the score would come from
> the student's device. Use another question type, or move this question to Classwork or Practice.

For a question written in the student's browser, the last sentence is:

> Use a Question Family, write one question with its answer, or move this question to Classwork or Practice.

**Recut after audit ten.** It refuses everything MathMaster cannot mark, whatever the reason: a question whose
answer it cannot find (a formula with only `answer`), one with no equation it can read, and a type it does not
know. Let by: a question the teacher left out, and a secure one, which a Test marks itself.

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

- Full platform suite: running on this cut with its neighbours; the result will be added here. The earlier cut
  (combined tree `5290b92e0b01`): 22,117 tests, 22,115 pass, 2 skipped, 0 failed.
- Its own tests: 18 of 18. Planted faults turned them red. Lint 0, switch ledger 0.
