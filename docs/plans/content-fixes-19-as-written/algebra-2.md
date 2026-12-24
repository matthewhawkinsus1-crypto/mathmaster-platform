Written for MathMaster from the state standards. No outside lesson was used.

Fuller note: the files opened were the five in this folder that hold the task: state-words.md, practice-bank.json, writing-standard.md, ANSWER-TYPES.md and PLATFORM-LIMITS.md. The tool also put some things in view on its own: the project's short CLAUDE.md (one line that points to AGENTS.md, which was not opened), general tool and skill descriptions, and a one-line note that an earlier exchange was interrupted. None of these had math content or lesson content.

# Twelve practice questions: base 10 and base e graphs

## How to read this file

- In student text, `{m}` stands for a changing number. LaTeX braces stay as they are: `10^{x+{s}}` with s = 2 becomes `10^{x+2}`.
- In backticks, a formula uses the changing numbers by name. `**` means power, `*` means times, `log10` is the base 10 log, `ln` is the base e log, `e` is 2.71828..., and `round1` means round to the nearest tenth.
- `inf` means $\infty$. The bracket `[` or `]` means the end is included.
- Write a changing or worked-out number with no extra zeros: 2, not 2.0. Write 0, not -0.
- The student reads the text, then the table if there is one, then the labels in order. The letters A, B, C in front of the labels are for the builder. Leave them out. Keep "Point A" where it is part of a label.
- Kind 1 is a graph question: points first, then the curve, then typed boxes. Kind 2 has boxes and no plane.
- In Kind 1, show no curve and no asymptote before the student has answered.
- Multiple choice options may be shuffled.

## Which question covers each part

| Part | Base | Change | Covered by |
| --- | --- | --- | --- |
| A2.2A(vi) | 10 | graph $10^x$, read its features | Question 1 |
| A2.2A(vii) | e | graph $e^x$, read its features | Question 2 |
| A2.5A(iii) | 10 | $b^x$: $af(x)$, a positive | Question 5 |
| A2.5A(iv) | 10 | $b^x$: $af(x)$, a negative | Question 3 |
| A2.5A(v) | e | $b^x$: $af(x)$, a positive | Question 6 |
| A2.5A(vi) | e | $b^x$: $af(x)$, a negative | Question 4 |
| A2.5A(ix) | 10 | $b^x$: $f(x)+d$, d positive | Question 3 |
| A2.5A(x) | 10 | $b^x$: $f(x)+d$, d negative | Question 5 |
| A2.5A(xi) | e | $b^x$: $f(x)+d$, d positive | Question 6 |
| A2.5A(xii) | e | $b^x$: $f(x)+d$, d negative | Question 4 |
| A2.5A(xv) | 10 | $b^x$: $f(x-c)$, c positive | Question 5 |
| A2.5A(xvi) | 10 | $b^x$: $f(x-c)$, c negative | Question 3 |
| A2.5A(xvii) | e | $b^x$: $f(x-c)$, c positive | Question 4 |
| A2.5A(xviii) | e | $b^x$: $f(x-c)$, c negative | Question 6 |
| A2.5A(xxi) | 10 | $\log_b(x)$: $af(x)$, a positive | Question 7, Question 9, Question 11 |
| A2.5A(xxii) | 10 | $\log_b(x)$: $af(x)$, a negative | Question 9 |
| A2.5A(xxiii) | e | $\log_b(x)$: $af(x)$, a positive | Question 8 |
| A2.5A(xxiv) | e | $\log_b(x)$: $af(x)$, a negative | Question 10, Question 12 |
| A2.5A(xxvii) | 10 | $\log_b(x)$: $f(x)+d$, d positive | Question 9 |
| A2.5A(xxviii) | 10 | $\log_b(x)$: $f(x)+d$, d negative | Question 7, Question 11 |
| A2.5A(xxix) | e | $\log_b(x)$: $f(x)+d$, d positive | Question 8, Question 12 |
| A2.5A(xxx) | e | $\log_b(x)$: $f(x)+d$, d negative | Question 10 |
| A2.5A(xxxiii) | 10 | $\log_b(x)$: $f(x-c)$, c positive | Question 7 |
| A2.5A(xxxiv) | 10 | $\log_b(x)$: $f(x-c)$, c negative | Question 9, Question 11 |
| A2.5A(xxxv) | e | $\log_b(x)$: $f(x-c)$, c positive | Question 10, Question 12 |
| A2.5A(xxxvi) | e | $\log_b(x)$: $f(x-c)$, c negative | Question 8 |

In every question the signs are fixed by the rule on the page. So every draw covers all the parts listed for it, not just some draws.


---

## Question 1. Graph base 10 and read its features

### 1. Parts and family

- Parts: A2.2A(vi)
- Base: 10
- Family: `mathmaster:A2.2A:v2-exponential-graph-attributes`
- Kind: 1 (graph, no choice box)

### 2. Depth and difficulty

- DOK 2
- Difficulty 2 of 4

### 3. What the student reads

Text:

> Graph $f(x)=10^x$. Use a calculator. Round heights to the nearest tenth.
>
> An asymptote is a line that the graph gets closer and closer to.

Labels, in order:

- A: Point A, where $x={p}$
- B: Point B, where the graph crosses the y-axis
- C: Point C, where $x={q}$
- D: Equation of the asymptote
- E: Domain: all the x-values you can use. Use interval form, like $(2,5)$.
- F: Range: all the y-values you can get. Use interval form, like $(2,5)$.
- G: When x goes up by 1, the height is multiplied by what number?

### 4. What is shown

An empty coordinate plane.

Window: x from `-1` to `1`, y from `-1` to `6`. Scale: x marks every 0.5, y marks every 1.

### 5. Changing numbers

Each may take these values:

- `p`: -0.6, -0.5, -0.4, -0.3, -0.2
- `q`: 0.2, 0.3, 0.4, 0.5, 0.6, 0.7

Rules between them:

- None. Every mix of these values is allowed.

Worked out from them:

- `Py` = `round1(10**p)`
- `Qy` = `round1(10**q)`

### 6 and 7. Answers and wrong answers

**Answer A.** Label: "Point A, where $x={p}$"

- Type: Point on the plane (placed or typed)
- Card: Shows the x-value. The x-value is given in the label.
- Right: `(p, Py)`
- Marking: Right if each number is within 0.05 of the one shown. This also takes the unrounded value. A point on the asymptote is wrong.
- Wrong: `(p, round1(10**(-p)))` | Mistake: dropped the minus sign in the exponent
- Wrong: `(p, -round1(10**(-p)))` | Mistake: thought a negative exponent makes a negative height
- Wrong: `(p, 0)` | Mistake: put the point on the asymptote
- Wrong: `(p, 10*p)` | Mistake: multiplied 10 by x

**Answer B.** Label: "Point B, where the graph crosses the y-axis"

- Type: Point on the plane (placed or typed)
- Card: Hides the x-value. Finding it is part of the work.
- Right: `(0, 1)`
- Marking: Right if each number is within 0.05 of the one shown. This also takes the unrounded value.
- Wrong: `(0, 0)` | Mistake: thought $10^0=0$
- Wrong: `(1, 0)` | Mistake: swapped the two coordinates
- Wrong: `(0, 10)` | Mistake: thought $10^0=10$

**Answer C.** Label: "Point C, where $x={q}$"

- Type: Point on the plane (placed or typed)
- Card: Shows the x-value. The x-value is given in the label.
- Right: `(q, Qy)`
- Marking: Right if each number is within 0.05 of the one shown. This also takes the unrounded value.
- Wrong: `(q, 10*q)` | Mistake: multiplied 10 by x
- Wrong: `(q, round1(10**(-q)))` | Mistake: made the exponent negative
- Wrong: `(q, 1)` | Mistake: treated the exponent as 0
- Wrong: `(Qy, q)` | Mistake: swapped the two coordinates

**Answer D.** Label: "Equation of the asymptote"

- Type: Equation box
- Right: `y = 0`
- Marking: Must be an equation. Also accept the sides swapped, spaces, or an equal decimal such as $2.0$ for $2$.
- Wrong: `x = 0` | Mistake: named the y-axis, not the x-axis
- Wrong: `y = 1` | Mistake: used the y-intercept
- Wrong: `y = 10` | Mistake: used the base

**Answer E.** Label: "Domain: all the x-values you can use. Use interval form, like $(2,5)$."

- Type: Domain box (interval)
- Right: `(-inf, inf)`
- Marking: Interval form is asked for. Also accept `inf` for $\infty$, with or without spaces, and "all real numbers".
- Wrong: `(0, inf)` | Mistake: gave the range
- Wrong: `[0, inf)` | Mistake: thought x cannot be negative
- Wrong: `(-1, 1)` | Mistake: used only the part in the window

**Answer F.** Label: "Range: all the y-values you can get. Use interval form, like $(2,5)$."

- Type: Range box (interval)
- Right: `(0, inf)`
- Marking: Interval form is required, and the question says so. Also accept `inf` or $\infty$, with or without spaces.
- Wrong: `[0, inf)` | Mistake: counted the asymptote as part of the graph
- Wrong: `(-inf, inf)` | Mistake: gave the domain
- Wrong: `(1, inf)` | Mistake: started the range at the y-intercept

**Answer G.** Label: "When x goes up by 1, the height is multiplied by what number?"

- Type: Number box
- Right: `10`
- Marking: Exact. Accept any equal decimal or fraction.
- Wrong: `1` | Mistake: gave the change in x
- Wrong: `9` | Mistake: subtracted 1 from 10 to get the change in height
- Wrong: `0.1` | Mistake: went left, not right

### 8. Hint

Hint: Start with $x=0$. Find $10^0$ on your calculator.

### 9. Feedback after a miss

Feedback: Put each x in the exponent. Then look at how low the left side goes.

### 10. Worked solution

Headline: Powers of 10 are always above 0.

1. Use the calculator: $10^{{p}}\approx {Py}$, $10^0=1$, and $10^{{q}}\approx {Qy}$.
2. Going left, heights shrink toward 0, so the asymptote is $y=0$.
3. Any x works. Every height is above 0.
4. One more x means one more factor of 10.

Answer summary: A $({p},{Py})$, B $(0,1)$, C $({q},{Qy})$. Asymptote $y=0$. Domain $(-\infty,\infty)$. Range $(0,\infty)$. Multiplied by 10.

### 11. Full example

Draw: `p = -0.3`, `q = 0.6`

Text:

> Graph $f(x)=10^x$. Use a calculator. Round heights to the nearest tenth.
>
> An asymptote is a line that the graph gets closer and closer to.

Labels, in order:

- A: Point A, where $x=-0.3$
- B: Point B, where the graph crosses the y-axis
- C: Point C, where $x=0.6$
- D: Equation of the asymptote
- E: Domain: all the x-values you can use. Use interval form, like $(2,5)$.
- F: Range: all the y-values you can get. Use interval form, like $(2,5)$.
- G: When x goes up by 1, the height is multiplied by what number?

Example window: x from -1 to 1, y from -1 to 6.

Example answers:

- A = $(-0.3,0.5)$
- B = $(0,1)$
- C = $(0.6,4)$
- D = $y=0$
- E = $(-\infty,\infty)$
- F = $(0,\infty)$
- G = $10$

Example solution:

1. Use the calculator: $10^{-0.3}\approx 0.5$, $10^0=1$, and $10^{0.6}\approx 4$.
2. Going left, heights shrink toward 0, so the asymptote is $y=0$.
3. Any x works. Every height is above 0.
4. One more x means one more factor of 10.

Example summary: A $(-0.3,0.5)$, B $(0,1)$, C $(0.6,4)$. Asymptote $y=0$. Domain $(-\infty,\infty)$. Range $(0,\infty)$. Multiplied by 10.

