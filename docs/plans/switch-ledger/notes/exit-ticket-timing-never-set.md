# Exit ticket timing nobody set (audit four on ROW-405)

Box **a**, a visible change with no switch. Owner's yes: Q315, 23 December. It lands with ROW-405 or before it.

**What was wrong:** an older lesson can have no exit ticket timing setting at all. The server and the student's timer treat that as **on**. Assignment Review showed the box unticked, and saving anything there stored **off**, which no teacher had chosen. The server ignores "off" today, so little happened. With ROW-405, such an exit ticket would stay open until the lesson's last deadline.

**What changes, for a teacher:** on such a lesson the "DOL timing" box is ticked, and it shows the day the timer already uses. Saving without touching the box leaves the setting unset. Unticking it stores "off", as a choice.

**What does not:** a lesson with a stored on or off opens and saves as before. No stored lesson is changed by this patch. A lesson already saved as "off" without a choice stays off: nothing in it says which it was. `scripts/report-exit-ticket-timing-off.mjs` (its own patch) counts them.

Held by `tests/platform/exitTicketTimingNeverSet.test.mjs` and `tests/browser/teacherWorkflow/exitTicketTimingNeverSet.mjs`.
