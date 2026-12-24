# The Path choice-id report test no longer needs a clean database

Patch: `slice-patches/path-choice-report-test-shares-a-database.patch`
sha256: `10c62b58c4791a7f874181ee35bcf8535b47c92b51fa7e03f478f6672882d7b6`
Base: main `df50a21a8c9c63e1d60e53d56339f216e6e459f3`
Tree after: `f1894535a3e654094ea621d55fe586a683ea96ba`
Tests only: one file, `tests/integration/pathChoiceReport/pathChoiceIdRegradeReport.test.mjs`.
Low priority: CI already runs this file in an emulator of its own.

## Reproduced

One emulator, `tests/integration/pathChoiceIdEndToEnd.test.mjs` then the report
test, one at a time: 3 of 8 fail (the report file's tests 5, 7 and 8), as reported.

## Cause

The report reads the whole database. A choice answer recorded RIGHT inside the
window is its proof that the window is wrong, and then it lists nothing on the
window alone. That is the report working as designed.

The test opened its window one second before it began (`Date.now() - 1000`).
The file run before it had recorded right answers within that second. They fell
inside the window, the report said the window did not hold, and the one fixture
that rests on the window was not listed.

## The change

- The window opens after everything already recorded: a 5 ms pause, then
  `Date.now()`, the same clock that stamps the answers. This is how the test
  already closes its window.
- The test now leaves such an answer itself, a right answer just before the
  window, in every run. So it no longer passes only because the database was
  clean: with the old line back it fails alone, on a clean database.
- Two checks added: that leftover is what the report's look before the window
  finds, and it is never listed; and a window opened early enough to take it in
  does not hold (the old failure, now a named test).

Nothing is removed and no assertion is weakened; the test has one more case, 6 where there were 5.

## Checks

- Both files in one emulator, either order: 9 of 9, was 5 of 8.
- As its own script (`npm run test:path-choice-report:emulator`): 6 of 6.
- Faults, 2 of 2 red: the window opened a second early again; the leftover made a wrong answer.
- Lint 0.

## Limit

This covers what was recorded BEFORE the test begins. Two files writing to one
database AT THE SAME TIME can still put a right answer inside the window; the
report is right to object, and only separate databases cure that, as CI has.
