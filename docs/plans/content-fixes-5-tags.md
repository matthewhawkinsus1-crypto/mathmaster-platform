# Content fixes 5: tags match the standard each question asks

**What reaches students:** nothing when this is merged. My Math Path questions change only when the owner says yes to two steps: `npm run deploy:path-admin`, then "Publish certified course Path release" in the admin screen. A teacher re-imports the corrected lesson, or uses "Apply Corrected Question"; a published assignment keeps its own copy until then. A question already issued keeps its own words and grading, and work already marked keeps its mark.

- **Patch:** `slice-patches/CONTENT-FIXES-5-TAGS.patch`, on top of `CONTENT-FIXES-4-EXPLANATIONS.patch`.
- **Banks:** both copies of each bank are equal.

## Proof

Most rows change only the standard or the DOK level a question is counted under.

**Seven Grade 8 questions are rewritten, so their keys are new.** Each was tagged 8.3B, 8.10A or 8.11A but asked for something else, such as a coordinate after a dilation. Now each asks what its standard asks. The old question is gone from new draws; one already issued keeps its own key.

| Question | It now asks | Key |
|---|---|---|
| `mm_gen_8_8_3B_coordinate-image` | which statement about a dilated triangle is true (3 options) | the length is multiplied and the angle stays |
| `mm_gen_8_8_3B_table-coordinate` | the missing side of a dilated figure | `{{bk}}`, which is b times k |
| `mm_gen_8_8_3B_reverse-factor` | the scale factor from two side lengths | `{{k}}` |
| `mm_gen_8_8_10A_translate-point` | the length of a segment after a translation | `{{L}}` |
| `mm_gen_8_8_10A_rotation-table` | an angle after a rotation | `{{b}}` |
| `mm_gen_8_8_10A_reverse-translation` | which transformation reverses the order of the vertices | a reflection |
| `mm_gen_8_8_11A_trend-predict` | which point shows a student on a scatterplot | (practice time, score) |

Each was issued and marked by the server's own grader on 12 draws. The right answer was marked right all 84 times. Every wrong option, or four wrong numbers for a number box, was refused: 288 refusals and no wrong answer accepted.

## A test that works the new keys out

New test `pathRewrittenQuestionKeys.test.mjs`, as audit ten suggested. For the eight rewritten questions it works out the answer from the finished question, its prompt and its table, and not from the generator that wrote the key. The server's grader then has to take that answer and refuse the others, on 25 draws of each. No question or key changed from the cut audit ten passed (`8adae35af667`); only the patches below it did.

## A checker over every course question

New test `pathQuestionChecker.test.mjs`, asked for by the integrator. On 25 draws of every version of every course question it fails on a lost bracket or on LaTeX left showing. On 4 draws of each it marks every option of every choice box through the server's grader: exactly one is right, it is the keyed one, and no two read the same. On all seven versions of the five graph questions that ask for an inverse, it types the inverse and three wrong ones. No question changed from the last cut (`1adaa33aafc0`); this test is the only addition.

## familyVersion and a student's stored mastery

`familyVersion` goes up in the 10 families whose questions change. That changes no student's stored mastery, deletes nothing and marks nothing again. Mastery is stored and scored by standard and `familyId` (`functions/shared/masteryScoring.mjs`), never by version. One place reads the version: the session recap (`functions/shared/pathRecapWithheld.mjs`), to decide whether it may show the answer.

**A changed tag** is different. Work already done stays counted under the old standard. New answers count under the new one. Nothing is moved.

## Release identity

The last commit rebuilds the committed Path release identity with `npm run release:path:build`. Nothing was published.

## Tests that changed with a question

`answerFormKeyLesson.json`, `contentFixesPathMarking.test.mjs`, `thanksgivingPacketAlgebra1.test.mjs`, `thanksgivingPacketAlgebra2Honors.test.mjs`. Each held the exact old text, number or tag of a corrected question and now holds the new one. No test was skipped or loosened.

## Gates

One run covers this patch, the other two of patches 3, 4 and 5, and the three Systems patches: it ran on the tree with all of them. The ledger was checked for each patch on its own.

