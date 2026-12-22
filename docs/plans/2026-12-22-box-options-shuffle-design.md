# A box's own options change places: the design (PATH-BOX-OPTIONS-SHUFFLED)

Base: main `4d3a1e29f`. The integrator gave its go-ahead for `functions/lib/mathPath.js` on 22 December. The cut is `slice-patches/PATH-BOX-OPTIONS-SHUFFLED.patch`, on top of the unit patch. The lanes lead has answered the three questions at the end.

## What was measured

Every version of every question in the nine My Math Path banks and the two secure tests, 6 draws each, through the server's own draw and grader.

| | The answer-checker lane | This lane |
| --- | --- | --- |
| Boxes with their own options | 984 | 984 |
| The right option is in the same place in every draw | 984 | 984 |
| That place is the first | 577 (its first figure was 551) | 552 by the stored key, 551 by what the grader accepts |

The one extra is `mm_A_3C_v2_multi-feature-intercepts`, second version. That question is drawn as a tool, so its boxes are never shown. The other lane's 577 is this lane's 552 and 25 Honors unit test boxes keyed by the label "Yes". It matches a key by label; this lane does not, because the grader refuses those boxes.

312 of the boxes are in the Path banks (algebra1 103, algebra2 209) and 672 in the secure tests (District DOL 2 576, Honors polynomials and radicals 96). 740 have two options.

## How it works today

- **Shared options.** `generatePathInstance` (`functions/shared/pathQuestionGeneration.mjs:782`) shuffles `question.choices` with the random stream that drew the numbers. Its seed is the family id, the caller's seed key and the generator version. A question with no generator returns before that line, so nothing in it is shuffled. All 672 secure boxes are of that kind.
- **A box's own options** (`responseFields[].choices`) are never touched.
- **Grading is by id, not by place.** The browser gets each option under a runtime id. That id is a hash of the question, the visible options **in order**, the author's id and **the option's index** (`functions/lib/mathPath.js:287-325`). The stored key becomes the same hash.

So simply reordering the list would change every id. A caller that draws again when it grades would then mark a right answer wrong if the question was opened before the deploy.

## The change: move what is shown, not what is graded

1. `mathPath.instantiateQuestion` works out an order for each box that is not exempt and writes it beside the box as `choiceOrder`, for example `[2, 0, 1]`. The options stay in the author's order.
2. `normalizeResponseFields`, the one place that builds the public copy, makes the ids as it does today and then puts the options in that order. `choiceOrder` is not sent to the browser.

**The seed** is the family id, the caller's seed key and the box's own list. The same issued item always gives the same order. Two boxes in one question with the same list get the same order, so a column of them reads alike. The numbers drawn and the shared options do not change.

**Why grading stays right.** Ids and private grading are what they are today, byte for byte. A test will hold that: for every box, the private grading with and without the order must be identical. The sweep then sends each option back through the server's grader.

**Forward only.** A stored item has no `choiceOrder`, so it is shown as before. A Live Challenge round, a dry run or a teacher's preview open during the deploy is still graded right, because the ids did not move. This change needs no "nothing open" release step of its own.

## Who draws, and whether each should shuffle

| Caller | Stored or drawn again at grading | Shuffle? |
| --- | --- | --- |
| My Math Path | stored | yes |
| Course Test, Retest, Corrections | stored | yes |
| Exam simulation | stored | yes; none of its banks has such a box today |
| Live Challenge round, progress and dry run | drawn again from the same seed | yes; one order for the whole room |
| Teacher's Test preview | drawn again from the same seed | yes; it shows what a student sees |
| Assignments (`src/problemGenerator.js`) | drawn again in the browser on every open | **no**: an assignment already begun would change order. It does not use `instantiateQuestion`, so it is not reached |
| Teacher's simulated Path (`src/platform/simulation/teacherPathRuntime.js`) | in the browser | not in this cut: it has its own copy of the public payload. Its options would stay in the author's order |

