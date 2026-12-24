# A fix for group 1, group 1 on top of #926, and patch W

## 0. The finished merge of #928, for main `60a4f37aa`

`FINISHED-MERGE-928-ON-MAIN-60a4f37aa.patch`, sha256 `855e701f4c4ae83722448da6071d0da23c0e1d998fa4e6e17588b6948e4b2a39`. Put it on main `60a4f37aa6169f4d318b66ae6d9a402c39324525`: tree `25922faa61f269ce4fa8338e7e4c51c5e59ea2b3`. **Good for that main only.** It is the same file, byte for byte, as the one audit nine took on main `498674247` (tree `c2a032c0dfef`); #966 and #965, merged since, share no file with it. (On `53bbd182c`, between them, the tree was `6f27f0a6d610`.)

It holds group 1, its fix (1), and the two test changes (2a, 2a-2). It does not hold 2b, which waits for the owner. The owner said yes to the fix's 14 and 114 bytes (Q390).

To make the merge commit on #928's branch: parents `14ba2d47c` and `60a4f37aa`, with that tree. With the graphing calculator's patch on that main too, in either order, the tree is `2400a86c91def67dc37ebe09b51cdb27caf7dd85`.

**Against the join that audits read (2):** the product code adds and removes the same lines, but for `preflightSteps.js`, joined as the table below says. The title line has its fourth argument; without it F15b failed here. Every ledger row of main is kept as it was.

| Check | On `498674247` | On `60a4f37aa` |
| --- | --- | --- |
| Ledger, lint, build and first load | exit 0 | exit 0 |
| `accessibilityFixes.mjs` | 24 of 24 | 24 of 24 |
| Held Recovery, setup guard, plain district walk, new teacher view parity, inner-screen Back | all pass | not run |
| The commands of CI's "Tool tests, audits, builds and lint" job, but `npm ci` | all exit 0 | not run whole |
| Full platform suite, audit nine's run and ours | 22,547 pass, 0 fail, 2 skipped, both | not run |

### 0a. The same, for when #958 is on main

`FINISHED-MERGE-928-AFTER-958.patch`, sha256 `a357de9205a76308587f5a846660a5cfe87bce2da0c2d16397313e2ca0d18e09`. The patch in 0 does not apply there: both add a row to `src/App.jsx`'s switch-ledger file. Joined with every row of both. `src/App.jsx` itself joins by git, and its change is the same.

| Main is | Tree with #928 |
| --- | --- |
| #958's tree `04ea7fc6b030` | `e8dc70d42374c2621410b84e213829ad4de4c203` |
| #958 and #969, in either order | `45b6c5572fa3177f3b411acca1c41ab3dbe45a6e` |

On the first: ledger, lint, build and first load exit 0; `accessibilityFixes.mjs` 24 of 24. Full platform suite: 22,579 pass, 0 fail, 2 skipped. Merge commit parents: `14ba2d47c` and main's commit then.

## 1. `A11Y-GROUP-1-FIX.patch`: #928 must not merge without it

sha256 `caef2a3e43ea14531819d9f66e616927967c2f616eb9fbc11221b423e45e172d`, 22,404 bytes, on #928's head `14ba2d47c`; tree `fa9939dbbca865b9d988cbea9434b558aaca9645`. **It changes what the owner approved, so it needs the owner's own yes.**

**The fault.** Group 1 keeps the navigation on the page while a screen opens. A class chosen in that moment stopped the screen from ever opening, and the page redrew without end:

- in the new view, by mouse or keyboard, from the top bar;
- in the new view with no class chosen, opening Weekly Path or Pacing from the Library: those two choose a class themselves (audit nine);
- in today's view, by keyboard, from the class bar (a mouse press there is already blocked while a screen opens).

With the redraw cured, TEAMS and today's Grade Export could still open on the class before (audit eight found the second).

**The cause.** The raised hand's effect in `src/App.jsx` was given a new empty tracker on every draw. React skips its empty update, except while a screen waits to open.

**What changes.** For a teacher, one empty tracker, the same on every draw. A class chosen while a screen opens, in either view, opens that screen on it (`useScreenOpening.js`, `TeacherWorkspace.jsx`).

**For a student nothing changes.** The two cuts before this one also changed how a student's time on a first answer is counted (audit eight). This one does not.

