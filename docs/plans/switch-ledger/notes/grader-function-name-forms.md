# GRADER-FUNCTION-NAME-FORMS: the boxes

Every hunk this patch adds under `functions/` and `src/` is box **(d), a fix**, with no switch. The answer box writes `\sin x` and `\frac{\ln3}{\ln2}`; the keys `sin(x)` and `ln(3)/ln(2)` refused them, so a right answer was marked wrong.

It is one more comparison, reached only after every other one has refused, so it can turn a refusal into a right and never the reverse. It compares names, bases and arguments as they are written and never hands `sin` to the polynomial reader. An option picked from a list is not read this way.
