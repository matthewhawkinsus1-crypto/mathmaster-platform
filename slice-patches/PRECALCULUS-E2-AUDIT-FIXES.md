# PRECALCULUS-E2-AUDIT-FIXES: delivery note

What audits eight and ten owed on `PRECALCULUS-E-EXACT-ANSWERS`, on top of `GEOMETRY-B3-AUDIT-FIXES`. Behind `NEW_COURSES`, which ships **off**.

- **Base:** `5db020e290d27013f93f235a0434113beebc743b` (the head of GEOMETRY-B3), tree `e5f112cc9ec4387fe9649419fef29a9ebdddb148`.
- **Patch:** `slice-patches/PRECALCULUS-E2-AUDIT-FIXES.patch` (14 commits). `git am` on the base gives the same tree.
- **Head commit:** `afde911ddb588249060d79cb345c949db2727d5d`; **tree:** `2ee79ff58285db1d99cb1178d1181bb28d300944`.
- **sha256:** `6095c64cbea3413a226bbd184e63c9fb59a7b7f9d5c4aa9f2d85e44084aaa56d`.

| What it was | Now |
|---|---|
| on My Math Path and in a Live Challenge round, a question in θ or t whose box is called "Answer" had no θ or t key on a phone | both screens give the box the question's words, as the lesson does |
| found while fixing it: a Test's Corrections drew the ordinary secure pad, with no sin, cos or θ key | the same pad as the lesson, and the same line about how to write the answer |
| putting the symbols the answer needs back on a lesson's exact box changed no test | that change does nothing by itself: the box already drops them. The two empty lists are gone, and the lines that do the work are tested |
| taking the line about how to write the answer off My Math Path changed no test | tested on all four screens |
| audit ten 1: √(x²) was taken as x, √(9x²) as 3x, √(x²y) as x√y | wrong. A letter under a root is compared above and below zero, wherever both sides exist, so x√x is still √(x³). `"positive": true` is for a question that says its letters are positive. \|x\| is now read, since it is the right answer |
| audit ten 2: "for n = 1", "where n is even", "n ∈ {0, 1}" after a list of solutions were dropped unread | only words that say n is any integer are dropped. Anything else is not read: the student is told, and no try is used |
| audit ten's five tests | an angle with no π, ln(x + 1) expanded, ∑ where a value is asked, a second accepted answer on the Path, the degree sign |
| both audits on GEOMETRY-B2: nothing tested that an import keeps `nameLines` | tested |
| audit eight on GEOMETRY-B2: the tick said "This cannot change once a student has started", and in Assignments it can | the sentence is gone. The tick is greyed out where Pre-Flight knows a student has work; in Assignments it does not know (main's own guard, on audit eight's page) |
| audit ten on GEOMETRY-A6: nothing tested that an empty rule box is not filled in | tested |
| audit ten on GEOMETRY-A7: a key for "put in order" left a line without a number when a step follows two ways for one reason | the key numbers every line, what was to be proved last. 3,000 random proofs: every key is marked right by the server's grader; before, 1,347 had a line without a number |
| audit ten on GEOMETRY-A7: a dilation by 1/3 printed 0.333333333 | 1/3, on paper and on the screen |

| Pairs that change verdict (no question uses the box yet) | Was | Now |
|---|---|---|
| √(x²) and x; √(9x²) and 3x; √(x²y) and x√y; √(x⁶) and x³ | right | wrong |
| √(x²) and \|x\| | not read | right |
| π/6 + 2πn "for n = 1", ", n = 0", "where n is even" | right | not read |

| Check | Result |
|---|---|
| Off build | all 782 files byte for byte main's (with the three other lanes' patches PRECALCULUS-E names) |
| Full platform suite | 22,261 tests, 22,259 pass, 0 fail, 2 skipped |
| Switch ledger, lint | exit 0 (every hunk box (b)), exit 0 |
| Planted faults | 41 of 41 red (`exactAnswerPads`, `exactAnswer`, `exactAnswerJudge`, `exactAnswerSurfaces`, `proofBuilderLines`, `planeFiguresGrader`, `newCourseWorksheet`) |
| Independent judge | 6,000 more random pairs with roots of letters, at points above and below zero: no wrong verdict |
| Browser (`tests/browser/exactAnswers.mjs`) | pass; sin θ made with the pad alone at 390x844 on My Math Path and in Corrections |

## Where a figure's moves and coordinates are written out

All of it comes from one file, `functions/shared/toolMath/planeFigures/planeFigureMath.mjs`. A number that is an exact third, sixth, seventh, ninth, eleventh or twelfth is now written as a fraction (1/3, 4/3). Every other number is written as before; 0.25 stays 0.25. **No mark reads these words**, so no verdict changes.

| Place | What is written |
|---|---|
| The question on screen, "place the image" (`PlaneFigures.jsx`, `MoveList`) | the moves to do |
| The same screen, each corner's button | where the student placed it |
| My Math Path and secure tests, "place the image" | the moves, sent as words by the server (`moveWords`) |
| Questions made from a seed (`planeFigureItems.mjs`; nothing in the app calls it yet) | the moves, in the prompt |
| The student's recorded answer, which a teacher reads (`planeFigureMarks.mjs`, each part's `response`) | the moves named, or where a corner was placed; never the typed rule, which is kept as typed |
| Pre-Flight, when a corner is not on a grid point | that corner's coordinates |
| The printed worksheet and its key (`newCourseWorksheet.js`) | the moves, the corners and the rule |

The Live Challenge round's box is checked by the test, not in a browser.
