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

**What it means for CI:** `maintenanceNotice.mjs` will be red now and then, in whichever job runs it, until this is mended.

## The mend (31 December, 01:54 UTC; the lanes lead gave this lane the file for it)

`MEND-CLOSED-SCREEN-AT-ITS-TIME.patch`, sha256 in `SHA256SUMS`, plain `git am`. Four files: `maintenanceWatch.js`, its unit
tests, its ledger record and note. **No switch changes: `SHOW_MAINTENANCE` stays off.**

- **One reading of the clock** in `look()` serves the phase, what is shown, the asking and the next timer. A wait at or
  under zero is still left out of the list, and must be: it is a moment this same reading has already seen and acted on
  (the closing, for as long as it is closed). What could be lost between two readings no longer can.
- **The wait is rounded up**, so the browser's timer does not come before its time.

| On | Tree after |
| --- | --- |
| the launch list's fourth step `d2941fbe7e47` | `73e03b8511ff4e6d800d963671ea995c5d689422` |
| track 3's end `aba2c5f81edc` | `9986f22b019def007a6f9a7ff66d3862d146fadc` |
| this lane's end `c255582ebd75` | `89cac9dbfb8ae5dac95ef1b4d834cf02a66bb330` |
| that end, then WORKFLOW-01 to 04 and the two split files (`e9e3b2972cc9`) | `b01c69d72b7cc44cbbb5401916b09baaa6edef64` |

**Not on main `666581f983f9`:** main has no `maintenanceWatch.js`; it comes with the launch list. So there is nothing there
to mend yet.

**Checked**

- The new unit test failed first, then passes: 24 closings (both kinds, the answer taking 0 to 3 ms, the screen 0 to 3 ms)
  closed within 10 ms of their time and opened, or said they were late, at the return time; and a timer 1 ms too early
  costs 60 ms at most. No older test's words or limits changed; their made-up page has three more settings, off unless asked for.
- Broken on purpose, each red: not rounded up; the closing read again; the return time read again; the phase read apart;
  the asking read again; the view's own reading.
- The mended file in Chromium (`in-chromium.cjs`), 100 closings each at 0, 1, 2 and 3 ms: **0, 0, 0, 0 late** (1, 33, 0, 35 before).
- `show-it.mjs`: 0, 49 and 50 ms (0, 49 and 60,000 before).
- With the switch off, the built site is byte for byte the same: 746 files.
- 278 unit tests in files that name the closing or the ledger: none red. Lint 0. Ledger from `23f5bdcca`: 0.
- **Audit: TAKE** (`docs/handoffs/lanes/audit-closed-screen.md` on `claude/lane-audit-t15c`).
- Browser job `pass3-student-screens`, divided, on `b01c69d72b7c`: 10 of 10 steps, `maintenanceNotice` among them.
- **The whole suite and `tests/tools`, on `b01c69d72b7c` (31 December, 02:11 to 03:13 UTC): 28,695 run, 28,693 pass, 0 fail, 2 skipped** (platform 26,484, tools 2,211). Lint 0.

## WHICH FILES, BY WHAT IT LANDS WITH (31 December, 08:40 UTC)

The "0" above is counted from `23f5bdcca`, so it holds only when the launch list and the mend go to main **in one landing**.
Counted from a main that has the closing piece already, the mend alone is red: 6 hunks with no box, 1 record gone.

| Landing | Take | Ledger, one step |
| --- | --- | --- |
| in one landing with the closing piece | the mend alone | 0 from `23f5bdcca` |
| after the closing piece is on main | the mend, then `MEND-RECORDS-ONLY-FOR-A-LANDING-OF-ITS-OWN.patch` | 0 from `d2941fbe7e47`, `aba2c5f81edc` and `c255582ebd75`, each |

With the records file: `d2941fbe7e47` to `0d5f4f93cbf8`; `aba2c5f81edc` to `0c5e56f37e1c`; `c255582ebd75` to `2b1dbd216551`. It
changes one ledger record and nothing else. Never both ways: in one landing with the closing piece the records file is red.

**Audit of the records file: TAKE** (the same page as the mend's, 31 December, 08:45 UTC).
