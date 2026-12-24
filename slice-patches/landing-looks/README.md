# Landing set: the look of six teacher screens

Thirteen fixes of the teacher data lane, joined in one patch, one commit. Client only: no server function, rule, index or package changes.

**Do not land it yet.** Three things are missing:

1. **Three lines of `src/components/teacher/next/teacherNext.css`** (439, 440, 441), which are the integrator's. Without them, in the new teacher view, TEKS & Mastery no longer shows which tab is chosen, and Submit on Tests is grey instead of red. See below.
2. Audit three's verdict on the joins.
3. The full runs on this tree.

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

The lines, each with `:not([class*='tw-'])` after `button`, `select` and `input[type='number']`. **Tried** in scratch, in a bare page with only the app's own style sheets, in Chromium with no network: the colours of the last two columns are read from it. The first column is read from the code. The app itself was not opened for this. The classic view is right without the lines.

## Checks

| Check | Result |
| --- | --- |
| Applied from scratch | the tree above |
| Switch ledger | exit 0 |
| The set's own tests, every platform test that names a file it changes, and the ledger's | 686 of 686 |
| Lint of the changed files | 0 errors |
| Platform suite, tools, plain checks, 38 emulator suites, first load | waiting for the running browser list |
| Browser jobs for these screens | not started |

## What it meets

**`landing-five-to-twelve/` of `claude/lane-polish-fixes`:** none of its eight files applies to this main, with or without this set. Each was tried by itself, not one on the other.

- **This set adds no product or test file to what clashes.** The files that do are the same on main alone: the workflow file and `pass3BrowserDriversInCi.test.mjs` in all eight; `NewTeacherHome.jsx` and `homeModel.js` in file 4; `AttendanceHistoryPanel.jsx` and `LiveAttendancePanel.jsx` in file 6.
- **In the switch ledger** it shares a record with file 1 (`TexasStandardsDashboard.jsx.json`) and file 5 (`StudentsRoster.jsx.json`), and main has both records now too.

**Alone, after it, these apply:** `STUDENT-ASSIGNMENTS-OPENS` (row 407) and `FAILURE-NOTICES-NOT-READ` (row 468), together tree `2c0c823d7e61`, ledger 0; and `RESPONSE-HISTORY-TIMES` (`991bfbd534cf`, row 97 in part, yes in group 2, line 44), which is in no landing file today.
