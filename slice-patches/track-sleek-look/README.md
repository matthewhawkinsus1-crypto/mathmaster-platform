# Track 3, a sleek, consistent look: the one line, in landing order

**This line sits on track 2's line after its patch 07:** tree `963fba04c65b2bd15da8e084a63ef662b59596b6`. To build it, on commit `c7d76ab2144fbb693adca84636d7f500e1953a82` (`claude/lane-after-release-set`), `git apply --index` files 01 to 07 of `slice-patches/track-first-day/`, on `claude/lane-new-teacher-first-day` at `bb1058190`.

**Track 2's 08, 09 and 10** (its end `90162b98cc7e`) change no file of this line. With them in first, everything here applies, full end `b48eb91fd182`, ledger 0. When track 2 moves and touches no file of ours, only the trees are stated again.

Then plain `git am slice-patches/track-sleek-look/*.patch`: the names sort into landing order. All of them, the offered WORKFLOW-03 and 04 too, end at `df1de8b5c630`. The switch ledger is measured from `c7d76ab2144f` in one step: 0 at the website end and at the full end.

| Part | Files | End tree |
| --- | --- | --- |
| **Website and tests only**, nothing under `functions/` or `.github/` | | |
| row 59, its website part | 0001 to 0059 | `20c4d83509cd5d8eaf1a9849d2d9a36f5be96215` |
| row 39, the eleven | 0060 to 0082 | `ca951fc7cd5f3df9a65c534251131174f9188844` |
| row 30, student screens 11 to 20 | 0083 to 0092 | `dae5fd6a8098bafd6c58a82b80e08a4736a0c745` |
| row 60, its five with the owner's yes | 0093 to 0097 | `6b3a99816a7af435ec67513669a9e19132c615c2`, **proved** |
| the cure of row 59's phone check, a test only | 0098 | `d15c80a92dc05457d7fe3bd5c4eb6d98909e57fe` |
| row 583, the late answers list (N94) | 0099 | `cd070bddde220a2b7a96008e590a931e9b9bdb12` |
| student screens 31, 32, 33 (SP1 to SP3) | 0100 to 0102 | `06fec44fb45eb8706b3293c479a5b826bb1bd1f4` |
| the calculator (CL1), one file with two commits | 0103 | **`2d06479e6cf5ccc2ed8ec800d22cd39608910b8d`** |
| **With server files:** row 59's (the content upgrade, the late-work words, ten lines of the Test checks, Gate Rider whole), then row 30's 20b (one word), then one check of row 60's that needs Gate Rider's file | SERVER-01 to SERVER-23 | `1071cbce2b8145f764fac557ee6d500d347f9678` |
| **For the integrator to place** | WORKFLOW-01, WORKFLOW-02 | **`dfe325c7aaabf5d6fb39eb26e2d657da9f8cbb2e`**, the full end |
| **Offered to the integrator, not part of the line's own patches:** row 63, the split of `pass3-student-screens-2`. The two land together | WORKFLOW-03, WORKFLOW-04 | `df1de8b5c630b0a379253810dc23bb6fb6d9149b` |

**The order changed at 21:33 UTC, 29 December,** so that everything for the website comes before anything for the server. Every patch file is the same bytes as before; only names and trees changed.

**State, 30 December 2026, 03:35 UTC: FINAL, every piece on and every run that was asked for green.** It moves only if track 2 changes a file of ours, a red turns up, or an owner's answer takes a piece out. The lanes lead says when it is READY.

**On the full end `dfe325c7aaab`:**

