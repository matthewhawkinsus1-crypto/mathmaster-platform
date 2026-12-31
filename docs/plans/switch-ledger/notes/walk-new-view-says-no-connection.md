# The new student view says when the connection is gone

Box **b**: loaded only by the new student view, whose switch (`NEW_STUDENT_VIEW`) is off. Nothing changes for any school today, and today's student view is as it was.

Where: new student view, laptop and phone. With no internet and nothing waiting to be sent, nothing said so until the student pressed Submit; on a laptop the top bar went on saying "✓ Saved". While the browser reports it is offline the view now says "No internet connection", and stops by itself when the connection is back:

- in the top bar's save place. What the bar says of work that is waiting, or that needs the student, stays as it is;
- with the due time in a question's strip, where the top bar is not drawn: a phone, a short window, full screen.

**The page can move down when the connection drops, and back up when it returns.** On a laptop nothing moves (1366x768, 1000x700, 683x384). On a phone the top bar has no line for "Saved", so on Home and the other pages it grows by the message's own line, 33 to 38 pixels. In a question the words stand beside a short due date and nothing moves; beside a long one ("Your due date: Dec 18, 2026, 11:59 PM") they take a second line, 17 pixels, 20 with larger text. At 820 pixels wide with larger text the top bar grows 48.

A secure Test draws no top bar and is not changed.

**Held by:** two new tests, in `tests/platform/newStudentViewFrameRoutes.test.mjs` and `tests/platform/studentQuestionFrame.test.mjs`; each fails without the change. No check that was there is changed.
