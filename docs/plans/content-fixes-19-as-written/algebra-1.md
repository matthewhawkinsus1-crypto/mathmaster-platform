Opened for this work: only state-words.md, practice-bank.json, writing-standard.md, ANSWER-TYPES.md and PLATFORM-LIMITS.md. Also placed in the writer's context, not chosen by the writer: the project's short CLAUDE.md (it only points to AGENTS.md, which was not opened), general tool and skill lists, and notes about the computer and this session. None of that was a lesson, review or packet. No outside lesson was used.

# Practice questions for 26 parts

**How to read this file**

- `{name}` is a changing number. Replace it, braces included, with its value. In LaTeX, `{{k}}` means the value of `{k}` inside one pair of braces, so `\frac{1}{{k}}` becomes `\frac{1}{4}`.
- In rules and formulas, `*` means times, `%` means the remainder after dividing, `//` means divide (always exact here), `**` means "to the power of", `!=` means "not equal to", and `gcd` means greatest common factor.
- An allowed draw picks one value for each changing number and passes every rule. The rules already leave out draws that would make a listed wrong answer right.
- Choices may be shown in any order. The right one is marked here only.
- Word counts in parentheses count one formula as one word. They are for the example draw; the check tests every draw.
- The bold name of each answer in section 6 is its label, word for word as the student reads it. Keep the answers in this order.

## 1. A.2B(iv)

**1. Part and family.** A.2B(iv). Family: `mm_A_2B_v2_standard-form-from-point-slope`

**2. Depth and difficulty.** DOK 2. Difficulty 3. Kind: box question.

**3. Question as the student reads it**

> A line goes through the points $({x1}, {y1})$ and $({x2}, {y2})$.
>
> Write an equation for the line in the form $Ax + By = C$. Make $A$, $B$, and $C$ integers. (Integers are whole numbers and their opposites. Do not use fractions or decimals.)

**4. Table, points or graph.** None.

**5. Changing numbers**

| Name | Allowed values |
| --- | --- |
| p | 2, 3, 4, 5 |
| q | 2, 3, 4, 5 |
| x1 | -3, -2, -1, 1, 2, 3 |
| y1 | 1, 2, 3, 4, 5, 6 |
| k | 1, 2 |

Rules:

- `gcd(p,q)==1`: p and q share no factor, so the slope fraction is in lowest terms.
- `x2!=0 and abs(x2)<=9`: the second x-value is not 0 and stays small.
- `y2!=0 and abs(y2)<=9`: the second y-value is not 0 and stays small.
- `C!=0`: the constant is not 0.

Worked out from them, in this order: `dx = q*k`; `dy = p*k`; `x2 = x1+dx`; `y2 = y1-dy`; `C = p*x1+q*y1`; `w1 = p*x1-q*y1`; `w2 = q*x1+p*y1`; `w3 = q*y1-p*x1`.

Allowed draws: 530.

**6. Answers**

- **Equation of the line, in the form $Ax + By = C$** Type: Equation box. Right answer: ${p}x + {q}y = {C}$. Also accept: $-{p}x - {q}y = -({C})$; ${q}y + {p}x = {C}$. Required form: Ax + By = C with integers: both variable terms on the left, the constant alone on the right. Accept any equation whose A, B and C are the same nonzero integer times the ones shown. Do not accept slope-intercept or point-slope form, even for the right line.

**7. Wrong answers and choices**

*Equation of the line, in the form $Ax + By = C$*

- ${p}x - {q}y = {w1}$: Lost the negative sign on the slope.
- ${q}x + {p}y = {w2}$: Put the change in x over the change in y.
- ${p}x + {q}y = {w3}$: Used the wrong sign for the x part when finding C.

**8. Hint** (19 words). Use the two points to find the slope first. Compare the change in $y$ with the change in $x$.

**9. Feedback after a miss** (12 words). Test both points in your equation. Each point must make it true.

**10. Worked solution**

Headline: Find the slope, then find $C$ with a point.

1. $y$ falls {dy} while $x$ rises {dx}, so the slope is $-\frac{{p}}{{q}}$. (12 words)
2. A line with slope $-\frac{{p}}{{q}}$ can be written ${p}x + {q}y = C$. (9 words)
3. Put in $({x1}, {y1})$: $C = {p}({x1}) + {q}({y1}) = {C}$. (4 words)
4. Check $({x2}, {y2})$: ${p}({x2}) + {q}({y2}) = {C}$. (3 words)

Answer summary: ${p}x + {q}y = {C}$

**11. Full example**

Numbers: p = 3, q = 2, x1 = -1, y1 = 5, k = 2. Worked out: dx = 4, dy = 6, x2 = 3, y2 = -1, C = 7, w1 = -13, w2 = 13, w3 = 13.

> A line goes through the points $(-1, 5)$ and $(3, -1)$.
>
> Write an equation for the line in the form $Ax + By = C$. Make $A$, $B$, and $C$ integers. (Integers are whole numbers and their opposites. Do not use fractions or decimals.)

Answers:

- Equation of the line, in the form $Ax + By = C$: $3x + 2y = 7$. Listed wrong answers: $3x - 2y = -13$; $2x + 3y = 13$; $3x + 2y = 13$.

Hint: Use the two points to find the slope first. Compare the change in $y$ with the change in $x$.

Feedback: Test both points in your equation. Each point must make it true.

Solution: Find the slope, then find $C$ with a point.

1. $y$ falls 6 while $x$ rises 4, so the slope is $-\frac{3}{2}$.
2. A line with slope $-\frac{3}{2}$ can be written $3x + 2y = C$.
3. Put in $(-1, 5)$: $C = 3(-1) + 2(5) = 7$.
4. Check $(3, -1)$: $3(3) + 2(-1) = 7$.

Answer summary: $3x + 2y = 7$

## 2. A.2B(vi)

**1. Part and family.** A.2B(vi). Family: `mm_A_2B_v2_two-points-transfer`

**2. Depth and difficulty.** DOK 2. Difficulty 2. Kind: box question.

**3. Question as the student reads it**

> A line goes through the points $({x1}, {y1})$ and $({x2}, {y2})$.
>
> Find the slope. Then write an equation for the line in point-slope form, $y - y_1 = m(x - x_1)$. You may use either point.

**4. Table, points or graph.** None.

**5. Changing numbers**

| Name | Allowed values |
| --- | --- |
| a | 1, 2, 3, 4, 5 |
| y1 | 1, 2, 3, 4, 5, 6, 7 |
| d | 3, 4, 5, 6, 7 |
| m | -5, -4, -3, -2, 2, 3, 4, 5 |

Rules:

- `x2>0`: the second x-value is positive, so the two x-values have different signs.
- `y2!=0 and abs(y2)<=20`: the second y-value is not 0 and stays small.
- `y1!=m*a and -(a+y1)!=m*(y1-a) and y1-a!=m*(a+y1)`: no two listed mistakes give the same line.

Worked out from them, in this order: `x1 = -a`; `x2 = d-a`; `y2 = y1+m*d`; `dy = m*d`; `nm = -m`.

Allowed draws: 562.

**6. Answers**

- **Slope of the line** Type: Number box. Right answer: ${m}$. Also accept: any equal number. Required form: None.
- **Equation in point-slope form** Type: Equation box. Right answer: $y - {y1} = {m}(x + {a})$. Also accept: $y - {y1} = {m}(x - ({x1}))$; $y - ({y2}) = {m}(x - {x2})$. Required form: Point-slope form using either given point. When {y2} is negative, y + (its opposite) is also right. Do not accept slope-intercept or standard form, even for the right line.

**7. Wrong answers and choices**

*Slope of the line*

- ${nm}$: Subtracted in a different order on the top and bottom.
- $\frac{1}{{m}}$: Put the change in x over the change in y.
- ${dy}$: Gave the change in y and did not divide.

*Equation in point-slope form*

- $y - {y1} = {m}(x - {a})$: Copied the size of the negative x-value but not its sign.
- $y + {y1} = {m}(x + {a})$: Added the y-value instead of subtracting it.
- $y + {a} = {m}(x - {y1})$: Swapped the x-value and the y-value of the point.

**8. Hint** (18 words). Find how much $y$ changes and how much $x$ changes. Go from the first point to the second.

**9. Feedback after a miss** (13 words). Point-slope form subtracts each coordinate. Check the sign of the $x$-value you used.

**10. Worked solution**

Headline: Find the slope, then put one point into the form.

1. $x$ changes by {d} and $y$ changes by ${dy}$. (9 words)
2. The slope is $\frac{{dy}}{{d}} = {m}$. (4 words)
3. Use $({x1}, {y1})$: $y - {y1} = {m}(x - ({x1}))$. (3 words)
4. Subtracting ${x1}$ is the same as adding {a}. (8 words)

Answer summary: Slope: ${m}$. Equation: $y - {y1} = {m}(x + {a})$

**11. Full example**

Numbers: a = 2, y1 = 5, d = 5, m = -3. Worked out: x1 = -2, x2 = 3, y2 = -10, dy = -15, nm = 3.

> A line goes through the points $(-2, 5)$ and $(3, -10)$.
>
> Find the slope. Then write an equation for the line in point-slope form, $y - y_1 = m(x - x_1)$. You may use either point.

Answers:

- Slope of the line: $-3$. Listed wrong answers: $3$; $\frac{1}{-3}$; $-15$.
- Equation in point-slope form: $y - 5 = -3(x + 2)$. Listed wrong answers: $y - 5 = -3(x - 2)$; $y + 5 = -3(x + 2)$; $y + 2 = -3(x - 5)$.

Hint: Find how much $y$ changes and how much $x$ changes. Go from the first point to the second.

Feedback: Point-slope form subtracts each coordinate. Check the sign of the $x$-value you used.

Solution: Find the slope, then put one point into the form.

1. $x$ changes by 5 and $y$ changes by $-15$.
2. The slope is $\frac{-15}{5} = -3$.
3. Use $(-2, 5)$: $y - 5 = -3(x - (-2))$.
4. Subtracting $-2$ is the same as adding 2.

Answer summary: Slope: $-3$. Equation: $y - 5 = -3(x + 2)$

## 3. A.3C(ii)

**1. Part and family.** A.3C(ii). Family: `mm_A_3C_v2_graph-slope-intercept`

**2. Depth and difficulty.** DOK 2. Difficulty 2. Kind: graph question.

**3. Question as the student reads it**

> A 3D printer starts with {b} meters of plastic thread. It uses {m} meters each hour until the thread runs out. The function $y = {b} - {m}x$ gives the meters of thread left, $y$, after $x$ hours.
>
> Graph the function. Place one point for 0 hours and one point for {t} hours.

**4. Table, points or graph.** An empty plane for the student. Window: x from 0 to 10, y from 0 to 20. The line is $y = -{m}x + {b}$. If axis titles can be shown, use "Hours" and "Meters left".

**5. Changing numbers**

| Name | Allowed values |
| --- | --- |
| m | 2, 3, 4 |
| e | 5, 6, 7, 8, 9 |
| t | 2, 3, 4, 5, 6, 7, 8 |

Rules:

- `b<=20`: the start fits in the window.
- `t<e`: the second point comes before the thread runs out.
- `e!=2*t`: at the second point, the thread left is not the same as the thread used.
- `yt!=t`: swapping the coordinates gives a different point.

Worked out from them, in this order: `b = m*e`; `yt = b-m*t`; `used = m*t`; `drop1 = b-t`.

Allowed draws: 29.

**6. Answers**

- **Point for 0 hours** Type: Placed point. Right answer: $(0, {b})$. Also accept: the same point typed as coordinates. Required form: None. Card shows the x-value: no.
- **Point for {t} hours** Type: Placed point. Right answer: $({t}, {yt})$. Also accept: the same point typed as coordinates. Required form: None. Card shows the x-value: no.

**7. Wrong answers and choices**

*Point for 0 hours*

- $({b}, 0)$: Swapped the coordinates.
- $(0, {m})$: Plotted the hourly amount as the start.
- $(0, 0)$: Thought every graph starts at zero.

*Point for {t} hours*

- $({t}, {used})$: Plotted the thread used, not the thread left.
- $({t}, {drop1})$: Took away 1 meter each hour instead of {m}.
- $({yt}, {t})$: Swapped the coordinates.

**8. Hint** (15 words). Start with $x = 0$ in the function. The $y$-value tells how high to place the point.

**9. Feedback after a miss** (12 words). Each point is (hours, meters left). Check each pair in the function.

**10. Worked solution**

Headline: Find each pair, then plot (hours, meters left).

1. For 0 hours, $y = {b} - {m}(0) = {b}$. Plot $(0, {b})$. (6 words)
2. For {t} hours, $y = {b} - {m}({t}) = {yt}$. Plot $({t}, {yt})$. (6 words)
3. The line through the points goes down {m} meters each hour. (11 words)

Answer summary: The line goes through $(0, {b})$ and $({t}, {yt})$.

**11. Full example**

Numbers: m = 3, e = 6, t = 4. Worked out: b = 18, yt = 6, used = 12, drop1 = 14.

> A 3D printer starts with 18 meters of plastic thread. It uses 3 meters each hour until the thread runs out. The function $y = 18 - 3x$ gives the meters of thread left, $y$, after $x$ hours.
>
> Graph the function. Place one point for 0 hours and one point for 4 hours.

Shown: An empty plane for the student. Window: x from 0 to 10, y from 0 to 20. The line is $y = -3x + 18$. If axis titles can be shown, use "Hours" and "Meters left".

Answers:

- Point for 0 hours: $(0, 18)$. Listed wrong answers: $(18, 0)$; $(0, 3)$; $(0, 0)$.
- Point for 4 hours: $(4, 6)$. Listed wrong answers: $(4, 12)$; $(4, 14)$; $(6, 4)$.

Hint: Start with $x = 0$ in the function. The $y$-value tells how high to place the point.

Feedback: Each point is (hours, meters left). Check each pair in the function.

Solution: Find each pair, then plot (hours, meters left).