## The exemption rule

It reads only the box's option labels, with capitals and end punctuation ignored. A box is left alone when one of these is true:

| Rule | Boxes | Families | What the bank holds |
| --- | --- | --- | --- |
| Every option is a bare Yes, No, True or False | 250 | 15 | Yes / No; three written No / Yes |
| Two options, the second being "not" and the first | 197 | 2 | Function / Not a function |
| Every option is a relation symbol | 128 | 1 | < ≤ > ≥ |
| Every option is a single letter, in alphabetical order | 128 | 2 | x / y |
| Three or more options that count upward | 4 | 4 | 0 / 1 / 2 (three); no, exactly one, exactly two solutions |
| An option closes the list (all, none, any, both or neither "of the above/these", or a bare "both" or "neither") | 1 | 1 | Both candidates |
| Never, sometimes, always, in that order | 0 | 0 | none today; held for later content |

**708 boxes are left alone and 276 shuffle.** (The first draft said 705 and 279: it missed three lists written 0 / 1 / 2.) All 276 are in the Path banks, and 267 of them have the right option first today. Every exempt box is listed in `docs/handoffs/lanes/box-options-shuffle-build/exempt-boxes.tsv`.

These shuffle on purpose:
- "Yes, because…" and "No, because…" sentences: the reason is what is read.
- Increasing / Decreasing, Left / Right, Valid / Extraneous and Student A / Student B: the bank writes each pair both ways round, so it relies on no order.
- Down / Up and Downward / Upward: always written in that order, which is not the usual one, and the right option is always first. I read that as the key being written first, not as a convention.

**What this means for the secure tests: with these rules nothing in them moves.** All 672 of their boxes fall under the first four rules.

**Shuffling would not cure District DOL 2 in any case.** In all nine of its boxes the answer itself is the same in all 64 versions, not only its place. For example, `mm_district_dol2_q12` is always Function, Not a function, Function. A student who meets the item again can repeat the words. That is a content matter for whoever owns that Test. In the Honors box the key does vary: No in 71 versions, Yes in 25.

## Files

- `functions/shared/boxOptionOrder.mjs` (new, server only): the rule and the order
- `functions/lib/mathPath.js`: `instantiateQuestion` and `normalizeResponseFields`
- `tests/platform/boxOptionOrder.test.mjs` (new), and one emulator case that issues and grades a My Math Path item
- ledger rows for the two source files, and a lane note

`pathQuestionGeneration.mjs` is **not** touched, although the brief names it. It is also in the browser's bundle and draws assignments. No bank content changes, so the course release identity should not move: it is a hash of the content. Nothing under `src/` changes.

**LIVE-CHALLENGE-LEVEL-NOT-ASKED:** no line and no file in common. Its four draws call `mathPath.instantiateQuestion`, so they get the order without an edit. The answer-checker lane's CHECKER-FIXES, FORM-RULES and shape-guard patches do touch `mathPath.js`; I have not compared lines.

## The lanes lead's answers

1. Function / Not a function, < ≤ > ≥ and x / y stay as they are, with Yes / No and the counts.
2. The teacher's simulated Path stays out of this cut. Finding: it will keep showing the author's order.
3. The Honors box below goes to the answer-checker lane.

## A separate fault found on the way: one secure Test box can never be marked right

In the Honors unit test, `a2h_pr_synthetic_quartic` asks "Is x + 3 a factor of P(x)?" with Yes and No. The stored key is the label ("No"), but the server looks for the option's id ("no"). **Neither option is accepted, in all 96 versions that have the box.** A fully right answer scores 0.667. The cause is `choiceField` in `scripts/content/algebra2HonorsPolyRadicalsTest/kit.mjs:122`. The existing test compares labels and never sends the option back.

Evidence: `docs/handoffs/lanes/box-options-shuffle-build/secure-factor-box.out.txt`. This lane changes nothing here. Whether a student has already been graded on it I cannot see.
