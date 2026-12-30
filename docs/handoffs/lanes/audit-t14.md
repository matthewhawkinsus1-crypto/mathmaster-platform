# Audit, track 14: the same numbers for every student

30 December 2026. Made by the auditor of track 15's exams, at the lanes lead's request. The lane's commit `4fe165392` on `claude/lane-t14-same-numbers`. Base: `ad2e1ba374aa` with trial 02 to 60, tree `49ded93b210f`, rebuilt here.

## Verdicts

| Piece | sha256 | Tree after, rebuilt here | Verdict |
| --- | --- | --- | --- |
| 01, one example for everyone | `6eb687277e71` | `6e849c67fbe9` | **TAKE** |
| 02, examples keep clear | `ce95df562566` | `db37a20ceece` | None: the lane is cutting it again |
| 03, practice keeps clear | `22069e2e46ad` | `98f173360e03` | None: the lane is cutting it again |

02 and 03 are to hold that an example or practice problem shown to a student is never one of that student's own questions. I asked for changes to both, by message: detail with the owner. The lane agrees.

## All three, switched off

- The four trees, built with one stamp, give the same site: 745 files, byte for byte. So the first load does not move.
- The switch ledger is 0 on each of the four trees, each in its own checkout, by the repository's own command in one step from `9c9f13f819e7`.
- On the tree with all three: `switchLedger.test.mjs`, the four new test files and the tests of worked examples and practice problems all pass, none skipped.
- By the lane's own runs: `tests/platform` 25,891 of 25,893, 2 skipped; `tests/tools` 2,169 of 2,169.

## 01, one example for everyone

- **Read a second way.** I used a reader of my own, which tells two equations apart by their values and shares no code with the lane's. In the eight lessons its tests cover, it draws 55 examples. Against 37,352 versions dealt to made-up students, no example shares a line or an end point with one, but for the axes, which are left out on purpose. My reader does not see an upright or level line; for those I rely on the lane's second reading.
- **Worked by hand.** A sample of the examples: lines, slopes, crossing points and the turned sign are right.
- **My break:** with the check of the end point taken out, its test goes red.
- **A gap, not owed now, to be mended before anything asks for these examples.** A line another question gives only in words is not seen: two points, "slope 1 and y-intercept 5", boxes for slope and intercept, a table typed as text, a story. I looked for points, boxes and slope-with-intercept wording in the eight lessons, and no example shares such a line. The file headers say what cannot be read counts as stated; for these it does not.

## The two tests 02 rewrites

Neither is loosened. I broke what each holds, and each went red: an example built where the section offers none, one always played whole, and today's function replaced with the switch off.

## Not run

By me: the whole unit suite, CI's browser jobs, the emulator suites, and these pieces on a screen. The lane looked at the screens on the sealed rig, and is running two of CI's browser jobs.
