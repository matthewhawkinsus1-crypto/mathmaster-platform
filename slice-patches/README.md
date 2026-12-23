# Worksheet lane: patches

**Every patch here waits for the owner's yes.** Laid in this order on `main` `0d0883f236ff`; each tree was made again from these files, strictly, and matches. Server functions touched: none. Earlier cuts and how they were checked: `EARLIER-CUTS.md`.

**None is ready yet.** What has run on this `main`, and what has not, is under the tables.

## First: these need no build change

| | File | What it is | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| 1 | `WORKSHEET-1-NUMBER-LINE.patch` | No answer printed under "Given" on number-line questions | `42ae1442389623458e4d9aaa18f370b2f8379174` | `2852ebe6b9d3aa278e772b0aca752aeb66c26d1af344f603cf18517fa15dafae` |
| 2 | `WORKSHEET-2-ANSWER-KEY.R2.patch` | A key for every question | `f89872bc0a868916496f89803398a7941df9d0f7` | `3acdf64ebbfb18f9dadc3d5f42d42e2437ad70e08406d3e9c86977dd74401260` |
| 2B | `WORKSHEET-2B-WHOLE-ANSWERS.patch` | Whole answers on the key | `337a092085376e0023e4cee196714dd9eddc8102` | `c347263321c688aea1080e75c47f0cb54247dac1903b96b3450058e92f53f17f` |
| 3 | `WORKSHEET-3-PAGE-FLOW.patch` | A long question goes over pages; one question never stops a sheet | `31a0928437cb0aaae7b7f5f837b6efb339712c94` | `a9c934d1bdd8a6b1337f0caace7275580e4c65f8c5331454e8e164e0e11df5e2` |
| 4 | `WORKSHEET-4-PARTS-AND-CHOICES.R2.patch` | Every part and every choice | `64c90f7f18fb9a091759caa0c548d2a6d64581ac` | `5a23ca6356e2bf3cc30000809ecd565dc88ded07f783730f67ed1ae1e8a6e2f3` |
| 6 | `WORKSHEET-6-FIRST-PDF.ON-4.patch` | The first PDF draws as the second does | `e8823e3aa6129b86c49c531c713e6132dc895213` | `7543fcfa955cdfc043714f198321ebdc016d8eadb222bdd627c4b73edb7c4db4` |
| 4T | `WORKSHEET-4T-DRAWN-PARTS.patch` | A test only | `b307cc7a3956ca08eea761b8f7e20deb36005e2a` | `d7c0523f28e4bed92ec3a526dd2c0afda8cbfb9e34154255717f98c86e069ae6` |
| 4E | `WORKSHEET-4E-INK-IN-EVERY-THEME.R3.HELD.patch` | The title is not near white in the dark theme | `4e3cec26b0f8befde4eaf23c01649ee9b29a15ca` | `14635698bd2e77803fad1f8d93f8c4791c0f260087e601091ee97f4200827443` |

## Then: these wait for the integrator's word on `vite.config.js` (P)

They are cut on 4E.

