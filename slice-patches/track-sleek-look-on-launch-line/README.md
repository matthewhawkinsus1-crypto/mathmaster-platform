# Track 3, a sleek, consistent look, and step 2, cut again on the launch line

**REPLACED on 30 December 2026 by `../track-3-fifth-step/`.** Kept for the record; do not build from here.

**In place of `../track-sleek-look/` and `../track-sleek-look-step-2/`,** which stay as they were for the record. Cut 30 December 2026. The owner's yes to landing it in the launch releases: Q706; to X6, the Move to Folder sentence and the bytes: Q710. Each merge, release and switch is its own yes. Applied nowhere by this lane.

## How to build it (30 December, 12:59 UTC)

| Step | What | Tree after |
| --- | --- | --- |
| 1 | the launch line, `b838b7303c45` (`claude/lane-after-release-set`), then its `slice-patches/launch-trial-other-side/` 02 to 33b, `git apply --index` in file-name order | `41aaa78efe5e` |
| 2 | `base/27-CONTACTS-1c` (`0377d93df2eb`) and `base/28-ROWS-34-TO-36` (the change of `02546d80aa50`), `git apply --index` | **base** `e6e75cbc3c31c3f2c2d9f914ec62f5ab40a86b1f` |
| 3 | `0001` to `0103`, `git am` in file-name order | **website end** `8981344148baf603e7ff01723826ab70e909516e` |
| 4 | `step-2/01` to `04` | `dbbed5faeab9`, `a22ecf4ba6a5`, `47b126f98212`, **step 2's end** `352d8af18ad0e5f6c34b41020d9d3a72beab3234` |
| 5 | `SERVER-01` to `23` (no 22), `WORKFLOW-01`, `02` | **full end** `9273dc6bcb067f0c76451414c967c728a60159fd` |
| 6 | `WORKFLOW-03`, `04` (row 63: they land with this or before it) | `2427ff12e9e0` |

Built from these files in a fresh checkout: these trees. Hashes: `SHA256SUMS`. Ledger from `9c9f13f819e7`: 0 on the base and the full end.

**After the full end, before step 6,** plain `git am`, ledger 0 after all four:

| Row | File | sha256 | Tree after |
| --- | --- | --- | --- |
| 76, **must land with this line** (without 0092 and SERVER-22, My Math Path still says "colours") | `20c-WHAT-THE-COLORS-MEAN`, `claude/lane-polish-student-screens` | `f799722c7a25` | `386575cb349c` |
| 71 | `1-ONE-TRY-SAID-ONCE`, `claude/lane-polish-fixes-question-screen` | `4d40862a4e17` | `e2a6106b77de` |
| N1 | `QUESTION-HEADING-NOT-TOOL-NAME-STRIP-KEEPS-ITS-HEIGHT-2`, the same branch | `b6983763f060` | `94845f340ddf` |
| 70 | `3-DRAFT-SAVED-ONLY-WHEN-TYPED-ADDS-NO-BYTES`, the same branch | `fee2977d5754` | `90091573f758` |

**If all of row 30's eleven land** (`claude/lane-polish-student-screens`, `slice-patches/student-screens/on-launch-line-recut/`, 20c first, in name order), row 71 needs another file after them: `1-ONE-TRY-SAID-ONCE-AFTER-ROW-30`, `b735e7efd1dc`, in place of `4d40862a4e17` (one ledger record; audit two, confirmed). N1 and 70 stay. Tried on the full end `9273dc6bcb06`: all fourteen plain, end `17d5404677b7`, ledger 0.

**With the trial list's second step (34 and on) underneath,** two ledger records stop: 0057 and 0084 (tried to 45, on `82562bd0f8bb`). They are cut when that step is on the line.

**The numbers are the old ones.** Not here: `0092` and `SERVER-22` (the "Practice" spelling on the launch line and row 76 replace them), `0082` (one ledger record, nothing left in it). New: `0052-0-VITE-THREE-SETTINGS`, before `0052`. The first-hour lane's button cure `052182002c60` is **`0028`**, the same lines outside `docs/`. **No switch but Gate Rider's (`SERVER-06` to `21`), off.** Everything else shows as soon as it lands.

## What ran, and on which tree

What the line changes outside the ledger is the same on every base below, by checksum (`179cb2e5347545b0`). What differs is the code under it.