1. For 0 hours, $y = 18 - 3(0) = 18$. Plot $(0, 18)$.
2. For 4 hours, $y = 18 - 3(4) = 6$. Plot $(4, 6)$.
3. The line through the points goes down 3 meters each hour.

Answer summary: The line goes through $(0, 18)$ and $(4, 6)$.

## 4. A.3C(iv)

**1. Part and family.** A.3C(iv). Family: `mm_A_3C_v2_graph-point-slope`

**2. Depth and difficulty.** DOK 2. Difficulty 3. Kind: graph question.

**3. Question as the student reads it**

> The ice on a pond melts {m} centimeters each warm day. After {t} warm days, the ice is {yt} centimeters thick. Let $y$ be the thickness, in centimeters, after $x$ warm days.
>
> Graph the line for this story. Place one point for {t} warm days. Place the other point at the $x$-intercept.

**4. Table, points or graph.** An empty plane for the student. Window: x from 0 to 10, y from 0 to 30. The line goes through $({t}, {yt})$ with slope $-{m}$. If axis titles can be shown, use "Warm days" and "Thickness (cm)".

**5. Changing numbers**

| Name | Allowed values |
| --- | --- |
| m | 2, 3, 4 |
| t | 2, 3 |
| g | 2, 3, 4, 5, 6, 7 |

Rules:

- `e<=9`: the x-intercept fits in the window.
- `b<=30`: the y-intercept fits in the window.
- `yt!=t`: swapping the coordinates gives a different point.

Worked out from them, in this order: `e = t+g`; `yt = m*g`; `b = m*e`.

Allowed draws: 29.

**6. Answers**

- **Point for {t} warm days** Type: Placed point. Right answer: $({t}, {yt})$. Also accept: the same point typed as coordinates. Required form: None. Card shows the x-value: no.
- **$x$-intercept** Type: Placed point. Right answer: $({e}, 0)$. Also accept: the same point typed as coordinates. Required form: None. Card shows the x-value: no.

**7. Wrong answers and choices**

*Point for {t} warm days*

- $({yt}, {t})$: Swapped the coordinates.
- $({t}, {m})$: Used the amount that melts each day as the thickness.
- $(0, {yt})$: Placed this thickness at the start.

*$x$-intercept*

- $({g}, 0)$: Found the days left to melt but forgot the first {t} days.
- $(0, {e})$: Swapped the coordinates.
- $(0, {b})$: Placed the y-intercept.

**8. Hint** (16 words). At the $x$-intercept, $y$ is 0. Find how many more days the ice needs to melt.

**9. Feedback after a miss** (13 words). Count all the days from the start. The $x$-intercept is on the $x$-axis.

**10. Worked solution**

Headline: The $x$-intercept is where the thickness is 0.

1. Plot $({t}, {yt})$ for {t} days and {yt} centimeters. (8 words)
2. The ice needs $\frac{{yt}}{{m}} = {g}$ more days to melt. (8 words)
3. That is day ${t} + {g} = {e}$, so the $x$-intercept is $({e}, 0)$. (9 words)
4. This point means the ice is gone after {e} warm days. (11 words)

Answer summary: The $x$-intercept is $({e}, 0)$. The ice is gone after {e} warm days.

**11. Full example**

Numbers: m = 4, t = 2, g = 5. Worked out: e = 7, yt = 20, b = 28.

> The ice on a pond melts 4 centimeters each warm day. After 2 warm days, the ice is 20 centimeters thick. Let $y$ be the thickness, in centimeters, after $x$ warm days.
>
> Graph the line for this story. Place one point for 2 warm days. Place the other point at the $x$-intercept.

Shown: An empty plane for the student. Window: x from 0 to 10, y from 0 to 30. The line goes through $(2, 20)$ with slope $-4$. If axis titles can be shown, use "Warm days" and "Thickness (cm)".

Answers:

- Point for 2 warm days: $(2, 20)$. Listed wrong answers: $(20, 2)$; $(2, 4)$; $(0, 20)$.
- $x$-intercept: $(7, 0)$. Listed wrong answers: $(5, 0)$; $(0, 7)$; $(0, 28)$.

Hint: At the $x$-intercept, $y$ is 0. Find how many more days the ice needs to melt.

Feedback: Count all the days from the start. The $x$-intercept is on the $x$-axis.

Solution: The $x$-intercept is where the thickness is 0.

1. Plot $(2, 20)$ for 2 days and 20 centimeters.
2. The ice needs $\frac{20}{4} = 5$ more days to melt.
3. That is day $2 + 5 = 7$, so the $x$-intercept is $(7, 0)$.
4. This point means the ice is gone after 7 warm days.

Answer summary: The $x$-intercept is $(7, 0)$. The ice is gone after 7 warm days.

## 5. A.3C(vi)

**1. Part and family.** A.3C(vi). Family: `mm_A_3C_v2_graph-standard-form`

**2. Depth and difficulty.** DOK 2. Difficulty 3. Kind: graph question.

**3. Question as the student reads it**

> An animal shelter uses exactly {C} cups of dog food for one meal. Each small dog gets {A} cups. Each big dog gets {B} cups. In the equation ${A}x + {B}y = {C}$, $x$ is the number of small dogs and $y$ is the number of big dogs.
>
> Graph the line. Place one point at the $y$-intercept. Place the other point at the $x$-intercept.

**4. Table, points or graph.** An empty plane for the student. Window: x from 0 to 20, y from 0 to 15. The line is ${A}x + {B}y = {C}$. If axis titles can be shown, use "Small dogs" and "Big dogs".

**5. Changing numbers**

| Name | Allowed values |
| --- | --- |
| A | 2, 3 |
| B | 4, 5, 6 |
| C | 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60 |

Rules:

- `C%A==0 and C%B==0`: both intercepts are whole numbers of dogs.
- `k!=B`: the y-intercept is not the same number as the cups for a big dog.
- `k>=3 and j<=20`: the intercepts are easy to see and fit in the window.

Worked out from them, in this order: `k = C//B`; `j = C//A`.

Allowed draws: 29.

**6. Answers**

- **$y$-intercept** Type: Placed point. Right answer: $(0, {k})$. Also accept: the same point typed as coordinates. Required form: None. Card shows the x-value: no.
- **$x$-intercept** Type: Placed point. Right answer: $({j}, 0)$. Also accept: the same point typed as coordinates. Required form: None. Card shows the x-value: no.

**7. Wrong answers and choices**

*$y$-intercept*

- $({k}, 0)$: Placed the point on the wrong axis.
- $(0, {C})$: Took the constant as the y-intercept.
- $(0, {B})$: Took the number next to y as the y-intercept.

*$x$-intercept*

- $(0, {j})$: Placed the point on the wrong axis.
- $({C}, 0)$: Took the constant as the x-intercept.
- $({A}, 0)$: Took the number next to x as the x-intercept.

**8. Hint** (14 words). The $y$-intercept is on the $y$-axis, where $x = 0$. Put that value into the equation.

**9. Feedback after a miss** (13 words). At the $y$-intercept, there are no small dogs. Check which axis you used.

**10. Worked solution**

Headline: At the $y$-intercept, $x$ is 0.

1. Put in $x = 0$: ${B}y = {C}$, so $y = {k}$. The $y$-intercept is $(0, {k})$. (10 words)
2. This means the food feeds {k} big dogs when there are no small dogs. (14 words)
3. Put in $y = 0$: ${A}x = {C}$, so $x = {j}$. The $x$-intercept is $({j}, 0)$. (10 words)

Answer summary: The $y$-intercept is $(0, {k})$. With no small dogs, the food feeds {k} big dogs.

**11. Full example**

Numbers: A = 2, B = 5, C = 40. Worked out: k = 8, j = 20.

> An animal shelter uses exactly 40 cups of dog food for one meal. Each small dog gets 2 cups. Each big dog gets 5 cups. In the equation $2x + 5y = 40$, $x$ is the number of small dogs and $y$ is the number of big dogs.
>
> Graph the line. Place one point at the $y$-intercept. Place the other point at the $x$-intercept.

Shown: An empty plane for the student. Window: x from 0 to 20, y from 0 to 15. The line is $2x + 5y = 40$. If axis titles can be shown, use "Small dogs" and "Big dogs".

Answers:

- $y$-intercept: $(0, 8)$. Listed wrong answers: $(8, 0)$; $(0, 40)$; $(0, 5)$.
- $x$-intercept: $(20, 0)$. Listed wrong answers: $(0, 20)$; $(40, 0)$; $(2, 0)$.

Hint: The $y$-intercept is on the $y$-axis, where $x = 0$. Put that value into the equation.

Feedback: At the $y$-intercept, there are no small dogs. Check which axis you used.

Solution: At the $y$-intercept, $x$ is 0.

1. Put in $x = 0$: $5y = 40$, so $y = 8$. The $y$-intercept is $(0, 8)$.
2. This means the food feeds 8 big dogs when there are no small dogs.
3. Put in $y = 0$: $2x = 40$, so $x = 20$. The $x$-intercept is $(20, 0)$.

Answer summary: The $y$-intercept is $(0, 8)$. With no small dogs, the food feeds 8 big dogs.

## 6. A.3C(viii)

**1. Part and family.** A.3C(viii). Family: `mm_A_3C_v2_error-zero-vs-intercept`

**2. Depth and difficulty.** DOK 2. Difficulty 2. Kind: box question.

**3. Question as the student reads it**

> An underwater robot starts {b} feet below the surface of a lake. It rises {m} feet each minute. The function $f(x) = {m}x - {b}$ gives the robot's height in feet, compared with the surface, after $x$ minutes. A negative height means the robot is below the surface.
>
> Find the zero of $f$. Then choose what the zero tells you about the robot.

**4. Table, points or graph.** None.

**5. Changing numbers**

| Name | Allowed values |
| --- | --- |
| m | 2, 3, 4, 5, 6 |
| z | 3, 4, 5, 6, 7, 8, 9 |

Rules:

- `z!=m`: the zero is not the same number as the speed.

Worked out from them, in this order: `b = m*z`; `nb = -b`; `nz = -z`.

Allowed draws: 31.

**6. Answers**

- **Zero of $f$** Type: Number box. Right answer: ${z}$. Also accept: $x = {z}$. Required form: None.
- **What the zero tells you** Type: Choice, 4 options. Right answer: The robot reaches the surface after {z} minutes.

**7. Wrong answers and choices**

*Zero of $f$*

- ${nb}$: Found f(0), the starting height.
- ${b}$: Took the constant and dropped its sign.
- ${nz}$: Lost a sign while solving.

*What the zero tells you*

- (RIGHT) The robot reaches the surface after {z} minutes.
- The robot starts {z} feet below the surface. Mistake: Mixes up the zero and the starting height.
- The robot rises {z} feet each minute. Mistake: Mixes up the zero and the slope.
- The robot is {z} feet above the surface after 1 minute. Mistake: Reads the minutes as a height.

**8. Hint** (15 words). A zero is an $x$-value that makes the output 0. Set $f(x)$ equal to 0.

**9. Feedback after a miss** (10 words). Put your $x$-value into $f$. The result must be 0.

**10. Worked solution**

Headline: A zero makes $f(x)$ equal 0.

1. Set the function equal to 0: ${m}x - {b} = 0$. (7 words)
2. Add {b} to both sides: ${m}x = {b}$. (6 words)
3. Divide by {m}: $x = {z}$. (4 words)
4. Height 0 is the surface, and $x$ counts minutes. (9 words)

Answer summary: The zero is {z}. The robot reaches the surface after {z} minutes.

**11. Full example**

Numbers: m = 4, z = 7. Worked out: b = 28, nb = -28, nz = -7.

> An underwater robot starts 28 feet below the surface of a lake. It rises 4 feet each minute. The function $f(x) = 4x - 28$ gives the robot's height in feet, compared with the surface, after $x$ minutes. A negative height means the robot is below the surface.
>
> Find the zero of $f$. Then choose what the zero tells you about the robot.

Answers:

- Zero of $f$: $7$. Listed wrong answers: $-28$; $28$; $-7$.
- What the zero tells you: The robot reaches the surface after 7 minutes. Wrong choices: The robot starts 7 feet below the surface. / The robot rises 7 feet each minute. / The robot is 7 feet above the surface after 1 minute.

Hint: A zero is an $x$-value that makes the output 0. Set $f(x)$ equal to 0.

Feedback: Put your $x$-value into $f$. The result must be 0.

Solution: A zero makes $f(x)$ equal 0.

1. Set the function equal to 0: $4x - 28 = 0$.
2. Add 28 to both sides: $4x = 28$.
3. Divide by 4: $x = 7$.
4. Height 0 is the surface, and $x$ counts minutes.

Answer summary: The zero is 7. The robot reaches the surface after 7 minutes.

## 7. A.3E(iii)

**1. Part and family.** A.3E(iii). Family: `mm_A_3E_v2_recover-shift`

**2. Depth and difficulty.** DOK 2. Difficulty 2. Kind: box question.

**3. Question as the student reads it**

> The parent function is $f(x) = x$. Here are two new functions:
>
> $g(x) = f(x - {c})$ and $h(x) = f(x + {d})$
>
> Compare the graphs of $g$ and $h$ with the graph of $f$.

**4. Table, points or graph.** None. Do not add the choice "It moves {c} units down." For this parent function that is also true.

**5. Changing numbers**

| Name | Allowed values |
| --- | --- |
| c | 2, 3, 4, 5, 6, 7, 8, 9 |
| d | 2, 3, 4, 5, 6, 7, 8, 9 |

Rules:

- `c!=d`: the two shifts have different sizes.

Worked out from them, in this order: `nc = -c`; `nd = -d`.

Allowed draws: 56.

**6. Answers**

- **How does the graph of $f$ change to make the graph of $g$?** Type: Choice, 4 options. Right answer: It moves {c} units to the right.
- **$x$-intercept of the graph of $g$ (type the $x$-value)** Type: Number box. Right answer: ${c}$. Also accept: any equal number. Required form: None.
- **$x$-intercept of the graph of $h$ (type the $x$-value)** Type: Number box. Right answer: ${nd}$. Also accept: any equal number. Required form: None.

