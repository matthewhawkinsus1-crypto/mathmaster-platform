# The eleven on the new base

Base: commit `c7d76ab2144fbb693adca84636d7f500e1953a82`, tree `eb25ffd68496`, branch `claude/lane-after-release-set`. Trial cuts: the last one is made on the end of `claude/track-sleek-look` when the finisher calls.

| Use | File | sha256 | Tree |
|---|---|---|---|
| **The base as it is** | `QUESTION-SCREEN-SET-OF-ELEVEN-AFTER-ANSWER-KEPT.patch` | `c1c93fb411010af6bcc26740a918002f0e12612b983105b2e865aa87df27f4c8` | `4d49fb8c4dabcd0aab0f4c30820389175a6dd1fa` |
| Only if row 47 (`f4f4d0c823c2`) is in first | `QUESTION-SCREEN-SET-OF-ELEVEN-AFTER-ANSWER-KEPT-IF-ROW-47-IS-IN.patch` | `07c55ee4c67bb58685945dbe378cf9bc7265d7e9ca7a711b8ecc3e4e1757d1cd` | `665fe16679604dde9f9d1f85b97bf22ab9a6d316` |

Both apply with `git am`. First load: 138,273 / 663,040 / 789,205 before and after, on both.

## What changes if row 47 lands first

One file: `docs/plans/switch-ledger/src/QuestionEngine.jsx.json`. Both write records there, close together, so the lines around the eleven's record are others. **No line the eleven adds or removes is different.** In `src/QuestionEngine.jsx` the eleven changes one line; row 47 changes other lines of that file, and the two do not meet.

- Row 47 first: use the second file, unchanged.
- The eleven first: row 47's own file needs its ledger record joined in the same way; its code applies.
