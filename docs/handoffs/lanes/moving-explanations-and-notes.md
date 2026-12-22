# Lane: moving explanations and Classwork notes

Branch `claude/lane-design-moving-explanations`. The patches, their state, and where each part sits in the new student view are in [`slice-patches/README.md`](../../../slice-patches/README.md).

## Polish notes

Raised only, not fixed here. All seen on 22 December in the made-up school with `NEW_STUDENT_VIEW` on. "Laptop" is 1366 x 768 and "phone" is 360 x 740.

| Screen, and how to reach it | What a person sees | Why it reads as unfinished | Who meets it |
| --- | --- | --- | --- |
| Student Home, laptop | The side rail and a row of coloured buttons both go to the same six places. "All work saved" is on screen twice, and so are the name and period | The old menu was left under the new one | Every student |
| Any lesson question, laptop, without the question frame | The page opens part-way down, with the due-date card cut in half by the top bar | It looks as if the page loaded in the wrong place | Every student |
| Any lesson question, phone, without the question frame | "Show progress" drops to a row of its own under the bar | The bar looks too full for its space | Every student on a phone |
| Your task box on a question, phone | "YOUR TASK" is on the left; the problem is centred, smaller than the work, and tight against "Language tools" | The most important line looks like the least important | Every student on a phone |
| Equation solving board (Classwork "Solve 4x + 7 = 23.") | The board shows "4x +7" and "3x  −5": a gap before the sign, none after it | Uneven maths spacing | Students solving equations |
| Tool row under a question | Notes, Hint and Read use emoji; Calculator, the rail and Full screen use drawn icons | Two styles in one row, and emoji look different on every device | Every student |
| Question picker in the lesson bar, laptop | It said "Classwork Q2 · Opens 11:35 AM" while that question was already open on screen | It contradicts the page. It may come from the made-up timetable | Students working before a set opening time |
| A question the site cannot draw | "This question could not be displayed", with Hint and "Submit, uses 1 of 3 tries" still under it | It offers tries on a question that is not there | Rare; seen with old sample data |
| Worked example of a graph | The grid has no numbers or letters on its axes | Point labels are the only way to read it. The question's own graph has them | Students in graphing lessons |
| Opening notes, with `CLASSWORK_NOTES` on | The bar says "Question 1 of 2" while no question is on screen | It names something else | Students whose teacher turns notes on |
| Assignments list in the preview, phone | Four tabs do not fit, so "Done" sits alone on a second row | The row looks broken | Every student on a phone |
| Assignment page in the preview, phone, before any work | "Grade so far" shows a long dash in large type, then "Not counted yet — nothing has been recorded for this assignment." | A large mark that means nothing; the sentence is enough | Every student opening new work |
| "Why this step?" in a worked example, phone | The heading breaks across the top edge of its own box | It looks like a drawing fault | Students on a phone in Classwork |
| Notes or a worked example open over a question, laptop and phone | The pop-up's letters are in a different typeface from the page behind it | It looks like part of another site | Every student who opens one |
| Any question in the newest question frame, laptop | "Due: Dec 17, 2026, 11:59" with "PM" alone on a second line | One word on its own line looks like a mistake | Every student with a due time |
| Any question in the newest question frame, laptop | Two full-screen buttons, one above the other: a picture in the top bar and "Full screen" in the strip | It is not clear whether they do the same thing | Every student on a laptop |
