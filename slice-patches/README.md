# Worksheet lane: patches

**Every patch here waits for the owner's yes.** Laid in this order on `main` `5e709c6d28ac`; each tree was made again from these files, strictly, and matches. Server functions touched: none. Earlier cuts and how they were checked: `EARLIER-CUTS.md`.

**None is ready yet.** What has run on this `main`, and what has not, is under the tables.

## First: these need no build change

| | File | What it is | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| 1 | `WORKSHEET-1-NUMBER-LINE.patch` | No answer printed under "Given" on number-line questions | `89b7299087e64b0be78d0c61a714bb2638190250` | `2852ebe6b9d3aa278e772b0aca752aeb66c26d1af344f603cf18517fa15dafae` |
| 2 | `WORKSHEET-2-ANSWER-KEY.R2.patch` | A key for every question | `b21a28e27e7dde08af6c47be9f9ac99392b7c4ac` | `3acdf64ebbfb18f9dadc3d5f42d42e2437ad70e08406d3e9c86977dd74401260` |
| 2B | `WORKSHEET-2B-WHOLE-ANSWERS.patch` | Whole answers on the key | `dc3bbecf7289b44ea103727d8fe803b9e58270f4` | `c347263321c688aea1080e75c47f0cb54247dac1903b96b3450058e92f53f17f` |
| 3 | `WORKSHEET-3-PAGE-FLOW.patch` | A long question goes over pages; one question never stops a sheet | `8086a2ddf20ad0768c45fd3d5ac08ef16c6aba54` | `a9c934d1bdd8a6b1337f0caace7275580e4c65f8c5331454e8e164e0e11df5e2` |
| 4 | `WORKSHEET-4-PARTS-AND-CHOICES.R2.patch` | Every part and every choice | `0bf96169848f7b74d50ba72032f6c389ef2031dd` | `5a23ca6356e2bf3cc30000809ecd565dc88ded07f783730f67ed1ae1e8a6e2f3` |
| 6 | `WORKSHEET-6-FIRST-PDF.ON-4.patch` | The first PDF draws as the second does | `5f26652d055413da674e4c7da8f92e7702467415` | `7543fcfa955cdfc043714f198321ebdc016d8eadb222bdd627c4b73edb7c4db4` |
| 4T | `WORKSHEET-4T-DRAWN-PARTS.patch` | A test only | `f05fd2032f6de06a88823217b44a4a426f1922a7` | `d7c0523f28e4bed92ec3a526dd2c0afda8cbfb9e34154255717f98c86e069ae6` |
| 4E | `WORKSHEET-4E-INK-IN-EVERY-THEME.R3.HELD.patch` | The title is not near white in the dark theme | `31eed93727fbceab8dd7efa882d8c1712775b687` | `14635698bd2e77803fad1f8d93f8c4791c0f260087e601091ee97f4200827443` |

## Then: these wait for the integrator's word on `vite.config.js` (P)

They are cut on 4E.

