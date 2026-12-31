# Audit of lane 13c: moving examples, Algebra 2 polynomials and radicals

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
- **Made-up students,** with a matcher of my own that works each answer out as a number, so roots, fractions and powers count, and letters may be renamed: 400 students, about 146,000 looks. One example fails, for 9 of the 400.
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
