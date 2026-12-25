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
