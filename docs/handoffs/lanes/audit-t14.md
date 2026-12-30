# Audit, track 14: the same numbers for every student

30 December 2026. Made by the auditor of track 15's exams, at the lanes lead's request. The lane's commit `6692d965f` on `claude/lane-t14-same-numbers`. Base: `ad2e1ba374aa` with trial 02 to 60, tree `49ded93b210f`, rebuilt here.

**Newer cuts are not read here.** At 19:06 UTC the lane sent a follow-up, 01b, and 02 and 03 cut again. The lanes lead gave those to another auditor at 19:16. The verdicts on 02 and 03 below are for the cuts named in the table, which are withdrawn. 01 has not changed.

## Verdicts

| Piece | sha256 | Tree after, rebuilt here | Verdict |
| --- | --- | --- | --- |
| 01, one example for everyone | `6eb687277e71` | `6e849c67fbe9` | **TAKE** |
| 02, examples keep clear | `bbe121256747` | `2b3c363ee373` | **TAKE** |
| 03, practice keeps clear | `d3620071b322` | `25173727142a` | **TAKE** |

02 and 03 are to hold that an example or practice problem shown to a student is never one of that student's own questions. The first cut of both (`ce95df562566`, `22069e2e46ad`) had two faults: detail with the owner. Both are mended in this one.

**Owed before READY:** the whole unit suite and `tests/tools` on `25173727142a`, and the look on the sealed rig with the switch on, once more, since 02 and 03 changed. The lane is running the first two. **02 and 03 stay owner-gated (WI6).**

**A choice for the lanes lead or the owner.** Where an example a lesson wrote is held back, there may be no other to play, and the button is then not offered. In the lesson files this happens on a few questions. Detail by message.

## All three, switched off

- Every tree, built with one stamp, gives the base's site: 745 files, byte for byte, for 01 and for the new 02 and 03. So the first load does not move.
- The switch ledger is 0 on the base and on each tree, each in its own checkout, by the repository's own command in one step from `9c9f13f819e7`.
- On the tree with all three: `switchLedger.test.mjs`, the four new test files and the tests of worked examples and practice problems, 179 of 179, none skipped. Lint: no error.
- By the lane's own runs, on the first cut: `tests/platform` 25,891 of 25,893, 2 skipped; `tests/tools` 2,169 of 2,169.

## 01, one example for everyone

- **Read a second way.** I used a reader of my own, which tells two equations apart by their values and shares no code with the lane's. In the eight lessons its tests cover, it draws 55 examples. Against 37,352 versions dealt to made-up students, no example shares a line or an end point with one, but for the axes, which are left out on purpose. My reader does not see an upright or level line; for those I rely on the lane's second reading.
- **Worked by hand.** A sample of the examples: lines, slopes, crossing points and the turned sign are right.
- **My break:** with the check of the end point taken out, its test goes red.
- **A gap, not owed now, to be mended before anything asks for these examples.** A line another question gives only in words is not seen: two points, "slope 1 and y-intercept 5", boxes for slope and intercept, a table typed as text, a story. I looked for points, boxes and slope-with-intercept wording in the eight lessons, and no example shares such a line. The file headers say what cannot be read counts as stated; for these it does not.

## 02 and 03, switched on

- **Measured with a matcher of my own,** which shares no code with the lane's, over all 55 lesson files with three made-up students: 2,430 example views and 5,878 practice draws. I read by hand what it flagged. No example and no practice problem is one of that student's own questions. No practice problem is left with nothing to draw.
- **Made up by me:** for every example and practice problem of the lesson files, a student who has a question worded just like it. None gets through.
- **My breaks of the new lines:** eight, all red. Five are in what counts as a match or is offered. Three are in what the screen says each question is dealt from: a new question asked for, a section where everyone shares a version, and the numbers the server has saved. The test of those runs the screen's own lines.

## The two tests 02 rewrites

Neither is loosened. I broke what each holds, on the first cut, and each went red; those lines have not changed since: an example built where the section offers none, one always played whole, and today's function replaced with the switch off.

## Not run

By me: the whole unit suite, CI's browser jobs, the emulator suites, and these pieces on a screen. The lane looked at the screens on the sealed rig on the first cut, and is running CI's two browser jobs for these screens.
