# Question screen polish: seven patches, NOT READY FOR AUDIT YET

**The full platform suite is still running on the seven together, and the neighbouring browser checks have not been run.** Do not audit until this line is gone.

**Every patch here changes what people see today, so each needs the owner's own yes** (box (a) in the switch ledger). Each stands alone on main `3c11bfcef`, and each also applies alone on today's main, `870b3d781`. Apply with `git am`, or `git am -3` where another patch here is already in.

| Patch | What a person sees change | Who sees it |
| --- | --- | --- |
| `QUESTION-GRAPH-SEEN-WHOLE` | On a Chromebook with its bars showing, a question's graph can be seen whole; before, at most 71% to 85% of it. | Students, laptop |
| `NO-EMPTY-FORMULA-BOX` | A question to solve with no formula of its own no longer shows an empty pale square. | Students, every width |
| `COMPLEX-PLANE-NOTATION` | Complex Plane reads "Multiply by i" and "3 + i", with axes Re and Im; before, "Multiply by i^1", "3 + 1i", x and y. | Students, every width |
| `FUNCTION-OPERATIONS-BOXES` | The answer boxes show their whole sample, "In terms of x", and four cards sit two by two; before, "Enter an express". | Students, every width; the cards on a laptop |
| `SEQUENCE-COMPARISON-IN-VIEW` | In Compare the Sequences, Submit stays beside the graph while the student plots. | Students, windows 1000 px wide or more |
| `MODELING-LAB-SUBMIT-IN-WORK-VIEW` | Work View's side list has the Modeling Lab's Submit. | Students, every width |
| `MODELING-LAB-NO-TEKS-LINE` | A student's Modeling Lab no longer says "No TEKS alignment". A teacher's preview still does. | Students, every width |

| Patch | sha256 | Tree it gives on `3c11bfcef` |
| --- | --- | --- |
| `QUESTION-GRAPH-SEEN-WHOLE` | `89f8e989b91bb6720b77f2b76e5aaa39df8806a9301fe65d9d5c83934d1acdf9` | `f28d15a1e5fa72d8fbb484abeda82642ad822eb1` |
| `NO-EMPTY-FORMULA-BOX` | `e43dc50d4a12511c8ee27369674d8a44fa09e09234c04367f65883c9d51288c3` | `32efc61e6307493e56da0b4545d121ccf868d6f0` |
| `COMPLEX-PLANE-NOTATION` | `6d951792e65ed427492f20977a9ba23aca8221099d040f8d3d397341185ee5ab` | `9279d69ce1565801e04971ed69da79f56c0260e9` |
| `FUNCTION-OPERATIONS-BOXES` | `79d764ce3ccfc3bb129e5ae53af20232320dc32f7257af8aef8a1195dccbfa3f` | `7d102159713bc5bfa6a93b76cf7a758b3c626d42` |
| `SEQUENCE-COMPARISON-IN-VIEW` | `36007181b312e73f64dc6b02f5d974e8775c257abd5a49859bf6ec2a295af7e4` | `5fe44e1af131f0a9de64ad7d532e51d28072b7a4` |
| `MODELING-LAB-SUBMIT-IN-WORK-VIEW` | `5f7be9e38cbdaec99f730ac60413327b471f4d16998cd8c0674937b2f6d31ef9` | `8d762e951ab5c3957a4d5edf645e5b2c6b2a7108` |
| `MODELING-LAB-NO-TEKS-LINE` | `c3a122f1cc398797e1d8a5986bd3d9ff86cf504ac990cdea6ec201fe77dbcdc4` | `916e520430fe87d532898151a51506ee75a79ff6` |
| `COMBINED-SEVEN` | `eff4a648200fe58f55a35d8d40086dae84f3e1c37bb3f218baa9c88510433410` | `bd347c6e530d6d525d97e52f90e64285d7111692` |

`COMBINED-SEVEN` is all seven on `3c11bfcef`. The two Modeling Lab patches add to the same ledger record, so together they conflict there; the combined patch keeps both entries. On `870b3d781` it applies cleanly.

**First load: 0 bytes for each of the seven**, by content with file names held still, for sign-in, student home and teacher home. No file's content changed.

**No server function, rule, index or stored value changes.** No deploy of functions is needed.

## The checks

| Check, on the seven together | Result |
| --- | --- |
| Lint; switch ledger | Clean; exit 0 |
| Full platform suite | Running |
| Neighbouring browser checks | Not run yet |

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
| STAAR mode, the teacher's inspector, Live Challenge | Not measured yet |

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
