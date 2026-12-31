# The closed screen can come up to a minute late: a finding, for the lane that holds the closing screen

Switched off as shipped, so no student or teacher meets it today. Found 31 December 2026, from `maintenanceNotice.mjs`,
red twice in this lane's runs (`waiting for dialog[data-maintenance="closed"]`, once on the phone, once on the laptop).

**Where:** `look()` in `src/platform/maintenance/maintenanceWatch.js`. It reads the time once to say which phase it is, and
again, after `onView`, to set its next timer; a wait that is no longer above zero is left out of the list. The page's idea
of the server's time can end in half a millisecond (`(sent + clock()) / 2`), and the browser drops the half from a timer.
So the timer can fire half a millisecond before the closing: "not closed yet", then the second reading is past the
closing, the closing is left out, and the next look is `LOOK_EVERY_MS` later, 60 seconds.

**Shown two ways:**

- `node show-it.mjs <checkout>`: a clock moved by hand. On time: closed at 0 ms. A timer 1 ms early with the clock
  moving during `onView`: closed at **60,000 ms**.
- The file itself in Chromium, 100 closings each, `onView` made to take 0.6 ms: not closed 0.3 s after the time in 1 (the
  answer took 0 ms), **33** (1 ms), 0 (2 ms), **35** (3 ms). With one reading of the clock used for both: 0, 0, 0, 0.

**The mend tried there:** in `look()`, `const at = now()` once, `maintenanceStateOf(known, at)`, and `at` in place of the
three `now()` in the list of waits. Not cut as a patch: the file is another lane's. The return time is in the same list,
so the asking at reopening can be late the same way.

**What it means for CI:** `maintenanceNotice.mjs` will be red now and then, in whichever job runs it, until this is mended.
