# After groups 2 and 3: W, the class choice, the Language tools

**Cut for main of 25 December, commit `d2dd8fd1da66`, tree `84ecd22acf8f92c7b02a262e89d643bbcb0367eb`, on groups 2 and 3** (tree `abac1df446a6bac16a34c174878dc2e61332be21`). In this order:

| Patch | sha256 | Tree after it | The owner's yes |
| --- | --- | --- | --- |
| `A11Y-W-ASSIGN-FROM-LIBRARY.patch` | `68d6505c2f75cb7b85e0f60088700a2c4055b5db7533b3320d2593c549f8abc3` | `50da826d810cc7609bd0c8ae0f12ded3510ee6bb` | Q476 |
| `A11Y-GROUP-1-FIX-NEW-VIEW-SCREENS.patch` | `3484fbed2c6c8f3a8ee4aa828cd434cc21e0321bcad23b7fde8633d4868f6afe` | `ec6839da76930fbc2370a0bfa9db7abf583068a3` | Q487 |
| `TOOLS-CLEAR-OF-FRACTION.patch` | `f34c8ab0158a6a2ba8f0509991292e60151a081f233199ac3f7d622ed9138b31` | `296e466caef2e5ac1ebca62d329cf4ec47640a05` | Q499 |

**Against the cuts the audits took** (`5d256f4012ef`, `d6b134733968`, `19b14d0047ec`): no added or removed line outside the ledger differs. W differs in blob names only. The class choice: main changed the end of one line beside it in `TeacherWorkspace.jsx`; its two ledger records now name Q487. The Language tools patch is the question frame lane's: its one ledger record joins group 3's two in `MathToolMobileLayout.css.json`.

**All five on, tree `296e466caef2`, 25 December:**

