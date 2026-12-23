# Audit of polish row 167: the Action Center on a phone

Audits `claude/lane-polish-row-167-action-center-phone` for the lanes lead. Rules: `lane-rules.md` on `claude/lanes-lead`.

## Verdicts

### ACTION-CENTER-PHONE-ROWS: TAKE WITH CHANGES

**The screen is right and needs no change. The change is one wait in two browser drivers,** because one of them runs in CI and can go red with nothing wrong. It stays held for the owner's yes, as the lane says.

| Cut | sha256 | Base | Tree I built |
| --- | --- | --- | --- |
| `ACTION-CENTER-PHONE-ROWS` | `a65e796487b147d933b2b9211835099ff9574de1912bcfc33fe9227453a90245` | main `e9327740c`, then `ACTION-CENTER-TABLE`, `ACTION-CENTER-EMPTY-WORDS`, `ACTION-CENTER-STILL-CHECKING` (first cut) | `6edc8216e16ac4c7647047ffadf5cfe9df0ffd96`, as the lane says |
| The same | the same | main `2e9ff54b9`, the same three with `STILL-CHECKING` as re-cut (`4a9b612bf4de`) | `ca656a0874e4cb87aafa0e1652b6b6f2e4ba7b43` |
| `ACTION-CENTER-PHONE-ROWS-ON-MAIN` | `ab7a3fc6349dae0739ba4aa92358fe293ce8afeda3ae286f15ab6b67acdf0819` | main `e9327740c` | `463af3321d61c4416db98f3b09e4a547a938b1a7`, as the lane says |
| The same | the same | main `2e9ff54b9` | `dcdac825a26c0c2e0278de01a07a740c6c591c82` |

**The change needed.** `actionCenterPhoneRows.mjs` and part R4 of `actionCenterReopenJourneys.mjs` wait for the grade exports and the retest row, then expect every kind of row. They never wait for the discipline rows.

- My first run of the plain-main cut went red this way, with the two trees' drivers running together. Three more runs of each cut passed.
- With the discipline answer held back 2.5 seconds, both drivers are red on both cuts.
- With one more wait, for the row "Family message not sent", I ran one driver on each cut under the same delay: both pass. The completed list needs a wait for its rows too; it already waits for "Principal report sent".
- The journeys workflow runs the reopen journey.

### What a teacher gets, both cuts alike

| Window | Reasons whole | Buttons in the window | Hidden sideways | Button, width by height |
| --- | --- | --- | --- | --- |
| 320 by 640 | 34 of 34 | 36 of 36 | 0 | 180 by 44 |
| 360 by 740 | 34 of 34 | 36 of 36 | 0 | 220 by 44 |
| 390 by 844 | 34 of 34 | 36 of 36 | 0 | 250 by 44 |
| 480, 600, 700 and 767 | 34 of 34 | 36 of 36 | 0 | 340 to 627 by 44 |
| 360 and 390, dark | 34 of 34 | 36 of 36 | 0 | as in light |
| 360 and 390, text at 200% | 34 of 34 | 36 of 36 | 0 | as at 100% |

Widths are of the first cut; the plain-main cut is 2 pixels wider. 320, 480, 600, 700 and 767 were measured on the first cut only, 320 also on the other with long text.

| Asked | Result |
| --- | --- |
| Nothing moves at 768 and wider | 0 of 418 elements differ in box, colour, font, padding or border at 768, 1024 and 1366, on both cuts. The same in dark and with text at 200%, at 768 and 1366 |
| Keyboard order, focus, names | The same 40 stops in the same order, a ring on every one, and the same names and roles, at 390 and 1366 on both cuts and at 767 and 768 on the first |
| A finger on the middle of each button | Touches that button, all 36 |
| Print | Every box the same with print styles on |
| Long text | An unbroken 69-letter surname, a 147-letter web address and 90 letters W: all whole at 320, 360 and 390, and at 360 with text at 200% |
| First load, names held still | 0 on sign-in, student home and teacher home, both cuts; no file's content changed. Budget check exit 0 |
| Ledger on its parent | Exit 0, both cuts, on `e9327740c` and on `2e9ff54b9` |
| Its test and the tests beside it | On `e9327740c`: 88 of 88 on the stack, 58 of 58 on plain main. On `2e9ff54b9` with the re-cut: 61 of 61, a shorter list |
| Its two drivers, not slowed | Pass on both cuts, but for the red run above |
| Lint, whole repository | Exit 0 on the first cut, on both mains |
| Page errors | None |

**My planted faults: 13 of 15 turn a test red.** The two that do not: the second button sitting 6 pixels to the right, and the hidden headings' anchor taken out. The first is a small slip in looks; I did not see the second do any harm. The browser driver does not test 480 to 767; the platform test holds that edge instead.

**With the teacher-data lane's patches**