---

## Question 2. Does the graph of e to the x touch the axis?

### 1. Parts and family

- Parts: A2.2A(vii)
- Base: e
- Family: `mathmaster:A2.2A:v2-exponential-graph-attributes`
- Kind: 1 (graph, no choice box)

### 2. Depth and difficulty

- DOK 2
- Difficulty 3 of 4

### 3. What the student reads

Text:

> Graph $f(x)=e^x$. Use a calculator. Round heights to the nearest tenth.
>
> Nia's calculator shows only one decimal place. It shows 0.0 for $e^{-{n}}$. So Nia says the graph touches the x-axis at $x=-{n}$. Check this claim.
>
> An asymptote is a line that the graph gets closer and closer to.

Labels, in order:

- A: Point A, where $x={p}$
- B: Point B, where the graph crosses the y-axis
- C: Point C, where $x={q}$
- D: Compare the graph with the x-axis at $x=-{n}$. Is it above, on or below? Type one word.
- E: Equation of the asymptote
- F: Domain: all the x-values you can use. Use interval form, like $(2,5)$.
- G: Range: all the y-values you can get. Use interval form, like $(2,5)$.

### 4. What is shown

An empty coordinate plane.

Window: x from `-3` to `2`, y from `-1` to `5`. Scale: marks every 1.

### 5. Changing numbers

Each may take these values:

- `p`: -2, -1.5, -1, -0.5
- `q`: 0.8, 1, 1.5
- `n`: 4, 5, 6, 7, 8, 9

Rules between them:

- None. Every mix of these values is allowed.

Worked out from them:

- `Py` = `round1(e**p)`
- `Qy` = `round1(e**q)`

### 6 and 7. Answers and wrong answers

**Answer A.** Label: "Point A, where $x={p}$"

- Type: Point on the plane (placed or typed)
- Card: Shows the x-value. The x-value is given in the label.
- Right: `(p, Py)`
- Marking: Right if each number is within 0.05 of the one shown. This also takes the unrounded value. A point on the asymptote is wrong.
- Wrong: `(p, round1(e**(-p)))` | Mistake: dropped the minus sign in the exponent
- Wrong: `(p, -round1(e**(-p)))` | Mistake: thought a negative exponent makes a negative height
- Wrong: `(p, 0)` | Mistake: put the point on the asymptote

**Answer B.** Label: "Point B, where the graph crosses the y-axis"

- Type: Point on the plane (placed or typed)
- Card: Hides the x-value. Finding it is part of the work.
- Right: `(0, 1)`
- Marking: Right if each number is within 0.05 of the one shown. This also takes the unrounded value.
- Wrong: `(0, 0)` | Mistake: thought $e^0=0$
- Wrong: `(0, 2.7)` | Mistake: thought $e^0=e$
- Wrong: `(1, 0)` | Mistake: swapped the two coordinates

**Answer C.** Label: "Point C, where $x={q}$"

- Type: Point on the plane (placed or typed)
- Card: Shows the x-value. The x-value is given in the label.
- Right: `(q, Qy)`
- Marking: Right if each number is within 0.05 of the one shown. This also takes the unrounded value.
- Wrong: `(q, round1(e**(-q)))` | Mistake: made the exponent negative
- Wrong: `(q, round1(10**q))` | Mistake: used base 10, not base e
- Wrong: `(q, 1)` | Mistake: treated the exponent as 0
- Wrong: `(q, round1(e+q))` | Mistake: added e and x

**Answer D.** Label: "Compare the graph with the x-axis at $x=-{n}$. Is it above, on or below? Type one word."

- Type: One-word box
- Right: `above`
- Marking: One word. Capital letters do not matter. Also accept the word followed by "the x-axis". The label lists every word to choose from.
- Wrong: `on` | Mistake: trusted the rounded 0.0
- Wrong: `below` | Mistake: thought a negative exponent makes a negative height

**Answer E.** Label: "Equation of the asymptote"

- Type: Equation box
- Right: `y = 0`
- Marking: Must be an equation. Also accept the sides swapped, spaces, or an equal decimal such as $2.0$ for $2$.
- Wrong: `x = 0` | Mistake: named the y-axis, not the x-axis
- Wrong: `y = 1` | Mistake: used the y-intercept
- Wrong: `x = -n` | Mistake: used the x-value from Nia's claim

**Answer F.** Label: "Domain: all the x-values you can use. Use interval form, like $(2,5)$."

- Type: Domain box (interval)
- Right: `(-inf, inf)`
- Marking: Interval form is asked for. Also accept `inf` for $\infty$, with or without spaces, and "all real numbers".
- Wrong: `(0, inf)` | Mistake: gave the range
- Wrong: `(-n, inf)` | Mistake: stopped the graph where Nia thinks it touches the axis
- Wrong: `[0, inf)` | Mistake: thought x cannot be negative

**Answer G.** Label: "Range: all the y-values you can get. Use interval form, like $(2,5)$."

- Type: Range box (interval)
- Right: `(0, inf)`
- Marking: Interval form is required, and the question says so. Also accept `inf` or $\infty$, with or without spaces.
- Wrong: `[0, inf)` | Mistake: agreed with Nia that the height can be 0
- Wrong: `(-inf, inf)` | Mistake: gave the domain
- Wrong: `(1, inf)` | Mistake: started the range at the y-intercept

### 8. Hint

Hint: Start with $x=0$. Find $e^0$ on your calculator.

### 9. Feedback after a miss

Feedback: A rounded number is not the exact number. Can a power of $e$ be exactly 0?

### 10. Worked solution

Headline: Powers of $e$ get tiny, but they never reach 0.

1. Use the calculator: $e^{{p}}\approx {Py}$, $e^0=1$, and $e^{{q}}\approx {Qy}$.
2. $e^{-{n}}$ means 1 divided by $e^{{n}}$. That is tiny but above 0.
3. So the graph never touches $y=0$. That line is the asymptote.
4. Any x works. Every height is above 0.

Answer summary: A $({p},{Py})$, B $(0,1)$, C $({q},{Qy})$. At $x=-{n}$ the graph is above the x-axis. Asymptote $y=0$. Domain $(-\infty,\infty)$. Range $(0,\infty)$.

### 11. Full example

Draw: `p = -1`, `q = 1.5`, `n = 6`

Text:

> Graph $f(x)=e^x$. Use a calculator. Round heights to the nearest tenth.
>
> Nia's calculator shows only one decimal place. It shows 0.0 for $e^{-6}$. So Nia says the graph touches the x-axis at $x=-6$. Check this claim.
>
> An asymptote is a line that the graph gets closer and closer to.

Labels, in order:

- A: Point A, where $x=-1$
- B: Point B, where the graph crosses the y-axis
- C: Point C, where $x=1.5$
- D: Compare the graph with the x-axis at $x=-6$. Is it above, on or below? Type one word.
- E: Equation of the asymptote
- F: Domain: all the x-values you can use. Use interval form, like $(2,5)$.
- G: Range: all the y-values you can get. Use interval form, like $(2,5)$.

Example window: x from -3 to 2, y from -1 to 5.

Example answers:

- A = $(-1,0.4)$
- B = $(0,1)$
- C = $(1.5,4.5)$
- D = above
- E = $y=0$
- F = $(-\infty,\infty)$
- G = $(0,\infty)$

Example solution:

1. Use the calculator: $e^{-1}\approx 0.4$, $e^0=1$, and $e^{1.5}\approx 4.5$.
2. $e^{-6}$ means 1 divided by $e^{6}$. That is tiny but above 0.
3. So the graph never touches $y=0$. That line is the asymptote.
4. Any x works. Every height is above 0.

Example summary: A $(-1,0.4)$, B $(0,1)$, C $(1.5,4.5)$. At $x=-6$ the graph is above the x-axis. Asymptote $y=0$. Domain $(-\infty,\infty)$. Range $(0,\infty)$.

---

## Question 3. Flip, slide left and slide up a base 10 graph

### 1. Parts and family

- Parts: A2.5A(iv), A2.5A(ix), A2.5A(xvi)
- Base: 10
- Family: `mathmaster:A2.5A:v2-exponential-reflected-graph-attributes`
- Kind: 1 (graph, no choice box)

### 2. Depth and difficulty

- DOK 2
- Difficulty 3 of 4

### 3. What the student reads

Text:

> Start with $f(x)=10^x$. The new function is $g(x)=-{m}\cdot 10^{x+{s}}+{d}$. Points of $f$ move to new places on $g$. We say they land there.
>
> Graph $g$. An asymptote is a line that the graph gets closer and closer to. For $f$, the asymptote is $y=0$.

Labels, in order:

- A: Point A, where $(0,1)$ lands
- B: Point B, where $(-1,0.1)$ lands
- C: Equation of the asymptote of $g$
- D: Range of $g$: all the y-values you can get. Use interval form, like $(2,5)$.
- E: $f$ crosses the y-axis at height 1. At what height does $g$ cross it?
- F: Domain of $g$: all the x-values you can use. Use interval form, like $(2,5)$.

### 4. What is shown

An empty coordinate plane.

Window: x from `-s-2` to `s+1`, y from `min(-1, d-m-1)` to `d+m+1`. Scale: marks every 1.

### 5. Changing numbers

Each may take these values:

- `m`: 2, 3, 4
- `s`: 1, 2
- `d`: 1, 2, 3, 4, 5

Rules between them:

- None. Every mix of these values is allowed.

Worked out from them:

- `Ax` = `-s`
- `Ay` = `d-m`
- `Bx` = `-s-1`
- `By` = `d-0.1*m`
- `Y` = `d-m*10**s`
- `t` = `10**s`
- `w` = `0.1*m`

### 6 and 7. Answers and wrong answers

**Answer A.** Label: "Point A, where $(0,1)$ lands"

- Type: Point on the plane (placed or typed)
- Card: Hides the x-value. Finding it is part of the work.
- Right: `(Ax, Ay)`
- Marking: Right if each number is within 0.05 of the one shown. This also takes the unrounded value. A point on the asymptote is wrong.
- Wrong: `(s, d-m)` | Mistake: slid right, not left
- Wrong: `(-s, m+d)` | Mistake: lost the minus sign on the multiplier
- Wrong: `(-s, -m)` | Mistake: forgot to slide up
- Wrong: `(-s, -m*(1+d))` | Mistake: slid up first, then multiplied

**Answer B.** Label: "Point B, where $(-1,0.1)$ lands"

- Type: Point on the plane (placed or typed)
- Card: Hides the x-value. Finding it is part of the work.
- Right: `(Bx, By)`
- Marking: Right if each number is within 0.05 of the one shown. This also takes the unrounded value. A point on the asymptote is wrong.
- Wrong: `(-s-1, d)` | Mistake: put the point on the asymptote
- Wrong: `(-s-1, d+0.1*m)` | Mistake: lost the minus sign on the multiplier
- Wrong: `(s-1, d-0.1*m)` | Mistake: slid right, not left
- Wrong: `(-s-1, d-m)` | Mistake: used height 1, not height 0.1

**Answer C.** Label: "Equation of the asymptote of $g$"

- Type: Equation box
- Right: `y = d`
- Marking: Must be an equation. Also accept the sides swapped, spaces, or an equal decimal such as $2.0$ for $2$.
- Wrong: `y = 0` | Mistake: thought the asymptote never moves
- Wrong: `y = -m` | Mistake: used the multiplier
- Wrong: `y = -d` | Mistake: slid down, not up
- Wrong: `x = d` | Mistake: wrote a vertical line

**Answer D.** Label: "Range of $g$: all the y-values you can get. Use interval form, like $(2,5)$."