**7. Wrong answers and choices**

*How does the graph of $f$ change to make the graph of $g$?*

- (RIGHT) It moves {c} units to the right.
- It moves {c} units to the left. Mistake: Reads the minus sign as "left."
- It moves {c} units up. Mistake: Treats the inside change as adding to the output.
- It gets {c} times as steep. Mistake: Treats subtracting as multiplying.

*$x$-intercept of the graph of $g$ (type the $x$-value)*

- ${nc}$: Moved the graph the wrong way.
- $0$: Thought the x-intercept does not move.
- ${nd}$: Used h instead of g.

*$x$-intercept of the graph of $h$ (type the $x$-value)*

- ${d}$: Moved the graph the wrong way.
- $0$: Thought the x-intercept does not move.
- ${c}$: Used g instead of h.

**8. Hint** (14 words). First write each new function without $f$. Then find where its output is 0.

**9. Feedback after a miss** (12 words). Put your $x$-value into the new function. An $x$-intercept has output 0.

**10. Worked solution**

Headline: A change inside $f$ moves the line left or right.

1. Since $f(x) = x$, $g(x) = x - {c}$ and $h(x) = x + {d}$. (5 words)
2. $g(x) = 0$ when $x = {c}$. The intercept moved right from 0 to {c}. (11 words)
3. $h(x) = 0$ when $x = {nd}$. The intercept moved left from 0 to ${nd}$. (11 words)

Answer summary: $g$ moves {c} units right. The $x$-intercepts are ${c}$ for $g$ and ${nd}$ for $h$.

**11. Full example**

Numbers: c = 6, d = 4. Worked out: nc = -6, nd = -4.

> The parent function is $f(x) = x$. Here are two new functions:
>
> $g(x) = f(x - 6)$ and $h(x) = f(x + 4)$
>
> Compare the graphs of $g$ and $h$ with the graph of $f$.

Answers:

- How does the graph of $f$ change to make the graph of $g$?: It moves 6 units to the right. Wrong choices: It moves 6 units to the left. / It moves 6 units up. / It gets 6 times as steep.
- $x$-intercept of the graph of $g$ (type the $x$-value): $6$. Listed wrong answers: $-6$; $0$; $-4$.
- $x$-intercept of the graph of $h$ (type the $x$-value): $-4$. Listed wrong answers: $4$; $0$; $6$.

Hint: First write each new function without $f$. Then find where its output is 0.

Feedback: Put your $x$-value into the new function. An $x$-intercept has output 0.

Solution: A change inside $f$ moves the line left or right.

1. Since $f(x) = x$, $g(x) = x - 6$ and $h(x) = x + 4$.
2. $g(x) = 0$ when $x = 6$. The intercept moved right from 0 to 6.
3. $h(x) = 0$ when $x = -4$. The intercept moved left from 0 to $-4$.

Answer summary: $g$ moves 6 units right. The $x$-intercepts are $6$ for $g$ and $-4$ for $h$.

## 8. A.4C(ii)

**1. Part and family.** A.4C(ii). Family: none chosen. Every A.4C family has its own fixed screen, so the builder will place this one.

**2. Depth and difficulty.** DOK 2. Difficulty 3. Kind: box question.

**3. Question as the student reads it**

> Ines keeps notes on visits to a barber shop. Here, $x$ is the number of people ahead of Ines, and $y$ is the number of minutes Ines waited. The table shows six visits.
>
> Plot the points on paper. Then pick two of the points and draw a line through them. A line is a reasonable fit when the points are close to it, with about half above it and half below it.
>
> Do not use a calculator's line-of-best-fit tool.

**4. Table, points or graph.** A table above the question. No graph.

| Point | $A$ | $B$ | $C$ | $D$ | $E$ | $F$ |
| --- | --- | --- | --- | --- | --- | --- |
| People ahead, $x$ | 1 | 2 | 3 | 5 | 6 | 7 |
| Minutes waited, $y$ | {yA} | {yB} | {yC} | {yD} | {yE} | {yF} |

**5. Changing numbers**

| Name | Allowed values |
| --- | --- |
| m | 3, 4, 5, 6 |
| b | 2, 3, 4, 5, 6 |
| r | 1, 2 |
| p | 9, 10, 12 |

Rules:

- `m!=b`: the slope and the y-intercept are different numbers.
- `yF!=m*p and yF!=(m+b)*p`: no two listed mistakes give the same number.

Worked out from them, in this order: `yA = m+b+r`; `yB = 2*m+b`; `yC = 3*m+b-r`; `yD = 5*m+b+r`; `yE = 6*m+b`; `yF = 7*m+b-r`; `dy = 4*m`; `br = b+r`; `est = m*p+b`; `w1 = m*p`; `w2 = m*p+yB`; `w3 = (m+b)*p`.

Allowed draws: 96.

**6. Answers**

- **Which two points give the most reasonable line?** Type: Choice, 4 options. Right answer: $B$ and $E$
- **Function for that line, in the form $y = mx + b$** Type: Equation box. Right answer: $y = {m}x + {b}$. Also accept: $f(x) = {m}x + {b}$; $y = {b} + {m}x$. Required form: Slope-intercept form, y = mx + b or f(x) = mx + b.
- **Estimated wait, in minutes, when {p} people are ahead** Type: Number box. Right answer: ${est}$. Also accept: any equal number. Required form: None.

**7. Wrong answers and choices**

*Which two points give the most reasonable line?*

- (RIGHT) $B$ and $E$
- $A$ and $D$ Mistake: All four other points are below this line.
- $C$ and $F$ Mistake: All four other points are above this line.
- $A$ and $B$ Mistake: Uses the first two points. None of the others are below this line, and the last points are far above it.

*Function for that line, in the form $y = mx + b$*

- $y = {m}x + {yB}$: Used the y-value of B as the y-intercept.
- $y = {b}x + {m}$: Swapped the slope and the y-intercept.
- $y = {dy}x + {b}$: Used the change in y as the slope and did not divide by 4.
- $y = {m}x + {br}$: Used the line through A and D.

*Estimated wait, in minutes, when {p} people are ahead*

- ${w1}$: Left out the y-intercept.
- ${w2}$: Added the y-value of B instead of the y-intercept.
- ${w3}$: Added the slope and y-intercept before multiplying.
- ${yF}$: Used the last point in the table instead of the function.

**8. Hint** (16 words). Hold a ruler along each pair of points. Count the points above it and below it.

**9. Feedback after a miss** (17 words). Look for points on both sides of the line. Then test your two points in your function.

**10. Worked solution**

Headline: Pick a line through the middle, then write its function.

1. Use $B$ and $E$. Two points are just above and two are just below. (14 words)
2. From $B(2, {yB})$ to $E(6, {yE})$, $y$ rises {dy} and $x$ rises 4. (11 words)
3. The slope is $\frac{{dy}}{4} = {m}$. From $B$: $b = {yB} - {m}(2) = {b}$. (7 words)
4. Put in $x = {p}$: $y = {m}({p}) + {b} = {est}$. (4 words)

Answer summary: $B$ and $E$ give $y = {m}x + {b}$. The wait is about {est} minutes.

**11. Full example**

Numbers: m = 4, b = 3, r = 1, p = 10. Worked out: yA = 8, yB = 11, yC = 14, yD = 24, yE = 27, yF = 30, dy = 16, br = 4, est = 43, w1 = 40, w2 = 51, w3 = 70.

> Ines keeps notes on visits to a barber shop. Here, $x$ is the number of people ahead of Ines, and $y$ is the number of minutes Ines waited. The table shows six visits.
>
> Plot the points on paper. Then pick two of the points and draw a line through them. A line is a reasonable fit when the points are close to it, with about half above it and half below it.
>
> Do not use a calculator's line-of-best-fit tool.

Shown: A table above the question. No graph.

| Point | $A$ | $B$ | $C$ | $D$ | $E$ | $F$ |
| --- | --- | --- | --- | --- | --- | --- |
| People ahead, $x$ | 1 | 2 | 3 | 5 | 6 | 7 |
| Minutes waited, $y$ | 8 | 11 | 14 | 24 | 27 | 30 |

Answers:

- Which two points give the most reasonable line?: $B$ and $E$ Wrong choices: $A$ and $D$ / $C$ and $F$ / $A$ and $B$
- Function for that line, in the form $y = mx + b$: $y = 4x + 3$. Listed wrong answers: $y = 4x + 11$; $y = 3x + 4$; $y = 16x + 3$; $y = 4x + 4$.
- Estimated wait, in minutes, when 10 people are ahead: $43$. Listed wrong answers: $40$; $51$; $70$; $30$.

Hint: Hold a ruler along each pair of points. Count the points above it and below it.

Feedback: Look for points on both sides of the line. Then test your two points in your function.

Solution: Pick a line through the middle, then write its function.

1. Use $B$ and $E$. Two points are just above and two are just below.
2. From $B(2, 11)$ to $E(6, 27)$, $y$ rises 16 and $x$ rises 4.
3. The slope is $\frac{16}{4} = 4$. From $B$: $b = 11 - 4(2) = 3$.
4. Put in $x = 10$: $y = 4(10) + 3 = 43$.

Answer summary: $B$ and $E$ give $y = 4x + 3$. The wait is about 43 minutes.

## 9. A.7A(vi)

**1. Part and family.** A.7A(vi). Family: `mm_A_7A_v2_vertex-form-construct-and-analyze`

**2. Depth and difficulty.** DOK 2. Difficulty 2. Kind: graph question.

**3. Question as the student reads it**

> The table shows some points of a quadratic function $f$. The input $x$ can be any number.
>
> Place the three points and draw the graph. Then use the graph to find the minimum value of $f$. Also decide if $f$ has a maximum value.

**4. Table, points or graph.** A table above the question, then an empty plane for the student.

| $x$ | {x1} | {x2} | {h} | {x4} | {x5} |
| --- | --- | --- | --- | --- | --- |
| $f(x)$ | {yo} | {yn} | {k} | {yn} | {yo} |

Window: x from -8 to 8, y from -10 to 12. The curve is $y = a(x - h)^2 + k$ with a = {a}, h = {h}, k = {k}. Do not show this equation to the student: with it, the minimum could be found without the graph.

**5. Changing numbers**

| Name | Allowed values |
| --- | --- |
| a | 1, 2 |
| h | -4, -3, -2, -1, 1, 2, 3, 4 |
| k | -6, -5, -4, -3, -2, -1, 1, 2, 3 |

Rules:

- `h!=k and h!=-k`: swapping the two coordinates, or losing a sign, gives a different number.
- `yo!=0 and yn!=0`: no point in the table is on the x-axis, so no two listed mistakes agree.
- `yo!=h and yo!=-h`: the end of the table is not the same number as an answer or another mistake.

Worked out from them, in this order: `x1 = h-2`; `x2 = h-1`; `x4 = h+1`; `x5 = h+2`; `yn = k+a`; `yo = k+4*a`; `nh = -h`.

Allowed draws: 88.

**6. Answers**

- **Point at $x = {x1}$** Type: Placed point. Right answer: $({x1}, {yo})$. Also accept: the same point typed as coordinates. Required form: None. Card shows the x-value: yes.
- **Point at $x = {h}$** Type: Placed point. Right answer: $({h}, {k})$. Also accept: the same point typed as coordinates. Required form: None. Card shows the x-value: yes.
- **Point at $x = {x5}$** Type: Placed point. Right answer: $({x5}, {yo})$. Also accept: the same point typed as coordinates. Required form: None. Card shows the x-value: yes.
- **Minimum value of $f$** Type: Typed box (a number). Right answer: ${k}$. Also accept: $y = {k}$. Required form: None.
- **$x$-value where the minimum happens** Type: Typed box (a number). Right answer: ${h}$. Also accept: $x = {h}$. Required form: None.
- **Does $f$ have a maximum value? Type yes or no.** Type: Typed box (one word). Right answer: no. Also accept: the same word with capital letters. Required form: None.

**7. Wrong answers and choices**

*Point at $x = {x1}$*

- $({x1}, {yn})$: Read the next column of the table.
- $({x1}, {k})$: Read the middle column of the table.
- $({x1}, 0)$: Placed the point on the x-axis.

*Point at $x = {h}$*

- $({h}, {yn})$: Read the next column of the table.
- $({h}, {yo})$: Read the end column of the table.
- $({h}, 0)$: Placed the point on the x-axis.

*Point at $x = {x5}$*

- $({x5}, {yn})$: Read the next column of the table.
- $({x5}, {k})$: Read the middle column of the table.
- $({x5}, 0)$: Placed the point on the x-axis.

*Minimum value of $f$*

- ${h}$: Gave the x-value of the lowest point.
- ${yo}$: Gave the height at the end of the table.
- $-10$: Gave the bottom of the grid.

*$x$-value where the minimum happens*

- ${k}$: Gave the y-value of the lowest point.
- ${nh}$: Lost or added a negative sign.
- ${yo}$: Gave the height at the end of the table.

*Does $f$ have a maximum value? Type yes or no.*

- yes: Thought the graph stops at the end of the table or grid, or mixed up maximum and minimum.

**8. Hint** (15 words). After you draw the graph, find its lowest point. Its height is the minimum value.

**9. Feedback after a miss** (12 words). A minimum value is a $y$-value. The $x$-value tells where it happens.

**10. Worked solution**

Headline: Read the lowest point of the graph.

1. The lowest point is $({h}, {k})$. (5 words)
2. Its $y$-value, ${k}$, is the minimum value. (7 words)
3. Its $x$-value, ${h}$, tells where the minimum happens. (8 words)
4. Both sides go up forever, so there is no maximum value. (11 words)

Answer summary: The minimum value is ${k}$ at $x = {h}$. There is no maximum value.

**11. Full example**

Numbers: a = 1, h = 2, k = -5. Worked out: x1 = 0, x2 = 1, x4 = 3, x5 = 4, yn = -4, yo = -1, nh = -2.

