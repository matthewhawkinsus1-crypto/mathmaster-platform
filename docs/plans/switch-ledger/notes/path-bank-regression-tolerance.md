# Path bank: the boxes of PATH-BANK-REGRESSION-TOLERANCE

Tool settings in the Algebra I bank only: no grader or other product code changes. The hunks under `functions/seeds/` are box **(a)**: they change what is marked right, and mark more strictly. The owner's yes is O10, given in the lanes lead's chat on 25 December 2026; the yes to merge is asked by number. The hunk pair in `src/platform/path/pathReleaseManifest.generated.js` is box **(c)**: the release identity the build writes when the bank changes.

Found by the content-quality review (row M47) and confirmed by the answer-checker lane's own check. `tests/platform/pathRegressionUsesEveryPoint.test.mjs` grades every version of the four families through the server's own functions.

## Why one pinned number in another test moves from 40 to 20

**One existing expectation is edited:** `tests/platform/similarProblemAvoidsAnswerFraction.test.mjs`, in the first test's last assertion, `withheld: 40` becomes `withheld: 20`. It is as strict as before: the same exact count.

`tests/platform/similarProblemAvoidsAnswerFraction.test.mjs` counts the worked examples that are withheld beside a regression question. It pinned 40 of 1,800. With this patch the right number is 20.

**The tolerance reaches the examples on purpose.** The guard that picks a worked example (`src/platform/supports/families/dataAndModels.js`, `nearAnAnswer`) refuses one whose answer states any number the question beside it would accept. To know what the question accepts, it reads the question's own tolerances. These four families had none, so it used wide defaults: slope 0.2 or 12%, intercept 0.8, prediction 0.5 or 8%. The settings are narrower now, so fewer numbers count as answers and fewer examples are refused. No code changed.

**The 20 that are shown now** are the five examples beside each of four questions:

| Question (draw) | Its slope, intercept, prediction | Shown again when |
| --- | --- | --- |
| noisy, draws 2, 21 and 22 (the same data) | 3.9, 5.4, 32.7 | the slope or the intercept setting is narrowed, either one |
| error-two-points, draw 40 | 4.8, 11.8, 40.6 | any one of the three is narrowed |

With the old settings no example the guard tried for these four was safe, so there was none to show.

**The 20 still withheld** are four questions of the `clean` family, whose settings this patch does not touch.

**20 is right, by the server's own marking.** I gave the server every number stated in the answer of every example shown beside the four families (1,200 examples), as the slope, the intercept and the prediction of the question beside it. It accepts none. `tests/platform/pathRegressionUsesEveryPoint.test.mjs` now holds that. It is red when the intercept setting is taken away and when the guard ignores the tolerances.

| Families of this patch, 1,200 examples | Withheld | Shown with a number that My Math Path's marking accepts |
| --- | --- | --- |
| Before, old settings and old marking | 20 | 95 |
| After, new settings and new marking | 0 | 0 |

**It closes no gap that a student could meet.** An earlier cut of this note said that it did, and was wrong. The 95 were counted with My Math Path's marking, and My Math Path shows no worked examples. Where examples are shown, in Classwork and Practice, another grader marks: it accepted none of the 1,455 examples tried.

**Other examples change too.** 856 of the 1,200 are a different example than before: the search stops at the first safe one, and an earlier one is safe now.

**What a student sees:** nothing in My Math Path. Its player shows no worked examples of this kind, and the tolerances are not sent to the browser. Lesson files are not touched.