- Type: Range box (interval)
- Right: `(-inf, d)`
- Marking: Interval form is required, and the question says so. Also accept `inf` or $\infty$, with or without spaces.
- Wrong: `(d, inf)` | Mistake: missed that the graph flips
- Wrong: `(-inf, 0)` | Mistake: flipped but forgot to slide up
- Wrong: `(-inf, d]` | Mistake: counted the asymptote as part of the graph
- Wrong: `(-inf, d-m)` | Mistake: stopped the range at point A

**Answer E.** Label: "$f$ crosses the y-axis at height 1. At what height does $g$ cross it?"

- Type: Number box
- Right: `Y`
- Marking: Exact. Accept any equal decimal or fraction.
- Wrong: `d-m` | Mistake: used $10^0$, not the power at $x=0$ in $g$
- Wrong: `d+m*10**s` | Mistake: lost the minus sign
- Wrong: `-m*10**s` | Mistake: forgot to add at the end

**Answer F.** Label: "Domain of $g$: all the x-values you can use. Use interval form, like $(2,5)$."

- Type: Domain box (interval)
- Right: `(-inf, inf)`
- Marking: Interval form is asked for. Also accept `inf` for $\infty$, with or without spaces, and "all real numbers".
- Wrong: `(-inf, d)` | Mistake: gave the range
- Wrong: `(0, inf)` | Mistake: thought x cannot be negative
- Wrong: `(-s, inf)` | Mistake: thought the slide left cuts off the graph

### 8. Hint

Hint: Follow the point $(0,1)$ first. What x makes the exponent of $g$ equal 0?

### 9. Feedback after a miss

Feedback: Slide sideways, then multiply the height, then add. Check the sign at each step.

### 10. Worked solution

Headline: Slide left, flip and stretch, then slide up.

1. The points slide left {s}. Then multiply heights by $-{m}$ and add {d}.
2. A is $({Ax},{Ay})$. B has height $-{w}+{d}={By}$.
3. The asymptote moves up to $y={d}$. The graph is flipped, so it stays below.
4. At $x=0$, $g(0)=-{m}\cdot {t}+{d}={Y}$. Any x still works.

Answer summary: A $({Ax},{Ay})$, B $({Bx},{By})$. Asymptote $y={d}$. Range $(-\infty,{d})$. Crosses the y-axis at height {Y}. Domain $(-\infty,\infty)$, the same as for $f$.

### 11. Full example

Draw: `m = 3`, `s = 1`, `d = 4`

Text:

> Start with $f(x)=10^x$. The new function is $g(x)=-3\cdot 10^{x+1}+4$. Points of $f$ move to new places on $g$. We say they land there.
>
> Graph $g$. An asymptote is a line that the graph gets closer and closer to. For $f$, the asymptote is $y=0$.

Labels, in order:

- A: Point A, where $(0,1)$ lands
- B: Point B, where $(-1,0.1)$ lands
- C: Equation of the asymptote of $g$
- D: Range of $g$: all the y-values you can get. Use interval form, like $(2,5)$.
- E: $f$ crosses the y-axis at height 1. At what height does $g$ cross it?
- F: Domain of $g$: all the x-values you can use. Use interval form, like $(2,5)$.

Example window: x from -3 to 2, y from -1 to 8.

Example answers:

- A = $(-1,1)$
- B = $(-2,3.7)$
- C = $y=4$
- D = $(-\infty,4)$
- E = $-26$
- F = $(-\infty,\infty)$

Example solution:

1. The points slide left 1. Then multiply heights by $-3$ and add 4.
2. A is $(-1,1)$. B has height $-0.3+4=3.7$.
3. The asymptote moves up to $y=4$. The graph is flipped, so it stays below.
4. At $x=0$, $g(0)=-3\cdot 10+4=-26$. Any x still works.

Example summary: A $(-1,1)$, B $(-2,3.7)$. Asymptote $y=4$. Range $(-\infty,4)$. Crosses the y-axis at height -26. Domain $(-\infty,\infty)$, the same as for $f$.

---

## Question 4. Three steps from e to the x

### 1. Parts and family

- Parts: A2.5A(vi), A2.5A(xii), A2.5A(xvii)
- Base: e
- Family: `mathmaster:A2.5A:v2-exponential-reflected-graph-attributes`
- Kind: 1 (graph, no choice box)

### 2. Depth and difficulty

- DOK 2
- Difficulty 3 of 4

### 3. What the student reads

Text:

> Kofi changes $f(x)=e^x$ one step at a time. The table shows the steps. The last rule is $g$. Points of $f$ move to new places on $g$. We say they land there.
>
> Graph $g$. Round heights to the nearest tenth. An asymptote is a line that the graph gets closer and closer to.

Table above the boxes:

| Step | What Kofi does | New rule |
| --- | --- | --- |
| 1 | Multiply $f(x)$ by $-{m}$ | $y=-{m}\cdot e^x$ |
| 2 | Replace $x$ with $x-{c}$ | $y=-{m}\cdot e^{x-{c}}$ |
| 3 | Subtract {k} | $g(x)=-{m}\cdot e^{x-{c}}-{k}$ |

Labels, in order:

- A: Point A, where $(0,1)$ lands on $g$
- B: Point B, where $(1,e)$ lands on $g$
- C: After Step 1 only, at what height does the graph cross the y-axis?
- D: Equation of the asymptote after Step 2
- E: Equation of the asymptote after Step 3
- F: Range of $g$: all the y-values you can get. Use interval form, like $(2,5)$.

### 4. What is shown

An empty coordinate plane. The table in section 3 is shown above it.

Window: x from `-c-1` to `c+2`, y from `floor(Qy)-1` to `1`. Scale: marks every 1.

### 5. Changing numbers

Each may take these values:

- `m`: 0.5, 1.5, 2
- `c`: 1, 2, 3
- `k`: 1, 2, 3

Rules between them:

- None. Every mix of these values is allowed.

Worked out from them:

- `Py` = `-m-k`
- `Qx` = `c+1`
- `Qy` = `round1(-m*e-k)`

### 6 and 7. Answers and wrong answers

**Answer A.** Label: "Point A, where $(0,1)$ lands on $g$"

- Type: Point on the plane (placed or typed)
- Card: Hides the x-value. Finding it is part of the work.
- Right: `(c, Py)`
- Marking: Right if each number is within 0.05 of the one shown. This also takes the unrounded value. A point on the asymptote is wrong.
- Wrong: `(-c, -m-k)` | Mistake: slid left, not right
- Wrong: `(c, m-k)` | Mistake: lost the minus sign on the multiplier
- Wrong: `(c, -m+k)` | Mistake: slid up, not down
- Wrong: `(c, -k)` | Mistake: put the point on the asymptote

**Answer B.** Label: "Point B, where $(1,e)$ lands on $g$"

- Type: Point on the plane (placed or typed)
- Card: Hides the x-value. Finding it is part of the work.
- Right: `(Qx, Qy)`
- Marking: Right if each number is within 0.05 of the one shown. This also takes the unrounded value. A point on the asymptote is wrong.
- Wrong: `(1-c, Qy)` | Mistake: slid left, not right
- Wrong: `(c+1, round1(m*e-k))` | Mistake: lost the minus sign on the multiplier
- Wrong: `(c+1, -m-k)` | Mistake: used height 1, not height e
- Wrong: `(c+1, round1(-m*e))` | Mistake: forgot Step 3

**Answer C.** Label: "After Step 1 only, at what height does the graph cross the y-axis?"

- Type: Number box
- Right: `-m`
- Marking: Exact. Accept any equal decimal or fraction.
- Wrong: `m` | Mistake: lost the minus sign
- Wrong: `1` | Mistake: thought Step 1 does not change the height
- Wrong: `-1` | Mistake: flipped the graph but did not multiply by {m}

**Answer D.** Label: "Equation of the asymptote after Step 2"

- Type: Equation box
- Right: `y = 0`
- Marking: Must be an equation. Also accept the sides swapped, spaces, or an equal decimal such as $2.0$ for $2$.
- Wrong: `y = c` | Mistake: moved a flat line up for a sideways slide
- Wrong: `y = -c` | Mistake: moved a flat line down for a sideways slide
- Wrong: `x = c` | Mistake: mixed up a flat line and an upright one
- Wrong: `y = -m` | Mistake: thought multiplying moves the asymptote

**Answer E.** Label: "Equation of the asymptote after Step 3"

- Type: Equation box
- Right: `y = -k`
- Marking: Must be an equation. Also accept the sides swapped, spaces, or an equal decimal such as $2.0$ for $2$.
- Wrong: `y = 0` | Mistake: thought the asymptote never moves
- Wrong: `y = k` | Mistake: slid up, not down
- Wrong: `x = c` | Mistake: wrote an upright line from Step 2
- Wrong: `y = -m-k` | Mistake: used the height of point A

**Answer F.** Label: "Range of $g$: all the y-values you can get. Use interval form, like $(2,5)$."

- Type: Range box (interval)
- Right: `(-inf, -k)`
- Marking: Interval form is required, and the question says so. Also accept `inf` or $\infty$, with or without spaces.
- Wrong: `(-k, inf)` | Mistake: missed that the graph flips
- Wrong: `(-inf, 0)` | Mistake: forgot Step 3
- Wrong: `(-inf, k)` | Mistake: slid up, not down
- Wrong: `(-inf, -m-k)` | Mistake: stopped the range at point A

### 8. Hint

Hint: Do Step 1 first. Multiply the height of $(0,1)$ and keep its x-value.

### 9. Feedback after a miss

Feedback: Take one step at a time. Ask if the step changes x-values or heights.

### 10. Worked solution

Headline: Each step changes one thing.

1. Step 1 flips the graph. The point $(0,1)$ goes to $(0,-{m})$.
2. Step 2 slides it right {c}. A flat line stays in place.
3. Step 3 slides it down {k}. The asymptote is $y=-{k}$. The graph stays below.
4. A is $({c},{Py})$. B has height $-{m}\cdot e-{k}\approx {Qy}$.

Answer summary: A $({c},{Py})$, B $({Qx},{Qy})$. After Step 1, the height is $-{m}$. After Step 2, the asymptote is still $y=0$. After Step 3, it is $y=-{k}$. Range $(-\infty,-{k})$.

### 11. Full example

Draw: `m = 1.5`, `c = 2`, `k = 1`

Text:

> Kofi changes $f(x)=e^x$ one step at a time. The table shows the steps. The last rule is $g$. Points of $f$ move to new places on $g$. We say they land there.
>
> Graph $g$. Round heights to the nearest tenth. An asymptote is a line that the graph gets closer and closer to.

Table above the boxes:

| Step | What Kofi does | New rule |
| --- | --- | --- |
| 1 | Multiply $f(x)$ by $-1.5$ | $y=-1.5\cdot e^x$ |
| 2 | Replace $x$ with $x-2$ | $y=-1.5\cdot e^{x-2}$ |
| 3 | Subtract 1 | $g(x)=-1.5\cdot e^{x-2}-1$ |

Labels, in order:

- A: Point A, where $(0,1)$ lands on $g$
- B: Point B, where $(1,e)$ lands on $g$
- C: After Step 1 only, at what height does the graph cross the y-axis?
- D: Equation of the asymptote after Step 2
- E: Equation of the asymptote after Step 3
- F: Range of $g$: all the y-values you can get. Use interval form, like $(2,5)$.

Example window: x from -3 to 4, y from -7 to 1.

Example answers:

- A = $(2,-2.5)$
- B = $(3,-5.1)$
- C = $-1.5$
- D = $y=0$
- E = $y=-1$
- F = $(-\infty,-1)$

Example solution:

