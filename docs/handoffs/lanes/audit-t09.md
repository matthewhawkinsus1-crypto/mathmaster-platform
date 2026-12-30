# Audit, track 9: full screen and a desktop-view choice on a phone

**State, 30 December 2026, 17:20 UTC: track 9 piece 1 and track 8 pieces 01 and 02 are read, built and driven. NO VERDICT YET: the whole suites are running.** Findings are below and with both lanes.

- Read: the brief, "TWENTY TRACKS", and the code the track will touch.
- Launch line read and built: `origin/claude/lane-after-release-set` at `ad2e1ba37`, tree `e0e6a530627c`.
- Sealed rig (`8590bdb9345e`) on that commit: started once, its last line was "chromium 159.0.8154.112: proved". Stopped again; the checkout is clean.

## What each engine here allows (before any change by the lane)

Measured on the sign-in page of the built app, as a touch phone, at 390 by 844, 844 by 390, 360 by 740 and 740 by 360. A probe set these by hand; the app itself offers no desktop view today.

| Engine | Full screen of the whole page | A 1280-wide page asked for by the viewport line |
| --- | --- | --- |
| Chromium 159 (phone emulation) | granted on a press, at all four sizes | taken at once, and put back at once, at all four sizes; upright the page is drawn at 0.30 (390) and 0.28 (360) of its size, sideways at 0.66 and 0.58 |
| Firefox | NOT RUN: the engine is not in this container | NOT RUN |
| WebKit | NOT RUN: the engine is not in this container | NOT RUN |

- The rig can copy an iPhone's documented lack of page full screen in Chromium (`PRETEND=nofullscreen`), and can run the Firefox and WebKit code paths on Chromium (`STANDIN=1`). Neither is that browser, and a result from them will be labelled so.
- Emulation is not a phone: whether a real phone hides its bars, or keeps the wide page after it is turned, is not shown by it.

## What the audit will look at first

- `studentFullScreen.js` calls itself the one owner of full screen in the new student view. A second owner beside it would break the saved choice.
- A secure Test has its own full screen and records leaving it (`examIntegrityLogger.js`). Neither choice may add, hide or cause such a record.
- `index.html` holds the viewport line and is loaded by everyone: with the switch off it must be the base's, byte for byte.
- At about 0.3 of its size, text and buttons in a desktop view are very small. There must be a way back that can be found and pressed at that size, and zoom must keep working.
- The phone layout's rules read the width of the page, so a desktop view changes which layout is drawn: what is typed must still be there after the change, both ways.

## Track 9, piece 1: findings (no verdict yet)

`01-PHONE-VIEW-CHOICES` `2e3c911eea30`, `02-VITE-SWITCH-LINE` `c39edd42ca90`, base `225bf1b91d64`; rebuilt trees `e494669b7b37`, `ca2b27cbcc5b`: the lane's.

Changes asked for:
1. Desktop view: "Phone view" lies over the last lines at the end of long pages, and only pinching uncovers them (Gradebook at 390, 740 and 844 wide, Students at 390 and 740). Leave room at the foot, and hold it in the walk.
2. With the switch on, a laptop leaves full screen that this code did not ask for, when the teacher's bar goes (page made full screen by other means at 1366, then "Classic view": the base stays full). No screen is known where a teacher meets it today. Leave only on a phone, with a check.
3. After "Phone view" is pressed the focus is lost. Put it on the account menu button.

## Track 8, pieces 01 and 02: findings (no verdict yet; the lanes lead asked for this audit)

`01-SWITCH-AND-GRADEBOOK` `c190adb215a4`, `02-CLASS-GRID` `0139f673ee3e`, base `ad2e1ba374aa`; rebuilt trees `b10e609fbc70`, `d9f030ad8c1e`: the lane's.

Changes asked for:
1. If the phone list's file does not arrive, the whole Class grid is replaced by the "MathMaster was just updated" page, on a laptop as well (seen at 390 and 1366). Catch it and draw nothing: the wide grid then stays. A check with the file blocked.
2. Small: a keyboard step to the newest or oldest lesson loses the focus.

## Run by the audit so far

| What | Track 9 | Track 8 | Both together |
| --- | --- | --- | --- |
| Switch off, whole build against the base | 830 files the same, byte for byte | the same | the same |
| First load with the switch on (sign-in / student Home / teacher Home) | 0 / 0 / 0 | 0 / 0 / -2 | not measured |
| The lane's browser checks, sealed rig, "proved" | 40 of 40 | 37 and 27, all | the audit's own driver only |
| Breaks by the audit's hand | 9 unit, 3 browser, all red | 7 unit, 3 browser, all red | |
| Lint; switch ledger; `switchLedger.test.mjs` | 0; 0; 14 of 14 | 0; 0; 14 of 14 | lint 0 |

- Track 8, switch on, at 601, 768 and 1366: Gradebook and Class grid are the base's to the pixel. At 390 and 360 with the browser's text at 200%: nothing slides sideways.
- Both on: desktop view turns the phone layout off; coming back brings it back with the lesson that was chosen.
- They meet in one place in the files: one line each on the page of switches conflicts. Keep both rows.
- The audit's own driver used the app with made-up in-memory data. What a browser really fetches at opening with a switch on is not counted yet.
- NOT RUN: Firefox, WebKit, any real phone. The other browser jobs the planner names for these files.
