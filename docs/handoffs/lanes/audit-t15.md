# Audit, track 15: hints for every course

**Ready since 30 December 2026.** The launch line `ad2e1ba374aa` (tree `e0e6a530627c`) is installed and the shared sealed rig (`8590bdb9345e`) ended in "proved" on it. The 173 hint tests pass there, none skipped.

## Verdicts

| Piece | Lane's commit | Verdict |
| --- | --- | --- |
| The writer's guide, the count and split, `check-hints.mjs` | `cbbef52e1` | **TAKE WITH CHANGES** (five, below) |
| Algebra I, patches 1 and 2, `rebuild.mjs` | `8b4493786` | **TAKE WITH CHANGES** (four, in the section "Algebra I") |

The lane made all five changes to the guide and check at `658fa3af5`; read, nothing owed there.

sha256 of the first piece: guide `784e70602e93`, `check-hints.mjs` `2e39ce6cbaaf`, status page `749dbab57e38`.

## The changes

1. **Say where a hint is never seen.** The guide says most questions allow three tries. A question answered only by picking a choice allows ONE try in My Math Path, extra-try supports or not. The miss closes it, and no hint is shown. By the server's own `attemptsForQuestion`:

   | Bank | One try, hint never shown | Three tries |
   | --- | --- | --- |
   | ACT | 136 of 136 | 0 |
   | TSIA2 | 200 of 200 | 0 |
   | ASVAB | 1,176 of 1,176 | 0 |
   | SAT | 498 of 664 | 166 |
   | Grades 6, 7, 8 | 87, 80, 99 | 154, 138, 135 |
   | Algebra I | 6 of 245 | 239 |
   | Algebra II | 0 of 240 | 240 |

   So **117 of the 131 families in the exams lane's list would never show their hint there** (SAT 35, ACT 2, TSIA2 17, ASVAB 63). Those hints can still show where a teacher puts an exam question in an assignment: `ccmrAssignmentBank.js` carries `supportHints` along. There the first hint can be opened before any try, so it must be safe with no work done. Say both in the guide, and put the exams lane last: the 14 SAT families with three tries first.
2. **"A second hint would never be seen" is not true for every student.** One with an extra-tries support gets a second hint on the third miss (run: four tries give none, hint 1, hint 2, none). One hint is still the right form. Give the true reason, and do not let a writer take it as leave to put something unsafe second.
3. **The check misses answers spelled another way.** It asks only `hintRevealsAnswer`. Planted by hand, it passed "0.5" and `$\frac{1}{2}$` for 1/2, which the student page's own guard (`hintAnswerLeak`) stops. Ask both, in the check and in each course's new test. Neither catches "y = 2x + 3" for the key `y=2x+3`, "(2, 5)" for `(2,5)`, or "four" for 4: compare with the spaces taken out, and name number words in step 4 of the guide.
4. **The sheet must let the question be worked first.** It prints the hint and the key beside the question and leaves out a graph. Print the whole stimulus, and the keys in a list of their own at the end. (I use my own sheets: questions, then hints, then keys.)
5. **The lesson table's caption.** Algebra II's 576 counts 19 questions in "review" sections, which the caption does not name. The numbers are right.

## What was checked and holds

- The count by course: run again, every figure the same. Lesson totals counted by a script of my own: 761, 576 and 197 questions; 729, 465 and 197 with an author's hint.
- The hint comes on the second miss and nothing after the third of three: run on the server's function.
- The length limits match `WRITING_STANDARD.md`.
- With the student page's guard and the spaces taken out, over every bank at 30 draws a version, no family holds its answer beyond those the lane's check already flags. Number words turned up 60 more places; I read each beside its key, and they are plain words ("the two points") where the key happens to be the same small number, not answers.
- `HINTS-GRADES-6-TO-8` (`fbac8b99dd07`) applies cleanly to `ad2e1ba374aa`. Applied only, not tested here.
- Only documents and a read-only script changed. No name, address or model name.

## For the lanes lead to settle

- 2,422 families outside grades 6 to 8 are "nothing to look at". That means the program found nothing. If the track means every hint is as good as the grade 6 to 8 set, someone must read them; the split does not give that to anyone.

## Not run

No whole suite, build, first-load measure or browser walk of a page: nothing built changes in this piece. The lane's "built by the platform" and "general only" columns were not counted again.

# Algebra I

**TAKE WITH CHANGES.** Lane commit `8b4493786`, base `ad2e1ba374aa`, tree `e0e6a530627c`.

