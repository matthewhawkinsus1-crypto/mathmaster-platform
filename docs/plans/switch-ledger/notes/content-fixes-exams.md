# Content fixes, test prep (content review, group 2)

- **Under `functions/seeds/pathQuestionBank/`.** 71 ASVAB, 13 Digital SAT and 2 ACT question families: prompts, options, worked solutions and the numbers a question draws. Every hunk is box (d), a fix: the question had two right options, a key that was not the only right answer, or could be read two ways. No grader, contract or tool code changes. The author scripts, drafts and second seed copy change the same way.
- **familyVersion** rises by one on each of the 86. Mastery is scored by standard and family id, neither of which moves, so stored evidence counts as before; nothing stored is regraded.
- **When a student sees it.** Exam simulations read these files as soon as the functions are deployed. ASVAB practice changes after the "Refresh ASVAB release" step.
