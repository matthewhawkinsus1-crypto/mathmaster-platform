# LATE-ANSWERS-ON-RESULTS: a student reads that a late answer waits, and is asked before the solutions

The owner accepted the five sentences (Q471) and choice A, ask first (Q472), on 24 December 2026.
It rides in the same release as pull request #991, after #990, #991 and #992. [The trees behind it](after-992/README.md).

- Patch: `LATE-ANSWERS-ON-RESULTS.patch`, sha256 `770f174d30e3182451887c3035113ed69644135b46d20676d2e890ec4b1e1828`
- Base tree `e4e4a26f5046` (main with #990, #991 and #992), tree after `465e2491bbad`.
- Three checks were added after the first cut (`11ef2f871f7b`); no line of the program changed.
- It joins the patches that wait behind it (to the end of polish set A, and the four empty-answer patches) with no conflict.

## What a student sees

While late answers wait for the teacher:

| Where | Words |
| --- | --- |
| Results page, nothing recorded | "Waiting for your teacher", in place of "No recorded grade" and "Closed — not counted" |
| Results page | "3 of your answers arrived after this assignment closed. Your teacher will decide if they count. Your grade can still change if your teacher counts them." |
| Grades, the assignment's row | the first two sentences of that, and "Waiting for your teacher" on its label when nothing is recorded |
| Review, a question with nothing recorded | "Your answer arrived after this assignment closed. Your teacher will decide if it counts." |
| Review, before the solutions | "Look at the solutions now?", the sentence the owner accepted, "See the solutions" and "Not now" |

After "Do not count": "Your answer arrived after this assignment closed. Your teacher did not count it."

Both student views are covered. While nothing waits, every page reads as before.

## Choices made while building

- One answer: "1 of your answers arrived after this assignment closed. Your teacher will decide if it counts. Your grade can still change if your teacher counts it."
- "Your grade can still change…" stands beside the sentence it refers to, in the grade box. "so the grade above can no longer change" is gone from the paragraph below.
- "Waiting for your teacher" also replaces a label that would say the opposite: "Closed — not counted", "Missing" at the top of the new view's page, and "Not answered" at the question.
- "Not now" leaves one button, "See the solutions", which asks the question again.
- A student with a usable Late Pass gets today's question with two sentences added: "Some of your answers arrived after this assignment closed, and your teacher has not decided yet. Those answers can still count."
- A page opened before the release is refused in words and told to reload: "Some of your answers arrived after this assignment closed, and your teacher has not decided yet. Reload this page to choose if you want to look at the solutions now."

## Limits

- An answer still on its way cannot be warned about. If a student's late answers have all not arrived, the solutions open as today.
- Where a question has a recorded answer and a later try waits, the question shows the recorded one. The page's count includes the try that waits.
- "Practice anyway" on closed work keeps the question it has today, which names only the Late Pass.
- Home and the Assignments lists still say "Closed" or "Missing". [LATE-ANSWERS-ON-LISTS](LATE-ANSWERS-ON-LISTS.md) changes that.

## How it works

- `functions/lib/reviewMyWork.js` reads the student's late receipts on the assignment and decides whether to ask. If it cannot read them, it shows nothing and says to try again.
- The pages listen to the student's own waiting receipts while they are open. The security rules already allow it. No new collection, rule, index or switch.

## Checks

- `tests/platform/lateAnswersOnResults.test.mjs`: 19 tests. Eleven faults planted, each one red.
- `latePassWoven.test.mjs` pinned that the solutions are asked for from one button. It now pins exactly two, one in each question.
- Callable emulator tests 152 pass. The whole rules suite passes (481, and 258 in the older file). The new list query has its row (45) in the district inventory: it needs no district filter.
- Browser: reviewMyWork (with a keyboard check), studentResultUpNext, newStudentViewScreens, gradeCenterMobile and studentGradesRaise pass.
- First load as downloaded: sign-in 4 bytes smaller, student Home 1 smaller, teacher Home 13 smaller.
- Full platform suite on the first cut: 23,062 pass, 0 fail, 2 skipped. On this cut it ran once, on [the last tree](after-992/README.md): 23,269 pass, 0 fail, 2 skipped.
