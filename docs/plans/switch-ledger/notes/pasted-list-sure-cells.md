# Pasted list: a row is Ready only when the screen is sure of the ID and the names

Lane `claude/lane-pasted-list-switch-on`, on top of the switch-on, parser fixes and title-line patches. Audit five's
four findings, fixed on the integrator's ruling. All in `pastedRosterModel.js`; no file under `functions/` changes.

- **(d)** A bare "#", "No." or "Number" heading is a row-number column: the paste is refused and says so.
- **(d)** Headings the screen does not know are refused, not guessed. The known ones are English ("Student ...",
  "Surname", "Perm ID" and the like). "Student Surname" keeps its s. A state ID is not the District/SIS ID: "State ID"
  and the like are refused, and the refusal does not suggest deleting the header.
- **(d)** The rows not created go back exactly as pasted, so a blocked row is blocked again for the same reason. The
  CSV keeps the line in "As pasted" and leaves the names blank when the screen is unsure of them.
- **(d)** Quotation marks that cannot be read for sure (a line break or a quote inside a cell) block the row.

Held by `pastedRosterParse.test.mjs` and `pastedRosterRun.test.mjs`. This replaces the limit in
`pasted-list-parser-fixes.md` about headings in another language: those are now refused.

Limits, not closed:
- With no header row, names pasted last-name-first cannot be told apart. Only the preview's column headings show it.
- Unknown words below the first numbered row are shown as bad rows, not as a refusal.
- A first row whose ID cell is a word the screen does not know as "no ID" refuses the whole paste.
- A header whose ID cell is blank or "N/A" over unknown words reads as a student with no ID, so last-name-first rows
  under it are Ready.
- "Student #" over row numbers 1, 2, 3, or a numbered list with no header, is Ready with those numbers as IDs.
