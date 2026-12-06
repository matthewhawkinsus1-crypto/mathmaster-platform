# DOL #5 STAAR Format Practice (Algebra I and Algebra I Honors)

Written by `scripts/content/build-algebra1-dol5-staar-formats.mjs`. Do not edit
this file or the two JSON files by hand: edit the builder and run it again.

## What it is

Practice on the nine DOL #5 TEKS (A.2A, A.2C, A.2I, A.3A, A.3C, A.3F, A.3G,
A.5A, A.5C) in STAAR's answer formats other than typing, so students meet
the formats before DOL #5 (week of Dec 7, 2026) and STAAR:

- **multiselect**: "Select TWO correct answers";
- **drop-downs in a sentence**: choose from each menu to complete the statement;
- **tiles into boxes**: move numbers and symbols into an inequality, a system
  or a fraction;
- **match table**: one choice in each row (true/false, in or not in the
  solution set, number of solutions).

Every question uses one of these formats; there is no plain multiple choice
and nothing typed. Each format appears at least three times, across the
TEKS. Every wrong choice is one real mistake, and the question names it when
a student makes it. Every student gets their own numbers. Numbers in a
drop-down or a tile bank are listed least to greatest, as on STAAR, and the
wrong choices fall on both sides of the right one, so the right answer is
not in the same place for everyone. One Practice
section: immediate feedback, hints, 3 tries, and a worked solution with a
"Watch out" line.

- `Algebra1_DOL5_STAAR_Format_Practice.json`: 14 questions.
- `Algebra1_DOL5_STAAR_Format_Practice_Honors.json`: 18 questions (questions 1,
  4 and 7 are harder versions; 15–18 are extra).

For an Honors class, Review follows the platform's Honors rule and puts three
audited SAT items (typed answers) in place of questions 10, 11 and 14. Every
format is still used at least three times. The teacher sees the swap in
Review.

## Needs PR #709 first

The four formats are the **Answer Formats** tool (`responseFormats`) from
PR #709. **Deploy #709 before importing either file.** On a build without it,
Pre-Flight does not know these questions.

## Pairs with the DOL #5 Review

The DOL #5 Review (PR #706: `Algebra1_DOL5_Review.json` and its Honors file)
practises the same TEKS with typed answers and graphs. This assignment is
the other half: the same skills in STAAR's other formats. Assign it after
the Review, or alongside it.

## Regular

| # | TEKS | Format | Question id |
|---|---|---|---|
| 1 | A.2A | tiles into boxes | `dol5-staar-q01` |
| 2 | A.2C | multiselect | `dol5-staar-q02` |
| 3 | A.2I | tiles into boxes | `dol5-staar-q03` |
| 4 | A.3A | drop-downs in a sentence | `dol5-staar-q04` |
| 5 | A.3C | match table | `dol5-staar-q05` |
| 6 | A.3C | multiselect | `dol5-staar-q06` |
| 7 | A.5A | drop-downs in a sentence | `dol5-staar-q07` |
| 8 | A.5A | tiles into boxes | `dol5-staar-q08` |
| 9 | A.5C | match table | `dol5-staar-q09` |
| 10 | A.5C | drop-downs in a sentence | `dol5-staar-q10` |
| 11 | A.2I | multiselect | `dol5-staar-q11` |
| 12 | A.3F | match table | `dol5-staar-q12` |
| 13 | A.3G | drop-downs in a sentence | `dol5-staar-q13` |
| 14 | A.3A | tiles into boxes | `dol5-staar-q14` |

## Honors

| # | TEKS | Format | Question id |
|---|---|---|---|
| 1 | A.2A | tiles into boxes | `dol5-staar-q01-honors` |
| 2 | A.2C | multiselect | `dol5-staar-q02` |
| 3 | A.2I | tiles into boxes | `dol5-staar-q03` |
| 4 | A.3A | drop-downs in a sentence | `dol5-staar-q04-honors` |
| 5 | A.3C | match table | `dol5-staar-q05` |
| 6 | A.3C | multiselect | `dol5-staar-q06` |
| 7 | A.5A | drop-downs in a sentence | `dol5-staar-q07-honors` |
| 8 | A.5A | tiles into boxes | `dol5-staar-q08` |
| 9 | A.5C | match table | `dol5-staar-q09` |
| 10 | A.5C | drop-downs in a sentence | `dol5-staar-q10` |
| 11 | A.2I | multiselect | `dol5-staar-q11` |
| 12 | A.3F | match table | `dol5-staar-q12` |
| 13 | A.3G | drop-downs in a sentence | `dol5-staar-q13` |
| 14 | A.3A | tiles into boxes | `dol5-staar-q14` |
| 15 | A.2A | match table | `dol5-staar-q15` |
| 16 | A.2C | tiles into boxes | `dol5-staar-q16` |
| 17 | A.5C | multiselect | `dol5-staar-q17` |
| 18 | A.3G | tiles into boxes | `dol5-staar-q18` |