> The table shows some points of a quadratic function $f$. The input $x$ can be any number.
>
> Place the three points and draw the graph. Then use the graph to find the minimum value of $f$. Also decide if $f$ has a maximum value.

Shown: A table above the question, then an empty plane for the student.

| $x$ | 0 | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- | --- |
| $f(x)$ | -1 | -4 | -5 | -4 | -1 |

Window: x from -8 to 8, y from -10 to 12. The curve is $y = a(x - h)^2 + k$ with a = 1, h = 2, k = -5. Do not show this equation to the student: with it, the minimum could be found without the graph.

Answers:

- Point at $x = 0$: $(0, -1)$. Listed wrong answers: $(0, -4)$; $(0, -5)$; $(0, 0)$.
- Point at $x = 2$: $(2, -5)$. Listed wrong answers: $(2, -4)$; $(2, -1)$; $(2, 0)$.
- Point at $x = 4$: $(4, -1)$. Listed wrong answers: $(4, -4)$; $(4, -5)$; $(4, 0)$.
- Minimum value of $f$: $-5$. Listed wrong answers: $2$; $-1$; $-10$.
- $x$-value where the minimum happens: $2$. Listed wrong answers: $-5$; $-2$; $-1$.
- Does $f$ have a maximum value? Type yes or no.: no. Listed wrong answers: yes.

Hint: After you draw the graph, find its lowest point. Its height is the minimum value.

Feedback: A minimum value is a $y$-value. The $x$-value tells where it happens.

Solution: Read the lowest point of the graph.

1. The lowest point is $(2, -5)$.
2. Its $y$-value, $-5$, is the minimum value.
3. Its $x$-value, $2$, tells where the minimum happens.
4. Both sides go up forever, so there is no maximum value.

Answer summary: The minimum value is $-5$ at $x = 2$. There is no maximum value.

## 10. A.12A(iv)

**1. Part and family.** A.12A(iv). Family: `mm_A_12A_v2_error-repeated-output`

**2. Depth and difficulty.** DOK 2. Difficulty 3. Kind: box question.

**3. Question as the student reads it**

> In each relation, $x$ is the input and $y$ is the output.
>
> Relation 1: $y = x^2 + {k}$
>
> Relation 2: $x = y^2 + {k}$
>
> Decide if each relation defines $y$ as a function of $x$. Then find the two $y$-values that Relation 2 gives when $x = {X}$.

**4. Table, points or graph.** None. The relations are shown only as equations.

**5. Changing numbers**

| Name | Allowed values |
| --- | --- |
| s | 3, 4, 5, 6, 7, 8, 9 |
| k | 1, 2, 3, 4, 5, 6, 7, 8, 9 |

Rules: none. Every draw works.

Worked out from them, in this order: `S = s*s`; `X = S+k`; `ns = -s`; `nS = -S`; `big = X*X+k`.

Allowed draws: 63.

**6. Answers**

- **Which relation defines $y$ as a function of $x$?** Type: Choice, 4 options. Right answer: Relation 1 only
- **Relation 2, $x = {X}$: smaller $y$-value** Type: Number box. Right answer: ${ns}$. Also accept: any equal number. Required form: None.
- **Relation 2, $x = {X}$: larger $y$-value** Type: Number box. Right answer: ${s}$. Also accept: any equal number. Required form: None.

**7. Wrong answers and choices**

*Which relation defines $y$ as a function of $x$?*

- (RIGHT) Relation 1 only
- Relation 2 only Mistake: Looks for one x for each y instead of one y for each x.
- Both relations Mistake: Thinks every equation is a function.
- Neither relation Mistake: Thinks two inputs may not share an output.

*Relation 2, $x = {X}$: smaller $y$-value*

- ${nS}$: Did not take the square root.
- $-\frac{{S}}{2}$: Divided by 2 instead of taking the square root.
- ${big}$: Used Relation 1 instead of Relation 2.

*Relation 2, $x = {X}$: larger $y$-value*

- ${S}$: Did not take the square root.
- $\frac{{S}}{2}$: Divided by 2 instead of taking the square root.
- ${big}$: Used Relation 1 instead of Relation 2.

**8. Hint** (14 words). A function gives each input exactly one output. Put one $x$-value into each equation.

**9. Feedback after a miss** (14 words). Look for an $x$-value with two $y$-values. Remember that negative numbers have squares too.

**10. Worked solution**

Headline: A function gives each $x$ only one $y$.

1. Relation 1: squaring $x$ and adding {k} gives just one $y$. It is a function. (15 words)
2. Relation 2: ${X} = y^2 + {k}$, so $y^2 = {S}$. (5 words)
3. Both ${s}^2$ and $({ns})^2$ equal {S}, so $y$ is ${ns}$ or ${s}$. (12 words)
4. One input has two outputs, so Relation 2 is not a function. (12 words)

Answer summary: Relation 1 only. In Relation 2, $x = {X}$ gives $y = {ns}$ and $y = {s}$.

**11. Full example**

Numbers: s = 5, k = 3. Worked out: S = 25, X = 28, ns = -5, nS = -25, big = 787.

> In each relation, $x$ is the input and $y$ is the output.
>
> Relation 1: $y = x^2 + 3$
>
> Relation 2: $x = y^2 + 3$
>
> Decide if each relation defines $y$ as a function of $x$. Then find the two $y$-values that Relation 2 gives when $x = 28$.

Answers:

- Which relation defines $y$ as a function of $x$?: Relation 1 only Wrong choices: Relation 2 only / Both relations / Neither relation
- Relation 2, $x = 28$: smaller $y$-value: $-5$. Listed wrong answers: $-25$; $-\frac{25}{2}$; $787$.
- Relation 2, $x = 28$: larger $y$-value: $5$. Listed wrong answers: $25$; $\frac{25}{2}$; $787$.

Hint: A function gives each input exactly one output. Put one $x$-value into each equation.

Feedback: Look for an $x$-value with two $y$-values. Remember that negative numbers have squares too.

Solution: A function gives each $x$ only one $y$.

1. Relation 1: squaring $x$ and adding 3 gives just one $y$. It is a function.
2. Relation 2: $28 = y^2 + 3$, so $y^2 = 25$.
3. Both $5^2$ and $(-5)^2$ equal 25, so $y$ is $-5$ or $5$.
4. One input has two outputs, so Relation 2 is not a function.

Answer summary: Relation 1 only. In Relation 2, $x = 28$ gives $y = -5$ and $y = 5$.

## 11. A.3C(x)

**1. Part and family.** A.3C(x). Family: `mm_A_3C_v2_multi-feature-intercepts`

**2. Depth and difficulty.** DOK 2. Difficulty 2. Kind: graph question.

**3. Question as the student reads it**

> A library has {b} boxes of books to move. Workers move the same number of boxes each hour. All the boxes are moved after {e} hours. Let $y$ be the number of boxes left after $x$ hours.
>
> Place a point for the start and a point for the end of the move. Then find the slope and tell what it means.

**4. Table, points or graph.** An empty plane for the student. Window: x from 0 to 10, y from 0 to 40. The line is $y = -{r}x + {b}$. If axis titles can be shown, use "Hours" and "Boxes left".

**5. Changing numbers**

| Name | Allowed values |
| --- | --- |
| r | 4, 5, 6, 8 |
| e | 3, 4, 5, 6, 7, 8, 9 |

Rules:

- `b<=40`: the start fits in the window.
- `e!=r`: the number of hours is not the same number as the rate.

Worked out from them, in this order: `b = r*e`; `nr = -r`; `nb = -b`; `diffbe = b-e`.

Allowed draws: 17.

**6. Answers**

- **Start of the move** Type: Placed point. Right answer: $(0, {b})$. Also accept: the same point typed as coordinates. Required form: None. Card shows the x-value: no.
- **End of the move** Type: Placed point. Right answer: $({e}, 0)$. Also accept: the same point typed as coordinates. Required form: None. Card shows the x-value: no.
- **Slope of the line** Type: Typed box (a number). Right answer: ${nr}$. Also accept: any equal number. Required form: None.
- **Boxes moved each hour** Type: Typed box (a number). Right answer: ${r}$. Also accept: any equal number. Required form: None.

**7. Wrong answers and choices**

*Start of the move*

- $({b}, 0)$: Swapped the coordinates.
- $(0, 0)$: Thought every graph starts at zero.
- $(0, {e})$: Used the hours as the number of boxes.

*End of the move*

- $(0, {e})$: Swapped the coordinates.
- $({e}, {b})$: Plotted the boxes moved, not the boxes left.
- $({b}, 0)$: Used the number of boxes as the hours.

*Slope of the line*

- ${r}$: Missed that the line goes down.
- ${nb}$: Gave the change in y and did not divide.
- $-\frac{{e}}{{b}}$: Put the change in x over the change in y.

*Boxes moved each hour*

- ${b}$: Gave all the boxes, not the boxes for one hour.
- ${e}$: Gave the number of hours.
- ${diffbe}$: Subtracted the hours from the boxes.

**8. Hint** (12 words). First find how much $y$ changes. Then find how much $x$ changes.

**9. Feedback after a miss** (14 words). Slope is change in $y$ divided by change in $x$. Check the line's direction.

**10. Worked solution**

Headline: Slope is the change in boxes left for each hour.

1. The start is $(0, {b})$. The end is $({e}, 0)$. (8 words)
2. $y$ changes by ${nb}$ while $x$ changes by {e}. (9 words)
3. The slope is $\frac{{nb}}{{e}} = {nr}$. (4 words)
4. The boxes left go down by {r} each hour, so {r} boxes are moved. (14 words)

Answer summary: The slope is ${nr}$. Workers move {r} boxes each hour.

**11. Full example**

Numbers: r = 5, e = 7. Worked out: b = 35, nr = -5, nb = -35, diffbe = 28.

> A library has 35 boxes of books to move. Workers move the same number of boxes each hour. All the boxes are moved after 7 hours. Let $y$ be the number of boxes left after $x$ hours.
>
> Place a point for the start and a point for the end of the move. Then find the slope and tell what it means.

Shown: An empty plane for the student. Window: x from 0 to 10, y from 0 to 40. The line is $y = -5x + 35$. If axis titles can be shown, use "Hours" and "Boxes left".

Answers:

- Start of the move: $(0, 35)$. Listed wrong answers: $(35, 0)$; $(0, 0)$; $(0, 7)$.
- End of the move: $(7, 0)$. Listed wrong answers: $(0, 7)$; $(7, 35)$; $(35, 0)$.
- Slope of the line: $-5$. Listed wrong answers: $5$; $-35$; $-\frac{7}{35}$.
- Boxes moved each hour: $5$. Listed wrong answers: $35$; $7$; $28$.

Hint: First find how much $y$ changes. Then find how much $x$ changes.

Feedback: Slope is change in $y$ divided by change in $x$. Check the line's direction.

Solution: Slope is the change in boxes left for each hour.

1. The start is $(0, 35)$. The end is $(7, 0)$.
2. $y$ changes by $-35$ while $x$ changes by 7.
3. The slope is $\frac{-35}{7} = -5$.
4. The boxes left go down by 5 each hour, so 5 boxes are moved.

Answer summary: The slope is $-5$. Workers move 5 boxes each hour.

## 12. A.3E(iv)

**1. Part and family.** A.3E(iv). Family: `mm_A_3E_v2_vertical-stretch`

**2. Depth and difficulty.** DOK 2. Difficulty 2. Kind: box question.

**3. Question as the student reads it**

> The parent function is $f(x) = x$. Here are two new functions:
>
> $g(x) = f({b}x)$ and $h(x) = f\left(\frac{1}{{k}}x\right)$
>
> Find the slope of each new graph. Then compare the new graphs with the graph of $f$.

**4. Table, points or graph.** None.

**5. Changing numbers**

| Name | Allowed values |
| --- | --- |
| b | 2, 3, 4, 5, 6, 7, 8, 9 |
| k | 2, 3, 4, 5, 6, 7, 8, 9 |

Rules:

- `b!=k`: the two multipliers are not reciprocals of each other.

Worked out from them, in this order: `b1 = b+1`.

Allowed draws: 56.

**6. Answers**

- **Slope of the graph of $g$** Type: Number box. Right answer: ${b}$. Also accept: any equal number. Required form: None.
- **Slope of the graph of $h$** Type: Number box. Right answer: $\frac{1}{{k}}$. Also accept: any equal number. Required form: A fraction, or a decimal that is exactly equal. A rounded decimal such as 0.33 for one third is not right.
- **How do the new graphs compare with the graph of $f$?** Type: Choice, 4 options. Right answer: $g$ is steeper and $h$ is less steep. Both still go through $(0, 0)$.

**7. Wrong answers and choices**

*Slope of the graph of $g$*

- $1$: Thought the slope stays the same as the slope of f.
- $\frac{1}{{b}}$: Thought multiplying inside makes the line less steep.
- ${b1}$: Added to the slope of f instead of multiplying.

*Slope of the graph of $h$*

- ${k}$: Used the bottom of the fraction as the slope.
- $1$: Thought the slope stays the same as the slope of f.
- $-\frac{1}{{k}}$: Thought a small multiplier makes the line go down.

*How do the new graphs compare with the graph of $f$?*

- (RIGHT) $g$ is steeper and $h$ is less steep. Both still go through $(0, 0)$.
- $g$ is less steep and $h$ is steeper. Both still go through $(0, 0)$. Mistake: Turns the effect around.
- $g$ moves up {b} units and $h$ moves up $\frac{1}{{k}}$ unit. Mistake: Treats multiplying as adding.
- $g$ moves {b} units left and $h$ moves $\frac{1}{{k}}$ unit left. Mistake: Treats multiplying $x$ as a shift.

**8. Hint** (14 words). Write each new function without $f$. Then look at the number that multiplies $x$.

**9. Feedback after a miss** (13 words). Find each new output when $x$ is 0 and 1. Compare with $f$.

**10. Worked solution**

Headline: Multiplying $x$ by a number changes how steep the line is.

