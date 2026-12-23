# Exit ticket timing nobody set

From audit four on ROW-405. Lands with ROW-405 or before it. Waits for the owner's yes. No server change.

**For the owner:** on an older lesson where nobody ever set the exit ticket's timing, Assignment Review now shows the timing as on, which is how it already runs. Saving no longer turns it off by itself.

| | |
| --- | --- |
| Patch | `EXIT-TICKET-TIMING-NEVER-SET.patch` |
| sha256 | `75c30ecd5ad7be8f20aae3ed7cbe9b0ebda36db58692682018569c83154bd958` |
| Base | `main` `5e709c6d28ac` |
| Resulting tree | `b4f0d1086f6a6a9d10c4085694c9eb903aa23be3` |
| Changed | `TeacherWorkspace.jsx`, `workspaceAssignmentActions.js`, new `src/platform/assessment/exitTicketTimingSetting.js` |

## Never set stays never set

The server and the student's timer both read a missing setting as **on**. Saving it as never set therefore changes nothing for students, and does not record a choice nobody made. Saving it as "on" would time it the same, but would look like a choice.

| An older lesson, Review opened and saved untouched | main | with the patch |
| --- | --- | --- |
| The box | unticked | ticked |
| Stored | `enabled: false` | still unset |
| Exit ticket day, when the lesson has none of its own | today | the day its timer already uses |

The day matters because Review used to fill in today, which moves the timer. Unticking still stores "off", and ticking a stored "off" stores "on".

## The other case audit four named

A lesson published without an exit ticket stores "off", and would keep it if it gained one later. I read the Question Editor, the Honors swap and the question copy, and found no way in the app for a published lesson to gain an exit ticket: each keeps the question's own section. So nothing is changed there. Leaving it unset instead would do harm: for a practice-only lesson, the mastery code reads a missing setting as "one question is the exit ticket".

## Checks

- `tests/platform/exitTicketTimingNeverSet.test.mjs`: 4 pass. Four faults planted one at a time, each red.
- `tests/browser/teacherWorkflow/exitTicketTimingNeverSet.mjs`, the real Review at 1366 and 390: 16 checks pass. With main's two files back: 10 findings.
- Audit four asked for the browser driver to run in CI: it is now a step in `student-teacher-journeys.yml`, the only change since `617aea7a`.
- 313 related tests pass. Ledger exit 0, lint 0.
- First load, compressed / written: student Home +32 / +98 bytes (7,087 left), teacher Home +295 / +496, sign-in -6 / 0.
- Full platform suite: 22,221 tests, 22,219 pass, 0 fail, 2 skipped (the two always skipped).
- Firestore reads added: none. No stored lesson is changed.
- ROW-405 as now cut, ROW-480 and the count script all apply on top.

## Not covered

- Lessons already saved as "off" without a choice stay off. Nothing stored says which they are; `REPORT-EXIT-TICKET-TIMING-OFF.patch` counts them.
- Three places still read a missing setting as off: the "exit ticket today" list filter (`assignmentSmartViews.js`), the reopened exit ticket notice (`useTimedSectionReminders.js`) and `StudentDolRecoveryRow.jsx`.
- The Warm-Up's day has the same "fills in today" habit in Review. Not changed.
- Dark mode, a screen reader, a real server.
