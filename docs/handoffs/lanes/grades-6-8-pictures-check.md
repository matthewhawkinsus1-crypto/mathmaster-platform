# Do grades 6 to 8 questions show the picture they name?

Asked by the integrator, 24 December 2026, after the Texas adoption lane's part-by-part lists. A check only. Nothing was fixed.

**Answer: the report is right, and grades 7 and 8 have it too.** 54 questions say there is a picture, and the student sees only words.

## How it was checked

- All 676 questions in the three banks on main (`498674247`) were opened in a local build at 1366x768, one made-up set of numbers each. Every one opened.
- The page used was the app's real practice screen (`tests/browser/renderAudit.html`), fed by the server's own question builder. It holds no school or student data. **The whole app, from sign-in, was not walked.**
- A script looked for anything drawn. I then looked at the screens of all 54, and of the 17 with a graph or number line.
- A script found the 167 questions whose words name a picture. I sorted them by reading each one, so a borderline question could be counted differently.

## The count

| What the student gets | Grade 6 | Grade 7 | Grade 8 | All |
|---|---|---|---|---|
| **Says there is a picture or table. Nothing is drawn.** | 24 | 15 | 15 | **54** |
| Says histogram or stem-and-leaf plot. A plain table is drawn instead. | 2 | 0 | 0 | **2** |
| Asks about a picture the student is to imagine ("how many dots should appear") | 4 | 2 | 0 | 6 |
| Names a figure, net, scale drawing or circle model. No shape is drawn. 3 of these have a table of side lengths. | 3 | 18 | 3 | 24 |
| **The table, graph or number line is there.** 47 tables, 17 graphs or number lines. | 19 | 12 | 33 | **64** |
| The word is not a picture ("which expression models") | 3 | 8 | 6 | 17 |

**Every one of the 54 can still be answered, because the words give the numbers.** That is the fault: the student is never asked to read the picture.

**A drawn version already waits for 13 of the 54, and for 1 of the 2**, in patches 2, 3 and 5 of this lane (data displays, place a point, circle graphs). They are drafts behind switches that are off. The other 42 had nothing when this was written. **Since then, all 42 are drawn** in patches 6 (18 questions) and 7 (24), also drafts. The last column says which patch.

**What the 54 name:** set or Venn diagram 9, number line 6, shaded grid or strip 5, graph 5, box plot 5, dot plot 4, table 4, scatterplot 4, squares on a right triangle 4, bar graph 3, chips 1, histogram 1, stem-and-leaf plot 1, circle graph 1, data display 1.

## The worst five

1. **7.2 `fraction-region`.** "In the same nested-set diagram, where does 5/15 belong when 5 < 15?" There is no diagram, and "the same" points to a different question.
2. **8.11A `association-description`.** "A scatterplot of 13 points rises from left to right and clusters near a straight path. What association is shown?" Nothing is shown, and the words describe the answer.
3. **6.12B `center-from-boxplot`.** "A box plot has median 10, minimum 3, and maximum 20. Which value describes its center using the median?" The answer is in the question.
4. **7.6G `dotplot-frequency`.** "A dot plot shows 11 dots above the value 36. How many observations equal 36?" The answer is in the question. A drawn version waits.
5. **6.13A `dotplot-mode`.** "A dot plot shows value 11 occurring 7 times and value 17 occurring 4 times, with 7 > 4. Which value is the mode?" The words do the reading for the student. A drawn version waits.

## All 54

