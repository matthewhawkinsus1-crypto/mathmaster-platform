# Would MathMaster mark the keyed answer right? (lane: built-in AI design, slice A5, part 1)

**Why.** A lesson an AI wrote can hold a question whose own answer the marking refuses. A student who is right is then marked wrong. The design is `docs/plans/2026-12-22-built-in-ai-design.md`, section A3, steps 5 and 6.

**What it does.** `functions/shared/lessonAnswerCheck.mjs` reads each question of a lesson and says one of three things:

- "Checked": MathMaster solved the question itself, and the marking takes that answer.
- "Needs your look": it cannot say. A key that is only played back to the marking is always this one.
- "Could not be used": the marking refuses the key, or takes nonsense, or there is no key.

**What it can solve so far.** One linear equation in the step solver, and two linear equations on the algebra and graph screens. It plays back answer boxes, tables, pairs, typed systems and formulas. It says every other kind is not read yet.

**Box b.** Nothing loads `lessonAnswerCheck.mjs` yet, so no teacher or student sees a change. The result screen, behind `AI_DRAFT_CHECKS`, is a later patch.

**Box b, the engine under it.** `lessonKeyChecks.mjs` is reached only from the AI lesson import, which refuses while `aiLessonImport` is off, as it is for every district. Two changes: its solving is split out so that this check can use it, and it is stricter. It called an equation linear after trying 0, 1 and 2, and some curves pass through a line there. It now tries points far to both sides of zero as well.

**The proof.** `tests/platform/lessonAnswerCheck.test.mjs`, and `lessonKeyChecks.test.mjs` unchanged. One guard has no test: "the marking takes a wrong answer", because no question found so far reaches it.
