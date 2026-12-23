# A fix for group 1, group 1 on top of #926, and patch W

## 1. `A11Y-GROUP-1-FIX.patch`: #928 must not merge without it

sha256 `53fee54df475632ef0b50d910a3f50a1afcc34778b227f27f9cac010ec717c41`, 13,947 bytes, on #928's head `14ba2d47c`; tree `04838c54180d447d0823dfeafb5b5c3f3799e297`. **It changes what the owner approved, so it needs the owner's own yes.**

**The fault.** Group 1 keeps the navigation on the page while a screen opens. A teacher who chose a class in that moment stopped the screen from ever opening, and the page redrew without end:

- in the new view, by mouse or keyboard, from the top bar;
- in today's view, by keyboard, from the class bar (a mouse press there is already blocked while a screen opens).

In the new view TEAMS could also open on the class before, while the top bar named the new one.

**The cause.** The raised hand's effect in `src/App.jsx` was given a new empty tracker on every draw. React skips its empty update, except while a screen waits to open.

**What changes.** One shared empty tracker, and a class chosen while a screen opens is that screen's class (`TeacherWorkspace.jsx`, `useScreenOpening.js`).

| Gate | Result |
| --- | --- |
| F23-bar (today's view) and F23-class (new view, TEAMS), WCAG 2.4.3 | red on #928 as it stands, green with the fix; F23-class is also red with only the `App.jsx` half |
| Ledger, lint, `audit:theme-colors`, build | exit 0 |
| First load, as downloaded, against #928 as it stands | sign-in +1, a student's Home +2, **a teacher's Home +22** (as written: 0, +6, +86) |
| Full `npm run -s test:platform` | running |

## 2. Group 1 and its fix on top of #926

`JOIN-GROUP-1-AND-FIX-ON-926.patch`, sha256 `ef9db9d0da71bd35282fb4cfae009bd0fa31040ecdf0c874b4c3d59e2334088c`, on `f22aa60c6`; tree `8c53baa6f33c531fe9b71f26eaf990a2c0650495`. It replaces the earlier join, `e0815b3d8f70`, which had the fault.

**It is for reading, not for merging: main will have moved.** Once #926 is on main, the finished merge is cut for that exact main. Files are never put in whole: they would undo other pull requests that change the same ones. `928-on-926/` has each file that both change, against both parents.

| Gate | Result |
| --- | --- |
| Ledger, lint, `audit:theme-colors`, build and budget | exit 0 |
| The five F23 cases | pass |
| #926's journeys that found the fault (productivity, routes, files; two sizes, light and dark) | 12 of 12 pass; all 12 failed on the earlier join |
| Every screen of both views, a class chosen while it opens (by hand, 30 screens, 22 of them caught opening) | none stuck, no endless redraw |
| A second screen, a class or a student from quick search, pressed while a screen opens (by hand, both views) | each lands where it should |
| The other teacher journeys, and the full suite | running |

## 3. `A11Y-W-ASSIGN-FROM-LIBRARY.patch`: "Assign to class" in the Library

sha256 `382710db1ae4a688e81c61d5f3c1e77bc3dd0aa215dfa5b55024f147611a7762`, 13,611 bytes, on the tree of 2; with it `6833e6d00cc7deb0eb71deab86b6506c74c772ff`. The code is the same as in its first cut. **It needs the owner's own yes.**

Commit message: "Library: Assign to class takes the keyboard to the lesson's dates and classes"

**What changes (WCAG 2.4.3), in both teacher views:** "Assign to class" goes to Assignments and opens the lesson's dates and classes. The keyboard was left on nothing. Now it is on that form, which is named by its lesson. When the form closes, the keyboard is on the lesson's own menu, or on the heading of the list the lesson folds into. The same is true of Cancel when the form was opened from a lesson's menu. With the keyboard, a ring is drawn round the form.

![Before and after](../../docs/handoffs/lanes/accessibility-fixes/pictures/w-assign-from-library.png)

When the form is opened from a lesson's menu on a phone, Cancel now also brings the page back to that lesson, about 570 px, with a mouse too (audit nine measured it).

Cases G6 and G6-new are red without it, in each view. G6-menu and G6-menu-new hold the way in from a lesson's own menu: each goes red if the form takes the keyboard from the menu, if Cancel does not give it back, or if a keyboard that is somewhere else is moved. It adds no code to the first load: its form was already in a lazy chunk. Its full suite follows the two above.

## 4. Groups 2 and 3

They go on in code. Their ledger rows do not go on by themselves, so they are cut again once #926 and #928 are on main.
