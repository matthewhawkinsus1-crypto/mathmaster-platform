# Row 30, student screens 11 to 20b, on track 3's base (29 December 2026)

**A trial on the bare base, not the cut to land.** The cut to land is made on the end of `claude/track-sleek-look` (order 59, 39, 30, 60).

- **Base:** `c7d76ab2144fbb693adca84636d7f500e1953a82`, tree `eb25ffd68496`. It holds none of the eleven.
- **End tree:** `3df37aa325fb5b63c306cd9d3fd92838fd68d8db`. Without 20b: `3f583138f1b3`. Ledger from the base in one step: 0.
- **Moved:** 16, 17, 18 and 20 in their ledger records only; 20 also in one expected value (below). The other seven are the same bytes as on main `e621c17f0d0d`.
- **Owner:** yes to all eleven. They change what students see today; no switch.

| Patch, in order | sha256 | Tree after | First load, change from the base |
| --- | --- | --- | --- |
| `11-FOCUS-ON-ONE-BOX.patch` | `445e2e4dbb4dfd9aa751530fcfd0af493049c8c90a272364afb06404b4b78368` | `ced5bbf8f7b0` | 0 / 0 / -2 |
| `12-ROW-180-WAITING-BUTTONS.patch` | `c60c4e57986ecdb5198e9c4ec8df772e1332c779483e6d9021d42945f59d3eb0` | `7211a99e554c` | 0 / 0 / -2 |
| `13-PHONE-TASK-FRACTION.patch` | `43249d140afb2d30b00b8288d809162c8e82e14015b278e01b0ae60e870a84e2` | `af9c0149886b` | 0 / 0 / -2 |
| `14-ROW-109-LIVE-NOT-CORRECT.patch` | `f900fea51e0d5c548afd524222743138dfe3ca7365b522d6647be21bea4b9a3d` | `698ac518f873` | 0 / 0 / 0 |
| `15-ROW-368-PATH-SAYS-NOT-CORRECT.patch` | `dc7f2fab4fe42389e45b649c0422881a1a6e7918bccb88109fd98607ba94e554` | `c0dea51c3089` | 0 / 0 / 0 |
| `16-ROW-23-ONE-CONTINUE.patch` | `f9bfdb3524cb9aa72bdcf90d95a797fe6b78679b297d2c18e7387db2d31ab270` | `2f129677cf7f` | 0 / -77 / -77 |
| `17-PATH-MENU-AT-THE-LEFT.patch` | `b0ae86d6dd839877ede2c420079d31209c07460df58d31b7bb09a6719b2857b8` | `e09539e4051c` | 0 / -77 / -77 |
| `18-ROW-416-PATH-TABS-ONE-ROW.patch` | `af7d9d989121f5284808016c936ba8e07061b302bda0e7a6d89f25fe21b1d34d` | `422f47b7e59c` | 0 / -77 / -77 |
| `19-HISTORY-NO-ANSWERS-YET.patch` | `4850dd54b8a3dea85547b0154b9241d9ee46cf943919905168bcab84dee13406` | `6758b870e0b6` | 0 / -77 / -79 |
| `20-ROW-212-PRACTICE-SPELLING.patch` | `696fdd6ebcb2d75c8717279ad10bc3c00eeb3cf7e0f1780f57da907b1a261191` | `3f583138f1b3` | 0 / -77 / -77 |
| `20b-S6-NO-PRACTISE-LEFT.patch` | `dab5e2eb5452e9da8e217c921962f1e11244117afb13772a9fb9b572fb3b80a8` | `3df37aa325fb` | 0 / -80 / -82 |

First load is sign-in / student Home / teacher Home, gzip bytes, by the integrator's `measure.mjs`. The base measured here: 138,273 / 663,040 / 789,205. The end: 138,273 / 662,960 / 789,123.

**The expected value in 20:** `tests/platform/assignmentAverageSecureAtMost.test.mjs`, a fingerprint, `85063411808c` to `aa0321fe07a1`. All 600 made-up students' answers were compared: they differ by the spelling "practis"/"practic" alone. If row 47 lands first, the same step is `d05b4b69c197` to `8ea8843ed519`.

**20b touches `functions/shared/weeklyPathGrade.mjs`,** one word of one sentence. Only the student's page makes that sentence, so the website's release alone shows it.

**Unit tests that read a changed file,** 396 files: 4,126 tests, 4,125 pass, **1 fail on the bare base**: `studentWordsAmericanSpelling.test.mjs` (20b's own) finds three "practise" in Recovery's sentences. Row 59's `0062-Set-F-13-S6-PRACTICE-IN-RECOVERY` cures exactly those; with it on this tree the test passes. **So row 59 goes before row 30.** (One note's text changed after that run; its two tests ran again, 23 of 23.)

**Not run here:** the whole suite, browser jobs.
