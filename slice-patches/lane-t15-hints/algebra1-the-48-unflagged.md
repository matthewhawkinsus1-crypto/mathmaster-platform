# The 48 Algebra I families the first check did not flag, and I changed

54 hints. The number in brackets is the version of the question. For each: is the old hint really poor, for the reason given? "leak": it gives the answer or a reason a box asks for. "flag": it holds a number that can equal the answer. "weak": it does not help with a first move. Drawn questions and keys: `check-hints.mjs algebra1 --sheet <family id>`.

## mm_A_2A_v2_context-domain-range

- **[1] weak.** A service charges 25 dollars plus 5 dollars per hour and may be booked from 0 through 4 hours. Write the reasonable domain of h and the corresponding range of C as inequalities. Use the two endpoint costs to determine the range.
  - Boxes: Reasonable domain of h; Minimum cost; Maximum cost; Range of C
  - Old: A positive rate makes the smallest cost occur at h=0 and the largest at h=max.
  - New: Find the cost for the fewest hours and for the most hours. Those are the ends of the range.

## mm_A_2D_v2_reverse-constant-and-prediction

- **[1] leak.** A direct-variation model is supposed to fit the observations $(4,36)$ and $(2,18)$. A student also reports $(11,101)$ and says all three points belong to the same direct variation. Determine k from the reliable observations, test the reported third point using y=kx, and repair its y-value if needed.
  - Boxes: k from the first point; k from the second point; Direct-variation equation; Does the reported third point fit the direct variation?; Correct y-value when x=11
  - Old: A direct variation cannot gain an added intercept or one exceptional point.
  - New: Divide y by x for each of the three points. Do you get the same number every time?

## mm_A_2F_v2_two-point-reference

- **[1] leak.** A reference line passes through $(-3,13)$ and $(-2,11)$. A student says a perpendicular line through $(1,5.5)$ should use slope $2$ because 'perpendicular just changes the sign.' Determine the reference slope, test the student's claim using the slope-product condition, find the correct perpendicular slope, and write the required line.
  - Boxes: Reference-line slope; Product of the reference slope and the student's proposed slope; Why is the student's rule wrong?; Correct perpendicular slope; Correct perpendicular-line equation
  - Old: For nonvertical lines, perpendicular slopes have product -1.
  - New: Find the reference slope from the two points first. Then multiply it by the slope the student chose.

## mm_A_2G_v2_vertical-graph

- **[0] leak.** Graph the vertical line $x=-5$ by plotting two points that have the same x-coordinate.
  - Boxes: answered on its tool
  - Old: Try $(-5,0)$ and $(-5,2)$.
  - New: Every point on this line has the same x-value. Keep it, and pick two different heights.

## mm_A_2G_v2_horizontal-graph

- **[0] leak.** Graph the horizontal line $y=5$ by plotting two points that have the same y-coordinate.
  - Boxes: answered on its tool
  - Old: Try $(0,5)$ and $(2,5)$.
  - New: Every point on this line has the same height. Keep it, and pick two different x-values.

## mm_A_2G_v2_vertical-equation-slope

- **[0] leak.** The points $(1,-2)$ and $(1,3)$ lie on the same line. Write the line's equation and classify its slope.
  - Boxes: Equation; Slope classification
  - Old: Vertical means x is constant.
  - New: Compare the two points. Which coordinate stays the same, and what does that make the run?

## mm_A_2G_v2_horizontal-equation-slope

- **[0] leak.** The points $(-7,6)$ and $(7,6)$ lie on the same line. Write the line's equation and give its slope.
  - Boxes: Equation; Slope
  - Old: Horizontal means y is constant.
  - New: Compare the two points. Which coordinate stays the same, and what does that make the rise?

## mm_A_2H_v2_table-boundary-to-inequality

- **[0] leak.** The table lists points on the boundary of a linear inequality. The solution includes the boundary and lies BELOW the line. Write the inequality in slope-intercept form.
  - Boxes: Inequality
  - Old: Below corresponds to less than; an included boundary adds equality.
  - New: Write the equation of the boundary first. Is y larger or smaller below it, and can y equal the line?

## mm_A_2H_v2_error-analysis-symbol-and-boundary

- **[0] leak.** A graph has a SOLID boundary $y=-4x$ and the region ABOVE the line is shaded. A student writes $y>-4x$. Correct the student's inequality.
  - Boxes: Correct inequality
  - Old: Solid means include equality.
  - New: Look at how the line is drawn. Are the points on it part of the solution?

