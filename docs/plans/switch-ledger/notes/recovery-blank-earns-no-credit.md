# The closing line does not call a question MathMaster could not show "incorrect" (cut 1D)

**Landing rule asked for: in the same pull request as cut 1. Alone, cut 1 turns `recoveryHoldJourneys.mjs` red in CI (findings S1 and T2).**

- Cut 1's line on the Recovery page ended "A question with no saved answer counts as incorrect." A question MathMaster cannot show has no saved answer either, and it is left out or held, never marked wrong. So for that question the sentence was untrue, and the browser check that guards this refused it.
- It now ends: "When time ends, your saved answers are turned in. A question you leave blank earns no credit."
- No score changes. The browser check is not touched.
- **Box (a): the owner's yes to the words is O78,** 25 December 2026, 16:00 UTC, group 4, in the lanes lead's chat, for this one and cut 1's other words: Q196 covers showing the closing time, and Q205 leaves the wording table to come with pictures.
- Test: `tests/platform/sectionRecoveryTurnIn.test.mjs`.