| Standard | Question | Picture named | What the student reads | A drawn version is waiting |
|---|---|---|---|---|
| 6.2A | `whole-number` | set or Venn diagram | The number $58$ is placed in a nested-set diagram for rational numbers, integers, and whole numbers. What is the smallest set that contains it? | patch 7 |
| 6.2A | `negative-integer` | set or Venn diagram | Where should $-53$ be placed in a nested-set diagram with whole numbers inside integers inside rational numbers? | patch 7 |
| 6.2A | `proper-fraction` | set or Venn diagram | A Venn diagram has Whole Numbers inside Integers inside Rational Numbers. In which region does $6/11$ belong? | patch 7 |
| 6.2C | `compare-integers` | number line | On a number line, which value lies farther to the right: $-38$ or $18$? | patch 7 |
| 6.2C | `distance-between` | number line | What is the distance between $-26$ and $26$ on a number line? | patch 7 |
| 6.2C | `location-between` | number line | A point is at $2.9$ on a number line. Between which consecutive integers does it lie? | yes |
| 6.3C | `zero-pairs` | chips | A chip model has $14$ positive chips and $18$ negative chips. After removing zero pairs, what integer remains? | patch 7 |
| 6.3D | `add-integers` | number line | Start at $33$ on a number line and move by $32$. Where do you land? | patch 7 |
| 6.4E | `ratio-to-percent` | shaded grid or strip | A 100-square grid has $49$ shaded squares. What percent is shaded? | patch 7 |
| 6.4E | `ratio-to-decimal` | shaded grid or strip | A model has $33$ shaded parts out of 100 equal parts. Write the shaded portion as a decimal. | patch 7 |
| 6.4F | `one-percent` | shaded grid or strip | A $10\times10$ grid has 57 of its 100 squares shaded. What percent is shaded? | patch 7 |
| 6.4F | `ten-percent` | number line | On a number line from 0 to 1, a point is at $8/10$. What percent of the way from 0 to 1 is that point? | patch 7 |
| 6.4F | `seventy-five-percent` | shaded grid or strip | A strip is divided into 10 equal sections and 6 sections are shaded. What percent of the strip is shaded? | patch 7 |
| 6.5C | `equal-part-count` | shaded grid or strip | A 100-square model has $42$ shaded squares. Write the shaded part as a decimal. | patch 7 |
| 6.6A | `input-output` | graph | A graph shows $y=9x$. Which variable is the dependent quantity? | patch 6 |
| 6.6A | `machine-output` | graph | A machine makes $12$ parts per hour. A graph uses hours on one axis and total parts on the other. Which quantity depends on the other? | patch 6 |
| 6.12B | `range-from-display` | dot plot | A dot plot has its smallest value at $16$ and largest value at $33$. What is the range? | patch 6 |
| 6.12B | `shape-symmetric` | histogram | A histogram has frequencies $2,8,11,8,2$ across five consecutive bins. Which description best fits its shape? | patch 6 |
| 6.12B | `center-from-boxplot` | box plot | A box plot has median $10$, minimum $3$, and maximum $20$. Which value describes its center using the median? | patch 6 |
| 6.12D | `percent-bar-largest` | bar graph | A percent bar graph shows A: $12\%$, B: $35\%$, C: $53\%$. Which category is largest? | yes |
| 6.13A | `dotplot-mode` | dot plot | A dot plot shows value $11$ occurring $7$ times and value $17$ occurring $4$ times, with $7>4$. Which value is the mode? | yes |
| 6.13A | `boxplot-iqr` | box plot | A box plot has $Q_1=3$ and $Q_3=19$. What is the interquartile range? | yes |
| 6.13A | `stemleaf-count` | stem-and-leaf plot | A stem-and-leaf plot has $4$ leaves on one stem, $8$ on the next, and $8$ on the next. How many data values are represented? | yes |
| 6.13A | `boxplot-center-compare` | box plot | Box plot A has median $10$ and Box plot B has median $44$. Which distribution has the higher median? | yes |
| 7.2 | `integer-region` | set or Venn diagram | A nested-set diagram places Whole Numbers inside Integers inside Rational Numbers. Where does $-55$ belong? | patch 7 |
| 7.2 | `fraction-region` | set or Venn diagram | In the same nested-set diagram, where does $5/15$ belong when $5<15$? | patch 7 |
| 7.2 | `terminating-decimal` | set or Venn diagram | A Venn diagram shows Whole $\subset$ Integers $\subset$ Rational. Which region contains $-2.1$? | patch 7 |
| 7.4A | `match-equation` | table | A table follows a constant rate of 16 output units for each input unit. Which equation represents the relationship? | patch 6 |
| 7.4C | `point-k` | graph | A proportional graph contains the point $(10,80)$ and the origin. Find the constant of proportionality. | patch 6 |
| 7.6G | `bar-total` | bar graph | A bar graph has category counts 6, 9, 11, and 18. How many observations are represented? | yes |
| 7.6G | `dotplot-frequency` | dot plot | A dot plot shows 11 dots above the value 36. How many observations equal 36? | yes |
| 7.6G | `circle-part` | circle graph | A circle graph assigns 20% to one category out of 200 total responses. How many responses are in that category? | yes |
| 7.6G | `part-to-part` | bar graph | A bar graph shows category A with 6 observations and category B with 15 observations. Write the ratio A:B. | yes |
| 7.6G | `fraction-of-total` | data display | A display has 5 observations in category A and 9 in category B. What fraction of the combined A-and-B total is in A? | yes |
| 7.12A | `compare-medians` | box plot | Box plot A has median 15 and B has median 70. Which group has the larger center by median? | yes |
| 7.12A | `shape-center-spread` | dot plot | Two dot plots have the same median 26, but Group B has range 16 while A has range 8. Which statement is supported? | yes |
| 7.12C | `overlap-interpretation` | box plot | Two random-sample box plots have medians 39 and 85, with 85 much larger. Which inference is most reasonable? | patch 6 |
| 7.4C | `ratio-must-hold-everywhere` | table | A table shows $(4, 12)$ and $(11, 34)$. A student says the constant of proportionality is $ 3 $ because $ 12 \div 4 = 3 $. Check the second pair. | patch 6 |
| 7.4A | `check-every-step` | table | A table goes $ 6 $, $ 12 $, $ 22 $ as $x$ goes 0, 1, 2. A student says the rate of change is $ 6 $ because the first step adds $ 6 $. Is the rate constant? | patch 6 |
| 8.2A | `irrational-region` | set or Venn diagram | A nested real-number diagram separates Rational and Irrational numbers. Where does $\sqrt{ 84 }$ belong when 84 is not a perfect square? | patch 7 |
| 8.2A | `integer-subset` | set or Venn diagram | The integer $-77$ is placed in a nested set diagram. Which smallest named set contains it? | patch 7 |
| 8.2A | `rational-decimal` | set or Venn diagram | A terminating decimal $9.2$ is shown in a real-number Venn diagram. Which statement is true? | patch 7 |
| 8.2B | `number-line-order` | number line | On a number line, which order from least to greatest is correct for $9$, $\sqrt{ 86 }$, and $9+1$? | patch 7 |
| 8.4B | `reverse-point` | graph | A proportional graph has slope 4. What is the $y$-coordinate when $x=5$? | patch 6 |
| 8.5C | `scatter-description` | scatterplot | A scatterplot of 23 points lies close to a straight path that rises as $x$ increases. Which description fits? | patch 6 |
| 8.5G | `vertical-line` | graph | A graph has a vertical line that intersects it at 5 points. What conclusion follows? | patch 6 |
| 8.6C | `square-area-model` | squares on a right triangle | A right triangle has legs 11 and 60 and hypotenuse 61. Which area relationship matches a square-on-sides diagram? | patch 7 |
| 8.6C | `missing-square-area` | squares on a right triangle | In a right-triangle square diagram, the leg-square areas are 1089 and 3136. What is the hypotenuse-square area? | patch 7 |
| 8.6C | `context-tile-area` | squares on a right triangle | A right-triangle model has a square of area 3025 on one leg and 5329 on the hypotenuse. What area belongs on the other leg? | patch 7 |
| 8.6C | `reverse-leg` | squares on a right triangle | A square-on-sides diagram has hypotenuse-square area 4225 and one leg-square area 3969. Find the missing leg length. | patch 7 |
| 8.11A | `association-description` | scatterplot | A scatterplot of 13 points rises from left to right and clusters near a straight path. What association is shown? | patch 6 |
| 8.11A | `trend-predict` | scatterplot | A scatterplot trend is modeled by $y=2x+25$. What value does it predict at $x=11$? | patch 6 |
| 8.11A | `causation-error` | scatterplot | A scatterplot of 11 towns shows towns with more firefighters also having more fire damage. A student says firefighters cause damage. What is wrong? | patch 6 |
| 8.4C | `intercept-not-first-row` | table | A table shows $y = 13$ when $x = 1$, and $y$ increases by $ 9 $ for every increase of 1 in $x$. A student says the $y$-intercept is $ 13 $. What is wrong with that? | patch 6 |

