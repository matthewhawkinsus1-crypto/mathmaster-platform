# Switch ledger notes: LATE-ANSWER-MOVES

Box (a): the owner's yes to Q450. An answer that arrived after the close and waits for a teacher goes with its
student when the student changes class: to the teacher of the class they are in now, and to the administrator when
they are in no class. Before, nobody could decide it.

The receipt is not moved or rewritten. It keeps the class it was held in, and `reviewLateAnswers` reads the
student's class each time (`functions/lib/lateAnswerClasses.js`), so answers already waiting are covered too. No new
collection, rule or index. The class is checked again in the transaction that decides.

Counting is judged by the class the answer was held in: who was given the assignment, its open sections, the
question's version, an extra DOL try. A Practice Pass used in either class excuses Practice. The review on the
receipt names the class and the person that decided.

A page sends the ids of its own students in its classes, and the server shows only students whose class now is one
the caller teaches. The server does not read the roster itself, which would cost a read for each student each time.
A class with no teacher, or one that no longer exists, is treated as no class: only the administrator may ask.

**The teacher sees** the same list. A row that came with its student says "from the class they were in before", and
the administrator's says "not in a teacher's class now".

Limits: a student in an archived class is listed to nobody until they are moved, and neither is an answer whose
student no longer has a roster row (a merged account's old id). The answer is kept in both.

Box (d): row 581. "Do not count" asks first, and a second Enter was taken as the yes. The question now puts focus on
Cancel, and a held Enter or the second click of a double click answers nothing. After a decision, focus goes to the
line that says what was decided.
