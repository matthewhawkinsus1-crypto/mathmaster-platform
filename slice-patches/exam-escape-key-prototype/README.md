# Prototype: one Escape closes the calculator and does not leave the Test

**Not for merge yet.** `EXAM-ESCAPE-KEY-PROTOTYPE.patch`: sha256 `736980f7c897d701fb605837a9c11f28705e10e79184c312f80fb7c9666f722e`, on `5083a3cd6`; with it, tree `2a7df6be32739c6464d2c3db6b28bb982d709c9a`. WCAG 2.1.1 (use by keyboard). It changes a secure Test, so it needs the owner's own yes (ledger box (a)).

## Today

In full screen the browser keeps Escape for itself. A student who presses it to close the calculator leaves full screen, is counted (1 of 3), and the calculator stays open. Picture: `today-above-prototype-below.png`, top row.

## The change

After full screen opens, the page asks the browser for the Escape key only (`navigator.keyboard.lock(['Escape'])`), and gives it back when the Test ends or is left. One small new file, `examEscapeKey.js`; two places in `SecureExamContainer.jsx` ask. The counting code and the server are not touched.

## What happened, with real key presses

| The student | Today | Prototype |
|---|---|---|
| taps Escape, calculator open | leaves full screen, counted; calculator still open | calculator closes; full screen stays; not counted |
| taps Escape, nothing open | leaves, counted | nothing happens |
| holds Escape 3 s | leaves, counted | leaves, counted |
| presses F11 | leaves, counted | the same |
| opens a new tab or a new window | counted | the same |
| leaves three times by holding Escape | not run | the Test pauses |

A 1.4 second hold did not leave; 2.5 seconds did. With a calculator open, a hold also closes it.

**What the browser shows.** Today: "To exit full screen, press Esc". Prototype: "To exit full screen, press and hold Esc". It showed on entering full screen, and again while Escape was held. The browser asked no permission.

**No keyboard lock, or the browser refuses it:** the same as today (three cases tested).

**Can a student hide a departure?** None found. Full screen, focus and tab changes are still counted by the same code, which does not know about the lock. The one thing no longer counted is a tap of Escape, and that no longer leaves.

## Not tested

- **A Chromebook.** This was Chrome for Testing 159 on Linux. ChromeOS handles some keys itself.
- **A managed session or a kiosk session.** The desktop browser's `--kiosk` switch gave the same results, but that is not a ChromeOS kiosk. Whether a school's policy can block the lock is not known.
- **The permission question.** Google's pages disagree: some say Chrome asks permission from version 130 or 131, another says that was not launched. If a browser does ask, a question would appear as the Test starts, and it might itself count as leaving the window.
- Firefox and Safari. Switching to another program.

One try on a school Chromebook, in the way students really open a Test, should come before a yes.

## Does a departure record its cause today?

No. The record holds the kind ("full screen was left"), a fixed sentence and the time. Escape, F11 and any other way out look the same. So past Escape departures cannot be counted; the number of "full screen was left" records is only the most it could be. No production data was read.

## Tests

- New: `tests/browser/secureExamEscapeKey.mjs`, passed 8 times in a row, and fails on the old code. It needs Xvfb and python3, because the test tool's own key presses skip the browser's Escape. **It is not in the automatic run yet.**
- `secureExamNavigation.mjs`: 610 passed, 0 failed. Secure exam platform tests: 123 passed, 0 failed. Lint and ledger pass. First load unchanged.
- Not run: the full platform suite.