**The 2 with a plain table instead:**

| Standard | Question | Picture named | What the student reads | A drawn version is waiting |
|---|---|---|---|---|
| 6.12B | `median-from-ordered` | stem-and-leaf plot | A stem-and-leaf plot represents the ordered values $4,8,11,12,16$. What is the median? | patch 6 |
| 6.13A | `histogram-total` | histogram | A histogram has bar frequencies $8,5,10,3$. How many data values are represented in all? | yes |

## The 12 money standards with no question

**Update, 24 December:** the owner said yes (Q363). 60 questions are written, switched off, in `slice-patches/GRADES-6-8-8-money.patch`. What follows is the check made before that.

**Confirmed in both banks**, and our own coverage summary (`docs/commercial/teks-staar-alignment-summary.md`) already lists the same 12.

| Standard | What it asks | What a question would be |
|---|---|---|
| 6.14A | Compare checking accounts and debit cards | Read a table of made-up banks, then work out a cost |
| 6.14B | Tell debit cards from credit cards | Choice |
| 6.14D | Why a good credit history matters | Choice |
| 6.14E | What a credit report holds, and for how long | Choice. **Facts to check** |
| 6.14F | What a credit report is worth to borrowers and lenders | Choice |
| 6.14G | Ways to pay for college | Choice. **Facts to check** |
| 6.14H | Salaries by level of schooling, and lifetime income | Table, then work out a number |
| 7.13B | Parts of a budget, and the percent in each | Choice, and percents |
| 7.13C | Assets, debts and net worth | Table, then work out a number |
| 7.13D | Use a family budget estimator for a nearby city | Table of made-up costs, then an hourly wage. **The state names a real estimator** |
| 8.12E | Good and bad points of ways to pay | Choice |
| 8.12F | Is this a responsible decision, and what does it cost | Choice, some with a number |

**What building them would take:**

- **About 60 questions.** Each standard in the bank has 5 or 6 today.
- **No new tool.** A table, a number and a choice do all of it.
- **Two or three hours of this lane's time**, most of it full test runs.
- **Someone who knows the subject should check the facts** in 6.14E and 6.14G, and the wording of the choice questions.
- **What it would not do:** the state says "explain" and "create" in several of these. A choice question covers that only partly. 7.13D would use made-up costs, not a real estimator for a real city.
