# Audit of lane 13c: moving examples, Algebra 2 polynomials and radicals

## The last cut, 31 December, 10:15 UTC: TAKE on all eight

**Read:** `a83d99803`. **No change is owed.** It sits on track 13's 01 to 21 as at `75dd434000`, tree `fcb982075cc0`, which its own auditor has passed (TAKE). Every tree was rebuilt here from the files.

| Patch | sha256 | Tree after | Verdict |
| --- | --- | --- | --- |
| 01, Factoring | `573a86825c62` | `2fbd1bcf2f00` | **TAKE** |
| 02, Remainder and Factor | `2b09c26b833f` | `271f80d18670` | **TAKE** |
| 03, Radical Expressions | `0f9a6921078c` | `c088731f0295` | **TAKE** |
| 04, Rational Exponents | `b1f08c7594d6` | `cd0164c87fb1` | **TAKE** |
| 05, Radical Equations | `9b83898c8a82` | `d46c61befaf7` | **TAKE** |
| 06, Honors 1, nth Roots | `84e879bb0f60` | `2f8d0f0a5c48` | **TAKE** |
| 07, Honors 2, Operations | `839f3a041e1b` | `ea84116ebe72` | **TAKE** |
| 08, Honors 3, Rational Exponents | `6625aec3abde` | `3c3f89c41702` | **TAKE** |

- **By hand:** every new or changed problem solved before I opened the lane's answer. All agree, so all 261 do. Every changed line, reason and Spanish sentence read. The 61 division tables are right, by a program of my own.
- **What an example can give away:** 400 students with an assignment each, about 146,000 looks, by value, letters renamed, typed roots read. I looked at every example a student could be shown, not only the first. Nobody sees their own problem, or their own answer as the result of a step. What is left is a number met by chance inside a line.
- **The older guard's misread spellings no longer matter here:** the base has the patches that mend them. My count reads them all the same.
- **Switch off:** the base's site, byte for byte, 746 files. **Ledger:** 0. Lint: no error.
- **Tests:** the 94 files that name these files or their neighbors, 1,242 of 1,242; the 258 that sweep the source folder, 2,539 of 2,539. None skipped. No test was changed.
- **Breaks of mine on this tree:** 12 red, each for its own reason. A wrong number in a division table and a false line marked for the eye still come out green, as the writers' guide says; I checked both kinds as above.
- **Sealed rig** (start "proved"), with the mathematics' own fonts: all 303 examples at 1366 by 768 and at 360 by 740, 606 of 606 watches passed. The problem and the answer page are whole, and no line leaves its frame.
- **The whole suite, by the lane's word and not seen by me:** `tests/platform` 26,205 of 26,207, 0 failed, 2 skipped; `tests/tools` 2,174 of 2,174.

**Not run:** Safari, Firefox, the emulator suites, CI's other browser jobs, a signed-in student in the whole app. **Still needed before a student sees any of it:** the owner's yes, and a Spanish-speaking teacher's read. The switch is off.

# The cuts before, as read then

## The third cut: the examples are right, and nothing is asked for. TAKE waits for the final tree

**Read:** 31 December 2026, at `c607feb09`, same base (`bbfc6333b9b3`). End tree `b45fa1bb5696`, rebuilt here from the eight files; every sha256 as the lane lists it. Lessons 4, 6, 7 and 8 hold the same examples as the second cut.

- **Ten examples differ.** Their problems solved by hand first: right. Every changed line, reason and Spanish sentence read: right. The three wide lines are shortened; the lane measured them at a phone's width, and I look at them on the rig on the final tree.
- **Give-aways** counted again over all eight, 400 students with an assignment each: no example is a student's own problem or ends on their own answer.
- **I ask for no more changes.** What is left is the first lane's 06, the lane's whole suite on the last base, and my last runs there (near tests, the switched-off site, the changed examples on the sealed rig).

### Three spellings the older guard misreads: these lessons do not depend on it

31 December 2026, on the third cut (`c607feb09`), all eight lessons. A mixed number and a comma in the thousands are in none of the files. A typed fourth root is in some of the lessons' own answers, and the examples do use fourth roots. My own matcher did not read typed cube, fourth and sixth roots either, so **my earlier counts on this page did not cover those answers.** It reads them now, tried on six pairs. Counted again, 400 students with an assignment each: no example is a student's own problem or ends on their own answer, and none writes a typed root's answer on a line. I count once more on the last cut, because the lane has changed some problems since.

The shared by-value test, mended for typed roots at `404faf8c4`, was run again as well, over all eight lessons with 360 students each: nothing changes. It prints one new kind of match, a bare cube root of `x`, which is no answer.

## The second cut: every change I asked for by message is made. No verdict on the sums yet

**Read:** 31 December 2026, 01:07 UTC, at `b0348c118`, on the first lane's 01 to 10 as at `dd9d9f109` (tree `bbfc6333b9b3`, rebuilt here). End tree `df063f8acc49`, rebuilt here from the eight files.

