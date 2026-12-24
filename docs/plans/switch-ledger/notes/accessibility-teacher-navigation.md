# Accessibility E: The teacher's navigation

Box (a) for every hunk: a visible or spoken change, and it needs the owner's own yes.

While a screen loads for the first time the navigation stays and keeps the keyboard, instead of the whole page going blank, and long names in it wrap. Nothing graded, saved or sent changes.

A class chosen while a screen opens is that screen's class, in both views. Before this, it kept the screen from ever opening: the raised hand's effect in `src/App.jsx` was given a new empty tracker on every draw, and ran without end while the screen waited. In the new view Weekly Path and Pacing, which choose a class themselves, did not open from the Library. The tracker is now the same one for a teacher. For a student nothing changes, the clock on a question included.

- `src/app/teacher/TeacherWorkspace.jsx`
- `src/TeacherSidebar.jsx`
- `src/App.jsx`
- `src/app/teacher/useScreenOpening.js`
- `src/components/teacher/teacherWorkspace.css`

Held by `tests/browser/accessibilityFixes/cases/teacher-navigation.mjs`, each case red on the code before it.
