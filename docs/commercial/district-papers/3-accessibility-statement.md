# MathMaster and accessibility

> **DRAFT for the owner, 29 December 2026. Not published and not signed.** No accessibility specialist has read it.

**In short:** we design and test against the Web Content Accessibility Guidelines (WCAG) 2.1, Level AA. **We do not claim that MathMaster meets every point.** No one has yet used it with a screen reader for us.

## What we test

- An automated rule checker runs on student and teacher screens at laptop and phone sizes. Its list of accepted failures is empty.
- 65 further checks run in a browser: the keyboard's place, contrast, large text, 200% zoom and what is announced. **All 65 passed on 29 December 2026** on the version this page describes.
- All of this is one browser, Chromium, with made-up classes and students. Automated checks find only part of what a person would find.

## What works in those tests

- Sign-in, lessons, My Math Path and the secure test can be worked from the keyboard.
- Mathematics is given to a screen reader as words, such as "3x plus 12".
- The result of an answer is announced, and errors are tied to their box.
- A teacher can set supports for a student. They include read-aloud, larger text, high contrast, a decluttered screen, extra time and hidden countdowns.

## What we know is not right yet

- **High contrast** leaves some small grey words, and the Home page, as they were.
- **Larger text** does not enlarge the labels drawn inside a graph.
- At 200% zoom on a small laptop, the bars leave little room for the question.
- After assigning a lesson and saving, pressing Escape in the review can lose the keyboard's place.
- Some teacher tables are wider than the screen and must be moved sideways.

## What nobody has tested

- Any screen reader, screen magnifier, voice control or switch.
- Use by a student or teacher with a disability.
- A real Chromebook, an iPad, Safari or Firefox.
- The program in Spanish, and every question type on every screen.

**Planned:** a review by a person using a screen reader. **[OWNER: who and when, decision 5]**

**If something gets in your way,** tell us what you were doing and what device you used: **[OWNER: contact, decision 1]**. Ask your teacher too: a teacher can give a student the work in another form while we fix it. **[OWNER: how soon we answer]**

*Whether MathMaster meets a district's legal duties is for the district and its lawyer. A longer draft report, point by point, is available on request once it has been reviewed.*
