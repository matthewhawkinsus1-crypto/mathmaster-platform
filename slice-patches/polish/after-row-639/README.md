# Polish row 48: the live room is calm while a class settles in

`48-settling-in.patch`, sha256 (first 16) `d8c6e687226f0980`. Approved in Q347, both teacher views.

**Order:** the firm base `62ee00308b54`, the screens lane's ten, LIVE-TILE-MATH, the Live Challenge lane's rows 638 and 639 (`2a5a9fee2179`), rows 22 and 46 (`3fb9e92f5e11`), then this: `62e141cce964`. It needs 46 in first, for one shared ledger file. Rows 638 and 639 are still being audited; if either file changes, this one is checked again.

**One rule, not two.** Row 638 decides who "needs a look". This patch asks that same rule who is excused, and gives them the calm card. The line above the cards, the Attention tab and the red cards now always give one number. The earlier cut had a clock of its own.

**What a teacher sees that differs from the earlier cut:** before the bell, "Not started" is red as it is today, not calm. Row 638 counts it that way. From the bell to five minutes in it is calm, as approved.

With nothing for the class to open, or a Test going on, the card says that (row 459, Test tiles), in the first minutes too. A student who left a lesson keeps their line.

**Two browser journeys changed**, `leftTheLessonJourneys` and `morningAfterJourneys`. They counted the card's second "Has not started", which this patch removes. They now ask for "Not started" exactly once on a card, and eight times for eight students. The earlier cut would have stopped `leftTheLessonJourneys` in CI.

**Audit eleven, 24 December: take, with the owner's yes.** Trees confirmed, both journeys found stricter and not looser. Still to come: a full run, when the lead names one, and the owner's word on the minutes before the bell.

**Checks.** Ledger 0; lint 0; related tests 1,453 passed, 0 failed, then 218 passed, 0 failed after the last journey change. A new `settling` journey passes at both sizes, light and dark. The whole parity suite, morning after, left the lesson, Test in class, live tile maths and the main teacher journeys pass. Each of the 10 faults tried turns a check red, the two that stayed green for audit eleven among them. No test is removed. First load, as written / as downloaded: sign-in 0 / 0, student -1,772 / -342, teacher Home -1,208 / -136. No full suite was run: none has been named.
