# Assignment making and the Library: patches for audit

**25 December, 16:14 UTC: `APPROVED-TWELVE-TOGETHER` replaces `GATED-SET-ON-EDITOR-TWO`; see the lane's page.** Before that: **read this first. Everything that can still land is cut on main `bbd2fce5a9fd`:** `EDITOR-TWO-TOGETHER` (has the owner's yes), then `GATED-SET-ON-EDITOR-TWO` on top of it (waits for the owner), and `HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE` apart (server release). Hashes, trees and questions are at the top of the lane's page. `REPAIR-PAIR-TOGETHER` replaces `REPAIR-IMPORT-KEEPS-SECTION` and `LEDGER-REPAIR-PAIR-TOGETHER`. **On main already, or withdrawn, do not land:** `APPROVED-ELEVEN-AFTER-954`, `EDITOR-THREE-TOGETHER`, both `ASSIGNMENT-MENU-*`, all four `REVIEW-*`, `OLDER-LESSON-WORDS`, `EXIT-TICKET-TIMING-ENDS`, `LEDGER-EXIT-TICKET-PAIR-TOGETHER`, both `PACING-*`. Everything below is history.

**The owner's yes, 24 December: twelve patches have it, nine wait; the tables are at the top of the lane's page (docs/handoffs/lanes/polish-fixes-assignments-library.md) and replace any "waits" below.** Rows 53, 342 and 547 go in as one file, `EDITOR-THREE-TOGETHER` (`c5e46b44e995e7a726e27f2f069909346bb5e0da1b970f3acfb8a9b79621768d`, main `5083a3cd6aac`, tree `19e786584b84`, ledger 0): the three patches' own commits with their one shared ledger record joined. Run in full on `498674247c56`, tree `84d87ad2ea25`: platform suite 22,557 run, 22,555 passed, 0 failed, 2 skipped; 38 of 38 emulator suites; 20 of 20 plain checks. **On main `df50a21a8c9c` every patch applies with the same sha256; trees on the lane's page.**

**STOP, 24 December, 14:55 UTC: do not land the eleven beside polish set A** (`after-962/A-FILES-1-TO-4.patch` of the polish fixes lane), which already carries nine of them. Only `EDITOR-TWO-TOGETHER` (rows 547 and 342) is not in set A. **It is cut on the firm base:** `bd043224ca1d`, base `0ebb7031917e`, tree `cf50f2fe72f7`. See the top of the lane's page.

**The file as run:** `APPROVED-ELEVEN-AFTER-954.patch` (`c18d77790cea`, base `45f9341d7e24`, tree `efe09ce41900`); audit two takes it. Run in full: platform suite 23,036 run, 23,034 passed, 0 failed, 2 skipped; 20 of 20 plain checks; 7 of 7 browser jobs; first load 0, −4 and −4 bytes. To leave row 156 off, stop after commit 20 of 22, tree `4082bc3c39da`. It replaces the earlier joined files (eleven, nine and ten), which are in this branch's history. **Do not land** `PACING-PLAIN-WORDS`. See the top of the lane's page.

**Three HELD drafts from the coordinator's walk, 24 December,** base `45f9341d7e24`, none has the owner's yes: `HELD-INSPECTOR-SAYS-WHAT-IT-COMPARES` (`d050a20457d1`, row 16, O69, TAKE), `HELD-PLANNED-SKILLS-ARE-NAMED` (`51556cd2e3db`, base `8397800f19fe`, row 21, O70, cut again after a red, TAKE; its full suite is still owed), `HELD-CASE-REVIEW-QUESTION-KINDS` (`aea48957a333`, row 29, O71, TAKE). **Row 29 and a new tool:** its test goes red when a tool it does not know is switched on, such as Gate Rider or The Balance. Whichever lands second adds the tool's name to `src/components/teacher/caseReview/questionKind.js`.

**Every patch here changes what a teacher sees today, so each needs the owner's own yes before it merges** (box (a) in the switch ledger; there is no switch). None touches a rule or an index, and only `HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE` touches a server function. Each stands alone on its base, but `EXIT-TICKET-BACK-UNTIMED` goes on top of `EXIT-TICKET-TIMING-ENDS`; apply with `git am`.

| Patch | Walk row | What a teacher sees change | Kind |
| --- | --- | --- | --- |
| `ASSIGNMENT-MENU-FITS` | 32 | An assignment's ⋮ menu opens where the most of it can be seen: all sixteen actions in a window 768 high, at the usual text size. **In a shorter window, such as 600 high, Archive and Delete still need a scroll.** Before, 6 to 10 actions were hidden. | looks |
| `ASSIGNMENT-MENU-EDIT-QUESTIONS` | 32 | The menu says "Edit Questions", not "Repair Center / Edit Questions". | **words: waits for the owner's yes** |
| `REVIEW-FIRST-BOX-QUIET` | 28 | The first box of the review is quiet grey for a lesson with no pictures, or few. It was red, or yellow. | looks |
| `REVIEW-FIRST-BOX-WORDS` | 28 | The same box no longer tells a teacher to have the AI rebuild a good practice. | **words: waits for the owner's yes** |
| `PACING-PLAIN-WORDS` | 156 | Curriculum Pacing says "Parts in the course" and "How far ahead, in parts". | **words: waits for the owner's yes** |
| `REVIEW-ASKS-FIRST` | 12, half | The review opens on the title, folder and dates, then the classes. Two panels of advice move from the first step to the last. No word or check changes. | layout |
| `OLDER-LESSON-WORDS` | 44 | A lesson with no course says so in plain words when a teacher tries to edit it. | **words: waits for the owner's yes** |
| `REVIEW-TITLE-ONCE` | the lead's page, together tester | The review of a Library lesson says its title once, not twice. | a repeat removed |
| `EXIT-TICKET-TIMING-ENDS` | from the Balance lane, by the lead | Taking out a lesson's last exit ticket question turns its timing off and says so. Before, another question was locked and timed in its place, and nobody was told. | behaviour, and **words: waits for the owner's yes** |
| `EXIT-TICKET-BACK-UNTIMED` | audit three's point, by the lead | A save that puts an exit ticket back while its timing is off says that students can open it at any time, and where to turn the timing on. | **words: waits for the owner's yes** |
| `HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE` | the same fault by another road | **HELD: a draft.** Upgrading an assigned copy with "Retire flawed question only", when that takes out its last exit ticket, turns the timing off and says so. | behaviour, a server function, and **words: waits for the integrator, then the owner's yes** |
| `PASTED-QUESTION-KEEPS-ITS-SECTION` | F6 of the together tester, by the lead | A question repaired by pasting an AI's reply stays in its section. A reply that names another section is refused, and why a reply was not taken shows under the Paste button. | behaviour, and **words: waits for the owner's yes** |
| `REPAIR-IMPORT-KEEPS-SECTION` | the lead's yes, 03:45 UTC | The Repair Center's import refuses a reply that names another role or section, in the same words, with the question's number. | behaviour, **waits for the owner's yes** |
| `LIBRARY-FILTERS-SAID` | F55, P55 of the accessibility review | Nothing to see. A screen reader hears which filter is on and how many lessons are left; the dead "·" button is a mark. | what a screen reader hears |
| `HELD-LIBRARY-OPENS-ITS-LESSON` | P49, F56 of the accessibility review | **HELD: a draft.** Pressing a lesson in the Library opens that lesson in Assignments, not the top of the list. | behaviour, and new words: **waits for the owner's yes.** It no longer touches `TeacherWorkspace.jsx` |

| Patch | Base | sha256 | Tree it gives |
| --- | --- | --- | --- |
| `ASSIGNMENT-MENU-FITS` | `870b3d781` | `c6cbdd515e64738cc06011fd3d29970eba4f0b7ed372f882bd80061babbed3de` | `6328e111c6364c532f650da3d1600cc32aeb319b` |
| `ASSIGNMENT-MENU-EDIT-QUESTIONS` | `870b3d781` | `fe26a2397e74b08ae36c271bdcecbe950547468bbd5706c5df233367bbd17d4c` | `70a12a463f50b837cb9b40a0f8ea44cf31305498` |
| `REVIEW-FIRST-BOX-QUIET` | `870b3d781` | `f613ec960deb34dd827f8d6a02f5a8352fd572accc562464c1264e219113186a` | `f107b91c76303c59d4b3ab47567aae5661ebe623` |
| `REVIEW-FIRST-BOX-WORDS` | `870b3d781` | `c8b54a4b7a7fa7eaada4d686baee4dde948cc67235cca1e14b70d2e5667e1acd` | `b1a7d163099291b1d42315f3f00d7db1b1b42210` |
| `PACING-PLAIN-WORDS` | `870b3d781` | `dcaa79376df054e74ca9b8733c93d3beca724890878ff6fd016c3edb34d7d26b` | `f273387676d8fd8d7ff74bac81bbfb0cd81bb015` |
| `REVIEW-ASKS-FIRST` | `44403d0d1` | `2fc0674915e51cde0fecc75db3e8a48e4328854786ca6603ff024a9964a07f10` | `94886d05394db9d88d8803dbbaec8e386595fe06` |
| `OLDER-LESSON-WORDS` | `870b3d781` | `e3ec1512ebf347ecc0aa2001bfc87be7a55473f58d64a07ff604673397386ab6` | `db066fb5e64a01e5376a67fffeb92501f7cd2957` |
| `REVIEW-TITLE-ONCE` | `44403d0d1` | `e367349e20952124c22d615f3d8975bc3607ee851edcd537081f424231e3b30c` | `7826125dcd3dbe6e7f43eda6d2787d75c8ddad8c` |
| `EXIT-TICKET-TIMING-ENDS` | `06dfdc163` | `864c9a38683a55e7a1c9dbfec26bc58dbff9bbea2760efb919fe8d270f7104d0` | `1c0f5a8766aad850b703586be492623a8f311441` |
| `EXIT-TICKET-BACK-UNTIMED` | `44403d0d1` with `EXIT-TICKET-TIMING-ENDS` (tree `7d862e310da7`) | `2d3fe252e63eab0f1ff2e5bbce483ca4fc1395327b981cf48ce78ef2c3d4624e` | `da4bb647041df908adf9051529198fab7c152b87` |
| `HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE` | `44403d0d1` | `5c376d7314e69fec5d3c4d0f16165dcb86a2328a1d6717c42a84b5630f304ecf` | `8fc68202acd4dcdc5f5cad7ac2eb8dfea0f1db2f` |
| `PASTED-QUESTION-KEEPS-ITS-SECTION` | `44403d0d1` | `cc5b33397b99454985fcfc9721139dc4b1d4c9df6dd9a29626bc22a9f11cbe85` | `68c65220cbd77a46fe26ad603ebf306318a45a32` |
| `REPAIR-IMPORT-KEEPS-SECTION` | `44403d0d1` with `PASTED-QUESTION-KEEPS-ITS-SECTION` | `d1f79850bc56836cd7afca50ac7af0c8151ff25bbbc608d3116ed35cb75749c1` | `19567d5bdb7d0189856b27dd2bbf1f2fc98bd9a2` |
| `LIBRARY-FILTERS-SAID` | `e9327740c` | `627bef8f9b88aaca0aa761a609e4840095371b7c96451693fb5296260548505d` | `79f6d7232a6189809d204a417348e544b10efef8` |
| `HELD-LIBRARY-OPENS-ITS-LESSON` | `e9327740c` | `d13bec4af4388c8756c22ff5b4d70c065295e60cf4e5baa98714dbd362a7df03` | `508cdced90478023a3d17ed666bcae452749f485` |

