# A fix for group 1, group 1 on top of #926, and patch W

## 1. `A11Y-GROUP-1-FIX.patch`: #928 must not merge without it

sha256 `05fb6f86ae81800fa1fef551c3c918d6183a6829bfb1872a80ced402208bf024`, 12,651 bytes, on #928's head `14ba2d47c`; tree `9f0ea4428a5e6d3abdfc198ae4488e162250e16f`. **It changes what the owner approved, so it needs the owner's own yes.**

**The fault.** Group 1 keeps the navigation on the page while a screen opens. A teacher who chose a class in that moment stopped the screen from ever opening, and the page redrew without end:

- in the new view, by mouse or keyboard, from the top bar;
- in today's view, by keyboard, from the class bar (a mouse press there is already blocked while a screen opens).

In the new view TEAMS could also open on the class before, while the top bar named the new one.

**The cause.** The raised hand's effect in `src/App.jsx` was given a new empty tracker on every draw. React skips its empty update, except while a screen waits to open.

**What changes.** One shared empty tracker, and a class chosen while a screen opens is that screen's class (`TeacherWorkspace.jsx`).

| Gate | Result |
| --- | --- |
| F23-bar (today's view) and F23-class (new view, TEAMS), WCAG 2.4.3 | red on #928 as it stands, green with the fix; F23-class is also red with only the `App.jsx` half |
| Ledger, lint, `audit:theme-colors`, build | exit 0 |
| First load, as downloaded, against #928 as it stands | sign-in -7, a student's Home -4, **a teacher's Home +30** (as written: 0, +6, +104) |
| Full `npm run -s test:platform` | running |

## 2. Group 1 and its fix on top of #926

`JOIN-GROUP-1-AND-FIX-ON-926.patch`, sha256 `99c22af7b2c3a4037c5f30a360dea08706fc1b84fa49e2a6919a0a4a5bce9b72`, on `f22aa60c6`; tree `eb6c75ac1b97122d945d6dd85636ac1ce09b97fa`. It replaces the earlier join, `e0815b3d8f70`, which had the fault.

**It is for reading, not for merging: main will have moved.** Once #926 is on main, the finished merge is cut for that exact main. Files are never put in whole: they would undo other pull requests that change the same ones. `928-on-926/` has each file that both change, against both parents.

| Gate | Result |
| --- | --- |
| Ledger, lint, `audit:theme-colors`, build and budget | exit 0 |
| The five F23 cases | pass |
| #926's journeys that found the fault (productivity, routes, files; two sizes, light and dark) | 12 of 12 pass; all 12 failed on the earlier join |
| Every screen of both views, a class chosen while it opens (by hand, 30 screens, 22 of them caught opening) | none stuck, no endless redraw |
| The other teacher journeys, and the full suite | running |

## 3. `A11Y-W-ASSIGN-FROM-LIBRARY.patch`: "Assign to class" in the Library

sha256 `69645bc83f7d543e06f5f8f7311729a733b390e85033fd79d6842170ec0043ec`, 11,508 bytes, on the tree of 2; with it `6e1379b997e63a31f3a1a4e9c237b4d2c7f7ec70`. The code is the same as in its first cut. **It needs the owner's own yes.**

Commit message: "Library: Assign to class takes the keyboard to the lesson's dates and classes"

**What changes (WCAG 2.4.3), in both teacher views:** "Assign to class" goes to Assignments and opens the lesson's dates and classes. The keyboard was left on nothing. Now it is on that form, which is named by its lesson. When the form closes, the keyboard is on the lesson's own menu, or on the heading of the list the lesson folds into. The same is true of Cancel when the form was opened from a lesson's menu. With the keyboard, a ring is drawn round the form.

![Before and after](../../docs/handoffs/lanes/accessibility-fixes/pictures/w-assign-from-library.png)

Cases G6 and G6-new are red without it, in each view. It adds no code to the first load: its form was already in a lazy chunk. Its full suite follows the two above.

## 4. Groups 2 and 3

They go on in code. Their ledger rows do not go on by themselves, so they are cut again once #926 and #928 are on main.
