# The Path Simulator's Question bench opens lessons

> **Cut again, 24 December, on main `df50a21a8`** with #955, #960 and #962 joined (`joins-df50a21a/`). Sha256 `1f6d5ddff4406c81d6073ab310f5943fbcbdbe59b470afdab0309691681c5611`. Base tree `475cbe368ab906f69a9f2e9f8cf3863d02181732`, result tree `b388bb251ddf85ae94cd31421c9740787320fd64`. Against the cut before, what differs is the ledger's words, which now name Q397; every program and test line is the same. Trees and full-suite results named below are the earlier cut's; the full suite on this one is still to run.

Patch: `QUESTION-BENCH-LESSONS.patch`, sha256 `1f6d5ddff4406c81d6073ab310f5943fbcbdbe59b470afdab0309691681c5611`.
Base: after row 480, `f340908c7f6e`. Result tree: `9c719b9497275d88282deaf54ef7b3312bf05e5f`.
Owner's yes: Q397, 24 December: it may merge when green, after it is cut and run again on the final queue end, behind row 480. The ledger's words are to name Q397 in that cut.

Audit eleven took the cut before (`d2342c3c`) **with changes**, all made here: two kinds of secure question could still reach the bench. **On this cut: take, when the full suite on its tree is clean, with the owner's yes.**

## What a teacher sees

- **Before:** Path Simulator, Question bench: "No classroom assignment exists yet", in a school full of lessons. It read an assignment's flat question list; a lesson keeps its questions in its sections.
- **After:** the bench lists the lessons, and the questions of the one chosen. The exam skill search on the same screen can be reached again.
- **A second fault, found on the way:** an answer typed on the bench was never counted for the simulated student, though the screen says it is. It now is. The "Force" buttons always were.

## What it never opens

A Test Cycle; an assignment marked secure in any way the server's retest rule reads (`secure`, `secureMode` or `assessmentMode`); a question marked secure itself; a question in a Test, Retest or Corrections section of another assignment, or one that names such a role for itself; a question the teacher took out.

## What was kept on purpose

**Student experience is unchanged.** It takes the bench's assignment too, so the plain fix made it open on "Nothing assigned yet" in place of My Math Path. It still reads flat assignments only; its words on screen were compared before and after and are the same. Weekly Path's are too.

## Checks

| Check | Result |
|---|---|
| The two new checks on the unchanged code | both fail |
| `questionBenchAssignments.test.mjs` | 5 pass; each guard taken out fails it. The bench's rule for a secure assignment is compared with the server's on 135 combinations of marks |
| `questionBenchJourneys.mjs` (new, in CI): laptop and phone, light and dark | 56 pass; with the typed-answer fix taken out, 4 fail; with the section's role not read, 4 fail |
| Accessibility, the simulator's three screens, both sizes | 0 findings |
| Teacher landmarks | pass |
| Related tests, with the cards and "Your school" on top | 411 pass, 0 fail |
| Ledger, lint | exit 0, exit 0 |
| First load, downloaded bytes: sign-in, student Home, teacher Home | +5, -7, +12; as written, 0 on all three, so these are only changed file names |
| Full platform suite on this cut, tree `9c719b949727` | 22,722 tests, 22,720 pass, 0 fail, 2 skipped. Main has moved since, so it is cut and run again on the final queue end |

The questions are read with the app's own reader, `getStoredAssignmentQuestions`. The server's secure rule is restated and held equal by the test: importing it put 72 bytes, as written, into student Home and 161 into teacher Home.

## Not checked

A real server; a screen reader; the CI job on GitHub. A teacher who has only Test Cycles still reads "No classroom assignment exists yet": those words are as they were.

Pictures: `QUESTION-BENCH-shots/`.