1. Since $f(x) = x$, $g(x) = {b}x$ and $h(x) = \frac{1}{{k}}x$. (5 words)
2. The slopes are ${b}$ and $\frac{1}{{k}}$. The slope of $f$ is 1. (12 words)
3. A larger positive slope is steeper. A smaller positive slope is less steep. (13 words)
4. At $x = 0$ all three outputs are 0, so no line moved. (11 words)

Answer summary: Slopes: ${b}$ for $g$ and $\frac{1}{{k}}$ for $h$. $g$ is steeper than $f$, and $h$ is less steep.

**11. Full example**

Numbers: b = 5, k = 3. Worked out: b1 = 6.

> The parent function is $f(x) = x$. Here are two new functions:
>
> $g(x) = f(5x)$ and $h(x) = f\left(\frac{1}{3}x\right)$
>
> Find the slope of each new graph. Then compare the new graphs with the graph of $f$.

Answers:

- Slope of the graph of $g$: $5$. Listed wrong answers: $1$; $\frac{1}{5}$; $6$.
- Slope of the graph of $h$: $\frac{1}{3}$. Listed wrong answers: $3$; $1$; $-\frac{1}{3}$.
- How do the new graphs compare with the graph of $f$?: $g$ is steeper and $h$ is less steep. Both still go through $(0, 0)$. Wrong choices: $g$ is less steep and $h$ is steeper. Both still go through $(0, 0)$. / $g$ moves up 5 units and $h$ moves up $\frac{1}{3}$ unit. / $g$ moves 5 units left and $h$ moves $\frac{1}{3}$ unit left.

Hint: Write each new function without $f$. Then look at the number that multiplies $x$.

Feedback: Find each new output when $x$ is 0 and 1. Compare with $f$.

Solution: Multiplying $x$ by a number changes how steep the line is.

1. Since $f(x) = x$, $g(x) = 5x$ and $h(x) = \frac{1}{3}x$.
2. The slopes are $5$ and $\frac{1}{3}$. The slope of $f$ is 1.
3. A larger positive slope is steeper. A smaller positive slope is less steep.
4. At $x = 0$ all three outputs are 0, so no line moved.

Answer summary: Slopes: $5$ for $g$ and $\frac{1}{3}$ for $h$. $g$ is steeper than $f$, and $h$ is less steep.

## 13. A.11B(i)

**1. Part and family.** A.11B(i). Family: `mm_A_11B_v2_quotient-negative-to-positive`

**2. Depth and difficulty.** DOK 2. Difficulty 3. Kind: box question.

**3. Question as the student reads it**

> Simplify this expression:
>
> $\frac{{b}^{{p}} \cdot {b}^{-{q}}}{{b}^{{r}}}$
>
> First write it as one power of {b}. Then write its value as a fraction with no exponents.

**4. Table, points or graph.** None.

**5. Changing numbers**

| Name | Allowed values |
| --- | --- |
| b | 2, 3, 4, 5, 10 |
| p | 3, 4, 5, 6, 7 |
| q | 2, 3, 4, 5, 6, 7 |
| r | 2, 3, 4, 5 |

Rules:

- `-3<=n<=-1`: the final exponent is -1, -2 or -3.
- `q!=r`: two listed mistakes do not give the same number.

Worked out from them, in this order: `s = p-q`; `n = p-q-r`; `j = -n`; `V = b**j`; `e1 = p+q-r`; `e2 = p-q+r`; `e3 = -p*q-r`; `nV = -V`.

Allowed draws: 205.

**6. Answers**

- **Exponent, when it is written as one power of {b}** Type: Number box. Right answer: ${n}$. Also accept: any equal number. Required form: None.
- **Value, as a fraction with no exponents** Type: Number box. Right answer: $\frac{1}{{V}}$. Also accept: any equal number. Required form: A fraction or a decimal that is exactly equal, with no exponents. A rounded decimal is not right.

**7. Wrong answers and choices**

*Exponent, when it is written as one power of {b}*

- ${e1}$: Ignored the negative sign on the exponent.
- ${e2}$: Added the exponent on the bottom instead of subtracting it.
- ${e3}$: Multiplied the exponents on the top instead of adding them.

*Value, as a fraction with no exponents*

- ${nV}$: Thought a negative exponent makes the number negative.
- ${V}$: Ignored the negative exponent.
- $-\frac{1}{{V}}$: Used one over the power but kept a negative sign.

**8. Hint** (17 words). Start with the top of the fraction. When you multiply powers with one base, add the exponents.

**9. Feedback after a miss** (15 words). Add exponents to multiply and subtract to divide. Keep the negative sign with its exponent.

**10. Worked solution**

Headline: Work on the top, then divide.

1. On the top, add the exponents: ${p} + (-{q}) = {s}$. (7 words)
2. To divide, subtract the exponents: ${s} - {r} = {n}$. (6 words)
3. A negative exponent means one over: ${b}^{{n}} = \frac{1}{{b}^{{j}}} = \frac{1}{{V}}$. (7 words)

Answer summary: The exponent is ${n}$. The value is $\frac{1}{{V}}$.

**11. Full example**

Numbers: b = 5, p = 4, q = 2, r = 4. Worked out: s = 2, n = -2, j = 2, V = 25, e1 = 2, e2 = 6, e3 = -12, nV = -25.

> Simplify this expression:
>
> $\frac{5^{4} \cdot 5^{-2}}{5^{4}}$
>
> First write it as one power of 5. Then write its value as a fraction with no exponents.

Answers:

- Exponent, when it is written as one power of 5: $-2$. Listed wrong answers: $2$; $6$; $-12$.
- Value, as a fraction with no exponents: $\frac{1}{25}$. Listed wrong answers: $-25$; $25$; $-\frac{1}{25}$.

Hint: Start with the top of the fraction. When you multiply powers with one base, add the exponents.

Feedback: Add exponents to multiply and subtract to divide. Keep the negative sign with its exponent.

Solution: Work on the top, then divide.

1. On the top, add the exponents: $4 + (-2) = 2$.
2. To divide, subtract the exponents: $2 - 4 = -2$.
3. A negative exponent means one over: $5^{-2} = \frac{1}{5^{2}} = \frac{1}{25}$.

Answer summary: The exponent is $-2$. The value is $\frac{1}{25}$.

## 14. A.7B(i)

**1. Part and family.** A.7B(i). Family: `mm_A_7B_v2_check-factor`

**2. Depth and difficulty.** DOK 2. Difficulty 2. Kind: box question.

**3. Question as the student reads it**

> A quadratic function is written with two linear factors:
>
> $f(x) = (x + {q})({a}x - {B})$
>
> Find the zero that comes from each factor. Then choose the sentence that describes how the factors and the zeros are related.

**4. Table, points or graph.** None.

**5. Changing numbers**

| Name | Allowed values |
| --- | --- |
| q | 2, 3, 4, 5, 6, 7, 8, 9 |
| a | 2, 3, 4, 5 |
| z | 2, 3, 4, 5, 6, 7, 8, 9 |

Rules:

- `q!=z`: the two zeros are not opposites.

Worked out from them, in this order: `B = a*z`; `nq = -q`; `nz = -z`; `nB = -B`; `f0 = -q*B`.

Allowed draws: 224.

**6. Answers**

- **Zero from the factor $x + {q}$** Type: Number box. Right answer: ${nq}$. Also accept: $x = {nq}$. Required form: None.
- **Zero from the factor ${a}x - {B}$** Type: Number box. Right answer: ${z}$. Also accept: $x = {z}$. Required form: None.
- **How are the factors and the zeros related?** Type: Choice, 4 options. Right answer: Each zero is an $x$-value that makes one of the factors equal 0.

**7. Wrong answers and choices**

*Zero from the factor $x + {q}$*

- ${q}$: Copied the number from the factor and did not set the factor equal to 0.
- $0$: Thought a zero is always the number 0.
- ${f0}$: Found f(0) instead of a zero.

*Zero from the factor ${a}x - {B}$*

- ${nz}$: Made a sign mistake while solving.
- ${B}$: Did not divide by {a}.
- ${nB}$: Copied the constant and did not solve.

*How are the factors and the zeros related?*

- (RIGHT) Each zero is an $x$-value that makes one of the factors equal 0.
- Each zero is the constant number written in a factor. Mistake: Copies the number and does not solve.
- Each zero is the value of $f(x)$ when $x$ is 0. Mistake: Mixes up a zero and the y-intercept.
- Each zero makes both factors equal 0 at the same time. Mistake: Thinks both factors must be 0 together.

**8. Hint** (18 words). A product is 0 when one of its factors is 0. Set the first factor equal to 0.

**9. Feedback after a miss** (12 words). Put each zero into its own factor. The factor must equal 0.

**10. Worked solution**

Headline: Set each factor equal to 0.

1. $x + {q} = 0$ when $x = {nq}$. (3 words)
2. ${a}x - {B} = 0$ when ${a}x = {B}$, so $x = {z}$. (5 words)
3. If one factor is 0, the whole product is 0. (10 words)
4. So a number that makes a factor 0 is a zero of $f$. (13 words)

Answer summary: The zeros are ${nq}$ and ${z}$. Each zero makes one of the factors equal 0.

**11. Full example**

Numbers: q = 4, a = 3, z = 5. Worked out: B = 15, nq = -4, nz = -5, nB = -15, f0 = -60.

> A quadratic function is written with two linear factors:
>
> $f(x) = (x + 4)(3x - 15)$
>
> Find the zero that comes from each factor. Then choose the sentence that describes how the factors and the zeros are related.

Answers:

- Zero from the factor $x + 4$: $-4$. Listed wrong answers: $4$; $0$; $-60$.
- Zero from the factor $3x - 15$: $5$. Listed wrong answers: $-5$; $15$; $-15$.
- How are the factors and the zeros related?: Each zero is an $x$-value that makes one of the factors equal 0. Wrong choices: Each zero is the constant number written in a factor. / Each zero is the value of $f(x)$ when $x$ is 0. / Each zero makes both factors equal 0 at the same time.

Hint: A product is 0 when one of its factors is 0. Set the first factor equal to 0.

Feedback: Put each zero into its own factor. The factor must equal 0.

Solution: Set each factor equal to 0.

1. $x + 4 = 0$ when $x = -4$.
2. $3x - 15 = 0$ when $3x = 15$, so $x = 5$.
3. If one factor is 0, the whole product is 0.
4. So a number that makes a factor 0 is a zero of $f$.

Answer summary: The zeros are $-4$ and $5$. Each zero makes one of the factors equal 0.

## 15. A.7C(iv)

**1. Part and family.** A.7C(iv). Family: `mm_A_7C_v2_horizontal-shift`

**2. Depth and difficulty.** DOK 2. Difficulty 3. Kind: box question.

**3. Question as the student reads it**

> The parent function is $f(x) = x^2$. A new function is $g(x) = f({b}x)$.
>
> Find $g(1)$. The graph of $f$ has height {H} at $x = {u}$. Find the positive $x$-value where the graph of $g$ has height {H}. Then tell how the graph changes.

**4. Table, points or graph.** None.

**5. Changing numbers**

| Name | Allowed values |
| --- | --- |
| b | 2, 3, 4, 5 |
| p | 2, 3, 4, 5 |

Rules:

- `b!=p`: two listed mistakes do not give the same number.

Worked out from them, in this order: `u = b*p`; `H = u*u`; `b2 = b*b`; `w1 = b*u`; `w2 = b*p*p`.

Allowed draws: 12.

**6. Answers**

- **$g(1)$** Type: Number box. Right answer: ${b2}$. Also accept: any equal number. Required form: None.
- **Positive $x$-value where the graph of $g$ has height {H}** Type: Number box. Right answer: ${p}$. Also accept: any equal number. Required form: None.
- **How does the graph of $f$ change to make the graph of $g$?** Type: Choice, 4 options. Right answer: Each point moves to $\frac{1}{{b}}$ of its distance from the $y$-axis. The graph gets narrower.

**7. Wrong answers and choices**

*$g(1)$*

- ${b}$: Did not square the {b}.
- $1$: Found f(1) instead of g(1).
- $\frac{1}{{b2}}$: Divided by {b} instead of multiplying.

*Positive $x$-value where the graph of $g$ has height {H}*

- ${u}$: Thought the point does not move.
- ${w1}$: Multiplied by {b} instead of dividing.
- ${w2}$: Divided the height by {b} instead of the x-value.

*How does the graph of $f$ change to make the graph of $g$?*

- (RIGHT) Each point moves to $\frac{1}{{b}}$ of its distance from the $y$-axis. The graph gets narrower.
- Each point moves to {b} times its distance from the $y$-axis. The graph gets wider. Mistake: Turns the effect around.
- The graph moves {b} units to the left. Mistake: Treats multiplying as adding inside.
- The graph moves up {b} units. Mistake: Treats the inside number as added to the output.

**8. Hint** (13 words). To find $g(1)$, multiply the input by {b} first. Then square the result.

**9. Feedback after a miss** (15 words). Multiply $x$ by {b} before you square. Check that your point has the right height.

**10. Worked solution**

Headline: $g$ multiplies $x$ by {b}, then squares.

1. $g(1) = f({b}) = {b}^2 = {b2}$. (1 words)
2. $f$ has height {H} when its input is {u}. So ${b}x = {u}$. (11 words)
3. Then $x = {p}$. The point is closer to the $y$-axis. (9 words)
4. Each $x$-distance is multiplied by $\frac{1}{{b}}$, so the graph gets narrower. (11 words)

Answer summary: $g(1) = {b2}$. The height is {H} at $x = {p}$. The graph gets narrower.

**11. Full example**

Numbers: b = 3, p = 4. Worked out: u = 12, H = 144, b2 = 9, w1 = 36, w2 = 48.

> The parent function is $f(x) = x^2$. A new function is $g(x) = f(3x)$.
>
> Find $g(1)$. The graph of $f$ has height 144 at $x = 12$. Find the positive $x$-value where the graph of $g$ has height 144. Then tell how the graph changes.

Answers:

