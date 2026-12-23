# Audit: the question beside the calculator and the reference sheet

- **State (2026-12-23):** patch 2 as it stands today is measured, device by device. Waiting for the two new cuts: (a) patch 2 with the added test, and (b) the second form. **No verdict here yet on either.**
- **Read:** `claude/lane-secure-test-squeeze` @ `be2964f99b25`, on main `e9327740ce0d`.

## New since the first audit

1. **Patch 2 hides the whole question from more students than was reported.** The first audit named the upright tablet and a Chromebook zoomed to 175%. It also happens on an ordinary Chromebook, and most often in a teacher's own Test, which sits in a narrower frame.
2. **A teacher's own Test at 1366 wide with text at 200% is one of them.** The lane's page says the tool sits beside the question there "from about 1,200 wide" at 150% text. That is right for 150%. At 200% the question is covered. So "large text on a Chromebook at normal zoom" is not always a wider question: the second form must also be checked in a teacher's Test.
3. **Already on main, not from these patches:** on an ordinary assignment, at 768 by 1024 and at 781 by 439 (175% zoom), the reference sheet lies over the question instead of beside it. The page asks for 439 pixels of room and gets 0. At 768 upright, `src/App.css:1091` (`padding: 0 !important`) sets it; I did not find the rule at 781. The second form cannot keep the numbers in sight there unless this is dealt with too.

## Patch 2 today: when the open tool hides the question

"Hidden" means the student cannot read the whole task, use the answer box or press Next until they close the tool. "Beside" means the tool does not cover the question. In both Tests everything can then be reached, by scrolling if needed.

| Device | Text | Practice test: calculator or sheet | Teacher's own Test: calculator | Ordinary assignment: reference sheet |
| --- | --- | --- | --- | --- |
| Chromebook, 1366 by 768 | 100%, 150% | beside | beside | beside |
| | 200% | beside | **hidden** | beside |
| 1024 by 768 | 100% | beside | beside | beside |
| | 150% | beside | **hidden** | beside |
| | 200% | **hidden** | **hidden** | **hidden** |
| Chromebook, zoom 125% | 100% | beside | beside | beside |
| | 150% | beside | **hidden** | beside |
| | 200% | **hidden** | **hidden** | **hidden** |
| Chromebook, zoom 150% | 100% | beside | beside | beside |
| | 150%, 200% | **hidden** | **hidden** | **hidden** |
| Chromebook, zoom 175% | any | **hidden** | **hidden** | **hidden** |
| Upright tablet, 768 by 1024 | any | **hidden** | **hidden** | **hidden** |
| Phone, 390 by 844 | any | hidden, as today | hidden, as today | hidden, as today |

- **Today, without the patch,** a Test hides the question only on the phone. Everywhere else the student can reach the task, the four data points, the answer box and Next with the tool open.
- **Today's price is a thin question:** 2.5 words a line beside the calculator on the upright tablet, about one word at 200% text.
- **On the ordinary assignment, "beside" is not always enough at large text.** At 1366 with 200% text, and at 1024 and 125% zoom with 150%, the task, the table and Submit can be reached but the answer box stays under the page's own button bar. It is the same with and without the patch, and at 1366 also with the sheet closed ([picture](ll-audit-test-squeeze/shots/06-assignment-buttons-over-answer.jpg)). I scrolled by script and did not try "Hide task".
- **The clock** is in sight in every Test case, before and after.
- **Both tools at 1366:** at 100% text both stay open, as today. At 150% and 200% the second closes the first, and the question goes from 348 to 707 pixels wide. This is the clear gain.
- **The assignment's own calculator** floats, and is the same before and after in all 21 cases.

Pictures, today and with patch 2: [upright tablet](ll-audit-test-squeeze/shots/01-upright-tablet.jpg), [Chromebook zoomed](ll-audit-test-squeeze/shots/02-chromebook-zoomed.jpg), [teacher's Test with large text](ll-audit-test-squeeze/shots/03-teachers-test-large-text.jpg), [both tools with large text](ll-audit-test-squeeze/shots/04-chromebook-large-text-both-tools.jpg), [assignment's reference sheet](ll-audit-test-squeeze/shots/05-assignment-reference-sheet.jpg).

## Nothing is lost, and nothing the Test records changes

Six walks on main and the same six with both patches: a practice test and a teacher's Test, each on an upright tablet, at 175% zoom, and at 1366 with 200% text. All 12 passed every check.

- **Kept** through opening, closing, turning the screen, and moving on and back: the typed answer, the calculator's line and the two plotted points. Both drafts were stored on the server.
- **Keyboard:** focus goes into the tool. 40 presses of Tab never left the Test or landed on the hidden question. Escape closes the tool, and the calculator's focus returns to its button.
- **Recorded:** using the tools flags nothing. Leaving the tab with the calculator open is recorded once, with the warning on top, the same before and after. I made the "left the tab" signal by script.
- **The reference sheet's place** is kept with the patch, and lost on main.
- **Security files:** neither patch touches them.

## Applying them

| On main `e9327740ce0d` | Tree |
| --- | --- |
| Patch 1 (`b5e6b8a6ec24`) | `66afc57c80a8` |
| Patch 1, then patch 2 (`82723d9050e9`) | `b7f6a6e3b673` |
| Both, with the save-retry draft V3 (`06d2dec24345`) before, between or after | `9c2af834138c` |
| Both, with the storage patch (`be522d925339`) before, between or after | `b50e134fd758` |

On the lane's own base `5f52032a5c5c` I get its two trees exactly. These orders are applied only; the combined trees were not run.

**For the integrator:** the ledger passes for patch 1 on main, and for patch 2 over patch 1. **Put both in one pull request and it fails** (3 changes without a box, 7 records gone), because both edit `examToolDrawerHooks.js`. Use two pull requests, or write the records again.

## What I ran

- **The shared rig,** proved sealed before any app page opened. No app page tried an outside address.
- **Cases:** 420 screens, half on main and half with both patches: 7 window sizes, 3 text sizes, 3 places. Then 42 more on the assignment, scrolling each part into sight.
- **Tests:** the 119 test files nearest the change, on both patches: 1,381 run, 1,380 passed. The one failure needed the full git history, which my copy lacked. With the history it passes, on main and with the patches.

## Not run

- A real Chromebook or tablet, Safari, Firefox, STAAR mode, dark mode, forced colours.
- Real full screen: the browser will not resize in it, so I switched it off for these walks.
- Real browser zoom: I used the window size that zoom gives (1093, 911 and 781 wide).
- Scratchpad drawings, the full platform suite, and first load. These are for the new cuts.

The scripts are in `ll-audit-test-squeeze/rig/`.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Ordinary assignment, upright tablet or 175% zoom, press References | The sheet covers half of the task, the table and the answer box | yes | student | `src/App.css:1091` at 768 upright; the rule at 781 not found | made-up lesson with a table |
| Ordinary assignment, 1366 wide, browser text at 200%, scroll to the answer box | The button bar at the bottom covers the answer box | yes | student | the bar is `mathmaster-desktop-action-bar`; line not looked for | the same |
| The same sheet | "Close" runs over the edge of its button | no | student | `src/components/assessment/AssignmentReferenceSheet.jsx` | the same |
