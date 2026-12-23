# For the owner: boxes that take no fraction

**Decision:** should the tools' number boxes accept a fraction? Nothing has been changed.

## What happens today

Some tools use the browser's own number box, which takes digits, a point and a minus, and no slash. In Chromium, the engine Chromebooks use, a slash is dropped without a word.

**Seen in the app,** in the local made-up school at a Chromebook's size, on 23 December 2026 (row 556). Every line is a first try, with the other box right:

| Tool | Right answer | The student types | The box shows | The student is told | Saved and marked |
|---|---|---|---|---|---|
| Graphing Lines, slope | 2/3 | 2/3 | **23** | "Check this", "Not quite. You have 2 tries left." | 23, wrong, half credit, one try used |
| Graphing Lines, slope | 2/3 | 0.6667 | 0.6667 | The same | 0.6667, wrong, half credit, one try used |
| Graphing Lines, slope | 1 1/2 | 1 1/2 | **112** | The same | 112, wrong, half credit, one try used |
| Function investigation, vertex | 2/3 | 2/3 | **23** | "Not yet", "Not quite. You have 2 tries left." | 23, wrong, half credit, one try used |
| Function investigation, vertex | 2/3 | 0.67 | 0.67 | "Correct" | 0.67, right, full credit |

Nothing on the screen says that the slash was dropped ([picture](number-box-23-chromebook.png)). A teacher who opens the work later sees 23, not what the student typed. On a phone, MathMaster's own keypad opens for these boxes with no fraction key ([picture](number-box-phone-keypad.png)). The other tools below use the same kind of box, but were not driven in the app. Other browsers were not tried.

## Where no entry is right

| Tool | Example | Why |
|---|---|---|
| Graphing Lines (slope, y-intercept) | Slope 2/3: 0.67 and 0.6667 are both wrong | The number must match exactly |
| Point meaning, in the relationship and context questions | A point whose value is 2/3: 0.67 is wrong | The number must match exactly |

A slope of 1/2 is not affected, because 0.5 is exact. I found no built-in Graphing Lines question, so this one is about questions teachers write.

## Where a rounded decimal is right, but 2/3 is not

| Tool | Example |
|---|---|
| Transformations (a, b, h, k, shifts, scale factors) | A stretch by 2/3: 0.67 is right. In the view where the student matches a graph, 0.67 can be too rough |
| Function investigation (vertex, asymptotes) | A vertex at x = 2/3: 0.67 is right |
| Inverse and composition | f(g(1)) = 2/3: 0.67 is right |
| Systems (x, y, z) | x = 2/3: 0.67 is right |
| Data modeling | A slope of 2/3: 0.67 is right. Answers here are usually decimals anyway |

Grades 6 and 7 work without a calculator, so turning 2/3 into 0.67 is extra work there that the question did not ask for.

## The options

**A. Take fractions (recommended).** The box looks the same and takes 2/3, 1 1/2 or 0.67. The Sequence Explorer and Linear Table boxes already work this way. On a phone, MathMaster's keypad gains its fraction key. On a tablet the student gets the full keyboard. The small up and down arrows in the box go away. The two exact tools would count 2/3 as right; 0.67 would still be wrong there, as today. It needs a server update.

**B. Say so.** The box stays, with a line under it: "Type a decimal. This box does not take fractions." It is the smallest change. A slope of 2/3 in Graphing Lines would still have no right answer.

**C. Leave it.** Nothing changes, and 2/3 still becomes 23.

I recommend A for every tool above except Data modeling, where the arrows help students adjust a line. Data modeling would get B. No stored work would be marked again under any option.

The same kind of box is also used for the number in Step Algebra's "divide both sides by", in the constraint function builder, and for typing a point to plot. Option A would look at each of those before changing it.