- `npm run -s test:platform`: 22,292 tests, 22,290 pass, 0 fail, 2 skipped. The two skipped run only against an emulator, and are skipped on `main` too.
- `npm run lint` and `npm run build` exit 0.
- First load is within the baseline: sign-in 133.7 KB, student home 691.0 KB, teacher home 802.1 KB.
- `node scripts/switch-ledger.mjs --base 9fb3b3740 --head HEAD` exits 0.

## Before and after

"The same change" means a sister question the review did not list, corrected with it.

### `teacher-import-jsons/algebra1-module4/T1_L3_Geometric_Sequences_and_Exponential_Functions.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m4t1l3-pr-5` | 91 | standard | `A.9D` | `A.9C` | teks tag |
|  |  | alignments › 1 › code | `A.9D` | `A.9C` |  |

### `teacher-import-jsons/algebra1-module4/T1_L3_Geometric_Sequences_and_Exponential_Functions_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `m4t1l3h-pr-5` | 91 | standard | `A.9D` | `A.9C` | teks tag |
|  |  | alignments › 1 › code | `A.9D` | `A.9C` |  |

### `teacher-import-jsons/algebra2-honors-radicals/L1_nth_Roots.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `a2r1-cw-14` | 16, 121 | alignments › 2 › code | `A2.6B` | `A2.4F` | key too wide; teks tag |
| `a2r1-p-13` |  | alignments | `…"role": "primary"}, {"framework": "teks", "code": "A2.6B", "role": "secondary"}]` | `…"role": "primary"}]` | the same change as the question it matches |
| `a2r1-dol-3` | 16 | alignments | `…"role": "primary"}, {"framework": "teks", "code": "A2.6B", "role": "secondary"}]` | `…"role": "primary"}]` | key too wide |

### `teacher-import-jsons/algebra2-honors-radicals/L3_Rational_Exponents.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `a2r3-cw-6` | 16, 126 | alignments › 2 › code | `A2.6B` | `A.11B` | key too wide; teks tag |
| `a2r3-p-6` | 16 | alignments › 2 › code | `A2.6B` | `A.11B` | key too wide |
| `a2r3-p-7` |  | alignments › 2 › code | `A2.6B` | `A.11B` | the same change as the question it matches |

### `teacher-import-jsons/algebra2-polynomials-radicals-honors/1_Factoring_Polynomials_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `fph-wu-1` | 129 | standard | `A2.7E` | `A.10E` | teks tag |
|  |  | alignments | `…"teks", "code": "A2.7E", "role": "primary"}]` | `…"teks", "code": "A.10E", "role": "primary"}, {"framework": "teks", "code": "A2.7E", "role": "secondary"}]` |  |
| `fph-wu-3` |  | standard | `A2.7E` | `A.10E` | the same change as the question it matches |
|  |  | alignments | `…"teks", "code": "A2.7E", "role": "primary"}]` | `…"teks", "code": "A.10E", "role": "primary"}, {"framework": "teks", "code": "A2.7E", "role": "secondary"}]` |  |

### `teacher-import-jsons/algebra2-polynomials-radicals-honors/5_Solving_Radical_Equations_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `srh-wu-2` | 141 | standard | `A2.4F` | `A2.7B` | teks tag |
|  |  | alignments › 1 › code | `A2.4F` | `A2.7B` |  |

### `teacher-import-jsons/algebra2-polynomials-radicals-honors/5_Solving_Radical_Equations_Honors_Step_Algebra.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `srh-wu-2` | 141 | standard | `A2.4F` | `A2.7B` | teks tag |
|  |  | alignments › 1 › code | `A2.4F` | `A2.7B` |  |

### `teacher-import-jsons/algebra2-polynomials-radicals-honors/6_Unit_Test_Polynomials_Radicals_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `a2h-prt-review-18` | 140 | standard | `A2.7H` | `A2.4F` | teks tag |
|  |  | alignments › 1 › code | `A2.7H` | `A2.4F` |  |
|  |  | alignments › 2 › code | `A2.7G` | `A2.7H` |  |

