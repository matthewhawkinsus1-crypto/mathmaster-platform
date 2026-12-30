# An inequality still as the question prints it is no answer

`BLANK-SUBMIT-SPENDS-NO-TRY` closes Submit until something is entered. The Systems Workspace's inequality builder was
missed: where a question asks for a rewrite first, its work opens holding the inequality the question prints
(`2 x - y < 4`), so the rule read that as an answer. Pressing Submit with nothing entered was marked wrong and spent a
try. 19 questions in six lesson files (Module 3 lessons 4 and 5, the Thanksgiving packet, and their honors copies),
some of them on a DOL.

`functions/shared/serverGrading/blankRules.mjs`: a rewrite row that still holds the printed inequality is no answer.
Anything else is: one committed step, the other sign, a boundary drawn before the rewrite. Only an inequality authored
as text is compared; one authored as numbers keeps being read as before.

Box (a): it carries out the same owner's decision as the rest of `blankRules.mjs`.
