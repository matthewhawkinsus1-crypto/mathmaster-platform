# Content fixes, My Math Path (content review, group 1)

- **Under `functions/seeds/pathQuestionBank/`.** 141 question families: keys, accepted forms, tolerances, box labels, prompts and the numbers a question draws. Every hunk is box (d), a fix: a right answer was refused, a wrong one could pass, or a question drew a case its key did not fit. No grader, contract or tool code changes. The drafts and the second seed copy change the same way.
- **familyVersion** rises by one on each of the 141. It is a stamp on the served question. Mastery is scored by standard and family id, neither of which moves, so stored evidence counts as before; nothing stored is regraded.
- **When a student sees it.** Nothing changes until a Path release that holds these questions is published.
