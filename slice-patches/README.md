# Question screen polish: seven patches, audited

**25 December 2026: the files here are cut on main `bbd2fce5a9fd`. What each is, its hash and its state are in the newest entry of `docs/handoffs/lanes/polish-fixes-question-screen.md`. Files named below that are not here are on main or were replaced.**

**24 December, main `45f9341d7e24`:** `COMBINED-APPROVED-NINE`, `POINT-CARD-SAYS-X-ONCE` and `STEP-SOLVER-KEEPS-THE-KEYBOARD` are cut again there. `ANSWER-BOX-EMPTY-UNDER-EXAMPLE` (row 13) is gone: main has its visible half (EMPTY-BOX-IS-EMPTY, #954). What main lacks is `EXAMPLE-ABOVE-IS-HEARD`. The rows about it below are history.

**On main `498674247c56` (24 December) the hashes to use are in the table at the top of [the status page](../docs/handoffs/lanes/polish-fixes-question-screen.md).** The file to land is `COMBINED-APPROVED-NINE`, whose platform suite is clean and whose CI jobs are still running. Two go on top of it: `STAAR-ANSWER-BOX-COLOURS-ON-THE-NINE` (row 491), then `FUNCTION-CARDS-IN-THE-LAB` (row 84, a mend for the new teacher view). In one pull request, `APPROVED-THREE-AS-ONE-LEDGER-RECORDS` goes last. `SOLID-TASK-BAND` is dropped, because main does it now. `COMBINED-NINETEEN` no longer applies. Hashes further down for the three STAAR colour patches, `LOADING-THE-TOOL` and `STAAR-TASK-CARD-PINNED` are for earlier mains.

**Browser results and pictures on this page were drawn in Inter, not in CI's font, so those that measure layout are not counted until run again (the status page says which). The exceptions are the tables that say "in CI's fonts", in "Eleven more, for audit" and "Four held patches, for audit".**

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

`ONE-SUBMIT-IN-WORK-VIEW` and `COMBINED-NINETEEN` are cut on main `0d0883f236ff`; the other ten are the same files as before, cut on main `c9734b4b6bbe`. All twelve apply as they are on `0d0883f236ff`, `dc8f618d28a3`, `c31cb695c453`, `6cfea1a5890e` and `716113f5d045`; the trees there are at the end of this section. Every one changes what a student sees and **waits for the owner's own yes**.

`COMBINED-NINETEEN` is `COMBINED-SEVEN`, `COMPLEX-PLANE-POWERS-NOTATION` and these eleven. **It is the one to land:** taken one after another, the eleven collide in one test driver.

| Patch | Walk row | What a student sees | sha256 | Tree it gives |
| --- | --- | --- | --- | --- |
| `ANSWER-BOX-EMPTY-UNDER-EXAMPLE` | 13 | The answer box is empty where the line above gives the example. A screen reader still hears the example. | `fab13362e8423867262aa3175ed82c44495911562aaa6a3a2a77d51bb827b77c` | `51662ade968d8bb9ba578017a7fc2375e8257c37` |
| `CORRECT-KEEPS-THE-WORK` | added by the walk | After a correct answer the page stops at the tool's own "Correct", so the finished graph stays on the screen. | `2a8d30bb1264803af629deeaeaa932734da5edfe8bd825cdedc9d668fb13cb38` | `b0c8fc0ebe74de15d43abed4347c1b26442eabfa` |
| `STAAR-TASK-CARD-PINNED` | 285 | In STAAR view the task card is pinned right under the question's header, not 45 pixels below it. | `5e50ea38d115a92b687902f192c274f5b1d1fafe54188873cb04f32e88da2a45` | `c16f9d8d44c84f9f76dac5708241db57f1a75c01` |
| `MAPPING-CIRCLES-IN-THE-OVAL` | 295 | The mapping diagram's circles sit in the middle of the oval. | `f138404e8bfb18c8d6d226da4c4ba4511df2c244c93fb16e8256cfebfc395ff2` | `ced8bb6fc86e8c693ddedd8129dd9194031ed20a` |
| `REGRESSION-TABLE-DRAWN` | 148 | The linear regression table has the page's own boxes and button. | `7752cb25272b1adbf6cf352efe06343cf7bed397083b15aac6719473c1b05de3` | `57a7420246e96b7406026ab765f2b235c7a93a72` |
| `CALCULATOR-POINT-HINT` | 326 | The calculator says "Tap a point", not "Tap a gray point". | `2040cb1e2ba912f1c9e6a05d53039988a8395b1611d21ee5296d2b401049d14c` | `e24ed488e7765eca117c353d8de14fff2dd7e02f` |
| `POINT-CARD-SAYS-X-ONCE` | 88 | A point card says its x once. | `e593269c9b8cca31a109c113c6fbf42352514b0aa0be56ad77102b488c174e89` | `784ea907e424482e5357c1f2223c0eef994636bb` |
| `LOADING-THE-TOOL` | 356 | A tool that is loading says "Loading the tool…". | `c0638cee0dafd4adbc1fb8b084a95af4676d4ae6f3b43f47e3c294e0a90ff654` | `cef5a95d5277a382e134011e6442d6c30f941ed5` |
| `BUILDER-OPENS-EMPTY` | 85 | The function builder opens on an empty plane, not a flat line called a quadratic. | `718bcb41569e8d543d6534ced5586440bf9f29b94b7b6495afc19f6e742243a1` | `963707ab9413b84b5209e044eb0f166fc12f1e58` |
| `ONE-SUBMIT-IN-WORK-VIEW` | 346 | Work View has one Submit, in the side list, and it always says what it costs. | `f74d7552c546733dc8b18d30c490ed98bdcba371a108393eaaffc7e9fab4ad6d` | `ee0d380446164b04598c4f4c1067f5f9d5963a80` |
| `MATH-SAMPLE-PALE-IN-DARK` | 229 | In dark mode the sample in an empty math box is paler than an answer. | `597c6c91ad44df4a359d69ad8ed07a895d56171647f3044c133dedad33fd961b` | `ccac43db817d40f28286600fccdd45d3fd2268f8` |
| **`COMBINED-NINETEEN`** | | All of the above | `d2a546340d01cede533ccb49b0049abf1ca28f99d659bc4511d834431d4b28b6` | `a2f3eca139df8c92860b8e610e16df90fcdc201d` |

**Audit two: TAKE on `COMBINED-NINETEEN` (`d2a546340d01`) and `ONE-SUBMIT-IN-WORK-VIEW` (`f74d7552c546`),** once the owner says yes to the look and the 70 CI jobs still to run on the newest main are green. If one is red, the TAKE is off until the auditor has read it.

### What changed since audit two read them

Audit two said TAKE to ten and TAKE WITH CHANGES to one, then found three more things. CI's own checks found two. All are made:

- **`ONE-SUBMIT-IN-WORK-VIEW`, 23 December, a fault of this patch, found by CI's Stage 4 certification:** the tool's own Submit, unseen in Work View, lay past the edge of the window on five kinds of tool. It is one pixel now. `oneSubmitInWorkView` asks for it on every tool; with the one-pixel lines taken out, ten of its checks fail (that run was drawn in Inter). In CI's fonts Stage 4 still fails on the old cut, on four tools, and passes on the new. Every earlier hash of this patch and of `COMBINED-NINETEEN` is void.
- **`ONE-SUBMIT-IN-WORK-VIEW`:** Transformations Lab has one Submit in all its modes, and on two buttons the mark comes after the handler, which two tests in `tests/tools` need.
- **`BUILDER-OPENS-EMPTY`:** a fault of this patch, found by CI's `unansweredChoiceGates`. Where the graph type must be chosen, its new line hid "Choose a graph type to draw your relation." Both lines show now.
- **`ANSWER-BOX-EMPTY-UNDER-EXAMPLE`:** `studentAccessibleNames` also asks that the line heard gives an example, and a lesson test no longer accepts the example in the box.
- **`POINT-CARD-SAYS-X-ONCE`:** "x = 20" does not count as "x = 2", and a card that ends "x = 2." no longer has ": x = 2" added.
- **`STAAR-TASK-CARD-PINNED`:** a comment only.
- **`COMBINED-NINETEEN`:** `comparisonInView` also asks that the comparison is within 4 pixels of the top of its column.

**One of CI's own checks was edited, by the lead's ruling:** `tests/browser/figureDescriptions.mjs`, the step "Path stimulus on a phone", at 390 by 844, for `ANSWER-BOX-EMPTY-UNDER-EXAMPLE`.

- **Old:** the example drawn inside the first empty box is no wider than the box.
- **New:** for both boxes, the line above gives an example, is whole, stays on the screen and has nothing over it, and the box is empty.

| `figureDescriptions.mjs`, run on this lane's row 13 tree before the move to this main | Exit code | Result |
| --- | --- | --- |
| The new check | 0 | 26 pass |
| Main's own copy, against the patched app | 1 | That one step fails, 25 pass |
| The new check, the example put back in the box | 1 | That step fails |
| The new check, no line above | 1 | That step fails |
| The new check, the line cut off | 1 | That step fails |
| The new check, something drawn over the line | 1 | That step fails |

Every other edited expectation, old and new, is in its patch's note.

### What ran on the combined tree

On main `0d0883f236ff`, tree `a2f3eca139df`:

| Check | Result |
| --- | --- |
| `tests/platform` | 22,290 run: 22,288 pass, 0 fail, 2 skipped |
| `tests/tools` | 2,031 pass |
| The other 20 steps of CI's "Tool tests, audits, builds and lint" job | Exit 0, each |
| `node scripts/switch-ledger.mjs`, and `npm run ledger:switches` on the whole stack | Exit 0, both |
| First load by content | 0 bytes on sign-in, student Home and teacher Home; no file's content changed |
| Server functions, rules, stored values | None change |

In a browser, in CI's fonts (`ciFonts.conf`), on main `474dd9eef5ed`, tree `6ff3d077e2ce`:

| Check | Result |
| --- | --- |
| CI's Stage 4 certification (`workViewCertification`) | 26 tools on all 8 devices |
| `workViewTerminalTransition`, the lifecycle step | Exit 0 |
| All 27 browser cases of `assignmentChromeJourneys` | 343 pass |
| `unansweredChoiceGates`; `figureDescriptions` (edited, above) | 77 pass; 26 pass |
| `forcedColorsCertification` and `accessibilityCertification`, assignment tools; `studentAccessibleNames` (edited) | 16, 8 and 118 pass |

**`ONE-SUBMIT-IN-WORK-VIEW` alone,** on `0d0883f236ff`, in CI's fonts: `oneSubmitInWorkView` 178 pass, Stage 4 26 tools on 8 devices, and the 74 platform tests of the five files nearest it pass.

**A first run of `tests/platform` on `474dd9eef5ed` had 74 failures.** The machine had run out of file watchers, held by dev servers this lane had left running. The 57 files concerned passed when run again (514 tests), and the run above is whole and clean.

Every page was opened in a closed network with every outside request blocked and logged. None was attempted.

**Not run on this cut:** the rest of CI's browser jobs, which run next; any test on `dc8f618d28a3`; the test folders on each of the other ten alone; first load for each patch alone.

### Trees on the five newest mains

Each alone; the ledger script exits 0 on each.

| Patch | On `0d0883f236ff` | On `dc8f618d28a3` | On `c31cb695c453` | On `6cfea1a5890e` | On `716113f5d045` |
| --- | --- | --- | --- | --- | --- |
| `ANSWER-BOX-EMPTY-UNDER-EXAMPLE` | `83cd21005f23` | `004eb2de02d8` | `8701dba78354` | `9e5d7c7eaa84` | `1774932c94ef` |
| `CORRECT-KEEPS-THE-WORK` | `a47453a5ff9c` | `47f5ac38fe52` | `6851d0cce675` | `b692a5d19d3f` | `c390abb54a5c` |
| `STAAR-TASK-CARD-PINNED` | `c71b44196b41` | `6ecd5d89f51f` | `840ad162d845` | `4f744cb84918` | `45cb65e89315` |
| `MAPPING-CIRCLES-IN-THE-OVAL` | `e5f40b1fd5ef` | `81e373c73fe3` | `22a8513d18af` | `caf347a6c6a7` | `758659d1360f` |
| `REGRESSION-TABLE-DRAWN` | `010c47dd78f1` | `442ebef28312` | `3e8cd75b7dab` | `7594426aa939` | `47d531a1694d` |
| `CALCULATOR-POINT-HINT` | `aa38c391c952` | `7b1e5ad986a9` | `136538079686` | `569170943931` | `02ba693b2eb9` |
| `POINT-CARD-SAYS-X-ONCE` | `ffcc0335dc2b` | `96e6a7af0c5a` | `fe30420bf162` | `af45500aba0b` | `23f09d16cadd` |
| `LOADING-THE-TOOL` | `e7c984ba196b` | `ffb2350a3eba` | `4210ff3397ed` | `92c1007bc004` | `f2c05fbe2330` |
| `BUILDER-OPENS-EMPTY` | `c39c11a88bfc` | `4c72e14a157d` | `e12478a96924` | `e469dfb0028c` | `b2dda1cd497d` |
| `MATH-SAMPLE-PALE-IN-DARK` | `416b7d17abe0` | `6db6a6c7e678` | `3ba264c521e5` | `e7736bb62bf2` | `047dad97e4cc` |
| `ONE-SUBMIT-IN-WORK-VIEW` | `ee0d38044616` | `548960705a23` | `3248bb319759` | `046de57507c6` | `150b1526d1d2` |
| `COMBINED-NINETEEN` | `a2f3eca139df` | `0d86e7837b3f` | `1c2e01e24fda` | `bcf9723ed23c` | `a60829a5afb1` |
| `COMBINED-SEVEN` | `698841911bc6` | `6ca00dd5e8ad` | `d819399163ea` | `a7ee81489d57` | `bc2e3b205906` |
| `STAAR-PAIR-JOIN` (the pair and its join) | `a7c42ff04088` | `1ee6d93126ca` | `5a1ef5e318f7` | `cb87079ea087` | `fa4c0e73bcc3` |

On `7ce89961f5ce` all of these apply too, ledger exit 0 on each: `ANSWER-BOX-EMPTY-UNDER-EXAMPLE` `ff086e13d544`, `CORRECT-KEEPS-THE-WORK` `5785601c7ed7`, `STAAR-TASK-CARD-PINNED` `d0b524ee5129`, `MAPPING-CIRCLES-IN-THE-OVAL` `98c0fa773959`, `REGRESSION-TABLE-DRAWN` `0957cfe5f0e7`, `CALCULATOR-POINT-HINT` `b96e52d806fe`, `POINT-CARD-SAYS-X-ONCE` `0a8a73f6a61b`, `LOADING-THE-TOOL` `581d12535516`, `BUILDER-OPENS-EMPTY` `54dc11b7beee`, `ONE-SUBMIT-IN-WORK-VIEW` `5f6a6ef861b5`, `MATH-SAMPLE-PALE-IN-DARK` `77553641463f`, `COMBINED-NINETEEN` `4ff55475a62a`, `COMBINED-SEVEN` `8fe4b4cf9a1e`, `SOLID-TASK-BAND` `6fa52ce7ab0c`, `STAAR-PAIR-JOIN` `347fa24a8844`.

### Each patch's own check

The counts with a patch are from the combined tree in CI's fonts, `ONE-SUBMIT-IN-WORK-VIEW` also alone; the other ten were run alone only in Inter, on earlier cuts. All at 1366 by 768 and, where height matters, 633. The "on main" results are this driver run on main `0d0883f236ff`, in CI's fonts, without the patch. The case is in `assignmentChromeJourneys.mjs`.

| Patch | Result |
| --- | --- |
| `ANSWER-BOX-EMPTY-UNDER-EXAMPLE` | `emptyAnswerBox`: 9 pass; on main 5 fail, 4 pass. Forced colours 16, accessibility 8, names 118: all pass. Student screens 16 pass, in Inter, not run again |
| `CORRECT-KEEPS-THE-WORK` | `correctKeepsWork`: 5 pass; on main 4 fail, 1 pass |
| `STAAR-TASK-CARD-PINNED` | `staarTaskPinned`: 8 pass; on main 4 fail, 4 pass |
| `MAPPING-CIRCLES-IN-THE-OVAL` | `mappingCircles`: 2 pass; on main 2 fail, 0 pass |
| `REGRESSION-TABLE-DRAWN` | `regressionBoxes`: 3 pass; on main 1 fail, 2 pass |
| `CALCULATOR-POINT-HINT` | `calculatorPointHint`: 1 passes; on main 1 fail, 0 pass |
| `POINT-CARD-SAYS-X-ONCE` | `pointCardSaysXOnce`: 2 pass; on main 1 fail, 1 pass |
| `LOADING-THE-TOOL` | `toolLoadingWords`: 2 pass; on main 1 fail, 1 pass |
| `BUILDER-OPENS-EMPTY` | `builderOpensEmpty`: 5 pass; on main 3 fail, 2 pass |
| `ONE-SUBMIT-IN-WORK-VIEW` | `oneSubmitInWorkView`: 178 pass on 32 tool setups; on main 62 fail, 111 pass |
| `MATH-SAMPLE-PALE-IN-DARK` | `sampleIsPaleInDark`: 2 pass; on main 1 fail, 1 pass |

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

## Four held patches, for audit: STAAR colours, the step solver's keyboard, the task band

**Audit three: TAKE for all four, each once the owner says yes.** What ran, on main `716113f5d045`, in CI's fonts, with every outside request blocked and none attempted:

| Check | Result |
| --- | --- |
| All four and the join together, tree `ef56a1edcda0`: `tests/platform` | 22,462 run: 22,460 pass, 0 fail, 2 skipped |
| The same tree: `tests/tools`; the other 20 steps of CI's "Tool tests, audits, builds and lint" job; the ledger script | 2,031 pass; exit 0, each; exit 0 |
| `switchLedger.test.mjs`, on the STAAR pair with its join, on the step solver, on the task band | Exit 0, each |
| First load by content | STAAR and step solver: 0 bytes, no file. Task band: 1 byte less on sign-in, student Home and teacher Home (the shared stylesheet) |
| Server functions, rules, stored values | None change |

**Not run on any of them:** CI's browser jobs; the test folders on each alone.

### The step solver keeps the keyboard's place, and the solid task band

`SOLID-TASK-BAND` is cut on main `716113f5d045`. `STEP-SOLVER-KEEPS-THE-KEYBOARD` is cut again on `7ce89961f5ce`, from main's own file, with its code lines unchanged; it applies on `5083a3cd6aac`, tree `aeb10d93650a`, where its browser checks below ran, and 154 nearby platform and tools tests passed on `7ce89961f5ce`. The earlier `c87a643fd2f5` does not apply and is void. The whole platform suite ran on that earlier cut only.

| Patch | What changes for a student | sha256 | Tree |
| --- | --- | --- | --- |
| `STEP-SOLVER-KEEPS-THE-KEYBOARD` | After a move that leaves terms to cancel, the cursor goes to the equation, and the next Tab is on a term. On main it falls to the page. Nothing is drawn differently but the focus ring | `eb84fdc7f1a233587862e33699bd8a405528026ffc34afa873522693ecc2a3c1` | `24a07a0be9791798afc2cdafc40fd28f33890b99` |
| `SOLID-TASK-BAND` | In a lesson on a laptop, scrolled, no words show faintly through the grey band beside the fixed task. From the polish student screens lane | `d33bcc32881d181c70370bb38bc0500e74d8e4a0d023251ef31928ce6e19dc2c` | `cde21c9370765061111a266798a59d5b8f215638` |

| Check | With the patch | On main |
| --- | --- | --- |
| Step solver: the whole of `stepAlgebraFirstOperand`, `toCancel` among it; `workflowStepEnter` | 115 pass; 39 pass | `toCancel` alone: 12 of 18 fail |
| Task band: `room` in `assignmentChromeJourneys`, at 1366 by 768 | 9 pass | 1 of 9 fails |

There is no picture of either yet.

### STAAR view's colour choices

The first is cut on main `c9734b4b6bbe`; the second and the join are cut again on `5083a3cd6aac`, with audit three's change: the scratchpad's buttons take the choice. The earlier `7b02d4aa3a05` and `782fa35d987d` are void. The second goes on top of the first; the first can land by itself. **For whoever merges them, two routes:**

- **Two pull requests, one after the other.** Each passes the switch ledger on its own parent. Leave the join out.
- **One pull request:** both patches, then `STAAR-COLOURS-AS-ONE-LEDGER-RECORDS`. It changes ledger records only, one file. sha256 `3c47664f87c147a936257cdbb6126d52f110aaa61339d2f652f1f0aa870af22d`. Without it `npm run ledger:switches` exits 1, because the second patch rewrites lines the first adds.

Trees on `5083a3cd6aac`: the pair `57e6f1b12ced`, the pair and the join `87e2a47bee2a`. In the table below the first tree is on `c9734b4b6bbe`, the second on `5083a3cd6aac`.

**What ran on the new cut,** on `5083a3cd6aac`: the two browser cases, the ledger script, `switchLedger`, `staarShell` and `staarScreenReviewFixes` tests, `audit:theme-colors`. The whole platform suite ran on the earlier cut only; the new one differs by one rule in `StaarShell.css`, its two checks and the note. After the browser run one sentence of the note changed, nothing else.

| Patch | What a student sees | sha256 | Tree |
| --- | --- | --- | --- |
| `STAAR-ANSWER-BOX-COLOURS` | What they type in an answer box takes their colour choice. On main it is 1.01 to 1.61 to 1 in the three dark choices, where words need 4.5 | `3c7a8f2ddc20af10d52e3ebe5be068b3fccf0169bf2f01a7398ecf1f19c30263` | `1975cd40bd36921031d638f3cda29b37b26ca85d` |
| `STAAR-EVERY-WORD-COLOURS` | Every other word on the screen does too, and the Settings, Notepad, references, Work View and scratchpad windows | `119ec289ae50f2ef4bc88e730383e855f17aa9fd82bbf6002c888296e4beabb4` | `57e6f1b12cedab8a731a32155717b91bcf7407ce` |

**For the owner: in a colour choice, right and wrong are no longer green and red.** They are told by words and marks. Wrong on the left, right on the right:

![Check this with a cross; Correct with a tick](pictures/staar-colours-wrong-and-right.jpg)

| Check, at 1366 by 768, in a light and a dark browser | With the patch | On main |
| --- | --- | --- |
| Both cases together, with the pair and the join, the scratchpad among them | 266 pass | 147 fail, 119 pass |
| `staarEveryWord` with the scratchpad's rule taken out | 9 fail, each at the scratchpad: the three dark choices in a light browser, the six light ones in a dark browser | |
| `staarBoxColours`: the typed answer, its sample and the cursor, while answering, marked wrong and marked right | 62 pass, also with the first patch alone | In the row above |
| `staarEveryWord`: every word in all nine choices, in those three states, in four windows and with an answer picked; the focus ring; right and wrong in words | 204 pass | In the row above |
| The standard colours, before and after, ten pictures compared | Not one pixel differs | |
| Each unit test, with its rule taken out | A test fails each time | |

**What is switched on** (a picked answer, a pressed button) has a thick edge inside its own, because its pale fill is now the ground's colour.

**CI must confirm the formulas.** The browser here is newer than CI's and is known to recolour some formulas by itself. The check reads the ink of each digit drawn, but a pass here is not proof for formulas.

**Looked at by audit three, and good:** the two calculators and eleven graph and tool questions. Left as on main: some axis numbers (3.47 and 2.65 to 1) and the function graph's "Step 1" heading.

The first patch, before and after, with 25 typed, then marked wrong (drawn in Inter, not CI's font, and not retaken yet):

![The typed answer can be read](pictures/staar-answer-box-colours.jpg)

The second, before and after a wrong answer (this picture and the two others were retaken in CI's fonts):

![Every word can be read](pictures/staar-every-word-colours.jpg)

The scratchpad in Yellow on Blue, main and patch, in a light and a dark browser:

![The scratchpad's buttons can be read](pictures/staar-scratchpad.jpg)

The standard colours, before and after (taken on the earlier cut):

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
