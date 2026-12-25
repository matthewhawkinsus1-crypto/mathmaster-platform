# Taking out a lesson's last exit ticket turns its timing off (lane: polish fixes, assignments and Library)

Box **a**, a visible change with no switch, and new words. **Waits for the owner's yes.**

**What was wrong:** a teacher could take out a lesson's last exit ticket question in the question editor, and its exit ticket timing stayed on. The timer then timed another question: in the 3x3 Systems lesson Practice 1 was locked for students until the last minutes of class, then opened as a ten-minute exit ticket. Nothing told the teacher.

**What changes:** the save turns the timing off, and says: "Exit ticket timing is off. This lesson no longer has an exit ticket (DOL), so its timing is turned off; if you add one back, turn the timing on again in Review / Edit Setup."

The same on every save from the editor: also one that changes a grade weight or carries a live repair, which then says both things. A student who is in the exit ticket as the teacher saves is moved to the lesson's last question that is left, as before; the timer band and the "exit ticket is open" banner go.

**What does not:** a lesson that keeps an exit ticket question; an older lesson with no exit ticket section, which may time one question on purpose; the timer itself, and grading. A lesson already left this way before this change stays so until its setup is saved again.

Held by `tests/platform/exitTicketTimingAfterEdit.test.mjs`.
