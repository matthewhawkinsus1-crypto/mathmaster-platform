# My Math Path: a failing week freeze is tried once (pull request G)

Seven hunks in two files, each box d (a fix). Why each has its box, and the tests that hold it.

**The fix.** When a student opens My Math Path, the page asks the server to freeze the week's goal. If that call failed, the page asked again on every render that rebuilt the week's proposal, so a failing callable was called over and over while the page was open (the lead's render-loop report, from the rehearsal lane). Now one keeper per page tries each student's week once, and not again for a minute after a failure. A freeze on its way, or one that succeeded, is shared and never asked for twice. The fix acts with every switch off. Nothing a student sees changes where the freeze succeeds, which is every case today.

**`src/platform/path/weeklyFreezeAttempts.js`, one hunk (new file), box d.** The keeper: `createWeeklyFreezeAttempts`, keyed by student and week, with the one-minute wait after a failure.

**`src/components/student/MyMathPathApp.jsx`, six hunks, box d.**
- `+26`: imports the keeper.
- `+350,9`: one keeper per page, held in a ref, which reports a failure to the console as before.
- `+401,3`, `+405` and `+407`: the freeze goes through the keeper. The snapshot is kept even when the effect was cancelled meanwhile, so a later render does not ask again.
- `+410,0`: the old per-render `.catch` is gone, because the keeper reports the failure once.

**Tests.**
- `tests/platform/weeklyFreezeAttempts.test.mjs`:
  - "a failing freeze, asked for by every render, is tried once and reported once; the renders get null";
  - "a minute after it failed, the same week is tried again; another week or student at once";
  - "a freeze on its way, or one that froze the week, is shared and never asked for again";
  - "an answer with no week is held like a failure: null, and tried again after a minute";
  - "My Math Path freezes its week only through one attempts keeper per page, keyed by student and week".
- `tests/browser/myPathFreezeFailure.mjs`, the real-browser page test:
  - It runs the real `MyMathPathExperience` against vite, for a freeze that answers and for one that fails, with the parent still and with it rendering again every 300 ms.
  - In every case the freeze is asked for once in the 6 seconds watched.
  - How to run it is at the top of the file.