| | File | What it is | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| P | `WORKSHEET-P-PRINT-CODE-APART.R5.HELD.patch` | The build keeps the printed code in files of its own, so the first load does not move. **Cut again:** `main` reordered the imports of `vite.config.js`; its order is kept and the one import of ours stands after `preloadOnlyWhatIsMissing` | `d96c88b2f9f079717501d9fe8d9a50fd4020a620` | `dbe2aafdf286c2bfca1c7ba218d3965fcb3940d33b963fcb3028a5db0f3599a3` |
| PT | `WORKSHEET-PT-LOADS-ARE-LISTED.patch` | A test only | `63e083c6102d8a12942d3449a3d58542942c018a` | `a8cc5361b061ef85ca1660056fb4ac7f8b060095151c83e53128e08fbd357419` |
| 5 | `WORKSHEET-5-ROOM-TO-DRAW.R6.HELD.patch` | Somewhere to draw | `6310e6e331a6ed6fe62602387b6a896b5ee3b234` | `48c3089b1cfdaa4ec29714def027f64a340477a43cc2849c4f2419b58d924853` |
| 5B | `WORKSHEET-5B-GRAPHS-SAY-ALL.R7.HELD.patch` | Ends, arrowheads and names on a graph | `7eb9a61c4b2615b3ba995877eb18c808dc0b8a56` | `9e01d6c0802a40efda9d8590e7edf22dbaddad240339951901e32297b864a4d4` |
| 7 | `WORKSHEET-7-CARDS.R6.HELD.patch` | Cards, tiles, tables to fill in | `e4d17da331243f4a7f0a3ab5a894670c322be2f0` | `adbd871bc81c218e9ad577ecfc6d367604a9429e2fb9e61069189930e77ab842` |
| **7G** | `WORKSHEET-7G-GRAPH-WITH-PARTS.R3.HELD.patch` | **New.** A graph stands with the parts asked about it, on every page they reach; a question that goes on says how it begins | `23817b74953fef1ccb2ade8a54e59587ec98b1cc` | `b7a3ef15b793db23f8ed0d0467757216ee6f78e9b9886efad040f710fa6255cf` |
| 8 | `WORKSHEET-8-STEPS.R7.HELD.patch` | Every step. Cut again on 7G, same code | `c205125e460d81badc4cf55527df7c6a60b6611a` | `1748bb7a259710f6cc7ca070c3ce09a34c884fae06cb58bd2264e0c293d7e7c3` |
| 9 | `WORKSHEET-9-KEY-WORDS.R9.HELD.patch` | The key in a reader's words. **New in it:** "figures 1, 4", not "cards 1, 4"; "9: False", not "9.: False"; "≥", not ">=" | `6c1e56cb5ad3d887920a33ecd078e0bdb6bd1c12` | `5c020f2b5275fcf98ffd9a5ba9b1cc9db2270ba483f9b6914bf0c00a0579aac4` |
| 10 | `WORKSHEET-10-ANY-LESSON.R9.HELD.patch` | A teacher's own lesson. Cut again, same code | `3d3438f57856c64f89632799ec961630008cf747` | `4e5d72c53bdbd24a633bb2cd98a6dce606d14165c2abd00b5025d7484c3b745d` |
| 11 | `WORKSHEET-11-THE-PAGE.R9.HELD.patch` | The page foot. **New in it:** a question ends above the foot, by a limit read off the foot itself | `303a3b0acf50137966023ea1d9b7308a28ce0fad` | `04b929a4a62c647f51b3993975b048c1869e7764065d91901cd579f3ee37323e` |
| 12 | `WORKSHEET-12-GRAPH-ORDER.R8.HELD.patch` | Graphs to choose from in the screen's order. Same code | `998bf3d6354fae9f5ae0d62caa9300c30b72a5d7` | `78e330baf615342e477400cc66a496860cfc00c48f9c256371141e2060226349` |
| **14** | `WORKSHEET-14-NO-EMPTY-BOX.R6.HELD.patch` | No empty working box under a printed answer. `main` prints it too: **by itself, the owner's to take or leave** | `d8f7adfccb0c81825141a0187faa6b38649062b2` | `cdc022261253b3280d058df50652a61d9372072a5cfdf95d679bbbae74366740` |
| **15** | `WORKSHEET-15-GRAPHED-SYSTEM.R5.HELD.patch` | A system "graphed for you" is graphed. The paper had an empty plane | `ae1a8520779edf525ab04c53345ac5c406e7bcbe` | `750fb772b6be68908339c97e7e8cf2ce5a6af3d7d9770e6580a999981d5772e4` |
| **16** | `WORKSHEET-16-FEWER-PAGES.R4.HELD.patch` | The same questions on fewer pages: a graph by itself stands beside its work box or its answer, a key prints no empty plane, and no heading says only "Graph" | `151f58adc6f0d8d0d6e9434c06686d2962372cca` | `d204bab734e34e248213a5c230b53a22157651339103d898910743ae866e99b9` |

## On top of 16, each by itself