1. Step 1 flips the graph. The point $(0,1)$ goes to $(0,-1.5)$.
2. Step 2 slides it right 2. A flat line stays in place.
3. Step 3 slides it down 1. The asymptote is $y=-1$. The graph stays below.
4. A is $(2,-2.5)$. B has height $-1.5\cdot e-1\approx -5.1$.

Example summary: A $(2,-2.5)$, B $(3,-5.1)$. After Step 1, the height is $-1.5$. After Step 2, the asymptote is still $y=0$. After Step 3, it is $y=-1$. Range $(-\infty,-1)$.

---

## Question 5. A base 10 graph that now crosses the x-axis

### 1. Parts and family

- Parts: A2.5A(iii), A2.5A(x), A2.5A(xv)
- Base: 10
- Family: `mathmaster:A2.5A:v2-exponential-compression-translation-analysis`
- Kind: 2 (boxes, no plane)

### 2. Depth and difficulty

- DOK 3
- Difficulty 4 of 4

### 3. What the student reads

Text:

> The graph of $f(x)=10^x$ never crosses the x-axis. The graph of $g(x)={a}\cdot 10^{x-{c}}-{d}$ does. Points of $f$ move to new places on $g$. We say they land there.
>
> An asymptote is a line that the graph gets closer and closer to. For $f$, the asymptote is $y=0$.

Labels, in order:

- A: What does multiplying by {a} do to the graph of $f$?
    - Each point moves up {a}.
    - Each point moves right {a}.
    - Each height is divided by {a}.
    - Each height becomes {a} times the old height.
- B: Equation of the asymptote of $g$
- C: Range of $g$: all the y-values you can get. Use interval form, like $(2,5)$.
- D: Where does $(0,1)$ land? Write $(x,y)$.
- E: At what x-value does $g$ cross the x-axis?

### 4. What is shown

No plane.

Window: none.

### 5. Changing numbers

Each may take these values:

- `a`: 0.2, 0.3, 0.4, 0.5, 2, 3, 4, 5
- `n`: 1, 2
- `c`: 1, 2, 3, 4, 5

Rules between them:

- Keep the draw only if `a < 1 or n == 1`

Worked out from them:

- `d` = `a*10**n`
- `Py` = `a-d`
- `X` = `c+n`
- `r` = `10**n`

### 6 and 7. Answers and wrong answers

**Answer A.** Label: "What does multiplying by {a} do to the graph of $f$?"

- Type: Choice box, 4 options, one right
- Right option: Each height becomes {a} times the old height.
- Wrong option: Each point moves up {a}. | Mistake: added, when the rule multiplies
- Wrong option: Each point moves right {a}. | Mistake: thought an outside number moves the graph sideways
- Wrong option: Each height is divided by {a}. | Mistake: did the opposite of multiplying

**Answer B.** Label: "Equation of the asymptote of $g$"

- Type: Equation box
- Right: `y = -d`
- Marking: Must be an equation. Also accept the sides swapped, spaces, or an equal decimal such as $2.0$ for $2$.
- Wrong: `y = 0` | Mistake: thought the asymptote never moves
- Wrong: `y = d` | Mistake: slid up, not down
- Wrong: `y = c` | Mistake: used the number from the exponent
- Wrong: `y = a-d` | Mistake: used the height where (0,1) lands

**Answer C.** Label: "Range of $g$: all the y-values you can get. Use interval form, like $(2,5)$."

- Type: Range box (interval)
- Right: `(-d, inf)`
- Marking: Interval form is required, and the question says so. Also accept `inf` or $\infty$, with or without spaces.
- Wrong: `(0, inf)` | Mistake: thought the range never moves
- Wrong: `[-d, inf)` | Mistake: counted the asymptote as part of the graph
- Wrong: `(-inf, -d)` | Mistake: thought sliding down flips the graph
- Wrong: `(d, inf)` | Mistake: slid up, not down

**Answer D.** Label: "Where does $(0,1)$ land? Write $(x,y)$."

- Type: Ordered pair box
- Right: `(c, Py)`
- Marking: Exact. Both numbers must match. Accept any equal decimal or fraction.
- Wrong: `(-c, a-d)` | Mistake: slid left, not right
- Wrong: `(c, 1-d)` | Mistake: forgot to multiply by a
- Wrong: `(c, a*(1-d))` | Mistake: slid down first, then multiplied
- Wrong: `(c, a+d)` | Mistake: slid up, not down

**Answer E.** Label: "At what x-value does $g$ cross the x-axis?"

- Type: Number box
- Right: `X`
- Marking: Exact. Accept any equal decimal or fraction.
- Wrong: `c` | Mistake: used the x-value where (0,1) lands
- Wrong: `n` | Mistake: found the exponent but forgot the slide right
- Wrong: `n-c` | Mistake: slid left, not right
- Wrong: `c+10**n` | Mistake: used the power of 10, not its exponent

### 8. Hint

Hint: Match each number in $g$ to a move. Which numbers are outside the exponent?

### 9. Feedback after a miss

Feedback: At the crossing, $g(x)=0$. Get the power of 10 alone, then compare exponents.

### 10. Worked solution

Headline: Sliding down lets the graph cross the x-axis.

1. Multiply heights by {a}, slide right {c}, and slide down {d}.
2. The asymptote is $y=-{d}$. The graph is above it. $(0,1)$ lands at $({c},{Py})$.
3. At the crossing, ${a}\cdot 10^{x-{c}}={d}$. Divide: $10^{x-{c}}={r}$.
4. The exponent $x-{c}$ must be {n}. So $x={X}$.

Answer summary: Each height becomes {a} times the old height. Asymptote $y=-{d}$. Range $(-{d},\infty)$. Lands at $({c},{Py})$. Crosses the x-axis at $x={X}$.

### 11. Full example

Draw: `a = 0.5`, `n = 1`, `c = 3`

Text:

> The graph of $f(x)=10^x$ never crosses the x-axis. The graph of $g(x)=0.5\cdot 10^{x-3}-5$ does. Points of $f$ move to new places on $g$. We say they land there.
>
> An asymptote is a line that the graph gets closer and closer to. For $f$, the asymptote is $y=0$.

Labels, in order:

- A: What does multiplying by 0.5 do to the graph of $f$?
    - Each point moves up 0.5.
    - Each point moves right 0.5.
    - Each height is divided by 0.5.
    - Each height becomes 0.5 times the old height.
- B: Equation of the asymptote of $g$
- C: Range of $g$: all the y-values you can get. Use interval form, like $(2,5)$.
- D: Where does $(0,1)$ land? Write $(x,y)$.
- E: At what x-value does $g$ cross the x-axis?

Example answers:

- A = Each height becomes 0.5 times the old height.
- B = $y=-5$
- C = $(-5,\infty)$
- D = $(3,-4.5)$
- E = $4$

Example solution:

1. Multiply heights by 0.5, slide right 3, and slide down 5.
2. The asymptote is $y=-5$. The graph is above it. $(0,1)$ lands at $(3,-4.5)$.
3. At the crossing, $0.5\cdot 10^{x-3}=5$. Divide: $10^{x-3}=10$.
4. The exponent $x-3$ must be 1. So $x=4$.

Example summary: Each height becomes 0.5 times the old height. Asymptote $y=-5$. Range $(-5,\infty)$. Lands at $(3,-4.5)$. Crosses the x-axis at $x=4$.

---

## Question 6. Change one number and see what stays

### 1. Parts and family

- Parts: A2.5A(v), A2.5A(xi), A2.5A(xviii)
- Base: e
- Family: `mathmaster:A2.5A:v2-exponential-compression-translation-analysis`
- Kind: 2 (boxes, no plane)

### 2. Depth and difficulty

- DOK 3
- Difficulty 3 of 4

### 3. What the student reads

Text:

> Start with $f(x)=e^x$. The new function is $g(x)={a}\cdot e^{x+{s}}+{d}$. Points of $f$ move to new places on $g$. We say they land there.
>
> An asymptote is a line that the graph gets closer and closer to. For $f$, the asymptote is $y=0$.

Labels, in order:

- A: Where does $(0,1)$ land? Write $(x,y)$.
- B: At what height does $g$ cross the y-axis? Round to the nearest tenth, only at the end.
- C: Equation of the asymptote of $g$
- D: Range of $g$: all the y-values you can get. Use interval form, like $(2,5)$.
- E: Change only the {a} in $g$ to {b}. Which of these stays the same?
    - The place where $(0,1)$ lands
    - The point where $g$ crosses the y-axis
    - The asymptote of $g$
    - The height of $g$ at $x=1$

### 4. What is shown

No plane.

Window: none.

### 5. Changing numbers

Each may take these values:

- `a`: 0.5, 1.5, 2, 2.5
- `s`: 0.5, 1, 1.5, 2
- `d`: 1, 2, 3

Rules between them:

- Keep the draw only if `a*e**s <= 6`

Worked out from them:

- `b` = `2*a`
- `Px` = `-s`
- `Py` = `a+d`
- `Yy` = `round1(a*e**s+d)`

### 6 and 7. Answers and wrong answers

**Answer A.** Label: "Where does $(0,1)$ land? Write $(x,y)$."

- Type: Ordered pair box
- Right: `(Px, Py)`
- Marking: Exact. Both numbers must match. Accept any equal decimal or fraction.
- Wrong: `(s, a+d)` | Mistake: slid right, not left
- Wrong: `(-s, a)` | Mistake: forgot to slide up
- Wrong: `(-s, a*(1+d))` | Mistake: slid up first, then multiplied
- Wrong: `(-s, d)` | Mistake: gave a point on the asymptote

**Answer B.** Label: "At what height does $g$ cross the y-axis? Round to the nearest tenth, only at the end."

- Type: Number box
- Right: `Yy`
- Marking: Right if within 0.05 of the number shown. This also takes the unrounded value.
- Wrong: `a+d` | Mistake: used the height where (0,1) lands
- Wrong: `round1(a*e**(-s)+d)` | Mistake: slid right, not left
- Wrong: `round1(a*e**s)` | Mistake: forgot to slide up
- Wrong: `round1(e**s+d)` | Mistake: forgot to multiply

**Answer C.** Label: "Equation of the asymptote of $g$"

- Type: Equation box
- Right: `y = d`
- Marking: Must be an equation. Also accept the sides swapped, spaces, or an equal decimal such as $2.0$ for $2$.
- Wrong: `y = 0` | Mistake: thought the asymptote never moves
- Wrong: `y = -d` | Mistake: slid down, not up
- Wrong: `y = -s` | Mistake: used the slide left
- Wrong: `y = a+d` | Mistake: used the height where (0,1) lands

**Answer D.** Label: "Range of $g$: all the y-values you can get. Use interval form, like $(2,5)$."

- Type: Range box (interval)
- Right: `(d, inf)`
- Marking: Interval form is required, and the question says so. Also accept `inf` or $\infty$, with or without spaces.
- Wrong: `(0, inf)` | Mistake: thought the range never moves
- Wrong: `[d, inf)` | Mistake: counted the asymptote as part of the graph
- Wrong: `(a+d, inf)` | Mistake: started the range at the height where (0,1) lands
- Wrong: `(-inf, d)` | Mistake: thought the graph is below its asymptote

**Answer E.** Label: "Change only the {a} in $g$ to {b}. Which of these stays the same?"

- Type: Choice box, 4 options, one right
- Right option: The asymptote of $g$
- Wrong option: The place where $(0,1)$ lands | Mistake: forgot that multiplying changes the height of this point
- Wrong option: The point where $g$ crosses the y-axis | Mistake: forgot that multiplying changes this height too
- Wrong option: The height of $g$ at $x=1$ | Mistake: thought multiplying changes only some heights

### 8. Hint

Hint: Follow the point $(0,1)$ first. What x makes the exponent of $g$ equal 0?

