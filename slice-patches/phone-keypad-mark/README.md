# On a small tablet, the number keypad opens on a tool's number box again

**NOT APPLIED. Not audited. To land with or right after trial 57h.**

- **File:** `KEEP-THE-KEYPAD-MARK.patch`, sha256 `af28d6324600c980b66dd291e05068b550b1dda79cf0025a50de86b54af21095`. Withdrawn: `fa6c699f3fd8`, the same change with no unit test.
- **Base:** the launch line's posted end, tree `d2941fbe7e47` (`0efb9ca4b`). **Tree after:** `9e91f66743f4`. Ledger 0 from `23f5bdcca`, main.
- **On track 3's end** (`aba2c5f81edc`): `on-track-3/KEEP-THE-KEYPAD-MARK.patch`, sha256 `b3fa0cc64b9b623a3acefef8177c1a7cbcd079e865ab0ccd698da920be1d922f`, to `a597381fe14b`. The same source and tests; one ledger record joined. Use one or the other, never both.
- **No switch. No server function.**

**What was wrong.** A phone-sized screen shows MathMaster's own keypad for boxes that carry a mark. When the screen stops being phone-sized, the question's frame took that mark off every box, also off boxes that brought it. The tools' number boxes used to be found again by their type. Trial 57h made them text boxes, which are known by the mark alone, so the keypad did not open on them again.

**What changed.** `MobileViewportContainer.jsx`, three lines: a box that came with the mark keeps it.

**Can a student meet it? Yes, on a small tablet.** In a built site, on the sealed rig, with touch:

| Screen | Without the change | With it |
| --- | --- | --- |
| 768 by 1024, turned to 1024 by 768 and back | the keypad does not open again; the device's own keyboard would | it opens |
| 390 by 844, turned and back | it opens | it opens |

A phone stays phone-sized when it is turned, so it is not touched. The check is `turned-screen-check.mjs` here; it is no part of the patch.

**Tests.** Each red without the change:

- `tests/platform/numberEntry.test.mjs`, one new test: the frame's own effect, as it is written, on made-up boxes, set up twice.
- `tests/browser/teacherWorkflow/resizeLoopJourneys.mjs`, unchanged (job `pass3-student-journeys-2`): 0 of 3 keypads on the posted end and on track 3's end, 3 of 3 with the change. The development build sets every frame up twice, which is why it is red there at 390 by 844.

**Ran.** Near tests: 333 of 333 in the 40 files that name the frame or the number box, `switchLedger` among them. Lint clean. Nothing outside was reached.

**First load:** 0 / 0 / 0, names held still.

**Audit:** TAKE, with nothing owed now.

**The whole suite with `tests/tools`,** on `9e91f66743f4`, 31 December, 03:23 to 04:31 UTC: 28,358 tests in 3,012 files (164 of them `tests/tools`), 28,356 pass, 0 fail, 2 skipped as before; lint 0.

**Not run:** other browser jobs, a real tablet.