| | File | What it is, and what it stands on | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| 13 | `WORKSHEET-13-WRITING-LINES.ON-16.R8.HELD.patch` | Lines in the work boxes: **by itself, the owner's to decide** | `6fa9be2cc3f51fef356ce647917ef31797af00cb` | `b713cb58b42119420bb85c3ce3a997c10955daebc6b72c3574ac9bd95c5fab7a` |
| 4D | `WORKSHEET-4D-INTERVAL-ENDS.ON-16.R6.HELD.patch` | "[0, ∞)" prints with both ends. On 16 with the student-screens lane's `INTERVAL-KEEPS-BOTH-ENDS` (`b5698589…`, tree `60acaf1b06f7`), never before it | `0cc2ea543a2fd17f5c146efe8ef722dd39b5d390` | `2b746953cdef59850f27b1bffe7990829657c60767789a4033536f3c6f394ac6` |
| 4B | `WORKSHEET-4B-SCREEN-ORDER.ON-16.R6.HELD.patch` | The sheet prints in the screen's order. On 16 with `EVEN-CHOICE-SHUFFLE-1` (`070c01df…`) and `-2A-BARE-PROP` (`c1ea450a…`), tree `54e561e592ac`; lands together with them, never before | `2f8418ac917074111218a16920811449ffd2f61f` | `c9cd7f5ab4e244e1b2df43be7574b1bc28fcef018b41dbf28fd004b62014da6a` |
| 4C | `WORKSHEET-4C-ONE-VALUE.ON-4B-16.R6.HELD.patch` | Last, on 4B. Waits for the integrator's word on `src/app/student/studentWorksheetExport.js` too | `f2b8ed89a0f5192d449efefaf6f428a3e30a3efc` | `f9a5a9816c13fb62b76358ec1d5812a1ca91fc210ef0f4452403cfee36780a18` |
| 17 | `WORKSHEET-17-FRACTIONS-APART.HELD.patch` | **Optional, held, outside the order.** The tightest three without it: `fractions-tightest-at-2px.png`. On the key, two stacked fractions one under the other stand 8.5 px apart, where they had 4.5; under 1 px without the air | `d67a60c409b7f27a74392f598584b5ac8cf9b3a1` | `eafd8b155a69e6946f4b4c0d110093b7fd97a1f18ac424df09f9516d1daccd12` |
| 18 | `WORKSHEET-18-KEY-GRAPHS-IT.HELD.patch` | **New.** Where a question says "Then graph its solution", the key says the graph too: "Number-line graph: open circle at 3, shaded left". 42 questions; the key gave the inequality alone, and `main` does | `3632d8e5495908e5ae576d9061ce0087785d5823` | `d029958442a56ecee629254bb04c5fdf11dc0d9c57a3a356d0ce3aa0179ba0cb` |

13, 4D and 4B each stand on 16, not on one another: the second to land has its change-ledger notes cut again. 4B now edits no test of `main`'s; the shuffle pair's own version of `packetToolPolishBoardTableLab` is the stricter one and stays.

17 stands on 16 as well. After it, 13, 4D and 4B conflict in the change-ledger records alone, and are cut again for those.

## Two ways to land, and the ledger

- **Each patch its own pull request, in order:** nothing more is needed. The ledger is 0 at each on its parent.
- **Several patches as one pull request:** the ledger then exits 1, because later patches change lines that earlier ones recorded. Add the join last. It holds ledger records only, nothing outside `docs/plans/switch-ledger/`: exit 1 without it, 0 with it, `switchLedger.test.mjs` 0.

| | File | For | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| join | `WORKSHEET-JOIN-1-TO-4E.RECORDS-ONLY.patch` | 1 to 4E as one pull request, on 4E | `b13fef6e9b152ecde64ba5b05f447ac9abb5ac29` | `877518b9fe9fa76f41b2b7d290562b83906e00db4f6c5d0d6b4395fe3b115c5d` |
| join | `WORKSHEET-JOIN-1-TO-15.RECORDS-ONLY.patch` | 1 to 15 as one pull request, on 15 | `fc47a9d65866f72355fabb99e007c050c6a989d1` | `5efed2ae4f2f3e35c128e7c305cacc87260ed10db7ed06d883c2306b062f9b98` |
| join | `WORKSHEET-JOIN-1-TO-16.RECORDS-ONLY.patch` | 1 to 16 as one pull request, on 16 | `24b85a613a83d230e6dfb087d4e5ce9d66cf467f` | `c08a9d60a56bebcdcb73bb2f06cee22c57cc30032145d4a2f2085376b6779ca3` |

