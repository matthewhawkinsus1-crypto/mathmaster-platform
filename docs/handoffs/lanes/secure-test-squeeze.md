# Secure Test: the question beside the calculator and the reference sheet

- **State (2026-12-23):** claim written and corrected at 01:45 UTC, waiting for the lead's word. **Nothing is cut and no file under `src/` has changed.**
- **Main measured:** `5f52032a5c5c`. Made-up students only, Firebase emulators, inside a network with no way out.

## Correction, 01:45 UTC: a third fault, and row 33 does matter

The first version of this page said the squeeze never happens to a student and that row 33 cures nothing. **Both are wrong in windows of 1400 and wider.** They hold at 1366 and below.

**Fault C.** On main a wide tool (Data Modeling, and two others) makes the page itself wider from 1400 up. The room for the open tools is measured when a tool opens or the window changes size, not when the page widens. So it is wrong after moving to or from such a question, until the window changes size or both tools are closed and one is opened again. [Left: the squeeze. Right: the calculator over the task.](secure-test-squeeze/shots/06-after-a-wide-tool-1440.jpg)

| Main, tools left open while moving | 1366 | 1440 | 1920 |
| --- | --- | --- | --- |
| Both open, wide tool to ordinary question: card | 410 | **170** (should be 484) | **530** (should be 784) |
| Both open, ordinary to wide: covered by the tools | 0 | **278** | **144** |
| Calculator, wide to ordinary: card | 729 | **609** (should be 766) | 784 |
| Calculator, ordinary to wide: covered | 0 | **139** | **51** |

**With row 33 all twelve are right:** nothing is covered and the card has its full width. Measured with POLISH-33-PAGE-WIDTH, then STUDENT-PAGES-FILL-THE-WINDOW, on main `5f52032a5c5c`; both applied cleanly.

**Who can meet it today:** the squeeze needs a wide tool in a Digital SAT practice test, and none of the 663 built-in SAT items uses a tool, so not today. The covering needs only the calculator, so by reading a teacher's own Test with Data Modeling and a graphing calculator can show it. That was measured on a practice test with a made-up Data Modeling question, not on a teacher's Test.

**Proposed fix, not cut:** measure again whenever the question's column changes width, in `src/components/assessment/examToolDrawerHooks.js` alone. It uses no fixed page width, so it should hold with and without row 33; that is to be shown once it is cut.

## The main result

**At 1366 and below, the squeeze in row 353 does not happen to a student.** With both tools open at 1366 by 768 or 633, the question's card is 410 pixels wide, with four to five words a line in a long question.

The picture behind the row was made by its test script. The script widened the page's `#root` column, the page measured itself, and the script took the style away without a window resize. Repeating those steps gives the picture to the pixel: a card 168 wide, from 619 to 787. [Left: as a student has it. Right: after the script.](secure-test-squeeze/shots/01-as-is-and-script-made.jpg)

**At 1366 row 33 changes nothing here:** the card is 410 wide with it and without it.

**Two more faults are real** at narrower widths and larger text, both in one rule: how much room a tool may take.

| | What a student sees | When |
| --- | --- | --- |
| A | One tool alone leaves the question 203 to 343 pixels, two to four words a line. [picture](secure-test-squeeze/shots/02-tablet-one-tool.jpg) | Windows 720 to about 840 wide: an upright tablet, or a Chromebook zoomed to 175% |
| B | With both tools open the card stays 410, but holds only two or three big words a line. [picture](secure-test-squeeze/shots/03-larger-text-both.jpg) | 1366 wide with the browser's text at 150% or 200% |

## Widths measured

The Digital SAT practice test, the only secure test that offers a reference sheet. "Words" is words a line in the long question.

| Window | No tool | Calculator | Sheet | Both pressed | Words, both pressed |
| --- | --- | --- | --- | --- | --- |
| 1366 by 768, and by 633 | 784 | 729 | 769 | 410 | 4.5 |
| 1366, text at 150% | 784 | 729 | 769 | 410 | **2.7** |
| 1366, text at 200% | 784 | 729 | 769 | 410 | **2.0** |
| 1024 by 768 | 784 | 507 | 547 | 547, the calculator closes | 6.8 |
| 911 by 512 (zoom 150%) | 784 | 394 | 434 | 434, the calculator closes | 4.9 |
| 820 by 1180 | 782 | **303** | **343** | **343**, the calculator closes | 3.6 |
| 768 by 1024 | 730 | **251** | **291** | **291**, the calculator closes | 2.8 |
| 720 by 900 | 682 | **203** | **243** | **243**, the calculator closes | 2.2 |
| 390 by 844 | 352 | a sheet over the question | the same | the same, one at a time | 6.2 once closed |