### `teacher-import-jsons/algebra2-polynomials-radicals/1_Factoring_Polynomials.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `fp-wu-3` |  | standard | `A2.7E` | `A.10E` | the same change as the question it matches |
|  |  | alignments | `…"teks", "code": "A2.7E", "role": "primary"}]` | `…"teks", "code": "A.10E", "role": "primary"}, {"framework": "teks", "code": "A2.7E", "role": "secondary"}]` |  |
| `fp-cw-4` |  | standard | `A2.7E` | `A.10E` | the same change as the question it matches |
|  |  | alignments | `…"teks", "code": "A2.7E", "role": "primary"}]` | `…"teks", "code": "A.10E", "role": "primary"}, {"framework": "teks", "code": "A2.7E", "role": "secondary"}]` |  |
| `fp-p-5` |  | standard | `A2.7E` | `A.10E` | the same change as the question it matches |
|  |  | alignments | `…"teks", "code": "A2.7E", "role": "primary"}]` | `…"teks", "code": "A.10E", "role": "primary"}, {"framework": "teks", "code": "A2.7E", "role": "secondary"}]` |  |
| `fp-p-6` |  | standard | `A2.7E` | `A.10E` | the same change as the question it matches |
|  |  | alignments | `…"teks", "code": "A2.7E", "role": "primary"}]` | `…"teks", "code": "A.10E", "role": "primary"}, {"framework": "teks", "code": "A2.7E", "role": "secondary"}]` |  |
| `fp-p-7` |  | standard | `A2.7E` | `A.10E` | the same change as the question it matches |
|  |  | alignments | `…"teks", "code": "A2.7E", "role": "primary"}]` | `…"teks", "code": "A.10E", "role": "primary"}, {"framework": "teks", "code": "A2.7E", "role": "secondary"}]` |  |
| `fp-p-8` |  | standard | `A2.7E` | `A.10E` | the same change as the question it matches |
|  |  | alignments | `…"teks", "code": "A2.7E", "role": "primary"}]` | `…"teks", "code": "A.10E", "role": "primary"}, {"framework": "teks", "code": "A2.7E", "role": "secondary"}]` |  |

### `teacher-import-jsons/algebra2-polynomials-radicals/5_Solving_Radical_Equations.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `sr-p-11` | 139 | standard | `A2.7H` | `A2.4F` | teks tag |
|  |  | alignments | `…"teks", "code": "A2.7H", "role": "primary"}]` | `…"teks", "code": "A2.4F", "role": "primary"}, {"framework": "teks", "code": "A2.7H", "role": "secondary"}]` |  |
| `sr-p-12` | 137 | standard | `A2.7H` | `A2.4F` | explanation unclear |
|  |  | alignments | `…"teks", "code": "A2.7H", "role": "primary"}]` | `…"teks", "code": "A2.4F", "role": "primary"}, {"framework": "teks", "code": "A2.7H", "role": "secondary"}]` |  |

### `teacher-import-jsons/thanksgiving-packet/Algebra1_Thanksgiving_Packet.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `tg-u5-q3` | 96 | standard | `A.2F` | `A.2E` | teks tag |
|  |  | alignments › 1 › code | `A.2F` | `A.2E` |  |

### `teacher-import-jsons/thanksgiving-packet/Algebra1_Thanksgiving_Packet_Honors.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `tg-u5-q3` | 96 | standard | `A.2F` | `A.2E` | teks tag |
|  |  | alignments › 1 › code | `A.2F` | `A.2E` |  |

