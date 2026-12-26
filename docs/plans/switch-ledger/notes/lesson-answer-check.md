# Would MathMaster mark the keyed answer right? (lane: built-in AI design, slice A5, part 1)

**Why.** A lesson an AI wrote can hold a question whose own answer the marking refuses. A student who is right is then marked wrong. The design is `docs/plans/2026-12-22-built-in-ai-design.md`, section A3, steps 5 and 6.

**What it does.** `functions/shared/lessonAnswerCheck.mjs` reads each question of a lesson and says one of three things:

- "Checked": MathMaster solved the question itself, and the marking takes that answer.
- "Needs your look": it cannot say. A key that is only played back to the marking is always this one.
- "Could not be used": the marking refuses the key, or takes nonsense, or there is no key.

**What it can solve so far** (`functions/shared/lessonSecondWay.mjs`, which shares no solving code with the tools or their marking). Straight-line equations and inequalities in the step solver, with absolute values if there are any. Systems of two or three linear equations, and lines on the graph screen. An inequality to graph on a number line, read from the words of the question. It plays back answer boxes, tables, pairs, typed systems and formulas. It says every other kind is not read yet.

**"Checked" needs plain words too.** The sentence may ask for more than the mathematics does ("what is x + 10?", "triple the answer"). So a question is checked only when every part of its sentence is a whole phrase on a short list, and its mathematics is the question's own. Any other sentence needs a look. A story always does.

**What else the question carries.** Every answer written on the question is compared, wherever it is written, and both answers when a line gives two. Its context and directions must be plain too. A hint or a worked step that ends in another value needs a look. So does a label beside a line that is not that line's equation. A part of the question this check was never taught to read is named, not passed over.

**Dividing by the unknown is not read.** (x² − 49)/(x − 7) is a straight line with a hole at 7, and the check could not see the hole.

**A question that differs for each student.** Six versions are built and each is checked. The worst one speaks for all. "Checked" then says that six were tried and the others were not.

**Box b.** Nothing loads `lessonAnswerCheck.mjs` or `lessonSecondWay.mjs` yet, so no teacher or student sees a change. The result screen, behind `AI_DRAFT_CHECKS`, is a later patch.

**Box b, the engine under it.** `lessonKeyChecks.mjs` is reached only from the AI lesson import, which refuses while `aiLessonImport` is off, as it is for every district. Two changes: its solving is split out so that this check can use it, and it is stricter. It called an equation linear after trying 0, 1 and 2, and some curves pass through a line there. It now tries points far to both sides of zero as well.

**The proof.** `tests/platform/lessonAnswerCheck.test.mjs` and `lessonSecondWay.test.mjs`, and `lessonKeyChecks.test.mjs` unchanged. One guard has no test: "the marking takes a wrong answer", because no question found so far reaches it.

## Part 8: answer boxes that state their own problem

**Why.** Answer boxes are more than half of the questions in our lesson files. Until now every one needed a look. Many boxes say what they are about: "√63 =", "x² + 4x − 5 =", or "Simplified" under a sentence with one expression in it.

**What it does.** `functions/shared/lessonBoxes.mjs` reads that expression and the key, works both out at 120 sets of numbers, and compares them. Whole numbers and fractions are compared exactly. Some of the numbers are far larger than any in the expression and some far smaller, because √((x + 400)²) is x + 400 until x is below −400. No list of numbers is sure to find every such place, so a sum taken out of a square root is checked only between bars, |x + 400|, or raised to an even power. It shares no code with the marking. Text with two readings, such as 1/2x or √xy, is not read.

- **The sentence must be one it knows.** "0.75 =" may want 3/4 and "12 =" its prime factors, so a question is checked, or refused, only when every sentence in it is on a short list. The words before an expression in a label are on a list too: "Conjugate: 2 + √3 =" is not read. A placeholder, or an answer format in words ("as a power of 6"), goes to the teacher.
- A key that is not equal makes the question "could not be used", and the reason names the box. A key within one in a hundred goes to the teacher, because it may be rounded on purpose. So does a step in solving an equation, and any key when the letter is below zero.
- "Checked" needs every box worked out, equal and finished: no arithmetic left, roots and fractions in lowest terms, like terms together, factors that do not come apart again. The problem written again is never an answer. A key that is right only above zero needs the sentence to say so.
- The steps, the hints, the other choices and the listed mistakes are held against the mathematics too. If the marking takes the problem itself as the answer, the question goes to the teacher.

**What it found.** In our lesson files 117 more questions are checked: 309 of 1,826, up from 192. None is refused. Changing one number or sign in the keys of those questions gave 1,273 wrong keys, and none stayed "checked".