- **The changed and new examples:** 21 different problems solved by hand before I opened the lane's. All agree. I read every changed line, reason and Spanish sentence. All nine faults I named are mended, and so are both of my other remarks. The checker has 0 faults, and the 56 division tables are right.
- **What an example can give away, counted again and better.** My first count, below, spread its 400 students over only 7 assignments. That is too few, because the numbers a student gets depend on the assignment. **Now each of 400 students has an assignment of their own:** about 146,000 looks, by value, letters renamed, exit tickets and warm-ups included. No example is a student's own problem or ends on their own answer. The shared by-value test of track 15 b's auditor, over 120 assignments, agrees.
- **What is left is chance:** a middle line has the value of a student's answer for 1 to 3 in 100 on four questions.

**Still to come before a TAKE:**

1. Three answer lines a little too wide for a phone (found after this cut was made).
2. Four more problems the lane has changed since, on its own finding. I read them in the next cut.
3. The first lane's 06, not yet audited: until it is, the sums can move.
4. The lane's whole suite, and then my own runs once more on the final tree: the near tests, the built site with the switch off, and every changed example on the sealed rig.

# The first cut, as read before

**Read:** 30 December 2026, at `95961547a` of `claude/lane-t13c-moving-examples-algebra-2-polynomials`, folder `slice-patches/moving-examples-13c/`.
**Base:** `0dfd339e0660` with the first lane's 01 to 10 as at `69a312daad`: tree `8b8b101641a3`. That lane cuts its 03 to 10 again, so every tree below will be restated. **This page judges the examples, not the sums.**

## Verdict: TAKE WITH CHANGES

| Patch | sha256 | Tree, rebuilt here | Verdict |
| --- | --- | --- | --- |
| 01, Factoring | `9252912eeb6e` | `6d382c93c44b` | with changes (1, a wide line on a phone) |
| 02, Remainder and Factor | `09076ff306ea` | `e13755611c1f` | with changes (3, small) |
| 03, Radical Expressions | `cffb1ea5241e` | `b0b4214eda9e` | with changes (2, one of them must not ship) |
| 04, Rational Exponents | `e576918b6b97` | `ad5bd8380cbc` | with changes (2, words only) |
| 05, Radical Equations | `c765e017e359` | `04247a5d4d07` | with changes (3) |
| 06, Honors 1, nth Roots | `95ee6a8da1ab` | `90dfbc7e0f32` | with changes (1, words only) |
| 07, Honors 2, Operations | `8d7115d7b641` | `3413c16d9fdf` | **TAKE** |
| 08, Honors 3, Rational Exponents | `72483f99524f` | `b85bfb7d2712` | with changes (3, words only) |

Which examples, and how, is with the lane and the lanes lead. Nearly all of it is an example that says something a question of its lesson asks; two are a phrase that reads wrong, and three are a line a little too wide for a phone. **The mathematics is right.**

**Then owed:** the changed files, on the new base, with their new sums; and the lane's whole suite on that tree.

## What I ran

- **By hand:** all 254 problems, answers written before the lane's were opened. All agree. I read every line, reason and Spanish sentence of the 296 examples and found no false one. A program of my own checked the 56 synthetic-division tables.
- **Made-up students,** with a matcher of my own that works each answer out as a number, so roots, fractions and powers count, and letters may be renamed: 400 students over 7 assignments, about 146,000 looks. One example fails, for 9 of the 400.
- **For some questions a clean checker is not enough** (detail with the owner). I solved those for each student: none is shown their own answer as the result.
- **Breaks:** 12 red, each for its own reason. Two kinds of false line are not seen by the checker, as the writers' guide says: a number inside a division table, and a line marked for the eye. I checked both kinds as above.
- **Switch off:** the base's site, byte for byte, 746 files, so the first load is the base's. **Ledger:** 0. Lint: no error.
- **Tests:** the 94 files that name a changed file, a neighbor, these lessons or the ledger, 1,206 of 1,206; and the 258 others that sweep the source folder, 2,539 of 2,539. None skipped. No test was changed.
- **On the sealed rig** (start "proved", nothing outside answered): all 296 examples played to the end at 1366 by 768 and at 360 by 740, 592 watches, every step finished.
  - Some of the walk's checks failed at first. Four were my busy machine, and pass alone. Two are the walk's own mistake: it expects a formula in every problem, and one problem is all words. That is the first lane's to mend.
  - **On a phone, three answer lines stick out over the edge of their blue frame, by 5 to 8 px.** Nothing is cut off. The walk does not see it; I measured 1,666 lines.

## What I did not run

- The whole suite and `tests/tools`: the lane's run. Safari, Firefox, a signed-in student in the whole app. No server function changes, so no emulator suite.
- No Spanish-speaking teacher has read the Spanish.
