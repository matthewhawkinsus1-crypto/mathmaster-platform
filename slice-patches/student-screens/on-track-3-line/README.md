# Row 30, student screens 11 to 20b, on track 3's line (29 December 2026, 21:40 UTC)

**Taken into the line: the finisher put it in as 0083 to 0092, and 20b as SERVER-22; the audit's TAKE stands (21:55 UTC).** The trees below are from before the line put website files first.

**Cut on the line's end `e54ed1843f92283a869cf81776b18f682741205d`** (base `c7d76ab2144f`, track 2's 01 to 07, then 0001 to 0103 of `slice-patches/track-sleek-look/` at `460e77148c`), rebuilt here to that exact tree.

- **End tree: `ed68036daa38e5fad96a5cb02033253163e9e8a3`.** Without 20b: `c7be41123529`. Plain `git am`, in this order.
- **Ledger from `c7d76ab2144f` in one step: 0.** The finisher's two WORKFLOW patches still apply after it: `e6c084714423`.
- **Against the cut the audit took** (`75bb687a218d`, main `e621c17f0d0d`): compared by script, every added and removed line is the same in all eleven, code, tests and ledger records. In 16, 17, 18 and 20 only the place in a record file moved.
- **20b** changes one word in `functions/shared/weeklyPathGrade.mjs`; the student's page alone makes that sentence, so the website's release shows it. It is last, so the ten can go without it. No other file under `functions/`, no `.github/`, no `vite.config.js`.
- **No switch:** each shows to students as soon as it lands. The owner has said yes to each, by the number given.

| Patch | sha256 | Tree after | Owner | First load, change: sign-in / student Home / teacher Home |
| --- | --- | --- | --- | --- |
| `11-FOCUS-ON-ONE-BOX.patch` | `445e2e4dbb4dfd9aa751530fcfd0af493049c8c90a272364afb06404b4b78368` | `7e1abda70125` | group 14, S5 | 0 / 0 / 0 |
| `12-ROW-180-WAITING-BUTTONS.patch` | `c60c4e57986ecdb5198e9c4ec8df772e1332c779483e6d9021d42945f59d3eb0` | `d31b9d857b65` | group 14, S1 | 0 / +1 / +1 |
| `13-PHONE-TASK-FRACTION.patch` | `43249d140afb2d30b00b8288d809162c8e82e14015b278e01b0ae60e870a84e2` | `8a2cfc8069c9` | group 14, S7 | 0 / +1 / +1 |
| `14-ROW-109-LIVE-NOT-CORRECT.patch` | `f900fea51e0d5c548afd524222743138dfe3ca7365b522d6647be21bea4b9a3d` | `92e777cc6863` | group 14, S2 | 0 / +1 / +1 |
| `15-ROW-368-PATH-SAYS-NOT-CORRECT.patch` | `dc7f2fab4fe42389e45b649c0422881a1a6e7918bccb88109fd98607ba94e554` | `b948a856ff68` | Q347 | 0 / 0 / 0 |
| `16-ROW-23-ONE-CONTINUE.patch` | `f9bfdb3524cb9aa72bdcf90d95a797fe6b78679b297d2c18e7387db2d31ab270` | `7fb906cd7230` | Q347, and Q356 item 3 | 0 / -78 / -78 |
| `17-PATH-MENU-AT-THE-LEFT.patch` | `24f47fa27c2d91f853a0c0a47486aa944f1ad5872e0ad6255808fea88b783844` | `55374d675bab` | Q347 | 0 / -77 / -77 |
| `18-ROW-416-PATH-TABS-ONE-ROW.patch` | `561b345aab2b3ee49ad2bd2930ce711c91985146d3326b96d461f5eed14f16d1` | `3b777fcfbe12` | group 4, O59 | 0 / -77 / -77 |
| `19-HISTORY-NO-ANSWERS-YET.patch` | `4850dd54b8a3dea85547b0154b9241d9ee46cf943919905168bcab84dee13406` | `4a02b18fbd93` | group 14, S9 | 0 / -77 / -77 |
| `20-ROW-212-PRACTICE-SPELLING.patch` | `93b03d7561d64202a145227c9621dd23f5273330acfb55eed57228338ad03719` | `c7be41123529` | group 14, S6 | 0 / -77 / -79 |
| `20b-S6-NO-PRACTISE-LEFT.patch` | `dab5e2eb5452e9da8e217c921962f1e11244117afb13772a9fb9b572fb3b80a8` | `ed68036daa38` | group 14, S6 | 0 / -81 / -81 |