| Order | Result |
| --- | --- |
| The three, then `ACTION-CENTER-PHONE-ROWS` | Applies, with `STILL-CHECKING` old or re-cut |
| `ACTION-CENTER-PHONE-ROWS` with any of the three missing | Does not apply |
| `ACTION-CENTER-PHONE-ROWS-ON-MAIN` first | **None of the five Action Center patches applies after it** |
| `NAMES-THE-LESSON` or `WORDS`, before or after either cut | Does not apply |

So land the three first and use the first cut. Taking the plain-main cut first means five re-cuts.

**For the owner's question:** a card is taller than a row. With 34 rows at 390 the section goes from 6,255 pixels to 9,568 on the stack, about four more screens to scroll.

**Not run:** Firefox, Safari, a real phone or a real screen reader. The full platform suite is running on tree `ca656a0874e4`; its result will be added here. I did not check the lane's claim about open pull requests.

Before and after at 390: the stack, then plain main.

![Before and after](ll-audit-row-167/after/phone-390-before-after.jpg)

![Dark, keyboard focus, text at 200%](ll-audit-row-167/after/dark-focus-200.jpg)

![Long text](ll-audit-row-167/after/long-text.jpg)

## Baseline

**On a phone, on main and on the teacher-data stack alike, no row can be read or used as the page opens:** 0 of 34 reasons whole, 0 of 36 buttons in the window. From 768 up, all are. The teacher-data patches do not cure row 167; the hidden part grows by 11 pixels.

| Tree | What it is | Tree id |
| --- | --- | --- |
| main | `e9327740c` | the commit's own |
| stack | main, then `ACTION-CENTER-TABLE`, `ACTION-CENTER-EMPTY-WORDS` (O), `ACTION-CENTER-STILL-CHECKING` | `a2feefea9c2f4c125c4417f1048626e7eea1aaf0` |

**`ACTION-CENTER-NAMES-THE-LESSON` and `ACTION-CENTER-WORDS` are not in the stack.** Neither applies after `ACTION-CENTER-TABLE` with `git am` (`TeacherActionCenter.jsx`, near lines 78 and 63). Each needs its lane's re-cut.

### Every size, 34 open rows

"Hidden" is how far the table's own box must be scrolled sideways. The page itself never scrolls sideways. Section is the height of the whole Action Center.

| Window | Tree | Reasons whole | Buttons in the window | Hidden | Button, width by height | Section height |
| --- | --- | --- | --- | --- | --- | --- |
| 360 by 740 | main | 0 of 34 | 0 of 36 | 394 | 92 to 98 by 46 to 61 | 5,277 |
| 360 by 740 | stack | 0 of 34 | 0 of 36 | 405 | 89 to 95 by 46 to 61 | 6,278 |
| 390 by 844 | main | 0 of 34 | 0 of 36 | 364 | 92 to 98 by 46 to 61 | 5,230 |
| 390 by 844 | stack | 0 of 34 | 0 of 36 | 375 | 89 to 95 by 46 to 61 | 6,255 |
| 768 by 1024 | main | 34 of 34 | 36 of 36 | 0 | 93 to 99 by 46 to 61 | 4,504 |
| 768 by 1024 | stack | 34 of 34 | 36 of 36 | 0 | 89 to 95 by 46 to 61 | 6,095 |
| 1024 by 768 | main | 34 of 34 | 36 of 36 | 0 | 94 to 100 by 46 to 61 | 5,132 |
| 1024 by 768 | stack | 34 of 34 | 36 of 36 | 0 | 90 to 96 by 46 to 61 | 5,953 |
| 1366 by 768 | main | 34 of 34 | 36 of 36 | 0 | 108 to 114 by 46 to 61 | 4,579 |
| 1366 by 768 | stack | 34 of 34 | 36 of 36 | 0 | 101 to 107 by 46 to 61 | 4,577 |

**Between a phone and a tablet the button is still gone.** At 480, 600 and 700 no button is in the window on either tree; at 767 all are. The reasons are whole on the stack from 480, on main from 600.

| 200% text, stack | Reasons whole | Buttons in the window | Hidden |
| --- | --- | --- | --- |
| 390 by 844 | 0 of 34 | 0 of 36 | 863 |
| 768 by 1024 | 34 of 34 | 0 of 36 | 485 |
| 1366 by 768 | 34 of 34 | 0 of 36 | 371 |

Dark at 390 and 1366 measures the same as light.

### Every kind of row

On the stack: whole reason, button in the window, button size. At 360 and 390 each kind fails both; at 768 and wider each passes both. Main gives the same yes and no for every row.

