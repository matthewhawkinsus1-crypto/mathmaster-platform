# The new teacher view's old pages take its names and buttons (polish walk rows N1 and N3)

Box **a**: the owner said yes on 24 December 2026 (Q503), with pictures before a merge. Only the new teacher view changes.

- The Gradebook, Mastery and Schedule are titled as their tabs. Contact's title waits: its file is being changed for a privacy fix.
- Contact's second row of buttons no longer repeats the Failure notices tab. Contacts and Message a family stay.
- No picture character on the headings and lines of Points & passes, the Gradebook and Assignments, or in the search box, which Library shares.
- Points & passes' purple buttons and the Gradebook's blue Details are the view's own buttons.
- "Select all 7", with "(including folded groups)" small beside it.

The Gradebook and Schedule titles are drawn by the new view (`newViewScreens.jsx`), so nothing is added to a first load.

The classic view keeps every word, picture and button: 36 of its screens, two sizes, light and dark, are the same pixel for pixel. The old words stay in the page for it, under `.mm-classic-only`, which the new view hides.

Held by the `names` journey in `tests/browser/teacherWorkflow/newTeacherViewParityJourneys.mjs`.