**Box c.** Nothing loads these files yet, so no teacher or student sees a change.

**The proof.** `tests/platform/lessonBoxes.test.mjs` and `lessonAnswerCheck.test.mjs`. 46 faults were put in one at a time and 45 turned a test red. The other is "the marking takes a wrong answer": no question found so far reaches it.

## Part 9: the polynomial workshop

**Why.** The workshop adds, subtracts, multiplies, divides and factors polynomials, and finds P(r). It has no answer key: it works from the numbers it holds, and the student reads a sentence. So the mistake to look for is a sentence and a tool that are about two different problems.

**What it does.** `functions/shared/lessonPolynomials.mjs` works the problem out with its own arithmetic, in exact fractions. It shares no code with the marking. Then:

- Every piece of mathematics in the sentence must be a part of the tool's problem, and every phrase must be on a short list. If the sentence asks for a value, a quotient or a factor that the tool has no box for, the teacher looks. So does a sentence that says what is not so, such as "this one has a remainder".
- An answer written beside the question is compared. A hint or a worked step that gives another quotient, remainder or value goes to the teacher. A worked example with a problem of its own is held against that one.
- The student's whole work is handed to the marking: every cell, line and row. Then the same work is handed over with one mistake in it.
- "Factor x² + x + 1" is refused, because no two whole numbers do it.

**What it found in the marking.** The tool's `division` view takes a list of numbers and skips a fraction in it. So 3/2 is marked wrong and 1.5 right. No question in our lesson files needs a fraction there. The check says so when a question does. The marking itself is not changed here.

**Two narrow gaps in part 8, found by an audit and closed here.** With five letters, two of them were always tried with the same sign, so √(a²f²) could pass as af. Five letters now go to the teacher. A power of 0.5 now counts as a square root, as 1/2 did.

**In our lesson files.** 44 of the 71 workshop questions are checked: 353 of 1,826 questions in all, up from 309. None is refused. One number or sign was changed at a time in the words, the tool or the written answer of those 44. That gave 1,351 wrong questions, and none stayed "checked".

**Box c.** Nothing loads these files yet, so no teacher or student sees a change.

**The proof.** `tests/platform/lessonPolynomials.test.mjs`, which also makes up 640 problems, and `lessonBoxes.test.mjs`. 47 faults were put in one at a time, and each turned a test red.

## Part 10: hints that say a wrong answer in plain words

**Why.** An audit wrote "The answer is x + 4" beside a question whose answer is x + 5, and the check passed it. Parts 1 to 9 read "= " in a hint and few other wordings.

**What it does.**

- `saidToBe` in `lessonBoxes.mjs` reads many more: "the quotient will be", "the remainder equals", "comes out to", "the two numbers you need are". The polynomial workshop and the answer boxes that state their own problem use it. A wrong one goes to the teacher.
- No list finds every wording. So a checked question with hints, worked steps or feedback now also carries `stillToRead`: "MathMaster checked the answer. It did not check the words of the hints, worked steps and feedback. Please read them." The result screen must show it.
- The sentence must show the workshop's problem written out. "Factor (x + 3)(x + 4)" was checked, and it is no problem at all.
- A unit title such as "Opposites" sends a workshop question to the teacher. So does "Add." after a subtraction, unless the sentence first says to write the opposites.

**In our lesson files.** 351 of 1,826 questions are checked. Two that part 9 checked now need a look, because of a word in their title. None is refused.

**Box c.** Nothing loads these files yet, so no teacher or student sees a change.

**The proof.** The same three test files. 23 more faults were put in one at a time, and each turned a test red.

## EXACT-ENDS (25 December): an end such as 11/3 is written exactly

**The fault.** The check solved the inequality rightly and then wrote its end to four places: [3.6667, ∞) for x ≥ 11/3. The marking rightly refuses that. So a good question was reported as "the marking did not take the answer". Of 2,000 made-up one-sided inequalities, 674 were refused. An absolute value equation had a like fault: its answer −23/5 was held as -4.6000000000000005, and the screen says -4.6.

**What it does.** The interval and the inequality are written with `typedNumber`, as the rest of the file does. A candidate is named by the value of the student's own last line, as the screen names it. Students were always marked rightly, and no bad question got through.

**The other files.** `lessonHalfPlanes`, `lessonPolynomials`, `lessonSecondWay`, `lessonBoxes` and `lessonRadicals` do not round this way. Made-up questions through them, and through the systems, gave no wrong refusal.

**Box c.** Nothing loads these files yet.

**The proof.** A test over 563 made-up questions, and one that a key of 3.6667 is still refused. The low end, the high end and the candidate were each put back as they were, one at a time, and each turned a test red. The inequality in words did not: the marking takes a rounded one there.