- $g(1)$: $9$. Listed wrong answers: $3$; $1$; $\frac{1}{9}$.
- Positive $x$-value where the graph of $g$ has height 144: $4$. Listed wrong answers: $12$; $36$; $48$.
- How does the graph of $f$ change to make the graph of $g$?: Each point moves to $\frac{1}{3}$ of its distance from the $y$-axis. The graph gets narrower. Wrong choices: Each point moves to 3 times its distance from the $y$-axis. The graph gets wider. / The graph moves 3 units to the left. / The graph moves up 3 units.

Hint: To find $g(1)$, multiply the input by 3 first. Then square the result.

Feedback: Multiply $x$ by 3 before you square. Check that your point has the right height.

Solution: $g$ multiplies $x$ by 3, then squares.

1. $g(1) = f(3) = 3^2 = 9$.
2. $f$ has height 144 when its input is 12. So $3x = 12$.
3. Then $x = 4$. The point is closer to the $y$-axis.
4. Each $x$-distance is multiplied by $\frac{1}{3}$, so the graph gets narrower.

Answer summary: $g(1) = 9$. The height is 144 at $x = 4$. The graph gets narrower.

## 16. A.9C(ii)

**1. Part and family.** A.9C(ii). Family: `mm_A_9C_v2_context-decay-model`

**2. Depth and difficulty.** DOK 2. Difficulty 3. Kind: box question.

**3. Question as the student reads it**

> A line segment is {a} centimeters long. At each step, $\frac{1}{{k}}$ of the segment is erased. The next step starts with the part that is left.
>
> Let $f(x)$ be the length, in centimeters, after $x$ steps.
>
> Write the function in the form $f(x) = ab^x$. Then find the length after 2 steps.

**4. Table, points or graph.** None.

**5. Changing numbers**

| Name | Allowed values |
| --- | --- |
| k | 3, 4, 5 |
| j | 1, 2, 3, 4, 5 |

Rules: none. Every draw works.

Worked out from them, in this order: `a = k*k*j`; `c = k-1`; `c2 = k+1`; `cut = a//k`; `one = a-cut`; `two = j*c*c`; `w2 = a-2*cut`.

Allowed draws: 15.

**6. Answers**

- **Function, in the form $f(x) = ab^x$** Type: Equation box. Right answer: $f(x) = {a}\left(\frac{{c}}{{k}}\right)^x$. Also accept: $y = {a}\left(\frac{{c}}{{k}}\right)^x$; $f(x) = {a}\left(1 - \frac{1}{{k}}\right)^x$. Required form: Exponential form ab^x, with f(x) or y on the left. The base may be a fraction or an exactly equal decimal (0.75 for 3/4, 0.8 for 4/5). A rounded decimal for 2/3 is not right.
- **Length after 2 steps (centimeters)** Type: Number box. Right answer: ${two}$. Also accept: any equal number. Required form: None.

**7. Wrong answers and choices**

*Function, in the form $f(x) = ab^x$*

- $f(x) = {a}\left(\frac{1}{{k}}\right)^x$: Used the part erased, not the part left.
- $f(x) = {a}\left(\frac{{c2}}{{k}}\right)^x$: Added the fraction to 1, which makes the segment grow.
- $f(x) = {a} - {cut}x$: Erased the same number of centimeters at every step.

*Length after 2 steps (centimeters)*

- ${j}$: Multiplied by the part erased each time.
- ${one}$: Stopped after 1 step.
- ${w2}$: Erased the same length both times.

**8. Hint** (17 words). Find the fraction of the segment that is left after one step. Use it as the base.

**9. Feedback after a miss** (14 words). Each step keeps a fraction of the length. Check that your lengths get shorter.

**10. Worked solution**

Headline: Multiply by the part that is left at each step.

1. The part left is $1 - \frac{1}{{k}} = \frac{{c}}{{k}}$. This is the base. (9 words)
2. The starting length is {a}, so $f(x) = {a}\left(\frac{{c}}{{k}}\right)^x$. (7 words)
3. After 1 step: ${a} \cdot \frac{{c}}{{k}} = {one}$ centimeters. (5 words)
4. After 2 steps: ${one} \cdot \frac{{c}}{{k}} = {two}$ centimeters. (5 words)

Answer summary: $f(x) = {a}\left(\frac{{c}}{{k}}\right)^x$. After 2 steps, the segment is {two} centimeters long.

**11. Full example**

Numbers: k = 4, j = 3. Worked out: a = 48, c = 3, c2 = 5, cut = 12, one = 36, two = 27, w2 = 24.

> A line segment is 48 centimeters long. At each step, $\frac{1}{4}$ of the segment is erased. The next step starts with the part that is left.
>
> Let $f(x)$ be the length, in centimeters, after $x$ steps.
>
> Write the function in the form $f(x) = ab^x$. Then find the length after 2 steps.

Answers:

- Function, in the form $f(x) = ab^x$: $f(x) = 48\left(\frac{3}{4}\right)^x$. Listed wrong answers: $f(x) = 48\left(\frac{1}{4}\right)^x$; $f(x) = 48\left(\frac{5}{4}\right)^x$; $f(x) = 48 - 12x$.
- Length after 2 steps (centimeters): $27$. Listed wrong answers: $3$; $36$; $24$.

Hint: Find the fraction of the segment that is left after one step. Use it as the base.

Feedback: Each step keeps a fraction of the length. Check that your lengths get shorter.

Solution: Multiply by the part that is left at each step.

1. The part left is $1 - \frac{1}{4} = \frac{3}{4}$. This is the base.
2. The starting length is 48, so $f(x) = 48\left(\frac{3}{4}\right)^x$.
3. After 1 step: $48 \cdot \frac{3}{4} = 36$ centimeters.
4. After 2 steps: $36 \cdot \frac{3}{4} = 27$ centimeters.

Answer summary: $f(x) = 48\left(\frac{3}{4}\right)^x$. After 2 steps, the segment is 27 centimeters long.

## 17. A.10A(iii)

**1. Part and family.** A.10A(iii). Family: `mm_A_10A_v2_add-quadratics`

**2. Depth and difficulty.** DOK 1. Difficulty 2. Kind: box question.

**3. Question as the student reads it**

> Add the two polynomials. Write your answer with no like terms left.
>
> $({d}x - {e}) + ({a}x^2 - {b}x + {c})$

**4. Table, points or graph.** None.

**5. Changing numbers**

| Name | Allowed values |
| --- | --- |
| a | 2, 3, 4, 5, 6 |
| b | 2, 3, 4, 5, 6 |
| c | 3, 4, 5, 6, 7, 8, 9 |
| d | 4, 5, 6, 7, 8, 9 |
| e | 1, 2, 3, 4, 5, 6, 7 |

Rules:

- `d-b>=2`: the new x-coefficient is at least 2.
- `c-e>=1`: the new constant is positive.

Worked out from them, in this order: `S = d-b`; `T = c-e`; `w1 = a+d`; `w2 = b+e`; `w3 = b+d`; `w4 = a+d-b`; `w5 = c+e`.

Allowed draws: 3400.

**6. Answers**

- **Sum** Type: Expression box. Right answer: ${a}x^2 + {S}x + {T}$. Also accept: ${S}x + {a}x^2 + {T}$. Required form: Simplified: no parentheses and no like terms left. Terms may be in any order.

**7. Wrong answers and choices**

*Sum*

- ${w1}x^2 - {w2}x + {c}$: Lined up the terms by position and not by power.
- ${a}x^2 + {w3}x + {T}$: Ignored the minus sign in front of {b}x.
- ${w4}x^3 + {T}$: Combined the x² term with the x terms.
- ${a}x^2 + {S}x + {w5}$: Ignored the minus sign in front of {e}.

**8. Hint** (15 words). Look for like terms first. Like terms have the same variable with the same exponent.

**9. Feedback after a miss** (15 words). Only combine terms with the same power of $x$. Keep the sign with each term.

**10. Worked solution**

Headline: Combine terms with the same power of $x$.

1. There is only one $x^2$ term: ${a}x^2$. (7 words)
2. Combine the $x$ terms: ${d}x - {b}x = {S}x$. (5 words)
3. Combine the constants: $-{e} + {c} = {T}$. (4 words)

Answer summary: ${a}x^2 + {S}x + {T}$

**11. Full example**

Numbers: a = 3, b = 2, c = 9, d = 7, e = 4. Worked out: S = 5, T = 5, w1 = 10, w2 = 6, w3 = 9, w4 = 8, w5 = 13.

> Add the two polynomials. Write your answer with no like terms left.
>
> $(7x - 4) + (3x^2 - 2x + 9)$

Answers:

- Sum: $3x^2 + 5x + 5$. Listed wrong answers: $10x^2 - 6x + 9$; $3x^2 + 9x + 5$; $8x^3 + 5$; $3x^2 + 5x + 13$.

Hint: Look for like terms first. Like terms have the same variable with the same exponent.

Feedback: Only combine terms with the same power of $x$. Keep the sign with each term.

Solution: Combine terms with the same power of $x$.

1. There is only one $x^2$ term: $3x^2$.
2. Combine the $x$ terms: $7x - 2x = 5x$.
3. Combine the constants: $-4 + 9 = 5$.

Answer summary: $3x^2 + 5x + 5$

## 18. A.10A(iv)

**1. Part and family.** A.10A(iv). Family: `mm_A_10A_v2_perimeter-polynomials`

**2. Depth and difficulty.** DOK 2. Difficulty 3. Kind: box question.

**3. Question as the student reads it**

> A dog park has four sides. The fence around the whole park is ${p}x + {q}$ feet long. Three of the sides together use ${a}x - {b}$ feet of the fence.
>
> Write an expression for the length of the fourth side, in feet. Write your answer with no like terms left.

**4. Table, points or graph.** None.

**5. Changing numbers**

| Name | Allowed values |
| --- | --- |
| a | 5, 6, 7, 8, 9 |
| s | 2, 3, 4 |
| q | 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20 |
| b | 2, 3, 4, 5, 6, 7, 8, 9 |

Rules:

- `10*(a-s)>q+2*b`: for x = 10 and larger, the fourth side is shorter than the other three together, so the park can be real.

Worked out from them, in this order: `p = a+s`; `T = q+b`; `w1 = q-b`; `w2 = p+a`.

Allowed draws: 1005.

**6. Answers**

- **Length of the fourth side (feet)** Type: Expression box. Right answer: ${s}x + {T}$. Also accept: ${T} + {s}x$. Required form: Simplified: no parentheses and no like terms left. Terms may be in any order.

**7. Wrong answers and choices**

*Length of the fourth side (feet)*

- ${s}x + {w1}$: Subtracted only the first term and kept the sign of {b}.
- ${w2}x + {w1}$: Added the two lengths.
- $-{s}x - {T}$: Subtracted in the wrong order.

**8. Hint** (14 words). Start with the whole fence. Take away the part used by the three sides.

**9. Feedback after a miss** (14 words). Subtract every term of the second length. Check the sign of the last term.

**10. Worked solution**

Headline: Fourth side = whole fence minus the other three sides.

1. Subtract: $({p}x + {q}) - ({a}x - {b})$. (2 words)
2. Change both signs in the second group: ${p}x + {q} - {a}x + {b}$. (8 words)
3. Combine like terms: ${s}x + {T}$. (4 words)

Answer summary: ${s}x + {T}$ feet

**11. Full example**

Numbers: a = 7, s = 2, q = 15, b = 6. Worked out: p = 9, T = 21, w1 = 9, w2 = 16.

> A dog park has four sides. The fence around the whole park is $9x + 15$ feet long. Three of the sides together use $7x - 6$ feet of the fence.
>
> Write an expression for the length of the fourth side, in feet. Write your answer with no like terms left.

Answers:

- Length of the fourth side (feet): $2x + 21$. Listed wrong answers: $2x + 9$; $16x + 9$; $-2x - 21$.

Hint: Start with the whole fence. Take away the part used by the three sides.

Feedback: Subtract every term of the second length. Check the sign of the last term.

Solution: Fourth side = whole fence minus the other three sides.

1. Subtract: $(9x + 15) - (7x - 6)$.
2. Change both signs in the second group: $9x + 15 - 7x + 6$.
3. Combine like terms: $2x + 21$.

Answer summary: $2x + 21$ feet

## 19. A.10A(vi)

**1. Part and family.** A.10A(vi). Family: `mm_A_10A_v2_subtract-quadratics`

**2. Depth and difficulty.** DOK 2. Difficulty 3. Kind: box question.

**3. Question as the student reads it**

> Subtract ${d}x - {e}$ from ${a}x^2 + {b}x + {c}$.
>
> Write your answer with no like terms left.

**4. Table, points or graph.** None.

**5. Changing numbers**

| Name | Allowed values |
| --- | --- |
| a | 2, 3, 4, 5, 6 |
| b | 5, 6, 7, 8, 9 |
| c | 3, 4, 5, 6, 7, 8, 9 |
| d | 2, 3, 4, 5, 6, 7 |
| e | 1, 2, 3, 4, 5, 6, 7 |

Rules:

- `b-d>=2`: the new x-coefficient is at least 2.
- `c>e`: the sign mistake still gives a positive constant.

Worked out from them, in this order: `S = b-d`; `T = c+e`; `w1 = c-e`; `w2 = b+d`.

Allowed draws: 3400.

**6. Answers**

- **Difference** Type: Expression box. Right answer: ${a}x^2 + {S}x + {T}$. Also accept: ${T} + {S}x + {a}x^2$. Required form: Simplified: no parentheses and no like terms left. Terms may be in any order.

**7. Wrong answers and choices**

*Difference*

- ${a}x^2 + {S}x + {w1}$: Did not change the sign of the last term.
- $-{a}x^2 - {S}x - {T}$: Subtracted in the wrong order.
- ${a}x^2 + {w2}x + {w1}$: Added the two polynomials.

**8. Hint** (14 words). "Subtract this from that" means you start with "that." Write the quadratic expression first.

**9. Feedback after a miss** (13 words). Check which polynomial comes first. Then subtract every term of the other one.

**10. Worked solution**

Headline: Write the quadratic first, then subtract.

