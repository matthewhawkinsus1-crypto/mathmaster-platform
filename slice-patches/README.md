# Question screen polish: seven patches, audited

**Audit three: TAKE for all seven, each once the owner says yes to how it looks.** `COMBINED-SEVEN` is the one to land.

**Every patch here changes what people see today, so each needs the owner's own yes** (box (a) in the switch ledger). Each is cut on main `870b3d78159bfaa05668ed6b359b1c62bd8dcd85` (tree `64b45191617c`) and stands alone there. Apply with `git am`, or `git am -3` where another patch here is already in.

| Patch | What a person sees change | Who sees it |
| --- | --- | --- |
| `QUESTION-GRAPH-SEEN-WHOLE` | On a Chromebook with its bars showing, a question's graph can be seen whole; before, at most 71% to 85% of it. | Students, laptop |
| `NO-EMPTY-FORMULA-BOX` | A question to solve with no formula of its own no longer shows an empty pale square. | Students, every width |
| `COMPLEX-PLANE-NOTATION` | Complex Plane reads "Multiply by i" and "3 + i", with axes Re and Im; before, "Multiply by i^1", "3 + 1i", x and y. | Students, every width |
| `FUNCTION-OPERATIONS-BOXES` | The answer boxes show their whole sample, "In terms of x", and four cards sit two by two; before, "Enter an express". | Students, every width. **On an 820 px tablet the four cards go from two by two to one column** |
| `SEQUENCE-COMPARISON-IN-VIEW` | In Compare the Sequences, Submit stays beside the graph while the student plots. | Students, windows 1000 px wide or more |
| `MODELING-LAB-SUBMIT-IN-WORK-VIEW` | Work View's side list has the Modeling Lab's Submit. | Students, every width |
| `MODELING-LAB-NO-TEKS-LINE` | A student's Modeling Lab no longer says "No TEKS alignment". A teacher's preview still does. | Students, every width |

| Patch | sha256 | Tree it gives on `870b3d781` |
| --- | --- | --- |
| `QUESTION-GRAPH-SEEN-WHOLE` | `513a362ce19e84194d8727ee178da6539477912b9c16e6ddfdb0a5bc756dbc47` | `0e7ceb541b17ac53713bb3d1ea6ba75cb2348797` |
| `NO-EMPTY-FORMULA-BOX` | `75d9b64776e815689d51ec6ee00b912887e5ee20d26b8464ed8c94f67b0b7b5d` | `3d08f6bafdfd17c8a6493d5edd1c5592706c67eb` |
| `COMPLEX-PLANE-NOTATION` | `016993dfe0917d1cb21fc3ae0ea252b0043c4c9804f8bf5bcd73f0a90982b4d4` | `5ba0aeede0c76e9034009299cbeca7641091245d` |
| `FUNCTION-OPERATIONS-BOXES` | `7276988ab5af49953189e3030ceb18f8e6baa578af058cbc9f68d06c202427ad` | `6d2ba153fb7d09c1d825cc01070097c60832c1f3` |
| `SEQUENCE-COMPARISON-IN-VIEW` | `94915780c15e70bed0d92ed0d3d9c91af7a68b91bb0f10b53af5321cb3de4221` | `1d23d09932046416f9360d1b6f487b09abd4bc2f` |
| `MODELING-LAB-SUBMIT-IN-WORK-VIEW` | `4542473dfec0835587181011a61c8c5ef2ab2346af5d0ab207ed2a1e9c801c7d` | `49aa023f736253da825fd7034848a1b51d13bc76` |
| `MODELING-LAB-NO-TEKS-LINE` | `1489c5f26dbb0ef75f910a08f5f3154859fb762a86dd34f903ffde40f2139019` | `367707e7838a36694b0293be401f4abf55908e1c` |
| `COMBINED-SEVEN` | `77bd7081931bb051f584b3feb3d6fc419cd74e9e454d875c07677b6f915e695f` | `414a60f53a6cb2812a3267ee3fe9d191de834852` |

