# Home says when late answers are checked: why each hunk has its box

Lane `claude/lane-new-teacher-first-day`, track 2 of Q691; polish note P83 (a new teacher's first hour), what #991 left. **No switch: every teacher in the new view sees it, so box (a), and it needs the owner's yes.**

While a class is in session the new Home does not ask the server for late answers, and its Grading card said "No review, question or retest waiting" and no more. It now adds "Late answers are checked after class". Nothing new is asked, and no count is given that was not read. Held by `tests/platform/newTeacherViewLateAnswers.test.mjs`, where one expectation is changed: in class the card said nothing of late answers, and now says exactly that.