- **[1] leak.** A graph has a SOLID boundary $y=-3x$ and includes the test point $(3,-5)$ above the line. Student A writes $y>-3x$. Student B writes $y\ge -3x$. Use both the boundary style and the test point to decide which inequality matches the graph.
  - Boxes: Boundary y-value when x=3; Does the test point lie above the boundary?; Which student's inequality is correct?; Correct inequality
  - Old: Solid means include equality.
  - New: Find y on the line at the x-value of the test point. Then look at how the line is drawn.

## mm_A_2I_v2_reverse-build-system-from-solution

- **[0] weak.** The graph shows two linear models, A and B. Write BOTH equations in slope-intercept form.
  - Boxes: Model A equation; Model B equation
  - Old: The solid/dashed styling distinguishes the two models here; it does not change either equation.
  - New: Take one line at a time. Read where it crosses the y-axis, then count its rise and run.

## mm_A_3B_v2_temperature-rate

- **[0] weak.** A temperature changes by -48 degrees over 6 hours. What is the hourly rate of change?
  - Boxes: Answer
  - Old: A negative rate means the temperature decreases each hour.
  - New: Hourly means for one hour. Share the total change equally among the hours, and keep its sign.

## mm_A_3D_v2_graph-solid-below

- **[1] leak.** Construct the complete graph of $y\le \frac{-2}{3}x+ 2$. The slope is a fraction, so use its exact rise and run, draw the correct boundary style, and shade the correct half-plane.
  - Boxes: answered on its tool
  - Old: For y≤mx+b, use a solid line and shade below.
  - New: Count the rise and run from the y-intercept. Can y equal the line, and which side works?

## mm_A_3E_v2_recover-shift

- **[1] leak.** Let $f(x)=x- 2$ and define $g(x)=-4f(x)+ 6$. A student says the number added at the end changes both the slope and intercept. Analyze the reflection, vertical stretch, and vertical shift separately; determine the final slope and intercept and identify which parameter actually changes the slope.
  - Boxes: Slope after multiplying f by -4; Intercept after multiplying f by -4; Final slope of g; Final y-intercept of g; Which operation changes the slope?
  - Old: Adding a constant to every output is a vertical shift, not a change in rate.
  - New: Multiply first and write the new rule. Then do the last step, and see what changes.

## mm_A_3F_v2_classify-parallel

- **[0] leak.** A student says two lines with the same slope must be the same line and therefore have infinitely many solutions. For $y=-5x$ and $y=-5x+ 7$, correct the claim by entering the number of solutions.
  - Boxes: Answer
  - Old: Equal slopes with different intercepts produce distinct parallel lines.
  - New: Compare the y-intercepts too. Would the two lines ever meet?

- **[1] leak.** Compare two systems. System I is $y=-4x$ and $y=-4x+ 5$. System II is $y=-4x$ and $2y=-8x$. Determine the number of solutions for EACH system and explain what the intercept comparison reveals.
  - Boxes: Number of solutions for System I; Number of solutions for System II; Why are the classifications different?
  - Old: Same slope + different intercepts means parallel; identical equations mean the same line.
  - New: Get y alone in every equation first. Then compare the slopes and the intercepts in each system.

## mm_A_3F_v2_recover-intercept

- **[1] leak.** The system is $y=x+ 3$ and $y=-3x- 13$. A student proposes $(-3,0)$ because it satisfies the FIRST equation. Test the point in BOTH equations, explain why satisfying one equation is not enough, and give the actual intersection.
  - Boxes: First-equation y-value at x=-3; Second-equation y-value at x=-3; Is the proposed point a system solution?; Actual intersection x-coordinate; Actual intersection y-coordinate
  - Old: One correct equation check proves only that the point lies on one line.
  - New: Put the x-value of the point into both equations. Do both give the y-value of the point?

## mm_A_3H_v2_system-solid-overlap

- **[1] leak.** Graph the SYSTEM $y\ge -4$ and $y\le 0$. Construct both horizontal solid boundaries and shade only the overlap between them.
  - Boxes: answered on its tool
  - Old: For y≥constant shade above; for y≤constant shade below.
  - New: Both lines are flat. For each one, test a point above it: is the inequality true there?

## mm_A_4A_v2_correlation-context-study

