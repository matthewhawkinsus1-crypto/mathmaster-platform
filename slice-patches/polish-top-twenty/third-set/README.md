# Polish top twenty, third set: Math Tools Lab (row 162)

`math-tools-opens-on-its-list.patch`, sha256 `adde2fbbddea841a91a1bd60530372569087e8eb76555f2de230b96ab11ec43f`, base main `498674247c56`, tree after `359329141b8d3e8202330fbc3528b6676696998b`. Its state is in `docs/handoffs/lanes/polish-top-twenty.md`.

**What it goes on:** main alone, since #926 brought the teacher view lane's P18. (The cut before this one, `b3b610b65dee`, had P18 under it and no longer applies.) On main the page opens on its list in the new teacher view only; this does the same in today's view, and folds the program code under "Technical details".

**The accessibility certification:** it met the Transformations Lab only because that tool opened by itself. Its driver now chooses the tool, so no tool loses its check, and an existing test holds that it does. The scene also opens the fold, so the words folded away keep their check. `tests/browser/workViewOpenerCover.mjs` relied on the same thing and now chooses the tool too.

**The owner's other choice (form B), not built:** show this tab only to the platform administrator. Today every teacher sees it. That is in `src/TeacherSidebar.jsx` and `src/app/teacher/TeacherWorkspace.jsx`, the integrator's to clear.

**Not changed:** the page's second title and its tall blue banner, which the walk also names.

Picture: `pictures/`, before above, after below.