1. Set it up: $({a}x^2 + {b}x + {c}) - ({d}x - {e})$. (4 words)
2. Change both signs in the second group: ${a}x^2 + {b}x + {c} - {d}x + {e}$. (8 words)
3. Combine like terms: ${a}x^2 + {S}x + {T}$. (4 words)

Answer summary: ${a}x^2 + {S}x + {T}$

**11. Full example**

Numbers: a = 4, b = 8, c = 5, d = 3, e = 2. Worked out: S = 5, T = 7, w1 = 3, w2 = 11.

> Subtract $3x - 2$ from $4x^2 + 8x + 5$.
>
> Write your answer with no like terms left.

Answers:

- Difference: $4x^2 + 5x + 7$. Listed wrong answers: $4x^2 + 5x + 3$; $-4x^2 - 5x - 7$; $4x^2 + 11x + 3$.

Hint: "Subtract this from that" means you start with "that." Write the quadratic expression first.

Feedback: Check which polynomial comes first. Then subtract every term of the other one.

Solution: Write the quadratic first, then subtract.

1. Set it up: $(4x^2 + 8x + 5) - (3x - 2)$.
2. Change both signs in the second group: $4x^2 + 8x + 5 - 3x + 2$.
3. Combine like terms: $4x^2 + 5x + 7$.

Answer summary: $4x^2 + 5x + 7$

## 20. A.10B(ii)

**1. Part and family.** A.10B(ii). Family: `mm_A_10B_v2_linear-times-quadratic`

**2. Depth and difficulty.** DOK 2. Difficulty 4. Kind: box question.

**3. Question as the student reads it**

> Multiply. Write your answer with no parentheses and no like terms left.
>
> $({a}x^2 + {b})(x^2 + {c}x + {d})$

**4. Table, points or graph.** None.

**5. Changing numbers**

| Name | Allowed values |
| --- | --- |
| a | 2, 3, 4 |
| b | 2, 3, 4, 5, 6 |
| c | 2, 3, 4, 5, 6 |
| d | 2, 3, 4, 5, 6 |

Rules: none. Every draw works.

Worked out from them, in this order: `ac = a*c`; `ad = a*d`; `M = a*d+b`; `bc = b*c`; `bd = b*d`; `w = a*c+a*d+b`.

Allowed draws: 375.

**6. Answers**

- **Product** Type: Expression box. Right answer: ${a}x^4 + {ac}x^3 + {M}x^2 + {bc}x + {bd}$. Also accept: ${bd} + {bc}x + {M}x^2 + {ac}x^3 + {a}x^4$. Required form: Simplified: no parentheses and no like terms left. Terms may be in any order.

**7. Wrong answers and choices**

*Product*

- ${a}x^4 + {bd}$: Multiplied only the first terms and the last terms.
- ${a}x^4 + {ac}x^3 + {ad}x^2 + {b}$: Did not multiply {b} by the second polynomial.
- ${a}x^4 + {w}x^2 + {bc}x + {bd}$: Wrote x² times x as x² instead of x³.

**8. Hint** (16 words). Multiply ${a}x^2$ by each term in the second polynomial. Then do the same with the {b}.

**9. Feedback after a miss** (16 words). You need six small products before combining. Add the exponents when you multiply powers of $x$.

**10. Worked solution**

Headline: Multiply each term by each term.

1. Multiply by ${a}x^2$: ${a}x^4 + {ac}x^3 + {ad}x^2$. (4 words)
2. Multiply by {b}: ${b}x^2 + {bc}x + {bd}$. (4 words)
3. Combine the $x^2$ terms: ${ad}x^2 + {b}x^2 = {M}x^2$. (5 words)

Answer summary: ${a}x^4 + {ac}x^3 + {M}x^2 + {bc}x + {bd}$

**11. Full example**

Numbers: a = 3, b = 2, c = 5, d = 4. Worked out: ac = 15, ad = 12, M = 14, bc = 10, bd = 8, w = 29.

> Multiply. Write your answer with no parentheses and no like terms left.
>
> $(3x^2 + 2)(x^2 + 5x + 4)$

Answers:

- Product: $3x^4 + 15x^3 + 14x^2 + 10x + 8$. Listed wrong answers: $3x^4 + 8$; $3x^4 + 15x^3 + 12x^2 + 2$; $3x^4 + 29x^2 + 10x + 8$.

Hint: Multiply $3x^2$ by each term in the second polynomial. Then do the same with the 2.

Feedback: You need six small products before combining. Add the exponents when you multiply powers of $x$.

Solution: Multiply each term by each term.

1. Multiply by $3x^2$: $3x^4 + 15x^3 + 12x^2$.
2. Multiply by 2: $2x^2 + 10x + 8$.
3. Combine the $x^2$ terms: $12x^2 + 2x^2 = 14x^2$.

Answer summary: $3x^4 + 15x^3 + 14x^2 + 10x + 8$

## 21. A.10C(i)

**1. Part and family.** A.10C(i). Family: `mm_A_10C_v2_context-cost-per-unit`

**2. Depth and difficulty.** DOK 2. Difficulty 2. Kind: box question.

**3. Question as the student reads it**

> A choir buys ${a}x + {b}$ scarves. Each scarf costs the same amount. The total cost is ${A}x + {B}$ dollars.
>
> Divide the total cost by the number of scarves. What is the cost of one scarf, in dollars?

**4. Table, points or graph.** None.

**5. Changing numbers**

| Name | Allowed values |
| --- | --- |
| k | 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 |
| a | 2, 3, 4, 5 |
| b | 2, 3, 4, 5, 6, 7, 8, 9 |

Rules:

- `gcd(a,b)==1`: the number of scarves has no common factor to take out.

Worked out from them, in this order: `A = k*a`; `B = k*b`; `w1 = A-a`; `w2 = B-b`; `w3 = 2*k`.

Allowed draws: 200.

**6. Answers**

- **Cost of one scarf (dollars)** Type: Expression box. Right answer: ${k}$. Also accept: any equal number. Required form: A single number with no x. The dollar sign is optional.

**7. Wrong answers and choices**

*Cost of one scarf (dollars)*

- ${k}x$: Kept an x that should divide out.
- ${w1}x + {w2}$: Subtracted instead of dividing.
- ${w3}$: Divided each pair of terms and added the two results.

**8. Hint** (16 words). Start with the first term of each expression. Divide the cost term by the scarf term.

**9. Feedback after a miss** (14 words). Multiply your answer by the number of scarves. You must get the total cost.

**10. Worked solution**

Headline: Find what multiplies the number of scarves to give the cost.

1. ${a}x$ times {k} is ${A}x$. (5 words)
2. Multiply back: ${k}({a}x + {b}) = {A}x + {B}$. (3 words)
3. Both terms match and nothing is left over. The quotient is {k}. (12 words)

Answer summary: The quotient is {k}. One scarf costs \${k}.

**11. Full example**

Numbers: k = 8, a = 3, b = 5. Worked out: A = 24, B = 40, w1 = 21, w2 = 35, w3 = 16.

> A choir buys $3x + 5$ scarves. Each scarf costs the same amount. The total cost is $24x + 40$ dollars.
>
> Divide the total cost by the number of scarves. What is the cost of one scarf, in dollars?

Answers:

- Cost of one scarf (dollars): $8$. Listed wrong answers: $8x$; $21x + 35$; $16$.

Hint: Start with the first term of each expression. Divide the cost term by the scarf term.

Feedback: Multiply your answer by the number of scarves. You must get the total cost.

Solution: Find what multiplies the number of scarves to give the cost.

1. $3x$ times 8 is $24x$.
2. Multiply back: $8(3x + 5) = 24x + 40$.
3. Both terms match and nothing is left over. The quotient is 8.

Answer summary: The quotient is 8. One scarf costs \$8.

## 22. A.10C(iii)

**1. Part and family.** A.10C(iii). Family: `mm_A_10C_v2_cancel-known-factor`

**2. Depth and difficulty.** DOK 2. Difficulty 3. Kind: box question.

**3. Question as the student reads it**

> Use long division to divide:
>
> $({A}x^2 + {B}x + {N}) \div ({a}x^2 + {b}x + {c})$
>
> Find the quotient and the remainder. The remainder is what is left over after you subtract.

**4. Table, points or graph.** None.

**5. Changing numbers**

| Name | Allowed values |
| --- | --- |
| a | 2, 3, 4 |
| b | 2, 3, 4, 5, 6 |
| c | 3, 4, 5, 6, 7, 8 |
| k | 2, 3, 4, 5, 6 |
| r | 1, 2, 3, 4, 5, 6, 7 |

Rules:

- `r<c`: the remainder is less than c, so the leftover is easy to see.
- `a*(k-1)!=k`: a subtracting mistake does not give the right quotient.

Worked out from them, in this order: `A = k*a`; `B = k*b`; `kc = k*c`; `N = kc+r`; `w1 = A-a`; `w2 = N-c`; `nr = -r`.

Allowed draws: 1890.

**6. Answers**

- **Quotient** Type: Expression box. Right answer: ${k}$. Also accept: any equal number. Required form: A single number with no x.
- **Remainder** Type: Expression box. Right answer: ${r}$. Also accept: any equal number. Required form: A single number with no x.

**7. Wrong answers and choices**

*Quotient*

- ${k}x^2$: Divided the numbers but kept x².
- ${w1}$: Subtracted the first coefficients instead of dividing.
- ${A}$: Used the first coefficient and did not divide.

*Remainder*

- ${N}$: Did not subtract.
- ${w2}$: Subtracted the divisor only once.
- ${nr}$: Subtracted in the wrong order.

**8. Hint** (16 words). Use only the first term in each group. Divide the left term by the right term.

**9. Feedback after a miss** (14 words). Multiply your quotient by the whole divisor. Then subtract to see what is left.

**10. Worked solution**

Headline: Divide the first terms, multiply back, then subtract.

1. ${A}x^2 \div {a}x^2 = {k}$, so the quotient is {k}. (6 words)
2. Multiply back: ${k}({a}x^2 + {b}x + {c}) = {A}x^2 + {B}x + {kc}$. (3 words)
3. Subtract. The $x^2$ and $x$ terms cancel, and ${N} - {kc} = {r}$. (9 words)

Answer summary: The quotient is {k}. The remainder is {r}.

**11. Full example**

Numbers: a = 2, b = 5, c = 6, k = 4, r = 3. Worked out: A = 8, B = 20, kc = 24, N = 27, w1 = 6, w2 = 21, nr = -3.

> Use long division to divide:
>
> $(8x^2 + 20x + 27) \div (2x^2 + 5x + 6)$
>
> Find the quotient and the remainder. The remainder is what is left over after you subtract.

Answers:

- Quotient: $4$. Listed wrong answers: $4x^2$; $6$; $8$.
- Remainder: $3$. Listed wrong answers: $27$; $21$; $-3$.

Hint: Use only the first term in each group. Divide the left term by the right term.

Feedback: Multiply your quotient by the whole divisor. Then subtract to see what is left.

Solution: Divide the first terms, multiply back, then subtract.

1. $8x^2 \div 2x^2 = 4$, so the quotient is 4.
2. Multiply back: $4(2x^2 + 5x + 6) = 8x^2 + 20x + 24$.
3. Subtract. The $x^2$ and $x$ terms cancel, and $27 - 24 = 3$.

Answer summary: The quotient is 4. The remainder is 3.

## 23. A.10D(i)

**1. Part and family.** A.10D(i). Family: `mm_A_10D_v2_distribute-monomial`

**2. Depth and difficulty.** DOK 2. Difficulty 2. Kind: box question.

**3. Question as the student reads it**

> Use the distributive property to rewrite each expression in an equivalent form. (Equivalent means it has the same value for every $x$.)
>
> First expression: $-{k}({a}x - {b})$
>
> Second expression: ${G}x + {D}$
>
> Rewrite the first expression with no parentheses. Rewrite the second expression as a number times a group in parentheses.

**4. Table, points or graph.** None.

**5. Changing numbers**

| Name | Allowed values |
| --- | --- |
| k | 2, 3, 4, 5, 6 |
| a | 2, 3, 4 |
| b | 2, 3, 4, 5 |
| g | 3, 4, 5, 6 |
| c | 2, 3, 4 |
| d | 3, 4, 5, 6, 7 |

Rules:

- `gcd(c,d)==1`: g is the greatest common factor.

Worked out from them, in this order: `ka = k*a`; `kb = k*b`; `G = g*c`; `D = g*d`; `GD = G+D`.

Allowed draws: 2160.

**6. Answers**

- **First expression, with no parentheses** Type: Expression box. Right answer: $-{ka}x + {kb}$. Also accept: ${kb} - {ka}x$. Required form: No parentheses and no like terms left.
- **Second expression, with the greatest common factor in front of the parentheses** Type: Expression box. Right answer: ${g}({c}x + {d})$. Also accept: $({c}x + {d}){g}$; ${g}({d} + {c}x)$. Required form: Factored, with the greatest common factor {g} outside. An equal form with a smaller factor outside, or with no factor outside, does not count.

**7. Wrong answers and choices**

*First expression, with no parentheses*

- $-{ka}x - {kb}$: Did not change the sign of the second term.
- $-{ka}x - {b}$: Multiplied only the first term.
- ${ka}x - {kb}$: Dropped the negative sign on the {k}.

*Second expression, with the greatest common factor in front of the parentheses*

- ${g}({c}x + {D})$: Divided only the first term.
- ${g}({c}x - {d})$: Changed the sign inside.
- ${GD}x$: Combined two terms that are not like terms.

**8. Hint** (12 words). Multiply $-{k}$ by each term in the first parentheses. Watch the signs.

**9. Feedback after a miss** (14 words). Test $x = 1$ in both forms. To factor, divide both terms by the same number.

**10. Worked solution**

Headline: Multiply to remove parentheses. Divide to put them back.

1. Multiply both terms: $-{k}({a}x) = -{ka}x$ and $-{k}(-{b}) = {kb}$. (6 words)
2. With no parentheses, the first expression is $-{ka}x + {kb}$. (8 words)
3. The greatest common factor of {G} and {D} is {g}. (10 words)
4. Divide both terms by {g}: ${G}x + {D} = {g}({c}x + {d})$. (6 words)

