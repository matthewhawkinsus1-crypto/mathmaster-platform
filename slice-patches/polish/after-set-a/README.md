# Polish rows 22 and 46 on the firm base

**Row 48 is cut again and lands later: [after-row-639](../after-row-639/README.md).** The 48 cut that was here (`cd1049222b12045c`) is withdrawn; what is said of 48 below is about that cut.

Base: tree `62ee00308b54` (main after polish set A, with #993 and #994). They go in after teacher Home 1 to 8; each also stands alone.

| Row | File | sha256 (first 16) | On the base | After Home 1 to 8 | After all of this lane |
|---|---|---|---|---|---|
| 22, a Live Challenge with few players ends without an almost empty podium | `22-small-podium.patch` | `3f9ce90ed1584572` | `a9ab3317d27a` | `bf82f3204a1e` | `970f9adf1a5a` |
| 46, a second lesson on one day is one line to open | `46-second-lesson.patch` | `9898904652b8804c` | `51e553db5eaf` | `d9aa47301277` | `19668bcce464` |

All three show in both teacher views and were approved in Q347. What changed since that cut:

- **22 and 46: nothing in the program.** Ledger records were joined, and in 46 one made-up lesson list for the browser tests.
- **48: one join in the program.** Set A shows what a student who left a lesson had answered, on the line that otherwise says "No assignment open". Row 48 takes that line away, because the name row already says it. Now the line shows only for a student who left with work answered. A new test holds it and is red without the line. Every other student's card is as approved.

Checks: ledger 0 for each, lint 0, 1,557 related tests passed, 0 failed. No test is removed. First load, all three together, bytes as written / as downloaded: sign-in 0 / 0, student −2,722 / −465, teacher Home −1,970 / −110. No full suite was run, as the lead asked. The new cuts have not been audited.
