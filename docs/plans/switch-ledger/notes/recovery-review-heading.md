# In a Recovery, the review of a question's parts names the button that is there

**The owner's yes to O79,** the words "Review all parts, then save your answer": 25 December 2026, 16:00 UTC, group 4, in the lanes lead's chat.

The integrator's word for the two files is in `docs/handoffs/priority-list.md`: the heading at `src/MultiAnswerGrader.jsx` line 404 and the one value in `src/QuestionEngine.jsx`, no marking line (24 December 2026). Line 214 only names that value where the component receives it. It was asked for separately, and the work order of 25 December says every claim on the lanes lead's page is OK.

- In a Recovery that is turned in as a whole, each question's button says "Save answer". Above it stood "Review all parts, then submit". The one button that says Submit turns the whole Recovery in, without the answer on the screen. Reproduced on `main` `8397800f1`: three right answers, two saved, scored 70%.
- **Box (a).** The heading there reads "Review all parts, then save your answer", and a screen reader is told the same. A lesson, an exit ticket, a quiz, a Test and practice say what they said.
- No line that marks an answer changes. The question component takes one new value, `savesFirst`, and the engine gives it: the page named its own button, and it is not a secure Test. Today only the Recovery does both.
- Test: `tests/platform/recoveryReviewHeading.test.mjs`.
