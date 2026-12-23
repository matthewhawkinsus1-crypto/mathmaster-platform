# WRITE-IT-AS-A-ROOT

Pre-Flight warns a teacher whose step solver question has a power written as a fraction. Asked for by the integrator.

| | |
| --- | --- |
| Base | main `c9734b4b6bbe`, alone. It also applies on ODD-ROOT-POWERS, on CORRECTIONS-ON-HOLD and on the fourteen AI patches |
| Tree after it | `70737323d3ed` |
| sha256 | `4417748bb7590e27b849b40f4ff5c748e98a57baea7ebbd6d61c69172c7808f0` |
| Switch ledger | box (a): **the sentence needs the owner's yes** |
| Deploy | The site only. No function changes |

**Why.** The step solver has no tool that undoes a power like 1/3, so a student given x^(1/3) = -2 gets stuck. Written as a root, the
same question opens with "Raise both sides to a power", and a student can finish it.

**What a teacher reads,** after "Question 3 (stepAlgebra)":

> has a power written as a fraction in its equation, "x^{\frac{1}{3}} = -2". The step solver has no tool that undoes such a power, so
> a student can get stuck. Write it as a root instead: "\sqrt[3]{x} = -2". Then import the lesson again, or add
> "relationWorkspace": true.

**Some equations are stuck as a root too,** such as x^(2/3) = 25. The step solver undoes one square, cube, 4th or 5th root of a simple
expression. For the others the end is different:

> Writing it as a root would not help with this one. Ask it another way, such as with an answer box.

**To know before merging**

- It is a warning, like the one for 2x + 3 = 2x + 5. It never refuses a lesson. As with that one, a draft that holds it
  shows "Needs Review", and its class does not see it until the teacher finishes the review. A lesson already given is not touched.
- No lesson, sample, seed or demo in this repository has such an equation: 570 step solver questions read, none named.
- Not covered: a formula with several letters, an inequality, an absolute value, and a question made by a generator.
- Where the same power stands on both sides and cancels, the student is not stuck, but the warning still shows.

**Checks**

- 5 tests of its own. For each root it suggests, a test asks the server's own rule that the "Raise both sides" tool is offered.
- On the student's screen, in a browser on this machine: x^{1/2} = 5, x^{1/3} = -2 and 2(x - 1)^{1/3} + 1 = 7 have no such tool; the
  same three written as roots have it.
- 19 of 19 planted faults red. Ledger 0, lint 0, build 0. First load: at most 25 bytes different, no code added.
- I did not look at the warning itself in a browser. It uses the list that is there today. The 224 test files that read Pre-Flight: 2,535 tests, 0 fail
  (before three more cases were added to its own test). Full run: clean on 23 December, with all these patches together (the fourteen, SECURE-TEST-ON-HOLD, CORRECTIONS-ON-HOLD, ODD-ROOT-POWERS, WRITE-IT-AS-A-ROOT and TEST-QUESTIONS-APART), tree `ae21f48092f3`: 22,350 tests, 22,348 pass, 0 fail, 2 skipped (the Classroom emulator).