| On | What | Result |
| --- | --- | --- |
| `9273dc6bcb06`, **this end** | the line's own test files with contacts' and rows 34 to 36's | 1,097 of 1,097 |
| | first load, sign-in / student Home / teacher Home, gzip bytes | base 133,820 / 628,908 / 758,394; website end **0 / -116 / -2,022**; full end 0 / -115 / -2,022 |
| | **emulator suites, CI's own 48** (`full-platform-suite.yml`), sealed, ended 14:25 UTC | 48 of 48: 40 plain, 2,255 tests, 0 fail, 0 skipped; `real-rules-browser` 8 of 8 |
| `4c26ac285d80`, this end with row 30's eleven files | row 30's lane, by its message: whole suite | 28,262 run, 2 skipped, 6 failed for a server package its checkout lacked; those two files with it 30 of 30 |
| `04834baf7cde`, the same line on `b094128cc` | **the whole suite** | 26,026 tests, 26,024 pass, **0 fail**, 2 skipped; `tests/tools` 2,201 of 2,201; lint 0 |
| | browser jobs, sealed rig, alarm proved and silent | 7 of 7, 131 steps: `browser-accessibility-keyboard-and-names`, `teacher`, `teacher-case-review`, `polish-screens`, `-2`, `app-urls`, `teacher-new-view` |
| | `npm run build && check-first-load-budget.mjs` | exit 0; under the baseline on all three |
| | Gate Rider off: the site built without and with `SERVER-06` to `21` | all 747 files byte for byte the same |
| `076285297981`, step 2's end on `b094128cc` with row 30's eleven files | row 30's lane, by its message: whole suite; 13 browser jobs | 28,148 tests, 0 fail, 2 skipped; 137 steps, 0 failed |

**Not run on `9273dc6bcb06`:** the browser jobs above, and the whole suite by itself; its code differs from `04834baf7cde` only under the line.

**One check goes red now and then,** by row 39's lane: `grabTheGraph.mjs` in `pass3-student-screens-2`, "page.goto: Timeout 30000ms exceeded", also on this line without that lane's patches. The cause is not proved.

## Audits, 30 December

Audit one: row 59's part and `0052-0` TAKE, `SERVER-06` to `21` CONFIRMED, the rest CONFIRMED UNCHANGED. Audit two: `0060` to `0081` CONFIRMED. Audit three: step 2's four CONFIRMED, TAKE. The student-screen polish audit: rows 30, 60, 583, SP1 to SP3 and the calculator TAKE. Track 4's lane: YES to the change in its test. All read these same patch lines, on the earlier bases.

## What an auditor must read: every line outside the ledger that is not the audited cut's

Compared by program, file by file. All the others only joined, and their ledger records moved.

| File | What is different |
| --- | --- |
| `0026` | one word in one sentence, on the launch line's own switch line: "Grade Transfer" is "Grade Export". The half for a district without Google Classroom said so already. The test list that went with first day 05 is not touched |
| `0052-0-VITE` | new: `vite.config.js`, the name link's file set beside lightweight's joined files and goal setting's rule. Written as two blocks, the later one silently won |
| `0052` | `vite.config.js` is no longer in it; `gradesDetailsWords.test.mjs` checks that all three settings are there; two cases of `responseInspectorJourneys.mjs` carry the launch line's `right: true` beside our words |
| `0053` | the pinned fingerprint, made again. With its words put back to "Establishing Baseline" it is the launch line's own `aa0321fe07a1`, so words are all that moved |
| `0056` | smaller: "practise" to "practice" is on the launch line already |
| `WORKFLOW-02` | stands beside Grab the Graph's step and its area |

`0005`, `step-2/01` and `SERVER-06` stopped on neighboring lines; joined, their own added and removed lines are the audited ones.

## Older bases, for the record

`older-bases/` holds `0088` and the contacts patch as they were on `ef6131163379`, and piece 3, which is now the trial list's own 33.

| Base | Website end | Step 2's end | Full end |
| --- | --- | --- | --- |
| `ef6131163379`, first form of `0052-0` | `081eeb8a17ad` | `5dfd33d9f276` | `03906f8da25b` |
| `ef6131163379` | `01960a570861` | `f81b20f325bc` | `76475806cc95` |
| `b094128cc`, first form of `0052-0` | `ca2c2dca8910` | `3626f2f704b2` | `828eee887aad` |
| `b094128cc` | `3e585f64aa52` | `fcd18f39c50e` | `04834baf7cde` |
| `82562bd0f8bb`, to 33b, older contacts | `73f7af622e26` | `ec92813cd0d4` | `aa114ec44e07` |

The first form of `0052-0` (`f0842d1f3b7a`) had one red in the whole suite, 26,012 of 26,015: lightweight's `firstLoadChunks.test.mjs` counted one file group in every build. The form here (`f0988dd44d8b`) names in that test exactly the groups there may be, in order, with no priority. Shown red, each alone: a third group, the group renamed, the plan's group missing, the new group first, a priority on it, a harness with one more group.
