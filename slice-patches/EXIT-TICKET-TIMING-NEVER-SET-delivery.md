# Exit ticket timing nobody set

From audit four on ROW-405. Lands with ROW-405 or before it. No server change.

**For the owner:** on an older lesson where nobody ever set the exit ticket's timing, Assignment Review now shows the timing as on, which is how it already runs. Saving no longer turns it off by itself.

| | |
| --- | --- |
| Patch | `EXIT-TICKET-TIMING-NEVER-SET.patch` |
| sha256 | `b6f7905ccd434aa9ea78e262222680bebd8541f6c016d711441bdeb05a708145` |
| Base | `main` `c31cb695c453` |
| Resulting tree | `50dac958dcdd387bc918b827d6ab931b862a0866` |
| Changed | `TeacherWorkspace.jsx`, `workspaceAssignmentActions.js`, new `src/platform/assessment/exitTicketTimingSetting.js` |

**Cut again** from `75c30ecd` (base `5e709c6d28ac`), which audit four took. Main's Review guard (Q280) changed two switch-ledger records it writes to, so it no longer applied. Every changed line of code, test, workflow and note is the same; only the ledger records were made again. The integrator, 16:29 UTC: the owner said yes (Q315), which is now in the ledger records and the note. Its bytes grew a little on the new main. The integrator, 16:56 UTC: the owner accepts up to 120 on student Home and 420 on teacher Home, downloaded (Q320); above that it goes back to the owner.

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
- On the new base: 1,198 related tests pass, the browser check above passes, and so does the Review guard's own (`setupGuardJourneys.mjs`). Ledger exit 0, lint 0.
- First load, compressed / written: on main `c31cb695c453`, student Home +75 / +98 bytes (3,866 left), teacher Home +368 / +496, sign-in +3 / 0. The written bytes have been the same on every base; the compressed ones were +32 and +295, then +36 and +329, because the names of the built files change.
- Full platform suite, this cut with row 494 and the CI check, tree `f4473536bb5f`: 22,455 tests, 22,453 pass, 0 fail, 2 skipped.
- Full platform suite, on the earlier cut: 22,221 tests, 22,219 pass, 0 fail, 2 skipped (the two always skipped).
- Firestore reads added: none. No stored lesson is changed.
- ROW-405 as now cut, ROW-480 and the count script all apply on top.

## Not covered

- Lessons already saved as "off" without a choice stay off. Nothing stored says which they are; `REPORT-EXIT-TICKET-TIMING-OFF.patch` counts them.
- Three places still read a missing setting as off: the "exit ticket today" list filter (`assignmentSmartViews.js`), the reopened exit ticket notice (`useTimedSectionReminders.js`) and `StudentDolRecoveryRow.jsx`.
- The Warm-Up's day has the same "fills in today" habit in Review. Not changed.
- Dark mode, a screen reader, a real server.
