# LETTER-ALONE-FINISHES (fix B)

> **READY, 25 December, 17:38 UTC.** Everything that ran, with counts: `docs/handoffs/lanes/solver-anywhere-design.md`, "READY ON MAIN".

> **THE OWNER'S YES, in the lanes lead's chat, 25 December, 16:02 UTC (O9, first half): this rule as cut, 1 times the letter not finished either. The yes to merge is still asked by number.** **On main `bbd2fce5a9fd` (25 December) both files apply as they are,** same sha256, ledger exit 0 on each and over both in one step: trees `3da6e44c72ec`, `fc48cf5e9e0d`. The owner's question: "An equation counts as solved only when the letter stands alone. So w + 0 = 5, w/1 = 5, −(−w) = 5 and 1·w = 5 are not finished yet. Yes or no." Runs and the written option for 1·w: the status page, `docs/handoffs/lanes/solver-anywhere-design.md`.

> **On the firm base `0ebb7031917e` (tree `62ee00308b54`, 24 December) both files apply as they are,** same sha256, ledger exit 0: trees `2810bf5eb888`, `3956f3cce425`; own tests and the order test 80 of 80. No long run there.

> **On main `8397800f19fe` (#988, 24 December) both files apply as they are,** same sha256, ledger exit 0: trees `8ce66cb1f13c`, `56400cbdfecd`; on the thirteen there `4d3cf1593b42`, `17073ab3cfff`. Runs: `../restack-8397800f/README.md`.

> **On main `45f9341d7e24` (#954, 24 December) the words file is cut again: `7dd52be29e406175a2f2bfea00798aa568a59b039c68c06ccc5ed1d5f3b9977d`** (it replaces `6cda862d4f9a`). #954 added a record to the same ledger file; ours are joined to it, and no line of code or test changed. `LETTER-ALONE-FINISHES` is the same file, `7dcef7d59c60`. Trees: on main `b6f50354927a`, `c91e8d8ea06b`; on the thirteen `18bb93b3faf9`, `6fd1187bf8a2`. Ledger exit 0. Runs: `../restack-45f9341d/README.md`. **Audit two CONFIRMED it, 11:46 UTC;** the pair's conditions stand: the owner's yes to the wider rule, and the long runs. The table below is the cut before.

> **On main `498674247c56` (24 December) both files apply as they are,** same sha256, ledger exit 0: trees `c2b9f034c277`, `730f290e9853`; on the thirteen there `74219741aee1`, `cbb352b3b558`. Their long runs are on that main: `../restack-49867424/README.md`.

> **BOTH FILES CUT AGAIN, 23 December, on main `5083a3cd6aac`, for audit two's two changes** (its verdict on the 20:24 cut: TAKE WITH CHANGES). `3f9f5fec53fa` and `66224dc54f1a` are dead. The marking rule is not touched. **Audit two CONFIRMED both files, TAKE, 21:48 UTC,** once the owner says yes to the wider rule and the browser list, emulators and platform suite are green. Its own click-through on this cut passes. It did not rebuild the two trees on the thirteen.
>
> | | sha256 | Tree on main | Tree on the thirteen |
> |---|---|---|---|
> | `LETTER-ALONE-FINISHES` | `7dcef7d59c60d27e51607ca4da5723ca601b2cb1acbafc1055476c7d9453f523` | `15504b851223` | `a4a14f610336` |
> | `SOLVED-BOARD-WORDS-AFTER-LETTER-ALONE` | `6cda862d4f9a845ab88f6917296d5f734c5484afac552083c84460f3416dbf99` | `bb702a73272c` | `ef50b485e253` |
>
> 1. **The sentence is true mathematics.** After −(1/4)w = 12 times −4, kept as written, it read "−4 · (−)(1/4) w"; it now reads "−4 · (−(1/4) · w)". 236000w read "2.36e+5w"; it now reads "236000w". The side is written from its parts, not mended with text searches. A new test writes 6,000 made-up sides and reads each back as mathematics: every one equals its side (outside the test, three runs of about 59,000, 0 wrong). Audit two's four stored forms are in the test by name.
> 2. **`systemsBackSubstitutionStall.test.mjs` is green again, and not edited.** The words patch had moved the line it holds. The line keeps its shape, and the closed question is asked inside it (`unlessClosed`).
>
> **How the red test was missed:** I ran a ring of tests I had chosen around the pair (467), not every test that names a file I changed, and said "pass" without saying the ring was chosen. From now on every `tests/platform` and `tests/tools` file that names a changed file is run before a cut is reported. **Here: all 288 such files and `switchLedger.test.mjs`, 3,355 tests, 0 fail, exit 0 (21:24 UTC).**
>
> **Red without it:** the old writer turns 2 tests red; the bracket after a sign taken out, 1; large numbers left as they were, 2; the old closed-question line, the stall test; the closed question not asked, 1. Ledger exit 0: each file on its parent, on main and on the thirteen, and the one-pull-request form with the alternative records. CI's tool-test job with its plain checks: 21 of 21 commands exit 0; first load against `5083a3cd6aac`: 0 files differ in content (21:29 UTC). Still to run: the browser list, emulators, platform suite and click-through.
>
> **From the 20:24 cut, kept:** the side is named as the board draws it, "−2w + 3w", not "−(2w) + (3w)"; a closed question is not told its letter is "not alone yet".


> **On main `7ce89961f5ce` (#951, step credit is for progress; 23 December, 19:25 UTC): the words patch is cut again.** `SOLVED-BOARD-WORDS-AFTER-LETTER-ALONE` is now sha256 `997881f8c412867524fb6c5b35095fb66d7a0238575fadd8ba825cad604f4f37` (it replaces `8ca1e400c053`). Main created the ledger record this patch also created; its rows and ours are joined. No other line of ours changed. `LETTER-ALONE-FINISHES` is the same file, `cebaa97c8c26`. Trees: on main `8ad221f1845a`, on the thirteen `248e14227899`; ledger exit 0. The table below is for the older main.
>
> **Audit two CONFIRMED both files, TAKE, 23 December 20:05 UTC**, once the owner says yes to the wider rule and CI's browser jobs are in. About 6,000 random equations gave 217 boards the rule holds open; the last Simplify earns credit on all 217. The files also apply on main `5083a3cd6aac`: tree `427f3f89461f`.
>
> **Clicked through in the browser** (what audit two asked for; main `5083a3cd6aac`, CI's fonts, made-up student, `click-through.mjs`): `3w + 9 = 2w − 16`, take away 9, take away 2w, cross out the pair on the right.
>
> | | With this rule | Main today |
> |---|---|---|
> | Board `−2w + 3w = −9 − 16` | "w is not alone yet: the left side is −(2w) + (3w). Use Simplify to finish that side." (`board-laptop.png`) | "The requested variable is isolated. The equation is solved; further simplification is optional." (`board-laptop-today.png`) |
> | Credit there | 67% | 67% |
> | After combining to `w = −9 − 16` | 83%, the step earns 1 of 1, no try spent | the same |
>
> Both credits were stored by the made-up server, which runs the real marking code.
>
> **A small flaw in our words, seen here:** the message writes the side as "−(2w) + (3w)", the board as "−2w + 3w". The brackets come from how a placed move is stored. Mended above, with the other words flaw (a finished question opened again).
>
> **Does #951 meet the rule here?** It pays a step for progress; we decide when a board is finished. They meet at the last Simplify our rule asks for, and **that step earns credit**: `3w − 2w` to `w`, `(−3w + 5w)/2` to `w`, `(1)(w)` to `w`, and in a formula `(1)(h)` to `h`. Read from main's own `stepProgress` with our `isSolvedEquation` (`step-credit-probe.mjs`, run from a checkout with both). Tests, main's six changed files with ours: 204 pass, 0 fail.


**It changes marks, and it is wider than the owner's words.** His Q254, 23 December 2026, "Accept 253 and 254" (`docs/commercial/owner-decisions.md` at `7f2d1ef69`), says an equation is not solved until like terms are combined. This rule asks for the letter alone as written. So 1w = 5, w/1 = 5, w + 0 = 5 and −(−w) = 5 no longer finish an equation either, and his words do not cover those. The lanes lead has put them to him.

**Two things his question should also say (audit two, 23 December):**
- **Formulas are covered.** d/r = (rt)/r is finished today and would not be. No built-in lesson, question bank or demo lesson solves a formula on this board (counted 23 December); one sample file does, `SAMPLE_MERGED_FUNCTION_INVESTIGATION_ALGEBRA_QA.json`. So this reaches questions teachers make.
- **The board writes one of those four itself, on ordinary work.** To solve A = ½bh for h, a student multiplies by 2 and divides by b, and the board shows 2A/b = (1)(h). The same for ½x = 5, times 2. Today that is finished. With the patch the board says "h is not alone yet: the right side is 1 · (h). Use Simplify to finish that side.", and one Simplify finishes it. None of the 52 built-in lesson questions ends there.

If he does not want that, a side of 1 times the letter can be let through; the other three forms stay as he decides. Not built.

**LAND WHEN NO CLASS IS WORKING AND NOTHING IS DUE THAT NIGHT.** A page opened before the change still says "solved" and lets the student submit; the server then does not mark it right, and it spends a try. On a question that allows one try, that is the only try.

**Audit two: TAKE, both patches, 11:31 UTC on 23 December** (`cebaa97c…` and `8ca1e400…`), once the owner says yes to the wider rule and CI's checks on the new main are in. It had withdrawn its first TAKE at 09:57 UTC, rightly. CI also runs `node --test tests/tools/*.test.mjs`, which neither of us had run, and patch 1 turned three of its 2,029 tests red. **Patch 1 is cut again** (below): the rule's code is byte for byte the same; three expectations move, each with its reason beside it, and there is a new test for formulas. Still owed before it lands: CI's checks on the new main, the owner's yes to the merge by number, and the integrator's go-ahead for `functions/shared/algebra/algebraAstEngine.mjs`.

## Two patches, in this order (main `2e9ff54b9927`)

| | Patch | Tree on main | Tree on the thirteen solver cuts | sha256 |
| --- | --- | --- | --- | --- |
| 1 | `LETTER-ALONE-FINISHES`: the rule. **Cut again 23 December, 10:30 UTC** (was `c78b921aa4dd…`) | `da5e95a58720` | `ac885057df3b` | `cebaa97c8c26d8fae8ceeb70c36361fbf5417674e988500d6e74a323a6559e06` |
| 2 | `SOLVED-BOARD-WORDS-AFTER-LETTER-ALONE`: what is kept of the words patch. The same file | `679f8d342219` | `058ce44ea56f` | `8ca1e400c053bc4072d6b3eab0f65d0c8877575b00aff9f973c1d3fd09b80cd0` |

**On main `c9734b4b6bbe`** both apply as cut, ledger exit 0: trees `7a25df510165` then `c2666f4d5aca`; on the thirteen there, `44ef77dd8d6e` then `665f8c55acf5`. `tests/tools` with both: 2,029 of 2,029, exit 0; their own tests 10 of 10.

**How they can land:** as one pull request or as two, in this order, on main alone or on the thirteen solver cuts. In one pull request together with the thirteen, they also need that chain's `ALTERNATIVE-ONE-PULL-REQUEST-LEDGER-RECORDS.patch`; that join was last tried with the earlier cut.

## Existing checks it edits

Main's own copy of the two files, on patch 1: exit 1, these three tests red and no other. With the new copy: exit 0, 54 of 54.

| File and test | Old | New | Why |
| --- | --- | --- | --- |
| `tests/tools/literalWorkspaceSharedGrading.test.mjs`, "an old workspace key that cannot be read back…" | F = 9/5 C + 32 solved for C and kept as written, (5/9)(9/5 · C) on one side, is right | it is not finished; simplified, it is finished and right | C is not alone |
| `tests/tools/stepAlgebraSharedGrading.test.mjs`, "equation: the budget admits every state…" | (3x + 6 + 2 − 8 + …)/3 = 5 is right | not finished, but read, and named as what is left. x beside a side of ten terms is right, and a wrong one is wrong | what it guards is that ten terms are read; the new form shows that and one thing more |
| the same file, "legacy responses: an old key…" | d/r = (rt)/r and (0.7t)/0.7 are right, as are two others | those two are not finished, and right once simplified; the two others are right as before | the letter is not alone |

**Old saved answers.** The first and third also guard that an old answer the server cannot read back is never marked wrong later. Those lines are unchanged and run again. Shown to hold: made to read such keys, the server's code turns both tests red.

Each ledger exits 0 against its parent. Patch 1 stands alone; patch 2 is words only and needs patch 1. `../solved-board-words/` is withdrawn (the lead's word, 23 Dec 01:51 UTC): do not land it.

## It ends a live fault in Solver Race

A race is marked by its own marker, `gradeSolverRaceRelation`, which always wanted the letter alone. The board did not: it called (10x − 5x)/5 = (9 − 24)/5 solved, sent it by itself, and the race marked it wrong. Audit two found it. **Patch 1 alone cures it.**

- Over every kind of equation round, 12 of each, moving the letter to either side and clearing a minus sign either way: main calls 516 boards solved and would send them all, and the race marks 220 of them wrong. With patch 1 none of the 220 is sent; the other 296 still are, and are right. (The first count, 62 of 353, never cleared the sign with × −1.) The test holds that the board and the race agree on every one.
- On the race's own page, three rounds: on main each was sent and marked wrong. With patch 1 each waits, says what is left, and is sent and marked right once simplified.

**A correction:** I had written that the grader marks both race kinds right. That is the lesson's grader, not the race's.

## What is kept of the words patch, and what is dropped

Kept: the sentence for a finished board that says what the other side still holds (w = −9 − 16 can still be simplified; w = −25 cannot). Added from audit two: 2x + 3y = 6, whose target is a form, is no longer called "isolated"; the race test asks the race's own marker.

Dropped, because the owner's rule makes them untrue: "The left side simplifies to w, so the equation is solved. You can still simplify…, but it is optional", its DOL and test version, and the changed sentence after a Rewrite tool. A board with the letter not alone now says patch 1's words, in classwork and on a DOL alike. Audit two's change 2 (no "optional" where final form is asked) falls away with them.

## The rule

| The board | Today | With this patch |
| --- | --- | --- |
| 3w − 2w = −25 | finished, marked right | not finished; Submit is not offered |
| (−3x + 5x)/2 = (−14 + 18)/2 | finished, marked right | not finished; Submit is not offered |
| 1w = 5, w/1 = 5, w + 0 = 5, −(−w) = 5 | finished, marked right | not finished; Submit is not offered |
| w = −9 − 16 | finished, marked right | the same |
| (w) = −25 | finished, marked right | the same |

A question that asks for simplified final form took 3w − 2w = −25 too, and no longer does.

## The words

"w is not alone yet: the left side is 3w − 2w. Use Simplify to finish that side." It shows after a move and stays under the board, with verdicts shown or withheld.

## How much changes

- **Built-in lessons: 20 of the 52** Step Algebra questions that open this board can reach a finishing board that no longer counts. All 20 are named in the tests.
  - 13 do when each step is kept as written.
  - 7 more do when the letter is moved to the other side and its minus sign cleared last by multiplying by −1: `m3l1-wu-1`, and `tg-u6-q1`, `q2` and `q3` in both Thanksgiving packets. Audit two found them; the test now walks that way too.
  - Walked again on 23 December with one more route, a fraction cleared by its denominator: still 20.
- **What was not said before:** the walk covers equations in one letter. Formulas are in the two points at the top.
- **Solver Race:** no mark is lost; see above.
- Every such board has a way on: Simplify takes the letter there, and the work is then marked right. For a sum over a number, like (−3x + 5x)/2, Simplify offers no part to press; the student types the whole side, under "Or type a simpler version of".
- **To improve later, not a condition (audit two):** on (5x − 3x)/2 = (−14 + 18)/2 the words mean the left side, but Simplify highlights only the right side's fraction. It should point at the side the words name.

## Work already stored: forward only

- A finished question is never marked again: another delivery writes nothing.
- "Apply Corrected Grade" and the operator's regrade only raise a grade, so neither can lower one.
- A teacher who opens an old answer of this kind in the Response Inspector will read that the current grader disagrees with the original one. The grade stays.

**Does anything mark finished work again by itself? No** (audit two's question; every caller of the server's marker read, 23 December, 11:32 UTC, on `c9734b4b6bbe`):

| Where the server marks | Finished work |
| --- | --- |
| A submission (`submissionIngestion.mjs`) | a finished question writes nothing on another delivery (tested here) |
| A deadline (`responseCheckpointFinalizer.mjs`) | skipped if the question is finished, or has any try since the work was saved |
| Recovering a lost draft (`workspaceDraftRecovery.mjs`) | only a question with no try at all |
| The Response Inspector's replay | shows the two results; "Apply Corrected Grade" only raises (tested here); "restore automatic" puts back the stored score, it does not mark again |
| The operator's regrade script | only raises (tested here) |
| A Recovery | marks its own answers when it is submitted, once |

Read, not run, except where it says tested. Secure tests were looked at for a second marking and none was found; that code was searched, not read through.

**One thing a student may see (read in the code, not opened).** A finished question reopened with 3w − 2w = −25 on its board still has its mark, but the line under the board says "w is not alone yet: … Use Simplify to finish that side.", because that line does not ask whether the question is closed. Words only. **Mended** in the cut at the top.

## Work in progress

- Work saved but not submitted when this lands is marked by the new rule, a deadline that submits it included.
- The page opened before the change: see the top.

## Checks

- **The new cut:** its own tests 6 of 6; the two `tests/tools` files 54 of 54. A 1 let through before the letter turns the formula test red. CI's "Tool tests, audits, builds and lint" job, step by step on both patches: all 21 commands exit 0 on `2e9ff54b9927`. Queued on `c9734b4b6bbe`: the same job, the platform suite, 72 of CI's browser jobs and all 38 emulator suites.
- The results below are the earlier cut's; the code is the same.
- On `44403d0d`: patch 1, 5 tests pass and 12 of 12 planted faults go red, audit two's two among them. Patch 2, 4 tests pass (9 of 9 faults on the earlier cut). Lint 0.
- On the earlier cut, same code: the 289 test files nearest the rule, 3,070 of 3,070; first load by content 0 / 0 / 0; in a browser behind a network block, the two equations at 1366 and 390 and the race rounds. The race page tried `apis.google.com` four times; all refused.
- **The long suites, on `44403d0d` with both patches (tree `7757206b5b9a`), 03:21 to 04:15 UTC on 23 December: every one exit 0.** Lint, manifest (280 = 280, identical), build, first-load budget; first load by content, no file changed; platform 22,168 tests, 22,166 pass, 0 fail, 2 skipped (the two real-callable tests that skip on main too); grade authority 14 of 14; canonical persistence 35 of 35; classroom regrade 7 of 7; path release 4 of 4; challenge finish 699 of 699. Not run with patch 1 alone, nor on a newer main.

**Pictures:** `board-laptop.png` and `board-laptop-today.png` are drawn in CI's fonts. `finishing-a-side-phone.png` is older and drawn in Inter: it shows the words, and is no proof that anything fits.
