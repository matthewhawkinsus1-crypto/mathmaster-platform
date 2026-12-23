# Polish top twenty, third set: Math Tools Lab (row 162)

`math-tools-opens-on-its-list.ON-TOP-OF-P18.patch`. **Waits for the owner's yes, and for P18.** Whether it is delivered is said in `docs/handoffs/lanes/polish-top-twenty.md`.

**What it goes on:** main `06dfdc16382a` with the `src/dev/MathToolsLab.jsx` part of `P18-math-tools` (teacher view lane) already in. It does not apply to main alone. P18 opens the page on its list in the new teacher view only; this does the same in today's view, and folds the program code under "Technical details".

**The accessibility certification:** it met the Transformations Lab only because that tool opened by itself. Its driver now chooses the tool, so no tool loses its check, and an existing test holds that it does. The scene also opens the fold, so the words folded away keep their check. `tests/browser/workViewOpenerCover.mjs` relied on the same thing and now chooses the tool too.

**The owner's other choice (form B), not built:** show this tab only to the platform administrator. Today every teacher sees it. That is in `src/TeacherSidebar.jsx` and `src/app/teacher/TeacherWorkspace.jsx`, the integrator's to clear.

**Not changed:** the page's second title and its tall blue banner, which the walk also names.

Picture: `pictures/`, before above, after below.
