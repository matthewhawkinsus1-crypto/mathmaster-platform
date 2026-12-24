# Five ASVAB questions put right

**Every patch here waits for the owner's yes.** ASVAB questions reach a student by three routes, and the fixes arrive differently on each:

- **College & Career practice tests** take them with the next functions deploy. An exam already open can get the new wording in its next question.
- **ASVAB practice in My Math Path** keeps the old questions, wrong answers included, until a root administrator presses "Refresh ASVAB release" after the deploy. An earlier version of this page said there was no publish step. That was wrong, and so are the notes inside the patches that say only "with the next functions deploy".
- **Exam practice inside an assignment** is a copy. When a teacher prepares it, the server copies the question into the assignment, answer and all. After the deploy a newly prepared assignment gets the new question. A copy made before keeps the old one, wrong answer included, and neither the deploy nor the refresh button changes it. The answer-checker survey lane found this. Its patch `PATH-BANK-KEYS-SENTENCE-LABELS.on-df50a21a8.patch` holds a read-only search for old copies of ASVAB-1 and ASVAB-5, for the owner to run, and how a teacher repairs one.

Nothing already marked is marked again. No content-fixes patch touches any of the five.

## ASVAB-1-ACROSS-A-BRACKET: a wrong answer was marked right

`8_8C_solve_across_a_bracket`, in all 988 versions.

| | Before | After |
|---|---|---|
| Question | Solve 7x + 72 = 11(x − 4). | the same |
| Marked right | 18 | **29** |
| Other options | 72, 44, 7 | 116, 44, 7 |
| Solution | "so x = 18" | "so x = 29" |

Check: 7 × 29 + 72 = 275, and 11 × (29 − 4) = 275.

## ASVAB-2-SECOND-DRUM: no option was right as printed

`8_7A_second_drum_of_the_same_height`, every version.

| | Before | After |
|---|---|---|
| Question | A drum of radius 4 cm holds 128π cubic cm, and a second of the same height has radius 7 cm. What does the second hold? | the same |
| Options | 392, 128, 1568, 8 | **392π**, 128π, 1568π, 8π |

The option marked right is the same one.

## ASVAB-3-FRACTION-QUOTIENT: two right options, once in 3,394 versions

`6_2E_fraction_written_as_a_quotient`. "Which division has the same value as 4/2?" offered 4 ÷ 2 and 4 − 2, which are both 2. That one version is left out. Nothing else changes.

## ASVAB-5-LEAST-NEGATIVE: a wrong answer was marked right

`6_2D_least_of_four_negatives`, in every version.

| | Before | After |
|---|---|---|
| Question | Which of these negative values is the least? | the same |
| Options | −303/4, −76, −47, −13 | −305/4, −76, −47, −13 |
| Marked right | −303/4, which is −75.75. The least was −76. | −305/4, which is −76.25 and is the least |

The solution always said the fraction is "a little below" the whole number. It is now.

## ASVAB-6-ANGLE-BESIDE: the question did not say which angle

`8_8D_third_angle_from_an_exterior_one`, every version.

| | Before | After |
|---|---|---|
| Question | An exterior angle of a triangle measures 104° and one remote interior angle is 62°. What is the third interior angle? | …What is the interior angle **beside the exterior one**? |
| Options | 42, 104, 14, 76 | the same |
| Marked right | 76 | 76 |

Two angles are unknown, 42° and 76°, and both were offered. Either could be "the third".

There is no ASVAB-4. It held questions the content-fixes lane is working on, so they went to that lane as findings.

## Which file for which order

| If this is on the branch | Take |
|---|---|
| `main` alone | ASVAB-1, 2, 3, 5, 6, in that order. Each needs the one before it. ASVAB-1 can go alone. |
| the content-fixes patches, 1 to 13 in the cut of 01:50 | ASVAB-FIVE-OVER-CONTENT-FIXES, the same five in one |

I tried both orders, these five first and then the lane's 21 patches, and the reverse. The files come out the same. Only the switch ledger's record of this bank clashes in the first order, and it is rebuilt with `--write-pending`.

**Checked against each of that lane's patches**: 1-LESSON-MARKING, 1-PATH-MARKING, 1B, 2-COURSE, 3-WORDING, 4, 5, 2-EXAM, 3-TO-5-EXAM, 6 to 10, 11-HINTS-SAT-1 to 5, 12 and 13. I compared each question before and after every one. None changes any of the five. ADDITIVE-INVERSE-QUESTION and HINTS-GRADES-6-TO-8 hold grades 6 to 8 course questions only.

## Found on the way, for the integrator

**On `main`, five ASVAB limits are in the draft and not in its script** (`scripts/author-asvab-mk.mjs`). Running that script and rebuilding would drop all five without a word, and let two right options back in. CONTENT-FIXES-2-EXAM puts them in the script. Until it lands, nobody should rebuild ASVAB from the scripts. These patches keep all five.

## Proof

Each test was run without its fix, and was red.

| Patch | Its test |
|---|---|
| ASVAB-1 | solves the printed equation, 400 versions; the server marks every option |
| ASVAB-2 | works the volume, π and all, 400 versions; the server marks every option |
| ASVAB-3 | walks all 3,393 versions |
| ASVAB-5 | reads the four options as numbers, 200 versions; the server marks every option |
| ASVAB-6 | works the angle from the question, 100 versions; the server marks every option |
