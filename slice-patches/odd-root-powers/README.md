# ODD-ROOT-POWERS

A fault on main in the step solver, found by audit ten. For x^(1/3) = -2 it marked the right answer, -8, wrong, and "No solution" right.

| | |
| --- | --- |
| Base | main `c9734b4b6bbe`, alone |
| Tree after it | `3ecf2e515adf` |
| sha256 | `e774ac45d8c03ee0662093e2550d6dbc60da75674a238b31f615d3164f9e2ab0` |
| Switch | none: a fix, box (d) |
| Deploy | Functions and the site |

**The cause.** The marking read a negative number to the power 1/3 as not real, so -8 was no solution. The rule that reads it as
a real cube root was already on main, but it was used only for the answer "All real numbers". `parseRadicalEquation` answering
"power" is not the cause; it only means the marking takes its general path.

**The fix.** Every power p/q with q odd is read as a real root, in both workspaces and in the browser's own check of a candidate.
The browser and the server load the same file. An even root of a negative number is still not real.

**Before and after**

| Question | Answer | Before | After |
| --- | --- | --- | --- |
| x^(1/3) = -2, several equations at once | -8 | wrong | right |
| the same | No solution | **right** | wrong |
| x^(1/3) = -2, on the balance | -8 | wrong | right |
| x^(2/3) = 25, several equations at once | 125 alone | **right** | wrong |
| the same | 125 or -125 | wrong | right |
| x^3 = -8, several equations at once | (-8)^(1/3) | wrong | right |
| x^(1/2) = -3 | No solution | right | right |
| x^(3/2) = y, solved for x, on the balance | y^(2/3) | right | right |

**Every equation in the repository's files**

| | Equations | Verdicts compared | Changed |
| --- | --- | --- | --- |
| Equation fields of stored questions | 860 | 39,104 | 0 |
| Equations in any text with a fraction or decimal power | 442 | 17,919 | 128, on 67 lines of the table |

Each equation was tried with up to 27 final answers. On the balance no answer went from right to wrong. The other changes from right to
wrong are "No solution" where there is one, and one answer alone where there are two.

192 stored questions have such an equation and a key that is a set of answers. The old marking agreed with 96 keys, the new one with
all 192. It never takes one of two answers alone. None of these is a step solver question, so **no stored question is marked
differently**.

**Not fixed, for the integrator to decide**

- **A student cannot finish such a question on the screen.** Neither workspace has a tool that undoes a power written as a fraction,
  and "No solution" is refused there. So the wrong mark could be given only by the server. If a teacher writes one, the student is
  stuck. Two ways to close it: let the root tools take the power form, or have the check before publishing say "write it as a root".
  I would do the second first. **Built since:** `write-it-as-a-root/`.
- On the balance, x^(2/3) = 25 takes 125 alone or -125 alone, because that screen holds one value.

**Checks.** 8 tests of its own, 16 of 16 planted faults red, 991 related tests pass. Ledger 0, lint 0. First load: a student's Home is
15 bytes smaller, the sign-in page 2 bytes smaller. Full run on tree `3ecf2e515adf`: 22,225 tests,
22,223 pass, 0 fail, 2 skipped (the Classroom emulator). Audit ten: take, once that run was clean.

**On the student's own screen,** in a real browser on this machine only. The last line was put in as saved work, as after a reload,
and Submit was pressed. No tool can write that line yet (above).

| Equation | Last line | Before | After |
| --- | --- | --- | --- |
| x^{1/3} = -2 | x = -8 | Not quite | Correct |
| x^{1/3} = -2 | no solution | Correct | Not quite |
| x^{1/3} = -2 | x = 8 | Not quite | Not quite |
| x^{1/2} = -2 | no solution | Correct | Correct |
| x^{1/2} = -2 | x = 4 | Not quite | Not quite |
| x^{2/3} = 25 | x = 125 | Correct | Not quite |
| x^{2/3} = 25 | x = 125 or x = -125 | Not quite | Correct |

The button "No solution" is still refused on x^{1/3} = -2, before and after. That is right.
