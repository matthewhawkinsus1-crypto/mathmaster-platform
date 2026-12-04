# TEAMS "Email Parents": a map of the live screens (read-only)

Mapped 2026-12-04 in the owner's signed-in TEAMS (DeSoto ISD, production), in the QA Chrome,
on the Period 1 section (Algebra I Honors, `15001/01`). **Nothing was sent.** The compose step
was opened, read and cancelled. No student, parent or email data is recorded here: only the
structure, and counts.

For the failure-notice feature: `docs/plans/2026-12-04-teams-failure-notices.md` (cloud run).

## 1. How you get there

1. Gradebook page (`/grading/SectionGradingSearchResultsSelectAction.do`, the page the TEAMS
   Sync extension already opens with `openSection`). Its toolbar has
   `button#emailParents` ("Email Parents") and `button#emailStudents` ("Email Students").
2. `#emailParents` is `onclick="window.open('GradebookSectionEmailParentJumpAction.do?alternate_path=2', 'downloadWindow', 'width=1200,height=900,...')"`.
   - It opens a **new window**. A synthetic click without a user gesture is **blocked as a popup**
     (seen: CDP `Runtime.evaluate` without `userGesture: true` opened nothing). The extension
     should open the jump URL itself in a tab it controls (`chrome.tabs.create`) or click with a
     real gesture.
   - The jump redirects to `/grading2/GradebookSectionEmailParentStartAction.do?seqs=…&rptMap=…`.
     `rptMap` (URL-encoded JSON) carries the section and report settings, among them
     `"IncludeGrades":"Yes"`, `"HighestFailingAverage"`, `"GradeType":"3rd Six Weeks"`,
     `"AttendEndDate":"12-18-2026"` (the cycle end), `"DroppedNoOwnership":"No"`. Treat it as
     opaque; do not build it.
   - The window is tied to the section open in the gradebook when the button was pressed.

## 2. Step 1, "Select Parents" (`GradebookSectionEmailParentStartAction.do`)

- `form[name=SmartForm]`, method post.
- **Who is selected**, three radios `input[name=selectParents]`, each
  `onclick="setActionForFormAndSubmit('GradebookSectionEmailParentSelectAction.do')"`:
  a click **submits the form and reloads the page** with the new selection.
  | value | meaning |
  | --- | --- |
  | `selectScheduledParents` | every parent of a scheduled student |
  | `selectFailingParents` | parents of failing students (see below) |
  | `noSelection` | nothing selected |
  The radios' ids after the first have random numeric suffixes
  (`selectParentsselectFailingParents652920`): select by `name` + `value`, never by id.
- **The table** `table#tableTable` (`class="ssTable"`, title "Student/Parents"), body
  `tbody#tableBodyTable`, **one row per parent** (a student with two parents has two rows).
  Columns, in order: `Group`, `Student`, `Cycle Average`, `Failing Grd` (`Y`/`N`), `Parent`,
  `Contact Type` (Parent/Guardian), `Resides With` (`Y`/`N`), `Relationship`, `Primary Email`.
  Each `tr` carries attributes **`studentid`** (the district student ID: 6 digits; one row had
  5), **`emailaddress`**, **`parent`** ("Last, First"), `rowtype`, and an id
  `table-row--<hash>`.
- **Group** values seen: `Scheduled Students With Ownership`,
  `Dropped Students Without Ownership`. **Dropped students are listed** (17 of 38 rows here).
- **Counts on Period 1 (2026-12-04):** 38 parent rows, 27 distinct students, 10 students with
  more than one parent row, 3 rows with no email.
- **`selectFailingParents` selected 13 rows: exactly the rows with `Failing Grd = Y`, group
  `Scheduled Students With Ownership`, and an email.** It left out the 2 failing rows of
  dropped students and the 2 failing rows with no email. Highest `Cycle Average` among `Y`
  rows: 67. TEAMS decides "failing" from its own Cycle Average for the current cycle.