- The short question, the graph, the wide table and the multi-part question have the same card widths. So does the graphing question with a tool open; with none it is wider (1,088 at 1366).
- The wide table scrolls sideways inside its card: 318 of 781 pixels show with both tools open.
- Opening the regression panel does not change the card. Work View fills the window, with the open tools over its two sides.
- Dark mode (1366 and 1024) and forced colours (1366 and 390) give the same widths.
- In the docked layouts no tool covered any of the card. No tool covered the middle of a toolbar button at any size.
- Opening the tools in either order gives the same result. [Two of today's readable cases](secure-test-squeeze/shots/05-readable-today.jpg)

## STAAR mode is a different layout

The question is never squeezed there: it keeps 1,004 pixels, and the tools are windows on top of it, the size of the real test's.

| Window | References covers | Calculator covers | Both cover |
| --- | --- | --- | --- |
| 1366 by 768 | 42% | 44% | 86% |
| 1366 by 633 | 44% | 42% | 86% |
| 1024 by 768 | 58% | 60% | 97% |
| 390 by 844 | 97% | 100% | cannot both open |

Share of the question on the screen, before anything is moved. Each window has a Close button and can be dragged. References moves by mouse or touch only, not by keyboard. [picture](secure-test-squeeze/shots/04-staar-both.jpg)

## Cause

`src/platform/assessment/examToolLayout.js` promises the question at least 360 pixels, but checks that only when two tools are open. One tool docks from 720 up: 720 less the calculator's 480 leaves 240, and the card's margins take 36 more. The 360 is also a fixed number, so it does not grow with the student's text.

## Proposed fix, not cut

**The rule, for a teacher:** a tool sits beside the question only when the question keeps a readable width, about the width of a phone screen, and more when the student has made text bigger. If two tools do not both fit, opening one closes the other. If even one does not fit, it slides up from the bottom, as on a phone, and the student closes it to answer.

| | |
| --- | --- |
| Files | `src/platform/assessment/examToolLayout.js` and `src/components/assessment/examToolDrawerHooks.js`; for B, also the line in each tool that asks whether to close (`SatReferenceSheet.jsx:371`, `GraphingCalculatorPanel.jsx:436`, `AssignmentReferenceSheet.jsx:129`) |
| Not touched | `SecureExamContainer.jsx`, `QuestionEngine.jsx`, any stylesheet |
| Also changes | The reference sheet on ordinary assignments, which uses the same rule |
| The cost | From 720 to 839 wide a student can no longer see the question beside the tool. At 1366 with text at 150% or more, only one tool stays open |
| STAAR windows patch | It changes `StaarShell.css` only, so no file is shared. Not applied here |
| Not measured yet | First load, tests, and either change in a browser: nothing is written |

**Recommendation:** cut C first, alone, since it changes nothing but the wrong cases. Then A and B as a second patch. Both wait for the owner's yes.

**Decisions needed from the lead**

1. Cut C? And A and B, only one, or neither?
2. Should STAAR mode covering 86% to 97% of the question become its own row? It copies the real test, so I would leave it unless the owner says otherwise.

## Not checked

- A teacher's own secure Test on a page. By reading, it uses the same screen and rule but never offers a reference sheet, so only fault A could reach it.
- A real Chromebook or tablet, Safari, Firefox.
- STAAR mode ran on the repository's in-memory school, not the emulators, with one question, in light mode at ordinary text size.
- Work View on a phone: my script's click on the graphing question's button timed out. Not looked into.
- No test suite, lint, build or switch ledger was run: nothing in the product changed.

## The rig

In `secure-test-squeeze/rig/`, built from the first-hour and Safari lanes' rigs. Everything runs in a network namespace that has only the loopback address, with the browser's own block and log on top.

- **Shown first:** five real Google and Firebase addresses refused from Node and from a page (`prove.mjs`).
- **The app's pages tried no outside address** in any run here.
- **The emulators tried three at start**, all refused: two that ask "is this a Google machine?" and npm's version check.
- `matrix.mjs` gives the widths, `wide-tool.mjs` fault C, `staar.mjs` the STAAR table, `not-a-student-fault.mjs` the two pictures.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Secure test, calculator open, Next to a Data Modeling question, 1440 wide | The calculator covers the start of the task | yes | student | `src/components/assessment/examToolDrawerHooks.js` (fault C) | made-up student and question |
| Digital SAT practice test, one tool open, upright tablet | The question is a thin column, two to four words a line | yes | student | `src/platform/assessment/examToolLayout.js` (fault A) | made-up student, long question |
| Digital SAT practice test, both tools open, text at 200% | Two words a line between the tools | no | student | the same file (fault B) | the same |
| Digital SAT practice test, reference sheet open, text at 200% | "Close" touches the right edge of its button | no | student | `src/components/assessment/SatReferenceSheet.jsx` | the same |
| STAAR mode, References and calculator both open, 1024 wide | The two windows hide nearly the whole question until one is moved or closed | yes | student | `src/components/staar/StaarShell.css` | the in-memory school's STAAR lesson |
