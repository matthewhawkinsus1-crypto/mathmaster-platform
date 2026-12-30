# Track 10's walk: the tree and the scripts

1. **The tree.** `git worktree add --detach <T> 225bf1b91d64`, then `bash make-tree.sh <T> <scratch>`. It ends with `END TREE 223c3cfe13e9…`. Never to be landed. Then `npm ci` in `<T>` and in `<T>/functions`.
2. **The rig**, at this branch's own `docs/handoffs/lanes/safari-firefox-walk/rig` (`946e22f43098` or later; an older one refuses this tree with `SCHOOL=1`): `RIG_TREE=<T> RIG_WORK=<scratch>/work SCHOOL=1 DRIVERS=1 bash start.sh`, which must end in "proved".
3. **The new views' server:** `cd <T> && bash <rig>/in.sh npx vite --config tests/browser/teacherWorkflow/newStudentView.vite.config.mjs --host 127.0.0.1 --port 5292 --strictPort`, left running.
4. **The walk:** `ENGINE=firefox WHO=teacherNew SIZE=390x844 OUT=<scratch> RIG_TREE=<T> RIG_WORK=<scratch>/work bash <rig>/in.sh node tour.mjs`. Pictures in `<OUT>/tour/<WHO>-<width>`; `sheets.py` puts them side by side.

| WHO | Covers |
|---|---|
| `teacherNew`, `teacherOld` | every place in the menu and every tab in it, made-up school, All classes |
| `studentNew`, `studentOld` | Home, Assignments and its tabs, Grades, My Math Path, Rewards, Tests. The two last steps of `studentOld` stop: it has no such button; not a fault |
| `adminTabs` with `EXTRA='&demo=1&fullClass=1&as=administrator'` | every tab of Administration in the demo district; with `EXTRA='&rootAdmin=1'`, in the small school |

**It does not cover:** a question being answered, a dialog, a form, Live Challenge, a secure Test, and what is behind a switch that is off (Grab the Graph, moving notes, Plane Space's student work, the guided demo, the district set-up screens). Each of those has a driver of its own in `tests/browser/` of the tree; the rig's `drivers.mjs` runs them in the engine named by `ENGINE`.