Answer summary: First: $-{ka}x + {kb}$. Second: ${g}({c}x + {d})$

**11. Full example**

Numbers: k = 3, a = 2, b = 5, g = 6, c = 2, d = 3. Worked out: ka = 6, kb = 15, G = 12, D = 18, GD = 30.

> Use the distributive property to rewrite each expression in an equivalent form. (Equivalent means it has the same value for every $x$.)
>
> First expression: $-3(2x - 5)$
>
> Second expression: $12x + 18$
>
> Rewrite the first expression with no parentheses. Rewrite the second expression as a number times a group in parentheses.

Answers:

- First expression, with no parentheses: $-6x + 15$. Listed wrong answers: $-6x - 15$; $-6x - 5$; $6x - 15$.
- Second expression, with the greatest common factor in front of the parentheses: $6(2x + 3)$. Listed wrong answers: $6(2x + 18)$; $6(2x - 3)$; $30x$.

Hint: Multiply $-3$ by each term in the first parentheses. Watch the signs.

Feedback: Test $x = 1$ in both forms. To factor, divide both terms by the same number.

Solution: Multiply to remove parentheses. Divide to put them back.

1. Multiply both terms: $-3(2x) = -6x$ and $-3(-5) = 15$.
2. With no parentheses, the first expression is $-6x + 15$.
3. The greatest common factor of 12 and 18 is 6.
4. Divide both terms by 6: $12x + 18 = 6(2x + 3)$.

Answer summary: First: $-6x + 15$. Second: $6(2x + 3)$

## 24. A.10E(i)

**1. Part and family.** A.10E(i). Family: `mm_A_10E_v2_factor-perfect-square`

**2. Depth and difficulty.** DOK 2. Difficulty 3. Kind: box question.

**3. Question as the student reads it**

> Factor each trinomial completely. One of them is a perfect square. (That means it equals one binomial times itself.)
>
> First trinomial: ${P}x^2 - {M}x + {S}$
>
> Second trinomial: ${a}x^2 + {N}x + {T}$

**4. Table, points or graph.** None.

**5. Changing numbers**

| Name | Allowed values |
| --- | --- |
| p | 2, 3, 4, 5 |
| q | 1, 2, 3, 4, 5, 6, 7 |
| a | 2, 3, 5 |
| s | 1, 2, 3, 4, 5 |
| t | 1, 2, 3, 4, 5, 6 |

Rules:

- `gcd(p,q)==1`: the first trinomial has no common factor.
- `gcd(a,s)==1`: the second trinomial has no common factor.
- `s!=t`: the two constants are different, so a swap is a real mistake.
- `S<=49 and P<=25`: the squares are small.

Worked out from them, in this order: `P = p*p`; `M = 2*p*q`; `S = q*q`; `N = a*t+s`; `T = s*t`.

Allowed draws: 1045.

**6. Answers**

- **First trinomial, factored** Type: Expression box. Right answer: $({p}x - {q})^2$. Also accept: $({p}x - {q})({p}x - {q})$; $({q} - {p}x)^2$. Required form: Factored completely.
- **Second trinomial, factored** Type: Expression box. Right answer: $({a}x + {s})(x + {t})$. Also accept: $(x + {t})({a}x + {s})$. Required form: Factored completely.

**7. Wrong answers and choices**

*First trinomial, factored*

- $({p}x + {q})^2$: Missed the minus sign on the middle term.
- $({p}x - {q})({p}x + {q})$: Used the pattern for a difference of squares.
- $({P}x - {S})^2$: Did not take the square roots.

*Second trinomial, factored*

- $({a}x + {t})(x + {s})$: Put the constants in the wrong factors.
- $(x + {s})(x + {t})$: Left out the {a} in front of x².
- $({a}x - {s})(x - {t})$: Used minus signs, which makes the middle term negative.

**8. Hint** (16 words). Look at the first trinomial. Take the square root of its first term and last term.

**9. Feedback after a miss** (12 words). Multiply your factors back together. Check the middle term and its sign.

**10. Worked solution**

Headline: Check for a square pattern, then factor by trying pairs.

1. ${P}x^2 = ({p}x)^2$, ${S} = {q}^2$, and ${M}x = 2({p}x)({q})$. It is a perfect square. (9 words)
2. The middle term is negative, so the factored form is $({p}x - {q})^2$. (11 words)
3. Second trinomial: the first terms are ${a}x$ and $x$. The constants multiply to {T}. (14 words)
4. The $x$ terms must total ${N}x$: $({a}x)({t}) + {s}(x)$ works. (8 words)

Answer summary: First: $({p}x - {q})^2$. Second: $({a}x + {s})(x + {t})$

**11. Full example**

Numbers: p = 3, q = 4, a = 2, s = 5, t = 3. Worked out: P = 9, M = 24, S = 16, N = 11, T = 15.

> Factor each trinomial completely. One of them is a perfect square. (That means it equals one binomial times itself.)
>
> First trinomial: $9x^2 - 24x + 16$
>
> Second trinomial: $2x^2 + 11x + 15$

Answers:

- First trinomial, factored: $(3x - 4)^2$. Listed wrong answers: $(3x + 4)^2$; $(3x - 4)(3x + 4)$; $(9x - 16)^2$.
- Second trinomial, factored: $(2x + 5)(x + 3)$. Listed wrong answers: $(2x + 3)(x + 5)$; $(x + 5)(x + 3)$; $(2x - 5)(x - 3)$.

Hint: Look at the first trinomial. Take the square root of its first term and last term.

Feedback: Multiply your factors back together. Check the middle term and its sign.

Solution: Check for a square pattern, then factor by trying pairs.

1. $9x^2 = (3x)^2$, $16 = 4^2$, and $24x = 2(3x)(4)$. It is a perfect square.
2. The middle term is negative, so the factored form is $(3x - 4)^2$.
3. Second trinomial: the first terms are $2x$ and $x$. The constants multiply to 15.
4. The $x$ terms must total $11x$: $(2x)(3) + 5(x)$ works.

Answer summary: First: $(3x - 4)^2$. Second: $(2x + 5)(x + 3)$

## 25. A.10F(i)

**1. Part and family.** A.10F(i). Family: `mm_A_10F_v2_factor-coefficient-difference-squares`

**2. Depth and difficulty.** DOK 2. Difficulty 3. Kind: box question.

**3. Question as the student reads it**

> A binomial has two terms. Decide if each binomial in the choices can be written as a difference of two squares, $(mx)^2 - n^2$. Here, $m$ and $n$ must be whole numbers greater than 0.
>
> Choose the one binomial that can be written this way. Then find its $m$ and $n$.

**4. Table, points or graph.** None. The four binomials are the four choices.

**5. Changing numbers**

| Name | Allowed values |
| --- | --- |
| A | 3, 4, 5, 6, 7, 8, 9 |
| B | 3, 4, 5, 6, 7, 8, 9 |

Rules:

- `A!=B`: m and n are different numbers.

Worked out from them, in this order: `P = A*A`; `S = B*B`; `S1 = S+1`; `PP = P*P`; `SS = S*S`.

Allowed draws: 42.

**6. Answers**

- **Which binomial can be written as a difference of two squares?** Type: Choice, 4 options. Right answer: ${P}x^2 - {S}$
- **$m$ for that binomial** Type: Number box. Right answer: ${A}$. Also accept: any equal number. Required form: None.
- **$n$ for that binomial** Type: Number box. Right answer: ${B}$. Also accept: any equal number. Required form: None.

**7. Wrong answers and choices**

*Which binomial can be written as a difference of two squares?*

- (RIGHT) ${P}x^2 - {S}$
- ${P}x^2 + {S}$ Mistake: This is a sum. A difference uses subtraction.
- ${P}x^2 - {S1}$ Mistake: {S1} is not the square of a whole number.
- ${P}x - {S}$ Mistake: {P}x has x to the first power, so it is not the square of a term with x.

*$m$ for that binomial*

- ${P}$: Gave the coefficient and did not take its square root.
- $\frac{{P}}{2}$: Divided by 2 instead of taking the square root.
- ${PP}$: Squared again instead of taking the square root.

*$n$ for that binomial*

- ${S}$: Gave the constant and did not take its square root.
- $\frac{{S}}{2}$: Divided by 2 instead of taking the square root.
- ${SS}$: Squared again instead of taking the square root.

**8. Hint** (14 words). Check for a minus sign, a square first term, and a square last term.

**9. Feedback after a miss** (14 words). Square your $m$ and $n$. You must get back both numbers in the binomial.

**10. Worked solution**

Headline: Look for square minus square.

1. ${P}x^2 + {S}$ is a sum. In ${P}x - {S}$, the $x$ is not squared. (11 words)
2. {S1} is not the square of a whole number. (9 words)
3. ${P}x^2 = ({A}x)^2$ and ${S} = {B}^2$, with a minus sign between them. (9 words)

Answer summary: ${P}x^2 - {S} = ({A}x)^2 - {B}^2$, so $m = {A}$ and $n = {B}$.

**11. Full example**

Numbers: A = 4, B = 7. Worked out: P = 16, S = 49, S1 = 50, PP = 256, SS = 2401.

> A binomial has two terms. Decide if each binomial in the choices can be written as a difference of two squares, $(mx)^2 - n^2$. Here, $m$ and $n$ must be whole numbers greater than 0.
>
> Choose the one binomial that can be written this way. Then find its $m$ and $n$.

Answers:

- Which binomial can be written as a difference of two squares?: $16x^2 - 49$ Wrong choices: $16x^2 + 49$ / $16x^2 - 50$ / $16x - 49$
- $m$ for that binomial: $4$. Listed wrong answers: $16$; $\frac{16}{2}$; $256$.
- $n$ for that binomial: $7$. Listed wrong answers: $49$; $\frac{49}{2}$; $2401$.

Hint: Check for a minus sign, a square first term, and a square last term.

Feedback: Square your $m$ and $n$. You must get back both numbers in the binomial.

Solution: Look for square minus square.

1. $16x^2 + 49$ is a sum. In $16x - 49$, the $x$ is not squared.
2. 50 is not the square of a whole number.
3. $16x^2 = (4x)^2$ and $49 = 7^2$, with a minus sign between them.

Answer summary: $16x^2 - 49 = (4x)^2 - 7^2$, so $m = 4$ and $n = 7$.

## 26. A.12C(ii)

**1. Part and family.** A.12C(ii). Family: `mm_A_12C_v2_geometric-recursive-table`

**2. Depth and difficulty.** DOK 2. Difficulty 2. Kind: box question.

**3. Question as the student reads it**

> A geometric sequence is given by this function rule. Here, $n$ is the term number.
>
> $f(1) = {a}$
>
> $f(n) = {r} \cdot f(n - 1)$ for $n \ge 2$
>
> Find $f(2)$ and $f(4)$.

**4. Table, points or graph.** None. Do not show a table of terms.

**5. Changing numbers**

| Name | Allowed values |
| --- | --- |
| a | 2, 3, 4, 5, 6, 7 |
| r | -3, -2, 2, 3, 4 |

Rules:

- `a+r!=a*r`: adding and multiplying give different second terms.
- `a!=a+r and a+r!=0`: no listed mistake is 0.

Worked out from them, in this order: `t2 = a*r`; `t3 = a*r*r`; `t4 = a*r*r*r`; `t5 = t4*r`; `s2 = a+r`; `s4 = a+3*r`.

Allowed draws: 27.

**6. Answers**

- **$f(2)$** Type: Number box. Right answer: ${t2}$. Also accept: any equal number. Required form: None.
- **$f(4)$** Type: Number box. Right answer: ${t4}$. Also accept: any equal number. Required form: None.

**7. Wrong answers and choices**

*$f(2)$*

- ${s2}$: Added {r} instead of multiplying.
- ${a}$: Gave the first term.
- ${t3}$: Used the rule one time too many.

*$f(4)$*

- ${s4}$: Added {r} each time instead of multiplying.
- ${t3}$: Used the rule one time too few.
- ${t5}$: Used the rule one time too many.

**8. Hint** (13 words). $f(n - 1)$ means the term just before $f(n)$. Start with $f(1)$ to find $f(2)$.

**9. Feedback after a miss** (12 words). Find the terms in order. Count each term number as you go.

**10. Worked solution**

Headline: Multiply each term by ${r}$ to get the next term.

1. $f(2) = {r} \cdot f(1) = {r} \cdot {a} = {t2}$. (1 words)
2. $f(3) = {r} \cdot f(2) = {r} \cdot ({t2}) = {t3}$. (1 words)
3. $f(4) = {r} \cdot f(3) = {r} \cdot ({t3}) = {t4}$. (1 words)

Answer summary: $f(2) = {t2}$ and $f(4) = {t4}$

**11. Full example**

Numbers: a = 5, r = -2. Worked out: t2 = -10, t3 = 20, t4 = -40, t5 = 80, s2 = 3, s4 = -1.

> A geometric sequence is given by this function rule. Here, $n$ is the term number.
>
> $f(1) = 5$
>
> $f(n) = -2 \cdot f(n - 1)$ for $n \ge 2$
>
> Find $f(2)$ and $f(4)$.

Answers:

- $f(2)$: $-10$. Listed wrong answers: $3$; $5$; $20$.
- $f(4)$: $-40$. Listed wrong answers: $-1$; $20$; $80$.

Hint: $f(n - 1)$ means the term just before $f(n)$. Start with $f(1)$ to find $f(2)$.

Feedback: Find the terms in order. Count each term number as you go.

Solution: Multiply each term by $-2$ to get the next term.

1. $f(2) = -2 \cdot f(1) = -2 \cdot 5 = -10$.
2. $f(3) = -2 \cdot f(2) = -2 \cdot (-10) = 20$.
3. $f(4) = -2 \cdot f(3) = -2 \cdot (20) = -40$.

Answer summary: $f(2) = -10$ and $f(4) = -40$