`COMBINED-SEVEN` is all seven. The two Modeling Lab patches add to the same ledger record, so together they conflict there; the combined patch keeps both entries.

**First load: 0 bytes for each of the seven**, by content with file names held still, for sign-in, student home and teacher home. No file's content changed.

**No server function, rule, index or stored value changes.** No deploy of functions is needed.

## The checks

| Check, on the seven together | Result |
| --- | --- |
| Full platform suite, on the final tree `414a60f53a6c` | 22,109 run: **22,107 pass, 0 fail, 2 skipped**, exit 0. No browser ran beside it; a few single test files did |
| Switch ledger, for each patch and for the seven | Exit 0 |
| Lint; build; first-load budget | Clean; built; within the baseline |
| `assignmentChromeJourneys.mjs`, all but `lobbyInvite` | Pass. `lobbyInvite` needs a second server and was not run |
| `staarModeJourneys.mjs` | Pass |
| `workViewOpenerCover.mjs` | Pass at 1366 by 768. At phone sizes only its first six readings finished, and they pass |
| `toolOpenAudit.mjs`: laptop, phone, phone sideways | The same findings as main: Matrix Lab on a laptop, Radical Workshop on a phone |

**An earlier run had one failure, now fixed.** `workViewOpenerCover.test.mjs` reads the lab's heading row for the words "No TEKS alignment", and `MODELING-LAB-NO-TEKS-LINE` had moved them out of that row. The words are back in the row and the test is untouched. The count above is from the full run after that fix.

Each browser check is a case in `tests/browser/teacherWorkflow/assignmentChromeJourneys.mjs`, which CI already runs. It opens the real app on a made-up school, signed in as a made-up student, with one question in Classwork, at 1366 by 768 and at an inner height of 633.

| Patch | Case | On main | With the patch |
| --- | --- | --- | --- |
| `QUESTION-GRAPH-SEEN-WHOLE` | `graphFits` | 4 of 9 fail | 9 pass |
| `NO-EMPTY-FORMULA-BOX` | `noEmptyFormula` | 2 of 6 fail | 6 pass |
| `COMPLEX-PLANE-NOTATION` | `complexWords` | 18 of 18 fail | 18 pass |
| `FUNCTION-OPERATIONS-BOXES` | `operationBoxes` | 6 of 8 fail | 8 pass |
| `SEQUENCE-COMPARISON-IN-VIEW` | `comparisonInView` | 4 of 7 fail | 7 pass |
| `MODELING-LAB-SUBMIT-IN-WORK-VIEW` | `labSubmitRail` | 5 of 5 fail | 5 pass |
| `MODELING-LAB-NO-TEKS-LINE` | `labTeksLine` | 2 of 4 fail | 4 pass |

## Eleven more, for audit, and one patch with all nineteen

Every one is cut on main `761c10b81bf7` (tree `b31ee12713ad`) and also applies to main `e9327740ce0d`. Every one changes what a student sees and **waits for the owner's own yes**.

`COMBINED-NINETEEN` is `COMBINED-SEVEN`, `COMPLEX-PLANE-POWERS-NOTATION` and these eleven. **It is the one to land:** taken one after another, the eleven collide in one test driver, `assignmentChromeJourneys.mjs`, where each adds its case in the same place. It holds one more moved expectation: `comparisonInView` asked for a Submit that now steps aside in Work View, so it asks for the comparison itself.