- **[0] weak.** A study records practice time $x$ and a performance measure $y$; one response is 49 when $x=0$. Calculate $r$ using technology, then interpret its direction and strength for this study. Call $|r|$ of 0.8 or more strong, from 0.5 up to 0.8 moderate, and below 0.5 weak.
  - Boxes: answered on its tool
  - Old: Correlation describes linear association between the two measured variables.
  - New: Enter the practice times as x and the measures as y. Then read the sign and size of r.

## mm_A_4B_v2_headline-error

- **[1] leak.** An observational study finds that students who report reading nightly also report 23% better outcomes. The headline says reading nightly CAUSED the improvement. Two explanations are proposed: (A) the behavior itself causes the improvement; (B) a third variable such as prior motivation affects both the behavior and the outcome. Evaluate what the observational study can establish, identify why both explanations remain possible, and choose the evidence that would most strengthen a causal claim.
  - Boxes: What can the observational study establish by itself?; Why can't Explanation A be selected over B from this study alone?; Which follow-up would most strengthen causation if ethical?
  - Old: A causal claim is strongest when the treatment/exposure is assigned rather than merely observed.
  - New: Did the researchers choose who did this? Think of other ways those students may differ from the rest.

## mm_A_5A_v2_reverse-constant

- **[1] leak.** Solve $7(x+ 6)=3x+ 46$. A student distributes only to x and rewrites the left side as $7x+ 6$. Diagnose the first error, solve the ORIGINAL equation, and verify the solution in both sides of the original equation.
  - Boxes: First error; Correct constant term after distributing 7; Solution x; Original left side at the solution; Original right side at the solution
  - Old: The outside factor multiplies every term inside the parentheses.
  - New: Multiply out the left side yourself. Then compare each term with the student's line.

## mm_A_5B_v2_negative-coefficient-number-line

- **[0] leak.** Solve $-4x- 1 \ge 27$, then graph the solution on the number line using the correct endpoint and shading direction.
  - Boxes: answered on its tool
  - Old: A closed endpoint is used because equality is included.
  - New: Undo the constant first. What happens to the symbol when you divide by a negative number?

## mm_A_5C_v2_context-system

- **[1] leak.** A purchase contains 19 items of two types costing 4 and 8 dollars each, for a total of 136 dollars. A student swaps the counts and proposes 15 of the first type and 4 of the second. Test the proposal against BOTH constraints, explain why the total-count check alone is insufficient, and give the actual counts.
  - Boxes: Total items in the student's proposal; Cost of the student's proposal; Is the student's proposal a solution to the system?; Actual number of the first type; Actual number of the second type
  - Old: Swapping x and y preserves x+y but usually changes ax+by when a and b differ.
  - New: Check the student's counts twice. Do they give the right number of items, and the right cost?

- **[2] flag.** A purchase contains 14 items of two types costing 3 and 7 dollars each for a total of 82 dollars. A student proposes 5 of the first type and 9 of the second. The proposal still has the correct total number of items. Test it against BOTH equations, decide whether it is a system solution, and give the actual counts.
  - Boxes: Total items in the student's proposal; Cost of the student's proposal; Is the proposal a solution?; Actual first-type count; Actual second-type count
  - Old: Substitute the candidate into both the count equation and the cost equation.
  - New: Put the student's counts into both equations. Does each total match the problem?

## mm_A_5C_v2_classify-identical

- **[0] leak.** A student says that because the same line is written twice, the system has exactly two solutions. Use the workspace to classify the system $y=-3x- 4$ and $y=-3x- 4$ and correct the claim.
  - Boxes: answered on its tool
  - Old: Same slope AND same intercept means the lines coincide.
  - New: Graph the first line, then the second. How many points do they share?

## mm_A_6A_v2_graph-domain-range

- **[0] leak.** Graph $f(x)=2(x - 2)^2- 6$ by plotting its vertex, then write the domain and range.
  - Boxes: answered on its tool
  - Old: The vertex gives the range endpoint; the parabola continues indefinitely in both x-directions.
  - New: Can you put any number in for x? Then ask if the vertex is the lowest or the highest point.

## mm_A_6A_v2_downward-range-error

- **[0] leak.** For $g(x)=-4(x - 5)^2+ 1$, a student writes $y\ge 1$ because the vertex y-value is 1. Correct the range inequality.
  - Boxes: Correct range inequality
  - Old: Opening downward means the vertex is the greatest y-value.
  - New: Which way does this parabola open? Is its vertex the highest point or the lowest?

