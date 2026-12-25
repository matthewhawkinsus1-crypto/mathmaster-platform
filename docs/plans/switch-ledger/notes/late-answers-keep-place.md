# The late answers list keeps the teacher's place (lane: accessibility review, P63 and P74)

Box **a (the owner's yes)**. HELD. No switch, and no word on the screen changes.

**What was wrong:** after each decision, by mouse too, the page jumped up to the message above the list, and on a long list the next student was out of sight. With the page at its top, the list closed up instead, and the next student's "Count them" came under a still mouse: one more click, too slow to be a double click, counted another student's answers. "Do not count" gave its place to the question, and at some widths "Yes, do not count" came where it had been: two slow clicks answered their own question. When the class was changed while a decision was being saved, the last class's list was drawn under the new class. And every row's two buttons were called the same, with nothing to say whose answers they were about.

**What changes:** under a row is its own line: the question, and then what happened. The row keeps its two buttons while the question is open. A line that closes, and a row that goes, leave their room until the class is changed or the page is left, so no other row moves up under the mouse, the page stays where it is, and the next Tab is the next student's button. "Checking for late answers…" is not shown while the list is read again after a decision, as it pushed the list down. A new class starts with its own list and nothing said. A screen reader reads the student and the lesson after the name of "Count them", "Do not count" and "Yes, do not count".

**What does not:** what is sent for a decision, the words, and the names of the buttons.

Held by `tests/platform/lateAnswersKeepPlace.test.mjs` and steps in the late answers journey of `tests/browser/teacherWorkflow/newTeacherViewParityJourneys.mjs`, which CI runs (both red without the change). The steps that journey had are unchanged.