| Gate | Result |
| --- | --- |
| Six cases, WCAG 2.4.3: F23-class, F23-bar, F23-export, F23-views, F23-weekly, F23-pacing | all six red on #928 as it stands, green with the fix; F23-export and F23-views are also red on the cut before |
| Ledger, lint, `audit:theme-colors`, build and budget, on `14ba2d47c` and merged with main `5f52032a5` (tree `0c52ad0ed09ae445c1dd9b4c0269e05941813512`) | exit 0 |
| First load, as written, for the fix alone | sign-in 0, a student's Home +14, a teacher's Home +114 |
| First load of groups 1, 2, 3 and the fix, measured on one tree against main `32a5b9bb4` | as written: sign-in +1,520, a student's Home +3,983, a teacher's Home +4,824; as downloaded: +398, +1,426, +1,749 |
| Full `npm run -s test:platform` | on main `5f52032a5` with #928 and the fix: 22,123 pass, 0 fail, 2 skipped; on the fix alone: 22,107 pass, 0 fail, 2 skipped; on the join (audit nine): 22,148 pass, 0 fail, 2 skipped |

**First load, held as written (the owner's yes, Q256).** All on one tree, against main `32a5b9bb4`:

| Added, in bytes as written | Sign-in | A student's Home | A teacher's Home |
| --- | --- | --- | --- |
| Groups 1, 2 and 3: the ceilings | 1,520 | 3,969 | 4,710 |
| This fix | 0 | 14 | 114 |
| Together | 1,520 | 3,983 | 4,824 |

The three groups are the same bytes as written as when the owner accepted them (Q227), so the ceilings are those figures. **The fix goes over them by 14 and 114 bytes: that is for the owner to accept.** `slice-patches/budget-as-written/` makes the check in CI read written bytes too.

## 2. Group 1 and its fix on top of #926

`JOIN-GROUP-1-AND-FIX-ON-926.patch`, sha256 `c272fbcd840d9ced8584a38effb5a441b9064e3fe4bc53c1743c7e8cc79c7359`, on `f22aa60c6`; tree `4d9b05fb27a07cd2034919b84793fefed4b578f7`. It replaces the earlier join, `e0815b3d8f70`, which had the fault.

**It is for reading, not for merging: main will have moved.** Once #926 is on main, the finished merge is cut for that exact main. Files are never put in whole: they would undo other pull requests that change the same ones. `928-on-926/` has each file that both change, against both parents.

| Gate | Result |
| --- | --- |
| Ledger, lint, `audit:theme-colors`, build and budget | exit 0 |
| The nine F23 cases | pass |
| #926's journeys that found the fault (productivity, routes, files; two sizes, light and dark) | 12 of 12 pass; all 12 failed on the first join |
| Every screen of both views, a class chosen while it opens (by hand, 30 screens, 20 of them caught opening) | none stuck, no endless redraw |
| A second screen, a class or a student from quick search, pressed while a screen opens (by hand, both views) | each lands where it should |
| The other teacher journeys, and the full suite | running. `innerScreenBackJourneys` failed here on three fonts the test server would not serve from a linked `node_modules`; served, it passes 162 of 162 |

## 2a. `A11Y-GROUP-1-HELD-RECOVERY-JOURNEY.patch`: #928 needs this with the fix, or CI fails

sha256 `edf04e354ca51e5d4ab289419f9b7ea0f382e2f9a876edece43c09809792bf95`, 3,738 bytes. A test only: no product code. It goes on after 1 (tree `31d9ddd3e21a5997d27c1a1a7177ddd35ac92688`), after 2 (tree `5b1f6b4fe1fdc7e0377cd35d0aeb772fb5775d9b`), or on main.

Group 1 made the student's name in the gradebook a row header. `recoveryHoldJourneys.mjs`, which CI runs, finds the DOL column by counting the other cells, so it read one column too far (audit nine). The four places now count both kinds of cell. They read the same column as before.

| Check | Result |
| --- | --- |
| The whole journey, on the join | 450 checks pass, no findings |
| T1 and T3 on main `06dfdc163`, which has no row header | 51 checks pass |
| DOL column drawn from another section, on purpose | all four checks fail |

## For the finished merge of #928: `preflightSteps.js` needs both halves

#944, on main since `0d0883f23`, and group 1 each gave `blocker` in `src/components/teacher/preflightSteps.js` a third argument: #944's is the check (`rule`), group 1's is the box (`field`). One side alone loses the other. The join, worked out by audit nine: `blocker(stepId, message, rule = null, field = null)`, with

| Blocker | `rule` | `field` |
|---|---|---|
| title | `title` | `title` |
| due date | `dueDate` | `dueAt` |
| final late due date | `lateDate` | `lateDueAt` |
| release time | `releaseDate` | `releaseAt` |

**The title line does not stop in git, and still needs its fourth argument.** #944's other rules (`honorsDepth`, `dolWindow`) stay. The file's switch-ledger records need new keys. Two tests must pass: case F15b of `accessibilityFixes.mjs` (group 1's half) and `setupReviewStandingBlockers` (#944's half).

The merge is cut once #901, #925 and #926 are on main.

## 2a-2. `A11Y-GROUP-1-PLAIN-WALK-ON-926.patch`: goes into the finished merge of #928 on #926

sha256 `2799cb7457830dcb78b2bdf1a80b3b7d671cb8d2ba0f28f75503dff04869f324`, 2,533 bytes, on 2 with 2a; tree `c181d17d2ffa9ccba2fc5a42f63b7a35739509a1`. A test only. It is not for #928 as it stands: `plainDistrictWalk.mjs` comes with #926.

With group 1 the screen before stays shown while the next one opens. The walk took its words for the new screen's, then read "Loading Live Challenge…" and called it blank. The screen itself opens. The walk now waits until the new screen has opened, and has a new finding, "never opened".

| Check, with the page-load limit raised to 90 seconds for this busy machine | Result |
| --- | --- |
| The join, walk as it was | 2 findings: Live Challenge blank |
| The join, and #926 alone, new walk | 72 screens each, no findings |
| Today's screens' code held back, on purpose | "never opened" is reported |

## 2b. `A11Y-GROUP-1-FIX-NEW-VIEW-SCREENS.patch`: the same, for a class chosen on a page of the new view

sha256 `c2e94947adae1d4a58fe2d6506b7250caab980fc2da0ad4a9ca609ffb92f25f3`, 8,354 bytes, on the tree of 2; tree `d83ed845e38fe4280fe47249e39363abb219a101`. Box (a): **it needs the owner's own yes.** Not urgent, and nothing here waits for it.

On Points & passes with no class chosen, press TEAMS, then choose a class on the page by keyboard before TEAMS arrives: the top bar named that class and TEAMS showed all of them (audit eight). It now shows the one chosen. One line in `TeacherWorkspace.jsx` hands every screen of the new view the same way to choose a class, so Attendance has it too.

Case F23-page is red without it (all four classes shown) and green with it. Ledger, lint, theme, build and budget exit 0; 1,076 related platform tests pass; its full suite follows W's.

## 3. `A11Y-W-ASSIGN-FROM-LIBRARY.patch`: "Assign to class" in the Library

**To be cut again:** #922, now on main, changes the same screen. The finished merge needs a new cut of this patch, checked with #922's own journey.

sha256 `d0674892904852d72890e2b5e4e633f8f05dc1113b5fb55bc17cf325b2c43562`, 13,611 bytes, on the tree of 2; with it `dc606cab3940e2534447393654b0533735867e14`. The code is the same as in its first cut. **It needs the owner's own yes.**

Commit message: "Library: Assign to class takes the keyboard to the lesson's dates and classes"

**What changes (WCAG 2.4.3), in both teacher views:** "Assign to class" goes to Assignments and opens the lesson's dates and classes. The keyboard was left on nothing. Now it is on that form, which is named by its lesson. When the form closes, the keyboard is on the lesson's own menu, or on the heading of the list the lesson folds into. The same is true of Cancel when the form was opened from a lesson's menu. With the keyboard, a ring is drawn round the form.

![Before and after](../../docs/handoffs/lanes/accessibility-fixes/pictures/w-assign-from-library.png)

When the form is opened from a lesson's menu on a phone, Cancel now also brings the page back to that lesson, about 570 px, with a mouse too (audit nine measured it).

Cases G6 and G6-new are red without it, in each view. G6-menu and G6-menu-new hold the way in from a lesson's own menu: each goes red if the form takes the keyboard from the menu, if Cancel does not give it back, or if a keyboard that is somewhere else is moved. It adds no code to the first load: its form was already in a lazy chunk. Its full suite follows the two above.

## 4. Groups 2 and 3

They go on in code. Their ledger rows do not go on by themselves, so they are cut again once #926 and #928 are on main.
