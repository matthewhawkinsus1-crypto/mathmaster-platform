# Track 8, lane C: the live day, TEAMS, Families and Setup on a phone

Branch `claude/lane-t08c-teacher-phone-live`. **Base: `afc3f8d442e6` (tree `55914f0884f7`) with lane A's 01 to 05 from `on-the-line-afc3f8d44/`, end tree `da09958ff70c`,** rebuilt here from the files and equal. Rig `946e22f43098`, ended "proved". Made-up school only, Chromium.

## Plan, in order

| # | Page | Today, at 390 by 844 | On a phone | Kind |
| --- | --- | --- | --- | --- |
| C1 | Files (CSV) | 10.1 screens for one class, 52.6 for all | 7.8 and 41.6: a lesson's lines take the whole width, its mark and buttons share a line; classes and counts are rows that slide | reflow |
| C2 | Live room | 11.7 screens; the class starts 1,390px down | the class first, the lesson controls under it; shorter student blocks; 10.0 screens | order changes: question LC1 |
| C3 | Class page | 10.5 | one short line for each student in the roster | reflow |
| C4 | Attendance, Conduct | 6.6 and 6.1 | a student's name with the buttons beside or right under it | reflow |
| C5 | Live Challenge | 4.5 | short choices two to a line | reflow |
| C6 | TEAMS with a linked class | not yet seen | to be walked first | |
| C7 | Setup, then Families | Accounts 43.3; the course table slides | a student's line shorter; each period a block | reflow |

The bell times are the visitor walk's W7 and are not redone.

## Found, in the new teacher view as it is today (no switch)

- **Files (CSV), any phone:** tick a lesson and the bar with "Clear" and "Review export…" is under the row of places at the foot, whole (69 of its pixels; at 200% text 92). It can be pressed only at the very end of the page.
- **Live room, 360 wide, or text at 150%:** the lesson controls and "Live Teaching" are cut off at the right edge, and the page does not slide to them.

Both are cured in these layouts, so only when the switch is on.

## Owner questions

- **LC1** On a phone, may the Live room show the class first and the lesson controls under it (`live-before-after.jpg`)? Recommended: yes.
- **LC2** On a phone, may Files with "All classes" open with each class folded to one line, opened by a tap? Recommended: yes. Not built; Files is still 41.6 screens without it.
- **LC3** Files on a phone as in `files-before-after.jpg`? Recommended: yes.