- **Selection model:** a multi-select table. Selected rows have `class="tableSelected"`
  (else `even`/`odd`). The state is `ScrollSortHandler.selectedIndex.table`, the **0-based body
  row indexes joined by `-`** (e.g. `2-3-4-7-…`). A row's `onclick` is
  `tableOnClick(row)` → `ScrollSortHandler.setSelectedIndex(row, 'table')` → `selectRow(...)`,
  which **toggles** that row (multi-select). `ScrollSortHandler.clearSelectedIndexes('table')`
  clears; the hidden `selectedIndexId` / `selectedTable` are filled from it on Continue.
- **Buttons:** `#continue` "Continue":
  `if (testAndSetSelectedIndexIdFromTable("table", "Please select a parent row to continue")) setActionForFormAndSubmit("GradebookSectionEmailParentContinueAction.do")`.
  `#close` "Return to Gradebook": `window.close()`. Right-click menu offers "Save as CSV" /
  "Export displayed to CSV" (a read path for the list, if ever needed).

## 3. Step 2, "Submit Email" (`GradebookSectionEmailParentContinueAction.do`)

- **Parents:** a `td` after the cell "Parents:" listing the selected parents as
  `Last, First;` (names only, no emails). 13 entries for the 13 rows selected.
- **From:** the teacher's email (text), also hidden `input[name=fromEmail]`.
- **Copy Teacher on All Emails?** radios `input[name=copyTeacher]`: `Y` (`#copyTeacher`) and
  `N` (default, checked; id with a random suffix).
- **Subject:** `input#subj[name=subj]`, prefilled `From: <teacher> Course:<course>/<section> - <course title>`.
- **Body of email:** CKEditor **4.13.0**, instance **`emailMessageField`**
  (`CKEDITOR.instances.emailMessageField.setData(html)` / `.getData()`), empty by default.
  Toolbar has "Insert template". A hidden `textarea#editorTextArea` and `editorTextAreaMax` exist.
- **Attachment file:** `input[type=file][name=fileForm]`.
- **"Select report to include:"** radios `input[name=report]` (ids with random suffixes; select by
  value):
  | value | |
  | --- | --- |
  | `No Report` | default, checked |
  | `Individual Progress Report (Elementary)` | |
  | `Individual Progress Report (Secondary)` | **the "attach the student's grade" option** for high school |
- **Buttons:** `#sendMail` "Send":
  `setActionForFormAndSubmit("GradebookSectionEmailParentSubmitSendMailAction.do")`.
  `#return` "Cancel": `setActionForFormAndSubmit("GradebookSectionEmailParentSubmitReturnAction.do")`
  → back to step 1 with the same selection (seen: 13 still selected).
  `#close` "Return to Gradebook": `window.close()`.

## 4. Not known yet (needs one supervised real send)

1. **What TEAMS shows after Send** (a message, a new page, an error list), and how a partial
   failure is reported. The driver must treat anything else as `unknown`, never `sent`.
2. **One email per parent, or one email to all?** With an individual progress report attached
   it is almost certainly one per student/parent, but this is not seen.
3. **What the Secondary progress report contains** (cycle average only, or every assignment).
4. **How long Send takes** for ~15 recipients with reports (the page may show TEAMS's wait).
5. Whether "Copy Teacher = Y" sends the teacher one copy per email. Recommended for the first
   sends: it is the owner's own proof of exactly what each family received.
6. Whether `Email Students` (`#emailStudents`) is the same flow (not opened).

## 5. What this means for the driver

- Open the section in the gradebook (existing `openSection`), then open the jump URL in a tab
  the extension controls.
- Choose `selectFailingParents` (failure notices) or `selectScheduledParents` (class-wide); wait
  for the reload; then make the selection **exactly** the approved students: for each body row,
  selected ⇔ `studentid` is on the approved list (and the row has an email). Toggle with
  `tableOnClick(row)`, and read back `ScrollSortHandler.selectedIndex.table` and the
  `tableSelected` rows before Continue. Report rows that are approved but missing, dropped, or
  without email, and refuse before Continue if the teacher-approved list cannot be met.
- After Continue, check the "Parents:" names match the selected rows' `parent` attributes
  (count and set), set `#subj`, set the body with CKEditor, check the
  `Individual Progress Report (Secondary)` radio for failure notices (`No Report` for a
  class-wide note), choose Copy Teacher, then **report "about to send"** to the server before
  pressing `#sendMail`.
- Record the students sent to from the selected rows' `studentid`s (one record per student, not
  per parent row).