| Check | Result |
| --- | --- |
| Ledger, once from main over the whole set; lint | exit 0 |
| CI job `polish-screens` | 53 of 54. The red step, `noDatabaseTextJourneys.mjs`, passed when repeated, and fails at random on plain main too (1 of 14 there, 2 of 14 here) |
| `accessibilityFixes.mjs` | 65 of 65 (audit eight's run too) |
| The commands of CI's "Tool tests, audits, builds and lint" job, but `npm ci` | 21, each exit 0 |
| `readAloudTranslate.mjs` | all pass |
| The 617 platform test files that name a changed file | 6,276 pass, 0 fail |
| First load against main, as written | sign-in +1,066, a student's Home +3,511, a teacher's Home +3,512 |
| Full platform suite | not run on this tree (only when the lead asks) |
| Audits | eight: TAKE on groups 2 and 3 and the Language tools; nine: TAKE on W and the class choice |

## The CI fix for pull request #1005

`PLACE-6-CI-FIX.patch`, sha256 `dd1330cc29cfa90198af1faf10c220eee593e6dead295453b334c58a87365062`, on #1005's head `99e1cc2f1e27` (tree `296e466caef2`): tree `1e240998fee4d03bc6a9f3cacd4112402e8a5e31`. Merged with main `bbd2fce5a` (with #961), no conflict: `82836429c21b7a0a83b7b8adefe2e0007b7d0add`. Ledger 0 on both.

**On #1005 since 25 December, 15:44 UTC** (head `1cea3328f2d0`, the same tree). Audit eight: TAKE on `dd1330cc29cf`. The owner's yes is Q476's; nothing new is asked. On the tree merged with main `bbd2fce5a`: `polish-screens` 54 of 54, `accessibilityFixes.mjs` 65 of 65, `showTheStep.mjs`, the list journey (77) and `certify:dark-mode` pass, 1,207 related platform tests pass, ledger and lint 0. CI's own Chromium 140 was not run here: #1005's CI is the last proof of F3.

| Red in CI | Whose | Cause and cure |
| --- | --- | --- |
| F3, 78% hidden at 633 | ours, patch C (group 2) | An older Chrome (CI has 140) does not scroll on focus when the words are in the window already, even with the button over them. The scroll is now asked for by itself, after the focus. The case also runs with that older rule imitated: without the cure it gives CI's own figures, 0, 0, 78, 0, 0 |
| `certify:dark-mode`, `--mm-math-edge` undefined | ours, patch O (group 3) | The answer box's edge was a name with a fallback, set only with high contrast. The box now sets the name to the same blue. No colour changes |
| `familyListReloadJourneys.mjs`, "spent" | ours, patch Q (group 3) | Its student, 910005, is marked for inclusion, so their screen is now decluttered and has no number buttons, as the owner chose (Q191). The journey takes 910004, who has no supports. No check is changed |
| `noDatabaseTextJourneys.mjs` | not ours | fails at random on plain main, 1 of 14; #1006 (the CI repair lane) cures it |

Everything below this line is the record of earlier cuts.

## Earlier: a fix for group 1, group 1 on top of #926, and patch W

## 0. The finished merge of #928, for main `df50a21a8`

`FINISHED-MERGE-928-ON-MAIN-df50a21a8.patch`, sha256 `a357de9205a76308587f5a846660a5cfe87bce2da0c2d16397313e2ca0d18e09`. Put it on main `df50a21a8c9c63e1d60e53d56339f216e6e459f3`: tree `445bad634391742b8f6531410eb36d2df9c73d2a`. **Good for that main only.** It is the same file, byte for byte, as `FINISHED-MERGE-928-AFTER-958.patch`, which audit nine took on #958's tree `04ea7fc6b030` (giving `e8dc70d42374`). None of the eight merges after #958 changes a file it changes. The cut before it, `855e701f4c4a`, for mains without #958, is gone from this folder.

It holds group 1, its fix (1), and the two test changes (2a, 2a-2). It does not hold 2b, which waits for the owner. The owner said yes to the fix's 14 and 114 bytes (Q390).

**Pushed to #928 as `6dd58cbca` on 24 December.** Audit nine: TAKE on this tree, nothing owed.

The merge commit on #928's branch has: parents `14ba2d47c` and `df50a21a8`, with that tree.

**Joined by hand:** `preflightSteps.js`, as the table below says (without the title line's fourth argument F15b fails), and `src/App.jsx`'s switch-ledger file, with every row of #958's and of this. Every ledger row of main is kept as it was.

| Check | On #958's tree | On `df50a21a8` |
| --- | --- | --- |
| Ledger | exit 0 | exit 0 |
| `accessibilityFixes.mjs` | 24 of 24 | 24 of 24 |
| Held Recovery, setup guard, plain district walk, new teacher view parity, inner-screen Back | not run; all passed on `498674247` | all pass |
| The commands of CI's "Tool tests, audits, builds and lint" job, but `npm ci` | lint, build and first load pass | every command exits 0 |
| Full platform suite | 22,579 pass, 0 fail, 2 skipped, audit nine's run and ours | 22,895 pass, 0 fail, 2 skipped, audit nine's run and ours |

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

## 2b. `A11Y-GROUP-1-FIX-NEW-VIEW-SCREENS.patch`: the same, for a class chosen on a page

sha256 `d6b134733968f3f6c1f25831afc36b33b46c9b41431212a0db70d57078882ea4`, 10,601 bytes, for main after polish set A, tree `62ee00308b54f8d055a51159b085b55af858cb23`; tree `7cb02b0717f694acc98b44b428166030162c5193`. On top of groups 2 and 3 and W there: `933c3182091aac2e16fda1b2f92f95bd224839c3`, in either order. **The owner's yes: Q487**, today's gradebook named.

**Cut again for that main, 24 December, 14:30 UTC.** Only the ledger file `TeacherWorkspace.jsx.json` is joined, both sides' records kept; no product or test line differs from `5a9ea08d3ae4` (on `45f9341d7`), which audit nine read. On the new cut: ledger, lint, build and first-load budget exit 0; all 27 cases pass; no test name removed. The other results below are from `5a9ea08d3ae4`.

The cut before it (`ac8ee0d23220`) missed the gradebook; audit nine found that, and this cut has it.

With no class chosen, press TEAMS, then choose a class on the page by keyboard before TEAMS arrives: the top bar named that class and TEAMS showed all of them. It now shows the one chosen (WCAG 2.4.3). Two lines in `TeacherWorkspace.jsx`:

- **the new view's own pages:** Points & passes, Class grid, Attendance;
- **the gradebook's "Which class?", in both views.** So today's view changes too: the class chosen there while Grade Export opens is the one Grade Export shows.

Cases F23-page, F23-gradebook and F23-gradebook-today are red without it (all four classes shown) and green with it. All twelve F23 cases pass, and the ledger exits 0. Audit nine ran Class grid and Attendance on the cut before: red without the line, green with it. With W, all 21 CI job commands exit 0; the full suite gives 23,000 pass, 0 fail, 2 skipped (exit 0), on a tree (`740c902e0532`) that differs from this one only in the browser cases' file; on this one, with W, 32 of 32 accessibility cases pass. **Audit nine: TAKE.** F23-gradebook-today first failed about half the time, for two reasons of its own: the idle prefetch could bring Grade Export before the case held it back, and its selector could match a group on Home (audit nine). Both are mended: the two gradebook cases pass 8 of 8 on a busy machine and fail 2 of 2 without the fix, and all 27 cases of this cut pass.

## 3. `A11Y-W-ASSIGN-FROM-LIBRARY.patch`: "Assign to class" in the Library

sha256 `5d256f4012ef79e3548a8dfc6dea940f0baac038c1f4d1b153090fa3c7a184b7`, 16,538 bytes, on the tree of #928's finished merge, `445bad634391`; with it `34b441a296295672bc58a5ca8b64f8945a6d7e1b`. The same file goes on #954's tree `91a552ff0ea1` too, and gives `7f34995176c9568fdd1d329d8f2ad01ec81130a9`; its full suite there, with 2b, gives 23,000 pass, 0 fail, 2 skipped. Audit nine's full suite with W on polish files 1 to 7: 23,085 pass, 0 fail, 2 skipped. **On the firm base (tree `62ee00308b54`), the same file goes on top of groups 2 and 3 and gives `2581d30a4014f5ec7e3f7d86d2b0c454c562d70d`; ledger exit 0; it removes no test name. New cut, 24 December. Audit nine: TAKE. The owner's yes: Q476.**

**New in this cut.** #922 keeps a lesson on the screen while it is assigned with a class selected. On Cancel the lesson leaves the list, and its group with it, so the earlier cut left the keyboard on nothing. Now it goes to the list's heading, "Assignments". New case G6-class: red on the earlier cut's code, green now. All five G6 cases pass, and so does #922's own journey (L, both widths). Ledger exit 0.

Commit message: "Library: Assign to class takes the keyboard to the lesson's dates and classes"

**What changes (WCAG 2.4.3), in both teacher views:** "Assign to class" goes to Assignments and opens the lesson's dates and classes. The keyboard was left on nothing. Now it is on that form, which is named by its lesson. When the form closes, the keyboard is on the lesson's own menu, or on the heading of the list the lesson folds into. The same is true of Cancel when the form was opened from a lesson's menu. With the keyboard, a ring is drawn round the form.

![Before and after](../../docs/handoffs/lanes/accessibility-fixes/pictures/w-assign-from-library.png)

When the form is opened from a lesson's menu on a phone, Cancel now also brings the page back to that lesson, about 570 px, with a mouse too (audit nine measured it).

Cases G6 and G6-new are red without it, in each view. G6-menu and G6-menu-new hold the way in from a lesson's own menu: each goes red if the form takes the keyboard from the menu, if Cancel does not give it back, or if a keyboard that is somewhere else is moved. It adds no code to the first load: its form was already in a lazy chunk. Measured again on this cut: 0 bytes. Its full suite: 22,895 pass, 0 fail, 2 skipped.

## 4. Groups 2 and 3

Cut again on #928's finished merge: `slice-patches/groups/`, each with its own README.
