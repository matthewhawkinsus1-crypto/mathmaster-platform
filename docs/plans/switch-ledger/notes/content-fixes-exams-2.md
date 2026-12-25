# the test-prep wording, explanation and tag fixes

- **Under `functions/seeds/pathQuestionBank/`.** Box (d), fixes from the content review: wording, explanations and tags in the SAT, ACT, TSIA2 and ASVAB banks. No grader and no `src/` code changes.
- **familyVersion** rises by one on each family. It is a stamp on the served question; mastery is scored by standard and family id, so stored evidence counts as before.
- **When a student sees it.** SAT, ACT and TSIA2: when the functions are deployed. ASVAB: then also "Refresh ASVAB release".