## Laid out in a browser: all 57 built-in lessons, 171 sheets

| After | Student pages | Teacher | Key | Pages with a box over the foot's line | Pages with parts or an answer but not their picture: student, teacher |
| --- | --- | --- | --- | --- | --- |
| 4 | 1,032 | 1,441 | 788 | 0 | 28, 67 |
| 7 | 1,163 | 1,562 | 830 | 0 | 32, 75 |
| **7G** | 1,141 | 1,544 | 826 | 0 | **7, 25** |
| 8 | 1,165 | 1,582 | 819 | 0 | 21, 50 |
| 10 | 1,164 | 1,703 | 936 | 0 | 21, 81 |
| **11** | 1,149 | 1,576 | 953 | **0** | 14, 48 |
| 12 | 1,151 | 1,576 | 955 | 0 | 18, 52 |
| **14** | 1,151 | **1,449** | 955 | 0 | 18, 55 |
| *12 as it was before this cut* | *1,162* | *1,597* | *937* | ***257*** | *56, 130* |

- **Two of my own faults, mended where they came in.** Patch 11 had moved the foot up and left the limit for questions where it was. My claim for 11, "none runs over a page foot", used that same limit and was wrong; the same claim for 3 and 10 was true, the foot stood lower then. 3 and 4 had left long questions' graphs behind.
- **Still open: 22 student questions go on to a page without a picture that stood on an earlier one.** One list, agreed with the audit, on the stack to 15. My 18 pages left out six where the next page only says to build the graph.
  - Algebra 1 DOL 3 Review: 2, 4, 12; its Honors: 2, 4, 12, 14
  - T1 L3 Modeling and Solving Linear Inequalities: 12; its Honors: 10
  - T2 L1 Solving Systems by Graphing, Honors: 1
  - T2 L5 Systems of Linear Inequalities: 13, 14; its Honors: 13, 14
  - L1 Day 2 Function Attributes and Relations: 4, 5, 6, 7, and 4 of a later section
  - Thanksgiving Packet: 9; its Honors: 10; Algebra 2 Honors Packet: 4
  - On 18 it is a plane, cards or a table the student works on, which must not be printed twice. On the four of T2 L5 it is four graphs in two rows, which would fill every page. A few words, "its graph is on the page before", would help on all 22; they are new words, so they wait for the owner and nothing is built.
- **Page counts, after 9, after 15, after 16.** Student 1,163, 1,151, **1,083**; teacher 1,584, 1,328, **1,280**; key 823, 845, **738**. The table above is from before the answer lines were mended in 9. 9 brought 137 key pages at first: 117 from a line taller than its type, 20 from a pixel of air above and below every line. Both are out. It adds 4 now, over 8's 819: the air round a line with a fraction, which would touch the next one's. Student pages less than half full: 128 after 15, 114 after 16. No box over the foot's line, no notice.
- **What 17 costs.** Air above and below an answer line that holds a fraction, over all 171 sheets, on 16. The gap is ink to ink, at the 213 places on 37 keys where two such lines meet. The student sheet does not change. Picture: `docs/handoffs/lanes/worksheet-whole/fractions-apart.png`, with 2, 3 and 4 px side by side.

  | Air | Least gap | Middle gap | Key pages | Teacher pages |
  | --- | --- | --- | --- | --- |
  | none | -1.0 px | 0.5 px | 736 | 1,277 |
  | 2 px (9 to 16) | 3.0 px | 4.5 px | 738 | 1,280 |
  | 3 px | 5.0 px | 6.5 px | 739 | 1,285 |
  | **4 px (17)** | **7.0 px** | **8.5 px** | **742** | **1,288** |

