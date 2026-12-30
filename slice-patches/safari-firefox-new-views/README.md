# Track 10, batch 1: five patches on the launch line

**Base:** `225bf1b91d64` (tree `73912a073639`), then the integrator's trial list from `02` to `60` in name order, all 84 files, without 26 and 27, nothing joined by hand: tree `0dfd339e0660`. In the order below the end tree is `8b70ba2daaa6`, ledger 0 against that base. **On `225bf1b91d64` alone:** 4 applies; 1, 2, 3 and 5 do not.

| File | sha256 | Tree, alone | Fault | How it is known | Gate |
|---|---|---|---|---|---|
| `1-SUBMIT-FIRST-IN-THE-PAGE.patch` | `2138f62aee7ec75477ba0ecb4753bb8525ecb1a5a8fa599517213ed393a4ca79` | `aa76e6c3002d` | New student view, question, laptop, keyboard: Tab reaches Submit last though it is drawn first | seen in real Firefox 155 (the Firefox half); the page's order seen in Chromium | switch NEW_STUDENT_VIEW, off |
| `2-SAFARI-KEEPS-THE-DOWNLOAD.patch` | `a4bee9b4472265da74b7fec93046ec0dafd50d0e362dd444139ef34259193da7` | `df3c4e55d60f` | A saved file's address is let go before Safari has asked where to save it; eight teacher screens | read only: a documented habit of Safari | none; no other browser changes |
| `3-SAFARI-DRAG-SELECTS-NO-WORDS.patch` | `b55e80fc4139d9a164796fb6aa705b89cb99f721533cb1533d4471af244e5be9` | `95bf97c9fdcc` | A drag on a graph or a wheel selects words in Safari; seven components and the new Grab the Graph | read only: a documented habit of Safari | none; no other browser changes |
| `4-OWNER-GATED-MONITOR-WORDS-IN-SIGHT.patch` | `ab5485d9eaa262e4f648f4e0135f4f6495e90998070957ecb4c207e052d434f6` | `d07aa4545d69` | Teacher, both views, Tests, 390 wide: "No secure exam sessions yet." cut off (polish walk row 529, that part) | seen in Chromium | OWNER-GATED, not asked |
| `5-OWNER-GATED-CONTACT-BUTTONS-APART.patch` | `023bc712fbe090c133456754d9e8d6d46a6515af46d366e01f6a6b96876ae32e` | `c12198f5c595`, on file 2 | Teacher, both views, Contacts, on a phone or in a narrow window: the export button touches the buttons under it | seen in Chromium | OWNER-GATED, not asked |
| `6-OWNER-GATED-IPHONE-ANSWER-BOXES.patch` | `7b7b5f0b786c347634163dd38f101e4cdb7c336a95af6346b8d029eb949182be` | `9816ea3884c5` | Student, both views, iPhone: a tap on an answer box in eight tools zooms the page in and leaves it zoomed (the box's own 15px beats the tools' 16px rule) | sizes seen in Chromium under an iPhone's name; the zoom itself read only | OWNER-GATED: the owner has not been asked |
| `7-GRAB-THE-GRAPH-GRID-STAYS-STILL.patch` | `00a246f9737a99252f36df31160b4d623176aaacc4420083089bb637b46cc446` | `87ed8c1fadaa` | Student, Grab the Graph (off), laptop and phone, mouse or finger: the equation takes a second line while a handle is held, the grid moves under the hand, and the drag lands half a step off: a right answer is marked wrong | seen in real Firefox 155 (the Firefox half) | switch GRAB_THE_GRAPH, off: 746 built files byte for byte the same |

**Row 38's older drag patch (`f3a7e49ea949`) must not be used after trial file 24:** its own test looks at every component, and Grab the Graph would turn it red. File 3 here takes its place. File 2 is row 38's download patch, ledger records joined, code line for line.

**Laptop pictures in Chromium,** before against after, 1366x768 at two pixels each: the same pixel for pixel for 1, 4 and 5. For 1 the phone's is the same too. **With the switch off, 1 leaves the built site as it was,** all 746 files, names and bytes. In Chromium the order a screen reader meets on two questions is the same before and after 1 (79 lines of the accessibility tree).