| Patch | Walk row | What a student sees | sha256 | Tree it gives |
| --- | --- | --- | --- | --- |
| `ANSWER-BOX-EMPTY-UNDER-EXAMPLE` | 13 | The answer box is empty where the line above gives the example. A screen reader still hears the example. | `405cbffd3c910a53cc544ad94fc62aaee77c41afc0fdcdbf64ce0a32c2a04367` | `2ac3896b71d6284f0f9ed30e96483d0ec9c3e88e` |
| `CORRECT-KEEPS-THE-WORK` | added by the walk | After a correct answer the page stops at the tool's own "Correct", so the finished graph stays on the screen. | `2b894445c360995da3b9f2987225ef15d9e6a93bf6d8b08b85abc764040dca19` | `5cd4db84088c5c3eaa7f3a0b6b83192cc46ce0de` |
| `STAAR-TASK-CARD-PINNED` | 285 | In STAAR view the task card is pinned right under the question's header, not 45 pixels below it. | `3cbf633177884601fda89a5db8b765a6bae25801fe0284e4f1894d9b416c5b40` | `b900437a3d4c629158a6a53c0dede9eeaed7600f` |
| `MAPPING-CIRCLES-IN-THE-OVAL` | 295 | The mapping diagram's circles sit in the middle of the oval. | `c30bea02705f88a6765dd4f8a3f760f666afdfc90619569862cdfa8b440cfdd6` | `2af78704d05d0e362a77e317ae32899ff2f4c14e` |
| `REGRESSION-TABLE-DRAWN` | 148 | The linear regression table has the page's own boxes and button. | `5a57a842ab4ba941ede2d454d3e808daff4f60b4a83833da54eeb51da3204491` | `0db64225eba06cd47d82c76e5f1136e4fc6e4116` |
| `CALCULATOR-POINT-HINT` | 326 | The calculator says "Tap a point", not "Tap a gray point". | `89da455a3fc46cd51a1770b4542067db5a426b47f2d70bcc1f207f1a79775e5e` | `30bcdbc2ad84904fac222ef21ded6a49b37b21e8` |
| `POINT-CARD-SAYS-X-ONCE` | 88 | A point card says its x once. | `2ae343eab43771a9e582494ff9e6031dec701307af0b7de12de40534a8dd6fe0` | `7a4bc539004950b722911dc05a0d44a608f59ba6` |
| `LOADING-THE-TOOL` | 356 | A tool that is loading says "Loading the tool…". | `62c422071892b8bd26f53a935e0034ad7e999ff4eef43d7356c95ef2ee178916` | `e9b3bd2d7121f35c444d267346cd79e600790d67` |
| `BUILDER-OPENS-EMPTY` | 85 | The function builder opens on an empty plane, not a flat line called a quadratic. | `30189eced45a5b23b3fa4fa9602d338bba022594a319c3d1b397105f0d327930` | `0644493c2c54f066f870af74e85ac4fad451a564` |
| `ONE-SUBMIT-IN-WORK-VIEW` | 346 | Work View has one Submit, in the side list, and it always says what it costs. | `628354d941780f9150cf6df2e6e346c734405fa091ab0aceffad6b1c4a729ee4` | `efa72e633d6842bd3add07b7c73f05f79d549e42` |
| `MATH-SAMPLE-PALE-IN-DARK` | 229 | In dark mode the sample in an empty math box is paler than an answer. | `446db9f2680124c069f5fce4ebe17251e39095c7f23d49bc9b72e795163280e9` | `5637ebf068ffbe6176e8ed3f9648ce691ee28035` |
| **`COMBINED-NINETEEN`** | | All of the above | `4311128d4018d52c0e985e2657ee4535b63abbde4fc455b48e6989b81eb42324` | `ed5a46eba5772adc4d003972cb5cd818331a547d` |

**Audit two, 23 December: ten TAKE, `ONE-SUBMIT-IN-WORK-VIEW` TAKE WITH ONE CHANGE.** These are the re-cuts. Four hashes are new: that one, `STAAR-TASK-CARD-PINNED`, `POINT-CARD-SAYS-X-ONCE` and `COMBINED-NINETEEN`. What changed:

- **`ONE-SUBMIT-IN-WORK-VIEW`:** Transformations Lab still showed two Submits in its match and identify modes. Both are marked now, and the browser case covers both modes.
- **`STAAR-TASK-CARD-PINNED`:** a comment only. The header is 60px tall at 200% text, not 54.
- **`POINT-CARD-SAYS-X-ONCE`:** a test now holds that "x = 20" does not count as "x = 2". Writing it found a slip: a card that ends "x = 2." had ": x = 2" added after the full stop. Mended.

