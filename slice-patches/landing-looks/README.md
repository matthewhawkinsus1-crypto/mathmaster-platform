# Landing set: the look of six teacher screens

Thirteen fixes of the teacher data lane, joined in one patch, one commit. Client only: no server function, rule, index or package changes.

**Audit three, 24 December, 02:05 UTC: the joins are right; TAKE, but not before the three lines named here.**

**Do not land it yet.** Two things are missing:

1. **Three lines of `src/components/teacher/next/teacherNext.css`** (439, 440, 441), which are the integrator's. Without them, in the new teacher view, TEKS & Mastery no longer shows which tab is chosen, and Submit on Tests is grey instead of red. See below.
2. The full runs on this tree.

| | |
| --- | --- |
| File | `01-SCREEN-LOOKS.patch` |
| sha256 | `2fa89781c472888bde334e8a9e8f90780c362d7a1891d97a8448012898295962` |
| Base | main `498674247c56`, alone |
| Tree | `a4fffaa0add94f4e36b9676e313b2ce100ccce0d` |
| How | `git am` |

## What is in it

"Q347" is `docs/commercial/owner-polish-eight-groups.md`. "Groups 1 to 5" is the owner's yes of 23 December, 05:25 UTC: `docs/commercial/owner-decisions.md:557` on `claude/district-platform-phase2` at `b9fffc634`. The page it answers is `docs/commercial/owner-polish-yes-2026-12-23.md` on `claude/lane-polish-walk`; the line is the one at `b6f692150`, as it stood when the owner answered.

| Patch | sha256 | Row | The owner's yes |
| --- | --- | --- | --- |
| `TEKS-ROW-4-BOTH` | `58928eeaad0d` | 4, 372 | group 1, lines 29 and 30 |
| `TEKS-PATHWAY-TEST`, a test only | `f729392aeb54` | 372 | with it |
| `TEKS-ITEM-ANALYSIS-NO-FALSE-ZERO` | `2224b5674932` | 38 | group 1 |
| `STUDENTS-LIST-READS-CLEAR` | `88a3fce2bf8c` | 47, 155 | group 1 |
| `ANALYTICS-FITS-THE-CLASS` | `37d4340a88d4` | 154 | group 1 |
| `GRADES-DETAILS-QUESTION-TEXT` | `4271f8502313` | 42 | group 2 |
| `ACTION-CENTER-TABLE` | `5cc2b7d3df14` | 169 | group 4 |
| `ACTION-CENTER-NAMES-THE-LESSON` | `56d91d4abcc1` | 169 | group 4 |
| `ACTION-CENTER-EMPTY-WORDS` | `2e02a29506c3` | 379 | group 4, line 65 |
| `ACTION-CENTER-STILL-CHECKING` | `4a9b612bf4de` | 401 | Q347 |
| `PARENT-CONTACTS-FORM` | `cb89ecb98c02` | 158 | group 4 |
| `TEST-CHECKS-FOLD` | `a0b95c2dde23` | 147 | group 4 |
| `SECURE-EXAMS-BUTTONS` | `c61bec35c6c4` | 150 | group 4, line 68 |

**Row 150: the owner's page names `7dee2ee6295e`, and this set carries `c61bec35c6c4`.** The boxes, the buttons, the red and the gap are the same. Between the two cuts main got #944, by which Submit asks "are you sure?" first. The later cut keeps that question, on main's own line, and says so in its note. So the page's "It still does not ask" is no longer true, through main and not through this patch.

## What was joined

Every other added or removed line of code and test is a line of the audited patches, compared line by line.

| Where | What |
| --- | --- |
| `TeacherActionCenter.jsx` | The table's cell keeps `ACTION-CENTER-TABLE`'s spacing and `NAMES-THE-LESSON`'s lesson name. The two hooks stand one after the other |
| `TeacherAnalyticsDashboard.jsx` | #926 gave the same line a second title for the new view. It keeps that title and gets this set's `algebraOne` |
| Ledger records | Made anew. Each line keeps its own patch's reason, and main's rows are all kept |

## The new teacher view needs three lines

#926 added, for TEKS & Mastery and Tests (`[data-screen]`), rules meant for "a control the screen leaves bare". They also win over the product's button classes, which this set gives those controls.

| In the new view | Main today | With this set alone | With the three lines |
| --- | --- | --- | --- |
| TEKS & Mastery, the chosen tab | marked | **looks like the others** | marked |
| Tests, Submit | like the others | like the others | red |

The lines, each with `:not([class*='tw-'])` after `button`, `select` and `input[type='number']`. **Tried** in scratch, in a bare page with only the app's own style sheets, in Chromium with no network: the colours of the last two columns are read from it. It was seen again in the app itself, all three columns, by the check below. The classic view is right without the lines.

**The check that would go red on it:** `teacherNextButtonsJourneys.mjs`, beside this page. It goes to `tests/browser/teacherWorkflow/` with the three lines. In both views, at 1366 by 768 and 390 by 844: the chosen tab of TEKS & Mastery stands out and the difference moves with the choice; Submit on Tests has the product's danger colour in its words and border, and "+5 min" does not.

**This set is marked "not before those three lines are mended"** (lanes lead, 24 December).

## Checks

| Check | Result |
| --- | --- |
| Applied from scratch | the tree above |
| Switch ledger | exit 0 |
| The set's own tests, every platform test that names a file it changes, and the ledger's | 686 of 686 |
| Lint of the changed files | 0 errors |
| Platform suite, tools, plain checks, 38 emulator suites, first load | waiting for the running browser list |
| Browser jobs for these screens | not started |
| `teacherNextButtonsJourneys.mjs`, beside this page, eight steps in both views and at two sizes | main: 4 pass, 4 fail; this set: 4 pass, 4 fail (all in the new view); this set with the three lines: 8 of 8 |
| Each screen opened in both views, 1366 by 768 | the same in both but for the two faults above; the table is on the lane's status page, 24 December, 02:50 UTC |

## What it meets

**`landing-five-to-twelve/` of `claude/lane-polish-fixes`:** none of its eight files applies to this main, with or without this set. Each was tried by itself, not one on the other.

- **This set adds no product or test file to what clashes.** The files that do are the same on main alone: the workflow file and `pass3BrowserDriversInCi.test.mjs` in all eight; `NewTeacherHome.jsx` and `homeModel.js` in file 4; `AttendanceHistoryPanel.jsx` and `LiveAttendancePanel.jsx` in file 6.
- **In the switch ledger** it shares a record with file 1 (`TexasStandardsDashboard.jsx.json`) and file 5 (`StudentsRoster.jsx.json`), and main has both records now too.

**Open pull requests, 24 December, 01:50 UTC.** Each was merged with this set in scratch, by git, and compared with the same merge on main alone. Three clash with the set, each in one code file. All the others that are open add no clash. Whichever lands second is cut again.

| Pull request | Code file | Ledger record too |
| --- | --- | --- |
| #960, five screen fixes | `TestCycleControls.jsx` | yes |
| #954, tool sample two | `ProctorLiveMonitor.jsx` | yes |
| #928, accessibility group 1 (on hold) | `gradebookTabView.jsx` | no |

**Alone, after it, these apply:** `STUDENT-ASSIGNMENTS-OPENS` (row 407) and `FAILURE-NOTICES-NOT-READ` (row 468), together tree `2c0c823d7e61`, ledger 0; and `RESPONSE-HISTORY-TIMES` (`991bfbd534cf`, row 97 in part, yes in group 2, line 44), which is in no landing file today.
