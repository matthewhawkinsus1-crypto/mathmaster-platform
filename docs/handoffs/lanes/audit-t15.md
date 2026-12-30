# Audit, track 15: hints for every course

**Ready since 30 December 2026.** The launch line `ad2e1ba374aa` (tree `e0e6a530627c`) is installed and the shared sealed rig (`8590bdb9345e`) ended in "proved" on it. The 173 hint tests pass there, none skipped.

## Verdicts

| Piece | Lane's commit | Verdict |
| --- | --- | --- |
| The writer's guide, the count and split, `check-hints.mjs` | `cbbef52e1` | **TAKE WITH CHANGES** (five, below) |

No patch to a bank or lesson has been cut yet, so no hint has been judged yet.

sha256: guide `784e70602e93`, `check-hints.mjs` `2e39ce6cbaaf`, status page `749dbab57e38`.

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