**Cut a third time, 23 December, 10:10 UTC. NOT FOR AUDIT until this line has its results.** Two things CI runs and this lane had not:

- **`tests/tools`:** two tests there were red with `ONE-SUBMIT-IN-WORK-VIEW`. Its marks now come after the handler on two buttons, as audit two wrote, and all 2,029 pass.
- **CI's browser job `unansweredChoiceGates`:** red with `BUILDER-OPENS-EMPTY`. Where the graph type must be chosen, its new line hid "Choose a graph type to draw your relation." Both lines show now.

**One CI check is still red, and waits for the lead's ruling:** `figureDescriptions`, on a phone, measures the example inside an answer box that `ANSWER-BOX-EMPTY-UNDER-EXAMPLE` empties on purpose.

**The tables below ran on earlier cuts, unless they say otherwise.**

### What ran on the combined tree

| Check | Result |
| --- | --- |
| Full platform suite, alone | 22,162 run: 22,160 pass, 0 fail, 2 skipped. An earlier full run found two faults in tests, rows 88 and 295; both are mended |
| The 27 browser cases of `assignmentChromeJourneys` | 0 fail, in two runs: 25 cases with 162 checks, then `oneSubmitInWorkView` and `sampleIsPaleInDark` with 109. The first run stopped there because my combined driver lacked an import. That was mended. `mappingCircles` and `pointCardSaysXOnce` ran again on the final tree: 4 pass. No product file changed after the first run |
| `staarModeJourneys` | 279 pass |
| `submitAndFinishJourneys` | 51 pass |
| `toolAttemptOutcome`, `toolOutcomeReach` | 109 pass, 84 pass |
| `everyQuestionRenders`, `draftPersistence`, `warmupReopenDraft` | Exit 0 |
| First load by content, file names held still: this patch, and each of the eleven alone | 0 bytes on sign-in, student Home and teacher Home; no file's content changed |
| `npm run check:first-load` | Within baseline, exit 0 |
| Switch ledger, on every tree; lint | Exit 0; exit 0 |
| Server functions, rules, stored values | None change |

Every page was opened in a closed network with every outside request blocked and logged. None was attempted. The full suite was not run on each of the eleven alone.

**Checked again on main `2e9ff54b9927`:** the combined patch and each of the eleven apply alone with plain `git am`, the switch ledger exits 0, and each one's own browser case passes. `COMBINED-NINETEEN` gives tree `95535bff329e42d67cf9fe5fa3d5ef21d1fed96e` there: all 27 cases, 271 checks, 0 failed. The full suite and the first-load count were not repeated on that main.

### Each patch's own check

Each ran with its patch and on main, at 1366 by 768 and, where height matters, 633. The case is in `assignmentChromeJourneys.mjs`.

| Patch | Result |
| --- | --- |
| `ANSWER-BOX-EMPTY-UNDER-EXAMPLE` | `emptyAnswerBox`: 9 pass; on main 5 fail. Forced colours 16, accessibility 8, names 118, student screens 16: all pass |
| `CORRECT-KEEPS-THE-WORK` | `correctKeepsWork`: 5 pass; on main 4 fail |
| `STAAR-TASK-CARD-PINNED` | `staarTaskPinned`: 8 pass; on main 4 fail |
| `MAPPING-CIRCLES-IN-THE-OVAL` | `mappingCircles`: 2 pass; on main 2 fail |
| `REGRESSION-TABLE-DRAWN` | `regressionBoxes`: 3 pass; on main 1 fails |
| `CALCULATOR-POINT-HINT` | `calculatorPointHint`: 1 passes; on main 1 fails |
| `POINT-CARD-SAYS-X-ONCE` | `pointCardSaysXOnce`: 2 pass; on main 1 fails |
| `LOADING-THE-TOOL` | `toolLoadingWords`: 2 pass; on main 1 fails |
| `BUILDER-OPENS-EMPTY` | `builderOpensEmpty`: 4 pass; on main 2 fail |
| `ONE-SUBMIT-IN-WORK-VIEW` | `oneSubmitInWorkView`: 107 pass on 30 tool setups; on main 58 fail |
| `MATH-SAMPLE-PALE-IN-DARK` | `sampleIsPaleInDark`: 2 pass; on main 1 fails |