### 9. Feedback after a miss

Feedback: Multiply the height before you add. Then ask what height the graph gets close to.

### 10. Worked solution

Headline: Slide left, multiply heights, then slide up.

1. The exponent is 0 when $x={Px}$. There, $g(x)={a}+{d}={Py}$.
2. At $x=0$, $g(0)={a}\cdot e^{{s}}+{d}\approx {Yy}$.
3. Going left, the power part shrinks toward 0. Heights get close to {d}, from above.
4. Two times a number near 0 is still near 0. The asymptote stays.

Answer summary: $(0,1)$ lands at $({Px},{Py})$. $g$ crosses the y-axis at height {Yy}. Asymptote $y={d}$. Range $({d},\infty)$. The asymptote stays the same.

### 11. Full example

Draw: `a = 1.5`, `s = 1`, `d = 2`

Text:

> Start with $f(x)=e^x$. The new function is $g(x)=1.5\cdot e^{x+1}+2$. Points of $f$ move to new places on $g$. We say they land there.
>
> An asymptote is a line that the graph gets closer and closer to. For $f$, the asymptote is $y=0$.

Labels, in order:

- A: Where does $(0,1)$ land? Write $(x,y)$.
- B: At what height does $g$ cross the y-axis? Round to the nearest tenth, only at the end.
- C: Equation of the asymptote of $g$
- D: Range of $g$: all the y-values you can get. Use interval form, like $(2,5)$.
- E: Change only the 1.5 in $g$ to 3. Which of these stays the same?
    - The place where $(0,1)$ lands
    - The point where $g$ crosses the y-axis
    - The asymptote of $g$
    - The height of $g$ at $x=1$

Example answers:

- A = $(-1,3.5)$
- B = $6.1$
- C = $y=2$
- D = $(2,\infty)$
- E = The asymptote of $g$

Example solution:

1. The exponent is 0 when $x=-1$. There, $g(x)=1.5+2=3.5$.
2. At $x=0$, $g(0)=1.5\cdot e^{1}+2\approx 6.1$.
3. Going left, the power part shrinks toward 0. Heights get close to 2, from above.
4. Two times a number near 0 is still near 0. The asymptote stays.

Example summary: $(0,1)$ lands at $(-1,3.5)$. $g$ crosses the y-axis at height 6.1. Asymptote $y=2$. Range $(2,\infty)$. The asymptote stays the same.

---

## Question 7. Stretch and slide a base 10 log graph

### 1. Parts and family

- Parts: A2.5A(xxi), A2.5A(xxviii), A2.5A(xxxiii)
- Base: 10
- Family: `mathmaster:A2.5A:v2-logarithmic-scaled-graph-attributes`
- Kind: 1 (graph, no choice box)

### 2. Depth and difficulty

- DOK 2
- Difficulty 3 of 4

### 3. What the student reads

Text:

> Start with $f(x)=\log_{10}(x)$. The new function is $g(x)={a}\log_{10}(x-{c})-{k}$. Points of $f$ move to new places on $g$. We say they land there.
>
> Graph $g$. Round heights to the nearest tenth. An asymptote is a line that the graph gets closer and closer to. For $f$, the asymptote is $x=0$.

Labels, in order:

- A: Point A, where $(1,0)$ lands
- B: Point B, where $x={q}$ on $g$
- C: Equation of the asymptote of $g$
- D: Domain of $g$: all the x-values you can use. Use interval form, like $(2,5)$.
- E: Range of $g$: all the y-values you can get. Use interval form, like $(2,5)$.

### 4. What is shown

An empty coordinate plane.

Window: x from `-2` to `q+1`, y from `-k-1` to `max(k, ceil(Qy))+1`. Scale: marks every 1.

### 5. Changing numbers

Each may take these values:

- `a`: 0.5, 2, 3, 4, 5
- `c`: 1, 2, 3
- `k`: 1, 2, 3, 4
- `u`: 2, 3, 4, 5

Rules between them:

- Keep the draw only if `c != k`
- Keep the draw only if `a >= 2 or (u == 3 and c >= 2)`
- Keep the draw only if `not (a == 2 and u == 3)`

The last two rules drop draws where a wrong height is too close to the right one, or where rounding twice would give a different tenth.

Worked out from them:

- `Px` = `c+1`
- `q` = `c+u`
- `Qy` = `round1(a*log10(u)-k)`

### 6 and 7. Answers and wrong answers

**Answer A.** Label: "Point A, where $(1,0)$ lands"

- Type: Point on the plane (placed or typed)
- Card: Hides the x-value. Finding it is part of the work.
- Right: `(Px, -k)`
- Marking: Right if each number is within 0.05 of the one shown. This also takes the unrounded value. A point on the asymptote is wrong.
- Wrong: `(1-c, -k)` | Mistake: slid left, not right
- Wrong: `(c+1, k)` | Mistake: slid up, not down
- Wrong: `(c+1, 0)` | Mistake: forgot to slide down
- Wrong: `(c, -k)` | Mistake: put the point on the asymptote

**Answer B.** Label: "Point B, where $x={q}$ on $g$"

- Type: Point on the plane (placed or typed)
- Card: Shows the x-value. The x-value is given in the label.
- Right: `(q, Qy)`
- Marking: Right if each number is within 0.05 of the one shown. This also takes the unrounded value. A point on the asymptote is wrong.
- Wrong: `(q, round1(a*log10(q)-k))` | Mistake: did not subtract inside the log
- Wrong: `(q, round1(a*log10(u)))` | Mistake: forgot to subtract at the end
- Wrong: `(q, round1(a*(log10(u)-k)))` | Mistake: subtracted first, then multiplied
- Wrong: `(q, round1(log10(u)-k))` | Mistake: forgot to multiply
- Wrong: `(q, round1(a*ln(u)-k))` | Mistake: used the ln key, not the log key

**Answer C.** Label: "Equation of the asymptote of $g$"

- Type: Equation box
- Right: `x = c`
- Marking: Must be an equation. Also accept the sides swapped, spaces, or an equal decimal such as $2.0$ for $2$.
- Wrong: `x = 0` | Mistake: thought the asymptote never moves
- Wrong: `x = -c` | Mistake: slid left, not right
- Wrong: `x = -k` | Mistake: used the number outside the log
- Wrong: `y = c` | Mistake: wrote a flat line

**Answer D.** Label: "Domain of $g$: all the x-values you can use. Use interval form, like $(2,5)$."

- Type: Domain box (interval)
- Right: `(c, inf)`
- Marking: Interval form is required, and the question says so. Also accept `inf` or $\infty$, with or without spaces.
- Wrong: `(0, inf)` | Mistake: thought the domain never moves
- Wrong: `[c, inf)` | Mistake: counted the asymptote as part of the graph
- Wrong: `(-c, inf)` | Mistake: slid left, not right
- Wrong: `(c+1, inf)` | Mistake: started the domain at point A

**Answer E.** Label: "Range of $g$: all the y-values you can get. Use interval form, like $(2,5)$."

- Type: Range box (interval)
- Right: `(-inf, inf)`
- Marking: Interval form is asked for. Also accept `inf` for $\infty$, with or without spaces, and "all real numbers".
- Wrong: `(-k, inf)` | Mistake: thought sliding down makes a lowest height
- Wrong: `(c, inf)` | Mistake: gave the domain
- Wrong: `(0, inf)` | Mistake: gave the domain of f

### 8. Hint

Hint: Look inside the log first. What x makes the inside equal 1?

### 9. Feedback after a miss

Feedback: Work out the inside of the log first. Then multiply, and then subtract.

### 10. Worked solution

Headline: The number inside moves the graph sideways.

1. The inside is 1 when $x={Px}$, and $\log_{10}(1)=0$. So A is $({Px},-{k})$.
2. At $x={q}$, the height is ${a}\log_{10}({u})-{k}\approx {Qy}$.
3. The inside must be above 0, so $x>{c}$. The asymptote is $x={c}$.
4. Multiplying by {a} and subtracting {k} change only heights. Every height is still possible.

Answer summary: A $({Px},-{k})$, B $({q},{Qy})$. Asymptote $x={c}$. Domain $({c},\infty)$. Range $(-\infty,\infty)$.

### 11. Full example

Draw: `a = 4`, `c = 2`, `k = 1`, `u = 3`

Text:

> Start with $f(x)=\log_{10}(x)$. The new function is $g(x)=4\log_{10}(x-2)-1$. Points of $f$ move to new places on $g$. We say they land there.
>
> Graph $g$. Round heights to the nearest tenth. An asymptote is a line that the graph gets closer and closer to. For $f$, the asymptote is $x=0$.

Labels, in order:

- A: Point A, where $(1,0)$ lands
- B: Point B, where $x=5$ on $g$
- C: Equation of the asymptote of $g$
- D: Domain of $g$: all the x-values you can use. Use interval form, like $(2,5)$.
- E: Range of $g$: all the y-values you can get. Use interval form, like $(2,5)$.

Example window: x from -2 to 6, y from -2 to 2.

Example answers:

- A = $(3,-1)$
- B = $(5,0.9)$
- C = $x=2$
- D = $(2,\infty)$
- E = $(-\infty,\infty)$

Example solution:

1. The inside is 1 when $x=3$, and $\log_{10}(1)=0$. So A is $(3,-1)$.
2. At $x=5$, the height is $4\log_{10}(3)-1\approx 0.9$.
3. The inside must be above 0, so $x>2$. The asymptote is $x=2$.
4. Multiplying by 4 and subtracting 1 change only heights. Every height is still possible.

Example summary: A $(3,-1)$, B $(5,0.9)$. Asymptote $x=2$. Domain $(2,\infty)$. Range $(-\infty,\infty)$.

---

## Question 8. A natural log graph that now meets the y-axis

### 1. Parts and family

- Parts: A2.5A(xxiii), A2.5A(xxix), A2.5A(xxxvi)
- Base: e
- Family: `mathmaster:A2.5A:v2-logarithmic-scaled-graph-attributes`
- Kind: 1 (graph, no choice box)

### 2. Depth and difficulty

- DOK 2
- Difficulty 3 of 4

### 3. What the student reads

Text:

> The graph of $f(x)=\ln(x)$, the log with base $e$, never meets the y-axis. The graph of $g(x)={a}\ln(x+{s})+{d}$ does. Points of $f$ move to new places on $g$. We say they land there.
>
> Graph $g$. Round heights to the nearest tenth. An asymptote is a line that the graph gets closer and closer to.

Labels, in order:

- A: Point A, where $(1,0)$ lands
- B: Point B, where $g$ crosses the y-axis
- C: Equation of the asymptote of $g$
- D: Domain of $g$: all the x-values you can use. Use interval form, like $(2,5)$.
- E: Range of $g$: all the y-values you can get. Use interval form, like $(2,5)$.

### 4. What is shown

An empty coordinate plane.

Window: x from `-s-1` to `s+2`, y from `-1` to `ceil(Yy)+1`. Scale: marks every 1.

### 5. Changing numbers

Each may take these values:

- `a`: 0.4, 1.2, 2, 3
- `s`: 2, 3, 4
- `d`: 1, 2, 3

Rules between them:

- None. Every mix of these values is allowed.

Worked out from them:

- `Px` = `1-s`
- `Yy` = `round1(a*ln(s)+d)`

### 6 and 7. Answers and wrong answers

**Answer A.** Label: "Point A, where $(1,0)$ lands"

- Type: Point on the plane (placed or typed)
- Card: Hides the x-value. Finding it is part of the work.
- Right: `(Px, d)`
- Marking: Right if each number is within 0.05 of the one shown. This also takes the unrounded value. A point on the asymptote is wrong.
- Wrong: `(1+s, d)` | Mistake: slid right, not left
- Wrong: `(1-s, 0)` | Mistake: forgot to slide up
- Wrong: `(-s, d)` | Mistake: put the point on the asymptote
- Wrong: `(1-s, a*d)` | Mistake: slid up first, then multiplied

