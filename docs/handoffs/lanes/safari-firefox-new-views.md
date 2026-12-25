# Safari and Firefox on the new teacher view and the new student view

Branch `claude/lane-safari-firefox-new-views`. Made-up demo school only, sealed rig (`claude/lane-safari-firefox-walk` @ 308fa23a5), CI's fonts. Newest first.

## 2026-12-25, 15:58 UTC: three Safari fixes cut; waiting for the audit and CI's browser jobs

**No Safari or Firefox result is on this page.** This container has Chromium only; Firefox was on the earlier lane's machine, and no lane may download a browser without the owner's yes in its own session. What stands here is a reading of the code for habits Safari is documented to have, and Chromium made to copy them. The lanes lead has been told.

Base of all three: `main` `bbd2fce5a9fd5a16d15ecfcb3fb7b024e7cf42f9`. Each applies alone; all three together give tree `4f4b6734432f`.

| Patch under `slice-patches/` | sha256 | Tree after, alone | What it does |
|---|---|---|---|
| `SAFARI-ROW-PRESS.patch` | `13e19b874827366308da641565ccba544ae9dbd14c0d33fcd75e66f3826baf76` | `42bd99180551` | New student view, Assignments: a press on a row opens that row. No button is stretched over a table row any more |
| `IPHONE-BOX-ZOOM.patch` | `5929f7f9b6bfd82a90e2005a9a394d7a804b4205dbe294e68030e872e5673a7f` | `8ff413b7a396` | New teacher view on an iPhone: boxes are 16px there, so a tap does not zoom the page. OWNER-GATED, question 1 |
| `SAFARI-KEEPS-THE-DOWNLOAD.patch` | `ad94485e365547afa43a5a0318e3224e7e4224160b8ce243c00513768568fe5c` | `78008c69473a` | Exports and printed sheets: the file's address is kept 40 seconds, not let go at once or after one |

**Ran, on all three together:** the three tests that cover them, 18 of 18; eight breaks on purpose, each red, `main`'s own row files among them; lint, exit 0; the switch ledger from `main` over the whole set, exit 0; `switchLedger.test.mjs` 14 of 14 on each patch alone. With Safari's row habit copied in Chromium, every tab, field and button answers for itself, at 1366 and 1024 wide.

**Under way or owed:** the platform tests that read a changed file (1,819 had passed and none failed when my own time limit stopped the run: not a finished run); CI's `polish-screens` and the jobs that open the changed screens; first load by content; the audit's word; every button of both views.

**Not in the download patch:** `SupportEvidenceReportView.jsx` (#1005) and `PastedRosterDialog.jsx` (#885) let the address go early too. They are held by open pull requests, and the test names them so they are not forgotten.

### Walked so far, Chromium, 1366x768 and 390x844

Every place and tab: 32 teacher screens at each size; of the student's, all 12 at 1366 and 10 at 390 (Rewards and Tests are behind More there and my script did not reach them). No page error, nothing scrolls sideways. Opened, not worked in.

## Questions for the owner

1. On an iPhone, may the boxes and menus in the new teacher view have slightly larger text (16px instead of 13 or 14), so the page stops zooming in when one is tapped? No other device changes. My recommendation: yes.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
|---|---|---|---|---|---|
| New student view, Assignments, on a Mac or iPad in Safari (laptop and tablet layout) | Whatever is pressed on the page, a tab, the search box or another assignment, the LAST assignment in the list opens. Only the side menu, the blue bar and "Continue" work. Safari long ignored "position: relative" on a table row (WebKit bug 240961); which version cures it is not known here. Copied in Chromium at 1366 and 1024, not seen in Safari; the red area in the picture is the last row's button. `safari-firefox-new-views/pictures/safari-last-row-covers-the-page.png` | yes | student, visitor; the view's switch is off today | `studentNextScreens.css:87` to `:91`; `StudentNextAssignments.jsx:140`. Cured by SAFARI-ROW-PRESS | main's made-up school, student Oakley Garza |
| New teacher view on an iPhone: tap the class menu (every screen) or any search, date or number box | The page jumps in and stays zoomed, so the right side is off the screen until it is pinched back. Safari does this for text under 16px; the class menu is 14 and most boxes 13. The picture is Chromium zoomed by the same amount. `safari-firefox-new-views/pictures/iphone-zoomed-after-a-tap-imitated.png`. The new student view's own boxes are already 16 | yes | teacher, administrator, visitor | `teacherNext.css:87`, `teacherWorkspace.css:158` to `:166`. Cured by IPHONE-BOX-ZOOM | main's made-up school, Class, Conduct |
| Files and exports: contact history, Classroom check, TEKS and mastery exports, Live Challenge results, grade files, case review, printed worksheet; in Safari, most of all on an iPad | The file may not be saved, with no message, if the page lets its address go before Safari has read it. Read in the code, no picture: nothing shows | yes | teacher, administrator | `ParentContactCenter.jsx:135`, `ClassroomSyncReview.jsx:52`, `TexasStandardsDashboard.jsx:44`, `LiveChallengeTeacher.jsx:204` at once; `GradeTransferCenter.jsx:97`, `StudentCaseReviewView.jsx:84`, `assignmentWorksheetPdf.js:368` after one second. Cured by SAFARI-KEEPS-THE-DOWNLOAD | none needed |