## mm_A_6A_v2_translate-inequality-to-range

- **[1] leak.** An upward-opening quadratic has vertex $(1,6)$. Student A writes $y\ge6$. Student B writes $y>6$. Decide which statement matches the graph, explain the role of the included vertex, and give the correct range inequality.
  - Boxes: Which range statement is correct?; Range inequality; Why is the boundary included?
  - Old: The vertex is a point on the parabola.
  - New: Does the graph ever reach the vertex's y-value? What does each symbol say about that value?

## mm_A_7C_v2_reflection

- **[1] leak.** The parabola $y=-2x^2- 2$ is reflected across the x-axis. Student A changes only a to 2 and leaves the vertex y-coordinate -2 unchanged. Student B says EVERY output must be negated. Determine whose reasoning is correct, give the reflected vertex, and write the complete reflected equation.
  - Boxes: Whose reasoning is correct?; Reflected leading multiplier; Reflected vertex x-coordinate; Reflected vertex y-coordinate; Complete reflected equation
  - Old: An x-axis reflection maps (x,y) to (x,-y).
  - New: Reflect just the vertex first. What happens to its height?

## mm_A_8A_v2_error-missing-plus-minus

- **[0] weak.** A student solves $(x - 2)^2=49$ and writes only $x=9$. Correct the student's work by writing the COMPLETE solution set.
  - Boxes: Solution set
  - Old: A positive squared value usually has two real square roots.
  - New: Which two numbers have that square? Set the expression in parentheses equal to each one.

## mm_A_8B_v2_quadratic-regression-upward

- **[1] leak.** Use quadratic-regression technology on the five clean symmetric data points to WRITE the fitted quadratic and predict y at x=1.5. Record all three coefficients before the prediction.
  - Boxes: answered on its tool
  - Old: Symmetry suggests b=0, but still use the required quadratic-regression technology.
  - New: Enter all five pairs and choose quadratic regression. Write down a, b and c before you predict.

## mm_A_9A_v2_growth-graph-domain-range

- **[0] leak.** Graph $y=3(3)^x- 3$ by plotting the requested points. Then use the graph and horizontal asymptote to state the domain and range.
  - Boxes: answered on its tool
  - Old: For a positive exponential shifted by $k$, every output lies above $y=k$.
  - New: The curve gets close to a flat line. Which side of that line is the whole curve on?

## mm_A_9A_v2_reflected-range-graph

- **[1] leak.** Graph the reflected, vertically shifted decay function $y=-12(0.5)^x+ 2$ using THREE requested points, including a negative input. Then identify the horizontal asymptote and determine the complete domain and range.
  - Boxes: answered on its tool
  - Old: A negative multiplier puts the exponential on the side below y=k.
  - New: Can a power of a positive base ever be negative? Then think what the negative multiplier does.

## mm_A_9C_v2_nonconsecutive-data-model

- **[1] leak.** The table follows one constant multiplicative pattern. A student claims the relationship is linear because the outputs increase each row. Determine the common ratio, write the exponential model $y=ab^x$, use it to predict y(3), and decide whether the student's linear claim is supported.
  - Boxes: Common ratio; Exponential model; Predicted y(3); Evaluate the student's claim
  - Old: Linear patterns have constant differences; exponential patterns have constant ratios.
  - New: Subtract neighboring outputs, then divide them. Which one gives the same number each time?

## mm_A_9D_v2_error-asymptote-shift

- **[0] leak.** A student says, “Every exponential graph has asymptote $y=0$.” Correct the claim by constructing $y=12(0.75)^x- 2$ and reporting its actual y-intercept and horizontal asymptote.
  - Boxes: answered on its tool
  - Old: In $a(b)^x+k$, the asymptote is shifted from 0 to k.
  - New: As x gets large, the power gets close to 0. What does y get close to then?

## mm_A_10D_v2_reverse-factor-from-expanded

- **[3] leak.** A student factors $3x^3- 15x^2+ 24x$ by $3x$ but writes $3x(x^2- 5x+ 24)$, leaving the original x-term coefficient inside instead of dividing it by 3x. Diagnose the error, repair the inside constant, and verify the x-term coefficient after redistributing.
  - Boxes: What did the student fail to do?; Correct constant inside the parentheses; x-term coefficient after redistributing 3x; Correct complete factored expression
  - Old: Divide each coefficient and subtract one x-power from each term.
  - New: Multiply the student's answer back out. Which term does not match the original?

