# Grade 8: which questions cover each part of each state standard

> **Research to inform the owner. It is not legal advice, and it is not an official alignment.** Made on 24 December 2026 by an AI assistant. **No Texas math specialist has checked it.** One should, before a district sees it.

**In plain words:** the state splits the 45 grade 8 content standards into **110 parts**. This page looks for a question of ours for each part.

| Answer | Parts |
|---|---|
| **Yes**, at least one question asks a student to do it | **57** |
| **Partly**, close but something is missing | **35** |
| **No**, nothing found | **18** |

- **The practice bank has nothing on two money standards** (8.12E and F). That is 7 parts.
- **All ten parts of 8.8 are "Partly".** The state asks for equations with rational numbers, and ours use only integers. For angle facts it asks for arguments, and ours only use the fact.
- **Three kinds of question are missing:** turns of 270° and 360°, the surface area of a triangular prism, and making a scatterplot.
- **18 of the 45 standards have a "Yes" for every part.** 19 of the "Yes" parts have only one question family behind them. In a full state review a publisher must give "at least two citations for each breakout" ([Handbook, phase 3][ph3]).
- **There are no grade 8 lessons.** Everything here is from the practice bank. A few Algebra I warm-up questions carry grade 8 tags. They are not counted.

**Contents:** [what is missing](#what-is-missing) · [how to read the table](#how-to-read-the-table) · [the full table](#the-full-table) · [what is not verified](#what-is-not-verified)

---

## What is missing

**Why the 53 parts are not a "Yes".** Each part is counted once, under its main reason.

| Reason | Parts |
|---|---|
| No question on that standard at all | 7 |
| The state names a picture, plot, model or number line. We only describe it in words, or leave it out. | 7 |
| The state says write, make or give. The student only picks, reads or finds one value. | 8 |
| The state says rational numbers. We use only whole numbers or integers. | 7 |
| Another reason, given in the table | 24 |

**Being built, not a claim:** questions for the two money standards with none (7 parts), and drawn pictures for 15 questions that name one. They stay switched off until the owner says so. The [money questions](https://github.com/matthewhawkinsus1-crypto/mathmaster-platform/blob/fd3b50a5b/docs/handoffs/lanes/grades-6-8-pictures-check.md) may meet some parts only partly, because the state often says "explain" or "create".

**The 18 parts with no question at all:**

| Parts | How many | What I found |
|---|---|---|
| 8.4C(iv) | 1 | No real-world question asks for it from a table or graph. |
| 8.7B(iv) | 1 | No question uses a triangular prism. |
| 8.10A(i) | 1 | No question asks what a rotation does to orientation. |
| 8.10A(iii) | 1 | No question asks what a translation does to orientation. |
| 8.10A(iv) | 1 | No question asks what a dilation does to orientation. |
| 8.10C(v)(vi) | 2 | No question uses this rotation. |
| 8.11A(i) | 1 | No question asks the student to make a scatterplot. |
| 8.12B(iii)(iv) | 2 | No question mentions an easy access loan. |
| 8.12C(ii) | 1 | No question mentions saving for retirement. |
| 8.12E (all), 8.12F (all) | 7 | No question on this. The practice bank has nothing on this standard. |

---

## How to read the table

- **The state's words** are from its [grade 8 list][bk8].
- **Yes** means I read the question's wording and it asks the student to do that part. A matching standard tag alone was not enough.
- **Partly** covers three cases I treated the same way every time:
  - The state names a picture, plot, model or number line, and we only describe it in words.
  - The state says write, make or give, and the student only picks or reads.
  - The state says rational numbers, and we use only whole numbers or integers.
- **Picking the right reason counts as "Yes"** where the state says describe or explain. The note says so only where it matters.
- **Question families** are shown by the last part of their name. A standard in brackets means the family is tagged to that standard, not this one.
- Not every question that fits is listed. 156 of the 227 families are cited.
- The 7 process standards (8.1A to 8.1G, 42 parts) are left out. Nothing here checks them.

**Missing pictures were checked on screen.** On 24 December 2026 another session opened all 227 questions in a [local build](https://github.com/matthewhawkinsus1-crypto/mathmaster-platform/blob/fd3b50a5b/docs/handoffs/lanes/grades-6-8-pictures-check.md). In 15, the words name a picture or table and nothing is drawn.

**Every question family** is in [`grade8_pathQuestionBank_seed.json`](../../../functions/seeds/pathQuestionBank/grade8_pathQuestionBank_seed.json), as it stood on the main branch at commit `5083a3cd6`.

---

## The full table

### 8.2. Real numbers

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 8.2A(i) | extend previous knowledge of sets and subsets using a visual representation to describe relationships between sets of real numbers | **Partly** | `irrational-region`, `integer-subset`, `rational-decimal` | The diagram is described in words, not shown. |
| 8.2B(i) | approximate the value of an irrational number, including π | **Partly** | `pi-comparison` | The value 3.14 is given to the student. |
| 8.2B(ii) | approximate the value of an irrational number, including square roots of numbers less than 225 | Yes | `nearest-tenth`, `lower-bound`, `justify-the-bound` |  |
| 8.2B(iii) | locate that rational number approximation on a number line | **Partly** | `number-line-order` | The number line is described in words, and the student picks an order. |
| 8.2C(i) | convert between standard decimal notation and scientific notation | Yes | `to-standard`, `reverse-power`, `valid-form`, `context-product` | Every number is 10 or more. None is smaller than 1. |
| 8.2D(i) | order a set of real numbers arising from mathematical contexts | Yes | `root-decimal-order`, `table-rank`, `error-order` | The student picks the order or gives one rank. |
| 8.2D(ii) | order a set of real numbers arising from real-world contexts | **Partly** | `context-temperatures` | The student names only the least value. |

### 8.3. Dilations

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 8.3A(i) | generalize that the ratio of corresponding sides of similar shapes are proportional, including a shape and its dilation | Yes | `proportion-check`, `table-ratio`, `scale-factor`, `missing-side` |  |
| 8.3B(i) | compare and contrast the attributes of a shape and its dilation(s) on a coordinate plane | Yes | `compare-attributes`, `angle-preserved`, `coordinate-image` | No coordinate plane is shown. |
| 8.3C(i) | use an algebraic representation to explain the effect of a given positive rational scale factor applied to two-dimensional figures on a coordinate plane with the origin as the center of dilation | **Partly** | `write-image-x`, `table-rule`, `error-translation`, `scale-factor-length-vs-area` | Every scale factor is a whole number, 2 or more. No figure is made smaller. |

### 8.4. Slope

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 8.4A(i) | use similar right triangles to develop an understanding that slope, m, given as the rate comparing the change in y-values to the change in x-values, (y2 - y1)/ (x2 - x1), is the same for any two points (x1, y1) and (x2, y2) on the same line | Yes | `similar-triangles`, `slope-independent-of-points`, `reverse-rise` |  |
| 8.4B(i) | graph proportional relationships, interpreting the unit rate as the slope of the line that models the relationship | Yes | `plot-proportional` | One question family only. |
| 8.4C(i) | use data from a table or graph to determine the rate of change or slope in mathematical problems | Yes | `table-slope-intercept`, `graph-slope`, `table-slope` (8.4A) |  |
| 8.4C(ii) | use data from a table or graph to determine the rate of change or slope in real-world problems | **Partly** | `context-rate` | The numbers come from a story, not a table or graph. |
| 8.4C(iii) | use data from a table or graph to determine the y-intercept in mathematical problems | Yes | `table-intercept` (8.5F), `intercept-not-first-row` |  |
| 8.4C(iv) | use data from a table or graph to determine the y-intercept in real-world problems | **No** | — | No real-world question asks for it from a table or graph. |

### 8.5. Linear relationships and functions

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 8.5A(i) | represent linear proportional situations with tables | **Partly** | `find-k` | The table is given. The student does not make one. |
| 8.5A(ii) | represent linear proportional situations with graphs | Yes | `graph-model`, `plot-proportional` (8.4B) |  |
| 8.5A(iii) | represent linear proportional situations with equations in the form of y = kx | Yes | `context-equation` | One question family only. |
| 8.5B(i) | represent linear non-proportional situations with tables | **Partly** | `table-equation` | The table is given. The student does not make one. |
| 8.5B(ii) | represent linear non-proportional situations with graphs | Yes | `graph-line` | One question family only. |
| 8.5B(iii) | represent linear non-proportional situations with equations in the form of y = mx + b, where b ≠ 0 | Yes | `table-equation`, `from-words` (8.5I) |  |
| 8.5C(i) | contrast bivariate sets of data that suggest a linear relationship with bivariate sets of data that do not suggest a linear relationship from a graphical representation | **Partly** | `scatter-description`, `difference-pattern` | The graph is described in words, not shown. |
| 8.5D(i) | use a trend line that approximates the linear relationship between bivariate sets of data to make predictions | Yes | `predict-line`, `context-prediction`, `reverse-input` | The trend line is given as an equation. No scatterplot is shown. |
| 8.5E(i) | solve problems involving direct variation | Yes | `constant`, `context-scale`, `table-direct`, `reverse-input` |  |
| 8.5F(i) | distinguish between proportional and non-proportional situations using tables | **Partly** | `table-intercept` | The student finds the starting value but does not say if the table is proportional. |
| 8.5F(ii) | distinguish between proportional and non-proportional situations using graphs | **Partly** | `proportional-check` (8.4B) | The student picks an equation. No graph is shown. |
| 8.5F(iii) | distinguish between proportional and non-proportional situations using equations in the form y = kx or y = mx + b, where b ≠ 0 | Yes | `equation-sort`, `compare-models` |  |
| 8.5G(i) | identify functions using sets of ordered pairs | Yes | `ordered-pair-check`, `reverse-add-pair` |  |
| 8.5G(ii) | identify functions using tables | Yes | `table-function` | One question family only. The right answer is always "Yes". |
| 8.5G(iii) | identify functions using mappings | Yes | `mapping-function` | One question family only. |
| 8.5G(iv) | identify functions using graphs | **Partly** | `vertical-line` | The graph is described in words, not shown. |
| 8.5H(i) | identify examples of proportional functions that arise from mathematical problems | Yes | `equation-compare` | One question family only. |
| 8.5H(ii) | identify examples of proportional functions that arise from real-world problems | Yes | `context-proportional` | One question family only. |
| 8.5H(iii) | identify examples of non-proportional functions that arise from mathematical problems | Yes | `reverse-nonprop`, `equation-compare` |  |
| 8.5H(iv) | identify examples of non-proportional functions that arise from real-world problems | Yes | `error-fee` | One question family only. |
| 8.5I(i) | write an equation in the form y = mx + b to model a linear relationship between two quantities using verbal representations | Yes | `from-words` | One question family only. |
| 8.5I(ii) | write an equation in the form y = mx + b to model a linear relationship between two quantities using numerical representations | **Partly** | `equation-fits-one-point` | The student checks an equation against two points, but does not write one. |
| 8.5I(iii) | write an equation in the form y = mx + b to model a linear relationship between two quantities using tabular representations | Yes | `from-table` | One question family only. |
| 8.5I(iv) | write an equation in the form y = mx + b to model a linear relationship between two quantities using graphical representations | **Partly** | `from-graph` | The equation is given and the student plots it. The state asks for the opposite. |

### 8.6. Volume and the Pythagorean theorem

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 8.6A(i) | describe the volume formula V = Bh of a cylinder in terms of its base area and its height | Yes | `formula-meaning`, `base-area-height`, `reverse-base-area`, `table-missing-height` |  |
| 8.6B(i) | model the relationship between the volume of a cylinder and a cone having both congruent bases and heights | **Partly** | `volume-ratio`, `cone-from-cylinder` | Students state or use the relationship. There is no model. |
| 8.6B(ii) | connect that relationship to the formulas | Yes | `formula-error`, `table-relationship` |  |
| 8.6C(i) | use models to explain the Pythagorean theorem | **Partly** | `square-area-model`, `missing-square-area` | The model is described in words, not shown. |
| 8.6C(ii) | use diagrams to explain the Pythagorean theorem | **Partly** | `square-area-model`, `missing-square-area`, `reverse-leg` | The diagram is described in words, not shown. |

### 8.7. Solving with volume, surface area and distance

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 8.7A(i) | solve problems involving the volume of cylinders | Yes | `cylinder-volume`, `reverse-cylinder-height` |  |
| 8.7A(ii) | solve problems involving the volume of cones | Yes | `cone-volume` | One question family only. |
| 8.7A(iii) | solve problems involving the volume of spheres | Yes | `sphere-volume` | One question family only. The formula is given. |
| 8.7B(i) | use previous knowledge of surface area to make connections to the formulas for lateral surface area | Yes | `lateral-vs-total`, `cylinder-lateral` |  |
| 8.7B(ii) | use previous knowledge of surface area to make connections to the formulas for total surface area | Yes | `lateral-vs-total`, `table-total-cylinder` |  |
| 8.7B(iii) | determine solutions for problems involving rectangular prisms | Yes | `rect-prism-sa`, `reverse-missing-face` |  |
| 8.7B(iv) | determine solutions for problems involving triangular prisms | **No** | — | No question uses a triangular prism. |
| 8.7B(v) | determine solutions for problems involving cylinders | Yes | `cylinder-lateral`, `table-total-cylinder` |  |
| 8.7C(i) | use the Pythagorean Theorem to solve problems | Yes | `hypotenuse`, `reverse-leg`, `ladder-context` |  |
| 8.7C(ii) | use [the Pythagorean Theorem's] converse to solve problems | Yes | `converse-check`, `converse-table`, `error-sum` |  |
| 8.7D(i) | determine the distance between two points on a coordinate plane using the Pythagorean Theorem | Yes | `horizontal-vertical`, `map-context`, `table-distance`, `reverse-coordinate` | No coordinate plane is shown. |

### 8.8. Equations and angle facts

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 8.8A(i) | write one-variable equations or inequalities with variables on both sides that represent problems using rational number coefficients and constants | **Partly** | `two-plans-equation`, `table-model`, `verbal-match` | Every number in the equation is an integer. None is a fraction or a decimal. No question writes an inequality. |
| 8.8B(i) | write a corresponding real-world problem when given a one-variable equation or inequality with variables on both sides of the equal sign using rational number coefficients and constants | **Partly** | `match-story`, `context-inequality`, `error-story` | Students pick a story. They do not write one. Every number in the equation is an integer. None is a fraction or a decimal. |
| 8.8C(i) | model one-variable equations with variables on both sides of the equal sign that represent mathematical problems using rational number coefficients and constants | **Partly** | `balance-workspace` | Every number in the equation is an integer. None is a fraction or a decimal. The equation is given. |
| 8.8C(ii) | model one-variable equations with variables on both sides of the equal sign that represent real-world problems using rational number coefficients and constants | **Partly** | `two-plans-equation` (8.8A) | Every number in the equation is an integer. None is a fraction or a decimal. |
| 8.8C(iii) | solve one-variable equations with variables on both sides of the equal sign that represent mathematical problems using rational number coefficients and constants | **Partly** | `balance-workspace`, `find-the-flawed-step`, `table-check` | Every number in the equation is an integer. None is a fraction or a decimal. |
| 8.8C(iv) | solve one-variable equations with variables on both sides of the equal sign that represent real-world problems using rational number coefficients and constants | **Partly** | `break-even` | Every number in the equation is an integer. None is a fraction or a decimal. |
| 8.8D(i) | use informal arguments to establish facts about the angle sum of triangles | **Partly** | `triangle-angle` | Students use the fact. No question argues why it is true. |
| 8.8D(ii) | use informal arguments to establish facts about the exterior angles of triangles | **Partly** | `exterior-angle` | Students use the fact. No question argues why it is true. |
| 8.8D(iii) | use informal arguments to establish facts about the angles created when parallel lines are cut by a transversal | **Partly** | `parallel-transversal` | Students use the fact. No question argues why it is true. |
| 8.8D(iv) | use informal arguments to establish facts about the angle-angle criterion for similarity of triangles | **Partly** | `aa-similarity` | Students use the fact. No question argues why it is true. |

### 8.9. Systems from graphs

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 8.9A(i) | identify the values of x and y that simultaneously satisfy two linear equations in the form y = mx + b from the intersections of the graphed equations | Yes | `workspace-intersection` | One question family only. |
| 8.9A(ii) | verify the values of x and y that simultaneously satisfy two linear equations in the form y = mx + b from the intersections of the graphed equations | Yes | `satisfies-only-one` | One question family only. The student checks a point in both equations. No graph is shown. |

### 8.10. Transformations

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 8.10A(i) | generalize the properties of orientation rotations of two-dimensional shapes on a coordinate plane | **No** | — | No question asks what a rotation does to orientation. |
| 8.10A(ii) | generalize the properties of orientation reflections of two-dimensional shapes on a coordinate plane | Yes | `reflection-orientation` | One question family only. No coordinate plane is shown. |
| 8.10A(iii) | generalize the properties of orientation translations of two-dimensional shapes on a coordinate plane | **No** | — | No question asks what a translation does to orientation. |
| 8.10A(iv) | generalize the properties of orientation dilations of two-dimensional shapes on a coordinate plane | **No** | — | No question asks what a dilation does to orientation. |
| 8.10A(v) | generalize the properties of congruence of rotations of two-dimensional shapes on a coordinate plane | **Partly** | `dilation-contrast` | Rotation is only one of the wrong choices. |
| 8.10A(vi) | generalize the properties of congruence of reflections of two-dimensional shapes on a coordinate plane | Yes | `reflection-orientation` | One question family only. No coordinate plane is shown. |
| 8.10A(vii) | generalize the properties of congruence of translations of two-dimensional shapes on a coordinate plane | Yes | `identify-rigid` (8.10B), `table-sort` (8.10B) | No coordinate plane is shown. |
| 8.10B(i) | differentiate between transformations that preserve congruence and those that do not | Yes | `identify-rigid`, `dilation-factor`, `error-all-transformations`, `table-sort` |  |
| 8.10C(i) | explain the effect of translations as applied to two-dimensional shapes on a coordinate plane using an algebraic representation | Yes | `translation-rule`, `translate-point` (8.10A) | The question uses one point, not a shape. |
| 8.10C(ii) | explain the effect of reflections over the x- or y-axis as applied to two-dimensional shapes on a coordinate plane using an algebraic representation | Yes | `reflection-name`, `reverse-rule` | The question uses one point, not a shape. Only the y-axis is used. |
| 8.10C(iii) | explain the effect of rotations [of] 90° as applied to two-dimensional shapes on a coordinate plane using an algebraic representation | **Partly** | `rotation-table` | The question uses one point, not a shape. The rule is given, but the question never says it is a 90° turn. |
| 8.10C(iv) | explain the effect of rotations [of] 180° as applied to two-dimensional shapes on a coordinate plane using an algebraic representation | Yes | `rotation-table` (8.10A) | One question family only. The question uses one point, not a shape. |
| 8.10C(v) | explain the effect of rotations [of] 270° as applied to two-dimensional shapes on a coordinate plane using an algebraic representation | **No** | — | No question uses this rotation. |
| 8.10C(vi) | explain the effect of rotations [of] 360° as applied to two-dimensional shapes on a coordinate plane using an algebraic representation | **No** | — | No question uses this rotation. |
| 8.10D(i) | model the effect on linear measurements of dilated two-dimensional shapes | Yes | `length-scale` | One question family only. |
| 8.10D(ii) | model the effect on area measurements of dilated two-dimensional shapes | Yes | `area-scale`, `error-area-factor`, `table-scale`, `reverse-factor-area` |  |

### 8.11. Data

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 8.11A(i) | construct a scatterplot | **No** | — | No question asks the student to make a scatterplot. |
| 8.11A(ii) | describe the observed data to address questions of association | Yes | `association-description`, `causation-error`, `reverse-no-association`, `table-pattern` | The scatterplots are described in words, not shown. |
| 8.11B(i) | determine the mean absolute deviation | Yes | `mad-symmetric`, `context-mad`, `table-deviation` |  |
| 8.11B(ii) | use this quantity as a measure of the average distance data are from the mean using a data set of no more than 10 data points | Yes | `compare-spread`, `context-mad` |  |
| 8.11C(i) | simulate generating random samples of the same size from a population with known characteristics to develop the notion of a random sample being representative of the population from which it was selected | **Partly** | `random-sample`, `simulation-variability` | Students answer questions about samples. No question has them make any. |

### 8.12. Personal financial literacy

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 8.12A(i) | solve real-world problems comparing how interest rate affect[s] the cost of credit | Yes | `rate-compare`, `simple-loan-interest` |  |
| 8.12A(ii) | solve real-world problems comparing how loan length affect[s] the cost of credit | Yes | `compare-total-cost` (8.12B), `error-payment-only` |  |
| 8.12B(i) | calculate the total cost of repaying a loan, including credit cards, under various rates of interest using an online calculator | **Partly** | `credit-card-context` | The interest is given, and no online calculator is used. |
| 8.12B(ii) | calculate the total cost of repaying a loan, including credit cards, over different periods using an online calculator | **Partly** | `compare-total-cost` | The question does not mention a credit card, and no online calculator is used. |
| 8.12B(iii) | calculate the total cost of repaying a loan, including easy access loans, under various rates of interest using an online calculator | **No** | — | No question mentions an easy access loan. |
| 8.12B(iv) | calculate the total cost of repaying a loan, including easy access loans, over different periods using an online calculator | **No** | — | No question mentions an easy access loan. |
| 8.12C(i) | explain how small amounts of money invested regularly, including money saved for college, grow over time | **Partly** | `context-college-saving`, `early-saving` | The college question leaves out growth. The growth question does not mention college. |
| 8.12C(ii) | explain how small amounts of money invested regularly, including money saved for retirement, grow over time | **No** | — | No question mentions saving for retirement. |
| 8.12D(i) | calculate simple interest earnings | Yes | `simple-interest`, `reverse-rate` |  |
| 8.12D(ii) | calculate compound interest earnings | Yes | `compound-two-years` | One question family only. It asks for the balance, not the interest alone. |
| 8.12D(iii) | compare simple interest and compound interest earnings | Yes | `compare-methods`, `table-difference` |  |
| 8.12E(i) | identify the advantages of different payment methods | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 8.12E(ii) | identify the disadvantages of different payment methods | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 8.12E(iii) | explain the advantages of different payment methods | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 8.12E(iv) | explain the disadvantages of different payment methods | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 8.12F(i) | analyze situations to determine if they represent financially responsible decisions | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 8.12F(ii) | identify the benefits of financial responsibility | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 8.12F(iii) | identify the costs of financial irresponsibility | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 8.12G(i) | estimate the cost of a two-year college education, including family contribution | **Partly** | `table-two-year`, `compare-programs` | Family contribution is not part of the question. |
| 8.12G(ii) | estimate the cost of a four-year college education, including family contribution | **Partly** | `compare-programs` | Family contribution is not part of the question. |
| 8.12G(iii) | devise a periodic savings plan for accumulating the money needed to contribute to the total cost of attendance for at least the first year of college | Yes | `reverse-monthly-plan`, `family-contribution` |  |

---

## What is not verified

| Not verified | What would settle it |
|---|---|
| That a state reviewer would agree with each "Yes" and each "Partly" | A Texas math specialist reads the table |
| That students can open every one of these on the live site. All 227 opened in a [local build check](https://github.com/matthewhawkinsus1-crypto/mathmaster-platform/blob/fd3b50a5b/docs/handoffs/lanes/grades-6-8-pictures-check.md) on 24 December 2026, by another session. | Someone signs in and opens a sample on the live site |
| Teacher materials. The state asks for coverage in student **and** teacher materials. I looked only at student questions. | A second pass over the teacher guides |
| That this is the state's newest grade 8 list | See [the breakout lists](README.md#the-states-breakout-lists) |

[ph3]: https://tea.texas.gov/curriculum-and-instruction/instructional-materials/publishers/imra-publisher-handbook/phase-3-instructional-materials-review
[bk8]: https://tea.texas.gov/curriculum-and-instruction/instructional-materials/review-and-adoption-process/breakout-documents/math-grade-8-breakouts.pdf
