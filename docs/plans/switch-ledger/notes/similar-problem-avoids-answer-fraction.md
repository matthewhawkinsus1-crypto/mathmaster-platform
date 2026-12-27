# Worked siblings: the box of SIMILAR-PROBLEM-AVOIDS-ANSWER-FRACTION

**Waits for the owner's yes, by number.** The decisions page has none for this patch. The lanes lead asked for the build; that approves nothing.

One browser file changes, `src/platform/supports/families/dataAndModels.js`, box **(d), a fix**. No grading, bank, hint text or server code changes.

**What was wrong, and what was not.** The worked example beside a question must not state that question's answer. `tests/platform/supportFamily_dataAndModels.test.mjs` checks it with `hintRevealsAnswer`, which reads 4.9 also as 49/10 and searches for it as plain text. On main it can find 49/10 **inside a longer number**: b = 23**49/10**7. **That is a match inside another number, not an answer a student can read.** So this does not close a leak. It removes a false alarm that comes and goes with the example picked, and that turns the test red when a bank setting moves the pick.

**What changes.** The family's guard now also knows the simplest fraction of each decimal answer, so the search moves on to another example.

**Measured on the existing test's own items** (2,609 items, 20 seeds each, 52,180 examples):

| | Main | With the fix |
| --- | --- | --- |
| Examples that match | 16 (6 in the bank's regression families, 10 in authored line fits) | 0 |
| Items' examples withheld | 720 | 720 |

Exactly 16 examples differ, on the items that matched. No hint and no back-up step changes. The existing test tries one seed for each item, and on main none of the 16 is on that seed, so it passes.

**Test.** `tests/platform/similarProblemAvoidsAnswerFraction.test.mjs`: 1,800 examples (six regression families, draws 0 to 59 seeded `similar-fraction|<family>|<draw>`, example seeds 1 to 5), and 540 more with the points raised by 0.3, 1.5 and 2.9 for the intercept and the prediction. On main both parts are red (9 and 6 matches). The existing test is not touched.
