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
- **LC4** The other pages on a phone as in `live-day-new.jpg` and `teams-setup-families-new.jpg` (in `slice-patches/t08c-teacher-phone-live/pictures/`)? Nothing is moved to another place or reworded: shorter lines, bigger buttons. Recommended: yes.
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

## C3 to C7: cut, NOT READY (audit owed)

Hashes and trees are in the README of the patch folder. All by stylesheets alone; no page's code changed.

| Piece | Screens at 390 by 844, before and after | Browser checks, sealed rig | Breaks |
| --- | --- | --- | --- |
| C3 Class page | 10.5 to 8.4 | 23 of 23 | 3 of 3 red |
| C4 Attendance, Conduct | 6.6 and 6.1 to at most 5 each | 52 of 52 | 5 of 6 red; the sixth broke a line that did nothing, now removed |
| C5 Live Challenge | form 4.5 to at most 4.2; lobby, round, results and end were seldom seen before and fitted already but for small buttons and cut names | 59 of 59 | 3 of 3 red |
| C6 TEAMS, linked | the lists already fitted; buttons were 32px; TEAMS's own table now shows two whole lessons beside the names | 35 of 35 | 3 of 3 red |
| C7 Setup, Families | Accounts 43.3 to at most 35.5; Schedule's courses no longer slide | 85 of 85 | 4 of 4 red (one by stopping the check, not by a named line) |

- **Off:** the end tree's whole build is the launch line's, byte for byte (built at C1, C2 and C7; not at C3 to C6). First load 0 / 0 / 0.
- **On, at 601, 768 and 1366:** every page the same picture off and on, **but one: Schedule at 601.** 56 of 1,154,521 pixels differ, by at most 2 shades in 255. Every element's place, size, colour and letter is the same. With the sheet kept from arriving, the pictures are the same, so the sheet's arrival causes it, though none of its rules applies there. Two pictures with the switch off also differ from each other by as much. Sync at 1366 comes out as either of two pictures, one shade apart, off and on alike.
- **Ledger** 0 in one step from `afc3f8d44` at each piece; **lint** exit 0 at each.
- **One red not explained for certain:** Failure notices at 360 once did not say the same words as on a laptop. It did in every later run. The page has a "Loading" line, the likely cause; the check now waits up to ten seconds and prints what differs.
- **Left as they are:** the bell times' table (W7), Google Classroom (buttons 35 to 37px; it carries no name a sheet can hold to), Math Tools, Path Simulator, Demo.
- **Not seen:** a linked class in Outlook with its forecast, "Extensions to decide", families' history with entries, a game against a real server, any engine but Chromium, a real phone.

## C7 cut again; the end tree is `6757cbdc9c67`

- **C7 is `ae06942a2a35`; `65c14638bec1` is withdrawn.** A sheet stays once it is fetched, and Setup's then changed To review, Class grid, Sync and Files by a few pixels. Its rules are now tied to Class settings.
- **A new check, `teacherPhoneStaysPutJourneys.mjs`:** all 33 pages of the new teacher view, lane A's and B's too, measured alone and after every other page in one visit: the same, 35 of 35. It was red on the withdrawn cut.
- **All seven page checks again on the end tree:** 31, 61, 23, 52, 59, 35 and 85, all pass. **Off,** the end tree's build is the launch line's, byte for byte. **Ledger** 0, **lint** 0.
- **The other TEAMS tabs at 601, 768 and 1366:** compared with no class linked; the same off and on.
