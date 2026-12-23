# Audit: the question beside the calculator and the reference sheet

- **State (2026-12-23):** verdicts on both forms and on the assignment sheet patch are below. My work here is finished.
- **Read:** `claude/lane-secure-test-squeeze` @ `a75eb3af5667`, on main `e9327740ce0d`.

## Verdicts

| Patch | sha256 | Tree on `e9327740ce0d` | Verdict |
| --- | --- | --- | --- |
| 1. `TEST-TOOLS-ROOM-REMEASURED` | `b5e6b8a6ec24` | `66afc57c80a8` | **TAKE** (audit three's verdict; it still applies and passes the ledger) |
| Form 1. `TEST-QUESTION-KEEPS-READABLE-WIDTH` | `82482607924d` | `2102b1f6f5f0` | **DO NOT TAKE.** It works as written, but it hides the whole question from students who need to copy numbers from it, most often those with large text in a teacher's own Test |
| Form 2. `TEST-ONE-TOOL-FOR-LARGE-TEXT` | `ba0cc3d8e232` | `5fcbd3d82bd1` | **TAKE**, once the owner says yes |
| `ASSIGNMENT-SHEET-BESIDE-QUESTION` (stands alone) | `d64ab76431fa` | `e094a0e7ad41` | **TAKE**, once the owner says yes |

Both trees on `44403d0d1fe9` are the lane's too. Take one form, never both, in a pull request of its own after patch 1.

## For the owner: what the student sees

| Device | Today | Form 1 | Form 2 |
| --- | --- | --- | --- |
| Chromebook, ordinary text | one or both tools beside the question | the same | the same |
| Chromebook, text at 150% or 200%, both tools pressed in a practice test | both open, the question two or three words a line | one tool at a time, five or six words a line | the same as form 1 |
| Chromebook, text at 200%, calculator in a teacher's Test | the question beside the calculator | **no question until the calculator is closed** | as today |
| 1024 wide, or zoom 125%, large text | the question beside the tool | **no question** at 200%; in a teacher's Test at 150% too | as today |
| Zoom 150% | the question beside the tool | the same at ordinary text; **no question** at large text | as today |
| Zoom 175% | a thin question beside the tool | **no question** | as today |
| Upright tablet | a thin question beside the tool | **no question** | as today |
| Phone | the tool covers the question | the same | the same |

In every row the student can see the clock. "No question" means no task, no numbers, no answer box and no Next, until they close the tool. In the other rows of a Test all of these can be reached, by scrolling if needed.

**One thing to add to the owner's question, for either form.** On an ordinary assignment at 1366 wide with text at 150% or 200%, opening the calculator now closes the reference sheet, and the other way round. Today both stay open, with the calculator half hidden under the sheet. I think the new way is better, but it is a change outside tests that the README does not mention. ([picture](ll-audit-test-squeeze/shots/09-assignment-sheet-then-calculator.jpg))

Suggested words: "For students using large text on a Chromebook, may one tool be open at a time, in tests and on assignments, so the question or the calculator is not squeezed or covered?"

Pictures: [tablet and 175% zoom, three ways](ll-audit-test-squeeze/shots/07-three-ways-tablet-and-zoom.jpg), [large text, three ways](ll-audit-test-squeeze/shots/08-three-ways-large-text.jpg).

## `ASSIGNMENT-SHEET-BESIDE-QUESTION`

On an ordinary assignment, the reference sheet now sits beside the question on small screens instead of over half of it. The table shows what the student can bring into sight with the sheet open. It is the same at text 100%, 150% and 200%, and the same with form 2 added.

| Window | Today | With the patch |
| --- | --- | --- |
| Upright tablet, 768 by 1024 | 4 of 8 numbers; the task, answer box and Submit cut off | everything |
| Chromebook at 175% zoom, 781 by 439 | none of the 8 numbers; the answer box cut off | everything |
| Phone held sideways, 844 by 390 | 2 of 8 numbers at ordinary text, none at large; the answer box cut off | everything |
| 1366, 1024, 125% and 150% zoom | beside the question | the same |

[Picture](ll-audit-test-squeeze/shots/10-assignment-sheet-patch.jpg)

- **Nothing lost:** a typed answer stays through opening, turning both ways and Escape. The question gets its full width and its own style back when the sheet closes. After a turn, Escape does not put focus back on the References button; main does the same.
- **Tests:** the 299 tests nearest the change pass. I broke the patch three ways and each was caught. Lint and the ledger pass. First load is 0 bytes by content. No security file is touched. I did not run the full suite on it; the lane's was still going.
- **With other patches:** the save-retry draft gives `814a0d424318` and the storage patch `656863271520`, in both orders. **With either form it does not apply plainly:** a three-way merge leaves one conflict, in the ledger record `AssignmentReferenceSheet.jsx.json`. Keep both entries. The product code merges by itself.
- **Not tried:** a graphing or drawing question in the narrower space, Safari, Firefox, a real device.

## Found on the way, already on main: the Test's scratchpad loses its drawing

In a secure Test, draw on the scratchpad, press "Save & Close", and open it again: **the page is blank.** No calculator and no turning is needed, and no patch here causes it. I saw it on main, in a practice test.

The cause is `openScratchpad` in `src/QuestionEngine.jsx:2117`. It asks its host for the saved pages and, when there is no answer, replaces the pages it was holding with nothing. The secure Test gives it no way to load or save. Ordinary assignments do; I did not test them.

It needs a lane of its own.

## How form 2 was checked

- **Screens, compared with main:** a practice test, 82 of 84 the same; the two that differ are the large-text ones with both tools pressed, at 1366. A teacher's Test, 42 of 42 the same. An ordinary assignment with large text, 54 of 56 the same; the two that differ are the case above. At ordinary text its screens are the same too.
- **Form 1** has the same code under `src/` as the patch 2 measured below, so the table below is its table.
- **Nothing lost:** the same six walks as below, all passed. The reference sheet's place is kept. With both tools open and the window made narrower, or the text made larger, the tool in use stays.
- **Scratchpad drawing:** lost on main and with both forms, by the fault above, so nothing can be said about it here.
- **Security:** no security file is touched. Using the tools flags nothing, and leaving the tab is recorded as on main.
- **Tests that can fail:** I broke form 2 eight ways and each was caught.
- **Full platform suite, form 2 as cut, on `e9327740ce0d`:** 22,160 run, 22,158 passed, 0 failed, 2 skipped; all four shards exit 0. The two are the "real callable" grade tests, which skip themselves here. I did not run the full suite on form 1.
- **First load, by content:** 0 bytes on all three pages, both forms. The budget check passes.
- **Ledger:** exit 0 for each form over patch 1.

| Applied before or after | Form 1 | Form 2 |
| --- | --- | --- |
| Save-retry draft alone (`06d2dec24345`) | `5c02f95a7447` | `bbd1ad408c95` |
| The four late-answer patches, then their save-retry draft (`e4bd919758f2`) | `d263e3ebd01b` | `89a8bf6ecb92` |
| Storage patch (`be522d925339`) | `1033cfe6bff3` | `cda1c7e9ffe7` |

These are the lane's trees, the same in both orders. Applied only, not run. **The save-retry draft and the storage patch conflict with each other** in one ledger record (`SecureExamContainer.jsx.json`), with or without these forms.

**Not run on the new cuts:** Safari, Firefox, real devices, real full screen, the browser's own zoom, STAAR mode, dark mode, forced colours, and the lane's own browser checks.

# Earlier: patch 2 as first cut (`82723d9050e9`), device by device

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
| Secure Test, More or work bar, Scratchpad: draw, Save & Close, open again | The drawing is gone | yes | student | `src/QuestionEngine.jsx:2117` | made-up student and question |
| Ordinary assignment, upright tablet or 175% zoom, press References | The sheet covers half of the task, the table and the answer box | yes | student | `src/App.css:1091` at 768 upright; at 781, `src/components/student/MathToolMobileLayout.css:53` (found by the lane) | made-up lesson with a table |
| Ordinary assignment, 1366 wide, browser text at 200%, scroll to the answer box | The button bar at the bottom covers the answer box | yes | student | the bar is `mathmaster-desktop-action-bar`; line not looked for | the same |
| The same sheet | "Close" runs over the edge of its button | no | student | `src/components/assessment/AssignmentReferenceSheet.jsx` | the same |
