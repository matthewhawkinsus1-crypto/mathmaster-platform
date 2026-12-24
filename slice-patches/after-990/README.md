# The joins and the waiting patches, for main after #990 and the late-answer patches

**Use this set if main gets, in this order:** #954 (`ae3003d920f7`), #988, #990, LATE-ANSWER-MOVES, HOME-SAYS-LATE-ANSWERS-WAIT (sha256 `7453e1fca5ec`), then #955, #960, #962. #928 is on main already. If the two late-answer patches do not land first, use `slice-patches/after-988/`.

## The three joins: the files do not change

The steps and files of `slice-patches/joins-91a552ff/README.md`, with `JOIN-PR960-after-988.diff` for #960. Tried here step by step on main at tree `a41397f0590a`.

| Pull request | Head | Tree when joined alone | Tree when merged in order |
|---|---|---|---|
| #955 | `8909d185fdb6` | `18f13daa87b228ca14f7dc8531272ee49e832cd1` | `18f13daa87b228ca14f7dc8531272ee49e832cd1` |
| #960 | `a62ff0553c1a` | `015668dc9d93625be293d7cba640e0fb467cb0c6` | `2568d055b7a1e3cf3bdc6012b7844a79d64f3c8f` |
| #962 | `82f8ed19f3b1` | `96a737dd7a44260e6d5b109d08cde334d9038d5a` | `2ce0d630789f14ab7cd8784d365afe4c96fc1888` |

#960 also clashes on the ledger record of `TestCycleControls.jsx` when joined. The steps cover it. Ledger 0 on each.

**The clean suite on `7af5218d1f9b` does not count for this main. A full suite on `2ce0d630789f` is running.**

**If the owner refuses HOME-SAYS-LATE-ANSWERS-WAIT:** main before the joins is `3ba4f7794bd6`, and the three joins on it give `0f7be71e27d07814895e4fc5bca54792e5da2abd`. No full suite has run on that tree. It differs from `7af5218d1f9b` in 20 product files, so that clean run does not count for it.

## The waiting patches, in order

| Patch (`slice-patches/after-990/`) | sha256 | Tree after it | The owner's yes |
|---|---|---|---|
| `ROW-405-timing-off-stays-open` | `ecfbc0f61a608c4d33311fc7ac95e33917ffc2b87ca39335b39e5418d6ba34ee` | `9b19c08d86b3b2a5b2b6b4c8aab79c3e63b1cee4` | Q327; also needs a functions deploy, his separate yes |
| `STANDARDS-TEXT-AFTER-FIRST-PAINT` | `1108b624383677a0ecf85a386467aec9b9e23e8baff1b3f16d24c4630da81f9e` | `e8365970ed4b1730d50be4812244875d698f643e` | Q339 |
| `ROW-236-233-connection-words` | `20fc8e8c575367d5d5d0659d4e8520ad0ebd40762890061b201e3d8cfa4f07f9` | `3f73501ac8f2ce5276150c7fb90bfdc6409eaf0b` | Q342 |
| `ROW-480-college-and-career-search` | `5ee07852ce7e768d59486dda3a6e8b6ca1d13e16a3f7aa2bb61a37465419d49d` | `5cec382a1e7a4f44a7bcdf045301fc61776fa020` | Q347, Q348, Q361 |
| `QUESTION-BENCH-LESSONS` | `1f6d5ddff4406c81d6073ab310f5943fbcbdbe59b470afdab0309691681c5611` | `88a046873a91b7ae7b444a1dd633c056a40510a6` | Q397 |
| `EXAM-SKILL-CARDS-FIT` | `3bcfaccea1650dad07d6c8d65b0fa18624a1575127532584136d6ced415512e3` | `acc7d675a830fd11c8977561bbbc2954ad3da7a8` | Q405 |
| `YOUR-SCHOOL-FIRST-SLICE` | `ed0b1d2f0fbb9aa44805c6721cbdbfc11497cc164a5e665dd50a6dd70c32ffa1` | `3f8cc34cedb17310db2ff9722be07dc52ba05199` | Q406, switch off |
| `ROW-459-morning-after-a-lesson` | `d0ec31be7ef276d6dca940540e5b091fe5dd25a57e5fb91af2f95c5d1769ea34` | `71e130e08062cb613cf98c30926f205da9cc3409` | Q455 for the size; the merge goes back to him |
| `TEST-IN-CLASS-TILES` | `90c5227aa3f002e1701fd76d878afad21f2986080a38d1362cc50175b5240e57` | `85197faaf4a989e2c1971940e4ee135199287af5` | Q456 to build; the merge goes back to him |
| `ROWS-663-664-STANDARDS-PAGE` | `5a23429f668830c7e2001537ae324462c9e6eb8cd659063d2c99b5dd40849f9c` | `c5bc387d1586d0ce6c73d6a3182279b511459bc1` | none yet |

Every patch changes the same lines as its cut in `after-988/`, outside the ledger's records. Seven files are byte for byte the same; "Your school", row 459 and Test tiles have other ledger records. Test tiles is opened once row 459 is on main.

**Row 459 and Test tiles with the late-answer row on Home:** only the ledger's records clash. At the top of the stack the walks pass: row 459 44, Test tiles 72, standards page 20, and the new view's parity driver 27 of 27 at 1366 in light, with its three late-answer journeys. 2,114 related platform tests pass. Lint 0; ledger 0 at each step. No walk shows a late-answer row, a lesson from the day before and a Test's tiles on one screen.

Row 480's suite is clean on the main without the late-answer patches and #990 (`4774667f81e5`: 23,070 tests, 23,068 pass, 0 fail, 2 skipped). It needs a new run on `5cec382a1e7a4f44a7bcdf045301fc61776fa020`.

## First load, in bytes as downloaded

| After | Student Home | Teacher Home |
|---|---|---|
| Main before the three joins | 707,586 | 822,661 |
| #955, #960, #962 | 707,722 | 823,078 |
| Row 405 | 707,734 | 823,103 |
| Standards' wording (baseline lowered) | 700,496 | 815,986 |
| Rows 236 and 233 | 700,533 | 816,010 |
| Row 480 | 700,515 | 815,990 |
| Question bench | 700,519 | 815,985 |
| Skill cards | 700,521 | 815,984 |
| "Your school", off | 700,521 | 815,984 |
| Row 459 | 700,536 | 816,299 |
| Test tiles | 700,508 | 816,555 |
| Rows 663 and 664 | 700,528 | 816,577 |

File names change with every build and move these by some tens of bytes. With the names taken out, on Teacher Home: row 459 **+277**, Test tiles **+315**, rows 663 and 664 **-10**.
