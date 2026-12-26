# An exit ticket whose timing is off is not closed before the bell (polish walk row 405)

Box **a**, a change with no switch. It touches what counts. Owner's yes: Q327, 23 December. **It needs a deploy of the functions.**

**What was wrong:** a teacher could turn an exit ticket's timing off, and the student's page then showed no closing time. The server closed it all the same, five minutes before the bell (or as the lesson sets). An answer the student had chosen but not submitted was handed in and marked, and the exit ticket's grade for the day was made final, with questions not reached counted as 0.

**What changes:** with the timing off, the exit ticket closes when the lesson does, as Classwork does. An answer chosen and not submitted is handed in then. This is one condition in `resolveAuthoritativeClose` (`functions/shared/sectionDeadline.mjs`).

**What does not:** an exit ticket with its timing on, or never set. A teacher's own close, early opening, added time or reopening: each turns the timing on. Recovery's rules; but Recovery for an untimed exit ticket now waits for the end of the lesson's day, where it could start at the usual close. Grades already made final this way stay as they are.

Held by `tests/platform/exitTicketTimingOffClose.test.mjs`.