### For the auditor

- **Row 13** opens a different question in the accessibility scene `math-box-placeholder`, because this patch empties the box it used. The integrator owns that certification. The note `empty-answer-box.md` lists the math boxes that still show a sample.
- **Row 13 and row 295** merge with the even-shuffle patch, `EVEN-CHOICE-SHUFFLE-1.HELD`, in either order, with the same tree both ways: `45df1517641b` and `8a31212ef407`.
- **Row 285** holds the same lines, word for word, as `STAAR-QUESTION-MENU`. The two merge except for the ledger's JSON record: keep both.
- **Row 346** changes `EnlargeableFigure.jsx`. On six kinds of tool the side list said "Check graph" or "Check this model" on a press that uses a try. Its first cut hid the one button that said so; its own check caught that before delivery.
- **Row 88** moved the expected line in `statedTaskX.test.mjs`, with its reason beside it: a card still states its x whenever the plane holds the point to it.
- **Row 336 is dropped:** `ONLY-THE-CHOSEN-OPTION` on another lane does the same.

### Before (left) and after (right)

**ANSWER-BOX-EMPTY-UNDER-EXAMPLE**

![The answer box is empty where the line above gives the example. A screen reader still hears the example.](pictures/answer-box-empty-under-example.jpg)

**CORRECT-KEEPS-THE-WORK**