First load by `measure.mjs`, gzip bytes, from the line's end 138,273 / 663,029 / 787,323 to 138,273 / 662,948 / 787,242.

**Ran on the end tree:** every platform test that reads a changed file, 398 files, **4,153 of 4,153**; `oxlint`, no error. **Not run here:** the whole suite (the finisher runs it), browser jobs.

**Patch 20's expected value.** Row 59 already carries the words "Not enough work yet", so on this line the form with `d05b4b69c197` to `8ea8843ed519` is right, not the bare base's form in `../on-track-c7d76ab2/`. Made again on this line over all 600 made-up students: the answers differ by the spelling alone.

## Three new ones, after row 30: THE OWNER SAID YES TO ALL THREE

**29 December 2026, 23:27 UTC, by the lanes lead's board: yes to SP1 (31), SP2 (32) and SP3 (33).** Words and building only: no merge, no release. The finisher places them after 0097 and after row 583. The folder keeps its name so that links hold.

In `waits-for-the-owner/`, on the end tree above, in this order. No switch. **Student-polish audit, 29 December, 21:55 UTC: TAKE for all three once the owner says yes** (SP1, SP2, SP3 on the lanes lead's board).

**On the line as it is now, after row 60** (`6b3a99816a7a`): trees `5300f75d1a87`, `9588a2ee32e0`, `54123633fa30`, ledger 0; the server and workflow files still go on after them, `aba186fcb029`. **33 is a new cut (23:12 UTC); use no earlier one:** the first turned `touchSurvivesScreenshots.test.mjs` red, by a picture its browser check took. The audit found it and named the cure, which is in, with one sentence out of the note. No app line changed. Platform tests that read the browser checks: 370 files, 3,724 of 3,724; `myMathPathLandmarks` green in the sealed rig.

| Patch | sha256 | Tree after | Question (recommended: yes) | First load, from row 30's end |
| --- | --- | --- | --- | --- |
| `31-GRADES-BOXES-ALIKE.patch` | `ccb33737428b0fd4e33f0964987b87d22ca505e6178cbbe67e0651ce3ef84bbe` | `a425d0e472ca` | On a student's Grades, the boxes "What changed" and "Ways to raise your grade" touch and their titles differ. May they look alike, with a space between them; may "Past Marking Periods" start at the left in bold like the other titles; and may a new lesson read "New" and its name, not "New" and then "New: Lesson 4"? | 0 / -12 / -12 |
| `32-CLOSED-SKILL-OFFERS-NOTHING.patch` | `79b2443437d3b9534b7198e37a55a52a7f23a0f711b3b9163da7e2ef0ae13330` | `f632c5f29a14` | In College and Career, a skill marked "Not available" also says "Not started · Start assessment practice". May it say only "Not started"? | 0 / -12 / -12 |
| `33-PATH-ANSWER-IN-SIGHT.patch` | `0180bc608a75b9ccba7268b03bfc6294d26d4ab9bdb2ddb435b06432bc0c49f8` | `(note only since)` | On My Math Path, when a session cannot start, the reason is shown at the top of the page, out of sight on a phone. May it stay at the top of the screen, under the student's name, until it is dismissed? | 0 / -13 / -15 |

- **Pictures, today and proposed:** `../pictures-grades-path/`, made-up students.
- **Notes cured:** the polish walk's rows 135, 513 and 268, and its Grades row. 31 takes the place of this lane's older GRADES-BOXES-APART.
- **Ledger** 0 from `c7d76ab2144f` after each. **Platform tests that read these files:** 89 files, 1,104 of 1,104, on the last tree.
- **Browser, sealed rig, "proved":** `studentHomeToday`, `studentWhatChanged`, `studentGradesRaise`, `ccmrPlanHub`, `myMathPathLandmarks`, all exit 0. With the source of row 30's end and these patches' checks, `studentGradesRaise` (31), `ccmrPlanHub` (32) and `myMathPathLandmarks` (33) are red. The audit looked at a teacher's read-only Path: no button there brings the notice.
- **One check of main's edited, 31:** `tests/platform/studentWhatChanged.test.mjs`, the line that asks for `{item.text}` in a row; it now asks for that text, or the same without "New: " when the "New" mark is there.
