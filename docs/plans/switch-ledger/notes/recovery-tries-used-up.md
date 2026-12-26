# A turned-in Recovery says which questions ran out of tries (cut 1C)

**Landing rule (the lanes lead, 2026-12-23): this must be on main before the release that first carries cut 1, so that no Recovery is ever turned in without this fact.**

- **No decision of the owner names this.** Q196 covers the turn-in. The mark below is this lane's own.
- Cut 1 turns a Recovery's saved answers in when its time ends. A step question whose last try was spent has no saved answer, only a mark that it is closed. The server read that mark and dropped it, so the question was stored exactly like one never opened.
- The stored result of such a question now also carries `triesUsedUp: true`. It still scores 0. No score changes, and nothing on any screen changes.
- Why it matters: a later cut opens a turned-in Recovery again when a teacher gives more time, for its blanks only. Without this fact a finished question would get a second set of tries.
- The mark comes from the student's own browser. It is only ever put on a question with no answer, so it can never raise a score.
- **Files:** `functions/gradingFunctions.js` (`turnInOneSectionRecovery`, two lines) and `functions/shared/sectionRecoveryActions.mjs` (`submitRecoveryAnswers`). **Server functions:** `finalizeStudentResponseCheckpoints`; `advanceSectionRecovery` shares the code, and its result does not change.
- Tests: `tests/platform/sectionRecoveryTriesUsedUp.test.mjs`, and one in `tests/integration/sectionRecoveryTurnIn.test.mjs`.
