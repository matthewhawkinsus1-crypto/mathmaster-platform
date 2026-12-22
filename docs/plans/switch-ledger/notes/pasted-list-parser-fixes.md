# Pasted list: the header row, and a first row that is a student

Lane `claude/lane-pasted-list-switch-on`, on `main` at `d65260fb4` with the switch-on patch. Audit four's two findings,
fixed on the integrator's ruling of 2026-12-21. Both are in `parsePastedRoster`; the dialog's two sentences about the
header say the new rule. No file under `functions/` changes.

- **(d)** A header naming the columns in another order refuses the whole paste (refused rather than remapped: the
  smaller change, and no names are moved by a guess). A first row is a header only when it reads as headings; a blank
  or wrong ID there is a bad row. Held by `pastedRosterParse.test.mjs` and `pastedRosterRun.test.mjs`.
- **(c)** The parser's comment.

A limit, not closed: headings the screen does not know, in a row that names no ID column (for example another
language), are shown as a bad row, and the rows under it are read in the screen's column order. The preview heads the
columns "First name" and "Last name".

**A title above the header (audit four, the same day).** Only the first line was checked, so a title line hid a
misordered header. Every line that reads as headings is now checked, wherever it sits, and "stu" is read like
"student". A title above a header in the right order is as before: both are bad rows and the students are ready.
