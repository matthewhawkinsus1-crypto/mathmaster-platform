# The waiting patches, cut for main after #988

For main after #928, #954, #988, then #955, #960 and #962: tree `7af5218d1f9b9456e7d816174f20002a4f5337bd`, whose full suite is clean (23,050 pass, 0 fail, 2 skipped). In this order, each on the one above it.

| Patch (`slice-patches/after-988/`) | sha256 | Tree after it | The owner's yes |
|---|---|---|---|
| `ROW-405-timing-off-stays-open` | `ecfbc0f61a608c4d33311fc7ac95e33917ffc2b87ca39335b39e5418d6ba34ee` | `1f8e263e5febab5a17bf3c810f993637e2d85d34` | Q327; also needs a functions deploy, his separate yes |
| `STANDARDS-TEXT-AFTER-FIRST-PAINT` | `1108b624383677a0ecf85a386467aec9b9e23e8baff1b3f16d24c4630da81f9e` | `7372f347afd10932742c7dcc88802a2ba44a5d97` | Q339 |
| `ROW-236-233-connection-words` | `20fc8e8c575367d5d5d0659d4e8520ad0ebd40762890061b201e3d8cfa4f07f9` | `037583082d8948f04e1d4b7fe3b03c0122198349` | Q342 |
| `ROW-480-college-and-career-search` | `5ee07852ce7e768d59486dda3a6e8b6ca1d13e16a3f7aa2bb61a37465419d49d` | `4774667f81e571787a5f411fc0465605e5a30081` | Q347, Q348, Q361 |
| `QUESTION-BENCH-LESSONS` | `1f6d5ddff4406c81d6073ab310f5943fbcbdbe59b470afdab0309691681c5611` | `07fbdee0195f325cb0447262eebd8d5d425a9a8e` | Q397 |
| `EXAM-SKILL-CARDS-FIT` | `3bcfaccea1650dad07d6c8d65b0fa18624a1575127532584136d6ced415512e3` | `1abfcae3fa7335b8ca2c3d8d3d426c4cd3540264` | Q405 |
| `YOUR-SCHOOL-FIRST-SLICE` | `059d4f4f530d5a93c8da89939f8af7596d66b20d5b53c99cda2585d8560333a7` | `1d5bb52c4b9e9e0f4630ccc5b9c145973d017e35` | Q406, switch off |
| `ROW-459-morning-after-a-lesson` | `b576184a1281461b74820bdeb4fdf3b8ff7cab817852fd4e6571963e8a2ea410` | `e024b15d10d4097d0ceabd9629e48a50a829bda6` | Q455 for the size; the merge goes back to him |
| `TEST-IN-CLASS-TILES` | `53d7c3392b8554f40c2088d859ac9396aa1668d244ded4c319daf8fce97b47d6` | `9ed2c4383a0dce78e159a05d3f53645f02b03de9` | Q456 to build; the merge goes back to him |
| `ROWS-663-664-STANDARDS-PAGE` | `5a23429f668830c7e2001537ae324462c9e6eb8cd659063d2c99b5dd40849f9c` | `2d69b869aa0dac26d6114a21f26d8543b6a9e3c8` | none yet |

**What changed from the cuts in `slice-patches/`:** only the ledger's lists, where #928, #954 and #988 wrote beside ours. Checked for the first nine by comparing the changed lines without the ledger's records: the same. Four files are byte for byte the old ones (row 405, the standards' wording, the Question bench, the skill cards). If #988 does not land, use the old cuts; row 663 and 664's old cut goes on row 480.

**Order:** Test tiles changes lines row 459 adds, so its pull request is opened once row 459 is on main; before that the ledger, measured from main, fails.

**Audit eleven** rebuilt all ten: trees match, and its verdicts carry over. It takes rows 663 and 664's second cut, once the full suite is clean and the owner has said yes.

## Checks

- Each file was applied to the tree above it and gave its own tree. Ledger 0 at each step. Lint 0 at the top.
- At the top: 2,342 related (run before rows 663 and 664's second cut) platform tests pass; the walks `morningAfterJourneys` (44), `testInClassJourneys` (72), `standardsPageJourneys` (20) and `walkthroughJourneys` (34) pass.
- **Full suite clean on row 480's tree** (`4774667f81e5`: 23,070 tests, 23,068 pass, 0 fail, 2 skipped). It is the run for the standards' wording, rows 236/233 and row 480 together. The others have not had theirs.

## First load, in bytes as downloaded

| After | Student Home | Teacher Home |
|---|---|---|
| Main after #988 | 707,543 | 822,573 |
| #955, #960, #962 | 707,719 | 823,067 |
| Row 405 | 707,733 | 823,075 |
| Standards' wording (baseline lowered) | 700,485 | 815,933 |
| Rows 236 and 233 | 700,539 | 815,982 |
| Row 480 | 700,513 | 815,952 |
| Question bench | 700,508 | 815,946 |
| Skill cards | 700,527 | 815,975 |
| "Your school", off | 700,527 | 815,975 |
| Row 459 | 700,480 | 816,173 |
| Test tiles | 700,520 | 816,559 |
| Rows 663 and 664 | 700,483 | 816,488 |

File names change with every build and move these by some tens of bytes. With the names taken out, on teacher Home: row 459 +280, Test tiles **+317**, rows 663 and 664 **-9**. On student Home: row 459 +3, the other two 0. As built, the Test tiles are **+386** here; they were +312 on the older main.
