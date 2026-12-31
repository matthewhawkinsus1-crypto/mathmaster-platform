# Audit eleven: verdicts

Second independent audit lane for the new student view, sharing audit seven's queue. Every number here is this lane's own
unless it says otherwise. No product code is changed here; what is owed is listed for the lane that made the patch.

**22 December.** Audit seven's answer reached this lane an hour late, after 05-A and 05-C had been read as the brief's
default. **Audit seven holds 05-A, 05-C and 05-D**; what is below on them is a second read, for it and the integrator to
use. This lane's queue: SV-4-3, the places lane's slice 6, and 05-E, 05-F and 05-G, each when its lane calls it final.
LC-19 step 1 was taken from audit ten on the integrator's word.

| Patch | sha256 | Base | Tree | Verdict |
| --- | --- | --- | --- | --- |
| First sign-in mends 0001, the help under the code box (records lane, `ba45fbe9e1`) | `3c63a3994a45` | launch line `a3d74e2c1d` | `ffbfe19ff115` | **TAKE** (round 144); its new words wait for the owner's yes |
| First sign-in mends 0002, a student's first sign-in and who may set it up | `f7550cd1030e` | on 0001 | `06d4c1e7ba3a` | **TAKE** (round 144) |
| PLANE-SPACE-16-FIT-FOR-ONE-TRY re-joined for the launch list's third step (release line at `9379fd29c`, `slice-patches/launch-trial-waiting/`) | `043a680251a8…` | main's join `6899d1248` (tree `58c81d738f9b`) + `launch-trial-other-side/` 34 to 57z3, 63 files: tree `2a0e906bafb2` (matches) | `4650195cd6e8` (matches) | **TAKE the joining.** Every line added or removed is the lane's (`5478c9b90b99…`), 204 of 204 in the same order; only context rows of the switch table and the commit header differ. The lane's own file does not apply on this tree (the switch table, line 177), as the release line says. Ledger from main `23f5bdcca`: 0. Plane platform 61 of 61 on the joined tree. No build, browser or lint run on this tree (hundred-and-forty-second round) |
| PLANE-SPACE-16-FIT-FOR-ONE-TRY, second cut (Plane Space lane at `10e773531d`); replaces `b446dbc5558b…` | `5478c9b90b99…` | patch 15, tree `8da08b012705` | `591b7b138136` (matches) | **TAKE**, read before the lane's full gate ended. My one change is made: a new test holds the Test Cycle refusal (rule removed: 1 red; rule narrowed to the Test section: 1 red). Against the first cut only that test, `quiz` added to the screen check's two role lists, and one comment differ. Plane platform 61 of 61. Screen check passes with quiz. Switched-off build identical to the tree after 15 (830 files). Ledger 0. Lint 0. No test name removed (hundred-and-forty-first round) |
| PLANE-SPACE-16-FIT-FOR-ONE-TRY: the tool allowed in an Exit Ticket and a Quiz, never a Test (Plane Space lane at `1ca917f3eb`; the lane says the owner's yes is Q766) | `b446dbc5558b…` | patch 15, tree `8da08b012705` | `1733d92c50ad` (matches) | **TAKE WITH ONE CHANGE**, read before the lane's full gate ended. The change: no test holds the Test Cycle refusal, and after this patch it is the only thing keeping the tool out of an Exit Ticket or Quiz section of a Test Cycle (rule removed: 21 of 21 still green; the rule itself works, checked here). Driven here as an exit ticket and as a quiz, before and after Submit: nothing on the page, in hidden text or in attributes says how the planes meet; no result line; no dot. Test rule removed: 5 red. Capability left false: 2 red. Switched-off build identical to the tree after 15 (830 files). Ledger 0. Lint 0. Three test names reworded, none lost (hundred-and-fortieth round) |
| PLANE-SPACE-15-OUTSIDE-THE-BOX: which crossings are outside the box is a sentence of its own (Plane Space lane at `77da06de4b`; the lane says the owner's yes is Q767) | `68c7330bc966…` | patch 14, tree `e8ebe1899281` | `8da08b012705` (matches) | **TAKE**, read before the lane's own full gate ended. The new sentence checked here against the arithmetic for 44,408 whole-number planes: 0 wrong; exactly 6 is inside. Edge counted as outside: 2 red. Always plural: 1 red. Sentence dropped: 1 red in the maths tests and the Turn check red. The two assertions removed are replaced by the new words. Switched-off build identical to the tree after 14 (830 files). Ledger 0 over 9 to 15 from the base. Lint 0. No test name removed (hundred-and-thirty-ninth round) |
| PLANE-SPACE-14-HEADING-SPACE: the space after the status box's heading sits outside the bold (Plane Space lane at `675ff88e93`) | `fa242274ec3e…` | patch 13, tree `580ca5ac3a5b` | `e8ebe1899281` (matches) | **TAKE.** Two program lines; the words on screen are the same. The space removed: red. The space put back inside the heading: red. Switched-off build identical to the tree after 13 (830 files). Ledger 0 over 9 to 14 from the base. Lint 0. No test name removed (hundred-and-thirty-eighth round) |
| PLANE-SPACE-13-STATUS-BOX-HEARD: the status box is one paragraph, and the checks read the accessibility tree (Plane Space lane at `bec5caaf1c`) | `31e41bfe8c20…` | patch 12, tree `8ce44637a2ce` | `580ca5ac3a5b` (matches) | **TAKE.** Both my notes on 12 are answered: the list given `hidden` is now red, and so is `aria-hidden`; the comment says "counted". The heading without its full stop: red. The chosen plane's equation left out: red. The one assertion removed is replaced by a stricter one. Switched-off build identical to the tree after 12 (830 files). Ledger 0 over 9 to 13 from the base. Lint 0. No test name removed (hundred-and-thirty-seventh round) |
| The Places CI step moves job, and the "Hide" corner check, for the trial line (places lane at `455fa4cea731`; tests and CI only) | `7465da43ae5c…` | launch line `b838b7303` with its trial list 02 to 53 applied (tree `9316596a852a`, rebuilt here and matched) | `b380044beb85` (matches) | **TAKE.** By parsed YAML one step leaves `pass3-student-screens` (13 to 12) and is the last of `student-runtime-3` (12 to 13), unchanged; all 114 steps of the file are the same steps. The five test lines are the ones I read in round 134. Screens check here: 115 pass; corner rule removed, 1 red, exit 1. Ledger 0, lint 0. The minutes are the lane's reckoning, not checked (hundred-and-thirty-sixth round) |
| PLANE-SPACE-12-PICTURE-IN-PIECES: the picture's name is one sentence, the words on each plane a list beside it (Plane Space lane at `be5c90bdda`) | `f20fa5e39375…` | patches 9, 10, 11 on `4be36a3b6949` (tree after 11 `493d82bfd38b`, matched here; 9 and 11 not audited by me) | `8ce44637a2ce` (matches) | **TAKE, with two notes.** Where how the planes meet is withheld, no piece says it: planted, red. The name made to say it: red. `aria-details` removed: red. The list hidden from everyone: the browser check stays green, only the test that reads the source goes red (note 1). A comment says the audit "heard" nine sentences; nobody has listened (note 2). Switched-off build identical to the tree after 11 (830 files). Ledger 0 over 9 to 12 from the base. Lint 0. No test name removed (hundred-and-thirty-fifth round) |
| New student view, groups 5 to 9 (files 51 to 94), cut again on today's main (places lane at `d9c3cde2d7d2`) | every sha256 as the lane's README | main `7ee7fe4b1ead` | `0acc51a4ea33` after 94, and each tree as the README | **TAKE, every group** (69 audit eight's; 94 still waits for the owner's yes to its bytes, round 127). Against the cut I took, the only new lines are a check in file 53 that Home's "Hide" sits in the card's corner; with the rule removed it is red, so my note of round 130 is answered. Places' CI step is now the last of `student-runtime-3`, Grades' the last of `pass3-student-screens`; no step gone. Each group's ledger 0, lint 0, switched-off build identical to main (830 files). The 5 test names removed are the 5 of the cut I took, each replaced in place (hundred-and-thirty-fourth round) |
| CI runs the new view's Screens check (CI repair lane at `2e52c8356`; the mend for my finding of round 132) | `a6cb243e91f5…` | launch line `af75ff2df5c7` | `725164a94294` (matches) | **TAKE.** One step added to `pass3-student-screens`; by parsed YAML nothing else in the workflow differs, no step gone or moved. The check, run here on that tree: 78 pass in 40 s, exit 0; with a row press broken in the program, exit 1. Step dropped, let to fail two ways, or left to the night: the test is red each time. No test name removed. Ledger 0, lint 0 (hundred-and-thirty-third round) |
| #1016 as merged, read after the fact: the joining and the CI step move (asked by the integrator) | n/a | main `2b184350aae7` (same tree as `5463e38ec80c`) | head `331d9694e526`, tree `2a67e105fa8f` (read here) | **TAKE for the joining, with one finding.** 16 commits in a line, no merge. The 12 places commits give, on that base, exactly the tree my audited copies of files 21 to 47 give (`0692801708a2`). The step move takes two steps from the end of one job to the end of the other, whole and unchanged; no step lost. The 2 test names lost are replaced in place, with the claim turned round on purpose by the audited file 41. Ledger 0, lint 0. **Finding: no CI job runs `newStudentViewScreens.mjs`**, on main or on the launch line (hundred-and-thirty-second round) |
| PLANE-SPACE-10-WORDS: where each plane sits, in words for a screen reader (Plane Space lane at `66cf97be5f`) | `0cdc663c734e…` | PLANE-SPACE-9 (`086d56e75eda…`, tree `2c8b61c475ac`, matched here; not audited by me) on `4be36a3b6949` | `ce2bb4427a03` (matches) | **TAKE.** The words are about one plane at a time and are right: checked here against the arithmetic for 13,851 whole-number planes, 0 wrong. They do not say how planes meet. Three faults planted, each red. Switched-off build identical to the tree before (830 files). Ledger 0, lint 0. No test name removed. On lifting the graded-checks switch: my yes is for what the words say; nobody has listened to them in a screen reader, and the owner should know that first (hundred-and-thirty-first round) |
| New student view, groups 5 to 9 (files 51 to 94), cut on #1016's head (places lane at `bbec2e6db`, files as at `394505f03`) | every sha256 as the lane's README | `331d9694e526` (#1016's head) | `5ca8fcfddf28` after 94, and each tree as the README | **TAKE for this cut, with one note; but it no longer applies on today's main** (`7ee7fe4b1e`: it stops at file 52), so it must be cut again and the joins read. Against the copies I took, only 53, 81 and 91 differ outside the ledger records, as the lane said; 93 and 94 have the code lines I took; 69 is audit eight's. Each group's ledger 0. Switched-off build identical to the base (825 files). Lint 0. Note: no check goes red when the corner rule for the phone Home's "Hide" is removed (hundred-and-thirtieth round) |
| polish-screens divided in two (CI repair lane at `79e5efd47`; workflow, its test, one comment) | `00beeb3cdaeb…` | `7aea60c2e23a` (the patch of round 128 on #1015's head) | `8426c14454f5` (matches) | **TAKE; the floor is enough, I do not ask for the list.** By parsed YAML the old job's 62 steps are 3 of setup and 59 drivers; the halves hold 28 and 31, every one once, none new, order kept, each half with its own checkout, setup and teacher harness. Both limits 30. No other job changed. No test name removed. A driver dropped from either half, moved across, or run in both: red each time. Lint 0 (hundred-and-twenty-ninth round) |
| pass3-student-journeys divided in two (CI repair lane at `48393c549`; workflow and its test, no program file) | `657de32a8941…` | `07714767a9ef` (#1015's head) | `7aea60c2e23a` (matches) | **TAKE.** By parsed YAML the old job's 23 steps are 4 of setup and 19 drivers; the halves hold 8 and 11 drivers, every one once, none new, order kept, each half with its own checkout, setup and both harnesses. Both limits 30, as before. No other job changed. No test name removed. A driver dropped from the second half: red. Its limit raised to 45: red. Lint 0 (hundred-and-twenty-eighth round) |
| SV-4-6-LATE-ANSWERS-ON-HOME: the new Home's "Waiting for your teacher" card (screens lane at `385e4e7bd`) | `cb7d47c050a2…` | landing file 92 of the places cut `20ead4e02`, tree `f3b77b7868c7` | `9fa3b527559b` (matches) | **TAKE once the owner says yes to the bytes.** Switched-off build identical to the base (825 files). Switch on, by my measure: student first load +41 bytes gzip with file names normalised (the lane: +39), sign-in 0, teacher 0; within budget. Four faults planted, each red. Screens check here 114 pass, 0 red. Ledger 0, lint 0. No test name removed (hundred-and-twenty-seventh round) |
| SV-2h: the new Grades says when late answers wait for the teacher (frame lane at `abeafd8335c0`) | `c96c8f1c17de…` | landing file 92 of the places cut `20ead4e02`, tree `f3b77b7868c7` (files 51 to 92 applied here; checksums and trees as the README) | `50727c59072e` (matches) | **TAKE.** Two program files of the new view, no new words, no CSS. The chip comes first only where nothing is recorded; the sentence shows in the open grade. Three faults planted, each red. Switched-off build identical to the tree before and to #1015's head (825 files). Ledger 0, lint 0. No test name removed (hundred-and-twenty-sixth round) |
| #1015, two tests-only commits: `1d0c8fcc1c88..07714767a9ef` (asked by the integrator) | n/a | `1d0c8fcc1c88` | `8ef84cfa0259` (read here) | **TAKE; neither check is looser.** Two browser-test files, no program line. The Live Challenge check's pattern now asks for more words, not fewer. The accessibility sweep's `asks` marking is used once, on the lesson review; for it the sweep adds three checks and still demands that the dialog closes; every other dialog runs as before. Run here for the lesson review: 62 checks pass; with Escape made to close at once, two `escape-asks` findings (hundred-and-twenty-fifth round) |
| New student view, groups 2 to 4 (files 21 to 47), cut again on the third set's head (places lane at `20ead4e02`) | every sha256 as the lane's README | `1d0c8fcc1c88` (#1015's head) | `5a133237ba62` after 47, and each tree as the README | **TAKE** (46 and 47 audit eight's). One program change since the cut I took: on the new Home a press anywhere on a laptop row opens that row's page, and a button in the row keeps its own press. The new test is red with the row press removed and red with the button check removed. The row check passes in a browser for Home and Assignments. Switched-off build identical to the base (825 files). Ledger 0, lint 0 (hundred-and-twenty-fourth round) |
| #1015, the third set, three commits more: `e88b05442d71..1d0c8fcc1c88` (asked by the integrator) | WEEKLY-PATH-NAMES-LAST-FIRST `c53d63677975…` (mine); NOT-SENT-YET and PRACTICE-NOT-CHECKED are audit nine's | `e88b05442d71` | `8ef06aa10ad9` (read here) | **TAKE for the joining.** The weekly path commit has the lines I took. NOT-SENT-YET puts `toastInfo` into five control creators; each creator's parameters and its one call in `App.jsx` (and the one test that calls a creator) are in the same order. No record lost in the two joined ledger files. 545 unit test files, 5,743 of 5,743. Ledger 0, lint 0 (hundred-and-twenty-third round) |
| #1014's new head `a76f6c2ec6d0` (one browser test more) and the third set's new head `e88b05442d71` (asked by the integrator) | n/a | `28507a816231` and `449684382f2a` | `696029594ccb` and `cc4bbafd5d65` (read here) | **TAKE, both.** #1014: 7 lines added to `testInClassJourneys.mjs`; the journey passes here, and with the phone fold taken out of the program three checks are red. Third set: the data map written again (its own check fails on the head before and passes now), and a merge of that same test change that is the automatic merge (hundred-and-twenty-second round) |
| The third joined set, first part, `claude/pr-third-set-next`: what the joining could have broken (asked by the integrator) | head `449684382f2a` | the second set's head `28507a816231` | `fcad931debb5` (read here) | **TAKE for the joining.** 25 commits in a line, no merge. The Live Challenge part is the lane's newest cut (`d974ab974`), tree `0f468861d190` by my own apply; it differs from what I read only in two browser-test files, and that check passes here. Four test names gone, each replaced. Rules: `heldEvidenceEvents` and `questionRepairs` only, the same in the district draft. A repair does not release a held answer. 630 unit test files: 6,948 of 6,950, the two red also red on the base. Ledger 0, lint 0. One thing for the lanes: a repair empties a record but leaves its evidence, held or not (hundred-and-twenty-first round) |
| The second joined set, one more: `692792e8d1e6..28507a816231`, the Work View rail's Submit is off when nothing is entered (asked by the integrator; two program lines, the integrator's) | head `28507a816231` on `claude/pr-second-set-next` | `692792e8d1e6` | `5510b7af0109` (read here) | **TAKE.** Two program lines and one test. No tool's own Check carries `aria-disabled` for another reason, and none is a focus-safe button. No loop: the observer's read changes state only when the words or the off state change. Each line put back turns the test red. Ledger 0, lint 0. **One note:** the rail's Submit, now off, is skipped by Tab; the tool's own Submit is still reached and still says why (hundred-and-twentieth round) |
| New student view, the landing set at `211d1858c`, in place of `30b5ff738`: file 31 changed, one browser check | 31 `823a5f91d497…`; 41 `c5a12a9c2002…`, 42 `9513e823c88f…`, 44 `325317d62510…` (line numbers only); the rest as before | main `c87620a6588f` | groups 2 to 4 `7c1c4cad8279`, 5 `53c989196f05`, 6 `a2f216469837`, 7 `e2ceac04a1f8`, 8 `21d494666e6e`, 9 `6895cfe80152`, all as the README | **My words of the round before stand on these trees; file 31's change: TAKE.** The two end trees differ in one file, `tests/browser/newStudentViewQuestion.mjs`, 5 lines added, so no program line differs. The changed check passes 4 of 4; with the heading focus taken out of the program its two heading rows are red and the two fallback rows stay green (hundred-and-nineteenth round) |
| The second joined set, mended: `92c7fee40ce2..692792e8d1e6` (asked by the integrator) | head `692792e8d1e6` | the head I gave NOT YET, `92c7fee40ce2` | `d1b7a5b3fa03` (read here) | **TAKE: the fault is mended, and my NOT YET is lifted.** Two commits, 11 test files, no program line. The worksheet helper reads our own test lessons too. The one lowered floor, 812 to 802 parts with choices for a viewer, is my count exactly: 1,624 on set C alone, 1,604 now. The ten files: 75 pass and 9 fail before, 84 of 84 after. I had missed two of the nine red tests in my first run (hundred-and-eighteenth round) |
| Live Challenge files 1 to 13 on the second joined set (lane at `ce17d5f62`) | 1 `444f871377a6`, 2 `a4b09980c6a6`, 3 `998af891bf09`, 4 `a079afd795d2`, 5 `b5ebaea716a2`, 6 `33479f0c04c0`, 7 `f1ceb84a925d`, 8 `208655baea42`, 9 `67c334803c71`, 10 `1c4b4ef28e46`, 11 `eb9889927008`, 12 `d02e7c593435`, 13 `470cb1043755` | the second set's head `92c7fee40ce2` (tree `4332f4695177`) | every tree as the lane's table; end `75f9d7295739` | **TAKEs stand for 1 to 7, 10, 11 and 12; 13 (tags with a name, "of the 4 who answered"): TAKE.** Only one test in file 2 differs from the cuts I held. Ledger 0 after each file and over all. Lint 0. Gzip first load, files 1 to 12 together: student Home +94, teacher Home +378, sign-in 0; file 13 adds 0. The base itself is NOT YET by my hundred-and-fifteenth round, for a fault that is not this lane's (hundred-and-seventeenth round) |
| New student view, the landing set cut again (places lane at `30b5ff738`): 31 patches, groups 2 to 9 | every sha256 as the lane's README; new: 67 `2199082be251…`, 68 `e6dd6acc9d1a…`, `950-join.diff` `13f01749aa8b…` | main `c87620a6588f` | every tree as the README: group 2 to 4 `cc4a79aa62f9`, 5 `63292a93cef4`, 6 `5234a010926b`, 7 `2c7e64fac0d5`, 8 `93855fded529`, 9 `ecb54cbe2cd4` | **Groups 2 to 4: TAKE stands** (46 and 47 audit eight's). **67: TAKE. 68: TAKE, with a note: no check goes red if its rule comes back.** Groups 5 and 7 to 9: same lines as I took. Switched-off build identical to main (813 files) after group 4 and after group 9. Ledger 0 group by group, not from main after group 5 (hundred-and-sixteenth round) |
| The second joined set of 25 December, `claude/pr-second-set-25-december`: what the joining could have broken (asked by the integrator) | head `92c7fee40ce2` | #1013's head `6a770f227557` | `4332f4695177` (read here) | **NOT YET: one fault from the joining.** Seven tests in four of set C's worksheet test files are red on the joined tree and green on set C alone (38 of 38). Blank-submit's patch 5 removes two lesson files from `teacher-import-jsons/` (their replacements are in `tests/fixtures/lessons/`), and set C's tests count sheets and questions from that folder: 165 sheets where 171 are asked, 89 questions where 91. The rest of the joining is right (hundred-and-fifteenth round) |
| Live Challenge files 1 to 11, cut again on the joined set #1013 (lane at `1933d88c6`) | 1 `7dc263f78600`, 2 `ce8f91b43834`, 3 `e286f002d503`, 4 `bd206db7a8ac`, 5 `6d7ae94a9c50`, 6 `bed82470cf30`, 7 `2239ba5fce17`, 8 `8592c907c3c4`, 9 `a009bd7576cc`, 10 `2dd4cf3eae57`, 11 `16772bc555aa` | #1013's head `3ddc815015ae`, tree `5093e2820604` | every tree as the lane's table; end `a0b5b002868f` | **TAKEs stand for files 1 to 7, 10 and 11; both hand joins are right.** Outside the ledger records, no added or taken line differs from the cuts I took. Ledger 0 after each file, and 0 from #1013's head over all. Lint 0. 3,394 of 3,395 tests in 298 files; the one red is the history test that is red on main in my copy (hundred-and-fourteenth round) |
| Pull request #1013, the approved set of 25 December: what the joining could have broken (asked by the integrator) | head `3ddc815015ae`; REFUSED-SETTINGS in it is `850aa27aa2a3…` | main `6542e086487e` | `5093e2820604` (read here) | **TAKE for the joining.** Thirteen merge commits; four were joined by hand, in 16 files: 11 ledger files and 5 others. No ledger record lost or invented. The five others keep every line of both sides; two lines are written new, each the plain sum of both sides. The three tests still need the administrator: 24 pass, and 22 fail if the made-up address is not the administrator. Audit nine has answered on REFUSED-SETTINGS: TAKE. No removed export is still imported. 4,083 and 939 tests the set does not change: 0 fail. Lint 0, ledger 0, build 0 (hundred-and-thirteenth round) |
| LATER-ROW-348-TIES: time never breaks a tie in the Rush games and Graph the Line (Live Challenge lane, at `698230b8f`) | `e99e0bd707c9…` | the lane's files 1 to 10 on main `ec2d0ec5700a`, then file 11 (`e9864b271cbb…`, one test), tree `0be1a52e6ba0` | `43f565385094` (matches) | **TAKE once the owner says yes (the lane's question 4); it lands only after file 2.** One ranking measure is dropped; one caller ranks a round, at its close, so no closed round is ranked again. Tied students share a place and its points, as before. No other words in the program say speed decides. The old rule put back: 2 tests red. Ledger 0 from file 11, lint 0. Live only with a functions release (hundred-and-twelfth round) |
| Places lane's landing set, new student view groups 2 to 9, 29 patches, `slice-patches/landing/` at `a4b7a9b41`; and `950-join.diff` `2ac88a0d4138…` | as the lane's README; all 29 checksums match | main `ec2d0ec5700a` | group ends `69857d6a945e`, `cd71da43a4bb`, `1613481cf9b6`, `2ca932ae01d4`, `006607c6bfbb`, `d9a7e397f470`; all 29 trees match | **Groups 2 to 4: TAKE** (46 and 47 on audit eight's word). **Groups 5 to 8: the trees and records are confirmed and the lines are the ones I took; file 71's new driver lines TAKE. Group 9: trees and records confirmed; I held no copy of 91 and 92 to compare.** Switch off, the build is identical to main's, 812 files, after group 4 and after group 9. Ledger 0 for every group against the one before. The #950 join gives `9a4d1f84d2a5` (hundred-and-eleventh round) |
| ROW-641-NOT-STARTED-ONE-LINE, second cut (grades 6 to 8 lane, at `21f277109`) | `585b6dc61e6e05f8…` | main `ec2d0ec5700a` | `02dbd91abc9f` (matches) | **TAKE; the owner's Q504, and his yes to the bytes: teacher Home +596, student Home +11, sign-in 0 (my measure; the lane's is +593 and +10).** My change is made: the rule is in a teacher file. The press-height check now asks for 44 px. The Home badge check that failed in the lane's run fails four at a time on main's own code here too, 12 of 12, and passes alone: load, not this patch. Ledger 0, lint 0 |
| Public pages lane's second cuts of rows 655, 659 and 669, over ROW-665 (`cf6e4985e811…`, unchanged), at `353734f89` | `5aa87d4edc1e…`, `19039e2a0590…`, `00f45b66c52a…` | main `ec2d0ec5700a` then row 665 (`997656c72ac8`); also main alone | `822c968d4fd3`, `7cbbae9a5552`, `95dd836b1dc1`; without 665 `90b09986e890`, `9c3e7898157f`, `bdbac79df091` (all match) | **655: TAKE once the owner says yes. 659: TAKE once the owner says yes; the dangling colon is gone and a test holds it. 669: TAKE once the owner says yes to the line and its bytes, now stated (+462 teacher Home, +18 student Home).** One program line differs from the cut I read. Ledger from main 0, lint 0 |
| ROW-609-ON-MAIN, row 609 alone (new courses lane, at `253b82004`); MASTERY-PAGE-ON-MAIN is withdrawn and the public pages lane keeps row 665 | `434ef7a624d8…` | main `ec2d0ec5700a` | `732e37d1beb2` (matches); with ROW-665 (`cf6e4985e811…`) in either order `0b2e16927e4b` | **TAKE; the owner's Q502. The clash is settled.** Its program lines are those of the join I took, and with row 665 the two program files are the same blobs as before. Ledger 0 alone and with row 665; lint 0 |
| Live Challenge lane's recut on main `ec2d0ec5700a`, `slice-patches/ready/` at `0db812610`: files 1 to 7 and 10 (8 and 9 are audit nine's) | `b749ee942c9e…`, `dcaccf312ef4…`, `1e69f9f0ecf7…`, `45e257297a42…`, `5108cb4612db…`, `740f555167d4…`, `38b0264d02bd…`, 10: `b990179b6d0a…` | main `ec2d0ec5700a` | `990b3adf1673`, `d0941243e12c`, `ef85328da2fb`, `46860fe21264`, `5a1bf001d262`, `05267f3bd6d6`, `18b751981060`; after 8, 9, 10: `76f605ac17ce` (all match) | **Files 1 to 7: the lane's comparison is right; my TAKEs stand, with the owner's yes where the lane's table names it. File 10: TAKE once the owner says yes to the words.** No program line differs from the cuts I took. Ledger from main in one step 0. Lint 0. One test title reworded, none lost. Five browser checks pass on the end tree (hundred-and-tenth round) |
| Public pages lane's four, in order, at `d76bded13`: ROW-665-CARD-STAYS-IN-VIEW, ROW-655-PROGRESS-TAB-EMPTY, ROW-659-TIMELINE-CLOSED-DAY-WORDS, ROW-669-TEACHER-OFFLINE-NOTICE | `cf6e4985e811…`, `22eda15c77b9…`, `96d810c098fc…`, `9b7317f3a79a…` | main `bbd2fce5a9fd` as stated; also today's main `ec2d0ec5700a` | stated base: `e1955287b75b`, `3f28cbc8c574`, `31cdf6cadafe`, `f6da30b65cf8` (all match); today's main: `997656c72ac8`, `22f97f052ccb`, `af99ee6c318d`, `83fbbd252f98` | **665: TAKE, but it CLASHES with the new courses lane's MASTERY-PAGE-ON-MAIN, which carries the same fix; one of the two must be cut again after the other. 655: TAKE once the owner says yes to the words. 659: TAKE once the owner says yes. 669: TAKE WITH ONE CHANGE: the bytes are not stated; measured teacher Home +462, student Home +18.** Seven faults put back, seven red. Ledger 0, lint 0, test names removed 0 (hundred-and-ninth round) |
| WEEKLY-PATH-NAMES-LAST-FIRST, polish row 651 (screens lane, at `50a23a5a6`); REPORT-PAGES-SAY-IT-PLAINLY was withdrawn by the lane before I read it | `c53d636779753045…` | main `ec2d0ec5700a` | `f7c1c8de1ba9` (matches) | **TAKE once the owner says yes** (the lane marks it owner-gated; I found no number for it). One program line: the weekly path grade rows write "Exampleton, Rowan". Screen only: the name is not in what goes to Classroom and nothing stored changes. The old order put back turns the test red. Bytes 0, 0, 0. Ledger 0, lint 0 (hundred-and-eighth round) |
| ROW-641-NOT-STARTED-ONE-LINE (grades 6 to 8 lane, at `203d413ad`) | `a66e29e124f17017…` | main `bbd2fce5a9fd` as stated; also today's main `ec2d0ec5700a` | `bf2097b9d654` on the stated base (matches); `20ecc60ab7c4` on today's main | **TAKE WITH ONE CHANGE; the owner's Q504.** The change: the bytes are not stated exactly and have no yes by number. Measured: teacher Home **+640**, student Home **+65**, sign-in 0. The student's 65 are a teacher-only rule placed in `src/livePresence.js`, which students load; in a teacher file it would be 0. The rest is sound: 6 of 7 faults red, four journeys pass, ledger 0, lint 0 (hundred-and-seventh round) |
| MASTERY-PAGE-ON-MAIN: rows 665 and 609 in one file (new courses lane, at `610b8be96`) | `ce3df96c7406…` | main `bbd2fce5a9fd` | `cd683db0cd1a` (matches) | **TAKE; the owner's Q500 and Q502.** Both program files are byte for byte those of the join I took (`8ace17da3158`). What is new: the row 665 check is a step in the CI job polish-screens (26 jobs to 26, 246 steps to 247), with its rows in the check list and `ciAreas.mjs`, and one ledger file. On the teacher harness the check is 33 of 33, and red with main's own page. Ledger 0, lint 0, test names removed 0 (hundred-and-sixth round) |
| Teacher view lane's `slice-patches/landing-after-1003/` at `fc564b531`: row 688, row 22, row 46, then owner-gated 4-new-view-names-and-buttons | `4535b530f3f30011…`, `3f9ce90ed1584572…`, `9898904652b8804c…`, `2a9b3b46a7971a13…` | main `bbd2fce5a9fd`; and #1003's head merged with #1006's head (`53169f18b45c`) | on main `9dc25f6fcd65`, `ed15c8b4b53d`, `01a6dd6993f2`, `e30057c641a3`; after both `82d5b0b5ce5b`, `6952e719ca65`, `f69d5ba9bb9d`, `8e48b1079843` (all eight match) | **Trees confirmed; my TAKEs stand.** The first three are the files I took, by checksum. The fourth has every line of the cut I took, in 18 files; only where a ledger record sits has moved; it still waits for the owner to see the pictures. Ledger 0 in one step over three and over four, on both bases. Lint 0. The merge of #1003 with #1006 gives `53169f18b45c`, as the lane expects (hundred-and-fifth round) |
| pr-1003-join: #1003's head `92e4b3f32242` merged with main `bbd2fce5a9fd` (teacher view lane, at `961579769`) | bundle `d2680299ff41fa89…`, commit `79ad369848b9` | parents `92e4b3f32242` and `bbd2fce5a9fd` | `714ff446d76d` (matches; my own merge gives the same) | **TAKE.** No conflict; no file changed on both sides. #1003's head has the tree I took, `21a2ca9f2010`. Ledger from main 0 |
| ROW-688 line-above-the-list (teacher view lane) | `4535b530f3f30011…` | main `bbd2fce5a9fd` (tree `6af0a9685736`), and the join above | `9dc25f6fcd65` on main, `e998879c29c6` on the join (both match) | **TAKE; the owner's Q519, choice A, and his words match.** One file of program, three lines. 3 faults put back, 3 red. Teacher Home +15 bytes with names normalised (+31 as built); sign-in and student Home 0. Ledger 0, lint 0. The new line with students in the list was seen in the unit test only, not in my browser (hundred-and-fourth round) |
| Teacher view lane's four for main `d2dd8fd1da66` (tree `84ecd22acf8f`), `slice-patches/landing-on-d2dd8fd1/`: 1-my-path-words, 2-joining-date-steps-1-and-2a, 3-sign-in-off-server, 4-one-ledger-record | `4140f4b25e8648ee…`, `2cbfc54dbff14091…`, `6a27bb1791a76cbe…`, `0db690be1e13d5bd…` | main `d2dd8fd1da66` | `c06824732914`, `0b4cd2522493`, `e032b49a949d`, `21a2ca9f2010` (all match) | **TAKE, all four, as one pull request.** 2 and 3 are the files I took, by checksum. 1 differs from the cut I took only in one ledger file, which now keeps main's record beside its seven. 4 changes two ledger files, no program line. Ledger from main over all four 0 (three hunks without a record if 4 is left out). Lint 0. Test names removed 0. 2 and 3 are live only with a functions release the owner approves (hundred-and-third round) |
| JOINED-999: #999's nine joined to main `470f01536d1c` (tree `5c33df1349b0`, Home 01 to 08 and #1000), commit `18901e21044d`; then TEST-IN-CLASS-TILES-ON-JOINED-999 (screens lane) | bundle ref `joined-999`; tiles `5b1d8cd63025…` | parents `0ea69e82bf52` and `470f01536d1c` | `03b4897354a5`, then `84ecd22acf8f` (both match) | **TAKE, both.** I made the same merge: three files conflict, the rest of the join equals the automatic merge. The one program line keeps both sides. No ledger record lost or invented. Program lines equal #999's and my last Test tiles read. Ledger 0, lint 0. Four journeys pass in a browser on the end tree (hundred-and-second round) |
| pr-998/no-class-to-choose, the fix for #998's red polish-screens check (teacher view lane) | `d2bfc3522c90e3fd…` | #998's head `f2bbfc0f01d0` (tree `ea033bbf3670`, Home 04 as I took it) | `e12a8e9d95f5` (matches) | **TAKE.** A real fault in Home 01, which I missed: it asked a teacher with no class to choose one. The fix says nothing when there is no class to choose, in both views. The journey passes with it (6 of 6) and has 4 findings without it. Ledger from main 0, lint 0. Home 05 to 08 apply unchanged on top, ending `b2094b5a4e67`. Test names removed: 0 (hundred-and-first round) |
| ROWS-663-664 and TEST-IN-CLASS-TILES for main `2c5031b6bc70`, the row moved (screens lane, at `eb03e4353af4`) | `0acd1e11ab19…`, `7ddcff9fab3b…` | the eighth tree, `752423cdcff9` | `ce44c73464d9`, then `c0005b0172b5` (both match; the end tree is the one I matched before) | **TAKE; all ten now.** The CI-drivers test is 107 pass, 0 fail after nine and 108, 0 after ten. Ledger 0 each and over the first nine. The other eight files are unchanged. Replaces `ab3217921bc5` and `c84db499a7b7` |
| Teacher Home 09-one-ledger-record, so 01 to 08 go in as one pull request (teacher view lane) | `d75b814551bcedbe…` | Home 08 on main `2c5031b6bc70` | `7530f9fa03d3` (matches) | **TAKE.** One ledger file, no program line: two records become one that says both. Measured from main over all nine the ledger exits 0; without it, 1 (one hunk with no record). Lint 0 |
| Screens lane's ten for main `2c5031b6bc70` (tree `a1bfe0eb6799`), `slice-patches/after-997/` at `6a64e88d3`, new order | as the lane's README; four recut: `366f2f101755…` (row 459), `66bed292a4c7…` (question bench), `ab3217921bc5…` (rows 663/664), `c84db499a7b7…` (Test tiles) | main `2c5031b6bc70` | all ten match the README, ending `d93cc15ec228` after nine and `c0005b0172b5` after ten | **Eight TAKE as they stood. ROWS-663-664: NOT YET, one line.** Its recut adds the Test-tiles walk's row to `pass3BrowserDriversInCi.test.mjs`, but that walk's CI step arrives only with Test tiles, which lands later as its own pull request. After the first nine that test is red (107 pass, 1 fail). Move the row to the Test tiles patch. No program line differs from the cuts I read (hundredth round) |
| LC-Q489-LEAVE-UNSAVED-LESSON, polish row 623 (Live Challenge lane, at `78fac2420`) | `9db2395e9a54f7009208be76f41d67576be6bc33857a215f7e2b8f40de35b5ab` | Q490's tree | `2d47dac0f2e4` (matches) | **TAKE.** The owner's Q489 words, letter for letter. Escape asks too, which the owner's answer does not name: for the owner to know. Five faults red; the walk passes at laptop and phone and has 4 findings without the fix. Teacher Home first load **+26 bytes**, for the owner by number. One workflow step added, no job lost. Test names removed: 0 (ninety-ninth round) |
| LC-Q490-WHO-WROTE-IT, polish row 612 | `1061aa9af91bc420ee2f66a71807eaee14e37df2b3af96d26e4c3324a0863fd9` | the firm base `0ebb7031917e` | `85a9e448e0ac` (matches) | **TAKE.** The review box reads as the owner's Q490, letter for letter. First load 0, 0, 0. One test name reworded, none lost. **One line still says "AI prepared":** the Google Classroom manager's status line. It is outside the three places Q490 names, and the new test does not see it |
| Polish 48-settling-in, cut after row 639 (teacher view lane, at `91497fb77`) | `d8c6e687226f0980…` | `3fb9e92f5e11`: the firm base, the screens ten, LIVE-TILE-MATH, rows 638 and 639, then polish 22 and 46 (rebuilt here) | `62e141cce964` (matches) | **TAKE, with the owner's yes** for what a teacher sees with no switch. Both reasons for my NOT YET are gone: it applies in the landing order and has no clock of its own. Eight of nine faults red, the two that were green before among them. First load smaller: student Home -342 bytes, teacher Home -138. No full suite by anyone. Replaces `cd1049222b12045c`. Test names removed: 0 (ninety-eighth round) |
| LC-ROW-639-ANOTHER-LESSON, rows 639 and 94 (Live Challenge lane, at `189f36908`) | `433116dbe14106b401ff08e9734631a7219753f92c8d08492791eaf2f38db657` | row 638's second cut | `2a5a9fee2179` (matches) | **TAKE, with the owner's yes** for new words ("· 1 on another lesson") and **teacher Home +29 bytes** on the first load. Ledger 0. Both faults red; its journey 4 of 4, and 0 of 4 without its fix. Test names removed: 0 (ninety-seventh round) |
| LC-ROW-638-ONE-ROOM-COUNT, second cut | `eaa70b016aa0e77794aa3507a05e38975cf4f23dac02625d41c9bb6796d36b54` | `95e41eec9c42`: the firm base, the screens lane's ten, then the polish lane's LIVE-TILE-MATH (rebuilt here) | `7ce0d2a6cfe3` (matches) | **TAKE, with the owner's yes** for the classic Live Class's changed numbers and **teacher Home +211 bytes** on the first load (sign-in 0, student Home 0). All three of my points are answered. Eight faults red, the "all periods" one among them. No full suite on this cut by anyone; CI is the run. Replaces `f023c9be478a` |
| new-view-names-and-buttons, rows N1 and N3, Q503 (teacher view lane, at `621f0d68f`) | `c74485d738fe95db…` | the firm base `0ebb7031917e` | `a4806d9a4a15`; after Home 1 to 8 `a9f0f967b893` (both match) | **TAKE, after the owner has seen the pictures**, as the lane's README says he will. Ledger 0, lint 0. The rule that hides a classic title hides exactly two headings in the whole new view, and nothing in the classic view. Four faults red in the lane's journey. First load 0, 0, 0 bytes. Test names removed: 0 (ninety-sixth round) |
| Polish 48-settling-in for the firm base, after 22 and 46 (teacher view lane) | `cd1049222b12045c…` | 22 then 46 on the firm base | `16b8ad84f11d`; after Home 1 to 8 `016bd8114fa8` (both match) | **The join with set A: sound and held by a test. The patch: NOT YET**, for two reasons outside the join: it does not apply after the screens lane's row 459, and it and LC-ROW-638 each bring the classic Live Class its own five quiet minutes, by different rules, in the same lines |
| My Math Path after set A, second cut (`d7fc7f7e65fc0c48…`); sign-in off, server and screen (`6a27bb1791a76cbe…`, `0363be7da5d42d8d…`) | as before | as before | as rounds 88 to 90 and the firm-base table | **TAKE.** My condition was the lane's full suite: on `ddd3909d7de5`, everything of the lane together, 25,399 passed, 0 failed, 2 skipped, 7 journeys passed (its run) |
| The join for the shared pull request, second cut: `1-ROW-665-ON-663-664` then `2-ROW-609-LAST` (new courses lane, at `b91e71839`) | `f6eea9dec9a2…`, `08933cd4b9d2…` | the screens stack on the firm base, `1ce4eaa2e80f` | `5e93b1093c3f`, then `8ace17da3158` (both match) | **TAKE**, as one pull request of the three, with the owner's yes each part needs. The one change is made: measured from the parent of rows 663/664, the ledger exits 0. Only one ledger file differs from the first cut. Replaces `d67b76549bac` and `0573c34b8856` |
| ROW-609-MASTERY-RECORD-WORDS, "With My Path and tests: 100% · Secure" in the Student Matrix (new courses lane, at `6bac536fe`) | `48829a785f87…` (first 12, as fetched) | the firm base `0ebb7031917e` | `f6fcf17788bc` (matches) | **TAKE.** Words only; ledger 0, lint 0; first load 0, 0, 0 bytes; the old word put back is red in the platform test and in the browser check. Test names removed: 0. I could not read Q502's own words on the spine, only "Yes to 495 to 510" (ninety-fifth round) |
| The join for the shared pull request: `1-ROW-665-ON-663-664` then `2-ROW-609-LAST` (new courses lane) | `d67b76549bac…`, `0573c34b8856…` | the screens stack on the firm base, `1ce4eaa2e80f` | `4e39030d9e50`, then `ef548fbb2b73` (both match) | **TAKE WITH ONE CHANGE, which the lane already names as owed:** the hand-joined card line has no ledger record, so the ledger exits 1 across the three. The join itself is exact: against row 665's third cut one line differs, the card's width (280 px kept from rows 663/664, sticky kept from row 665); join 2 has no line different from row 609 alone |
| ROW-665-CARD-STAYS-IN-VIEW, third cut (public pages lane, at `76d80ce94`) | `4365dd68cbe94ea2687b4aa29211296774c20bab679da7cd39a1126182385184` | the firm base `0ebb7031917e` | `47a266ad53c2` (matches) | **TAKE, with the owner's yes.** Over the second cut: one step in a workflow, one line in the CI areas, one row in a test; 11 lines. No job lost (25 to 25, steps 235 to 236). The check passes against the teacher harness as the step runs it, and fails without the fix. The workflow has not run anywhere yet. Replaces `7955b54bf067` |
| GRADEBOOK-SAYS-WHAT-IT-FOUND, polish rows 644 and 645 (Grab the Graph lane, at `f931bc842`) | `58ed9ad0b2b59a2694067cf14ec5cb319a595129cc34e2cd56c19eef5357fc61` | the firm base `0ebb7031917e`, tree `62ee00308b54` | `f149c7eaa51a` (matches) | **TAKE, with the owner's yes** for words a teacher sees with no switch. Ledger 0, lint 0. Thirteen of fourteen faults red; all the new sentences seen on a screen by keyboard, including "could not be read", which the lane had not seen. First load: 0, 0, teacher Home -22 bytes. No full suite was run by anyone; CI is the run. Test names removed: 0 (ninety-fourth round) |
| ROW-665-CARD-STAYS-IN-VIEW, second cut (public pages lane, at `e0258080b`) | `7955b54bf067f566c1652600f4a468159e392c9d4eb1ecba90cb313d4d5c1e2b` | the firm base `0ebb7031917e` | `4254663e0dd8` (matches) | **TAKE, with the owner's yes** (its ledger record says it waits for that). The one change is made: ledger 0. Against the first cut only the ledger record and its note differ; program and tests are the same. No full suite was run by anyone, by the integrator's rule; CI is the run. Replaces `631a6df4ea18` |
| ROW-665-CARD-STAYS-IN-VIEW, the student's card stays beside the name pressed in the Student Matrix (public pages lane, at `5604fbb0b`) | `631a6df4ea18243e62c793cb4e7974bbee9fc684b317a9dc66623390ae858aa3` | the firm base `0ebb7031917e`, tree `62ee00308b54` | `2cb88c15cbcf` (matches) | **TAKE WITH ONE CHANGE:** the patch's own hunk in `TexasStandardsDashboard.jsx` has no ledger record, so the ledger exits 1 for it (the lane's note says it adds none; it adds one). The fix is right, works in the real teacher page in both views, and adds 0 bytes to the first load. No full suite was run by anyone. Test names removed: 0 (ninety-third round) |
| TEST-IN-CLASS-TILES for the base after set A, second cut (screens lane, at `1503e203a`) | `4c10f187a03b…` (first 12, as fetched) | row 459's second cut on `3641bbfb520f` | `7efdb5bcad52` (matches) | **TAKE when the lane's full suite is clean, with the owner's yes** for bytes and for the new rule in a Test. Only context lines of one test file moved. The edge is now held by a test in row 459's patch: my fault is red. Replaces `a2a111385e4a` |
| ROW-459-morning-after-a-lesson for the base after set A, second cut | `df5d26a7192f…` | "Your school" on `3641bbfb520f` | `895ae0ef174a` (matches) | **TAKE when the lane's full suite is clean, with the owner's yes** as before. Both changes made, tests only: 21 lines in two test files, no program line. Walk 52 of 52; the order reversed in the new Home is red, 4. Replaces `cdea2a9edf04` |
| LC-ROW-638-ONE-ROOM-COUNT, one count of the room in both views (Live Challenge lane, at `ec3472c6b`) | `f023c9be478a189d5c7be073a17cd67d1a644996654f42b8d8e33321d95bff7e` | `c8c7f3daa0b0` (a base that is no longer the landing one) | `26c87b8902e7` (matches) | **NOT YET, three things:** (1) it and ROW-459 change the same lines of `LiveClassMonitor.jsx` and `homeModel.js`, and it does not apply on row 459; whichever lands second needs a real join, and the two rules must be made to agree; (2) the first load grows, **student Home +194 bytes, teacher Home +248** (names normalised), which the lane did not state and the owner must say yes to by number; (3) one test, for "all periods together". The fix itself is right and I reproduced the fault. Test names removed: 0 (ninety-second round) |
| Teacher Home patches 1 to 8 (teacher view lane) | as rounds 88 and 90 | the landing base after set A | as rounds 88 and 90 | **TAKE.** Both conditions are met: the lane's full suite on `115d11c809a5`, 25,351 passed, 0 failed, 2 skipped; and the owner's Q491, yes to patch 01's words as I read them. The run was on the base `c8c7f3daa0b0`; the trees on the later bases differ from it only by other lanes' files |
| TEST-IN-CLASS-TILES for the base after set A (screens lane, at `1a7954fcc`, `slice-patches/after-set-a/`) | `a2a111385e4ad2d7c67b1f46c2f1369bafc73e083cb0d6a44f451584c3b4aa29` | row 459's tree `88aea8b8f071` | `812617803a5a` (matches) | **TAKE WITH ONE CHANGE:** a test for the edge of its one new rule. In a Test the student who left a lesson reads plain: held, fault red. That the same student stays amber when the class simply has nothing open: held by nothing, fault green in 142 tests and three walks. The new rule is the owner's to see. Test names removed: 0 (ninety-first round) |
| ROW-459-morning-after-a-lesson for the base after set A | `cdea2a9edf04a469e8f95e5d622e9b7f297a8cebb9202d7401bff3d4fe2c06f3` | "Your school"'s tree `69115526205c` | `88aea8b8f071` (matches) | **TAKE WITH ONE CHANGE:** a test for the order of the two steps in Home. The order is right in both Homes. Reversed in the new Home it is green in 142 tests and three walks. Test names removed: 0 |
| YOUR-SCHOOL-FIRST-SLICE for the base after set A | `9d0e68d012f7263710e753a72c5167490f2351b5c6232c5d626b02f806a73801` | skill cards' tree `86c0fc7abcb6` | `69115526205c` (matches) | **TAKE, as before.** The join is in test files only and makes the walk stricter: 104 of 104; a revoked account counted is red, 4. Test names removed: 0 |
| The other seven screens patches for the base after set A | as the lane's table | `3641bbfb520f`, rebuilt here | top `43569fa8e9c2`; all match | **Trees confirmed; 0 lines differ from the cuts judged, seven times. Verdicts carry over.** Test names removed: 0 not put back (one renamed in place in the standards' wording patch) |
| The teacher view lane's fifteen patches on the landing base after set A, `3641bbfb520f` (lane at `cd1886f96`); Home 06 cut again | Home 06 `81cfef75a4809d8a…`; the other fourteen as in rounds 88 and 89 | `3641bbfb520f`, rebuilt here | Home 08 `866efcc42d87`; My Math Path on Home 04 `9c16746563f5`; steps 1 and 2a `911f15c967f8` (alone), `020d346c92a2` (on Home 08); 2b `8e4a7a4fb309`; sign-in off server `a60cabb5d558`, screen `bd6f8a3d9c2b`; rules `a2f022f3f6c5` then `b13fa4bdd941`; all match | **All trees confirmed; verdicts stand.** Home 06's only change is one joined ledger record, nothing lost. Test names removed: 0 in each of the fifteen, my count. No full suite has run on this base yet (ninetieth round) |
| My Math Path (Q459) for the base after set A, second cut (teacher view lane, at `716e78a48`) | `d7fc7f7e65fc0c482a02dcbf2c83cbd0cc21bf5e604ba684b69fdd7f1a3d586e` | Home patch 4 on the base after set A, `c35e72687a08`; and Home patch 8, `115d11c809a5` | `98887c113a00`; `4870a51ffca3` (both match) | **TAKE when the lane's full suite is clean.** The one change is made: one test added, 17 lines, no source line changed; my three faults are each red now. Replaces `1ddc35a7e700`. The merge is the owner's question |
| Sign-in off (Q475), server (teacher view lane, at `d0b11faa3`, `joining-date/sign-in-off/1-server.patch`) | `6a27bb1791a76cbe…` | base after set A with joining steps 1 and 2a, tree `094f3b060d20`; and with Home 1 to 8 and 2b, `7fe2294e8746` | `f4f6d6eb2742`; `836740ff2329` (both match) | **TAKE when the lane's full suite is clean.** Eight faults red. On the emulator, my run on the fixed version: account merge 16 of 16, deletion 78 of 78. The lane calls it not ready to merge until its own runs finish (eighty-eighth round) |
| Sign-in off, screen (`2-screen.patch`) | `0363be7da5d42d8d…` | `836740ff2329` | `672e143011d4` (matches) | **TAKE when the lane's full suite is clean.** Four faults red; 0 / 0 / 0 bytes. Only after the server and rules parts are live |
| Sign-in off, rules (`3-rules.patch`) | `db00024e29e2c387…` | base after set A with the past-classes rules line, `800d0ceabd19` | `3c40449d7268` (matches) | **TAKE when the lane's whole rules suite is clean.** Test 5 of 5 on the emulator; both faults red |
| My Math Path (Q459) for the base after set A (`my-path-teacher-words-after-set-a.patch`) | `1ddc35a7e7009d0b70eebffb7f25fcb1ec61515d23f2e125321de01cc8770cb0` | Home patch 4 on the base after set A, `c35e72687a08` | `8b5bd235a17c` (matches) | **TAKE WITH ONE CHANGE:** tests for the new part. Three faults in the joined "practice is being prepared" lines stay green in 247 tests. The join itself is right: the student's screens are identical, 29 of 29 (eighty-eighth round) |
| Teacher Home patches 1 to 8 for the base after set A (`teacher-home-truth/after-set-a/`) | 01 `0af60c18b209d77d…`; 02 to 08 as the lane's table | main after #990, #991, #955, #960, #962 and polish set A, tree `c8c7f3daa0b0`, rebuilt here | after 1 `3deafa253eed`; after 4 `c35e72687a08`; after 8 `115d11c809a5`; all eight match | **Trees confirmed.** 02 to 08: the lines I judged, 0 differing. **01 is a real join, and sound; its words are the owner's question**, put through the lead. TAKE when the lane's full suite on `115d11c809a5` is clean and the owner has answered |
| Joining date step 2b, the screen leaves out lessons from before the student was in the class (teacher view lane, at `b0f1a7152`) | `0f5b79bf343be6d7936ecee2d9958218a8393b436f82ab6e4c6a763f2e516a8a` | main after #988 (`e27e20318380`), steps 1 and 2a, Home patches 1 to 8: tree `f3853d73bb58`, rebuilt here | `853861c9aa8b` (matches) | **TAKE when the lane's full suite on that tree is clean.** Eleven faults all red; 0 / 0 / 0 bytes. Only after the rules line is live. Three things for the owner to see (eighty-seventh round) |
| Joining date steps 1 and 2a in one file, for a main with #988 (teacher view lane) | `after-988-steps-1-and-2a.patch` `9e8b34ec12fd19f688949665573ab71a9a2a1f154bd2e0c96037d352c38750c2` | main after #954 and #988's head `9e2fbd236634`, tree `e27e20318380` | `dfd38c80f9e3` (rebuilt here) | **TAKE**, on the lane's full suite there: 25,098 passed, 0 failed, 2 skipped; lint 0. Its run. Use this file or the two-file cut, never both |
| My Math Path in a teacher's words (Q459), on Home patches 1 to 4 on today's main (teacher view lane) | `my-path-teacher-words-after-928-and-home-5.patch`, `e397e37edc44e545…` | Home patch 4 on main after #954, tree `b65b12182ff8` | `9c35b680a30c` (rebuilt here) | **TAKE**, on the lane's full run there: 25,077 passed, 0 failed, 2 skipped; lint and five journeys exit 0. Its run. The merge is the owner's question; a teacher no longer sees "Level 1", which is beyond the approved table |
| Joining date steps 1 and 2a on today's main (teacher view lane) | `step-1.patch` `67594157fa9749d5…`, then `step-2a.patch` `c37f3d42e281743c…` | main `45f9341d7e24`, tree `91a552ff0ea1` | `c7e22a6e199e` then `a41c7066f9b5` | **TAKE.** The condition is met by the lane's full suite on `a41c7066f9b5`: 25,065 passed, 0 failed, 2 skipped; lint 0. Its run, not mine; CI is the second run. Both steps in one functions release; the rules line live before step 2b |
| Live Challenge clocks, the join for main after #988 (Live Challenge lane) | `492162a692b56d7ec5ba5e9a8e36adde2f3bb05f3d1e3623c0aefd6f9fc148d3` | main after #928, #954, #988 with the demo file | `7c5a80d62ff8` | **TAKE.** The condition is met by the lane's full suite on this tree: 23,117 tests, 23,115 pass, 0 fail, 2 skipped. Its run, not mine; CI is the second run |
| The ten waiting screens patches, cut for main after #988 and the three joins (screens lane, at `3383130c3`, `slice-patches/after-988/`) | ten, each as the lane's table gives it (eighty-sixth round) | `7af5218d1f9b` | top `2d69b869aa0d`; all ten match | **Trees confirmed; outside the ledger every patch carries the lines of the cut I judged, 0 differing, ten times.** Each verdict stands and carries over to these files. One thing to know: Test tiles must be opened after row 459 is on main, not stacked on it in one branch (eighty-sixth round) |
| ROWS-663-664-STANDARDS-PAGE, second cut (screens lane, at `3383130c3`) | `2ce68d0ee10a200b8c38ba7fcef477f27fc20fb9083b560c514c220330b36341` | row 480, tree `475cbe368ab9` | `7cc09a5a7b90` (matches) | **TAKE when the lane's full suite is clean, with the owner's yes.** Both my changes are made and their faults are red. 0 / 0 / -9 bytes. Replaces `5acf177c9f12` (eighty-fifth round) |
| Joining date steps 1 and 2a for main after #954, with and without #988 (teacher view lane, at `7bdbebb40`, `joining-date/after-954/`) | `after-988-steps-1-and-2a.patch` `9e8b34ec12fd19f688949665573ab71a9a2a1f154bd2e0c96037d352c38750c2`; `step-1.patch` `67594157fa9749d5c95f72f0dba326d43795376379f4d1e42682029dd4104744`; `step-2a.patch` `c37f3d42e281743cd9e88502d9359e0b8a6ec7d26d6a0150220364f6b3667b30` | `1429c922c794`; `91a552ff0ea1` | `dd7d279140b6`; `c7e22a6e199e` then `a41c7066f9b5` (all match) | **Trees confirmed; the code is the code I judged. One correction: the lane's page gives each checksum against the wrong file.** With that mended, TAKE when the lane's full suite is clean. The rules line's condition is met by the lane's run: 482 passed, 0 failed (eighty-fourth round) |
| The eight Teacher Home patches for main after #928 and #954, and after #988 too (teacher view lane, at `1030eb78a`; new files for patches 1 and 6 only) | `d8fa15ad7f0a5952…` (1), `5eee146f938869ac…` (6); the other six as before | `91a552ff0ea1`, and `1429c922c794` | after 4: `b65b12182ff8` and `35a2b7f47c4c`; after 8: `937357617478` and `e8d793d24967`; all sixteen match | **Trees confirmed.** Patches 1 and 6 carry the same lines as the cuts judged; the one joined ledger record lost nothing. The verdicts stand; no full suite has run on these bases (eighty-third round) |
| Joining date step 2a, the server keeps the class a student left (teacher view lane, at `0a35dc4a2`) | `6e07e59183dd24ed…` (first 16, as the lane gives it) | main `df50a21a8c9c` with step 1's second cut, tree `0a75f311ef30` | `b56afc440c20` (matches) | **TAKE when the lane's related tests and full suite are clean.** Nine faults red; my same-period case is held. No file of the app changes. Goes out in the same functions release as step 1 (eighty-second round) |
| The same, steps 1 and 2a in one, for #988 | `16be996060f3da43…` | #988's head `36cde31e2180` | `c1f8f828ebd7` (matches) | **Confirmed on #988's own head. NOT YET for the main the integrator expects:** on main after #928, #954 and #988 (tree `1429c922c794`) it does not apply; one ledger record clashes. It needs a cut for that main (eighty-second round) |
| The rules line, only the server writes `pastClasses` | `69f179ab919c2726…` | main `df50a21a8c9c` | `53aad7303c47` (matches) | **TAKE when the lane's whole rules suite is clean.** Its test 4 of 4 on the emulator; both faults red. Live before step 2b (eighty-second round) |
| LC-ROW-600-WINNERS-NAMES second cut on main `df50a21a8c9c`, the lane's full suite | `d778ae8626f7…` | landing file 3 | `346597f52cbb` | **TAKE.** The lane's run: 22,983 tests, 22,981 pass, 0 fail, 2 skipped; 0 bytes (seventy-sixth round) |
| ROWS-663-664-STANDARDS-PAGE, the standards page shows the chosen class, whole (screens lane, at `ce31a1804`) | `5acf177c9f122f4a88d938e67050af0d1dbb8bef7c719cf71ce38afb36413458` | row 480, tree `475cbe368ab9` | `fb8c09d04dfe` (matches) | **TAKE WITH TWO CHANGES**: (1) decide "one class" from the class the teacher chose, not from the students' class ids: where no student has a class id, every unanswered lesson is dropped with every class chosen; (2) a test for the Full JSON export, which nothing holds. Then TAKE when the lane's full suite is clean, with the owner's yes. The edited test is a fair change, not a loosened one. 0 bytes. Six of seven faults red (eighty-first round) |
| LC-LANDING-3-TABLE-UPKEEP on main `df50a21a8c9c`, the lane's full suite | `aeb9eb9de170…` | the clocks file | `632704307531` | **TAKE, with the owner's yes (Q452).** The lane's run: 22,980 tests, 22,978 pass, 0 fail, 2 skipped (sixty-eighth round) |
| TEST-IN-CLASS-TILES, second cut (screens lane, at `79096d568`; Q456) | `4b5fb5fcc90c7056c8d073fc3a7551af9642a9011b24a6b1d48b5458c8bc31fd` | row 459 second cut, tree `74b56d01578f` | `34149c90d915` (matches) | **TAKE when the lane's full suite is clean, with the owner's yes for +313 bytes on teacher Home** (0 / 0 elsewhere). Both my changes are made and their faults are red. Replaces `50aad9c336c8` (eightieth round) |
| My Math Path in a teacher's words, recut (teacher view lane, at `a3bb4e3bc`; Q459): for main, and for main after #928 and Home 1 to 5 | `552e5a8cbea84c52114653389f3fefcfa57ea5aa750244a8abca6b9ead435225` and `e397e37edc44e545040ff45f2a0a0458a278da85fe38b7219fc7552f38521bf6` | main `df50a21a8c9c`; tree `2c278f91975a` | `1e9b9ba8ed44` and `04e26cbe067a` (both match) | **TAKE when the lane's full suite is clean.** The four older tests pass unchanged; a student's screens identical on 28 drawings; eight faults red; 0 / 0 / -1 bytes. The merge is the owner's own question. Replaces `11ef951d5f5e` and `d4c843074249` (eightieth round) |
| Teacher Home patch 6 on main `df50a21a8c9c`, the lane's full suite | `10de4d64…` | patch 5 | `e623c55e1f2b` | **TAKE, with the owner's yes for its bytes.** The lane's run: 24,975 passed, 0 failed, 2 skipped; lint and five browser journeys 0 (eightieth round) |
| My Math Path in a teacher's words, Q459 (teacher view lane, at `f92d38ece`): the cut for main and the cut for main after #928 and Home 1 to 5 | `11ef951d5f5ec78e…` and `d4c843074249c519…` (first 16, as the lane gives them) | main `df50a21a8c9c`; tree `2c278f91975a` | `4aa0521d5f79` and `b9aefd2d3303` (both match) | **NOT YET**: four existing tests are red with the patch on both cuts and green on both bases (`myMathPathProgress`, `pathTopicBrowserWiring` twice, `practiceHistoryPresentation`). The change itself reads sound: a student's own screens are identical on 28 drawings and 12 word cases; seven faults red; first load 0 / 0 / -1 (seventy-ninth round) |
| Screens joins for the order #928, #954, #988, then #955, #960, #962 (screens lane, at `5888b13ed`) | `e1291ac919ab…` (#955), `0a1983eb3919…` (#960, the after-988 file), `4e642e349a66…` (#962) | main after #928, #954, #988: tree `1429c922c794` (rebuilt, the same) | `38834c864b64`, `50b3c2359ecb`, `5990dc4cf739`; all three `7af5218d1f9b` in two orders (all match) | **Joins confirmed.** No ledger record lost; the two joined program files hold exactly both sides. The verdicts on the pull requests stand; the lane's full suite on `7af5218d1f9b` has not run (seventy-eighth round) |
| LC-LANDING-2-CLOCKS-AFTER-FORMER-TEACHER, the clocks file joined for that order (Live Challenge lane, at `89c9e7e9d`) | `492162a692b56d7ec5ba5e9a8e36adde2f3bb05f3d1e3623c0aefd6f9fc148d3` | that main plus the demo file, tree `c7cd544b33f7` | `7c5a80d62ff8` (matches) | **Join confirmed.** Outside the ledger its lines are the clocks file's exactly; record 13 + 37 gives 43, none lost. TAKE when the lane's full suite on it is clean (seventy-eighth round) |
| TEST-IN-CLASS-TILES, teacher Home calls nobody late while a class sits a Test (screens lane, at `ad4400798`; Q456) | `50aad9c336c89949e0d93c46f388f6f57d0294ca7cb190f73f1b570fa852058f` | row 459 second cut, tree `74b56d01578f` | `edb042146d0b` (matches) | **TAKE WITH TWO CHANGES**: (1) a Test window the teacher typed by hand can run for days (the server allows 21), and for all of it Home calls nobody late in any lesson; bound it or put it to the owner; (2) a saved list holding an empty entry makes the rule throw where the server's rule does not. Then TAKE when the lane's full suite is clean, with the owner's yes for **+280** bytes on teacher Home (0 / 0 elsewhere). Eleven faults red (seventy-seventh round) |
| LC-ROW-600-WINNERS-NAMES, second cut (Live Challenge lane, at `3651fe86e`) | `d778ae8626f724c38eb5c2879dfc2e6595776c88fcfa1b3ea37e486e76454199` | landing file 3, tree `632704307531` | `346597f52cbb` (matches) | **TAKE when the lane's full suite on this tree is clean.** My one change is made: the wrapper fault is now red in the fast test and the browser check. 0 bytes. Replaces `09b6686e9d4c` (seventy-sixth round) |
| LC-LANDING-2-CLOCKS on main `df50a21a8c9c`, the lane's full suite | `8c87ef3b45cf…` | file 4 | `57bc91d9834a` | **TAKE.** The lane's run: 22,979 tests, 22,977 pass, 0 fail, 2 skipped (seventy-sixth round) |
| LC-ROW-600-WINNERS-NAMES, the winners have names on a teacher's phone (Live Challenge lane, at `e927b834e`) | `09b6686e9d4ceaca229779e42238dcb63cfa861fab2835963c9d9d020c08fe44` | landing file 3, tree `632704307531` | `a50dcb18a110` (matches) | **TAKE WITH ONE CHANGE**: a test that holds the class screen's and students' rows as they were; making their new wrapper a box of its own leaves every test green. Then TAKE when the lane's full suite is clean. 0 bytes. Four of five faults red. Class-screen and student rows pixel-identical before and after, 32 of 32 pictures (seventy-fifth round) |
| Teacher Home truth, patches 01 to 08 on main as it will be after #928; new files for 01 and 06 (teacher view lane, at `c7ae39955`) | 01 `94a41b7595ec4bfe`, 06 `434eb8dd31500c4c`, the rest as before | main `df50a21a8c9c` plus #928, tree `445bad634391` | `802f0e400cc3`, `adfbdccc31d7`, `f41a967336a3`, `9358f910ceef`, `2c278f91975a`, `77a0f9b11e03`, `cd283ed5b487`, `bb585a15f934` (all match) | **Trees confirmed**, ledger 0 each, lint 0. Patches 1 and 6 change the same lines outside the ledger as the cuts I read; the joined record loses nothing. Verdicts stand, each waiting on a full suite on this base. **One figure does not match:** the joining-date step after patch 8 gives `6ee71367496f` here, not the README's `886d5fc06fa9` (seventy-fourth round) |
| #954 joined on main as it will be after #928 (tool-sample lane, at `31e118c0fdbd`) | join patch `a02fdbaa62f3` | #954 `c523bda27902` with main `df50a21a8c9c` plus #928 `6dd58cbcab9e` (tree `445bad634391`) | `91a552ff0ea1` (matches) | **Join confirmed**, for use only once #928 is on main with that tree. One ledger-record conflict, 14 entries, none lost. Three source files joined by git, each exactly both sides. Ledger 0, lint 0. No full suite by me (seventy-third round) |
| ROW-459, second cut: the rule moved into `liveAttendance.js`, time objects read, the tile button 25px (screens lane, at `d4a00685a`) | `c11f62e07a88139bfbf5e8b93dfa850f78e809e07a5d4c1f21c5f1d7e411c6ae` | tree `8acaf4d3a547` | `74b56d01578f` (matches) | **TAKE when the lane's full suite on this tree is clean, and with the owner's yes.** Replaces `8adb03727faf`. Bytes now: sign-in 0, student Home **+2**, teacher Home **+280** (as built +1 / -9 / +282). Five faults red (seventy-second round) |
| ROW-459, Home the morning after a lesson, cut after Your school on main `df50a21a8c9c` (screens lane, at `50f4b0b8c`) | `8adb03727faff1e1879ec20166c925946eb8624b6e4c5b34facbf7f68b9ce24d` | tree `8acaf4d3a547` | `446f56012c30` (matches) | **TAKE when the lane's full suite on this tree is clean, and with the owner's yes**: a visible change with no switch, and bytes, sign-in 0, student Home **+16**, teacher Home **+416** (as built -1 / +18 / +436). Eleven faults red. Driven by keyboard in both views at both sizes. Three notes (seventy-first round) |
| #955, #960, #962 and #961 joined on main `df50a21a8c9c` (screens lane, at `916063f50`) | join diffs `a303b4b4bc95`, `ff52946792c4`, `1ecda13d83ba`, `793a37336130` | each pull request's head with main `df50a21a8c9c` | `50e2f0d5c218`, `81ea12d66ba4`, `182d72a36743`, `94f17f0fb2f9`; the first three together `9383d3fe02d7`, with #961 `f5d57baeaadf` (all match) | **Joins confirmed.** No ledger record of either side lost, changed or repeated; the driver list keeps both sides' lines. Ledger 0, lint 0. No full suite by me (seventieth round) |
| Screens lane's seven patches recut on `9383d3fe02d7`: row 405, standards' wording, rows 236/233, row 480, Question bench, skill cards, Your school | `ecfbc0f61a60`, `1108b6243836`, `641d3732f7ed`, `423a90628d06`, `1f6d5ddff440`, `3bcfaccea165`, `e98172c08aa8` | the three joins together | `f8966028a450`, `a043e69c6f3a`, `d3620397c7cd`, `475cbe368ab9`, `b388bb251ddf`, `8c389b0c27b5`, `8acaf4d3a547` (all match) | **Trees confirmed**, ledger 0 each, lint 0. Outside the ledger, each changes the same lines as the cut I took. Verdicts stand, each waiting on the lane's full suite on this main (seventieth round) |
| Joining date, step 1, second cut (teacher view lane, at `675607bbc`) | `578d641c173928a9b1585002fd52b02b7fe319b5b6a8a82ac3373d198b5ac16e` | main `df50a21a8c9c` | `0a75f311ef30` (matches); after Home patch 8, `5244eedc88bb` (matches) | **TAKE when the lane's full suite on this tree is clean.** My one change is made: deleting the undo step is now red. Two comment lines and four test lines added, no code. Bytes not re-measured (comments only in a server file) (sixty-ninth round) |
| LC-LANDING-4-DEMO-2-TO-9, recut for main `df50a21a8c9c` (Live Challenge lane, at `4916b893e`) | `0dd66df3dbabf20f9c0458f6b226d7b02e76416b6f5e6504fdb8cc1c8630f7e7` | main `df50a21a8c9c` | `4080f298f321` (matches) | **Join confirmed; TAKE stands**, when the lane's full suite on this tree is clean. Outside the ledger, the same 859 lines as the cut I took (sixty-eighth round) |
| LC-LANDING-2-CLOCKS, recut on the file above | `8c87ef3b45cf26752aa3e8bae8064ec1b223258e69a41c8a82e3290e06bf1724` | file 4 above | `57bc91d9834a` (matches) | **Join confirmed; TAKE stands**, when the lane's full suite is clean. One file differs from the cut I took: the question-time table, 14 lines, which the script makes again to the same text (sixty-eighth round) |
| LC-LANDING-3-TABLE-UPKEEP, recut on the file above | `aeb9eb9de17005240e752179366d0b2f94aabe92c780418b2796e06b6caf35e5` | file 2 above | `632704307531` (matches) | **Join confirmed; TAKE stands**, when the lane's full suite is clean. The same 55 lines (sixty-eighth round) |
| Joining date, step 1: the server saves `classJoinedAt` (teacher view lane, at `092c95273`) | `97d5c8f29ee8c11f8725f9e1ff3f14821438daab5e966594fb1ae66bd5827ca0` | main `df50a21a8c9c`, tree `1219022437d2` | `3d571e5e6db3` (matches); after Home patch 8, `2fe2c1ac6067` (matches) | **TAKE WITH ONE CHANGE**: a test for the new undo step (deleting it leaves every test green). Then TAKE when the lane's full suite is clean. Build identical to main's, 0 bytes. Seven of eight faults red. Nothing saves a date until the owner approves a functions release (sixty-seventh round) |
| #954 joined on main `df50a21a8c9c` (tool-sample lane; replaces the join `497e7dd4d869`, now #954's own head) | join patch `72cf2c9fd78e` | #954 `1ab65ca80a5f` with main `df50a21a8c9c` | `7599a54dd616` (matches) | **Join confirmed.** One conflict, a ledger record, all 3 entries kept. `src/MultiAnswerGrader.jsx`, joined by git, holds exactly both sides. Ledger 0, lint 0. No full suite by me (sixty-sixth round) |
| Teacher Home truth, patches 01 to 08 on main `df50a21a8c9c` (same eight files) | as before | main `df50a21a8c9c`, tree `1219022437d2` | `b9edab177df9`, `4e5613b81195`, `ef97c946d9f0`, `cf794267bb11`, `5b79468cf484`, `e623c55e1f2b`, `21e72377092c`, `626497b18d92` (all match) | **Trees confirmed**, ledger 0 each, lint 0. The eight change the same 1,697 lines as on the base I audited; main changed none of their files. Verdicts stand; each waits on the lane's full suite on these trees and the owner's yes (sixty-sixth round) |
| Teacher Home truth, patch 07: the practice test's Student box follows the chosen class (teacher view lane, at `bb403d1f7`) | `3901c89890b974f8137dda6536f08f3f9e0964c1f820ad83dc36c61aedb7af01` | the tree after patch 6, `ee58d45e97f5` | `8f5b86978e85` (matches) | **TAKE when the lane's full suite is clean, with the owner's yes** (Q434 open). 0 bytes. Four faults red. Not reached in a browser with a class chosen (sixty-fifth round) |
| Teacher Home truth, patch 08: the Class page with no classes (same lane) | `46872d00234e279e2786fe8ab7acf66451485e7a6fb2c9c0f2d5ae06d374df6c` | the tree after patch 7 | `b171a0d3636d` (matches) | **TAKE when the lane's full suite is clean, with the owner's yes** (Q435 open). 0 bytes. Two faults red. One note on its words. Not seen in a browser (sixty-fifth round) |
| Teacher Home truth, patch 06, second cut (teacher view lane, at `bb403d1f7`); replaces `e1241f7b…` | `10de4d644055319b716d5d03c63af9660206ff6a0a50df47190652bc2d780619` | the tree after patch 5, `c4199a2648b8` | `ee58d45e97f5` (matches) | **TAKE when the lane's full suite on this tree is clean, with the owner's yes.** My change is made: archived, paused and draft lessons are in neither number, each red when put back. First load, normalised: 0 / +7 / +16, as the last cut (sixty-fourth round) |
| Teacher Home truth, patch 06: To review, "Not finishing enough work" (teacher view lane, at `ab9f3202e`) | `e1241f7b65fb64d3560162f33f5d028da1b0922bfe1f45d0120215a1cb82acf7` | the tree after patch 5, `c4199a2648b8` | `d6793adcc5c4` (matches) | **TAKE WITH CHANGES** (sixty-third round): a student is named for lessons the teacher archived or paused. First load, normalised: 0 / +7 / +16. The lane's full suite: 24,650 passed, 0 failed, 2 skipped |
| LC-LANDING-4-DEMO-2-TO-9 (Live Challenge lane): demo fixes 2 to 9 in one landing file | `6332084203698181e69ebb1bb8d80880de88fd9cf2f9e53c17ab16b01b46c9e4` | #967's head `bbf6e5a73bca` (main `60a4f37aa616` with LC-DEMO-01) | `76a173d393dd` (matches) | **TAKE** (the lane's full suite on this exact tree: 22,583 tests, 22,581 pass, 0 fail, 2 skipped; first load +16 student Home, +16 teacher Home, normalised, measured by me). Its code and tests are the eight cuts I judged, line for line; only the CI-list test's neighbours differ. LC-DEMO-02's third cut read (sixty-first round). Ledger 0 against #967 and main; both drivers exit 0 (sixty-second round) |
| LC-DEMO-02, third cut (Live Challenge lane); replaces `b4c7fc626d5b` | `ff1a9e8970cf4c0f8618fdcb3c5c4a613caf17e431673e409cf518b2a1b11865` | main `0d0883f236ff` | `01118578784a` (matches) | **TAKE when a full suite is clean.** The second cut failed one test in the lane's full suite (the font-size ratchet); I reproduced it. This cut passes it. One line in each of two files; what the screen is told is the same text as before (sixty-first round) |
| #954 joined on #958's head (tool-sample lane; replaces `015254d46c12`) | join patch `1b11a47cbbdf` | #954 `19680aa779e2` with `660aea7dd4ea` | `497e7dd4d869` (matches) | **Join confirmed**, 14 conflicts, all ledger records. Ledger 0, lint 0. Rows 533/534 then 546 on it: `473c8494e938`, `30bc17dc06dc`. No suite run by me (sixty-first round) |
| Teacher Home truth, five patches (teacher view lane, `slice-patches/teacher-home-truth` at `c498212f3`): 01 `7c385ee77e83…`, 02 `f8af1c321362…`, 03 `0795ffef6212…`, 04 `886e4e3514a9…`, 05 `6e2cde341464…` | as named | #958's head `660aea7dd4ea`, tree `04ea7fc6b030` | `486aabe2eda0`, `8f0a522fc0c1`, `009b01b2f08d`, `49338a4ff92c`, `c4199a2648b8` (all match) | **Each: TAKE, with the owner's yes** (box a; the lane's full suite on this base, its run: 24,630 passed, 0 failed, 2 skipped). In number order, each its own merge. Three notes for the lane (sixtieth round). First load, hash names normalised: 01 0 / -107 / -816; 02 +23 on teacher Home; 03 0; 04 +3 / +1; 05 +12 / +9 |
| YOUR-SCHOOL-FIRST-SLICE, third cut (screens lane); replaces `769c21a5…` and `76720684…` | `f35e11dbb74874951ee0a3bdb2d1826601ea05af7295e3a18436f50847486610` | after the skill cards, `a198ffbee4db` | `eb78a4835a08` (matches) | **TAKE when the lane's full suite is clean** (box b: it ships off). Both changes made and each red when undone; the marker's free line is pinned too. Switched off: byte for byte the base's build, 799 files, 0 bytes (fifty-ninth round) |
| QUESTION-BENCH-LESSONS, second cut (screens lane) | `4c9d2f359a59…` | after ROW-480 on the queue's new end, `f340908c7f6e` | `9c719b949727` (matches) | **TAKE when the lane's full suite is clean, with the owner's yes** (box a). Both changes made, each red when put back; first load 0 bytes normalised (fifty-eighth round) |
| The screens lane's stack on the queue's new end `54a731990e62`: STANDARDS-TEXT `1108b6243836`, ROW-236-233 `0d8f43f95c9d`, ROW-480 `fd9525660d34`, the bench, EXAM-SKILL-CARDS-FIT `10ac62698862`, YOUR-SCHOOL `7672068470b2` | as named | each on the one before | `b0d41ace64f6`, `caf037a06414`, `f340908c7f6e`, `9c719b949727`, `a198ffbee4db`, `b20baa52c81a` (all match) | Trees confirmed, ledger 0 at each step, workflows parse. ROW-480, the cards and Your school are line for line the cuts I read, so their verdicts stand: **Your school is still TAKE WITH CHANGES**, its two changes not yet made |
| YOUR-SCHOOL-FIRST-SLICE (screens lane; behind a switch that is off) | `769c21a5595b2d4164c821288bcdaae16c03be042f240030d09fe2e0c355ae4c` | the lane's queue's end, then the standards text and rows 236/233: `fd13f58afc3c` (built on #954's join before its newest head) | `64617795e8ee` (matches) | **TAKE WITH CHANGES** (fifty-seventh round): (1) Enter on "Open Accounts & sign-in" drops keyboard focus to the top of the page; (2) the walk's "a teacher who is not the administrator cannot open it" stays green with every client gate opened. Switched off: byte for byte the base's build, 799 files, 0 bytes. No full suite yet |
| STANDARDS-TEXT and ROW-236-233, recut on the queue's end (screens lane) | `1108b6243836…`; `0d8f43f95c9d…` | queue's end `b8d6dda1ff3d` | `cf43249ecd42`, then `fd13f58afc3c` (both match) | **Records only, confirmed**: against the cuts I passed (`2a5a1e97e9d6`, `767c84e11f3f`) every code and test line is the same; the records and notes now carry the owner's yes (Q339, Q342, as written there; not seen by me). My verdicts stand |
| QUESTION-BENCH-LESSONS (screens lane) | `d2342c3c29f4fa7e0a5c509ab7c7de688fa842a528f746dbe6e9773f290e8f8f` | landing tree with ROW-405, `312020a39693` | `1787e866c663` (matches) | **TAKE WITH CHANGES** (fifty-sixth round): (1) an assignment marked `secureMode` or `assessmentMode` "secure" is listed, with its questions; (2) a question marked `secure: true` is offered. The platform's own code treats both as secure. Box a: the owner's yes. No full suite yet |
| EXAM-SKILL-CARDS-FIT (screens lane) | `85d493a9b8ebe8702c96648ebfd3aa09e0a17ed4363c69e0f5841e3edf737045` | ROW-480 then QUESTION-BENCH-LESSONS, `3ed5a8686979` | `78dcacdaf015` (matches) | **TAKE when the lane's full suite is clean, with the owner's yes** (box a). It sits on the patch above, so it lands after that one's changes; both faults red in a browser; first load 0 bytes normalised |
| ROW-480, third cut: an ACT number is one name (screens lane) | `a542000a2e82b534ca32f6278d082dd5980a6390eb889ecc37e44336da4594b9` | landing tree with ROW-405, `312020a39693`; also main `5083a3cd6aac` giving `db5082594d52` | `6c0a1e1b14d8` (matches) | **TAKE when the lane's full suite on this tree is clean, and with the owner's yes** (box a, visible with no switch: the example words, and "F 502" alone no longer finds AF 502). I could not break the number rule: 987 searches, 0 wrong. First load: 0 bytes once hash names are normalised (fifty-fifth round) |
| ROW-405 and STANDARDS-TEXT: the lane's whole runs (received 22:37 UTC) | `927103a74336…`; `2a5a1e97e9d6…` | as their rows below | ROW-405 lands as `312020a39693` on #954's mended join | **TAKE, both** (each with the owner's yes as its own row says). The screens lane's runs, not mine: ROW-405 on `94cf1346fc16` 22,697 tests, 22,695 pass, 0 fail, 2 skipped; STANDARDS-TEXT on `466d6e333acb` 22,494 tests, 22,492 pass, 0 fail, 2 skipped, so a whole clean run of that tree now exists. ROW-405's run is on the base before #954's tests-only mend; the tree that lands differs in three test files |
| 05-I, the way on is whole (question frame lane; polish walk row N72) | `6fe081a065a1d10c1210544136be8de63497b5b1709c57299499b759734b1aef` | places set on main `6cfea1a5890e`, tree `cd1c5df68695` (a withdrawn base); also applies on the current places end `e07de29714c8`, giving `97e3548bc606` | `bc3a42675ff5` (matches) | **TAKE**, to be cut on the base that lands. One CSS rule behind the switch; switched-off build identical, 0 bytes on the first load; fault red in a browser (fifty-fourth round). Full suite is the lane's, on `bc3a42675ff5` |
| ROW-405, cut on the three joins (screens lane) | `927103a743360516b0967160e371cd441d9db4abc7035279aad45322112d6b67` | `6ef1fced69ab` (main after #954, with #934, #960, #962 joined) | `f787b9ade55b` (matches) | **TAKE when the lane's full suite on this tree is clean.** Code and tests line for line the cut I passed (`aeb621c6f082`); only the record and its note changed, to carry the owner's yes (Q327, as the integrator reports it; I have not seen it myself). First load as built: sign-in +7, student Home +7, teacher Home +8 gzip bytes (fifty-third round) |
| STANDARDS-TEXT-AFTER-FIRST-PAINT, third cut: the suite (screens lane) | `2a5a1e97e9d6bb27a0f1176bbb8982a45a5a3fa9cd5d6acb6497438fd346f1b1` | main `5083a3cd6aac` | `466d6e333acb` | **TAKE, with the owner's yes by number** (student Home -7,281 gzip bytes, teacher Home -7,176, sign-in -7). The lane's full run on this tree: 22,494 tests, 22,491 pass, **1 fail**, 2 skipped. The one fail is a leftover log file in the lane's copy, not the patch: I reproduced it and its absence (forty-fourth round, "The suite on the third cut"). The lane did not rerun the whole suite; I say so plainly |
| ROW-236-233, second cut (screens lane) | `767c84e11f3ffd1d52d9e32d351ba5bd83804b0c976a42b8c7dcbba559aa2c10` | main `5083a3cd6aac` | `a16410ad7d73` (matches) | **TAKE when the lane's full suite on this tree is clean, with the owner's yes by number and for the new words.** The change I asked for is done and tested. First load on this main, exact gzip bytes as built: student Home **+19**, teacher Home **-2**, sign-in **-3**; with hash names normalised **+30, +30, 0**. Replaces the row for the first cut |
| ROW-236-233, plain words when the connection drops (screens lane) | `83ec3b8680f48c54eb94aa093bcceea9f7ef626c22db999d9a2329d311192a36` | main `5e709c6d28ac`; also applies on `5083a3cd6aac` (tree `3ad767642976`) | `b9547689526a` (matches) | **TAKE WITH CHANGES**, one (forty-ninth round): a bare one-word error "offline", "network" or "NetworkError" was read as a lost connection on main and is not now. Everything else holds. Touches the secure Test's error words, not its locking, timing, saving or grading. New words for the owner to read. First load, exact gzip bytes as built: student Home **+59**, teacher Home **+61**, sign-in **+2** (hash names normalised: +29, +29, 0). Lane's full suite on this tree: 22,219 tests, 22,217 pass, 0 fail, 2 skipped |
| STANDARDS-TEXT-AFTER-FIRST-PAINT, third cut (screens lane) | `2a5a1e97e9d6bb27a0f1176bbb8982a45a5a3fa9cd5d6acb6497438fd346f1b1` | main `5083a3cd6aac` | `466d6e333acb` (matches) | **TAKE when the lane's full suite on this tree is clean, with the owner's yes by number.** The second cut's suite had 1 fail; I agree the test was at fault, not the module (forty-fourth round, "The third cut"). First load on this main, exact gzip bytes as built: student Home **-7,281**, teacher Home **-7,176**, sign-in -7. Replaces the two rows for the earlier cuts |
| LC-DEMO-06, recut with the browser check, row 83 (Live Challenge lane) | `e9ed8dd079bb18d6cb34b5527817ae65155c31709dfc94b5fea1c95e466854ba` | main `0d0883f236ff` | `f55fc671bdae` (matches) | **TAKE when a full suite is clean** (forty-eighth round, "The joined cut"). The product change is byte for byte the one I took; one commit adds the polish lane's browser check (its three files unchanged), a CI step and its row in the CI list test. 25 of 25 in both fonts; planted fault red in the browser check (5 fail) and the fast test. If the integrator takes this, COUNTDOWN-IN-ITS-BOX is not also needed |
| LC-DEMO-02, recut: a long equation is drawn smaller, not cut off (Live Challenge lane) | `b4c7fc626d5b9e6aa983992aabd35e2c2354751dedb90ef9a1356daaa7b36c29` | main `0d0883f236ff` | `0c974ca610df` (matches) | **TAKE when a full suite is clean** (forty-eighth round). Replaces my TAKE on the first cut `29108cb4897a`, which had a real fault I missed: under the new check 7 of 99 equations ran past the box at 1024 wide and 35 of 50 at 390. The recut: 299 of 299 whole in both fonts; two planted faults red. First load, exact gzip bytes with hash names normalised: student Home +17, teacher Home +17, sign-in 0 (as built: -22, -40, -4) |
| LC-DEMO-10 and LC-DEMO-11 (Live Challenge lane) | | | | **Withdrawn by the lane**: another lane's patches mend the same faults. My TAKE on them no longer applies to anything |
| LC-LANDING-3-TABLE-UPKEEP (Live Challenge lane) | `7630ed2a8db4…` (forty-first round) | main `c31cb695c453` | `b337f9f0cd08` | **TAKE.** The count I waited for, the lane's full run on this tree: 22,513 tests, 22,511 pass, 0 fail, 2 skipped. To be cut again on the later main |
| LC landing file 2, third cut (Live Challenge lane) | `9d0bbd091a28…` (fortieth round) | main `c31cb695c453` | `fa9712d07063` | **TAKE.** The count I waited for, the lane's run on this tree: 22,512 tests, 22,510 pass, 0 fail, 2 skipped. The lane says it will be cut again after #959 |
| PHONE-ROUND-LATE-FIRST-FRAME, the phone-round check waits for its first reading (screens lane) | `86a203fc28041c5093580b934de89a1a705717231737457f14f57cb92113b2d4` | main `6cfea1a5890e` | `09f606ccc353` (matches) | **TAKE** (forty-seventh round). Two test files only. Not loosened: an empty record is still a failure, under its true name, and a move of more than a pixel still fails. Three planted faults red. The browser check itself: exit 0, no findings. No full suite by anyone |
| STANDARDS-TEXT-AFTER-FIRST-PAINT, second cut (screens lane) | `8dbf62a00b6de8ac4b67e44b963d2595db6e4b5e75414a34a4494599843e9a51` | main `6cfea1a5890e` | `9d302dac05a4` (matches) | **TAKE when the lane's full suite is clean, and with the owner's yes by number.** The owed test is in: my fault that stayed green is now red, 2 fail. Only the one test file differs from the first cut, so the bytes are the same: student Home -7,214, teacher Home -7,100, sign-in -7. Replaces the row below |
| LC-GAME-HARNESS, the two Live Challenge browser scripts brought up to date (Live Challenge lane) | `3958063a8c19f0c9dc35959dd15587d460a18c23c1fa8efff304ef2bac59f312` | main `6cfea1a5890e` | `b823c9b58b87` (matches) | **TAKE** (forty-sixth round). Two test scripts only, no product file. 10 of 10 scenes on main with it (5 of 10 without); my planted fault red. No full suite by anyone |
| STANDARDS-TEXT-AFTER-FIRST-PAINT, the standards' sentences load after Home (screens lane) | `e0a0c2e54e28879ab4df5b021dc9e3a2faf2a1bfc5eb81b70693944b52d9777d` | main `6cfea1a5890e` | `db407208180d` (matches) | **TAKE WITH CHANGES**: one test owed (forty-fourth round): the teacher's search needs its new import of the wording and no test notices when it is taken out. Also waits for the lane's full suite (queued) and the owner's yes by number. First load, exact gzip bytes as built: student Home **-7,214**, teacher Home **-7,100**, sign-in -7. No switch. The baseline is lowered, not raised |
| PLANE-SPACE-8-LEDGER, records only, so the seven can sit in one branch (Plane Space lane) | `169034dd8a623a8a219b294928dbfa0fdebdfe03fc802f322d9a813d531add0c` | #954's head `96ae078d0775`, patches 1 to 6, the content lesson patch, patch 7, then main `6cfea1a5890e` merged in (tree `160415587fb9`) | `d37c94959a57` (matches) | **TAKE**: records only, and the ledger exits 0 for the whole branch (forty-third round). No build, suite or browser on the final tree by the lane or by me |
| LC-DEMO-01-UNTOUCHED-PAYS-NOTHING (Live Challenge lane) | `b8d556ac158ca98ba561903513eba703315e7ed3201e5a671fc68fbbf9842789` | main `0d0883f236ff`, alone | `89fc1da8e8f5` (matches) | **TAKE**. It changes what a Solver Race pays (untouched work earns 0), so it needs the owner's yes. First load: student Home +17, teacher Home +17 gzip bytes of content, sign-in 0 (forty-second round). No switch. Not seen in a browser by me |
| LC-DEMO-02-QUESTION-MATERIAL (Live Challenge lane) | `29108cb4897a92e2405b9f7e0813513fd82df3678c908d7b82088ba8b834f648` | main `0d0883f236ff`, alone | `3fb75d8f256c` (matches) | **TAKE**. As read, nothing reaches the class screen that every student's device does not already hold (forty-second round). No switch. Not seen in a browser by me |
| LC-DEMO-03-NEW-LEADER, second cut (Live Challenge lane) | `5ae6a026be2a8e09fb7c98caa0b095dbcb8507065d8faee89001467b2fcaccf2` (first cut `f98dc07e7d94`, TAKE WITH CHANGES) | main `0d0883f236ff`, alone | `9178aa6c63f0` (matches; first cut `43f91edf12be`) | **TAKE**. The test owed is made: the second cut differs from the first only in its test file (+9), and my fault is now red, 1 of 3 (forty-second round). No switch. The lane has not run a full suite again for the one added test; the landing file will get one. Not seen in a browser by me |
| LC-DEMO-04-PROJECTOR-DIALOG (Live Challenge lane) | `3e85090f5252b97e7ddfcb9375a1638c41d1719b4820033a39d77556b68dde4b` | main `0d0883f236ff`, alone | `8144904c554a` (matches) | **TAKE** (forty-second round). No switch. Not seen in a browser by me |
| LC-DEMO-05-STUDENT-SCENE-TOP (Live Challenge lane) | `4f570254b5ab338ba3e2d7e7a0e34b36e75d27a08db2d73b0dfe58da8c429128` | main `0d0883f236ff`, alone | `364b3f138566` (matches) | **TAKE** (forty-second round). No switch. Not seen in a browser by me |
| LC-DEMO-06-COUNTDOWN-CARD (Live Challenge lane) | `5c44ba133368ea1e13a773fba63db30be8d8d2b213a67dce58bd2fdd1de328b4` | main `0d0883f236ff`, alone | `a4b05c0a6607` (matches) | **TAKE** (forty-second round). No switch. Not seen in a browser by me |
| LC-DEMO-07-REPORT-STANDARD (Live Challenge lane) | `d1b0a058143ab31554f645f8d4b73c7e47039ce1ce6d996eb913bd881949ad87` | main `0d0883f236ff`, alone | `4cc2d55759ea` (matches) | **TAKE** (forty-second round). No switch. Not seen in a browser by me |
| LC-DEMO-08-SMALL-CLASS-WORDS (Live Challenge lane) | `33525fd3dcdd28428283a74d4d29a03c6776458e9adaf6641973d7de82553888` | main `0d0883f236ff`, alone | `5ddec905a8d9` (matches) | **TAKE**. New words on the setup screen, for the owner to read (forty-second round). No switch. Not seen in a browser by me |
| LC-DEMO-09-LINE-TASK-WORDS (Live Challenge lane) | `35e71fd895ba6465884a06cbfe0255a5935c7ffb00728d0a35bc9c1e7e15bd2e` | main `0d0883f236ff`, alone | `4573b565ee5e` (matches) | **TAKE**. New words on the class screen, for the owner to read (forty-second round). No switch. Not seen in a browser by me |
| LC-DEMO-10-PROJECTOR-LETTERS (Live Challenge lane) | `7f96c4778e2a02ad093b4bfaefdf164dc96402c228950382ff16be73aec5131e` | main `0d0883f236ff`, alone | `8e13e1c8cdac` (matches) | **TAKE** (forty-second round). No switch. Not seen in a browser by me |
| LC-DEMO-11-TIED-MEDAL (Live Challenge lane) | `6698e113e9e6ca5721cfa540310dedd0c716a72a0ea7050b2b101984069cb24f` | main `0d0883f236ff`, alone | `4af3d58d4511` (matches) | **TAKE** (forty-second round). No switch. Not seen in a browser by me |
| LC-LANDING-3-TABLE-UPKEEP, the question-time table is made by the build a bank change already runs (Live Challenge lane) | `7630ed2a8db4f25bb770db377147cb9e5a1f27fdeb043a1466443eb60dc7822f` | landing file 2 (`9d0bbd091a28`, tree `fa9712d07063`) on main `c31cb695c453` | `b337f9f0cd08` (matches) | **TAKE when the lane's full suite is clean** (queued; forty-first round). Build scripts, one test and a doc; no app code, no switch, nothing in the first load. The lane says file 2 will be cut again on a later main; this file then needs its tree confirmed |
| ROW-494, cut again to record the owner's yes in its ledger (screens lane) | `0bb49da8a669b5d317b750280b4d205a404a9ffc934d87b744e19dd7901a1fd1` | main `c31cb695c453` | `99b657502079` (matches); with ROW-494-CI (`8fd79a0cd266`, unchanged) `141cdf60e973` (matches) | **TAKE** stands (forty-first round): every line outside `docs/` is the cut I took. The owner's yes (Q319) is as the lane records it; I did not see it. No full suite on this main by anyone I know of |
| ROW-405, cut again on #948: the screen side (screens lane) | `aeb621c6f0823df9b265569fe65dcf51a1b505c068a44f37828934f03166b34f` | main `c31cb695c453` | `cfb869173406` (matches) | Screen side: **TAKE** stands (forty-first round). The rule is the line I read; one test now also covers a reopening. No full suite on this main by anyone I know of |
| ROW-494-CI, the scratchpad check as a CI step (screens lane) | `8fd79a0cd266625f2456876ada35b615e3cd67ef4b7a5242d5be45cb80e083a5` | main `dc8f618d28a3` with ROW-494 (`39656e05b867`, tree `5b4e8ef708dd` there) | `4f851d113f22` (matches) | **TAKE** (fortieth round). Workflow, CI plan and a test only; nothing under `src` or `functions`. The step has not run on GitHub |
| LC-LANDING-2-CLOCKS, third cut: two commits added for main `c31cb695c453` (Live Challenge lane) | `9d0bbd091a282617818105a7f05ac069f4cc74cea09ce0a8bfb6cda4eb0297c5` | main `c31cb695c453` with file 1 (`ea3980440015`, unchanged, tree `a482d4964fd6` there) | `fa9712d07063` (matches) | **TAKE when the lane's full suite on this tree is clean** (queued). The count on the row below was for the earlier cut on the earlier main (fortieth round) |
| TEKS-AND-TEST-BUTTONS-ON-ROW-509, row 254 for after ROW-509 (polish fixes lane) | `73c3b2d810774d702a39d1d4b362fcd61c6d75349f19622979a4daf87f53b6a6` | main `c31cb695c453` with ROW-509 (`74f4a8f3afd0`) alone. **Not `dc8f618d28a3` as the lane wrote**: there it gives `b8da01cb48b8` | `68297b5590fa` (matches on `c31cb695c453`) | **TAKE when a full suite is clean, and only after ROW-509 is on main** (thirty-ninth round). The lane says it will cut it again once the tool-sample series is on main; that cut needs its tree confirmed. No switch. Bytes not measured: class names in place of inline styles, as in the first file (0) |
| ROW-494, a saved scratchpad drawing is there when it is opened again (screens lane) | `39656e05b867fbadb85a44b7da2b811a1de6cdb13c04f355c3a637611b0f19dc` | main `5e709c6d28ac` | `e4123fafb837` (matches) | **TAKE** (thirty-sixth round). No switch; waits for the owner's yes. First load: 0 bytes of content (as built: student Home +4, teacher Home -9, sign-in -3, as the lane says). Full suite is the lane's own run on this exact tree, as the lane reports it: 22,219 tests, 22,217 pass, 0 fail, 2 skipped; I ran none |
| CLEAR-FILTER-KEEPS-PLACE, row 511 (polish fixes lane) | `cfda074225458b3d1bc26d36fd511eec735abce21bfa5a723f26e6dc160075dd` | main `0d0883f236ff`, alone | `450f29108367` (matches) | **TAKE**. Full suite: the lane's own run on its batches five to seventeen joined (tree `fe1fadceb08c` on `0d0883f236ff`; I did not rebuild that join), as the lane reports it: 22,367 tests, 22,365 pass, 0 fail, 2 skipped; I ran none. No switch; waits for the owner's yes. First load: 0 bytes of content (thirty-seventh round) |
| COMBINE-HEADS-WHOLE, row 490 first half (polish fixes lane) | `0c94dbb61d443fad5bb7311be3bc9f5a6fd9a457922fcbf514342f9d9a2bb43a` | main `0d0883f236ff`, alone | `39412ae42013` (matches) | **TAKE**. Full suite: the lane's own run on its batches five to seventeen joined (tree `fe1fadceb08c` on `0d0883f236ff`; I did not rebuild that join), as the lane reports it: 22,367 tests, 22,365 pass, 0 fail, 2 skipped; I ran none. No switch; waits for the owner's yes. First load: 0 bytes of content (thirty-seventh round) |
| PROJECTOR-TITLE-WHOLE, row 290 (polish fixes lane) | `c891c313889263ef1cf4c9cd6c5de960fb8bbf182120c84c90c688dd57ad304a` | main `0d0883f236ff`, alone | `875d99598cfc` (matches) | **TAKE**. Full suite: the lane's own run on its batches five to seventeen joined (tree `fe1fadceb08c` on `0d0883f236ff`; I did not rebuild that join), as the lane reports it: 22,367 tests, 22,365 pass, 0 fail, 2 skipped; I ran none. No switch; waits for the owner's yes. First load: 0 bytes of content (thirty-seventh round) |
| PROJECTOR-LOBBY-START (polish fixes lane) | second cut `776ba2afe433a12aaf7675f58ffdc98fd145ec5cfbc4a9ad952b51a704ffe081` (first cut `ec72adf3535e`, NOT YET) | main `0d0883f236ff`, alone | `0fe335ab0fa7` (matches; first cut `f5f5e7165eb1`) | **TAKE**. Full suite: the lane's second run, on its batches five to seventeen joined with this patch at its second cut (tree `279287a20171` on main `c31cb695c453`; I did not rebuild that join), as the lane reports it: 22,529 tests, 22,527 pass, 0 fail, 2 skipped; I ran none. The keyboard fault is mended in the second cut (thirty-seventh round). No switch; waits for the owner's yes. First load: 0 bytes of content, measured on the first cut; the second adds three attributes to a file outside the first load |
| ROW-509, the proctor monitor offers only the buttons the server accepts (tool-sample lane) | `74f4a8f3afd033255fd2444dfdbbc64edd5ee889d41ddd5151477686cbdc938b` | main `0d0883f236ff`, alone; also applies alone on `dc8f618d28a3` | `36b3d33590ca`; on `dc8f618d28a3` `af77e8971d17` (the lane sent no tree per patch) | **TAKE** (thirty-fifth round). It clashes with the polish lane's TEKS-AND-TEST-BUTTONS (the same line of the proctor monitor); no join checked. No switch; waits for the owner's yes. First load, gzip bytes of content: 0. Full suite is the lane's own run on all twenty joined, as the lane reports it; I ran none |
| ROW-472, Administration checks name the next step and give plain times (tool-sample lane) | `70b2f505b9450b3e68413fe2e076187b29be0f6a1ce75fa3cc18848d4958a078` | main `0d0883f236ff`, alone; also applies alone on `dc8f618d28a3` | `ec94962fcdc0`; on `dc8f618d28a3` `437a5f5eac77` (the lane sent no tree per patch) | **TAKE** (thirty-fifth round). Needs a Functions deploy. No switch; waits for the owner's yes. First load, gzip bytes of content: 0. Full suite is the lane's own run on all twenty joined, as the lane reports it; I ran none |
| ROW-452, a second class of one name is asked about; half-filled bell times are not saved (tool-sample lane) | second cut `e13775cbed63d812d62c91220d6045e554d84209a144a6ad9445c81be0254340` (first cut `ab180192a8d8`) | main `0d0883f236ff`, alone; also applies alone on `dc8f618d28a3` | `20a62e401a82` (second cut; I did not apply the second cut on `dc8f618d28a3`) (the lane sent no tree per patch) | **TAKE**. The test owed is made: the second cut differs only in its test file (+10), and dropping the B Day line or the special-times line is now red (thirty-fifth round). No switch; waits for the owner's yes. First load, gzip bytes of content: 0. Full suite is the lane's own run on all twenty joined, as the lane reports it; I ran none |
| ROW-450, the roster check makes a class only for a period a student is in (tool-sample lane) | `ec15be95fdf44ba730e0aab5a3185dd3968d6cad4b18a42fea58711ef26aa911` | main `0d0883f236ff`, alone; also applies alone on `dc8f618d28a3` | `2b68a0763c88`; on `dc8f618d28a3` `e3fefb098a11` (the lane sent no tree per patch) | **TAKE** (thirty-fifth round). Needs a Functions deploy; it changes what the roster migration writes (fewer classes), for the owner to know. No switch; waits for the owner's yes. First load, gzip bytes of content: 0. Full suite is the lane's own run on all twenty joined, as the lane reports it; I ran none |
| ROW-N57, Find takes "goals" to Weekly Path (tool-sample lane) | `b446c5487093592ba75bd155373081b5b75549b700445d260670f9ea72ff26ec` | main `0d0883f236ff`, alone; also applies alone on `dc8f618d28a3` | `c32b43a42afc`; on `dc8f618d28a3` `60389938a4e8` (the lane sent no tree per patch) | **TAKE** (thirty-fifth round). No switch; waits for the owner's yes. First load, gzip bytes of content: 0. Full suite is the lane's own run on all twenty joined, as the lane reports it; I ran none |
| ROW-424, Administration says what it is for (tool-sample lane) | `f2936cee87baab807ff090d45f788d017f8c7e3dc4c8f465046b2f96ca42812c` | main `0d0883f236ff`, alone; also applies alone on `dc8f618d28a3` | `83f5c1f06bf0`; on `dc8f618d28a3` `9a5c1a2ba509` (the lane sent no tree per patch) | **TAKE** (thirty-fifth round). No switch; waits for the owner's yes. First load, gzip bytes of content: 0. Full suite is the lane's own run on all twenty joined, as the lane reports it; I ran none |
| ROW-426, Path content coverage in plain words (tool-sample lane) | `bec2be675a7a916e934a2fe521d1895d8b4e6ca21a00893e2d0293e18cfe05db` | main `0d0883f236ff`, alone; also applies alone on `dc8f618d28a3` | `fc61fd0e922c`; on `dc8f618d28a3` `5280f5ce70a5` (the lane sent no tree per patch) | **TAKE** (thirty-fifth round). Needs a Functions deploy. No switch; waits for the owner's yes. First load, gzip bytes of content: -1 student, -1 teacher. Full suite is the lane's own run on all twenty joined, as the lane reports it; I ran none |
| ROW-342, the question editor's AI-repair buttons say what they do (tool-sample lane) | `62f93e66b3473c95125ccdaafb3c536224a86900cca1c5216789d87b626d8dec` | main `0d0883f236ff`, alone; also applies alone on `dc8f618d28a3` | `ac49a5be4386`; on `dc8f618d28a3` `0f1d34e43702` (the lane sent no tree per patch) | **TAKE** (thirty-fifth round). No switch; waits for the owner's yes. First load, gzip bytes of content: 0. Full suite is the lane's own run on all twenty joined, as the lane reports it; I ran none |
| ROW-418, import says when a picture or a story was left out (tool-sample lane) | `2f8ef94d22a8f1c57d2b2acd725b32f4fbdd7d8b998599dc7c5575f2b443b575` | main `0d0883f236ff`, alone; also applies alone on `dc8f618d28a3` | `6869962e33c8`; on `dc8f618d28a3` `e27028b5438b` (the lane sent no tree per patch) | **TAKE** (thirty-fifth round). No switch; waits for the owner's yes. First load, gzip bytes of content: 0. Full suite is the lane's own run on all twenty joined, as the lane reports it; I ran none |
| ROW-485, phone: the review's table fits; a live tile shows the whole lesson name (tool-sample lane) | `57bed07c02ebc831dbf015ae845e89b0e4ef01d133f1918b94f38619d68ee42f` | main `0d0883f236ff`, alone; also applies alone on `dc8f618d28a3` | `bee4337d8928`; on `dc8f618d28a3` `f3a839a1a203` (the lane sent no tree per patch) | **TAKE** (thirty-fifth round). No switch; waits for the owner's yes. First load, gzip bytes of content: **+14 student, +22 teacher**. Full suite is the lane's own run on all twenty joined, as the lane reports it; I ran none |
| ROW-N69, the class grid and TEKS & Mastery say what a blank question does (tool-sample lane) | `e991d7efd929aa98e639e1e28332abc74228cb7ea16275f11fce968b89365c39` | main `0d0883f236ff`, alone; also applies alone on `dc8f618d28a3` | `401012e4ff50`; on `dc8f618d28a3` `35a9a806b991` (the lane sent no tree per patch) | **TAKE** (thirty-fifth round). No switch; waits for the owner's yes. First load, gzip bytes of content: 0. Full suite is the lane's own run on all twenty joined, as the lane reports it; I ran none |
| ROW-454, the equation tool says how to cross out (tool-sample lane) | `73218b8238005e00859b0f2c67bd1fe0cca2bd49bd282f32ce4279e659e67aae` | main `0d0883f236ff`, alone; also applies alone on `dc8f618d28a3` | `3a770b8a549c`; on `dc8f618d28a3` `420c49806c79` (the lane sent no tree per patch) | **TAKE** (thirty-fifth round). No switch; waits for the owner's yes. First load, gzip bytes of content: 0. Full suite is the lane's own run on all twenty joined, as the lane reports it; I ran none |
| ROW-324, a refused change says what to do (tool-sample lane) | `db8f2b2f760aa4aa648c38c4e990227e29a927f289c2dfd0ed627d83db4d422d` | main `0d0883f236ff`, alone; also applies alone on `dc8f618d28a3` | `5b4b380ddbc7`; on `dc8f618d28a3` `f26d5c1900c5` (the lane sent no tree per patch) | **TAKE** (thirty-fifth round). No switch; waits for the owner's yes. First load, gzip bytes of content: **+31 student, +31 teacher**. Full suite is the lane's own run on all twenty joined, as the lane reports it; I ran none |
| ROW-231, a teacher's Spotlight request stays in view (tool-sample lane) | `9fa0fa0ee6da57a5b976dcc46d8c103d6d50df373a657ef3ee332e7d539c6b3d` | main `0d0883f236ff`, alone; also applies alone on `dc8f618d28a3` | `b7f159744a16`; on `dc8f618d28a3` `36adf008a60c` (the lane sent no tree per patch) | **TAKE** (thirty-fifth round). No switch; waits for the owner's yes. First load, gzip bytes of content: **+19 student, +19 teacher**. Full suite is the lane's own run on all twenty joined, as the lane reports it; I ran none |
| ROW-238, a Recovery question has one Submit (tool-sample lane) | `28d3514e54a5d8ce91e6f3bddd61d50737530354edb0dd96afe783375fe4727c` | main `0d0883f236ff`, alone; also applies alone on `dc8f618d28a3` | `950b8bcf4f14`; on `dc8f618d28a3` `23762f981266` (the lane sent no tree per patch) | **TAKE** (thirty-fifth round). No switch; waits for the owner's yes. First load, gzip bytes of content: **+24 sign-in, +61 student, +61 teacher**. Full suite is the lane's own run on all twenty joined, as the lane reports it; I ran none |
| ROW-237, Home says a Recovery once (tool-sample lane) | `7960f405376ffec7d2421bf93150212e8b044adbdbab4fbc0e32f24ecbb9f750` | main `0d0883f236ff`, alone; also applies alone on `dc8f618d28a3` | `84cbe8dc9217`; on `dc8f618d28a3` `44f203318f09` (the lane sent no tree per patch) | **TAKE** (thirty-fifth round). No switch; waits for the owner's yes. First load, gzip bytes of content: **+103 student, +103 teacher**. Full suite is the lane's own run on all twenty joined, as the lane reports it; I ran none |
| ROW-234, My Grades says which grade is on the report card (tool-sample lane) | `fb04019557e248bbd4059b3ac134ff9f4d0802663ff6f4b3d319cfa617fb618e` | main `0d0883f236ff`, alone; also applies alone on `dc8f618d28a3` | `9b098511ce3e`; on `dc8f618d28a3` `d63f1f0c75cd` (the lane sent no tree per patch) | **TAKE** (thirty-fifth round). No switch; waits for the owner's yes. First load, gzip bytes of content: 0. Full suite is the lane's own run on all twenty joined, as the lane reports it; I ran none |
| ROW-322, a closed section's answer box looks closed (tool-sample lane) | `b464622fabb053ad0a7f14e63d629d6af94ecc1aa93b1aa76ec013fc7005f3bc` | main `0d0883f236ff`, alone; also applies alone on `dc8f618d28a3` | `652900a9e00b`; on `dc8f618d28a3` `45bf8d164f5c` (the lane sent no tree per patch) | **TAKE** (thirty-fifth round). No switch; waits for the owner's yes. First load, gzip bytes of content: **+49 sign-in, +92 student, +92 teacher**. Full suite is the lane's own run on all twenty joined, as the lane reports it; I ran none |
| ROW-388, narrow STAAR screen: References and the calculator take turns (tool-sample lane) | `78812785f0b065da73c61096bd3ce462413d59af388122db0c82344041b3d602` | main `0d0883f236ff`, alone; also applies alone on `dc8f618d28a3` | `1021d0e2d374`; on `dc8f618d28a3` `3188b05689fc` (the lane sent no tree per patch) | **TAKE** (thirty-fifth round). No switch; waits for the owner's yes. First load, gzip bytes of content: 0. Full suite is the lane's own run on all twenty joined, as the lane reports it; I ran none |
| ROW-412, "Show progress" is not cut at 200% text on a phone (tool-sample lane) | `703d9dea716a2f22d6d57d9e17eb6aca2d056a59265241d2b010621ec38d7dde` | main `0d0883f236ff`, alone; also applies alone on `dc8f618d28a3` | `def4075940ab`; on `dc8f618d28a3` `8f2abcf3d5da` (the lane sent no tree per patch) | **TAKE** (thirty-fifth round). No switch; waits for the owner's yes. First load, gzip bytes of content: **+3 student, +3 teacher**. Full suite is the lane's own run on all twenty joined, as the lane reports it; I ran none |
| ROW-517, Assign needs a class (screens lane) | second cut `36997b290ebe83de5176a29682c07c8bd008bcb57ebf4f1dd0bb627cfd500a15` (first cut `de315e7f53cc`) | main `0d0883f236ff`, alone | `4dfa70802dde` (matches; first cut `29a3171f5681`) | **TAKE**. Full suite: the lane's own run on the five joined at their latest cuts (tree `d1aab40969c6` on `0d0883f236ff`, a join I rebuilt and confirm), as the lane reports it: 22,293 tests, 22,291 pass, 0 fail, 2 skipped; I ran none. The test owed is made: the second cut differs only in its test file (+6) and my fault is red, 1 of 4. The lane's full suite on the five joined (now tree `d1aab40969c6`) is running, and I ran none. No switch; waits for the owner's yes. First load: 0 bytes of content (thirty-third round) |
| ROW-194, the notice when a class is not linked to Google Classroom (screens lane) | `356d05cca01d654538c2f4cf813f7a04e90ff85042d01bc79c96b78d988a8465` | main `0d0883f236ff`, alone | `a196349a467c` (matches) | **TAKE**. Full suite: the lane's own run on the five joined at their latest cuts (tree `d1aab40969c6` on `0d0883f236ff`, a join I rebuilt and confirm), as the lane reports it: 22,293 tests, 22,291 pass, 0 fail, 2 skipped; I ran none. It clashes with PUBLISHED-COMES-FIRST, as the lane says; I checked no join. The lane's full suite on the five joined (tree `b94739cc9704`) is not run yet, and I ran none. No switch; waits for the owner's yes. First load: 0 bytes of content (thirty-third round) |
| ROW-518, Honors with no program words (screens lane) | second cut `8006a962ae84ae972a2d293a161ad8e8e58e8587a61eda4488ee17878ea8d042` (first cut `5b3783e1c8d2`) | main `0d0883f236ff`, alone | `7b37da10ca4b` (matches; first cut `ec5418b9f325`) | **TAKE**. Full suite: the lane's own run on the five joined at their latest cuts (tree `d1aab40969c6` on `0d0883f236ff`, a join I rebuilt and confirm), as the lane reports it: 22,293 tests, 22,291 pass, 0 fail, 2 skipped; I ran none. The test owed is made: the second cut differs only in one test file (+25) and my fault is red, 1 of 31. The three rewritten tests are not loosened. The lane's full suite on the five joined (now tree `d1aab40969c6`) is running, and I ran none. No switch; waits for the owner's yes. First load: 0 bytes of content (thirty-third round) |
| ROW-519, a Test on hold says so to the teacher (screens lane) | `6231a3bf87ddc21dcdf765e4dc30a702c887b0457901f50f174c0544e8777f40` | main `0d0883f236ff`, alone | `73a8d2303b07` (matches) | **TAKE**. Full suite: the lane's own run on the five joined at their latest cuts (tree `d1aab40969c6` on `0d0883f236ff`, a join I rebuilt and confirm), as the lane reports it: 22,293 tests, 22,291 pass, 0 fail, 2 skipped; I ran none. Held by a browser check only. The lane's full suite on the five joined (tree `b94739cc9704`) is not run yet, and I ran none. No switch; waits for the owner's yes. First load: 0 bytes of content (thirty-third round) |
| ROW-520, a paused test says so (screens lane) | `b9f1d97ea0c33e89941015a9b94d9bbe4e6c79036f4c092cb0e7fcca5f5cb4a2` | main `0d0883f236ff`, alone | `f2c6072de7c5` (matches) | **TAKE**. Full suite: the lane's own run on the five joined at their latest cuts (tree `d1aab40969c6` on `0d0883f236ff`, a join I rebuilt and confirm), as the lane reports it: 22,293 tests, 22,291 pass, 0 fail, 2 skipped; I ran none. The lane's full suite on the five joined (tree `b94739cc9704`) is not run yet, and I ran none. No switch; waits for the owner's yes. First load: 0 bytes of content (thirty-third round) |
| LC-LANDING-1-PACE-RACE, the banner and the clock's name as one file (Live Challenge lane) | `ea39804400153ca91c4cf0e20d31b5ccc8489bf97cf79566ad67125bb2460b0f` | main `dc8f618d28a3` | `27be123cfb7d` (matches, by `git am`) | **TAKE**. Full suite: the lane's own run on the two files together (tree `e5a335de70a7`), as the lane reports it: 22,388 tests, 22,386 pass, 0 fail, 2 skipped; I ran none. The two patches I passed, the same lines (thirty-second round). No switch: two fixes. First load: 0 bytes of content |
| LC-LANDING-2-CLOCKS, the seven LC-19 and LC-23 patches and two closing commits (Live Challenge lane) | `e96ba943439ff30870b31174c4989ef63345ce306c0db65c1399d9db99f076a7` | file 1 on main `dc8f618d28a3` | `e5a335de70a7` (matches, by `git am`) | **TAKE**. Full suite: the lane's own run on the two files together (tree `e5a335de70a7`), as the lane reports it: 22,388 tests, 22,386 pass, 0 fail, 2 skipped; I ran none. It lands after file 1; its ledger is exit 0 only against file 1's head. The closing commit loosens nothing (thirty-second round). Switches off: the build is file 1's, 0 of 784 files differ |
| ROW-232, a section that closed with nothing answered (screens lane) | second cut `b827124008e5956ac2eb0ffcf18601168d0872f3a91a7bcc4debb2eb52341f10` (first cut `fc844bfe9551`) | main `5e709c6d28ac` | `c4c5aab39705` (matches; first cut `c29b25e82a7a`) | **TAKE**. The test owed is made in the second cut (thirty-first round). No switch; the new words need the owner's yes. First load, exact gzip bytes: student Home +150 (702,508 to 702,658; +132 with hash names normalised), teacher Home +143 (+132), sign-in -5 (0); the lane reports the owner accepted these (Q304, which I did not see). Full suite is the lane's own run on the first cut, as the lane reports it: 22,220 tests, 22,218 pass, 0 fail, 2 skipped; not run again on the second, and I ran none |
| CONDUCT-FORM-WORDS (the owner's words, Q292 to Q294 as the lane reports) (polish fixes lane) | `b98c4cab321e67c937d0115d6e16faedb8c9e0effad3fa08b8b316ba88062413` | main `0d0883f236ff`, alone | `51847b54dd23` (matches) | **TAKE**. Full suite: the lane's own run on its batches five to seventeen joined (tree `fe1fadceb08c` on `0d0883f236ff`; I did not rebuild that join), as the lane reports it: 22,367 tests, 22,365 pass, 0 fail, 2 skipped; I ran none. No switch (thirtieth round). First load: 0 bytes of content |
| GRADE-EXPORT-WORDS (the owner's words) (polish fixes lane) | `883e2de72103694181883a8f7e77c85d68a12e00e44369783862780fd9954b26` | main `0d0883f236ff`, alone | `00ae823e230f` (matches) | **TAKE**. Full suite: the lane's own run on its batches five to seventeen joined (tree `fe1fadceb08c` on `0d0883f236ff`; I did not rebuild that join), as the lane reports it: 22,367 tests, 22,365 pass, 0 fail, 2 skipped; I ran none. No switch (thirtieth round). First load: 0 bytes of content |
| NO-STUDENTS-YET (the owner's words) (polish fixes lane) | `0fd9fd9698aa2a386fba6740ede2968b521df680a9fc572b4610412e47885f05` | main `0d0883f236ff`, alone | `77823d1c57db` (matches) | **TAKE**. Full suite: the lane's own run on its batches five to seventeen joined (tree `fe1fadceb08c` on `0d0883f236ff`; I did not rebuild that join), as the lane reports it: 22,367 tests, 22,365 pass, 0 fail, 2 skipped; I ran none. No switch (thirtieth round). First load: 0 bytes of content |
| TEKS-AND-TEST-BUTTONS, row 254 (polish fixes lane) | `3098827b523808594349460b38450682996d58285ac7252792a0822c0cd021b4` | main `0d0883f236ff`, alone | `03a11166aa8e` (matches) | **TAKE**. Full suite: the lane's own run on its batches five to seventeen joined (tree `fe1fadceb08c` on `0d0883f236ff`; I did not rebuild that join), as the lane reports it: 22,367 tests, 22,365 pass, 0 fail, 2 skipped; I ran none. No switch (thirtieth round). Waits for the owner's yes. First load: 0 bytes of content |
| TOOL-BENCH-TITLE, row 252 (polish fixes lane) | second cut `4ffcd9b5a6546922275743ce95d3fffdf036d3a03426a02b0e04d6909265c4b4` (first cut `b2c4c605e33b`) | main `0d0883f236ff`, alone | `dd635de063af` (matches; first cut `45b78c0749a8`) | **TAKE**. Full suite: the lane's own run on its batches five to seventeen joined (tree `fe1fadceb08c` on `0d0883f236ff`; I did not rebuild that join), as the lane reports it: 22,367 tests, 22,365 pass, 0 fail, 2 skipped; I ran none. The stray file is out: the second cut differs from the first only by those 67 lines removed (thirtieth round). No switch; waits for the owner's yes. First load: 0 bytes of content |
| TIMERS-NAME-THEIR-LESSONS, row 127 (polish fixes lane) | `b8e733522b3b08fa635abe17eaf0ef9e660cd46e23e9b6aabdb852ce507b9eb0` | main `0d0883f236ff`, alone | `bcb2bf3d3aad` (matches) | **TAKE**. Full suite: the lane's own run on its batches five to seventeen joined (tree `fe1fadceb08c` on `0d0883f236ff`; I did not rebuild that join), as the lane reports it: 22,367 tests, 22,365 pass, 0 fail, 2 skipped; I ran none. No switch (thirtieth round). Waits for the owner's yes, and by number: a teacher's first load +34 gzip bytes of content (802,515 to 802,549 with hash names normalised; +17 as built); a student's 0 |
| LOWEST-DOLS-BELOW-FULL, row 248 (polish fixes lane) | second cut `113be64e8c8f1f7f7962dc4ca127f99f9521124f6ee9055f7aa321f947dde175` (first cut `dd2bc9ba85df`) | main `0d0883f236ff`, alone | `7f2c7d5d391f` (matches; first cut `6a27365b2a64`) | **TAKE**. Full suite: the lane's own run on its batches five to seventeen joined (tree `fe1fadceb08c` on `0d0883f236ff`; I did not rebuild that join), as the lane reports it: 22,367 tests, 22,365 pass, 0 fail, 2 skipped; I ran none. The test owed is made in the second cut, which differs from the first only in `caseReviewModel.test.mjs` (+10); my fault and the base's file are now red, 1 fail each of 15 (thirtieth round). No switch; two changed sentences wait for the owner. First load: 0 bytes of content |
| COUNTDOWN-IN-ITS-BOX, row 83 (polish fixes lane) | `1d22e46b4aa8334bb2aa498da3f743f5112c1151e17fad43a54262851d440ca6` | main `0d0883f236ff`, alone | `c763c4b678ff` (matches) | **TAKE**. Full suite: the lane's own run on its batches five to seventeen joined (tree `fe1fadceb08c` on `0d0883f236ff`; I did not rebuild that join), as the lane reports it: 22,367 tests, 22,365 pass, 0 fail, 2 skipped; I ran none. No switch (thirtieth round). Waits for the owner's yes. First load: 0 bytes of content |
| OFFLINE-WORDS-CLEAR-OF-BUTTONS, row 244 (polish fixes lane) | `0f6db06ce58dc928f7f1ee749ed1e5eb99a456f107d0909f8e2ef8cdecdad425` | main `0d0883f236ff`, alone | `a52230a90e76` (matches) | **TAKE**. Full suite: the lane's own run on its batches five to seventeen joined (tree `fe1fadceb08c` on `0d0883f236ff`; I did not rebuild that join), as the lane reports it: 22,367 tests, 22,365 pass, 0 fail, 2 skipped; I ran none. No switch (thirtieth round). Waits for the owner's yes. First load: 0 bytes of content |
| LC-PACE-RACE-CLOCK-NAME, what a screen reader hears for the Pace Race clock (Live Challenge lane) | `5423084d34e6d45b277f1b865e3ca8cb78db8a2eecfe8dbb95cbc3b49737a987` | the banner's second cut (`2e55898a5472`), on main `c9734b4b6bbe` with pull request 936 | `f0426c2524c9` (matches) | **TAKE**; it lands after the banner, after 936. No switch: one spoken label, new words "seconds elapsed" for the owner. Full suite is the lane's own run as the lane reports it: 22,227 tests, 22,225 pass, 0 fail, 2 skipped; I ran none. Not heard in a browser or a screen reader (twenty-ninth round) |
| ROW-480, the College and Career search box (screens lane; it replaces ROW-500) | second cut `920cfd332ab627f54a6cff62fc9c7191bc8cc5e0a21368abd4e09825cef9b979` (first cut `b7160608199b`) | main `5e709c6d28ac` | `5541d4cca9f7` (matches; first cut `35f82e16b0b1`) | **TAKE**: the test line owed is made in the second cut, which differs from the first only in that test file (+4); my fault is now red (twenty-eighth round). The lane's full suite ran on the first cut, not again on the second. No switch; the new example words need the owner's yes. First load: 0 bytes of content (as built student Home +3, sign-in -2). Full suite is the lane's own run as the lane reports it: 22,219 tests, 0 fail, 2 skipped; I ran none |
| A11Y-LESSON-NOTES-PDF-ONE-GREY-ON-947, the colour audit on pull request 947 (accessibility fixes lane) | `ed1fbbc83602611aaeb3c0b6b4cc16866f011d3a827c608a5f2694f7040a65a5` | pull request 947's head `cb0974ad8bc8` | `07247e0185dd` (matches) | **TAKE**. The colour audit is red on the head and green with the fix; the baseline is not touched. No full suite run on this tree by the lane or by me (twenty-seventh round) |
| STUDENT-ACCESS-READS-LEFT, row 157 (polish fixes lane, batch fourteen) | `8b946fdb03786b5726aabd1b7b0b372a36a3d62a17edef1e177472befac9b13c` | main `480698680928`, alone | `966241fd7545` (matches) | **TAKE**. Full suite: the lane's own run on its batches five to seventeen joined (tree `fe1fadceb08c` on `0d0883f236ff`; I did not rebuild that join), as the lane reports it: 22,367 tests, 22,365 pass, 0 fail, 2 skipped; I ran none. No switch, so it waits for the owner's yes. First load: 0 bytes of content (twenty-sixth round) |
| REFERENCE-CLOSE-FITS, row 482 (polish fixes lane, batch fourteen) | `f0fcf407095cda628c0af3a0dd97de9a0af4cb4d022912c4cb4d58e9abfad218` | main `480698680928`, alone | `3c1b267bcbc8` (matches) | **TAKE**. Full suite: the lane's own run on its batches five to seventeen joined (tree `fe1fadceb08c` on `0d0883f236ff`; I did not rebuild that join), as the lane reports it: 22,367 tests, 22,365 pass, 0 fail, 2 skipped; I ran none. No switch, so it waits for the owner's yes. First load: 0 bytes of content (twenty-sixth round) |
| ONE-UNIQUE-STUDENT, row 442 (polish fixes lane, batch fourteen) | `01c4016ec2dff37007392dedd8929f83ea7514698021057d92733ad8700b6b8f` | main `480698680928`, alone | `546e84ee8cce` (matches) | **TAKE**. Full suite: the lane's own run on its batches five to seventeen joined (tree `fe1fadceb08c` on `0d0883f236ff`; I did not rebuild that join), as the lane reports it: 22,367 tests, 22,365 pass, 0 fail, 2 skipped; I ran none. No switch, so it waits for the owner's yes. First load: 0 bytes of content (twenty-sixth round) |
| INSPECTOR-SAYS-WHO-GRADED, row 462 (polish fixes lane, batch fourteen) | `17054a2bdcc610b0208831a3f90fe5255eb6d729db2c9c1e5c77ef2f1f5cd33a` | main `480698680928`, alone | `c07b07ccb3df` (matches) | **TAKE**. Full suite: the lane's own run on its batches five to seventeen joined (tree `fe1fadceb08c` on `0d0883f236ff`; I did not rebuild that join), as the lane reports it: 22,367 tests, 22,365 pass, 0 fail, 2 skipped; I ran none. No switch, so it waits for the owner's yes. First load: 0 bytes of content (twenty-sixth round) |
| Plane Space 7, the lesson: the screen side (Plane Space lane) | `47aaae9acdefa4a4b1a4dd092eba62332d1e3b3a21098bb79c4323264fcd6cde` | Plane Space 6 (`c57f11428ea8`), then the content lane's SYSTEMS-3X3-LESSON (`968f4b89dca5`, applied here, not audited by me) | `952a52b0dfd0` (matches) | Screen side: **TAKE**, switch off. Switch off: 0 bytes, the build is main's. Full suite on this exact tree is the lane's own run as the lane reports it: 22,151 tests, 22,149 pass, 0 fail, 2 skipped; I ran none. It stands on a content patch that is still with its own auditors: if that is cut again, so is this (twenty-fifth round) |
| SUBMIT-STAYS-READY, polish walk row 499: the screen side (polish fixes lane) | second cut `95d7958ae83c5093534507eeb93088d6696f090fea9c182c26dab0440447fbc5` (first cut `b04d7e50c85a`) | `5e709c6d28ac` | `671dfbf906f6` (matches; first cut `f7d08c201d6d`) | Screen side: **TAKE when a full suite on this tree is clean**; the lane has not run one yet and nor have I. No switch: it changes today's view for every student, so it waits for the owner's yes. First load: 0 bytes of content (as built: student Home +12, teacher Home +7, sign-in -7, all from hash names). The engine side is audit ten's (twenty-fourth round) **Withdrawn by the lane, 23 December (row 499), as the lane reports.** |
| ROW-405, an exit ticket with its timing off stays open: the screen side (screens lane) | `c26a28e85a7391bc7a9d966d788bb83dee31fdfcd59bc6db77a8101795fe4b0f` | main `c9734b4b6bbe` | `7c23ac12197a` (matches) | Screen side: **TAKE**. No switch: it changes what every school gets once the functions are deployed, so it waits for the owner's yes. First load, exact gzip bytes: student Home +16 (702,519 to 702,535; +11 with hash names normalised), teacher Home +19, sign-in -2. Full suite is the lane's own run as the lane reports it: 22,221 tests, 22,219 pass, 0 fail, 2 skipped; I ran none. The server side is audit four's (twenty-third round) |
| Plane Space 5, the teacher's side: the screen half (Plane Space lane) | `6d081171ab6221ca1c985ca284138c37f6a2ea19432492dc2d3a9fa84051c302` (it replaces `6b5bef1e2bc8`, not read) | Plane Space 4 (`b67f8c7e1896`) | `e43b3cb7b34e` (matches) | Screen half: **TAKE**, switch off, when it lands with patch 6: the one test owed (twenty-second round) is made in patch 6 and checked there. Full suite on this exact tree, the lane's own run as the lane reports it: 22,137 tests, 22,135 pass, 0 fail, 2 skipped; I ran none. Switch off: 0 bytes, the build is main's. The note's words are new for the owner. The other half is audit ten's |
| SV-4-5, the test owed on SV-4-4: an open assignment is never mounted again (screens lane) | `23a800ab2fca3dca0b32dac41e3e588053edd205197723be11c315d4edd548c2` | the landing set's end, `86cdc22228d8` | `b65914de8d58` (matches) | **TAKE**. One test file, no product line. No full suite run with it by anyone |
| LC-SHARED-DEVICE-CI-FIX, the keyboard driver reads the new storage name (Live Challenge lane) | `a159f87339745aa3df7c702b651ca7cc54d18a3cca3425e5a5aaa3b115278b4a` | pull request 936's head `a2a7c7f78f94` | `4873b50e687f` (matches) | **TAKE**. One test file, no app line. No full suite run on it by anyone |
| SV-4-4, the new view's first load (screens lane; the places lane's group 9) | landing file `2ea8fc462359f9c877af39d89ef2613f65a667df9b16383aa2c92202fc202d8f`; as its lane wrote it `1bff40b81537` (same lines outside the ledger records) | main `c9734b4b6bbe` with groups 1 to 8 (`661dd5dc0d09`) | `86cdc22228d8` (matches) | **TAKE**, switch off. The one test owed is made, in SV-4-5 (row above). Full suite on this exact tree, the places lane's own run as the lane reports it: 22,386 tests, 22,384 pass, 0 fail, 2 skipped, and its browser driver 480 of 480; I ran no full suite on it. Switch off the build is main's. **For the owner, exact gzip bytes with the switch ON against today's:** student first load +696 (702,519 to 703,215; it was +30,768 before this patch), sign-in +322, teacher 28,914 fewer |
| LC-19 step 3 follow-up: No clock, the class-memory test, the calm bar (Live Challenge lane) | `6b06592a1a4e551799d65c813fbb736e06363a5b427de3ed3d561e5689f20a16` | the step 2 follow-up (`a2fb415cde72`) on main `3c11bfcef` | `21346b641f71` (matches) | **TAKE**, switch off, when it lands with LC-19-STEP-3-LINE-TEST (`23d6c790a11e`, tree `99990997e0bf`), which makes the test owed and is checked (see "The test owed, made" under the nineteenth round). As first written: one test owed (nineteenth round), which may follow. It closes both changes I asked of step 3. Full suite on this exact tree, the lane's own run as the lane reports it: 22,164 tests, 22,162 pass, 0 fail, 2 skipped; mine is queued on this tree, which holds all six Live Challenge patches. Three new sentences the owner has not seen. My own full suite on the top of the Live Challenge stack (tree `21346b641f71`, which holds steps 1 to 3, LC-23 and both follow-ups), `npm run -s test:platform`, ended 23 December: 22,164 tests, 22,161 pass, 1 fail, 2 skipped; the one failure is `testsAffected`, which fails in this shallow clone on plain main too |
| LC-PACE-RACE-BANNER, the red bar in a Pace Race (Live Challenge lane) | `b3c771e83b685b7f5d47ab85179dd4d147c8a1c2ee2eb192032dd58b5c29c86f` | main `2e9ff54b9927` | `ef8bf3c00af5` (matches) | **TAKE**, and the same for the second cut, `41f5ae800a2d67a2df8ee5c06c7fb067be4335e79613164ccaa5d09f83443bb7`, tree `2e55898a5472` on main `c9734b4b6bbe` with pull request 936 merged (`8656b217544f`): it must land after 936. The lane's full suite on that cut, as the lane reports it: 22,224 tests, 22,222 pass, 0 fail, 2 skipped; none of mine. No switch: a fix students will see. **The fault is reproduced on main here**, in a test and in a browser. Full suite on this exact tree, the lane's own run as the lane reports it: 22,167 tests, 22,165 pass, 0 fail, 2 skipped; I ran none. First load: no code added (identical with hash names set aside); as built, gzip bytes sign-in +4, student +53, teacher +63, all from changed file names |
| 05-A question frame and Tools sheet | `6148989e975355ee32b4b2a3d8198d36cc83b85e4a095d60bb5bf1a2cbcbd3d2` | main `53cb8403c` | `e055086f6b57` (matches the lane's) | **TAKE WITH CHANGES** (four, below) |
| 05-C the Up place | `45c92eba8a83de5d94986d9e6c15e0f0f4e6f9554b89da68835939330932e213` | 05-A | `d57eb847afab` (matches) | **TAKE WITH CHANGES** (one test), with 05-A |
| 05-A, cut again (second round, below) | `bca72b7b2e98f84f587e8866511f53689d2c87211892334aa149f57dfdaaad0f` | main `32a5b9bb4` | `42f9589e562c` (matches) | **TAKE**, with 05-C; what was owed is done |
| 05-C, cut again | `7ad6706bbf647e8f0515d74932f88419f05f9a6c2d0f14846600ad6da2518d8f` | that 05-A | `5ebb5aebdc51` (matches) | **TAKE**, with 05-A; the test owed is there and goes red |
| 05-A-on-SV-4, 05-C-on-SV-4, SV-1c-on-05-C | `44420841e744`, `45e53d65a418`, `0213e3480fe8` | the landing base `1494b09497d0` | `f4ac63df48fd`, `f33b635b4839`, `67efa528a2f0` (all match) | Rebuilt as the base for E and F; same lines as the cuts above |
| 05-D | `66bbe350fa56` | SV-1c | `5860ba17b64d` (matches) | Audit seven's; rebuilt here only as a base |
| 05-E short window | `880a2bc7560317782072cd4434805c0807b59ac059bccd5e62af2fa2700a8b55` | 05-D | `a7670bf209a7` (matches) | **TAKE**, with 05-D; two small tests owed |
| 05-F follow-ups | `13363c8f0505877c448cec5cfa870f5767e22693bf0b262a479fbd33397abfb9` | 05-E | `11412b4f3f46` (matches) | **TAKE**; one test owed, one limit to know |
| 05-G larger text once | `8cf91b5470fc3d78d7c0afd78393da2dbadab815e98ca3c287d264b49720d186` | 05-F and A11Y-M | no cut tree holds both | **NOT YET**: right and needed, but A11Y-M does not apply on this stack as cut (third round, below) |
| SV-6-1 places | `985cffa650cc9532724c93e11bbf0e02523cda9f2918a77c5533bd95a5d3626d` | combined copy, row 22 (`6a4dc8242e88`) | `f1c008b32d4a` (matches) | **TAKE WITH CHANGES** (three, below), only together with SV-6-2 |
| SV-6-2 mount | `231e4621809747ece606dd48b685fe2186b88553957d6146927d69ba028474d1` | SV-6-1 | `1f27785897d8` (matches) | **TAKE WITH CHANGES**, the same three |
| SV-6-3 first-load check | `3cc25c2114f156486e7ac6fc1ab3efd6840de93fd8c19aa6f5ff2335f341373d` | the lane's SV-4-3 copy (`4a7f6e4a752c`) | `14c8008c84b4` (matches) | **TAKE** |
| SV-4-3 (the places lane's copy, `f763f53149f7`) | | SV-6-2 | `4a7f6e4a752c` (matches) | No verdict: read (third round), but the screens lane's own final cut `598bb429` replaces it |
| SV-4-3 Home on demand, the screens lane's final cut, with the two tests asked | `ccafdc25c2e360d3da405814bb7124aae40480efbaaca7a54596dd519015a7b6` (before the tests: `8410e667a422`) | `d0618dda9b8e` (main `3c11bfcef`, rows 1 to 24 of the places copy, the new join-hide `96080992`) | `037595f7d00d` (matches; before the tests `1e4b6a3f937b`) | **TAKE**; both changes are made. It is row 28 of the places set, whose full suite here passed (see that row); the screens lane's own suite on `037595f7d00d`: 22,255 pass, 0 fail. I ran no separate suite on that older base |
| SV-2g full screen refused (frame lane; the owner's yes to Q239) | `46c7829e636c14fcc33a84ea9b3884bcaf81c8f21aebe43d6d11bcdf55a5b9f4` | `372df11de5ba` (the frame lane's whole landing list through T-3, without 05-H, on main `3c11bfcef`) | `7b0bf3998979` (matches) | **TAKE**; nothing owed. My own full suite on this exact tree, `npm run -s test:platform`, ended 23 December: 22,234 tests, 22,231 pass, 1 fail, 2 skipped; the one failure is `testsAffected`, which fails in this shallow clone on plain main too and is not the patch's |
| SV-M make room (places lane) | `516ae8eff65e` | main `5f52032a5` | `3b2d46875e46` (matches) | **TAKE**, final |
| Plane Space 2, Build it (screen half) | `48956ac12a216f3c5b964f997b8c95c104c1ead996e611ec5cb71bf2e99e69ee` | Plane Space 1 (`e8efa1fd451f`), main `32a5b9bb4` | `11d8a5fbacbd` (matches) | **TAKE WITH CHANGES**, switch off: lands as it is; three changes and one ruling before the switch may go on (eighth round). Full suite queued here. **Named, as the integrator's ruling asks: this patch adds three lines to shared test support, and my take covers them.** (1) `tests/platform/forcedColorsStylesheet.test.mjs`: one CANVASES entry for `planeSpaceScene.js`, saying its colours are read from the theme at each paint; the lane's browser check in forced colours passes here, so the entry is true. (2) `tests/platform/helpers/toolDraftRender.mjs`: one SWITCH_DEFINES entry for `__PLANE_SPACE__`. (3) `tests/platform/fixtures/toolDraftScenes.mjs`: one switched scene for Build it (patch 3 adds the one for Turn). Each adds an entry; none removes or weakens a check for anything else. Read again in the cut of 23 December (`f6e876cf80ad`), which I have not otherwise audited |
| Plane Space 3, Turn the planes: the screen half (Plane Space lane) | `2b40f53132135d3d0b4e3373d3ba072a8808883b58928ea277f8f5e94eb18048` | Plane Space 2 on main `32a5b9bb4` | `28279800e92f` (matches) | **TAKE WITH CHANGES**, switch off (three, twelfth round). Switch off: 0 bytes, the build is main's. No full suite of mine; the lane's: 22,115 pass, 0 fail |
| Plane Space 4, Fit, final cut: focus, withheld words, sound, fit (Plane Space lane) | `f2e2618de3be84afdf05375f06a0306e9014172452071f2cc51abb354b9a90f8` (earlier cuts `e6d92a531952`, `1a335c55f882`) | Plane Space 3 | `b67f8c7e1896` (matches) | **TAKE**. Full suite on this exact tree, the lane's own run as the lane reports it: 22,117 tests, 22,115 pass, 0 fail, 2 skipped; by the integrator's rule CI is the second run. Mine on this tree, `npm run -s test:platform`, ended 23 December: 22,117 tests, 22,114 pass, 1 fail, 2 skipped; the one failure is `testsAffected` (past pull requests), which fails in this shallow clone on plain main too and is not the patch's; both changes are made (fifteenth round). Switch off. Patches 2, 3 and 4 land together: 4 mends the focus losses of 2 and 3. Switch off: 0 bytes, the build is main's |
| TEST-WARNING-AFTER-ADDED-TIME (built-in AI lane) | `cecb1888ade371176dc15bcd1606d3d80490d22870c379d00fa0e5ffa7f8281b` | main `5f52032a5` | `977751518f45` (matches) | **TAKE**. Full suite: the lane's own run on this exact tree, as the lane reports it: 22,125 tests, 22,123 pass, 0 fail, 2 skipped; the integrator counts CI on its pull request as the second run. My own run on this tree (`977751518f45`), `npm run test:platform`: 22,125 tests, 22,122 pass, 1 fail, 2 skipped; the one failure is `testsAffected`, which fails the same way on plain main in my shallow clone. No switch: a fix. +3 gzip bytes on a student's first load |
| QUESTION-OPENS-IN-PLACE, second cut (polish fixes lane) | `72cb22cef75ca938dce36aa29e21dcdff8d030626c2d96dfb78a6ab20f8922f2` (first cut `b9f67071af79`) | main `5f52032a5` | `39760e9cbefc` (matches) | **TAKE**, final. Full suite here on this tree (`npm run -s test:platform`): 22,126 tests, 22,123 pass, 1 fail, 2 skipped; the one is `testsAffected`, which fails in this shallow clone on plain main too. The check owed is made (thirteenth round). No switch: a student sees a question open in place on a slow computer. +67 gzip bytes on a student's first load, for the owner |
| LC-SHARED-DEVICE, second cut (Live Challenge lane) | `139ed7d82d56f8ddda6cb46b9a1b596f188108830b2b831074893b68615dbd7c` (first read `324706421b5d`) | main `06dfdc163` | `ac97d83bd372` (matches the lane's; only the browser driver differs from `ae2f4d02481d`) | **TAKE**. Full suite on this exact tree, the lane's own run as the lane reports it: 22,157 tests, 22,155 pass, 0 fail, 2 skipped; CI is the second run by the integrator's rule. My own run on this tree (`npm run -s test:platform`): 22,157 tests, 22,153 pass, 2 fail, 2 skipped. The two: `testsAffected` (the shallow clone's, as on plain main) and `deploymentVouches`, which found the emulator log my own driver runs had left in that worktree; with the log removed that file passes 13 of 13. Neither is the patch's. No switch: a fix. **The fault is reproduced on main here** (fourteenth round). First load, gzip bytes: sign-in +147, student +121, teacher +85, for the owner |
| FL-1, bytes off today's student Home (screens lane), the cut to land | `bdbbf151f5e1e4d3ad1517fa8e496ee1508bbb5791db4936bc28e37ab50d9659` (gated cut `5f453c2b27b5` on main `44403d0d1`, tree `b1b65a6a534b`, matches) | main `e9327740c` | `a22517f78a15` (matches) | **TAKE**, final. Full suite on this exact tree, audit four's run (not mine), `npm run -s test:platform`: 22,161 tests, 22,159 pass, 0 fail, 2 skipped. No switch. First load, gzip bytes: **student 6,961 fewer**, teacher 6,908 fewer, sign-in 44 fewer (seventeenth round) |
| question-clock-counts-in-full, second cut (CI repair lane) | `a8a33341327b7e3be62d9b3f0af49587aec111c442fb2e8eab217f36ca9c83d9` (first cut `82ea56b114c2`) | main `5f52032a5` | `efa1b4a0981b` (matches) | **NOT YET** (one: nobody has shown the fault on a production build, and the lane has withdrawn its browser result; tenth round). The code itself I found no fault in. It would add 167 gzip bytes to a student's first load and change what a stored field means |
| LC-19 step 3, the pace (Live Challenge lane) | `e9d4e33dfaa45a735522d6e9784e58f5d18b0690451e0a377f9f042f5ef70492` | step 2 on main `3c11bfcef` | `23a385d473e9` (matches) | **TAKE WITH CHANGES**, switch off (two, eleventh round). Switch off: 0 bytes, the build is main's **Both changes are closed by the step 3 follow-up (nineteenth round).** |
| LC-23, the game's length (Live Challenge lane) | `a1e5141418914e7ad383f88fb30d28997416d332b0205485ba3ca1a108fbd73d` | step 3 | `0ce3159028a3` (matches) | **TAKE**. My own full suite on the top of the Live Challenge stack (tree `21346b641f71`, which holds steps 1 to 3, LC-23 and both follow-ups), `npm run -s test:platform`, ended 23 December: 22,164 tests, 22,161 pass, 1 fail, 2 skipped; the one failure is `testsAffected`, which fails in this shallow clone on plain main too. Switch off: 0 bytes The lane's own full run on the top of the stack (`21346b641f71`, which holds this patch) is clean: 22,162 of 22,164 pass, 0 fail. |
| LC-19 step 2 follow-up, the live race order (Live Challenge lane) | `b914c3bf6f3d01e335c1d93b9f358b78efef36cc3a06a16dd4196dafe5357904` | LC-23 | `a2fb415cde72` (matches) | **TAKE**; it closes my first change on step 2. My own full suite on the top of the stack (tree `21346b641f71`, which holds this patch) ended 23 December: 22,164 tests, 22,161 pass, 1 fail, 2 skipped; the one failure is `testsAffected`, which fails in this shallow clone on plain main too. Switch off: 0 bytes The lane's own full run on the top of the stack (`21346b641f71`, which holds this patch) is clean: 22,162 of 22,164 pass, 0 fail. |
| SV-6-1 places, SV-6-2 mount, SV-6-3 first-load check, SV-6-4 and SV-6-5 Live Challenge: the final cuts | `defc8865f570`, `85b03843a54b`, `43f63a1d5932`, `92277c8d04e1`, `f7cf36d7711c` | main `5f52032a5`, SV-M, then the lane's 31 rows with SV-4-3 `ccafdc25` | last tree `eb88ec60c848` (matches) | **TAKE**; the check owed is made. Full suite here on `c737dd82c185` (the same tree less 15 lines of one browser driver): 22,283 tests, 22,280 pass, 1 fail (`testsAffected`, the shallow clone's), 2 skipped. These replace my verdicts on the earlier cuts above |
| SV-6-4 Live Challenge, the place | `d757c382f3e2118c79340a68c0838029b9b7cfba219b774ee162b08cc77d2d86` | the lane's copy on main `3c11bfcef`, row 26 (`2a07f29db0a8`) | `9fa6eb78a737` (matches) | **TAKE**, with SV-6-5 |
| SV-6-5 Live Challenge, the mount | `da1a1a37e0e708f20b831f0a37a6e8b11425a13c203da6886b2efc6c549d7efa` | SV-6-4 | `c884d542765d` (matches) | **TAKE**, with SV-6-4; the lane will cut one ledger record again, so the checksum will change |
| Grab the Graph 01 handles, 02 CI, 03 follow-ups, 04 the test asked for | `b5f1e00a8a3e`, `35f2d278e973`, `2350efb2d4fc`, `c47b180284d1` | main `32a5b9bb4` | `87393e2d3273`, `67c0fa12d035`, `be671976e976`, `f928e799aaca` (all match) | Screen half of 01, 03 and 04: **TAKE**; the change asked is made |
| final-repair-count, second cut (CI repair lane) | `54b8d9e0e03d0d0481d5b532f567410fcd4053bad11dd6697c9005007b5f7c9c` | main `3c11bfcef` | `13287d9736d1` (matches) | **TAKE**; +5 gzip bytes on sign-in, for the owner's yes by number |
| LC-19 step 1, the careful clock, second cut | `ac7c837594e655a1de7a6f46ade40ba1cc79a3b14971ff874ef9b777068e2372` | main `3c11bfcef` | `f1a40d190159` (matches) | **TAKE**, switch off; both changes owed are made. My own full suite on the top of the Live Challenge stack (tree `21346b641f71`, which holds steps 1 to 3, LC-23 and both follow-ups), `npm run -s test:platform`, ended 23 December: 22,164 tests, 22,161 pass, 1 fail, 2 skipped; the one failure is `testsAffected`, which fails in this shallow clone on plain main too |
| LC-19 step 2, guessing does not pay | `81bd858a15a2638d2be9fe8ac959778531a1e35cb6494ebba4ea7cd7ab799f02` | step 1 | `7294df6ea23b` (matches) | **TAKE WITH CHANGES**, switch off: two changes before the switch may go on (fourth round). My own full suite on the top of the Live Challenge stack (tree `21346b641f71`, which holds steps 1 to 3, LC-23 and both follow-ups), `npm run -s test:platform`, ended 23 December: 22,164 tests, 22,161 pass, 1 fail, 2 skipped; the one failure is `testsAffected`, which fails in this shallow clone on plain main too |
| Plane Space 1, the switch | `ac8ac5406d41` | main `32a5b9bb4` | `e8efa1fd451f` (matches) | Screen half: **TAKE**, switch off. One-try routes: see third round (they bear on patch 5, not this one) |
| LC-19 step 1, the careful clock | `5df6767481e006675767b5c7c8d8f5bb617773a0c9c92b05f866f2459877e753` | main `32a5b9bb4` | `253bf8adaeb2` (matches) | **TAKE WITH CHANGES** (two, below), switch off |

**First load: 0 bytes added by any patch here with its switch off.** Each builds to the same files as the tree under it.
With the new student view's switch ON (nobody has it on), the counts are in "Second round" below: the owner's yes by number
is needed before that switch is turned on, not before these land.

## 05-A

**What I ran**

- Applied on main `53cb8403c`: tree `e055086f6b57`. On main `4d3a1e29f`: tree `a93b7a3efbd1`.
- **On main `32a5b9bb4` (now) it does not apply.** See change 1.
- Switch off, built twice with the build stamp held fixed (`VITE_MATHMASTER_GIT_SHA`, `VITE_MATHMASTER_BUILT_AT`): 783 files, `diff -r` against main `53cb8403c` empty. Without the fixed stamp every file differs; that is the stamp, not the patch.
- `node scripts/switch-ledger.mjs --base 53cb8403c --head HEAD`: exit 0, every hunk boxed. Lint: exit 0. First-load check: within baseline.
- Its own tests (`studentQuestionFrame`, `forcedColorsStylesheet`): 42 of 42.
- **Full platform suite**, `npm run test:platform`, on 05-A over main `4d3a1e29f` (tree `a93b7a3efbd1`): 22,107 tests, 22,104 pass, 1 fail, 2 skipped. The one failure is `testsAffected.test.mjs` ("a real sample was checked (0)"). It fails the same way on plain main `4d3a1e29f` here: this container's clone is shallow and holds no past pull requests. It is not the patch's.
- The lane's keyboard check (`tests/browser/newStudentViewQuestion.mjs`, development build, switch forced on): 192 of 193 on 05-A alone. The one miss is the check that needs 05-C, as the lane says. With 05-C: 193 of 193.
- By hand, Chromium, keyboard only, no touch, 1366x768 and 390x844: the Tab order; full screen on and off by its button; the graphing calculator docked (it does not cover the work; focus goes in, Escape closes it and focus returns to its button); the phone's Tools sheet (focus stays inside, Escape returns it to Tools, a tool pressed closes the sheet and focus comes back to Tools after); leaving a question in full screen (full screen ends, nothing of the layout is left on the page); no sideways scroll.

**Read, hunk by hunk.** The frame mounts in one place, an ordinary question of an assignment, never in a preview, a STAAR section, or for a student not opted in. It holds no answer, check, hint or grade. The grade lines it shows use the header's own conditions (a held grade and a grade hidden in Classroom are not shown). The navigator's fold it presses is not saved anywhere. Nothing is written to stored data.

**Changes owed**

1. **Cut it again on main.** Main is `32a5b9bb4`. #900 added `docs/plans/switch-ledger/src/components/assessment/GraphingCalculatorPanel.jsx.json`, which 05-A also creates, so `git apply` refuses. Every other hunk applies. #900 also moved lines in `GraphingCalculatorPanel.jsx`, so the record's places need checking.
2. **"Hide task" goes under Submit when a calculator is docked.** 1366x768, columns: open `classwork/1`, Tab to Graphing calculator, Enter. "Hide task" is then at 1265 to 1340 across, 233 to 277 down, behind the tools column; Submit covers it. A keyboard student's focus on it cannot be seen, and a pointer cannot press it.
3. **At 200% zoom on a 1366x768 screen (683x384) the strip does not fit.** "Show progress" is cut by the window edge and "Full screen" is wholly off the window, with no scroll to reach them. Today's view fits at that size. The lane's 05-E is written for this; 05-E must be in before the switch is turned on, and the lane's page should list this as a known gap until then, as it does the two for 05-D.
4. **Tab reaches the tools before the work** (Scratchpad, the calculator, References, Hint, More, then the answer box). The lane says today's order is the work first and that 05-F restores it; I did not compare with today's view. The same condition as 3.

**Planted faults: 17.** 14 turned the node tests red. Of the other three:

| Fault | Node tests | Keyboard check |
| --- | --- | --- |
| The workspace's Next wired to Previous | green | red ("› in the dock goes to the next question") |
| Full screen left on when a question closes | green | green |
| "Daily classwork" given to the frame on a lesson with none | green | green |

Suggested tests for the last two. 05-D rewrites the full-screen code and tests that case.

## 05-C

- Tree `d57eb847afab` on 05-A. Ledger exit 0, lint exit 0. Switch off, 05-A with 05-C builds to main's files (783, `diff -r` empty). Applies on 05-A over main `4d3a1e29f`.
- By hand at 1366x768: the top bar's way out is reached by Tab, Enter leaves the question to Home, and the question's layout is gone from the page.

**Owed: one test.** I made the top bar's way out call the frame's own `go()` in place of the question's `leave`. The node tests (47) and the keyboard check's frame part (60 of 60) all stayed green. The question's `leave` is what saves the student's work before leaving (`flushAssignmentActivity`), so a test should hold that the top bar calls it. Whoever cuts 05-C again owes it.

## LC-19 step 1, the careful clock (Live Challenge)

Switch `LIVE_CHALLENGE_CAREFUL_CLOCK`, off as shipped. Lane: `claude/lane-live-challenge-game-design` at `d9782af12`.

**What I ran, all on tree `253bf8adaeb2` (the patch on main `32a5b9bb4`)**

- **Switch off, the build is main's.** Both built with the stamp held fixed: 783 files (counting `dist/.vite/manifest.json`; the lane's note says 782), `diff -r` empty. First-load check: within baseline.
- **Switch off, the server answers as main does.** My own script, not the lane's, ran on main and on the patch: the round opening and the import check for all 3,200 playable seed questions and 49 races at seven settings, timed and Pace; the candidate list for each course at eight settings; the length a submission is scored on, for 105 stored values; the setup choices, the authoring words and the replay line. 91,227 outputs, one sha256 on both (`306e6d5d…`).
- **The one change not behind the switch** (a submission is timed on the round's stored length, no longer cut to 120): the same for every stored value up to 120 in that run. By reading, main has one writer of that length and it never passes 120.
- Ledger exit 0, lint exit 0.
- The patch's tests and the four it edits: 69 of 69. The edits move four source-text assertions to the new text and add four more; none is loosened.
- **Emulator:** `npm run test:challenge-finish` (every `tests/integration/*.test.mjs`, real Firestore emulator): 677 of 677.
- **Full platform suite**, `npm run test:platform`: 22,115 tests, 22,112 pass, 1 fail, 2 skipped. The one failure is `testsAffected.test.mjs`, the shallow-clone failure described under 05-A; it fails the same on plain main `32a5b9bb4` here.
- **A real browser round, switch on** (the lane ran none). On a local copy with the constant set to true and the harness told the same: `tests/browser/liveChallengeTeachingQa.mjs`, the real server behind the emulator, one student at 1366x768 and one at 390x844 with extended time, three bots, three rounds and a Second Chance. 66 checks pass. Its 2 findings are console errors from this container's blocked network (a 403 on an outside address). Rounds ran on the question's clock (1:30 on round 1 where the setting was 20), and the extended-time student's clock ran half as long again (82 seconds against 54).
- **The teacher's setup, switch on**, in the teacher harness at 1366x768 and 390 wide: "Time per round" offers 45, 60 and 90, the help line is drawn, the arrow keys change it, Pace Race disables it and shows the Pace sentence. No sideways scroll.

**Planted faults: 24.** 22 turned the patch's tests red. The two that stayed green are change 2.

**Changes owed**

1. **Switch on, a round has no upper limit.** In the bank the longest is 300 seconds (`mm_A2_7D_v2_synthetic-sign-error-full-repair`, at 90 or 120). At the 45 setting, 61 of 3,249 questions run over two minutes and 2 over three. A question that records 500 steps opens a round of 9,765 seconds and is scored on it. A 3,000-word prompt opens 2,030 seconds, and the import check answers "ok", because the limit on reading is a share of a round that now grows with the words. A ceiling and a test are owed before the switch is turned on. The number is the owner's.
2. **Nothing but a build comparison holds two screens still with the switch off.** I drew the teacher's help line without the switch (`LiveChallengeTeacher.jsx`), and dropped the dry run's fold (`ChallengeDryRun.jsx`). Every test stayed green. A test is owed that each folded line in the five changed files under `src/` reads the build's constant.

**For the owner and the lane, switch on** (not faults in the code)

- The setup says "45 seconds" for a choice under which no round runs 45 seconds. The help line explains it; the choice itself still reads as a promise.
- `liveChallengeClassMemory.mjs` is not touched, so a remembered game would still read "10 × 45 s" and suggest "try 60 s rounds". Read, not driven.
- Nothing tells the teacher how long the game will be. The lane's note says ten Algebra II rounds go from about 4 minutes of clock to 18 to 20.
- The patch and LIVE-CHALLENGE-LEVEL-NOT-ASKED both create `docs/plans/switch-ledger/functions/liveChallengeFunctions.js.json`. The second to land will not apply as cut (the same clash 05-A now has with #900).

**Not checked:** a Solver Race or a dry run in a browser (the teacher harness stubs those callables); the projector; a screen reader; a real class; the careful seconds themselves, which are estimates no class has timed.

## A secure Test or practice test (05-A and 05-C)

Read only, not driven: nothing in 05-A or 05-C draws outside an ordinary assignment question, a STAAR section keeps its own screen (removing that condition turns a test red), and the frame takes back what it told the top bar when the question closes (removing that turns a test red). The secure-Test leave check (SV-0 and TV-1) is not on main and was not run on this cut.

## Not checked (05-A and 05-C)

- 05-A-on-SV-4: its checksum matches the lane's and it differs from 05-A in one hunk's context lines only. I did not rebuild its tree, which needs SV-3 and SV-4.
- 05-D to 05-G.
- A real Chromebook, a screen reader, a live account, a production build with the switch on (the browser checks use the development build).
- High contrast, large text and dark mode by hand (the lane's check covers them and passed here).
- The keypad calculator by hand (only the graphing one).
- The full suite on main `32a5b9bb4`: the patch does not apply there.

## Second round, 22 December: 05-A and 05-C again, 05-E, 05-F, 05-G, and slice 6

Every patch was fetched from its lane's branch, its sha256 checked, and the whole landing order rebuilt here from main
`32a5b9bb4`: all 26 trees match the lanes' numbers. Two stacks were built: the question frame lane's own (landing base, A, C,
SV-1c, D, E, F) and the places lane's combined copy (rows 1 to 26).

**One thing the integrator should know first.** With every switch off, the landing base does not build to main's files:
`App` differs by 5 characters. That is TV-1 (`!secureExamActive &&`, today's places hidden over a practice test), a change to
today's view and not a fault of any patch read here. Every tree above it builds to exactly the landing base's files (783
files, `diff -r` 0, fixed build stamp), so each patch below adds nothing with the switch off. Also: one test,
`switchLedger.test.mjs` ("key order"), fails on the landing base and on A-on-SV-4 and C-on-SV-4, and passes from SV-1c
on. The question frame lane says the same.

### 05-A and 05-C, cut again

What changed since the cuts read above, by diffing the patch files: one style rule (Hide task), its browser check, the
"Daily classwork" test, the ledger record that #900 also makes, C's test, and then the order of two ledger lines. Nothing else.

| Owed | Now |
| --- | --- |
| Cut again on current main | Applies on `32a5b9bb4`; trees `42f9589e562c` and `5ebb5aebdc51` |
| "Hide task" lay under Submit beside an open calculator | Fixed. Put back, the browser check goes red ("Hide task is on the task and nothing is over it") |
| No test for "Daily classwork" on a lesson with none | There. Put back, 1 of 15 fails |
| No test that the top bar's way out is the question's own (C) | There. Put back, 1 of 16 fails |
| The strip at 200% zoom | Moved to 05-E, below |
| Tab reached the tools before the work | Moved to 05-F, below |

Run on the cut before the ledger lines were reordered (`bdbfc623`, tree `0d5b69cc`): switch ledger exit 0, lint exit 0,
first load within baseline, and A and then A with C both build to main's own files (783, `diff -r` 0). The newest cut
differs from that one only in two lines of one ledger file, so the builds were not run a third time; `switchLedger.test.mjs`
passes on it (14 of 14).

**Verdict: TAKE both, together.** The lane says its own full suites are still running and it will call the cuts final when
they end; these verdicts are for the checksums in the table and no others.

### 05-E, the short window

Read: every hunk (one `<span>` in `StudentQuestionFrame.jsx`, 31 lines of style, the browser checks).

| Check | Result |
| --- | --- |
| Tree | `a7670bf209a7` on D (matches) |
| Switch-off build | The same files as D's and as the landing base's |
| Switch ledger | Exit 0 against main. Against its parent alone it exits 1: a new file's record is counted from main, so the ledger can only be run over the whole stack |
| Lint | Exit 0 |
| The frame's platform tests | 16 of 16 |
| The lane's browser check (run on F) | 263 of 263 |
| `newStudentViewSecureTest.mjs` (run on F) | 193 of 193 |

Driven by keyboard at 683 x 384 (a 1366 x 768 Chromebook at 200%) and 546 x 307 (250%): no places and no top bar over the
work, one way out, every button of the strip inside the window, no sideways scroll, More opens and Log Out is reached by
Tab and seen. This is the fault found on 05-A; it is fixed. Tab order and headings there are the same as today's view at
that size (checked side by side).

Faults put back: the places and top bar left on in a short window, red; the References column rule, red; **the strip's
full-screen button given its words back, green; More's minimum width, green**. Two small checks owed; neither blocks.

**Verdict: TAKE, with 05-D** (the lane and audit seven say D alone fails one check at 683 x 384 until E).

### 05-F, the follow-ups

Read: every hunk. One word in `assignmentWorkspaceView.jsx` (`late`, inside the fold), 5 lines in the frame, 11 of style.

Trees, build, ledger, lint, tests and browser checks as for E (tree `11412b4f3f46`).

Driven: the due time is on the screen at 1366, 683, 546 and 390 wide. Tab going task, work, tools at 1366 x 768, and
nothing said with no due date, rest on the lane's checks, each of which went red below.

Faults put back: Tab order, red; `late` not handed over, red; "No due date" said, red; a long heading under Open Work
View, red; the due line not wrapping, red; **the rule that leaves one main heading for a screen reader, green** (no check
reads it; four other checks timed out in that run from load).

**One limit to know.** The Tab order is set by the style `reading-flow`, which only Chrome 137 and later obey. With that
rule taken out the order is tools first. So on an older Chrome, and on any Safari or Firefox, Tab still reaches the tools
before the work. Chromebooks that update are fine. Not tested here on any browser but this Chromium.

**Verdict: TAKE.** One test owed (one main heading).

### 05-G

Read only. It removes two larger-text rules that A11Y-M is meant to make unnecessary. Its base is F with A11Y-M under it;
the lane has not built that and neither has this audit. **NOT YET**: it needs the accessibility lane's M in the landing
order first, then a look at the tools column and the phone's dock at larger text.

### Slice 6: SV-6-1, SV-6-2, SV-6-3 (My Path, Recovery, the Test Cycle, Tests, Rewards)

Read: every hunk of product code in all three; the tests were read where a fault was planted.

| Check | Result |
| --- | --- |
| Trees | `f1c008b32d4a`, `1f27785897d8`, `14c8008c84b4` (match) |
| Switch-off build | SV-6-1, SV-6-2 and SV-6-3 each build to the same 783 files as the tree under them |
| Switch ledger against main | **SV-6-1 alone exits 1 (5 hunks with no box)**; exit 0 from SV-6-2 on. They must land together |
| Lint | Exit 0 on each |
| The eight test files the patches touch | 125 of 125 |
| The lane's browser driver, 1366 x 768 and 390 wide, light and dark | 405 of 405 on a quiet machine. A first run beside the full suite had 6 timeouts, all at "Start Corrections" |
| `newStudentViewSecureTest.mjs` | 193 of 193 |
| Full platform suite, `npm run test:platform`, on tree `14c8008c84b4` (so with E and F in it) | 22,242 tests, 22,239 pass, 1 fail, 2 skipped. The one is `testsAffected.test.mjs`, which fails on plain main in this shallow copy |

**First load, exact, gzip bytes, counted by SV-6-3's own check.** A student's Home:

| Build | Bytes |
| --- | --- |
| Switch off, main | 707,552 |
| Switch off, after SV-6-3 | 707,528 |
| Switch ON, before slice 6 | 751,678 |
| Switch ON, after SV-6-2 | 751,849: **slice 6 adds 171** (58 to a teacher's Home) |
| Switch ON, after the lane's SV-4-3 copy and SV-6-3 | 737,779: **30,251 more than today**, all slices together |

With the switch on, the first-load check then fails (35.5 KB over its baseline), as it should: the owner's yes by number
is needed at that point. The lane's page says 736,145; this count is 1,634 higher and the difference was not traced.

Driven by keyboard alone at 1366 x 768 and 390 x 844: My Path, Tests, Rewards, the Test Cycle page, Corrections and
back, a Recovery question and back. Focus is always on something seen, with a ring; one way out everywhere; no sideways
scroll; no page error.

**Changes owed (none is seen with the switch off):**

1. **A Recovery question in full screen has no button to leave it.** At 1366 x 768, Tab to "Full screen" in the top
   bar, Enter: the top bar goes, and nothing on the screen says "Exit full screen". Esc is the only way out. An
   assignment question has the button in its strip; a place's question has no strip. By the code's own note the choice is remembered on the
   device, so a later press takes the student back there (read, not driven).
2. **Focus is lost on that press.** After Enter on "Full screen" the focus is on the page, on nothing.
3. **A screen reader hears two main headings in a Recovery question** (the frame's own, and today's "Exit ticket
   Recovery"). Today's view has one. The driver's "a heading" check does not count them.

**Faults put back:** 12 of 12 red in the node tests (a box with no frame, the screen drawn afresh, a style outside the
frame, a style outside the box, a box that fails taking the screen with it, the way out pressing the wrong button, the
box in the first load, a fold dropped, a mark outside a fold, the new Home not counted, a teacher counted with the
student's Home, the grade-words rule). In the browser: a grade not masked, red; a way out not marked, red; two ways out,
red; **Recovery's Previous not handed to the phone's dock, green in the node tests and in the driver**. One test owed.

**Verdict: SV-6-1 and SV-6-2, TAKE WITH CHANGES** (the three above, and the one test), landed together.
**SV-6-3: TAKE.**

### Not checked in this round

- The full suite on the question frame lane's own shorter stack, or on the newest A with C on main: it was run once, on
  the combined order after SV-6-3.
- SV-4-3 hunk by hunk; SV-6-4 and SV-6-5 (Live Challenge's way out).
- A real Chromebook, a screen reader's own speech, Safari, Firefox, a touch screen.
- A switched-on build with a student who has not opted in, against a switched-off build: the lane compares against
  "today's view" inside a switched-on build.
- A teacher's preview of a Test Cycle after the same page has shown a student's place.
- Grades 6 and 7 without a calculator in a Path session: the lane's driver passes it; not driven by hand.
- Nothing was written to any real data; every run used the made-up school.

## Third round, 22 December: Grab the Graph, Plane Space, 05-G over A11Y-M, Live Challenge's place, SV-4-3

### Grab the Graph 01 and 03 (screen half; 02 is CI only and was applied, not judged)

Lane branch `claude/lane-build-grab-the-graph` at `d39a813c0`. Applied in order on main `32a5b9bb4`; the three trees match.

| Check | Tree | Result |
| --- | --- | --- |
| Switch-off build against main | after 01, after 03 | 783 files, `diff -r` 0 lines, both |
| Switch ledger against main | after 03 | exit 0 |
| Lint | after 03 | exit 0 |
| First load, switch off | after 03 | within baseline, same as main |
| First load, switch ON (I set the switch true, built, set it back) | after 03 | student 707,532 gzip bytes against main's 707,552; sign-in 136,884 both. **0 bytes added**: the handles are in the Transformations Lab's own file, loaded on demand |
| `grabTheGraphFold`, `grabTheGraphModel`, `forcedColorsStylesheet` tests | after 03 | 44 of 44 |
| The lane's browser check, `node tests/browser/grabTheGraph.mjs` | after 03 | 64 of 64 |

**Planted faults: 17, 16 red.** Node tests caught: the fold taken out; the switch shipped on; the build told "true"; any family
offered handles; a question with a b box offered handles; a rounded to 2 places; the message after Submit gone; the hint
panel gone; a target off the grid; an identify question offered handles. The browser check caught: a cancelled drag kept; Escape
not putting a held handle back; no focus ring; nothing said to a screen reader; a drag costing more than one Undo.
**Stayed green:** the arrow keys no longer stopped from scrolling the page (`event.preventDefault()` taken out of the handle's
key handler). In my own drive the page did not move, so I could not show harm at 1366x768, but nothing holds that line.

**Driven myself, keyboard only, no touch,** at 1366x768, 683x384 (200% zoom), 390 wide, and dark with reduced motion: Tab goes
boxes, vertex, arm, Submit; arrows move each handle, Shift with an arrow takes the big step; the equation, the boxes and the
spoken line agree after every move; the focus ring is drawn; Enter on Submit sends `a=4, h=1, k=1.5`, the same as the boxes; the
message after Submit shows; no sideways scroll, no page error. A mouse drag alone, after arrow keys, and after opening and closing
Hint each worked.

**The hint panel**, which the lane asked me to open: in the question engine the Hint button in the bar opens the platform's own
panel by keyboard ("Show a hint", "Try a similar one"), and the lab's panel is rightly not drawn. The lab's own panel shows only
where no host takes the hints; I did not find such a screen to open, so that one is still held by the source test alone.

**Change asked:** one check that an arrow key on a handle does not scroll the page (it goes red with `preventDefault` out).

Not checked: the server half; Work View beyond the lane's check; a real Chromebook; a screen reader's own speech; the full suite
(queued behind Plane Space's here).

### Plane Space 1, the switch (screen half)

Lane branch `claude/lane-build-plane-space` at `d941e0b72`. Tree matches. Switch-off build is main's (783 files, `diff -r` 0), no
trace of the tool in it; ledger 0; lint 0; first load within baseline; 31 of 31 in its three test files; 12 planted faults, 12 red;
with the switch on the placeholder opens at 1366x768 and 390 with no page error. **Switch on: 230 gzip bytes added to a student's
first load** (707,782 against 707,552) and 18 to sign-in; the owner's yes by number is needed before that switch goes on.

Full suite, `npm run test:platform`, on tree `e8efa1fd451f`: 22,117 tests, 22,114 pass, 1 fail, 2 skipped. The one failure is
`testsAffected.test.mjs` ("a real sample was checked (0)"), which fails the same way on plain main in this shallow clone.
**Verdict: TAKE.** Not checked: the server half; patches 2 to 7, which the lane has cut again and not yet called gated.

### Plane Space and one-try sections (the owner's Q226; the integrator asked)

Read on patches 1 to 6 applied in order (tree `5b700560a63c`); only patch 1 is gated. The refusal lives in Pre-Flight
(`src/platform/preflight/planeSpacePreflight.js`). The server does not refuse by the section's role. **Other routes exist.**

| Route | How I know | Result |
| --- | --- | --- |
| An Exit Ticket question of another type with a Plane Space item in its `variants` | Ran the rule, switch on | No error. `selectVariant` (`src/problemGenerator.js`) lays the variant over the question at run time |
| A Plane Space item whose `activityRole` is an unknown word, such as "exit ticket" | Ran the rule | No error: read as Classwork. (That the student app then falls back to quiz or test is read, not run) |
| Full Assignment Audit, "Apply Selected Repairs" | Read `FullAssignmentAudit.jsx` and `functions/lib/fullAssignmentRepair.js` | No Pre-Flight in the browser (its own comment says so); the server checks ids and the revision, not tool or role |
| Content Version upgrade of a live copy; a direct write; a family-backed Warm-Up item coming back in Section Recovery | A search's report, not checked by me line by line | Reported open |
| Create, edit after assigning, the question editor, duplicate, library reuse, My Math Path, Live Challenge, secure Tests, Test Cycle retests | The same search | Reported closed |

A refusal on the first three routes is a condition of landing patch 5; one rule on the server that reads every variant against
the role the runtime will use would cover them. `supportsAssessmentMode: false` is declared and read by nothing.

### 05-G over accessibility group 3

A11Y-M (`236c98cabac7`, checksum matches the accessibility lane's index) does not apply on 05-F: three conflicts (the ledger
record for `assignmentWorkspaceView.jsx`, `StudentDashboardView.jsx` at line 458, `tests/browser/newStudentViewBarText.mjs` at
line 123). To read it I put A11Y-M's product hunks alone on 05-F, a reading copy that was not kept, and measured in Chromium
with the made-up students 910004 (plain) and 910005 (larger text), new view, a question open.

| Text | Plain | Larger text, A11Y-M without 05-G | Larger text, with 05-G |
| --- | --- | --- | --- |
| A tools button, 1366x768 | 13.3px | 20.4px (1.53 times: twice) | 16.0px (1.2 times: once) |
| The Tools dock button, 390 wide | 14px | 20.4px | 16.8px (once) |
| A place's label in the rail, 1366x768 | 11.5px | 16.8px | 16.8px (1.46 times: still twice) |
| The Up button | 16px | 22.8px | 22.8px (still twice) |
| The question's words | 18px | 21.6px | 21.6px (once) |

So 05-G does what it says and must land with A11Y-M, never alone. It leaves the frame's own bar growing twice: 18 hand-set
larger-text rules remain in `studentNext.css` and `studentNextScreens.css`. Nothing ran off the screen. To become TAKE it needs
one cut tree with both, a check that measures those two buttons and goes red with the rules put back, and a decision on the bar.

### SV-6-4 and SV-6-5: Live Challenge hands its way out to the top bar

Places lane branch at `334964619`; checksums unchanged. I took the two patches off the lane's copy in turn and got its stated trees
for rows 27 and 26, so both match. Rows 1 to 26 on main `3c11bfcef` were not rebuilt by me from each lane's file this time.

| Check | Result |
| --- | --- |
| Switch-off build, rows 27 and 28 against row 26 | 783 files, `diff -r` 0 lines, both: **0 bytes** |
| Switch ledger against main `3c11bfcef`, each row checked out in turn | exit 0, 0 without a box |
| Lint, row 28 | exit 0 |
| `newStudentViewPlaces`, `liveChallengeStudentScreen`, `switchLedger` tests, row 28 | 36 of 36 |
| The lane's browser driver, `--part=live`, row 28 | 16 of 16 |
| Planted faults | 5 of 5 red: the mark taken out, the wrong place, the screen not mounted (node test and browser); the fold taken off the mount, the fold taken off the mark (node test) |

Driven myself by keyboard at 1366x768 and 390 against today's view: in the lobby and in a round the focus is on the game's
heading in both views; there is one heading; "Up to Grades" is in the top bar and today's "Back to Grades" is not drawn twice;
no sideways scroll, no page error. The full-screen Rush was seen only on its "Loading…", as the lane says.

To know, not this patch's: in the new view Tab in a round also reaches the rail (Home, Assignments, Grades, My Path, Rewards,
Tests), where today's view has only "Back to Grades" and "Log Out". A Live Challenge is not a secure Test, so this is the frame
lane's choice (SV-2f), but it is more ways out of a timed round than today.

Not checked: the full suite on this tree (the lane reports 0 failed; SV-6-5 is to be cut again, and I will run it on that cut);
a finished game; Graph the Line; a real Rush graph.

### SV-4-3, Home on demand (the places lane's copy `f763f53149f7`)

Read hunk by hunk. With the switch on, App.jsx's import of today's Home is swapped by a build alias for a small file that loads
either Home on demand, and sign-in asks early for the one Home this student will see. With the switch off there is no alias and
the off build was identical (second round). No verdict here: the places lane says the screens lane's own final cut (`598bb429`)
replaces this copy, and that is the one to judge when its lane calls it gated. Two things to look at then: a build config that
sets the switch true without the alias (the lane names a test for it), and what a student sees if the Home file fails to load.

### Later on 22 December

- **Question frame lane called its cut final** (branch at `7b0e1cd76`). All ten checksums are the ones audited above, so the
  verdicts on 05-A, 05-C, 05-E and 05-F are final. **05-H** (`9c54ef192b22`, the three checks owed) applies on 05-F, tree
  `7231452dbbd9` matches, one test file and no app line; ledger 0, lint 0; its browser check 272 of 272 here, and
  2 red with the one-heading rule taken out. The full-screen picture fault was not planted by me. **TAKE.**
- **05-G:** the integrator ruled that larger text grows once everywhere, the bar included; 05-G is to be cut again as a pair with
  the frame lane's SV-2e once A11Y-M is on main. It stays NOT YET and is out of the first landing set.
- **Plane Space patch 5:** the lane says the variant route and the unknown-role route are now refused (not yet gated, not read
  by me). The repair routes with no Pre-Flight are with the integrator.
- **Places lane's next cuts** (`slice-patches/next/` at `65b86fa57`): SV-6-1 `7bb29baa5366`, SV-6-2 `85b03843a54b`, SV-6-4
  `abb4dc9126d4`, SV-6-5 `40a6eebf128b`. Checksums match the lane's. Read against the cuts above: the app change is in
  `studentPlaces.css` only. Not built: their base (main `870b3d781` with the landing order, tree `1585efa89563`) is not yet on
  a branch. The verdicts above on SV-6-1, 6-2, 6-4 and 6-5 are for the earlier cuts until these are rebuilt here.
  To test first: the new rule that forces the top bar to show on a place's question must never match a secure Test.

## Fourth round, 22 to 23 December: Grab the Graph 04, the repair count, LC-19 steps 1 and 2

### Grab the Graph 04, the test asked for

`c47b180284d1` on the lane's branch at `f6e78256a`; 01 to 03 unchanged. One file, `tests/browser/grabTheGraph.mjs`. Applies on
`be671976e976`, tree `f928e799aaca` matches. Browser check 70 of 70; with `preventDefault` out of the arrow-key handler it is red
for the vertex and for the arm. Ledger 0, lint 0. The change asked in the third round is closed.

Full suite, `npm run test:platform`, on tree `be671976e976` (after 03; 04 adds only a browser check): 22,117 tests, 22,114
pass, 1 fail, 2 skipped. The one failure is `testsAffected.test.mjs`, the shallow-clone failure that plain main has here too.
**Verdict on the screen half of 01, 03 and 04: TAKE.**

### final-repair-count (CI repair lane, `claude/lane-ci-repair`)

One log line for each step of a student screen's repair of a lost final standing in Live Challenge. No switch: the lane cites the
owner's yes to Q229. Nothing visible is claimed to change, and I did not drive the screen.

- First cut `01591f3b2e02` (tree `15c22da0faff`): the ledger exited 1, 12 hunks without a box. That was my one change.
- Second cut `54b8d9e0e03d` (tree `13287d9736d1`, matches): code and tests differ from the first cut by 0 lines; ledger exit 0, 12
  hunks in box (a); `switchLedger` tests 14 of 14; lint 0; the patch's two test files 22 of 22.
- Read: the screen's report returns early only after the teacher's ownership check or the student's sign-in and invite check,
  and before the room is read. The log line is built from a fixed list of words; `applied` is true only for a literal true; the
  room id is cut at 128 characters. The final is handed to the screen before the report is made; a failed report is dropped.
- Planted faults, 7 of 7 red (run on the first cut, whose code is the same). One of mine, the early return moved above the
  checks, did not parse as planted; the lane's source test was red on it all the same.
- Build with the stamp held fixed, against main `3c11bfcef`: 783 files both. One file changes in content, the Live Challenge
  student chunk (115,112 to 115,315 bytes; gzip 35,306 to 35,375, +69). **First load, gzip bytes: sign-in 136,884 to 136,889
  (+5); student 707,594 to 707,573; teacher 821,323 to 821,285.** The +5 comes from renamed files compressing differently.

Full suite, `npm run test:platform`, on tree `13287d9736d1`: 22,114 tests, 22,111 pass, 1 fail, 2 skipped. The one failure is
`testsAffected.test.mjs`, the shallow-clone failure that plain main has here too. **Verdict: TAKE.**

Not checked: the emulator certifications; a deployed function; how many log lines a client calling the report in a loop could
write (the same call could be made in a loop before this patch).

### LC-19 step 1, the careful clock, second cut

Lane branch at `d2a1c194e`. Applies on main `3c11bfcef`; tree matches. Switch-off build is that main's (783 files, `diff -r` 0);
ledger 0; lint 0; the seven test files it adds or edits 72 of 72.

- **Change 1, the ceiling, is made.** `MAX_CAREFUL_CLOCK_SECONDS = 300`. With the switch on a 3,000-word question opens a round
  of 300 seconds at every setting I tried, where the first cut gave 2,030. The import check refuses such a question ("tooLong").
- **Change 2, the screens, is made.** Drawing the teacher's help line without the switch and dropping the dry run's fold are both
  red now (`liveChallengeSwitchedOffScreens.test.mjs`).
- Planted faults, 6 of 6 red: no ceiling; no refusal at import; the ceiling raised to 600; the two screen faults; the refusal
  made with the switch off too.

Not run again on this cut: my 91,227-output comparison with main, the emulator suite, the browser round with the switch on. The
three points for the owner in the first round (the words "45 seconds", the class memory line, the length of a game) still stand;
the lane says the switch should wait for the words.

### LC-19 step 2, guessing does not pay

Switch `LIVE_CHALLENGE_FAIR_GUESSING`, off as shipped. On step 1; tree matches. Switch-off build is main's (783 files, `diff -r`
0); ledger 0; lint 0; its four node test files 35 of 35.

**How off stays off.** The browser's lines test the build's constant and fold away. The server's shared lines do not read the
switch; they read a stamp (`guessRule`) on the room, the item and the receipt, and only `withGuessRule` writes it, only while the
switch is on. So with the switch off no room is stamped and every stamped branch is dead.
- Run by me, switch off: a forged stamp sent through the settings normaliser of the five modes I could build a request for came
  out with no stamp. The three rush normalisers build a new object field by field (read).
- A search reports, and I did not check line by line, that an attempt from a device cannot carry `guessRule`, `revealed`,
  `waitMs` or `questionWeight` into a receipt, and that nothing re-scores a finished room.

**Planted faults, 13 of 13 red:** new rooms stamped with the switch off; the second try paid in full (in the attempt, on the
board, on a line); a press given two tries; no wait after a wrong press; misses still costing; an unstamped room scored by the
new rule; the answer buttons not limited; the switch shipped on; a wait over ten seconds; a screen line unfolded; an unstamped
line room stamped on its receipts.

**The lane's guesser table,** run here: the best simulated guesser earns 32% of a careful student (Systems Rush, Level 6, always
pressing "infinitely many"). I wrote no guesser of my own.

**Changes, both before the switch may go on; neither stops it landing off**

1. **Graph the Line's live race is ordered by lines right, the result by points.** The rush path writes the round's points for
   the race (`rushRoundPoints`, `functions/liveChallengeFunctions.js` near line 4612); the line path (near 4947) does not, so
   `rushStandingsModel.js` falls back to the count. Three second-try lines (3 points) sit above two first-try lines (4 points)
   during the round and swap when it ends. Read by me, not run.
2. **A stamped room on a page built with the switch off is mislabelled.** The three `scorePresentation` callers need both the
   build's constant and the stamp. A Graph the Line room made while the switch was on, shown after it is turned off or on a tab
   still holding the older page, calls its points "graphs completed". The label should follow the stamp alone, or the order of
   turning on (page first, server second, and never back while a stamped room is open) should be written down. Reported by a
   search; I read the three lines.

Smaller, from the same search, not checked by me: the teacher's "Live race · graphs this round" heading over rows in points;
a line student's round card shows lines and place but not the points that ranked them.

Not checked: the emulator test the patch adds (`tests/integration/liveChallengeFairGuessing.test.mjs`); any browser round with
the switch on; Graph the Line or inequalities on a screen (the lane ran none either); rewards and grades after a stamped game.

## Fifth round, 23 December: SV-4-3, Home on demand (the screens lane's final cut)

Lane branch `claude/lane-student-view-screens` at `d086efb33`. Checksum matches. I made its base from the places lane's copy by
taking rows 26 and 25 off, then swapping the old join-hide (`7dcd9c13`) for the new one (`96080992`): tree `d0618dda9b8e`, the
lane's. The patch on it gives `1e4b6a3f937b`, the lane's. Rows 1 to 24 came from that copy; I did not rebuild them from each
lane's own file on this main.

| Check | Result |
| --- | --- |
| Switch-off build against its base | 783 files, `diff -r` 0 lines: **0 bytes** |
| Switch ledger against main `3c11bfcef` | exit 0 |
| Lint | exit 0 |
| First load, switch off | within baseline |
| The four test files it adds or edits | 36 of 36 |
| The lane's browser check, `newStudentViewScreens.mjs` | 78 of 78 |

**Read, every hunk.** With the switch on, a build alias swaps App.jsx's import of today's Home for a file that loads either Home
on demand; the frame and the new Home are asked for as soon as the app's file runs on a device that may open the new view;
sign-in waits for them beside the student's record, four seconds at most. A screen's prefetch swallows its own failure, and the
frame's fetch is caught, so a file that fails to load cannot fail sign-in. With the switch off each of these lines folds away.

**Planted faults: 13, 11 red.** Red: the wait or the prefetch made with the switch off; no four-second limit; both Homes fetched;
the early fetch on every device; the alias always on; the alias missing from the harness config; today's Home not given its
pacing; Home drawn on the way to another address; a frame that cannot draw leaving "Opening…" for good; any stored key
counting as opted in. **Green, the two changes:**

1. The `.catch` taken off the frame's fetch in `withNextHome`. Then a frame file that fails to load rejects the wait, and
   sign-in's `await` throws. No test noticed. A test is owed that a failed frame fetch still signs the student in.
2. Home's "could not load" message given a "Back to Home" again (the `isHome` test in `lazyScreens.js` taken out). The ledger
   record says Home offers no way Home; no test holds it.

**Driven myself** on the harness, made-up student 910975, each from a fresh page:

| Case | What the student sees |
| --- | --- |
| New view, 1366x768 and 390 | The frame and Home drawn together, 3.1 to 3.4 s after the page starts. No "Opening…", no glimpse of today's Home, one heading, no sideways scroll |
| Today's view, 1366x768 | Today's Home at 2.9 s |
| The frame's file blocked | "Opening…" from 2.5 s to 6.9 s, then today's Home, signed in |
| The new Home's file blocked | The frame, and "This screen could not load" with its message; the rail still works |
| The frame's file 7 s slow | Nothing new until 6.7 s (sign-in held four seconds), "Opening…", then Home at 9.7 s |
| The new Home's file 7 s slow, 390 | The frame with "Opening…" at 7.2 s, Home at 10.1 s |

So a slow file costs a student up to four seconds more before any screen, by design; it never keeps them out.

**First load with the switch ON,** by the checker as it stands on this tree: a student's goes from 712,751 gzip bytes to 698,161
(off: 707,616). That checker does not yet count the frame and the new Home, which this patch now fetches at once on a device
that may open the new view; SV-6-3 teaches it to. The true switch-on figure has to be measured on the tree with SV-6-3, and it
needs the owner's yes by number before the switch goes on.

The lane's own known departure, for the lead: the first assignment shows 70 ms later than today on a Chromebook and 145 ms on
a phone by its timing. I did not time it.

Not checked: the full suite (queued here; the lane reports 22,253 pass, 0 fail); the Grades, question and bar-text browser
checks on this cut; a real Chromebook; a second sign-in on the same page.

### The cut with the two tests, `ccafdc25c2e3`

Lane branch at `aa2d6c8a8`. Same base; tree `037595f7d00d` matches. It differs from the cut above in one file,
`tests/platform/studentHomeOnDemand.test.mjs` (+49, -2), so the build, the browser check and my drive above stand. Ledger 0,
lint 0, the four test files 38 of 38. Both faults that stayed green are red now: the `.catch` off the frame's fetch, and Home
given a "Back to Home" again; a third, the new Home not marked as Home, is red too. The first new test covers what sign-in
waits for, not App.jsx's own sign-in step; my drive with the frame's file blocked covers that. Both changes are closed. The
full suite queued here runs on this tree.

## Sixth round, 23 December: SV-2g, full screen refused (frame lane)

Lane branch `claude/lane-student-view-frame` at `a4acbcf80`. Checksum matches. **I rebuilt the base from each lane's own files**
on main `3c11bfcef`: the 24 patches of the frame lane's landing list in its order (frame, screens under `base-under-1c/`, the
question lane's six at `09ef50021`, the screens lane's join-hide `96080992`, T-2, T-3). Tree `372df11de5ba`, the lane's; with
the patch `7b0bf3998979`, the lane's.

| Check | Result |
| --- | --- |
| Switch-off build against its base | 783 files, `diff -r` 0 lines: **0 bytes** |
| Switch ledger against main `3c11bfcef` | exit 0 |
| Lint | exit 0 |
| First load, switch off | within baseline |
| `newStudentViewLiveAndFullScreen.test.mjs` | 7 of 7 |
| The lane's browser scene, `newStudentViewFrame.mjs --only=refused` | 14 of 14 |

**Read, every hunk.** The hook no longer hides the button after a refusal; `toggle` now answers false for a refusal and true
otherwise. The top bar's button keeps the words in a `role="status"` part under itself, clears them on blur and before each
press. The question's own full-screen button uses the same hook: after a refusal it used to stop asking the browser; now each
press asks again and then fills the window as before. Nothing a student sees there changes.

**Driven myself, keyboard only,** made-up students 910004 and 910005, the browser made to refuse: at 1366x768, 1024, 800 and
683x384 the button is three Tabs in. Enter: the words "Full screen is not available here" under the button, whole and on screen,
14 px, contrast 16.1 to 1, focus still on the button, the bar not moved, no sideways scroll. A second Enter asks the browser
again. Shift+Tab takes the words away. With the browser then allowing it, Enter goes full screen, no words, the button reads
"Exit full screen" and keeps focus. No page errors. At 390 the phone's bar has no full-screen button, as before.

**Planted faults: 8, 5 red.** Red: a refusal not told; the words staying after the student moves on; the part not a status; the
words put inside the bar, moving it; the button going away after a refusal. Green, none of them a change owed:
- The line that focuses the button on a click, taken out. The lane said no check covers it; it matters only in Safari, which
  is not installed here. School Chromebooks do not run Safari.
- `pointer-events: none` taken off the words. The words sit over the top right of the page under the bar (on Home, over the
  corner of an assignment card) until the student moves on; with this rule a click goes through them. A check would be cheap.
- A refusal told while a secure exam blocks full screen. Not reachable: the button is not drawn then.

Not checked: the full suite (queued here; the lane reports 22,232 pass, 0 fail); a screen reader's own speech; Safari; a real
device policy (the refusal is simulated, by the lane and by me); the question check on this cut.

**On Tab in an ordinary Live Challenge round** (my note of the third round): I agree with the frame lane that no patch is owed.
The places are on screen there, so Tab must reach them; hiding them in a round would be the owner's design choice.

## Seventh round, 23 December: the places lane's set on today's main

The lane (branch at `aa4615606`) says the set has stopped moving. **I rebuilt all of it from each lane's own files** on main
`5f52032a5`: `SV-M-make-room.patch`, then the 31 rows of the lane's table, each fetched from its own lane's branch (frame
`1c4efd438`, screens `aa2d6c8a8`, question frame `7b0e1cd76`, places `aa4615606`), each checksum as the table gives it, with
SV-4-3 at `ccafdc25`. Every one applies with plain `git apply --index`. Tree after SV-M `3b2d46875e46`, at the end
`c737dd82c185`: both the lane's.

| Check | Result |
| --- | --- |
| SV-M read | Two lines moved, one row of the switch list and one import in `vite.config.js`; nothing else |
| Build, main against SV-M | 783 files, `diff -r` 0 lines |
| Switch-off build, the row after TV-1 against the row after T-3 and against the last row | 783 files, `diff -r` 0 lines each: **0 bytes** from SV-3-1 to SV-6-5 with the switch off. Against main alone the difference is TV-1's, the owner's yes to Q189 |
| Switch ledger against main `5f52032a5` | exit 0 after SV-M, SV-6-2, SV-4-3, SV-6-3, SV-6-4 and SV-6-5 |
| Lint, last tree | exit 0 |
| First load, switch off, exact gzip bytes, main then the set | sign-in 136,886 then 136,882; student 707,582 then 707,568; teacher 821,357 then 821,324. Within baseline |
| Node tests the five places patches add or edit | 139 of 139 |
| The lane's browser driver, all parts | 474 of 474 |

**First load with the switch ON, for the owner's yes by number.** SV-6-3 teaches the checker to count the frame and the new Home,
which a student in the new view fetches before Home draws. Built here with the switch on: **a student's first load is 738,213
gzip bytes against 707,568 with it off: +30,645.** Sign-in 137,054 (+172). A teacher's 811,944 (9,380 fewer: today's Home
leaves the first load). The repository's own checker exits non-zero on that build: "studentHome: 720.9 KB is 35.9 KB over its
baseline of 685.0 KB". The screens lane says a patch to bring it under is coming; I have not seen it.

**My three changes on the earlier SV-6-1 and SV-6-2 are made.** A Recovery question in full screen now keeps the top bar: one
"Exit full screen", still in focus, one way out. The question frame's second main heading is hidden in Recovery. The lane's new
`room` part checks it for Recovery, Recovery practice and a Path session at 1366x768 and at 683x384.

**Planted faults: 12, 10 red.**
- The first-load checker and the frame's loader, 6 of 6: the checker never counting the new view; the new Home left off its
  list; a missing chunk passing silently; the slot loading the frame its own way; the loader not folded; the checker run
  ignoring the switch.
- The new stylesheet rules, 4 of 6: the top bar hidden over a place's question; two main headings in Recovery; today's way
  out hidden on a phone too; today's way out not hidden (two ways out).
- **Green, the one change:** the two rules that put the top bar in the first column, in full screen and in a short window
  (`studentPlaces.css`, the two `grid-column: 1` lines). With both out, the lane's `room` part still passes 12 of 12, and the
  page is broken: in full screen the bar sits at the right and the question is squeezed into the left third with Submit cut
  off; at 683x384 the answer box is off the screen. I took the lane's own pictures with and without the rules. **A check is
  owed that the question keeps its width**, for example that the answer field is on screen and wider than half the window.

Earlier work that still stands, because the code is the same: SV-6-4's patch text is unchanged from the cut I drove; SV-6-5
differs in one comma of a ledger record.

Not checked on this tree: my own keyboard drive (I looked at the lane's pictures of Recovery in full screen and at 200%, which
are right); the secure-test driver with a planted fault; Grades, question, frame and screens browser checks; the full suite,
running here now on `c737dd82c185` (the lane reports 22,263 pass, 0 fail on its own main).

## Eighth round, 23 December: Plane Space 2, Build it (screen half)

Lane branch `claude/lane-build-plane-space` at `f5b590839`. Checksum matches; on patch 1 the tree is `11d8a5fbacbd`, the
lane's. The server half is not mine and I did not read it.

| Check | Result |
| --- | --- |
| Switch-off build against main `32a5b9bb4` | 783 files, `diff -r` 0 lines: **0 bytes** |
| Switch ledger against patch 1, as the lane keys its records | exit 0. Against plain main it exits 1 (4 hunks without a box, 11 records gone), because patch 1's records are keyed to main and patch 2's to patch 1. The integrator should know before the two land together |
| Lint | exit 0 |
| First load, switch off | within baseline |
| `tests/tools/planeSpace*.test.mjs` | 36 of 36 |
| The lane's browser check, switch on, 1366x768 | exit 0: keyboard alone, mouse alone, the starred point |

**Read:** `PlaneSpace.jsx` whole. The scene, the stylesheet and the harness I did not read line by line.

**Driven myself, switch on, keyboard, 1366x768.** Every action has a real button; Tab goes view, planes, the number buttons,
Submit, then the platform's tools. No button under 24 px. No sideways scroll at 1366, 683x384 or 390. Dark, high contrast and
forced colours draw without a page error. A correct build is marked right and locks. "Turn" mode says it is not ready.

**Changes, all before the switch may go on**

1. **Focus is lost when a button turns itself off.** (a) A number button pressed to its limit: after the third Enter on "x: 1
   more" the button is disabled and focus is on the page, on nothing. (b) "Start over": Enter, and focus is on nothing.
   A keyboard student must Tab from the top of the page again. A Chromebook has no touch screen.
2. **The same after Submit on a correct build:** the whole control group locks and focus is on nothing. I did not compare
   this with other tools; it may be the platform's for all of them. If so, say so and it is a polish note.
3. **Tests owed.** Of 8 planted faults, 4 red (a step past the limit; every drag move becoming an Undo; untouched planes
   submitted; any saved draft restored) and 4 green: the meeting dot drawn where verdicts are withheld; a finished question
   still taking changes; the words not following a drag; and a fourth field sent with the twelve numbers (the check's header
   says "the twelve whole numbers and nothing else").

**For a ruling, the owner's or the lead's.** In a secure Test and a DOL the dot at the meeting point is withheld, but the words
under the equations are not: "All three meet in one point." is on screen, in the live region and in the picture's label before
Submit. For the task "meet in exactly one point" those words are the verdict. Either that is meant (the words stand in for the
picture for a student who cannot see it) or the words must be held to what the picture alone shows.

Known to the lane, patch 4's: at 683x384 the picture is 464 px tall in a 384 px window.

Not checked: the server half; the scene's drawing code line by line; the mouse beyond the lane's check; a screen reader; the
full suite (queued here; the lane reports 22,115 pass, 0 fail).

### The places set, the check owed: made (`defc8865f570`, `92277c8d04e1`)

Lane branch at `78a24bc21`. SV-6-1 and SV-6-4 are cut again; the other four are as I read them. Rebuilt the same way: end tree
`eb88ec60c848`, the lane's. It differs from `c737dd82c185` in one file, `tests/browser/newStudentViewPlaces.mjs`, +15 lines.
Ledger 0, lint 0. The `room` part is 18 of 18; with the full-screen rule out, 3 red ("the question 0 to 451 of 1366"); with
the short-window rule out, 3 red ("0 to 257 of 683"). The change is closed. **12 planted faults, 12 red now.**

### SV-M cut again for main `44403d0d1` (`c7b807baf1d7`)

`slice-patches/next/SV-M-make-room.patch` on the places lane's branch at `c63adca11`; full sha256
`c7b807baf1d7a75002de0f369f1bc0eea80b59ce9aabe9f3057d8526ac412532`. On main `44403d0d1` the tree is `3184eaa1d272` (the lane
gave no tree to match). Two files: one import line moved in `vite.config.js`, two lines moved in the switch list document.
Ledger 0, lint 0, and the build is main `44403d0d1`'s, 784 files, none differing. **TAKE**, as the cut it replaces. I did
not rebuild SV-6-1 to 6-5 on it, and ran no suite on it: no product code changes.

## Ninth round, 23 December: the secure Test's time warning after added time (built-in AI lane)

`slice-patches/test-warning-after-added-time/` on `claude/lane-built-in-ai-design` at `980053924`. Checksum matches; on main
`5f52032a5` the tree is `977751518f45`, the lane's. **No switch: it changes what a student sees in a secure Test**, on the
integrator's list of faults. Three lines in `ExamPrepHeader.jsx`.

The fault, which the lane's new browser check shows on plain main here (8 pass, 5 fail): after the teacher's "+5 min" the
Test still says "Less than 2 minutes left" at 6:27, and the new end gets no 2-minute warning; when a practice test's module 1
runs out, its warning stays on.

| Check | Result |
| --- | --- |
| Switch ledger | exit 0 |
| Lint | exit 0 |
| `assignmentChromeWiring.test.mjs` | 13 of 13 |
| The new check, `secureTimeWarningAddedTime.mjs`, the real Test screen on the sandbox, 1366x768 | 13 of 13 with the patch; 8 pass, 5 fail on main |
| First load, exact gzip bytes, main then the patch | sign-in 136,886 then 136,886; **student 707,582 then 707,585 (+3)**; teacher 821,357 then 821,354. The lane reports 0; the 3 come from renamed files compressing differently, and need the owner's yes by number |

**Read:** the time left for a warning is now worked out from the deadline itself with the same clock the countdown uses; a
warning is kept with the deadline it belongs to and shown only for that one. Nothing of grading, saving or the way out of a
Test is touched.

**Planted faults: 5, 5 red:** the time left taken from the held seconds again; the warning not tied to its deadline; the old
words staying after added time; no warning at all; a warning while the teacher has the Test paused (red in the node test,
green in the browser check, which never pauses).

Not checked: my own drive (the lane's check drives the real screen; I ran it, clean and with each fault); a screen reader's
speech; the secure navigation walk (the lane reports 562 pass, 2 fail, the same 2 on main); the full suite.

## Tenth round, 23 December: the student's clock on a question (CI repair lane)

`slice-patches/question-clock-counts-in-full.patch` on `claude/lane-ci-repair` at `634f6aa08`. Checksum matches; on main
`5f52032a5` the tree is `3e29497fd3c3`, the lane's. **No switch, and it touches stored data**: the seconds saved with a
student's answer.

The fault as the lane states it: with nothing saved yet, App hands the clock a new empty record on every draw and the clock
went back to the stored time, 0, each time; 16 seconds on a question could be saved as 2. I did not reproduce it on main
myself; the patch's first test fails with the old rule put back (below).

| Check | Result |
| --- | --- |
| Switch ledger | exit 0 |
| Lint | exit 0 |
| `studentQuestionClockKeepsCounting.test.mjs` | 7 of 7 |
| First load, exact gzip bytes, main then the patch | sign-in 136,886 then 136,878; **student 707,582 then 707,715 (+133)**; teacher 821,357 then 821,485 (+128). Within baseline. For the owner's yes by number |

**Read, both files.** The rule: another question or lesson takes its stored time; a stored time that went down is followed (a
reset); otherwise the larger of the clock and the stored time. The interval that counts, and its idle and hidden-tab checks,
are not touched. Log Out clears the open lesson (`App.jsx`), so the key changes between two students on one device.

**What changes in stored data, for the owner.** `timeSpent` for a question (and its copies) is larger or equal from now on.
Nothing already stored is repaired, so old answers keep the short times. The lane lists the readers: the gradebook's "Time:",
the rapid-correct count behind "unusually fast", case review's "viewed". With truer times, fewer answers will count as
unusually fast than before; I did not read those readers.

**Planted faults: 7, 7 red:** the stored time always taken (the old fault); a reset not followed; the clock kept across
questions; the lesson left out of the key; the smaller of the two; the last draw never remembered; the clock added to the
stored time.

**Change, one.** Nobody has run it on the real student screen: the lane says so, and I did not either. Because it changes
what is stored, a browser run is owed that answers a first question after a known wait and reads the seconds saved.

Smaller: the key is lesson and question, not student. I found no way for one student's seconds to reach another (Log Out
clears the lesson), but did not check a sign-in that changes student without Log Out.

Not checked: the readers of `timeSpent`; the emulator suites; the full suite (queued here; the lane's is running).

### The second cut, `a8a33341327b`, and the browser run

Lane branch at `456376dc4`. Tree `efa1b4a0981b` matches. Against the first cut: the student is in the key and in the effect's
dependencies (three lines of code), one more test. Ledger 0, lint 0, 8 of 8; the old fault back is red, the student out of the
key is red. My smaller point is closed. **Exact first load, gzip bytes, main then this cut: sign-in 136,886 then 136,882;
student 707,582 then 707,749 (+167); teacher 821,357 then 821,523 (+166).**

**The browser run does not show the fault here.** I ran the lane's own script (`firstAnswerAfterAWait.mjs`: the real App on
the teacher-workflow harness, made-up student 910005, Start, think, type a first try, correct it, Submit, read the seconds
saved) on this machine:

| Tree | Wait | Submit after Start | Seconds saved |
| --- | --- | --- | --- |
| the patch | 12 s | 22.3 s | 22 |
| plain main `5f52032a5` | 12 s | 22.6 s | 22 |
| plain main, fresh server | 10 s | 20.0 s | 19 |
| plain main, fresh server | 25 s | 35.0 s | 34 |

The lane reports main saving 1 s and 2 s in the same runs. Here main saved the whole time, three times of three. So on the
real screen I have seen the patch do no harm, and I have not seen the fault it fixes. The unit tests do show the mechanism
with the real hook. **The change stays open:** a browser check that is red on plain main and green with the patch, that I can
run, or the lane's account of what makes its machine differ from mine. I did not look for the cause.

### The lane withdraws its browser result: NOT YET

The lane (commit `2464f25e0`, top of its `.md`) agrees with my runs and found why its own differed: on a development server
under load, hot reload ran the sign-in effect again and dropped the lesson's entry of empty records; with that entry in place
the clock is never put back. It reports a production build of main saving the full time, 4 runs of 4, and says it can give no
browser check that is red on plain main. I did not repeat its production runs or its logging; my three runs on main agree.

So the verdict is **NOT YET**, one reason: the patch changes what is stored and costs 167 gzip bytes on a student's first
load, for a fault no one has shown a student can reach. Its code is sound as far as I read and tested it (8 of 8; 8 planted
faults red), and I saw it do no harm on the real screen. If someone shows the fault on a production build, this cut can be
judged again as it stands. An earlier audit's reading of 8, 1, 2, 3, 1 on main should be checked the same way.

## Eleventh round, 23 December: Live Challenge step 3 (pace), LC-23 (length), and the step 2 follow-up

Lane branch at `681334b7a`. Three patches, applied in that order on my step 2 tree (main `3c11bfcef`). Checksums and trees
match. All behind switches that ship off (`LIVE_CHALLENGE_PACE`, new; it needs the careful clock).

| Check, on each of the three rows | Result |
| --- | --- |
| Switch ledger against main | exit 0, each |
| Lint | exit 0 |
| Switch-off build against main `3c11bfcef`, fixed stamp | identical, 783 files, each. **0 bytes on any first load** |
| First-load budget | within baseline |
| Step 3's node tests | 15 of 15. LC-23's: 11 of 11 |
| The two emulator tests (`liveChallengePace`, `liveChallengeFairGuessing`), Firestore emulator | 11 of 11 |

**Read:** every product hunk. Quick, Regular and More time are 1.5, 2 and 3 times the careful time; a game saved by its
seconds is read as Regular up to 45 and More time from 60. A page that sends no pace gets the usual one. The follow-up
writes the race's points beside a line-graph room's result only when the room carries the guess rule.

**Planted faults: 14, 13 red.** Ten red in the node tests (the switch shipped on; on without the careful clock; Quick as the
careful time; 30 seconds read as Quick; the clock ignoring the pace; the picker and the length line not folded away; "at
most" ignoring the pace; the generated table stale). Four of the server's lines are green in the node tests and red only on
the emulator: a room made with a pace while the switch is off; the closing cut left at 70% with a pace; the race points
written without the rule; never written. **One green everywhere:** class memory keeping a pace while the switch is off.

**Step 3, changes, two:**
1. With the pace on, a "No clock" round starts with the closing cut off, so one student who never answers holds the round
   open until the teacher ends it. The lane asks this itself. It needs the integrator's ruling before the switch goes on.
2. A test that goes red when class memory keeps or gives back a pace with the switch off.

**Step 2:** the follow-up closes my first change (the live race order in line rooms; red both ways on the emulator). The
second stays as the lane lists it: a finished stamped line game says "graphs completed" after the switch goes off.

**Polish, none new.** Not checked: a live round in a browser with the pace on (no drive of mine: the switches are off and I
read the screens' tests only); the other emulator suites; a screen reader; the full suite (queued on `a2fb415cde72`).

## Twelfth round, 23 December: Plane Space 3, Turn the planes (the screen half)

`slice-patches/PLANE-SPACE-3-TURN.patch` on `claude/lane-build-plane-space` at `fe089b281`. Checksum matches; on my Plane
Space 2 tree the result is `28279800e92f`, the lane's. Mine is the screen: `PlaneSpace.jsx`, `PlaneSpacePicture.jsx` and
`planeSpaceControls.jsx` (both read whole), the stylesheet, the persistence file, the browser check. The grading file and its
tests are another auditor's; I ran them and did not judge them.

| Check | Result |
| --- | --- |
| Switch ledger against Plane Space 2 | exit 0 (against plain main it exits 1, as in round eight; the integrator has that) |
| Lint | exit 0 |
| Switch-off build against main `32a5b9bb4`, fixed stamp | identical, 783 files. **0 bytes on any first load** |
| The two node test files | 19 of 19 |
| The lane's `planeSpaceTurn.mjs`, switch on, 1366x768, keyboard alone then mouse alone | exit 0 |

**My drive, keyboard only, switch on, 1366x768 and 390 wide.** Every action is a button and is reached by Tab in a sensible
order; no sideways scroll at either width; no button under 24 px; each move is said in the status line. Faults:
- **Focus is lost twice.** Press "1 more" on the multiple up to 12: the button turns itself off under the student. Press "Do
  this move": the multiple goes back to 0, the button turns off, and at 1366 focus fell back to the task card. The lane knows
  both and mends them in patch 4; this patch alone has them.
- At 390 wide the picture is above the controls and scrolls off (its top was 187 px above the screen), so a student cannot
  watch a plane turn while pressing the buttons. For the polish lane.

**Planted faults: 8, 4 red** (the multiple not put back after a move; a multiple being tried not turning the picture; Start
over keeping the moves; the status not saying the move). **Green, four:** the rows sent with the moves; no limit on the
number of moves; choosing another plane keeping the multiple; a plane offered as its own partner.

**Changes, three:**
1. The two focus losses. Met if patch 4 lands with this one; then say so in the order of landing, and do not turn the switch
   on between them.
2. A check that the 41st move is refused on the screen with its words.
3. A check that what is sent is the list of moves and nothing else, red when anything is added (the header of the browser
   check says it checks this; with the rows added it stayed green). The other two greens (choosing a plane, the partner) I
   leave to the lane's judgement; the grader refuses a bad move.

Not checked: the grading half; a secure Test (the lane says Pre-Flight refuses the tool in one-try sections until the words
are reworked); a screen reader's speech; dragging in the picture (Turn has none); the full suite.

## Thirteenth round, 23 December: a question opens in place (polish fixes lane)

`slice-patches/QUESTION-OPENS-IN-PLACE.patch` on `claude/lane-polish-fixes` at `632132580`. Checksum matches; on main
`5f52032a5` the tree is `d96c540e45e5`, the lane's. **No switch: it changes where a question opens for every student on a
laptop**, when the tool's file arrives more than 1.5 seconds late.

| Check | Result |
| --- | --- |
| Switch ledger | exit 0 |
| Lint | exit 0 |
| First load, exact gzip bytes, main then the patch | sign-in 136,886 then 136,884; **student 707,582 then 707,649 (+67)**; teacher 821,357 then 821,422 (+65). Within baseline. The lane's count is the same |
| `questionOpensInPlace.mjs`, the real student app on the sandbox, 1366x768, 1920x1080, 390x844 | exit 0 with the patch (10 lines); **exit 1, 4 findings, on plain main** with only the check added |

**Read, both hunks.** The page keeps aiming at the question while a loading line is still inside the stage, looking again
every 1.5 s, then one more 1.5 s after it has arrived. A wheel, touch, key or pointer press by the student stops it at once,
as before. Nothing of grading, saving or a secure Test's way out is touched; it only scrolls. If a tool never finished
loading the page would look again every 1.5 s until the student moves or leaves the question: cheap, and I count it no fault.

**Planted faults: 5, 4 red:** aiming stops after 1.5 s again (4 findings); the loading line not marked (the model's top 133 px
above the screen at 1366x768); aiming kept after the student scrolled; the Work View's loader not watched. **Green:** no
extra moment once the tool has arrived.

**Change, one, small:** a check that goes red without the extra moment, or the line taken out if nothing needs it.

Not checked: my own drive beyond running the lane's check clean, with each fault and on main; a real slow Chromebook; a
screen reader; the journeys workflow the patch adds the check to; the full suite (queued here; the lane's is running).

### The second cut, `72cb22cef75c`: the check owed is made

Lane branch at `1c3b96be0`. Tree `39760e9cbefc` matches; against the first cut only `questionOpensInPlace.mjs` differs (+23,
-3), so the product code and the first-load count are as above. Ledger 0. The check: exit 0 clean; with the extra moment
planted out, exit 1 ("the question's head at 103 px, -57 px after it grew"). **5 planted faults, 5 red.** My queued suite now
runs on this tree.

## Fourteenth round, 23 December: one student's answer sent as the next student's (Live Challenge lane)

`slice-patches/LC-SHARED-DEVICE.patch` on `claude/lane-live-challenge-game-design` at `a68584dba`. Checksum matches; on main
`06dfdc163` the tree is `ae2f4d02481d`, the lane's. **No switch: a fix, on main, outside the LC-19 patches.**

**The fault, reproduced here on main's own `src`** with only the lane's driver added (`liveChallengeSharedDeviceQa.mjs`: the
real server code on the Firestore emulator, the real student screen on a harness page, one browser profile):

| On main's code | What happened |
| --- | --- |
| Ana locks in a choice with her connection down, leaves; Ben opens the same round and presses nothing | an answer is sent as Ben and **accepted**; the server holds an answer of Ben's; Ben's round shows as answered; Ana's own answer is never sent as hers |
| Ana's result on screen | Ben sees it |
| The rush queue | 1 sent as Ben, accepted ("hit") |
| The Graph the Line queue | 1 sent as Ben, accepted ("correct") |
| Ana's unfinished algebra step | Ben's round opens with it, and at the buzzer it is sent as Ben's |

15 of 20 checks fail on main; **20 of 20 pass with the patch.** The browser asked only this machine (12,458 requests, 0
elsewhere). I read the driver's first scene: it does what it says. It closes Ana's page and opens Ben's; **it does not sign
out.** By reading main: the kept keys name the room and round only, and sign-out clears nothing of Live Challenge, so a real
sign-out between the two would not prevent it. The driver's first wait (20 s) timed out twice on my loaded machine; I ran it
through from a scratch copy with that one wait at 120 s.

| Check, on the patch | Result |
| --- | --- |
| Switch ledger against main `06dfdc163` | exit 0 |
| Lint | exit 0 |
| The four node test files it adds or changes | 47 of 47 |
| First load, exact gzip bytes, main `06dfdc163` then the patch | **sign-in 136,889 then 137,036 (+147); student 708,657 then 708,778 (+121); teacher 822,788 then 822,873 (+85).** Within baseline. Each needs the owner's yes by number |

**Read, every product hunk.** Every key a live round keeps on the device now names the student as well as the room; a key
that names another student is neither sent nor dropped by this one; signing out, or another account taking over, clears all
of it. The recap's own answers and the sound settings are under other names and stay. Nothing in grading or the server.

**Planted faults: 14, 14 red** (each key back to the room alone; marks that could run into each other; another student's
waiting answer dropped; each of the three clearing places; each round not told who the student is).

**What changes for a student, for the owner:** an answer still unsent when its student signs out is now dropped, where
before it stayed on the device (and could go out under another name); and a page reloaded onto this build in the middle of
a round forgets an unsent answer kept under the old key.

Not checked: a real sign-out and sign-in between two students in a browser; the production build (the driver runs a
development server; the fault is in how keys are named, which a build does not change); the repository's whole-game
drivers; the full suite (queued here).

### The second cut, `139ed7d82d56`: the driver only

Lane branch at `cc0ec7a66`. On main `06dfdc163` my tree is `ac97d83bd372`. Against the cut above, one file differs,
`liveChallengeSharedDeviceQa.mjs` (+18, -9): the first wait is 120 s, a scene that throws ends its room, rounds are 180 s.
No product line differs, so the reproduction, the read, the first-load count and the 14 planted faults stand. Ledger 0. I
did not run the new driver again. The full suite runs here on this tree.

### A note on full suites, 05:05Z

My container restarted at about 05:02Z and ended the suites I had chained; none of them gave a count. They run again, one at
a time, in the integrator's order: LC-SHARED-DEVICE `ac97d83bd372`; QUESTION-OPENS-IN-PLACE `39760e9cbefc`; Plane Space
`b67f8c7e1896` (patches 1 to 4 together); Live Challenge `a2fb415cde72` (LC-19 steps 1, 2, 3, LC-23 and the follow-up
together); SV-2g `7b0bf3998979`; the secure-Test warning `977751518f45`. FL-1's suite is audit four's. The integrator's
rule from here: where a lane's full run on the exact tree is clean and written down, a TAKE need not wait for a second
local run, and CI is the second run. Where I rest on that, the row says whose run it is.

## Fifteenth round, 23 December: Plane Space 4, Fit

`slice-patches/PLANE-SPACE-4-FIT.patch` on `claude/lane-build-plane-space` at `e617060d6`, which the lane calls final for
reading while its full run goes on. Checksum matches; on my Plane Space 3 tree the result is `ebe9a111e914`, the lane's.
Every product hunk read (six files, one new: `planeSpaceSound.js`).

| Check | Result |
| --- | --- |
| Switch ledger against Plane Space 3 | exit 0 |
| Lint | exit 0 |
| Switch-off build against main `32a5b9bb4`, fixed stamp | identical, 783 files. **0 bytes on any first load** |
| `tests/tools/planeSpace*.test.mjs` | 44 of 44 |
| `planeSpaceScreen.mjs`, `planeSpaceFit.mjs`, `planeSpaceTurn.mjs`, switch on, 1366x768 | exit 0, each |

**My drive, keyboard only, switch on, 1366x768 and 390 wide, as practice, exit ticket (DOL) and Test.**
- Focus stays on "1 more" when the multiple reaches 12 and on "Do this move" after a move (both now say unavailable and
  keep focus). **The focus changes on patches 2 and 3 are closed here.**
- At 1366x768 the whole tool is on screen, Submit's foot at 539 of 768. No sideways scroll at either width.
- Exit ticket and Test: the meeting reads "withheld", the dot is off, the picture's label says nothing of how the planes
  meet, and after a move the count of letters alone is not said. Build it shows "What you have built" and the equations.
- **One line left, in Turn the planes only:** before the first move the tool still says "All three planes meet in one
  point. Each move keeps that point where it is." in an exit ticket and a Test. It is the task's own premise (the title
  line says the same), not a verdict on the student's work. The ruling's words were "everything that tells how the planes
  meet", so the integrator should say whether this line may stay.

**Planted faults: 6, 3 red** (a drag measured against the planes on screen; sound on from the start; sound playing while
off). **Green, three:** in Turn, the count of letters alone said after a move where verdicts are withheld; the same count
shown before any move there; the picture a fixed 430 px (harmless at 1366x768, where the check looks; it is the shorter
window the rule is for).

**Changes, two:**
1. Turn the planes driven in a withheld role, red when the count of letters alone is said or shown there. The lane says
   itself that Turn was not driven on an exit ticket; the ruling asked for planted faults at each place.
2. The ruling above on Turn's opening line, and the code to match it.
Smaller, the lane's to judge: a fit check at a shorter window, so the picture's height rule is held by a test.

Of the checks owed on patch 3: the 41st move, what is sent, the partner and the multiple are in this patch's checks by the
lane's account; I ran those checks clean and did not plant those four again.

Not checked: the lane's fourteen planted faults (I planted my own six); the sound itself by ear; themes and forced colours
beyond the lane's check passing; a screen reader; a real Chromebook; patches 5 to 7; the full suite.

### The second cut, `1a335c55f882`: both changes made

Lane branch at `d8cfb2882`. Tree `8c4224aa3c08` matches. Against the cut above: one line of `PlaneSpace.jsx` (where verdicts
are withheld, Turn opens with "Choose a plane and make a move." in place of the sentence about one point) and 34 lines of
`planeSpaceScreen.mjs`. Ledger 0, lint 0, switch-off build identical to main `32a5b9bb4`. The screen check: exit 0 clean;
with the count said after a move where withheld, exit 1 ("dol, after a move: no count of letters alone"); with the count
shown before a move, exit 1. My drive again, exit ticket and Test, both widths: no word in the tool or the label tells how
the planes meet, before or after a move; focus held. **6 planted faults, 5 red;** the sixth (a fixed 430 px picture)
overflows nothing at the sizes the lane measured by hand, and the lane records the gap: the fit check runs at 1366x768 only.

The opening line was changed ahead of the integrator's answer; if the answer is that the premise may stay, that one line
goes back and needs no new audit beyond its own check.

### The final cut, `f2e2618de3be`, after the integrator's ruling

The ruling, as the lane relays it: Turn's opening sentence may stay in a secure Test and a DOL, being the task's premise;
what stays held back is anything that changes with what the student has done. Lane branch at `c170a1421`. Tree
`b67f8c7e1896` matches. **Against the first cut I read (`e6d92a531952`) the tool's files are identical;** only
`planeSpaceScreen.mjs` differs, +38 lines. So the build, the read and my drive of that cut stand. Ledger 0, lint 0; the three
browser checks exit 0; my two green faults are red (the count said after a move, the count shown before one, each "dol: no
count of letters alone"). **6 planted faults, 5 red**, the sixth as said above. The cut `1a335c55f882` is superseded.

## Sixteenth round, 23 December: the places set's landing cut on main `e9327740c`

The lead asked for a check that the landing cut is what was audited. `slice-patches/landing/` on
`claude/lane-student-view-places` at `eecc1ce22`: 31 patches in 8 groups (SV-0 and TV-1 are out; main has them).

| Check | Result |
| --- | --- |
| Each file's sha256 against the lane's README | 31 of 31 match |
| Each patch against my own copy as read (the places closing cut, SV-M `c7b807ba`, SV-2g `46c7829e`), every file section outside `docs/plans/switch-ledger/src/`, blob ids and hunk positions set aside | 9 are the same bytes; **in the other 22 nothing differs outside that folder.** Six carry a mail trailer (base commit, git version) my copies had; that is not content |
| Applied in order on main `e9327740c`, tree after each against the README | 31 of 31 match; end tree `bab6823b0d16` |
| Switch ledger after each patch, against the end of the group before | exit 0, 31 of 31 |
| Switch-off build after each of the 8 groups against main `e9327740c`, fixed stamp | identical each time, 784 files, none differing |
| Lint, on the end tree | exit 0. First-load budget: within baseline |

**Confirmed: it is the set I took, with only ledger records cut again. My verdicts stand (TAKE each).** I did not read the
new ledger records' words one by one; the ledger accepts them. I ran no browser check and no suite on this base (the lane
reports 480 of 480 and has a suite running); the switch-on first-load count (+30,645 on the earlier base) was not measured
again here.

### The landing cut again, on main `e9327740c` with FL-1 on it (lane at `0c36bdca0`)

FL-1 lands first, so groups 1 to 8 were cut again on tree `a22517f78a15`. Checked the same way: 31 of 31 checksums match the
README; 17 files are the same bytes as at `eecc1ce22`, and outside `docs/plans/switch-ledger/src/` none of the 31 differs
from the file confirmed there (so none from the patches as read). Applied in order on my FL-1 tree: 31 of 31 trees match,
the eight group trees included, end tree `bda409ebaf27`. Ledger 0 after each patch against the group before. Switch-off
build after each of the 8 groups against my build of the FL-1 tree: identical, 784 files. Lint 0; first-load budget within
baseline. **Confirmed; verdicts stand.** Group 9 (`91-SV-4-4-first-load.patch`) the lane holds until its counts are in; I
have not read it. No browser check or suite of mine on this base.

### The landing cut a third time, on main `c9734b4b6bbe` (lane at `235de3542`)

Main moved (FL-1 is in it) and group 1 stopped applying, so all nine groups were cut again: 32 patches.

- **Checksums:** 32 of 32 match the README.
- **Same content:** outside `docs/plans/switch-ledger/src/`, groups 2 to 8 are line for line the files confirmed at `eecc1ce22`
  (my script, mail trailers set aside). Group 9 is line for line the screens lane's `1bff40b81537`.
- **SV-M is a new file,** `9a126d51467e`, and I read it: `vite.config.js` (3 lines moved) and the switches table (2 rows moved).
  Both files, sorted, equal main's. `slice-patches/make-room.mjs` now also lifts the imports that stand right below the run
  in `vite.config.js`; run on main `c9734b4b6bbe` it gives this patch exactly.
- **Trees:** applied in order on main `c9734b4b6bbe`, 32 of 32 match the README; after groups 1 to 9: `61c243e5e953`,
  `7946a0cf933f`, `d2ac4b361650`, `de73a49c4bf7`, `6d9b3d998c6c`, `ac1aea526f23`, `4c5cde7549c3`, `661dd5dc0d09`, `86cdc22228d8`.
- **Ledger:** 0 after each patch against the group before.
- **Switch-off build** after each of the 9 groups against my build of main `c9734b4b6bbe`: identical, 784 files.
- **Lint** 0 and first-load budget within baseline on the end tree.

**Groups 1 to 8: confirmed; verdicts stand.** Group 9 (SV-4-4) is judged in its own round below.

One thing for whoever lands them: the ledger passes group by group, each against the group before. Run once over all nine
against main it exits 1 (38 hunks with no box, 189 recorded hunks gone), because each group's records are cut for the tree
it lands on. So the groups must land one at a time, in order, not as one pull request.

Not done on this base: the browser checks and a full suite (the lane's are running).

## Seventeenth round, 23 December: FL-1, bytes off today's student Home (screens lane)

`claude/lane-student-view-screens` at `c8eaf516f`. Two files: the cut that was gated (on main `44403d0d1`) and the cut to
land (on main `e9327740c`). Both checksums match; both trees match the lane's. Between the two, section by section, only the
ledger record for `App.jsx` and one line of `studentOpenPaths.test.mjs` differ: the product code is the same. **Not behind a
switch: the build changes for everyone.** Checks below are on the cut to land.

| Check | Result |
| --- | --- |
| Switch ledger against main `e9327740c` | exit 0 |
| Lint | exit 0 |
| The three test files it changes | 35 of 35 |
| First load, exact gzip bytes, main `e9327740c` then the patch | sign-in 136,886 then 136,842 (44 fewer); **student 708,689 then 701,728 (6,961 fewer)**; teacher 822,801 then 815,893 (6,908 fewer). The lane's 701,728 is the same |
| `studentResultUpNext.mjs`, the result page at 1366x768 and 390x844 | exit 0, all scenes clean |

**Read, all three product hunks.** `frameworkLabels.js` writes its four keys out instead of importing the exam registry (a
test holds the keys to the registry's). The result page now works out the skill for "Practice this skill" itself, from the
same assignment, question and section App used; App hands it the three and a handler that takes the skill's code. The
button shows under the same conditions as before. No grading, no stored data, no secure Test screen.

**Planted faults: 8, 7 red** in the node tests (a label under the wrong key; the button offered with no skill; no skill
handed on; a whole assignment sent with its section; the wrong question; the exam registry brought back to Home; the skill
not handed to My Math Path). In the browser check, "no skill handed on" and "button never offered" are each red (laptop and
phone). **Green, one:** the page working the skill out when App gave no handler; App always gives one, so no student can
reach it. Nothing owed.

Not checked: the lane's before-and-after walk and its picture that followed build order; the other shared walks it lists
(one of which it says fails the same on main); Firestore reads (none by reading); a real Chromebook; the full suite on this
cut (queued here).

## Eighteenth round, 23 December: SV-4-4, the new view's first load (screens lane; the places lane's group 9)

The landing file `2ea8fc462359` on groups 1 to 8 (tree `661dd5dc0d09`, main `c9734b4b6bbe`) gives tree `86cdc22228d8`, as
the README says. Outside `docs/plans/switch-ledger/src/` it is line for line the screens lane's `1bff40b81537`. Behind
`NEW_STUDENT_VIEW`, which stays off.

**What it does, as read (every product hunk).** With the switch on, three things leave the first load: the screen a
student works an assignment in (App's `assignmentWorkspaceView.jsx` becomes a small file that fetches it as soon as Home
is on the page), the Recovery panel App makes for an assignment's page (fetched with that page), and Home's later parts
(TEAMS's number, an open Late Pass's words, class celebrations, the build stamp: one file fetched after Home is drawn).
The assignment page's words move to `studentNextPage.js`, and the tabs and the Late Pass step to
`StudentNextListParts.jsx`, both moved whole. What saves an answer stays in the first load. No grading rule, stored
field or server file is touched. The screen's maker uses no hooks, so drawing it inside a component moves no state.

| Check | Result |
| --- | --- |
| Ledger against the group before | exit 0 |
| Lint, on the end tree | exit 0 |
| Switch-off build against my build of main `c9734b4b6bbe` | identical, 784 files |
| Its own and neighbouring tests (11 files) | 135 of 135 |
| The lane's `newStudentViewScreens.mjs`, on my harness | exit 0 |
| First-load budget, switch on | within baseline |

**First load, exact gzip bytes (level 9), my builds:**

| Build | Sign-in | Student Home | Teacher Home |
| --- | --- | --- | --- |
| main `c9734b4b6bbe` (and all nine groups, switch off) | 136,838 | 702,519 | 816,686 |
| switch ON, groups 1 to 8 | 137,010 | 733,287 | 807,235 |
| switch ON, with SV-4-4 | 137,160 | 703,215 | 787,772 |

So with the switch on the student's first load is 696 bytes over today's (30,768 before this patch), sign-in is 322 over
(150 of them this patch's), and the teacher's is 28,914 under. Nothing changes while the switch is off. The lane's own
figures (702,435 and 703,126) differ from mine by under 100 bytes each; the difference between them is the same to 5 bytes.

**Driven in Chromium on the switched-on harness, keyboard only, 1366x768 and 390 wide, and beside the tree before it:**

- Home draws whole; the build stamp joins it a moment later. With the later file blocked Home still shows its three cards
  and the assignment opens.
- Continue from Home at 1366 (10 Tab presses, Enter): the question is up in 0.3 to 1.6 s. At 390 the row opens the page
  (focus on its heading), then Continue opens the question. No sideways scroll. Back returns to where the student was,
  focus on the heading. The same before the patch.
- The screen's file slowed by 6 s and the button pressed at once: the whole app shows "Loading your MathMaster
  workspace…" until it arrives, then the question. The question's own code slowed the same way does this before the patch.
- The screen's file blocked: Home is whole; pressing Continue gives the app-wide "MathMaster was just updated" panel; one
  Tab reaches "Load the new version", which brings the app back. Again the same as the question's own code before the patch.
- An assignment page with a second try (student 910982): the Recovery panel is there at 1366 and inside "Second chances"
  at 390, focus on the heading. With the panel's file blocked the page says "This screen could not load" with Try again in
  the page's place, the bar and rail still there: the same screen the page's own code gives before the patch.

**Faults planted: 21, of which 19 red.** Red: the panel never kept; the panel fetched with the switch off; the
switched-off result page wrapped; the new page not wrapped; the prefetch not asking; preview lost (two ways); the last
student's Late Pass uses shown to the next; the Late Pass read before Home paints; the TEAMS listener never released;
TEAMS never asked; the build stamp or the Late Pass rules back in Home's first load; the button's words drifting; the
Practice Skill button shown with no skill, or sending none; either swap left out of the build; class celebrations dropped.

Green, two:

1. **The screen chosen again on a later draw** (`const Screen = here || Later` in place of `useState`). The file's own
   comment says it is chosen once "so what the student typed is never mounted again"; no test holds that. **Change owed:
   one test that fails when the choice is made on every draw.**
2. The screen's `import()` with its switch check taken out. Harmless as far as I can see: nothing reaches it with the
   switch off, and the switch-off build comparison is what holds that.

**Verdict: TAKE WITH CHANGES, switch off.** One test (item 1), which may come in a later patch. It waits on a clean full
suite on tree `86cdc22228d8`; the lane's is running and I have run none on this base.

**Not checked:** a production build in a browser (the drive used the dev harness with the same swaps); the lane's other
browser checks (480 by its count; I ran the screens one); the teacher's preview of an assignment with the switch on,
which now waits for the same file (held by a test, not driven); the lane's 35 new ledger records, word by word.

### SV-4-5, the test owed (screens lane at `77442f376`)

`23a800ab2fca` on `86cdc22228d8` gives `b65914de8d58`, as the lane says. One file, `tests/platform/studentHomeFirstLoad.test.mjs`
(+31, -1); no product line. Ledger 0, lint 0. With the real line the file passes 8 of 8, three runs of three; with my
fault (`const Screen = here || Later`) its fifth test is red, three runs of three. The five files of the new view's Home
and screens pass 63 of 63. **The change asked of SV-4-4 is closed; SV-4-4 is TAKE.**

The lane's own note, which I did not test: in React's production build the held draw begins again, so today the fault
would not lose a student's typing; the line guards against a later React. Not run: the full suite with this patch.

The places lane's counts on `86cdc22228d8`, as it reports them: full suite 22,386 tests, 22,384 pass, 0 fail, 2 skipped;
its browser driver 480 of 480.

## Nineteenth round, 23 December: LC-19 step 3 follow-up (Live Challenge lane)

`6b06592a1a4e` on my tree of the five patches before it (`a2fb415cde72`, main `3c11bfcef`) gives `21346b641f71`, as the
lane says. Behind `LIVE_CHALLENGE_PACE`, off.

Read: a "Still working (n): names" line beside End Round Now in a No clock round; the host's hint says what ends such a
round; a student who has answered reads that the class is still working and the round has no clock; the student's bar is
calm while there is no deadline; and the class-memory test I asked for.

| Check | Result |
| --- | --- |
| Ledger against the patch before, and against main | exit 0, exit 0 |
| Lint | exit 0 |
| Switch-off build against main `3c11bfcef` | identical, 783 files |
| First-load budget | within baseline |
| Its tests (three files) | 35 of 35 |

**Faults planted: 18, of which 16 red.** Red: the old alarm line back; the calm bar, either sentence, the host's hint or
the teacher's line shown without the switch; the No clock words never shown; the line listing students who finished, or
who never joined; the "(no signal)" mark dropped; the count of "and n more" wrong; a round called No clock while its
closing countdown runs, or for any room; the hint when everyone has answered; the inner class-memory guard out.

Green, two:

1. **The teacher's "Still working" line shown in a clocked round** (the `roundHasNoClock(room)` check taken off the line
   in `LiveChallengeTeacher.jsx`). **Change owed: one test.**
2. The outer class-memory guard alone, as the lane says: the inner one still drops the pace. With both out the new test is
   red. Not a fault.

Both changes I asked of step 3 are closed: the ruling on No clock is carried out, and the class-memory test exists.

**Verdict: TAKE WITH CHANGES, switch off.** One test (item 1), which may follow. The three new sentences are the owner's
to read. Where this patch and LC-PACE-RACE-BANNER meet on one line, the lane says to keep the banner patch's line; I
agree, and with that line this patch's own calm-bar check is no longer needed.

**Not checked:** a No clock round in a browser. The lane played one before the bar fix with a script it did not keep; I
drew the bar alone in a browser for the banner patch below, not this one. My full suite on this tree is queued.

### The test owed, made: LC-19-STEP-3-LINE-TEST

`23d6c790a11e1170e510f8ee19947a0daec6050723dd0920c55f1f31a5b8dadb` on my tree of the step 3 follow-up gives
`99990997e0bf`, as the lane says. The choice to show "Still working" only in a No clock round moves from the teacher's
screen into `StillWorkingLine` itself (it now takes the room and the stage), and `liveChallengePace.test.mjs` draws it.
The condition is the same three parts as before, in a new place.

- Tests 13 of 13. Lint 0. Switch-off build identical to main `3c11bfcef`.
- Five faults, each red (1 test): shown in a clocked round; shown in a question set; shown outside a round; not shown
  while paused; never shown.
- Ledger: exit 0 against the follow-up's base and against main. **Exit 1 against the follow-up alone**, because this
  patch re-records two of the follow-up's hunks. So the two land together, in order.

**The change is made.** The lane's full suite on this tree, as the lane reports it: 22,165 tests, 22,163 pass, 0 fail,
2 skipped; none of mine. Not looked at in a browser, by the lane or by me.

## Twentieth round, 23 December: LC-PACE-RACE-BANNER (Live Challenge lane)

`b3c771e83b68` on main `2e9ff54b9927` gives `ef8bf3c00af5`, as the lane says. No switch: students will see it.

One product line, in `LiveChallengeStudent.jsx`: the alarm look now also needs a deadline (`endsAtMs > 0`). On main a
Pace Race has no deadline until its closing countdown, the time left is worked out as zero, and "ten seconds or less"
is true from GO.

| Check | Result |
| --- | --- |
| Ledger | exit 0 |
| Lint | exit 0 |
| Its tests (three files) | 19 of 19 |
| The same tests with main's screen file put back | 2 fail: the fault, and the one older test that pins the line |
| Faults planted | 5 of 5 red: alarm whenever there is a deadline; never; after time is up; the pulse without the red; at thirty seconds |

**In Chromium, 1366 and 390 wide,** the real `ChallengeRound` drawn alone on an untracked page (removed after): on main a
Pace Race with no deadline has the red bar and the pulsing clock; with the patch it is the calm blue bar, no pulse. With a
closing countdown 25 s away it is calm, 8 s away it is red and pulsing. A timed round is calm at 45 s and red at 8 s on
both.

**First load.** The changed chunk is in no first load (115,198 to 115,204 bytes raw). As built, the first loads read 4,
53 and 63 gzip bytes more (sign-in 136,886 to 136,890; student 708,689 to 708,742; teacher 822,801 to 822,864). With hash
names set aside the three are identical to the byte, raw and gzip: the difference is only how the new file names
compress. Earlier small counts on this page for fixes with no switch are as-built too, and carry the same kind of noise.

**Verdict: TAKE.** Full suite: the lane's own run on this exact tree, as the lane reports it (22,167 tests, 22,165 pass,
0 fail, 2 skipped); I ran none.

**Not checked:** a whole Pace Race played in a browser; my page drew the bar with a made-up question, not a game. The
conflict notes against pull request 936.

### The second cut, to go on after pull request 936 (lane at `571c540ce`)

`41f5ae800a2d` replaces `b3c771e83b68` so that it applies after LC-SHARED-DEVICE without a hand merge. Its base, rebuilt
here by merging the pull request's head `d75313dfef4f` into main `c9734b4b6bbe`: tree `8656b217544f`, as the lane says
(that head's tree is `4873b50e687f`, the one I checked for the CI fix). Applied: tree `2e55898a5472`, as the lane says.

- The added and removed lines in `src` and `tests` are the same 53 as in the cut I took; only context and the ledger
  record differ.
- Ledger against the merge: exit 0. Against main alone: exit 1, as the lane says, because the two patches touch
  neighbouring lines. **So it lands after 936, not before.**
- Its tests 19 of 19; with the base's screen file put back, 2 fail (the fault and the test that pins the line). Lint 0.

**The TAKE stands for this cut.** Not repeated on it: the look in a browser, the five planted faults, the byte count.
The lane's full suite on it was still running when I read it; none of mine.

## Twenty-first round, 23 December: LC-SHARED-DEVICE-CI-FIX (Live Challenge lane)

Asked by the integrator: pull request 936 (LC-SHARED-DEVICE) was red in CI on `liveChallengeChoiceKeyboard.mjs`. The fix
`a159f8733974` on the pull request's head `a2a7c7f78f94` gives tree `4873b50e687f`, as the lane says. The pull request's
product lines are line for line the ones audited as `139ed7d82d56`.

- **Test-only:** one file, `tests/browser/liveChallengeChoiceKeyboard.mjs` (+13, -7). It reads the saved answer under the
  name with the student in it, and "nothing is locked in" now means no saved answer under any name.
- **Run here in Chromium, both sizes:** with the pull request's old file the driver fails CI's two checks ("Lock In
  submitted choice 2", laptop and phone); with the fix it exits 0.
- **The changed checks test something.** Fault planted: an answer saved on a key press with no Lock In. The fixed file
  fails 6 checks; the old file fails none of those. Second fault, the student taken out of the app's key: red.
- **Nothing weakened:** each changed check is the same or stricter.
- Lint 0, ledger 0.

**Verdict: TAKE.** Not run: the full platform suite on this commit.

## Twenty-second round, 23 December: Plane Space 5, the teacher's side (the screen half)

`6d081171ab62` on my tree of patch 4 (`b67f8c7e1896`) gives `e43b3cb7b34e`, as the lane says. Behind `PLANE_SPACE`, off.
Mine is the screen: `PlaneSpace.jsx` (a "For the teacher" note under the buttons), `planeSpace.css`,
`planeSpaceToolLoader.js` (the lab sample names its planes A, B, C), and the browser page and check. Pre-Flight, the
authoring contract, View Student Work and the maths are audit ten's; I read them only as far as the screen uses them.

**As read.** The note is drawn when the question engine says the viewer is a teacher: a teacher's preview that is not
"view as student", or a repair preview. A student's run and a teacher viewing as a student get nothing. The note has no
live region, so a screen reader is not interrupted by it. It names no answer: it says the item has no key and how the
server marks it.

| Check | Result |
| --- | --- |
| Ledger against patch 4 | exit 0 |
| Lint | exit 0 |
| Switch-off build against main `32a5b9bb4` | identical, 783 files |
| First-load budget | within baseline |
| Its node tests (four files) | 43 of 43 |
| The lane's four browser checks, on my harness | all exit 0 |

**Driven in Chromium, switch on, 1366x768 and 390 wide, Build it and Turn the planes:**

- A student in practice, in an Exit Ticket and in a Test: no note, at either size.
- The teacher's preview: the note is there, 93 px tall at 1366 and 150 to 169 px at 390, no word cut off, nothing
  scrolling sideways. It makes the tool 24 px taller (Build it) and 45 px taller (Turn) at 1366.
- **Fit at 1366x768:** with the tool scrolled up under the app's bars, as the lane's own fit check places it, every
  control and the whole note are inside the room the bars leave (207 or 183 to 703), for both items at rest. The lane
  warned it might not fit; at rest it does. Not measured: Turn at its fullest (seven moves and a multiple being tried)
  in the teacher's preview.
- Keyboard: 30 Tab presses from the tool reach every control and leave it once, as for a student; the note takes no
  Tab stop.

**Faults planted: 6, of which 4 red, and those only in the browser check.**

| Fault | Node tests | `planeSpaceFit.mjs` |
| --- | --- | --- |
| The teacher's note shown to a student | green | red |
| The note never shown | green | red |
| The two items' words swapped | green | red |
| View Student Work not named | green | red |
| The lab sample back to a list of lists | green | green |
| The note's box style lost | green | green |

1. **Change owed: a test in the platform suite that a student's screen never carries the teacher's note, and a teacher's
   preview does.** Today only `tests/browser/planeSpaceFit.mjs` holds it, and no workflow or script runs that file: it
   is run by hand.
2. The lab sample's shape: harmless as far as I can see. The tool reads a list or names, the sample is used only by the
   tools lab in memory, and the stored item has its own test against a list inside a list.
3. The box style: a look, not a rule. No change asked.

**Verdict, screen half: TAKE WITH CHANGES, switch off.** One test (item 1), which may come in a later patch. The note's
two sentences are new words for the owner.

**Not checked:** the teacher's preview inside the signed-in app (the lane did not render it either; the page here is the
harness with the teacher's scope); the note in the dark theme and high contrast; View Student Work on a screen;
everything on audit ten's side. I ran no full suite on this tree.

### The test owed, made in patch 6

PLANE-SPACE-6-SERVER, `1cba3a22311efa63c769e61ebb02fa9b1784354ce3d55faf2e14b4bf1414e856`, on my tree of patch 5 gives
`c57f11428ea8`, as the lane says. It has no screen file; the rest of it (a server declaration, three integration files,
one tools test) is audit ten's and I did not read it. Mine is `tests/platform/planeSpaceTeacherNote.test.mjs`, which is
in the platform suite.

- 3 of 3 on the real code. Ledger against patch 5: exit 0. Lint 0.
- The note shown to everyone: 3 of 3 red. Never shown: 2 of 3 red. Shown to students and not to teachers: 3 of 3 red.

**The change is made. Plane Space 5's screen half is a TAKE once patch 6 lands with it.** The lane's full run on patch
6's tree, as the lane reports it: 22,140 tests, 22,138 pass, 0 fail, 2 skipped; none of mine.

## Twenty-third round, 23 December: ROW-405, an exit ticket with its timing off (the screen side)

`c26a28e85a73` on main `c9734b4b6bbe` gives tree `7c23ac12197a`, as the lane says. One condition in
`functions/shared/sectionDeadline.mjs`, a file the browser also loads, and one new test file. There is no switch.

**As read.** The browser uses the changed function in one place: when a student has typed an answer and not sent it,
`App.jsx` stores a checkpoint with the time the server should hand it in. With timing off, that time is now the lesson's
final deadline, not the exit ticket's close. No screen file changes.

| Check | Result |
| --- | --- |
| Ledger against main | exit 0 |
| Lint | exit 0 |
| Its tests | 4 of 4 |
| First-load budget | within baseline |
| Build against main | differs, as it must (no switch) |

**Exact first-load bytes (gzip, level 9), main to patched:** sign-in 136,838 to 136,836; student Home 702,519 to
702,535 (+16); teacher Home 816,686 to 816,705 (+19). With hash names normalised the content is +0, +11 and +11.
**The owner's yes is needed for +16 on a student's first load.**

**Driven in Chromium on the browser harness, new view and today's view, 1366x768 by keyboard and 390 wide.** The harness
runs the real deadline code. I added an option to my own copy of the fixture to turn one exit ticket's timing off; it
is not in the patch and not on my branch. A student types a wrong answer in the exit ticket and does not send it; the
deadline job then runs 15 minutes later, after the bell.

| | main | with the patch |
| --- | --- | --- |
| Timing on | Handed in at the exit ticket's close; the question is used up, marked expired | The same |
| Timing off | **The same as on: handed in, used up, expired** | Untouched: no record, the answer waits for the lesson's final deadline |

- The fault is real on main and gone with the patch; timing on is unchanged.
- **The lane's own "not walked" point, walked:** five minutes after the bell, with timing off, the exit ticket is open
  on the page on main and with the patch, in both views; Submit by keyboard works and focus goes to the next button.
  With timing on the page says "Time is up for this exit ticket" and has no Submit.
- Same results at 390 wide. No page errors.

**Faults planted: 3, all red.** The fix taken out: 3 of 4 fail. Timing not set read as off: 1 fails. No exit ticket ever
closing on its own window: 2 fail.

**Verdict, screen side: TAKE.** It needs the owner's yes (a change for every school, and +16 bytes) and a functions
deploy.

**Not checked:** the server side (audit four's): that every teacher close, early opening and reopening turns timing
on, which the patch relies on; the rules; the emulator; a real server. Whether a Submit after the bell is accepted by
the real server. Grades already made final this way. I ran no full suite on this tree.

## Twenty-fourth round, 23 December: SUBMIT-STAYS-READY, polish walk row 499 (the screen side)

`b04d7e50c85a` on `5e709c6d28ac` gives tree `f7d08c201d6d`, as the lane says. One product file, `src/QuestionEngine.jsx`
(+23 -1): a question dealt again from the same numbers no longer resets the engine. With it, a browser check, its page,
a CI step that runs the check, and the line in `pass3BrowserDriversInCi.test.mjs` that holds the step in place. No
switch. The engine's reasoning is audit ten's; mine is what a student sees.

| Check | Result |
| --- | --- |
| Ledger against the base | exit 0 |
| Lint | exit 0 |
| `pass3BrowserDriversInCi.test.mjs` | 34 of 34 |
| The lane's browser check, patched | exit 0, 38 checks |
| The same check with the base's engine file | exit 1, 6 fail |
| First-load budget | within baseline |

**Exact first-load bytes (gzip), base to patched:** sign-in 136,839 to 136,832; student Home 702,508 to 702,520;
teacher Home 816,672 to 816,679. With hash names normalised all three are unchanged: the engine is not in the first
load. **0 bytes of content.**

**Driven in Chromium, today's view, 1366x768 by keyboard and 390 wide**, a student on a question with their own
numbers, a full answer typed:

| | Just typed | Four seconds later | Enter in the box |
| --- | --- | --- | --- |
| Base | Submit on, Undo on | **Submit gray, Undo gone**, nothing said | No try used |
| Patched | Submit on, Undo on | Submit on, Undo on | One try used, "2 of 3 tries left" |

Focus stays in the answer box throughout, on both. No page errors.

**Faults planted: 3, of which 2 red.**

1. A newer version of the same question never taken: 4 checks red.
2. Sameness judged on nothing: 4 checks red.
3. The reset when the question, the student or the adaptation changes, removed: **green.** On the screen I could not
   make it show a wrong question, because a changed question still compares unequal on the next line. Whether that
   first line is needed at all is the engine's question, so it is for audit ten. I ask no change.

**Verdict, screen side: TAKE when a full suite on this tree is clean.** The lane has not run one and says so. It needs
the owner's yes: no switch, and every student in today's view gets it.

**Not checked:** the new student view (this harness on this base did not draw it); the lane's "shared walks"; other
question types with their own numbers; the engine side. I ran no full suite on this tree.

### The second cut (lane at `224dadffb`)

`95d7958ae83c` on the same base gives tree `671dfbf906f6`, as the lane says. Against the first cut only the browser
check and its page differ (+46 -8); `src` is the same. Ledger 0, lint 0. The check: exit 0, 44 checks. **My green fault
(the reset removed) is now red: 2 checks**, laptop and phone, "the question changed under the same pin". The lane
found the line is needed: without it a question changed after the draft is saved is dealt from the older context. So
the gap was real and is closed.

The verdict is unchanged: **TAKE when a full suite is clean**; the lane says its count will come from a joined tree.

## Twenty-fifth round, 23 December: Plane Space 7, the lesson (the screen side)

Stacked here as the lane says: my tree of patch 6, then the content lane's `SYSTEMS-3X3-LESSON.patch` (`968f4b89dca5`,
checksum matches; applied, not audited by me), then `47aaae9acdef`: tree `952a52b0dfd0`, as the lane says. No tool file.
The real lesson gains a Plane Space block on two questions (Build it on `3x3-d1-cw-1`, Turn the planes on
`3x3-d1-pr-4`); a new browser check walks them; the browser page takes `?lesson=<questionId>`; two node test files.

| Check | Result |
| --- | --- |
| Ledger against the lesson patch | exit 0 |
| Lint | exit 0 |
| Switch-off build against main `32a5b9bb4` | identical, 783 files |
| First-load budget | within baseline |
| Node tests (the lesson, the lesson's own file, teacher side off, the teacher's note) | 26 of 26 |
| The lane's five browser checks on my harness, the lesson one included | all exit 0 |

**Driven in Chromium, switch on, the two real questions, 1366x768 and 390 wide:**

- A student at 1366x768: with the tool scrolled up under the app's bars, every control is inside the room the bars
  leave (232 to 703), for both questions. No word cut off, nothing sideways, at either size.
- Keyboard: 17 Tab stops in the tool, focus never lost inside it. One Turn move on the real system made with the
  keyboard alone (A becomes A - 2C): the preview says the new equation first, the move is logged, focus stays on "Do
  this move".
- **The teacher's preview of the Turn question at 1366x768 does not quite fit:** the last 10 px of the teacher's note
  fall under the bar of support buttons (the note ends at 713, the room at 703). The lane said this might happen. A
  student is not affected. Polish note below; no change asked.

**Faults planted in the lesson's blocks: 4, all red** in the node tests: the Turn item made a Build item (3 fail); the
Build item's goal changed (2); a number of the Turn system changed (2); the block renamed so the tool is never drawn (4).

One thing to know: `tests/browser/planeSpaceLesson.mjs`, like the other Plane Space browser checks, is run by hand; no
workflow runs it. The node tests hold the lesson's blocks; nothing automatic holds the walk.

**Verdict, screen side: TAKE, switch off.** It lands after patch 6 and after the content lane's lesson patch.

**Not checked:** the content lane's lesson patch itself; whether the two questions are the right ones to carry the
tool, and their words (the owner's and the content lane's); the two written reflections beyond the lane's check; the
lesson in the signed-in app; a real Chromebook; a screen reader. I ran no full suite on this tree.

## Twenty-sixth round, 23 December: the polish lane's batch fourteen, four one-row patches

Each applied alone on main `480698680928`; each tree is as the lane says. None has a switch. Each carries one product
change, a browser check, a CI step that runs it and the line in `pass3BrowserDriversInCi.test.mjs` that holds the step.

| Patch | What changes | Ledger | Lint | CI-wiring test | Its browser check, patched | The same with the base's file |
| --- | --- | --- | --- | --- | --- | --- |
| STUDENT-ACCESS-READS-LEFT | `SignInAccess.jsx` (+8 -8) | 0 | 0 | 34 of 34 | exit 0, 14 checks | exit 1, 10 fail |
| REFERENCE-CLOSE-FITS | one style line in each of two sheets | 0 | 0 | 34 of 34 | exit 0, 12 checks | exit 1, 4 fail |
| ONE-UNIQUE-STUDENT | one word on one line of `DistrictAnalyticsView.jsx` | 0 | 0 | 34 of 34 | exit 0, 4 checks | exit 1, 2 fail |
| INSPECTOR-SAYS-WHO-GRADED | `StudentResponseInspector.jsx` (+3 -2) | 0 | 0 | 34 of 34 | exit 0, 12 checks | exit 1, 6 fail |

The browser checks were run on one tree holding all four product changes; each base file was put back alone for the red
run.

**As read.**

- Student Access: the page's words start at the left; "none yet" is drawn as plain words and a real code stays large; a
  class named with its period does not say the period twice; a student's row names a teacher only when it is another
  teacher (always in the admin's list). No stored value is read differently.
- Reference sheet: the Close button may no longer shrink beside a long title.
- Analytics: "1 unique student", "2 unique students".
- Inspector: "Teacher-assigned result" and the Audit History section are drawn only when a teacher has changed the
  grade. With no change, the section and its "Unavailable" are gone. No grade, score or record is touched: these are
  two conditions on what is drawn.

**The SAT sheet, which the lane asked me to look at** (it has no check of its own): opened by keyboard in the Digital
SAT practice test, at 1366x768, at 1366x768 with text at 200%, and at 390. "Close" is inside its button, the button is
79 by 44 and on screen, the title is whole, Enter on Close closes the sheet and focus goes back to the sheet's own
button. **The same on the base**: that sheet's title is short and never squeezed the button, so the line there changes
nothing I can measure. Harmless.

**Exact first-load bytes (gzip), base to all four together:** sign-in 136,839 to 136,838; student Home 702,508 to
702,527; teacher Home 816,672 to 816,691. With hash names normalised all three are unchanged. **0 bytes of content**;
as built +19 on a student's and a teacher's first load from file names.

**Faults planted: 5, all red.** Another teacher's student no longer says whose (2 checks); a real code drawn small (2);
"student" for any number (2); the history never shown after a teacher's change (4); the teacher's result never shown
(2). The reference sheet's fault is the base's file itself.

**For landing.** All four add to the same place in `student-teacher-journeys.yml` and in
`pass3BrowserDriversInCi.test.mjs`, so they do not apply one after another as cut: they need joining. The lane says
ONE-UNIQUE-STUDENT also meets landing group 1 on its long line, and REFERENCE-CLOSE-FITS meets another lane's phone
patch on the same button. I checked none of those joins.

**Verdict, each of the four: TAKE when a full suite on its tree is clean.** Each waits for the owner's yes.

**Not checked:** a full suite on any of the four; the lane's shared walks; the four joined; dark theme and high
contrast; the admin's Student Access list on a screen (read only); a screen reader.

## Twenty-seventh round, 23 December: the colour audit on pull request 947

`ed1fbbc83602` on the pull request's head `cb0974ad8bc8` gives tree `07247e0185dd`, as the lane says. Two files: the
source file `src/platform/resources/lessonNotesPdf.js` (+7 -3) and its ledger record.

- **Reproduced:** `npm run audit:theme-colors` on the head exits 1: `#5f6368` is written 3 times in that file, baseline
  2. With the fix it exits 0. No baseline, script or test file is changed.
- **How it goes green, plainly:** the three places still use the same grey. It is now written once, in a constant
  `QUIET`, and spread into the three style objects. The audit counts places where the colour is written, so the count
  is 1.
- **Why I accept that and do not ask for the theme token:** the page being drawn is a fixed white sheet (`#fff` at
  three places in the same file, and every other colour in it is fixed too). The token is pale grey on the dark theme,
  which on a white sheet would be hard to read. The audit's own advice is wrong for this file, and the lane says so in
  a comment at the constant.
- No style changes: in each of the three objects nothing else sets `color`, so the spread gives the same value.
- The file's tests and the colour-audit tests: 15 of 15. Lint 0. Ledger against `5e709c6d2`: exit 0.

**Verdict: TAKE.**

**Not checked:** the PDF itself drawn in a browser (the lane says its sample is byte for byte the same); the rest of
pull request 947; the other steps of the CI job; a full suite.

### The join of #947 with main `dc8f618d28a3`, confirmed

The accessibility lane and the integrator asked me to confirm the tree. Head `399c3b7a7973`, main merged in: three
files stop, all ledger records under `docs/plans/switch-ledger/src/components/liveChallenge/`. Taking main's copy of
the three and applying the lane's `947-conflicts.diff` (sha256 `4350691049f1…`, which matches; one record added to
each) gives tree **`3a5077b99267e6acbe47de5582feb46243c32750`, the tree the lane expects.** Ledger against main: exit 0,
so the older records that main has since removed are rightly not put back. In the three Live Challenge rounds the join
changes one line each against main: the low-time pulse that now ends. I ran no tests on this tree.

The accessibility fixes lane has since reported its full suite on this join (tree `3a5077b99267`, now #947's head
`406a31aa62c8`): 22,330 pass, 0 fail, 2 skipped. I ran none.

## Twenty-eighth round, 23 December: ROW-480, the College and Career search box

`b7160608199b` on main `5e709c6d28ac` gives tree `35f82e16b0b1`, as the lane says. Two product files: the example words
in `CCMRHub.jsx` ("Try ASVAB MK or equations"), and `matchesAssessmentReferenceSearch` in
`assessmentStandardReferences.js` (+10 -1): a search of several words finds a skill when every word is there, in any
order. No switch. I did not apply it after EXAM-PRACTICE-COMES-LATER.

| Check | Result |
| --- | --- |
| Ledger against main | exit 0 |
| Lint | exit 0 |
| `ccmrSearchWords.test.mjs` | 2 of 2; with the base's file, 0 of 2 |
| The lane's driver `ccmrPlanHub.mjs`, 1366 and 390 | exit 0, no findings; with the base's two files, exit 1 |
| First-load budget | within baseline |

**Exact first-load bytes (gzip):** sign-in 136,839 to 136,837; student Home 702,508 to 702,511; teacher Home
unchanged. With hash names normalised all three are unchanged. **0 bytes of content.**

**Driven in Chromium by keyboard, 1366x768 and 390 wide**, twelve searches typed into the box:

| Search | Base | Patched |
| --- | --- | --- |
| ASVAB MK (the old example and the new one) | **0** | 29 |
| MK ASVAB | 0 | 29 |
| SAT nonlinear functions (an old example) | 0 | 11 |
| ACT F 502 (an old example) | 0 | 1 |
| equations; AR; ASVAB AR | 40; 40; 1 | the same |
| ASVAB area; zzz qqq | 0; 0 | 0; 0 |

- On the base the box's own examples found nothing. With the patch they do.
- The example words need 192 px. On a phone the box has 282 px; the old words needed 691 px and were cut off.
- The box keeps its label and keeps focus while typing. No page errors. Same results at both sizes.

**Faults planted: 4, of which 3 red.**

1. Any one word is enough: red.
2. A short code matches the start of a longer word ("AR" finding "area"): red.
3. Any two words always found: red.
4. **Longer words must be whole words, not the start of one: green.** The code and its comment say a longer word may be
   the start of an entry ("function" finds "functions"), and my drive shows it does (11 matches without the s). No test
   holds it. **Change owed: one test line for that.** It may follow.

**Verdict: TAKE WITH CHANGES** (item 4). The example words are new and wait for the owner's yes.

**Not checked:** the teacher's Path Simulator, which uses the same search and so also finds more (the lane did not open
it either); dark theme; a screen reader; the patch after EXAM-PRACTICE-COMES-LATER. I ran no full suite on this tree.

## Twenty-ninth round, 23 December: LC-PACE-RACE-CLOCK-NAME

`5423084d34e6` on my tree of the banner's second cut gives `f0426c2524c9`, as the lane says. One product line in
`LiveChallengeStudent.jsx`: the clock's spoken label. In a round with no deadline (a Pace Race before its closing
countdown) it said "0 seconds left" while the screen showed the time elapsed; it now says "32 seconds elapsed". With a
deadline, and before GO, it says what it said.

- Ledger against main with 936 merged: exit 0. Lint 0.
- Its tests and the three files beside them: 24 of 24. With the base's file: 3 fail.
- Two existing tests change by one line each (`axeNeedsReviewRoles`, `liveChallengeQuestionStyle`). Both pin the
  label's source text and now pin the new text; `liveChallengeQuestionStyle` pins the whole new line. Neither is
  loosened.
- Faults planted: 3, all red. "Elapsed" said even with a deadline (4 fail); elapsed counted in minutes (2); the words
  "left" and "elapsed" swapped (2).
- The new test draws the real round screen to markup and reads the label from it.

**Verdict: TAKE.** No switch; a label only, nothing seen changes. "seconds elapsed" is new for the owner.

**Not checked:** the label in a browser's accessibility tree or with a screen reader; how often a screen reader repeats
a timer that changes every second (unchanged by this patch); the byte count (the file is not in the first load, as
measured for the banner patch). I ran no full suite on this tree.

## Thirtieth round, 23 December: the polish lane's batches fifteen and sixteen, nine one-row patches

Each applied alone on main `0d0883f236ff`: nine checksums and nine trees as the lane says, ledger exit 0 on each, the
CI-wiring test `pass3BrowserDriversInCi` clean on each. None has a switch. Lint: exit 0 on one tree holding all nine
product changes (not on each alone). The browser checks ran on that same tree; for each red run only that patch's own
product files were put back to the base's.

| Patch | Product change | Its browser check, patched | With the base's files |
| --- | --- | --- | --- |
| CONDUCT-FORM-WORDS | one phrase in `DisciplineTracker.jsx` | exit 0, 4 checks | exit 1, 4 fail |
| GRADE-EXPORT-WORDS | one phrase, twice, in `GradeTransferCenter.jsx` | exit 0, 4 | exit 1, 4 fail |
| NO-STUDENTS-YET | one sentence in `StudentsRoster.jsx` | exit 0, 8 | exit 1, 4 fail |
| TEKS-AND-TEST-BUTTONS | the app's button class on the standards page and the proctor monitor | exit 0, 68 | exit 1, 60 fail |
| TOOL-BENCH-TITLE | one line height in `src/dev/MathToolsLab.jsx` | exit 0, 5 | exit 1, 5 fail |
| TIMERS-NAME-THEIR-LESSONS | `LiveClassMonitor.jsx` (+4 -2) | exit 0, 6 | exit 1, 2 fail |
| LOWEST-DOLS-BELOW-FULL | one condition in `attentionSummary.js`, two sentences | exit 0, 6 | exit 1, 6 fail |
| COUNTDOWN-IN-ITS-BOX | how the 3-2-1 box is laid out in `LiveChallengeStudent.jsx` | exit 0, 25 | exit 1, 5 fail |
| OFFLINE-WORDS-CLEAR-OF-BUTTONS | two style lines in `challengeShellCss.js` | exit 0, 12 | exit 1, 2 fail |

**The two existing tests that change by one line** (the lane asked me to look hard). `disciplineTrackerScreen` and
`gradeExportDistrict` each held the old sentence; each now holds the new one, and each fails on the base's file (1
fail) and passes patched. The first is the same pattern with the new phrase. The second swaps one phrase for a longer
one. Neither is loosened.

**As read, the ones that are more than words or looks.**

- LOWEST-DOLS: the list in case review now leaves out a DOL at 100%. It is a list on a screen, built from grades; no
  grade, score or stored record changes. Only `CaseAttentionTab.jsx` reads it.
- TIMERS: a title is added to a timer's name only when two timers of the same kind run at once.
- NO-STUDENTS: the new sentence shows when the list given to the screen is empty; a search that finds no one still says
  "No students match that search." The lane's own note holds: with one empty class chosen, a teacher with students in
  other classes also reads "No students yet".
- TEKS-AND-TEST-BUTTONS touches the live monitor of a secure test: class names only, no handler changes.

**Looked at (the pictures from my runs, laptop and phone):** the countdown is inside its box; the proctor monitor's
buttons match the app's in the dark theme; the offline line is one line on a phone and covers no word, but **still lies
across the bottom outline of "Sound on" and "Back to Home"**, as the lane says. Polish note below.

**Faults planted: 7 here, of which 6 red.**

| Fault | Result |
| --- | --- |
| A search that finds no one says "No students yet" | red, 2 |
| A single timer also carries its lesson's title | red, 2 |
| The countdown no longer lies on the question | red, 5 |
| The offline words may wrap again | red, 2 |
| The offline words not lowered | red, 1 |
| One export button left plain | red, 4 |
| **Only DOLs below 50% listed** | **green** in the browser check, and in the two node files that read the summary (23 of 23) |

**Changes owed.**

1. **LOWEST-DOLS-BELOW-FULL: a test of where the line is.** The base's file, which lists 100%, also passes the node
   tests (23 of 23), and the browser check cannot tell 100 from 50. One test: a DOL at 100 is not listed, one just
   below is.
2. **TOOL-BENCH-TITLE: take out `tests/browser/teacherWorkflow/timersNameTheirLessonsJourneys.mjs`.** It is a copy of
   the file TIMERS-NAME-THEIR-LESSONS adds, byte for byte; nothing in this patch runs it; and with both patches the same
   file is added twice.

**Exact first-load bytes (gzip), hash names normalised, base to all nine together:** sign-in and student Home
unchanged; teacher Home 802,515 to 802,549, **+34**, all from TIMERS-NAME-THEIR-LESSONS (measured alone: the same +34;
as built +17). The lane's "+68 as written" is before compression. The other eight: 0.

**For landing.** As with batch fourteen, all nine add at the same place in the workflow and in
`pass3BrowserDriversInCi.test.mjs`, so they need joining. I checked no join.

**Verdicts.** Seven: TAKE when a full suite on the tree is clean. Two: TAKE WITH CHANGES (items 1 and 2), and the same
suite. **Both changes were then made in second cuts** (checksums and trees on the rows above): each differs from its
first cut only as asked, ledger exit 0, and the new test fails on my fault and on the base's file. So all nine now
wait only on a full suite. The three words patches carry the owner's yes as the lane reports it (Q292 to Q294, which I did not see); the
other six wait for his.

**Not checked:** a full suite on any of the nine; the lane's shared walks; the Live Challenge emulator check for the
countdown and the offline line (the lane did not run it either); "Unlock" and the results button on the proctor
monitor, which take the same class and which no check reaches; keyboard focus rings on the restyled buttons; the nine
joined; a screen reader.

## Thirty-first round, 23 December: ROW-232, a section that closed with nothing answered

`fc844bfe9551` on main `5e709c6d28ac` gives tree `c29b25e82a7a`, as the lane says. Three product files. When a Warm-Up
or exit ticket has closed and the student answered nothing, the question no longer says their "saved work is available
for review" and the section no longer counts it as done. No switch. I did not apply it on the newer main.

| Check | Result |
| --- | --- |
| Ledger against main | exit 0 |
| Lint | exit 0 |
| Its node test and every node file that reads the two changed modules | 165 of 165 |
| The lane's browser check, 1366 and 390 | exit 0, 16 checks, no findings; exit 1 on the base's three files |
| First-load budget | within baseline |

**Exact first-load bytes (gzip), base to patched:** sign-in 136,839 to 136,834; student Home 702,508 to 702,658
(+150); teacher Home 816,672 to 816,815 (+143). With hash names normalised: 0, +132, +132. The lane's numbers hold.

**Driven in Chromium at 1366x768 by keyboard**, each closed section opened from the Overview:

| Student | Section | Base | Patched |
| --- | --- | --- | --- |
| Answered nothing | Warm-Up | "1 of 1 done"; "Your saved work is available for review" | "0 of 1 done"; "The Warm-Up is closed for this class. No answer can be turned in now." |
| Answered nothing | Exit ticket | "All submitted"; "Your saved response is available for review" | "0 of 1 done"; "Time is up for this exit ticket. No answer can be turned in now." |
| Answered the Warm-Up | Warm-Up | "Warm-Up complete"; "Question complete" | the same |

The count is a display on the student's screen. Only `assignmentWorkspaceView.jsx` reads it; no grade or stored record
is touched.

**Faults planted: 6, of which 4 red.**

| Fault | Node tests | The lane's browser check |
| --- | --- | --- |
| The unanswered words shown to a student who answered the exit ticket | red, 3 | |
| Teacher's and timer's words swapped | red, 1 | |
| A closed answered question also marked missed | red, 1 | |
| Missed still counted as done | red, 2 | |
| **The Warm-Up's unanswered words shown to a student who did answer** | green | green |
| The Warm-Up's words not kept out of a teacher's preview | green | green |

1. **Change owed: a test that a student who answered the Warm-Up is not told "No answer can be turned in now" when it
   closes.** The condition lives in the screen file and neither the node test nor the browser check reaches it. (A
   student whose answer is complete reads "Question complete", so it would show only for an answered question that is
   not complete. That is exactly the student who should still hear their work is saved.)
2. The preview fault looks harmless: a preview never shows a lock message, as far as I can read. No change asked.

Also to know: the lane's browser check is not run by any workflow, as the lane says. The node tests hold the exit
ticket's words and the count; nothing automatic holds the Warm-Up's.

**Verdict: TAKE WITH CHANGES** (item 1), which may follow. The words are new and wait for the owner's yes.

### The second cut

`b827124008e5` gives tree `c4c5aab39705`, as the lane says; ledger exit 0. No file under `src` changed: the browser check gains a student with one missed Warm-Up answer (+18 -1), and the journeys workflow gains a step that runs the check (+5), which the CI-wiring test accepts (33 of 33). Patched: exit 0, 20 checks, no findings. With my fault put back: exit 1, 4 findings ("an answered Warm-Up says that no answer can be turned in", at both widths). The step has not run on GitHub. **Verdict: TAKE.**

**Not checked:** the moment after the bell when a typed answer has not yet been turned in by the server (the lane did
not check it either; I tried and my own script did not reach it, so I say nothing about it); a close by the teacher's
hand on a screen; 390 wide by my own hand (the lane's check covers it); dark theme; a screen reader; the patch on the
newer main. I ran no full suite on this tree.

## Thirty-second round, 23 December: the Live Challenge lane's two landing files

The nine patches I passed, cut again for main `dc8f618d28a3` (#936 is merged). Both checksums match. Applied in order
with `git am`, the trees are the lane's: `27be123cfb7d` and `e5a335de70a7`. (An earlier file, LC-LANDING-AFTER-936, was
replaced by these before I read it.)

| Check | File 1 | File 2 on file 1 |
| --- | --- | --- |
| Ledger | exit 0 against main | exit 0 against file 1's head; exit 1 against main, as the lane says |
| Lint | | exit 0 |
| Live Challenge node tests (`liveChallenge*`, `challenge*`) | | 979 of 979 |
| Build, switches off | 436 of 784 files differ from main (two fixes with no switch, and hash names) | the same as file 1's: 0 of 784 differ |
| First load, gzip, hash names normalised | 0 on all three pages | 0 |
| First-load budget | | within baseline |

**Is it the same work?** For each of the 58 files outside `docs/` that the two files change, I compared every added
and removed line with the cuts I audited (the LC stack on main `3c11bfcef`, and the banner and clock name). 55 carry
exactly the same change. The three that differ are one point, and it is the one the lane names:

- `LiveChallengeStudent.jsx`: step 3's follow-up gave the red banner a condition of its own behind the pace switch
  (`__LIVE_CHALLENGE_PACE__ && endsAtMs <= 0 ? false : …`). The banner fix, which has no switch, already says
  `endsAtMs > 0 &&` on that line. The landing file keeps the banner fix's line and drops the other.
- `liveChallengeQuestionStyle.test.mjs` holds the line as it now reads.
- `liveChallengeSwitchedOffScreens.test.mjs`: the closing commit takes out one pattern, `/<= 0 \? !1 : /`.

**The plain statement the integrator asks for.** The closing commit only drops a check for a line the series no longer
has, and it loosens nothing. That check proved that a switched-on build held step 3's own condition and a switched-off
build did not. There is no such condition now: a round with no deadline is calm on one line that no switch reads, so
the page is the same on and off at that point and there is nothing for an on-and-off check to tell apart. What holds
the case is `liveChallengePaceRaceBanner.test.mjs`, which draws the round and looks at the banner. I put the fault back
(a round with no deadline alarms again): **red, 2 fail of 979**. A No clock round is a pace round with no deadline, which
is what that test draws. I do not think the switched-on case needs a test of its own.

The second closing commit is ledger records only (15 lines out of three record files); the ledger is exit 0 with it.

**Verdict: TAKE both, in order, when the lane's full suite on the two together is clean.** It is queued, not run, and
I ran none.

**Not checked:** a browser on these trees (the screen lines are the ones I drove before); the emulator suites; the
ten demo fixes in `LC-DEMO.md`, which the lane asked me to wait on; a full suite.

## Thirty-third round, 23 December: five polish-walk rows from the screens lane (517, 194, 518, 519, 520)

Each applied alone on main `0d0883f236ff`: five checksums and five trees as the lane says, ledger exit 0 on each. All
five together give tree `b94739cc9704`, as the lane says: ledger exit 0, lint exit 0. The tests below ran on that
joined tree; for each red run only that row's own product files were put back to main's.

| Row | What changes | Node tests (559 in 54 files that touch these modules) | Browser check, patched | With main's files |
| --- | --- | --- | --- | --- |
| 517 | Save Dates on a Library lesson with no class ticked now says so and saves nothing | 559 pass; 2 fail on main's file | journey L exit 0 at both sizes | exit 1 |
| 194 | "needs a mapping" warning becomes a plain notice | none of its own | Honors journeys exit 0, 9 of 9 | exit 1 |
| 518 | Honors messages name no recipe, family or switch; no button for a question that is not there | 4 fail on main's files | the same journeys, exit 0 | exit 1 |
| 519 | A Test on hold says so on the teacher's card | none of its own (559 pass on main's file) | every hold check passes | 28 fail |
| 520 | A paused test says who paused it and offers "Open paused test", not "Resume" | 1 fails on main's files | every pause check passes | 6 fail |

**The two secure Test checks exit 1 in my worktree with and without the patches**, on "no console errors" lines only:
40 in `secureResults.mjs` and 33 in `secureExamNavigation.mjs`, every one a 403. The lane saw the same and put it down
to a linked `node_modules`; mine is linked too. **I could not confirm that a clean checkout shows none.** No other
check fails patched.

**As read.**

- 519 and 520 touch the secure Test's screens. 519 is on the teacher's card only and reads what the server's preflight
  already returned. 520 changes a status word, one line and a button's label and colours on the student's list and
  start screen; the button calls the same `start`, and nothing is added inside a running test. I see no new way out.
- 518's three rewritten tests (the lane asked me to look hardest): each held the old words and now holds the new ones;
  where a test proved the teacher read the audit's reason, it now proves the result carries it (`result.reason`), and
  two assertions are added that no family id or program word is in the message. Not loosened. **For the owner to
  know:** a teacher no longer reads why a concept has no Honors question, and the sentence "Write the Honors question
  yourself, or use the outside-AI Honors repair instead" is gone from that message.
- 517 saves nothing and returns; grading and stored work are untouched.

**Looked at:** the on-hold card at 1366 and 390 wide. The notice is the first thing under the Test's name.

**Faults planted: 9 against the node tests, 7 red.**

| Fault | Result |
| --- | --- |
| 517: an archived class counts as a class | red, 1 |
| 517: it says so but saves anyway | red, 2 |
| **517: the stop also fires for a lesson that is not from the Library** | **green** |
| 518: the audit's reason is dropped | red, 1 |
| **518: the wrong-course message says "recipes" again** | **green** |
| 520: a teacher's pause still reads "In progress" | red, 1 |
| 520: the two pause sentences swapped | red, 1 |
| 520: the time kept at the pause is ignored | red, 1 |
| 520: an integrity pause says the timer is stopped | red, 2 |

**Changes owed, each of which may follow.**

1. **517: a test that a lesson already assigned (not a Library copy) still saves its dates with no class ticked.**
   An older lesson given by period has no class ids, so widening the new stop would lock its dates, and nothing fails.
2. **518: hold the other messages to the same rule.** The no-program-words assertions cover the "none yet" message;
   the wrong-course, course-and-TEKS and cannot-tell-the-course messages can say "recipes" again unseen.

**Both changes were then made in second cuts** (checksums and trees on the rows above; ledger exit 0 on each). Only
test files changed, and each new test fails on the fault I planted. I did not rebuild the lane's new join
(`d1aab40969c6`). The lane left one thing alone and says so: the question editor's card for an old Honors question
still says "vetted no-AI" and "recipe". That is outside the row; a note for the polish lane, below.

**Exact first-load bytes (gzip), hash names normalised, main to all five together:** 0 on sign-in, student Home and
teacher Home (as built: -4, -8, -30).

**Not checked:** a full suite; my own keyboard drive of these five (the lane's checks and the pictures only); the
journeys of each driver other than the ones named; the 194 and PUBLISHED-COMES-FIRST join; dark theme; a screen
reader; a real server; the patches on main `dc8f618d28a3`.

## Thirty-fourth round, 23 December: Plane Space, all seven cut again on the base the integrator chose

Base: main `0d0883f236ff`, pull request 946 (`4b07fd7176`) merged in, then the tool-sample lane's patches 2, 6, 10,
11, 12, 13b, 14, 15 (from `9a078e256`). I built it myself: tree `0ef74fe77a54`, as the lane says.

| Patch | sha256 starts | Tree | Ledger against the patch before |
| --- | --- | --- | --- |
| 1 SWITCH | `e184ca11b56d4b2c` | `090a5dc81d` (matches) | exit 0 |
| 2 BUILD | `f6e876cf80ad7fd0` | `6ac72992d2` (matches) | exit 0 |
| 3 TURN | `14ee94e7a3288699` | `b85bc88cd2` (matches) | exit 0 |
| 4 FIT | `72b11d6a89430abc` | `d91bf3b052` (matches) | exit 0 |
| 5 TEACHER | `15597f51272e103f` | `e8639b37bd` (matches) | exit 0 |
| 6 SERVER | `c75a56d51eda2127` | `b6a2484874` (matches) | exit 0 |
| 7 LESSON, after the content lane's `968f4b89dca5` | `0b78e0074698a723` | `6d5cac571c` (matches) | exit 0 |

**Apply them with `git am`, as the lane's page says.** `git apply` on the files gives the lane's trees for 1 to 5 but a
different tree for 6 (one ledger record file differs by 5 lines), and so for 7.

**Is it the same work?** The seven change 30 files outside `docs/` and `tests/`, and 31 test files. Against the cut I
audited: all 31 test files are byte for byte the same; 25 of the 30 are byte for byte the same; the other 5
(`learningDesignSwitches.mjs`, `submissionIngestion.mjs`, `authoringIntentV5Core.js`, `assignmentV5PreflightModel.js`,
`vite.config.js`) differ only because main moved under them: in each, the lines the patches add and remove are
exactly the ones I read before.

| Check on the new trees | Result |
| --- | --- |
| Build with the switch off, patches 1 to 6 against the base | 0 files differ |
| Build with the switch off, patch 7 against the content patch alone | 0 files differ |
| First-load budget, patch 7's tree | within baseline |
| Lint, patch 7's tree | exit 0 |
| `tests/tools` and `tests/platform/planeSpace*`, patch 7's tree | 2,103 of 2,103 and 46 of 46 |
| The lane's five browser checks at 1366x768, patch 7's tree | all exit 0 |

**Verdicts: each patch keeps the verdict it had** (rows above; 5 goes with 6, 7 is the screen side only and waits on
the content patch). Full suite on the new trees, the lane's own runs as the lane reports them: patches 1, 2 and 3 each 22,398 tests,
22,396 pass, 0 fail, 2 skipped; 4 to 7 still to come, and I ran none. The lane then says main is `dc8f618d28a3` with
the tool-sample patches as #954, that its seven files apply there unchanged, and that it gates 4 to 7 on that tree. See below.

### The seven on main `dc8f618d28a3` with #954

#954 at `f75997e79` (tree `489c6fcbcb86`, the commit the lane used) already holds main. The seven, by `git am` in
order, with the content patch before 7, give exactly the lane's trees: `df42b43f5d0e`, `6927fb4acbd7`, `f1205d48eec5`,
`60353d92c2a3`, `29c15498e3d3`, `1345e2f40c07`, `af00c079df48`. For all 61 files outside `docs/` the seven's own
added and removed lines are the same as on `0ef74fe77a54`.

**#954 then gained one commit** (`84647eb8e`, 16:19Z: four files, tests and test support only). On that head (tree
`e4f8b7afb528`) the seven still apply unchanged, ledger exit 0 patch to patch, with trees `5b870b91cc0f`,
`1f627216f88a`, `cfd2e64d5826`, `82aa855720ce`, `dd4060a919b6`, `82e5ffc07c24`, `1da47e609053`. So the trees the lane
gates 4 to 7 on are one commit behind #954's head. I built and tested nothing on either of these two bases. The lane has since restarted its runs for 4 to 7 on the new head. The integrator asked whether
that last commit can matter to the seven: I see no way. Its four files are tests and test support about the example
line above an empty answer box; the seven touch none of them, none names Plane Space, and its contract test passes on
patch 7's tree there (26 of 26). The integrator wants one more rebuild, on main once #954 has merged; that is owed.

**#954 at `96ae078d0775`** (the twenty polish rows added, tree `f2eb32d13037`). The seven files are unchanged. Applied
by me with `git am`, the content lane's lesson patch before 7 as before, the trees are the lane's: `241bcf61c5da`,
`764c4942736b`, `a065c126a55f`, `ac4ede76527f`, `0e78c0dfd69d`, `cfd7f60252e9`, `6f5400011a15`. Ledger, each patch
against the one before it: exit 0, all seven. **Ledger for the stack against #954's head: exit 0 after patch 1, exit
1 from patch 2 on** ("recorded hunks are gone": a later patch changes lines an earlier one recorded). So the seven
pass the ledger check landed one after another, each on a main that holds the one before; in one branch they would
need the ledger refreshed. I did not check whether that was already so on the earlier bases. No build, suite or
browser on this head by me or, as the lane says, by the lane. The lane reports patch 6 gated on the previous head
(tree `82e5ffc07c24`): lint 0, tools 2,103 of 2,103, off build 0 lines different, `test:platform` 22,426 tests,
22,424 pass, 0 fail, 2 skipped, emulator 26 of 26.

**Not checked on the new cut:** my own keyboard drive and my planted faults (the lines are the same; I did not repeat
them); the browser checks on the trees of 2 to 6 one by one; the switch-on build's bytes; the emulator suites.

## Thirty-fifth round, 23 December: twenty polish-walk rows from the tool-sample lane

`docs/handoffs/lanes/polish-rows-patches/` on `claude/lane-tool-sample-never-graded` at `01fe1b311`. All twenty
checksums match the lane's. Each applies alone on main `0d0883f236ff` and alone on today's main `dc8f618d28a3`, with
ledger exit 0 on both (40 runs). None has a switch. I read every hunk under `src/` and `functions/`.

**Each patch's own tests, on its own tree, then with main's product files put back:** all twenty pass patched and
all twenty fail on main (between 1 and 5 failures each). The existing tests that seven of them edit by a line each
hold the new words in place of the old; I saw none loosened.

**All twenty joined** on `0d0883f236ff`. No code clashes; five ledger record files do, as the README says, and I kept
both sides. My joined tree is `7f2fe7e6cf04`, **not the lane's `bad1a1e13c9a`**; the difference can only be in how
those five record files were joined, which I could not see (the lane's joined tree is not on its branch as a tree I
could fetch). On mine: ledger exit 0, lint exit 0, the 31 changed test files 228 of 228, first-load budget within
baseline.

**As read, the ones the lane asked me to look hardest at.**

- **509** touches the live monitor of a secure Test. I checked it against the server (`proctorExamAction`): Unlock only
  for a locked test, Pause only for one in progress, more time only where there is a time limit. The buttons now match
  those three rules exactly. Force-submit is untouched. No handler changes.
- **472, 450, 426** change server code. 472 and 426 are words and how a time is written. **450 changes what the roster
  migration plans**: a class is made only for a period that has a student with no class, where before one was made
  for every period of the day. Fewer records written, none changed; the owner should know.
- **452** refuses to save bell times when a period that meets has a start with no end, an end with no start, or an
  end not after its start, and says which. A period with neither is saved as before.
- **418** adds warnings to an import's result and opens the warnings box; nothing is refused and the lesson is stored
  as before.
- **238**: the button reads "Save answer" only in the Recovery that is turned in as a whole. That runner already only
  saved there; no grading path changes.
- **322**: the closed look is a mark on the work area and a style rule; what is locked is decided by the same
  condition as before, moved to a name.

**Driven in Chromium by keyboard, 322 only**, at 1366x768 and 390 wide, a student who answered nothing, each closed
section opened from the Overview: on main the box is white with a solid 2 px edge and the page says "You may keep
working" (at 1366); patched it is grey with a dashed 1 px edge and the words are gone, at both widths.

**Faults planted: 23, of which 22 red** (on the joined tree, against the 31 test files).

| Fault | Result |
| --- | --- |
| 509: Pause for any open test; +5 min on an untimed test; Unlock on a test in progress | red, red, red |
| 472: records counted when it was not a dry run; times said in UTC | red, red |
| 452: an end equal to the start accepted; a switched-off period refused; an archived class is a twin; a class is its own twin | red, red, red, red |
| **452: only A Day is looked at (B Day and today's special times dropped)** | **green** |
| 450: a class made for a period whose students all have one | red |
| 418: a story the question kept is called left out; an empty picture field is a picture; the warning never reaches the result | red, red, red |
| 322: "You may keep working" still said; a correct answer drawn closed too | red, red |
| 237: a replaced question not announced on Home; the pop-up back over Home | red, red |
| 238: the Recovery title on any result page; the button says Submit again | red, red |
| 388: the windows close each other on a wide screen instead of a narrow one | red |
| 234: "MathMaster work only" said with no TEAMS grade | red |
| 231: the Spotlight request not pinned | red |

**Change owed (452), which may follow:** a test that half-filled times on B Day, and in today's special times, are
refused too. Only A Day is held.

**The change was then made in a second cut of 452** (`e13775cbed63`, tree `20a62e401a82`, ledger exit 0): only the
test file differs (+10). Real: 6 of 6. Without the B Day line: 1 fail. Without the special-times line: 2 fail. **So all
twenty are TAKE.**

**Exact first-load bytes (gzip), hash names normalised, each patch built alone on `0d0883f236ff`** (sign-in 135,238;
student Home 691,894; teacher Home 802,515):

| Row | Sign-in | Student Home | Teacher Home |
| --- | --- | --- | --- |
| 237 | 0 | +103 | +103 |
| 322 | +49 | +92 | +92 |
| 238 | +24 | +61 | +61 |
| 324 | 0 | +31 | +31 |
| 231 | 0 | +19 | +19 |
| 485 | 0 | +14 | +22 |
| 412 | 0 | +3 | +3 |
| 426 | 0 | -1 | -1 |
| the other twelve | 0 | 0 | 0 |
| **all twenty joined** | **+73** | **+297** | **+305** |

The lane's README gives these to a tenth of a kilobyte, which hides 485, 324, 231 and 412 and the sign-in page's share
of 238 and 322. **Seven rows add bytes and each needs the owner's yes by number.**

**For landing.** Besides the five ledger files: 509 and the polish lane's TEKS-AND-TEST-BUTTONS rewrite the same line
of the proctor monitor; 322, 324, 237 and 238 touch `assignmentWorkspaceView.jsx` and `App.jsx`, which the screens
lane's ROW-232 and others also change. I checked none of those joins.

**Verdicts: nineteen TAKE; 452 TAKE WITH CHANGES.** Full suite: the lane's own run on all twenty joined, as the lane
reports it (22,329 tests, 0 fail, 2 skipped; emulator 708 of 708), on a tree I could not match byte for byte; none on
`dc8f618d28a3`; I ran none.

**Not checked:** a browser for nineteen of the twenty (the lane looked at eight; 454, 324, N69 and 485's live tile
were looked at by no one with the fix in); keyboard focus after "Open one window, the other closes" in 388; 452's
question box and 231's pinned request on a real screen; dark theme; a screen reader; the emulator suites; the
Functions deploy the three server rows need; ROW-343-TEST-AFTER-PR-3, which waits on a content pull request; a full
suite.

## Thirty-sixth round, 23 December: ROW-494, a saved scratchpad drawing is kept

`39656e05b867` on main `5e709c6d28ac` gives tree `e4123fafb837`, as the lane says. Two product files, +14 -3: in My
Math Path and Corrections the question keeps the pages it saved, by its draft key; in Recovery the runner keeps them
by question. In the page's memory only: nothing is stored, sent or graded, and a reload still loses the drawing, as
the lane says. No switch.

| Check | Patched | With main's two files |
| --- | --- | --- |
| Ledger against main | exit 0 | |
| Lint | exit 0 | |
| `scratchpadKept.test.mjs` | 2 of 2 | 2 fail |
| The lane's browser check, 1366 and 390 | exit 0, 26 pass | exit 1, 8 miss |
| First-load budget | within baseline | |

**Faults planted: 3, all red** in the browser check (2 misses each) and in the node test (1 fail each): the same
question dealt again keeps the old drawing; Recovery gives every question the first one's drawing; Recovery forgets
the drawing.

**Exact first-load bytes (gzip):** 0 with hash names normalised on all three pages; as built, sign-in -3, student
Home +4, teacher Home -9.

**As read, one thing I looked for:** the question engine is also what a secure Test and classwork draw with. There the
page's own loader answers first, and the new fallback is used only when that loader has nothing and this same
question, on this same mount, saved pages a moment ago. I see no way for one student's or one question's drawing to
reach another.

**Verdict: TAKE.** The browser check is not run by any workflow; a step for it would be worth adding, as with ROW-232,
but the node test did catch all three faults, so I do not hold the patch for it.

**Not checked:** drawing by touch; my own keyboard drive (the scratchpad is a drawing surface; the lane's check
draws with the mouse); dark theme; a real server; the patch on main `dc8f618d28a3` (the lane says it applies).

## Thirty-seventh round, 23 December: the polish lane's batch seventeen, four patches

Each applied alone on main `0d0883f236ff`: four checksums and four trees as the lane says, ledger exit 0 on each. No
switch. Lint exit 0 on one tree with all four product changes, which is also where the browser checks ran.

| Patch | Product change | Its browser check, patched | Without it |
| --- | --- | --- | --- |
| CLEAR-FILTER-KEEPS-PLACE | the Assignments heading can take the keyboard, and "Clear filter" puts it there | exit 0, 6 checks | exit 1, 4 fail |
| COMBINE-HEADS-WHOLE | one style on the table's cells | exit 0, 3 | exit 1, 2 fail |
| PROJECTOR-TITLE-WHOLE | the projector's header laid out again | exit 0, 27 | exit 1, 13 fail |
| PROJECTOR-LOBBY-START | the lobby's words scroll above a fixed Start button | exit 0, 29 | exit 1, 12 fail |

The two projector patches change the same file; each "without it" run kept the other's change in.

**Faults planted: 4, all red.** The heading cannot take the keyboard (4 fail); the lobby's words do not scroll (3); the
Start button may shrink away (5); the title back beside the buttons (1).

### PROJECTOR-LOBBY-START: the keyboard loses the button it was meant to save

Driven in Chromium at 1366x768, keyboard only, text at 100%, 150% and 200%, pressing Tab seven times from the page's
start:

| Text | main | patched |
| --- | --- | --- |
| 100% | Enter Full Screen, Exit Projector View, **Start Challenge**, Enable Audio, … | the same |
| 150% | Enter Full Screen, Exit Projector View, **Start Challenge**, Enable Audio, … | Enter Full Screen, Exit Projector View, **the scrolling words**, Enable Audio, Enter Full Screen, Exit Projector View, the scrolling words |
| 200% | the same as 100% | the same as 100% |

At 150% the words are taller than their box (529 px in 356), so the browser lets Tab stop on the scrolling box, and
from there the next Tab goes back to the top of the page. **"Start Challenge" is never reached by Tab.** On main the
button was cut off on the screen at that size but Tab did reach it and Enter did start the game. School Chromebooks
have no touch screen, and a projector is often driven from the keyboard. The lane's check uses the mouse wheel and a
click, so it passes.

**NOT YET.** Owed: (1) Tab reaches "Start Challenge" at every text size the check covers, the scrolling box included
or not as the lane sees fit; (2) the check presses Start by keyboard alone at 150% on the laptop.

A smaller thing in the same patch: the lane's picture at 150% shows the button cut along its bottom edge. It is not;
that picture is taken while the page is still settling. Two and a half seconds later the button is whole, 570 to 634
px in a card that ends at 676.

### The second cut

`776ba2afe433` gives tree `0fe335ab0fa7`, as the lane says; ledger exit 0, lint exit 0. Against the first cut: the
scrolling words become a named stop (`role="region"`, "Arena Lobby", `tabIndex={0}`), and the check gains a step that
goes from "Enable Audio" by Tab alone and presses Start with Enter.

| | Result |
| --- | --- |
| The lane's check, second cut | exit 0, 38 checks |
| The lane's new check with the first cut's file | exit 1, 2 fail (laptop at 150%, large screen at 200%) |
| My own Tab trace at 1366x768, 100%, 150% and 200% | Enter Full Screen, Exit Projector View, Arena Lobby, **Start Challenge**, at all three |

One effect, as the lane says: the lobby's words are now a Tab stop at every text size, so Start is one Tab further
than on main at 100%. A named region that the keyboard can scroll is the right thing to stop on. **Verdict: TAKE when
a full suite is clean.** I did not rebuild for bytes; the change is three attributes in a file outside the first load.

**The other three: TAKE when a full suite is clean.** The lane's run on the joined tree of batches five to seventeen
is queued, not done. Exact first-load bytes, all four together, hash names normalised: 0 on all three pages.

**Not checked:** my own keyboard drive of the other three (the lane's checks and my faults only); the Live Challenge
emulator checks for the two projector patches (the lane did not run them either); the four joined with the earlier
batches; dark theme; a screen reader; a full suite.

## Thirty-eighth round, 23 December: the twenty polish rows as one landing series

`docs/handoffs/lanes/polish-rows-patches/LANDING/` on `claude/lane-tool-sample-never-graded` at `7748e0cdecda`. The
lane reports the owner's yes to all twenty as one pull request (Q316, relayed by the integrator; I did not see it).
Twenty files: `00` is audit ten's one-line follow-up, then nineteen rows. **ROW-324 is left out** (the integrator's
ruling, the lane says: it lands after LATE-ARRIVALS).

Base: #954's head `84647eb8e541`, tree `e4f8b7afb528`, which holds main `dc8f618d28a3`. I applied the twenty in
order myself (`git apply`). **Every checksum and every tree after each file is the lane's, and the final tree is
`f2eb32d13037`.** Ledger against the base: exit 0 after every one of the twenty.

| Check on the final tree | Result |
| --- | --- |
| Lint | exit 0 |
| The 30 test files the series changes | 217 of 217 |
| First-load budget | within baseline |
| First load, exact gzip bytes, hash names normalised, base to final | sign-in 135,389 to 135,461 (**+72**); student Home 695,155 to 695,429 (**+274**); teacher Home 805,783 to 806,065 (**+282**) |

The bytes are the twenty's (+73, +297, +305) less ROW-324's, give or take a byte of compression.

**Is it the same work?** Thirteen row files have the checksums I already read. Six are cut again (452, 342, 418, 485,
237, 412): for each, every added and removed line outside `docs/plans/switch-ledger` is the same as in the cut I
passed (452: its second cut, with the test I asked for). File `00` is new to me: one line in
`tests/browser/figureDescriptions.mjs`, an added assertion that the example is drawn. It loosens nothing; I did not
run that browser check.

**So: the series is the work I passed, and its tree is `f2eb32d13037`.** The lane's full suite on this tree was
running when I wrote this; I ran none. The verdicts on the rows above stand.

**Not checked:** a full suite or the emulator suites on this tree; a browser on it; file `00`'s browser check;
ROW-324 after LATE-ARRIVALS.

### The same twenty files on main `c31cb695c453`

Main moved (#948, then #941) and the integrator wants the landing there. The twenty files on the lane's branch at
`c6d6f3491e78` are byte for byte the ones I applied above. Base: main `c31cb695c453` with #954's head
`84647eb8e541` merged in, which I made myself: tree `ffd68bc1131f`, as the lane says. Applied in order, **the tree
after every file is the lane's, and the final tree is `043318b28963`.** Ledger exit 0 after each of the twenty, against
the merged base and against main. On the final tree: lint exit 0, the 30 changed test files 217 of 217.

The lane stopped its full run on `f2eb32d13037` before any count and is running it on `043318b28963`. I ran none, and
I did not build this tree: the bytes above are from the earlier base.

**The lane's count on `043318b28963`**, as the lane reports it: 22,553 platform tests, 0 fail, 2 skipped; emulator
710 of 710; tool tests, the release and bank gates, lint and both builds exit 0; first load within the baseline.

**On main `6cfea1a5890e`** (#952): the same twenty files, on that main with #954's head merged in by me (base tree
`c61cab91dbae`), end on tree **`e621affc57c4`**, as the lane says. Ledger exit 0 against the merged base and against
main. No full run on this tree by the lane or by me.

**Where they now sit.** The integrator put the twenty files on #954's own branch, one commit each. I fetched it:
#954's head is `96ae078d0775`, twenty commits over `84647eb8e541`, tree `f2eb32d13037`, the tree I confirmed for
the series on that base.

## Thirty-ninth round, 23 December: TEKS-AND-TEST-BUTTONS for after ROW-509, and the polish lane's full run

### The full run

The lane reports `npm run -s test:platform` on its batches five to seventeen joined, on main `0d0883f236ff`, tree
`fe1fadceb08c`: **22,367 tests, 22,365 pass, 0 fail, 2 skipped.** It holds batches fourteen, fifteen and sixteen at the
cuts I audited and three of batch seventeen; PROJECTOR-LOBBY-START only at its first cut; not SUBMIT-STAYS-READY,
which the lane has withdrawn. I did not rebuild that join and ran no suite. On that, the rows for those sixteen
patches now read TAKE. PROJECTOR-LOBBY-START waits for the lane's second run (second cut, on main `dc8f618d28a3`).
The lane's shared walks: sweep, certification and teacher large text exit 0; student large text and forced colours
have no result yet.

### TEKS-AND-TEST-BUTTONS-ON-ROW-509

ROW-509 and TEKS-AND-TEST-BUTTONS rewrite the same line of the live test monitor. This file is the second one, to go
on top of ROW-509.

**The base the lane wrote is wrong.** `73c3b2d81077` on main `dc8f618d28a3` with ROW-509 gives tree `b8da01cb48b8`.
The lane's tree `68297b5590fa` is what it gives on main **`c31cb695c453`** with ROW-509. The two product files and
the browser check are the same files on both.

| Check | On `dc8f618d28a3` + ROW-509 | On `c31cb695c453` + ROW-509 |
| --- | --- | --- |
| Tree | `b8da01cb48b8` | `68297b5590fa`, the lane's |
| Ledger against the base with ROW-509 | exit 0 | exit 0 |
| Ledger against main itself, ROW-509 and this together | **exit 1** (1 hunk with no box, 2 recorded hunks gone) | not run |
| Lint | exit 0 | exit 0 |
| The lane's browser check | exit 0, 72 checks | not run (same files) |
| The check with ROW-509's two files | exit 1, 64 fail | |
| `pass3BrowserDriversInCi.test.mjs` | 34 of 34 | |

**Same work as the first file?** On the standards page, the workflow and the CI test: line for line the same. On the
monitor, one line: read word by word against ROW-509's, the only changes are the Refresh button's inline padding
swapped for the app's button class, and that class added to five buttons. ROW-509's rule for which buttons show is
untouched; no handler changes. The check gains a step: it starts the test, so Pause and Unlock are there, and
presses Pause.

**Fault planted: 1, red.** "Unlock" without the app's button class: 4 fail.

**Verdict: TAKE when a full suite is clean, and only after ROW-509 is on main.** In one branch with ROW-509 the ledger
check fails, as the lane's page also says. The lane says it will cut the file again once the tool-sample series is on
main; I will confirm that cut's tree.

**Not checked:** a full suite; bytes; the file on the whole landing series (the tool-sample lane says one ledger file
clashes there); my own keyboard drive of the monitor.

## Fortieth round, 23 December: ROW-494's CI step, and the Live Challenge clocks on the new main

### ROW-494-CI-scratchpad-check

`8fd79a0cd266` on main `dc8f618d28a3` with ROW-494 under it: ROW-494 alone is tree `5b4e8ef708dd` and both are
`4f851d113f22`, as the lane says. Ledger against main exit 0, lint exit 0. Three files, +10 lines, none under `src` or
`functions`: a step at the end of the `app-urls` job that runs `tests/browser/scratchpadKept.mjs` (that job already
starts the server the check needs, on the port the check uses); one line in `scripts/lib/ciAreas.mjs`; one row in
`pass3BrowserDriversInCi.test.mjs`.

| The 11 test files that read the CI plan and workflows | Result |
| --- | --- |
| Patched | 168 tests, 167 pass, 1 fail: `testsAffected`, which fails in this shallow clone on plain main too |
| Fault: the area line taken out | 2 fail |
| Fault: the step no longer runs the check | 2 fail |

**Verdict: TAKE.** This is the step I said was worth adding. **Not checked:** the step on GitHub, so its time inside
the job's 25-minute limit is not known (the lane says the check takes about 70 seconds; it took about that here in
the last round); a full suite.

### LC-LANDING-2-CLOCKS, two commits added

Main moved to `c31cb695c453`, and #941 changed Algebra I questions, so the generated table of question times went
stale. The lane added two commits to file 2: the table made again, and its ledger record. File 1 is unchanged
(`ea3980440015`).

On main `c31cb695c453`, applied by me with `git am`: file 1 tree `a482d4964fd6`, file 2 (`9d0bbd091a28`, 16
commits) tree `fa9712d07063`, both as the lane says. Ledger: file 1 against main exit 0, file 2 against file 1 exit 0.
Lint exit 0.

- **The first fourteen commits are the cut I audited:** every added and removed line is the same, and the same holds
  for file 1.
- **Commit 15** changes five rows of numbers in `challengeLengths.js` and nothing else. I ran
  `node scripts/build-live-challenge-lengths.mjs` on the final tree: it changes no file, so the table is what the
  script makes from main's questions, not hand-edited.
- **Commit 16** changes one line of that file's ledger record.
- `liveChallengeLength.test.mjs`: 4 of 5 before the two commits (the stale table), 5 of 5 after. No test is touched.
- The Live Challenge test files: 965 of 965.

**Verdict: my TAKE stands for this cut, once the lane's full suite on `fa9712d07063` is clean.** The earlier count
(22,386 of 22,388) was on the earlier cut and main. **Not checked:** a full suite; the emulator checks; a browser on
this tree; bytes (the table is not in the first load, as measured on the earlier cut: 0).

## Forty-first round, 23 December: three re-cuts on main `c31cb695c453` and the table's upkeep

### ROW-494 and its CI step

`0bb49da8a669` on main `c31cb695c453` gives tree `99b657502079`; with the unchanged CI patch on top,
`141cdf60e973`. Both as the lane says. Ledger exit 0 for each against main, lint exit 0, the node test and the CI row
36 of 36. Against the cut I took (`39656e05b867`): **every added and removed line outside `docs/` is the same.** In
`docs/` the six ledger records and the note now say "owner's yes to Q319, 23 December" where they said "needs the
owner's yes". I did not see that yes. I did not run the browser check again (same product files; the lane reports 26
checks).

### ROW-405

`aeb621c6f082` on main `c31cb695c453` gives tree `cfb869173406`, as the lane says. Ledger exit 0, lint exit 0. The
product change is the one line I read in the twenty-third round (`functions/shared/sectionDeadline.mjs`: a timed
window counts only while timing is on). The test differs: "turned off again" is now tried after a close and after a
reopening, where it was tried after a close only. Nothing is loosened. Its test: 4 of 4; with main's rule, 3 fail.

### LC-LANDING-3-TABLE-UPKEEP

`7630ed2a8db4` on landing file 2 gives tree `b337f9f0cd08`, as the lane says. Ledger against file 2 exit 0, lint
exit 0. Four files: the two build scripts, `liveChallengeLength.test.mjs`, one line of `docs/PATH_RELEASE_V2.md`.

What it does: `npm run release:path:build`, which a question-bank change already has to run, now also makes the
Live Challenge question-time table, writes it only when it differs, and lists it with the files to commit.

| Check on the patched tree | Result |
| --- | --- |
| `npm run release:path:build` on a clean checkout | exit 0; the table listed as "kept, unchanged"; **0 tracked files changed** |
| `npm run release:path:verify` | exit 0; writes nothing (it returns before the write, as read) |
| A stale table, then the build | the table is listed as written and the tree is clean again |
| The table, release-build and release-artifact tests | 31 of 31 |
| Fault: the build no longer makes the table | 1 fail |
| Fault: the table is written every time | 1 fail |

**For the integrator, one thing to know.** That build is also the first step of `deploy:path-admin`. With nothing
stale it writes no tracked file, so a deploy does not dirty the tree. But the table is now made inside that build, so
if making it ever threw, the deploy would stop there. The lane says the same. I think that is the right way round: a
stopped deploy is better than a table that is quietly wrong.

**Verdict: TAKE when the lane's full suite is clean.** **Not checked:** a full suite; a real deploy; the patch on
the later main the lane says file 2 will be cut on again.

## Forty-second round, 23 December: the Live Challenge lane's eleven demo fixes

`slice-patches/LC-DEMO-01` to `-11` on `claude/lane-live-challenge-game-design` at `ad832d2e9`. Each applied alone
on main `0d0883f236ff` with `git am`: **eleven checksums and eleven trees as the lane's note says; ledger exit 0 on
each.** No switches. Every product hunk read.

| # | Product change | Its test, patched | With main's code |
| --- | --- | --- | --- |
| 1 | `solverRaceEquivalence.mjs`: "has the line changed" ignores notation (signs, brackets, spacing) | 3 of 3 | 2 fail |
| 2 | a new card under the prompt on the class screen, the teacher's screen and the student's | 8 of 8 | fails |
| 3 | `liveChallengeAudio.js`: a leader is one student alone in front, with points | 2 of 2 | 2 fail |
| 4 | one CSS rule: the dialog is fixed over the screen | 1 of 1 | fails |
| 5 | a new helper scrolls the student page to its top when the scene changes | 4 of 4 | fails |
| 6 | the countdown card shares a grid cell with the box under it | 1 of 1 | fails |
| 7 | the report shows the standard's display code | 1 of 1 | fails |
| 8 | one sentence on the setup screen | 1 of 1 | fails |
| 9 | the class screen's headline for a line round comes from the room's settings | 1 of 1 | fails |
| 10 | three line heights | 2 of 2 | 2 fail |
| 11 | the medal's CSS: a least width, no wrapping | 1 of 1 | fails |

All eleven's code and tests on one tree (ledger files left out; they clash, as the lane says): lint exit 0; the 11
new test files 25 of 25; the Live Challenge, Solver Race and line-graph test files 1,192 of 1,192.

**Exact first-load bytes (gzip, hash names normalised), all eleven together:** sign-in 0, student Home **+17**,
teacher Home **+17**. Budget within baseline. Reading the built files, the only change in a file of the first load is
patch 1's; the rest are in the game's own files.

### Patch 1, what is paid

The changed function is called from one place, the grader for questions that carry a solver grader, and only
`functions/shared/solverRace.mjs` makes such questions. So this changes Solver Race scoring and nothing else: no
classwork, Test or My Math Path grading, and no stored score is rewritten. A line that matches the problem as given,
once notation is ignored, is now neither correct nor paid.

My own probe, 392 generated questions over every structure: **the right final answer is never read as "untouched"**
(0 of 392). The lane's test also holds that a real step is paid and a full answer scores 1.

What the new rule also does, as read: brackets are dropped before comparing, so a student who only removes the
brackets from `2(x+3)-6 = 6` (writing `2x+3-6 = 6`) is read as not having touched it. That line is wrong work and
earned nothing before either.

### Patch 2, can an answer reach the class screen

As read: no. The card draws two things from the room's public question: its `stimulus` (the table, graph, pairs or
steps My Math Path shows a student with the same question) and, for a workspace round, the equation to solve. The
server's own comment says the room's public question comes from the normal My Math Path sanitizer, and every
student's device already reads it from the same room. Nothing is fetched that was not already there, and no answer
field is read. I did not see it in a browser.

### Faults planted: 18, 17 red

| # | Fault | Result |
| --- | --- | --- |
| 1 | spellings compared again | red, 2 |
| 1 | numbers ignored, so a real step reads as untouched | red, 2 |
| 2 | the equation shown again when the prompt already writes it | red |
| 2 | the class screen loses the card | red, 3 |
| 2 | the teacher's screen loses it | red, 2 |
| 2 | a fraction drawn upside down | red |
| 3 | **a leader on 0 points is announced** | **green** |
| 3 | a shared first place is announced | red |
| 4 | the rule taken out | red |
| 5 | the page moves when a round is paused | red |
| 5 | results never open at the top | red |
| 5 | it moves even when already at the top | red |
| 5 | the student page no longer uses the helper | red |
| 6 | the card absolute again | red |
| 7 | the table keeps "texas:" | red |
| 9 | a naming game still says "Place two points" | red |
| 10 | the title's line short again | red |
| 11 | the medal may wrap | red |

**Patch 3, the one green.** With `if (!top) return null;` in place of the points check, `soleLeaderKey` names a lone
student on 0 points as the leader, and names the first of two students on 0 when their ranks differ; the patch's two
tests still pass. The lane's own words for this patch are "only when one student is in front, with points".
**Owed: a test that a first row with 0 points and nobody sharing its rank is not a leader.**

**Second cut of patch 3:** `5ae6a026be2a` gives tree `9178aa6c63f0`, as the lane says; ledger exit 0. Against
the first cut, one file changed: `liveChallengeNewLeader.test.mjs`, +9 lines. Its test: 3 of 3; with my fault, 1
fails. **TAKE.**

### Verdicts

Ten TAKE at once; patch 3 TAKE WITH CHANGES (the one test), and TAKE at its second cut. Full suite: the lane's own run on all eleven stacked on the two
landing files (main `dc8f618d28a3`, tree `443021df0e3e`), as the lane reports it: 22,413 tests, 22,411 pass, 0
fail, 2 skipped. I did not rebuild that tree and ran no suite. The lane will cut one landing file when the integrator
names the main; that cut needs its tree confirmed.

**Not checked, and it matters here:**

- **No browser.** Patches 4, 5, 6, 10 and 11 are about what is on the screen, and their tests only read the source or
  the style. I tried the game's own browser harness (`tests/browser/liveChallengeGame.mjs`): here it fails the same
  5 of 10 scenes on plain main as on the eleven joined, so it shows nothing either way. The five on plain main
  `0d0883f236ff`: `round-1-future-start` ("question/countdown was not rendered before startsAt"),
  `round-1-authoritative-start` ("missing: Round 1 of 2", where the page reads "ROUND 1 OF 2"),
  `round-1-pending-after-disconnect`, `round-2-open` ("missing: Round 2 of 2"), `finished` ("missing: Final
  Standings", where the page reads "FINAL STANDINGS" and "Loading your final place…"). It looks as if the harness
  reads the page's text as drawn, in capitals, and expects it as written; I did not dig further. Sent to the lane. The lane says it measured 4,
  5, 6, 11 and the title in 10 in a browser; I have only its word.
- Keyboard only at 1366x768 and 390 wide; the new card with large text; two graphs in one question.
- Patch 5 with a keyboard: the page scrolls but focus is not moved (as read).
- Patch 11 with a real tie.
- The patches on any main later than `0d0883f236ff`, and a full suite.

## Forty-third round, 23 December: Plane Space as one branch, and its records-only patch 8

The integrator chose one pull request for all seven Plane Space patches, with one ledger refresh at the end.
`slice-patches/PLANE-SPACE-8-LEDGER.patch` on the lane's branch at `04baa487c`, checksum `169034dd8a62`. The seven
files before it are byte for byte unchanged.

Rebuilt by me in the lane's order: #954's head `96ae078d0775`; `git am` 1 to 6; the content lane's lesson patch
(`968f4b89dca5`); `git am` 7 (tree `6f5400011a15`); main `6cfea1a5890e` merged in, clean (tree `160415587fb9`);
`git am` 8. **Final tree `d37c94959a57`, as the lane says.**

| Check | Result |
| --- | --- |
| Files patch 8 touches | 9, all under `docs/plans/switch-ledger/`; none anywhere else |
| Lines | +11, -106 |
| What is removed | 106 records, every one box b (behind the switch) |
| What is added | 9 records, every one box b: one whole-file "(added)" record for each of the nine tool files that later patches change |
| Ledger for the whole branch, against main `6cfea1a5890e` merged with #954 (tree `e621affc57c4`, made by me) | **exit 0**: every hunk has a box, none unexplained, none gone |
| The same without patch 8 | exit 1 |
| The ledger's own tests | 14 of 14 |

**Is anything hidden by the refresh?** No, as read. The nine files are all new in this branch, so against the
branch's base each is one added file, and one whole-file record in box b says so; the 106 smaller records described
the same lines patch by patch. Nothing moves out of box b, and no line of code or test changes.

**Verdict: TAKE.** The verdicts on the seven stand. **Not checked:** a build with the switch off, a suite or a
browser on the final tree. The off build was last compared on the earlier bases; the lane's suites for 7, 4 and 5 on
the previous head are still to come.

## Forty-fourth round, 23 December: STANDARDS-TEXT-AFTER-FIRST-PAINT

`e0a0c2e54e28` on main `6cfea1a5890e` gives tree `db407208180d`, as the lane says. Ledger exit 0, lint exit 0. No
switch. 56 files: the registry split in two (facts, and the 272 official sentences), readers moved, one small loader.

**What it does.** A standard's sentence is put on the standard when the full registry loads. The first load takes
only the facts; the sentences come after. Three values that used to be copied are now read when asked (a skill's
title, a ranked row's label, a profile's description), and "Recommended for you" waits for the sentences before it
draws.

### Bytes, built by me with fixed stamps

| gzip bytes | main `6cfea1a5890e` | patched | change |
| --- | --- | --- | --- |
| sign-in | 136,989 | 136,982 | -7 |
| student Home | 705,686 | 698,472 | **-7,214** |
| teacher Home | 819,937 | 812,837 | **-7,100** |

The lane's numbers exactly. With hash names normalised: -4, -7,281, -7,227. Budget: within baseline with the
patch's baseline, and with main's. **The baseline:** student Home 701,435 to 698,455, teacher Home 820,484 to
812,815 and 231 files to 230; sign-in's line unchanged. Lowered only.

### Is anything changed that should not be

| Check, main against patched | Result |
| --- | --- |
| Every export of the seven registry, label, graph and plan modules, once the full registry is loaded | the same; three exports added, none removed |
| 34 exported functions, each called with every standard code and skill id (540 inputs) | the same answers |
| What depends on the sentences, all 272 standards, before and after they arrive | only a skill's `label`, `description` and `title`. **The name a student sees never changes, and none is empty or a code before they arrive** |

**The lane's first worry: is a reader left on the sentence-free file that shows, searches or stores a sentence?** I
scanned every file under `src` and `functions` outside both first loads that looks up a standard or a skill and
reads a description, label or title, and asked whether its own imports bring the sentences. Two had none, and both
are false alarms: `WeeklyPathExplainer.jsx` (its label is a gap's name, not a standard's) and
`functions/mathPathFunctions.js` (it loads the full registry itself). On the server, the only code that stores a
skill's sentence is `pathRemediationPlan.mjs`, which now imports the full registry; `pathSessionRouting.mjs` uses
only the student's name for a skill.

Inside the first load I read each place that looks up a standard. A copy made too early would keep a label without
its sentence. I found two copies of a ranked row (`weeklyPathPlan.js`); the only reader of that label
(`weeklyPathChoice.js`) uses it when a skill has no student name, and all 272 have one. Not a fault, as read.

**Tests.** The new file and the two changed ones: 16 of 16. `recommendedSkillsCoverage.test.mjs` was rewritten from
matching the panel's source to mounting the panel and reading its cards: stronger, not looser.
`texasLogicGuard.test.mjs` moves one allowance to the file the logic moved to.

### Faults planted: 10, 9 red

| Fault | Result |
| --- | --- |
| the panel does not wait for the sentences | red |
| the server's plan loses the sentences | red |
| **the teacher's search loses its import of the sentences** | **green** |
| a row copied with its label as it reads now | red |
| a profile copies the sentence when built | red |
| a ranked row copies its label when built | red |
| the graph copies the title when built | red |
| a first-load file imports the whole registry again | red, 4 |
| one sentence changed | red |
| one listed name no longer matches its sentence | red |

**The green one.** The patch adds `import '../../texasStandards.js'` to nine files. Taking all nine out, three are
caught, three are not needed (the sentences reach them another way), and **`TeacherQuickSearch.jsx` is needed and
not caught**: without the line nothing in its imports brings the sentences, and all tests pass. The test finds
readers by five names they import, and the search reads standards by another. This is the gap the lane named
itself. **Owed: a test that fails when the teacher's search can run without the sentences.**

### In a browser

Chromium, the dev server of each tree, main beside patched:

| | Result |
| --- | --- |
| The lane's `pathTopicBrowser.mjs`, patched | exit 0, all scenes |
| "Recommended for you" (5 cards with their sentences), 1366x768 and 390 wide | the same text, character for character |
| A Grade 8 topic wheel, both sizes | the same text |
| The sentences held back 4 seconds, then read | the same text as main, no page error |
| Keyboard only at 1366x768 | the first Tab lands on the first card, with a 3px outline |
| Student Home and teacher Home in the teacher harness | the same but for the running clocks |

### Verdict

**TAKE WITH CHANGES**: the one test. Then it waits for the lane's full suite and the owner's yes by number. I found
no fault in what a person sees or in what is stored.

### The second cut `8dbf62a00b6d`

Tree `9d302dac05a4` on the same base, as the lane says. Against the first cut, one file differs:
`tests/platform/standardsTextAfterFirstPaint.test.mjs`, 14 lines added and 1 removed. No product file, so the
bytes above stand. Ledger exit 0. Its tests: 9 of 9. **My green fault again** (the teacher's search loses its
import of the wording): red now, 2 fail (the reader test, and a new test that loads the search by itself and must
find a standard by a word from its sentence). The change asked for is done.

The lane also reports, on a harness built as for production: the wording held back four seconds, the panel drew
once and whole; refused, the panel showed the short names. Its word, not mine.

### The third cut `2a5a1e97e9d6`

The lane's full suite on the second cut was not clean: 22,460 tests, 1 fail, 2 skipped. The fail was
`studentPanel.test.mjs`, "every card carries a plain-language reason and no reason codes": a card had no
description. The third cut is on main `5083a3cd6aac`, tree `466d6e333acb`, as the lane says; ledger exit 0.
Against the second cut the only changed lines are one import of the wording in that test, with its comment. The
test's assertions are the same.

**Was the test at fault, or the module?** The test, as I read it.

- `studentPanel.js` copies a skill's description onto a card when the card is made. So a card made before the
  wording arrives has none. That is a real property of the patch, and the question is whether any screen makes
  cards that early.
- Three files use the module. `RecommendedSkills.jsx` is in the first load and waits for the wording before it
  makes cards (my planted fault for that was red, first cut). `MyMathPathApp.jsx` and `MyMathPathDashboard.jsx`
  are loaded on demand, and by my own trace of their imports each brings the full registry.
- I planted a fault to test that trace: I removed the import the lane's reader test leans on (`pathMap.js`) from
  both files. The reader test stayed green, and rightly: the wording still reaches both through
  `MyMathPathWheel.jsx` and `strandConfig.js`. So the two screens have it by two roads.
- The module cannot bring the wording itself: it is in the first load, and that would put the 7 KB back.

The test loaded the module alone, which no screen does. Giving it the wording restores what it tested on main.

| Check on the third cut | Result |
| --- | --- |
| `studentPanel.test.mjs` and `standardsTextAfterFirstPaint.test.mjs` | 21 of 21 |
| First-load budget, my build | within baseline |
| Bytes as built, main `5083a3cd6aac` to patched | sign-in 137,017 to 137,010; student Home 706,398 to 699,117; teacher Home 821,011 to 813,835 |
| Hash names normalised | -4, -7,282, -7,227 |

### The suite on the third cut

The lane's full run on tree `466d6e333acb`: 22,494 tests, 22,491 pass, 1 fail, 2 skipped. The fail is
`deploymentVouches.test.mjs`, "the places this repository ignores are the allowed ones". The lane says an earlier
emulator run had left `tests/browser/emulator/firestore-debug.log` in its copy; with it removed that file passes
13 of 13; it did not rerun the whole suite, and asks whether that is enough.

What I ran, on the same tree in my own copy:

| | Result |
| --- | --- |
| The patch mentions that test or that log | no |
| `deploymentVouches.test.mjs`, no such log present | 13 of 13, twice |
| The same with an empty `firestore-debug.log` put in that folder | 12 pass, 1 fail, the same test |
| Plain main `5083a3cd6aac` with the same file put there | 12 pass, 1 fail, the same test |

(My own copy had the same leftover from an emulator run of mine, and failed the same way until I removed it.)

**It is enough for my TAKE.** The failure is caused by a file that is in no commit, it happens on main the same
way, and the test passes on the exact tree without it. The other 22,491 ran on this tree. It is still true that no
single run of the whole suite on this tree ended clean, and CI will be the first.

**One thing for the lane, not a change I require:** a card keeps whatever description it had when it was made. A
future screen that makes cards without waiting would show the short name with no test failing, unless it imports
`curateStudentPanel` by name, which the reader test does look for.

**Not checked:** the production build in a browser (mine was the dev server, where a page's files load one by one);
the panel drawing once, not twice, while the sentences are on their way, and the sentences refused (the harness
page loads them itself, so I could not hold them back from the panel alone: the lane's word only); PacingControls,
the Path simulator and the skill inspector in a browser; the server emulators; a full suite; a real Chromebook or a
slow network; the join with the 17 pull requests the lane lists.

## Forty-fifth round, 23 December: the places lane's landing set, cut again (records only)

`slice-patches/landing/` on `claude/lane-student-view-places` at `3654cb32b`: 27 files in six groups, cut on main
`6cfea1a5890e` (the README writes `6cfea1a586f1`, which is no commit; the trees are right on `6cfea1a5890e`).
Groups 2 to 4 are now one pull request: the lane found that group 2 alone, with the switch on, leaves a phone no
way to Tests until group 4's More button arrives.

Applied by me in order with `git apply --index`:

| Check | Result |
| --- | --- |
| Checksums against the README | 27 of 27 |
| Tree after each file | 27 of 27 as the README says |
| Tree after each group | `a889d5e45c70`, `ea1cd19940ba`, `38a68c53eae6`, `c8a9c9158685`, `dea8da8a7477`, `cd1c5df68695` |
| Ledger for each group against the group before it | exit 0, all six |
| 3 files marked "as read" (51, 71, 92) | each is byte for byte a file I hold from my own audits |
| 24 files marked "records cut again" | **every added and removed line outside `docs/plans/switch-ledger/src/` is the same as in the file I hold with the "as read" checksum** (my own comparison, not the lane's script). The older files are in mail format; its separator lines are not counted |
| Records the set adds under `docs/plans/switch-ledger/src/` | 278, every one box b (behind the switch) |

### Cut again on main `5083a3cd6aac` (lane branch at `7113af0b3`)

Main moved and one patch no longer applied, so the lane cut the set again. Applied by me in order on
`5083a3cd6aac`: 27 of 27 checksums and trees match the new README; group ends `61e72dbe10b8`, `197b83575ebd`,
`d8f121d6ca68`, `1182eb38a0d0`, `7d4ad9702937`, `46994feca653`; ledger exit 0 for each group against the one
before. Thirteen files differ from the cut above (22, 31, 52, 61 to 66, 81 to 84) and fourteen are the same bytes,
as the lane says. In all thirteen, every added and removed line outside `docs/plans/switch-ledger/src/` is the
same as in the cut above. The records added are again 278, all box b. The README's main id is corrected.

The lane reports, on the cut above: CI's student-view browser checks passed after each of the six groups, the
secure Test check 193 ok each time, so a phone has its way to Tests after groups 2 to 4. Its word; I ran none.
The full suite on the new end tree `46994feca653` is running.

### Replaced: cut on main `5083a3cd6aac` merged with #926's head (lane branch at `6fdea8771`)

The lane withdrew the cut just above within minutes and cut the set on main `5083a3cd6aac` merged with #926's head
`5b741a6d9f5f`. I made that merge myself: tree `74a92766b67d`, as the lane says. Applied in order: 27 of 27
checksums and trees match the README; group ends `3e5da0d87151`, `2fe0b6fca143`, `cc5025392a09`, `d9f6f00a6df7`,
`ab2b8f17ba95`, `f07b76630f18`; ledger exit 0 for each group against the one before. Against the first cut I
confirmed, 17 files differ (22, 31, 41, 42, 44, 52, 61 to 66, 72, 81 to 84) and 10 are the same bytes, as the lane
says; in all 27, every added and removed line outside the ledger's records is the same. 278 records, all box b.

**Records only, confirmed, for all six groups.** The lane expects groups 5 to 9 to be cut once more. The base is
not main: it holds #926, which is not merged, so this stands only if #926 lands as that head.

### Replaced again: on main `5083a3cd6aac` with #926 and #958 (lane branch at `1145ca5c4`)

The integrator fixed the order (#926, #958, groups 2 to 4, #954, the rest), so the lane cut the set a third time
today. This is the cut that counts; the two above are withdrawn.

**The base.** I built it by the teacher-view lane's written recipe (`slice-patches/landing-5083a3cd6/README.md`):
main merged with #926's head `5b741a6d9f5f` gives tree `74a92766b67d`; that merged into #958's head `8070abae66d5`,
taking the earlier step's copy of the three files git stops at, then `5-pr958.diff`, gives **`272a602a8726`**, as
both lanes say. A plain merge of #958 does not give it: it conflicts in `ToReview.jsx`.

| Check | Result |
| --- | --- |
| Checksums and trees against the README | 27 of 27 |
| Group ends | `ff7de4b19f3d`, `5cf2ac1b215f`, `04fdde1a465c`, `0a9c38cbb1ac`, `dbc06c8fd49d`, `4c6b63094bea` |
| Ledger for each group against the one before | exit 0, all six |
| Lines outside the ledger's records, against the first cut I confirmed | the same in all 27 (17 files differ in records, 10 are the same bytes) |
| Records added | 278, all box b |
| `950-join.diff` `3eb9de3c963d` (one record file) | #950's head `30b66369cfe4` merged with the base, main's copy of `App.jsx.json`, then the diff: tree `f2b728fa1641`, the same as after patch 23; ledger exit 0 |

**Records only, confirmed, groups 2 to 4 and the rest.** It stands only if #926 and #958 land as those heads and
by that recipe. The lane says the one full suite will be on the withdrawn middle cut's end tree `f07b76630f18`,
not on this one; so no full suite will have run on this cut's trees unless one is added.

### Fourth cut of the day: on the base with #954 joined (lane branch at `7de7b0152`)

The integrator put #954 before this set, so the base is now `29a1c4f6fc05` (the join I confirmed in the fiftieth
round). This is the cut that counts; the three above are withdrawn.

| Check | Result |
| --- | --- |
| Checksums and trees against the README | 27 of 27 |
| Group ends | `baf57f2eb80b`, `2b7e9333e7f5`, `1507cdd9bc58`, `9fd6a1bd8014`, `a02623573282`, `b619429f7089` |
| Ledger for each group against the one before | exit 0, all six |
| Lines outside the ledger's records, against the first cut I confirmed | the same in all 27 (17 files differ from the last cut, in records only) |
| Records added | 278, all box b. Two box a lines also show in the diff: they are #954's own entries, same key and words, rewritten only because a line now follows them |
| Workflows (the standing step) | `student-runtime-browser-gates.yml` parses; 10 jobs to 10, none lost, 105 steps to 109 |
| `950-join.diff` `e33b3647aaff` (two record files now) | #950's head `30b66369cfe4` merged with the base stops at exactly those two files; the base's copy of each, then the diff: tree `54036efbd6b3`, the same as after patch 23 |

**Records only, confirmed.** It stands only if #926, #958 and #954 land as the heads and by the recipes these
trees were built from.

**Not checked, and now the larger gap:** no build, browser check or suite on any tree of this cut, by me or (yet)
by the lane. The lane's one full suite is running on `4c6b63094bea`, the end tree of the cut before this one,
which does not hold #954. So the first full run of this set together with #954 will be CI's.

**The lane's suite, received 21:13 UTC.** On `4c6b63094bea`, the end tree of the cut before this one (no #954 in
it): 22,704 tests, 22,702 pass, 0 fail, 2 skipped, exit 0. The lane's run, not mine. A second full run on
`b619429f7089`, the end tree of this cut, is to follow its browser checks on `baf57f2eb80b`.

**On the recut join `5484d6cba793`** (lane branch at `8c8bd7259`): the 27 patches and `950-join.diff` are byte for
byte the files of `7de7b0152`. Rebuilt by me: 27 of 27 trees as the README now gives them; group ends
`ff260aa9c623`, `e30d965a67fe`, `4a85239c9670`, `643a1794ecbe`, `527e3f6a191b`, `e07de29714c8`; ledger exit 0 per
group; the #950 join gives `c2b511de5c6b`, the tree after patch 23. The lane's full suite with #954 now runs on
`e07de29714c8`.

### Fifth cut: one test line changed, on #954's mended join (lane branch at `f7270791f`)

**The first full run of this set with #954 found a real break**, as feared above: #954 renames Recovery's
per-question button to "Save answer", and the Places driver tabbed to a button named "Submit…". Six of the
driver's checks failed on `e07de29714c8`. No product fault: the test was looking for a name that is gone.

One file differs from the fourth cut: `71-SV-6-1-places.patch`, now sha256 `44bf929bdb6c…` (was `defc8865f570…`).
I compared the two: one line of `tests/browser/newStudentViewPlaces.mjs`, the Tab target, now `/^Save answer$/`,
and the check's label. The other 26 patches and `950-join.diff` are byte for byte the same.

| Check | Result |
| --- | --- |
| Base | `6d49b3ce52b6`, #954's mended join, rebuilt by me |
| Checksums and trees against the README | 27 of 27 |
| Group ends | `ad45a8136375`, `91d207977a7a`, `39b69c1174e0`, `21918662cda2`, `a7756e8ce8ff`, `f124bb59cf67` |
| Ledger per group | exit 0, all six |
| The driver's recovery part on `f124bb59cf67`, CI's fonts, run by me | exit 0, all passed, at 1366 and at 390 |
| The old line put back | exit 1, 5 failed: Tab does not reach the button at 1366 or 390, and the answer is then not saved |

The new line is not weaker: the journey still has to reach the button by Tab, press it, and find the answer saved
to the account and there on coming back.

**Confirmed, and no longer records only:** this cut changes a test, and I read and ran it.

**Whose runs.** The lane's full suite, on `e07de29714c8` (the fourth cut's end, before #954's mend and before this
line): 22,809 tests, 22,807 pass, 0 fail, 2 skipped. Not repeated on `f124bb59cf67`; there the lane ran 18 related
test files, 211 of 211. The lane's browser checks after groups 5 to 9 on the new base were still running.
(The platform suite does not run the browser drivers, which is how a clean suite and a red driver sat together.)

**Not checked by me:** the driver's other seven parts; a build; the suite.

**On #954's newest join `015254d46c12`** (lane branch at `1774db9b3`, 00:38 UTC on 24 December): the 28 files are
byte for byte the fifth cut's. Rebuilt by me: 27 of 27 trees as the README gives them; group ends `9ffab6e0751a`,
`e545313f92cc`, `5226d3ef2731`, `d1e239a20ce6`, `6f45fec5c880`, `ad1b1a37d7c2`; ledger exit 0 per group.
The lane's browser checks after groups 5 to 9, its runs and on the join before this one (`6d49b3ce52b6`, two
browser test files earlier): every driver exit 0; Places 464, 480 and 480 checks after groups 7, 8 and 9;
SecureTest 193 each time.

**So: records only, confirmed.** The product code and tests are what was audited; the verdicts on those patches
stand.

**Not checked:** a build with the switch off per group, lint, any browser check, a suite (the lane says its own are
running and the full suite on the end tree `cd1c5df68695` is still to come); the phone's way to Tests with the
switch on after groups 2 to 4, which is the fault that caused the regrouping; that each "as read" checksum is the
cut the earlier verdict was given on, beyond my still holding a file with it.

## Forty-sixth round, 23 December: LC-GAME-HARNESS, and batch seventeen in CI's font

### LC-GAME-HARNESS `3958063a8c19`

One commit on main `6cfea1a5890e`, tree `b823c9b58b87`, as the lane says. Ledger exit 0. Two files, both under
`tests/browser/`; nothing a student or teacher runs.

| Check | Result |
| --- | --- |
| `liveChallengeGame.mjs` on main with the patch | exit 0, 10 of 10 scenes (5 of 10 on plain main, forty-second round) |
| The same on the eleven LC-DEMO patches joined | exit 0, 10 of 10 |
| `liveChallengeRepeatedMatches.mjs` on the eleven joined | exit 0, 18 of 18 |
| Fault planted: the question drawn before the start | red, `round-1-future-start` fails, 9 of 10 |
| The emulator and the dev server after each run | stopped (they were left running before) |

**The four changed expectations, read hunk by hunk.**

1. Before the start the script now wants the question absent, where it used to want it present. The app's own
   comment at `LiveChallengeStudent.jsx:701` states the rule (the question is mounted only at GO), so the old
   expectation was the stale one. My planted fault proves the new one bites.
2. One console error is allowed in one step: the exact message the step causes by cutting the connection. Any other
   error in that step still fails.
3. Styled capitals are turned off before the words are read. This changes what the script reads, not what it
   requires.
4. The scripts now write the student's invite, which the finish screen waits for.

**TAKE.** This also means the eleven LC-DEMO patches have now been through both game scripts in a browser, by me.

**Not checked:** the lane's second fault (the final place dropped); a full suite (the lane ran 3,040 tests in the
files that mention these scripts, not the whole suite); the sizes in LC-DEMO 4, 5, 6, 10 and 11, which these
scripts do not measure.

### Batch seventeen in the font CI draws with

The polish lane reports that its browser checks were drawn in Inter, which is narrower than CI's font, and asks that
its layout results not be counted yet. Mine were drawn in Inter too. I ran batch seventeen again with
`FONTCONFIG_FILE` set to `tests/browser/support/ciFonts.conf` (the browser then draws in DejaVu Sans), on main
`0d0883f236ff` with the four patches and the lobby's second cut:

| Check | In CI's font |
| --- | --- |
| `clearFilterKeepsPlaceJourneys.mjs` | exit 0, 6 ok |
| `combineHeadsWholeJourneys.mjs` | exit 0, 3 ok |
| `projectorTitleWholeJourneys.mjs` | exit 0, 27 ok |
| `projectorLobbyStartJourneys.mjs` | exit 0, 38 ok |
| My own Tab trace of the lobby at 100%, 150% and 200% | Start Challenge is reached at all three |

So my four verdicts on batch seventeen hold in CI's font. **Not redone in CI's font:** my browser work on batches
fourteen to sixteen and on any other lane's patch; the mutations; the lane's own rerun on tree `f7b45131beae`,
which I wait for.

## Forty-seventh round, 23 December: PHONE-ROUND-LATE-FIRST-FRAME

`86a203fc2804` on main `6cfea1a5890e` gives tree `09f606ccc353`, as the lane says. Ledger exit 0, lint exit 0. Two
files: `tests/browser/liveChallengeShellQa.mjs` (the browser check CI runs) and its platform test. No product file.

**What it changes.** The check watches where the question sits on a phone while the connection drops. It used to
start measuring before the page had drawn a frame; on a slow machine the record was empty, and an empty record was
reported as "moved the question". Now the watch waits (up to 10 seconds) for its first reading, and an empty record
is reported as "never read".

**Is the check loosened?** No, as I read each hunk:

- An empty record failed before and fails now, with a truer message.
- More than one pixel of movement failed before and fails now; the limit is the same line.
- If the 10 seconds run out with no reading, the wait ends and the empty record then fails.
- The test file drops one line that matched the old check's source text and adds two tests that run the watch
  itself on a page whose frames come only when told.

| Check | Result |
| --- | --- |
| `liveChallengePhoneHoldsDrivers.test.mjs` | 8 of 8 |
| Fault: the watch does not wait for a frame | red, 1 fail |
| Fault: a 50 pixel move is allowed | red, 1 fail |
| Fault: an empty record passes | red, 1 fail |
| `liveChallengeShellQa.mjs` itself on the patched tree, Chromium with the emulator | exit 0, all eleven scenes, "no findings"; `phone-round` passes |

**TAKE.**

**Not checked:** the lane's proof that a first frame held back 0.7 seconds gives CI's two findings on main and none
with the patch (I ran the check once, at this machine's own speed); the check in CI; a full suite (the lane has not
run one on this tree either).

**A note on my own harness.** My first run of this check gave 25 findings, none about the question. The cause was
mine: my worktrees link `node_modules` from the main checkout, and this check's dev server refuses files outside
its own folder (403). In a worktree with its own copy it runs clean. Browser checks that start their own dev server
need that; the ones I ran before through the teacher harness were not affected, as they loaded.

## Forty-ninth round, 23 December: ROW-236-233, plain words when the connection drops

`83ec3b8680f4` on main `5e709c6d28ac` gives tree `b9547689526a`, as the lane says; it also applies cleanly on
current main `5083a3cd6aac`. Ledger exit 0, lint exit 0. No switch. Three product files, 24 lines.

**What it does.** With no connection, the Firebase library fails a call with the one word "internal". A Test's
Start and Submit showed that word; classwork showed "Device reporting unavailable (callable-internal)". Now the
Test's error reader counts that as a lost connection, never passes a bare code word on as a message, and Start,
Submit and reopening a question each have a plain sentence. The classwork line says "MathMaster can't be reached
right now. Check your connection." and shows only for three codes.

**The secure Test.** Only what is said after a failed call changes. I read all six places that use the reader
(save, move, start, reopen, flag, finish): none changes when a test locks, ends, saves or is graded. A lock, a
pause, time up and "already submitted" are all decided before the changed line, and from the server's details or
from sentences, which the code-word rule leaves alone.

### The error reader, main against patched, 14 inputs

| Error | main | patched |
| --- | --- | --- |
| "internal" from the library | other, shows "internal" | connection problem, no word |
| "INTERNAL" (server reached and failed) | other, shows "INTERNAL" | other, no word |
| `unavailable`, `deadline-exceeded` | connection problem | the same, no word |
| **a bare "offline", "network" or "NetworkError"** | **connection problem** | **other, no word** |
| a bare "paused", "UNAUTHENTICATED", "Timeout" | other, shows the word | other, no word |
| any sentence | unchanged | unchanged |

**The change I ask for.** The reader strips a one-word message first and then looks for "network", "offline" or
"failed to fetch" in what is left. So those words alone no longer count. The student would then read "The test
could not be submitted yet. Try again." where main gave the connection words, and a save would say "isn't saved
yet. Try again." where main said "You're offline". I found nothing in the repository that throws such a bare
word, so this is narrow; but it is a step back that nothing asked for. **Owed: test the words on the message as
sent, with a test line for a bare "offline".**

### Checks

| Check | Result |
| --- | --- |
| `connectionLostWords.test.mjs` | 2 of 2 |
| All `secureExam*` platform tests with it | 125 of 125 |
| `secureExamNavigation.mjs` in Chromium, laptop and phone | 572 pass, 2 fail. **The 2 are on the plain base too** (562 pass, the same 2 fail): a window resize my browser refuses in `backtrackJourney`. The six new offline steps pass; back online, Submit turns the test in |
| `connectionLostLine.mjs`, laptop and phone | exit 0 |
| First-load budget | within baseline |

### Faults planted: 4, all red

| Fault | Fast tests | Browser check |
| --- | --- | --- |
| "internal" not counted as a lost connection | 1 fail | |
| a code word passed on as the message | 2 fail | |
| Submit loses its new sentence | green | red, laptop and phone |
| the code word back in the classwork line | | red |

### The second cut `767c84e11f3f`

On main `5083a3cd6aac`, tree `a16410ad7d73`, as the lane says. Ledger exit 0, lint exit 0. Against the first cut,
in product, tests and CI: one word in the reader (it now looks for "network", "offline" or "failed to fetch" in the
message as sent) and four test lines for the three bare words. The reader's answers on my 14 inputs: the three bare
words are a connection problem again; the rest as in the table above. All `secureExam*` tests with the patch's own:
125 of 125. **My finding put back: red, 1 fail.**

Bytes on this main by my builds: sign-in 137,017 to 137,014; student Home 706,398 to 706,417; teacher Home 821,011
to 821,009. The lane's figures exactly. As built the teacher's and sign-in's totals fall only because hashed file
names changed; with names normalised the patch adds 30 bytes to each Home and none to sign-in. Budget within
baseline.

**Not rerun on this cut:** the two browser checks (the lane reports the offline journey 10 of 10); a full suite
(queued by the lane).

### Three things for the owner or the lane, not changes I require

- The classwork line used to show for any reporting failure, with its code. It now shows only when the server was
  not reached. Any other failure of device reporting shows the student nothing.
- A server that fails without a proper answer reads as no connection, so the student is told to check the
  connection (the lane says this too).
- With Submit's sentence removed, only the browser check notices; the fast tests do not.

**Verdict: TAKE WITH CHANGES**, the one above.

**Not checked:** a full suite by me (the lane's count is above); keyboard-only at 1366x768 by my own hand (the
lane's check drives a laptop and a phone); 200% text; a real server or a real dropped Wi-Fi; a screen reader; the
join with ROW-232 and TEST-SCRATCHPAD-KEEPS-DRAWING, which the lane says meet it in one ledger record each.

### Plane Space patches 4 and 5, the lane's counts

Recorded as the lane reports them, on #954 at `84647eb8e5`, files unchanged. Patch 4 (tree `82aa855720ce`): lint 0;
tools 2,091 of 2,091; off build identical to #954's; first load within baseline; `test:platform` 22,403 tests,
22,401 pass, 0 fail, 2 skipped. Patch 5 (tree `dd4060a919b6`): the same gates; tools 2,099 of 2,099;
`test:platform` 22,423 tests, 22,421 pass, 0 fail, 2 skipped. The lane says its browser checks were last run on
the earlier base, not on #954. I have not rebuilt these trees on that head.

## Forty-eighth round, 23 December: LC-DEMO-02 recut, and row 83's two fixes

### LC-DEMO-02 recut `b4c7fc626d5b`

Six commits on main `0d0883f236ff`, tree `0c974ca610df`, as the lane says. Ledger exit 0, lint exit 0. The first
four commits are the cut I read; two are new: the equation's size is worked out from its length
(`equationEms` in `roundEquationLatex.js`, used in `RoundQuestionMaterial.jsx`), a browser check with its page
and its CI step, one fast test, and the ledger.

**I passed a fault on the first cut.** I had not seen it in a browser (said so then). The new check, run by me
against the first cut's screen:

| Width | First cut: equations shown whole | Recut, Inter | Recut, CI's font |
| --- | --- | --- | --- |
| 1024 | 92 of 99 | 99 of 99 | 99 of 99 |
| 1280 | 48 of 50 | 50 of 50 | 50 of 50 |
| 1366 | 48 of 50 | 50 of 50 | 50 of 50 |
| 1920 | 50 of 50 | 50 of 50 | 50 of 50 |
| 390 | 15 of 50 | 50 of 50 | 50 of 50 |

| Check on the recut | Result |
| --- | --- |
| `liveChallengeQuestionMaterial.test.mjs` and `pass3BrowserDriversInCi.test.mjs` | 43 of 43 |
| Fault: a sign counted as narrow as a digit | fast test red (1 fail); browser check red (12 equations past the box) |
| Fault: the equation is never made smaller | fast test red (1 fail); browser check red (12) |
| First-load budget | within baseline |

**TAKE when a full suite is clean.** The lane ran 928 game and CI-list tests, not the whole suite.

**Not checked:** the student's own screen with the new sizing (the check drives the projector); the console at
teacher widths in a browser; the join with the other nine LC-DEMO patches after this recut (my join was of the
first cut); a Chromebook's own browser version (the sizing uses container units).

### Row 83: LC-DEMO-06 or COUNTDOWN-IN-ITS-BOX

The Live Challenge lane asks me to name one. Both mend the same fault and I took both. It is the integrator's
decision; this is what I measured. The polish lane's browser check (`countdownInItsBoxJourneys.mjs`, 25 steps),
run by me on main `0d0883f236ff`:

| Tree | Inter | CI's font |
| --- | --- | --- |
| plain main | | exit 1, 20 ok, 5 fail |
| LC-DEMO-06 `5c44ba133368` | exit 0, 25 ok | exit 0, 25 ok |
| COUNTDOWN-IN-ITS-BOX `1d22e46b4aa8` | exit 0, 25 ok | exit 0, 25 ok |

So both pass the stronger check. They differ in how:

- LC-DEMO-06 puts the card and the empty box in one grid cell, so the taller one sets the height. Its own test only
  reads the source.
- COUNTDOWN-IN-ITS-BOX lays the card over the box with a margin of minus 220 pixels, which must stay equal to the
  box's least height written elsewhere. It brings the browser check and its CI step.

**My recommendation: LC-DEMO-06's product change with COUNTDOWN-IN-ITS-BOX's browser check and CI step added.**
The grid cell has no number to keep in step, and the browser check is the only test of the two that measures the
screen. That joined cut does not exist yet; I will read it when the lane sends it.

### The joined cut for row 83: LC-DEMO-06 `e9ed8dd079bb`

Three commits on main `0d0883f236ff`, tree `f55fc671bdae`, as the lane says. Ledger exit 0, lint exit 0. Against the
first cut `5c44ba133368`: five files added or changed, none under `src`. The browser check, its page and its page's
script are the polish lane's files unchanged (compared with COUNTDOWN-IN-ITS-BOX applied on the same base); the CI
step and the list row differ from theirs only in their wording.

| Check | Result |
| --- | --- |
| `liveChallengeCountdownCard.test.mjs` and `pass3BrowserDriversInCi.test.mjs` | 35 of 35 |
| `countdownInItsBoxJourneys.mjs`, CI's font | exit 0, 25 ok |
| The same, Inter | exit 0, 25 ok |
| Fault: the shared grid cell taken away | browser check red (20 ok, 5 fail); fast test red (1 fail) |

**TAKE when a full suite is clean.** The lane ran 920 game and CI-list tests, not the whole suite.

On LC-DEMO-02 the lane adds, as its word: the student's own screen does not use the new sizing (only the class
screen and the teacher's round panel do), and the nine remaining patches stack on landing files 1 and 2 with ledger
0 and 1,284 of 1,284 tests. I have not rebuilt that stack.

**Not checked:** the new CI step in CI; first-load bytes again (no product file changed from the cut I measured);
a full suite.

### #963, the two tests-only patches on main `716113f5d045` (forty-sixth and forty-seventh rounds)

Rebuilt by me on main `716113f5d045`: LC-GAME-HARNESS gives tree `eac02ee6ad25` (the pull request's commit
`57ef074e4`), then PHONE-ROUND-LATE-FIRST-FRAME gives `45d6abcf7e43` (commit `e68fdaef9`). Four test files, ledger
exit 0. On that tree, Chromium with the emulator: `liveChallengeGame.mjs` 10 of 10; `liveChallengeRepeatedMatches.mjs`
18 of 18; `liveChallengeShellQa.mjs` exit 0, all eleven scenes, no findings; the phone-holds test 8 of 8.

**Not covered:** the pull request's head is `1a341c68e` (tree `f00b3b3891d9`) with a third commit, a browser harness
that signs a student in under the real rules (7 files, 496 lines, one script line in `package.json`). No lane has
sent it to me and I have not audited it.

### Plane Space patch 7, the lane's counts (forty-third round)

Recorded as the lane reports them, on #954 at `84647eb8e5` with the content lesson patch before it, tree after
`1da47e609053`, file checksum unchanged: lint 0; tools 2,103 of 2,103; off build 787 files, none different from
#954's own build; first load within baseline off and on; `test:platform` 22,437 tests, 22,435 pass, 0 fail, 2
skipped; emulator 26 of 26. I have not rebuilt that tree (the head of #954 moved from the one I applied on).
Patches 4 and 5 are running.

## Fiftieth round, 23 December: the join of #954 onto main with #926 (tool-sample lane)

`JOIN-954-ON-926.patch`, sha256 `cab1ff4b38627e518ef45edeb3f0d0509378fddb5f632c88660fc0bb30346168`, on
`claude/lane-tool-sample-never-graded` at `322bc732093e`. The integrator asked for it to be checked.

**Rebuilt by me.** Main `5083a3cd6aac` merged with #926's head `5b741a6d9f5f` (which holds #925): tree
`74a92766b67d`. That merged into #954's head `96ae078d0775` (still its head): git stops at 13 files. Main's side
of those, then the patch: tree **`333b426d7e9e`**, as the lane says.

| The lane's claim | What I found |
| --- | --- |
| The 13 conflicted files are all switch-ledger records | yes, all 13 under `docs/plans/switch-ledger/` |
| Every other file is exactly git's own merge | yes: the patch touches those 13 files and no other |
| Each record holds both sides' entries, none lost, none doubled | yes, file by file: every entry either side added is in the result word for word, none twice, none that neither side had (13 files, 0 with a problem) |
| Ledger 0 against main and against main with #926; lint 0 | exit 0, exit 0; lint exit 0 |
| Workflows (the standing step) | `student-teacher-journeys.yml` parses; 24 jobs to 25 against #926's side, none lost, no job with fewer steps |

**Confirmed, as a join of records.**

**What this does not show.** Git merged 18 product files that both sides had changed, without stopping:
classModel.mjs, App.css, App.jsx, AssignmentIntakeBase.jsx, QuestionEngine.jsx, SignInAccess.jsx, StepByStepAlgebraCore.jsx, TexasStandardsDashboard.jsx, assignmentWorkspaceView.jsx, studentShellViews.jsx, workspaceAssignmentActions.js, AdaptivePreview.jsx, LessonPreflightModal.jsx, LiveClassMonitor.jsx, GradebookGrid.jsx, teacherPlaces.js, assignmentV5AuthoringBoundary.test.mjs, newTeacherView.test.mjs. "Git's own merge" is true of them, and nothing yet says the merged code is right: no test has run on this
tree by anyone. The lane's full run is starting, on this tree with three more rows on top, so it will not be a run
of this exact tree either. I ran no test, build or browser check on it.

### Replaced: the join onto main with #926 and #958 (`JOIN-954-ON-958.patch`)

#958 now lands before #954, so the lane cut the join again; the one above is withdrawn. sha256
`563c4c1b4a73d60ca0c40cf0b6d5a411647419ed2a7509927f73db96e1eafbd1`, lane branch at `e9815b748947`.

Rebuilt by me: the base `272a602a8726` (main with #926 and #958, built in the forty-fifth round) merged into #954's
head `96ae078d0775` stops at 14 files, all ledger records. Main's side of those, then the patch: tree
**`29a1c4f6fc05`**, as the lane says. The patch touches exactly those 14. In each record every entry either side
added is present once, word for word (14 files, 0 with a problem; the new one is `saveStatusModel.js.json`, 1 from
#954 and 7 from main's side, 8 in the result). Ledger exit 0 against the base; lint exit 0; no workflow file differs
from the base's side, and against #954's side the workflows parse with no job lost.

With `ROW-533-534.patch` and `ROW-546.patch` on top I get tree `a4829086506c`, as the lane says, ledger exit 0 for
the whole against the base. **I have not audited those two row patches**; I only applied them to confirm the tree
the lane's full run is on.

**Confirmed, as a join of records.** As before it does not show the merged code is right: git merged 20 product
files that both sides had changed without stopping, and I ran no test on it. The lane's full run is on
`a4829086506c`.

### Replaced again: the join had a failing test I did not find

I confirmed `29a1c4f6fc05` without running a test on it, and said so. The Plane Space lane then found one red on
it: `administrationPlainWords.test.mjs` looked for the "Administration" heading by an exact source line, and main's
teacher view change (#958) gave that line a third title. On #954's head alone the test passes; on the join it
failed. **I reproduced that: 0 of 1 on `29a1c4f6fc05`.** A merge that git makes without a conflict is not a tested
merge, and here it was not.

The recut: `JOIN-954-ON-958.patch` on `claude/lane-tool-sample-never-graded` at `865a3dac6`,
sha256 `cddf6727bb34d31b16d5d81849d502b0df41db4c0f293bdafd8b907b602181f3`. Base unchanged, `272a602a8726`.

| Check | Result |
| --- | --- |
| Same recipe (14 record conflicts, main's side, the patch) | tree `5484d6cba793`, as stated |
| Against the join I confirmed | one file, that test: 2 lines added, 1 removed. It now finds the heading by `{adminMode ? 'Administration' :` and fails with a plain message if it is not there |
| The test | 1 of 1 on the new tree |
| Heading taken out of the screen | red |
| The line's other two titles changed | green, as it should be |
| Ledger against the base | exit 0 |

**Confirmed.** The lane's other two planted faults (sentence missing, old wording) I did not repeat. A full run on
the join with rows 533, 534 and 546 (`1ca38f591f7c`) is going at the lane; no result yet.

**What this moves.** Every tree I confirmed on `29a1c4f6fc05` in the rounds below is now on a withdrawn base:
Plane Space's line (fifty-first), the places set's fourth cut (forty-fifth), the joins of #934, #960 and #962
(fifty-second) and ROW-405 on them (fifty-third). None of those patches or joins touches that test file, so they
should apply unchanged and only the tree ids move; but the ids on this page for them no longer name what will land.

**The same files on the recut join, applied by me** (base `5484d6cba793`; every patch and join file unchanged, none
failed to apply):

| What | Tree on `29a1c4f6fc05` | Tree on `5484d6cba793` |
| --- | --- | --- |
| Plane Space, after patch 8 | `5d9404240ce7` | `171b781f996b` |
| Places set, after groups 2 to 4 | `baf57f2eb80b` | `ff260aa9c623` |
| Places set, the end | `b619429f7089` | `e07de29714c8` |
| #934 joined | `e1af7acde8bd` | `022434f4d97e` |
| #960 joined | `ac24f41f89e0` | `4696e40c73db` |
| #962 joined | `6798c8aa9085` | `f4dd31598d32` |
| All three joined (no conflict; ledger exit 0) | `6ef1fced69ab` | `43c7d5b23dbb` |
| ROW-405 on the three | `f787b9ade55b` | `94cf1346fc16` |

These are my ids, for the lanes to match when they recut; the right-hand trees differ from the left only in that
one test file. Nothing was built or tested on them.

### Replaced a third time: #954 gets a tests-only mend (22:30 UTC)

#954 is to get one more commit to mend its red forced-colours jobs: `JOIN-954/954-MEND.patch`,
sha256 starting `81f841487896`, on `96ae078d0775`, lane branch at `68b29f4ca`. Two files, both tests
(`tests/browser/accessibilityTeacherScreens.mjs`, `tests/platform/accessibilityCertificationContract.test.mjs`).
The join patch is unchanged (`cddf6727bb34`).

Rebuilt by me: mended head tree `c20a65d43b1d`, as stated; merged with `272a602a8726`, the same 14 record
conflicts and no other; join tree `6d49b3ce52b6`, as stated; ledger exit 0; it differs from `5484d6cba793` in those
two files only; no workflow touched. The contract test and the Administration test pass on it (run by me, those two
files only). **Tree confirmed.** Whether the mended check is any weaker is audit ten's question, not answered
here. The mend is not yet on #954's branch.

**22:33 UTC:** #954's head on GitHub is now `d7198e8d83ab`, and I fetched it: its tree is `c20a65d43b1d`, the mended
tree I built. So `6d49b3ce52b6` is the join on #954 as it stands.

The same downstream files again, applied by me on `6d49b3ce52b6`, all unchanged and none failing:

| What | Tree on `6d49b3ce52b6` |
| --- | --- |
| Plane Space, after patch 8 | `008d7cd78ab2` |
| Places set, after groups 2 to 4 | `ad45a8136375` |
| Places set, the end | `b2fc2bf41c6a` (the fourth cut; the fifth, with one test line changed, ends `f124bb59cf67`) |
| 05-I on the places set's end | `ba4c84370dda` (on the fourth cut's end) |
| #934 joined | `8f3e76bedf2d` |
| #960 joined | `8bdfb4582d11` |
| #962 joined | `7b4ef527d9bd` |
| All three joined (no conflict; ledger exit 0) | `0a61547b01f9` |
| ROW-405 on the three | `312020a39693` |

The screens lane (page at `f16db5d44`) and the polish fixes lane sent the same ids for the three joins, all three
together and ROW-405: they match these.

The ids in the table above this one are withdrawn with their base. Nothing built or tested on the new ones.

### Replaced a fourth time: #954's head repairs two honors browser tests (00:20 UTC, 24 December)

#954's head on GitHub is `19680aa779e2`, fetched by me: tree `cf9e11401097`, as the tool-sample lane states. Against
the head before (`d7198e8d83ab`) two files differ, both browser tests
(`teacherWorkflow/dol2ReviewHonorsJourneys.mjs`, `teacherWorkflow/honorsCcmrJourneys.mjs`); I did not read them.
The join patch is unchanged (`cddf6727bb34`).

Rebuilt by me from that head: the same 14 record conflicts and no other; join tree **`015254d46c12`**, as stated;
ledger exit 0; it differs from `6d49b3ce52b6` in those two files only; no workflow touched. **Confirmed.**

With `ROW-533-534.patch` (`52bb841b56bb`) and `ROW-546.patch` on top the lane states `bfe12b09bfda`. With the
ROW-546 file I held (`9aa5daa35d36`) I got `ea578de5d8f8`: the lane's branch at `274b6687d` now carries a different
ROW-546, sha256 starting `530dd48db109`, and with that one I get `bfe12b09bfda`. So the tree is confirmed, and
**ROW-546 has changed in its product code** since the copy I applied before (how unclosed absolute value bars are
read). I have audited neither cut of it; the rows are not in my queue. *The lane's answer, 00:26 UTC:* `530dd48db109` is the row's third cut, pushed at 21:03 UTC on
23 December with changes audit ten asked for; audit ten gave it TAKE at 21:29 UTC, and the lane's full run on
`1ca38f591f7c` was on that cut. That is the lane's account; I have not read audit ten's page. I have dropped the
old copy.

Downstream again, every file unchanged, none failing to apply:

| What | Tree on `015254d46c12` |
| --- | --- |
| Plane Space, after patch 8 | `c87711c04f11` |
| Places set (fifth cut), after groups 2 to 4 | `9ffab6e0751a` |
| Places set (fifth cut), the end | `ad1b1a37d7c2` |
| 05-I on the places set's end | `71bd004d17d8` |
| #934 joined | `51b653a7bdd7` |
| #960 joined | `ef214d112ca0` |
| #962 joined | `cb52597ee59d` |
| All three joined (no conflict) | `8ef5a4170dd5` |
| ROW-405 on the three | `70fba0babe18` |
| ROW-480 (third cut) on that | `d6fe13239c4b` |
| QUESTION-BENCH-LESSONS on ROW-405 | `3112a8ab9d5d` |
| ROW-480, the bench, then EXAM-SKILL-CARDS-FIT | `5ba72ca4806c` |

All ids in the two tables above this one are withdrawn. Nothing built or tested on these.

## Fifty-first round, 23 December: Plane Space in a straight line on #954 joined with main

At the integrator's request, records only. The base is the join confirmed just above, tree `29a1c4f6fc05`. Lane
branch `claude/lane-build-plane-space` at `dea71816a`.

**What is new.** Only patch 1: sha256 `cbe333241a8a8a6b42067ff93199746cfb1d4d9f389ef01597cd3e26b4f1d516`, in place
of `e184ca11b56d`. Patches 2 to 8 and the content lesson patch `968f4b89dca5` are byte for byte files I hold from
my earlier rounds.

**Patch 1 against the one I audited.** Outside `docs/plans/switch-ledger/` every added and removed line is the
same (1,466 lines compared). It now also writes two record files that main writes too: `MathToolsLab.jsx.json`
(4 entries on the base, 6 after) and `submissionIngestion.mjs.json` (15, then 17). No base entry is lost and none
is doubled in either.

**Applied by me in a line on `29a1c4f6fc05`**, no merge step: `git am` 1 to 6, the lesson patch, 7, 8.

| After | Tree | Ledger for the step |
| --- | --- | --- |
| 1 | `07b8baead841` | 0 |
| 2 | `a52373cc8e32` | 0 |
| 3 | `0b3e30ac515a` | 0 |
| 4 | `f8de2d928ac4` | 0 |
| 5 | `91c7e49db260` | 0 |
| 6 | `17b763f3f7f9` | 0 |
| 7 (after the lesson patch) | `a8a1423eb3c7` | 0 |
| 8 | `5d9404240ce7` | 0 |

Every tree is the one the lane states. Ledger for the whole branch against the base: exit 0. The ledger's own
tests: 14 of 14. No workflow file is touched.

**Records only, confirmed.** My verdicts on patches 1 to 8 stand as they were.

**Not checked:** a build with the switch off, the first load, a suite or a browser check on any of these trees
(the lane says none has run on them either: its counts for 4, 5, 6 and 7 are from #954's own head, before the
join); and the join's own untested merge of 20 product files is underneath all of it.

## Fifty-second round, 23 December: the joins of #960 and #962 on the tree #954 leaves

At the integrator's request. `slice-patches/joins-29a1c4f6/` on `claude/lane-student-view-screens` at `48ec43237`.
Base: tree `29a1c4f6fc05`, rebuilt by me (fiftieth round). Each join by the lane's recipe: on the pull request's
head, merge the base, take the base's side of the files git stops at, apply the diff.

| | #960, head `919f2fc9c4a0` | #962, head `d4cfb8e93233` |
| --- | --- | --- |
| Diff | `JOIN-PR960.diff` `a32f4e38b125725f8be0d6ada525cf74166b4c58149055870326c4445fa11bca` | `JOIN-PR962.diff` `83e9206ef19fafd49c9bb0f6f523812354e61b0e16fbdfd281166619038ef2f0` |
| Files git stops at | 3, all ledger records | 6: 4 ledger records, `SectionRecoveryRunner.jsx`, `pass3BrowserDriversInCi.test.mjs` |
| The diff touches | exactly those 3 | exactly those 6 |
| Tree | `ac24f41f89e0`, as stated | `6798c8aa9085`, as stated |
| Ledger against the base | exit 0 | exit 0 |
| Each record keeps both sides' entries once | yes, 3 of 3 | yes, 4 of 4 |
| Workflows parse, no job or step lost against either side | no workflow differs from the base's; against the head, 24 jobs to 25 | 25 to 25 against the base, 167 steps to 169; against the head 24 to 25 |

**`SectionRecoveryRunner.jsx`, the one source file that conflicted.** I compared the joined file with each side.
What it has beyond the base is exactly #962's own change to that file (the `scratchpads` setting, its two
handlers, the `useRef`, and passing it down). What it has beyond #962's head is exactly main's own change (the
`submitLabel` setting, passing it down, "Save answer", and the reworded message). Nothing else, and neither side's
lines altered. The two settings are separate parameters and separate attributes; neither reads the other. The same
holds for the CI list test: both sides' rows, nothing else.

On the #962 join: lint exit 0; the CI list test and every Recovery platform test, 360 of 360.

**The two joins with each other.** #960's join then #962's, and the other order: no conflict either way, the same
tree `e6500d4ac87b` both ways, ledger exit 0 against the base, workflows parse with no job lost.

**Confirmed, both joins.**

**#934, now confirmed** (join file added at `9c0722bff`): `JOIN-PR934.diff`,
sha256 `643b880fec7b492ce6c1e5e4539f1306f29c37e357c037aca33415fbff6cde90`, head `c5638be74da1`. It stops at the
three files and the diff touches exactly those: tree `e1af7acde8bd`, as stated; ledger exit 0; the record keeps
both sides once. **The hand-joined workflow** `student-teacher-journeys.yml` parses: 25 jobs to 25 against the
base's side with one step more, 24 to 25 against #934's head, no job with fewer steps; beyond the base it holds
exactly #934's own change and beyond #934 exactly main's. The same for the CI list test, which passes 38 of 38.
All three joins together, in three different orders: no conflict, the same tree `6ef1fced69ab` each time, as
stated; ledger exit 0; the workflow parses with 25 jobs and 170 steps; the CI list test 39 of 39. This join was
made by the screens lane to test the order; #934's own patch is the polish fixes lane's.

**#934's join as its own lane cut it** (polish fixes lane, `slice-patches/join-934-on-29a1c4f6/JOIN-PR934.diff`
at `79695dc68`, sha256 `2137e6bf7a98b3d163948650d0ad3458bb0ae5d82d1f98f8f05a60d8af7ca21f`). A different file from
the screens lane's test join above, and the one that counts. By the lane's steps it gives the same tree,
`e1af7acde8bda66bc53c3d0d9b94d44d1750d71f`. Its claims, tested:

| Claim | Found |
| --- | --- |
| The diff only adds, and removes nothing | 8 lines added (one workflow step of 5 lines, one test entry with its comment, one ledger record), 0 removed |
| Every other line of #934 is as before | the diff touches the three files git stops at and no other, so every other file is git's own merge |
| No job or step lost | the workflow parses: 25 jobs to 25, 167 steps to 168, no job with fewer steps |
| Ledger 0, lint 0 | exit 0, exit 0 |
| The CI list test | 38 of 38 |

**Confirmed.** Not run by me: the lane's 686 related tests, `questionOpensInPlace` in a browser, a full suite (the
lane has not run one on this tree either).

*As first written, before the file arrived:*

**Not confirmed: the claim about #934.** The lane says #934 joined on this base gives `e1af7acde8bd` and all three
together `6ef1fced69ab`. No join file for #934 is in the folder, so I cannot rebuild either tree. What I can say:
#934's head `c5638be74da1` merged with this base stops at three files, one ledger record,
`pass3BrowserDriversInCi.test.mjs`, and **the workflow `student-teacher-journeys.yml`**. A hand-joined workflow is
exactly what the new standing step is for; whoever joins #934 should have it parsed and its jobs counted.

**Also not checked:** a build, the first load (the lane gives student Home 707,535 and teacher Home 822,563 with all
three), a full suite, or a browser check on any joined tree; Recovery with a scratchpad and "Save answer" together
on a screen. The lane's related tests on all three were still running.

## Fifty-third round, 23 December: ROW-405 cut on the three joins

Screens lane, `slice-patches/ROW-405-timing-off-stays-open.patch` at `b95f16448`,
sha256 `927103a743360516b0967160e371cd441d9db4abc7035279aad45322112d6b67`. Base: tree `6ef1fced69ab`, the three
joins together, which I rebuilt in the fifty-second round.

| Check | Result |
| --- | --- |
| Against `aeb621c6f082`, the cut I passed | every added and removed line the same but two: the ledger record's words and one line of its note, which now say "owner's yes to Q327, 23 December" in place of "needs the owner's yes". Same key, same box a |
| Tree | `f787b9ade55b`, as stated |
| Ledger against the base; lint | exit 0; exit 0 |
| The patch's tests | 4 of 4 |
| The one changed line of `sectionDeadline.mjs` taken out | 3 of the 4 red |
| Every platform test that names the section deadline or an exit ticket | 410 of 410 |
| Workflows | none touched |
| First load, as built, base then patch | sign-in 137,098 to 137,105 (+7); student Home 707,535 to 707,542 (+7); teacher Home 822,563 to 822,571 (+8). Within baseline |
| The same with hash names normalised | 0, +11, +11 |

The lane gives +7, +8, +7 as built (student, teacher, sign-in); I get +7 student, +8 teacher, +7 sign-in: the same.
Its "written" figures (+22, +22, 0) are by its own measure and I did not reproduce them; mine normalised are
+11, +11, 0.

**TAKE when the lane's full suite on this tree is clean** (queued, it says). The owner's yes is as the integrator
reports it; I have not seen it. It still needs a deploy of the functions, as its note says.

**Not checked on this cut:** a browser check (the screen side was driven on the earlier cut, twenty-third and
forty-first rounds); the server side on an emulator; a full suite.

## Fifty-fourth round, 23 December: 05-I, the way on is whole (row N72)

Question frame lane, `slice-patches/05-I-way-on-is-whole.patch` on `claude/lane-student-view-question-frame` at
`5ede9c4e8`, sha256 `6fe081a065a1d10c1210544136be8de63497b5b1709c57299499b759734b1aef`. Three files: one rule in
`studentQuestion.css`, one ledger record (box b), and a browser check added to `newStudentViewQuestion.mjs`.

**What it does.** On a closed question the button in Submit's place, "Continue to your results", carries
`white-space: nowrap` in its own inline style in `QuestionEngine.jsx`, and in the new view's 168px column it ran
57px past its edge ("Continue to your re"). The rule lets it take a second line in the columns and stacked layouts.

| Check | Result |
| --- | --- |
| On the stated base `cd1c5df68695` | tree `bc3a42675ff5`, as stated |
| Ledger; lint | exit 0; exit 0 |
| Behind the switch | the rule's selector needs `html[data-question-layout]`, which only `StudentQuestionFrame.jsx` sets, and that is the new view |
| Switched-off build against the base's, by content, hash names normalised | 784 files, none differs |
| First load | sign-in 136,989, student Home 705,686, teacher Home 819,937 on both: **0 bytes added** |
| The patch's browser check, CI's fonts (`--part=frame --only="way on"`) | 12 of 12, exit 0 |
| The rule taken out | exit 1, 4 red: laptop, laptop with larger text, the narrowest columns (cut 57px each), a short window (cut 71px). The lane saw this red only on its own stack; I see it on this base too |
| Seen by me at 1366 by 768 | with the rule the button reads "Continue to your / results" whole, on two lines, focus ring whole; without it, "Continue to your re" |
| Seen by me at 390 wide | the dock's button says "Continue" and the card's says the whole sentence; nothing cut. The rule does not reach the phone layout |
| On the current base, the places set's end on the recut join, `e07de29714c8` | applies unchanged: tree `97e3548bc606`, ledger exit 0 |

**On `!important`,** which the lane asked me to look at. It is the only thing in a stylesheet that beats an inline
style, the inline style is in a part of `QuestionEngine.jsx` this lane may not edit, and the rule is as narrow as
it can be: one class, one property, two layouts, new view only. I accept it. The better end is for whoever owns
that file to drop `nowrap` from the inline style under the new view, when the old bar is gone; not a change I
require.

**TAKE.** It must be cut on the base that lands; the stated base is one the places lane has since withdrawn three
times over.

**Whose runs.** Full suite on `bc3a42675ff5`: 22,580 pass, 0 fail, 2 skipped, the lane's, not mine. The lane's
whole browser check (284 of 284) is also its own; I ran only this patch's 12.

**Not checked:** Enter and Tab on the wrapped button (a style-only change; the lane's keyboard checks are in the
284 I did not run); dark theme; 200% zoom; the full suite; anything on the current base beyond apply and ledger.

## Fifty-fifth round, 24 December: ROW-480 again, an ACT number is one name

Screens lane, `slice-patches/ROW-480-college-and-career-search.patch` at `463b7cf00`,
sha256 `a542000a2e82b534ca32f6278d082dd5980a6390eb889ecc37e44336da4594b9`. It replaces the cut I passed
(`920cfd332ab6`, twenty-eighth round). Ten files.

**What changed since my TAKE.** (1) `matchesAssessmentReferenceSearch`: one or two letters and three digits now
have to be in the skill as one whole name. Before, in Algebra II, "ACT F 502" found a skill carrying F 602 and
AF 502. (2) The line under the box gives "A 601" as its example, which every course has. (3) The browser check
`ccmrPlanHub.mjs` now runs in CI. (4) A new test.

| Check | Result |
| --- | --- |
| On `312020a39693` (rebuilt by me: three joins and ROW-405 on #954's mended join) | tree `6c0a1e1b14d8`, as stated |
| On main `5083a3cd6aac` | tree `db5082594d52`, as stated |
| Ledger; lint | exit 0; exit 0 |
| Workflow (the standing step) | `student-runtime-browser-gates.yml` parses; 10 jobs to 10, none lost, none with fewer steps, 105 steps to 106 |
| The patch's two test files | 42 of 42 |
| Every platform and tools test naming College and Career, the CI areas or the references file | 2,234 run, 2,233 pass, 1 fail: `testsAffected.test.mjs`, "a real sample was checked (0)". It fails the same on the base in my copy, which holds no merged pull requests to sample. My copy, not the patch |
| First load, base then patch | as built 137,105 / 707,542 / 822,571 to 137,099 / 707,543 / 822,583; hash names normalised 135,484 / 696,792 / 808,092 on both: **0 bytes** |

**Faults put back, one at a time.**

| Fault | Result |
| --- | --- |
| The number rule's line taken out | red: "an ACT number finds the skills that carry that number, and no others" |
| "(like F 502)" back under the box | red: the examples test (Algebra I only has it) |
| The CI step's `run` line taken out of the workflow | red: the CI list test, 1 of 39 |
| The old long example words back in the box | red in the browser check at 390: "the example words are cut off: 691px in 282px" |

**Trying to break the number rule,** as the lane asked.

- Every ACT number that exists in the five courses, 141 of them, each in seven spellings ("F 502", "F502",
  "ACT F 502", "F 502 ACT", "f 502", "F-502", "F.502"): 987 searches, each finds exactly the skills that carry
  that number. **0 wrong.**
- Searches that look like letters and three digits but are not an ACT number ("to 100", "of 180", "in 360",
  "x 100", "MK 101", "percent of 100", and more): they find nothing, and found nothing before. The only
  three-digit numbers anywhere in the searched text are ACT numbers, so there is nothing for such a search to lose.
- I took every short word and every three-digit number from each skill's own text and searched the pair: 417
  pairs matched before and do not now ("of 601", "or 501", "to 702"). Every one was the old wrong match: a
  common word and another standard's number. None is a search a person would mean.
- Three letters before the digits ("ACT 502", "SAT 400") are not read as a number, so the rule leaves them alone.

I did not find a search that breaks it. The limit is plain: if a later course's text ever carries a three-digit
number that is not an ACT number, a two-word search ending in it would have to stand side by side. Not a fault
today.

**The change the owner should know by name:** on main today "F 502" alone in Algebra I finds 5 skills; with this
it finds 1, the one that carries F 502. That is the fix, and it is visible with no switch (box a in the ledger).

**In a browser, by me** (CI's fonts, keyboard only: Tab to the box, type, at 1366 by 768 and at 390 wide).
The lane's `ccmrPlanHub.mjs`: exit 0, no findings. Mine: the box is reached by Tab alone (11 presses); focus
stays in it while typing; "ASVAB MK" 29 skills, "equations" 40, "A 601" 5, "ACT A 601" 5, "F 502" 1,
"ACT F 502" 1, "AF 502" 4, "zzzz" 0, the same at both sizes; nothing scrolls sideways at 1366.

**TAKE when the lane's full suite on `6c0a1e1b14d8` is clean, with the owner's yes.**

**Not checked:** the full suite (the lane's is running); dark theme; a screen reader's reading of the count line;
the real app outside the harness page; anything on a touch screen.

## Fifty-sixth round, 24 December: the Question bench's lessons, and the exam skill cards

Screens lane, branch at `e5eb51d06`. Neither has had a full suite: the lane starts them when ROW-480's ends.

### QUESTION-BENCH-LESSONS

sha256 `d2342c3c29f4fa7e0a5c509ab7c7de688fa842a528f746dbe6e9773f290e8f8f`. The Path Simulator's Question bench (a
teacher's screen, loaded on demand) said "No classroom assignment exists yet" for every lesson that keeps its
questions in sections. A new file, `src/platform/simulation/benchAssignments.js`, lists them and leaves the Tests
out. A second fault mended on the way: a typed answer passed an outcome id the simulator does not know, so nothing
was counted.

| Check | Result |
| --- | --- |
| On `312020a39693` | tree `1787e866c663`, as stated |
| Ledger; lint | exit 0; exit 0. Every record is box a |
| Workflow (the standing step) | `student-teacher-journeys.yml` parses; 25 jobs to 25, none with fewer steps, 170 steps to 171 |
| The patch's tests and the CI list test | 44 of 44 |
| First load against the base | hash names normalised: 135,484 / 696,792 / 808,092 on both, **0 bytes** |
| The lane's browser journey, CI's fonts (laptop and phone, light and dark) | exit 0, 56 checks |

**A question's place is the place its grade is stored at: yes.** The bench reads the lesson through
`getStoredAssignmentQuestions`, which is the list grades are indexed by (`getIncludedQuestionIndices` reads the
same one), it keeps every question in it, taken-out ones too, and it offers the original index. The drop-down
numbers what it shows 1, 2, 3 but sends the stored index.

**Can a secure Test's question reach the bench? Two ways, by my trying.** I built lessons by hand and asked the new
file what it lists:

| Shape | The bench |
| --- | --- |
| Assignment `secure: true` | not listed |
| A Test Cycle, by its policy or by the older three signs | not listed |
| A `test`, `retest` or `corrections` section, any letter case or spacing | its questions not offered |
| A question whose own role says practice, in a Test section | not offered |
| A null section or an empty one before a Test section (would the places slip?) | they do not slip |
| **Assignment `secureMode: 'secure'` or `assessmentMode: 'secure'`, not `secure: true`** | **listed, its question offered** |
| **A question marked `secure: true` in an ordinary section** | **offered** |
| An assignment that is not schema 5 but has a Test section and a flat list without roles | offered |

The two in bold are not shapes I made up. `functions/shared/recoveryContentPlan.mjs` (`assignmentHasOwnRetest`)
counts `secureMode` and `assessmentMode` "secure" as a secure assessment, beside `secure === true`; and
`functions/shared/ordinaryResponseGrading.mjs` and `serverGrading/gradingSupport.mjs` refuse a question with
`secure === true` as a "secure-question". The lane's note to me says `secure === true` is left out "on the section
or the question"; the code reads it on the assignment only. I do not know whether any stored assignment carries
either mark today. The last row is, as far as I can find, not a shape the app writes; I only record it.

Who is on this screen matters: it is the teacher's Path Simulator, not a student's page, so this is not a way out
of a secure Test for a student. It is the lane's own rule, "a secure Test is never opened here", not yet kept.

**Changes I ask for:**

1. Leave out an assignment the platform calls secure by `secureMode` or `assessmentMode`, as `assignmentHasOwnRetest`
   does, with a test that is red without it.
2. Leave out a question marked `secure: true`, with a test that is red without it.

**Faults put back.**

| Fault | Unit test | Browser journey |
| --- | --- | --- |
| Secure assignments let in | red | not run |
| Test Cycles let in | red | red, 4 findings |
| A section's role not read | red | **green**, though its header says it checks "a Test section's question in another lesson" |
| A question's own role not read | red | not run |
| Taken-out questions offered | red | not run |
| The typed answer's old outcome id | **green** | red, 4 findings: "Insufficient Evidence from 0 items" |

Each fault is red somewhere, and both files run in CI. Two notes, not changes: the journey's header promises a
check it does not make, and the outcome id is held by the browser only.

**Student experience kept on flat assignments** (`simulationVisibleAssignments`): read; it is the old filter kept
for that one view, and the journey's "still opens on My Math Path" passes at all four. I did not try the plain fix
to see "Nothing assigned yet" for myself.

### EXAM-SKILL-CARDS-FIT

sha256 `85d493a9b8ebe8702c96648ebfd3aa09e0a17ed4363c69e0f5841e3edf737045`. Two one-line product changes: a College
and Career skill card gets `box-sizing: border-box` (it stuck out of its panel by 17px), and the simulator's exam
skill search takes the student box's short examples.

| Check | Result |
| --- | --- |
| On `3ed5a8686979` (ROW-480, then the patch above; rebuilt by me) | tree `78dcacdaf015`, as stated |
| Ledger; lint | exit 0; exit 0. Box a |
| Workflows | none touched by this patch |
| Its tests | 8 of 8 |
| First load against ROW-480's tree | hash names normalised: the same three numbers, **0 bytes** |
| `ccmrPlanHub.mjs`, CI's fonts | exit 0 |
| The card's `box-sizing` taken out | exit 1: "a match sticks out of its panel by 17px", laptop and phone |
| The bench journey on this tree | exit 0 |
| The simulator's old examples put back | exit 1 at 390: "584px in 216px" |
| Seen by me at 390 | the card is inside its panel |

**TAKE when the lane's full suite on `78dcacdaf015` is clean, with the owner's yes.** It is cut on top of the
bench patch, so it follows that one's recut.

**Not checked, either patch:** a full suite; the real teacher workspace outside the harness; keyboard alone on the
bench (the journey clicks; I did not drive it by Tab); whether any stored assignment carries `secureMode`,
`assessmentMode` or a secure question.

## Fifty-seventh round, 24 December: "Your school", first slice

Screens lane, `slice-patches/YOUR-SCHOOL-FIRST-SLICE.patch` at `9daf7b5f5`,
sha256 `769c21a5595b2d4164c821288bcdaae16c03be042f240030d09fe2e0c355ae4c`. 29 files. A new first tab in
Administration for the root administrator, behind a build switch that ships off.

**The base, rebuilt by me.** #954's join `6d49b3ce52b6` (the one before #954's newest head; two browser test files
behind), the three joins, ROW-405, #963's head `1a341c68e7ba` merged (no conflict): `b8d6dda1ff3d`. Then the lane's
current standards cut `1108b6243836`: `cf43249ecd42`. Then its current rows 236/233 cut `0d8f43f95c9d`:
`fd13f58afc3c`. All three as the lane states. Those two cuts are new files to me: I compared each with the cut I
passed, and outside the ledger's records and notes every line is the same (2,213 and 184 lines).

| Check | Result |
| --- | --- |
| Tree | `64617795e8ee`, as stated |
| Ledger; lint | exit 0, 12 records, all box b; exit 0 |
| Workflow (the standing step) | `student-teacher-journeys.yml` parses; 25 jobs to 25, none with fewer steps, 171 steps to 172 |
| Its platform tests | 8 of 8 |
| The 40 test files that use the marker helper, with its own | 516 of 516 |
| The lane's browser walk, switch on, CI's fonts | exit 0, 84 of 84 |

### 1. Off, is anything different? No.

Two builds with fixed stamps, base and patch: `diff -r` finds nothing in 799 files. No built file holds "Your
school", `YourSchool` or the switch's name. First load 137,094 / 700,299 / 815,430 on both: **0 bytes**. With the
switch set to true in the source, the patch's own test is red.

### 2. On: a person's name, ID or email; and who can open it

**Names.** The page asks for the list Classes & rosters reads, and keeps only six numbers from it
(`schoolCounts`); the list itself is never put in state. I made the page show one student's record on purpose:
the walk went red at all four sizes ("910020, Parker Adler"). One thing it can show that it does not write
itself: when the counts cannot be read, the server's own error sentence, as Classes & rosters does.

**Who.** Three places in the browser ask whether this is the root administrator (the workspace, the on-demand
load of Administration, and the address arrival), and the server decides what `listSignInAccess` hands back. By
hand: a plain teacher at `/teacher/admin/school` is sent to `/teacher`; the administrator arriving cold at the same
address gets the page.

**But the walk's check does not hold it.** I opened the workspace's gate: green. I opened all the browser's gates
at once: still green, 84 of 84. With them open I was a plain teacher by hand: the Administration button is there,
the "Your school" tab is there, and the page opens with its counts. The walk only tries the address, which a
fourth check on arrival still turns away, so it never sees the open door.

### 3. The rewritten marker in `appScreens.mjs`

It is as strict as before, and names more. With the result not returned: 23 tests red. With the module's screen
not called: 23 red. One thing it allows: the line between the call and the return can say anything. I made it
`return null;`, always: 516 of 516 still pass. The old marker had the same gap, since a line before its `return`
could do the same, so this is not a loosening. It would be tighter if that line were named.

### 4. `todaysBells` against `resolvePeriodWindow`

The lane's test compares 16 pairs. I compared 40,000 made-up schedules, over five time zones and ten days
including both clock-change days, old and new schedule shapes, special days and unset days. With well-formed
times (`HH:MM`): 29,996 windows, **the two agree on every one.**

They part only on times the bell editor cannot write (it is a time field, which gives `HH:MM`), but which the
schedule would keep if they arrived some other way: "8:00", " 08:10" and "08:00:30" the page lists and the server
times no class by; "24:00" the page shows as 12:00 PM. For a page whose job is to say what is set, showing a bell
the server ignores is the wrong way round. A note, not a change: no screen can store such a time today.

### In a browser, by me

Keyboard only, CI's fonts, 1366 by 768 and 390 wide, as the administrator. "Your school" is the first tab and
Administration still opens on Classes & rosters. Tab reaches the tab row; the arrow keys reach "Your school";
Enter opens it at its own address; Tab then stops at the four buttons in order, each with a 3px focus ring;
nothing scrolls sideways at either size.

**Focus is lost.** With focus on "Open Accounts & sign-in" I pressed Enter. Accounts & sign-in opened, and focus
fell to the top of the page: the button that held it is gone, and nothing takes it. A keyboard user has to Tab
down through the page again. The same at both sizes. (I pressed that one button; "Open Classes & rosters" takes
the same road, and I expect the two that leave Administration do the same, but did not press them.)

### Changes I ask for

1. When one of the page's buttons opens another screen, put keyboard focus on that screen (its selected tab, or
   its heading), with a check that is red without it.
2. Make "a teacher who is not the administrator cannot open it" a check that can fail: as a plain teacher there is
   no Administration control and no "Your school" tab, as well as the address.

**TAKE WITH CHANGES.** It ships off, so neither is seen by anyone today; both are for the day it is turned on.

**Not checked:** a full suite (none has run on this cut); the page against the real server or real rules; dark
theme by my own eye (the walk covers it); a screen reader; the design document against the page; the base is two
test files behind #954's newest head, and I did not apply the patch on the newer one.

## Fifty-eighth round, 24 December: the screens lane's stack recut on the queue's new end

Lane branch at `1d4b406eb`. Main is now `498674247` (#964, #925 and #926 merged; its tree is `74a92766b67d`, the
tree I built for that on 23 December). The queue's end, rebuilt by me on #954's newest head: `54a731990e62`, as the
lane states. Then, each on the one before:

| Patch | sha256 starts | Tree | Ledger | Against the cut I read |
| --- | --- | --- | --- | --- |
| STANDARDS-TEXT | `1108b6243836` | `b0d41ace64f6` | 0 | same file as the fifty-seventh round |
| ROW-236-233 | `0d8f43f95c9d` | `caf037a06414` | 0 | same file |
| ROW-480 | `fd9525660d34` | `f340908c7f6e` | 0 | every line outside the records the same as `a542000a2e82` |
| QUESTION-BENCH-LESSONS | `4c9d2f359a59` | `9c719b949727` | 0 | changed: read below |
| EXAM-SKILL-CARDS-FIT | `10ac62698862` | `a198ffbee4db` | 0 | every line outside the records the same as `85d493a9b8eb` |
| YOUR-SCHOOL-FIRST-SLICE | `7672068470b2` | `b20baa52c81a` | 0 | every line outside the records the same as `769c21a5595b` |

Every tree is the one the lane states. Workflows over the whole stack: both changed files parse; no job lost, none
with fewer steps; 105 steps to 106 and 170 to 173.

(My first try gave other trees: I had left the standards and rows 236/233 cuts out of the order. With them in,
all six match.)

### QUESTION-BENCH-LESSONS, second cut

Both changes I asked for are made.

| My shape from the fifty-sixth round | The bench now |
| --- | --- |
| Assignment `secureMode: 'secure'`, any letter case or spacing | not listed |
| Assignment `assessmentMode: 'secure'` | not listed |
| The same marks on an older flat assignment | not listed |
| A question marked `secure: true` among others | not offered; the others keep their places |
| A lesson whose only question is marked secure | not listed |

The rule is written out in the bench's file, not imported, and a test holds it equal to the server's
`assignmentHasOwnRetest`. One shape both call not secure: `secureMode: 'open'` with `assessmentMode: 'secure'`,
because each reads the first mark that is set. That is the server's rule, not this patch's.

| Check | Result |
| --- | --- |
| Its tests | 5 of 5 |
| The two modes not read | red |
| `assessmentMode` alone not read | red |
| A secure question offered | red |
| `secure: true` not read | red, 2 |
| The browser walk, CI's fonts | exit 0, 56 checks on this cut |
| The walk with a section's role not read (green last time) | **red now**, 8 findings: "the Test section's question is not" |
| First load against ROW-480's tree | as built +5, -7, +12; hash names normalised 135,481 / 689,550 / 800,903 on both: **0 bytes** |

The lane's "72 and 161 bytes" is what importing the server's function would have cost; it did not import it.

**TAKE when the lane's full suite on `9c719b949727` is clean, with the owner's yes.**

**Not checked this round:** any full suite (none has run on these six cuts); the browser checks of ROW-480, the
cards and Your school on the new base (same code as I drove before); Your school's two changes, which are not in
this cut.

## Fifty-ninth round, 24 December: "Your school", third cut

Lane branch at `215485ff8`, sha256 `f35e11dbb74874951ee0a3bdb2d1826601ea05af7295e3a18436f50847486610`, on
`a198ffbee4db` (the stack of the fifty-eighth round, after the skill cards). Tree `eb78a4835a08`, as stated.
Against the cut I read, four files change: the page, its record, the walk, and the marker.

| Check | Result |
| --- | --- |
| Ledger; lint | exit 0; exit 0 |
| Workflow | parses; 25 jobs to 25, none with fewer steps, 172 steps to 173 |
| Switched off, two exact builds | `diff -r` finds nothing in 799 files; no built file names the page; first load the same on all three: **0 bytes** |
| The test files that use the marker helper, with the page's own | 2,242 of 2,242 |
| The walk, switch on, CI's fonts | exit 0, 104 of 104 |

**Change 1, focus.** Made. The page, as it leaves, puts focus on the Administration section it opened, or on the
main region of a teacher screen. By my own keyboard at 1366 by 768 and 390 wide, each of the four buttons reached
by Tab and pressed with Enter:

| Button | Focus lands on | Next Tab |
| --- | --- | --- |
| Open Grades | the main region, in view | the class chooser |
| Open Class & Bell Schedule | the main region, in view | Save Course Settings |
| Open Classes & rosters | that section's panel, in view | Refresh |
| Open Accounts & sign-in | that section's panel, in view | its first field |

The same at both sizes; nothing scrolls sideways. With the focus line taken out the walk is red: 16 findings.

**Change 2, the plain teacher.** Made. The walk now looks for the Administration button on a plain teacher's
Home, and then for the button, the tab and the page at the address. With the workspace's gate open: red, 8
findings. With every browser gate open (green last round): red, 8 findings.

**The marker.** Its free line is now the switch's own line. `return null;` there: 125 tests red (green last
round). The result not returned: 125 red.

**TAKE when the lane's full suite on `eb78a4835a08` is clean.** It ships off and adds nothing to the first load.

**Not checked:** a full suite (none has run on this cut); the real server and rules; a screen reader, which is
where landing on a whole panel matters most: I saw where focus goes, not what is announced; dark theme by my own
eye; the bell note of the fifty-seventh round stands, unchanged.

### LC-DEMO-01 alone on current main, 24 December

The Live Challenge lane says the owner said yes to LC-DEMO-01 only (Q347, as the lane reports; not seen by me),
so it lands alone. My held copy, sha256 starting `b8d556ac158c`, applied on main `498674247c56`: tree
`edeea1c9bcba`, as the lane states; ledger 0. My TAKE stands. The full suite is the lane's, on the older main
`5083a3cd6aac` (tree `a268cf0c98d8`): 22,488 tests, 22,486 pass, 0 fail, 2 skipped. On current main the lane ran
995 game and Solver Race tests, not the full suite; I ran neither.

## Sixtieth round, 24 December: Teacher Home says only what is true (five patches)

Teacher view lane, branch `claude/lane-teacher-view-standard` at `c498212f3`, folder
`slice-patches/teacher-home-truth`. The lane calls them ready for audit and not ready to land until its full suite
on this base is clean; my verdicts wait on the same thing. Main is now `60a4f37aa616` (#965 and #966 merged).
Base: #958's head `660aea7dd4ea`, which holds that main; tree `04ea7fc6b030`, as stated.

| Patch | File sha256 starts | Tree after it | Ledger on the one before |
| --- | --- | --- | --- |
| 01 Home says who is behind | `7c385ee77e832559` | `486aabe2eda0` | 0 |
| 02 productivity review not read | `f8af1c321362255e` | `8f0a522fc0c1` | 0 |
| 03 Practice excused on a student's page | `0795ffef6212b368` | `009b01b2f08d` | 0 |
| 04 the full audit asks for student work | `886e4e3514a9992e` | `49338a4ff92c` | 0 |
| 05 small groups in To review | `6e2cde34146469ce` | `c4199a2648b8` | 0 |

Every tree is the lane's. As one pull request the ledger exits 1, as the lane says: they land one by one. No
workflow file is touched. Lint on all five: exit 0. Every product hunk read.

### First load, measured by me (gzip bytes: sign-in / student Home / teacher Home)

| Tree | As built | Hash names normalised | Change, normalised |
| --- | --- | --- | --- |
| base | 137,036 / 707,024 / 821,732 | 135,428 / 696,331 / 807,337 | |
| after 01 | 137,038 / 706,917 / 820,905 | 135,428 / 696,224 / 806,521 | 0 / -107 / -816 |
| after 02 | 137,039 / 706,905 / 820,886 | 135,428 / 696,224 / 806,544 | 0 / 0 / **+23** |
| after 03 | 137,037 / 706,899 / 820,893 | 135,428 / 696,224 / 806,544 | 0 / 0 / 0 |
| after 04 | 137,037 / 706,906 / 820,910 | 135,428 / 696,227 / 806,545 | 0 / **+3** / **+1** |
| after 05 | 137,035 / 706,919 / 820,911 | 135,428 / 696,236 / 806,554 | 0 / **+12** / **+9** |

All five together, as built: -1 / -105 / -821. The budget is within baseline after each. Patches 02, 04 and 05
each add bytes of their own; 01 takes away far more, so 01 lands first. Each addition is the owner's to say yes
to, by these numbers.

### Patch 01

The lane asked me to look hardest here.

**Who is behind.** I ran the counting on my own days. Monday to Wednesday of a Monday week: nobody, and the line
says "checked from Thursday". Thursday, nothing done, no saved goal: each student is "0 of 4", the class's own
number. A teacher who chose one skill where the class asks three: "0 of 1". A Sunday-start week: nobody on its
Sunday, it speaks from Wednesday, and Saturday is its last day. Not read: no rows, and the line says it could not
be read.

**Work finished today** now counts: a saved goal of two with one finished an hour ago reads 1 of 2; counted the
old way, at the start of the day, it reads 0 of 2.

**Release Feedback.** If the first check cannot load, the teacher is told and the press ends there. With that
return taken out, the lane's test is red.

| Fault put back | Tests |
| --- | --- |
| No stand-in goal for a student whose week is not saved | red, 5 |
| Counted at the start of the day | red |
| The teacher's chosen skills ignored | red |
| Always a Monday week | red, 2 |
| Release goes on after a failed load | red |
| "Not read" says no one is behind | red |
| "Establishing Baseline" back where there is no profile | red |

**In a browser, by me**, the teacher harness on the five-patch tree, my own clock, keyboard only, 1366 by 768 and
390 wide. No class chosen: "Home does not read students' grades. Open Students to see who is falling behind.
This week's learning path is checked once you choose a class." A class chosen from the menu by keyboard, on a
Wednesday: "checked from Thursday". On a Thursday with the read working: the queue shows the class behind, "0 of
4 sessions done", rolled into one row for 8 of 8 students. With the read failing: "could not be read for this
class". Suggested Small Groups on Home: "Not checked here: Home does not read students' grades." Nothing scrolls
sideways; no page error; "Establishing Baseline" appears nowhere on Home.

Three existing journeys on the five-patch tree, CI's fonts: `studentNameJourneys` exit 0; `journeys` exit 0;
`newTeacherViewParityJourneys` exit 0, 96 journeys, 0 findings.

### Patches 02 to 05

| Fault put back | Tests |
| --- | --- |
| 02: a failed read says "No recent session meets the threshold" | red |
| 03: the excused set not handed to the list | red, 2 |
| 03: the class asked before the Assignments tab opens | red |
| 04: an answer that does not say it looked at every student is believed | red |
| 04: always "none" | red |
| 04: another assignment's answer kept after the assignment changes | **green** |
| 05: the queue not built in To review | red, 2 |

02: the sentence can show only after a failed read; while reading, the panel is not drawn at all. 04: the
server's "has work" on a scan cut short errs toward the warning, which is the safe side; the dangerous side,
"none" when unsure, is held by two tests.

### Notes for the lane (none stops a TAKE)

1. **Patch 04, one line no test holds.** The answer is tied to its assignment
   (`asked?.assignmentId === assignmentId`). With that tie removed, all 62 tests pass. If the audit panel is ever
   kept open across two assignments, the second could show the first's "none".
2. **Patch 01, a student with finished sessions and no saved goal.** With the stand-in goal, finished sessions do
   not count: two done reads "0 of 4", four done reads "0 of 4". It is only right if the server always saves the
   goal before a session can be finished. I did not prove that it does.
3. **Patch 01, absences.** "Students marked absent are left out" looks back over a Monday week still
   (`needsAttention.js`, the week-so-far list), while the week's fraction now follows the class's own first day.
   On a Sunday-start class an absence on its Sunday is not seen. Older than this patch.

### Verdict

**Each of the five: TAKE when the lane's full suite on this base is clean, with the owner's yes.** The side
effect on Parent Follow-Up that the lane names is with the owner; I did not see it on a screen.

**Not checked:** a full suite (the lane's on this base was still running when I wrote this; its clean run is on
the earlier base `272a602a8726`, 24,622 passed, 0 failed, 2 skipped, the lane's count); Release Feedback pressed
in a browser; patches 02, 03, 04 and 05 on a screen (tests only, except Home's small-groups line); the real
server; Classic and the new view side by side beyond the parity journeys; a Sunday-start class in a browser.

## Sixty-first round, 24 December: #954's join again, and LC-DEMO-02's third cut

### #954 joined on #958's head

Tool-sample lane, branch at `8ccc2f390aa0`, `JOIN-954/JOIN-954-ON-958.patch` sha256 starting `1b11a47cbbdf`.
Main moved (#965, #966), and #958's head `660aea7dd4ea` now holds it, so the join is cut again. By the lane's
steps, on #954's head `19680aa779e2` (tree `cf9e11401097`): merge `660aea7dd4ea`; 14 files conflict, every one a
ledger record, none outside `docs/plans/switch-ledger/`; take main's side; apply the patch. Tree `497e7dd4d869`,
as stated. Ledger against that base 0; lint 0.

The corrected test, `administrationPlainWords.test.mjs`, is line for line the one on the last join, which I read
then; it passes here, 1 of 1. Against the last join patch, the lines outside the ledger are the same (6 lines).

The lane's rows on it, same files as before: ROW-533-534 (`52bb841b56bb`) gives `473c8494e938`; then ROW-546
(`530dd48db109`) gives `30bc17dc06dc`. Both as the lane's README states.

**Not checked:** any suite on this join (the lane's was running); the other rows' trees in its README; the places,
Plane Space and screens stacks are not yet re-cut on it, and my trees for them are on the join before.

### LC-DEMO-02, third cut

**First, what went wrong.** The second cut (`b4c7fc626d5b`) had my "TAKE when a full suite is clean". The lane's
full suite on it was not clean: 22,572 tests, 22,569 pass, **1 fail**, 2 skipped (the lane's count, on demo
fixes 2 to 9 together). The failure is `pxFontSizeRatchet.test.mjs`: its scanner read the `(2)` of `toFixed(2)`
inside a `fontSize` as a pixel size. I ran that test on my rebuild of the second cut: 4 pass, 1 fail. I had not
run it in the forty-eighth round. The condition on my verdict is what caught it; my own related-tests run did not.

**The third cut.** Lane branch at `6ff01b3f8`, sha256
`ff1a9e8970cf4c0f8618fdcb3c5c4a613caf17e431673e409cf518b2a1b11865`, on main `0d0883f236ff`: tree
`01118578784a`, as stated. Ledger 0, lint 0, the workflow parses (24 jobs to 24, 155 steps to 156).

Against the second cut, two product lines change and two records: `equationEms` now hands back its count already
rounded to two places, and the screen uses it as it is. No test and no exception list is changed.

| Check | Result |
| --- | --- |
| The ratchet test with the patch's own test | 14 of 14 |
| The rounded count against the exact one, 2,940 drawn equations | a number every time; never lower by more than 0.005, which is what the screen was already told |

So the text the screen is given is the same as on the second cut, which I drove in a browser then.

**TAKE when a full suite is clean.** The lane says one is running on all eight demo fixes on a newer main.

**Not checked:** the browser driver on this cut (the lane reports 299 of 299); a full suite; the cut on a newer
main, where the lane says its CI step meets others' new ones and both sides are kept.

## Sixty-second round, 24 December: the Live Challenge landing file, demo fixes 2 to 9

Lane branch at `0d7f6a196`. The lane reports the owner's yes to fixes 2 to 9 (Q386, as the lane reports; not seen
by me) on two conditions: a clean full run, and that I have read the changed fix 2. The second is done: the
sixty-first round, third cut `ff1a9e8970cf`.

`slice-patches/LC-LANDING-4-DEMO-2-TO-9.patch`, sha256
`6332084203698181e69ebb1bb8d80880de88fd9cf2f9e53c17ab16b01b46c9e4`, 28 commits. Base: #967's head
`bbf6e5a73bca` (open; it holds main `60a4f37aa616` and adds LC-DEMO-01, 3 files). Applied by me with `git am`:
tree `76a173d393ddb5930cc4c2c3c71dcbe62054d9d6`, as stated.

**The eight patches on the lane's branch are the cuts I judged:** 02 `ff1a9e8970cf`, 03 `5ae6a026be2a`,
04 `3e85090f5252`, 05 `4f570254b5ab`, 06 `e9ed8dd079bb`, 07 `d1b0a058143a`, 08 `33525fd3dcdd`,
09 `35e71fd895ba`.

**Is the landing file those eight and nothing else?** I applied the eight one by one on the old main
`0d0883f236ff` (five met each other in ledger records only) and compared every changed line under `src`,
`functions`, `tests/platform` and `tests/browser` with the landing file's on #967: 1,083 lines against 1,085. The
only difference is in `pass3BrowserDriversInCi.test.mjs`, where main's two new entries sit beside the lane's two;
all four are kept. No product line differs.

| Check | Result |
| --- | --- |
| Ledger against #967; against main | 0; 0 |
| Lint | 0 |
| Workflow | `student-teacher-journeys.yml` parses; 25 jobs to 25, none with fewer steps, 167 steps to 169 |
| Game, Solver Race, CI-list and font-size tests on the end tree | 1,061 of 1,061 (my selection; the lane counts 1,243) |
| `liveChallengeProjectorEquation.mjs`, CI's fonts | exit 0; every equation whole at all five widths |
| `countdownInItsBoxJourneys.mjs`, CI's fonts | exit 0, 25 checks |

**TAKE when the lane's full suite on `76a173d393dd` is clean.**

**Not checked:** a full suite (the lane's is running); the last ledger commit line by line (it drops 11 record
lines; the ledger gate passes both ways); first-load bytes on this base (each fix was measured alone on the old
main in its own round); the room itself in a browser beyond the two drivers.

### The landing file's suite and bytes, 24 December

**The suite is the lane's, on the exact landing tree `76a173d393dd`:** 22,583 tests, 22,581 pass, 0 fail, 2
skipped. I did not run it. By the integrator's rule that is the first run and CI is the second. **So
LC-LANDING-4-DEMO-2-TO-9 `633208420369` is TAKE**, and with it LC-DEMO-02's third cut.

**Bytes on this base, measured by me** (two builds with fixed stamps, #967's head against the landing tree; gzip,
sign-in / student Home / teacher Home):

| | As built | Hash names normalised |
| --- | --- | --- |
| #967's head | 137,018 / 706,581 / 821,147 | 135,415 / 695,925 / 806,830 |
| landing tree | 137,015 / 706,611 / 821,177 | 135,415 / 695,941 / 806,846 |
| the eight fixes add | -3 / +30 / +30 | **0 / +16 / +16** |

The budget is within baseline. The lane's figure on main `53bbd182c092` is the same 0 / 16 / 16. Whether the
owner's yes (Q386, as the lane reports) names these 16 and 16 I have not seen.

## Sixty-third round, 24 December: Teacher Home truth, patch 06

**Patches 01 to 05 first.** The lane's full suite on their base is clean: 24,630 passed, 0 failed, 2 skipped (the
lane's run; I ran none). The five files on its branch are the ones I read. So each of the five is **TAKE, with
the owner's yes**; CI is the second run.

**My three notes, answered by the lane.** (1) Patch 04's tie now has a test, in patch 06: with the tie removed I
get 1 red. (2) "0 of 4 with finished sessions and no saved goal": the lane says the server refuses to start an
assigned session with no saved week (`week-not-assigned`). I have not read that function; taken as the lane's
word. (3) The absent look-back: older than these patches, not looked at.

### Patch 06

`06-to-review-unfinished-work.patch`, sha256
`e1241f7b65fb64d3560162f33f5d028da1b0922bfe1f45d0120215a1cb82acf7`, on the tree after patch 5. Tree
`d6793adcc5c4bae4cd3a7fcf69f15de7fea5b597`, as stated. Ledger 0, lint 0, no workflow file. New view only:
Grading, To review gets "Not finishing enough work", naming a student who finished under half of the lessons
already due for them, with at least three due.

| Check | Result |
| --- | --- |
| Its tests, with patch 04's | 24 of 24 |
| First load against patch 5, as built | +2 / +1 / +16 |
| First load, hash names normalised | **0 / +7 / +16**; budget within baseline |
| The lane's full suite on this tree (its run) | 24,650 passed, 0 failed, 2 skipped |

**Faults put back: 12 of 13 red.**

| Fault | Tests |
| --- | --- |
| Patch 04's tie removed | red |
| A lesson due later still counts | red, 3 |
| An excused lesson still counts | red, 2 |
| A student's extension ignored | red |
| Extra time from a support plan ignored | red |
| Exactly half is named | red, 4 |
| Two due lessons are enough | red, 7 |
| A Test counted as a lesson | red |
| A lesson a Practice Pass excused is counted | red, 2 |
| Named before the grade records are here | red |
| A failed read says nothing | red, 2 |
| Excusals unread, names anyway | red |
| The clock rounded up to the next ten minutes, not down | **green** |

### The fault: archived and paused lessons are counted

The lane asked: is anyone named for work not due for them? Yes. I gave the rule one student with one of four
lessons finished, and marked the other three as the app marks them:

| The three unfinished lessons are | The server's own test says | The rule says |
| --- | --- | --- |
| archived (`archived: true`) | archived | **named, "1 of 4 lessons already due are finished"** |
| paused (`unpublished: true`) | paused, hidden from students | **named, 1 of 4** |

A student cannot open either kind (`studentOpenGate.js` closes an archived one; a paused one is hidden from the
student's list). The rule filters out Tests and nothing else. Other teacher code that reads the same list leaves
archived lessons out (`teamsGradebookCopyView.js`).

### Change I ask for

1. Leave archived and paused lessons out of both numbers, with a test for each that is red without it.

### Notes

- A student whose account is switched off (`status: 'disabled'`) is named like any other: the rule takes the
  roster as given. The server's own class reads leave such a student out. I did not find where this screen's
  roster drops them, if it does.
- The clock is rounded down to ten minutes "so a lesson never counts before it is due". Rounded up, all 24 tests
  still pass.
- A lesson due exactly now does not count until after its moment; one due a minute ago does. Right.

### In a browser

The harness's made-up school, new view, by keyboard at 1366 by 768 and 390 wide: Grading, To review opens, the
section is not drawn (nobody there has three due lessons), nothing scrolls sideways, no page error. **I did not
see the section with a name in it**; the lane says it did, also with a forced failed read.

**TAKE WITH CHANGES.**

**Not checked:** a full suite by me; the section with rows on a screen, its buttons' height and focus; the
ten-minute refresh in a running page; a large school's read time; the real server.

## Sixty-fourth round, 24 December: Teacher Home truth, patch 06, second cut

Lane branch at `bb403d1f7`, sha256 `10de4d644055319b716d5d03c63af9660206ff6a0a50df47190652bc2d780619`, on the
tree after patch 5. Tree `ee58d45e97f5d290e2841748da82a5a386a986f2`, as stated. Ledger 0, lint 0. Against the
cut I read, four files change: the rule, its record, its note and its test.

| What I asked or noted | Now | Put back as a fault |
| --- | --- | --- |
| Archived lessons counted | in neither number | red |
| Paused lessons counted | in neither number | red |
| (the lane's own addition) drafts | in neither number | red |
| A switched-off student named | not named | red |
| The clock rounded up stayed green | a test for a lesson due in five minutes | red |

Tests: 29 of 29 with patch 04's. My probes again: three archived, nobody; three paused, nobody; six open lessons
with one finished, beside three archived ones that are finished: named "1 of 6", so finished archived work does
not help or hurt; four open all finished beside four archived unfinished: nobody.

First load against patch 5, hash names normalised: 0 / +7 / +16, the same as the last cut (as built +1 / -3 /
+15). Budget within baseline.

**One thing the lane left as it was and asks about:** a lesson that is still locked for a student, because they
have not finished an earlier one, counts once it is due. I think that is right for this section: the lock is the
student's own unfinished work. It is the owner's rule to read, so I pass it on, and do not hold the patch for it.

**TAKE when the lane's full suite on `ee58d45e97f5` is clean, with the owner's yes.** The lane's clean suite was
on the last cut; one is running on patches 6, 7 and 8 together, which is not this tree alone.

**Not checked:** the section with a name on a screen (the made-up school names nobody; the lane took finished
work away by script to see it, and I did not); a full suite; patches 07 and 08, which the lane says have no yes
from the owner yet and which nobody has asked me to audit.

## Sixty-fifth round, 24 December: Teacher Home truth, patches 07 and 08

Asked by the integrator; the owner's questions on both are open (Q434, Q435, as the integrator says). Lane branch
at `bb403d1f7`. Each on the one before, after patch 06's second cut:

| Patch | sha256 starts | Tree | Ledger |
| --- | --- | --- | --- |
| 07 practice test, Student box | `3901c89890b974f8` | `8f5b86978e85430a875b4c38eebd5e1dcb8543a0` | 0 |
| 08 Class page, no classes | `46872d00234e279e` | `b171a0d3636dd2bb55200ecf6fe2620b6a1f17d5` | 0 |

Both trees as the lane's README states. Lint 0. No workflow file. Both read whole: 07 changes one screen file, 08
one. Their tests: 7 of 7.

**First load,** hash names normalised, after 06, 07 and 08: 135,428 / 696,243 / 806,570 each time. **0 bytes**
for both. Budget within baseline.

### 07

Grading, Tests, "Create a practice test". Before, the Student box listed every student and started on the first
of them, whatever class was chosen, so a practice test could be made for a student of another class. Now the box
lists the chosen class's students and starts on one of them; a choice made under another class is not carried
over; "Choose student…" stays chosen if the teacher chose it; a class with no students offers nobody and makes
nothing. "All classes" lists everyone, as before.

| Fault put back | Tests |
| --- | --- |
| The box lists everyone | red, 3 |
| A choice from another class is carried over | red |
| "Choose student…" is not kept | red |
| The list is everyone while the start is the class's | red, 3 |

In a browser, Classic, Tests & Exams, 1366 by 768, "All classes": the box holds 28 students from three periods
and "Choose student…", 44px tall, nothing sideways. **With a class chosen I did not reach it**: three tries at
the path by keyboard failed in my own driver, not in the page.

### 08

A school with no class records drew eight empty cards, "Period 1" to "Period 8". Now it draws a card only for a
period some student is in, and with none it says: "No classes yet. Rosters, pacing, grades and weekly goals all
belong to a class. Only an administrator can create one."

| Fault put back | Tests |
| --- | --- |
| Eight empty cards back | red, 2 |
| No sentence | red |

**A note on the words.** The page is given the teacher's own classes. So the same sentence shows for a teacher
who has no class in a school that has classes, and for a teacher whose classes are all archived. "No classes yet"
is then not quite true. The new Home uses the same heading there and adds "If you should have a class, reload
this page. If it is still not here, ask your administrator to give you one."; the class bar has separate words
for "none of your own". Before this patch those teachers saw eight empty cards, which was worse.

### Verdicts

**07 and 08: each TAKE when the lane's full suite is clean, with the owner's yes.** The lane's suite is running
on 06, 07 and 08 together, which is 08's tree.

**Not checked:** a full suite; 07 with a class chosen and 08 at all in a browser (the lane gave the empty school
by script; I did not); the new view's path to the box.

## A design read, 24 December: lessons due before a student joined (teacher view lane)

Not a patch and not a verdict: the lane asked me to read `slice-patches/joining-date/DESIGN.md` (branch at
`3faeae3a3`) before it writes code. The owner's three answers (Q444, Q445, Q446) are as the lane reports them. I
checked the design's facts against main `df50a21a8` and `claude/district-platform-phase2` at `c481b6b10`.

**Facts that hold.** The rules guarding `classJoinedAt` are on main (`firestore.rules`, unchanged-on-update and
absent-on-create). `classJoinFields` and its two uses are on the phase-2 branch only. On main, only
`createStudentAccount` and `setStudentClass` write a student's class onto their roster row.

**What I told the lane.**

1. *Is anything else needed for the date to be right?* Four things the design does not say:
   - **A student switched off and on again** (`setStudentAccountStatus`) keeps their old date. Back after three
     months, they would be named for lessons due while they could not sign in.
   - **A school still on periods.** `assignStudentToTeacher` changes a student's period and teacher without a
     class id, so that move saves no date.
   - **"No saved date" must mean one thing.** The phase-2 reader says a row without a date joined before any week.
     The design's "counted as today" has to mean the same: nothing is left out. Two readers of one field must agree.
   - **Whose day.** The date is the server's instant. "Due on the joining day" needs the school's day in the
     district's time zone, not UTC.
2. *The class the student came from, in step 1?* `setStudentClass` already writes an administrator audit entry
   with `fromClassId` and `toClassId` on every move. So the history is already being kept, for every move and not
   only the last. I would leave step 1 without a second field or a rules change, and decide in step 2 how to read
   the history, with its own question to the owner.
3. *Removed and put back.* It hurts in one common case: a student put in the wrong class by mistake and moved
   back the same day. The audit entries would show that too.

I did not read the rest of P, the account-merge undo, or the demo-people writer.

## Sixty-sixth round, 24 December: main moved to `df50a21a8c9c`; two re-reads

Main is now `df50a21a8c9c`, tree `1219022437d2`. Against the base I audited the Teacher Home patches on (#958's
head `660aea7dd4ea`) it changes 468 files.

### #954 joined on the new main

Tool-sample lane, branch at `4cee93fbb093`, `JOIN-954-ON-df50a21a8.patch` sha256 starting `72cf2c9fd78e`.
#954's head is now `1ab65ca80a5f`, whose tree `497e7dd4d869` is the join I confirmed in the sixty-first round. By
the lane's steps: merge main; one conflict, `docs/plans/switch-ledger/src/MultiAnswerGrader.jsx.json`, made on
both sides; take main's; apply the patch. Tree `7599a54dd616`, as stated. The record holds 3 entries. Ledger 0
against main, lint 0. No workflow file differs from main's.

**`src/MultiAnswerGrader.jsx`**, the one source file changed on both sides, which git joined alone. #954's
side: the answer box is empty, with the words and example above it. Main's side: once graded, only the chosen
option takes the mark's colour. The joined file holds exactly both sides' changed lines and nothing else. The 48
test files that read it, with the corrected Administration test: 576 of 576.

**Not checked:** a full suite (the lane's is running); the lane's rows re-cut on this join.

### Teacher Home patches 01 to 08 on the new main

The eight files on the lane's branch are the eight I read (01 `7c385ee7`, 02 `f8af1c32`, 03 `0795ffef`,
04 `886e4e35`, 05 `6e2cde34`, 06 `10de4d64`, 07 `3901c898`, 08 `46872d00`). Applied in order on
`df50a21a8c9c`:

| After patch | Tree | Ledger on the one before |
| --- | --- | --- |
| 1 | `b9edab177df906ea19df66222093ea1eb8ddf813` | 0 |
| 2 | `4e5613b8119539e1384548c496b5e7e2a93be46b` | 0 |
| 3 | `ef97c946d9f037b8a9bb2a594244fc34b14b6afa` | 0 |
| 4 | `cf794267bb11c157f3697263bf3e434a0e8c076b` | 0 |
| 5 | `5b79468cf48445038f83859ad4976dca2ef35b9e` | 0 |
| 6 | `e623c55e1f2bda630aae9fc2463886222dd8ecc3` | 0 |
| 7 | `21e72377092cf61b24fd949fa561f2d71f216951` | 0 |
| 8 | `626497b18d923553fd5cec35363c39415b9a397b` | 0 |

Every tree is the lane's. Lint on all eight: 0.

**Could a clean apply hide something?** The lane's claim that main touched none of the patches' files holds: of
the 468 files main changed, none is one the eight touch. The eight change the same 1,697 lines of code and tests
on both bases. Main did change how sections are marked on the server (`serverMarkedSections.mjs`), which is
where a lesson's "finished" comes from; the modules the patches lean on for that (`assignmentProgress.js`, the
overrides, support dates, availability, the class model) are unchanged. On the new end tree, the eight patches'
tests with every test that reads lesson progress or server marking: 177 of 177 in 16 files.

**My verdicts stand** as written in rounds sixty to sixty-five. Each waits on the lane's full suite on these new
trees (running on the five first, then patch 6's tree, then 8's) and on the owner's yes.

**Not checked on this base:** first-load bytes (the lane gives -94 and -784 after the five, -87 and -768 after
6 to 8, as downloaded); the browser; a full suite.

## Sixty-seventh round, 24 December: joining date, step 1 (the server saves the date)

Teacher view lane, branch at `092c95273`, `slice-patches/joining-date/step-1-server-saves-joining-date.patch`,
sha256 `97d5c8f29ee8c11f8725f9e1ff3f14821438daab5e966594fb1ae66bd5827ca0`. The lane calls it ready to read; its
full suite has not run. The owner's yes to build is Q444, as the lane reports it.

| Check | Result |
| --- | --- |
| Tree on main `df50a21a8c9c` | `3d571e5e6db35aed0e80c4a2eba36e4867a333e0`, as stated |
| Tree after Home patch 8 | `2fe2c1ac6067`, as stated; ledger 0 |
| Ledger against main | 0 |
| Lint | 0 |
| Workflow files | none touched |
| Build against main's, fixed stamps | **identical, file for file.** First load 137,039 / 707,027 / 821,721 both times: 0 bytes |
| Budget | within baseline |
| Its tests (three files) | 53 of 53 |
| Every platform test that names the field | 62 of 62 in 5 files |

**Read whole.** Fifteen files. The code is four lines in `functions/accountsFunctions.js`, `classJoinFields` in
`functions/shared/classModel.mjs` (the same text as on `claude/district-platform-phase2`), one field and one
step in `functions/shared/studentAccountMerge.mjs`, and one line in the demo-people writer. No rule, index,
collection or callable is added. Nothing reads the field. The ledger records are box (d), each naming Q444 and
decision 65 and saying it is live only with a functions release.

**A write path that puts a student in a class and saves no date.** I looked for one, as the lane asked:

| Path | What it does | Date |
| --- | --- | --- |
| `createStudentAccount` | new row, with a class | saved |
| `setStudentClass` | move, first class, or out | saved on a different class only |
| `saveClass` | restamps period and teacher on the class's own students | unchanged, tested |
| `migrateClassesFromPeriods` | gives a class id to students already in that period | none, by design; a comment says so on phase 2, **not in this patch** |
| `assignStudentToTeacher` | period and teacher, no class id | none; written in the note |
| `combineStudentAccounts` | kept account's class is not changed; retired account leaves its class | unchanged |
| Class join code, both sign-in paths | refuses unless the row already matches the class; places nobody | n/a |
| A student's browser | the rules allow no class on a row it creates | n/a |

I found no path that places a student and saves nothing, other than the two the design names (the migration,
and periods). **Not chased:** whether a teacher's browser can still create a roster row that carries a class id;
I found no screen that does.

### Faults put back

| Fault | Tests |
| --- | --- |
| A new account saves no date | red |
| A move saves no date | red |
| A move forgets the class the student was in | red |
| The same class again saves a new date | red, 2 |
| Taking a student out of a class saves a date | red |
| The merge record forgets the old date | red |
| The demo writer saves no date | red |
| **The new undo step deleted** | **green** |

### Verdict

**TAKE WITH ONE CHANGE**, then TAKE when the lane's full suite on `3d571e5e6db3` is clean.

1. **A test for the new undo step.** `UNDO_STEPS` is stored in every merge record. The new last step tells the
   person undoing a merge to put the old joining date back. Deleting it leaves all 53 tests green.

**Notes, not changes.** The migration's "no date here, and why" comment did not come over from phase 2; one line
would save the next reader the question. After an undo the date is put back by hand in the console; that is as
the other undo steps are.

**Not checked:** a full suite; the emulator runs (the lane gives account merge 14 and demo writer 21, 0 failed);
the rules test against an emulator; anything live. Nothing here was deployed, and nothing saves a date until
the two functions are released.

## Sixty-eighth round, 24 December: three Live Challenge landing files recut for main `df50a21a8c9c`

Live Challenge lane, branch at `4916b893e`. Applied from scratch with `git am`, in the lane's order.

| File | sha256 starts | Commits | Tree | Ledger on the one before | Ledger on main |
| --- | --- | --- | --- | --- | --- |
| LC-LANDING-4-DEMO-2-TO-9 | `0dd66df3dbabf20f` | 29 | `4080f298f32149c3dacdf3d7743073ac0a09402a` | 0 | 0 |
| LC-LANDING-2-CLOCKS | `8c87ef3b45cf2675` | 18 | `57bc91d9834a9158df8a80adb4bc45b88a40c4a7` | 0 | 0 |
| LC-LANDING-3-TABLE-UPKEEP | `aeb9eb9de1700524` | 1 | `6327043075319877c68ba227ea408df5a6870b43` | 0 | 0 |

All three trees as stated. Lint on the end tree: 0. The lane says 28 commits for the first file; I count 29.

**Workflows.** File 4 touches `student-teacher-journeys.yml`: parses, 25 jobs before and after, none lost, none
with fewer steps, 167 steps to 169. Files 2 and 3 touch none.

**Against the cuts I took,** lines added and removed outside the ledger:

| File | The cut I took | Lines then / now | Differing |
| --- | --- | --- | --- |
| 4 | `63320842` on #967's head | 859 / 859 | 0 |
| 2 | `9d0bbd09`, third cut | 2,983 / 2,983 | 28, all in one file |
| 3 | `7630ed2a` | 55 / 55 | 0 |

**The one file that differs,** `src/platform/liveChallenge/challengeLengths.js`: 14 lines of the question-time
table, made again after #959 changed the questions. I ran `scripts/build-live-challenge-lengths.mjs` on file 2's
tree and on the end tree: it writes the same text, and `--check` exits 0. The largest move is 6 seconds (A2.7B,
186 to 192), as the lane says.

The Live Challenge platform tests on the end tree: 989 of 989 in 108 files.

**My TAKEs stand**, each when the lane's full suite on its new tree is clean.

**Not checked on these trees:** a full suite, a browser, the emulator suites, first-load bytes, and file 2's
switched-off build against its parent's. The lane has not done these either and says so.

## Sixty-ninth round, 24 December: joining date, step 1, second cut

Lane branch at `675607bbc`; sha256 `578d641c173928a9b1585002fd52b02b7fe319b5b6a8a82ac3373d198b5ac16e`. Tree on
main `0a75f311ef3065bfe96852a3ee942c69e7382ed4`, after Home patch 8 `5244eedc88bb`: both as stated. Ledger 0,
lint 0.

Against the first cut, seven added lines in three files: the two comment lines in `migrateClassesFromPeriods`
with their ledger record, and four test lines that hold the new undo step and its place after the step that
puts the student back in a class. No code changed. Its tests: 53 of 53. **The undo step deleted: red.**

**TAKE when the lane's full suite on `0a75f311ef30` is clean.** The lane has not run it yet.

**Not re-done on this cut:** the build and bytes (the only non-test change is two comment lines in a server
file; the first cut's build was identical to main's), the other seven faults, the emulator suites.

## Seventieth round, 24 December: the screens lane's four joins and seven recuts on main `df50a21a8c9c`

Lane branch at `916063f50`, `slice-patches/joins-df50a21a/`.

### The joins

By the lane's steps for each: on the pull request's head, merge main, take main's side of each conflicted file,
apply the join diff.

| Pull request | Head | Diff sha256 starts | Conflicts | Tree | Ledger on main |
| --- | --- | --- | --- | --- | --- |
| #955 | `d432ab6b99cd` | `a303b4b4bc95` | 1 | `50e2f0d5c218` | 0 |
| #960 | `919f2fc9c4a0` | `ff52946792c4` | 2 | `81ea12d66ba4` | 0 |
| #962 | `d4cfb8e93233` | `1ecda13d83ba` | 4 | `182d72a36743` | 0 |
| #961 | `4c11fdb5d137` | `793a37336130` | 1 | `94f17f0fb2f9` | 0 |

Every tree as stated. Each diff touches only the files that conflicted.

**No record lost.** For each conflicted ledger file I compared the records by key and by whole text:

| Pull request | Ledger file | Head / main / join | Lost | Text changed | Repeated |
| --- | --- | --- | --- | --- | --- |
| #955 | `app/student/assignmentWorkspaceView.jsx.json` | 7 / 5 / 9 | 0 | 0 | 0 |
| #960 | `app/teacher/workspaceAssignmentActions.js.json` | 15 / 18 / 20 | 0 | 0 | 0 |
| #960 | `components/teacher/LessonPreflightModal.jsx.json` | 26 / 33 / 36 | 0 | 0 | 0 |
| #962 | `QuestionEngine.jsx.json` | 10 / 13 / 16 | 0 | 0 | 0 |
| #962 | `app/teacher/TeacherWorkspace.jsx.json` | 9 / 49 / 52 | 0 | 0 | 0 |
| #962 | `app/teacher/workspaceAssignmentActions.js.json` | 15 / 18 / 20 | 0 | 0 | 0 |
| #961 | `components/question/RichQuestionRuntime.jsx.json` | 2 / 1 / 3 | 0 | 0 | 0 |

No join holds a record that neither side had. **The driver list** in
`tests/platform/pass3BrowserDriversInCi.test.mjs` (#962): the 2 lines #962 added and the 10 main added are all
in the join. Outside the ledger, each pull request adds and removes the same lines against main as it did
before its join.

**Together.** #955, #960 and #962 merged in two orders: tree `9383d3fe02d7` both times, no conflict. With #961:
`f5d57baeaadf`. On the three together: ledger 0, lint 0; the driver-list test and the Administration test 38 of
38; `student-teacher-journeys.yml` parses, 25 jobs, none lost, steps 167 to 170.

### The seven recuts, on `9383d3fe02d7`

| Patch | sha256 starts | Tree | Ledger | Lines outside the ledger, then / now | Differing |
| --- | --- | --- | --- | --- | --- |
| Row 405 | `ecfbc0f61a60` | `f8966028a450` | 0 | 103 / 103 | 0 |
| Standards' wording | `1108b6243836` | `a043e69c6f3a` | 0 | 2,120 / 2,120 | 0 |
| Rows 236 and 233 | `641d3732f7ed` | `d3620397c7cd` | 0 | 163 / 163 | 0 |
| Row 480 | `423a90628d06` | `475cbe368ab9` | 0 | 126 / 126 | 0 |
| Question bench | `1f6d5ddff440` | `b388bb251ddf` | 0 | 263 / 263 | 0 |
| Skill cards | `3bcfaccea165` | `8c389b0c27b5` | 0 | 38 / 38 | 0 |
| Your school | `e98172c08aa8` | `8acaf4d3a547` | 0 | 597 / 597 | 0 |

Every tree as stated. Lint on the end tree: 0. "Then" is the cut I judged: for Your school the third cut
(`f35e11db`), for row 405 the cut `927103a7`. Workflow files, where touched, parse with no job lost and one step
more each (rows 236/233, row 480, Question bench, Your school).

On the end tree, the 18 platform test files these pull requests and patches add or change: 153 of 153.

**My verdicts stand**, each waiting on the lane's full suite on this main, and the owner's yes where bytes are
added.

**Not checked on these trees:** a full suite (none has finished on this main), the browser walks, first-load
bytes, Your school's switched-off build (the lane says byte for byte; I showed that on the earlier base).

### Added to the sixty-eighth round: the Live Challenge files' bytes and switched-off builds, by my own builds

The lane sent its figures; I built the three trees and main myself, fixed stamps. First load, hash names
normalised, sign-in / student Home / teacher Home:

| Tree | Bytes | Against main |
| --- | --- | --- |
| main `df50a21a8c9c` | 135,428 / 696,331 / 807,337 | |
| file 4, `4080f298f321` | 135,428 / 696,347 / 807,353 | **0 / +16 / +16** |
| file 2, `57bc91d9834a` | the same | 0 / 0 / 0 more |
| file 3, `632704307531` | the same | 0 / 0 / 0 more |

The lane's differences are the same as mine (its totals are counted another way). The +16 and +16 are file 4's,
as on the earlier base, and need the owner's yes by number. Budget within baseline on the end tree.

**Switched-off builds:** file 2's build against file 4's, and file 3's against file 2's: 793 files each, none
differs. This is the website build, not the server functions. The lane corrected its commit count to 29.

## Seventy-first round, 24 December: ROW-459, Home the morning after a lesson

Screens lane, branch at `50f4b0b8c`. My first audit of this row. Sha256
`8adb03727faff1e1879ec20166c925946eb8624b6e4c5b34facbf7f68b9ce24d`, applied after "Your school" (tree
`8acaf4d3a547`). The lane calls it cut and waiting for the owner's yes; no full suite has run on it.

| Check | Result |
| --- | --- |
| Tree | `446f56012c30de4a7ab9868d72376f776cbb68c1`, as stated |
| Ledger on the tree before | 0; every record is box (a), "NEEDS THE OWNER'S YES" |
| Lint | 0 |
| Workflow | `student-teacher-journeys.yml` parses, 25 jobs, none lost, steps 173 to 174 (the new walk) |
| Platform tests (the rule, the driver list) | 44 of 44 |
| `morningAfterJourneys.mjs`, CI fonts | 40 of 40, exit 0 |

**What it does.** A laptop shut on a lesson leaves its live record behind. The next morning, with nothing open
for the class, Home drew yesterday's lesson on those tiles as "Disconnected", the rest as "Not started" in red,
and said "8 need a look". Now a record last heard from before today is not shown, and when the class has no
lesson it can open, a student with nothing open reads "No assignment open", is not red and is not counted. It
has no switch: the usual teacher view changes too.

**Read whole.** Five program files and one new one, `src/platform/teacher/nothingOpen.js` (30 lines). The two
places the lane joined by hand, the import and prop lines in `NewTeacherHome.jsx` and the import in
`homeModel.js`, are right: the new Home is handed the same marking-period settings the live room uses, and both
ask the same rule (`walkthroughAssignmentsForClass`) what the class can open. Nothing is stored and nothing new
is read.

### Faults put back

| Fault | Browser walk | Rule's tests |
| --- | --- | --- |
| Old records kept | red, 24 | red |
| Never calm | red, 14 | red |
| "Need a look" not counted again | red, 4 | red |
| Always calm, lesson open or not | red, 4 | red |
| The new Home is never told | red, 6 | |
| The usual live room is never told | red, 12 | |
| Walkthrough's tab keeps its number | red, 4 | |
| The headline beside the name comes back | red, 6 | |
| Listed under "working" | red, 2 | |
| The usual Home keeps old records | red, 16 | |
| The new Home keeps old records | red, 8 | |

Eleven of eleven.

### In a browser, by keyboard

Made-up school, Wednesday 11:00, twenty minutes into Period 3, both views, 1366 by 768 and 390 by 844.

- **The morning after:** usual view "0 of 8 present students working", eight tiles "No assignment open", no
  number on Walkthrough or Attention. New view "0 need you, 0 working, 0 not started, 8 all here. Nobody needs
  you right now."
- **Keyboard:** Tab reaches 21 controls in the usual room and 10 in the new one; every one shows a focus ring.
  No sideways scroll at either size. No page error.
- **A record from two hours ago, today** (not in the lane's walk): still "Disconnected" and still counted, "1
  need a look" and "1 need you".
- **A hand raised now, nothing open** (not in the lane's walk): counted, "1 asked for help · 2 need a look" and
  "2 need you".

### First load

Fixed stamps, hash names normalised, against the tree before it: sign-in **0**, student Home **+16**, teacher
Home **+416**. As built: -1 / +18 / +436, which is the lane's figure. Budget within baseline. The 16 on the
student's Home come from a teacher-only change; I did not trace which shared file carries them.

### Verdict

**TAKE when the lane's full suite on `446f56012c30` is clean, and with the owner's yes** (a visible change in
the usual view, and the bytes above by number).

**Notes, not changes:**

1. `liveToday` reads the record's time with `Number()`; the rest of `livePresence.js` reads it with `toMillis`.
   A time in any other form (text, a timestamp object) is kept, so the old behaviour shows. Today the student's
   browser always writes a number, so this does not bite.
2. "No assignment open" is said whenever the class has nothing that counts for a grade to open. The made-up
   school's card beside it says "Closed — practice only", which a student can still open. A class sitting a
   secure Test with no lesson open also reads "No assignment open" for everyone not in a lesson; before, they
   were all "Not started" in red, which was worse.
3. The lane's own "not covered" list stands: no class in session, a student device a day behind.

**For the polish lane:** on a phone the tile's name button is now 23px tall (25px before), with nothing beside
the name.

**Not checked:** a full suite; dark mode; a screen reader; a real server; `walkthroughJourneys.mjs` and the
accessibility driver (the lane gives 34 of 34 for the first).

## Seventy-second round, 24 December: ROW-459, second cut

Screens lane, branch at `d4a00685a`. Sha256 `c11f62e07a88139bfbf5e8b93dfa850f78e809e07a5d4c1f21c5f1d7e411c6ae`
on the same base; tree `74b56d01578ff3b31b9f0dfea462a3c24a4721ca`, as stated. It replaces the cut of the
seventy-first round. Ledger 0, lint 0; workflow as before, 25 jobs, steps 173 to 174.

**What changed from the first cut,** read whole:

- `nothingOpen.js` is gone; its three functions sit at the end of `src/platform/teacher/liveAttendance.js`,
  word for word but for one line.
- That line: `liveToday` now reads the time with the file's own `toMillis`, so a stored time object or text is
  read. A record with no time is still kept. This answers my first note.
- The tile's name button has `minHeight: 25`. This answers the polish line.
- The ledger note says where else "No assignment open" shows.

**The new import.** `liveAttendance.js` now imports `livePresence.js`. I looked, as the lane asked. There is no
loop: `livePresence.js` imports only the student-name file. No server file imports `liveAttendance.js`; its
importers are the two Homes, the live room, the attendance panel, and three attendance files (history, absence
policy, the TEAMS mirror). The 36 platform test files that read either file: 494 of 494.

| Fault put back | Browser walk | Rule's tests |
| --- | --- | --- |
| Old records kept | red, 24 | red |
| A time object is not read | green | **red** |
| A record with no time is dropped | green | **red** |
| Never calm | red, 14 | red |
| The button's height taken away | **red, 2** | |

The walk clean, CI fonts: 44 of 44.

**First load,** fixed stamps, hash names normalised, against the tree before: sign-in **0**, student Home **+2**,
teacher Home **+280** (first cut: 0 / +16 / +416). As built: +1 / -9 / +282, the lane's figures. Budget within
baseline.

**TAKE when the lane's full suite on `74b56d01578f` is clean, and with the owner's yes** (a visible change with
no switch; the bytes above by number).

**Not re-done on this cut:** my own keyboard drive (the screens' code differs from the first cut only by the
import lines and the button's height); the other seven faults of the first cut.

### Added to the sixty-sixth round: the lane's full suite on patches 1 to 5

The teacher view lane reports its full suite on tree `5b79468cf48445038f83859ad4976dca2ef35b9e` (main
`df50a21a8c9c` with patches 1 to 5), which is the tree I confirmed: 24,950 passed, 0 failed, 2 skipped; lint and
five browser journeys exit 0. This is the lane's run, not mine; by the integrator's rule CI is the second run.

**Patches 01 to 05: each TAKE, with the owner's yes for the bytes.** The condition I set is met. Patches 06, 07
and 08 still wait on the lane's runs on `e623c55e1f2b` and `626497b18d92`.

## Seventy-third round, 24 December: #954 joined on main after #928

Tool-sample lane, branch at `31e118c0fdbd`, `JOIN-954-AFTER-928.patch` sha256 starting `a02fdbaa62f3`. #928 is
open and not merged; this join is for the main that follows it.

**Main after #928.** #928's head `6dd58cbcab9e` already holds main `df50a21a8c9c`, and its tree is
`445bad634391`. Merging it into main gives that same tree, as the lane says main's will be. If anything else
lands first, this join no longer applies.

**The join,** by the lane's steps on #954's head `c523bda27902` (tree `7599a54dd616`, the join of the
sixty-sixth round): one conflict, `docs/plans/switch-ledger/src/components/teacher/AdaptivePreview.jsx.json`;
take main's; apply the patch. Tree `91a552ff0ea1`, as stated. Ledger 0 against that main, lint 0, no workflow
file differs. The record: 13 on #954's side, 3 on main's, 14 joined; none lost, none changed, none repeated,
none new.

**Three source files changed on both sides, joined by git:**

| File | #954's lines | #928's | Joined | Other than both together |
| --- | --- | --- | --- | --- |
| `src/App.jsx` | 4 | 6 | 10 | 0 |
| `src/components/teacher/AdaptivePreview.jsx` | 31 | 1 | 32 | 0 |
| `src/components/teacher/LessonPreflightModal.jsx` | 7 | 21 | 28 | 0 |

No other file outside the ledger is changed on both sides. In `App.jsx` and the preflight screen the two sides
are hundreds of lines apart. In `AdaptivePreview.jsx` #928's one line, a name for the "Why" button, sits four
lines from #954's changes; I read the joined region and the button, its `expanded` and its `row.index` are all
there. The 63 test files that read these screens, with the Administration test: 675 of 675.

**Not checked:** a full suite (the lane's is running); a browser; the lane's rows re-cut on this join.

## A proposal read, 24 December: My Math Path as a teacher sees it (teacher view lane)

Asked by the integrator before the four questions go to the owner. Not a patch and not a verdict:
`slice-patches/my-path-teacher-words/PROPOSAL.md` at `21d414b06`. Nothing is built. I used main `df50a21a8c9c`,
the made-up school in the teacher harness, 1366 by 768, Students, Open on a student, My Math Path.

**Fault 1, a Start button that is refused out of sight: reproduced, in both views.** With the school as it
comes, one Start button shows, "Start quick practice · 5 questions" under the skills map. Focused and pressed
with Enter, nothing visible happens and focus stays on the button. The sentence "Teacher view is read-only…"
is then on the page with its bottom edge **174px above the visible page in the new view and 285px above in
Classic**. It has `role="status"`, so a screen reader may hear it; a sighted teacher does not see it. The lane's
other buttons ("Start session 1 of 4", "Start Level 1") need the week made readable by script, as the proposal
says; I did not do that, so its 91, 778 and 2,000 pixel figures are the lane's.

**Fault 2, words that speak to the student: holds.** All thirteen "now" sentences of table B are in the code
of this panel, each once or in the file named. On the screen I also read one the table leaves out.

**The word table, read for a teacher:**

- **Missing:** the skills map's heading "Topics on your wheel" is on the teacher's screen in both views and is
  not in the table.
- **Unclear:** "How the student's skills have grown, and the weeks they hit." Hit what? Better: "…and the
  weeks they met their goal."
- **Check it is true in the new view:** the new line says "use Path Simulator". Classic has that button in its
  menu. The new view has it as a place a teacher can find but not in its eight menu buttons, so the line should
  be a link or say where.
- The rest read true and plain. "What the student reads" is already the app's label for the same idea in two
  other places, which is a reason for it here.
- Not verified: "about 35" card reasons. I did not count them.

**Would I recommend the same four answers?**

1. No Start buttons for a teacher, one line instead: **yes.** A control that is always refused should not be
   drawn.
2. Table B: **yes, with the three edits above.**
3. Card reasons in the student's words under "What the student reads": **yes.**
4. Classic too: **yes.** Same panel, and the fault measured worse there.

Not checked: the weekly card and skill cards on a screen; a phone width; a screen reader.

## Seventy-fourth round, 24 December: the eight Teacher Home patches on main after #928

Teacher view lane, branch at `c7ae39955`, `slice-patches/teacher-home-truth/after-928/`. For use only if #928
lands before these patches. Base: main `df50a21a8c9c` with #928's head `6dd58cbcab9e`, tree `445bad634391`
(the base I built in the seventy-third round). New files for patches 1 (`94a41b7595ec4bfe`) and 6
(`434eb8dd31500c4c`); the other six files are the ones I read.

| After patch | Tree | Ledger on the one before |
| --- | --- | --- |
| 1 | `802f0e400cc30be75724e0bf3527242cc3312d77` | 0 |
| 2 | `adfbdccc31d7513fc3ebcd35a48581da80ca9014` | 0 |
| 3 | `f41a967336a390607379fecbdab24460691026d6` | 0 |
| 4 | `9358f910ceef1effbc9f29dd63f3907464944dba` | 0 |
| 5 | `2c278f91975a3ae064bd4c58e0424e0b274126f0` | 0 |
| 6 | `77a0f9b11e0354c8390631b83bd5fd4dd1b74e52` | 0 |
| 7 | `cd283ed5b487f61ca6293a7e19d651c788a253b5` | 0 |
| 8 | `bb585a15f9346dd6a1f75e3f2c1f7091357ad9b8` | 0 |

All eight as the README states. Lint on the end tree 0. The eight patches' own tests there: 94 of 94.

**Patches 1 and 6 against the cuts I read.** Outside the ledger each adds and removes exactly the same lines:
0 differing. Patch 6's "one line" in `TeacherWorkspace.jsx` is the same added line as before; only the lines
around it moved, because #928 changed a neighbour. The joined record
`app/teacher/TeacherWorkspace.jsx.json`: 53 from the patches, 65 from main with #928, 69 joined; none lost,
none changed, none repeated, none new.

**One figure does not match.** The README says joining-date step 1 after patch 8 gives
`886d5fc06fa9cf63f548d0d99d723a9493d58d36`. The step's current file (second cut, `578d641c1739`) gives
**`6ee71367496f9675d9378d08ac803ef891a6ca84`** here; the first cut gives `c6da5323ea46`. On this base alone the
second cut gives `14218f5f2241`, ledger 0. I have told the lane; until it is explained I confirm no tree for
that step on this base.

**Verdicts stand** for the eight, each waiting on a full suite on this base (none has run) and the owner's yes.

**Not checked on this base:** bytes, the browser, a full suite.

### Added to the seventy-fourth round: the mismatch is explained

The lane says no patch file made `886d5fc06fa9`: it had cherry-picked only the step's last commit. With the
real file it gets my trees, and its README (branch at `d44621323`) now gives them. **Joining-date step 1,
second cut, on main after #928: `14218f5f2241` alone and `6ee71367496f` after patch 8, both confirmed**, ledger
0 on the base alone by me, on both by the lane. The patch file is unchanged.

## Seventy-fifth round, 24 December: LC-ROW-600, the winners have names on a teacher's phone

Live Challenge lane, branch at `e927b834e`. Sha256
`09b6686e9d4ceaca229779e42238dcb63cfa861fab2835963c9d9d020c08fe44`, two commits, by `git am` on landing file 3
(tree `632704307531`). The lane's full suite has not run.

| Check | Result |
| --- | --- |
| Tree | `a50dcb18a110ea22d840d34a90f6bf3cf5ed469c`, as stated |
| Ledger on file 3 | 0; records box (d) |
| Lint | 0 |
| Workflow | `student-teacher-journeys.yml` parses, 25 jobs, none lost, steps 169 to 170 |
| The new browser check, CI fonts | 58 of 58, exit 0 |
| Live Challenge platform tests and the driver list | 1,143 of 1,143 |
| First load, names normalised, against file 3 | **0 / 0 / 0** (as built +1 / -3 / -24); budget within baseline |

**What it does.** On the teacher's finished screen a winner's reward tag would not shrink, so on a phone the
game name beside it had no width. One program file changes, `ChallengeShellParts.jsx`, in `StandingsBoard`: for
the teacher's list only (`look="console"`) the row is a wrapping flex row, names wrap and are never cut, the
reward can go under the name, and the count and score sit together and can take their own line. For the class
screen and students the count and score now sit in a wrapper drawn as `display: contents`, so their grid is
meant to be untouched.

**The place the lane asked me to look hardest: the class screen and the students' rows.** I drew the board
with a page of my own (not kept) in the projector look and the student look, at 1366, 820, 390 and 320 wide,
with and without students' names, usual and compact: 16 pictures each, before the patch and after. **All 32
are identical, pixel for pixel**, and every piece of text sits in the same box. The grid's four columns measure
the same. (My first set of "after" pictures was taken as the server started and matched nothing, not even its
own retake; I threw it away and say so.) Those pictures had movement arrows and a "you" row, but no reward
tags.

**The teacher's list, seen.** With the lane's page, 360 wide with students' names: every game name and
student name whole, each winner's "Practice Pass" under or beside the name, count and score on their own line
where there is no room. At 1366 each row is one line, as before.

### Faults put back

| Fault | Browser check | Fast tests |
| --- | --- | --- |
| Names cut again | red, 19 | red |
| The teacher's row a grid again | red, 4 | red |
| The reward cannot go under the name | red, 3 | red |
| The class screen's row made a flex row | green | red |
| **The new wrapper a box of its own for the class screen and students** (`display: flex` for `contents`) | **green** | **green** |

### Verdict

**TAKE WITH ONE CHANGE**, then TAKE when the lane's full suite on `a50dcb18a110` is clean.

1. **A test that holds the other rows.** The lane's fast test checks those rows are a grid with one-line names.
   It does not check that the wrapper is `display: contents`. With the wrapper made a box, the grid has three
   children in four columns and the class screen's row changes, and nothing goes red. A fast assertion on the
   wrapper's style, or one projector row measured in the browser check, would do.

**For the polish lane:** on a phone the rows of the teacher's list do not arrange themselves alike: a short
game name can break in two ("Bright Eagle / 36") with the numbers beside it, while the row above keeps its
name on one line with the numbers underneath.

**Not checked:** a full suite; a whole game on the emulator (the lane played one); dark mode; a screen reader;
the board during a game rather than at its end.

### Added to the sixty-eighth round: the lane's full suite on file 4

The Live Challenge lane reports its full suite on tree `4080f298f321` (LC-LANDING-4-DEMO-2-TO-9, `0dd66df3dbab`,
on main `df50a21a8c9c`), the tree I confirmed: 22,920 tests, 22,918 pass, 0 fail, 2 skipped. The lane's run,
not mine. **LC-LANDING-4-DEMO-2-TO-9: TAKE**, with the owner's yes for +16 and +16 bytes. Files 2 and 3 wait on
their own counts.

## Seventy-sixth round, 24 December: LC-ROW-600, second cut; the clocks file's count

**Row 600.** Lane branch at `3651fe86e`; sha256
`d778ae8626f724c38eb5c2879dfc2e6595776c88fcfa1b3ea37e486e76454199`, four commits on landing file 3. Tree
`346597f52cbb12d6d1e41120ff3da84a1832c987`, as stated. The first two commits give the first cut's tree exactly.
Ledger 0, lint 0, workflow as before.

The two new commits, read whole:

- The fast test now holds the count-and-score wrapper at `display: contents` for the class screen and for
  students, and at flex for the teacher's list. The browser check also draws those two looks and measures
  their four columns.
- One number in the teacher's branch: the name's basis is 9em, was 7em. A usual game name now stays on one
  line, with the numbers under it where they do not fit. Seen at 360 wide with names: "Bright Eagle 36" is one
  line. This answers the polish line.

| Fault put back | Browser check | Fast tests |
| --- | --- | --- |
| The wrapper a box of its own for the class screen and students | **red, 2** | **red** |
| The name's basis back to 7em | red, 2 | green |
| Names cut again | red, 19 | red |

The check clean, CI fonts: 72 of 72. First load against file 3, names normalised: 0 / 0 / 0.

**TAKE when the lane's full suite on `346597f52cbb` is clean.** I did not retake the 32 pictures: the
class-screen and student branch of the program is untouched by the new commits.

**The clocks file.** The lane reports its full suite on tree `57bc91d9834a` (LC-LANDING-2-CLOCKS,
`8c87ef3b45cf`), the tree I confirmed: 22,979 tests, 22,977 pass, 0 fail, 2 skipped. The lane's run, not mine.
**LC-LANDING-2-CLOCKS: TAKE.** File 3 waits on its own count and on the owner's yes (Q452, as the lane says).

## Seventy-seventh round, 24 December: TEST-IN-CLASS-TILES, Home while a class sits a Test

Screens lane, branch at `ad4400798`. Sha256
`50aad9c336c89949e0d93c46f388f6f57d0294ca7cb190f73f1b570fa852058f`, applied on row 459's second cut (tree
`74b56d01578f`). No switch: box (a), a visible change for every teacher; the owner said yes to building it
(Q456) and the merge needs his own yes. The lane's full suite has not run.

| Check | Result |
| --- | --- |
| Tree | `edb042146d0b3f960ae8fc8e3efce1de2d845dcb`, as stated |
| Ledger on row 459 | 0; records box (a) with a note |
| Lint | 0 |
| Workflow | parses, 25 jobs, none lost, steps 174 to 175 |
| The new platform test with its neighbours | 50 of 50 in each of UTC, Chicago, Auckland and Kolkata time |
| The new browser walk, CI fonts | 54 of 54, twice |
| Row 459's walk on this tree | 44 of 44 (the lane had run it before its last spacing change) |
| First load against row 459, names normalised | sign-in 0, student Home 0, **teacher Home +280** (as built +2 / +16 / +294, the lane's figures; the lane's normalised figure is +277); budget within baseline |

**Read.** Three program files. `testOpenLine` in `liveAttendance.js` says, from the Tests open to the class,
whether one has its class time now; `calmWhenNothingOpen` takes `'test'` and words the calmed tile "Not in a
lesson"; each Home shows one line and passes `'test'` on. Nothing stored is written and nothing new is read.

### Faults put back: eleven, all red

Always-open counted; any assignment, not only a Test; any day, not only today; after the bell; an extension
ignored; a hand-typed window ignored (these six red in the platform test, one also in the walk); the line not
shown, and students still called late, in each view (four, red in the walk); the old words on the tile (red
in both).

### The lane's three questions

**1. A state the short rule does not reach.** I read the server's rule beside it. A day type set late, a held
sitting and a window set after its own end are all past days or days with no bell, where the short rule says
nothing; the 20,000 cases agree. Two things I found:

- **A window the teacher typed by hand.** The server lets one run up to 21 days. The short rule calls the Test
  open for all of it, as the server does. So for every lesson in that span Home says "Unit 3 Test is open" and
  calls nobody late. I drove it: a window two days either side of now, a lesson open, six students not
  started. Usual view "7 need a look" becomes "1 need a look"; new view "7 need you, 6 not started" becomes
  "1 need you, 0 not started"; both sizes. That is not "the Test's own class time", which is what the note and
  the owner's question say. The walk has no hand-typed window in it.
- **A saved list with an empty entry, or not a list.** The rule throws ("Cannot read properties of null");
  the server's rule drops such entries. The server writes clean lists, so I do not expect one, but Home is
  where it would break.

**2. Can a student who needs the teacher go unseen.** A raised hand in a lesson and anyone live in a lesson
keep their tile and their count: seen in both views, and in the platform test. Only tiles that read "Not
started" are calmed. That includes, by design, a student who should be in the open lesson and has not begun.

**3. Bytes.** Mine: +280 on teacher Home with file names taken out, +294 as downloaded. The owner was told
"about 242".

### Verdict

**TAKE WITH TWO CHANGES**, then TAKE when the lane's full suite on its final tree is clean, with the owner's
yes for the bytes by number.

1. **The hand-typed window.** Either bound it (for instance, calm only while the class's own bell is ringing
   and the window is no longer than a school day) with a case in the walk, or put the present behaviour to the
   owner in plain words and record his answer.
2. **An empty entry in the saved list.** Make the rule skip it as the server does, with a test, or show that
   no saved Test can hold one.

**For the polish lane:** in the usual view the line "Unit 3 Test is open…" is bare text between the summary
and the tabs, with no box or mark; it is easy to miss beside the red tile below it.

**Not checked:** a full suite; the walkthrough driver (34) on this tree; dark colours; a screen reader; a
computer set to another time zone than the school's (the lane names this); a record with a hand up and no
lesson started, which read "Not started" before and is calmed now: I did not establish that such a record can
exist.

## A fault on main read for the integrator, 24 December: the student's results page while late answers wait

Asked by the integrator: a tester reports that, on main `df50a21a8c9c`, while late answers wait for the
teacher, the student's results page says the work "closed with no recorded work, so it is practice only now",
"No answer recorded", "the grade above can no longer change", and shows the worked answers. Is it real, and
can a student change what is counted?

**Real, by the code and by the server; I did not draw the page in a browser.**

- The student's grade model calls an assignment "practice only" when it is closed and no question is recorded
  (`studentGradeCenterModel.js`), and the results page adds "the grade above can no longer change"
  (`StudentAssignmentResult.jsx`). Nothing a student's screens read knows that an answer waits: the only
  student-side files that name a waiting answer are the device's sending queue and its save notice.
- On the emulator, with the real callables: a student's answer arrived an hour after the close and waited.
  The student's review (`loadMyReviewWork`) came back with no word that an answer waits.

**A student cannot change what is counted.** A probe of my own (not kept), run with the repository's two
emulator tests, 20 of 20: a wrong answer waited; the student opened the solutions; then

| The student sends | The server says |
| --- | --- |
| The same send again with the right answer swapped in | still the first one waiting; the stored answer stays the wrong one |
| A second try on that question, right, stamped before the close | refused for good, "solutions-already-opened" |
| The same, numbered as a first try | refused for good |
| A right answer to another question, stamped before the close | refused for good |

The teacher then saw one answer waiting, counted it, and the record held the wrong answer the student first
sent. The second question had no record.

**The harm runs the other way.** The page tells a student whose work is waiting that nothing was recorded and
nothing can change, and offers the solutions. Opening them is what makes the server refuse, for good, any
other answer of theirs still on its way (a Chromebook not yet back on the network), and it is also what
refuses a Late Pass on that work. So the false words can cost a student work the teacher would have counted.

**Not checked:** the page itself at 1366 and 390 (the tester has the picture); the words after "Do not
count"; a Test (the rule here is for ordinary assignments).

## Seventy-eighth round, 24 December: joins for the order #928, #954, #988

The integrator has fixed the order: #928, #954, #988, then the rest. I rebuilt that main: #928 at
`6dd58cbcab9e`, #954 joined (tree `91a552ff0ea1`, seventy-third round), then #988 at `36cde31e2180` merged
with no clash. **Tree `1429c922c794`, as both lanes state.** All six pull requests are open and at the heads
named.

### The screens lane's three joins (`slice-patches/joins-91a552ff/`, second half of its page)

By the lane's steps: on the head, merge main, take main's side of each clashing file, apply the join file.

| Pull request | Head | Join file | Clashing files | Tree |
| --- | --- | --- | --- | --- |
| #955 | `8909d185fdb6` | `JOIN-PR955.diff` `e1291ac919ab` | one ledger record | `38834c864b64`, as stated |
| #960 | `a62ff0553c1a` | `JOIN-PR960-after-988.diff` `0a1983eb3919` | two ledger records | `50b3c2359ecb`, as stated |
| #962 | `82f8ed19f3b1` | `JOIN-PR962.diff` `4e642e349a66` | three ledger records and `SectionRecoveryRunner.jsx` | `5990dc4cf739`, as stated |

- All three together: `7af5218d1f9b` in the orders 955, 960, 962 and 962, 960, 955, no further clash.
- Ledger 0 on each join and on the three; lint 0 on the three.
- **Ledger records:** in all six joined records, every entry of both sides is there with its text unchanged,
  none new, none repeated (9 + 9 gives 13; 7 + 4 gives 11; 5 + 1 gives 6; 52 + 65 gives 68; 20 + 23 gives 25;
  4 + 4 gives 8).
- **`SectionRecoveryRunner.jsx`, joined by hand:** it is git's own both-sides merge of the file, but for the
  order of two neighbouring settings. `submitLabel` (#954) and `scratchpads` (#962) are each declared, passed
  down and used.
- **`TestCycleControls.jsx`, joined by git:** its lines against the common start are exactly #988's 8 and
  #960's 22, none other.
- The lane's warning holds: the other #960 file on this main applies without error and gives `c0de2ee03ea2`.
- 897 of 897 platform tests that name those files, on `7af5218d1f9b`.

**Confirmed.** My verdicts on the three pull requests stand. The lane's full suite on `7af5218d1f9b` has not
run.

### The Live Challenge lane's clocks join

`LC-LANDING-2-CLOCKS-AFTER-FORMER-TEACHER.patch`, sha256
`492162a692b56d7ec5ba5e9a8e36adde2f3bb05f3d1e3623c0aefd6f9fc148d3`, 18 commits.

| Check | Result |
| --- | --- |
| The demo file, unchanged, on that main | tree `c7cd544b33f7`, as stated |
| The join on it | tree `7c5a80d62ff803e5db5327254bcbfe49805f0597`, as stated |
| Ledger, lint | 0, 0; no workflow file touched |
| Lines outside the ledger against the clocks file I read (`8c87ef3b45cf`) | the same, 0 differing |
| The record of `functions/liveChallengeFunctions.js` | 37 + 13 gives 43; none lost, none changed, none new |
| `functions/liveChallengeFunctions.js` itself | the clocks' 120 lines are the same 120; the file parses |
| File 3, then row 600's second cut, unchanged on top | trees `dca1466e82c9` and `96adc3fd69ed`, as on the lane's page; ledger 0 for the whole stack |
| Live Challenge platform tests on that stack | 1,105 of 1,105 |

**Confirmed. TAKE when the lane's full suite on the join is clean.** Use it only on this main; on main after
#928 and #954 alone the plain clocks file applies (the lane's page; I did not rebuild that column).

**Not checked, both:** a full suite; browser drivers; builds and bytes on the new main.

## Seventy-ninth round, 24 December: My Math Path in a teacher's words (Q459)

Teacher view lane, branch at `f92d38ece`, `slice-patches/my-path-teacher-words/`. Two cuts, one commit each.
The lane's full suite has not run.

| Check | Cut for main `df50a21a8c9c` | Cut for main after #928 and Home 1 to 5 |
| --- | --- | --- |
| sha256, first 16 | `11ef951d5f5ec78e` | `d4c843074249c519` |
| Tree | `4aa0521d5f799d484974f2f078bac4866fc7061f`, as stated | `b9aefd2d3303b698e6aed26016797da77198a982`, as stated |
| Ledger, lint | 0, 0 | 0, 0 |
| Workflows | none touched | none touched |

The two cuts differ in two lines, as the lane says: the link's handler (`selectTeacherTab` or #928's
`openTeacherTab`) and the test that names it.

**Read, every hunk.** Each changed word sits behind a `teacherView` or `audience` setting whose default is the
student's. The one place that turns it on is the read-only panel in the teacher's Students page; nothing on a
student's route passes it. `StudentReads` returns its children untouched when off. The setting taken away
from the Students page, `classPeriods`, was declared there on main and never read.

### The place the lane asked me to look hardest: a student's own screens

I drew the screens as a student on main and with the patch, with the clock fixed, and compared the markup:
the lane's 13 cases that can be drawn on main and 15 of my own (Algebra 1 as built, buttons disabled, nothing
covered, no chooser, a mastered skill, a second locked skill, the week all done and none done, Practice
History empty, loading and under its limit). **28 of 28 identical.** The progress card cannot be drawn alone
on main, so I compared its words and the history notice instead: 12 cases, identical.

### Four existing tests go red

Every platform test that names a touched file: 1,023 of 1,023 on main; **1,026 of 1,030 with the patch**
(seven are the patch's new ones). The same four fail on the second cut and pass on its base.

| Test | What it still expects |
| --- | --- |
| `myMathPathProgress.test.mjs`, "the screen renders the shared descriptions…" | the old call `describeGrowthForStudent({ history: state.data, now })` |
| `pathTopicBrowserWiring.test.mjs`, "the browser renders the model, opens only launchable skills…" | the old line that decides the start button |
| `pathTopicBrowserWiring.test.mjs`, "the wheel labels its wedges by topic…" | the words "Topics on your wheel" in the file |
| `practiceHistoryPresentation.test.mjs`, "Practice History renders names…" | the old call of the cap notice |

Each reads the program's text for a line the patch rewrote. They need to come along, still holding what they
held for the student.

### Faults put back: seven, all red in the patch's tests

A teacher offered Start on the Path tab; a teacher told Level 1; the weekly card offering Start; the link not
wired to the Path Simulator; the reasons losing their label; the wheel saying "your" to a teacher. (One fault
of mine did not apply the first time and was redone.)

### First load against main, names normalised

Sign-in 0, student Home 0, teacher Home **-1** (as built +1 / +13 / +23). Budget within baseline.

### Verdict

**NOT YET**, for one reason: the four tests above. With them brought along and the lane's full suite clean, I
expect TAKE; the merge is the owner's own question.

On "Level 1 · Foundation" hidden from a teacher: right as built, since the view does not read the student's
levels and said Level 1 for everyone. It is beyond the approved table, as the lane says, so it is the owner's
to see.

**Not checked:** the teacher's panel in a browser at 1366 and 390 with the keyboard, in either view (I drove
the old panel for the proposal, not this one); the Path Simulator opening from the link in the running app;
the second cut's bytes; dark colours; a screen reader; a full suite.

## Eightieth round, 24 December: two second cuts, and Home patch 6's count

### TEST-IN-CLASS-TILES, second cut

Screens lane at `79096d568`. Sha256 `4b5fb5fcc90c7056c8d073fc3a7551af9642a9011b24a6b1d48b5458c8bc31fd` on row
459's tree gives `34149c90d9153f344ff8dd46c59b25ea40452d74`, as stated. Ledger 0, lint 0, workflow as before.

Against the first cut the program changes in two places, both read:

- **Change 1, made.** Times a teacher typed count only when they open and close on the same day. My cases
  again: an hour around now and 8:00 to 16:00 today give the line; two days either side, 15:00 yesterday to
  noon today, and 23:00 last night to 23:30 tonight give nothing. The walk has the two-day case in both views
  and sizes.
- **Change 2, made.** An empty entry, an entry that is not an object, and a value that is not a list are
  passed over; none of my six shapes throws, and a good entry after an empty one still counts.
- The polish line is taken: the usual view's line is in the app's blue notice box.

| Check | Result |
| --- | --- |
| Platform test and its neighbour | 10 of 10 in UTC, Chicago and Auckland time |
| The walk, CI fonts | 72 of 72, twice; row 459's walk 44 of 44 |
| Typed times over days counting again | red: walk 12, platform 1 |
| An empty entry throwing again | red in the platform test |
| Not-a-list throwing again | red in the platform test |
| First load against row 459, names normalised | 0 / 0 / **+313** on teacher Home (as built +2 / +10 / +312; the lane's normalised figure is +311) |

**TAKE when the lane's full suite on `34149c90d915` is clean, with the owner's yes for the bytes by number.**
For the owner to see, the lane's choice: a typed window that is the whole of one school day, 8:00 to 16:00,
still counts as the Test's day. **Not checked:** the walkthrough driver, dark colours, a screen reader,
another time zone than the school's, a full suite.

### My Math Path in a teacher's words, recut

Teacher view lane at `a3bb4e3bc`. For main: sha256
`552e5a8cbea84c52114653389f3fefcfa57ea5aa750244a8abca6b9ead435225`, tree
`1e9b9ba8ed444e988d6ca334fd9147afb8dd691e`. For main after #928 and Home 1 to 5:
`e397e37edc44e545040ff45f2a0a0458a278da85fe38b7219fc7552f38521bf6`, tree
`04e26cbe067a1bb9ac5e99ae2d65e634cca5259a`. Both as stated; ledger 0 and lint 0 on both; the cuts differ in
the same two lines as before.

- **The four older tests pass, and are not edited.** The only older test file the patch touches is the one it
  adds a test to, with no line removed. The program was reshaped instead: All topics gives its rows no
  chooser for a teacher; the teacher's progress words and history notice are functions of their own; the
  wheel's heading is written out twice. I read those hunks.
- Every platform test that names a touched file: **1,030 of 1,030** on the main cut.
- **A student's own screens:** 28 of 28 drawings identical to main, and the 12 word cases. All 33 of my
  drawings are also identical to the first cut's.
- **Eight faults put back, all red:** a teacher offered Start on the Path tab, in All topics, and on the
  weekly card; told Level 1; the reasons losing their label; "your" on the wheel and in the history notice;
  progress speaking to a teacher as "you".
- First load against main, names normalised: 0 / 0 / **-1**. Budget within baseline.

**TAKE when the lane's full suite is clean.** The merge is the owner's own question, with "Level 1" hidden
from a teacher among the lines beyond the approved table. **Not checked:** the panel in a browser at 1366 and
390 with the keyboard; the link opening the Path Simulator in the running app; the second cut's bytes and
tests beyond the five files; dark colours; a screen reader.

### Teacher Home patch 6

The lane reports its full suite on tree `e623c55e1f2b`, the tree I confirmed (sixty-sixth round): 24,975
passed, 0 failed, 2 skipped; lint and five browser journeys exit 0. The lane's run, not mine. **Patch 6 on
main `df50a21a8c9c`: TAKE, with the owner's yes for its bytes.** Patches 7 and 8 wait on the run now started.

## A design read, 24 December: lessons due before a student joined, step 2

Teacher view lane, `slice-patches/joining-date/STEP-2.md` at `600f06da7`. A design; nothing is built, so no
verdict. Read against main `df50a21a8c9c` with step 1's second cut.

### The lane's three questions

**1. Does the list need its rules line before the screen may use it? Yes, before the screen; the server half
need not wait.**

- A student cannot write it: their update is held to a named list of fields
  (`studentChangesOnlyClientOwnedFields`). Confirmed.
- A teacher's browser can, on a student they teach, and so can an admin's: the update rule holds only the
  fields it names, and `pastClasses` would not be one. A browser can also create a row already holding the
  list; the create rule keeps out `classJoinedAt` only.
- The list decides whether a student is named for not finishing enough work, and it travels with the student
  to their next teacher. The joining date got its own rule for that reason and the rule is already on main.
  The list should have the same, on update and on create, before the screen that trusts it is merged. The
  same goes for `signInOff` if the owner says yes to it.

**2. Any other server path that puts a student in or out of a class? One gap, and two that are as the
design says.**

- `createStudentAccount`: a new row only (it refuses an existing id), stamped by step 1. No past class to
  keep.
- A class join code places nobody: sign-in refuses a code that does not match the class on the row.
- `saveClass` changes its members' period and teacher, not their class. `setClassStatus` moves nobody.
  `migrateClassesFromPeriods` places students with no date on purpose. Combining accounts and
  `assignStudentToTeacher` are named in the design.
- **The gap: a student with a period and no class who is then given that class in Accounts.** Step 1 stamps
  today as the day they joined, and there is no class left behind to record, so every earlier lesson is left
  out although they sat in that period all along. The design says this "starts the record"; by its own table
  it should read "counts". It wants a row in the table and a rule.
- A teacher's browser can create a row that already names a class. It gets no date, so every lesson counts,
  as today.

**3. Must the server half go out in the same functions release as step 1? Yes, or with a repair.** Step 1
alone saves a new date over the old on every move and keeps no class left. A move in the gap would later be
read as a new joiner, which Q445 rules out. The admin log does keep each move, with the class left, the class
joined and the time, so a one-time server repair from it could fill a gap; the same release is simpler and I
would hold to it.

### Three more points

- **The time of leaving.** The joining date is the database's own time of the write. That marker cannot be
  put inside a list, so `to` will come from another clock, or the list must be a map. Either works with a
  rule by whole days; say which, and test a move a minute before midnight in the district's zone.
- **Two moves at once.** `setStudentClass` reads the row and then writes it, not in one transaction. Two
  presses close together could lose an entry. Add entries with the database's own list-add, or in a
  transaction; and cap the list's length.
- **"The same lesson."** Rule 2 holds when one assignment names both classes. Where a teacher made a copy
  for each class, the old class's lesson is another assignment and a mover's October work is left out. Worth
  one line on which the school does.

On the owner's question, lessons due while sign-in was off: I would say yes, as the lane does.

**Not checked:** `setStudentAccountStatus` line by line; the demo-people writer; the data map.

### Added to the sixty-eighth round: the lane's full suite on file 3

The Live Challenge lane reports its full suite on tree `632704307531` (LC-LANDING-3-TABLE-UPKEEP,
`aeb9eb9de170`), the tree I confirmed: 22,980 tests, 22,978 pass, 0 fail, 2 skipped. The lane's run, not mine.
**TAKE, with the owner's yes (Q452).** This is for main `df50a21a8c9c`; on main after #928, #954 and #988
the file applies unchanged (tree `dca1466e82c9`), and no full suite has run there.

## Eighty-first round, 24 December: rows 663 and 664, the standards page

Screens lane at `ce31a1804`. Sha256 `5acf177c9f122f4a88d938e67050af0d1dbb8bef7c719cf71ce38afb36413458`, one
commit, on row 480's tree `475cbe368ab9`. No switch: every teacher who opens TEKS & Mastery, both views. The
merge needs the owner's yes. The lane's full suite has not run.

| Check | Result |
| --- | --- |
| Tree | `fb8c09d04dfed78e54cf0e01f9122a759d0345db`, as stated |
| Ledger, lint | 0, 0 |
| Workflow | parses, 25 jobs, none lost, steps 171 to 172 |
| New platform test with the edited one | pass |
| New browser walk, CI fonts | 17 of 17, twice |
| Platform tests that name the page | 159 of 159 |
| First load against row 480, names normalised | **0 / 0 / 0** (as built +5 / +30 / +44, the lane's figures); budget within baseline |

**Read.** Two program files. A new 14-line rule, `itemsForStudentsShown`, keeps a lesson in Item Analysis
when it is given to the class shown or one of the students shown has answered it. On the page: the matrix's
columns are narrower, the student's panel is 280 pixels where it was up to 370, and a line says the table
slides when it is wider than its box. Nothing stored, scored or estimated changes.

### The lane's three questions

**1. A class or a student record the rule reads wrongly.** It decides "one class" by counting the different
class ids among the students shown. My cases:

| Students shown | Lessons kept |
| --- | --- |
| Class a, nothing answered | a's, and those given to both: right |
| Class a, one student moved in having answered b's lesson | a's and that lesson: right |
| Classes a and b | all, as before: right |
| **Every class chosen, no student has a class id** | **only lessons someone answered**: every unanswered lesson is dropped |
| Every class chosen, class ids a mix of empty and missing | all (the two count as different) |
| Class a, one row's id with a space after it | all (counts as two classes) |
| Every class chosen by a teacher with one class | that class's; lessons given to nobody are dropped |

The page already holds the class the teacher chose. Asking that, in place of counting ids, makes every row
right and reads no stored value differently. Also to know: a lesson given to one child is counted as given to
everyone by the shared rule this calls, so it is listed under every class, answered or not.

**2. The edited test: a fair change, not a loosened one.** `accessibilityNamedControls.test.mjs` guards that
the matrix is never squeezed out of sight beside the student's panel. Its two guarding lines are untouched:
the matrix takes what is left and wraps before it goes under 200 pixels, and the panel is never under 280.
The one number changed is the panel's starting width, 370 to 280, which the patch changes on purpose and
which gives the matrix more room, not less. It is held as exactly as before, and the walk now measures both
at five widths. It is still an edited test, so it belongs in what the owner is told; the lane's page says it.

**3. Many standards.** Not seen by me either; the made-up school has two. By the numbers a class of five
needs 675 pixels and of eight 900, so on a laptop a larger class will slide and say so. The walk shows the
line and the arrow keys working where it does slide.

### Faults put back

| Fault | Walk | Platform |
| --- | --- | --- |
| Every lesson listed for one class again | red, 2 | red |
| Answered lessons dropped | green | red |
| The panel 370 again | red, 3 | red |
| The wide columns again | red, 1 | green |
| The slide line never shown | red, 1 | green |
| The slide line always shown | red, 1 | green |
| **The Full JSON export keeping every lesson** | **green** | **green** |

### Verdict

**TAKE WITH TWO CHANGES**, then TAKE when the lane's full suite is clean, with the owner's yes.

1. **Decide "one class" from the class chosen**, with tests for students without a class id and for a
   teacher with one class.
2. **A test that holds the Full JSON export** to the lessons on the screen; the page claims it and nothing
   checks it.

**Not checked:** the page driven by my own hand (I ran the lane's walk and broke it seven ways); a class with
many standards; "Export Items"; a screen reader; dark colours; a full suite; this patch together with the two
others from the same lane that change this file.

### Added to the seventy-sixth round: the lane's full suite on row 600

The Live Challenge lane reports its full suite on tree `346597f52cbb` (LC-ROW-600 second cut, `d778ae8626f7`),
the tree I confirmed: 22,983 tests, 22,981 pass, 0 fail, 2 skipped. The lane's run, not mine. **TAKE.** This
is for main `df50a21a8c9c`; on main after #928, #954 and #988 it applies unchanged (tree `96adc3fd69ed`) and
no full suite has run there.

## Eighty-second round, 24 December: joining date step 2a and its rules line

Teacher view lane, `slice-patches/joining-date/` at `0a35dc4a2`. The lane says its wider related tests and the
whole rules suite are still running and the full suite has not run; it offered these cuts for audit as they
are.

| Patch | Goes on | Tree | Ledger, lint |
| --- | --- | --- | --- |
| `step-2a-server-keeps-the-class-left.patch`, `6e07e59183dd24ed` | main with step 1 (`0a75f311ef30`) | `b56afc440c20`, as stated | 0, 0 |
| `after-988-steps-1-and-2a.patch`, `16be996060f3da43` | #988's head `36cde31e2180` | `c1f8f828ebd7`, as stated | not run on that base |
| the same file | main after #928, #954, #988 (`1429c922c794`) | **does not apply** | |
| `rules-only-the-server-writes-past-classes.patch`, `69f179ab919c2726` | main | `53aad7303c47`, as stated | 0, 0 |

**The #988 cut and the order.** The integrator's order is #928, #954, #988. On that main the file stops at
one ledger record, `functions/shared/classModel.mjs.json`; every other part applies. It needs a cut for that
main.

### Read

No file of the app changes: server code, rules, tests, the data map and the deletion seed only.

- **`classMoveFields`** (new, `classModel.mjs`). The class left is the row's own class, or for a student with
  a period and no class, the one active class of that period. Nothing is saved when the class is the same, or
  when a student with no class is given a class of their own period. Otherwise the joining time is saved and
  the class left is added to `pastClasses` as class id, the joining time it replaces and the time of leaving;
  the newest 20 are kept. A removal adds the class left and saves no new date.
- **`setStudentClass`** now reads and writes the row in one transaction, with one time taken from the
  server's clock for both the leaving and the joining.
- **The #988 cut:** `commitRosterMove` may be given a function; it then reads the row, writes it and queues
  the job for the student's records in one transaction, and gives back the row it read, or nothing when there
  is no row. The queueing only writes, so it is allowed after the row's write. The older form is untouched.
- **The rules:** `pastClasses` is held unchanged on every browser update and kept out of every browser
  create, in both rules files.

**My point from the design read is in:** no date only when the class given has the student's own period.

### The place the lane asked me to look hardest

- **`commitRosterMove`:** as above; I found nothing wrong in it. 216 of 216 platform tests that name the moved
  code pass on the #988 cut.
- **Step 1's changed test:** fair. The expected joining time is now the server's clock, because the code's
  time source changed on purpose so that the two times are one; the test still holds it exactly. Its third
  made-up student gains an explicit "Unassigned" period, which is what the code read before anyway.

### Faults put back

On main with step 1, the lane's two platform test files (clean: 0 failures; 226 of 226 with their
neighbours):

| Fault | Tests |
| --- | --- |
| A class of the same period still saves a date | red |
| A class of another period saves no date | red |
| The class left is not kept | red, 7 |
| The list grows without end | red |
| `from` is not the old joining time | red, 2 |
| The leaving and the joining come from two clocks | red, 6 |
| The period's class is not looked up | red |
| An archived class counts as the period's | red |
| The move reads the row outside the transaction | red |

The rules test on the emulator: 4 of 4. With the update line made always true: red. With the create line
back to the joining date alone: red.

### Verdicts

- **Step 2a on main with step 1: TAKE when the lane's related tests and full suite are clean.** In the same
  functions release as step 1.
- **The #988 cut: confirmed on #988's own head; NOT YET for the order fixed**, until there is a cut that
  applies on main after #928, #954 and #988.
- **The rules line: TAKE when the whole rules suite is clean**, live before step 2b.

**Not checked:** the account-merge and deletion suites on the emulator (the lane ran them); two moves at once
on a real database; the district-draft rules under test; the demo-people writer; a full suite.

## Eighty-third round, 24 December: the Teacher Home patches after #954

Teacher view lane, `slice-patches/teacher-home-truth/after-954/` at `1030eb78a`. #954 now lands before Home
patches 1 to 4, so patches 1 and 6 have new files; the other six are the files I hold. All eight checksums
are as the lane's table gives them.

| After patch | On main after #928 and #954 (`91a552ff0ea1`) | On main after #988 too (`1429c922c794`) |
| --- | --- | --- |
| 1 | `23995cfdeb8f` | `3a168cb00ff4` |
| 2 | `ce3e9201be87` | `6882b2722284` |
| 3 | `9612842b784e` | `0bd4ac5e7a8f` |
| 4 | `b65b12182ff8` | `35a2b7f47c4c` |
| 5 | `f3216f1a204e` | `95866d31a40e` |
| 6 | `b0261fd8b64a` | `c701686c2bca` |
| 7 | `e72bef9c2657` | `ed5b80c5e653` |
| 8 | `937357617478` | `e8d793d24967` |

**All sixteen are as stated.** Both bases are ones I rebuilt myself (seventy-third and seventy-eighth
rounds).

- Ledger: each patch on the one before 0, on both bases; patches 1 to 4 together from the base 0, on both.
- **Patches 1 and 6:** outside the ledger their lines are the same as the cuts after #928 that I judged, 0
  differing. The one joined record, `src/App.jsx.json`: 22 rows and 23 give 24, none lost, none changed.
- On the tree after patch 4 on `91a552ff0ea1`: lint 0; 598 of 598 platform tests that name the Home files.

**Confirmed.** My verdicts on the eight patches stand. No full suite has run on these bases; the lane's clean
runs were on main `df50a21a8c9c`. **Not checked:** builds and bytes here (the lane gives them), browser
journeys, the joining step on top.

## Eighty-fourth round, 24 December: the joining-date cuts after #954

Teacher view lane, `slice-patches/joining-date/after-954/` at `7bdbebb40`: the cut I asked for in the
eighty-second round.

| File | sha256, taken from the branch | Goes on | Tree | Ledger |
| --- | --- | --- | --- | --- |
| `after-988-steps-1-and-2a.patch` | `9e8b34ec12fd19f6…` | main after #928, #954, #988 (`1429c922c794`) | `dd7d279140b6`, as stated | 0 |
| `step-1.patch` | `67594157fa9749d5…` | main after #928, #954 (`91a552ff0ea1`) | `c7e22a6e199e`, as stated | 0 |
| `step-2a.patch` | `c37f3d42e281743c…` | the tree above | `a41c7066f9b5`, as stated | 0 |

**The checksums on the lane's page are against the wrong files.** Its table and its message give
`9e8b34ec12fd19f6` for `step-1.patch`, `67594157fa9749d5` for `step-2a.patch` and `c37f3d42e281743c` for
`after-988-steps-1-and-2a.patch`. The three files are right and give the right trees; the three numbers are
each one row out. Whoever lands by checksum would stop on every one, so the page needs mending.

- Lint 0 on `dd7d279140b6` and on `a41c7066f9b5`.
- **The code is the code I judged.** Outside the ledger, each cut's lines are the same as the cut I read in
  the eighty-second round (and step 1's as in the sixty-ninth): 0 differing, three times.
- The one joined record, `functions/shared/classModel.mjs.json`: every row of both sides kept, none changed
  (2 and 2 give 3; 3 and 2 give 4).
- Platform tests that name the moved code: 216 of 216 on the #988 cut, 226 of 226 on the other.
- The rules line, unchanged, gives `4e508dea24bd` on `91a552ff0ea1` and `4a4721ea5a02` on `1429c922c794`, as
  the lane's page says.

**The rules line.** The lane reports the whole rules suite: 482 passed, 0 failed, exit 0. Its run, on main.
My condition is met: **the rules line is TAKE**, live before step 2b.

**Steps 1 and 2a:** TAKE when the lane's full suite is clean, with the page's checksums mended.

**Not checked:** the trees the lane names with Home patches underneath; the emulator suites; a full suite.

## Eighty-fifth round, 24 December: rows 663 and 664, second cut

Screens lane at `3383130c3`. Sha256 `2ce68d0ee10a200b8c38ba7fcef477f27fc20fb9083b560c514c220330b36341` on row
480's tree gives `7cc09a5a7b90776ac44fb506816a04e2a1e3178a`, as stated. Ledger 0, lint 0, workflow as before.

Against the first cut, read:

- **Change 1, made.** The rule, now `itemsForClass`, is given the class chosen: the class bar's, or the
  page's own list's. With none chosen every lesson stays, whatever ids the students hold. My cases again: a
  class chosen keeps its own lessons and any its students answered; none chosen, in three spellings, keeps
  all.
- To do that the workspace now hands the page the class's id where it handed its name, and the page looks the
  name up itself. That is one more program file than the first cut, `TeacherWorkspace.jsx`, one line. The
  page is drawn from one place only.
- **Change 2, made.** The walk downloads Full JSON and Export Items and reads them.

| Check | Result |
| --- | --- |
| The walk, CI fonts | 20 of 20, twice |
| Platform tests | pass |
| Full JSON keeping every lesson | red in the walk |
| The class bar ignored | red, 4 |
| The page's own list ignored | red |
| No class chosen still filtering | red in both |
| Answered lessons dropped | red in the platform test |
| First load against row 480, names normalised | 0 / 0 / **-9** (as built +6 / +36 / +52); budget within baseline |

A sixth fault of mine, the workspace not passing the class, did not apply and I did not redo it; "the class
bar ignored" covers the same path.

**TAKE when the lane's full suite on `7cc09a5a7b90` is clean, with the owner's yes.** The edited test is as
judged in the eighty-first round. To weigh, as the lane says: when the bar holds one class and the page's own
list another, the bar's wins and no student is shown; none was shown in that case before either.

**Not checked:** the page by my own hand; a class with many standards; a screen reader; a full suite; the
lane's new cuts of ten patches for main after #988, which I have not yet read.

## Eighty-sixth round, 24 December: the ten waiting patches, cut for main after #988

Screens lane, `slice-patches/after-988/` at `3383130c3`. Base: main after #928, #954, #988, then #955, #960
and #962, tree `7af5218d1f9b`, which I rebuilt in the seventy-eighth round. Each file applied on the one
above it.

| Patch | sha256 (first 12) | Tree after | Ledger on the one before | Lines differing from the cut judged |
| --- | --- | --- | --- | --- |
| ROW-405-timing-off-stays-open | `ecfbc0f61a60` | `1f8e263e5feb` | 0 | 0 |
| STANDARDS-TEXT-AFTER-FIRST-PAINT | `1108b6243836` | `7372f347afd1` | 0 | 0 |
| ROW-236-233-connection-words | `20fc8e8c5753` | `037583082d89` | 0 | 0 |
| ROW-480-college-and-career-search | `5ee07852ce7e` | `4774667f81e5` | 0 | 0 |
| QUESTION-BENCH-LESSONS | `1f6d5ddff440` | `07fbdee0195f` | 0 | 0 |
| EXAM-SKILL-CARDS-FIT | `3bcfaccea165` | `1abfcae3fa73` | 0 | 0 |
| YOUR-SCHOOL-FIRST-SLICE | `059d4f4f530d` | `1d5bb52c4b9e` | 0 | 0 |
| ROW-459-morning-after-a-lesson | `b576184a1281` | `e024b15d10d4` | 0 | 0 |
| TEST-IN-CLASS-TILES | `53d7c3392b85` | `9ed2c4383a0d` | 0 | 0 |
| ROWS-663-664-STANDARDS-PAGE | `5a23429f6688` | `2d69b869aa0d` | 0 | 0 |

**All ten trees are as the lane states.** The last column compares, outside the ledger's records, each
patch's added and removed lines with the cut I judged (rows 663 and 664 against the second cut of the
eighty-fifth round; the lane checked nine, I checked ten). Lint 0 at the top. 469 of 469 platform tests that
name these features, at the top.

**The ledger over the whole stack.** From the base it is 0 up to row 459 and 1 from Test tiles on: that patch
changes lines row 459 added, so one branch holding both does not pass. The cuts I judged behaved the same.
Each patch is clean on the one before, so **Test tiles is opened once row 459 is on main**, and rows 663 and
664 after that.

**Verdicts carry over unchanged** to these files; none is new. Full suites: the base `7af5218d1f9b` is clean
by the lane's run (23,050 pass, 0 fail, 2 skipped); the lane's run on row 480's tree `4774667f81e5` is under
way; the six above it have had none on these trees.

**Not checked:** builds and bytes on these trees (the lane's table gives them); any walk in a browser here; a
full suite.

## Two things closed, 24 December

- **The Live Challenge clocks join** (`492162a692b5…`, tree `7c5a80d62ff8`): the lane reports its full suite
  on that tree, 23,117 tests, 23,115 pass, 0 fail, 2 skipped. **TAKE recorded.** Nothing of that lane's waits
  on me.
- **The joining-date page's checksums:** the teacher view lane mended its table; I read it again on the
  branch and each of the three files now has its own checksum.

## Counts from the teacher view lane, 24 December

- **Home patches 7 and 8.** The lane's full suite on tree `626497b18d92` (main `df50a21a8c9c` with all eight;
  patch 8 with 7 inside it): 24,982 passed, 0 failed, 2 skipped; lint and five browser journeys exit 0. Its
  run, not mine. My condition for both is met: **TAKE**, with the owner's yes where I named one. Patch 7 has
  had no run on its own tree.
- **Joining date 2a**, tree `b56afc440c20`: the lane's related tests, 5,565 passed, 0 failed. The full suite
  on `a41c7066f9b5` is still running, so 2a stays TAKE when that is clean.
- **My Math Path (Q459) on the new base.** The lane's full run is on `9c35b680a30c`. I rebuilt it: the file
  `e397e37edc44e545…`, unchanged from the one I judged, on Home patch 4 on main after #954 (`b65b12182ff8`)
  gives `9c35b680a30c`. The other file, `552e5a8cbea8…`, does not apply there, as expected.

## #988 gained one line, 24 December: what it does to the trees on this page

The integrator reports one more commit on #988. Checked: its head is `9e2fbd236634`, tree `eaa5bac82b59`; against
the head I used, `36cde31e2180`, it adds one line (`classNameOf,`) to
`tests/browser/classRewardsQaClientStub.js` and nothing else. Main after #928, #954 and the new #988 is tree
**`e27e20318380`**, rebuilt here; it was `1429c922c794`.

- No patch I hold touches that file (searched every file from the screens, teacher view and Live Challenge
  lanes: 0).
- Two tried on the new main: the joining-date cut gives `dfd38c80f9e3` (was `dd7d279140b6`) and Home patch 4
  gives `36797d3c2ce8` (was `35a2b7f47c4c`); each differs from the tree I confirmed in that one file only.

**Every tree on this page stated on `1429c922c794`, or on `7af5218d1f9b` above it, shifts by that one line.**
The verdicts do not change. I did not judge the new commit; audit seven did.

## #954 is on main, 24 December

Main is `45f9341d7e24`, tree `91a552ff0ea1`: fetched and read here, and it is the tree I rebuilt beforehand
(seventy-eighth round). Every tree on this page stated "after #928 and #954" stands on today's main as
written. The integrator's order now also names #990's cut, LATE-ANSWER-MOVES and HOME-SAYS-LATE-ANSWERS-WAIT
ahead of #955; none of those three has been offered to me and I have not judged them.

## Joining date steps 1 and 2a: TAKE recorded, 24 December

The teacher view lane reports its full suite on `a41c7066f9b5` (steps 1 and 2a on main after #954, which is
today's main): 25,065 passed, 0 failed, 2 skipped; lint 0. **TAKE** for the two files that go on a main
without #988. For a main with #988, the one-file cut `9e8b34ec12fd19f6…` gives `dfd38c80f9e3` on
`e27e20318380`, the tree I got myself; the lane's full suite on that tree is still running, so on that base
it stays TAKE when the run is clean.

## My Math Path (Q459): TAKE recorded, 24 December

The teacher view lane reports its full run on `9c35b680a30c`: 25,077 passed, 0 failed, 2 skipped; lint and
five browser journeys exit 0. I rebuilt that tree earlier today. **TAKE** there. With #988 underneath, the
same file on Home patch 4 (`36797d3c2ce8`) gives `cb209f66fd18`, rebuilt here and as the lane says; no run
there.

## Eighty-seventh round, 24 December: joining date step 2b, the screen half

Teacher view lane at `b0f1a7152`. Sha256 `0f5b79bf343be6d7936ecee2d9958218a8393b436f82ab6e4c6a763f2e516a8a`.
I rebuilt the base from the files I hold: main after #988, the one-file joining cut, Home patches 1 to 8, tree
`f3853d73bb58`, as stated. With 2b: `853861c9aa8b`, as stated. Ledger 0, lint 0. Three files: the rule
(`unfinishedDueWork.js`), its test, its ledger record. The lane's full suite there is running.

### Read

A lesson already counted as due stays counted only when the student was there for it:

- no joining date on the row: every lesson counts, as before;
- due after the end of the joining day, at school: counts;
- otherwise it counts only if a class the student has left was given it too, and the due time falls after the
  end of the day they joined that class and on or before the end of the day they left it.

The date compared is the student's own, the later of their due date and their extension. The day is the
district's, America/Chicago. A past-class entry whose times cannot be read is dropped. The switch for a
student whose sign-in is off is not in this patch.

### Faults put back

`tests/platform/unfinishedDueWork.test.mjs`, clean 37 of 37:

| Fault | Tests red |
| --- | --- |
| The joining day counted | 4 |
| The exact moment used, not the day | 4 |
| UTC's day, not the school's | 3 |
| A past class counts whatever it was given | 4 |
| A past class counts from before the student was in it | 2 |
| A past class counts after the student left | 3 |
| An unreadable `from` read as "from the start" | 1 |
| An unreadable `to` kept | 1 |
| The extension left out of the date compared | 1 |
| The joining date ignored | 10 |
| Past classes ignored | 8 |

### My own cases, on the rule itself

- The joining time as a timestamp, as seconds and nanoseconds, as text and as a number: all read.
- **The weekend the clocks change** (1 November 2026, a 25-hour day at school): joined late on 31 October,
  a lesson due at noon on the 1st counts and one due at 23:59 on the 31st does not; joined just after
  midnight on the 1st, a lesson due at 23:00 that day does not count and one a minute into the 2nd does.
- The leaving day: a lesson of both classes due that evening counts.
- A past-classes field that is not a list, or holds nothing readable: no error; the lesson is left out.

### Other checks

- 212 of 212 platform tests that name the rule, the list, the Home model or the two fields.
- First load against the base, names normalised: **0 / 0 / 0** (as built 0 / +27 / +37, the hash names);
  budget within baseline.
- The teacher's rows come from the database listener, so the times arrive as timestamps.

### For the owner to see, none a fault

1. **A joining time that is there but cannot be read counts every lesson, as if there were no date.** The lane
   chose this and tests it. The one shape I found that does it is the form a server function sends
   (`_seconds`); the rows do not come that way today.
2. **A lesson given to one student alone, due on or before the day they joined, is left out** when they have
   no earlier class. A catch-up lesson set for a new student and due on their first day would not be named.
3. A student moved before step 1 was released has no date, so nothing changes for them.

### Verdict

**TAKE when the lane's full suite on `853861c9aa8b` is clean.** It must not be on before the rules line is
live, and it reads what steps 1 and 2a save.

**Not checked:** the Home page or the To review list in a browser with a moved student; a real database;
a district in another time zone; a full suite.

## #988 is on main, 24 December

Main is `8397800f1`, tree `e27e20318380`: fetched and read here, and it is the tree I rebuilt beforehand.
Every tree on this page stated on `e27e20318380` stands on today's main. The integrator reports the owner's
"Accept Q467 to Q485" and names Q475 and Q480 as the two that concern me; I could not find the page that
holds their words from here and have asked which patches they cover. Until I have read them, each row above
that says "with the owner's yes" still says so.

## The owner's Q475 and Q480, read on the spine, 24 December

Read on `claude/district-platform-phase2` at `04b9482b4`, `docs/commercial/owner-decisions.md`: the owner's
words were "Accept Q467 to Q485", a yes by number to each recommendation as the lead put it. None is a yes to
a release, a rules deploy or a switch.

- **Q480:** merge the Live Challenge winners' names fix (row 600), once green, after the three Live Challenge
  files. Row 600's second cut (`d778ae8626f7…`) is TAKE on this page, so it now has both: my TAKE and the
  owner's yes to merge.
- **Q475:** "Not finishing enough work" leaves out lessons due while a student's sign-in was off. That is the
  part step 2b left out for his answer. It is not built yet, so nothing on this page changes; I audit it when
  the lane offers it.

No other row on this page gains a yes from these two. Rows that say "with the owner's yes" for bytes or for a
merge still need theirs.

## Eighty-eighth round, 24 December: the teacher view lane's cuts for the base after polish set A, and sign-in off

Teacher view lane at `d0b11faa3`.

### The base, rebuilt

| Step | Tree | Stated by |
| --- | --- | --- |
| Main `8397800f1` | `e27e20318380` | the integrator |
| Merge of #990's head `462e535f0` | `adf6ade0f360` | the integrator |
| Merge of #991's head `8efe38d80` | `970b418ca9c1` | the integrator |
| Join of #955 (`JOIN-PR955.diff`, `e1291ac919ab`) | `e430e057adf8` | the screens lane |
| Join of #960 (`JOIN-PR960-after-988.diff`, `0a1983eb3919`) | `7227db2fee12` | the screens lane |
| Join of #962 (`JOIN-PR962.diff`, `4e642e349a66`) | `fe80a054c4ce` | the screens and polish lanes |
| Polish set A (`A-FILES-1-TO-4.patch`, `52e2d22c9925…`) | `c8c7f3daa0b0` | the polish and teacher view lanes |

Every step gave the tree stated. The three join files are byte for byte the ones I confirmed in the
seventy-eighth round. I did not judge #990, #991 or set A; other auditors did.

### 1. Home patches 1 to 8

All eight trees as the lane's table; ledger 0 on the one before, each; lint 0 after 8. Patches 2 to 8 carry,
outside the ledger, the lines I judged: 0 differing, seven times.

**Patch 1 is a real join.** Set A and patch 1 both rewrote the sentence in Home's alerts box. The file keeps
set A's heading and sentence ("Needs your attention"; "No alerts right now. Students who are falling behind
are not checked on Home: open Students to see them.") and puts patch 1's line about the week's learning path
after it. Fifteen lines differ from the cut I judged, all of them that sentence, its heading, and the tests
that hold the words. The rest of patch 1 is as judged. 342 of 342 platform tests that name the box or Home.
**The words are the owner's question**; the lane has put it through the lead.

### 2. My Math Path (Q459)

Tree `8b5bd235a17c`, as stated; ledger 0, lint 0; the lane's two test files 12 of 12. Set A gave the
student's week a "practice is being prepared" state; the join shows that sentence to a teacher under "What
the student reads" and offers no Start.

- **The student's screens are unchanged:** my own render of 28 student screens, and a 29th with two sessions
  being prepared, is identical on the base and on the cut.
- **But no test holds the new lines.** Three faults, 247 platform tests that name the panel or the state,
  all green: the teacher not shown the sentence when there is no reason sentence; the student offered Start
  while practice is being prepared; the sentence replaced by the reason.

**TAKE WITH ONE CHANGE:** tests that turn red for those three.

### 3. Joining date steps 1 and 2a

`steps-1-and-2a.patch`, `2cbfc54dbff14091…`: `094f3b060d20` on the base and `17f2739f617c` on Home 8, as
stated; ledger 0; the lines I judged, 0 differing. Step 2b on top: `7fe2294e8746`. The past-classes rules
line on the base: `800d0ceabd19`. Verdicts carry over.

### 4. Sign-in off (Q475): three patches

All trees as the lane's page states. The lane says this is not ready to merge until its own emulator and
full runs finish; I read it at its request.

**Server.** Turning sign-in back on adds `{ from, to }` to `signInOff` on the student's row, the newest 20,
and only when the row was off and held the time it went off. Read and written in one transaction with one
clock time. Turning it off when it is off keeps the first time. A row deleted meanwhile is not made again;
the caller is told the student is not there. Account sign-ins are changed before that transaction, as
before. An account merge now records the retired account's list, and the last step of the way back restores
it, since reactivation there would otherwise keep a time away that was only the merge's.

**Screen.** A lesson due from the start of the school day sign-in went off to the end of the day it came
back is left out. Unreadable entries are dropped, so those lessons count.

**Rules.** `signInOff` held unchanged on browser updates and kept out of browser creates, in both files.

| Fault put back | Tests |
| --- | --- |
| Off twice saves a new first day | red |
| Nothing kept when turned back on | red, 6 |
| The row read outside the transaction | red |
| A deleted row is made again | red |
| Kept when it was never off | red |
| A day guessed when none was saved | red |
| The list grows without end | red |
| The merge does not record the list | red |
| The screen ignores the times away | red, 2 |
| The day it went off is counted | red |
| The day it came back is counted | red |
| An unreadable time away is used | red |
| Rules: the update line made always true | red |
| Rules: the create line without the field | red |

- Platform, at the top (`672e143011d4`): 88 of 88 in the five files nearest.
- **Emulator, my run, on the fixed version:** account merge and deactivation 16 of 16; student deletion 78 of
  78; the rules test 5 of 5.
- The edits to existing tests add checks; none is loosened.
- First load, the screen patch on the server patch, names normalised: 0 / 0 / 0; budget within baseline.

**For the owner to see:** times away that ended before the server part is live were never saved, so those
lessons still count; a merge made before then has no list in its record.

**TAKE for all three when the lane's full suite and rules suite are clean.** Server and rules first; the
screen after both are live.

**Not checked in this round:** anything in a browser; two presses at once beyond the lane's emulator test; a
full suite; builds of the Home and My Math Path cuts on this base.

## Sign-in off: the lane's counts, 24 December

The teacher view lane reports, on the fixed version (its tree `1fe8b284b2d2`, everything of its own on the
landing base): account merge 16 passed and student deletion 78 on the emulator, 0 failed, the same counts as
my own run; the whole rules suite 483 passed, 0 failed; first load 0 bytes on all three pages. **The rules
part (`db00024e29e2c387…`) is therefore TAKE.** The server and screen parts still wait on the full suite,
which is queued. I have not rebuilt `1fe8b284b2d2`.

## My Math Path after set A, second cut, 24 December

Teacher view lane at `716e78a48`, sha256 `d7fc7f7e65fc…`. Trees `98887c113a00` on Home 4 and `4870a51ffca3` on
Home 8, as stated; ledger 0, lint 0. Against the first cut: one test file, 17 lines added, nothing else. The
three faults of the eighty-eighth round, put back again: (a), (b) and (c) each turn one test red; clean, 7 of
7. **TAKE when the lane's full suite is clean** (its combined run is to be on `ddd3909d7de5`, which I have not
rebuilt).

## Joining date step 2b: TAKE recorded, 24 December

The teacher view lane reports its full suite on `853861c9aa8b` (step 2b on main after #988 with steps 1 and
2a and Home 1 to 8): 25,163 passed, 0 failed, 2 skipped. Its run, not mine. **Step 2b
(`0f5b79bf343be6d7…`) is TAKE**, on after the rules line is live. That run was on the earlier base; on the
landing base after set A the same file gives `7fe2294e8746`, which the lane's combined run still to come
covers.

## Eighty-ninth round, 24 December: the order changed again; the base after set A is `3641bbfb520f`

The integrator put #992 (tests only) and LATE-ANSWERS-ON-RESULTS in after #991. Rebuilt here, each step as
the blank-submit lane's page states:

| After | Tree |
| --- | --- |
| #990 and #991 | `970b418ca9c1` |
| #992 (merge of its head `24a46d18e`; one test file, 24 lines added) | `e4e4a26f5046` |
| LATE-ANSWERS-ON-RESULTS (`11ef2f871f7b…`) | `edc9d1cfa7a8` |
| Join of #955 | `fce978c9d2b4` |
| Join of #960 | `ed5eb5c84ab8` |
| Join of #962 | `b2cea8fbc7a7` |
| Polish set A (`52e2d22c9925…`) | `3641bbfb520f` |

The three join files and set A's file are the ones used before, unchanged. I did not judge #992 or
LATE-ANSWERS-ON-RESULTS.

### The teacher view lane's cuts for `c8c7f3daa0b0`, tried unchanged on `3641bbfb520f`

| Cut | Applies | New tree | Ledger |
| --- | --- | --- | --- |
| Home 01 (`0af60c18b209d77d`) | yes | `3625eaa9c2a6` | 0 |
| Home 02 | yes | `ead5023b98e3` | 0 |
| Home 03 | yes | `89ed17d23fb7` | 0 |
| Home 04 | yes | `cb07fadf47d9` | 0; 1 to 4 from the base 0 |
| Home 05 | yes | `4e496c4d78f9` | 0 |
| **Home 06 (`d7328ae58d163f2a`)** | **no** | | |
| My Math Path second cut (`d7fc7f7e65fc0c48`) on Home 04 | yes | `9c16746563f5` | 0 |
| Joining steps 1 and 2a (`2cbfc54dbff14091`) on the base | yes | `911f15c967f8` | 0 |
| Sign-in off, server (`6a27bb1791a76cbe`) on that | yes | `595a001f3147` | |
| Past-classes rules line (`69f179ab919c2726`) on the base | yes | `a2f022f3f6c5` | |
| Sign-in off, rules (`db00024e29e2c387`) on that | yes | `b13fa4bdd941` | |

**Home patch 06 needs a hand join: one ledger record, `docs/plans/switch-ledger/src/App.jsx.json`.**
LATE-ANSWERS-ON-RESULTS wrote to the same record. With the ledger's records left out, the rest of 06 applies.
Until it is cut again there is no tree for Home 07 and 08, for step 2b, for the sign-in off screen part, or
for anything stacked on them. Where a cut applies unchanged my verdict stands.

### A standing step from now, the integrator's

For every patch read from here on I count the test names it removes (after #988 dropped two tests by
accident), and write the count beside the verdict.

## Ninetieth round, 24 December: Home patch 06 cut again; the whole stack on `3641bbfb520f`

Teacher view lane at `cd1886f96`. New file for Home 06, sha256 `81cfef75a4809d8a…`: on Home 05
(`4e496c4d78f9`) it gives `b247130773e6`, as stated; ledger 0. Outside the ledger its lines are the lines I
judged, 0 differing. The joined record `src/App.jsx.json`: 26 rows and 26 give 27, none lost, none changed.

Everything stacked on it, each as the lane's pages state:

| Step | Tree | Ledger on the one before |
| --- | --- | --- |
| Home 07 | `b8e45cd27b1e` | 0 |
| Home 08 | `866efcc42d87` | 0 |
| Joining steps 1 and 2a on Home 08 | `020d346c92a2` | 0 |
| Step 2b | `8e4a7a4fb309` | 0 |
| Sign-in off, server | `a60cabb5d558` | 0 |
| Sign-in off, screen | `bd6f8a3d9c2b` | 0 |

Lint 0 at the top. The ledger over the four joining patches as one branch is 1, since the sign-in off screen
part changes lines step 2b added; each is opened once the one before is on main. My Math Path's second cut
also applies on Home 08 (`aa41c84e3e9a`) and on the top of everything (`ffebee553cc8`); the lane's page does
not state those two and I give them only as what I got.

**Test names removed, my own count over the fifteen patch files:** 0 removed in each. Names added: 100 in
all.

**Verdicts stand as written** in rounds 87 and 88 and the entries after them. What still waits: the lane's
full suite on this base, and the owner's answer on Home 01's words.

**Not checked:** builds or bytes on this base; a browser; a full suite.

## Ninety-first round, 24 December: the screens lane's ten patches on `3641bbfb520f`, three of them real joins

Screens lane at `1a7954fcc`, `slice-patches/after-set-a/`. On the base I rebuilt in the eighty-ninth round.

| Patch | sha256 (first 12) | Tree | Ledger | Lines differing from the cut judged |
| --- | --- | --- | --- | --- |
| ROW-405-timing-off-stays-open | `ecfbc0f61a60` | `7f2528f7d9ec` | 0 | 0 |
| STANDARDS-TEXT-AFTER-FIRST-PAINT | `fa9ccfaeba19` | `fb29102122a1` | 0 | 0 |
| ROW-236-233-connection-words | `a1d08d808afc` | `a5e66c103d24` | 0 | 0 |
| ROW-480-college-and-career-search | `95a267c2e2bf` | `95f584aa2160` | 0 | 0 |
| QUESTION-BENCH-LESSONS | `481b33731944` | `6fef06c1eb25` | 0 | 0 |
| EXAM-SKILL-CARDS-FIT | `3bcfaccea165` | `86c0fc7abcb6` | 0 | 0 |
| YOUR-SCHOOL-FIRST-SLICE | `9d0e68d012f7` | `69115526205c` | 0 | 12, tests only |
| ROW-459-morning-after-a-lesson | `cdea2a9edf04` | `88aea8b8f071` | 0 | 37 |
| TEST-IN-CLASS-TILES | `a2a111385e4a` | `812617803a5a` | 0 | 8 |
| ROWS-663-664-STANDARDS-PAGE | `180545f00aa0` | `43569fa8e9c2` | 0 | 0 |

All ten trees as the lane states. Lint 0 at the top. Test names removed, my count: none not put back.

### Join 1, row 459: is the order right in both Homes?

Yes. Set A's rule (`withLeftLessons`) leaves alone any student whose live record names a lesson. A laptop
closed on yesterday's lesson leaves such a record. So yesterday's record has to be dropped first
(`liveToday`), or a student who worked today and left would be passed over and read "Not started", in red.
Both Homes now do it in that order: `NewTeacherHome.jsx` and `TeacherHome.jsx`. The room's grouping keeps a
left-lesson row out of "working" and "not started", as set A had it.

**But the order is held by no test.** The lane's platform test puts the two steps together by hand; it does
not go through either Home.

| Fault | 142 platform tests | Three walks (44, 12, 72) |
| --- | --- | --- |
| New Home: left lessons read before yesterday's record is dropped | green | **green** |
| New Home: left lessons not read | green | red, 2 |
| New Home: yesterday's record not dropped | green | red, 8 and 10 |
| Classic Home: yesterday's record not dropped | green | red, 16 and 10 |
| A left-lesson row grouped as working | red | |

**TAKE WITH ONE CHANGE:** a check, through Home, of a student with yesterday's record on file who worked
today and left, red when the order is reversed. I did not try the reversed order in the classic Home.

### Join 2, Test tiles: the one new rule

In a Test, a student with set A's "left the lesson" row reads "Not in a lesson · 3 answered", plain, like the
rest. The reason given is sound: in a Test they are probably in the Test, which sends no live record, so
amber would single them out for nothing. Removing the rule is red.

The lane asks whether it is right that this holds in a Test and not when the class simply has nothing open.
It can be argued either way, and it is the owner's to say: with nothing open the student cannot be in
anything, so amber tells the teacher little; but that is set A's approved colour for one who left. What I
can say is that **the edge is not held**: making the rule apply whenever nothing is open is green in the 142
platform tests and in all three walks.

**TAKE WITH ONE CHANGE:** a test that fixes the colour of that row when the class has nothing open,
whichever way the owner answers.

### Join 3, "Your school": test files only

Set A's stand-in now hands the root administrator the teacher records on file. The lane kept that, dropped
its own stand-in lines, and its walk now puts three accounts on file, one revoked, and expects exactly 2,
where it expected any number from 1 to 9. Stricter. The walk on its own server: 104 of 104, twice. A revoked
account counted: red, 4. **TAKE, as before.**

### The other seven

Outside the ledger, each carries the lines of the cut I judged. Verdicts carry over, the standards page's
second cut included.

**Not checked:** builds and bytes on these trees (the lane's table gives them); the walks of the other seven;
the pages by my own hand; a full suite.

## Ninety-second round, 24 December: LC-ROW-638, one count of the room

Live Challenge lane at `ec3472c6b`. Sha256 `f023c9be478a189d5c7be073a17cd67d1a644996654f42b8d8e33321d95bff7e`
on `c8c7f3daa0b0` gives `26c87b8902e7003cb5c4b249f3448fe5cd5b31ff`, as stated. Ledger 0, lint 0. One commit,
no switch. The lane's full suite: 23,250 pass, 0 fail, 2 skipped (its run).

### Read

One rule, `liveRowGroup` in `livePresence.js`, now says where a live row is counted: needs the teacher
(asked for help, stuck, or an alert, except "not started" in the first five minutes after the bell), not
started, left the lesson, or working. The new Home's rule is moved there unchanged; the classic Live Class
now counts by it and is given the bell of the class shown. Its header says the working count, where it said
how many were online.

### The fault and the fix, in a browser

The lane's "counts" journey on my own harness, CI fonts, 1366 and 390, light and dark:

| Tree | Result |
| --- | --- |
| The patch | 4 of 4, twice |
| The patch's tests with the base's program files | 0 of 4: "the classic view says working 4, needs you 22; the new view working 3, needs you 23" |

### Faults put back

459 platform tests in 35 files that name these functions, clean 459 of 459:

| Fault | Result |
| --- | --- |
| A stuck student counts as working again | red, 2 |
| No grace after the bell | red, 2 |
| Grace before the bell too | red, 3 |
| Grace when there is no bell time | red, 3 |
| One who left the lesson counts as working | red |
| The classic header says "online" again | red |
| The classic view is not given the bell | red |
| Home's count taken from another rule | red |
| **With "all periods together" chosen, the classic view takes one period's bell** | **green, and green in the journey** |

### Where the lane asked me to press

- An open lesson with no recent activity: still counted as working ("Viewing"), as today. Tried on a small
  made-up room.
- A class with no bell time: no grace; the counts are the same at every minute. Held by a test.
- "All periods together": the code gives no bell, which is right, **but no test holds it** (last row above).
- The grace runs from the bell to just under five minutes after it; at exactly five minutes and before the
  bell there is none.

### Three things before it can land

1. **It meets ROW-459 in the same lines.** Both change `LiveClassMonitor.jsx` and the grouping line of
   `homeModel.js`. On the screens lane's row 459 this patch does not apply; on the tree just before row 459
   it does. Whichever lands second needs a join by hand, and it is more than lines. Row 459 and Test tiles
   calm a row by clearing its flags, and by this patch's rule a row with no flags is "working". Their
   `calmWhenNothingOpen` also sets "need a look" by its own rule and does not set the new working count. Left
   as they are, the two would bring back two counts for one room. The lanes need to agree the join and the
   order with the integrator.
2. **The first load grows.** Against the base, names normalised: sign-in 0, **student Home +194 bytes,
   teacher Home +248 bytes** (as built -7, +206, +276). Budget within baseline. `livePresence.js` is on every
   student's page, so the rule placed there is paid for by students. The lane's message does not give the
   count. It needs the owner's yes by number, or the rule placed where students do not load it.
3. **One test:** "all periods together" takes no bell.

Its base, `c8c7f3daa0b0`, is also no longer the landing base; it needs a cut for the one that is.

**NOT YET.** The fix is right and the visible change is as the lane lists it, for the owner's yes: in the
classic Live Class a stuck student counts under "need a look"; "working" leaves out everyone in "need a
look"; and for five minutes after the bell "not started" is out of "need a look" and out of the Attention
tab's number, while the tiles still show those students.

**Polish note, one line:** in those five minutes the classic header's two numbers no longer add up to the
students present (those not started are in neither), and nothing on the line says why.

**Not checked:** the classic page by my own hand; the projector view; other journeys; a full suite of mine.

## Teacher Home patches 1 to 8: TAKE recorded, 24 December

The teacher view lane reports its full suite on `115d11c809a5`: 25,351 passed, 0 failed, 2 skipped; lint 0;
its browser journeys were still running. The owner's answer on patch 01's words is Q491, read on the spine at
its head today: the alerts box keeps set A's words and patch 1's line about Weekly Path follows them, which
is the file I read (`0af60c18b209d77d…`). **Both conditions are met: TAKE for all eight.** Each still needs
the owner's yes where I named bytes.

## The landing base keeps moving, 24 December

Since the ninetieth round the integrator has stated two more bases after set A: `e583a335b045`, then, with
#993 in, `62ee00308b54`. Main is now `094994274`, tree `7bbe1e702889` (read here). By the integrator's word
they differ from `3641bbfb520f` only in one inventory row and test files that none of the cuts I hold
touches, and the integrator checks that at apply time. I have not rebuilt either, and the trees on this page
for `3641bbfb520f` are not the trees that will land.

## Row 459 and Test tiles, second cuts on the base after set A, 24 December

Screens lane at `1503e203a`. Row 459 `df5d26a7192f`, Test tiles `4c10f187a03b`, the standards page unchanged
(`180545f00aa0`). On the `3641bbfb520f` I rebuilt: `895ae0ef174a`, `7efdb5bcad52`, `254b8acfee7e`, as stated;
ledger 0 each; lint 0. Against the first cuts no file under `src` or `functions` differs: 20 lines added to
the row 459 walk and 1 to `nothingOpen.test.mjs`.

- **The order in Home:** the walk, on my harness, 52 of 52 twice. With the order reversed in
  `NewTeacherHome.jsx`: red, 4. The lane reports the same for `TeacherHome.jsx`; I did not run that one.
- **The edge of the Test rule:** with the rule made to apply whenever nothing is open, the platform test is
  red. It was green before.

**Both are TAKE when the lane's full suite is clean, with the owner's yes** where named before; the new rule
in a Test has gone to the owner through the integrator. The lane also states trees on the integrator's base
`62ee00308b54` (`ec8351a7c056`, `66627a2bbb71`, `1ce4eaa2e80f`); I have not rebuilt that base. Both still
meet LC-ROW-638 (ninety-second round).

## The firm base, `62ee00308b54`: every cut I hold applies on it, 24 December

The integrator gave the firm base a commit: `0ebb7031917e` on `claude/lane-blank-submit`, tree `62ee00308b54`
(fetched and read here). Against the `3641bbfb520f` I rebuilt it differs in five files: one plan page and
four test files, none touched by a cut I hold. Each cut below applied unchanged, in order.

| Screens lane | Tree on the firm base |
| --- | --- |
| ROW-405 | `af4f286cd6a0` |
| Standards' wording | `2f9ac16dd98d` |
| Rows 236 and 233 | `7f898056943b` |
| Row 480 | `e70b173923e8` |
| Question bench | `73bb39d4e64d` |
| Skill cards | `aca1ed427e10` |
| "Your school" | `77c2fbfcbec9` |
| Row 459, second cut | `ec8351a7c056`, as the lane states |
| Test tiles, second cut | `66627a2bbb71`, as the lane states |
| Rows 663 and 664 | `1ce4eaa2e80f`, as the lane states |

| Teacher view lane | Tree on the firm base |
| --- | --- |
| Home 04 | `7fc5a81cecd5` |
| Home 08 | `821f6d83c9d9` |
| Joining steps 1 and 2a on Home 08 | `990ad2ec8d80` |
| Step 2b | `453605b7561b` |
| Sign-in off, server | `5a9e6b85a2a6` |
| Sign-in off, screen | `a26ba803395c` |
| My Math Path, second cut, on Home 04 | `2228b52f81e3` |
| Past-classes rules line on the base | `5322dc950d32` |
| Sign-in off rules on that | `0b8408ad3978` |

Only the three marked are trees a lane has stated to me for this base; the rest are what I got, for the
integrator to compare at apply time. Ledger and lint were not run again here: no program file differs
between the two bases. Verdicts are unchanged.

## Ninety-third round, 24 December: polish row 665, the student's card in the Student Matrix

Public pages lane at `5604fbb0b`. Sha256 `631a6df4ea18243e62c793cb4e7974bbee9fc684b317a9dc66623390ae858aa3`
on the firm base (`0ebb7031917e`, tree `62ee00308b54`) gives `2cb88c15cbcf9d8d4502e2a555513b8839fa4a4c`, as
stated. Lint 0. No switch: a layout fault on a screen in use today.

### Read

One program line: the card's `<aside>` in `TexasStandardsDashboard.jsx` gains `position: sticky`, `top: 12px`,
`maxHeight: calc(100vh - 24px)`, `overflowY: auto` and a `data-selected-student-card` mark. Nothing scrolls
the page. The rest is one platform test and a browser check with its own page.

### The ledger: one change needed

`node scripts/switch-ledger.mjs --base <the firm base> --head HEAD` exits 1 with one line:
`NO BOX: src/TexasStandardsDashboard.jsx +458,4`. That hunk is this patch's. The lane's note says the ledger
fails on the base alone and that its patch adds nothing; against `origin/main` the base alone shows one hunk
with no record and the patch shows two. **The patch needs its record** in
`docs/plans/switch-ledger/src/TexasStandardsDashboard.jsx.json`, with the reason there is no switch.

### In a browser

- The lane's check on my server: 33 of 33, twice. With the base's program files: 29 pass, 4 fail (the card's
  heading about 2,200 pixels above the screen after a low name is pressed, by mouse and by keyboard).
- **The real teacher page**, which the lane's check does not open: TEKS & Mastery in the teacher harness,
  classic view and new view, 1366 by 768, the last of 28 or 29 names pressed with Enter. The page did not
  move; the card's top was at 12 pixels, its heading in view and not covered; the pressed row in view. No
  ancestor of the card scrolls, so the card holds to the screen.
- At 390 wide the card is under the table as before, as the lane says. Not fixed there.

### Faults put back

| Fault | Platform test | Browser check |
| --- | --- | --- |
| Not sticky | red | red |
| No maximum height | red | green |
| Does not scroll inside itself | red | green |
| Maximum height the whole screen | red | green |
| Top at 200 pixels | red | green |

The platform test reads the source text for the four style values. Only "sticky" is held by behaviour: the
check's page has no card taller than the screen.

### Bytes and counts

First load against the base, names normalised: sign-in 0, student Home 0, teacher Home 0 (the dashboard loads
on demand). Budget within baseline. Platform tests: the patch's 5 of 5, and 125 of 125 in the 14 files that
read the dashboard. Test names removed: 0; added 5.

**TAKE WITH ONE CHANGE** (the ledger record). For the integrator: the browser check is not named in any
workflow or in `package.json`, so nothing runs it but a person.

**Polish notes, one line each:** on a phone the card is still under the table, screens below a name pressed
high in a long class; a card taller than the screen has no browser check.

**Not checked:** a card taller than the screen, in a browser; dark colours; the demo school; a full suite,
which neither the lane nor I ran, by the integrator's rule.

## Row 665, second cut, 24 December

Public pages lane at `e0258080b`. Sha256 `7955b54bf067…` on the firm base gives `4254663e0dd8`, as stated.
Ledger 0, lint 0. Against the first cut two files differ, both under `docs/plans/switch-ledger`: one record
(box a, for the owner's yes) and its note. The patch's test with the ledger's tests: 71 of 71. Everything in
the ninety-third round stands for the program and the tests, which did not change. **TAKE, with the owner's
yes.** The browser check, the build and the bytes were not run again.

## Ninety-fourth round, 24 December: the Gradebook says what it found (polish rows 644 and 645)

Grab the Graph lane at `f931bc842`. Sha256 `58ed9ad0b2b59a2694067cf14ec5cb319a595129cc34e2cd56c19eef5357fc61`
on the firm base gives `f149c7eaa51a5814ec0630103f51db33fc2af08d`, as stated. Ledger 0, lint 0. No switch.

### Read

- **"Check delivered rigor"** used to leave the same sentence after a press that found nothing. Now it says
  "Checked. Fewer than two students have a recent delivery record for this lesson…", or "The delivery history
  could not be read for N students. Try again.", and the button reads "Check again". The line is a status
  line, so a screen reader hears it.
- **A history that could not be read** is kept with no value, where it was stored as an empty list.
- **An empty group** (a filter with nobody in it) says "No students in this group." with a "Show everyone"
  button, and the worked-examples block is not drawn for nobody.

### The three things the lane asked about

1. **The pinned condition** in `workedExampleTeacherView.test.mjs`: one assertion changed, to the new
   condition in full. With the new condition taken out again: red, 2.
2. **Readers of a value that may now be missing.** I found five places, not three, and all are safe:
   `rigorComparability` and `rigorReach` both pass it through a function that turns anything but a list into
   an empty one; the student's own results use `|| []`; the new words read it on purpose; and the Class
   overview counts the keys, which are still there. Nothing stores it.
3. **"Could not be read" on a screen.** Seen, in the teacher harness at 1366 by 768 and at 390, by keyboard,
   with one history and then all eight made to fail in my own copy of the harness: "The delivery history
   could not be read for 1 student. Try again." and "…for 8 students. Try again.", button "Check again".

### Also in a browser

A clean press: "Checked. Fewer than two students…", the keyboard stays on the button. An empty group
("Complete", 0): the message shows and no worked-examples block. Seven Tabs from the filter reach "Show
everyone"; Enter shows all 8 rows, the message goes, and the keyboard is on the scores table. Nothing wider
than the screen at 390.

### Faults put back

177 platform tests in 14 files, clean 177 of 177.

| Fault | Result |
| --- | --- |
| A failed read stored as an empty list again | red |
| A failed read counted as checked | red |
| An empty history called unreadable | red, 2 |
| The words shown before any press | red |
| The words shown over a real answer | red |
| "1 students" | red |
| The button never says "Check again" | red |
| The status role gone | red |
| The empty-group message for the whole class too | red |
| The empty-group message with students in the group | red |
| "Show everyone" does not change the filter | red |
| "Show everyone" drops the keyboard | red |
| Worked examples drawn for nobody | red, 2 |
| **Another class's read counts as this class's check** | **green** |

The green one is guarded twice in the code (the read is cleared when the class changes, and the words count
only this class's students), and I did not find a way to reach it on a screen. A note for the lane, not a
condition.

### Bytes and counts

First load against the base, names normalised: sign-in 0, student Home 0, teacher Home -22. Budget within
baseline. Test names removed: 0; added 9.

**TAKE, with the owner's yes** for the new words.

**Polish notes, one line each:**
- When some histories cannot be read but two others can be compared, the line gives the answer and says nothing of the students left out.
- An empty group now shows two links close together, "show everyone" under the tiles and "Show everyone" in the table.

**Not checked:** the new teacher view's Gradebook; dark colours; the demo school; a full suite, which neither
the lane nor I ran, by the integrator's rule.

## Row 665, third cut: the browser check is run by a workflow, 24 December

Public pages lane at `76d80ce94`. Sha256 `4365dd68cbe9…` on the firm base gives `47a266ad53c2`, as stated.
Ledger 0, lint 0. Over the second cut three files change, 11 lines added, none removed: a step in job
`app-urls` of `student-teacher-journeys.yml`, a line in `scripts/lib/ciAreas.mjs`, a row in
`pass3BrowserDriversInCi.test.mjs`. Program, tests and ledger record are the second cut's.

- **The workflow parses;** jobs 25 to 25, none lost, none with fewer steps; steps 235 to 236.
- **The step as it will run:** the check against the teacher harness's own server (my port), 33 of 33 twice;
  with the base's program files, 29 pass and 4 fail.
- **The row holds the step:** with the step's command changed to something else, 2 tests red.
- The tests that read the workflow or the areas, with the patch's own, 13 files: 225 pass, 1 fail. The one
  failure is on the base too (219 pass, 1 fail there) and is my worktree, which has no pull request history
  for that test to sample; it is not this patch.

**TAKE, with the owner's yes.** The workflow itself has not run anywhere; the first CI run is its proof.

## Ninety-fifth round, 24 December: row 609, the words on the mastery record, and its join

New courses lane at `6bac536fe` (the lane's message says `5f644b07e`; the files are the ones it names by
checksum). Row 609 alone on the firm base: `48829a785f87…` gives `f6fcf17788bc`, as stated. Ledger 0, lint 0.

### Read

In the Student Matrix the second line of a box read "Record 100% · Secure". It now reads "With My Path and
tests: 100% · Secure", from one new constant. Two program lines. One assertion added to a platform test and
two checks added to the screen's browser check; nothing removed.

### The join, for one pull request with rows 663/664 and 665

On the screens stack on the firm base (`1ce4eaa2e80f`, rebuilt here):

| Step | Tree | Against the patch it stands for |
| --- | --- | --- |
| `1-ROW-665-ON-663-664` | `4e39030d9e50`, as stated | one line differs from row 665's third cut: the card keeps 280 px from rows 663/664 and the sticky place from row 665 |
| `2-ROW-609-LAST` | `ef548fbb2b73`, as stated | no line differs from row 609 alone |

Ledger: join 1 exits 1 (`NO BOX: src/TexasStandardsDashboard.jsx +473,4`, the joined card line), and so does
the whole of the three. The lane names this as owed. Lint 0 on the last tree.

### Tests and faults, on the last tree

125 of 125 in the 14 files that read the dashboard or the record. The record browser check and the card
browser check both pass on my server.

| Fault | Result |
| --- | --- |
| The box says "Record" again | red; and red in the browser check, laptop and phone |
| Other words in the constant | red |
| The card back to 370 px | red |
| The card not sticky | red |

### What a teacher sees

Measured on the check's page, before and after row 609:

| Width | Record line | Tallest row | Table |
| --- | --- | --- | --- |
| 1366 | 56 px, now up to 82 | 133 px, now 159 | 758 px, unchanged; no sideways scroll |
| 390 | 74 px, now up to 120 | 168 px, now 215 | 577 px, unchanged; scrolls inside its own box, as before |

The words stay inside their box and the page is no wider than the screen. First load against the base:
0, 0, 0 bytes. Test names removed: 0.

**Row 609: TAKE. The join: TAKE WITH ONE CHANGE** (the ledger record for the card line).

**The owner's yes:** the spine records "Yes to 495 to 510". I did not find Q502's own wording there, so I
could not compare the words with what was asked; the lane states them as Q502's.

**Polish note, one line:** the longer words wrap to three or four lines in a narrow column, so matrix rows are about a fifth taller on a laptop and more on a phone.

**Not checked:** the screens lane's standards-page walk on the last tree (the lane reports it passes); the
export's headings, which this patch does not touch; a full suite, by the integrator's rule.

## Row 609's join, second cut, 24 December

New courses lane at `b91e71839`. `f6eea9dec9a2…` gives `5e93b1093c3f`; `08933cd4b9d2…` gives `8ace17da3158`,
both as stated. Against the first cut one file differs,
`docs/plans/switch-ledger/src/TexasStandardsDashboard.jsx.json`: one record for the joined card line takes
the place of row 665's record and one of rows 663/664's. No program or test line differs, so the ninety-fifth
round stands.

The ledger, on the last tree:

| Measured from | Result |
| --- | --- |
| The parent of rows 663/664 (the three as one pull request) | 0: every hunk has a record |
| The tree after rows 663/664 (join 1 as a pull request of its own) | 1: the record now describes the three together |
| The firm base (the whole screens stack and these) | 1: five hunks with no record, none in these three patches |

So the three must land **as one pull request**, as the lane plans. **TAKE** on that footing.

The five hunks in the last row are the screens lane's (`LiveClassMonitor.jsx` +794, `NewTeacherHome.jsx` +32,
+90 and +93, `liveAttendance.js` +140). Each of that lane's patches is 0 against its own parent, as I
recorded; the hunks appear only when several patches are measured together, where row 459 and Test tiles
touch the same lines. It matters if they land in one pull request, and not if each lands on main in turn.
Told to the screens lane.

Q502's wording: the lane points to line 477 of the spine's decisions page. At the spine's head as fetched
here that line is about pull request #994, and I still do not find the words there.

## Q502 read, 24 December

My mistake above: the words are on the spine's decisions page, line 479, inside the paragraph "Owner's
answers to Q495 to Q510", which I had cut short when searching. Q502: in the Mastery box "Record 100% ·
Secure" becomes "With My Path and tests: 100% · Secure". The patch's words are those, letter for letter, and
the owner's answer is "Yes to 495 to 510". Row 609's TAKE has its owner's yes.

## Ninety-sixth round, 24 December: two pieces from the teacher view lane, and three conditions met

Lane at `621f0d68f`. The lane's full suite on `ddd3909d7de5` is clean (25,399 passed, 0 failed, 2 skipped;
its run), so **My Math Path's second cut and sign-in off, server and screen, are TAKE.**

### 1. The new view's old pages take its names and buttons (Q503)

`c74485d738fe95db…` on the firm base gives `a4806d9a4a15`; after Home 1 to 8, `a9f0f967b893`; both as the
README states. Ledger 0, lint 0.

**Read.** New view only. Two titles are added ("Gradebook", "Schedule") and the classic screen's own title
under each is hidden by one style rule. Words and pictures that only the classic view should show are
wrapped in a `mm-classic-only` span, hidden in the new view. The Failure notices button in Contact, which
repeats a tab, is hidden there. Buttons on Points & passes and the Gradebook's Details take the new view's
style.

**The rule the lane asked me to look at,** `.tn-tab-title ~ div > h2:first-child`. I walked all 34 pages of
the new view in the teacher harness at 1366 and asked the browser which headings the rule matches:

| Page | Hidden by the rule |
| --- | --- |
| Grading, Gradebook | "Gradebook and Evidence" |
| Setup, Schedule | "Class & Bell Schedule Settings" |
| The other 32 pages | none |

In the classic view the title element is never drawn, the rule matches nothing, and every classic-only span
is visible. No heading in the new view shows a picture character. Switching from classic to new while on the
Gradebook gives the new title and no clock.

**Faults put back, in the lane's `names` journey** (4 of 4 clean, twice, on my harness): classic-only words
shown in the new view; the classic title not hidden; no Gradebook title; the late-pass clock back. Each red,
4 of 4.

First load against the base, names normalised: 0, 0, 0. Test names removed: 0.

**TAKE, after the owner has seen the pictures.** Not done by the lane, as it says: Contact's title.

**Polish notes, one line each:**
- The late-pass line decides by reading the page's view when it draws; the other six places use a style class.
- A screen reader in the new view no longer hears "Texas Math TEKS &" before "Mastery", which is the intent.

**Not checked:** the lane's 36 classic screens pixel for pixel; 390 wide and dark by my own hand (the journey
runs them); the pictures themselves.

### 2. Polish row 48, "Not started" is calm for five minutes, for the firm base

`22-small-podium` `3f9ce90ed1584572…`, `46-second-lesson` `9898904652b8804c…`, `48-settling-in`
`cd1049222b12045c…`. In that order on the firm base: `a9ab3317d27a`, `51e553db5eaf`, `16b8ad84f11d`; after
Home 1 to 8: `bf82f3204a1e`, `d9aa47301277`, `016bd8114fa8`. All as the README states. Ledger 0 each.

I was asked to read one thing, the join with set A, and I had not audited row 48 before.

**The join.** Set A shows what a student who left a lesson had answered, on the line that otherwise said "No
assignment open". Row 48 removes that line because the name row already says "Not started". Joined: the line
is drawn only for a student who left a lesson, with the title and the count. That keeps both intents.

| Fault, 417 tests in 33 files | Result |
| --- | --- |
| The left-lesson line gone | red |
| The answered count dropped from it | red |
| No settling at all | red, 2 |
| "No assignment open" back for everyone else | green |
| A student who left a lesson is settled too | green |

The two green ones are row 48's own, not the join.

**Why the patch cannot land as it is.**

1. **It does not apply after the screens lane's stack** (row 459 changes the same call in
   `LiveClassMonitor.jsx`). By the landing order that stack goes first.
2. **It and LC-ROW-638 do the same thing twice.** Both give the classic Live Class five quiet minutes for
   "not started", in the same lines, by different rules:

| | Row 48 (`settleLiveClass`) | LC-ROW-638 (`liveRowGroup`) |
| --- | --- | --- |
| Before the bell | quiet | not quiet |
| How | clears the row's flags and its alert | leaves the row as it is and counts it apart |
| The header's "working" number | unchanged by it | leaves these students out |

   With both in, a settled row has no flags, and by row 638's rule a row with no flags counts as working. The
   teacher view lane, the Live Challenge lane and the screens lane need one rule between them.

Also read, not asked: the patch removes 91 lines of styles from `App.css`. I searched `src`, `functions` and
`tests` for each class it removes and found no use outside style files.

**The join: sound. The patch: NOT YET.** Test names removed: 0.

**Not checked:** rows 22 and 46 beyond their trees; row 48 in a browser; bytes for the three (the lane
states them).

## Ninety-seventh round, 24 December: LC-ROW-638 second cut, and rows 639 and 94

Live Challenge lane at `189f36908`.

### The base

The lane states its base as a tree with no commit: the firm base, the screens lane's ten in order, then the
polish lane's `LIVE-TILE-MATH` (`be740ea3d46d…`, from `claude/lane-polish-fixes`, `slice-patches/after-A/`).
That last one clashes with the screens stack in one ledger record. Keeping both sides' rows, sorted by key,
gives `95e41eec9c42d4c5cc9a73e3e91b935e29bb9bd4`, the tree the lane names. I have not audited
`LIVE-TILE-MATH`; it is only under these two.

On it: row 638 `eaa70b016aa0…` gives `7ce0d2a6cfe3…`; row 639 `433116dbe141…` gives `2a5a9fee2179…`. Both as
stated. Ledger 0 each, lint 0.

### Row 638: my three points

| Point from the ninety-second round | Now |
| --- | --- |
| It met row 459 in the same lines, and the two rules disagreed about a calmed row | Cut on top of the screens stack. A calmed row (nothing open, or a Test) is neither working nor in need, in both views, by one rule. `calmWhenNothingOpen` is not changed; the classic header and Attention tab take their numbers from the new rule. A calmed row counted as working: red, 3 |
| First load grew for students | The rule lives in `liveAttendance.js`; `livePresence.js` is untouched. Measured, names normalised: sign-in 0, **student Home 0, teacher Home +211 bytes** |
| "All periods together" had no test | With Period 1's bell given to all periods: red |

**Read.** `liveRowGroup` and `liveRoomCounts` in `liveAttendance.js`; the new Home's grouping line calls the
first, the classic Live Class the second with the bell of the class shown.

**Faults, 451 tests in 35 files, clean 451 of 451.** A stuck student counted as working; no grace; grace
before the bell; a calmed row counted as working; one who left counted as working; all periods given a bell;
the header saying "online" again; the Attention tab's number by the old rule. Each red.

### Rows 639 and 94: the line counts everyone present

Three lines in `LiveClassMonitor.jsx`: the header counts out of every student present, on every tab, and adds
"· N on another lesson" when one lesson is chosen and some students are in another. Out of those on this
lesson again: red. The words gone: red.

Who the number counts, tried on a small made-up room: a student whose live record names another lesson. A
student with no record, or with no lesson open, stays in the grid as "Not started" and is not in it.

### In a browser, on my harness

| Tree | "counts" and "elsewhere" journeys, 1366 and 390, light and dark |
| --- | --- |
| Both patches | 8 of 8, twice |
| The base's program files | 0 of 8: "classic working 4, needs you 22; new working 3, needs you 23" |
| Row 638's program files only | "elsewhere" 0 of 4: "the Room is out of 26, the Walkthrough out of 25" |

The screens lane's row 459 walk on the last tree: 56 of 56.

### Bytes, names normalised, against the lane's base

| | Sign-in | Student Home | Teacher Home |
| --- | --- | --- | --- |
| Row 638 | 0 | 0 | **+211** |
| Row 639 on top | 0 | 0 | **+29** |

Budget within baseline. Test names removed: 0 in both.

**Both TAKE, with the owner's yes** for the bytes by number, for the classic Live Class's changed numbers
(row 638, as listed in the ninety-second round) and for the new words (row 639).

**Still open between lanes:** the teacher view lane's polish row 48 does not apply after these either, and
gives the same five quiet minutes by another rule (ninety-sixth round).

**Polish note, one line:** "on another lesson" also counts a student whose record on the other lesson is hours old and who would otherwise read "Disconnected".

**Not checked:** `LIVE-TILE-MATH` itself; the Test-in-class and left-the-lesson walks on this tree (the lane
reports they pass); a full suite, which nobody ran on this cut.

## Ninety-eighth round, 24 December: polish row 48, cut on row 638's rule

Teacher view lane at `91497fb77`; the earlier cut is withdrawn. On row 639's tree (`2a5a9fee2179`) polish 22
and 46, unchanged files, give `7e285e21d429` and `3fb9e92f5e11`; then `d8c6e687226f0980…` gives
`62e141cce964`. The last two as the lane states. Ledger 0, lint 0.

### Read

- **No clock of its own.** `settleRows` in `liveAttendance.js` asks row 638's `liveRowGroup` who is only "not
  started" in a class's first five minutes, and gives those a calm card. The header's numbers are counted
  before this, from the rows as they were, so row 638's counts, its line and its tests are untouched.
- The card: "Not started" once, the chips and the suggestion's headline not repeated, the follow-up buttons
  behind "More…".
- The line under the name is drawn for a student who left a lesson, or when nothing is open; "No assignment
  open" is gone.
- The same 91 lines of unused styles removed from `App.css` as in the earlier cut.

### Faults, 463 tests in 37 files, clean 463 of 463

| Fault | Result |
| --- | --- |
| No settling | red, 2 |
| Settled before the bell | red, 2 |
| One who left a lesson settled too (green in the earlier cut) | red |
| "No assignment open" drawn again (green in the earlier cut) | red, 5 |
| Counts taken after settling | red, 6 |
| The left-lesson line gone | red |
| Chips shown again for "not started" | red |
| Buttons not folded | red |
| Settled by the flag alone, not by row 638's rule | green |

The green one changes nothing I could reach: a student with no lesson open is never flagged as asking for
help, so the two rules pick the same rows.

### The two journeys the lane changed

Both counted the card's second "Has not started", which this patch removes. They now ask for "not started"
exactly once on a card, and exactly eight times for eight students. That is stricter than before, not looser.
On my harness:

| Tree | settling, counts, elsewhere | leftTheLesson | morningAfter |
| --- | --- | --- | --- |
| The patch | 12 of 12, twice | 12 of 12 | 56 of 56 |
| The base's program files | settling 0 of 4 | 2 red | 2 red |

### Bytes

First load against its base, names normalised: sign-in 0, **student Home -342, teacher Home -138** (the
unused styles). Budget within baseline. Test names removed: 0; added 8.

**TAKE, with the owner's yes** for the calm cards and the shorter "not started" card, which a teacher sees in
both views with no switch.

**Not checked:** the card by my own hand at 390; that each removed style is unused, beyond a search of `src`,
`functions` and `tests`; polish 22 and 46 beyond their trees; a full suite.

## Ninety-ninth round, 24 December: Q490 (who wrote a lesson) and Q489 (leaving an unsaved lesson)

Live Challenge lane at `78fac2420`. On the firm base: Q490 `1061aa9af91b…` gives `85a9e448e0ac…`; Q489 on top,
`9db2395e9a54…`, gives `2d47dac0f2e4…`. Both as stated. Ledger 0 each, lint 0. The owner's answers are on the
spine ("Yes to 486 to 492").

### Q490: the lesson review stops saying who wrote a lesson

Three lines of words in two files. The review box now reads, as the owner's answer has it: "Google Classroom
post and student notes. MathMaster saves the topic, post, grade settings and notes plan with this lesson. You
still choose the classes and dates before anything is published."

One test is reworded, because its name said "AI prepared"; its assertions now pin the new words and refuse
the old. Test names: 1 removed and 1 added in its place.

**One line left.** `ClassroomManagerV2.jsx`, about line 303, still sets the status "AI prepared (the notes'
title) … and Classroom publishing information." It is not one of the three places, and the test's pattern
(`AI-prepared|AI-written`) does not match "AI prepared" with a space. Whether it should go too is the
owner's; told to the lane.

### Q489: leaving a lesson that is not saved asks first

A lesson that passed the import checks and came from no draft is marked `keptNowhere`, in one place. While it
is, the X, "Back to Creator", a phone's Cancel and Escape ask "This lesson is not saved yet. Leave it?" with
"Stay" and "Leave without saving". Every save path closes the review, so the mark cannot outlive a save.

**Escape** is the lane's addition: the owner's answer names the button and the X. It loses the lesson the
same way, so asking is consistent; the owner should know it was added.

| Fault, 529 tests in 41 files, clean 529 of 529 | Result |
| --- | --- |
| Q490's old words back in the review | red |
| Other words in the question | red |
| The X closes unasked | red |
| A lesson kept in Incomplete Assignments is asked about too | red |
| The mark never reaches the review | red |
| Escape closes unasked when nothing was typed | red; and 2 findings in the walk |

**The walk** (`leaveUnsavedLessonJourneys.mjs`, laptop and phone) on my harness: passes, twice; "Stay" has
the keyboard and keeps the lesson; "Leave without saving" stores nothing; a lesson kept in Incomplete
Assignments is left without a question. With the base's program files: 4 findings.

**The workflow:** one step added to `student-teacher-journeys.yml`; it parses, jobs 25 to 25, none lost,
steps 235 to 236. Row 665's third cut adds a step to the same job, so the two will need a join there.

### Bytes, names normalised, against the firm base

| | Sign-in | Student Home | Teacher Home |
| --- | --- | --- | --- |
| Q490 | 0 | 0 | 0 |
| Q489 on top | 0 | 0 | **+26** |

Budget within baseline.

**Both TAKE.**

**Not checked:** the question at 390 by my own hand (the walk does it); a failed save to Incomplete
Assignments, which the lane says leaves without a question, as today; a full suite.

## Hundredth round, 25 December: the screens lane's ten on main `2c5031b6bc70`

Main is `2c5031b6bc70`, tree `a1bfe0eb6799` (read here). Lane at `6a64e88d3`, `slice-patches/after-997/`.
New order: row 459, then seven, then rows 663/664; Test tiles last, as its own pull request.

- **Trees:** all ten match the README, in order. Ledger 0 for each against its parent, and 0 over the first
  nine together. Over all ten together it is not 0 (five hunks), which is why Test tiles goes separately.
  Lint 0 on the last tree.
- **Six files are the ones I read,** by checksum.
- **Four recut.** Compared with the cuts I read, file by file, every added and removed line: in all four no
  line under `src` or `functions` differs. Row 459 and the question bench differ in no line at all, only in
  where the lines sit.
- **Workflows parse;** no job lost (26 to 26 and 10 to 10; steps 240 to 246 and 105 to 106).
- **Test names removed and not put back, all ten: 0.**

### One fault, in the join of rows 663/664 with Test tiles

The row `['student-teacher-journeys.yml', 'app-urls', 'teacher', ['teacherWorkflow/testInClassJourneys']]`
in `tests/platform/pass3BrowserDriversInCi.test.mjs` used to be added by the Test tiles patch. In the recut
it is added by rows 663/664, the ninth. The workflow step it names is still added by Test tiles, the tenth.

| After | That test |
| --- | --- |
| eight | 106 pass, 0 fail |
| nine | 107 pass, **1 fail**: "app-urls runs tests/browser/teacherWorkflow/testInClassJourneys.mjs" |
| ten | 108 pass, 0 fail |

A pull request of the first nine would be red. The row belongs in the Test tiles patch.

**Not checked:** the six walks on this base (the lane reports they pass); builds and bytes on this base; a
full suite.

## Teacher Home 01 to 08 on main `2c5031b6bc70`, 25 December

Teacher view lane, `slice-patches/teacher-home-truth/after-set-a/`. The eight files are the ones I took, by
checksum (06 is `81cfef75a4809d8a…`). Applied in order on main `2c5031b6bc70` (tree `a1bfe0eb6799`), the
trees are `8da419c8f86b`, `174d81fb6d74`, `794fe1313400`, `ea033bbf3670`, `dfbce7de59b4`, `b51c4bdd2223`,
`741aba1f0fdd`, `0e3b30ac59f6`, as the lane states. Ledger 0 after each. **Same patches, trees confirmed;
the TAKE stands.** Nothing else was run again.

## Teacher Home 09, one ledger record, 25 December

`d75b814551bcedbe…` after Home 08 on main `2c5031b6bc70` gives `7530f9fa03d3`, as stated. It changes one file,
`docs/plans/switch-ledger/src/app/teacher/useTeacherAnalytics.js.json`: patches 01 and 05 change neighbouring
lines, so from main they are one hunk, and their two records are replaced by one that names both and the
owner's Q349, Q491 and Q508. The ledger measured from main: with 01 to 08 only, one hunk has no record; with
09, exit 0. Lint 0. **TAKE; 01 to 09 can go in as one pull request.** I did not read Q349 or Q508 again.

## The screens lane's row moved, 25 December

Lane at `eb03e4353af4`. Rows 663/664 `0acd1e11ab19…` on the eighth tree gives `ce44c73464d9`; Test tiles
`7ddcff9fab3b…` gives `c0005b0172b5`, the same end tree as in the hundredth round. Ledger 0 for each and over
the first nine. `pass3BrowserDriversInCi.test.mjs`: after nine, 107 pass and 0 fail; after ten, 108 and 0.
The other eight files are the same by checksum. **All ten TAKE on main `2c5031b6bc70`,** with the owner's
yes where named before.

## Hundred-and-first round, 25 December: the fix for pull request #998

Pull request #998 (Home 01 to 04) has head `f2bbfc0f01d0`, tree `ea033bbf3670`: Home 04 on main, as I
confirmed it. Its polish-screens check is red. The lane's fix, `d2bfc3522c90e3fd…`, on that head gives
`e12a8e9d95f5`, as stated. Ledger from main 0, lint 0.

### The two faults

1. **In the product, from Home 01.** Its new line, "This week's learning path is checked once you choose a
   class.", was also shown to a teacher who has no class to choose. An older fix had taken that request away
   for such a teacher; Home 01 brought it back in new words. **I took Home 01 without seeing this.** The
   journey that guards it was not among those I ran, and two of its three checks looked for "Choose a class"
   with a capital C, which the new sentence does not have.
2. **In the journey.** It looked for the old sentence, which Home 01 replaces by the owner's Q349 and Q491.

### The fix

`weeklyPathLine` takes `hasClasses` and returns nothing when it is false; the workspace passes
`classes.length > 0`. Both views read the line from the workspace. The journey now reads the approved
sentence and ignores letter case; one unit check is added.

| | Platform, 218 tests in 15 files | The journey, on my harness |
| --- | --- | --- |
| The fix | 218 of 218 | 6 of 6, twice |
| #998's own program files | | 4 findings |
| The rule removed | red, 1 | |
| The workspace not passing the fact | green | 4 findings |

### What follows it

Home 05 to 08, the files I took, apply unchanged on top and end at `b2094b5a4e67`, as stated. The ledger for
those four measured from the fixed #998 is 0. Measured from main in one step it is 1 without file 09 and 0
with it (ending `67e5c1086199`), as before.

**TAKE.** Test names removed: 0.

**Not checked:** the rest of the polish-screens job, which the lane is running on both trees; first-load
bytes (two short program lines); a full suite.

## Pull request #1001, Home 05 to 08, 25 December

#998 (Home 01 to 04 with its fix) and #1000 (three test repairs) are merged: main is `f1a0bb05b862`, tree
`e0576d927f56` (read here). #1001, head `033d698b4b11`, has tree `5c33df1349b0`. Against the tree I confirmed
for Home 08 on the fixed #998, `b2094b5a4e67`, nine files differ, all under `tests/`, and each is identical
to main's copy: they are #1000's. So #1001 is exactly Home 05 to 08 as I took them, on today's main. Its
ledger measured from main: 0. **The TAKE stands for #1001.** Nothing else was run.

## Hundred-and-second round, 25 December: #999 joined to main `470f01536d1c`

Main is `470f01536d1c`, tree `5c33df1349b0` (read here): Home 01 to 08 and #1000 are in. The lane's join is
commit `18901e21044d`, tree `03b4897354a5`, parents #999's head `0ea69e82bf52` and main, from
`slice-patches/after-997/JOINED-999.bundle` at ref `joined-999`. The bundle verifies.

- **I made the same merge.** Three files conflict: `NewTeacherHome.jsx` and the ledger files of
  `NewTeacherHome.jsx` and `TeacherWorkspace.jsx`. Every other file in the lane's join equals what the
  automatic merge gives.
- **The program line.** The settings of `NewTeacherHome` keep `gradingPeriodSettings = null` (the nine) and
  `needsAttentionWeeklyLine` (Home 01); both are still used further down.
- **Ledger files.** `TeacherWorkspace.jsx.json`: 85 records on each side, 89 in the join.
  `NewTeacherHome.jsx.json`: 38 and 35, 40 in the join. No record from either side is missing and none is new.
- **Program lines.** Under `src` and `functions`, main to the join is line for line #999 from its base, and
  #999's head to the join is line for line what main gained. Ledger from main 0. Lint 0.
- **Test tiles on the join,** `5b1d8cd63025…`, gives `84ecd22acf8f`, as stated. Ledger 0. Its program lines
  equal my last read.
- **Workflows parse;** no job lost. Nearby platform tests: 497 of 497 on the join, 504 of 504 with Test tiles.
- **In a browser, on the end tree,** where Home 01's weekly line and row 459's calm tiles meet: no class to
  choose 6 of 6, morning after 52 of 52, Test in class 72 of 72, standards page 20 of 20.

**TAKE, both.**

**Not checked:** the other polish-screens walks (the lane is running all 54 on the join); bytes on this base;
a full suite.

## Hundred-and-third round, 25 December: the teacher view lane's four on main `d2dd8fd1da66`

Main is `d2dd8fd1da66`, tree `84ecd22acf8f` (read here): the screens lane's nine and Test tiles are in, and
the tree is the one I confirmed for them. Lane folder `slice-patches/landing-on-d2dd8fd1/`.

- **Trees:** `c06824732914`, `0b4cd2522493`, `e032b49a949d`, `21a2ca9f2010`, as stated. Ledger 0 for each
  against its parent and 0 from main over all four. Lint 0.
- **2 and 3** are byte for byte the files I took (joining date steps 1 and 2a; sign-in-off server).
- **1, my path words,** against the second cut I took: 34 files, 16 of them program files, and the only
  difference is in `docs/plans/switch-ledger/src/platform/path/topicBrowser.js.json`. Main now has one
  record there (Q339, from the screens lane); the recut keeps it and adds its own seven. 1 to 8, none gone.
- **4, one ledger record,** changes two ledger files and no program line. Patches 2 and 3 add neighbouring
  lines in `functions/shared/classModel.mjs` and `studentAccountMerge.mjs`, so from main they are joint
  hunks. `classModel`: two records become one that says both. `studentAccountMerge`: five become two. Each
  new record names both changes and Q444, Q445 and Q475, stays in box (d), and still says "live only with a
  functions release the owner approves". Without 4 the ledger from main has three hunks with no record.
- **Test names removed and not put back: 0.**

**TAKE, all four, as one pull request.**

**Not checked:** the polish-screens job (the lane is running it); any walk or build on this base; the
functions emulator; a full suite. The lane reports 2,170 related tests passed.

## Hundred-and-fourth round, 25 December: #1003 joined to main, and row 688

Main is `bbd2fce5a9fd`, tree `6af0a9685736` (read here). Lane at `961579769`.

### The join of #1003

`slice-patches/pr-1003-join/join.bundle`, `d2680299ff41fa89…`: commit `79ad369848b9`, parents #1003's head
`92e4b3f32242` and main, tree `714ff446d76d`. I made the same merge: no conflict, the same tree, and no file
is changed on both sides. #1003's head has tree `21a2ca9f2010`, the four I took in the hundred-and-third
round. Ledger from main 0. **TAKE.**

### Row 688, the grey line above a list

`4535b530f3f30011…` gives `9dc25f6fcd65` on main and `e998879c29c6` on the join, as stated. Ledger 0 on
both, lint 0.

- **The owner's word.** Spine, `owner-decisions.md`: "Yes all, Q519 A". Choice A: when the list has
  students the grey line reads "Grades and skills are not checked on Home: open Students to see them."; the
  empty box keeps his Q491 words; the new view and Classic both change. The patch's words are these.
- **The change.** `NeedsAttentionQueue.jsx`, three lines. The old line above a list that names students
  behind said "Students who are falling behind are not checked on Home", which denied the list under it.
  Both views draw this one component. The new view's own empty line (`homeModel.js`) is not touched.
- **Tests.** 122 of 122 in 7 files. Faults put back: the old words above a list, red; the new words in the
  empty box, red; the line dropped where grades were not read, red.
- **Bytes** (fixed stamps, gzip, names normalised): sign-in 135,626 to 135,626; student Home 654,613 to
  654,613; teacher Home 767,128 to 767,143, **+15**. As built: +4, +3 and +31. Budget within baseline.
- **In a browser,** 1366 and 390 wide, both views, the harness's own school: the empty box still reads the
  Q491 words; no sideways scroll.

**TAKE.**

**Not checked:** the new line on a screen with students in the list (the harness's school has none; the
unit test mounts the list and reads it); polish-screens (the lane is running it); a full suite.

## Hundred-and-fifth round, 25 December: the teacher view lane's set after #1003

Main is `bbd2fce5a9fd`. Lane at `fc564b531`, `slice-patches/landing-after-1003/`.

- **Row 688, row 22, row 46** are byte for byte the files I took. On main they give `9dc25f6fcd65`,
  `ed15c8b4b53d`, `01a6dd6993f2`; ledger over the three in one step, 0.
- **4-new-view-names-and-buttons,** `2a9b3b46a7971a13…`, on top gives `e30057c641a3`. Against the cut I took
  (`c74485d738fe95db…`): 18 files, and every added and removed line is the same; only the place of a ledger
  record differs. Ledger over all four in one step, 0. My word on it is as before: TAKE after the owner has
  seen the pictures.
- **After #1006 and #1003.** #1006 is open, head `f1d7bf1301cd`. I merged #1003's head `92e4b3f32242` with
  it: tree `53169f18b45c`, as the lane expects. Two files are changed by both, `MyMathPathApp.jsx` and its
  ledger file; git joins both without a conflict, the ledger from main is 0, and the 367 tests in the 43
  files that read `MyMathPathApp` pass. On that tree the four give `82d5b0b5ce5b`, `6952e719ca65`,
  `f69d5ba9bb9d`, `8e48b1079843`, as stated; ledger 0 over three and over four; lint 0.

**Not checked:** anything in a browser on these bases; bytes on these bases; #1006 itself, which I was not
asked to read; a full suite.

## Hundred-and-sixth round, 25 December: rows 665 and 609 on main, one file

New courses lane at `610b8be96`, `slice-patches/MASTERY-PAGE-ON-MAIN.patch`, `ce3df96c7406…`. On main
`bbd2fce5a9fd` it gives `cd683db0cd1a`, as stated. Ledger from main 0. Lint 0.

- **Program.** `src/TexasStandardsDashboard.jsx` and `src/platform/mastery/serverMasteryRecord.js` are the
  same blobs as in the join I took (tree `8ace17da3158`), and the patch's program lines are that join's,
  line for line.
- **Of the other thirteen files, nine are the same blobs.** Four differ: the workflow, `ciAreas.mjs`, the
  check list `pass3BrowserDriversInCi.test.mjs`, and the ledger file of `TexasStandardsDashboard.jsx`.
- **The CI step** "The pressed student's card stays beside a long Student Matrix" is now in the job
  polish-screens, served by the teacher harness that job already has up. The workflow parses; 26 jobs to 26,
  none with fewer steps, 246 steps to 247. The check list and `ciAreas.mjs` name the same job.
- **The check, run that way here** (teacher harness, its own page): 33 of 33, twice. With main's own
  `TexasStandardsDashboard.jsx` put back: red, "by keyboard the panel's heading is off the screen".
- **Platform tests:** 287 of 288 in 19 files. The one failure, "over past pull requests, the affected set
  includes every test changed alongside the code", fails the same way on main here: my copy has no pull
  request history. Not this patch's.
- **Test names removed and not put back: 0.**

**TAKE.** The owner's yes: Q500 (row 665) and Q502 (row 609), read on the spine in the ninety-third and
ninety-fifth rounds.

**Not checked:** the other 54 polish-screens walks (the lane reports all 55 pass); bytes on this base (the
program files are the ones measured before: 0 for row 665); a full suite.

## Hundred-and-seventh round, 25 December: row 641, "Not started" is one line on a phone

Grades 6 to 8 lane at `203d413ad`, `slice-patches/ROW-641-NOT-STARTED-ONE-LINE.patch`, `a66e29e124f17017…`.
On the stated base `bbd2fce5a9fd` it gives `bf2097b9d654`, as stated. Main has since moved to `ec2d0ec5700a`
(#1006); there it applies unchanged and gives `20ecc60ab7c4`. All below is on today's main. Ledger 0. Lint 0.
The workflow parses: 26 jobs to 26, none with fewer steps, 246 steps to 247. Test names removed: 0.

**The owner's word.** Spine: "Q504: in the Live room on a phone a student whose only flag is 'Not started'
is one line, and a press opens today's card."

### What I read

- `onlyNotStarted(row, integritySignal)` in `src/livePresence.js`: activity is "not started", not "worked
  and left", not "nothing open", no integrity signal, and no flag other than "not started".
- `LiveClassMonitor.jsx`: a `details` line around the card, folded only at phone width (600 px and under)
  and never on the large room tiles. The line has the name and the card's own headline. The card inside is
  the same component with the same settings.
- The card keeps no state of its own, so a student who starts while their card is open loses nothing when
  the line becomes a card again.

### Faults put back

| Fault | Unit test | The new journey |
| --- | --- | --- |
| An integrity signal is folded away | red | green |
| "Worked and left" is folded away | red | green |
| "Nothing open" is folded away | red | green |
| Any other flag is folded away | red | green |
| Folded on a laptop too | green | red, 2 |
| Folded on the large room tiles | green | red, 2 |
| The line's least height 44 px to 20 px | green | green |

The last is not held: the journey asks for 40 px or more and the line is that tall from its padding alone.
A small gap in the test, not a fault in the product.

### In a browser (teacher harness, the lane's journeys)

New journey 34 of 34. The three changed ones: conversation names the student 2 of 2, left the lesson 12 of
12, morning after 54 of 54. Each of the three now presses the line first at phone size; none lost a check.

### Bytes (fixed stamps, gzip, names normalised), main `ec2d0ec5700a` to the patch

| | Before | After | |
| --- | --- | --- | --- |
| Sign-in | 135,626 | 135,626 | 0 |
| Student Home | 654,613 | 654,678 | **+65** |
| Teacher Home | 767,128 | 767,768 | **+640** |

As built: +1, +50 and +665. Budget within baseline. The delivery note says "+0.1 KB" and "+0.6 KB".

### Verdict: TAKE WITH ONE CHANGE

1. **Bytes.** Each byte on the first load needs the owner's yes by number, with the exact count. Q504 as
   written on the spine does not name one. State +640 for teacher Home. The +65 on student Home is the
   teacher's rule sitting in a file students load; moved to a teacher file it should be 0, which is better
   than asking for it.

**For the polish lane, one line:** the "tall enough to press" check allows 40 px where the rule is 44.

**Not checked:** `ROW-641-JOIN-WITH-ROW-48.patch` (two browser checks; row 48 is not on main); the pictures
by eye; the other polish-screens walks; a full suite (the lane did not run one either).

## Hundred-and-eighth round, 25 December: weekly path names, last name first

Screens lane at `50a23a5a6`, `slice-patches/weekly-path-names/WEEKLY-PATH-NAMES-LAST-FIRST.patch`,
`c53d636779753045…`. On main `ec2d0ec5700a` it gives `f7c1c8de1ba9`, as stated. Ledger 0. Lint 0.
The lane withdrew REPORT-PAGES-SAY-IT-PLAINLY before I read it; I did not read it.

- **The change.** One line in `src/platform/path/weeklyPathGradebook.js`: `formatStudentName(student)` in
  place of `formatStudentName(student, { lastFirst: false })`. The weekly path grade rows now write
  "Exampleton, Rowan", as the assignment table beside them does.
- **Where the name goes.** One reader, `WeeklyPathGradePanel.jsx`: the name link and the name given to the
  performance badge. The payload for Classroom built from the same rows carries the student's id, score and
  counts, not the name; the review screen takes the name from the roster. So nothing sent or stored changes.
- **The changed expectation** in `teacherSurfaceStudentIdentity.test.mjs` is two lines, the same two names
  in the new order. No test name removed. 120 of 120 in 8 files. The old order put back: red, 1.
- **Bytes** (fixed stamps, gzip, names normalised): sign-in 135,626, student Home 654,613, teacher Home
  767,128, each the same as main.

**TAKE once the owner says yes.** It changes what a teacher sees, the lane marks it owner-gated, and I found
no question number for it.

**Not checked:** the rows on a screen (my one try did not reach the panel; the lane has pictures); whether
the rows' order, which the patch does not change, reads as last-name order; polish-screens on this tree
(the lane ran it on the withdrawn patch, not this one); a full suite.

## Hundred-and-ninth round, 25 December: the public pages lane's four polish patches

Lane at `d76bded13`. On the stated base `bbd2fce5a9fd` the four give `e1955287b75b`, `3f28cbc8c574`,
`31cdf6cadafe`, `f6da30b65cf8`, as stated. On today's main `ec2d0ec5700a` they apply unchanged:
`997656c72ac8`, `22f97f052ccb`, `af99ee6c318d`, `83fbbd252f98`. All below is on today's main. Ledger 0 for
each against its parent and 0 over the four in one step. Lint 0. The workflow parses: 26 jobs to 26, none
with fewer steps, 246 steps to 250. Test names removed: 0. The five changed platform test files: 132 of 132.

The ledger records say "for the owner's yes" and name no question number. I found none either.

### What each does, as read

- **665.** The pressed student's card beside the Student Matrix is sticky, at main's width of 280 px. One
  program file. The same fix as my ninety-third round, moved.
- **655.** A student's empty Progress tab: in place of "Not enough tagged evidence yet." it says "Nothing to
  show here yet.", then "This page fills in when (first name) has answered questions that are tagged to a
  standard. Work turned in so far is under Assignments.", and a button, "Open Assignments". One file.
- **659.** A closed day on the case review Timeline adds the day's first event label and ", and N more".
  The words are hidden by a style rule while the day is open. Three files, one new.
- **669.** A new line on teacher Home (both views) and Classes (two places), shown only while the browser
  reports it is offline: "This computer is offline. Who is here, and what each student is doing, may be out
  of date until the connection is back." It reads `navigator.onLine` and the browser's online and offline
  events; no student's status is touched and nothing is read or written.

### In a browser, and faults put back

| | On the end tree | Fault put back | Result |
| --- | --- | --- | --- |
| 665, its own page | 33 of 33 | main's own page | red |
| 655 journey | 24 of 24 | the old empty tab | red, 20 |
| 659, its own page | 18 of 18 | the old closed bar | red |
| | | open days keep the words too | red |
| 669 journey | 56 of 56 | the new Home says nothing | red, 6 |
| | | shown while online | red, 48 |
| | | one place on Classes says nothing | red, 12 |

### Bytes (fixed stamps, gzip, names normalised), from main `ec2d0ec5700a`

| After | Sign-in | Student Home | Teacher Home |
| --- | --- | --- | --- |
| main | 135,626 | 654,613 | 767,128 |
| 665 | 0 | 0 | 0 |
| 655 | 0 | 0 | 0 |
| 659 | 0 | 0 | 0 |
| 669 | 0 | **+18** | **+462** |

Budget within baseline. The lane's page gives no count for 669.

### Verdicts

- **665: TAKE as a patch. It clashes with the new courses lane's `MASTERY-PAGE-ON-MAIN.patch`** (my
  hundred-and-sixth round), which carries the same row 665 fix with row 609. Ten files are in both; the
  second to land does not apply. One lane must drop row 665 or cut again on the other. Told to both.
- **655: TAKE once the owner says yes** to the new words and the button.
- **659: TAKE once the owner says yes.** It changes what a teacher reads.
- **669: TAKE WITH ONE CHANGE.** State the bytes for the owner's yes: teacher Home +462, student Home +18.

**For the polish lane, one line:** on the Timeline, a day whose events have no label would end ": " with
nothing after it.

**Not checked:** 669 with students' presence ageing (the lane says the same); 669 on a real dropped
connection rather than the browser's offline switch; the pictures by eye; the other polish-screens walks; a
full suite.

## Hundred-and-tenth round, 25 December: the Live Challenge lane's recut on main `ec2d0ec5700a`

Lane at `0db812610`, `slice-patches/ready/`. I read files 1 to 7 and 10; 8 and 9 are audit nine's, and I
applied them only to reach file 10's stated tree.

- **Trees:** after files 1 to 7, `990b3adf1673`, `d0941243e12c`, `ef85328da2fb`, `46860fe21264`,
  `5a1bf001d262`, `05267f3bd6d6`, `18b751981060`; after 8 and 9, `7762095046af` and `de63a864a9e9`; after
  10, `76f605ac17ce`. All as the README states. Ledger 0 for each against its parent; from main in one step,
  0 over all ten and 0 over 1 to 7 with 10. Lint 0.
- **The lane's comparison, checked against the cuts I took** (fetched again from its branch by checksum:
  demo `0dd66df3dbab…`, clocks `492162a692b5…`, upkeep `aeb9eb9de170…`, row 600 `d778ae8626f7…`; Q490,
  Q489, rows 638 and 639 from my own copies). Under `src` and `functions`, the net lines added and removed
  are the same in every file. Files 5, 6 and 7 match line for line; 1, 2 and 4 match once lines that an
  older many-commit file added and then took away are cancelled; 3 has no program line.
- **Joins with main's newer code.** Each file goes on with `git am` and no conflict, and the lines are the
  ones I took, so only the surroundings moved. The 26 platform test files the set changes: 328 of 328.
- **Test names.** One removed and put back reworded, by file 5: "Preflight previews AI prepared Classroom
  and PDF plan…" is now "Preflight previews the Classroom and PDF plan…". None lost.
- **Workflows parse:** 26 jobs to 26, none with fewer steps, 246 steps to 250. Three checks are in the job
  `question-editor`, which starts the teacher harness. The check list test passes, 111 of 111.
- **In a browser, on the tree after 1 to 7 and 10:** countdown in its box 25 of 25; projector equation
  passes; final standings names 72 of 72; leaving an unsaved lesson 26 of 26; morning after 56 of 56.

### File 10, new: one status line

`src/ClassroomManagerV2.jsx`, one line. When a lesson is chosen, the status reads "Ready: (notes title)
(1 or 2 page target) and the Google Classroom post." in place of "AI prepared (notes title) (… page target)
and Classroom publishing information." This is the line I named in the ninety-ninth round as the one left
after Q490. Its test is changed to match. **TAKE once the owner says yes** to the words (the lane's
question 3).

**Verdict.** Files 1 to 7: my TAKEs stand on this base. File 10: TAKE with the owner's yes.

**Not checked:** bytes on this base (before: file 6, +26 on the teacher's workspace; file 7, +211 and +29
on teacher Home); files 8 and 9; faults put back again (done on the cuts I took); the emulator tests; the
lane's own browser jobs, still running; a full suite.

## Row 609 alone on main, 25 December

The two lanes settled the clash of the hundred-and-ninth round: the public pages lane keeps row 665
(`cf6e4985e811…`, unchanged), and the new courses lane withdrew `MASTERY-PAGE-ON-MAIN.patch`. My TAKE on that
withdrawn file (hundred-and-sixth round) no longer applies to anything.

`slice-patches/ROW-609-ON-MAIN.patch` at `253b82004`, `434ef7a624d8…`, on main `ec2d0ec5700a` gives
`732e37d1beb2`, as stated. Seven files, two of program. Its program lines are, line for line, those of the
row 609 join I took (ninety-fifth round). With row 665's patch, in either order and with a plain apply, the
tree is `0b2e16927e4b`, and both program files are then the same blobs as in the withdrawn file. Ledger 0
alone and for the two together. Lint 0. Its own test file passes. **TAKE; the owner's Q502.**

**Not checked:** polish-screens (the lane reports 54 of 54); bytes on this base; a full suite.

## The public pages lane's second cuts of rows 655, 659 and 669, 25 December

Lane at `353734f89`. Over row 665 on main `ec2d0ec5700a` (`997656c72ac8`) the three give `822c968d4fd3`,
`7cbbae9a5552`, `95dd836b1dc1`; on main without row 665, `90b09986e890`, `9c3e7898157f`, `bdbac79df091`.
All as stated. Ledger from main 0 both ways. Lint 0. The workflow parses: 26 jobs to 26, 246 steps to 250.

Against the end tree I read in the hundred-and-ninth round, **one program line differs:** on the Timeline
the colon and the day's words are drawn only when there are words. With the old line put back the unit test
is red. The rest of the difference is where the CI steps, test rows and area line sit (at the end, clear of
row 665's), the ledger record for that one line, and row 669's note, which now states the bytes I measured.
The five changed platform test files: 132 of 132.

- **655:** TAKE once the owner says yes to the words.
- **659:** TAKE once the owner says yes. My small note is answered.
- **669:** my one change is made. TAKE once the owner says yes to the line and to +462 bytes on teacher
  Home and +18 on student Home.

**Not checked again:** the browser checks, the faults put back and the bytes; they were done on the first
cut, and the one line that changed is held by a unit test. No full suite.

## Row 641, second cut, 25 December

Grades 6 to 8 lane at `21f277109`, `585b6dc61e6e05f8…`. On main `ec2d0ec5700a` it gives `02dbd91abc9f`, as
stated. Ledger 0. Lint 0.

**Against the first cut:** `onlyNotStarted` moved, word for word, from `src/livePresence.js` to the new
`src/platform/teacher/onlyNotStarted.js`, read only by the live monitor. The line's style lost
`minHeight: 44` and `boxSizing` and its padding went from 8 to 9 px. The journey now asks for 44 px or more.
The unit test reads the rule from its new file. Nothing else in the program changed. Unit tests 18 of 18;
the new journey 34 of 34.

**Bytes** (fixed stamps, gzip, names normalised), from main:

| | Main | Second cut | |
| --- | --- | --- | --- |
| Sign-in | 135,626 | 135,626 | 0 |
| Student Home | 654,613 | 654,624 | **+11** |
| Teacher Home | 767,128 | 767,724 | **+596** |

The first cut was +65 and +640. No file a student loads holds the rule. I did not find where the 11 come
from; a shared file naming two more of its parts for the new file is my guess, not proved. The lane measures
+10 and +593.

**The Home badge check** (`homeBadgeSaysOnlyWhatIsKnownJourneys.mjs`, not touched by this patch). The lane
saw it fail once in polish-screens run four at a time. Here, one folder and one harness, only the program
files swapped:

| Program files | Alone | Four at a time, three rounds |
| --- | --- | --- |
| the patch | passes | 12 of 12 fail |
| main's own | | 12 of 12 fail |
| the patch again | | 12 of 12 fail |

The failures are the same on both: "the class's students are there", after the check's fixed waits. It is
the check under load, not the patch. My machine is slower under four than the lane's, so the rate differs.

**For whoever keeps the walks, one line:** `homeBadgeSaysOnlyWhatIsKnownJourneys.mjs` waits fixed times
(2.5, 3, 2 and 1.5 seconds) and fails when the machine is busy; on main too.

**TAKE.** The owner's Q504 for the change; his yes by number is still needed for the bytes.

**Not checked again:** the six faults of the first cut (the rule is word for word the same); the three
changed journeys; the join with row 48; a full suite.

## Hundred-and-eleventh round, 25 December: the places lane's landing set on main `ec2d0ec5700a`

Lane `claude/lane-student-view-places` at `a4b7a9b41`, `slice-patches/landing/`: 29 patches in six groups,
plain `git apply --index`, the switch `NEW_STUDENT_VIEW` off.

- **Checksums and trees.** All 29 files have the README's sha256, and applied in order each gives the
  README's tree. Group ends: `69857d6a945e` (2 to 4), `cd71da43a4bb` (5), `1613481cf9b6` (6),
  `2ca932ae01d4` (7), `006607c6bfbb` (8), `d9a7e397f470` (9).
- **Ledger.** 0 for every group measured from the group before, which is how each pull request will be
  measured. (From main over the whole set in one step it is not 0, as the README says: the records are cut
  group by group.)
- **The lines, against the set I took on 23 December** (my own copies, compared outside the ledger's
  records, net lines added and removed). The same in 21, 22, 23, 31, 32, 41, 42, 43, 44, 45, 51, 52, 53, 61
  to 66, 72, 81, 82, 83 and 84. File 71 differs in one file, `tests/browser/newStudentViewPlaces.mjs`.
  I hold no copy named 46, 47, 91 or 92: 46 and 47 are audit eight's; 91 and 92 I did not compare.
- **Switch off, the build** (fixed stamps), compared with main's by content with hash names evened out:
  after group 4, 812 files and none differs; after group 9, 812 files and none differs. First-load bytes
  the same to the byte, as built.

### Groups 2 to 4

Lint 0. Records added: 91, every one in box (b); two of main's records are moved within their files, none
is lost. The 8 platform test files these groups change: 96 of 96. Workflows parse, no job lost, 106 steps
to 108. Test names: two reworded by file 41 (the top bar, slice 1c), none lost.

**`950-join.diff`.** #950's head is `30b66369cfe4`. Merging main into it, git stops at the two record files
the README names. With main's copies of both and the diff applied, the tree is `9a4d1f84d2a5`, the tree
after file 23, as stated. The diff touches only those two record files.

**TAKE for groups 2 to 4,** 46 and 47 on audit eight's word.

### File 71, the Places driver

Two changes, both in the driver. Run on the tree after group 7, parts path, recovery and reads: all pass,
43 checks. The refused Start check: with the sticky rule in `studentPlaces.css` made static it is red, the
notice 1,374 px above the screen. **TAKE.**

### Groups 5 to 9

Trees, records and build as above; the lines are the ones I took, but for 91 and 92.

**Not checked:** the student-view browser checks for any group but the three parts above (the lane ran them
for groups 2 to 4 on the main before #1006 and is running 7 to 9); polish-screens; lint and tests after
groups 5 to 9; files 91 and 92 against an audited copy; the clash the README names with #1005; a full
suite, which the lane says it will run once.

## Hundred-and-twelfth round, 25 December: row 348, time never breaks a tie

Live Challenge lane at `698230b8f`, `slice-patches/ready/LATER-ROW-348-TIES.patch`, `e99e0bd707c9…`. Base:
the lane's files 1 to 10 on main `ec2d0ec5700a`, then file 11 (`11-BOTH-ON-TEST`, `e9864b271cbb…`, one test
file, 23 lines), tree `0be1a52e6ba0`, as stated. After the patch `43f565385094`, as stated. Ledger measured
from file 11: 0. Lint 0. It rewrites sentences file 2 also rewrites, so it cannot land before file 2.

### What it changes

- `functions/shared/liveChallengeModes.mjs`: the question-set round, which the Rush games and Graph the
  Line use, ranks by work done and then accuracy. The third measure, the time of the last right answer, is
  taken out of the ranking. The time is still recorded.
- Words: the two descriptions of the Sprint format and the set-up sentence of four games end "then
  accuracy. Equal on both is a tie." in place of "then who finished first".

### The three things the lane asked

1. **Does anything rank a closed round again?** `roundRankingFor` has one reader, `buildRoundResult`, and
   that has one caller in the program, `applyLiveChallengeRoundClose`, at the close of a round. Closed
   rounds keep the standings written then. A round closed before the release keeps its old order.
2. **Championship points when many tie.** `rankEntries` gives tied students the same place, and the next
   student the place after all of them (1, 1, 1, 4). Each tied student gets the points of the shared place,
   and each tied for first with credit counts a round won. That rule is as it was; there will now be more
   ties under it. A round where nobody earns anything still places nobody.
3. **Other words that say speed decides.** I searched the program for "finished first", "fastest finish",
   "then time", "then speed", "tie-break" and the like. None is left in these games.

**Tests.** 401 of 401 in 34 files. With the old `liveChallengeModes.mjs` put back, the two changed tests
are red. Two titles reworded, none lost.

### Verdict

**TAKE once the owner says yes.** A server change: live only with a functions release.

**For the lane, one line:** tied students are listed by name, so where a screen shows only the first five,
a larger tie is cut by the alphabet; worth a look now that ties are more common.

**Not checked:** a browser; the emulator tests (the lane reports 129 pass); bytes (the set-up sentences are
shorter); a full suite.

## Hundred-and-thirteenth round, 25 December: pull request #1013, the joining

The integrator asked for a read of what the joining could have broken, not of the parts. #1013, branch
`claude/pr-approved-set-25-december`, head `3ddc815015ae`, tree `5093e2820604`, on main `6542e086487e`:
80 commits, 13 of them merges. Lint 0. Ledger from main 0. The build passes, first load within baseline.

### 1. Every merge commit

For each of the 13 I made the same merge again with no hand and compared the committed merge with it. Nine
are exactly the automatic merge. Four differ, only in the files where git stopped:

| Merge | Files joined by hand |
| --- | --- |
| `ab2f25eca8`, #1003 with #1006 into #1005 | 3 ledger files; `StudentLearningPath.jsx`; `WeeklyPathGoalPanel.jsx` |
| `5207283d40`, #1009 into #1005 | 1 ledger file (`App.css.json`) |
| `17cfaff82d`, main into the administration branch | 5 ledger files; `TeacherWorkspace.jsx`; `tests/platform/helpers/rerenderingComponent.mjs`; `tests/rules/securityRules.test.mjs` |
| `eeb81e3b2a`, administrator files 2 and 3 | 2 ledger files |

So not only ledger records: three program files and two test files were joined by hand, inside two of the
parts.

- **Ledger files, all 11:** every record of both sides is in the join, and no record is in the join that
  neither side had.
- **`StudentLearningPath.jsx`, `TeacherWorkspace.jsx`, `securityRules.test.mjs`:** every line either side
  added is there, and no line is there that neither side has.
- **`WeeklyPathGoalPanel.jsx`:** one line is written new. One side wrapped the line in `StudentReads`; the
  other added `data-clutter` to it. The join has the wrapped line with `data-clutter`.
- **`rerenderingComponent.mjs`:** one side gave the loader `standIns`, the other `plugins`. The join takes
  both, `({ standIns = [], plugins = [] } = {})`, and uses both.

The three polish rows I audited (655, 659, 669) are in the set with the same program and test lines as the
cuts I took.

### 2. The last commit

Three tests (`classJoinedAt`, `pastClasses`, `signInOff`) take `ROOT_ADMIN_EMAIL` from
`tests/support/standInAdministrator.mjs`; `rolePolicy.mjs` no longer has it. Each uses the address to make
the server call as the administrator. 24 of 24 pass. With the stand-in changed so that the made-up address
is not the administrator, 22 of the 24 fail. They still prove what they proved.

### 3. REFUSED-SETTINGS

Audit nine has answered on its own page: `850aa27aa2a3`, TAKE, nothing owed; "Only that test differs, and it
now checks more." The commit in the set has the same lines as the lane's file. I read the changed test: it
passes the new helper in, and one assertion is added; none is taken away.

### 4. Clashes git does not show

- **Exports.** One export is removed by the set and not put back, `ROOT_ADMIN_EMAIL`. Every file that still
  imports that name, 67 of them, takes it from the stand-in. None takes it from `rolePolicy`.
- **Files two parts share:** 11 program files. The platform test files the set does NOT change that name
  any of them: 378 files, **4,083 tests, 4,083 pass.**
- **Tests that ask something of every tool,** not changed by the set and not in the run above: 69 files,
  **939 tests, 939 pass.** The set changes no Plane Space file.

**TAKE for the joining.**

**Not checked:** the parts themselves, beyond the three rows named; the commits that are not merges against
their lanes' files, but for those three and REFUSED-SETTINGS; the 6 integration and 7 rules test files that
name a shared file (they need the emulator); a browser; a full suite.

## Hundred-and-fourteenth round, 25 December: Live Challenge files 1 to 11 on the joined set

Live Challenge lane at `1933d88c6`, `slice-patches/ready/`, applied in order with `git am` on #1013's head
`3ddc815015ae` (tree `5093e2820604`). All eleven checksums and trees match the table in the lane's
`slice-patches/README.md`; the end tree is `a0b5b002868f`. Ledger against the file before: 0 for each.
Ledger from #1013's head over all eleven: 0. Lint 0 on the end tree.

**The lines.** Outside the ledger records, files 1 to 8, 10 and 11 add and take exactly the lines of the
cuts I held (1 to 7 and 10 took my TAKE on main; 11 is the one test file).

**Hand join 1, file 2, `LiveChallengeStudent.jsx`.** #1005's `timeUpWords` line stands untouched between
the lane's two lines ("recorded" and "Round complete for you"), which carry the No clock words. The spoken
line says "10 seconds left" only when `urgent` is true, and `urgent` needs `endsAtMs > 0`; `expired` needs
the same or a closed round. So a No clock round is never told "10 seconds left", and is told "Time is up"
only when the teacher closes the round.

**Hand join 2, `vite.config.js`, files 2 and 8.** Neither file removes a line of #1013's `vite.config.js`
(file 2 adds 5, file 8 adds 4), and their hunks are the same lines as before. Every line that names
`pass3BrowserDriversInCi` in #1013 is still there after file 11.

**Tests.** The test files the series changes and every platform test that names Live Challenge, the graph
games or `vite.config`: 298 files, 3,395 tests, 3,394 pass. The one red, "over past pull requests, the
affected set includes every test changed alongside the code", is red on main in my copy too (no pull
request history here).

**Verdict.** My TAKEs for files 1 to 7 and 10 stand on this base, file 10 still once the owner says yes;
file 11 TAKE. Both hand joins are right.

**A third join, in file 9, which the lane's message did not name.** File 9 is not mine, but it differs from
the earlier cut in one program line, in `MyMathPathApp.jsx`: the Practice History line now also carries
`teacherView={readOnly}`, which is #1013's, beside file 9's own `historyEvents`. Both sides are kept. Its
other differences are the generated lists (the data map and the rules listing), as they must be on a new
base.

**Not checked:** the rest of file 9, and its generated lists against a fresh run of their scripts; a browser on this base; the first loads (the lane now
gives file 6 as +57 bytes on teacher Home, not 26: I did not measure it, and that number is the owner's
to approve); the two LATER files on this base; a full suite.

## Hundred-and-fifteenth round, 25 December: the second joined set, the joining

Asked by the integrator, as for #1013: only what the joining could have broken. Branch
`claude/pr-second-set-25-december`, head `92c7fee40ce2`, tree `4332f4695177`, on #1013's head
`6a770f227557`: 79 commits, 4 of them merges (sets A, C, E and the browser copies); blank-submit's nine,
row 641 and grades 6 to 8's eight lie under them in a line. Ledger from #1013's head 0. Lint 0.

### The fault: NOT YET

**Seven of set C's worksheet tests are red on the joined tree.** They are green on set C's own tree
`a5ff884e94` (38 of 38) and red from Join 2C on (31 pass, 7 fail), alone and one at a time:

| File | Test | It says |
| --- | --- | --- |
| `worksheetDrawsEveryPart.test.mjs` | what a student sorts, matches, chooses from and fills in is drawn | 89 questions (asks 91) |
| `worksheetPagesAsRead.test.mjs` | three tests "on all 171 sheets", and the root typed by its name | 165 sheets |
| `worksheetPrintsCards.test.mjs` | figures to match print every figure | 36 questions |
| `worksheetPrintsWhole.test.mjs` | a question answered in parts prints every part | 1852 questions in parts |

**Cause.** Blank-submit's patch 5 (`4c5d09c6e6`, 5-OWN-LESSON-QUESTIONS) removes
`teacher-import-jsons/algebra2-honors-module2/L1_Operations_on_Polynomials.json` and
`L2_Dividing_Polynomials.json` (68 files become 66) and puts our own lessons in `tests/fixtures/lessons/`.
Set C's tests read every built-in sheet from that folder and ask for fixed least counts. Neither part is
wrong alone. The mend is the lanes': set C's helper `tests/platform/helpers/builtInWorksheetQuestions.mjs`
can read our own test lessons too, as blank-submit made `recoveryCoverageReport.test.mjs` do. Lowering the
counts would loosen the tests.

### What is right

1. **Hand joins.** Join 6F is the automatic merge. Joins 1A, 2C and 3E differ from it only in five ledger
   files and the two Path release files. No ledger record is lost: the one that Join 3E dropped from
   `liveChallengeFunctions.js.json` is put back by the last commit. The last commit also puts one record
   in place of two where two parts meet (`intervalNumberLine.mjs.json`) and two in place of four
   (`pathReleaseManifest.generated.js.json`); the new words name both parts. `npm run release:path:build`
   on the head changes no file.
2. **`blankResponseMessage` in `liveChallengeFunctions.js`.** Two calls, the same lines as at the end of
   blank-submit's own series; set E's side had none.
3. **Clashes git does not show.**
   - Set A's Recovery and the blank rule: the blank refusal is in the Practice step of
     `runSectionRecoveryAction`. Set A's `submitRecoveryAnswers`, for Submit and for the turn-in at the
     close, does not pass through it, so a saved blank scores 0 there as set A says.
   - Late answers and the browser copies: the sign-out deletion removes only Firestore's own store, and
     holds back when that store has unsent writes. A student's waiting answers are in another database,
     `mathmaster-student-actions`.
   - The blank rules and the new tools: blank-submit's generated tests ask every registry tool in every
     mode, the switched ones included; all pass on the joined tree.
   - Set E's bank and grades 6 to 8's: the bank tests pass with the new counts (3,354 templates, 1,178
     families).
4. **Test names.** By my count 22 names are gone (the integrator's script says 21). Each has its
   replacement in the same file; the two I read by hand keep their counts of tests and assertions.

**Tests.** 851 files that name a file two parts share or that concern blank answers, the new tools, late
answers, Recovery, the browser copies or the bank: 10,576 tests, 10,563 pass. The 13 red: the 7 above; 5
in `anthropicProvider.test.mjs`, which the set does not change (my container sends requests through a
proxy; not run on the base); 1, the pull request history test, red on main in my copy.

**Not checked:** the parts themselves; set C against a question with a picture or a data display on a
printed sheet (the new pictures are Path questions behind switches that are off); the emulator groups; a
browser; a full suite.

## Hundred-and-sixteenth round, 25 December: the new student view's landing set on main `c87620a6588f`

Places lane at `30b5ff738`, `slice-patches/landing/`, 31 patches applied in order on main `c87620a6588f`.
Every sha256 and every tree matches the lane's README. Outside the ledger records, the 29 files I held add
and take exactly the same lines as on `a4b7a9b41`; 67 and 68 are new.

**Ledger.** 0 for each group against the group before, which is the order they land in. Measured from main
it is 0 after every patch of groups 2 to 4 and not 0 from patch 52 on (hunks with no box, recorded hunks
gone): a later group writes again the records of an earlier one. So each group passes only once the group
before is on main. The lane's "ledger 0 after every patch" holds in that sense, not from main.

**Switched-off build.** Built here with fixed stamps: main, after group 4, after group 9. Each is the same
as main by content, 813 files, 0 differing. First load within baseline on the end tree.

**The hand join in 41** (`tests/browser/newStudentViewBarText.mjs`): one line changes, the count of places
(`!== 5` in place of `< 4`); main's new root-size lines are untouched.

**`950-join.diff`.** #950's head `30b66369cfe4` merged with main stops at the two record files the README
names; main's taken for both and the diff applied gives `3d5ea4b77049`, the tree after 23.

**67, larger text once, the frame (SV-2e).** It takes out the new view's own large-text sizes from three
style sheets, since main now grows text at the page's root, and adds a browser check, `larger`. The check
passes on the tree after 68, laptop and phone: every word measured is 1.2 times its size. With one removed
rule put back (`.sv-up`), the check is red (1.27 and 1.43 times) and so is one platform test. Test titles:
two reworded into three, none lost. **TAKE.**

**68, larger text once, the question (05-G).** Three rules taken out of `studentQuestion.css`; nothing else
but a record. **TAKE, with a note:** with `.sv-q-dock`'s rule put back, the 16 platform tests that name
that sheet still pass, and the `larger` check does not open a question. Nothing would go red if the second
growth came back there.

**Not checked:** lint; the other browser checks on this main, the question's among them (the frame's 128
checks pass); the platform tests after each group (the lane: 387 of 387 on the end tree); a full suite.

## Hundred-and-seventeenth round, 25 December: Live Challenge files 1 to 13 on the second joined set

Live Challenge lane at `ce17d5f62`, `slice-patches/ready/`, files 1 to 13 applied with `git am` on the second
set's head `92c7fee40ce2`. All thirteen checksums and trees are in the lane's README table as I found them;
end tree `75f9d7295739`. Ledger against the file before: 0 for each; from the base over all: 0. Lint 0 on
the end tree. The lane says the owner has said yes to all (Q552 to Q554); I did not look those up.

**The lines.** Outside the ledger records, files 1, 3 to 7, 10, 11 and 12 add and take the lines I held.
File 2 differs in one test, `liveChallengeCarefulClock.test.mjs`: it now calls `drawLiveChallengeQuestion`
with that function's own arguments (`{ roomId, roundIndex, questionId }`), where the earlier cut guessed a
seed string. No program line differs.

**The four things the lane asked.**

1. **The careful clock and set E's draw.** There is one draw, `drawLiveChallengeQuestion`.
   `buildLiveChallengePublicQuestion` puts the drawn version in `solutionSink.issued`, and the round's
   opening times the round from that. For a second-chance round the draw repeats the original round's
   version, so the clock is timed by the version repeated. The rehearsed round reads the same field.
2. **The blank refusal on the student screen.** `reopenUnanswered` clears the waiting answer and says
   "Nothing was entered"; it sets neither "answered" flag, so the lane's "recorded" and "Round complete for
   you" lines do not show after a refusal, with a clock or without.
3. **`vite.config.js`.** Files 2 and 8 remove no line of the base's.
4. **File 12's four set-up sentences.** Each record is box a and names row 348 and that the sentence's other
   half is the fair-guessing switch's, off as shipped. That is true to the lines: the words change with the
   switch off.

**File 13, rows 76 and 381, new to me.** Three program files. The class screen's tag says the skill's name
("Solving linear equations") and "Level 3" in place of a code and a bare number; a standard with no short
name says "Standard 6.2A". A long name may wrap. A student's round result says "of the 4 who answered";
the count is of those who made an attempt (`participated: attempts > 0`), so the words are true. One caller.
Tests: 35 of 35 with the clock test; with file 13's two model files put back, 3 red. No test title removed.
A visible change with no switch. **TAKE.**

**First loads, gzip, names evened out, built here.** Base: sign-in 135,855, student Home 654,660, teacher
Home 768,666. After file 12: 135,854 / 654,754 / 769,044, so files 1 to 12 together add 94 to student Home
and 378 to teacher Home. After file 13: the same, so file 13 adds 0. Within baseline. The lane's table is
per file and in bytes before compression; I did not measure file by file.

**Not checked:** files 8 and 9 (not mine); a browser on this base, file 13's class screen among them; the
emulator; a full suite. The base is NOT YET by my round above, for seven worksheet tests that are not this
lane's.

## Hundred-and-eighteenth round, 25 December: the second joined set, mended

Asked by the integrator: the difference `92c7fee40ce2..692792e8d1e6` on
`claude/pr-second-set-25-december`, tree `d1b7a5b3fa03`. Two commits, 11 files, all under `tests/platform/`;
no program line and no test title changes. Ledger from #1013's head 0; `npm run lint` 0 on the mended head.

1. **`everyQuestionIn` takes several folders.** The helper is unchanged but for that. The ten callers name
   `teacher-import-jsons` and `tests/fixtures/lessons`. No other floor in those files moves.
2. **`worksheetPrintsWhole`, 812 to 802.** My own count, by raising the floor out of reach and reading what
   the test says: 1,624 parts with choices on set C's own tree, which is 2 x 812; 1,604 on the mended tree,
   which is 2 x 802. The floor is still the exact count, so it is moved with the lessons, not loosened.
3. **`worksheetPaperWords`, "old press".** Across both folders "press" comes twice: "The old press uses 7
   milliliters of ink", and "press Enter" in an instruction, which the pattern still catches. "new press"
   comes nowhere; the pattern lets it by too, which is a little wider than today's lessons need and still
   narrow.
4. **`choiceBoxKeysAreOptions`, grade 6 85 to 88 and grade 8 99 to 104.** Raised, and the test passes with
   them.

**Tests.** The ten test files changed: 75 pass and 9 fail on `92c7fee40ce2`; 84 of 84 on the mended head.
Every worksheet, answer key and printed-page test file: 130 of 130.

**My miss.** Nine tests were red on the head I read, not seven: `answerKeyAnswersEveryQuestion` and
`choiceBoxKeysAreOptions` were not in the files my first run chose. The Live Challenge lane named them.

**TAKE.** With this the joining of the second set has my word.

**Not checked:** anything beyond this difference since round 115; the emulator; a browser; a full suite.

## Hundred-and-nineteenth round, 25 December: the landing set at `211d1858c`, file 31's browser check

Places lane at `211d1858c`, in place of `30b5ff738`, same main `c87620a6588f`. All 31 patches applied in
order; every sha256 and tree is in the README as I found it. Ledger 0 for each group against the group
before.

**What changed.** The end tree of this cut and of the last differ in one file,
`tests/browser/newStudentViewQuestion.mjs`, by 5 added lines. No program line differs, so the builds I
compared in the round before stand. Files 41, 42 and 44 have the same added and removed lines; only line
numbers moved.

**File 31's check.** #1013 gives focus to the work's own heading when an example closes on work that takes
no cursor. The row that expected Hint (laptop) or Tools (phone) now expects the heading. A new row takes
the heading's mark off the page first and expects Hint or Tools, so the older fallback is still held.

- Run here on the tree after group 4, `--only="an example closed"`: 4 of 4, laptop and phone.
- With the heading taken out of `yourTurnFocus.js`: the two heading rows are red ("Hint", "Tools" got the
  focus), the two fallback rows stay green. 2 of 4.

**TAKE** for the change. My words of the round before stand for the rest: groups 2 to 4 TAKE, 67 TAKE, 68
TAKE with its note.

**Not checked:** the rest of the Question check (the lane: running); lint; a full suite.

## Hundred-and-twentieth round, 25 December: the rail's Submit when nothing is entered

Asked by the integrator: `692792e8d1e6..28507a816231` on `claude/pr-second-set-next`, tree `5510b7af0109`.
Two commits: two program lines, one test file, two ledger records. Ledger from #1013's head 0; lint 0.

**The change.** Blank-submit's patch 2 closes a tool's own Submit with `aria-disabled` while nothing is
entered, so that Tab still reaches it. The Work View rail copies that button and read only `disabled`, so
the rail's copy said "enter an answer first" and was not off.
`toolCheckButtonDisabled` (`src/tools/shared/toolCheckMirror.js`) now also reads `aria-disabled="true"`,
and the observer in `RegisteredToolWorkView.jsx` also watches that attribute.

**Does any tool's own Check carry `aria-disabled` for another reason?** I read every place the program sets
it. On a button the rail can copy (marked `data-primary-answer-action`, `data-mm-enter-action="submit"` or
`data-work-view-check`), only `useBlankSubmitRef` sets it, and that press goes nowhere. No such button is a
focus-safe button. And a focus-safe button says `aria-disabled` only while it is in truth unavailable, so
one would be rightly off, not wrongly.

**A loop?** No. The observer's `read` sets state only when the words or the off state differ from the
last (`sameToolCheck`), and it reads the tool's button, not the rail's. The rail's own button does take
`aria-disabled` when off (it is drawn with the focus-safe hook), which at most runs `read` once more.

**Also changed by the line, as it should be:** the rail's press now does nothing while the tool's button is
closed, where before it clicked a button that refused the click.

**Tests.** `workViewToolCheck` 6 of 6 and `blankSubmitSpendsNoTry` 14 of 14. With the mirror's line put
back: 1 red. With the observer's line put back: 2 red.

**TAKE.**

**One note, for the blank-submit lane:** the rail draws an action that is off as a button Tab skips unless
it already has the focus. So in Work View with nothing entered, a keyboard student now passes the rail's
Submit. Before, a press there said "Nothing is entered yet". The tool's own Submit is still reached and
still says it. Worth a look against patch 2's aim; it is not a fault of this change.

**Not checked:** the browser checks the integrator names (`matrixLabFeedback`, `toolDraftSyncSweep`); the
real screen; a full suite.

## Hundred-and-twenty-first round, 25 December: the third joined set, first part, the joining

Asked by the integrator. Branch `claude/pr-third-set-next`, head `449684382f2a`, tree `fcad931debb5`, on
the second set's head `28507a816231`: 25 commits in a line, no merge. Ledger from main `c87620a6588f` 0 and
from the base 0. Lint 0.

1. **Each part's lines.**
   - *Live Challenge 1 to 13.* The lane cut its files again at `d974ab974` after I read them. Applied by me
     on the base, that cut gives tree `0f468861d190`, which is the set's tree after its sixteenth commit.
     Against the cut I read (`ce17d5f62`), only files 1 and 13 differ, and only in two browser-test files,
     `liveChallengeProjectorEquation.mjs` and its page: one page load for the size in place of one for each
     equation. Run here on the set's head: every equation shown whole at five sizes (99 at 1024, 50 at each
     of the others). With file 13's tag put back on one line the check is red: "390: a long skill name
     pushes the question 73px out of its panel". **TAKE** for the two test files; sent to the lane too.
   - *The other parts* (question repair 1 to 4, EXACT-ENDS, the two Test patches, the dialog fix): I hold
     no copy of their lanes' files and did not compare them. The integrator checked their checksums.
2. **Test names.** 94 test files change. Four names are gone and each has its replacement in the same file:
   "seven triggers" is "eight triggers"; "Preflight previews AI prepared Classroom" is reworded; the two
   Rush rankings say "never the clock" and "never time" (row 348).
3. **Held results and question repair.**
   - A repair puts back a question with the same id in the same place, and whether a question is held is
     read from its section. So a repair's write to the lesson is not taken for a release.
   - The student deletion seed gains one record of each new kind, `grades/heldEvidenceEvents` and
     `grades/questionRepairCopies`; the account merge lists both.
   - **For the lanes, not a fault of the joining:** a repair empties each student's record on the question
     and keeps a copy; it does not touch evidence records. An answer given to the collapsed question that
     is held stays in `heldEvidenceEvents` and counts at the release, as one not held already counted
     before the repair. If the owner wants a repaired question's old answers out of the skill record, that
     is a change to the repair.
4. **The retry of a failed Test save.** Blank-submit's Test patch changes how an untouched tool is counted,
   behind its own switch that is off; it refuses no save. So the retry's "refused" state is not reached by
   a blank answer. The dialog fix adds three guards in `QuestionEngine.jsx` and meets neither.
5. **`firestore.rules`.** Fifteen lines: `heldEvidenceEvents` (read for the teachers who read
   `evidenceEvents`, never the student; no write) and `questionRepairs` in a list of server-only records.
   The district draft has the same two, with its district check as on `evidenceEvents`.
   `questionRepairCopies` has no rule of its own and falls to the last rule, which refuses all.
   `districtRequestCoverage`: 255 of 255 callables, 9 of 10 events wrapped, and the new names are listed.

**Tests.** 630 unit test files that name a file two parts change (or a part and the second set), or the new
records, rules, deletion, the save retry, the dialog fix or blank answers: 6,950 tests, 6,948 pass. The two
red are red on the base too: the pull request history test, and one in `lessonDraftFunction.test.mjs`
(outside requests; the set does not change the file).

**TAKE for the joining.**

**Not checked:** the parts other than Live Challenge against their lanes' files; the emulator groups, the
deletion and rules tests among them; any browser but the projector check; first-load bytes; a full suite.

## Hundred-and-twenty-second round, 25 December: two small ones from the integrator

**#1014, `28507a816231..a76f6c2ec6d0`, tree `696029594ccb`.** One commit, one file,
`tests/browser/teacherWorkflow/testInClassJourneys.mjs`, 7 lines added and none removed. In the usual view
it asks for six one-line tiles on a phone and none on a laptop, presses each open, and then reads what it
read before. Run here with my own harness: it passes. With the fold taken out of `LiveClassMonitor.jsx`
("the six are one line each: 0") three phone checks are red. **TAKE.**

**The third set, `449684382f2a..e88b05442d71`, tree `cc4bbafd5d65`.** Two commits.
`docs/commercial/data-map.md` is written again by its generator: 174 collections, 159 a district's.
`node scripts/generate-district-data-map.mjs --check` fails on `449684382f2a` and passes on the new head.
The second commit merges #1014's test change; it is exactly the automatic merge, and the test lines are the
same as in #1014. Ledger 0. **TAKE; my word of the round before stands on this head.**

**Not checked:** anything else on either head since my last rounds; a full suite.

## Hundred-and-twenty-third round, 25 December: #1015, three commits more

Asked by the integrator: `e88b05442d71..1d0c8fcc1c88`, tree `8ef06aa10ad9`, three commits in a line. Ledger
from the head before 0; lint 0.

- **WEEKLY-PATH-NAMES-LAST-FIRST.** Outside the ledger records the commit has exactly the lines of the patch
  I took (`c53d63677975…`).
- **NOT-SENT-YET beside the rest of `App.jsx`.** Its change in `App.jsx` is one more argument, `toastInfo`,
  in three calls. That is where a slip would not show in git, so I matched all five control creators it
  touches against their callers: each has one call in `App.jsx`, in the same order as its parameters, and
  the one test that calls a creator directly was changed with it. `toastInfo` is in scope there. The lines
  are far from Live Challenge file 6's leave-asks-first and from the question repair, which goes through a
  server call and not through these writes. `sayIfNotSent` passes the write through unchanged.
- **PRACTICE-NOT-CHECKED.** No file shared with another part of this set but `MyMathPathApp.jsx`, where git
  joined the lines without a stop.
- **The two joined ledger files** (`App.jsx.json`, `MyMathPathApp.jsx.json`): no record of the head before
  is gone.
- **Test names:** none removed; seven added.

**Tests.** Every platform test file the three commits change or that names a file they change: 545 files,
5,743 tests, all pass.

**TAKE for the joining.**

**Not checked:** NOT-SENT-YET and PRACTICE-NOT-CHECKED against audit nine's files; first-load bytes of the
three; a browser; the emulator; a full suite.

## Hundred-and-twenty-fourth round, 25 December: new student view groups 2 to 4 on the third set

Places lane at `20ead4e02`, `slice-patches/landing/`, files 21 to 47 applied in order on `1d0c8fcc1c88`.
Every sha256 and tree is in the README as I found it; end tree `5a133237ba62`. Ledger from the base 0.
Lint 0.

**What differs from the cut I took (`211d1858c`), outside the ledger records.** Files 21, 22 and 23 only.

- **File 21, `StudentNextHome.jsx`, two lines.** #1014 took away the button stretched over a list row and
  made the row open by its own click. The new Home's table row now has that click too: it opens the row's
  page unless the press is on a button inside the row. The class `svn-button--above` is gone from the
  action button. A keyboard still has the row's own two buttons.
- **File 21, `studentNextHome.test.mjs`:** one new test. 13 of 13. With the row's press removed: 1 red.
  With the button check removed: 1 red.
- **Files 22 and 23, `newStudentViewScreens.mjs`:** #1014's row check runs for Assignments and for Home,
  each also with rows placed as Safari does, beside the Home journeys.

**Browser, run here on the tree after 47,** the Screens check: 0 red; the row checks pass for Home and
Assignments both ways, and so do Home by keyboard and Enter on a row.

**Switched-off build.** Base and the tree after 47, built here with fixed stamps: the same by content, 825
files, 0 differing. First load within baseline.

**Tests.** The 8 platform test files the group changes: 97 of 97.

**TAKE** for groups 2 to 4 on this base; 46 and 47 are audit eight's.

**Not checked:** the other browser checks on this base (Question, Frame, SecureTest, BarText); the Home
row check with the click taken out, in a browser (the lane reports it red); files 51 to 92, not asked; a
full suite.

## Hundred-and-twenty-fifth round, 25 December: #1015, two tests-only commits

Asked by the integrator: `1d0c8fcc1c88..07714767a9ef`, tree `8ef84cfa0259`. Two commits, two files under
`tests/browser/`, no program line.

1. **`liveChallengeShellQa.mjs`.** The pattern was `of \d+`; it is `of the \d+ who answered`. It asks for
   more than before and matches only the new words (Q554). Not looser. I did not run this check.
2. **`teacherScreensA11ySweep.mjs`.** `checkDialog` takes one more option, `asks`. Without it nothing in
   the function runs differently. With it, after Escape the sweep demands that the question is shown with
   the dialog still open (`escape-asks`), that focus is inside the question, that Escape on the question
   goes back into the dialog with focus in it (`escape-stays`), and then, by the question's "Leave without
   saving", that the dialog closes (`escape-closes`, the check that was there before). So three checks are
   added and none is taken away.
   - **The marking is on one scene only,** the last step of the lesson review (`preflight`). The file has no
     other `asks:`.
   - Run here with my own harness, `--only=preflight --modes=light`: 62 checks pass, 0 findings, laptop
     and phone.
   - With the review's Escape made to close at once in `LessonPreflightModal.jsx`: 2 findings, "Escape did
     not ask before leaving unsaved work", laptop and phone.

**TAKE.**

**Not checked:** the sweep's other screens and the dark and forced-colours modes (the integrator: 62 of 62
in all three); `liveChallengeShellQa` run; a full suite.

## Hundred-and-twenty-sixth round, 25 December: SV-2h, late answers on the new Grades

Frame lane at `abeafd8335c0`, `slice-patches/SV-2h-late-answers-on-grades.patch`, `c96c8f1c17de…`. Base:
the places lane's landing set at `20ead4e02` on #1015's head `1d0c8fcc1c88`. I applied files 51 to 92 on
the tree after 47 for this; every sha256 and tree is in the README as I found it, and the tree after 92 is
`f3b77b7868c7`. After SV-2h: `50727c59072e`, as stated. Ledger against file 92: 0. Lint 0.

**The change.** `StudentGradesNext.jsx` reads the student's own waiting late answers with the hook today's
Grades uses (`useMyLateAnswers`) and the words today's screens use (`lateAnswerWords`).
`studentGradesView.js`: the row's one chip says "Waiting for your teacher" first, and only where the
words give a headline, which is where the work is closed and nothing is recorded. Then held, a Late Pass,
a Recovery, as before. In the open grade the sentence is shown; where the headline shows, the line that
would say why there is no grade is left out, so the two are not said together.

**The three things the lane asked.**

1. *The chip's order:* as stated. With the chip's line removed, 2 tests red.
2. *On graded work the sentence shows only in the open grade:* yes; the list and table carry only the chip,
   which graded work does not get. With the sentence removed, 1 red.
3. *The test that draws both Grades from the same data:* read. With the two lines let to show together, 1
   red. I planted three faults, not the lane's six.

**Tests.** The two changed platform test files: 34 of 34. No test name removed.

**Switched-off build,** built here: the tree after 92 and the tree after SV-2h are the same by content, 825
files, 0 differing; so is #1015's head against the tree after SV-2h.

**TAKE.**

**Not checked:** the browser check `newStudentViewGrades` (the lane: 139 of 139); the switched-on build's
bytes (the lane: +4 on Home); files 51 to 92 themselves on this base beyond their checksums and trees, which
the places lane has not asked me to read; a full suite.

## Hundred-and-twenty-seventh round, 26 December: late answers on the new Home

Screens lane at `385e4e7bd`, `slice-patches/late-answers-on-new-home/`, `cb7d47c050a2…`. Applied on landing
file 92 (tree `f3b77b7868c7`, built here in round 126): tree `9fa3b527559b`, as stated. Ledger 0. Lint 0.

**The change.** One new file of the new view, `StudentNextHomeWaiting.jsx`, loaded with Home's later
parts; three lines in `StudentNextHome.jsx`. It uses the hook and the words today's screens use. Nothing
under `functions/`, no rules, no stored data, no CSS.

**The three things the lane asked.**

- *(a) It listens only when some entry is frozen, then shows a row for any entry with waiting answers.*
  Today's Home does the same: it listens only for a student with closed work. An answer can only wait
  after its assignment closed, and the sentence is the one the assignment's own page shows. I take it.
  With the listener made to run for every student: 1 red.
- *(b) A recorded grade still gets a row, with no number.* The row says only the sentence, which is true
  whether or not a grade is recorded, and opens the page that shows the grade. I take it.
- *(c) Bytes with the switch on.* Both trees built here with the switch on: student first load 654,558 to
  654,599 gzip with file names normalised, **+41** (the lane says +39; our gzip settings may differ).
  Sign-in +0, teacher +0. Within budget. This is the owner's to say yes to, by number.

**Switched-off build,** built here: identical to the base by content, 825 files.

**Faults planted** (the two changed platform test files, 27 of 27 clean): listens for every student, 1
red; a row opens nothing, 1 red; no sentence, 2 red; an empty card drawn, 2 red.

**Browser,** run here: the Screens check, 114 pass, 0 red. I read the lane's laptop picture; I did not
drive the card by keyboard myself.

**TAKE once the owner says yes to the bytes.**

**For the polish lane:** in the card the rows' text starts a few pixels left of the heading above it, and
the row titles are set larger than the titles in the table just above.

**Not checked:** the card by keyboard and at 390 wide by my own hand; the lane's 3,192 related tests;
polish-screens; a full suite.

## Hundred-and-twenty-eighth round, 26 December: a CI job divided in two

CI repair lane at `48393c549`, `slice-patches/pass3-student-journeys-divided.patch`, `657de32a8941…`, on
#1015's head `07714767a9ef`: tree `7aea60c2e23a`, as stated. Three files: the workflow
`student-teacher-journeys.yml`, its test `pass3BrowserDriversInCi.test.mjs`, and one comment line in a
browser driver. No program file. Lint 0.

1. **The same 19 drivers, each once.** I parsed the workflow before and after and compared whole steps. The
   old job had 23 steps: checkout, setup, two harness starts, 19 drivers. The first half has those four and
   8 drivers; the second has the four and 11. No old step is in neither half; no step is new; only the four
   setup steps are in both; the order within each half is the old order. No other job of the workflow
   differs.
2. **Each half has its harnesses.** Both start the teacher harness and the accessibility App harness, once,
   before the first driver.
3. **The test.** No test name removed. The three table rows that named the old job now name the half that
   runs those drivers. The new test fixes each half's list and order, the limit at no more than 30, its own
   checkout and setup, and that no driver step is skipped or allowed to fail. 117 of 117. With one driver
   taken out of the second half: 1 red. With the second half's limit raised to 45: 1 red.
4. **`only` and the gate.** The new job's condition is the old one with its own name; the commas around
   the name keep `pass3-student-journeys` from matching the second. The only part of this workflow that CI
   calls by name is `every-question-renders`, and CI's gate needs the workflow as a whole, so nothing more
   is needed.

**TAKE.**

**Not checked:** the workflow run on GitHub; any driver run here (the lane: second half 11 of 11); whether
each half fits in 30 minutes, which only a run shows; the other 44 workflow-reading test files.

## Hundred-and-twenty-ninth round, 26 December: a second CI job divided in two

CI repair lane at `79e5efd47`, `slice-patches/polish-screens-divided.patch`, `00beeb3cdaeb…`, on the tree
of round 128 (`7aea60c2e23a`): tree `8426c14454f5`, as stated. The workflow, its test, and one comment
line in `scripts/lib/ciAreas.mjs`. No program file. Lint 0.

1. **The same 59 drivers, each once.** Parsed and compared by whole step, as in round 128. The old job had
   62 steps: checkout, setup, the teacher harness, 59 drivers. The first half has those three and 28
   drivers, the second the three and 31. None in neither half, none new, only the three setup steps in
   both, old order kept. No other job differs.
2. **Harness.** Each half starts the teacher harness once before its first driver; the old job used no
   other.
3. **The test.** No test name removed; 118 of 118. The rows that pin a driver to its job now name the half
   that runs it.
4. **`only` and the gate.** As in round 128: nothing more is needed.
5. **A floor on each half's count, not a list.** I tried what a list would catch. A driver dropped from the
   first half: 2 red. Dropped from the second: 2 red. Moved from the first to the second: 2 red. Run in
   both: 1 red. The rows that pin each driver to its job do the work, so the floor is enough.

**TAKE.**

**Not checked:** the workflow run on GitHub; any driver run here (the lane: 28 of 28 and 31 of 31); the
other 44 workflow-reading test files.

## Hundred-and-thirtieth round, 30 December: groups 5 to 9, and what I did not read in time

**This session did nothing from 26 December 02:10 UTC to 30 December 09:56 UTC.** Four messages of 26
December reached me only then.

- **The integrator asked me to read the joining of #1016** (head `331d9694e526`, tree `2a67e105fa8f`).
  **I did not read it.** #1016 merged on 26 December 08:03 UTC, before I saw the request. My word on #1016
  is only what I gave on its parts: groups 2 to 4 as cut on #1015's head (round 124). I gave no word on the
  joining, on the step move between the two CI jobs, or on TESTS-REACH-OUT, the Warm-Up fix and teacher
  settings step 1, which were other audits'.
- **The places lane asked me to read files 31 and 41 again** for the CI step move. Overtaken the same way;
  not read.

**Groups 5 to 9.** Places lane, `slice-patches/landing/` at `bbec2e6db` (the patch files are those of
`394505f03`), applied in order on `331d9694e526`. Every sha256 and tree is in the README as I found it; end
tree `5ca8fcfddf28`. Ledger of each group against the end of the group before: 0, five times. Lint at the
end: 0.

**Against the copies I took** (51 to 92 as cut at `211d1858c`, round 119; SV-2h, round 126; SV-4-6, round
127), outside the ledger records:

- **53:** the corner rule for the phone Home's "Hide" is `.svn-glance > .svn-prow + *` in place of
  `.svn-glance > .svn-button`, same declarations. In that card the row is followed by one element only, the
  Hide button, so it matches what it matched. The list of checks in `newStudentViewScreens.mjs` keeps
  #1014's row checks.
- **81:** the same list of checks, joined.
- **91:** `studentNextHome.test.mjs` uses the stand-in for Firebase, so it asks nothing outside.
- **93** is SV-2h byte for byte. **94** has the code lines of SV-4-6. **69** I had not seen; the README says
  audit eight took it, and I read it only to know what it is.
- Nothing else differs.

**Switched-off build,** built here: #1016's head and the tree after 94 are the same by content, 825 files.
First load within baseline.

**Note for the lane.** With the corner rule for "Hide" removed, the platform test `studentNextScreens`
(17 of 17) and the whole Screens browser check (114 pass, 0 red) stay green. Nothing holds that rule.

**It does not apply on today's main.** On `7ee7fe4b1e` the set stops at `52-SV-2b-grades.patch`. So this
TAKE is for the lines; the set needs cutting again, and I read the joins then.

**A thing I did on 25 and 26 December that I should say.** The lane wrote that from file 91 on, the
earlier `studentNextHome.test.mjs` called the live project's `getMyTeamsGrades`, with no sign-in. I ran
that test on trees after file 91 in rounds 126 and 127, with my container's network as it is. It reads
and does not write. I do not know whether my container's network let the calls out.

**Not checked:** the Screens check clean on this cut (the lane: passes; I ran it only with the rule
removed); the other browser checks; the bytes with the switch on; a full suite.

## Hundred-and-thirty-first round, 30 December: Plane Space, where each plane sits

Plane Space lane at `66cf97be5f`, `slice-patches/PLANE-SPACE-10-WORDS.patch`, `0cdc663c734e…`. Applied
after `PLANE-SPACE-9-STUDENT-WORK.patch` on `4be36a3b6949`: trees `2c8b61c475ac` then `ce2bb4427a03`, both
as stated. **I did not audit patch 9**; it is only the base here. Ledger from patch 9: 0. Lint 0. `PLANE_SPACE`
stays off and `PLANE_SPACE_FIT_FOR_GRADED_CHECKS` stays false; only the note above it is reworded.

**The change.** `planeSitsWords` says where one plane sits: where it crosses each axis and which axes it does
not cross, or, through the centre, the centre and one or two more points or a whole axis. Three uses in
`PlaneSpace.jsx`: after each equation in the picture's label, in every role; after "Plane B is chosen."
where how the planes meet is withheld; and after a move that adds, in what is announced.

**The lane's question: do the words describe the picture without saying how the planes meet?**

- *They are right.* I ran the function over every plane with x, y, z numbers from −4 to 4 and right side
  −9 to 9, 13,851 in all, and checked each sentence against the arithmetic: every crossing within a
  hundredth of the true one, "about" exactly where the number is rounded, every axis it "does not cross" or
  "holds the whole of" is one whose number is 0, every named point on the plane and not the centre. 0
  wrong. 70 shapes of sentence; none odd.
- *They fix the plane.* Three crossings, or the centre and what is named with it, are enough to place the
  plane, so a reader who cannot see has what the picture of that plane gives.
- *They say nothing of how planes meet.* The function is given one plane and nothing else. Its words are
  "crosses", "does not cross", "passes through the centre", "the point", "holds the whole of", "outside
  the box". The check's own list of telling words finds none in them.

So: yes to both, for what the words say.

**Faults planted** against `planeSpaceScreen`, run here on my own harness (clean: passes; `planeSpaceTurn`
and `planeSpaceFit` pass too): the chosen plane's words taken from the status line, red; the words taken
from the move's announcement, red; "A and B are parallel and never meet." added to each plane's words, red.

**Tests.** `planeSpaceMath`: 20 of 20. No test name removed.

**Switched-off build,** built here: the tree after 9 and after 10 are the same by content, 830 files.

**TAKE.**

**On lifting `PLANE_SPACE_FIT_FOR_GRADED_CHECKS`.** My yes covers what the words say. It does not cover how
they are heard: nobody has listened in a screen reader, and the label is now three sentences for each of
three planes in one go. The owner should know that before the switch is lifted.

**For the polish lane:** "…at 40, outside the box, the y-axis at 40, outside the box and the z-axis…" is
hard to follow by ear; the commas of the list and of "outside the box" run together.

**Not checked:** patch 9; a screen reader; a real Chromebook; 390 wide; `planeSpace` and `planeSpaceLesson`
checks; the emulator; a full suite.

## Hundred-and-thirty-second round, 30 December: #1016, read after it merged

Asked by the integrator on 30 December: read the joining and the CI step move as they stand on main
`7ee7fe4b1ead`; a fault found now is mended on the launch line. #1016: base `2b184350aae7`, head
`331d9694e526`, tree `2a67e105fa8f`. 16 commits in a line, no merge commit, so there is no hand-joined
merge to redo. Ledger from the base: 0. Lint on the head: 0.

**The new student view part, files 21 to 47 (12 commits).** I applied my audited copies (the cut at
`20ead4e02`, round 124) on the pull request's first parent, whose tree is the base's. They apply, and the
tree is `0692801708a2`, the very tree the pull request has after its commit for file 47. So these twelve
are exactly what I took, joins and all.

**The other three parts** (two tests no longer reach the live project; the Warm-Up fix; teacher settings
step 1) are other audits'. I did not compare them with those audits' files. Four files are touched both
by the places part and by a later commit: the student browser-gates workflow, `ciAreas.mjs`,
`newStudentViewFrame.mjs`, and the plan of what changes with every switch off. In each, git shows only
added lines side by side.

**The CI step move (the last commit).** By parsed YAML, whole steps compared: the question-frame check and
the frame check leave the end of `pass3-student-screens-2` (26 steps to 24) and are the last two steps of
`pass3-student-screens` (8 to 10), unchanged, each still with `if: !cancelled()`. No limit, condition or
other step changes. Driver steps in the file: 77 before, 77 after, none lost. The comment in
`newStudentViewFrame.mjs` names the right job. On today's main each runs once, in that job.

**Across the whole pull request** the teacher-journeys workflow gains one step and loses none.

**The 2 test names lost.** Both are replaced in the same place, and the new tests say the opposite on
purpose: "the top bar is not pinned" became "the top bar is the one pinned bar…", and "the top bar draws
only what today's identity bar lacks… no points chip and no account" became "the top bar is the frame's
one bar (slice 1c): … the points, the account…". That is slice 1c's design, in file 41, which I took. Not
a loosening by the joining. Both files: 19 of 19.

**Tests on today's main,** with no outside network: the 69 platform test files that read the workflows,
the CI areas, the data map or the first load (`lateAnswersOnResults` left out): 810 tests, 809 pass. The
one red is `testsAffected`'s "over past pull requests…", which has no pull-request history in my container.
`NEW_STUDENT_VIEW` is false on main.

**Finding: no CI job runs `tests/browser/newStudentViewScreens.mjs`.** On main `7ee7fe4b1ead` and on the
launch line no workflow has a step for it, and none ever had. `ciAreas.mjs` lists it under
`student-runtime-browser-gates` with the words "on the same harness", so a change to it starts that
workflow, which then does not run it. It is the check that holds Home, the Assignments list, the
assignment page and, since #1016, the press on a row that #1014 made necessary; 78 checks at #1016, 114
with the later files. It passes when run by hand (rounds 124 and 127). Until a job runs it, a change that
breaks those screens with the switch on goes green. Not a fault a user meets today: the switch is off.

**TAKE for the joining.** The finding is for the launch line.

**Not checked:** the three other parts against their audits' files; a build; a browser; the emulator; a
full suite.

## Hundred-and-thirty-third round, 30 December: CI runs the Screens check

CI repair lane at `2e52c8356`, `slice-patches/new-view-screens-in-ci/CI-RUNS-THE-NEW-VIEWS-SCREENS.on-launch-line.patch`,
`a6cb243e91f5…`, on the launch line's tip `af75ff2df5c7`: tree `725164a94294`, as stated. Three files: the
student browser-gates workflow, `ciAreas.mjs`, `pass3BrowserDriversInCi.test.mjs`. No program file.
Ledger 0. Lint 0.

- **The step really runs.** It is a plain step of `pass3-student-screens`, a job with no condition of its
  own, with `if: !cancelled()` like its neighbours. By parsed YAML the job goes from 11 steps to 12, the new
  one eleventh; no old step is gone or out of order; no other job and nothing at the top of the file
  differs.
- **It can fail the job.** Run here on that tree, the check starts its own server, 78 checks pass, exit 0,
  40 seconds. With the Assignments row's press broken in the program: 2 red, exit 1.
- **The test holds it.** 121 of 121. The step dropped: 2 red. `continue-on-error: true` on it: 1 red.
  `|| true` after its command: 2 red. Left to the nightly run only: 2 red. No test name removed.
- **The place and the minutes.** The lane says the job has run 14.7 to 16.0 of its 35 minutes on GitHub; I
  cannot see that from here. The check took 40 seconds on my machine, which fits the lane's 1 to 2.5
  minutes on a runner. A job already set up for a browser is cheaper than a new one.
- **`ciAreas.mjs`** now also starts the workflow for three files the check loads.

**TAKE.**

**Not checked:** the patch on the launch line with the other side's rows 02 to 45 (tree `4050d2247a4b`);
the workflow on GitHub; the job's real minutes; main; a full suite.

## Hundred-and-thirty-fourth round, 30 December: groups 5 to 9 on today's main

Places lane at `d9c3cde2d7d2`, `slice-patches/landing/`, files 51 to 94 applied in order on main
`7ee7fe4b1ead`. Every sha256 and tree is in the README as I found it; end tree `0acc51a4ea33`. Ledger of
each group against the end of the group before: 0, five times. Lint at the end: 0.

**Against the cut I took (round 130), outside the ledger records.** Line for line, added and removed, the
22 files are the same but for five new lines in file 53:

- **53, `newStudentViewScreens.mjs`:** a check that the phone Home's "Hide" is 8 to 14 pixels from the top
  and right of the grade's card. Run here on the end tree: the whole check, 115 pass, exit 0. With the
  corner rule removed: that check red ("top 123, right 300"), exit 1. This answers my note of round 130.
- **52 and 81, `newStudentViewFold.test.mjs`:** the same lines as before, beside main's own new lines. It
  passes.
- **71:** the same CI step, now the last step of `student-runtime-3` in place of `pass3-student-screens`.
  By parsed YAML across the whole set: `student-runtime-3` 12 steps to 13, `pass3-student-screens` 10 to 11
  (the Grades check, last), no step gone or out of order, no limit or condition changed, both new steps
  with `if: !cancelled()` and nothing that lets them fail.

**Test names.** Five removed from main to the end tree. They are the same five the cut I took removed, by
files 66, 67, 81 and 91, each replaced in the same file by a test of the changed behaviour (two folded
statements for one; a refused full-screen press now keeps its button and says so; larger text is no
longer the frame's own job since it grows at the page's root).

**Tests,** with no outside network: the 22 platform test files that read the workflows and CI areas, and
the fold test: 323 tests, 322 pass; the one red is `testsAffected`'s "over past pull requests…", which has
no pull-request history in my container.

**Switched-off build,** built here: main and the tree after 94 are the same by content, 830 files. First
load within baseline.

**TAKE, every group.** File 94 still needs the owner's yes to its bytes with the switch on (+41 by my
measure, round 127). The integrator told me today that the polish fixes lane cut groups 5 to 9 again on
the launch line and audit six took them; I have not compared that cut with this one.

**Not checked:** the other browser checks (Question, Frame, Grades, Places, BarText, SecureTest); the
bytes with the switch on, on this base; polish-screens; a full suite.

## Hundred-and-thirty-fifth round, 30 December: Plane Space, the picture in pieces

Plane Space lane at `be5c90bdda`, `slice-patches/PLANE-SPACE-12-PICTURE-IN-PIECES.patch`, `f20fa5e39375…`.
Applied after patches 10 (unchanged since round 131) and 11 on the tree of patch 9: trees `493d82bfd38b`
after 11 and `8ce44637a2ce` after 12, both as stated. **I did not audit patches 9 and 11.** Lint 0.
`PLANE_SPACE` stays off; the graded-checks switch is not touched.

**Ledger.** From the launch base over patches 9 to 12 together: 0. Measured from patch 11 alone it is 1
(one hunk of `PlaneSpace.jsx` without a box, one recorded hunk gone), and so is 11 measured from 10: the
records are cut for the set, not for each patch. If the patches land one at a time that matters.

**The change.** The picture's label is "Three planes in a box; plane A is chosen." The words on each plane
(patch 10's, unchanged) are items of a list that follows the picture, not drawn, which the picture points
at with `aria-details`. Where how the planes meet is told, a last item says it; where it is withheld there
is no such item. The list is not inside the status region, so a change does not read it all out again.

**Run here** on my own harness, 1366 by 768: `planeSpaceScreen`, `planeSpace`, `planeSpaceTurn`,
`planeSpaceFit` pass. `planeSpacePictureInPieces` 3 of 3; `planeSpaceMath` 20 of 20. No test name removed.

**Faults planted** against `planeSpaceScreen`:

- the "How the planes meet" item given to a role where it is withheld: red;
- the picture's name made to say how the planes meet: red;
- `aria-details` taken off the picture: red;
- the list given `hidden`, so no screen reader gets it: **stays green.** Only
  `planeSpacePictureInPieces`, which reads the source text, goes red (1 of 3).

**Note 1.** Nothing in a browser holds that the list reaches a screen reader. A change to how
`.mm-visually-hidden` hides, or anything else that takes the list out of what a screen reader is given,
would pass every check. A check that reads the browser's accessibility tree would hold it.

**Note 2.** The new comment in `PlaneSpace.jsx` says "after the screen audit of patch 10 heard nine
sentences in one go". Nobody heard them: I counted them in the label. The lane says the same of this patch.

**Switched-off build,** built here: the trees after 11 and after 12 are the same by content, 830 files,
and both the same as after 10.

**TAKE.** On lifting `PLANE_SPACE_FIT_FOR_GRADED_CHECKS` my word of round 131 stands as it was: it covers
what the words say, not how they are heard. `aria-details` is not announced by every screen reader; on one
that ignores it the student finds the list only because it comes next after the picture. Whether the one
on a school Chromebook does is not known to me.

**Not checked:** patches 9 and 11; a screen reader; a real Chromebook; 390 wide; `planeSpaceLesson`; the
emulator; a full suite.

## Hundred-and-thirty-sixth round, 30 December: the Places step moves job, on the trial line

Places lane at `455fa4cea731`,
`slice-patches/for-the-trial-line/NEW-STUDENT-VIEW-PLACES-CI-JOB-AND-HIDE-CORNER.patch`, `7465da43ae5c…`.
Base: the launch line at `b838b7303` with its own trial list, `slice-patches/launch-trial-other-side/` 02
to 53, applied in order. I rebuilt that here: tree `9316596a852a`, as the lane states. After the patch:
`b380044beb85`, as stated. I did not read the trial list's patches; they are only the base. Two files: the
student browser-gates workflow and `newStudentViewScreens.mjs`. Ledger 0. Lint 0.

- **The step move.** By parsed YAML: the Places step leaves `pass3-student-screens` (13 steps to 12) and is
  the last step of `student-runtime-3` (12 to 13), the same step whole, with `if: !cancelled()`. The other
  steps of both jobs keep their order; no limit or condition changes; taken as a bag, the file's 114 steps
  before are its 114 steps after. `student-runtime-3` has no condition of its own and sets up a browser;
  the Places check starts its own server.
- **The corner check.** The same five lines I read in round 134. Run here on this tree: the Screens check,
  115 pass, exit 0, 78 seconds. With the corner rule removed: 1 red, exit 1.
- **Tests,** no outside network: the 19 platform test files that read this workflow, the pass-3 drivers or
  the CI areas: 310 tests, 309 pass; the one red is `testsAffected`'s "over past pull requests…", no
  pull-request history here.

**TAKE.**

**Not checked:** the minutes of either job (the lane's figures are from one run in its container, and it
says so); the Places, Grades and Frame checks on this tree; the patch after 44 or 45, or with the CI
repair lane's Q746 patch; the workflow on GitHub; a full suite.

## Hundred-and-thirty-seventh round, 30 December: Plane Space, the status box

Plane Space lane at `bec5caaf1c`, `slice-patches/PLANE-SPACE-13-STATUS-BOX-HEARD.patch`, `31e41bfe8c20…`,
after patch 12 (unchanged): tree `580ca5ac3a5b`, as stated. Ledger from the launch base over 9 to 13: 0;
the lane has written down that the records fit the set and the patches land together. Lint 0. The switch
stays off; the graded-checks switch is not touched.

**The change.** In `PlaneSpace.jsx` the status box's heading and sentences are one paragraph, and the
heading ends in a full stop ("How the planes meet. ", "What you have built. ", "Where you are. "). Where
how the planes meet is withheld, the chosen plane comes first with its equation and where it sits, then
the other two equations. Still nothing there says how the planes meet. One CSS rule for the paragraph's
margin. The lane says this comes from listening with Orca; I did not listen.

**My two notes on patch 12.**

1. *Nothing in a browser held that the list reaches a screen reader.* `planeSpaceScreen` now reads the
   browser's accessibility tree for the picture, its list and the status box. The list given `hidden`:
   red. Given `aria-hidden`: red.
2. *The comment said "heard".* It says "counted".

**Other faults planted** against `planeSpaceScreen`, on my own harness: the heading without its full stop,
red; the chosen plane's equation left out of the box, red. Clean: `planeSpaceScreen`, `planeSpace`,
`planeSpaceTurn`, `planeSpaceFit` pass. `planeSpacePictureInPieces`: 4 of 4.

**The one assertion removed** asked that the box hold "Plane B is chosen." and where B sits. Its
replacement asks for the whole box, word for word in order. Stricter. No test name removed.

**Switched-off build,** built here: identical to the tree after 12 by content, 830 files.

**TAKE.**

**For the polish lane:** the box now reads "Plane B is chosen. Plane B: y + z = 0. …", the plane's name
twice in a row.

**Not checked:** a screen reader, by me; ChromeVox, by anyone; a real Chromebook; 390 wide;
`planeSpaceLesson`; the emulator; a full suite. Patches 9 and 11 remain unread by me.

## Hundred-and-thirty-eighth round, 30 December: Plane Space, the space after the heading

Plane Space lane at `675ff88e93`, `slice-patches/PLANE-SPACE-14-HEADING-SPACE.patch`, `fa242274ec3e…`, after
patch 13 (unchanged): tree `e8ebe1899281`, as stated. Ledger from the launch base over 9 to 14: 0. Lint 0.

**The change.** Two lines of `PlaneSpace.jsx`: the space after each heading of the status box moves from
inside the `<strong>` to just after it. The lane says a screen reader (Orca) dropped the space when it was
inside; I did not listen. The words drawn are the same.

**Tests.** The two pinned lines and the browser assertion are reworded for the space's new place, and the
browser check now also asks that a space follows the heading. `planeSpacePictureInPieces` 4 of 4. On my own
harness `planeSpaceScreen`, `planeSpace`, `planeSpaceTurn`, `planeSpaceFit` pass. Planted against
`planeSpaceScreen`: the space removed, red; the space put back inside the heading, red. No test name
removed.

**Switched-off build,** built here: identical to the tree after 13 by content, 830 files.

**TAKE.** Of the set, I have read 10, 12, 13 and 14. Not 9 or 11.

**Not checked:** a screen reader, by me; ChromeVox, by anyone; a real Chromebook; 390 wide; the bytes with
the switch on; the emulator; a full suite.

## Hundred-and-thirty-ninth round, 30 December: Plane Space, outside the box

Plane Space lane at `77da06de4b`, `slice-patches/PLANE-SPACE-15-OUTSIDE-THE-BOX.patch`, `68c7330bc966…`,
after patch 14 (unchanged): tree `8da08b012705`, as stated. Ledger from the launch base over 9 to 15: 0.
Lint 0. The lane's own full gate was still running when it asked and when I read; the patch file is the
one named.

**The change.** In `planeSitsWords` only. ", outside the box" no longer sits inside the list of crossings.
After the list comes one sentence naming the axes whose crossings are past the edge: "The x-axis crossing is
outside the box." or "The x-axis and y-axis crossings are outside the box." It comes before "It does not
cross …". This is the rewording my polish note of round 131 asked about; the lane says the owner said yes
(Q767). I have not seen that yes myself.

**Checked against the arithmetic,** here: every plane with x, y, z numbers from −4 to 4 and right side
−30 to 30, 44,408 planes, 29,040 of them with a crossing outside. The sentence names exactly the axes whose
crossing is more than 6 from the centre, "is" for one and "are" for more, once, and after the crossings.
0 wrong. A crossing at exactly 6 is inside, as before. The old form appears nowhere. My check of round 131
on the crossings themselves still gives 0 wrong of 13,851. No word about how planes meet.

**Tests.** `planeSpaceMath` 21 of 21. Planted: the edge counted as outside, 2 red; always "crossings are",
1 red; the sentence dropped, 1 red. Two pinned assertions are removed and replaced by the same assertions
with the new words. No test name removed.

**Browser,** on my own harness: `planeSpaceTurn`, `planeSpaceScreen`, `planeSpaceFit`, `planeSpace` pass.
With the sentence dropped, `planeSpaceTurn` is red.

**Switched-off build,** built here: identical to the tree after 14 by content, 830 files.

**TAKE.**

**Not checked:** the lane's full gate, which had not ended; a screen reader on these words, by anyone;
ChromeVox; a real Chromebook; 390 wide; the emulator; a full suite. Patches 9 and 11 remain unread by me.

## Hundred-and-fortieth round, 30 December: Plane Space, fit for one try

Plane Space lane at `1ca917f3eb`, `slice-patches/PLANE-SPACE-16-FIT-FOR-ONE-TRY.patch`, `b446dbc5558b…`,
after patch 15 (unchanged): tree `1733d92c50ad`, as stated. 10 files, +96 −78. Ledger from the launch base
over 9 to 16: 0. Lint 0. The lane's full gate was still running. The lane says the owner's yes is Q766, by
way of the integrator; I have not seen it myself. `PLANE_SPACE` itself stays off.

**The change, every program line read.** `PLANE_SPACE_FIT_FOR_GRADED_CHECKS` false to true, and the Plane
Space line of `toolCapabilities.js` `supportsAssessmentMode` false to true. In Pre-Flight: a new rule refuses
a Test section whatever the constant says; the unknown-role sentence lists Exit Ticket and Quiz. Nothing else
in `src` or `functions` reads the constant or the capability. The student's tool is not touched.

**What Pre-Flight now does,** checked here by calling it: Exit Ticket and Quiz pass; Test refused ("… in a
Test section. Plane Space is never on a Test. …"); a variant carrying a Test role is refused; an assessment
context refused; on a Test Cycle every role is refused, Exit Ticket and Quiz included.

**ONE CHANGE ASKED: hold the Test Cycle refusal with a test.** With `isTestCycleAssignment` taken out of the
rule, `planeSpaceTeacherSide` and `planeSpaceRegistration` stay 21 of 21 green. The test's own comment says
"an assessment context, and a Test Cycle", and only the context is asserted. Before this patch an Exit Ticket
or Quiz section on a Test Cycle was also stopped by the one-try rule; after it, the Test Cycle rule is the
only thing stopping them (shown here: rule removed on this cut, Exit Ticket and Quiz pass; on the cut before,
they were still refused). The rule itself is right today. The gap was there before for Review and Corrections.

**Can a student learn how the planes meet, in an exit ticket or a quiz?** Driven here on my own harness, both
roles, Build it and Turn the planes, before and after Submit, reading the page's text, its hidden text, and
every `aria-`, `title` and `data-plane-space` attribute:
- before Submit: meeting "withheld", no dot, no count of letters alone;
- after Submit: no result line, no tick or cross, the tool locked, meeting still "withheld", no dot; the app
  says "Your answer is saved. You will see whether it is right when this activity's results open.";
- the only words my search caught are "Turn the view right" (a view button) and "No x: this plane runs
  parallel to the x-axis" (about one plane and an axis, not about two planes);
- the sounds are a tick on a change and a move sound on a move; neither depends on how the planes meet;
- in practice the same driver sees the meeting words, the dot and the result line, so the search does catch them.
A Section Recovery runs its questions with feedback held to the end (`SectionRecoveryRunner.jsx`), which is
the same withheld path; I read that and did not drive a Recovery.

**Tests.** Plane platform 60 of 60, plane tools 62 of 62. Three test names reworded to say the new
behaviour, none lost; the assertions under them now say pass where they said refuse, and the Test stays
refused. Planted: Test rule removed, 5 red; Plane Space capability left false, 2 red; assessment-context rule
removed, 1 red; Test Cycle rule removed, 0 red (the change above).

**Browser.** `planeSpaceScreen` and `planeSpaceTurn` pass on the flipped tree. Note: those checks drive
practice, an exit ticket and a test, not a quiz; the quiz I drove myself. Adding `quiz` to their lists would
hold it.

**Switched-off build,** built here: identical to the tree after 15 by content, 830 files. Budget passes.

**TAKE WITH ONE CHANGE.**

**Not checked:** the lane's full gate; grading and stored data (audit ten has that side); a Section Recovery
in a browser; what a student sees after results open, where verdicts are meant to show; a screen reader, by
me; ChromeVox; a real Chromebook; 390 wide; the emulator; the signed-in live app; a full suite. Patches 9 and
11 remain unread by me.

## Hundred-and-forty-first round, 30 December: Plane Space, fit for one try, second cut

Plane Space lane at `10e773531d`, the same file name, `5478c9b90b99…`, after patch 15 (unchanged): tree
`591b7b138136`, as stated. The first cut (`b446dbc5558b…`, round 140) is replaced. Ledger from the launch
base: 0. Lint 0. The lane's full gate was still running.

**Against the first cut,** tree to tree, read whole: one comment in `toolCapabilities.js` with its ledger
box; `quiz` added to the two role lists in `planeSpaceScreen.mjs`; one new test of 24 lines. No program line
differs but the comment. No test name removed.

**The new test** builds a Test Cycle both ways the app knows one, and asserts every role, Build and Turn, no
role named, and a variant that becomes the tool are each refused with the Test Cycle sentence; and that the
same sections on a plain assignment pass. Planted here: the rule removed, 1 red; the rule narrowed to the
Test section alone, 1 red. Plane platform 61 of 61.

**Browser.** `planeSpaceScreen` passes on my own harness, now driving a quiz as well.

**Switched-off build,** built here: identical to the tree after 15, 830 files.

**TAKE.** What round 140 found on the student's screen stands: no program line the student meets differs.

**Not checked:** as round 140; the other three browser checks were not rerun on this cut.

## Hundred-and-forty-third round, 30 and 31 December: the record of step 1 of the launch line

Asked by the integrator. The release line's page `slice-patches/STEP-1-FOR-THE-OWNER.md` (branch
`claude/lane-after-release-set`, head `ca7dc16a5`) could not find an audit's TAKE for some parts of step 1.
The code is `f3d3a3201`, tree `0c52cf6225a2`, checked out here; the switch ledger from main `666581f98` to it
is 0, run here.

**How each row was made.** Every audit lane's page (two to eleven, and the numbered track audits), the lead
page and `docs/commercial/owner-decisions.md` on `claude/district-platform-phase2` were searched for the
part's patch sum, commit, tree, pull request number and name. Where a TAKE was found, the file or commit the
audit names was fetched and compared with the commit on the line: every added and removed line, in order.
"Equal" means none differs. "Equal but for ledger records" means the only lines that differ are in
`docs/plans/switch-ledger/`, where the release line joined two sides' records. I did not read these parts
again; the TAKE is the named audit's, not mine.

| Part | Sum, or commit on the line | Where taken, or my own verdict | Line against what was taken | Owed |
| --- | --- | --- | --- | --- |
| D. CI repairs 981, 980, 979, 976, 973, 975, 977, 953 | `f60cb1fee480`, `18e69c228faf`, `14fcf628cd41`, `c3959a658277`, `1f4e95b08736`, `6a4f07ec3591`, `e97f23a6b4ec`, `b089b106018d`; line `abebbc8640` to `70ce63052d` | Audit seven's page, row "Eight test-and-check pull requests as one set", `slice-patches/ci-set` at `bd3b0ab2a`: **TAKE** | Equal, all eight | From that row, not seen closed: #977's guard, loaded before main's guard, does not fail the test that tried; for #953 the owner's yes to the Playwright cache and the server log is to be named |
| D. CI repair 16, the timer by its new name | `663371e6521e`; line `5baf686db6` | No page names it. **Mine: TAKE.** One line of one test, following set H's rename to `settleStep`; 5 of 5 pass on the line; with the call taken away, 1 red | read on the line | nothing |
| G. Accessibility, 947 | `fc7289bc4e92`; line `2dd2e9d6a6` | Audit six's page, table of `slice-patches/december-24/` at `2b60f7cd266f`, row "Accessibility gaps, #947": **TAKE**, "Nothing owed" | Equal | nothing |
| M. A lab named by its lesson, 987 | `622cde434684`; line `3eaf3daf66` | The same table of audit six, row "Server: a lab is named by its lesson, #987": **TAKE** | Equal | From that row: its functions release is a separate yes, after the count script has run |
| I. Shared device, 1 to 4 | line `2aeed9956d`, `80b5ca66b4`, `7d9202efbc`, `ae444c18cd` (files `71a8627a653a`, `14ede3ae4014`, `625bd135381e`, `a03f264e54dc`) | Audit four's page, "What a shared device keeps after a sign-out, both parts", `claude/lane-support-records` at `ffcd9a6d9`, tree `2982d1a2a`: **TAKE, nothing owed**; its four rows are commits `348659b93`, `c7dd2d652`, `67106c561`, `ffcd9a6d9` | The four commits against the four on the line: 2, 3 and 4 equal; 1 equal but for one ledger record file (`src/App.jsx.json`) | nothing |
| J. Lesson classes saved in steps, 1 to 6 | `487cc1db3b15`, `5442a7a4f107`, `f50992884f5e`, `abaa2ded2bfc`, `2263694bfb74`, `7a5d8ca9d8f2`; line `990728bfaf` to `3c8f879e29` | Audit nine's page, "A teacher's lesson and another teacher's class, cut again on `54ecf00dc`: TAKE", end tree `6a64ad838201`; and "On R4's head … with a seventh patch … TAKE … nothing is owed now". The page names the tree, not the sums: the lane's six files (`claude/lane-last-three-switches`, `slice-patches/stepped-save-on-next-main/`) applied here on `54ecf00dc` give `6a64ad838201` | Equal, all six (and 7, `150963167bdf`) | nothing |
| N. Teacher settings, 01 to 06 | `5fbaa34c2a74`, `eeeb625d1af7`, `275f6d24e202`, `fbf1a92c7ce5`, `1fe55f2863fc`, `addb10a40a60`; line `7e63d3548a` to `ec0c99ba8f` | Audit nine's page, "Teacher settings, one series for the pull request, on the joined next main: TAKE", folder `teacher-settings-on-next-main`, "All six sha256 values match its README … Nothing owed". The page gives no sums; the README it names lists these six and the end tree `a0937ba79950` | 01, 02, 05, 06 equal; 03 and 04 equal but for one ledger record file each | nothing |
| O. The demo's own screens, 1 and 2 | `177417b202d8`, `d7ef9fa8afaf`; line `b64e2d4df7`, `5832f74dac` | Audit eight's page, "Demo district patches 6 to 11, recut on R2's final commit (`claude/lane-demo-district-rehearsal` at `1eafd117a`): TAKE", "All six checksums match the README". The README there lists these two as patches 6 and 7 (and 3 to 6 of the line as 8 to 11) | Equal but for ledger record files (one in 1, three in 2). 3, 4 and 6 equal; 5 equal but for one ledger record file | nothing |
| U 02, 03. First day 01, the vite switch line | lane `b7df0209a70b`, `32743edb2f54`; joined `4fddd221508d`, `238e2b7ab2be` | Audit two's page: "**CONFIRMED: TAKE once the owner says yes.**" | Equal | the owner's yes (the launch README names Q740 for the bytes) |
| U 04, 05, 06, 07. First day 03, 04, 08, 09 | lane `afc90ec31027`, `4f020f7ca818`, `5fa1d371d0e9`, `b2b48c0db59b` | Audit two's page: "**TAKE, each, once the owner says yes**" | Equal, each | as above |
| U 08. First day 10 | lane `31bc8e02a023` | Audit two's page: "**CONFIRMED: TAKE.**" | Equal | nothing |
| U 09. Lightweight 01c, 01b, 02, 03 | lane `4dcbc1ef23ad`, `5068f4ac7e55`, `2368440f5650`, `eb2c59e98655`; joined `4d5e3fcdbd29` | Audit three's page: "Each TAKE stands" for the four, and "Track 4 on the launch line: trial file 09 is right. CONFIRMED", which names the joined file itself | The joined file equals the line's commit `8c247a482d` | nothing |
| U 11. New district set-up screens, off | lane `93b6c87aa15c`, `512f8d9f4431`; joined `3c8cf7972e48`; line `151b35a31d` | **No audit page found.** The lane's own page (`docs/handoffs/lanes/new-district-setup.md`) says "Audit one … **TAKE, switched off**" for these two sums; no branch holds a page of audit one | The lane's two files together equal the line's commit, 1,263 lines | **Mine: TAKE, switched off** (below). With its two switches on it is not judged by me |
| U 12. Held own numbers keep the answer | lane `f4f4d0c823c2` | Audit two's page: "**CONFIRMED: TAKE.**" | Equal | nothing |
| U 13. Blank submit, inequality rewrite | lane `95e9757c70fc` | Audit two's page: "**TAKE**, once CI's own browser job is green" | Equal | that browser job, if not yet seen green |
| U 14. Path bank regression tolerance | lane `f08f0574a3c7` | Audit two's page: "**CONFIRMED: TAKE**, once the lane's run is green" | Equal | that run, if not yet seen green |
| U 15, 16. Two chance failures, tests only | lane `e2aec1a8308f`, `58072d77b664` | Audit two's page: "**TAKE**", each | Equal | nothing |
| U 17. Ledger records joined for 11 | `275094b231db`; line `a578ae300e` | No page names it. **Mine: TAKE.** Three ledger record files and nothing else; the ledger over the whole of step 1 is 0, run here | read on the line | nothing |
| A. Audit four's row with both TAKE and TAKE WITH CHANGES | `6fd17fdb4b29` (script `322bbf44bdc3`, page `d260e6615c50`) | The row is "Readiness lines 12, 19 and 22, second cut": script and prompt TAKE, page TAKE WITH CHANGES. **It is not about step 1:** its four files are on `claude/lane-last-three-switches` only, and none of them is in `f3d3a3201`. It names `2e15628c9e26` only as a tree the script was run on. The small set's own rows on that page are "the six patches … TAKE, each of the six" and "on the moved base … TAKE; the earlier verdicts carry over" | nothing to compare | nothing for step 1. For the lane: the one correction to that page, if it is ever used |
| C. First sign-in and set-up codes | line `8d6e5ac260`, `854a8afbac`, `316d6652d0`, `ebbb6a2852` | **No written TAKE found** for any of the four commits, their trees or their functions, on any page. `owner-decisions.md` (Q673 to Q675) says of the first two: "with audit six, TAKE WITH CHANGES on its first cut, a third cut in test; reported by message only". Audit six's page does not hold it. The track 7 audit's page says "No verdict has been given" | read on the line | **Mine: TAKE WITH ONE CHANGE** (below), and one point to settle before the set-up codes switch is turned on |

### C. A student's first sign-in, and set-up codes: TAKE WITH ONE CHANGE

Four commits on the line, read whole on `f3d3a3201`: every line under `functions/` and `src/`, both servers
and both sets of screens (`8d6e5ac260`, `854a8afbac`, `316d6652d0`, `ebbb6a2852`). `firestore.rules`,
`storage.rules` and the indexes are not changed by them. Set-up codes are off as shipped: the switch is a
record only the server writes, and only the administrator's function turns it.

**What it does, as read.** A student with a PIN must type it to connect a Google account, unless the school
Google address on the roster is the one signing in. A student who uses Google can choose a first PIN only
after the teacher presses Reset PIN, and a reset is good for seven days. A student in no class is told to
ask their teacher, and no class code fits them. Reset PIN and Unlink Google end the student's sessions and
are written to the audit list. Wrong student IDs typed with one class code are counted for that code. With
set-up codes on, each student has a code of their own, stored only as a hash, good once, until its last day,
and only while the student still has the teacher it was made for.

**Run here, on the line's code:**
- the first sign-in suite on the Firestore and Auth emulators: 39 of 39;
- the same journey in a real browser against the real rules: exit 0, 32 checks, none failed;
- 26 platform test files nearest these commits, outside addresses blocked: 309 of 309;
- two test names changed, both reworded in place; 41 added.

**Faults planted, each against the emulator suite: 8 of 8 red.** Connecting Google never asks for the PIN
(4 red); a first PIN for a student who uses Google is not refused (3); a student in no class sets up with any
class code (2); a set-up code still works after the teacher changes (1); a set-up code never runs out (1);
a reset does not end the PIN sessions (2); a set-up code used to connect Google works again (1); any teacher
makes codes for any class (1).

**THE ONE CHANGE, seen with everything off as shipped.** On the "connect my Google account" form the box
"Code from your teacher" is no longer required, and its help says "If your teacher gave you none, leave this
empty." While set-up codes are off the server always needs the class code: a student who follows the help is
refused with "That class code does not look right." The label is the owner's (Q676); the help sentence is
right only while set-up codes are on. Say it only then, or word it so it is true in both.

**One point to settle before the set-up codes switch is turned on.** It does not arise while the switch is
off. Shown here with a short test on the emulators, then removed. The detail is with the integrator by
message, not on this page.

**Notes, not conditions.**
- Someone holding a class code can pause that class's first set-ups for ten minutes by typing a hundred
  wrong IDs. The teacher's page says a new code ends the wait.
- For the polish lane: when a reset or an unlink is done but a session could not be ended, a district
  administrator's page (off) would read "The PIN was reset, but … Press Reset PIN again. Nothing was changed."

**Not checked:** the whole suite on these commits; Google's own sign-in; the live project; a page left open
for an hour after a reset (the Auth emulator does not refuse it; the suite reads the account's record
instead); 390 wide; a screen reader; the printed slips on paper.

### U 11. A new district's set-up screens: TAKE, switched off

`151b35a31d`, equal to the lane's two files. It changes no file under `functions/`, no rule and no workflow.
- **Off:** built here before and after, 744 files, none differs by content; first load the same to the byte
  (133,891 / 629,857 / 759,171).
- The 23 platform test files it touches, on the line's code: 208 of 208. One test name reworded, none lost.
- Every new line I read in `SignInAccess.jsx` and `App.jsx` is behind one of its two build switches. I did
  not read the rest of its 1,263 lines one by one, and did not drive it with the switches on: that is owed
  before either switch goes on, and the lane's page says audit one did it.

**Not done in this round:** I ran no whole suite on `f3d3a3201`: only the ledger and the runs named above.
Equal lines show the line carries what an audit took; they do not show that the parts still work together,
which is the release line's own full run.

## Round 144, 31 December: the two mends to first sign-in (records lane)

Both files fetched from `claude/lane-support-records` at `ba45fbe9e1`, sums checked, applied here on the launch
line at `a3d74e2c1d` (tree `889640d1dd81`, whose `src/` and `functions/` equal `f3d3a3201`). Both trees rebuilt
and equal to the lane's. Every hunk read.

**0001, the help under the code box: TAKE.** It answers my one change of round 143. The help now ends "No code?
Ask your teacher.", true with set-up codes on and off. One line of `src/LoginScreen.jsx`.
- Its test, `tests/platform/loginCodeHelp.test.mjs`: 1 of 1; with the old sentence put back, red.
- The new words are seen by students with everything off: they wait for the owner's yes, as the lane's page says.

**0002, a student's first sign-in and who may set it up: TAKE.** It answers the point of round 143 that I sent
to the integrator by message; by the integrator's word nothing more of it is written here. One file,
`functions/classroomFunctions.js`: a block of steps is moved into one place, unchanged word for word, and run
earlier only while set-up codes are on. With set-up codes off, as shipped, it runs where it always did.
- The emulator suite on the mended tree: 40 of 40. With the server mend taken out: 39 and 1 red, the new test.
- My own short test of round 143, run again on the mended tree, then removed: every answer is now the one it
  should be. With set-up codes off the answer I tried is as before.

**Both together.**
- Switch ledger from main `666581f98`: clean at each patch.
- Lint: exit 0. Test names removed: 0; added: 2.
- Built here before and after: 744 files, two differ by content (the page's script and the manifest), which is
  the help sentence. First load is smaller: 133,825 to 133,814, 628,896 to 628,888, 758,378 to 758,371. No byte
  added. Within the budget.
- The first sign-in journey in a real browser against the real rules: exit 0, 32 checks, none failed.

**One note, sent to the integrator by message, not a condition.**

**Not checked:** the whole suite and the lane's 2,513 platform tests (the lane's run, not mine); callable
isolation; 390 wide; a screen reader; the live project.

## A standing step from 23 December: workflow files must parse and keep their jobs

From the integrator, after a step name with a colon and a space reached a landing file unseen (invalid YAML: the
whole workflow would not have loaded). **For every patch that touches `.github/workflows`: after applying, parse
each changed file with a YAML parser and confirm no job is lost against main.** I do this from now on and say so
in each round.

Done once over everything I still hold, 23 December: 305 different trees from my audits (every patch I have
applied since the first round that is still tagged here), 6,100 workflow files parsed with the repository's own
YAML library, each compared with the main it was cut on. **No file fails to parse; no job is lost.** By name, the
recent ones that touch a workflow:

| Patch | Workflow | Jobs | Steps |
| --- | --- | --- | --- |
| LC-DEMO-02 recut | `student-teacher-journeys.yml` | 24 to 24 | 155 to 156 |
| LC-DEMO-06 recut | the same | 24 to 24 | 155 to 156 |
| COUNTDOWN-IN-ITS-BOX | the same | 24 to 24 | 155 to 156 |
| Polish batch seventeen, four joined | the same | 24 to 24 | 155 to 159 |
| ROW-236-233 second cut | the same | 24 to 24 | 156 to 157 |
| The places lane's 27 | `student-runtime-browser-gates.yml` | 10 to 10 | 105 to 109 |

**Not covered:** trees I no longer hold; whether GitHub itself accepts each file (a parser proves the YAML, not
every rule of the workflow format); whether a new step runs and passes in CI.

## Polish notes

- College and Career at 390 wide: the page is 1px wider than the screen (391 in 390). The browser check lets it pass. (Fifty-fifth round.)

- New view, a closed last question at 1366 by 768: "Continue to your results" is on the screen twice at once, in the side column and in the gold milestone card. (Seen in the fifty-fourth round.)
- Same screen: the "Question complete" chip sits half under the lesson strip at the top of the work.

Raised only; none holds a patch.

| Screen | What a person sees | Why it reads unfinished |
| --- | --- | --- |
| A question, tablet or zoomed laptop (05-C) | Two ways out at once, "‹ Home" in the top bar and "←" in the strip under it | The same door twice, a row apart |
| A question, laptop (05-A) | The strip's way out is a bare arrow with no word | Every other control in the strip has its word |
| A question with a calculator docked (05-A) | A sliver of "Hide task" shows above the tools column | See change 2 |
| A question at 200% zoom (05-A) | The strip's section name is hidden under "Previous", and "More" is squeezed to "M" | See change 3 |
| Live Challenge setup, careful clock on (LC-19) | "Time per round: 45 seconds" above a line saying each question gets the time it needs | The choice names seconds no round runs |
| A question, laptop (05-D with 05-A) | Two "Full screen" buttons at once, one in the top bar and one in the strip under it | The same control twice, a row apart |
| A question at 250% zoom (05-E) | More's panel runs 32 pixels below the window until it is scrolled | The last line looks cut off |
| A Recovery question, full screen (slice 6) | No "Exit full screen" anywhere | See slice 6, change 1 |
| The Test Cycle page, laptop (slice 6) | A narrow card in the middle of a wide page; My Path beside it fills the width | Two places of one app at two widths |
| A Recovery, phone, opened or left (today's view too) | Focus is on the page, not on the heading | Not this slice's; the same today |
| Grab the Graph at 200% zoom | The k box shows "1.5" cut off at its right edge | A number box too narrow for its number |
| Live Challenge, full-screen Rush, laptop (SV-6-5 with the frame) | An empty white corner where the rail was, left of "‹ Grades" | The bar looks as if something failed to draw |
| Live Challenge round on a phone (today's view too) | A "2 Recovery opportunities" notice covers the game's title, score and Sound button while the clock runs | A notice about other work over a timed game |
| Larger text, new view (A11Y-M with 05-G) | The rail and top bar grow about 1.45 times, the question 1.2 times | One setting, two sizes |
| Full screen refused, laptop (SV-2g) | After a mouse click the words "Full screen is not available here" stay over the corner of the first card on Home until the student clicks elsewhere; Escape does not take them away | A message with no way to dismiss it but moving on |
| Plane Space, Turn the planes, 390 wide (Plane Space 3, switch on) | The picture scrolls off above the buttons that turn it | A student cannot watch the plane turn while pressing the buttons |
| An assignment opened from Home or its page, new view (the same before SV-4-4) | After Enter on Continue, keyboard focus is on the page itself, not on the question | A keyboard user starts from the top of the page each time |
| "This screen could not load" and "MathMaster was just updated" (today's too) | The message appears with focus left on the page; one Tab reaches its button | The message does not take the keyboard to its own button |
| An assignment opened before its code has arrived, new view (SV-4-4; the question's code does it today) | The whole app, bar and rail included, is replaced by "Loading your MathMaster workspace…" | A short wait looks like the app starting over |
| Plane Space, the teacher's preview of Turn the planes in the real lesson, 1366x768 | The last 10 px of the "For the teacher" note sit under the bar of support buttons when the tool is scrolled up under the app's bars | twenty-fifth round |
| Live Challenge, "Offline — reconnecting…" on a phone (after OFFLINE-WORDS-CLEAR-OF-BUTTONS) | The line covers no word now but still lies across the bottom outline of "Sound on" and "Back to Home" | thirtieth round |
| A question opened from the Overview by keyboard, today's view (the same before ROW-232) | After Enter on a question's button, keyboard focus is on the page itself, not on the question | thirty-first round |
| Teacher, My Course Tests at 390 wide (the same before ROW-519) | The student table and the Live proctor monitor run off the right edge; "No secure exam sessions yet" is cut off | thirty-third round |
| Teacher, a Test on hold (after ROW-519) | The red box still shows a tick and "The secure blueprint is published" under "Cannot be assigned while it is on hold": a passed check inside an error box | thirty-third round |
| Student, a closed exit ticket at 1366x768 (today's view) | "Go back to Classwork Q1 (not answered)" is on the screen twice, one above the other | thirty-fifth round |
| Teacher, the question editor's card for an old Honors question | Still says "A vetted no-AI Honors replacement is not yet available" and "the vetted recipe for its concept": program words ROW-518 took out of Review | thirty-third round |