`870b3d781` is main (tree `64b45191617c`). `b73bf72a2` is #901's branch, as the lead asked for that file. It changes one line, in a place neither #901 nor #923 touches, and its product change also applies on main alone (its ledger record does not: #901 creates that file).

**Two pairs meet.** The two menu patches, and the two first-box patches, change different lines of one product file and merge there without a conflict. Each pair adds the same new ledger record, so the second of a pair conflicts in that record only: keep every entry.

**On main `06dfdc163` (tree `27839cff8fbb`):** the seven patches cut on `870b3d781` apply cleanly, one at a time. `REVIEW-TITLE-ONCE` still needs #901 first.

**Re-cut on main `44403d0d1` (tree `217716fa846d`), 23 December, by the lead's order:** the five rows above that say so. Old patch against new, line for line: every added and removed line in products, tests and notes is the same in `REVIEW-ASKS-FIRST` and `REVIEW-TITLE-ONCE`, and in `EXIT-TICKET-BACK-UNTIMED` but for one test line that audit three asked for; only their ledger records were made again. `PASTED-QUESTION-KEEPS-ITS-SECTION` and `HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE` changed for audit one's points as well; each part below says how. The other seven patches apply cleanly on this main as they were. `REVIEW-TITLE-ONCE` is on main now, not on #901's branch: when #901 lands its ledger record will meet this one.

**What the runs below were on:** the student's screens for the paste, the paste in the question editor, the Repair Center and the upgrade screen were all done again on the final cuts on `44403d0d1`. `EXIT-TICKET-BACK-UNTIMED` was seen on its cut on `06dfdc163`, whose product lines are the same.

**The repair pair on screen, on its final cuts and main `2e9ff54b9927`:** driven again behind the sealed rig, 23 December, 06:50 to 06:56 UTC, at 1366 by 768; what was seen is on the lane's page.

