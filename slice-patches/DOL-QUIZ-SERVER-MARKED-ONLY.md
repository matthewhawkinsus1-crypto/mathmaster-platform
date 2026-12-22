# DOL-QUIZ-SERVER-MARKED-ONLY (the owner's Q235)

Pre-Flight refuses a DOL or Quiz question that MathMaster cannot mark itself, names it, and says what to do.
In every other section it stays the note it was.

| | |
| --- | --- |
| Base | main `32a5b9bb4` |
| Head | `cf972018222c5530f28dc13a11a4a45d1aa9933c` |
| Tree after it | `24c191f35276c78a3b23c15688802609355e0fa8` |
| Patch | `DOL-QUIZ-SERVER-MARKED-ONLY.patch` |
| sha256 | `3f26757b406a87311083073c6b7cf09a4a34e3297590fb1a5b6979edfca734bd` |
| Switch ledger | box (a), Q235 |

**What a teacher reads:**

> Question 8 (DOL Q3) cannot be in a DOL: MathMaster cannot check its answer, so the score would come from
> the student's device. Use another question type, or move this question to Classwork or Practice.

For a question written in the student's browser, the last sentence is:

> Use a Question Family, write one question with its answer, or move this question to Classwork or Practice.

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

- Full platform suite, run once on this patch merged with its two neighbours (combined tree `5290b92e0b01`): 22,117
  tests, 22,115 pass, 2 skipped, 0 failed.
- Its own tests: 17 of 17. Planted faults turned them red. Lint 0, switch ledger 0.
