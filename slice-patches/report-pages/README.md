# REPORT-PAGES-SAY-IT-PLAINLY

Rows 651, 652, 656, 657, 658 and 666 of the polish walk page. **Owner-gated: it changes words teachers see today.**

- Patch: `slice-patches/report-pages/REPORT-PAGES-SAY-IT-PLAINLY.patch`
- Base: main `ec2d0ec5700a`
- sha256: `e5f1b4ebbec02f5fbbc808b0cf370bd4ef134fff42906b60c6f23383f44b0778`
- Tree: `9e31392e8cee`

| Row | Before | After |
| --- | --- | --- |
| 656 | Case review heading and printed page: "2026-10-12 to 2026-12-16" | "Oct 12, 2026 to Dec 16, 2026" |
| 657 | DOL page: "are on the Support evidence tab". There is no such tab | "are on the Supports tab" |
| 658 | No work-pattern signals, then six long points | The six points are folded under their heading; one press or Enter opens them. With a signal they stay open. Print is unchanged |
| 651 | Weekly path grade: "week of 2026-12-14", "Nico Ashdown" | "week of Dec 14, 2026", "Ashdown, Nico", as in the table above it |
| 652 | Everything filed: "No assignments match this search and filter." | "Nothing needs filing. Every assignment is in a marking period." |
| 666 | CCMR Readiness: "their absence from the lists above", with no list above | Those words only when there are lists above |

No mark, grade, saved record or export file changes. The grades sent to Google Classroom carry no name.

One old test changed: `teacherSurfaceStudentIdentity` expected the weekly path names first name first. It still checks that every student is named and never by an id.

## Checks

Main moved from `bbd2fce5a9fd` to `ec2d0ec5700a` (#1006, My Math Path's sentence) while the checks ran. It shares no file with this patch. The ledger and lint were run again on the new base; the full suite runs there; the rest ran on `bbd2fce5a9fd`.

- Switch ledger from main: exit 0. Lint: exit 0.
- 3,020 related tests: 0 fail. After the last change, which touches only a browser walk, the 849 tests that read the walks: 0 fail.
- First load, file names taken out: unchanged for sign-in (135,553), student Home (654,225) and teacher Home (766,614).
- CI job polish-screens: 54 of 54. Five more walks (case review, its print, the gradebook table, the grades table, teacher signals): 5 of 5. These ran on the same product code, before a heading check was added to the case review walk.
- The case review walk with that check: 40 of 40 runs. Every changed screen file, put back to the old one, turns a test or that walk red.
- Pictures: `pictures/`, laptop light and dark, and phone. The weekly path and CCMR pictures are laptop only.
- Full suite on tree `9e31392e8cee`: running; the result goes here.
