# Grade 7: which questions cover each part of each state standard

> **Research to inform the owner. It is not legal advice, and it is not an official alignment.** Made on 24 December 2026 by an AI assistant. **No Texas math specialist has checked it.** One should, before a district sees it.

**In plain words:** the state splits the 43 grade 7 content standards into **163 parts**. This page looks for a question of ours for each part.

| Answer | Parts |
|---|---|
| **Yes**, at least one question asks a student to do it | **74** |
| **Partly**, close but something is missing | **34** |
| **No**, nothing found | **55** |

- **The practice bank has nothing on three money standards** (7.13B, C and D). That is 13 parts.
- **Probability has the most gaps.** 22 of the 44 parts in 7.6 have no question. No question has a student run a simulation, make a list or draw a tree diagram.
- **No question finds the surface area of a pyramid**, and no net is shown for any solid.
- **15 of the 43 standards have a "Yes" for every part.** 20 of the "Yes" parts have only one question family behind them. In a full state review a publisher must give "at least two citations for each breakout" ([Handbook, phase 3][ph3]).
- **There are no grade 7 lessons.** Everything here is from the practice bank. A few Algebra I warm-up questions carry grade 7 tags. They are not counted.

**Contents:** [what is missing](#what-is-missing) · [how to read the table](#how-to-read-the-table) · [the full table](#the-full-table) · [what is not verified](#what-is-not-verified)

---

## What is missing

**Why the 89 parts are not a "Yes".** Each part is counted once, under its main reason.

| Reason | Parts |
|---|---|
| No question on that standard at all | 13 |
| The state names a picture, plot, model or number line. We only describe it in words, or leave it out. | 20 |
| The state says write, make or give. The student only picks, reads or finds one value. | 15 |
| The state says rational numbers. We use only whole numbers or integers. | 4 |
| Another reason, given in the table | 37 |

**Being built, not a claim:** questions for the three money standards with none (13 parts), and drawn pictures for 15 questions that name one. They stay switched off until the owner says so. The [money questions](https://github.com/matthewhawkinsus1-crypto/mathmaster-platform/blob/fd3b50a5b/docs/handoffs/lanes/grades-6-8-pictures-check.md) may meet some parts only partly, because the state often says "explain" or "create".

**The 55 parts with no question at all:**

| Parts | How many | What I found |
|---|---|---|
| 7.4A(i)(vii) | 2 | No question starts from a picture. |
| 7.4A(x) | 1 | No real-world question starts from a plain list of numbers. |
| 7.4A(xi) | 1 | No real-world question starts from a graph. |
| 7.4B(i) | 1 | Every unit rate question is set in a real situation. |
| 7.4D(i)(ii)(iii) | 3 | The percent questions here do not use a ratio. |
| 7.4D(iv)(v) | 2 | The percent questions here do not use a rate. |
| 7.5A(i) | 1 | Every question compares sides between two shapes, never two sides of the same shape. |
| 7.5C(iii) | 1 | Every similar-shape question is only about figures, not a real situation. |
| 7.6A(i)(ii) | 2 | No question is about the outcomes of a simple event. |
| 7.6B(ii)(iv) | 2 | The right choice is always a random number method. |
| 7.6B(v)(vi)(vii)(viii) | 4 | Students choose a way to simulate. No question has them run one. |
| 7.6C(ii)(iv), 7.6I(iii)(iv) | 4 | No question uses data from a compound event. |
| 7.6D(ii) | 1 | The compound question asks for a probability, not a prediction. |
| 7.6G(iii) | 1 | No bar graph question asks for equal forms. |
| 7.6G(iv)(v)(vi) | 3 | The one dot plot question only reads one column. |
| 7.6G(viii)(ix) | 2 | The one circle graph question only finds a part of the whole. |
| 7.6I(ii) | 1 | No question links experimental results to a sample space. |
| 7.6I(v)(vii) | 2 | No question finds a theoretical probability from data. |
| 7.7A(i) | 1 | No question asks for a description in words. |
| 7.9D(ii)(iv)(vi)(viii) | 4 | No question finds the surface area of a pyramid. |
| 7.9D(iii) | 1 | The one triangular prism question asks for the total. |
| 7.12A(i) | 1 | No question compares shapes. |
| 7.13B (all), 7.13C (all), 7.13D (all) | 13 | No question on this. The practice bank has nothing on this standard. |
| 7.13F(v) | 1 | No question compares a rebate with anything. |

---

## How to read the table

- **The state's words** are from its [grade 7 list][bk7].
- **Yes** means I read the question's wording and it asks the student to do that part. A matching standard tag alone was not enough.
- **Partly** covers three cases I treated the same way every time:
  - The state names a picture, plot, model or number line, and we only describe it in words.
  - The state says write, make or give, and the student only picks or reads.
  - The state says rational numbers, and we use only whole numbers or integers.
- **Picking the right reason counts as "Yes"** where the state says describe or explain. The note says so only where it matters.
- **Question families** are shown by the last part of their name. A standard in brackets means the family is tagged to that standard, not this one.
- Not every question that fits is listed. 179 of the 212 families are cited.
- The 7 process standards (7.1A to 7.1G, 42 parts) are left out. Nothing here checks them.

**Missing pictures were checked on screen.** On 24 December 2026 another session opened all 212 questions in a [local build](https://github.com/matthewhawkinsus1-crypto/mathmaster-platform/blob/fd3b50a5b/docs/handoffs/lanes/grades-6-8-pictures-check.md). In 15, the words name a picture or table and nothing is drawn.

**Every question family** is in [`grade7_pathQuestionBank_seed.json`](../../../functions/seeds/pathQuestionBank/grade7_pathQuestionBank_seed.json), as it stood on the main branch at commit `5083a3cd6`.

---

## The full table

### 7.2. Number sets

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 7.2A(i) | extend previous knowledge of sets and subsets using a visual representation to describe relationships between sets of rational numbers | **Partly** | `integer-region`, `fraction-region`, `terminating-decimal` | The diagram is described in words, not shown. |

### 7.3. Operations

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 7.3A(i) | add rational numbers fluently | Yes | `add-fractions`, `mixed-operation` | The two fractions always have the same denominator. |
| 7.3A(ii) | subtract rational numbers fluently | Yes | `subtract-tenths`, `subtracting-a-negative` |  |
| 7.3A(iii) | multiply rational numbers fluently | Yes | `multiply-fraction-integer`, `mixed-operation` | One of the two numbers is always an integer. |
| 7.3A(iv) | divide rational numbers fluently | Yes | `divide-fractions` | One question family only. |
| 7.3B(i) | apply previous understandings of operations to solve problems using addition of rational numbers | **Partly** | `temperature-change`, `elevation-net-change`, `account-balance` | Every number is an integer. None is a fraction or a decimal. |
| 7.3B(ii) | apply previous understandings of operations to solve problems using subtraction of rational numbers | **Partly** | `elevation-net-change`, `account-balance` | Every number is an integer. None is a fraction or a decimal. |
| 7.3B(iii) | apply previous understandings of operations to solve problems using multiplication of rational numbers | Yes | `recipe-scale`, `multiply-fraction-integer` (7.3A) | One of the two numbers is always an integer. |
| 7.3B(iv) | apply previous understandings of operations to solve problems using division of rational numbers | Yes | `average-daily-change`, `divide-fractions` (7.3A) |  |
| 7.3B(v) | extend previous understandings of operations to solve problems using addition of rational numbers | **Partly** | `temperature-change`, `elevation-net-change`, `account-balance` | Every number is an integer. None is a fraction or a decimal. |
| 7.3B(vi) | extend previous understandings of operations to solve problems using subtraction of rational numbers | **Partly** | `elevation-net-change`, `account-balance` | Every number is an integer. None is a fraction or a decimal. |
| 7.3B(vii) | extend previous understandings of operations to solve problems using multiplication of rational numbers | Yes | `recipe-scale`, `multiply-fraction-integer` (7.3A) | One of the two numbers is always an integer. |
| 7.3B(viii) | extend previous understandings of operations to solve problems using division of rational numbers | Yes | `average-daily-change`, `divide-fractions` (7.3A) |  |

### 7.4. Rates, ratios and percents

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 7.4A(i) | represent constant rates of change in mathematical problems given pictorial representations | **No** | — | No question starts from a picture. |
| 7.4A(ii) | represent constant rates of change in mathematical problems given tabular representations | Yes | `table-equation` (7.7), `table-k` (7.4C) |  |
| 7.4A(iii) | represent constant rates of change in mathematical problems given verbal representations | **Partly** | `match-equation` | The student picks the equation. |
| 7.4A(iv) | represent constant rates of change in mathematical problems given numeric representations | **Partly** | `check-every-step` | The student decides if the rate is constant, but does not represent it. |
| 7.4A(v) | represent constant rates of change in mathematical problems given graphical representations | **Partly** | `point-k` (7.4C) | The graph is described in words, not shown. |
| 7.4A(vi) | represent constant rates of change in mathematical problems given algebraic representations, including d = rt | Yes | `graph-point` | One question family only. |
| 7.4A(vii) | represent constant rates of change in real-world problems given pictorial representations | **No** | — | No question starts from a picture. |
| 7.4A(viii) | represent constant rates of change in real-world problems given tabular representations | Yes | `table-rate` | One question family only. |
| 7.4A(ix) | represent constant rates of change in real-world problems given verbal representations | Yes | `distance-equation`, `predict-from-rate` |  |
| 7.4A(x) | represent constant rates of change in real-world problems given numeric representations | **No** | — | No real-world question starts from a plain list of numbers. |
| 7.4A(xi) | represent constant rates of change in real-world problems given graphical representations | **No** | — | No real-world question starts from a graph. |
| 7.4A(xii) | represent constant rates of change in real-world problems given algebraic representations, including d = rt | **Partly** | `distance-equation` | The student writes d = rt from words. No question starts from the equation. |
| 7.4B(i) | calculate unit rates from rates in mathematical problems | **No** | — | Every unit rate question is set in a real situation. |
| 7.4B(ii) | calculate unit rates from rates in real-world problems | Yes | `speed`, `cost-per-item`, `table-unit-rate`, `compare-unit-rates` |  |
| 7.4C(i) | determine the constant of proportionality (k = y/x) within mathematical problems | Yes | `equation-k`, `table-k`, `point-k`, `compare-k` |  |
| 7.4C(ii) | determine the constant of proportionality (k = y/x) within real-world problems | Yes | `context-k` | One question family only. |
| 7.4D(i) | solve problems involving ratios, including multi-step problems involving percent increase | **No** | — | The percent questions here do not use a ratio. |
| 7.4D(ii) | solve problems involving ratios, including multi-step problems involving percent decrease | **No** | — | The percent questions here do not use a ratio. |
| 7.4D(iii) | solve problems involving ratios, including financial literacy problems | **No** | — | The percent questions here do not use a ratio. |
| 7.4D(iv) | solve problems involving rates, including multi-step problems involving percent increase | **No** | — | The percent questions here do not use a rate. |
| 7.4D(v) | solve problems involving rates, including multi-step problems involving percent decrease | **No** | — | The percent questions here do not use a rate. |
| 7.4D(vi) | solve problems involving rates, including financial literacy problems | **Partly** | `compare-unit-rates` (7.4B), `cost-per-item` (7.4B) | Cost per item only. |
| 7.4D(vii) | solve problems involving percents, including multi-step problems involving percent increase | Yes | `percent-increase`, `percent-off-then-on`, `discount-then-tax` |  |
| 7.4D(viii) | solve problems involving percents, including multi-step problems involving percent decrease | Yes | `percent-decrease`, `discount-price`, `discount-then-tax`, `percent-off-then-on` |  |
| 7.4D(ix) | solve problems involving percents, including financial literacy problems | Yes | `discount-then-tax`, `sales-tax-total`, `discount-price` |  |
| 7.4E(i) | convert between measurement systems, including the use of proportions | **Partly** | `feet-meters`, `miles-kilometers` | No question sets up a proportion. |
| 7.4E(ii) | convert between measurement systems, including the use of unit rates | Yes | `inches-centimeters`, `feet-meters`, `miles-kilometers`, `reverse-km-miles` |  |

### 7.5. Similar figures and pi

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 7.5A(i) | generalize the critical attributes of similarity, including ratios within similar shapes | **No** | — | Every question compares sides between two shapes, never two sides of the same shape. |
| 7.5A(ii) | generalize the critical attributes of similarity, including ratios between similar shapes | Yes | `ratio-check`, `error-analysis`, `corresponding-sides`, `scale-factor` |  |
| 7.5B(i) | describe π as the ratio of the circumference of a circle to its diameter | Yes | `identify-pi-ratio`, `circumference-diameter-ratio`, `compare-circles` |  |
| 7.5C(i) | solve mathematical problems involving similar shape drawings | Yes | `similar-side-table`, `missing-side` (7.5A), `reverse-side` (7.5A) |  |
| 7.5C(ii) | solve mathematical problems involving scale drawings | Yes | `drawing-length`, `compare-scales` |  |
| 7.5C(iii) | solve real-world problems involving similar shape drawings | **No** | — | Every similar-shape question is only about figures, not a real situation. |
| 7.5C(iv) | solve real-world problems involving scale drawings | Yes | `blueprint-length`, `map-distance` |  |

### 7.6. Probability and data displays

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 7.6A(i) | represent sample spaces for simple events using lists | **No** | — | No question is about the outcomes of a simple event. |
| 7.6A(ii) | represent sample spaces for simple events using tree diagrams | **No** | — | No question is about the outcomes of a simple event. |
| 7.6A(iii) | represent sample spaces for compound events using lists | **Partly** | `missing-outcome`, `dice-spinner-count`, `spinner-coin-count` | Students count the outcomes or pick a kind of list. They do not make the list. |
| 7.6A(iv) | represent sample spaces for compound events using tree diagrams | **Partly** | `three-stage-count` | Students count the ends of the tree. They do not make the tree, and none is shown. |
| 7.6B(i) | select different simulations to represent simple events with technology | Yes | `simulate-fair-coin`, `simulate-die-event` |  |
| 7.6B(ii) | select different simulations to represent simple events without technology | **No** | — | The right choice is always a random number method. |
| 7.6B(iii) | select different simulations to represent compound events with technology | Yes | `compound-simulation` | One question family only. |
| 7.6B(iv) | select different simulations to represent compound events without technology | **No** | — | The right choice is always a random number method. |
| 7.6B(v) | use different simulations to represent simple events with technology | **No** | — | Students choose a way to simulate. No question has them run one. |
| 7.6B(vi) | use different simulations to represent simple events without technology | **No** | — | Students choose a way to simulate. No question has them run one. |
| 7.6B(vii) | use different simulations to represent compound events with technology | **No** | — | Students choose a way to simulate. No question has them run one. |
| 7.6B(viii) | use different simulations to represent compound events without technology | **No** | — | Students choose a way to simulate. No question has them run one. |
| 7.6C(i) | make predictions using experimental data for simple events | Yes | `predict-successes`, `predict-failures`, `reasonableness` |  |
| 7.6C(ii) | make predictions using experimental data for compound events | **No** | — | No question uses data from a compound event. |
| 7.6C(iii) | determine solutions using experimental data for simple events | Yes | `compare-experiments`, `reverse-needed-successes` |  |
| 7.6C(iv) | determine solutions using experimental data for compound events | **No** | — | No question uses data from a compound event. |
| 7.6D(i) | make predictions using theoretical probability for simple events | Yes | `predict-count` | One question family only. |
| 7.6D(ii) | make predictions using theoretical probability for compound events | **No** | — | The compound question asks for a probability, not a prediction. |
| 7.6D(iii) | determine solutions using theoretical probability for simple events | Yes | `die-greater`, `spinner-favorable`, `compare-probabilities` |  |
| 7.6D(iv) | determine solutions using theoretical probability for compound events | Yes | `compound-independent` | One question family only. |
| 7.6E(i) | find the probabilities of a simple event and its complement | Yes | `simple-complement`, `missing-event`, `percent-complement` |  |
| 7.6E(ii) | describe the relationship between [a simple event and its complement] | Yes | `identify-complement`, `complement-check`, `complement-of-an-event` |  |
| 7.6F(i) | use data from a random sample to make inferences about a population | Yes | `sample-proportion`, `sample-mean-inference`, `random-vs-biased` |  |
| 7.6G(i) | solve problems using data represented in bar graphs including part-to-whole comparisons | **Partly** | `fraction-of-total` | The display is described in words, not shown. |
| 7.6G(ii) | solve problems using data represented in bar graphs including part-to-part comparisons | **Partly** | `part-to-part` | The bar graph is described in words, not shown. |
| 7.6G(iii) | solve problems using data represented in bar graphs including equivalents | **No** | — | No bar graph question asks for equal forms. |
| 7.6G(iv) | solve problems using data represented in dot plots including part-to whole comparisons | **No** | — | The one dot plot question only reads one column. |
| 7.6G(v) | solve problems using data represented in dot plots including part-to part comparisons | **No** | — | The one dot plot question only reads one column. |
| 7.6G(vi) | solve problems using data represented in dot plots including equivalents | **No** | — | The one dot plot question only reads one column. |
| 7.6G(vii) | solve problems using data represented in circle graphs, including part-to-whole comparisons | **Partly** | `circle-part` | The circle graph is described in words, not shown. |
| 7.6G(viii) | solve problems using data represented in circle graphs, including part-to-part comparisons | **No** | — | The one circle graph question only finds a part of the whole. |
| 7.6G(ix) | solve problems using data represented in circle graphs, including equivalents | **No** | — | The one circle graph question only finds a part of the whole. |
| 7.6H(i) | solve problems using qualitative predictions from simple experiments | Yes | `qualitative-label` | One question family only. The right answer is always "Unlikely". |
| 7.6H(ii) | solve problems using qualitative comparisons from simple experiments | Yes | `more-likely` | One question family only. |
| 7.6H(iii) | solve problems using quantitative predictions from simple experiments | Yes | `quantitative-prediction`, `difference-prediction` |  |
| 7.6H(iv) | solve problems using quantitative comparisons from simple experiments | Yes | `difference-prediction`, `compare-experiments` (7.6C) |  |
| 7.6I(i) | determine experimental probabilities related to simple events using data | Yes | `die-experimental`, `coin-experimental` |  |
| 7.6I(ii) | determine experimental probabilities related to simple events using sample spaces | **No** | — | No question links experimental results to a sample space. |
| 7.6I(iii) | determine experimental probabilities related to compound events using data | **No** | — | No question uses data from a compound event. |
| 7.6I(iv) | determine experimental probabilities related to compound events using sample spaces | **No** | — | No question uses data from a compound event. |
| 7.6I(v) | determine theoretical probabilities related to simple events using data | **No** | — | No question finds a theoretical probability from data. |
| 7.6I(vi) | determine theoretical probabilities related to simple events using sample spaces | Yes | `coin-theoretical`, `spinner-favorable` (7.6D), `die-greater` (7.6D) |  |
| 7.6I(vii) | determine theoretical probabilities related to compound events using data | **No** | — | No question finds a theoretical probability from data. |
| 7.6I(viii) | determine theoretical probabilities related to compound events using sample spaces | Yes | `compound-independent` (7.6D) | One question family only. |

### 7.7. Linear relationships

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 7.7A(i) | represent linear relationships using verbal descriptions | **No** | — | No question asks for a description in words. |
| 7.7A(ii) | represent linear relationships using tables | **Partly** | `table-equation` | The table is given. The student does not make one. |
| 7.7A(iii) | represent linear relationships using graphs | Yes | `graph-point` | One question family only. |
| 7.7A(iv) | represent linear relationships using equations that simplify to the form y = mx + b | Yes | `table-equation`, `verbal-equation` |  |

### 7.8. Volume and circle formulas

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 7.8A(i) | model the relationship between the volume of a rectangular prism and a rectangular pyramid having both congruent bases and heights | **Partly** | `volume-ratio`, `pyramid-from-prism`, `prism-from-pyramid` | Students state or use the relationship. There is no model. |
| 7.8A(ii) | connect that relationship [of the volumes of the two polyhedra] to the formulas | Yes | `formula-choice`, `base-height-model` |  |
| 7.8B(i) | explain verbally the relationship between the volume of a triangular prism and a triangular pyramid having both congruent bases and heights | Yes | `relationship` | One question family only. |
| 7.8B(ii) | explain symbolically the relationship between the volume of a triangular prism and a triangular pyramid having both congruent bases and heights | Yes | `prism-compare`, `reverse-prism` |  |
| 7.8B(iii) | connect that relationship to the formulas | Yes | `error-formula`, `pyramid-volume` |  |
| 7.8C(i) | use models to determine the approximate formulas for the circumference of a circle | **Partly** | `approx-circumference` | There is no model to look at. Students only use or pick the formula. |
| 7.8C(ii) | use models to determine the approximate formulas for the area of a circle | **Partly** | `approx-area` | There is no model to look at. Students only use or pick the formula. |
| 7.8C(iii) | connect the models to the actual [circumference] formula | **Partly** | `circumference-formula`, `formula-compare` | There is no model to look at. Students only use or pick the formula. |
| 7.8C(iv) | connect the models to the actual [area] formula | **Partly** | `area-formula`, `formula-compare` | There is no model to look at. Students only use or pick the formula. |

### 7.9. Volume, area and surface area

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 7.9A(i) | solve problems involving the volume of rectangular prisms | Yes | `rectangular-prism` | One question family only. |
| 7.9A(ii) | solve problems involving the volume of triangular prisms | Yes | `triangular-prism` | One question family only. The area of the base is given. |
| 7.9A(iii) | solve problems involving the volume of rectangular pyramids | Yes | `rectangular-pyramid`, `base-height-model` (7.8A) |  |
| 7.9A(iv) | solve problems involving the volume of triangular pyramids | Yes | `triangular-pyramid`, `pyramid-volume` (7.8B) | The area of the base is given. |
| 7.9B(i) | determine the circumference of circles | Yes | `circumference-diameter`, `circumference-radius` |  |
| 7.9B(ii) | determine the area of circles | Yes | `area-radius`, `diameter-not-radius`, `area-vs-circumference-formula` |  |
| 7.9C(i) | determine the area of composite figures containing combinations of rectangles, squares, parallelograms, trapezoids, triangles, semicircles, and quarter circles | **Partly** | `rectangle-triangle`, `semicircle-rectangle`, `two-rectangles` | No figure uses a parallelogram, a trapezoid or a quarter circle. No figure is shown. |
| 7.9D(i) | solve problems involving the lateral surface area of a rectangular prism by determining the area of the shape's net | **Partly** | `rectangular-prism-lateral` | No net is shown. |
| 7.9D(ii) | solve problems involving the lateral surface area of a rectangular pyramid by determining the area of the shape's net | **No** | — | No question finds the surface area of a pyramid. |
| 7.9D(iii) | solve problems involving the lateral surface area of a triangular prism by determining the area of the shape's net | **No** | — | The one triangular prism question asks for the total. |
| 7.9D(iv) | solve problems involving the lateral surface area of a triangular pyramid by determining the area of the shape's net | **No** | — | No question finds the surface area of a pyramid. |
| 7.9D(v) | solve problems involving the total surface area of a rectangular prism by determining the area of the shape's net | **Partly** | `rectangular-prism-sa`, `net-method`, `missing-face` | The net is described in words, not shown. |
| 7.9D(vi) | solve problems involving the total surface area of a rectangular pyramid by determining the area of the shape's net | **No** | — | No question finds the surface area of a pyramid. |
| 7.9D(vii) | solve problems involving the total surface area of a triangular prism by determining the area of the shape's net | **Partly** | `triangular-prism-sa` | No net is shown. |
| 7.9D(viii) | solve problems involving the total surface area of a triangular pyramid by determining the area of the shape's net | **No** | — | No question finds the surface area of a pyramid. |

### 7.10. Writing two-step equations and inequalities

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 7.10A(i) | write one-variable, two-step equations to represent constraints or conditions within problems | Yes | `two-step-equation`, `match-model`, `one-step-or-two` |  |
| 7.10A(ii) | write one-variable, two-step inequalities to represent constraints or conditions within problems | Yes | `at-least-inequality`, `at-most-inequality` |  |
| 7.10B(i) | represent solutions for one-variable, two-step equations on number lines | **Partly** | `equation-point` | The student types the number. Nothing is placed on a number line. |
| 7.10B(ii) | represent solutions for one-variable, two-step inequalities on number lines | Yes | `greater-ray`, `less-ray`, `at-least-ray`, `at-most-ray` |  |
| 7.10C(i) | write a corresponding real-world problem given a one-variable, two-step equation or inequality | **Partly** | `equation-scenario`, `at-least-scenario`, `at-most-scenario` | Students pick a story. They do not write one. |

### 7.11. Solving two-step equations and inequalities

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 7.11A(i) | model one-variable, two-step equations | **Partly** | `subtract-equation`, `two-step-equation` (7.10A) | Students write it. There are no tiles, balance or diagram. |
| 7.11A(ii) | model one-variable, two-step inequalities | **Partly** | `at-least-inequality` (7.10A), `at-most-inequality` (7.10A) | Students write it. There are no tiles, balance or diagram. |
| 7.11A(iii) | solve one-variable, two-step equations | Yes | `add-equation`, `subtract-equation`, `negative-constant` |  |
| 7.11A(iv) | solve one-variable, two-step inequalities | Yes | `solve-at-least`, `solve-at-most` |  |
| 7.11B(i) | determine if the given value(s) make(s) one-variable, two-step equations true | Yes | `equation-true`, `candidate-table`, `does-the-value-fit` |  |
| 7.11B(ii) | determine if the given value(s) make(s) one-variable, two-step inequalities true | Yes | `inequality-test`, `boundary-inclusive`, `find-false-value` |  |
| 7.11C(i) | write equations using geometry concepts, including the sum of the angles in a triangle | **Partly** | `triangle-angle`, `triangle-expression`, `triangle-not-quadrilateral` | Students find the angle. No question asks them to write the equation. |
| 7.11C(ii) | write equations using angle relationships | **Partly** | `angle-equation-choice` | The student picks the equation. |
| 7.11C(iii) | solve equations using geometry concepts, including the sum of the angles in a triangle | Yes | `triangle-angle`, `triangle-expression` |  |
| 7.11C(iv) | solve equations using angle relationships | Yes | `complementary`, `supplementary` |  |

### 7.12. Comparing data

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 7.12A(i) | compare two groups of numeric data using comparative dot plots or box plots by comparing their shapes | **No** | — | No question compares shapes. |
| 7.12A(ii) | compare two groups of numeric data using comparative dot plots or box plots by comparing their centers | **Partly** | `compare-medians`, `median-difference` | The plots are described in words, not shown. |
| 7.12A(iii) | compare two groups of numeric data using comparative dot plots or box plots by comparing their spreads | **Partly** | `shape-center-spread`, `compare-iqr` | The plots are described in words, not shown. |
| 7.12B(i) | use data from a random sample to make inferences about a population | Yes | `population-percent`, `population-count`, `inference-caution`, `sample-method` |  |
| 7.12C(i) | compare two populations based on data in random samples from these populations, including informal comparative inferences about differences between the two populations | Yes | `compare-sample-means`, `claim-strength`, `overlap-interpretation`, `spread-comparison` |  |

### 7.13. Personal financial literacy

| Part | What the state asks | Covered? | Question families | Note |
|---|---|---|---|---|
| 7.13A(i) | calculate the sales tax for a given purchase | Yes | `sales-tax`, `total-with-tax` |  |
| 7.13A(ii) | calculate income tax for earned wages | Yes | `income-tax` | One question family only. |
| 7.13B(i) | identify the components of a personal budget, including income | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 7.13B(ii) | identify the components of a personal budget, including planned savings for college | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 7.13B(iii) | identify the components of a personal budget, including retirement | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 7.13B(iv) | identify the components of a personal budget, including emergencies | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 7.13B(v) | identify the components of a personal budget, including taxes | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 7.13B(vi) | identify the components of a personal budget, including fixed expenses | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 7.13B(vii) | identify the components of a personal budget, including variable expenses | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 7.13B(viii) | calculate what percentage each category comprises of the total budget | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 7.13C(i) | create a financial assets and liabilities record | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 7.13C(ii) | organize a financial assets and liabilities record | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 7.13C(iii) | construct a net worth statement | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 7.13D(i) | use a family budget estimator to determine the minimum household budget needed for a family to meet its basic needs in the student's city or another large city nearby | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 7.13D(ii) | use a family budget estimator to determine the average hourly wage needed for a family to meet its basic needs in the student's city or another large city nearby | **No** | — | No question on this. The practice bank has nothing on this standard. |
| 7.13E(i) | calculate simple interest earnings | Yes | `simple-interest` | One question family only. |
| 7.13E(ii) | calculate compound interest earnings | Yes | `compound-balance` | One question family only. It asks for the balance, not the interest alone. |
| 7.13E(iii) | compare simple interest and compound interest earnings | Yes | `compound-minus-simple`, `compare-interest`, `simple-versus-compound` |  |
| 7.13F(i) | analyze monetary incentives, including sales | Yes | `percent-discount`, `sale-price` |  |
| 7.13F(ii) | analyze monetary incentives, including rebates | Yes | `rebate-final` | One question family only. |
| 7.13F(iii) | analyze monetary incentives, including coupons | Yes | `incentive-order`, `coupon-vs-percent` |  |
| 7.13F(iv) | compare monetary incentives, including sales | Yes | `coupon-vs-percent` | One question family only. |
| 7.13F(v) | compare monetary incentives, including rebates | **No** | — | No question compares a rebate with anything. |
| 7.13F(vi) | compare monetary incentives, including coupons | Yes | `coupon-vs-percent` | One question family only. |

---

## What is not verified

| Not verified | What would settle it |
|---|---|
| That a state reviewer would agree with each "Yes" and each "Partly" | A Texas math specialist reads the table |
| That students can open every one of these on the live site. All 212 opened in a [local build check](https://github.com/matthewhawkinsus1-crypto/mathmaster-platform/blob/fd3b50a5b/docs/handoffs/lanes/grades-6-8-pictures-check.md) on 24 December 2026, by another session. | Someone signs in and opens a sample on the live site |
| Teacher materials. The state asks for coverage in student **and** teacher materials. I looked only at student questions. | A second pass over the teacher guides |
| That this is the state's newest grade 7 list | See [the breakout lists](README.md#the-states-breakout-lists) |

[ph3]: https://tea.texas.gov/curriculum-and-instruction/instructional-materials/publishers/imra-publisher-handbook/phase-3-instructional-materials-review
[bk7]: https://tea.texas.gov/curriculum-and-instruction/instructional-materials/review-and-adoption-process/breakout-documents/math-grade-7-breakouts.pdf
