# A kept sign-in is one sign-in in every tab

**The owner's yes: Q838 (30 December).** For the step after track 3 on the launch line. **Audit nine: TAKE**, once the release-day case below was written here.

**The fault, on main today (`23f5bdcca7c9`):** someone ticks "Keep me signed in on this device" and opens MathMaster in a second tab. The first tab is signed out, and the second says "MathMaster could not load your account".

| Patch | sha256 | On | Tree after |
|---|---|---|---|
| `KEPT-SIGN-IN-IN-EVERY-TAB.patch` | `729732d2b121` | `91dffe16debb`: the fourth step's end with the Log Out wait, the integrity mark and the support panel patches | `e868e39f074d` |

It also goes on without the support panel patch. It needs the Log Out wait: one of its hunks is in that journey.

## Before and after, real app and real rules, each tried twice

| Who, and how they signed in | Before | With the patch |
|---|---|---|
| Student or teacher, kept, then a second tab | **first signed out, second could not load** | both in |
| The same, second tab loaded again | **still could not load** | |
| The same, first tab loaded again | in | |
| Student or teacher, kept, page loaded again before the second tab opens | both in | both in |
| Student, Google Classroom link, two tabs | both in | both in |
| The same, Log Out in one tab | **the other stays signed in** | both signed out |
| Not kept, second tab | asks for a sign-in, as meant | the same |

**Does a reload heal it?** Loading the **first** tab again does. Loading the second does not, until the first has been. A page loaded once after signing in never shows the fault.

## Why, and the mend

A kept sign-in is put in the browser's `localStorage`. Firebase's own start (`getAuth`) looks in another store, IndexedDB, first: the second tab moved the sign-in there, and the first tab took that for a sign-out. Now a page that opens looks in `localStorage` first (`src/auth/startAuth.js`). IndexedDB is still read, so someone with one tab stays signed in when it loads the new code: tried, by moving a sign-in there as the old code does.

## On release day: release outside school hours

Audit nine's find, 4 of 4 as a student. **It can happen only while a tab from before the release is still open**, to someone who ticked "Keep me signed in" and has loaded that tab again since. When they open a second tab, on the new code, it moves the sign-in back to `localStorage`. The old tab goes to the sign-in screen, and the new one says "could not load your account". Before the release that pair both stay in.

**The cure:** load the **old** tab again, then the new one. Or sign in on the old tab, then load the new one. Loading only the new tab does not help.

If the old tab was not loaded again after signing in, both stay in.

**Before the release:** one real Google sign-in on the preview. Neither this lane nor audit nine could open Google's window.

## Checks

- Four new cases in the journey `late-sign-in-answer`, already a step of the CI job `real-rules-browser`; no new step. With the old order three of them fail (student, teacher, Classroom's Log Out). With the patch, four runs in a row pass.
- Also passing: `log-out-saves`, `shared-device-sign-out`, `real-rules` on the final `src/`; `shared-device-supports`, `stored-copy`, `student-first-sign-in` on the cut just before a line that matters only in Node.
- Related tests: 5,205, six fail, the built-in AI tests that need the package `@anthropic-ai/sdk`, missing in this checkout. One test's wording of the start line changed with it (`firstLoadSignInFirestore`); it still holds that Auth is started in one place.
- **First load gets smaller:** sign-in 2,356 bytes (995 downloaded), both Homes 2,356 (978 student, 979 teacher).
- CI jobs run here with all four patches on: `teacher` (12 steps), `polish-screens` (28), `polish-screens-2` (31), `teacher-new-view` (3): 0 failed. After them only the journey `late-sign-in-answer` was changed, which none of them runs.
- Ledger 0, lint 0. No test name removed. No full run.

**Not tried:** Google's own sign-in window, which the emulators cannot open. It is given to Firebase as `getAuth` gives it, and audit nine saw the Google button ask for the same Google script with both orders.
