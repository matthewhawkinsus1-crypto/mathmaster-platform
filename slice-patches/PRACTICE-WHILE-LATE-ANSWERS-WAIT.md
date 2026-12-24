# PRACTICE-WHILE-LATE-ANSWERS-WAIT: the practice copy of closed work asks first

The owner accepted the words (Q494) on 24 December 2026. Not released. It does not hold the release.

- Patch: `PRACTICE-WHILE-LATE-ANSWERS-WAIT.patch`, sha256 `7477af866fc3721e75b727633e8d163497a00bec219c22e2c739f9299a6782b7`
- Base: the firm base with [LATE-ANSWERS-ON-LISTS](LATE-ANSWERS-ON-LISTS.md), tree `6523f5d8a6ef`. Tree after: `e7ccc596b76e`.

## What a student sees

Only while a late answer waits for the teacher, and only until the solutions were opened once:

| The student | Title | Buttons |
| --- | --- | --- |
| Has a Late Pass that can reopen the work | "A Late Pass can reopen this assignment", as today | "Use a Late Pass", "Practice anyway (no credit)" |
| Has none | "Practice now?" | "Practice anyway (no credit)", "Not now" |

The words in both: "Some of your answers arrived after this assignment closed, and your teacher has not decided yet. Those
answers can still count. If you practice here now, you will see answers. Any answer that has not reached MathMaster yet
will not count, and you cannot use a Late Pass on this assignment."

"Practice anyway" has the server record it first, so the words are true. "Not now" records nothing and leaves the one
button, which asks again. While nothing waits, the screen does as before.

## Limits

- An answer still on its way cannot be warned about, as on the results page.
- If the check cannot be made, the practice copy opens as before: a failed request never keeps a student from practice.
  When only the count of late answers fails, the server logs it by its error code.

## How it works

- That screen already asks the server about a Late Pass before it draws a question. The same answer now says how many
  late answers wait. No new call, collection, rule, index or switch.
- That check reads two more records each time it is asked, on every screen that asks it.

## Checks

- Audit seven: take, no conditions.
- Audit seven ran the isolation suite (5 of 5) and the `reviewMyWork` browser check on this cut.
- `lateAnswersOnResults.test.mjs`: six more tests. Nine faults planted, each one red.
- `latePassStore.test.mjs` and `latePassWoven.test.mjs` pinned the old shape of two lines; they pin the new one.
- Callable emulator tests 152 pass, with the check called by a student who holds no pass. The isolation suite passes.
- Browser: `reviewMyWork` with two new scenes, on a laptop and a phone, and by keyboard.
- The nearest platform tests: 1,819 pass. The emulator, isolation and browser checks above ran on the cut before this one, which differs only by
  the logged failure and the patch below it. Switch ledger clean. No full run was made.
