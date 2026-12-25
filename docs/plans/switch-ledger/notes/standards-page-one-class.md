# The standards page (TEKS & Mastery): the class that was chosen, shown whole

Polish walk rows 663 and 664. Box **a**, a visible change with no switch, for every teacher who opens the page, in both views. The merge needs the owner's yes.

**What was wrong:** with one class chosen, Item Analysis listed every class's lessons, half of them at 0%. And on a laptop the Student Matrix cut its second standard in half, with nothing to say the table slides.

**What changes**

- Item Analysis, the question count above it, "Export Items" and the item part of "Full JSON" keep a lesson when it is given to the class shown, or when one of its students has answered it. With no class chosen, every lesson is listed as before. The page is told which class the class bar has chosen (it was told only the name).
- The matrix's columns are narrower, and so is the panel beside it (280 pixels, was up to 370). When the matrix is still wider than its box, a line above it says "Slide the table sideways to see every standard."

**What does not:** no score, estimate or stored thing. The matrix, its two exports and the student's panel read what they read before.

Held by `tests/platform/teksItemsForClass.test.mjs` and `tests/browser/teacherWorkflow/standardsPageJourneys.mjs`.