**Answer B.** Label: "Point B, where $g$ crosses the y-axis"

- Type: Point on the plane (placed or typed)
- Card: Hides the x-value. Finding it is part of the work.
- Right: `(0, Yy)`
- Marking: Right if each number is within 0.05 of the one shown. This also takes the unrounded value.
- Wrong: `(0, d)` | Mistake: thought the height at $x=0$ is only the slide up
- Wrong: `(0, round1(a*ln(s)))` | Mistake: forgot to slide up
- Wrong: `(0, round1(a*log10(s)+d))` | Mistake: used the log key, not the ln key
- Wrong: `(0, round1(a*(ln(s)+d)))` | Mistake: added first, then multiplied

**Answer C.** Label: "Equation of the asymptote of $g$"

- Type: Equation box
- Right: `x = -s`
- Marking: Must be an equation. Also accept the sides swapped, spaces, or an equal decimal such as $2.0$ for $2$.
- Wrong: `x = 0` | Mistake: thought the asymptote never moves
- Wrong: `x = s` | Mistake: slid right, not left
- Wrong: `x = d` | Mistake: used the number outside ln
- Wrong: `y = -s` | Mistake: wrote a flat line

**Answer D.** Label: "Domain of $g$: all the x-values you can use. Use interval form, like $(2,5)$."

- Type: Domain box (interval)
- Right: `(-s, inf)`
- Marking: Interval form is required, and the question says so. Also accept `inf` or $\infty$, with or without spaces.
- Wrong: `(0, inf)` | Mistake: thought the domain never moves
- Wrong: `(s, inf)` | Mistake: slid right, not left
- Wrong: `[-s, inf)` | Mistake: counted the asymptote as part of the graph
- Wrong: `(1-s, inf)` | Mistake: started the domain at point A

**Answer E.** Label: "Range of $g$: all the y-values you can get. Use interval form, like $(2,5)$."

- Type: Range box (interval)
- Right: `(-inf, inf)`
- Marking: Interval form is asked for. Also accept `inf` for $\infty$, with or without spaces, and "all real numbers".
- Wrong: `(d, inf)` | Mistake: thought the slide up makes a lowest height
- Wrong: `(0, inf)` | Mistake: gave the domain of f
- Wrong: `(-s, inf)` | Mistake: gave the domain of g

### 8. Hint

Hint: Look inside ln first. What x makes the inside equal 1?

### 9. Feedback after a miss

Feedback: The inside of ln must be above 0. Use that to check your x-values.

### 10. Worked solution

Headline: Sliding left brings the y-axis into the graph.

1. The inside is 1 when $x={Px}$, and $\ln(1)=0$. So A is $({Px},{d})$.
2. At $x=0$, the height is ${a}\ln({s})+{d}\approx {Yy}$.
3. The inside must be above 0, so $x>-{s}$. Now $x=0$ works.
4. The graph still goes down and up forever. The range is all real numbers.

Answer summary: A $({Px},{d})$, B $(0,{Yy})$. Asymptote $x=-{s}$. Domain $(-{s},\infty)$. Range $(-\infty,\infty)$.

### 11. Full example

Draw: `a = 2`, `s = 3`, `d = 1`

Text:

> The graph of $f(x)=\ln(x)$, the log with base $e$, never meets the y-axis. The graph of $g(x)=2\ln(x+3)+1$ does. Points of $f$ move to new places on $g$. We say they land there.
>
> Graph $g$. Round heights to the nearest tenth. An asymptote is a line that the graph gets closer and closer to.

Labels, in order:

- A: Point A, where $(1,0)$ lands
- B: Point B, where $g$ crosses the y-axis
- C: Equation of the asymptote of $g$
- D: Domain of $g$: all the x-values you can use. Use interval form, like $(2,5)$.
- E: Range of $g$: all the y-values you can get. Use interval form, like $(2,5)$.

Example window: x from -4 to 5, y from -1 to 5.

Example answers:

- A = $(-2,1)$
- B = $(0,3.2)$
- C = $x=-3$
- D = $(-3,\infty)$
- E = $(-\infty,\infty)$

Example solution:

1. The inside is 1 when $x=-2$, and $\ln(1)=0$. So A is $(-2,1)$.
2. At $x=0$, the height is $2\ln(3)+1\approx 3.2$.
3. The inside must be above 0, so $x>-3$. Now $x=0$ works.
4. The graph still goes down and up forever. The range is all real numbers.

Example summary: A $(-2,1)$, B $(0,3.2)$. Asymptote $x=-3$. Domain $(-3,\infty)$. Range $(-\infty,\infty)$.

---

## Question 9. Two graphs, one minus sign

### 1. Parts and family

- Parts: A2.5A(xxi), A2.5A(xxii), A2.5A(xxvii), A2.5A(xxxiv)
- Base: 10
- Family: `mathmaster:A2.5A:v2-logarithmic-reflection-combined-effects`
- Kind: 2 (boxes, no plane)

### 2. Depth and difficulty

- DOK 3
- Difficulty 4 of 4

### 3. What the student reads

Text:

> Start with $f(x)=\log_{10}(x)$. Here are two new functions. Only the minus sign is different.
>
> $g(x)=-{m}\log_{10}(x+{s})+{d}$
>
> $h(x)={m}\log_{10}(x+{s})+{d}$
>
> Points of $f$ move to new places on $g$ and $h$. We say they land there. An asymptote is a line that a graph gets closer and closer to.

Labels, in order:

- A: $g$ and $h$ have the same asymptote. What is its equation?
- B: $(1,0)$ lands at the same place on $g$ and $h$. Where? Write $(x,y)$.
- C: What happens as x gets bigger?
    - $g$ rises and $h$ falls.
    - $g$ and $h$ both rise.
    - $g$ falls and $h$ rises.
    - $g$ and $h$ both fall.
- D: At what x-value does $g$ cross the x-axis?
- E: At what x-value does $h$ cross the x-axis? Give the exact decimal.

### 4. What is shown

No plane.

Window: none.

### 5. Changing numbers

Each may take these values:

- `m`: 0.5, 1.5, 2, 3, 4, 5
- `n`: 1, 2
- `s`: 2, 3, 4, 5, 6, 7, 8, 9

Rules between them:

- None. Every mix of these values is allowed.

Worked out from them:

- `d` = `m*n`
- `Px` = `1-s`
- `G` = `10**n-s`
- `H` = `10**(-n)-s`
- `r` = `10**n`
- `v` = `10**(-n)`

### 6 and 7. Answers and wrong answers

**Answer A.** Label: "$g$ and $h$ have the same asymptote. What is its equation?"

- Type: Equation box
- Right: `x = -s`
- Marking: Must be an equation. Also accept the sides swapped, spaces, or an equal decimal such as $2.0$ for $2$.
- Wrong: `x = 0` | Mistake: thought the asymptote never moves
- Wrong: `x = s` | Mistake: slid right, not left
- Wrong: `x = d` | Mistake: used the number outside the log
- Wrong: `y = d` | Mistake: wrote a flat line

**Answer B.** Label: "$(1,0)$ lands at the same place on $g$ and $h$. Where? Write $(x,y)$."

- Type: Ordered pair box
- Right: `(Px, d)`
- Marking: Exact. Both numbers must match. Accept any equal decimal or fraction.
- Wrong: `(1+s, d)` | Mistake: slid right, not left
- Wrong: `(1-s, 0)` | Mistake: forgot to slide up
- Wrong: `(-s, d)` | Mistake: gave a point on the asymptote
- Wrong: `(1-s, -d)` | Mistake: used the minus sign on the slide up

**Answer C.** Label: "What happens as x gets bigger?"

- Type: Choice box, 4 options, one right
- Right option: $g$ falls and $h$ rises.
- Wrong option: $g$ rises and $h$ falls. | Mistake: switched the two graphs
- Wrong option: $g$ and $h$ both rise. | Mistake: missed that the minus sign flips the graph
- Wrong option: $g$ and $h$ both fall. | Mistake: thought the slide left makes both graphs fall

**Answer D.** Label: "At what x-value does $g$ cross the x-axis?"

- Type: Number box
- Right: `G`
- Marking: Exact. Accept any equal decimal or fraction.
- Wrong: `1-s` | Mistake: used the x-value where (1,0) lands
- Wrong: `10**n+s` | Mistake: added at the end, not subtracted
- Wrong: `n-s` | Mistake: used the exponent, not the power of 10
- Wrong: `10**(-n)-s` | Mistake: lost the minus sign in g

**Answer E.** Label: "At what x-value does $h$ cross the x-axis? Give the exact decimal."

- Type: Number box
- Right: `H`
- Marking: Exact. Accept any equal decimal or fraction.
- Wrong: `10**n-s` | Mistake: lost the negative exponent
- Wrong: `-10**n-s` | Mistake: thought a negative exponent makes a negative number
- Wrong: `10**(-n)+s` | Mistake: added at the end, not subtracted
- Wrong: `1-s` | Mistake: used the x-value where (1,0) lands

### 8. Hint

Hint: Look inside the log first. What x makes the inside equal 0?

### 9. Feedback after a miss

Feedback: At a crossing, the height is 0. Get the log alone, then use a power of 10.

### 10. Worked solution

Headline: The minus sign flips the graph but not its asymptote.

1. The inside must be above 0. The asymptote is $x=-{s}$ for both.
2. $\log_{10}(1)=0$, so $(1,0)$ lands at $({Px},{d})$ on both. The minus makes $g$ fall.
3. For $g$, $\log_{10}(x+{s})={n}$. So $x+{s}={r}$ and $x={G}$.
4. For $h$, $\log_{10}(x+{s})=-{n}$. So $x+{s}={v}$ and $x={H}$.

Answer summary: Asymptote $x=-{s}$. Lands at $({Px},{d})$. $g$ falls and $h$ rises. $g$ crosses at $x={G}$. $h$ crosses at $x={H}$.

### 11. Full example

Draw: `m = 3`, `n = 1`, `s = 4`

Text:

> Start with $f(x)=\log_{10}(x)$. Here are two new functions. Only the minus sign is different.
>
> $g(x)=-3\log_{10}(x+4)+3$
>
> $h(x)=3\log_{10}(x+4)+3$
>
> Points of $f$ move to new places on $g$ and $h$. We say they land there. An asymptote is a line that a graph gets closer and closer to.

Labels, in order:

- A: $g$ and $h$ have the same asymptote. What is its equation?
- B: $(1,0)$ lands at the same place on $g$ and $h$. Where? Write $(x,y)$.
- C: What happens as x gets bigger?
    - $g$ rises and $h$ falls.
    - $g$ and $h$ both rise.
    - $g$ falls and $h$ rises.
    - $g$ and $h$ both fall.
- D: At what x-value does $g$ cross the x-axis?
- E: At what x-value does $h$ cross the x-axis? Give the exact decimal.

Example answers:

- A = $x=-4$
- B = $(-3,3)$
- C = $g$ falls and $h$ rises.
- D = $6$
- E = $-3.9$

Example solution:

1. The inside must be above 0. The asymptote is $x=-4$ for both.
2. $\log_{10}(1)=0$, so $(1,0)$ lands at $(-3,3)$ on both. The minus makes $g$ fall.
3. For $g$, $\log_{10}(x+4)=1$. So $x+4=10$ and $x=6$.
4. For $h$, $\log_{10}(x+4)=-1$. So $x+4=0.1$ and $x=-3.9$.