**On main `2e9ff54b9` (with #929):** all fifteen apply by plain `git am` as they are, each checked alone (`EXIT-TICKET-BACK-UNTIMED` and `REPAIR-IMPORT-KEEPS-SECTION` on the one they sit on), with the ledger at 0. The two Library patches together meet in one ledger record: the second needs it joined by hand, every entry kept.

## Read this first: the fonts

CI draws in DejaVu Sans and Liberation Sans; these containers drew in Inter until 23 December, 14:27 UTC. What fits, wraps or is in sight is counted only where it says "CI's fonts".

- **ASSIGNMENT-MENU-FITS, measured again in CI's fonts** on main `0d0883f236ff`, windows 1440 and 1024 wide, 768 high. Main without it, journey M: exit 1 at both widths, six actions cut off (Force New Classroom Post, Move to Folder, Duplicate, Pause, Archive, Delete). With it: exit 0 at both.
- **PASTED-QUESTION-KEEPS-ITS-SECTION, measured again in CI's fonts:** the refusal is wholly in sight under the Paste button at 1366 and at 1024 by 768, and nothing covers its last line. ![The refusal](pictures/pasted-question-refused-ci-fonts.jpg)
- **Retaken in CI's fonts:** the five pictures of the six new cuts. **Still in Inter:** every other picture below.

## On main `498674247c56` (24 December, 00:53 UTC), the base now

#964, #925 and #926 landed. Three patches no longer apply by plain `git am` and are cut again; **the other eighteen, the two joins and `EDITOR-THREE-TOGETHER` apply as they are, hashes unchanged.**

| Re-cut | sha256 | Was | Tree | What moved |
| --- | --- | --- | --- | --- |
| REVIEW-ASKS-FIRST | `213087a69938e5247b0d4145c7c20391a493ed5186829e36eaa289d7b96062ab` | `bc55a033d922` | `f770d58d4ee8` | Its place in the file. No product or test line differs |
| LIBRARY-FILTERS-SAID | `e361a3d1669f029c6ceaa2647764a8c345df099dd1631e4459415c1d3cc8cb2b` | `627bef8f9b88` | `0d94bc65ecdd` | The ledger record. No product or test line differs |
| HELD-LIBRARY-OPENS-ITS-LESSON | `b33371b554ee3f2859ae95cfefba16f21346a77699e408343122db9781192a92` | `6805efceefd8` | `c2f485af3bf2` | **Code**, for the new teacher view: below |

**HELD-LIBRARY-OPENS-ITS-LESSON.** #926 hides the line "Filtered from Library" in the new teacher view, which shows the filter in two boxes. This patch says "Opened from Library · not given to this class" on that same line. In the new view it still says so, without the folder, and without a second "Clear filter" while the boxes show their own. The Library's Repair Center button is answered there by #926's own line at the top of the screen, so the list no longer moves past it. The classic view is as before. Two tests more; six breakages, one at a time, each turned a test red. **Not yet seen on a screen in the new view.**

**All twenty-one joined:** tree `a9959cd7f051`, `ledger:switches` 0; 1,784 of 1,784 platform tests in the 186 files that name a file of ours. Joining needs two stale rows of `workspaceAssignmentActions.js` taken out.

Columns: patch, tree, ledger, `switchLedger.test.mjs`.

| Patch | Tree | | |
| --- | --- | --- | --- |
| ASSIGNMENT-MENU-FITS | `8c413fbf47f2` | 0 | 0 |
| ASSIGNMENT-MENU-EDIT-QUESTIONS | `217aa5de1ce9` | 0 | 0 |
| REVIEW-FIRST-BOX-QUIET | `e71f818a5acf` | 0 | 0 |
| REVIEW-FIRST-BOX-WORDS | `efffaa7a6fc1` | 0 | 0 |
| PACING-PLAIN-WORDS | `6181473fb5f8` | 0 | 0 |
| OLDER-LESSON-WORDS | `f7e163c660ec` | 0 | 0 |
| REVIEW-TITLE-ONCE | `5dae525b50e7` | 0 | 0 |
| EXIT-TICKET-TIMING-ENDS | `101518dcbde3` | 0 | 0 |
| EXIT-TICKET-BACK-UNTIMED | `912345a04c23` | 0 | 0 |
| HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE | `106ff8c19043` | 0 | 0 |
| PASTED-QUESTION-KEEPS-ITS-SECTION | `faab063cdeb8` | 0 | 0 |
| REPAIR-IMPORT-KEEPS-SECTION | `766722251e37` | 0 | 0 |
| HELD-EDITOR-SHOWS-THE-QUESTION | `3db1627d225c` | 0 | 0 |
| HELD-CLIPBOARD-REFUSED-IN-WORDS | `0b98b206671c` | 0 | 0 |
| HELD-REPAIR-SAYS-WHAT-CHANGED | `7322d30c4634` | 0 | 0 |
| HELD-REPAIR-CENTER-PLAIN-WORDS | `97f3b2237005` | 0 | 0 |
| HELD-EDITOR-COUNTS-QUESTIONS | `a8c3bee95091` | 0 | 0 |
| HELD-EDITOR-NAMES-GRADE-EXPORT | `ca5b493d90ac` | 0 | 0 |
| REVIEW-ASKS-FIRST | `f770d58d4ee8` | 0 | 0 |
| LIBRARY-FILTERS-SAID | `0d94bc65ecdd` | 0 | 0 |
| HELD-LIBRARY-OPENS-ITS-LESSON | `c2f485af3bf2` | 0 | 0 |
| EDITOR-THREE-TOGETHER | `84d87ad2ea25` | 0 | 0 |
| the exit ticket pair with its join | `565323330f41` | 0 | 0 |
| the repair pair with its join | `5e17ebc5203b` | 0 | 0 |

## On main `5083a3cd6aac` (23 December, 19:27 UTC), the base before

#901 (a teacher sees their own classes) changed 40 files, and five patches share a file with it. **In all five the code applies on main's file as it is; only the ledger records clashed.** They and the exit ticket join are re-cut from main's records with ours added. No product or test line differs from the cut before, and none of them touches a line #901 changed or a class list. **These six apply on `5083a3cd6aac` and later only; the hashes further down are the cuts before.**

| Re-cut | sha256 | Was | Tree |
| --- | --- | --- | --- |
| REVIEW-ASKS-FIRST | `bc55a033d92263bfa7369c69496522a156bf45441e6db3e6616a9cdfe3f8c2ec` | `d37b66c0333a` | `cb8b71a80236` |
| REVIEW-TITLE-ONCE | `43c23a6a2379c1b6427dcba63d4ca61c2f214f9d8b6a8deee9bf7fd0533170ed` | `dcf2fcae8952` | `50f046042355` |
| EXIT-TICKET-TIMING-ENDS | `06b166a781464343d50d13452285291f313f1af66f6225466c50957e098914cb` | `bd7687ecd7ad` | `2610d1b09d96` |
| EXIT-TICKET-BACK-UNTIMED | `b341b76b59897511d963bb080b2d722d2e368c136aec9c139c1358e665e623d5` | `190d66b0698a` | `60dd1767703b` |
| LEDGER-EXIT-TICKET-PAIR-TOGETHER | `cca1ca3b8d013f790ed806be59bfbf7d1016375d255eaf13c111ade5aaf6e1c9` | `f4850f7d4555` | `4f0153980d1c` |
| HELD-LIBRARY-OPENS-ITS-LESSON | `6805efceefd8887848727d94d0940d384c5f361ac53ef82f0e9867525ca93d84` | `9b1d4eb99148` | `fcf619f5ceac` |

The other fifteen patches and the repair join apply as they are. Every patch, columns: patch, tree, ledger, `switchLedger.test.mjs`.

| Patch | Tree | Ledger | Test |
| --- | --- | --- | --- |
| ASSIGNMENT-MENU-FITS | `585b1d2d4b75` | 0 | 0 |
| ASSIGNMENT-MENU-EDIT-QUESTIONS | `8ed75d11121e` | 0 | 0 |
| REVIEW-FIRST-BOX-QUIET | `7dc664311aeb` | 0 | 0 |
| REVIEW-FIRST-BOX-WORDS | `cf9184886d94` | 0 | 0 |
| PACING-PLAIN-WORDS | `3add5a896934` | 0 | 0 |
| REVIEW-ASKS-FIRST | `cb8b71a80236` | 0 | 0 |
| OLDER-LESSON-WORDS | `022d2b273bc3` | 0 | 0 |
| REVIEW-TITLE-ONCE | `50f046042355` | 0 | 0 |
| EXIT-TICKET-TIMING-ENDS | `2610d1b09d96` | 0 | 0 |
| EXIT-TICKET-BACK-UNTIMED | `60dd1767703b` | 0 | 0 |
| HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE | `293e0aec4964` | 0 | 0 |
| PASTED-QUESTION-KEEPS-ITS-SECTION | `d53a39741b92` | 0 | 0 |
| REPAIR-IMPORT-KEEPS-SECTION | `c32bf329f1cd` | 0 | 0 |
| LIBRARY-FILTERS-SAID | `ddd9ae78d69e` | 0 | 0 |
| HELD-LIBRARY-OPENS-ITS-LESSON | `fcf619f5ceac` | 0 | 0 |
| HELD-EDITOR-SHOWS-THE-QUESTION | `66786842f43a` | 0 | 0 |
| HELD-CLIPBOARD-REFUSED-IN-WORDS | `74f431da19a6` | 0 | 0 |
| HELD-REPAIR-SAYS-WHAT-CHANGED | `be1019201c94` | 0 | 0 |
| HELD-REPAIR-CENTER-PLAIN-WORDS | `7dd27013a329` | 0 | 0 |
| HELD-EDITOR-COUNTS-QUESTIONS | `134bfc7420ad` | 0 | 0 |
| HELD-EDITOR-NAMES-GRADE-EXPORT | `d9b4b5b745ae` | 0 | 0 |

With their joins, against main itself: the repair pair `eb078bb4235a`, the exit ticket pair `4f0153980d1c`, `ledger:switches` 0 for both. All twenty-one with both joins: tree `dfa160d014e5`, `ledger:switches` 0, and 1,724 of 1,724 platform tests that name a file of ours, #901's `teacherScreenClasses` and `feedbackReleaseHold` among them.

## On main `7ce89961f5ce` (23 December, 19:13 UTC), the base before

#951 (step credit) changed 18 files, none of them ours. **Every patch applies as it is; no hash changes.** Columns: patch, tree, ledger, `switchLedger.test.mjs`.

| Patch | Tree | Ledger | Test |
| --- | --- | --- | --- |
| ASSIGNMENT-MENU-FITS | `ef3b4aa1fa83` | 0 | 0 |
| ASSIGNMENT-MENU-EDIT-QUESTIONS | `167c5f9bd954` | 0 | 0 |
| REVIEW-FIRST-BOX-QUIET | `203d7281dd08` | 0 | 0 |
| REVIEW-FIRST-BOX-WORDS | `66c348f780e2` | 0 | 0 |
| PACING-PLAIN-WORDS | `169a17201178` | 0 | 0 |
| REVIEW-ASKS-FIRST | `2cd8f0268753` | 0 | 0 |
| OLDER-LESSON-WORDS | `5645deb8d0ce` | 0 | 0 |
| REVIEW-TITLE-ONCE | `46c3e01b58c9` | 0 | 0 |
| EXIT-TICKET-TIMING-ENDS | `2c3cf1b0913a` | 0 | 0 |
| EXIT-TICKET-BACK-UNTIMED | `96af4efa0fb2` | 0 | 0 |
| HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE | `d1d4c5750cad` | 0 | 0 |
| PASTED-QUESTION-KEEPS-ITS-SECTION | `16c5425a32c2` | 0 | 0 |
| REPAIR-IMPORT-KEEPS-SECTION | `c5b69dc6b582` | 0 | 0 |
| LIBRARY-FILTERS-SAID | `04930c66f064` | 0 | 0 |
| HELD-LIBRARY-OPENS-ITS-LESSON | `5d427ef34031` | 0 | 0 |
| HELD-EDITOR-SHOWS-THE-QUESTION | `26cd40af4d8d` | 0 | 0 |
| HELD-CLIPBOARD-REFUSED-IN-WORDS | `bf1d0703cdbf` | 0 | 0 |
| HELD-REPAIR-SAYS-WHAT-CHANGED | `85504ff90c80` | 0 | 0 |
| HELD-REPAIR-CENTER-PLAIN-WORDS | `c53a396814e0` | 0 | 0 |
| HELD-EDITOR-COUNTS-QUESTIONS | `5184c403f401` | 0 | 0 |
| HELD-EDITOR-NAMES-GRADE-EXPORT | `79c168a28ba3` | 0 | 0 |

With their joins, against main itself: the repair pair `eaef3decbc6d`, the exit ticket pair `a60e0d0feb8a`, `ledger:switches` 0 for both. All twenty-one with both joins: tree `846a0e6a8bf4`, `ledger:switches` 0, the test 0.

## On main `716113f5d045` (23 December, 18:02 UTC), the base before

#949 (odd root powers) changed two shared marking files, neither of them ours. **Every patch applies as it is; no hash changes since the re-cut below.** Columns: patch, tree, ledger, `switchLedger.test.mjs`.

| Patch | Tree | Ledger | Test |
| --- | --- | --- | --- |
| ASSIGNMENT-MENU-FITS | `57a931dbef41` | 0 | 0 |
| ASSIGNMENT-MENU-EDIT-QUESTIONS | `e4a245bf1413` | 0 | 0 |
| REVIEW-FIRST-BOX-QUIET | `9d418a37230d` | 0 | 0 |
| REVIEW-FIRST-BOX-WORDS | `578042f44544` | 0 | 0 |
| PACING-PLAIN-WORDS | `9ff48ca41dfb` | 0 | 0 |
| REVIEW-ASKS-FIRST | `c447202607fa` | 0 | 0 |
| OLDER-LESSON-WORDS | `f648f513332e` | 0 | 0 |
| REVIEW-TITLE-ONCE | `1b4095212db5` | 0 | 0 |
| EXIT-TICKET-TIMING-ENDS | `a630a30763ea` | 0 | 0 |
| EXIT-TICKET-BACK-UNTIMED | `b958ead291ea` | 0 | 0 |
| HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE | `56b67aef2b02` | 0 | 0 |
| PASTED-QUESTION-KEEPS-ITS-SECTION | `121717bfaaa0` | 0 | 0 |
| REPAIR-IMPORT-KEEPS-SECTION | `6eb1f3c1a7d8` | 0 | 0 |
| LIBRARY-FILTERS-SAID | `34c57d4fb088` | 0 | 0 |
| HELD-LIBRARY-OPENS-ITS-LESSON | `38bd900e547d` | 0 | 0 |
| HELD-EDITOR-SHOWS-THE-QUESTION (re-cut 19:04 UTC) | `ddcbc8e84b4b` | 0 | 0 |
| HELD-CLIPBOARD-REFUSED-IN-WORDS | `2b652f679d10` | 0 | 0 |
| HELD-REPAIR-SAYS-WHAT-CHANGED (re-cut 19:04 UTC) | `8efbfee0d11a` | 0 | 0 |
| HELD-REPAIR-CENTER-PLAIN-WORDS | `55b4896eb169` | 0 | 0 |
| HELD-EDITOR-COUNTS-QUESTIONS | `2f0b0e9d8755` | 0 | 0 |
| HELD-EDITOR-NAMES-GRADE-EXPORT | `8bce37befb7e` | 0 | 0 |

With their joins, against main itself: the repair pair `d4ec77f519a8`, the exit ticket pair `b228cd8c8bbe`, `ledger:switches` 0 for both. All twenty-one with both joins: tree `8ef3225b8f4e` (with the two re-cuts; `15934d340927` before them), `ledger:switches` 0, the test 0; #949's new test 8 of 8.

## On main `6cfea1a5890e` (23 December, 17:09 UTC), the base before

#952 (delete sees moved students) changed `functions/authoringFunctions.js` and its ledger record. **Twenty patches apply as they are; one is re-cut, `HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE`, new sha256 `270aa3cd0a9d19e879ca4be6b33fa97a586d4cded9ea8f8e0afdd1b98609223f`**: its ledger record clashed with #952's new rows. Its code applied without a clash, and no line outside the ledger's JSON differs from the cut before. This cut applies on `6cfea1a5890e` and later only. Its own 7 tests pass; without its line that writes `dol.enabled: false`, one is red. Columns: patch, tree, ledger, `switchLedger.test.mjs`.

| Patch | Tree | Ledger | Test |
| --- | --- | --- | --- |
| ASSIGNMENT-MENU-FITS | `a35f0c7f0785` | 0 | 0 |
| ASSIGNMENT-MENU-EDIT-QUESTIONS | `bc9990ee948d` | 0 | 0 |
| REVIEW-FIRST-BOX-QUIET | `9d4ea74842e7` | 0 | 0 |
| REVIEW-FIRST-BOX-WORDS | `d8c641058edc` | 0 | 0 |
| PACING-PLAIN-WORDS | `f6b125acb1c7` | 0 | 0 |
| REVIEW-ASKS-FIRST | `2c4f2a80dc1e` | 0 | 0 |
| OLDER-LESSON-WORDS | `469f5fae512b` | 0 | 0 |
| REVIEW-TITLE-ONCE | `51fc8aa14fc5` | 0 | 0 |
| EXIT-TICKET-TIMING-ENDS | `56bfa688232a` | 0 | 0 |
| EXIT-TICKET-BACK-UNTIMED | `651c27ce4315` | 0 | 0 |
| HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE (re-cut) | `d65ed06f6e20` | 0 | 0 |
| PASTED-QUESTION-KEEPS-ITS-SECTION | `e6d36b89aaae` | 0 | 0 |
| REPAIR-IMPORT-KEEPS-SECTION | `fbab01528642` | 0 | 0 |
| LIBRARY-FILTERS-SAID | `cd3ba1bc88c4` | 0 | 0 |
| HELD-LIBRARY-OPENS-ITS-LESSON | `5905e01b339c` | 0 | 0 |
| HELD-EDITOR-SHOWS-THE-QUESTION | `e6ff72ff6a57` | 0 | 0 |
| HELD-CLIPBOARD-REFUSED-IN-WORDS | `3e3bd3c92fc7` | 0 | 0 |
| HELD-REPAIR-SAYS-WHAT-CHANGED | `75bb1552649e` | 0 | 0 |
| HELD-REPAIR-CENTER-PLAIN-WORDS | `47a614a808c2` | 0 | 0 |
| HELD-EDITOR-COUNTS-QUESTIONS | `ab674f9a2d11` | 0 | 0 |
| HELD-EDITOR-NAMES-GRADE-EXPORT | `c7dd218871a2` | 0 | 0 |

With their joins, against main itself: the repair pair `7cf8f99d1c03`, the exit ticket pair `75b61615832c`, `ledger:switches` 0 for both. All twenty-one with both joins: tree `a8884cc0c149`, `ledger:switches` 0, the test 0.

## On main `c31cb695c453` (23 December, 16:32 UTC), the base before

#948 and #941 changed none of our files. **Every patch applies as it is; no hash changes.** Columns: patch, tree, ledger, `switchLedger.test.mjs`.

| Patch | Tree | Ledger | Test |
| --- | --- | --- | --- |
| ASSIGNMENT-MENU-FITS | `ee413a74f409` | 0 | 0 |
| ASSIGNMENT-MENU-EDIT-QUESTIONS | `0564cec89269` | 0 | 0 |
| REVIEW-FIRST-BOX-QUIET | `e5db148d8301` | 0 | 0 |
| REVIEW-FIRST-BOX-WORDS | `06a892646987` | 0 | 0 |
| PACING-PLAIN-WORDS | `eea4d18bf592` | 0 | 0 |
| REVIEW-ASKS-FIRST | `1752737bbfd6` | 0 | 0 |
| OLDER-LESSON-WORDS | `4649ffce2b40` | 0 | 0 |
| REVIEW-TITLE-ONCE | `93a09e19c596` | 0 | 0 |
| EXIT-TICKET-TIMING-ENDS | `3df4ac02af62` | 0 | 0 |
| EXIT-TICKET-BACK-UNTIMED | `967deceac296` | 0 | 0 |
| HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE | `3c91b98b46e9` | 0 | 0 |
| PASTED-QUESTION-KEEPS-ITS-SECTION | `d84b2e351cbe` | 0 | 0 |
| REPAIR-IMPORT-KEEPS-SECTION | `834e63b18c54` | 0 | 0 |
| LIBRARY-FILTERS-SAID | `e62aeafd16d1` | 0 | 0 |
| HELD-LIBRARY-OPENS-ITS-LESSON | `0161e1e5f865` | 0 | 0 |
| HELD-EDITOR-SHOWS-THE-QUESTION | `f251f9cda3d2` | 0 | 0 |
| HELD-CLIPBOARD-REFUSED-IN-WORDS | `fedcbf22cc7c` | 0 | 0 |
| HELD-REPAIR-SAYS-WHAT-CHANGED | `32a3f023e9fb` | 0 | 0 |
| HELD-REPAIR-CENTER-PLAIN-WORDS | `dba95b683a39` | 0 | 0 |
| HELD-EDITOR-COUNTS-QUESTIONS | `4b1144cac42f` | 0 | 0 |
| HELD-EDITOR-NAMES-GRADE-EXPORT | `b26e13af601b` | 0 | 0 |

With their joins, against main itself: the repair pair `34b96815e235`, the exit ticket pair `19b37574d983`, `ledger:switches` 0 for both. All twenty-one with both joins: tree `d6b4d1fe1f3d`, `ledger:switches` 0, the test 0.

## On main `dc8f618d28a3` (23 December, 15:09 UTC), an older base

#936 and #946 changed 61 files, none of them ours. **Every patch applies as it is; no hash changes.** Columns: patch, tree, ledger, `switchLedger.test.mjs`.

| Patch | Tree | Ledger | Test |
| --- | --- | --- | --- |
| ASSIGNMENT-MENU-FITS | `c36a904fed3e` | 0 | 0 |
| ASSIGNMENT-MENU-EDIT-QUESTIONS | `d208de74bad5` | 0 | 0 |
| REVIEW-FIRST-BOX-QUIET | `b4f0b41ea428` | 0 | 0 |
| REVIEW-FIRST-BOX-WORDS | `770862eba9c2` | 0 | 0 |
| PACING-PLAIN-WORDS | `a3f84fa631ec` | 0 | 0 |
| REVIEW-ASKS-FIRST | `1dbddf0a4aac` | 0 | 0 |
| OLDER-LESSON-WORDS | `6e586e1272db` | 0 | 0 |
| REVIEW-TITLE-ONCE | `a9131eba7af4` | 0 | 0 |
| EXIT-TICKET-TIMING-ENDS | `8389077616b5` | 0 | 0 |
| EXIT-TICKET-BACK-UNTIMED | `de9c2960b477` | 0 | 0 |
| HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE | `f9fff584ecf2` | 0 | 0 |
| PASTED-QUESTION-KEEPS-ITS-SECTION | `c02d2f30931d` | 0 | 0 |
| REPAIR-IMPORT-KEEPS-SECTION | `b81b85cd042b` | 0 | 0 |
| LIBRARY-FILTERS-SAID | `48d3a9c15231` | 0 | 0 |
| HELD-LIBRARY-OPENS-ITS-LESSON | `56c0f6b5730b` | 0 | 0 |
| HELD-EDITOR-SHOWS-THE-QUESTION | `7ef563e4761f` | 0 | 0 |
| HELD-CLIPBOARD-REFUSED-IN-WORDS | `04c6d23d7348` | 0 | 0 |
| HELD-REPAIR-SAYS-WHAT-CHANGED | `efb87c4e33c7` | 0 | 0 |
| HELD-REPAIR-CENTER-PLAIN-WORDS | `a27ee45c1210` | 0 | 0 |
| HELD-EDITOR-COUNTS-QUESTIONS | `8b21e982605a` | 0 | 0 |
| HELD-EDITOR-NAMES-GRADE-EXPORT | `d17337e96c58` | 0 | 0 |

With their joins, against main itself: the repair pair `14ee9102b4ae`, the exit ticket pair `a77a07fe7ae9`, `ledger:switches` 0 for both. All twenty-one with both joins: tree `52e13ac97cc8`, `ledger:switches` 0, the test 0.

## On main `0d0883f236ff` (23 December)

**#944 moved the ledger records of six of these files, so they are re-cut. In all six, no line outside the ledger's JSON differs from the cut before.** The files here are the new cuts; the hashes in the sections below are the cuts before them.

| Re-cut | sha256 | Tree |
| --- | --- | --- |
| EXIT-TICKET-TIMING-ENDS | `bd7687ecd7ad186b260c2be27496e35568110e2df8973f2d10eba41c84793fe3` | `9ef97004d48e` |
| EXIT-TICKET-BACK-UNTIMED | `190d66b0698ab25873ad176dc6ad63aa86322acc2ca66f3aa81a0e57829d0588` | `bc1025b1ba09` |
| LEDGER-EXIT-TICKET-PAIR-TOGETHER | `f4850f7d4555f935b301adf908a2debb07f3cfd29d356c74d425b1a18474dd68` | `6fbc3cb1dce7` |
| HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE (replaced on `6cfea1a5890e`, above) | `9fd427358d3c6007d96c526752de254ae9a518b6cf641e22f10afb4ea7a5e594` | `b183f1511570` |
| REVIEW-ASKS-FIRST | `d37b66c0333a737acd4e31834914834bdb3903ce3e14c0e7ce5c8b44be60c884` | `08f05406d34a` |
| REVIEW-TITLE-ONCE | `dcf2fcae8952c0439dad57caa10292bd54fd5a8c20536dbefb325ee442aca0a0` | `c0062c213c56` |

BACK-UNTIMED is on TIMING-ENDS, and the join is on both. Each: ledger 0, `switchLedger.test.mjs` 0; the join against main: `ledger:switches` 0.

**Apply unchanged, same hashes** (patch, tree, ledger, test):

| Patch | Tree | Ledger | Test |
| --- | --- | --- | --- |
| ASSIGNMENT-MENU-FITS | `b6201aa9e5c0` | 0 | 0 |
| ASSIGNMENT-MENU-EDIT-QUESTIONS | `3301a84e3f43` | 0 | 0 |
| REVIEW-FIRST-BOX-QUIET | `4c08268d243e` | 0 | 0 |
| REVIEW-FIRST-BOX-WORDS | `5c36544cefa7` | 0 | 0 |
| PACING-PLAIN-WORDS | `590cdb3fe74f` | 0 | 0 |
| OLDER-LESSON-WORDS | `7012260b64af` | 0 | 0 |
| PASTED-QUESTION-KEEPS-ITS-SECTION | `d6b6389d654a` | 0 | 0 |
| REPAIR-IMPORT-KEEPS-SECTION | `ab4fc6a4dd98` | 0 | 0 |
| LIBRARY-FILTERS-SAID | `04ed5142e45e` | 0 | 0 |
| HELD-LIBRARY-OPENS-ITS-LESSON | `ea52e47a04cd` | 0 | 0 |
| HELD-EDITOR-SHOWS-THE-QUESTION | `ae1d095977ee` | 0 | 0 |
| HELD-CLIPBOARD-REFUSED-IN-WORDS | `839ac84af962` | 0 | 0 |
| HELD-REPAIR-SAYS-WHAT-CHANGED | `27e8d0f3ab85` | 0 | 0 |
| HELD-REPAIR-CENTER-PLAIN-WORDS | `8e2476dfb574` | 0 | 0 |
| HELD-EDITOR-COUNTS-QUESTIONS | `538bf8d3baad` | 0 | 0 |
| HELD-EDITOR-NAMES-GRADE-EXPORT | `7f6ced4300b5` | 0 | 0 |

The repair pair with its join (unchanged, `38e5595f2b3b`): tree `64a34f758ceb`, `ledger:switches` 0. All twenty-one with both joins: tree `571229da1a3b`, `ledger:switches` 0, the test 0.

**What #944 does, beside these:** it does nothing that one of them does. It asks before a proctor submits a student's test and before a TEAMS unlink, and it holds Review / Edit Setup once students have work in a lesson. Two of ours were checked for meaning:

- EXIT-TICKET-TIMING-ENDS and BACK-UNTIMED send a teacher to Review / Edit Setup to turn the exit ticket timing on again. #944 does not hold that switch, off to on or on to off, so the words stay true when students have work (its own rule, run on a built-in lesson).
- HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE changes `commitAssignmentContentUpgrade`. In `functions/authoringFunctions.js`, #944 changes only `getAssignmentEvidenceSummary` and its helpers.

## On main `474dd9eef5ed` (23 December, 13:05 UTC)

#942 changed 32 files, none of them ours. **Every patch applies as it is; no hash changes.** Columns as in the next sections.

| Patch | Tree | Ledger | Test |
| --- | --- | --- | --- |
| ASSIGNMENT-MENU-FITS | `8910b25bf132` | 0 | 0 |
| ASSIGNMENT-MENU-EDIT-QUESTIONS | `9c9ad4ab5ccb` | 0 | 0 |
| REVIEW-FIRST-BOX-QUIET | `a9b298c01087` | 0 | 0 |
| REVIEW-FIRST-BOX-WORDS | `cb62acc07d0a` | 0 | 0 |
| PACING-PLAIN-WORDS | `32011299814a` | 0 | 0 |
| REVIEW-ASKS-FIRST | `cc5dadce7ab5` | 0 | 0 |
| OLDER-LESSON-WORDS | `0d53bd272b9a` | 0 | 0 |
| REVIEW-TITLE-ONCE | `1e5cabe9cfd0` | 0 | 0 |
| EXIT-TICKET-TIMING-ENDS | `3fcb4bbe22eb` | 0 | 0 |
| EXIT-TICKET-BACK-UNTIMED | `a53670c8fb10` | 0 | 0 |
| HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE | `808494378b83` | 0 | 0 |
| PASTED-QUESTION-KEEPS-ITS-SECTION | `8667ed8aa6d2` | 0 | 0 |
| REPAIR-IMPORT-KEEPS-SECTION | `6c95b2f1f712` | 0 | 0 |
| LIBRARY-FILTERS-SAID | `940d8fd31c1d` | 0 | 0 |
| HELD-LIBRARY-OPENS-ITS-LESSON | `e2bcea508262` | 0 | 0 |
| HELD-EDITOR-SHOWS-THE-QUESTION | `9a1300958606` | 0 | 0 |
| HELD-CLIPBOARD-REFUSED-IN-WORDS | `af8158a59013` | 0 | 0 |
| HELD-REPAIR-SAYS-WHAT-CHANGED | `37cfb35ebd65` | 0 | 0 |
| HELD-REPAIR-CENTER-PLAIN-WORDS | `85863b7e5918` | 0 | 0 |
| HELD-EDITOR-COUNTS-QUESTIONS | `dcef5094c232` | 0 | 0 |
| HELD-EDITOR-NAMES-GRADE-EXPORT | `bc5f9f665473` | 0 | 0 |

The two pairs with their ledger join, against main itself: exit 0 both; trees `02b18bed455d` (repair pair) and `fc24ea81266d` (exit ticket pair). All twenty-one with the two joins: tree `a616c77311fa`, `ledger:switches` exit 0, the test exit 0.

## On main `480698680928` (23 December, 12:49 UTC)

#943 and #902 changed 21 files, none of them ours. **Every patch applies as it is; no hash changes.** Columns as in the next section.

| Patch | Tree | Ledger | Test |
| --- | --- | --- | --- |
| ASSIGNMENT-MENU-FITS | `82f68746560a` | 0 | 0 |
| ASSIGNMENT-MENU-EDIT-QUESTIONS | `690b9dbdf805` | 0 | 0 |
| REVIEW-FIRST-BOX-QUIET | `ac524f726ef1` | 0 | 0 |
| REVIEW-FIRST-BOX-WORDS | `de3c2bfef101` | 0 | 0 |
| PACING-PLAIN-WORDS | `3a359f754a0c` | 0 | 0 |
| REVIEW-ASKS-FIRST | `b2b67ddc606c` | 0 | 0 |
| OLDER-LESSON-WORDS | `b545abe25632` | 0 | 0 |
| REVIEW-TITLE-ONCE | `874b403cc60c` | 0 | 0 |
| EXIT-TICKET-TIMING-ENDS | `3f3e8857ee9f` | 0 | 0 |
| HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE | `20569b166ade` | 0 | 0 |
| PASTED-QUESTION-KEEPS-ITS-SECTION | `467b860b533f` | 0 | 0 |
| LIBRARY-FILTERS-SAID | `1b21dbdfb27b` | 0 | 0 |
| HELD-LIBRARY-OPENS-ITS-LESSON | `64f406329457` | 0 | 0 |
| HELD-EDITOR-SHOWS-THE-QUESTION | `c339ee92f7fd` | 0 | 0 |
| HELD-CLIPBOARD-REFUSED-IN-WORDS | `9675755560bd` | 0 | 0 |
| HELD-REPAIR-SAYS-WHAT-CHANGED | `8d26808a35ec` | 0 | 0 |
| HELD-REPAIR-CENTER-PLAIN-WORDS | `13ce5b4b84da` | 0 | 0 |
| HELD-EDITOR-COUNTS-QUESTIONS | `bbeaddf24fb4` | 0 | 0 |
| HELD-EDITOR-NAMES-GRADE-EXPORT | `95eb95bea701` | 0 | 0 |
| EXIT-TICKET-BACK-UNTIMED | `8b15035d8079` | 0 | 0 |
| REPAIR-IMPORT-KEEPS-SECTION | `de670233bd21` | 0 | 0 |

The two pairs with their ledger join, against main itself: exit 0 both; trees `90eac2996770` (repair pair) and `684414e6ceb1` (exit ticket pair). All twenty-one with the two joins: tree `4c8aa97774e3`, `npm run ledger:switches` exit 0, the test exit 0.

## On main `5e709c6d28ac` (23 December, 11:21 UTC)

#940 changed four files, none of them ours. **Every patch applies as it is; no hash changes.** Each second patch of a pair on its first. "Ledger" is `switch-ledger.mjs` against the commit it sits on; "test" is `switchLedger.test.mjs`.

| Patch | Tree | Ledger | Test |
| --- | --- | --- | --- |
| ASSIGNMENT-MENU-FITS | `efa78a45a3f1` | 0 | 0 |
| ASSIGNMENT-MENU-EDIT-QUESTIONS | `3d03e1b80b25` | 0 | 0 |
| REVIEW-FIRST-BOX-QUIET | `6c5385381243` | 0 | 0 |
| REVIEW-FIRST-BOX-WORDS | `9f716801b66f` | 0 | 0 |
| PACING-PLAIN-WORDS | `e828f66484d9` | 0 | 0 |
| REVIEW-ASKS-FIRST | `be359ffe4703` | 0 | 0 |
| OLDER-LESSON-WORDS | `a0d68f70e6a7` | 0 | 0 |
| REVIEW-TITLE-ONCE | `32266d6124e5` | 0 | 0 |
| EXIT-TICKET-TIMING-ENDS | `9005190481ca` | 0 | 0 |
| HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE | `69883ac1b746` | 0 | 0 |
| PASTED-QUESTION-KEEPS-ITS-SECTION | `ca67663fe326` | 0 | 0 |
| LIBRARY-FILTERS-SAID | `b8a3359d9901` | 0 | 0 |
| HELD-LIBRARY-OPENS-ITS-LESSON | `560ea05c48d1` | 0 | 0 |
| HELD-EDITOR-SHOWS-THE-QUESTION | `39a90ea92377` | 0 | 0 |
| HELD-CLIPBOARD-REFUSED-IN-WORDS | `281770381e02` | 0 | 0 |
| HELD-REPAIR-SAYS-WHAT-CHANGED | `8d00c4e083b9` | 0 | 0 |
| HELD-REPAIR-CENTER-PLAIN-WORDS | `42adf7c312cf` | 0 | 0 |
| HELD-EDITOR-COUNTS-QUESTIONS | `4ca104ac3cc5` | 0 | 0 |
| HELD-EDITOR-NAMES-GRADE-EXPORT | `1d083194b50f` | 0 | 0 |
| EXIT-TICKET-BACK-UNTIMED | `1d1033f8dee1` | 0 | 0 |
| REPAIR-IMPORT-KEEPS-SECTION | `7605a85301f9` | 0 | 0 |

The two pairs with their ledger join, against main itself: exit 0 both; trees `d514fca3a623` (repair pair) and `b5dd962f2d3b` (exit ticket pair). All twenty-one with the two joins and the stale rows pruned: tree `6a2e7d6d1285`, `npm run ledger:switches` exit 0, the test exit 0.

What runs or ran on `c9734b4b6bbe` is labelled so. tests/tools and the plain checks run again here once that run ends.

## On main `c9734b4b6bbe` (23 December, 10:08 UTC)

Main moved with eight merges. **What ran on `2e9ff54b9927`, below, is evidence for that commit only.** The checks on the new main are running; nothing is READY until they are in.

**Apply unchanged, each alone, ledger 0:**

| Patch | New tree |
| --- | --- |
| ASSIGNMENT-MENU-EDIT-QUESTIONS | `ba840b0ee698` |
| REVIEW-FIRST-BOX-QUIET | `e0c83d96d5ec` |
| REVIEW-FIRST-BOX-WORDS | `749f8db14451` |
| PACING-PLAIN-WORDS | `791e00ec2f2c` |
| OLDER-LESSON-WORDS | `4c18fb6aa5ff` |
| PASTED-QUESTION-KEEPS-ITS-SECTION | `d43a42271b51` |
| REPAIR-IMPORT-KEEPS-SECTION, on PASTED | `10b3ce3ad3c8` |
| LIBRARY-FILTERS-SAID | `a73f399d5706` |
| HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE | `bff4af026107` |
| HELD-EDITOR-SHOWS-THE-QUESTION | `9d3460568cad` |
| HELD-CLIPBOARD-REFUSED-IN-WORDS | `a46ee8368e85` |
| HELD-REPAIR-SAYS-WHAT-CHANGED | `93a8d0fdc712` |
| HELD-REPAIR-CENTER-PLAIN-WORDS | `ca00604da92f` |
| HELD-EDITOR-COUNTS-QUESTIONS | `7439efbacb53` |
| HELD-EDITOR-NAMES-GRADE-EXPORT | `f62e803e0c3b` |

**Re-cut on `c9734b4b6bbe`, ledger 0. The files here are the new cuts:**

| Patch | sha256 | Tree | Why |
| --- | --- | --- | --- |
| ASSIGNMENT-MENU-FITS | `8303e9a1fd556bb57e3767959406df9f04d290b16229cd1a1fa0be412325926f` | `4c878ea55ced` | #922 took the letter L for its own journey in `journeys.mjs`; this one is M now. The product is the same |
| REVIEW-ASKS-FIRST | `e34352b38b5278dcb1efbb85b4766d9ecc132c916f5c3e3c424eb6d6bf0c6007` | `6ba7eabf62dd` | the ledger record; and one line in `accessibilityNamedControls.test.mjs`, by audit two: the pictures panel draws its heading at the level it is given. A panel that ignores it: red with the line, green without. (`82de1151c609`, the cut before the line, is withdrawn) |
| REVIEW-TITLE-ONCE | `a7e0900e8d42db0bfef954e4ee337e8d3f9692e893ff1734d071b1b1de7dfc7c` | `6f874aee36da` | the ledger record only |
| EXIT-TICKET-TIMING-ENDS | `ec991bd71a0746d029ed3517098756ed819909054ed446582718e09fd6180ded` | `efa091c98108` | the ledger record only |
| EXIT-TICKET-BACK-UNTIMED | `6b1f5f8e345fbd8c9a7c7f9c155fa010bfb70989a5fe42853e5f95d594f925fe` | `e35e0f26dc97` | on TIMING-ENDS; the ledger record only |
| HELD-LIBRARY-OPENS-ITS-LESSON | `9b1d4eb99148c2e2ba7dace54e91912aa77a3173330e46102b401e5ea5719d02` | `978200b01e06` | **code:** #922 shows a Library lesson beside a class's list while it is assigned; this one shows it when it is opened. It now builds on #922's list, and a new test holds that one lesson, opened and then assigned, is drawn once. It needs its audit on this cut |

All twenty-one joined: tree `846ba554852c`; the fifteen alone: `e4ab81907ae3`. No product or test file conflicts; the ledger records that meet need every entry kept.

**Two pairs need one ledger file more if both go into ONE pull request.** The second patch of each rewrites lines the first recorded, so `npm run ledger:switches`, as CI runs it, exits 1 on the two together and 0 when they are merged one after the other. For one pull request, add the join last (records only, no code). With it, the check and `switchLedger.test.mjs` both exit 0:

| Pair | Join | sha256 | Tree after |
| --- | --- | --- | --- |
| PASTED-QUESTION-KEEPS-ITS-SECTION, REPAIR-IMPORT-KEEPS-SECTION | `LEDGER-REPAIR-PAIR-TOGETHER` | `38e5595f2b3b4ca5050aa96aa028fe13e8edbbd48a363ef51e43f717e92fbe03` | `af524753d068` |
| EXIT-TICKET-TIMING-ENDS, EXIT-TICKET-BACK-UNTIMED | `LEDGER-EXIT-TICKET-PAIR-TOGETHER` | `645afa01a87cfd2d814b6dad4d5015ff3883b8b88e8c784f04e9980a318f8396` | `3115bc57a438` |

**#922 does nothing that one of these does.** It is about the "Assign to class" button; HELD-LIBRARY-OPENS-ITS-LESSON is about pressing a lesson's title. Before #922, both ended in a list without the lesson.

**Files of these patches that moved:** `LessonPreflightModal.jsx`, `workspaceAssignmentActions.js`, `assignmentsTabView.jsx`, `tests/browser/teacherWorkflow/journeys.mjs`. **CI jobs whose files moved:** those of `student-teacher-journeys.yml`; and `vite.config.js`, which is in every build.

## Existing checks the fifteen edit

Named by the lead's rule of 09:21 UTC ("EDITING A CHECK"). Every edit, against main `2e9ff54b9927`. "Main's copy" is main's own version of the check run on the code with all fifteen. The six held cuts of 23 December edit none.

| Patch | File, line on main | Old | New | Main's copy |
| --- | --- | --- | --- | --- |
| ASSIGNMENT-MENU-FITS | `tests/browser/teacherWorkflow/journeys.mjs` 27, 363 (**a CI browser check**) | nothing about the menu | a new journey L added: every action of the ⋮ menu is on the screen. No old step is changed | **0**: main's own `journeys.mjs` passes on the patched app, and the seven other commands of its job (on `c9734b4b6bbe`, all twenty-one joined) |
| ASSIGNMENT-MENU-EDIT-QUESTIONS | `assignmentCardMenu.test.mjs` 12 | nothing | a new test added | 0 |
| the same | `repairCenterLegacyAssignment.test.mjs` 2, 9 | a comment | a comment | (next row) |
| OLDER-LESSON-WORDS | `repairCenterLegacyAssignment.test.mjs` 42 | /does not contain enough course\/TEKS information/ | the whole new sentence, letter for letter | 1, red there only |
| the same | `repairCenterLegacyAssignment.test.mjs` 61 | an error notice is shown | the notice with its title and that sentence | 0 at that line |
| the same | `storedAssignmentV5.test.mjs` 114 | the same old words | /has no course saved with it/; the whole sentence is held above | 1, red there only |
| the same | `tests/browser/accessibilityTeacherScreens.mjs` 103 | a comment | a comment | nothing checked |
| REVIEW-FIRST-BOX-WORDS | `districtDOL2Import.test.mjs` 78 | does not say "No visual questions" or "Mostly text" | does not say the new words or "Mostly text"; and a lesson of equations does say them | 0 |
| the same | `threePlaneWorkspacePreflight.test.mjs` 106 | the message shown on failure | the same, reworded | 0 |
| REVIEW-ASKS-FIRST | `accessibilityNamedControls.test.mjs` 274, 281 | the pictures panel's heading held at level 3, in step 1 | held one level below its new step, Check, with the panels beside it | 1, red there only |
| REVIEW-TITLE-ONCE | `helpers/preflightOpenPaths.mjs` 64 | the source reads "Library · <title>" | "Library" | 0: no test reads it |
| EXIT-TICKET-TIMING-ENDS | `helpers/recordingWritesFirebase.mjs` 11 | no transaction | a transaction added for the new test | 0 |
| HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE | `helpers/wrappedFunctionsHarness.mjs` 395 | a dotted key kept as a field of that name | kept inside its map, as the database does | 0 |
| PASTED-QUESTION-KEEPS-ITS-SECTION | `reducedMotionSites.test.mjs` 75 | the editor scrolls once by the reduced-motion preference | twice: a refused reply is brought into view, by the same preference | 1, red there only |
| HELD-LIBRARY-OPENS-ITS-LESSON | `teacherScreensAccessibility.test.mjs` 116 | opens the folder and view | opens the folder, the view and the lesson | 1, red there only |

Main's copies ran in 36 files: the edited tests, and every main test that uses an edited helper. In a red test, what comes after the red line did not run in main's copy; it passes in mine.

## Six held cuts of 23 December, cut on main `2e9ff54b9927` (with audit three since 18:08 UTC)

The first full suite found two words that existing checks hold; both words were changed in the patches, not the checks. **All with the twenty-one joined:**

- `dc8f618d28a3`: tests/platform 22,407 run, 22,405 pass, 0 fail, 2 skipped; tests/tools and the 19 plain checks exit 0; five journey jobs pass, `question-editor` among them.
- `c31cb695c453`: 13 layout jobs, 11 pass. The two `forced-colours` jobs are red at one self-test case, `math-fixed-colour` light, the rig's known local red (it fails on main alone here and passes in CI). Their second command, `forcedColorsCertification.mjs`, passes in both. **That case cannot be judged here, and EDITOR-SHOWS-THE-QUESTION draws formulas in a new place** (inside words in the ordinary text colour, `--mm-text`; it sets none for the formulas themselves), so CI's own run is the one to read for it.
- **Not run yet: the other 54 of CI's 72 browser jobs, and four of the journey jobs again on the newest main.** Queued.

The trees on the newest main are in the table near the top; the ones below are on `2e9ff54b9927`. Rows 1, 3, 4, 5 and 6 of the ranked list on the lane's page, and "Grade Transfer" by the lead's yes of 07:24 UTC. Each is on main alone; none has a switch; all are words a teacher sees, so **each waits for the owner's yes**.

| Patch | sha256 | tree |
| --- | --- | --- |
| `HELD-EDITOR-SHOWS-THE-QUESTION` | `8a0f0d0d5e364c9eb3da9e5c209b43c4486e19d1017162baf19c679299731cee` (was `963978b91d42`) | `ddcbc8e84b4b` on `716113f5d045` |
| `HELD-CLIPBOARD-REFUSED-IN-WORDS` | `31c06bd9c4ce09a87402547612db4905c12efbba085eae5238235f07cceedb1c` | `68e2814c37fb` |
| `HELD-REPAIR-SAYS-WHAT-CHANGED` | `93ea12a2591220aecdfcbe54c74c86cbc9af7c63dc457649e2e5a44920bb6aa7` (was `488dd881787d`) | `8efbfee0d11a` on `716113f5d045` |
| `HELD-REPAIR-CENTER-PLAIN-WORDS` | `e1e9714dcac3dc39511b5b06dc97d7c7fa436b27dc0ca4139c7369a3c165910b` | `ca87766a9246` |
| `HELD-EDITOR-COUNTS-QUESTIONS` | `68511efb5e648d420dc7ca147d14d9b224378d17f1ea8d8d478d52cd579f7989` | `b299c1dabc6e` |
| `HELD-EDITOR-NAMES-GRADE-EXPORT` | `bdd4f1023a2ba8a317e7b7eefd6a84515553fd8b181137b05cb35a3ab19946af` | `1ad4f946941f` |


**All six are TAKE by audit three, once the owner says yes** (19:12 UTC, on the hashes in the table). Two were re-cut after its verdict of 18:52 UTC:

- `HELD-REPAIR-SAYS-WHAT-CHANGED`: a changed equation, table or list of choices is now named ("the mathematics in it", "the table", "the choices"), and a field with no name of its own is "other parts of the question", not "other settings". A question with a role of its own, such as "practice" in a Quiz, that a reply puts back under the Quiz's rules is said to change "the part of the lesson it is in"; the line said "Changes nothing". The number in the question editor's own Repair Center is now held by a test: both Repair Centers ask one tested function. Tests 6 to 10.
- `HELD-EDITOR-SHOWS-THE-QUESTION`: one test more, in a file of its own: if the file with the words does not load, the cards show today's words. No product line differs from the cut before.
- Thirteen breakages, one at a time, each turned a test red. All twenty-one joined, every platform test that names these files: 323 of 323.

**The order, by audit three and the lead: `HELD-CLIPBOARD-REFUSED-IN-WORDS` lands with the repair pair, not alone.**

**The six joined alone on `716113f5d045`:** tree `d234a4559c19`, `ledger:switches` 0 with every row kept, their own tests with `switchLedger.test.mjs` 40 of 40. First load by content, names held still, against that main: **0 bytes and no file changed** on sign-in, student Home and teacher Home.

**The words, before and after**

| Patch | Was | Now |
| --- | --- | --- |
| EDITOR-SHOWS-THE-QUESTION | "Solve {{equation}}." beside "stepAlgebra" | "For example: Solve 4x + 3 = −13." with its mathematics drawn, beside "Step-by-step algebra workspace". The box that asks before Remove says the same words |
| CLIPBOARD-REFUSED-IN-WORDS | "Failed to execute 'readText' on 'Clipboard': Read permission denied." | "Your browser blocked the clipboard, so nothing was copied or pasted. Allow the clipboard for this site in your browser, then press the button again." |
| REPAIR-SAYS-WHAT-CHANGED | "Question ID q1", "4 changed fields · activityRole · prompt · sectionId · sectionTitle", the names twice | "Question 1", "Changes the question's words." Also: "the mathematics in it", "the table", "the choices", "the part of the lesson it is in", "other parts of the question" |
| REPAIR-CENTER-PLAIN-WORDS | "Stable ID: q2 · status: needsRepair"; "Quality blocker · runtimeContract.94528b95 · runtimeContract"; "the immutable questionId"; "a parseable V5 draft" | "Needs repair"; "Quality blocker" and its sentence; "MathMaster checks a pasted AI reply first and shows you what it would change. Nothing is saved until you press Apply staged repair."; "The problems below prevent Library publication, but you can still open this assignment in Student Preview / Review to see exactly what students would see while you repair it." |
| EDITOR-COUNTS-QUESTIONS | "37 included · 0 excluded · 37 stored · 59.5 total grade-weight units" | "37 questions · grade weights add up to 59.5"; with one excluded, "36 of 37 questions included · grade weights add up to 58" |
| EDITOR-NAMES-GRADE-EXPORT | "Grade Transfer will mark anything already exported…" | "Grade Export will mark anything already exported…" |

**What ran**

- **New tests, 26, each cut on main:** 5, 7, 10, 1, 2 and 1. With the change taken out, in 24 ways, and 13 more for the re-cuts, a test turned red each time.
- **First load, by content with file names held still:** 0 bytes and no file changed, on all three pages, for each cut and for all six with the repair pair. The first try added 14 to 43 bytes; the helpers now sit in files both screens already load, and the question's words load when the editor opens.
- **Together:** the six over the repair pair join with no conflict in a product or test file. Three ledger records meet (`AssignmentQuestionEditorBase.jsx`, `AssignmentQuestionEditor.jsx`, `IncompleteAssignmentRepairCenter.jsx`) and need every entry kept. Ledger 0 on the joined tree, `c0b8c9a550c3`. The two places NOTICES-ABOVE-THE-BUTTONS changes in the editor still apply.
- **On screen:** the six with the repair pair, a production build behind the sealed rig, sign-in, then Assignments, ⋮, Edit Questions, and an upload that needs a repair. 1366 by 768; the cards also at 1024 by 768. The built-in Solving Linear Equations (37 questions) shows no blank and no code word. Nothing was asked of an outside host.
- **Built-in lessons:** 471 of 1,729 questions have blanks, and all 471 fill.
- **Server functions:** none.
- **Not on screen:** the Grade Export message, shown by its test only. If the file with the question's words does not load, the cards show main's words: held by a test, and seen on screen by audit three.

**CLIPBOARD-REFUSED-IN-WORDS goes best with the repair pair.** On main the question editor puts any error at the end of the dialog, out of sight while a teacher repairs a question near the top: the left picture shows nothing at all. The repair pair brings an error of Paste AI Replacement under its button. Without the pair, the new sentence is right but may not be seen.

![The first line](pictures/editor-first-line.jpg)
![The cards, with the patch](pictures/editor-cards.jpg)
![A blocked clipboard](pictures/clipboard-refused.jpg)
![A checked reply](pictures/repair-says-what-changed.jpg)
![An unfinished upload](pictures/repair-center-plain-words.jpg)
(CI's fonts, main `0d0883f236ff`. Left: main. Right: all twenty-one joined. The cards: with the patches only.)

## `LIBRARY-FILTERS-SAID` and `HELD-LIBRARY-OPENS-ITS-LESSON`

Both on main `e9327740c`, seen first on that main and then with each patch: the real app on the sealed rig, today's teacher view, 1366 and 1024 by 768. A made-up school with two classes and seven lessons. The new teacher view, where the accessibility review found them, was not opened. The two change different lines of `src/AssignmentLibraryBase.jsx`; the second of them to land meets the first in the ledger record only.

**`LIBRARY-FILTERS-SAID`**
- On main no filter says whether it is on, and nothing is said when the list changes. With the patch: "7 lessons", then "0 lessons" with Archived pressed, and Archived alone says it is on. Read from the page, not heard in a screen reader.
- **The Library looks the same to the pixel** at both sizes, folders included.
- **Lines:** `src/AssignmentLibraryBase.jsx` only: 78 to 85, and one place each after 299 and 361. Clear of rows 11 and 43 and of "Content V1 / onTime".
- **Tests:** `libraryFiltersSaid.test.mjs`, 3; five planted faults, each red.
- **The first cuts of both turned one existing test red each** in the full run (`pxFontSizeRatchet.test.mjs`: a font size that would not follow the text-size setting; `teacherAssignmentListGroups.test.mjs`: the order of one line). My lines changed; both tests are as they were.

**`HELD-LIBRARY-OPENS-ITS-LESSON`**

| Pressed in the Library | On main | With the draft |
| --- | --- | --- |
| A Library copy | The top of the list; the copy is in a closed group; the focus is on the page | Its group is open, its card in view, the focus on its title. The next Tab is its own ⋮ |
| A lesson given to a class | The top of the list; the focus is on the page | Its card, the focus on its title |
| The Library's Repair Center button, with an old search left in Assignments | **An empty list** | The old search is cleared; the lesson, with the focus |
| A Library copy, with a class chosen in Assignments | The class's list, which does not have it | The same class, the lesson beside that class's own, and a blue line: "Opened from Library · not given to this class", with "Clear filter" |
| A lesson of the chosen class | The class's list | The same class, and the lesson |

- **Nothing for the integrator now.** The first cut (`1b5cb9e01d38`) changed one place in `src/app/teacher/TeacherWorkspace.jsx` and added 114 bytes to teacher Home. This one does the work in the Assignments screen's own file, which is not in the first load: **0 bytes**, and `TeacherWorkspace.jsx` is as on main.
- **Files:** `src/app/teacher/assignmentsTabView.jsx`; `src/AssignmentLibraryBase.jsx` 377, 392, 400.
- **The added lesson goes** when the teacher clears it, chooses another class or searches. "Select all" does not count it.
- **Tests:** `libraryOpensItsLesson.test.mjs`, 6; ten planted faults, each red. `teacherScreensAccessibility.test.mjs` expects the lesson's id in the call now, with the reason beside it.

## `PASTED-QUESTION-KEEPS-ITS-SECTION`

Done on the real app with its real functions on emulators, on the shared sealed rig, main `06dfdc163` and then with the patch. The question editor was reached from Assignments, ⋮, Edit Questions, at 1366 by 768 (the refusal also at 1024 by 768). A made-up school; the quiz has one question, with four choices.

| | Before | After |
| --- | --- | --- |
| The reply names no role | "Question replacement accepted". After Save the Quiz is empty and the question is in a new Practice section | Accepted, and it stays in the Quiz |
| The reply says "practice" | "Question replacement accepted" | Refused: "This replacement would take the question out of its section, Quiz. Nothing was changed. Ask the AI to keep the question in the same section, then paste its answer again." |
| The student, before answering | "Practice Q1", "This has one try — a hint is available" | "Quiz Q1", no hint |
| The student, after one wrong answer | "Incorrect", the right answer and the worked solution, and a grade so far of 0% | "Your answer is saved. You will see whether it is right when your teacher shares the results." |

- **Tries:** this question has four choices, so it had one try either way. By the platform's own rules a question that is typed or built gets three tries in Practice and one in a Quiz; that was read from the rules, not seen on a screen.
- **How the student got the quiz:** the saved Library quiz's questions were given to the class by script, not through Assign to class.
- **Changed since the first cut (`98383e847c38`), for audit one:** that cut turned two existing tests red (`assignmentAiStudentDataBoundary.test.mjs`, `questionValueAllocation.test.mjs`), which I had missed. My lines moved; both tests pass as they were, and the first still goes red when the live protection is taken out. And a reply that says `isDOL` was taken, so the timer would have timed that question beside the real exit ticket: the mark now stays as the question had it. The note puts the class copy first, as the lead asked.
- **A lesson already given to a class: yes, by one road.** A question students already have is safe: a live repair may not change its role (checked by running that rule, not on a screen). But a question **copied in the same sitting** and then repaired was not. On main it was saved in Practice, **in front of the quiz question the class already had**, so that question moved from place 2 to place 3. Students' work is kept by place, so it would then sit beside the wrong question. No student had answered in this trial. With the patch the copy stays last.
- **"Unless the teacher changes it on purpose":** no control in the editor changes a question's section, so nothing had to be left open for it.
- **Tools as a "version":** not touched, and still so.
- **Also changed:** why a reply was not taken, for any reason, now shows under the Paste button and is brought into view. It was at the foot of the question list, under the fold at 1366 by 768. And a safe live repair whose only fault was a left-out role is now taken.
- **The Repair Center's own import** had a smaller version of this: see `REPAIR-IMPORT-KEEPS-SECTION`.
- **Files:** `src/AssignmentQuestionEditorBase.jsx`, a new `src/platform/assignments/questionReplacementPlacement.js`, tests, the ledger. No server function.
- **Tests:** `questionReplacementPlacement.test.mjs`, 8, running the editor's real Repair, Paste and Save; thirteen planted faults, each red.
- **Changed again after audit one's TAKE on `eea345318787`, by the lead's ruling:** a question already marked with another section's role is put right by a reply that names its own section's. In a lesson whose sections have no ids, another section's role is still refused (audit one's change to the cut `a22b23cdd337`, with its own test).
- **That case on the real app**, 1366 by 768, the wrong mark put there by script: a reply that says "quiz" is accepted and saved as quiz; one that says "warmup" is refused; one that names no role is accepted and the wrong mark stays. `reducedMotionSites.test.mjs` counts one more scroll in this editor, with the reason beside it; it follows the reduced-motion setting. 115 tests in the files that name this code pass.

## `REPAIR-IMPORT-KEEPS-SECTION`

- **On main:** a reply brought into the Repair Center that marks a Quiz question "practice" is taken. The question stays in the Quiz and follows Practice's rules.
- **With the patch:** refused before anything is staged: "Question 2: This replacement would take the question out of its section, Quiz. Nothing was changed. Ask the AI to keep the question in the same section, then paste its answer again." One such question refuses the whole reply, as any unsafe one does. A reply that keeps the section, or leaves it out, is staged exactly as before. A reply cannot set or remove `isDOL`.
- **It serves three screens**, because they share the import: the question editor's Repair Center, the teacher's review of a lesson, and the repair of an unfinished upload.
- **Tests:** `repairImportKeepsSection.test.mjs`, 6; nine planted faults, each red.
- **Re-cut for audit three** (its first cut was `61d042a41777`): that one also refused the reply that puts damage right. A question already marked with another section's role is mended by a reply, or by an earlier version from its history, that names its own section's role. The table of the three doors below is from the first cut.
- **That case on the real app**, in the repair of an unfinished upload, 1366 by 768, the wrong mark put there by script: "Stage restore" of the version from before the damage is staged and applied, and the question is quiz again; a reply that says "quiz" does the same; one that says "warmup" is refused.
- **On the real app, 1366 by 768** (Assignments, ⋮, Edit Questions, Repair Center, "Paste JSON instead of uploading a file"; the teacher's flag was put there by script): without this patch "1 repaired question staged", and after Apply Repairs the quiz question is stored as practice. With it, refused in the words above; a reply that names no role is staged, applied, and stays quiz.
- **The other two doors, opened behind the block at the lead's word**, on the real app, 1366 by 768:

| Door, and how it was reached | A reply that says "practice" | One that says `isDOL` | One that names no role |
| --- | --- | --- | --- |
| The teacher's review (Assignments, ⋮, View as Student, Teacher review, Paste Repair JSON) | Refused in the words above; nothing is proposed. Without the patch: "Correction staged" | Staged | Staged |
| An unfinished upload (Create and Assign, a file with one broken question, Back to Creator, Repair Center, Paste repaired question JSON) | Refused in the same words; no Apply button. Not opened without the patch | Staged | Staged |

  Nothing was applied in these two. That a reply's `isDOL` is dropped was not visible there; the tests hold it. In the teacher's review the sentence is at the foot of a long panel; the script scrolled to it.

## `EXIT-TICKET-BACK-UNTIMED`

- **Demo school, shared sealed rig, 1366 and 1024 by 768:** both exit tickets of 3×3 Systems taken out and saved, then one put back and saved: "Exit ticket timing is still off. This lesson has an exit ticket (DOL) now, but students can open it at any time; to open it only at the end of class, turn its timing on in Review / Edit Setup." Putting the second one back says nothing more. Following the advice turns the timing on.
- **Is it true?** Yes: at 1366, with the class's Warm-Up running, a student picked "Exit ticket (DOL) Q1" from the question list and it opened.
- **Known remainder**, now in the note of `EXIT-TICKET-TIMING-ENDS`: in an older lesson with no exit ticket section, a teacher can take out the very question being timed, and another is timed in its place, as on main.
- **Tests:** three more in `exitTicketTimingAfterEdit.test.mjs` (13 in all); four planted faults, each red. Audit three ran 2,256 saves over the 47 lessons with an exit ticket: the notice shows in the 141 where a ticket comes back while the timing is off, and in no other. 163 tests in the files that name this code pass.

## `HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE` (a draft; lands nowhere before the integrator's go-ahead by file)

The real `previewAssignmentContentUpgrade` and `commitAssignmentContentUpgrade`, asked by the real teacher screen (Assignments, ⋮, Upgrade to Content V2) on emulators, 1366 by 768. Solving Linear Equations, given to a made-up class, timing on.

| | Main `06dfdc163` | With the patch |
| --- | --- | --- |
| Both exit tickets, "Retire flawed question only" | Timing stays on, no exit ticket left; the timer's code picks **question 18, Classwork**. Nothing is said | Timing off; "Exit ticket timing is off", the question editor's words |
| Both, "Retire + add corrected replacement" | Timing stays on, for the two replacements | The same, and nothing is said |

- **Server functions the release names, five:** `commitAssignmentContentUpgrade`, `commitTeacherQuestionRepair`, `createAssignmentContentVersion`, `previewAssignmentContentUpgrade`, `previewTeacherQuestionRepair`. Checked with the repository's own graph (`scripts/lib/functionsImportGraph.mjs`), from git alone. Only the first behaves differently; the others load a file that changed. This page said one before; that was wrong. Site and server may go out in either order.
- **Files:** `functions/authoringFunctions.js`, `functions/lib/assignmentContentVersion.js`, `src/components/teacher/AssignmentContentUpgradeModal.jsx`, a test, a test helper, the ledger.
- **It writes the two fields alone** (`dol.enabled` false, `dol.questionIndex` null), as the editor's save does (audit one; the first cut wrote the whole record). The tests' stand-in database kept a dotted name as a field of that name; it now reads it as Firestore does.
- **A pop-up covers the end of the notice** and the lower Done button at 1366 by 768. It was still there six seconds after the save. The pop-up is main's own and says "Upgraded to Content V2"; the Done button at the top is free.
- **Not done:** no student's screen was opened for this one; which question is timed was read by the student timer's own code from what was stored. No student had saved work.
- **Tests:** `exitTicketTimingAfterContentUpgrade.test.mjs`, 7, running both real functions; every planted fault red (eleven on the first cut, three more on this one). 185 tests in the files that name this code pass.

## `EXIT-TICKET-TIMING-ENDS`

Reproduced in the demo school on this main, on the shared sealed rig (`claude/lane-safari-firefox-walk` @ `e502f146b`), 1366 by 768. The teacher excludes both exit ticket questions of 3×3 Systems in the question editor, during class.

| | Before | After |
| --- | --- | --- |
| Teacher, on Save | Nothing is said | "Exit ticket timing is off. This lesson no longer has an exit ticket (DOL), so its timing is turned off; if you add one back, turn the timing on again in Review / Edit Setup." |
| Teacher, Home | The DOL row stays: "Opens automatically at 8:55 PM", with "Open now" | No DOL row |
| Student, question list | "Practice Q1 · Opens 8:55 PM": locked until then | All six Practice questions open |
| Student, when it opens | "Your exit ticket (DOL) is open… do this one first", "Answer all 1 question before the timer reaches zero", on Practice 1 | Nothing opens as an exit ticket |

- **The notice's advice was followed:** one question put back, the box in Review / Edit Setup was there and unticked, and ticking it brought the DOL row back.
- **Left alone:** a lesson that keeps an exit ticket question, and an older lesson with no exit ticket section, which may time one question on purpose.
- **Not mended by this:** a lesson already in this state stays so until its setup is saved again. From the lesson alone it cannot be told from an older one that times a question on purpose.
- **The other save, with a changed grade weight or a live repair:** the timing goes off there too. The product code did this already; three tests hold it now, and the grade weight one was done in the browser. The teacher is told both things: "Grade weights saved" and "Exit ticket timing is off".
- **A student in the exit ticket at the moment the teacher saves:** the question goes from the screen and the list, and they are put on the lesson's last question that is left (here Practice 6). Nothing tells them why. That move is main's own and is not changed. On main the banner stays: "The exit ticket is open now. Answer all 1 question before the timer reaches zero", for Practice 1. With the patch the banner and the timer go.
- **A student in the wrongly timed Practice 1 when the timing goes off** (a lesson left that way before this patch, whose setup is saved again): they stay on the question with the steps they had done, and the banner and timer go. A pop-up that was already open, "Exit ticket (DOL) is open… 14m remains", stays until it is closed.
- **How the student's page was updated:** the harness's pages do not share a live database, so the record the teacher's save wrote was put into the student's open page by script. In the last case the script turned the timing off itself.
- **Beside #901 and #923:** the product change applies on both branches as it is.
- **Tests:** `exitTicketTimingAfterEdit.test.mjs`, 10, running the editor's real Save; seven planted faults, each red. The 2,512 tests in files that name this code or the timer passed before the last three tests were added, and `switchLedger.test.mjs` after. First load 0 bytes, no file changed.

## Where `REVIEW-ASKS-FIRST` meets the teacher view lane's `P22-teks`

- **The spot:** `src/components/teacher/LessonPreflightModal.jsx:2119`, the first line of the Check step after its list of what to fix. This patch puts the two advice panels there. `P22-teks` (`slice-patches/P22-teks/P22-teks.patch` on `claude/lane-teacher-view-standard`) puts its box "TEKS, question by question" at the same line.
- **A plain apply conflicts; a three-way one does not.** `git apply --3way`, which `git am -3` also does, joins the two by itself, in either order, with both kept: the two panels first, then the TEKS box. Audit two found this and it was tried again here with this cut. Putting the TEKS box first would be a choice of look, not a need.
- **Clear of the rest:** the same lines apply on #901, #918 and #923, and `SOLVER-SUPPORT-4` applies after them.
- **`RepresentationAudit.jsx`:** the panel now takes its heading level from the review: one below the Check step for a screen reader, as the warnings beside it do. Not lines the two first-box patches change.

## For the audit to weigh

- **`REVIEW-ASKS-FIRST`, for the owner with the picture:** on a laptop the button that creates or saves the lesson is always in the bottom bar, so a teacher can press it without scrolling to the advice, which used to be the first thing they saw. Nothing that stops a lesson has moved.
- **A window shorter than 768 still scrolls the menu.** Audit two measured 1366 by 600, nearer a real Chromebook window with the browser's own bars: the last two actions, Archive and Delete, are out of sight until the teacher scrolls.

- **`REVIEW-FIRST-BOX-QUIET` also changes yellow to grey** for a lesson with a few pictures, such as Solving Linear Equations (2 of 37). Red alone made grey, a lesson with none would have looked better than a lesson with some. Notes from the import stay yellow.
- **`PACING-PLAIN-WORDS` goes past the three phrases on the owner's list**, because the page says "window" and "provisional" in six other places. For a class with saved numbers while a calendar is in use, the top now says "Your own numbers are saved, but not in use. The district calendar sets the timing for this class." (audit two's words; it said the override was active, which was not true). It also adds one sentence: with a calendar in use, "The two numbers above count only when no calendar is in use." That was already so, for any class whose course has a calendar, during the school year; a test holds it for Algebra I.
- **`ASSIGNMENT-MENU-EDIT-QUESTIONS` leaves two old mentions** in `src/AssignmentLibrary.jsx`, which is held with row 43. Both are messages set as the page is left, or when it cannot be.
- **The menu can open beside its button**, over the lesson's own title line, when all of it fits neither above nor below.

## The checks

| Check | Result |
| --- | --- |
| Full platform run, alone, on the final tree of the six (`77d5f172cf90`), 22 December 23:40 to 00:30 UTC | 22,125 run: **22,123 pass, 0 fail, 2 skipped** (exit 0). The two skipped are main's own (`real callable…`, marked SKIP) |
| Full platform run, alone, on the final tree of all eight (`16371313990a`), 23 December 00:30 to 01:16 UTC | 22,127 run: **22,125 pass, 0 fail, 2 skipped** (exit 0), the same two skipped |
| Full platform run, alone, on main `06dfdc163` with all nine (tree `5d2c95cc27d6`), 23 December 02:38 to 03:24 UTC | 22,180 run: **22,178 pass, 0 fail, 2 skipped** (exit 0), the same two skipped |
| Full platform run on main `e9327740c` with all fifteen (tree `1351c8e6a90b`), 23 December 05:13 to 05:52 UTC | 22,217 run: 22,213 pass, **2 fail**, 2 skipped. Both reds were the first cuts of the two Library patches; none in the repair pair |
| **The final cuts:** full platform run, alone, on main `e9327740c` with all fifteen (tree `5a4e7a0c617d`), 23 December 06:08 to 06:48 UTC | 22,220 run: **22,218 pass, 0 fail, 2 skipped** (exit 0), main's own two |
| Full platform run, alone, on main `44403d0d1` with all thirteen (tree `571396a5fe9c`), 23 December 03:54 to 04:38 UTC | 22,207 run: **22,205 pass, 0 fail, 2 skipped** (exit 0), the same two skipped. One test line was added to `EXIT-TICKET-BACK-UNTIMED` after it began; that file was run alone since, 13 of 13 |
| Browser, all eight together, every request to another machine blocked and logged | `journeys.mjs`, all 13 journeys at 1366 x 768: pass. The pictures' screens opened again too. No request left for another machine but the rig's own proof calls, all refused |
| `REVIEW-ASKS-FIRST`, `OLDER-LESSON-WORDS` | Not in the run on the six. The tests that name the files they change passed (646 and 674) before the last re-cut, and the tests changed by it pass after. First load measured again on these cuts |
| Each patch alone | Its own tests pass; lint of the combined tree, and of the re-cut pacing patch, is clean; switch ledger exit 0; build and first-load check exit 0 |
| `REVIEW-TITLE-ONCE` | Cut and tested alone on #901's branch. In the full run its product line was on main |
| Browser, all six together | `journeys.mjs`: 13 journeys at 1440 x 900; D, E, K and L at 1366 x 768 and 1024 x 768; all pass |
| Not run | Any other browser driver, a phone, dark mode, larger text, the new teacher view; the rules and emulator suites (nothing here touches them) |

| Patch | Red without the fix |
| --- | --- |
| `ASSIGNMENT-MENU-FITS` | Journey L: "not: Force New Classroom Post…, Move to Folder, Duplicate, Pause, Archive, Delete"; the placement test, for each of five changes to the rule |
| `ASSIGNMENT-MENU-EDIT-QUESTIONS` | `assignmentCardMenu.test.mjs`, 1 |
| `REVIEW-FIRST-BOX-QUIET` | `representationAuditTone.test.mjs`, 3 of 4 |
| `REVIEW-FIRST-BOX-WORDS` | `districtDOL2Import.test.mjs`, 1. Its old check named the old words, so it could no longer have failed; it names the new ones now, with the reason beside it |
| `PACING-PLAIN-WORDS` | `pacingPlainWords.test.mjs`, 3 of the first 3 with the words as on main; the new fourth is red for each of three faults: the old bold words, the old sentence, the two swapped |
| `REVIEW-ASKS-FIRST` | `reviewAsksFirst.test.mjs`, 2 of 2. For the heading level: that test and `accessibilityNamedControls.test.mjs` go red with no level given and with the two swapped; the first alone when the panel ignores it |
| `OLDER-LESSON-WORDS` | `repairCenterLegacyAssignment.test.mjs` and `storedAssignmentV5.test.mjs`, 1 each. Both named the old words; the reason is beside each |
| `REVIEW-TITLE-ONCE` | `reviewHeadingTitleOnce.test.mjs`, 1 of 1 |

## First load, by content

Measured with `compare.mjs`, both builds with the same commit and time, file names held still. For seven of the eight: sign-in, student Home and teacher Home **0 bytes, no file changed**. `OLDER-LESSON-WORDS`: student Home and teacher Home **40 bytes smaller** as written (4 compressed, names held still), sign-in 0; the one file is `storedAssignmentV5`.

`EXIT-TICKET-BACK-UNTIMED`, `HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE` and `PASTED-QUESTION-KEEPS-ITS-SECTION`, each measured against main `06dfdc163`: **0 bytes, no file changed**, on all three pages. Measured again on `44403d0d1`, with `REVIEW-ASKS-FIRST`, `REVIEW-TITLE-ONCE` and `REPAIR-IMPORT-KEEPS-SECTION`: the same for all six. The final cuts of the repair pair on `44403d0d1`, and the two Library patches on `e9327740c`: the same.

## The pictures, before and after

Demo school data on main's screens, today's teacher view, light, 1366 by 768, development server.

Before on the left, after on the right. "After" has all the patches in, so a picture can show more than one.

**`ASSIGNMENT-MENU-FITS` and `ASSIGNMENT-MENU-EDIT-QUESTIONS`** (Assignments, ⋮ on the first lesson)

![](pictures/assignment-menu.jpg)

**`REVIEW-FIRST-BOX-QUIET`, `REVIEW-FIRST-BOX-WORDS` and `REVIEW-TITLE-ONCE`** (Library, Assign to class, tick Algebra I Period 1, Save Dates)

![](pictures/review-library-practice.jpg)

**`REVIEW-FIRST-BOX-QUIET`, a lesson with a few pictures** (Create and Assign, upload Solving Linear Equations)

![](pictures/review-few-pictures.jpg)

**`PACING-PLAIN-WORDS`** (Curriculum Pacing, Algebra II Period 3)

![](pictures/pacing.jpg)

**`PACING-PLAIN-WORDS`, a class with saved numbers while the calendar is in use** (the same page, after typing 6 in the first box)

![](pictures/pacing-saved-numbers.jpg)

**`REVIEW-ASKS-FIRST`** (Create and Assign, upload Solving Linear Equations: before, after, and after pressing "4. Check")

![](pictures/review-asks-first.jpg)

**`OLDER-LESSON-WORDS`** (the test school, Assignments, ⋮, Edit Questions)

![](pictures/older-lesson.jpg)

**`EXIT-TICKET-TIMING-ENDS`** (left: before, a student's Practice 1 with "Exit ticket open"; right: after, what the teacher is told on Save)

![](pictures/exit-ticket-timing-ends.jpg)

**`EXIT-TICKET-TIMING-ENDS`, a student who was in the exit ticket, just after the teacher's save** (left: main; right: with the patch)

![](pictures/exit-ticket-student-at-the-save.jpg)

**`PASTED-QUESTION-KEEPS-ITS-SECTION`** (left: main; right: with the patch. First, just after a reply that says "practice" is pasted; then a student after one wrong answer)

![](pictures/pasted-question-refused.jpg)

![](pictures/pasted-question-student.jpg)

**`EXIT-TICKET-BACK-UNTIMED`** (what the teacher is told on Save)

![](pictures/exit-ticket-back-untimed.jpg)

**`HELD-EXIT-TICKET-TIMING-ENDS-UPGRADE`** (left: main; right: with the patch, about six seconds after the save)

![](pictures/exit-ticket-upgrade.jpg)

**`REPAIR-IMPORT-KEEPS-SECTION`** (left: without; right: with the patch, the same reply)

![](pictures/repair-center-refused.jpg)

**`REPAIR-IMPORT-KEEPS-SECTION`, the other two doors** (left: the teacher's review; right: an unfinished upload)

![](pictures/repair-other-two-doors.jpg)

**`HELD-LIBRARY-OPENS-ITS-LESSON`** (after pressing "Lines, lesson 5" in the Library. Left: main; right: with the draft)

![](pictures/library-opens-its-lesson.jpg)

**The same, with Period 1 chosen in Assignments** (left: main; right: with the draft)

![](pictures/library-opens-with-a-class-chosen.jpg)
