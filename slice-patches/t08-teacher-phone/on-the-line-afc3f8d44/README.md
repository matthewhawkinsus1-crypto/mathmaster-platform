# Track 8, pieces 1 to 5, on the launch line

**READY, switched off: the audit's TAKE on all five, nothing owed, 21:01 UTC, 30 December 2026.**

Base: `afc3f8d442e6` (tree `55914f0884f7`), the tip of `claude/lane-after-release-set` at 19:19 UTC, 30 December 2026. `git am` in number order; 01 to 04 all together, never 02 without 04; 05 after them.

| # | sha256 | Tree after | Against the audited file |
| --- | --- | --- | --- |
| `01-SWITCH-AND-GRADEBOOK` | `02726bd12ccc` | `b859b6215ba9` | `vite.config.js` joined beside `TEACHER_FIRST_DAY`, both sides kept; one test line |
| `02-CLASS-GRID` | `f915a0f54431` | `24bb32d065ca` | one test line |
| `03-STUDENTS` | `8d007dfcff5e` | `d3cb6c4f5deb` | the same file |
| `04-CLASS-GRID-AFTER-AUDIT` | `6e8ad6933665` | `847c12d5511c` | the same file |
| `05-MASTERY-AND-TESTS` | `8da7ffdc22a7` | `da09958ff70c` | the withdrawn `9c9383ebb58b`: the browser check only. The stylesheets are the same |

**The test line:** the unit test builds one screen by itself and took all of the app's bundler settings. The line's new file-joining setting (`joinFirstLoad`) refuses that kind of build, so the test now takes the one setting it needs. It still goes red when the guard, or the lazy import's guard, is taken away.

- **Off:** the whole build of 04's tree is the tip's, byte for byte, 744 files. First load 133,820 / 628,908 / 758,421, change 0 / 0 / 0. (Built before the test line changed; a test is in no build.)
- **Ledger** from the tip in one step: 0 after each. **Lint** exit 0. The phone unit test and `switchLedger` pass on every tree. Near tests, 105 files: 1,212 run, the only two reds were that test line, since cured.
- **05's tree off:** the tip's, byte for byte. Ledger 0, lint exit 0.
- **Browser checks on this cut, sealed rig (`946e22f43098`):** Gradebook 37 of 37, Class grid 33 of 33, Students 23 of 23, Mastery and Tests 36 of 36.
- **Both whole suites, alone, on 05's tree `da09958ff70c`,** ended before 20:46 UTC: `tests/platform` 25,714 tests, 25,712 pass, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165. They were not run on 04's tree by itself.
- **Fit:** all five apply unchanged on `eb49e40c0b33`; nothing was run there.

**Landing beside track 9 (full screen and desktop view):** both add a row at the end of the table in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`, so that page stops there. Keep both rows.

**The audited files, on `ad2e1ba374aa`,** one folder up: 01 `c190adb215a4`, 02 `0139f673ee3e`, 03 `8d007dfcff5e`, 04 `6e8ad6933665`, end tree `f789ce429a68`. (05 there, `9c9383ebb58b`, is withdrawn.)

**Fit, 30 December, 23:42 UTC (nothing was run on either):**

- On the line's tip `ca7dc16a5`: all five by plain `git am`, end tree `2347ddb891a4`.
- On the integrator's posted end, tree `d2941fbe7e47`: 01, 03 and 05 by plain `git am`; **02 and 04 need `git am -3`**, for one ledger record (`GradebookGrid.jsx.json`), with no conflict. Lane B tried it: `d5d26ad5e721` after 02, `a8aef32b1fa0` after 04, `f0a8766036c9` after 05.