- **[2] flag.** A student claims $3x^3-12x^2+ 18x=3x(x^2- 4x+ 18)$. Check the claim by redistributing the proposed factorization, identify the incorrect inside constant, and write the correct factorization.
  - Boxes: Is the student's inside constant correct?; Correct inside constant; Correct factorization; Recovered x-term coefficient after redistribution
  - Old: Multiply the outside factor by the last term inside. Do you get the original last term back?
  - New: Multiply the student's answer back out, one term at a time. Does every term match?

## mm_A_10F_v2_reverse-conjugates-to-factor

- **[2] leak.** A student says $x^2-49=(x-7)^2$. Compare the student's repeated-binomial expansion with the conjugate product, identify which coefficient exposes the error, and write the correct factorization.
  - Boxes: x coefficient from (x-a)²; x coefficient from conjugates; Why is the repeated binomial wrong?; Correct factorization
  - Old: Conjugates cancel their cross terms.
  - New: Multiply out both products, one term at a time. Then compare their x-terms.

- **[3] leak.** A student factors $9x^2-25$ as $(3x-5)^2$. Diagnose why the repeated binomial cannot be correct, write the conjugate factors, and verify the coefficient of x that results when the correct factors are multiplied.
  - Boxes: Why is the square of one binomial wrong?; x coefficient after multiplying the correct conjugates; Subtracting conjugate; Adding conjugate; Correct complete factorization
  - Old: Difference of squares uses conjugates, not a repeated binomial.
  - New: Multiply out the student's square. Does it have a term that the original does not?

## mm_A_12A_v2_table-function

- **[0] leak.** The table represents a relation. Enter FUNCTION or NOT A FUNCTION.
  - Boxes: Classification
  - Old: Different inputs are allowed to share the same output.
  - New: Look down the input column. Does any input repeat with a different output?

## mm_A_12A_v2_ordered-pairs-nonfunction

- **[0] leak.** The relation is shown as ordered pairs. Enter FUNCTION or NOT A FUNCTION.
  - Boxes: Classification
  - Old: Find any input that occurs more than once with different outputs.
  - New: Look only at the first number in each pair. Does one repeat with a different second number?

## mm_A_12C_v2_error-term-number-as-value

- **[2] leak.** An arithmetic sequence begins 2, 7, 12, ... . Student A plots $(1,2),(2,7),(3,12)$ as separate points. Student B plots $(2,1),(7,2),(12,3)$ and connects them with a line. Decide which representation is valid, identify the correct first three domain values, and find a₄.
  - Boxes: Valid representation; First domain value; Second domain value; Third domain value; a₄
  - Old: A sequence is a function whose inputs are positive integer term numbers.
  - New: Is the input a position in the sequence, or a value? Is there a term between two positions?

- **[3] leak.** A student graphs the sequence $4, 5, 6, ...$ using the term VALUES as x-coordinates and then connects the plotted points with a continuous line. Diagnose BOTH representation errors. Give the correct first three input/domain values, the first three ordered-pair coordinates $(n,a_n)$, and the next term $a_4$.
  - Boxes: What must be repaired?; First three input/domain values; First point x-coordinate; First point y-coordinate; Second point x-coordinate; Second point y-coordinate; Third point x-coordinate; Third point y-coordinate; Next term $a_4$
  - Old: The x-coordinate is n, not a_n.
  - New: Which number tells the position of a term, and which tells its value? One depends on the other.

## mm_A_12D_v2_geometric-decay-terms-to-formula

- **[0] leak.** A geometric sequence begins $168, 84, 42, 21, \ldots$. Write an explicit formula for the $n$th term in the form $a(r)^{n-1}$. Enter the right-hand side only.
  - Boxes: $f(n)=$
  - Old: If every term is half the previous term, the common ratio is $1/2$.
  - New: Divide any term by the one before it. That gives r.

## mm_A_12E_v2_factor-target-variable

- **[2] leak.** Solve $Y=2X+2X+5$ for X. A student divides the two X-terms separately and writes $X=Y/2+Y/2-5$. Diagnose the structural error, isolate the X-terms, factor X, and give the correct formula.
  - Boxes: What should happen before dividing?; Right side after subtracting the constant term; Coefficient multiplying X after factoring; Correct formula for X
  - Old: 2X and 2X are like terms. Combine them before you divide.
  - New: Move the number with no X first. Then count how many X's there are in all.