Example summary: Asymptote $x=-4$. Lands at $(-3,3)$. $g$ falls and $h$ rises. $g$ crosses at $x=6$. $h$ crosses at $x=-3.9$.

---

## Question 10. Three sliders for a natural log graph

### 1. Parts and family

- Parts: A2.5A(xxiv), A2.5A(xxx), A2.5A(xxxv)
- Base: e
- Family: `mathmaster:A2.5A:v2-logarithmic-reflection-combined-effects`
- Kind: 2 (boxes, no plane)

### 2. Depth and difficulty

- DOK 3
- Difficulty 3 of 4

### 3. What the student reads

Text:

> Rosa uses an app to change $f(x)=\ln(x)$, the log with base $e$. The new function is $g(x)=a\ln(x-c)+d$. Sliders set $a$, $c$ and $d$. The table shows their numbers.
>
> Points of $f$ move to new places on $g$. We say they land there. An asymptote is a line that the graph gets closer and closer to.

Table above the boxes:

| Slider | Now |
| --- | --- |
| $a$ | $-{m}$ |
| $c$ | ${c}$ |
| $d$ | $-{k}$ |

Labels, in order:

- A: Equation of the asymptote of $g$
- B: Domain of $g$: all the x-values you can use. Use interval form, like $(2,5)$.
- C: Where does $(1,0)$ land? Write $(x,y)$.
- D: Find $g({q})$. Round to the nearest tenth, only at the end.
- E: $f$ rises as x gets bigger. What does $g$ do?
    - It rises all the way.
    - It falls, then rises.
    - It stays level.
    - It falls all the way.
- F: Rosa moves only the $a$ slider, from $-{m}$ to $-{b}$. What happens to the place where $(1,0)$ lands?
    - It moves down.
    - It stays where it is.
    - It moves right.
    - It flips above the x-axis.

### 4. What is shown

No plane. The table in section 3 is shown.

Window: none.

### 5. Changing numbers

Each may take these values:

- `m`: 0.4, 1.2, 2, 3
- `c`: 1, 2, 3, 4, 5
- `k`: 1, 2, 3, 4
- `u`: 2, 3, 4

Rules between them:

- Keep the draw only if `m > 0.4 or c >= 2`

This drops draws where a wrong height is too close to the right one.

Worked out from them:

- `Px` = `c+1`
- `q` = `c+u`
- `Hy` = `round1(-m*ln(u)-k)`
- `b` = `2*m`

### 6 and 7. Answers and wrong answers

**Answer A.** Label: "Equation of the asymptote of $g$"

- Type: Equation box
- Right: `x = c`
- Marking: Must be an equation. Also accept the sides swapped, spaces, or an equal decimal such as $2.0$ for $2$.
- Wrong: `x = 0` | Mistake: thought the asymptote never moves
- Wrong: `x = -c` | Mistake: slid left, not right
- Wrong: `x = -k` | Mistake: used the d slider
- Wrong: `y = -k` | Mistake: wrote a flat line from the d slider

**Answer B.** Label: "Domain of $g$: all the x-values you can use. Use interval form, like $(2,5)$."

- Type: Domain box (interval)
- Right: `(c, inf)`
- Marking: Interval form is required, and the question says so. Also accept `inf` or $\infty$, with or without spaces.
- Wrong: `(-inf, c)` | Mistake: thought a negative a flips the domain
- Wrong: `(-c, inf)` | Mistake: slid left, not right
- Wrong: `[c, inf)` | Mistake: counted the asymptote as part of the graph
- Wrong: `(0, inf)` | Mistake: thought the domain never moves

**Answer C.** Label: "Where does $(1,0)$ land? Write $(x,y)$."

- Type: Ordered pair box
- Right: `(Px, -k)`
- Marking: Exact. Both numbers must match. Accept any equal decimal or fraction.
- Wrong: `(1-c, -k)` | Mistake: slid left, not right
- Wrong: `(c+1, k)` | Mistake: slid up, not down
- Wrong: `(c+1, -m-k)` | Mistake: used height 1, not height 0
- Wrong: `(c, -k)` | Mistake: gave a point on the asymptote

**Answer D.** Label: "Find $g({q})$. Round to the nearest tenth, only at the end."

- Type: Number box
- Right: `Hy`
- Marking: Right if within 0.05 of the number shown. This also takes the unrounded value.
- Wrong: `round1(m*ln(u)-k)` | Mistake: lost the minus sign on a
- Wrong: `round1(-m*ln(q)-k)` | Mistake: did not subtract inside ln
- Wrong: `round1(-m*log10(u)-k)` | Mistake: used the log key, not the ln key
- Wrong: `round1(-m*ln(u))` | Mistake: forgot the d slider

**Answer E.** Label: "$f$ rises as x gets bigger. What does $g$ do?"

- Type: Choice box, 4 options, one right
- Right option: It falls all the way.
- Wrong option: It rises all the way. | Mistake: missed that a negative a flips the graph
- Wrong option: It falls, then rises. | Mistake: thought a log graph has a turning point
- Wrong option: It stays level. | Mistake: mixed up getting less steep and being flat

**Answer F.** Label: "Rosa moves only the $a$ slider, from $-{m}$ to $-{b}$. What happens to the place where $(1,0)$ lands?"

- Type: Choice box, 4 options, one right
- Right option: It stays where it is.
- Wrong option: It moves down. | Mistake: thought every point moves when a changes
- Wrong option: It moves right. | Mistake: thought a moves the graph sideways
- Wrong option: It flips above the x-axis. | Mistake: thought a new negative a flips the graph again

### 8. Hint

Hint: Put the three slider numbers into the rule for $g$. Then look inside ln.

### 9. Feedback after a miss

Feedback: Ask which slider is inside ln. The other two change only heights.

### 10. Worked solution

Headline: One slider moves the graph sideways. Two change heights.

1. The rule is $g(x)=-{m}\ln(x-{c})-{k}$. The inside is above 0 when $x>{c}$.
2. At $x={Px}$, $\ln(1)=0$. The height is $-{k}$ for any $a$.
3. $g({q})=-{m}\ln({u})-{k}\approx {Hy}$.
4. A negative $a$ flips the graph, so it falls.

Answer summary: Asymptote $x={c}$. Domain $({c},\infty)$. Lands at $({Px},-{k})$. $g({q})\approx {Hy}$. It falls all the way. The point stays where it is.

### 11. Full example

Draw: `m = 2`, `c = 3`, `k = 1`, `u = 2`

Text:

> Rosa uses an app to change $f(x)=\ln(x)$, the log with base $e$. The new function is $g(x)=a\ln(x-c)+d$. Sliders set $a$, $c$ and $d$. The table shows their numbers.
>
> Points of $f$ move to new places on $g$. We say they land there. An asymptote is a line that the graph gets closer and closer to.

Table above the boxes:

| Slider | Now |
| --- | --- |
| $a$ | $-2$ |
| $c$ | $3$ |
| $d$ | $-1$ |

Labels, in order:

- A: Equation of the asymptote of $g$
- B: Domain of $g$: all the x-values you can use. Use interval form, like $(2,5)$.
- C: Where does $(1,0)$ land? Write $(x,y)$.
- D: Find $g(5)$. Round to the nearest tenth, only at the end.
- E: $f$ rises as x gets bigger. What does $g$ do?
    - It rises all the way.
    - It falls, then rises.
    - It stays level.
    - It falls all the way.
- F: Rosa moves only the $a$ slider, from $-2$ to $-4$. What happens to the place where $(1,0)$ lands?
    - It moves down.
    - It stays where it is.
    - It moves right.
    - It flips above the x-axis.

Example answers:

- A = $x=3$
- B = $(3,\infty)$
- C = $(4,-1)$
- D = $-2.4$
- E = It falls all the way.
- F = It stays where it is.

Example solution:

1. The rule is $g(x)=-2\ln(x-3)-1$. The inside is above 0 when $x>3$.
2. At $x=4$, $\ln(1)=0$. The height is $-1$ for any $a$.
3. $g(5)=-2\ln(2)-1\approx -2.4$.
4. A negative $a$ flips the graph, so it falls.

Example summary: Asymptote $x=3$. Domain $(3,\infty)$. Lands at $(4,-1)$. $g(5)\approx -2.4$. It falls all the way. The point stays where it is.

---

## Question 11. Fix Priya's three notes

### 1. Parts and family

- Parts: A2.5A(xxi), A2.5A(xxviii), A2.5A(xxxiv)
- Base: 10
- Family: `mathmaster:A2.5A:v2-log-attribute-error-repair`
- Kind: 2 (boxes, no plane)

### 2. Depth and difficulty

- DOK 3
- Difficulty 3 of 4

### 3. What the student reads

Text:

> Priya makes three new functions from $f(x)=\log_{10}(x)$. Each one has only one change. The table shows Priya's note about each graph. All three notes are wrong. Fix them.
>
> An asymptote is a line that a graph gets closer and closer to.

Table above the boxes:

| New function | Priya's note |
| --- | --- |
| $p(x)={a}\log_{10}(x)$ | The asymptote is $x={a}$. |
| $q(x)=\log_{10}(x+{s})$ | The domain is $({s},\infty)$. |
| $r(x)=\log_{10}(x)-{k}$ | The graph still crosses the x-axis at $x=1$. |

Labels, in order:

- A: Correct equation of the asymptote of $p$
- B: $(10,1)$ is on $f$. Which point on $p$ has the same x-value? Write $(x,y)$.
- C: Correct domain of $q$: all the x-values you can use. Use interval form, like $(2,5)$.
- D: At what x-value does $q$ cross the x-axis?
- E: At what x-value does $r$ cross the x-axis?

### 4. What is shown

No plane. The table in section 3 is shown.

Window: none.

### 5. Changing numbers

Each may take these values:

- `a`: 0.5, 2, 3, 4, 5
- `s`: 2, 3, 4, 5, 6, 7, 8, 9
- `k`: 1, 2, 3

Rules between them:

- None. Every mix of these values is allowed.

Worked out from them:

- `Qi` = `1-s`
- `Ri` = `10**k`

### 6 and 7. Answers and wrong answers

**Answer A.** Label: "Correct equation of the asymptote of $p$"

- Type: Equation box
- Right: `x = 0`
- Marking: Must be an equation. Also accept the sides swapped, spaces, or an equal decimal such as $2.0$ for $2$.
- Wrong: `x = a` | Mistake: kept Priya's note
- Wrong: `x = 1` | Mistake: used the x-intercept
- Wrong: `y = 0` | Mistake: wrote a flat line
- Wrong: `x = -a` | Mistake: moved the line the other way

**Answer B.** Label: "$(10,1)$ is on $f$. Which point on $p$ has the same x-value? Write $(x,y)$."

- Type: Ordered pair box
- Right: `(10, a)`
- Marking: Exact. Both numbers must match. Accept any equal decimal or fraction.
- Wrong: `(10*a, 1)` | Mistake: multiplied the x-value, not the height
- Wrong: `(10*a, a)` | Mistake: multiplied both numbers
- Wrong: `(10, 1+a)` | Mistake: added, when the rule multiplies

**Answer C.** Label: "Correct domain of $q$: all the x-values you can use. Use interval form, like $(2,5)$."

- Type: Domain box (interval)
- Right: `(-s, inf)`
- Marking: Interval form is required, and the question says so. Also accept `inf` or $\infty$, with or without spaces.
- Wrong: `(s, inf)` | Mistake: kept Priya's note
- Wrong: `[-s, inf)` | Mistake: counted the asymptote as part of the graph
- Wrong: `(0, inf)` | Mistake: thought the domain never moves
- Wrong: `(-inf, -s)` | Mistake: went the wrong way from the asymptote

**Answer D.** Label: "At what x-value does $q$ cross the x-axis?"

