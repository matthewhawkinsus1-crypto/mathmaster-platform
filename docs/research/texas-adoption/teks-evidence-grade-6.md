# Grade 6: which questions cover each part of each state standard

> **Research to inform the owner. It is not legal advice, and it is not an official alignment.** Made on 24 December 2026 by an AI assistant. **No Texas math specialist has checked it.** One should, before a district sees it.

**In plain words:** the state splits the 52 grade 6 content standards into **169 parts**. This page looks for a question of ours for each part.

| Answer | Parts |
|---|---|
| **Yes**, at least one question asks a student to do it | **56** |
| **Partly**, close but something is missing | **71** |
| **No**, nothing found | **42** |

- **The practice bank has nothing on seven of the eight money standards** (6.14A, B, D, E, F, G and H). That is 17 parts.
- **The main weakness is pictures.** Grade 6 standards often name a number line, a grid, a dot plot or a model. Where one is needed, our questions mostly describe it in words. [A screen check](#how-to-read-the-table) found 24 questions that name a picture or table and draw nothing.
- **Area and volume use only whole-number lengths.** The state asks for "positive rational numbers", so all ten parts of 6.8C and 6.8D are "Partly".
- **13 of the 52 standards have a "Yes" for every part.** 19 of the "Yes" parts have only one question family behind them. In a full state review a publisher must give "at least two citations for each breakout" ([Handbook, phase 3][ph3]).
- **There are no grade 6 lessons.** Everything here is from the practice bank. One Algebra I lesson question carries a grade 6 tag. It is not counted.

**Contents:** [what is missing](#what-is-missing) · [how to read the table](#how-to-read-the-table) · [the full table](#the-full-table) · [what is not verified](#what-is-not-verified)

---

## What is missing

**Why the 113 parts are not a "Yes".** Each part is counted once, under its main reason.

| Reason | Parts |
|---|---|
| No question on that standard at all | 17 |
| The state names a picture, plot, model or number line. We only describe it in words, or leave it out. | 44 |
| The state says write, make or give. The student only picks, reads or finds one value. | 24 |
| The state says rational numbers. We use only whole numbers or integers. | 10 |
| Another reason, given in the table | 18 |

**Being built, not a claim:** questions for the seven money standards with none (17 parts), and drawn pictures for 26 questions that name one. They stay switched off until the owner says so. The [money questions](https://github.com/matthewhawkinsus1-crypto/mathmaster-platform/blob/fd3b50a5b/docs/handoffs/lanes/grades-6-8-pictures-check.md) may meet some parts only partly, because the state often says "explain" or "create".

**The 42 parts with no question at all:**

| Parts | How many | What I found |
|---|---|---|
| 6.2C(i) | 1 | No question asks the student to place an integer on a number line. |
| 6.4A(iii) | 1 | No question compares the two rules on a graph. |
| 6.4B(i)(ii) | 2 | No question asks for a prediction by reasoning without calculating. |
| 6.4B(iii) | 1 | The one question without calculating compares speeds, which are rates. |
| 6.4B(vii) | 1 | No question compares two ratios. |
| 6.4F(i)(ii)(iii) | 3 | Students name a percent from a picture described in words. They never give the fraction. |
| 6.5A(i) | 1 | The only scale factor question is a real-world one. |
| 6.5A(v)(vi)(vii)(viii) | 4 | No rate question here is outside a real-world setting. |
| 6.5A(xi)(xv) | 2 | No question shows or makes a graph of a real situation. |
| 6.5A(xiii) | 1 | No question uses a scale factor with a rate. |
| 6.5A(xvi) | 1 | No question writes a proportion for a rate. |
| 6.6C(i) | 1 | No question asks for a description in words. |
| 6.7B(ii) | 1 | Every example has a variable in it. |
| 6.7C(i) | 1 | No question uses a concrete model. |
| 6.7C(ii) | 1 | No question uses a picture. |
| 6.7D(ii) | 1 | The identity property appears only as a wrong choice. |
| 6.9B(i) | 1 | Only inequalities are shown on a number line. |
| 6.12C(v) | 1 | No question uses these summaries to talk about shape. |
| 6.14A (all), 6.14B (all), 6.14D (all), 6.14E (all), 6.14F (all), 6.14G (all), 6.14H (all) | 17 | No question on this. The practice bank has nothing on this standard. |

---

## How to read the table

- **The state's words** are from its [grade 6 list][bk6].
- **Yes** means I read the question's wording and it asks the student to do that part. A matching standard tag alone was not enough.
- **Partly** covers three cases I treated the same way every time:
  - The state names a picture, plot, model or number line, and we only describe it in words.
  - The state says write, make or give, and the student only picks or reads.
  - The state says rational numbers, and we use only whole numbers or integers.
- **Picking the right reason counts as "Yes"** where the state says describe or explain. The note says so only where it matters.
- **Question families** are shown by the last part of their name. A standard in brackets means the family is tagged to that standard, not this one.
- Not every question that fits is listed. 198 of the 237 families are cited.
- The 7 process standards (6.1A to 6.1G, 42 parts) are left out. Nothing here checks them.

**Missing pictures were checked on screen.** On 24 December 2026 another session opened all 237 questions in a [local build](https://github.com/matthewhawkinsus1-crypto/mathmaster-platform/blob/fd3b50a5b/docs/handoffs/lanes/grades-6-8-pictures-check.md). In 24, the words name a picture or table and nothing is drawn. Two more draw a plain table where the words say stem-and-leaf plot or histogram.

**Every question family** is in [`grade6_pathQuestionBank_seed.json`](../../../functions/seeds/pathQuestionBank/grade6_pathQuestionBank_seed.json), as it stood on the main branch at commit `5083a3cd6`.

---

## The full table

### 6.2. Number sets, absolute value and order

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 6.2A(i) | classify whole numbers using a visual representation to describe relationships between sets of numbers | **Partly** | `whole-number` | The diagram is described in words, not shown. |
| 6.2A(ii) | classify integers using a visual representation to describe relationships between sets of numbers | **Partly** | `negative-integer`, `set-relationship` | The diagram is described in words, not shown. |
| 6.2A(iii) | classify rational numbers using a visual representation to describe relationships between sets of numbers | **Partly** | `proper-fraction`, `decimal-classify` | The diagram is described in words, not shown. |
| 6.2B(i) | identify a number [and] its opposite | Yes | `opposite`, `opposite-of-opposite` |  |
| 6.2B(ii) | identify a number and its absolute value | Yes | `absolute-value`, `reverse-absolute`, `absolute-value-is-a-distance` |  |
| 6.2C(i) | locate integers using a number line | **No** | — | No question asks the student to place an integer on a number line. |
| 6.2C(ii) | compare integers using a number line | **Partly** | `compare-integers` | The number line is described in words, not shown. |
| 6.2C(iii) | order integers using a number line | **Partly** | `ordered-three` | The student picks the right order. No number line is used. |
| 6.2C(iv) | locate rational numbers using a number line | **Partly** | `location-between` | The number line is described in words, not shown. |
| 6.2C(v) | compare rational numbers using a number line | **Partly** | `greatest-rational` | No number line is used. |
| 6.2C(vi) | order rational numbers using a number line | **Partly** | `order-decimals` (6.2D) | The student picks the right order. No number line is used. |
| 6.2D(i) | order a set of rational numbers arising from mathematical contexts | Yes | `order-decimals` | One question family only. The student picks the right list. |
| 6.2D(ii) | order a set of rational numbers arising from real-world contexts | **Partly** | `middle-value`, `coldest-temperature`, `lowest-elevation` | Students name one value, not the whole order. Every number is an integer. |
| 6.2E(i) | extend representations for division to include fraction notation | Yes | `division-to-fraction`, `context-sharing`, `meaning-of-fraction` |  |

### 6.3. Operations

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 6.3A(i) | recognize that dividing by a rational number and multiplying by its reciprocal result in equivalent values | Yes | `equivalent-operation`, `missing-reciprocal-factor`, `verify-equivalence` |  |
| 6.3B(i) | determine, with computation, whether a quantity is increased or decreased when multiplied by a fraction, including values greater than or less than one | **Partly** | `compute-increase`, `compute-decrease` | Students find the product but are not asked if the amount grew or shrank. |
| 6.3B(ii) | determine, without computation, whether a quantity is increased or decreased when multiplied by a fraction, including values greater than or less than one | Yes | `proper-fraction-effect`, `improper-fraction-effect` |  |
| 6.3C(i) | represent integer operations with concrete models | **Partly** | `zero-pairs` | The counters are described in words, not shown. |
| 6.3C(ii) | connect the actions with the models to standardized algorithms | **Partly** | `elevator-subtraction` | A move is matched to a subtraction, but there is no concrete model. |
| 6.3D(i) | add integers fluently | Yes | `add-integers`, `mixed-integers` |  |
| 6.3D(ii) | subtract integers fluently | Yes | `subtract-integers`, `crossing-zero` |  |
| 6.3D(iii) | multiply integers fluently | Yes | `multiply-integers` | One question family only. |
| 6.3D(iv) | divide integers fluently | Yes | `divide-integers` | One question family only. |
| 6.3E(i) | multiply positive rational numbers fluently | Yes | `decimal-product`, `fraction-product-integer`, `context-rational` | One of the two numbers is always a whole number. |
| 6.3E(ii) | divide positive rational numbers fluently | Yes | `decimal-division`, `fraction-division-integer`, `divide-by-fraction` (6.3A) | One of the two numbers is always a whole number. |

### 6.4. Ratios, rates and percents

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 6.4A(i) | compare two rules verbally in the form of y = ax or y = x + a in order to differentiate between additive and multiplicative relationships | **Partly** | `compare-rules` | The rules are given as equations. Only the answer choices are in words. |
| 6.4A(ii) | compare two rules numerically in the form of y = ax or y = x + a in order to differentiate between additive and multiplicative relationships | Yes | `table-additive`, `table-multiplicative` |  |
| 6.4A(iii) | compare two rules graphically in the form of y = ax or y = x + a in order to differentiate between additive and multiplicative relationships | **No** | — | No question compares the two rules on a graph. |
| 6.4A(iv) | compare two rules symbolically in the form of y = ax or y = x + a in order to differentiate between additive and multiplicative relationships | Yes | `compare-rules`, `identify-additive`, `identify-multiplicative` |  |
| 6.4B(i) | apply qualitative reasoning to solve prediction of real-world problems involving ratios | **No** | — | No question asks for a prediction by reasoning without calculating. |
| 6.4B(ii) | apply qualitative reasoning to solve prediction of real-world problems involving rates | **No** | — | No question asks for a prediction by reasoning without calculating. |
| 6.4B(iii) | apply qualitative reasoning to solve comparison of real-world problems involving ratios | **No** | — | The one question without calculating compares speeds, which are rates. |
| 6.4B(iv) | apply qualitative reasoning to solve comparison of real-world problems involving rates | Yes | `qualitative-rate` | One question family only. |
| 6.4B(v) | apply quantitative reasoning to solve prediction of real-world problems involving ratios | Yes | `scale-up-ratio` (6.4C), `ratio-context` (6.5A) |  |
| 6.4B(vi) | apply quantitative reasoning to solve prediction of real-world problems involving rates | Yes | `predict-from-rate`, `missing-time` |  |
| 6.4B(vii) | apply quantitative reasoning to solve comparison of real-world problems involving ratios | **No** | — | No question compares two ratios. |
| 6.4B(viii) | apply quantitative reasoning to solve comparison of real-world problems involving rates | Yes | `compare-unit-rates` | One question family only. |
| 6.4C(i) | give examples of ratios as multiplicative comparisons of two quantities describing the same attribute | **Partly** | `same-attribute-check`, `multiplicative-comparison` | Students pick an example. They do not give their own. |
| 6.4D(i) | give examples of rates as the comparison by division of two quantities having different attributes, including rates as quotients | **Partly** | `ratio-or-rate`, `rate-as-quotient` | Students pick an example. They do not give their own. |
| 6.4E(i) | represent ratios with concrete models | **Partly** | `ratio-to-decimal` | The model is described in words, not shown. |
| 6.4E(ii) | represent ratios with fractions | Yes | `part-to-part-ratio` (6.4C), `ratio-from-total` (6.4C) |  |
| 6.4E(iii) | represent ratios with decimals | Yes | `ratio-to-decimal` | One question family only. |
| 6.4E(iv) | represent percents with concrete models | **Partly** | `ratio-to-percent` | The grid is described in words, not shown. |
| 6.4E(v) | represent percents with fractions | Yes | `percent-to-fraction` | One question family only. |
| 6.4E(vi) | represent percents with decimals | Yes | `percent-to-decimal` | One question family only. |
| 6.4F(i) | represent benchmark fractions using 10 by 10 grids | **No** | — | Students name a percent from a picture described in words. They never give the fraction. |
| 6.4F(ii) | represent benchmark fractions using strip diagrams | **No** | — | Students name a percent from a picture described in words. They never give the fraction. |
| 6.4F(iii) | represent benchmark fractions using number lines | **No** | — | Students name a percent from a picture described in words. They never give the fraction. |
| 6.4F(iv) | represent benchmark fractions using numbers | Yes | `twenty-five-percent` | One question family only. |
| 6.4F(v) | represent percents using 10 by 10 grids | **Partly** | `one-percent` | The picture is described in words, not shown. |
| 6.4F(vi) | represent percents strip diagrams | **Partly** | `seventy-five-percent` | The picture is described in words, not shown. |
| 6.4F(vii) | represent percents using number lines | **Partly** | `ten-percent` | The picture is described in words, not shown. |
| 6.4F(viii) | represent percents using numbers | Yes | `fifty-percent`, `twenty-five-percent` |  |
| 6.4G(i) | generate equivalent forms of fractions, decimals, and percents using real-world problems, including problems that involve money | Yes | `fraction-money`, `percent-of-money` |  |
| 6.4H(i) | convert units within a measurement system, including the use of proportions | **Partly** | `feet-inches`, `hours-minutes`, `yards-feet` | No question sets up a proportion. |
| 6.4H(ii) | convert units within a measurement system, including the use of unit rates | Yes | `feet-inches`, `yards-feet`, `pounds-ounces`, `liters-milliliters` |  |

### 6.5. Proportional problems

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 6.5A(i) | represent mathematical problems involving ratios using scale factors | **No** | — | The only scale factor question is a real-world one. |
| 6.5A(ii) | represent mathematical problems involving ratios using tables | Yes | `table-missing` | One question family only. |
| 6.5A(iii) | represent mathematical problems involving ratios using graphs | **Partly** | `graph-point` | The student finds one point from an equation. There is no graph. |
| 6.5A(iv) | represent mathematical problems involving ratios using proportions | **Partly** | `proportion-missing` | The proportion is already written. The student only solves it. |
| 6.5A(v) | represent mathematical problems involving rates using scale factors | **No** | — | No rate question here is outside a real-world setting. |
| 6.5A(vi) | represent mathematical problems involving rates using tables | **No** | — | No rate question here is outside a real-world setting. |
| 6.5A(vii) | represent mathematical problems involving rates using graphs | **No** | — | No rate question here is outside a real-world setting. |
| 6.5A(viii) | represent mathematical problems involving rates using proportions | **No** | — | No rate question here is outside a real-world setting. |
| 6.5A(ix) | represent real-world problems involving ratios using scale factors | Yes | `scale-factor` | One question family only. |
| 6.5A(x) | represent real-world problems involving ratios using tables | Yes | `scale-up-ratio` (6.4C) | One question family only. |
| 6.5A(xi) | represent real-world problems involving ratios using graphs | **No** | — | No question shows or makes a graph of a real situation. |
| 6.5A(xii) | represent real-world problems involving ratios using proportions | **Partly** | `ratio-context` | The student solves it. No proportion is written. |
| 6.5A(xiii) | represent real-world problems involving rates using scale factors | **No** | — | No question uses a scale factor with a rate. |
| 6.5A(xiv) | represent real-world problems involving rates using tables | **Partly** | `compare-unit-rates` (6.4B) | The table is given. The student does not fill one in. |
| 6.5A(xv) | represent real-world problems involving rates using graphs | **No** | — | No question shows or makes a graph of a real situation. |
| 6.5A(xvi) | represent real-world problems involving rates using proportions | **No** | — | No question writes a proportion for a rate. |
| 6.5B(i) | solve real-world problems to find the whole given a part and the percent, including the use of concrete models | **Partly** | `find-the-whole`, `find-whole` | Students solve it, but there is no model or picture. |
| 6.5B(ii) | solve real-world problems to find the whole given a part and the percent, including the use of pictorial models | **Partly** | `find-the-whole`, `find-whole` | Students solve it, but there is no model or picture. |
| 6.5B(iii) | solve real-world problems to find the part given the whole and the percent, including the use of concrete models | **Partly** | `discount`, `find-part` | Students solve it, but there is no model or picture. |
| 6.5B(iv) | solve real-world problems to find the part given the whole and the percent, including the use of pictorial models | **Partly** | `discount`, `find-part` | Students solve it, but there is no model or picture. |
| 6.5B(v) | solve real-world problems to find the percent given the part and the whole, including the use of concrete models | **Partly** | `attendance-percent`, `find-percent` | Students solve it, but there is no model or picture. |
| 6.5B(vi) | solve real-world problems to find the percent given the part and the whole, including the use of pictorial models | **Partly** | `attendance-percent`, `find-percent` | Students solve it, but there is no model or picture. |
| 6.5C(i) | use equivalent fractions, decimals, and percents to show equal parts of the same whole | Yes | `missing-equivalent`, `match-fraction-percent`, `match-percent-decimal`, `equal-part-count` |  |

### 6.6. Equations from tables and graphs

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 6.6A(i) | identify independent quantities from tables | **Partly** | `age-height`, `time-distance` | Students pick the independent quantity from a story, not from a table. |
| 6.6A(ii) | identify independent quantities from graphs | **Partly** | `age-height`, `time-distance` | Students pick the independent quantity from a story, not from a graph. |
| 6.6A(iii) | identify dependent quantities from tables | Yes | `items-cost` | One question family only. |
| 6.6A(iv) | identify dependent quantities from graphs | **Partly** | `input-output`, `machine-output` | The graph is described in words, not shown. |
| 6.6B(i) | write an equation that represents the relationship between independent and dependent quantities from a table | Yes | `proportional-table-equation`, `additive-table-equation`, `choose-equation` |  |
| 6.6C(i) | represent a given situation using verbal descriptions | **No** | — | No question asks for a description in words. |
| 6.6C(ii) | represent a given situation using tables | **Partly** | `equation-to-table` | Students find one value. They do not make a table. |
| 6.6C(iii) | represent a given situation using graphs | **Partly** | `additive-graph-point` | Students find one point. They do not make a graph. |
| 6.6C(iv) | represent a given situation using equations in the form y = kx or y = x + b | Yes | `context-to-additive`, `context-to-multiplicative` |  |

### 6.7. Expressions

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 6.7A(i) | generate equivalent numerical expressions using order of operations, including whole number exponents | Yes | `order-exponents`, `parentheses`, `exponent-value`, `not-left-to-right` |  |
| 6.7A(ii) | generate equivalent numerical expressions using prime factorization | **Partly** | `prime-factor-power` | The prime factors are given. The student only finds the value. |
| 6.7B(i) | distinguish between expressions and equations verbally | Yes | `verbal-equation` | One question family only. |
| 6.7B(ii) | distinguish between expressions and equations numerically | **No** | — | Every example has a variable in it. |
| 6.7B(iii) | distinguish between expressions and equations algebraically | Yes | `identify-equation`, `identify-expression`, `repair-expression` |  |
| 6.7C(i) | determine if two expressions are equivalent using concrete models | **No** | — | No question uses a concrete model. |
| 6.7C(ii) | determine if two expressions are equivalent using pictorial models | **No** | — | No question uses a picture. |
| 6.7C(iii) | determine if two expressions are equivalent using algebraic representations | Yes | `distributive-equivalence`, `non-equivalent`, `substitution-counterexample`, `table-check` |  |
| 6.7D(i) | generate equivalent expressions using the properties of operations: inverse properties | **Partly** | `identity-inverse` | The student picks the statement that shows the property. |
| 6.7D(ii) | generate equivalent expressions using the properties of operations: identity properties | **No** | — | The identity property appears only as a wrong choice. |
| 6.7D(iii) | generate equivalent expressions using the properties of operations: commutative properties | **Partly** | `commutative` | The student names the property. The expression is already written. |
| 6.7D(iv) | generate equivalent expressions using the properties of operations: associative properties | **Partly** | `associative` | The student names the property. The expression is already written. |
| 6.7D(v) | generate equivalent expressions using the properties of operations: distributive properties | Yes | `distribute`, `factor-gcf` |  |

### 6.8. Triangles, area and volume

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 6.8A(i) | extend previous knowledge of triangles and their properties to include the sum of angles of a triangle | Yes | `missing-angle`, `angle-sum-check` |  |
| 6.8A(ii) | extend previous knowledge of triangles and their properties to include the relationship between the lengths of sides and measures of angles in a triangle | Yes | `largest-angle` | One question family only. |
| 6.8A(iii) | extend previous knowledge of triangles and their properties to include determining when three lengths form a triangle | Yes | `triangle-inequality`, `not-a-triangle` |  |
| 6.8B(i) | model area formulas for parallelograms by decomposing and rearranging parts of these shapes | **Partly** | `parallelogram-area` | The cutting and moving is described in words. The student only finds the area. |
| 6.8B(ii) | model area formulas for trapezoids by decomposing and rearranging parts of these shapes | **Partly** | `trapezoid-pair`, `formula-from-decomposition` | Two copies are joined, in words only. The student only finds the area. |
| 6.8B(iii) | model area formulas for triangles by decomposing parts of these shapes | **Partly** | `triangle-half` | Two copies are joined, in words only. The student only finds the area. |
| 6.8C(i) | write equations that represent problems related to the area of rectangles where dimensions are positive rational numbers | **Partly** | `rectangle-equation` | Every length is a whole number. None is a fraction or a decimal. |
| 6.8C(ii) | write equations that represent problems related to the area of parallelograms where dimensions are positive rational numbers | **Partly** | `parallelogram-equation` | Every length is a whole number. None is a fraction or a decimal. The student picks the equation. |
| 6.8C(iii) | write equations that represent problems related to the area of trapezoids where dimensions are positive rational numbers | **Partly** | `trapezoid-equation` | Every length is a whole number. None is a fraction or a decimal. The student picks the equation. |
| 6.8C(iv) | write equations that represent problems related to the area of triangles where dimensions are positive rational numbers | **Partly** | `triangle-equation` | Every length is a whole number. None is a fraction or a decimal. The student picks the equation. |
| 6.8C(v) | write equations that represent problems related to the volume of right rectangular prisms where dimensions are positive rational numbers | **Partly** | `prism-equation` | Every length is a whole number. None is a fraction or a decimal. |
| 6.8D(i) | determine solutions for problems involving the area of rectangles where dimensions are positive rational numbers | **Partly** | `rectangle-area` | Every length is a whole number. None is a fraction or a decimal. |
| 6.8D(ii) | determine solutions for problems involving the area of parallelograms where dimensions are positive rational numbers | **Partly** | `parallelogram-area` | Every length is a whole number. None is a fraction or a decimal. |
| 6.8D(iii) | determine solutions for problems involving the area of trapezoids where dimensions are positive rational numbers | **Partly** | `trapezoid-area` | Every length is a whole number. None is a fraction or a decimal. |
| 6.8D(iv) | determine solutions for problems involving the area of triangles where dimensions are positive rational numbers | **Partly** | `triangle-area`, `the-missing-half` | Every length is a whole number. None is a fraction or a decimal. |
| 6.8D(v) | determine solutions for problems involving the volume of right rectangular prisms where dimensions are positive rational numbers | **Partly** | `prism-volume` | Every length is a whole number. None is a fraction or a decimal. |

### 6.9. Writing equations and inequalities

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 6.9A(i) | write one-variable, one-step equations to represent constraints or conditions within problems | Yes | `addition-equation`, `subtraction-equation`, `multiplication-equation` |  |
| 6.9A(ii) | write one-variable, one-step inequalities to represent constraints or conditions within problems | Yes | `at-least-inequality`, `at-most-inequality` |  |
| 6.9B(i) | represent solutions for one-variable, one-step equations on number lines | **No** | — | Only inequalities are shown on a number line. |
| 6.9B(ii) | represent solutions for one-variable, one-step inequalities on number lines | Yes | `greater-than`, `less-than`, `greater-equal`, `less-equal`, `context-boundary` |  |
| 6.9C(i) | write corresponding real-world problems given one-variable, one-step equations or inequalities | **Partly** | `addition-context`, `subtraction-context`, `multiplication-context`, `at-least-context` | Students pick a story. They do not write one. |

### 6.10. Solving equations and inequalities

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 6.10A(i) | model one-variable, one-step equations that represent problems, including geometric concepts | **Partly** | `addition-equation` (6.9A), `rectangle-equation` (6.8C) | Students write it. There are no tiles, balance or diagram. |
| 6.10A(ii) | model one-variable, one-step inequalities that represent problems, including geometric concepts | **Partly** | `at-least-inequality` (6.9A), `at-most-inequality` (6.9A) | Students write it. There are no tiles, balance or diagram. None is about geometry. |
| 6.10A(iii) | solve one-variable, one-step equations that represent problems, including geometric concepts | Yes | `solve-addition`, `solve-subtraction`, `solve-multiplication`, `geometry-perimeter` |  |
| 6.10A(iv) | solve one-variable, one-step inequalities that represent problems, including geometric concepts | **Partly** | `solve-inequality` | The inequality stands alone. It does not represent a problem. |
| 6.10B(i) | determine if the given value(s) make(s) one-variable, one-step equations or inequalities true | Yes | `equation-true`, `equation-false`, `inequality-true`, `inequality-boundary` |  |

### 6.11. The coordinate plane

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 6.11A(i) | graph points in all four quadrants using ordered pairs of rational numbers | **Partly** | `ordered-pair-quadrant1`, `ordered-pair-quadrant2`, `ordered-pair-quadrant3`, `ordered-pair-quadrant4` | Students type the pair. They do not plot it, and every coordinate is an integer. |

### 6.12. Displaying and summarizing data

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 6.12A(i) | represent numeric data graphically, including dot plots | **Partly** | `dot-plot-frequency` | Students work out one piece of the plot. They do not make it. |
| 6.12A(ii) | represent numeric data graphically, including stem-and-leaf plots | **Partly** | `stem-leaf-leaf` | Students work out one piece of the plot. They do not make it. |
| 6.12A(iii) | represent numeric data graphically, including histograms | **Partly** | `histogram-bin-count` | Students work out one piece of the plot. They do not make it. |
| 6.12A(iv) | represent numeric data graphically, including box plots | **Partly** | `boxplot-median-location` | Students work out one piece of the plot. They do not make it. |
| 6.12B(i) | use the graphical representation of numeric data to describe the center of the data distribution | **Partly** | `center-from-boxplot`, `median-from-ordered` | The plot is described in words, not shown. |
| 6.12B(ii) | use the graphical representation of numeric data to describe the spread of the data distribution | **Partly** | `range-from-display` | The plot is described in words, not shown. |
| 6.12B(iii) | use the graphical representation of numeric data to describe the shape of the data distribution | **Partly** | `shape-symmetric` | The plot is described in words, not shown. |
| 6.12C(i) | summarize numeric data with numerical summaries, including the mean and median (measures of center) | Yes | `mean-four`, `median-five` |  |
| 6.12C(ii) | summarize numeric data with numerical summaries, including the range and the interquartile range (IQR)(measures of spread) | Yes | `range`, `iqr` |  |
| 6.12C(iii) | use these summaries to describe the center of the data distribution | Yes | `outlier-moves-the-mean` | One question family only. |
| 6.12C(iv) | use these summaries to describe the spread of the data distribution | Yes | `summary-comparison` | One question family only. |
| 6.12C(v) | use these summaries to describe the shape of the data distribution | **No** | — | No question uses these summaries to talk about shape. |
| 6.12D(i) | summarize categorical data with numerical summaries, including the mode | Yes | `mode` | One question family only. |
| 6.12D(ii) | summarize categorical data with numerical summaries, including the percent of values in each category (relative frequency table) | Yes | `relative-frequency`, `missing-percent` |  |
| 6.12D(iii) | summarize categorical data with graphical summaries, including the percent bar graph | **Partly** | `percent-bar-largest` | The bar graph is described in words, and the student does not make it. |
| 6.12D(iv) | use these summaries to describe the data distribution | **Partly** | `percent-bar-largest` | The student only names the largest group. |

### 6.13. Reading data

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 6.13A(i) | interpret numeric data summarized in dot plots | **Partly** | `dotplot-mode` | The plot is described in words, not shown. |
| 6.13A(ii) | interpret numeric data summarized in stem-and-leaf plots | **Partly** | `stemleaf-count` | The plot is described in words, not shown. |
| 6.13A(iii) | interpret numeric data summarized in histograms | **Partly** | `histogram-total` | The counts are in a table. No histogram is shown. |
| 6.13A(iv) | interpret numeric data summarized in box plots | **Partly** | `boxplot-iqr`, `boxplot-center-compare` | The plot is described in words, not shown. |
| 6.13B(i) | distinguish between situations that yield data with and without variability | Yes | `deterministic-vs-data`, `varying-data`, `constant-data`, `compare-variability` |  |

### 6.14. Personal financial literacy

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 6.14A(i) | compare the features of a checking account offered by different local financial institutions | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 6.14A(ii) | compare the costs of a checking account offered by different local financial institutions | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 6.14A(iii) | compare the features of a debit card offered by different local financial institutions | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 6.14A(iv) | compare the costs of a debit card offered by different local financial institutions | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 6.14B(i) | distinguish between debit cards and credit cards | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 6.14C(i) | balance a check register that includes deposits | Yes | `deposit`, `deposit-withdrawal`, `missing-transaction` |  |
| 6.14C(ii) | balance a check register that includes withdrawals | Yes | `withdrawal`, `deposit-withdrawal` |  |
| 6.14C(iii) | balance a check register that includes transfers | Yes | `transfer-out` | One question family only. |
| 6.14D(i) | explain why it is important to establish a positive credit history | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 6.14E(i) | describe the information in a credit report | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 6.14E(ii) | describe how long it is retained | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 6.14F(i) | describe the value of credit reports to borrowers | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 6.14F(ii) | describe the value of credit reports to lenders | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 6.14G(i) | explain various methods to pay for college, including through savings | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 6.14G(ii) | explain various methods to pay for college, including through grants | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 6.14G(iii) | explain various methods to pay for college, including through scholarships | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 6.14G(iv) | explain various methods to pay for college, including through student loans | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 6.14G(v) | explain various methods to pay for college, including through work-study | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 6.14H(i) | compare the annual salary of several occupations requiring various levels of post-secondary education or vocational training | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 6.14H(ii) | calculate the effects of the different annual salaries on lifetime income | **No** | — | No question on this. The practice bank has nothing on this standard. |

---

## What is not verified

| Not verified | What would settle it |
|---|---|
| That a state reviewer would agree with each "Yes" and each "Partly" | A Texas math specialist reads the table |
| That students can open every one of these on the live site. All 237 opened in a [local build check](https://github.com/matthewhawkinsus1-crypto/mathmaster-platform/blob/fd3b50a5b/docs/handoffs/lanes/grades-6-8-pictures-check.md) on 24 December 2026, by another session. | Someone signs in and opens a sample on the live site |
| Teacher materials. The state asks for coverage in student **and** teacher materials. I looked only at student questions. | A second pass over the teacher guides |
| That this is the state's newest grade 6 list | See [the breakout lists](README.md#the-states-breakout-lists) |

[ph3]: https://tea.texas.gov/curriculum-and-instruction/instructional-materials/publishers/imra-publisher-handbook/phase-3-instructional-materials-review
[bk6]: https://tea.texas.gov/curriculum-and-instruction/instructional-materials/review-and-adoption-process/breakout-documents/math-grade-6-breakouts.pdf
