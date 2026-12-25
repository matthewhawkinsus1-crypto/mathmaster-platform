# Accessibility W: "Assign to class" in the Library

Box (a) for every hunk: a visible or spoken change, and it needs the owner's own yes.

"Assign to class" goes to Assignments and opens the lesson's dates and classes there. The keyboard now goes to that form, which is named by its lesson, and the page scrolls to it if it is out of view. When the form closes, the keyboard is on the lesson's own menu, or on the heading of the list the lesson folds into. Both teacher views. Nothing saved, sent or graded changes.

- `src/app/teacher/assignmentsTabView.jsx`
- `src/app/teacher/datesFormFocus.js`

Held by `tests/browser/accessibilityFixes/cases/assign-from-library.mjs`, red on the code before it in both views.

With a class selected, a Library lesson leaves the list as the form closes (#922), and its group with it: the keyboard then goes to the list's heading. Held by case G6-class.