| | File | What it is | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| P | `WORKSHEET-P-PRINT-CODE-APART.R4.HELD.patch` | The build keeps the printed code in files of its own, so the first load does not move | `a57fddf63e876d053351390d6293995f660c5925` | `731ea898cfe5f97593754e5dd4537c59ca2cd6846b2a535ebb71e56252671276` |
| PT | `WORKSHEET-PT-LOADS-ARE-LISTED.patch` | A test only | `2bb849ddc10cb85bbd6767f82381f0014cdce277` | `a8cc5361b061ef85ca1660056fb4ac7f8b060095151c83e53128e08fbd357419` |
| 5 | `WORKSHEET-5-ROOM-TO-DRAW.R6.HELD.patch` | Somewhere to draw | `674e81870c5e8b48f43ff84e7be7ab0ecb0be0de` | `48c3089b1cfdaa4ec29714def027f64a340477a43cc2849c4f2419b58d924853` |
| 5B | `WORKSHEET-5B-GRAPHS-SAY-ALL.R7.HELD.patch` | Ends, arrowheads and names on a graph | `31da267f9b4f3e0f6d0d61d024bab0f462f317f3` | `9e01d6c0802a40efda9d8590e7edf22dbaddad240339951901e32297b864a4d4` |
| 7 | `WORKSHEET-7-CARDS.R6.HELD.patch` | Cards, tiles, tables to fill in | `79600725ec9f46d594743bbb20e98abd1c30d596` | `adbd871bc81c218e9ad577ecfc6d367604a9429e2fb9e61069189930e77ab842` |
| **7G** | `WORKSHEET-7G-GRAPH-WITH-PARTS.R3.HELD.patch` | **New.** A graph stands with the parts asked about it, on every page they reach; a question that goes on says how it begins | `e68aee8331a56e86d058089df313b5e655bc5202` | `b7a3ef15b793db23f8ed0d0467757216ee6f78e9b9886efad040f710fa6255cf` |
| 8 | `WORKSHEET-8-STEPS.R7.HELD.patch` | Every step. Cut again on 7G, same code | `54e1e80e03c5b6c05fd75384aa5ef286d9a8f0ad` | `1748bb7a259710f6cc7ca070c3ce09a34c884fae06cb58bd2264e0c293d7e7c3` |
| 9 | `WORKSHEET-9-KEY-WORDS.R8.HELD.patch` | The key in a reader's words. **New in it:** "figures 1, 4", not "cards 1, 4"; "9: False", not "9.: False"; "≥", not ">=" | `ff139de00c310c7abc807683a47d8721559bf1a3` | `3cd5acc58f399d316aedb0f8631ae61a35237900176c6d724881eb9732b8b979` |
| 10 | `WORKSHEET-10-ANY-LESSON.R8.HELD.patch` | A teacher's own lesson. Cut again, same code | `ad8c19e96e1d68443d413a042cd862257906cf58` | `c55487724be8f8e9ba72a94030288c3d8d945281c5c50e60a8c8893bb2d825cd` |
| 11 | `WORKSHEET-11-THE-PAGE.R8.HELD.patch` | The page foot. **New in it:** a question ends above the foot, by a limit read off the foot itself | `9419d9271377faa723ce9dbe5e555ef6d4873bc9` | `f196285a834be4db5fd019eacb1f957942170f78927d2dfd6283198907c7afc5` |
| 12 | `WORKSHEET-12-GRAPH-ORDER.R8.HELD.patch` | Graphs to choose from in the screen's order. Same code | `8b6523333aa9ea0f002a00d595ec92aa23562d31` | `78e330baf615342e477400cc66a496860cfc00c48f9c256371141e2060226349` |
| **14** | `WORKSHEET-14-NO-EMPTY-BOX.R5.HELD.patch` | No empty working box under a printed answer. `main` prints it too: **by itself, the owner's to take or leave** | `63d56ad0f3d13ed06715445e2ee6fd57164c2a4c` | `42ae62a9f06813bb8627d87fa3b191dd9fb1bde1b86a885c42a9ae0e780eb3ae` |
| **15** | `WORKSHEET-15-GRAPHED-SYSTEM.R5.HELD.patch` | A system "graphed for you" is graphed. The paper had an empty plane | `6004c0848d3424ffe8588f3f1df16f47ad9c6ed7` | `750fb772b6be68908339c97e7e8cf2ce5a6af3d7d9770e6580a999981d5772e4` |
| **16** | `WORKSHEET-16-FEWER-PAGES.R3.HELD.patch` | The same questions on fewer pages: a graph by itself stands beside its work box or its answer, a key prints no empty plane, and no heading says only "Graph" | `b0e022d9a867a2d4cdff4ef6c13f6d0cfc93f1a9` | `1edbe0be73c068a55618faffd565a333ef0bfe8f8fa8d397011c5183f6b8554a` |

## On top of 16, each by itself

| | File | What it is, and what it stands on | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| 13 | `WORKSHEET-13-WRITING-LINES.ON-16.R7.HELD.patch` | Lines in the work boxes: **by itself, the owner's to decide** | `fb5506d5b59ef157b862ed868d7ac61abcba5d3d` | `d9f6852949f9f695d02212ca3a009c93b5c4a1a93df02566a24c48e8cd14f7aa` |
| 4D | `WORKSHEET-4D-INTERVAL-ENDS.ON-16.R5.HELD.patch` | "[0, ∞)" prints with both ends. On 16 with the student-screens lane's `INTERVAL-KEEPS-BOTH-ENDS` (`b5698589…`, tree `0af020a19b58`), never before it | `91ef00eb8cb16080ca60f817eba4a0e4b8ba2cd1` | `830c8361fc848edfda8566d94c7b235e6052f2c2d34d6ad15466b18d7a73cd66` |
| 4B | `WORKSHEET-4B-SCREEN-ORDER.ON-16.R6.HELD.patch` | The sheet prints in the screen's order. On 16 with `EVEN-CHOICE-SHUFFLE-1` (`070c01df…`) and `-2A-BARE-PROP` (`c1ea450a…`), tree `3e302aeb3d60`; lands together with them, never before | `9dc72081ed38e73019cbf7625df5013a4f953abf` | `c9cd7f5ab4e244e1b2df43be7574b1bc28fcef018b41dbf28fd004b62014da6a` |
| 4C | `WORKSHEET-4C-ONE-VALUE.ON-4B-16.R6.HELD.patch` | Last, on 4B. Waits for the integrator's word on `src/app/student/studentWorksheetExport.js` too | `e53309f98a286bd4b03ec61505b7972b6694871a` | `f9a5a9816c13fb62b76358ec1d5812a1ca91fc210ef0f4452403cfee36780a18` |

13, 4D and 4B each stand on 16, not on one another: the second to land has its change-ledger notes cut again. 4B now edits no test of `main`'s; the shuffle pair's own version of `packetToolPolishBoardTableLab` is the stricter one and stays.

