# Audit: the closed screen comes at its time

**Read:** 31 December 2026. `MEND-CLOSED-SCREEN-AT-ITS-TIME.patch`, sha256 `7eb60732cdd7`, on `claude/lane-polish-student-screens` at `d530909116`, folder `slice-patches/student-screens/finding-closed-screen-a-minute-late/`. The switch, `SHOW_MAINTENANCE`, stays off.

## Verdict: TAKE

No change is owed. **Owed before READY:** the whole suite and `tests/tools` on the tree it lands on, and `maintenanceNotice` green in the browser job the lane is running now.

**What it mends:** the page read the clock twice, once for what shows and once for its next timer. A closing between the two was missed, and the closed screen came a minute late. Now one reading serves both.

| Goes on | Tree after, rebuilt here |
| --- | --- |
| `d2941fbe7e47` | `73e03b8511ff` |
| `aba2c5f81edc` | `9986f22b019d` |
| `c255582ebd75` | `89cac9dbfb8a` |
| `c255582ebd75` with the CI files, `e9e3b2972cc9` | `b01c69d72b7c` |

## What I ran

- **1,500 closings drawn at random** in the test's own made-up page: a wrong device clock, half milliseconds, slow answers, a slow screen, early timers. Where the page had asked the server before the closing, the closed screen comes at most 52 ms late; before the mend, up to 60 seconds. A page opened just before a closing waits for its own drawn asking time, up to 10 seconds, as designed. The return time is kept in all.
- **The lane's own check in Chromium,** 100 closings at each of four answer times: none late.
- **Six breaks of mine, each red:** the closing, and the return time, each read again; the timer not rounded up; the asking and the phase each at another moment; moments already past kept in the list.
- **129 of 129** tests in the 13 files that name the maintenance parts or the ledger. No older test's words or limits changed. Lint: no error. Ledger 0, from main `23f5bdcca`.
- **Switch off:** the built site is the same, byte for byte, 748 files, on `b01c69d72b7c` and on the tree before it.

## The question the lane asked

Moments at or before the reading are still left out of the waits. **That is right.** The phase changes at a moment, not after it, so a moment equal to the reading has been acted on in the same look. Kept in, they would wake the page every 50 ms while it is closed, and eight tests go red.

## Not run

The whole suite, `tests/tools`, the browser jobs, Safari, Firefox.
