# A Warm-Up that opens 0 minutes before class stays at 0

Box **d**, a fix. No switch: it takes effect when it is deployed.

"Open before class (minutes)" in Assignment Review allows 0. A new lesson stored 0. But saving Review / Edit Setup, for any reason, stored 7: 0 was read as an empty box. Now 0 stays 0. An empty box, or one that is not a number, is still 7, and a negative is still 0.

**Only what a save writes changes.** No stored lesson is changed or repaired. A lesson already turned from 0 to 7 stays at 7 until its teacher changes it.

**Every other place that reads the stored number already keeps 0:** the review's own box, Duplicate, the student's timer (`src/assignmentLifecycle.js`), Close and Reopen in class, and the server's deadlines (both `functions/shared/sectionDeadline.mjs`). A new lesson stores a 0 as 0. Question repair does not touch it.

## The follow-up: two more places, and the words for 0

**It needs the owner's yes before it lands.** Box **d**, no switch.

| | Before | After |
|---|---|---|
| A new lesson saved with "Open before class (minutes)" empty | The Warm-Up opens as class starts (0) | It opens 7 minutes before, as when a lesson is edited |
| A lesson given to a class through Dates & Classes (a Library lesson, or one more class), when the lesson has its own number | The review opens at 7 | The review opens with the lesson's number |
| The student's screen, waiting for a Warm-Up set to 0 | "The Warm-Up opens 0 minutes before your class begins." | "The Warm-Up opens as class starts." |
| Assignment Review, with 0 in the box | "The Warm-Up opens 0 minutes before that class begins, only on its instructional date." | "The Warm-Up opens as class starts, only on its instructional date." |
| The teacher's class controls | "opens 9:00 AM (0 min before class)" | "opens 9:00 AM (as class starts)" |
| The notice when a teacher opens it too early | "It opens 0 minutes before Period 1 begins." | "It opens as Period 1 starts." |

No stored lesson is changed. The teacher sees the number in the review before the lesson is created.

Held by `tests/platform/warmupZeroLeadKept.test.mjs`, which runs the review's own Save.