### `teacher-import-jsons/thanksgiving-packet/Algebra2_Honors_Thanksgiving_Packet.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `tgp-u2-1` | 114 | standard | `A2.2A` | `A.7A` | teks tag |
|  |  | alignments › 1 › code | `A2.2A` | `A.7A` |  |
| `tgp-u2-3` |  | standard | `A2.2A` | `A.7C` | the same change as the question it matches |
|  |  | alignments › 1 › code | `A2.2A` | `A.7C` |  |
| `tgp-u2-4` | 115 | standard | `A2.2A` | `A2.4C` | teks tag |
|  |  | alignments › 1 › code | `A2.2A` | `A2.4C` |  |
| `tgp-u2-5` |  | standard | `A2.2A` | `A.7C` | the same change as the question it matches |
|  |  | alignments › 1 › code | `A2.2A` | `A.7C` |  |
| `tgp-u2-6` |  | standard | `A2.2A` | `A2.6A` | the same change as the question it matches |
|  |  | alignments › 1 › code | `A2.2A` | `A2.6A` |  |
| `tgp-u3-4` | 116 | standard | `A2.2D` | `A2.7B` | teks tag |
|  |  | alignments › 1 › code | `A2.2D` | `A2.7B` |  |
| `tgp-u3-5` |  | standard | `A2.2D` | `A2.7B` | the same change as the question it matches |
|  |  | alignments › 1 › code | `A2.2D` | `A2.7B` |  |
| `tgp-u5-1` | 117 | standard | `A2.3B` | `A.5C` | teks tag |
|  |  | alignments › 1 › code | `A2.3B` | `A.5C` |  |
| `tgp-u8-2` | 118 | standard | `A2.7E` | `A.10E` | teks tag |
|  |  | alignments › 1 › code | `A2.7E` | `A.10E` |  |
| `tgp-u8-3` | 61 | standard | `A2.7E` | `A.10E` | explanation wrong |
|  |  | alignments › 1 › code | `A2.7E` | `A.10E` |  |
| `tgp-u8-4` |  | standard | `A2.7E` | `A.10F` | the same change as the question it matches |
|  |  | alignments › 1 › code | `A2.7E` | `A.10F` |  |
| `tgp-u8-6` |  | standard | `A2.7E` | `A.10E` | the same change as the question it matches |
|  |  | alignments › 1 › code | `A2.7E` | `A.10E` |  |
| `tgp-u10-2` |  | standard | `A2.7G` | `A.11B` | the same change as the question it matches |
|  |  | alignments › 1 › code | `A2.7G` | `A.11B` |  |
| `tgp-u10-3` |  | standard | `A2.7G` | `A.11B` | the same change as the question it matches |
|  |  | alignments › 1 › code | `A2.7G` | `A.11B` |  |

### `grade6_pathQuestionBank_seed.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `mm_gen_6_6_9A_which-operation-undoes-it` | the tag alone | alignmentKeys | `["texas:6.9A"]` | `["texas:6.10A"]` | teks tag; explanation unclear |
|  |  | assessedConstruct | `6.9A` | `6.10A` |  |

### `grade7_pathQuestionBank_seed.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `mm_gen_7_7_10A_reverse-total` | the tag alone | alignmentKeys | `["texas:7.10A"]` | `["texas:7.11A"]` | teks tag; explanation unclear |
|  |  | assessedConstruct | `7.10A` | `7.11A` |  |
|  |  | prompt | `A situation is modeled by ${{m}}x-{{b}}={{total}}$. Write the equivalent condition after adding {{b}} to both sides.` | `Add {{b}} to both sides of ${{m}}x-{{b}}={{total}}$. Write the new equation.` |  |
|  |  | solutionReview › headline | `Equivalent equations preserve the constraint while undoing one operation.` | `Adding the same number to both sides keeps the equation true.` |  |
|  |  | solutionReview › reasoning | `["Add {{b}} to each side.", "The equivalent condition is ${{m}}x={{rhs}}$."]` | `["Add {{b}} to each side.", "The new equation is ${{m}}x={{rhs}}$."]` |  |

### `grade8_pathQuestionBank_seed.json`