![After a correct answer the page stops at the tool's own "Correct", so the finished graph stays on the screen.](pictures/correct-keeps-the-work.jpg)

**STAAR-TASK-CARD-PINNED**

![In STAAR view the task card is pinned right under the question's header, not 45 pixels below it.](pictures/staar-task-card-pinned.jpg)

**MAPPING-CIRCLES-IN-THE-OVAL**

![The mapping diagram's circles sit in the middle of the oval.](pictures/mapping-circles-in-the-oval.jpg)

**REGRESSION-TABLE-DRAWN**

![The linear regression table has the page's own boxes and button.](pictures/regression-table-drawn.jpg)

**CALCULATOR-POINT-HINT**

![The calculator says "Tap a point", not "Tap a gray point".](pictures/calculator-point-hint.jpg)

**POINT-CARD-SAYS-X-ONCE**

![A point card says its x once.](pictures/point-card-says-x-once.jpg)

**LOADING-THE-TOOL**

![A tool that is loading says "Loading the tool…".](pictures/loading-the-tool.jpg)

**BUILDER-OPENS-EMPTY**

![The function builder opens on an empty plane, not a flat line called a quadratic.](pictures/builder-opens-empty.jpg)

**ONE-SUBMIT-IN-WORK-VIEW**

![Work View has one Submit, in the side list, and it always says what it costs.](pictures/one-submit-in-work-view.jpg)

**MATH-SAMPLE-PALE-IN-DARK**

![In dark mode the sample in an empty math box is paler than an answer.](pictures/math-sample-pale-in-dark.jpg)

## Two held patches: STAAR view's colour choices

**Held, each for the owner's own yes. Not for audit yet:** the full suite and the first-load count are still to run. Base: main `2e9ff54b9927`. The second goes on top of the first; the first can land by itself.

| Patch | What a student sees | sha256 | Tree |
| --- | --- | --- | --- |
| `STAAR-ANSWER-BOX-COLOURS` | What they type in an answer box takes their colour choice. On main it is 1.01 to 1.61 to 1 in the three dark choices, where words need 4.5 | `36798527307846ffb1cd18ccc1e6a8093a0a7fec22effc328bf34a3e50bbd825` | `0b63f5a468fd53cf66df92957cb7a7ee4add7ac0` |
| `STAAR-EVERY-WORD-COLOURS` | Every other word on the screen does too, and the Settings, Notepad, references and Work View windows | `952a7c1d2b68895b50b3dadf9935fac47bb266d74dc8ef21cd1734a5df331700` | `589535aca93e38b35413a56b5704a8488ea1ce63` |

**For the owner: in a colour choice, right and wrong are no longer green and red.** They are told by words and marks. Wrong on the left, right on the right:

![Check this with a cross; Correct with a tick](pictures/staar-colours-wrong-and-right.jpg)

| Check, at 1366 by 768, in a light and a dark browser | With the patch | On main |
| --- | --- | --- |
| `staarBoxColours`: the typed answer, its sample and the cursor, while answering, marked wrong and marked right | 62 pass | 6 fail |
| `staarEveryWord`: every word in all nine choices, in those three states, in four windows and with an answer picked; the focus ring; right and wrong in words | 186 pass | 100 of an earlier 150 fail |
| The standard colours, before and after, ten pictures compared | Not one pixel differs | |
| Each unit test, with its rule taken out | A test fails each time | |

**What is switched on** (a picked answer, a pressed button) has a thick edge inside its own, because its pale fill is now the ground's colour.

**CI must confirm the formulas.** The browser here is newer than CI's and is known to recolour some formulas by itself. The check reads the ink of each digit drawn, but a pass here is not proof for formulas.

**Not looked at:** the two calculators once opened, the scratchpad, and questions that draw a graph.

The first patch, before and after, with 25 typed, then marked wrong:

![The typed answer can be read](pictures/staar-answer-box-colours.jpg)

The second, before and after a wrong answer:

![Every word can be read](pictures/staar-every-word-colours.jpg)

The standard colours, before and after:

![No difference](pictures/staar-standard-colours-unchanged.jpg)

## Earlier deliveries on main `870b3d781`

| Patch | Base | sha256 | Tree it gives |
| --- | --- | --- | --- |
| `MODELING-LAB-TEACHER-LINE-CHECK` (a test only) | `COMBINED-SEVEN`'s tree, `414a60f53a6c` | `c1906d45a819c504185a068a03794bd67a1ce31f0b818ac145cc5dbac0de1b5b` | `b5bb5ed5949062280f975fde56e84d056c34092f` |

### `MODELING-LAB-TEACHER-LINE-CHECK`

The check audit three asked for. It draws the Modeling Lab as a teacher's preview and as a student sees it, in the browser: the teacher's says "No TEKS alignment", the student's does not. With the teacher's line taken out of the product, it fails. It mounts the lab itself, not the whole review window a teacher opens. No product file changes. The full suite was not run on it. The five platform test files that read the browser drivers were: 66 pass. Lint is clean and the switch ledger exits 0.

### `COMPLEX-PLANE-POWERS-NOTATION`

**A follow-on, to land after `COMBINED-SEVEN`. Waits for the owner's yes, with `COMPLEX-PLANE-NOTATION`.** The Powers panel of Complex Plane says "Compute z²"; before, "Compute z^2". The point for the answer, which only a teacher sees, in the Math Tools Lab, is labelled the same way. Marking and saved answers do not change.

| | |
| --- | --- |
| Base | `COMBINED-SEVEN`'s tree, `414a60f53a6cb2812a3267ee3fe9d191de834852` |
| sha256 | `b3d016ffc4988b2c1aebc71e64e7a154cb5c7c322527f1ded857489eed55465f` |
| Tree | `9965d21271374863066c195ec3684ab9c83c32db` |
| Full platform suite, on its own tree | 22,109 run: 22,107 pass, 0 fail, 2 skipped, exit 0. A few small test files and one browser run ran beside it |
| Browser case `complexWords` | 24 pass; without the change 6 fail |
| First load, by content | 0 bytes; no file's content changed |
| Server functions, rules, stored values | None change |
| Switch ledger, against `COMBINED-SEVEN`; lint | Exit 0; clean |

**For whoever merges it: the switch ledger.** After `COMBINED-SEVEN` is on main the check passes. If the two go in one pull request it fails against main, with 6 records gone and 3 without a box, because this patch rewrites lines that `COMBINED-SEVEN` adds. Then write the records again with `--write-pending --prune` and box them.

![Before, Compute z^2; after, Compute z²](pictures/complex-plane-powers-notation.jpg)

### `STUDENT-PAGES-FILL-THE-WINDOW` (polish walk row 33, student half)

**For audit. Waits for the owner's yes.** In windows wider than 1126px a student's pages are as wide as the window, with no blank strip down either side. What is on them keeps its own reading width. Phones and tablets do not change.

It goes on top of the teacher view lane's `POLISH-33-PAGE-WIDTH`. **Land that one first.** If that one is cut again, this one must be too.

| | |
| --- | --- |
| Base | main `2e9ff54b9927` with `POLISH-33-PAGE-WIDTH` (sha256 `7611b7ad67c492333fc3037000c9a9ee1cbd106a2691101dac05022fd47409a5`), tree `7548b7816997d0f5da4b2c604c05ddc024eda62e` |
| sha256 | `b259d26e7eb0d02d4ff01f7d8443a6cd8ef791a1ec28c6e449e1c13e0434a365` |
| Tree | `ee097a6f5bedc820eb18c66f7af8f1a9dbbb2df3` |
| Full platform suite, alone, on its own tree | 22,168 run: 22,166 pass, 0 fail, 2 skipped |
| `pageFillsWindow`: the page at three sizes, and its side lines at eight widths | 12 pass; on main 7 fail |
| `testColumnHeld`: a practice test's question keeps its column, and the calculator moves it as far as on main | 4 pass. On main 2 fail, on the page's width; without this patch's rule for the Test all 4 fail |
| Those two and nine more `assignmentChromeJourneys` cases | 79 pass |
| `accessibilityTeacherLandmarks` | 150 pass |
| Live Challenge, Recovery and STAAR journeys | Clean on the cut before this one; not run again |
| **First load by content, this half alone** | **Sign-in 0; student Home -27; teacher Home -27** (compressed) |
| First load by content, both halves against main | Sign-in -67, student Home -661, teacher Home -667 |
| `npm run check:first-load`; switch ledger; lint | Within baseline; exit 0; exit 0 |
| Server functions, rules, stored values | None change |

**What the audit of the first cut asked for, and what was done:**

- **Phones moved by 2px.** The rule now applies from 1127px up.
- **In a practice Test at 1920 the calculator pushed the question 240px sideways.** The question keeps the column it has on main, so it moves 41px, as there. A teacher's own Test sits in a frame of 880px and was never reached.
- **No test held the side lines.** One does now.
- **Two comments were out of date.** Corrected.

The two rules for a wide tool moved, word for word, from `App.css` to `WorkViewShell.css`, which loads with a question. That is where the 27 bytes come from.

**With `COMBINED-NINETEEN`:** the product code merges in either order. One ledger record (keep both) and helper lines in one test driver need joining by hand.

![Before, a strip down each side; after, none](pictures/student-pages-fill-the-window.jpg)

A practice Test at 1920 with the calculator open, on main (left) and with the patch (right):

![The question is in the same place](pictures/student-pages-practice-test.jpg)

## Raised by the audit, not fixed in these patches

| Patch | What |
| --- | --- |
| `FUNCTION-OPERATIONS-BOXES` | On an 820 px tablet the four cards stack in one column; today they sit two by two there. I had said only the laptop changes, which was wrong. The page gets longer, and the sample words are whole |
| `FUNCTION-OPERATIONS-BOXES` | The words in the box change, from "Enter an expression in x" to "In terms of x". Part of the owner's question |
| `COMPLEX-PLANE-NOTATION` | The Powers panel still writes z^2. `COMPLEX-PLANE-POWERS-NOTATION` changes it |
| `MODELING-LAB-NO-TEKS-LINE` | No check that a teacher's preview still shows the line on the screen. `MODELING-LAB-TEACHER-LINE-CHECK` adds one |

## For the auditor

### The graph (`GraphDisplay.jsx`)

- **Why the inline style was there:** it came with the first import, on 2026-08-08. The app's own height limit came on 2026-09-05 (`d1acd6f95`). The inline style was not aimed at that limit; it switched it off by accident. The phone styles have a comment about the same slip in another rule.
- **Why the fourth graph only reached 82%:** the app's limit leaves a flat 240px. Interpret a Point has a second line in its task card, so the pinned bars take more. The patch uses the measured bars instead, and that graph is now whole too.
- **Why not simply remove the style:** on a phone held sideways the graph would have gone from 403px tall to 150px, too small to read. The patch changes laptops only, and the check holds the phone's size.
- **At 768** three of the four graphs are unchanged; Interpret a Point is 447px, from 454px.

| Where a graph is drawn | Measured before and after, at 768 and 633 |
| --- | --- |
| A lesson | Changed at 633 only |
| Work View, and an enlarged graph | Same |
| Phone upright, phone sideways, tablet | Same |
| My Math Path question and recap | Same |
| Secure Test question | Same |
| STAAR mode | At 633, 454px to 373px: 74% of it could be seen, now 79%. Not whole, because STAAR mode pins more. At 768 the same |
| A question with no lesson around it, as Live Challenge draws one | At 633, 454px to 392px; whole before and after. At 768 the same |
| The teacher's inspector, a real Live Challenge round | Not opened |

### The Modeling Lab's Submit

I withdraw part of my finding. Submit comes straight after the last box the student fills in, so being below the window when the lab opens is ordinary. The real gap was Work View, and that is what the patch fixes. Moving Submit into the page's bottom bar would be a change in `QuestionEngine.jsx`, which is held.

### Complex Plane: the owner's to choose

| Was | Now |
| --- | --- |
| Multiply by i^1, i^2, i^3 | Multiply by i, i², i³ |
| 3 + 1i, 2 − 1i | 3 + i, 2 − i |
| axes x and y | axes Re and Im |

The other choice for the axes is the full words, Real and Imaginary. They need more room than the plane leaves beside its edge.

Still as before: what a screen reader says about the points on this plane still calls them x and y. Those words are in the shared plane, `CoordinatePlane.jsx`, which is not mine.

## The pictures, before (left) and after (right)

**QUESTION-GRAPH-SEEN-WHOLE**

![Graphing Lines at an inner height of 633: the whole graph is on the screen](pictures/question-graph-seen-whole.jpg)

**QUESTION-GRAPH-SEEN-WHOLE, a two-line task**

![Interpret a Point at 633: the whole graph is on the screen](pictures/question-graph-seen-whole-two-line-task.jpg)

**NO-EMPTY-FORMULA-BOX**

![The empty square is gone](pictures/no-empty-formula-box.jpg)

**COMPLEX-PLANE-NOTATION**

![Multiply by i, 3 + i, axes Re and Im](pictures/complex-plane-notation.jpg)

**FUNCTION-OPERATIONS-BOXES**

![Whole sample words, four cards two by two](pictures/function-operations-boxes.jpg)

**SEQUENCE-COMPARISON-IN-VIEW**

![At the foot of the plotting, the comparison and Submit are beside the graph](pictures/sequence-comparison-in-view.jpg)

**MODELING-LAB-SUBMIT-IN-WORK-VIEW**

![Work View has Submit Modeling Lab in its side list](pictures/modeling-lab-submit-in-work-view.jpg)

**MODELING-LAB-NO-TEKS-LINE**

![No TEKS alignment is gone](pictures/modeling-lab-no-teks-line.jpg)