- The whole suite, once: **25,627 tests, 25,625 pass, 0 fail, 2 skipped**; `tests/tools` 2,201 of 2,201; lint 0; ledger 0.
- Browser jobs, sealed rig at `8590bdb9345e`, once each, no alarm: `teacher-new-view` 4 of 4 steps, `app-urls` 19 of 19, `teacher-case-review` 9 of 9, `browser-accessibility-keyboard-and-names` 25 of 25 (this lane); `student-runtime-2` 8 of 8 (row 30's lane).
- **With the calculator but without 0098 to 0102** (`998f821ecd60`), row 39's lane, 29 and 30 December: 13 of 13 jobs, 76 of 76 commands, none red. They are the jobs that open a calculator, among them `pass3-student-journeys-2`, whose `calculatorKeypadJourneys` reads the four-function one key by key, `pass3-student-journeys`, `pass3-student-screens`, `pass3-secure-screens` and the keyboard sweeps. 0098 to 0102 change no calculator file.
- **Not run on this end:** those jobs, except the two named above; `polish-screens` and `-2`, `student-runtime`, `browser-accessibility-ratchet`, `honors-ccmr` and `student-grade-journeys`, green on `fc3d062eb302`; `question-editor` and `step-algebra-operand`, green on `fb27995c347f`; the emulator suites, last run on `fb27995c347f` (0098 to 0103 change nothing under `functions/` or in the rules). The rest of CI's browser jobs are left to CI.

**Proved before it, on the ends after 0097:**

The whole suite was green on both ends: website end `6b3a99816a7a`, 25,553 tests, 25,551 pass, 0 fail, 2 skipped; full end `fb27995c347f`, 25,623 tests, 25,621 pass, 0 fail, 2 skipped. `tests/tools`: 2,165 of 2,165 and 2,201 of 2,201. Lint 0 on both.

**Emulator suites on the full end, under the district's rules,** run by the teacher data lane, 29 December, reported 23:05 UTC: **51 of 52 pass.** The 44 ordinary suites: 2,334 tests, 0 fail. Of the eight that open a browser, seven pass. **The one red is the base's:** `test:new-class-browser:emulator` waits for an ID box with the pattern `[0-9]{1,20}` (`tests/browser/realRules/newClassJourney.mjs:118`), and the base's commit `4f978af2da` took that pattern off the box. This line changes neither file. **Confirmed by that lane, 23:12 UTC:** it fails the same way on the bare base and on the base with track 2. With the one-line, tests-only cure `REAL-RULES-STUDENT-ID-BOX` (sha256 begins `5b8824ff74ac`, `claude/lane-new-district-setup`) on this full end it passes to its end, 17 checks. So every emulator suite is green here once that cure is in; it is not on this line.

**Browser jobs, on the full end `fb27995c347f`, shared sealed rig at `8590bdb9345e`, each once. 13 of the 88 the planner names; results as they come in:**

| Run by | Jobs | Result |
| --- | --- | --- |
| this lane | `teacher-new-view`, `app-urls`, `teacher-case-review` | `app-urls` **pass**, 19 of 19 steps, 22 min; `teacher-case-review` **pass**, 9 of 9, 14 min; `teacher-new-view` **pass**, 4 of 4, with the cure 0098, see below |
| row 39's lane | `question-editor`, `step-algebra-operand`, `pass3-student-journeys`, `pass3-student-journeys-2` | **pass:** 5 of 5, 1 of 1, 8 of 8 and 12 of 12 steps |
| row 30's lane | `pass3-student-screens`, `pass3-student-screens-2`, `student-runtime`, `student-runtime-2` | **pass:** 7, 22, 15 and 8 steps, none bad; 32, **44**, 19 and 26 minutes |
| row 60's lane | `polish-screens`, `polish-screens-2`, and its own ride at 844 by 390 | **pass:** 28 of 28 steps, 31 of 31 steps, and the ride 3 of 3 |

**`pass3-student-screens-2` took 44 minutes on that lane's machine; CI stops it at 35.** Row 63 splits that job in two and has to land with this line or before it. It is here as WORKFLOW-03 and 04, as the worksheet lane sent it (`claude/lane-worksheet-whole` at `e43d6e38c2`). Checked on this line: the planner names `pass3-student-screens-2` with 17 steps and the new `pass3-student-screens-3` with 5, and the file's 78 `run: node` lines are the same before and after. **Timed here once, sealed rig, on `15721e4313bc`: both pass, 17 of 17 steps in 18 min 42 s and 5 of 5 in 17 min 27 s.** `pass3-student-screens-3` is a new check name, for the integrator's list of required checks.

**On `fc3d062eb302`, the full end before the calculator** (after 0102), row 60's lane, 30 December, 01:27 UTC: `polish-screens` 28 of 28 steps, `polish-screens-2` 31 of 31, `teacher-new-view` 4 of 4: all **pass**. `teacher-new-view` opens the late answers list (0099) there.

Row 30's lane, 30 December, 03:03 UTC, on the same end, with 0100 to 0102 on: **8 of 8 jobs pass, 92 steps, 0 failed.** Steps / minutes: `pass3-student-screens` 7 / 26; `pass3-student-screens-2` 22 / 43, undivided; `student-runtime` 15 / 18; `student-runtime-2` 8 / 25; `browser-accessibility-keyboard-and-names` 25 / 26; `browser-accessibility-ratchet` 5 / 29; `honors-ccmr` 2 / 6; `student-grade-journeys` 8 / 14. `student-runtime-2` opens the four-function calculator, so that one is asked for again on the last end.

**The red, and its cure.** `learningProfileFitsPhone.mjs`, row 59's own check: "the student has counted work, so the table is there", 20 times. The check adds a lesson of its own to the made-up school, without a district label; the new base's lists ask by district, so the lesson is not listed. The app is right. The cure gives the lesson the school's label (tests only, one line and a comment): 0098. With it the whole job passes, 4 of 4 steps, on full end `06e5fe65c741`; with the student's work taken out, the check is red again, 20 of 20. Audit one, 30 December, 01:01 UTC: TAKE.

**The other 75 are left to CI:** the planner names most of the 88 because `src/App.css` changes. They are too many for these machines; the 13 are the ones that open the screens these rows change.

**Near tests of rows 59 and 39 together,** on `8405d596fa76` (974 test files: those the rows change and those that name a source file they change): 10,471 tests, 10,470 passed. The one red, `testsAffected`, "over past pull requests", needs the repository's whole history, which this clone did not have; with the history fetched, its file passes there, 5 of 5, and on the bare base.

**First load, gzip bytes, `measure.mjs`, sign-in / student Home / teacher Home** (track 2's 04 adds the 49 bytes under this line):

| Tree | Bytes | Against the tree under this line |
| --- | --- | --- |
| base `c7d76ab2144f` | 138,273 / 663,040 / 789,205 | |
| track 2 after 07, under this line | 138,273 / 663,040 / 789,254 | |
| after row 59, website only | 138,273 / 663,029 / 787,323 | 0 / 11 smaller / 1,931 smaller |
| after 0097, `6b3a99816a7a` | 138,273 / 662,952 / 787,246 | 0 / 88 smaller / 2,008 smaller |
| its full end, `fb27995c347f` | 138,273 / 662,949 / 787,243 | 0 / 91 smaller / 2,011 smaller |
| **website end after 0103, `2d06479e6cf5`** | 138,273 / 662,938 / 787,230 | 0 / 102 smaller / 2,024 smaller |
| **full end after 0103, `dfe325c7aaab`** | 138,273 / 662,936 / 787,230 | 0 / 104 smaller / 2,024 smaller |

Lint on `8405d596fa76`: 0.

## Row 59

- **Audit one, 29 December, 21:13 UTC: TAKE AS A WHOLE**, on the owner's yeses in the table (at `4ee2e8f4f2`; the patch files are the same since).

- **None of the 82 is dropped:** neither the base nor track 2 holds any of them.
- **One line of code met track 2:** 0026, the sentence about recalculating live grades in `AssignmentQuestionEditorBase.jsx`. Track 2 keeps two versions of it, for a district with Google Classroom and one without; both now say Grade Export. Track 2's table of its own places (`hideSwitchedOffPlaces.json`) is printed again: those two lines and no other.
- **What an audit reads, against `../fourth-set-on-main-e621c17f/`:** 0026, and ledger records in 0016, 0022, 0027, 0042, 0051, 0053 and 0063. Every other file has the same changed lines; some sit at a new place.
- **The numbers are not the older folder's.** The Grade Export reasons, 0060 there, are **0054** here; the pieces with server files are the SERVER files.
- **The integrator's words stand:** its student-ID, Review and lesson-saving lines were read beside the set's in the nine source files both change. No line meets.
- **Server functions, release order, and the switch each part waits for:** as in the older folder's README. Gate Rider ships with its switch off. The rest has no switch and rests on the owner's yes in the table. X6 (a pasted reply cannot mark an exit ticket) is still open; if no, 0019 to 0023 need a new cut.

## Row 39

As its lane sent it (`claude/lane-polish-fixes-question-screen` at `468a4b9125`, `slice-patches/track-sleek-look-row-39/`, 23 files), the same bytes. Its lane says: against the cut audit two took (`c8f34c47dd21`), only places in ledger records moved; 331 near test files, 3,196 tests, 0 red; first load unchanged. No switch: each piece shows as soon as it lands. If row 47 lands first, one ledger file (`QuestionEngine.jsx.json`) needs its record joined.

## Row 30

As its lane sent it (`claude/lane-polish-student-screens` at `b1ab81741`, `slice-patches/student-screens/on-track-3-line/`, 11 files), the same bytes; 20b, its one file under `functions/` (`functions/shared/weeklyPathGrade.mjs`), goes with the SERVER files. Its lane says: every added and removed line is the same as in the cut its audit took; 398 near test files, 4,153 tests, 0 red. No switch: each piece shows to students as soon as it lands. Its three later patches, 31 to 33, are 0100 to 0102 since the owner's yes (SP1, SP2, SP3), from the same branch at `c73ba68bb`; the audit's TAKE stands on all three.

## Row 60

**Its audit's TAKE stands on this line,** 21:55 UTC, 29 December, as its lane reports it.
As its lane sent it (`claude/lane-polish-row-167-action-center-phone` at `8258359a8d`, `slice-patches/track-3-row-60/`), the same bytes, with its 0006, the late answers list on a phone (row 583), as 0099 since the owner's yes (N94). 0096 lands only with 0097. 0095 needs row 59 before it. SERVER-23 is a test only: it holds one check of 0094's that reads Gate Rider's file, which the website end does not have. No switch: each piece shows as soon as it lands.

## The calculator

`FOUR-FUNCTION-CALCULATOR-LOOK.patch` as row 39's lane sent it (`claude/lane-polish-fixes-question-screen`, `slice-patches/on-c7d76ab2/`), the same bytes. By the lead's word of 01:13 UTC: the owner's condition is met (seen inside a secure Test, 88 checks, 0 failed), the audit's TAKE stands, and with it alone on `fb27995c347f` the whole suite and 13 browser jobs were green. No switch: it shows as soon as it lands.

| File | sha256 | Tree | Owner |
| --- | --- | --- | --- |
| `0001-The-question-editor-shows-each-question-a` | `37ce843acb8fd40a4de2dbe30b6e06099281a4888d4ce1c1ce8d1e504ed2df68` | `bfbb7e5fdeb7` | Q541 |
| `0002-Switch-ledger-The-question-editor-shows-e` | `a9b3d42a2285daa9f5221dc77b244d78ed443ea1f721c0cee3c4ad52627192e4` | `e12c5184c55a` | Q541 |
| `0003-The-question-editor-counts-its-questions-` | `b10fc2d35165eedf44c3a640b621415bd7f4a6ceabc3a29bf241f494ab5466a9` | `9f26a0b4d45e` | Q541 |
| `0004-Switch-ledger-The-question-editor-counts-` | `3c7fb86f5a33fa3eed3815f4ad71cf13e03add772d25c31045902baa0333d5b2` | `85389296286e` | Q541 |
| `0005-HELD-the-window-where-a-grade-is-changed-` | `7c20bc6051e0a59b5085ae70591ad3617d67de9df37e23c218b40dbdd35ddca8` | `4e971b60d568` | Q541 |
| `0006-Switch-ledger-HELD-the-window-where-a-gra` | `50b4197eda18eda5f50ba244cf1358caa54bc1e55e647e2304eb0b96f333e64c` | `37a82da10d14` | Q541 |
| `0007-HELD-a-student-s-Learning-Profile-names-t` | `7604d74598acd9566617dc391c9455cb6afb0838517a9d5dc8764c78ff976456` | `8ce52d350322` | Q541 |
| `0008-Switch-ledger-HELD-a-student-s-Learning-P` | `3a85a041053c479a7eecff1fb0c960c7354411625e42da4ea5df136d4ad95341` | `ce61ae28f552` | Q541 |
| `0009-HELD-the-case-review-names-each-kind-of-q` | `89fe33a191e5206e43f5f1349ea8d6db5d0f63ab8d1318fe2302979b2bed20ac` | `a7ea681a6b54` | Q541 |
| `0010-Switch-ledger-HELD-the-case-review-names-` | `e54bfa5d182b0e2b1b827876d50886b196489d435965826530adf186c89d0e2e` | `968c5db3fea3` | Q541 |
| `0011-The-Library-s-filters-say-which-one-is-on` | `22fb5e325d4a2f5eaa33cfa0254f616cc0bd45f6053c13287443e4033d9a359f` | `540956720295` | Q541 |
| `0012-Switch-ledger-The-Library-s-filters-say-w` | `0658ee54fa6144a17b9f2cd900c15e9ef76fb30d3a1561a1cd82f8af0cad1e44` | `82eea174bbdc` | Q541 |
| `0013-A-blocked-clipboard-is-said-in-a-teacher-` | `9fec07ca0ce88370b2ed3eb7622878d7d742bb0de7b6bb2cbcbb2a9f93b718c5` | `5997888793f8` | Q541 |
| `0014-Switch-ledger-A-blocked-clipboard-is-said` | `9d5bfc1f034cc59e517d7be3acdedb6c15bf34351c1b4c265348827154c94873` | `aef63a99d7f5` | Q541 |
| `0015-The-Repair-Centers-say-which-question-a-r` | `f6b74ad78859c64303630c762578cef20d17de67f70fc2e3a1f64ba530b6a7b8` | `c23be62dc990` | Q541 |
| `0016-Switch-ledger-The-Repair-Centers-say-whic` | `83ec1a75250cabd25d0c31cd3f9b9d984bbd28a7adbbeddc7863710a01dc2b7f` | `6539992dc1ac` | Q541 |
| `0017-An-unfinished-upload-s-Repair-Center-show` | `8997f9e8c72f8b346efe912b5e81264d9375e89ad3273acc6ad545fc9a408ae1` | `5c45999367ad` | Q541 |
| `0018-Switch-ledger-An-unfinished-upload-s-Repa` | `a3714cfaa6433c4882fdd09995caee42fd613bae29c727ea46f7cfebaf8bdd16` | `a41df482120c` | Q541 |
| `0019-A-pasted-AI-replacement-keeps-the-questio` | `03dbe463a1a3913cf088b346dcba167be32372198c10ba8c9eb6ecd1ce6a4909` | `a190adc04341` | Q541; X6 still open |
| `0020-Switch-ledger-A-pasted-AI-replacement-kee` | `d083e3483cdd63e04ba10145b371c07e7e534635a56deabd8317fde26e66d3ff` | `1775b432657f` | Q541; X6 still open |
| `0021-The-Repair-Center-s-import-refuses-a-repl` | `385d2cb3a961e5b95ecab76b4d3ac97f75498bfebe92b4fc144e2645bbc5cf41` | `963a4ddbde7d` | Q541; X6 still open |
| `0022-Switch-ledger-The-Repair-Center-s-import-` | `28d6907adc38652ee328cae7ec33feb649c24f2e1389996544d327c57e0547be` | `125e113941d9` | Q541; X6 still open |
| `0023-Switch-ledger-the-records-of-two-stacked-` | `db7f41cbe7e2ded95268599e5ee917d2b494c523fadd909eaa402367c561fc81` | `c1896be78f22` | Q541; X6 still open |
| `0024-Putting-an-exit-ticket-back-says-its-timi` | `b9a5709cabc955c08d7a9b31716cb7a35f9cdbfd97b3e5aa1bf3a55235ec864e` | `650bd40086fa` | Q541 |
| `0025-Switch-ledger-Putting-an-exit-ticket-back` | `4d209e269fd6eb52fca5406978a1b2d7d6511d6264b41dc7f2085c64b783378d` | `10b8f03706b7` | Q541 |
| `0026-The-question-editor-names-the-Grade-Expor` | `70bca904a0cd0225fd6a88cf82780d732e275687346e02690e78a2cb1127b807` | `7b823e40548e` | Q541 |
| `0027-Switch-ledger-The-question-editor-names-t` | `84313ac8e0b05052005a5b390aeab50dd16c38ec150c4297262787c5bfcb03aa` | `7dbd8aa19f78` | Q541 |
| `0028-In-the-new-teacher-view-a-shared-button-k` | `9fdf252926637bc2c3bb520a1aa789d88aec068328ad45ae62cc57c6e8e8f24f` | `df08b7952ecb` | Q541 |
| `0029-The-new-teacher-view-walk-set-1-a-strip-t` | `274d3917e7a9871711176b3aa8200d27e95c26ec3183ff2f02f37ad8c9aa26dc` | `f6f30708fb72` | Q541 |
| `0030-The-mastery-matrix-says-its-percentages-a` | `eb92a95ad5cbf75b9734b99b53f888c8d90cb661be3856af5f26509114be4c84` | `257e62124868` | Q541 |
| `0031-Ledger-The-mastery-matrix-says-its-percen` | `2bb0790199be31ee74b8657dc8df53567e31aefc61e773c939fce2c9f1c42c2c` | `19dafe34bfb8` | Q541 |
| `0032-The-Action-Center-s-button-to-Grade-Expor` | `68523665d536224c8361b07781bad5c2821a1d6c03e1529a1fa4a3a2d225e800` | `b6b1db0d8248` | Q541 |
| `0033-Ledger-The-Action-Center-s-button-to-Grad` | `fa1fb1aa85fcbef094ea70ccb8167c69d801754ad4928f3dcef1dcd2f547ccbc` | `da47623c95c9` | Q541 |
| `0034-The-Action-Center-s-sentence-calls-Grade-` | `285298fcfaa694b5a85d36aa97241797d43f4dc1fcf6f4c6ae8860639a1cf7f9` | `f959203d23cf` | Q541 |
| `0035-Ledger-The-Action-Center-s-sentence-calls` | `edef1cf96bb5fcb6603fb8e32bab58f6de8059264a1db2db239f633e4cb12631` | `6f08324b3dd5` | Q541 |
| `0036-The-Learning-Profile-fits-a-phone.patch` | `8f3797f6b0eb2093b42e038f7da7e838ecd14c99cecc72675a940101ac9e91df` | `d4d3850e4a80` | Q541 |
| `0037-The-Learning-Profile-keeps-DOK-and-its-nu` | `efebfd9ab3558aad1cff3232fc4f842b11e0e2d64c34c583992587c3dc1c1c6e` | `2190736c7a1e` | Q541 |
| `0038-The-equation-box-says-Your-answer-not-the` | `097a35537e68ac801f914cb87fc4e2588e59329bf2992eb88db25e2da26c29d7` | `ed20b11f2567` | Q541 |
| `0039-Radical-Workshop-two-factors-stay-on-one-` | `ee214cd8c76462c5252eb78327c6ccfb258aa214b9dd1c37ac15e1a3fbb855ec` | `fa79bbb5d976` | Q541 |
| `0040-An-interval-is-drawn-with-both-its-ends.p` | `1bd104553015799ada35df6e5cc84297e6e1dab691c5ddb56a4b52a5899573d9` | `4b9dbed1b740` | Q541 |
| `0041-My-Math-Path-says-what-to-do-when-the-ser` | `9841fb1c898896d91474373e85897334456e1fb08200a3240a12b9afd13c04a6` | `4dcbca0fc60f` | Q541 |
| `0042-Grades-a-Test-not-taken-yet-has-nothing-r` | `58f19ee0d1dbc410493048a8dda4fb7cedb6556393894809cd76a40788cacb68` | `093b5c46d355` | Q541 |
| `0043-Tab-while-a-question-loads-the-student-st` | `56d069509abe69c52da417e133c152b7500bdbce9cdfeaf22caa69a526836638` | `3fc636ca3de4` | Q541 |
| `0044-A-power-asked-for-with-a-question-mark-is` | `ecdd6f5feb1e92973117b1787540ef1f9df1a8586e8734d1f853f2f419ad79d5` | `d069e3047592` | Q541 |
| `0045-Rewards-a-button-that-waits-can-be-read.p` | `1247e719e16f5bfa5620c7703fd08779377b61a62c49b87ba954c4d0840e979b` | `896ee5c9519f` | Q541 |
| `0046-Set-F-02-WHAT-SET-A-LEAVES.patch` | `8e1da0d6bfc7cb1b0d82a32d83a18579ffbef9c718476e10f59f68f973d38c37` | `788ddfd0e4f7` | Q347 |
| `0047-Set-F-03-TEST-CHECKS-HEADINGS.patch` | `f1045f1e400002a66e895bba2f7d00c8d1fee0059ce3eceae034be8cc215794b` | `7109c18f7272` | O28, Q356 |
| `0048-Set-F-04-HOME-CARD-OWN-RETESTS.patch` | `776e674dff485542161cbef16179544b3f03e3f1d20a72d43423905ddfb8e43a` | `26115309e9c6` | T12 |
| `0049-Set-F-05-STUDENT-ASSIGNMENTS-OPENS.patch` | `5f0dc400a6d4054a288f85135f1de92b6eb302463b9b9bdadc0ed4570d3e87bd` | `568c6ebbc04e` | Q347 |
| `0050-Set-F-06-FAILURE-NOTICES-NOT-READ.patch` | `f8351da8720decc56ce6fe398cdedeb925bededfe6b5d1753c449c608426853d` | `0237ffceb982` | Q347 |
| `0051-Set-F-07-CASE-REVIEW-WORDS.patch` | `93f86764f9275b094f28528d601124e9d5cc90f7ad12aaf659f74af81d4fb325` | `12aea7021af7` | Q347 |
| `0052-Set-F-08-TEACHER-SCREEN-WORDS.patch` | `518294dce1c9243f9ec83c4dfb071dbc2f07d6338b97ede4a061739cd6963df3` | `49b4d0f66e0b` | Q347 |
| `0053-Set-F-09-NOT-ENOUGH-WORK-YET-WORDS.patch` | `b2e57339ea684ef216f670b39534a0eb81570fbe7d152bd9b7effb4180593094` | `25fb7027be70` | Q347, O25 |
| `0054-Set-F-10-GRADE-EXPORT-REASON-WORDS.patch` | `2b76763edc7642fced77aa6347a87b957ca0b510dfe5e0e8e586318bd8e5b354` | `7fd933c457e4` | T13 |
| `0055-Set-F-11-PROCTOR-MONITOR-WORDS.patch` | `67c7aa0bd62e3e94b947e5a9bf5ae221a81f9294cd6b25c778d4be9e70c152be` | `4a425116be85` | T14 |
| `0056-Set-F-13-S6-PRACTICE-IN-RECOVERY.patch` | `e8983e9492fb1b04ec2a21bd9133624e59ecc48c536448cdfbeb0e93ca5a62ee` | `ba4bbfa69777` | S6 |
| `0057-Set-F-14-N96-SECTION-NAMES-WHOLE.patch` | `8932505d7349540dbe3ff3e6f8a05e370792efa5b4c4ab8557db9e0ae084a6ed` | `4b8395be68ea` | none needed (switch off, no words) |
| `0058-The-case-review-s-two-places-on-supports-` | `1b22aef8160de0ab07ab3396d09242712570f14d1fe18a71c52586fb6feef84b` | `1ecb23915154` | O51 |
| `0059-Ledger-The-case-review-s-two-places-on-su` | `9ac88110aef44f390ffa1fd2258fd1b38057519ae71f715f64ceef780330bbd4` | `20c4d83509cd` | O51 |
| `0060-STAAR-view-an-answer-box-takes-the-studen` | `f87ae5f275045efe6b2f069f21b07e56dc1f9392a4024c59098fa3c90c0fbaf6` | `0d75e7b47178` | Q356, item 4 (row 491) |
| `0061-Ledger-STAAR-view-an-answer-box-takes-the` | `984f946e7334372916fc8cc71055ac0c7a2e5f496990bd51bc9b6c83b90b358f` | `48f0d6244571` | Q356, item 4 (row 491) |
| `0062-The-regression-table-has-the-page-s-own-b` | `b77fa8c8cffb85f370136c2eba3dd91b332f96bc2cccee11da48774a07262228` | `a0de8bdc1a3e` | Q347 (rows 148, 229) |
| `0063-Ledger-The-regression-table-has-the-page-` | `b81689ef2dcd6286f440cc707e063d015f4956515b08b30fd50ef0cd9c7a9b09` | `584e62e3f4a7` | Q347 (rows 148, 229) |
| `0064-In-dark-mode-the-sample-in-a-math-box-is-` | `336359bcce588279dad75b6b8db75bb602a0eb9fddcc164e2251e40d4313f4db` | `2f9c3d5aceef` | Q347 (rows 148, 229) |
| `0065-Ledger-In-dark-mode-the-sample-in-a-math-` | `85be13c55c30f6b1dcaff1afaabec3693554fcaff0a968ac11f741370a4085bd` | `f0b6880d766b` | Q347 (rows 148, 229) |
| `0066-A-STAAR-question-s-task-card-is-pinned-ri` | `4022a932245093c57532a7bc98209e3281de6206695b8277bd434221677788c1` | `8ef23a8cd6a5` | Q3, group 15 (row 285) |
| `0067-Ledger-A-STAAR-question-s-task-card-is-pi` | `6676715c9dab7aeb88490d4838d4fd9a8fa65a6cdb8449659970fd205a351963` | `e09c897fe40e` | Q3, group 15 (row 285) |
| `0068-Function-Operations-two-by-two-in-the-new` | `dc426eeaaff79c9bcbfa155d292bdb63bbe855e2a469efcc4ce4998e27845e83` | `9db40634be57` | O75, group 3 |
| `0069-Ledger-Function-Operations-two-by-two-in-` | `963f84662bda3924dd97d8a76bb3bc4ffc7de124dfd35383b5c0b10f51106bd3` | `f56264f5cda8` | O75, group 3 |
| `0070-Mapping-diagram-the-circles-sit-in-the-mi` | `4ea6a85101970ec3ff385752687ce3d455057b266642b8e28e191ddf5b11a6ef` | `40f3f6950625` | Q4, group 15 (row 295) |
| `0071-Ledger-Mapping-diagram-the-circles-sit-in` | `d729d2c7b1f503d57193f51d825d8304547f14b16facc8bf584e1c49c5064385` | `506ee7de23cc` | Q4, group 15 (row 295) |
| `0072-The-calculator-says-Tap-a-point-not-a-gra` | `278f84ffc55603cc3a3335eaceb4851bbdebb66b88ec930ba51f09ccb0fa803b` | `9f94f2c05dab` | Q5, group 15 (row 326) |
| `0073-Ledger-The-calculator-says-Tap-a-point-no` | `a0b9405dab95d2565c364998b10a5c14b3cdac20bf73bc8fa14db35f2ae352a6` | `e42a351b8cc7` | Q5, group 15 (row 326) |
| `0074-The-step-solver-keeps-the-keyboard-s-plac` | `4262530d63b870560b53859cb346c5c7c606253890e8443c66eccc42b2937f1a` | `3eebfa8fe3b9` | Q8, group 15 (row 557) |
| `0075-Ledger-The-step-solver-keeps-the-keyboard` | `1678809c33c8008853ba54a8370b49fb4cafb67f5e018dcd6fcfe28c8d098abc` | `bf28076e4be3` | Q8, group 15 (row 557) |
| `0076-Complex-Plane-s-Powers-panel-writes-z-and` | `e58db1958df9b5d98447bd138b5ef5d7c80010557acaf3add5f21c7c77cc3b79` | `d1925821b0e5` | Q10, group 15 |
| `0077-Ledger-Complex-Plane-s-Powers-panel-write` | `b7f7b941bbf49fa5b077d786e373d32a467c9587a66048a9fbab201a5d67b398` | `012970f1bf35` | Q10, group 15 |
| `0078-The-example-above-an-empty-answer-box-is-` | `35b2a5c081c4f4d8f3a43537543bd166786cfcc233e0d2032ad219bddce278e3` | `3e3722d8a462` | O72, group 4 (row 13) |
| `0079-Ledger-The-example-above-an-empty-answer-` | `53c4e6f6981ad12ba3d0d39311302c0eb959b89bd75ab170de8465729e9651e9` | `48699830dd0e` | O72, group 4 (row 13) |
| `0080-A-tool-that-is-loading-says-Loading-the-t` | `bb8fdc8554e13c56c8767307671e8c6d80cd816eea65477b39d64fb8be0aed3b` | `758dcc7255dd` | Q7, group 15 (row 356) |
| `0081-Ledger-A-tool-that-is-loading-says-Loadin` | `1b3e8380a0797facf42e4092e8ec537a153b598fc0d13b314a8d31409d2546ad` | `1ed4bb23de52` | Q7, group 15 (row 356) |
| `0082-Ledger-one-row-of-main-s-is-as-main-has-i` | `c2581dff397429117fa563e866393a05028dd412643a6bf04008311f6116198a` | `ca951fc7cd5f` | none needed (records only) |
| `0083-Row-30-11-FOCUS-ON-ONE-BOX.patch` | `445e2e4dbb4dfd9aa751530fcfd0af493049c8c90a272364afb06404b4b78368` | `4af9a993643a` | group 14, S5 |
| `0084-Row-30-12-ROW-180-WAITING-BUTTONS.patch` | `c60c4e57986ecdb5198e9c4ec8df772e1332c779483e6d9021d42945f59d3eb0` | `e2d468900974` | group 14, S1 |
| `0085-Row-30-13-PHONE-TASK-FRACTION.patch` | `43249d140afb2d30b00b8288d809162c8e82e14015b278e01b0ae60e870a84e2` | `aea34082bd20` | group 14, S7 |
| `0086-Row-30-14-ROW-109-LIVE-NOT-CORRECT.patch` | `f900fea51e0d5c548afd524222743138dfe3ca7365b522d6647be21bea4b9a3d` | `d2e4381ef105` | group 14, S2 |
| `0087-Row-30-15-ROW-368-PATH-SAYS-NOT-CORRECT.p` | `dc7f2fab4fe42389e45b649c0422881a1a6e7918bccb88109fd98607ba94e554` | `bbee947e0a41` | Q347 |
| `0088-Row-30-16-ROW-23-ONE-CONTINUE.patch` | `f9bfdb3524cb9aa72bdcf90d95a797fe6b78679b297d2c18e7387db2d31ab270` | `2e504ae71c83` | Q347, and Q356 item 3 |
| `0089-Row-30-17-PATH-MENU-AT-THE-LEFT.patch` | `24f47fa27c2d91f853a0c0a47486aa944f1ad5872e0ad6255808fea88b783844` | `958a33b3945b` | Q347 |
| `0090-Row-30-18-ROW-416-PATH-TABS-ONE-ROW.patch` | `561b345aab2b3ee49ad2bd2930ce711c91985146d3326b96d461f5eed14f16d1` | `e39cbdad1854` | group 4, O59 |
| `0091-Row-30-19-HISTORY-NO-ANSWERS-YET.patch` | `4850dd54b8a3dea85547b0154b9241d9ee46cf943919905168bcab84dee13406` | `59219aa61da5` | group 14, S9 |
| `0092-Row-30-20-ROW-212-PRACTICE-SPELLING.patch` | `93b03d7561d64202a145227c9621dd23f5273330acfb55eed57228338ad03719` | `dae5fd6a8098` | group 14, S6 |
| `0093-Row-60-The-verdict-on-a-closed-question-c` | `10164776dfa85f1ff83ddd7970d35bed8fd56aedba1c0a26f560f45504b13d5a` | `0f79de1cf3cf` | Q347 |
| `0094-Row-60-The-verdict-stays-in-sight-when-a-` | `39917d9c252418ed18d61a27d83ad68c1d511fa3eff21e6f000431a3d16fa0f7` | `bbed0e2c8bc6` | Q347, Q356 item 6 |
| `0095-Row-60-The-bell-schedule-s-times-are-on-t` | `231209f39301a04ec030dca898afbe82785d57848b34f66aa50ca9049ba4e082` | `39d7b336370e` | Q347 |
| `0096-Row-60-The-last-try-line-says-how-the-que` | `5fdc83b421e2836283c6277d488f4c94462e94bbfea6e652e3dd4fa68f7a58f2` | `fa7c66ea46dd` | O21 |
| `0097-Row-60-The-bottom-bar-does-not-cover-That` | `4487c4954b1f650db4724e330e790347175e701597d4b713c6a15e3f455445ac` | `6b3a99816a7a` | O20 |
| `0098-Row-59-The-Learning-Profile-phone-check-c` | `9bcd0c3df242663f18cf8f0bcaade62c2deb0d8e92c47298b7d79979293c77a8` | `d15c80a92dc0` | none needed (a test only) |
| `0099-Row-583-The-late-answers-list-is-easier-t` | `e1975e65bc697e724b999404f7f20245a94d0165120f007504df6134a2c34451` | `cd070bddde22` | N94 |
| `0100-Row-30-31-GRADES-BOXES-ALIKE.patch` | `ccb33737428b0fd4e33f0964987b87d22ca505e6178cbbe67e0651ce3ef84bbe` | `2f8d22fd34d9` | SP1 |
| `0101-Row-30-32-CLOSED-SKILL-OFFERS-NOTHING.pat` | `79b2443437d3b9534b7198e37a55a52a7f23a0f711b3b9163da7e2ef0ae13330` | `ecf57e2ed906` | SP2 |
| `0102-Row-30-33-PATH-ANSWER-IN-SIGHT.patch` | `0180bc608a75b9ccba7268b03bfc6294d26d4ab9bdb2ddb435b06432bc0c49f8` | `06fec44fb45e` | SP3 |
| `0103-Row-39-FOUR-FUNCTION-CALCULATOR-LOOK.patc` | `a6b0c306aa299e35365f34b07699fd23c622d7011d002066c26a5c5ca6dc2e54` | `2d06479e6cf5` | CL1 |
| `SERVER-01-HELD-a-content-upgrade-that-takes-ou` | `17267c9d95b24b245125d829e362c41cfe53b334b564e55ce0d4ecde9d97f364` | `dbaa0128f1e4` | Q541 |
| `SERVER-02-Switch-ledger-HELD-a-content-upgrade` | `e4727892c33f8b2c4097512403e48e93a33f20e77be6a9026055ac46f7d2e7c7` | `0e3b6a4dd910` | Q541 |
| `SERVER-03-Case-review-does-not-call-a-lesson-M` | `47ae1e03ee8729548e3b11d864e93db9eb213a68c50c3978eede7caff162f30d` | `1ef2c13dc0d9` | Q541 |
| `SERVER-04-Ledger-Case-review-does-not-call-a-l` | `64b3a2d33539cb81e938f7bfd3623744442ff51ee802261ee29cfc616d251fb1` | `d1a53d007efd` | Q541 |
| `SERVER-05-Set-F-01-TEST-CHECKS-TEN-LINES.patch` | `6e57ef57296fc8ed1d433a03e5a82b8055049857575bf4dbf27b6b3afec25aa4` | `59651c7bfd12` | Q389, O28 |
| `SERVER-06-Gate-Rider-1-the-switch-off-as-shipp` | `75358ef02c8435582087ffe3a9d557a3562ccacb38579b62f2cb53f6f27a4f80` | `1ac6a9128001` | O88, Q543 |
| `SERVER-07-Gate-Rider-2-the-server-s-own-markin` | `ad3072a5c6a6a78b296c219c1948d4d432d73237d662180c6c38cfd7074be681` | `bb8646a64533` | O88, Q543 |
| `SERVER-08-Gate-Rider-3-the-tool-its-question-c` | `a875248e7a6fc28d51cfbb4cc4e99f32356d75673535df7f1174128741e3eb8b` | `036187696bb8` | O88, Q543 |
| `SERVER-09-Gate-Rider-6-the-ride-stays-in-view.` | `49c4b584b03baedccd9fe6faf8ab441b15bc11f80f7d678b99452a9047c04264` | `e4d135272a62` | O88, Q543 |
| `SERVER-10-Gate-Rider-7-your-own-track.patch` | `d1c9c345222517ad1129b82fad5d292f1ebaf1204c9e3c967788ec85fc615677` | `ed186c995ab0` | O88, Q543 |
| `SERVER-11-Gate-Rider-8-the-method-line-by-line` | `f5dd135e503b4761d3bd40cbf9f63064da0e62eaa0dcb90afabe3993b7d61db3` | `55cde7df662d` | O88, Q543 |
| `SERVER-12-Gate-Rider-9A-right-in-the-real-app.` | `afd0652b3fa8ea7f3672a6ad7d93ef24aa183e89dbfe1ec3a1debcc3adfb9bb0` | `c84205cabb54` | O88, Q543 |
| `SERVER-13-Gate-Rider-9B-the-ride.patch` | `2685518d816841e553f3e326fa7e11b36d880db2051845659e28ac87ef630778` | `2ecd2fb88d55` | O88, Q543 |
| `SERVER-14-Gate-Rider-9C-room-on-every-screen.p` | `3f94281a79867969b4511f9d6f0051cbb746da29e23eee57f1ce0947b909b5da` | `fa8d61860bd6` | O88, Q543 |
| `SERVER-15-Gate-Rider-9D-the-note-on-the-method` | `66a2f4e7b28e9796f0197b74fd5a42d0d5cce1734a3e72de7e55d4640cabfc23` | `4cb27f5cdb2e` | O88, Q543 |
| `SERVER-16-Gate-Rider-9E-Check-my-work-where-a-` | `8c6b143d238058092292d78136820da42cf504e7ee5a0290f909d06ddb4ec27f` | `2bc484e39162` | O88, Q543 |
| `SERVER-17-Gate-Rider-9F-Start-over-keeps-the-k` | `33b146534d2282b076db1688a110fa8eb31278b19ded7714f176fc3b144f0b7a` | `fdc22517c2e5` | O88, Q543 |
| `SERVER-18-Gate-Rider-9G-the-scroll-check-no-lo` | `ce2617a144ad6787b8552e99ea42ea33328a2f003ae511941892444b20b1d4c1` | `9cd7116081f6` | O88, Q543 |
| `SERVER-19-Gate-Rider-5-a-lesson-with-no-exit-t` | `5b3eede78b400a034d36bcfed2b006e94bb97040a4e35fae2361b0fa3a743fc5` | `32c654fcf6cf` | O88, Q543 |
| `SERVER-20-Gate-Rider-10-with-nothing-moved-Sub` | `d93ab2a7b2ee6dd32cec14f0edac5de9f1db21cfa541fa5335fcd16ac9138a92` | `a16fd4eac390` | O88, Q543 |
| `SERVER-21-Gate-Rider-its-switch-ledger-records` | `8a81e5eda6dd8f3d774cae2bc81ea0cbc80a6a757b20949812f5fe089b02a7ba` | `f29225017b68` | O88, Q543 |
| `SERVER-22-Row-30-20b-S6-NO-PRACTISE-LEFT.patch` | `dab5e2eb5452e9da8e217c921962f1e11244117afb13772a9fb9b572fb3b80a8` | `0410fa945249` | group 14, S6 |
| `SERVER-23-Row-60-The-verdict-s-step-aside-held` | `468ec81fae8e8ce1c0b85b9ab9c272ec30437118bcace3b609964f1ab9b19e82` | `1071cbce2b81` | none needed (a test only) |
| `WORKFLOW-01-CI-runs-the-check-that-a-Learning-` | `fef5b7683464007949aadfececcec6548848c19bb51aebbce7dddea5bb71b4c9` | `2ab8733110b7` | Q541 |
| `WORKFLOW-02-Gate-Rider-4-its-browser-checks-ru` | `d138b201ade88e871c1edf937ee6992c8691836943d3e045ab6286e9d9c8b7b1` | `dfe325c7aaab` | O88, Q543 |
| `WORKFLOW-03-The-student-screens-second-job-is-` | `bf16dc607025c399701a10a215a65e50e71971166dfa8c7be945201bf1e8b04b` | `576f554a5fe5` | none needed (CI and its tests) |
| `WORKFLOW-04-Tests-that-hold-the-two-jobs.patch` | `7745b6548bb0c56f6562ad044fd5458dd1c71fff8cce432ac46aaaf110a5e16a` | `df1de8b5c630` | none needed (CI and its tests) |