| Question | Review row | Where | Before | After | Why |
|---|---|---|---|---|---|
| `mm_gen_8_8_3B_coordinate-image` | M119, None | representation | `orderedPairs` | `verbal` | explanation unclear; teks tag |
|  |  | prompt | `A point $({{x}},{{y}})$ is dilated from the origin by scale factor {{k}}. Which image is correct?` | `Triangle $ABC$ is dilated by a scale factor of {{k}}. Side $AB$ is {{s}} units long and angle $A$ measures {{d}}°. Which statement about the image is true?` |  |
|  |  | choices › scaledPoint | `{"id": "scaledPoint", "label": "$({{xk}},{{yk}})$"}` | `(none)` |  |
|  |  | choices › translated | `{"id": "translated", "label": "$({{xplus}},{{yplus}})$"}` | `(none)` |  |
|  |  | choices › both | `(none)` | `{"id": "both", "label": "Side $A'B'$ is {{sk}} units long and angle $A'$ measures {{d}}°."}` |  |
|  |  | choices › angles | `(none)` | `{"id": "angles", "label": "Side $A'B'$ is {{sk}} units long and angle $A'$ measures {{dk}}°."}` |  |
| | | 20 more places | | | the same change |
| `mm_gen_8_8_3B_table-coordinate` | the tag alone | prompt | `Complete the coordinate table for a dilation by factor {{k}} from the origin. Find the image $x$-coordinate of $({{x}},{{y}})$.` | `A figure is dilated. The table shows side lengths before and after. Find the missing length.` | teks tag; explanation unclear |
|  |  | stimulus › table › headers | `["Point", "Original", "Image"]` | `["Side", "Original length", "Image length"]` |  |
|  |  | stimulus › table › rows | `[["P", "({{x}}, {{y}})", "(?, {{yk}})"]]` | `[["$AB$", "{{a}}", "{{ak}}"], ["$BC$", "{{b}}", "?"]]` |  |
|  |  | responseFields › answer › expected | `{{xk}}` | `{{bk}}` |  |
|  |  | solutionReview › headline | `Coordinate dilation multiplies each coordinate by the same factor.` | `Every side of the image is the same number of times as long.` |  |
|  |  | solutionReview › reasoning | `["The $x$ coordinate is {{x}}.", "${{x}}({{k}})={{xk}}$."]` | `["Side $AB$ gives the scale factor: ${{ak}}\\div{{a}}={{k}}$.", "So the missing side is ${{b}}\\times{{k}}={{bk}}$ units."]` |  |
| | | 12 more places | | | the same change |
| `mm_gen_8_8_3B_reverse-factor` | the tag alone | prompt | `A point $({{x}},{{y}})$ maps to $({{xk}},{{yk}})$ under a dilation from the origin. What is …` | `A side of a triangle is {{x}} units long. After a dilation, the matching side of the image is {{xk}} units long. What is …` | teks tag; explanation unclear |
|  |  | solutionReview › headline | `Compare corresponding coordinates to recover the scale factor.` | `The scale factor compares an image length with its original length.` |  |
|  |  | solutionReview › reasoning | `["${{xk}}/{{x}}={{k}}$.", "The same ratio appears in the $y$-coordinates."]` | `["Divide the image length by the original length: ${{xk}}\\div{{x}}={{k}}$.", "Check: ${{x}}\\times{{k}}={{xk}}$."]` |  |
|  |  | attemptFeedback | `["Recheck the relationship and your operation before trying again."]` | `["Compare the two lengths by dividing, not by subtracting."]` |  |
|  |  | supportHints | `["Use the quantities and relationships shown; then check your result."]` | `["How many times as long is the image side as the original side?"]` |  |
|  |  | generator › parameters › x › min | `1` | `2` |  |
| | | 3 more places | | | the same change |
| `mm_gen_8_8_10A_translate-point` | the tag alone | prompt | `Point $({{x}},{{y}})$ is translated {{dx}} unit{{dx\|plural}} right and {{dy}} unit{{dy\|plural}} up. What is the $x$-coordinate of its image…` | `A segment {{L}} units long is translated {{dx}} unit{{dx\|plural}} right and {{dy}} unit{{dy\|plural}} up. How many units long is its image…` | teks tag; explanation unclear; wording or numbers |
|  |  | responseFields › answer › expected | `{{xp}}` | `{{L}}` |  |
|  |  | solutionReview › headline | `A translation adds the same displacement to every point.` | `A translation moves a figure without changing its size.` |  |
|  |  | solutionReview › reasoning | `["Add {{dx}} to the original $x$-coordinate {{x}}.", "The image $x$-coordinate is {{xp}}."]` | `["Every point of the segment moves the same distance in the same direction.", "So the image has the same length as the original, {{L}} units."]` |  |
|  |  | solutionReview › answerSummary | `{{xp}}` | `{{L}}` |  |
|  |  | attemptFeedback | `["Recheck the relationship and your operation before trying again."]` | `["The moves right and up tell where the segment goes, not how long it is."]` |  |
| | | 6 more places | | | the same change |
| `mm_gen_8_8_10A_rotation-table` | the tag alone | prompt | `A point $({{x}},{{y}})$ is rotated $180^\circ$ about the origin. Find the image $y$-coordinate.` | `A triangle is rotated 180°. The table compares its angles before and after. Find the missing measure, in degrees.` | teks tag; explanation unclear |
|  |  | stimulus › table › headers | `["Transformation", "Original", "Image"]` | `["Angle", "Before", "After"]` |  |
|  |  | stimulus › table › rows | `[["180° rotation", "({{x}}, {{y}})", "({{nx}}, ?)"]]` | `[["$A$", "{{a}}°", "{{a}}°"], ["$B$", "{{b}}°", "?"]]` |  |
|  |  | responseFields › answer › expected | `{{ny}}` | `{{b}}` |  |
|  |  | solutionReview › headline | `A 180-degree rotation negates both coordinates.` | `A rotation keeps every angle measure.` |  |
|  |  | solutionReview › reasoning | `["The rule is $(x,y)\\to(-x,-y)$.", "So $y={{y}}$ becomes {{ny}}."]` | `["Angle $A$ measures {{a}}° before and after the turn.", "Angle $B$ stays {{b}}° in the same way."]` |  |
| | | 8 more places | | | the same change |
| `mm_gen_8_8_10A_reverse-translation` | M27, None | prompt | `A point $({{x}},{{y}})$ becomes $({{xp}},{{yp}})$ after a translation. What number was added to the $x$-coordinate? Use a negative number for a move left.` | `The vertices $A$, $B$, $C$ of a triangle go clockwise. One transformation makes an image of the same size, and $A'$, $B'$, $C'$ go counterclockwise. The image of a side {{n}} units long is {{n}} units long. Which transformation…` | key too narrow; teks tag; explanation unclear |
|  |  | responseFields › answer › label | `Answer` | `Choose the correct answer` |  |
|  |  | responseFields › answer › inputProfile | `number` | `choice` |  |
|  |  | responseFields › answer › expected | `{{dx}}` | `reflection` |  |
|  |  | solutionReview › headline | `Subtract original coordinates from image coordinates to recover a translation.` | `Only a reflection reverses orientation and keeps size.` |  |
|  |  | solutionReview › reasoning | `["Horizontal displacement is ${{xp}}-{{x}}$.", "That difference is {{dx}}."]` | `["The side is still {{n}} units long, so the image is congruent. That rules out the dilation.", "The order of the vertices changed from clockwise to counterclockwise. A translation and a rotation keep the order, and a reflectio…` |  |
| | | 10 more places | | | the same change |
| `mm_gen_8_8_11A_trend-predict` | the tag alone | prompt | `A scatterplot trend is modeled by $y={{m\|coef}}x+{{b}}$. What value does it predict at $x={{x}}$?` | `A class plots practice time on the $x$-axis and quiz score on the $y$-axis. A student who practiced {{x}} hours scored {{y}}. Which point shows this student on the scatterplot?` | teks tag; explanation unclear; wording or numbers |
|  |  | responseFields › answer › label | `Answer` | `Choose the correct answer` |  |
|  |  | responseFields › answer › inputProfile | `number` | `choice` |  |
|  |  | responseFields › answer › expected | `{{y}}` | `point` |  |
|  |  | solutionReview › headline | `A fitted linear trend can be used to estimate values.` | `Each point of a scatterplot shows both facts about one student.` |  |
|  |  | solutionReview › reasoning | `["Substitute $x={{x}}$.", "The model gives $y={{y}}$."]` | `["Practice time is on the $x$-axis, so {{x}} comes first.", "The score is on the $y$-axis, so {{y}} comes second."]` |  |
| | | 9 more places | | | the same change |
| `mm_gen_8_8_3C_scale-factor-length-vs-area` | the tag alone | alignmentKeys | `["texas:8.3C"]` | `["texas:8.10D"]` | teks tag; explanation unclear |
|  |  | assessedConstruct | `8.3C` | `8.10D` |  |