## mm_A_6B_v2_error-forgets-square-offset

- **[1] leak.** A quadratic has vertex $(0,-4)$ and passes through $(2,-8)$. A student subtracts k and says $a=-4$, forgetting that the horizontal offset 2 must be squared. Diagnose the error, compute the correct a, write the vertex-form equation, and verify the extra point.
  - Boxes: What factor was omitted?; Correct a; Correct vertex-form equation; Equation output at x=2
  - Old: Find the horizontal distance from the vertex to the point. Square it before you divide.
  - New: Put the extra point into vertex form. What is a multiplied by before you add k?

## mm_A_7A_v2_vertex-form-construct-and-analyze

- **[0] flag.** Graph $y=(x - 4)^2$ by plotting the three requested points and sketching the parabola. Then report the axis of symmetry and whether the vertex is a minimum or maximum.
  - Boxes: answered on its tool
  - Old: In $y=a(x-h)^2+k$, the vertex is $(h,k)$ and the sign of $a$ controls opening direction.
  - New: The vertex is where the squared part is zero. What does the sign in front tell you?

## mm_A_7A_v2_zeros-intercepts-full-attributes

- **[0] flag.** Construct the graph of $y=-2(x + 2)^2+ 2$. After the sketch is complete, identify BOTH zeros, the $y$-intercept, the vertex, and the axis of symmetry.
  - Boxes: answered on its tool
  - Old: Set $y=0$ to find zeros and set $x=0$ to find the y-intercept.
  - New: Put zero in for y to find the zeros. Put zero in for x to find the y-intercept.

## mm_A_7A_v2_error-vertex-is-yintercept

- **[0] flag.** A student says, “The vertex of $y=-2(x - 1)^2+ 5$ must also be the $y$-intercept.” Correct the claim by constructing the graph, then report the actual vertex and $y$-intercept value.
  - Boxes: answered on its tool
  - Old: Substitute x=0 into the function for the y-intercept.
  - New: Where does a graph meet the y-axis? Put that x-value into the function.

## mm_A_7A_v2_projectile-context-full-features

- **[0] flag.** A projectile's height is modeled by $h(t)=-2(t-6)^2+33$. Construct the graph for the relevant time interval, then identify the maximum point and the axis of symmetry.
  - Boxes: answered on its tool
  - Old: In $-a(t-v)^2+H$, the vertex is $(v,H)$.
  - New: Find the time that makes the squared part zero. What is the height at that time?

## mm_A_9D_v2_construct-growth

- **[0] flag.** Construct the growth graph $y=3(3)^x+ 1$ by plotting three requested points and sketching the exponential curve. Then identify the y-intercept and horizontal asymptote.
  - Boxes: answered on its tool
  - Old: Start at x=0, then multiply the distance from the asymptote by the base each step.
  - New: Work out the power for each x first. What does it get close to far to the left?

## mm_A_9D_v2_context-growth-graph

- **[1] flag.** Construct the shifted exponential growth graph $y=2(2.5)^x+ 2$ using FOUR requested points, including x=-1. Then identify the y-intercept and horizontal asymptote.
  - Boxes: answered on its tool
  - Old: For x=-1, use a/base before adding the vertical shift.
  - New: A negative exponent means divide by the base. Do that before you add or subtract the last number.

## mm_A_9D_v2_context-decay-graph

- **[0] flag.** A measured quantity starts at 40 and retains 25% each period. Construct the exponential decay graph for periods 0, 1, and 2, then identify its y-intercept and asymptote.
  - Boxes: answered on its tool
  - Old: A retained percent below 100% produces a base between 0 and 1.
  - New: Each period keeps the same part of the amount before it. Multiply by that part each time.

## mm_A_12C_v2_plot-discrete-arithmetic

- **[0] leak.** A sequence has first term -1 and common difference -2. Plot the first four sequence points using term number as the x-coordinate and term value as the y-coordinate: $(n,a_n)$. A sequence is discrete, so plot points only; do not connect them as a continuous graph.
  - Boxes: answered on its tool
  - Old: Start at $(1,-1)$ and add -2 to the y-value each time x increases by 1.
  - New: Each point pairs a term number with its value. How does the value change from term to term?

