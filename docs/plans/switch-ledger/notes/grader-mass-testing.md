# Grader mass testing: the mends

Box (b) for every hunk: behind a switch that is off.

The grader mass test (`docs/audits/2027-01-02-grader-mass-test.md`) found right answers marked wrong by cause. Each mend is in the shared reader every grader uses, behind a switch that ships off. Off, nothing a student is told changes; on, answers marked wrong today are marked right, so turning one on is the owner's yes, for the browser and the server in the same release.

- `functions/shared/typedEntryGuard.mjs`: `READ_HYPHENS_AS_MINUS`, `DROP_UNSEEN_CHARACTERS`, `READ_SLASH_LOOK_ALIKES` (GM-1, GM-2, GM-3). This file is in the first load; with the switches off the added code is one early return.
- `functions/shared/answerEquivalence.mjs`: `INTERVAL_SIGN_MAY_STAND_APART` (GM-4).
- `functions/shared/pathToolContracts.mjs`: `PATH_SYSTEM_READS_PAST_A_FULL_STOP` (GM-7).

Held by `tests/platform/graderMendCharacters.test.mjs`, `tests/platform/graderMendIntervalSign.test.mjs` and `tests/platform/graderMendPathSystemFullStop.test.mjs`: off, today's verdicts are pinned; on (in a process of its own, `tests/platform/helpers/graderMendSwitches.mjs`), the answer is right in every grader and a wrong answer is still wrong. Each fails on the code before it.