| Patch | sha256 | Tree after, rebuilt here |
| --- | --- | --- |
| `1-HINTS-ALGEBRA-1-PATH` | `46d74f5f2a9e` | `7b44a2bc5bc5` (the lane's) |
| `2-HINTS-ALGEBRA-1-LESSON-3` | `15a1e6f88350` | `0b077f1b229a` (the lane's) |

I began on the first cut (`875451aa6618`, `f640e4e72c75`). Its banks, copies and drafts are byte for byte the ones in this cut, so what I ran on it about the hints stands.

I worked every changed version first (105: `vertical-equation-slope [1]` takes its hint from version 0, so the lane counts 104), then read its hint and key. I also read the 265 versions the lane left alone. **100 of the 105 changed ones hold.** Five do not, and four it left alone should change too.

## Change 1: nine hints

Each suggestion was tried on 200 draws: no guard finds an answer in it, and it is inside the length limits. The one for `error-analysis-table-equation` was reworded after its run.

| Question | Fault | Suggested |
| --- | --- | --- |
| **New** `A_5A_v2_distribution [1]` | Points to a wrong choice. It asks "Was the same thing done to both sides?" Student A only rewrites the left side, so the honest answer is no; the key says both methods are valid. | Look at each step on its own. Are the two sides still equal after it? |
| **New** `A_5A_v2_distribution [0]` | False in 22 of 400 draws. When the constant is 0 the question prints `6(x)=36`, and there are no "both terms". | Multiply everything inside the parentheses by the number in front. Then undo the constant. |
| **New** `A_6C_v2_projectile-model-from-roots-point [1]` | "With a in front ... solve for a" settles the first box: which student is right, and why. | Put the third point's x-value into Student A's model. Do you get that point's height? |
| **New** `A_12E_v2_factor-target-variable [2]` | It is the answer to the first box ("What should happen before dividing?"), in order. | How many X's are on the right side in all? What was added after them? |
| **New** `A_9D_v2_construct-growth [0]` | "What does it get close to" reads as the power, which gives 0. The asymptote asked for is the shifted value. | Work out the power for each x first. Far to the left, what does y get close to? |
| **Left alone** `A_2C_v2_error-analysis-table-equation [1]` | "Compute Δy/Δx, not Δy alone" names the right student: A uses Δy alone, B divides. | Test each student's rule on every row of the table. Which one always gives the right y? |
| **Left alone** `A_8A_v2_solve-square-root-property [0]` | It prints the student's square root, as `±4`: a number they are to find. | Which two numbers have that square? Set the inside equal to each one. |
| **Left alone** `A_12A_v2_error-repeated-output [1]` | The answer is always NOT A FUNCTION, and the hint talks only of tables that are functions. | Look for an x-value that is listed twice. Do its two rows have the same y? |
| **Left alone** `A_12B_v2_evaluate-negative-input [3]` | "Affected differently" settles the box that asks if the claim is true. | Work out each side by itself. Which one changes the sign before you use the rule? |

Worth a look, not owed: `A_2A_v2_context-domain-range [3]` says the starting point in words, and `A_2F_v2_error-keeps-same-slope [1]` keeps the product rule that the lane took out of its twin.

## Change 2: eight tests are red

Green on the base, red with patch 1, also after `rebuild.mjs`. All are records of a version or a fingerprint that a new hint moves; none is a wrong key.

- `pathSolutionReviewSpecific_algebra1`: 5 of 60.
- `pathTemplateWidening_a1FunctionsSequences`: 2 of 24.
- `pathRecapWithheld`: 1 of 8. `geometric-decay-terms-to-formula` is at version 6; its list says 5.

Make each record again only after showing that, with the hint and version left out, the content is the base's.

## Change 3: patch 2 takes a test away

The three lesson questions were the only ones that tested the graph-choice fallback hint. Removing that fallback from `questionHints.js` turns `hintsThatFit` red on the base and leaves it green with patch 2. Add one direct assertion for it.

## Change 4: `rebuild.mjs` boxes things it should not

Clean run: release `course-path-v2-640e3c0be372e0e2`, ledger 0, as the lane says. Of my five plants it stopped one (server code changed). Four ended with 0:

| Planted | What happened | Cure |
| --- | --- | --- |
| The release builder made to write an extra line of code into the `src/` file | The line was boxed as "release identity" | Stop on any changed file outside the banks, drafts, lessons, tests and docs. Box only the id, hash and time lines |
| A `supportHints` holding the slope, inside a box of `table-slope` | Boxed as a reworded hint, with no version raised | Leave out `supportHints` only on a family and its versions |
| A prompt changed in a draft | Not noticed | Compare the drafts with the base too |
| A version raised to 99 | Accepted | Say so, or allow only +1 |

## The 48 the first check had not flagged

42 of the 48 are rightly changed for the reason given or a near one. I would have left six families alone, where the old hint was sound and the new one says the same: `A_7A_v2` `vertex-form-construct-and-analyze`, `zeros-intercepts-full-attributes`, `error-vertex-is-yintercept` and `projectile-context-full-features`; `A_9D_v2` `construct-growth` and `context-growth-graph`. Two single versions also did not need it: `A_5C_v2_context-system [2]` and `A_10D_v2_reverse-factor-from-expanded [2]`; neither old hint holds a number. The new wordings are no worse, so nothing is owed (but see `construct-growth` above).

With the four I add, about 46 of 208 needed a new hint. **Reading every family, not only the flagged ones, is right for Algebra II and SAT.**

## What was run

- My breaks: 10. Eight turned a test red (answer in a hint, copied hint, too long, right choice's words, a point to plot, no hint, the lesson's answer, a lesson hint gone). Two did not, as the guide says: an answer in words ("zero solutions") and a reason in words ("Solid means include equality"). Only a reader catches those.
- Banks: both copies equal; only `supportHints` and `familyVersion` differ, in 85 families, each version up by one.
- 194 near test files on the first cut: 2,675 pass, 9 red, none skipped. The eight above, and one that the new patch 2 mends. Two slow district files were left out.
- 12 of those files again on this cut, rebuilt: the same eight red, nothing else.
- Lint: passes. Switch ledger: 0.
- No switch here. Built with one stamp, the two sites differ only in the release id, hash and time (`PathCoverageAudit`) and the build's file list. First load: 138,273 / 663,035 / 789,202 bytes before; 0 / 0 / 2 fewer after. Nothing loads late.
- Sealed rig, "proved": the three lesson questions in both files, laptop and phone size, open their first hint with no page error. All 105 Path hints drawn in a copy of the student's hint box: no overflow, no stray marks, no broken formula.

## Not run

The whole unit suite, CI's browser jobs, the emulator suites, a My Math Path session from sign-in to the second miss, the second hint of the lesson questions in a browser, and the route with PR-10 to PR-12.

## Seen on the way, not this track's

`A_5A_v2_distribution [0]` can draw a constant of 0. It then asks about "the second term inside the parentheses" where there is none (22 of 400 draws). The number range needs its own fix.
