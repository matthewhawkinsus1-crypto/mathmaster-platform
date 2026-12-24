# Each reading of the colour-alone driver has a time limit of its own

**Second cut. Take this one:** `slice-patches/colour-alone-reading-has-its-own-time-limit-2.patch`
sha256: `f60cb1fee480b00b5d49439cef599417baadd145ba1f7bb71ffa3a91a679494a`
Base: main `df50a21a8c9c63e1d60e53d56339f216e6e459f3`
Tree after: `7a8e1b7065e859352a04f042af265de200d66060`
Tests only: one browser driver, one new helper, one new platform test.

The first cut (`…-limit.patch`, sha256 `d4c2776c3ab9…037a`, tree 35125c60228b):
audit four, TAKE WITH CHANGES. Five minutes judged right. Two things were owed,
and both are in the second cut:

1. **Opening the window was outside the limit.** `browser.newContext`,
   `context.route` and `context.newPage` have no limit of their own. Audit four
   held `newPage` at phone, light: six readings, then silence for 552 s. That is
   what #971 looked like, so its stall may well have been there. They are now
   inside the reading's limit, under the step "opening the window".
2. **A close that failed was hidden, which was looser than main.** With
   `context.close` made to throw after a good reading, main exits 1 and the
   first cut passed. Now a window or browser that fails to close, or does not
   close in 30 s, is a failed reading by name ("its window failed to close"),
   unless that reading has already stalled.

Checks on the second cut:
- In the browser, unplanted: 13 readings, passed, 67 s.
- `newPage` held at phone, light, limit shortened to 25 s: "FAIL phone light:
  phone light did not finish in 25 s (it had begun: opening the window)", run
  stopped, exit 1, 58 s.
- `context.close` throwing after a good reading at desktop, dark: "FAIL desktop
  dark: its window failed to close", the other readings still run, exit 1.
- Platform test 14 of 14; 67 of 67 with the other tests that read the driver;
  lint 0.
- Eight more planted faults on the two changes: 7 of 8 red at first. The green
  one (a `route` call left un-awaited) showed my test counted the call and not
  its `await`; the test now holds the `await`, and that fault is red.
- Worth knowing, from audit four: a stopped driver does not die on SIGTERM,
  because Playwright takes the signal; only kill -9 ends it.

The rest of this page describes the first cut; what it says still holds, but
for the two points above.

## What happened

On pull request #971 the job "Theme Readability Certification /
browser-readability" was cancelled by its 30-minute limit. Its step "Lines and
levels are told apart without colour" (`tests/browser/colourAloneCues.mjs`)
printed its sixth reading and then nothing for 24.6 minutes. The same step
takes 43 seconds on main. On #971's own head it passed here 3 of 3.

Every wait in the driver that I can see has a limit. The stall was in a call
that has none: opening the next page, or a read inside it. The log could not
say which, nor which reading. And a cancelled job is not a failed one: steps
that run "on failure" do not run.

The cause of that one stall is not found. This makes the next one short and named.

## The change

- `tests/browser/support/readingLimit.mjs` (new): `withinLimit(label, work,
  { limitMs })` runs one reading and, if it has not finished, fails with
  "phone light did not finish in 300 s (it had begun: reading the page without
  colour)". `closeWithin` closes a context or browser that may itself be stuck.
- `colourAloneCues.mjs`: both kinds of reading run inside the limit and name
  their steps as they begin them. A stalled reading is a failed reading in the
  report; the run stops there (a browser that stalled is not read again), exits
  1, and leaves even if the browser will not close.
- The limit is five minutes for one reading; a reading takes about four
  seconds. `COLOUR_ALONE_READING_LIMIT_MS` can shorten it, for trying a planted
  stall, and can never lengthen it.

## Nothing is loosened

No wait inside a reading is shortened or removed (the test counts them: 5, 60,
180 and 180 seconds, and three settle waits). Nothing that failed before passes
now. One thing is stricter: a reading whose bounded waits added up to more than
five minutes would have passed slowly before and fails now. A healthy run uses
about a hundredth of that.

## Checks

- In the browser here, unplanted: 13 readings, passed, 64 s, as before.
- In the browser, a planted stall (a read that never returns) at phone, light,
  with the limit shortened to 25 s: the six readings before it pass, then
  "FAIL phone light: phone light did not finish in 25 s (it had begun: reading
  the page without colour)", the run stops, exit 1, 56 s in all. That is #971's
  stall, named, in under a minute instead of a silent half hour.
  My first try used 8 s, which a healthy reading under load here overran, so it
  named a healthy reading. That is why the real limit is minutes, not seconds.
- `tests/platform/colourAloneReadingLimit.test.mjs`: 12 of 12; with the other
  tests that read this driver 65 of 65. `npm run lint`: 0.
- Planted faults, 17 of 18 red. The green one removed a line of mine that did
  nothing (the race already takes a late failure); the line is gone from the
  patch. Among the red: the limit never applied, the reading or the step not
  named, a reading allowed no limit, the environment lengthening the limit, a
  stall not stopping the run, the process allowed to hang, a wait inside
  shortened, opening the page left outside the limit, the workflow setting the
  limit and forgiving the failure.
- Not run: the whole platform suite; the driver on CI's Playwright 1.55.

## Not in this patch

Other drivers that read many pages in one step can stall the same way; the
helper is written for them, and none is changed here.
