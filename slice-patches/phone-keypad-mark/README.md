# On a phone, the number keypad opens on a tool's number box again

**NOT APPLIED. Not audited. Goes out with trial 57h, never after it.**

- **File:** `KEEP-THE-KEYPAD-MARK.patch`, sha256 `fa6c699f3fd863e10e5c1c312d2582c78a4fd52da8f9cb815f5008750be47b9d`.
- **Base:** the launch line's posted end, tree `d2941fbe7e47` (`0efb9ca4b`). **Tree after:** `d89425234025`. Ledger 0 from `23f5bdcca`, main.
- On track 3's end one ledger record (`MobileViewportContainer.jsx.json`) needs joining; the source goes on as it is.
- **No switch. No server function.**

**What was wrong.** A phone shows MathMaster's own keypad for boxes that carry a mark. When the question's frame is set up again it took that mark off every box, also off boxes that brought it. The tools' number boxes were found again by their type. Trial 57h made them text boxes, which are known by the mark alone, so the keypad did not open on them.

**What changed.** `MobileViewportContainer.jsx`, three lines: a box that came with the mark keeps it.

**When it happens.** Seen on the sealed rig in the development build, which sets every frame up twice. In a built site the screen must go from phone size to wide and back, as when a large phone is turned. That is by reading; it was not run.

**Ran.** `tests/browser/teacherWorkflow/resizeLoopJourneys.mjs`, unchanged, at 390 by 844 with touch (job `pass3-student-journeys-2`):

| Tree | Keypad opened | Whole driver |
| --- | --- | --- |
| posted end `d2941fbe7e47` | 0 of 3 | red |
| track 3's end `88ea35479521` | 0 of 3 | red, twice |
| posted end with this change | 3 of 3 | green |

Near tests: 332 of 332 in the 40 files that name the frame or the number box, `switchLedger` among them. Nothing outside was reached.

**Not run:** the whole suite, first load, other browser jobs, a real phone, a turned phone in a built site.