## Two ways to land, and the ledger

- **Each patch its own pull request, in order:** nothing more is needed. The ledger is 0 at each on its parent.
- **Several patches as one pull request:** the ledger then exits 1, because later patches change lines that earlier ones recorded. Add the join last. It holds ledger records only, nothing outside `docs/plans/switch-ledger/`: exit 1 without it, 0 with it, `switchLedger.test.mjs` 0.

| | File | For | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| join | `WORKSHEET-JOIN-1-TO-4E.RECORDS-ONLY.patch` | 1 to 4E as one pull request, on 4E | `ba4c0f880d5e24d489578adac3826e0708939397` | `877518b9fe9fa76f41b2b7d290562b83906e00db4f6c5d0d6b4395fe3b115c5d` |
| join | `WORKSHEET-JOIN-1-TO-15.RECORDS-ONLY.patch` | 1 to 15 as one pull request, on 15 | `26bed0916134f41a880b87114de9f59ffbe78105` | `b4c6f88ed0f21a12d3385a020cac45f6af75f167d8752e05a187e877e859d3b9` |
| join | `WORKSHEET-JOIN-1-TO-16.RECORDS-ONLY.patch` | 1 to 16 as one pull request, on 16 | `7ae408cd7da49b04d8d300f60f5c6be27221526c` | `e8bd52c4404ea14b30de5f0309c08d5e48680019c81b034ec0a7ffce2fa8bd9f` |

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
- **Page counts, after 9, after 15, after 16.** Student 1,163, 1,151, **1,083**; teacher 1,601, 1,346, **1,298**; key 839, 860, **752**. The table above is from before the answer lines were mended in 9; with that, 9 no longer brings the 117 key pages it did. Student pages less than half full: 128 after 15, 114 after 16. No box over the foot's line, no notice.
- **What 16 takes away:** empty planes on the key, which `main` prints there too; answers and work boxes under a graph instead of beside it; and some ten pixels of a card with a plane, which kept two from sharing a page.
- **The long Honors packet,** after 16: **41** student pages (accepted by the lead as the target), teacher 49, key 28. `main` has 33 student pages, and prints neither the parts nor anywhere to draw for these 65 questions. The graphs lesson: 31 to 30, teacher 37 to 36, key 28 to 16.
- **The graphs lesson,** 35 questions: `main` 28 student pages, without the parts; 40 before this cut, **31** now; teacher 48 to 37. **The long Honors packet,** 65 questions: `main` 33 student pages; 34 after 4; 51 before this cut, **50** now; teacher 65 to 56. Its growth is patches 5 to 8, somewhere to draw and every step. How much of it is waste is not worked out yet.

## Existing tests of `main`'s that the stack edits

Only 2, 4, 5B and 7: the table is in `EARLIER-CUTS.md` and has not changed. Of this lane's own: `answerKeyAnswersEveryQuestion` reads "figures 1, 4" as well as "cards" (9); `worksheetPageFlow` no longer holds the number 995 (11), since `worksheetPagesAsRead` reads all 171 sheets instead.

## Colours, and why all from 4E on is cut again

CI's `audit:theme-colors` went red on 4E (found by the lead's gates), and it would have on 5, 7, 7G, 10 and 13 too. None of us had run it. **The audit is not touched and no baseline is raised.** It has no allowance for paper. It did not need one: the page sets its ink once, and the title, captions and headings of a matrix now inherit it; the thin line round a box is written once; the grey behind a table's head and the white behind its cells are gone, so the head of a table to fill in is told by its bold type alone. On paper some captions are a little darker. Every text on all 171 sheets has the same colour in the light and the dark theme. The audit is 0 at every patch from 4E on.

## What ran

- **At every cut from 4E on:** lint, switch ledger, `switchLedger.test.mjs` and `audit:theme-colors` exit 0, and no baseline is touched. The joins: ledger 1 without, 0 with.
- **The sheet's own tests:** 237 at 16, 238 at 13, 239 at 4D, 245 at 4B, 246 at 4C; all pass.
- **Faults planted, all red:** 4E.R3, 5; 7G, 16; 9's answer lines, 1; 11, 2; 14, 1; 15, 10; 16, 6, two of them the audit's. Those of 7G, 11, 14 and 15 were planted on the cut before, with the same code.
- **Running now, on `main` `5e709c6d28ac`:** the platform suite, `tests/tools` and CI's plain checks on 1 to 4E, and CI's browser jobs on 1 to 4E, 63 jobs, one at a time. **Both run on tree `ee8ad9971fdd`, the one with 4E.R2: 4E.R3 changes its test file alone, so the app is the same.** Then the same suite on the stack to 16, and build, first-load budget and first load by content for every patch alone.
- **Not run:** CI's browser jobs past 4E; the emulator suites; `build:firebase`; any full suite for 13, 4D, 4B and 4C.