**First load,** `measure.mjs`, all five: 133,820 / 629,041 / 758,579, against 133,820 / 629,042 / 758,580: 0 / -1 / -1.

**Tests, each red without its cure.** 1: `newStudentViewQuestion.mjs --part=frame`, "Submit is first in the tools for every browser", red with the cure out, with the parts not keyed, and with the order never turned back. 2: `releaseDownload.test.mjs`. 3: `dragSelectsNoWords.test.mjs`. 4: `proctorMonitorEmptyInSight.test.mjs`. 5: `contactViewsStandApart.test.mjs`.

**5 was cut again** (`8e6ae5708368` is void): it gave the space by the width of the screen, up to 640 px, and an earlier reader showed that the button drops in wider windows too. Now the space follows the button. Measured in Chromium at 23 widths from 320 to 1366, both views, text at 100% and 150%: 12 px wherever it has dropped, 0 wherever it has not. At 100% it drops up to 1024 px in the usual view (not from 800 to 850, where the menu is folded) and up to 834 in the new one. Five breaks, each red.

**Near platform tests:** 6,151 run, 6,151 pass, on the five with 5's first cut; with this cut, the 126 tests that read Contacts pass.

**Not cured by 1:** "Learning goal" is drawn under the work and is before it in the page, as in today's view: one press more before the answer box in Firefox.

**6, the iPhone's answer boxes.** Of itself, on the trial list: tree `9816ea3884c5`; after the five, `cf952325685c`, ledger 0. The tools are Matrix Lab, Function Investigation, Linear Table, Representation Bridge, Step Algebra, Systems, Constraint Function and the algebraic systems mode. On an iPhone alone a box under 16px has 16px as a finger or the keyboard reaches it; an iPad, a Mac, an Android phone and a Chromebook get no listener and no change. Pinch zoom stays. In Chromium under an iPhone's name: 15px before (test red), 16px after, 48px wide both times, the typed digit kept; under an iPad's name 15px before and after. The three unit tests: 12 breaks, 12 red. First load 0 / 0 / 0. The new teacher view has had the same cure for its boxes since the owner's yes O86, which did not speak of the students'. The students' search and period boxes on Assignments are 14px and are left as they are: a cure there would add to first load. The old teacher view's boxes are 13 and 14px and are left too.

**7, Grab the Graph's grid.** The equation's place always has room for two lines, 44px, as tall as the boxes beside it, so no equation changes the height above the grid. Its unit test: 5 breaks, 5 red. Its browser check is a new scene in the drag driver, `grabTheGraph.mjs --only=stillGrid`: seven equations, eleven widths, this font and two of wider letters. **That check has not been run yet, here or in Firefox**, and the audit has not read 7.

**In real Firefox 155 (the Firefox half, 30 December).** Patch 1: "Submit is first" red without it, green with it (2 of 2); Submit is 5 presses of Tab from the answer box, 11 before; the calculator stays open from 1366 to 900 and back, and the typed answer stays. "Learning goal" still comes out of order on one screen: patch 1 does not cure that. Patch 3: Grab the Graph's drag 8 of 8 with and without it, so it harms nothing there.

Patches 2, 4 and 5, the same day, all five on, beside the walk tree without them. 5: 0 px under the export button at 390 before, 12 after, both views; at 900 the same in the classic view; 1366 unchanged. 4: the words cut at 390 before, whole after, both views. 2: the contact history still saves, 5 of 5, the same size; the other seven places were not pressed.

**The audit's word (docs/handoffs/lanes/audit-t10.md, claude/lane-audit-t03):** 1, 2 and 3 TAKE; 4 and 5 TAKE after the owner's yes. 6, second cut: TAKE after the owner's yes. No yes has been given for 4, 5 or 6.

**Not run yet:** the whole unit suite, CI's browser jobs, the emulator suites; 6 in Firefox, where it does nothing. Nobody has seen 2 or 3 in a real Safari.