- **What 16 takes away:** empty planes on the key, which `main` prints there too; answers and work boxes under a graph instead of beside it; and some ten pixels of a card with a plane, which kept two from sharing a page.
- **The long Honors packet,** after 16: **41** student pages (accepted by the lead as the target), teacher 49, key 27. `main` has 33 student pages, and prints neither the parts nor anywhere to draw for these 65 questions. The graphs lesson: 31 to 30, teacher 37 to 36, key 28 to 16.
- **The graphs lesson,** 35 questions: `main` 28 student pages, without the parts; 40 before this cut, **31** now; teacher 48 to 37. **The long Honors packet,** 65 questions: `main` 33 student pages; 34 after 4; 51 before this cut, **50** now; teacher 65 to 56. Its growth is patches 5 to 8, somewhere to draw and every step. How much of it is waste is not worked out yet.

## Existing tests of `main`'s that the stack edits

Only 2, 4, 5B and 7: the table is in `EARLIER-CUTS.md` and has not changed. Of this lane's own: `answerKeyAnswersEveryQuestion` reads "figures 1, 4" as well as "cards" (9); `worksheetPageFlow` no longer holds the number 995 (11), since `worksheetPagesAsRead` reads all 171 sheets instead.

## Colours, and why all from 4E on is cut again

CI's `audit:theme-colors` went red on 4E (found by the lead's gates), and it would have on 5, 7, 7G, 10 and 13 too. None of us had run it. **The audit is not touched and no baseline is raised.** It has no allowance for paper. It did not need one: the page sets its ink once, and the title, captions and headings of a matrix now inherit it; the thin line round a box is written once; the grey behind a table's head and the white behind its cells are gone, so the head of a table to fill in is told by its bold type alone. On paper some captions are a little darker. Every text on all 171 sheets has the same colour in the light and the dark theme. The audit is 0 at every patch from 4E on.

## What ran

- **At every cut from 4E on:** lint, switch ledger, `switchLedger.test.mjs` and `audit:theme-colors` exit 0, and no baseline is touched. The joins: ledger 1 without, 0 with.
- **The sheet's own tests,** on the cut before this one, whose code differs by the air round an answer's line: 237 at 16, 238 at 13, 239 at 4D, 245 at 4B, 246 at 4C; all pass.
- **1 to 4E, tree `ee8ad997`, on `main` `5e709c6d28ac`:** platform suite 22,245 tests, 22,243 pass, 0 fail, 2 skipped for want of the emulator; `tests/tools` 2,031, all pass; every plain check exits 0 but the change ledger, which wants the records-only join for the stack as one, and passes with it.
- **17:** lint, change ledger, `switchLedger.test.mjs` and `audit:theme-colors` exit 0; the sheet's tests, 105 in the files named for the worksheet, pass. With the air put back to 2 px its test is red. Not run on 17: the platform suite, the build and the first load.
- **18:** lint, change ledger, `switchLedger.test.mjs` and `audit:theme-colors` exit 0; 126 key and worksheet tests pass, one of which puts every graph the key says back into its question's inequality; 4 planted faults, all red. No student sheet changes; the key goes from 738 pages to 740, the teacher copy from 1,280 to 1,281. Not run on 18 yet: the platform suite, the build and the first load.
- **Faults planted, all red:** 4E.R3, 5; 7G, 16; 9's answer lines, 2; 11, 2; 14, 1; 15, 10; 16, 6, two of them the audit's. Those of 7G, 11, 14 and 15 were planted on the cut before, with the same code.
- **CI's browser jobs on 1 to 4E, tree `ee8ad997`, on `main` `5e709c6d28ac`:** 6 of 63 finished, all pass (the accessibility ratchet, contrast and targets, contrast in the dark, keyboard and names, large text 1 and 2). Stopped there, by the lead's word, to run on the newest `main`.
- **On `main` `0d0883f236ff`:** every file applies strictly but P.R4, now P.R5. P.R5: lint, change ledger, `switchLedger.test.mjs`, `audit:theme-colors` and its own test exit 0. The three joins: whole-stack ledger 0. **Running now:** the platform suite, `tests/tools` and plain checks on 1 to 4E and then on the stack to 16; CI's browser jobs on 1 to 4E, from the first; then build, budget and first load by content for every patch alone.
- **`main`'s newest change** (#942, #944) is the new student view, a guard on setup and some confirmations. It meets this stack in `vite.config.js` alone.
- **Not run:** CI's browser jobs past 4E; the emulator suites; `build:firebase`; any full suite for 13, 4D, 4B and 4C.
