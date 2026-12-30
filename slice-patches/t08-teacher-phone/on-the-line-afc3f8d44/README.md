# Track 8, pieces 1 to 4, on the launch line

Base: `afc3f8d442e6` (tree `55914f0884f7`), the tip of `claude/lane-after-release-set` at 19:19 UTC, 30 December 2026. `git am` in number order, all four together, never 02 without 04.

| # | sha256 | Tree after | Against the audited file |
| --- | --- | --- | --- |
| `01-SWITCH-AND-GRADEBOOK` | `02726bd12ccc` | `b859b6215ba9` | `vite.config.js` joined beside `TEACHER_FIRST_DAY`, both sides kept; one test line |
| `02-CLASS-GRID` | `f915a0f54431` | `24bb32d065ca` | one test line |
| `03-STUDENTS` | `8d007dfcff5e` | `d3cb6c4f5deb` | the same file |
| `04-CLASS-GRID-AFTER-AUDIT` | `6e8ad6933665` | `847c12d5511c` | the same file |

**The test line:** the unit test builds one screen by itself and took all of the app's bundler settings. The line's new file-joining setting (`joinFirstLoad`) refuses that kind of build, so the test now takes the one setting it needs. It still goes red when the guard, or the lazy import's guard, is taken away.

- **Off:** the whole build of 04's tree is the tip's, byte for byte, 744 files. First load 133,820 / 628,908 / 758,421, change 0 / 0 / 0. (Built before the test line changed; a test is in no build.)
- **Ledger** from the tip in one step: 0 after each. **Lint** exit 0. The phone unit test and `switchLedger` pass on every tree. Near tests, 105 files: 1,212 run, the only two reds were that test line, since cured.
- **Not run here yet:** `tests/platform` and `tests/tools` whole, and any browser check.
