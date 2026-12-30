# Audit, track 9: full screen and a desktop-view choice on a phone

**State, 30 December 2026: ready, waiting for the lane's first piece.** No verdict has been given.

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
