# The new teacher view's old pages take its names and buttons (rows N1 and N3, Q503)

`new-view-names-and-buttons.patch`, sha256 (first 16) `c74485d738fe95db`. On the firm base `62ee00308b54` it gives `a4806d9a4a15`; after Home 1 to 8, `a9f0f967b893`; after everything of this lane, `a44fbb03dccb`. It also applies after the polish lane's files 5 to 11.

New teacher view only. The owner sees these pictures before a merge (before and after, side by side):

| Page | What changes |
|---|---|
| [Gradebook](pictures/Gradebook.png) | Title "Gradebook"; no alarm clock; Details is a plain button ([phone, dark](pictures/Gradebook-phone-dark.png)) |
| [Mastery](pictures/Mastery.png) | Title "Mastery" |
| [Schedule](pictures/Schedule.png) | Title "Schedule" |
| [Contact](pictures/Contact.png) | The Failure notices button, which repeats a tab, is gone |
| [Points & passes](pictures/Pointspasses.png) | No gift or alarm clock; the purple buttons are this view's own ([phone, dark](pictures/Pointspasses-phone-dark.png)) |
| [Assignments](pictures/Assignments.png) | "Select all 4", the folded groups small beside it; no magnifying glass picture in the search box, which Library shares |

**Not done: Contact's title.** It still reads "Parent Contact Center". Its file is being changed for a privacy fix, and the lead asked for the repeated button only. It is one line once that fix is on main. The pictures on the Create and Assign buttons stay: they are not headings, and that file was not claimed.

**Audit eleven, 24 December: take, once the owner has seen the pictures.**

Checks: 36 classic screens (two sizes, light and dark) are the same pixel for pixel. The new `names` journey passes at both sizes, light and dark, with no accessibility finding, and goes red for each of the 12 faults tried. The whole new-view parity suite, failure notices titled once, the Late Pass steps and the main teacher journeys passed too. 1,354 related tests passed, 0 failed; ledger 0; lint 0; no test removed. First load: 0 bytes on sign-in, student and teacher Home. No full suite was run: the lead has not named one.