| Row | How many | 360 | 390 | 768 | 1024 | 1366 |
| --- | --- | --- | --- | --- | --- | --- |
| Prepare grade export | 18 | no, no, 95x61 | no, no, 95x61 | yes, yes, 95x61 | yes, yes, 96x61 | yes, yes, 107x46 |
| Upload grade package | 1 | no, no, 95x61 | no, no, 95x61 | yes, yes, 95x61 | yes, yes, 96x61 | yes, yes, 107x46 |
| Parent follow-up (one from an incident, one with no student name) | 5 | no, no, 95x61 | no, no, 95x61 | yes, yes, 95x61 | yes, yes, 96x61 | yes, yes, 107x46 |
| Returned after absence (two buttons) | 1 | no, no, 95x46 and 89x46 | no, no, 95x46 and 89x46 | yes, yes, 95x46 and 89x46 | yes, yes, 96x46 and 90x46 | yes, yes, 107x46 and 101x46 |
| Return and extension check-in (two buttons) | 1 | no, no, 95x46 and 89x46 | no, no, 95x46 and 89x46 | yes, yes, 95x46 and 89x46 | yes, yes, 96x46 and 90x46 | yes, yes, 107x46 and 101x46 |
| Retest / recovery follow-up | 2 | no, no, 95x61 | no, no, 95x61 | yes, yes, 95x61 | yes, yes, 96x46 | yes, yes, 107x46 |
| Check the district violation form | 1 | no, no, 95x61 | no, no, 95x61 | yes, yes, 95x61 | yes, yes, 96x61 | yes, yes, 107x61 |
| Violation not sent to the district form (51-letter name) | 1 | no, no, 95x61 | no, no, 95x61 | yes, yes, 95x61 | yes, yes, 96x61 | yes, yes, 107x61 |
| The district violation form changed | 1 | no, no, 95x61 | no, no, 95x61 | yes, yes, 95x61 | yes, yes, 96x61 | yes, yes, 107x61 |
| Family message not sent | 1 | no, no, 95x61 | no, no, 95x61 | yes, yes, 95x61 | yes, yes, 96x61 | yes, yes, 107x61 |
| Check whether the family message went out | 1 | no, no, 95x61 | no, no, 95x61 | yes, yes, 95x61 | yes, yes, 96x61 | yes, yes, 107x61 |
| Send the principal report (longest reason) | 1 | no, no, 95x61 | no, no, 95x61 | yes, yes, 95x61 | yes, yes, 96x61 | yes, yes, 107x61 |

With Status set to Completed there is one row, a resolved incident; at 390 it fails the same way on both trees.

### Keyboard and names, to compare with

On both trees, the same at 390 and 1366: 40 stops, in the order Class, Action type, Status, the "Teacher actions" region, then each row's button or buttons from the top. Every stop shows a 3 pixel ring. The names and roles a screen reader is given are the same at both sizes: a table with six column headings.

### What ran

| Check | Result |
| --- | --- |
| The rig | `start.sh` ended "proved", Chromium |
| First load, stack against main, names held still | Sign-in 0, student home 1 byte less, teacher home 1,775 less |
| `check-first-load-budget.mjs` | Exit 0 on both trees |
| Ledger, each of the three patches on its own parent | Exit 0, three times |
| **Ledger, the three joined against main** | **Exit 1:** one hunk without a box, two records gone. They pass if they land one by one; as one pull request the ledger needs a re-cut |
| Test files for this screen and its rows | main 55 of 55 pass, stack 85 of 85 pass |
| Page errors | None |

**Not run:** the full platform suite, lint, Firefox and Safari, a real phone.

**Made up, and how:** the school of `tests/browser/teacherWorkflow` in the local database, plus the records in `ll-audit-row-167/seed2.mjs`. Two answers were stood in by the script, not the server: the retest records, and "the district form changed", because the demo district has no form. "Principal report sent" and a completed family contact were not made.

### Pictures

Main on the left, the stack on the right.

![390 by 844](ll-audit-row-167/baseline/phone-390.jpg)

![360 by 740](ll-audit-row-167/baseline/phone-360.jpg)

![390, every row](ll-audit-row-167/baseline/phone-390-all-rows.jpg)

![768 by 1024](ll-audit-row-167/baseline/tablet-768.jpg)

![1024 by 768](ll-audit-row-167/baseline/laptop-1024.jpg)

![1366 by 768](ll-audit-row-167/baseline/laptop-1366.jpg)

The stack at 390, dark, and with text at 200%:

![Dark and 200%](ll-audit-row-167/baseline/phone-390-dark-and-200.jpg)

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Action Center on a phone, 360 or 390 wide (menu, Action Center) | Row 167: every reason is cut and every button is out of the window. Nothing says the table scrolls | yes | teacher | `src/components/teacher/TeacherActionCenter.jsx:77` | the 34 rows above |
| Action Center in a window 480 to 700 wide | The reason can be read, but the button is still out of the window | yes | teacher | the same line | the same |
| Action Center at 1366 with the browser's text at 200% | Every button is out of the window | no | teacher | the same line | the same |
| Action Center with text at 200% | The words on the row buttons stay small while everything round them doubles | no | teacher | `src/components/teacher/TeacherActionCenter.jsx:25` | the same |
| Action Center, Status set to Completed | A finished retest is not listed: its rows are left out before the Status choice is applied | no | teacher | `src/platform/teacher/teacherActionCenter.js:193` | a retest record with stage "passed" |
