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

## C1, Files (CSV): cut, NOT READY (audit and whole suite owed)

`slice-patches/t08c-teacher-phone-live/C1-FILES.patch`, sha256 `e8bf16a56eb2`, tree `7305d5ff131c` from `da09958ff70c`. One stylesheet, one line in `phoneLayouts.js`.

- **Failing first:** 18 of 31 browser checks red on the base; 31 of 31 with it, sealed rig, at 390 light and 360 dark, text at 100, 150 and 200%.
- **Off:** the whole build is the launch line's (`afc3f8d44`), byte for byte, 744 files; so the first load is 0 / 0 / 0.
- **On, at 601, 768 and 1366:** full-page pictures the same as with it off.
- **Breaks by hand:** 6 in the stylesheet, 6 red. **Ledger** 0 in one step from `afc3f8d44`; **lint** exit 0; the phone unit test and `switchLedger` 19 of 19.
- **Cost to weigh:** with all classes it is still 41.6 screens (52.6 before). LC2 is the cure and is not built.

## C2, the Live room: cut, NOT READY (audit and whole suite owed)

`C2-LIVE-ROOM.patch`, sha256 `9a91297557f7`, tree `2122ceefcc98`, after C1. One stylesheet, and one line in `next/NewTeacherHome.jsx` that asks for it when the room is open.

- **Failing first,** then 61 of 61 on the sealed rig: Room, Walkthrough, Attention, large tiles, Attendance and Class Points open, each at 100, 150 and 200% text; a name longer than the line, written in by the check. The class starts under 320px down, where it was 1,390.
- **Off:** the launch line's build, byte for byte. **601, 768 and 1366:** the same off and on.
- **Breaks by hand:** 6 in the stylesheet and 3 in the code, 9 red. One stayed green at first (a long name); the check now has that case. **Ledger** 0, **lint** 0, unit 20 of 20.
- **Keyboard:** Chromium follows the new order (`reading-flow`). A browser that does not know that property goes to the lesson controls first, though they stand below.
- **Not seen:** a raised hand, a lesson being taught live, a student with a support or a review signal, a real phone.