- Type: Number box
- Right: `Qi`
- Marking: Exact. Accept any equal decimal or fraction.
- Wrong: `1+s` | Mistake: slid right, not left
- Wrong: `1` | Mistake: thought the crossing never moves
- Wrong: `-s` | Mistake: used the asymptote
- Wrong: `10-s` | Mistake: used $\log_{10}(10)=0$

**Answer E.** Label: "At what x-value does $r$ cross the x-axis?"

- Type: Number box
- Right: `Ri`
- Marking: Exact. Accept any equal decimal or fraction.
- Wrong: `1` | Mistake: kept Priya's note
- Wrong: `1+k` | Mistake: slid the crossing right by k
- Wrong: `1-k` | Mistake: slid the crossing left by k
- Wrong: `k` | Mistake: stopped before using a power of 10

### 8. Hint

Hint: Start with $p$. Ask if the change is inside or outside the log.

### 9. Feedback after a miss

Feedback: A log needs a number above 0 inside. A graph crosses the x-axis at height 0.

### 10. Worked solution

Headline: Inside changes move x-values. Outside changes move heights.

1. In $p$, only heights change. The asymptote stays $x=0$, and $(10,1)$ goes to $(10,{a})$.
2. In $q$, the inside $x+{s}$ must be above 0. So $x>-{s}$.
3. $q$ is 0 when the inside is 1. So $x={Qi}$.
4. $r$ is 0 when $\log_{10}(x)={k}$. So $x=10^{{k}}={Ri}$.

Answer summary: Asymptote of $p$: $x=0$. Point $(10,{a})$. Domain of $q$: $(-{s},\infty)$. $q$ crosses at $x={Qi}$. $r$ crosses at $x={Ri}$.

### 11. Full example

Draw: `a = 3`, `s = 5`, `k = 2`

Text:

> Priya makes three new functions from $f(x)=\log_{10}(x)$. Each one has only one change. The table shows Priya's note about each graph. All three notes are wrong. Fix them.
>
> An asymptote is a line that a graph gets closer and closer to.

Table above the boxes:

| New function | Priya's note |
| --- | --- |
| $p(x)=3\log_{10}(x)$ | The asymptote is $x=3$. |
| $q(x)=\log_{10}(x+5)$ | The domain is $(5,\infty)$. |
| $r(x)=\log_{10}(x)-2$ | The graph still crosses the x-axis at $x=1$. |

Labels, in order:

- A: Correct equation of the asymptote of $p$
- B: $(10,1)$ is on $f$. Which point on $p$ has the same x-value? Write $(x,y)$.
- C: Correct domain of $q$: all the x-values you can use. Use interval form, like $(2,5)$.
- D: At what x-value does $q$ cross the x-axis?
- E: At what x-value does $r$ cross the x-axis?

Example answers:

- A = $x=0$
- B = $(10,3)$
- C = $(-5,\infty)$
- D = $-4$
- E = $100$

Example solution:

1. In $p$, only heights change. The asymptote stays $x=0$, and $(10,1)$ goes to $(10,3)$.
2. In $q$, the inside $x+5$ must be above 0. So $x>-5$.
3. $q$ is 0 when the inside is 1. So $x=-4$.
4. $r$ is 0 when $\log_{10}(x)=2$. So $x=10^{2}=100$.

Example summary: Asymptote of $p$: $x=0$. Point $(10,3)$. Domain of $q$: $(-5,\infty)$. $q$ crosses at $x=-4$. $r$ crosses at $x=100$.

---

## Question 12. Check the order of Jonah's steps

### 1. Parts and family

- Parts: A2.5A(xxiv), A2.5A(xxix), A2.5A(xxxv)
- Base: e
- Family: `mathmaster:A2.5A:v2-log-attribute-error-repair`
- Kind: 2 (boxes, no plane)

### 2. Depth and difficulty

- DOK 3
- Difficulty 4 of 4

### 3. What the student reads

Text:

> Jonah wants to graph $g(x)=-{m}\ln(x-{c})+{k}$. Jonah starts with $f(x)=\ln(x)$, the log with base $e$. Points of $f$ move to new places on $g$. We say they land there.
>
> The table shows Jonah's steps for $(1,0)$. The last point is wrong. An asymptote is a line that the graph gets closer and closer to.

Table above the boxes:

| Step | What Jonah does | Point |
| --- | --- | --- |
| 1 | Start on $f$ | $(1,0)$ |
| 2 | Move right {c} | $({Px},0)$ |
| 3 | Move up {k} | $({Px},{k})$ |
| 4 | Multiply the height by $-{m}$ | $({Px},{J})$ |

Labels, in order:

- A: What is Jonah's mistake?
    - Jonah moved right. The graph moves left.
    - Jonah moved up before multiplying. Multiplying must come first.
    - Jonah started at $(1,0)$. That point is not on $f$.
    - Jonah multiplied the height. The x-value should be multiplied.
- B: Where does $(1,0)$ really land? Write $(x,y)$.
- C: $(e,1)$ is also on $f$. At what x-value does it land? Round to the nearest tenth, only at the end.
- D: At what height does $(e,1)$ land?
- E: Equation of the asymptote of $g$
- F: Domain of $g$: all the x-values you can use. Use interval form, like $(2,5)$.

### 4. What is shown

No plane. The table in section 3 is shown.

Window: none.

### 5. Changing numbers

Each may take these values:

- `m`: 0.5, 1.5, 2
- `c`: 1, 2, 3
- `k`: 1, 2, 3

Rules between them:

- None. Every mix of these values is allowed.

Worked out from them:

- `Px` = `c+1`
- `J` = `-m*k`
- `Qx` = `round1(c+e)`
- `Qy` = `k-m`

### 6 and 7. Answers and wrong answers

**Answer A.** Label: "What is Jonah's mistake?"

- Type: Choice box, 4 options, one right
- Right option: Jonah moved up before multiplying. Multiplying must come first.
- Wrong option: Jonah moved right. The graph moves left. | Mistake: thought $x-c$ slides the graph left
- Wrong option: Jonah started at $(1,0)$. That point is not on $f$. | Mistake: mixed up $\ln(1)=0$ with $e^0=1$
- Wrong option: Jonah multiplied the height. The x-value should be multiplied. | Mistake: thought an outside number changes x-values

**Answer B.** Label: "Where does $(1,0)$ really land? Write $(x,y)$."

- Type: Ordered pair box
- Right: `(Px, k)`
- Marking: Exact. Both numbers must match. Accept any equal decimal or fraction.
- Wrong: `(c+1, -m*k)` | Mistake: kept Jonah's last point
- Wrong: `(1-c, k)` | Mistake: slid left, not right
- Wrong: `(c+1, -k)` | Mistake: used the minus sign on the slide up
- Wrong: `(c, k)` | Mistake: gave a point on the asymptote

**Answer C.** Label: "$(e,1)$ is also on $f$. At what x-value does it land? Round to the nearest tenth, only at the end."

- Type: Number box
- Right: `Qx`
- Marking: Right if within 0.05 of the number shown. This also takes the unrounded value.
- Wrong: `round1(e)` | Mistake: forgot to slide right
- Wrong: `round1(e-c)` | Mistake: slid left, not right
- Wrong: `c+1` | Mistake: used the point (1,0), not (e,1)

**Answer D.** Label: "At what height does $(e,1)$ land?"

- Type: Number box
- Right: `Qy`
- Marking: Exact. Accept any equal decimal or fraction.
- Wrong: `-m*(1+k)` | Mistake: used Jonah's order
- Wrong: `k+m` | Mistake: lost the minus sign on the multiplier
- Wrong: `k` | Mistake: used height 0, not height 1

**Answer E.** Label: "Equation of the asymptote of $g$"

- Type: Equation box
- Right: `x = c`
- Marking: Must be an equation. Also accept the sides swapped, spaces, or an equal decimal such as $2.0$ for $2$.
- Wrong: `x = 0` | Mistake: thought the asymptote never moves
- Wrong: `x = -c` | Mistake: slid left, not right
- Wrong: `x = c+1` | Mistake: used the x-value where (1,0) lands
- Wrong: `y = k` | Mistake: wrote a flat line

**Answer F.** Label: "Domain of $g$: all the x-values you can use. Use interval form, like $(2,5)$."

- Type: Domain box (interval)
- Right: `(c, inf)`
- Marking: Interval form is required, and the question says so. Also accept `inf` or $\infty$, with or without spaces.
- Wrong: `(-inf, c)` | Mistake: thought the minus sign flips the domain
- Wrong: `(0, inf)` | Mistake: thought the domain never moves
- Wrong: `(-c, inf)` | Mistake: slid left, not right
- Wrong: `[c, inf)` | Mistake: counted the asymptote as part of the graph

### 8. Hint

Hint: Start with the rule for $g$. Follow the order of operations.

### 9. Feedback after a miss

Feedback: Put the x-value of your point into the rule for $g$. Does the height match?

### 10. Worked solution

Headline: Multiply first, then slide up.

1. In $g$, ln is multiplied first. Then {k} is added. Jonah switched these.
2. $(1,0)$ moves right {c}. Its height is $-{m}\cdot 0+{k}={k}$.
3. $(e,1)$ moves to $x={c}+e\approx {Qx}$. Its height is $-{m}\cdot 1+{k}={Qy}$.
4. The inside $x-{c}$ must be above 0, so $x>{c}$.

Answer summary: Jonah moved up too soon. $(1,0)$ lands at $({Px},{k})$. $(e,1)$ lands at x-value {Qx} and height {Qy}. Asymptote $x={c}$. Domain $({c},\infty)$.

### 11. Full example

Draw: `m = 2`, `c = 1`, `k = 3`

Text:

> Jonah wants to graph $g(x)=-2\ln(x-1)+3$. Jonah starts with $f(x)=\ln(x)$, the log with base $e$. Points of $f$ move to new places on $g$. We say they land there.
>
> The table shows Jonah's steps for $(1,0)$. The last point is wrong. An asymptote is a line that the graph gets closer and closer to.

Table above the boxes:

| Step | What Jonah does | Point |
| --- | --- | --- |
| 1 | Start on $f$ | $(1,0)$ |
| 2 | Move right 1 | $(2,0)$ |
| 3 | Move up 3 | $(2,3)$ |
| 4 | Multiply the height by $-2$ | $(2,-6)$ |

Labels, in order:

- A: What is Jonah's mistake?
    - Jonah moved right. The graph moves left.
    - Jonah moved up before multiplying. Multiplying must come first.
    - Jonah started at $(1,0)$. That point is not on $f$.
    - Jonah multiplied the height. The x-value should be multiplied.
- B: Where does $(1,0)$ really land? Write $(x,y)$.
- C: $(e,1)$ is also on $f$. At what x-value does it land? Round to the nearest tenth, only at the end.
- D: At what height does $(e,1)$ land?
- E: Equation of the asymptote of $g$
- F: Domain of $g$: all the x-values you can use. Use interval form, like $(2,5)$.

Example answers:

- A = Jonah moved up before multiplying. Multiplying must come first.
- B = $(2,3)$
- C = $3.7$
- D = $1$
- E = $x=1$
- F = $(1,\infty)$

Example solution:

1. In $g$, ln is multiplied first. Then 3 is added. Jonah switched these.
2. $(1,0)$ moves right 1. Its height is $-2\cdot 0+3=3$.
3. $(e,1)$ moves to $x=1+e\approx 3.7$. Its height is $-2\cdot 1+3=1$.
4. The inside $x-1$ must be above 0, so $x>1$.

Example summary: Jonah moved up too soon. $(1,0)$ lands at $(2,3)$. $(e,1)$ lands at x-value 3.7 and height 1. Asymptote $x=1$. Domain $(1,\infty)$.
