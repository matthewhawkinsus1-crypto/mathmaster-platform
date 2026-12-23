# Worksheet lane: patches

**NOT READY: 9.R12 and everything laid on it (10 to 18, 4B, 4C, 4D, joins 15 and 16). The whole platform suite is through on the stack to 16 and still running on 9 alone; do not take them until this line is gone.**

**Every patch here waits for the owner's yes.** Laid in this order on `main` `6cfea1a5890e`; each tree was made again from these files, strictly, and matches. Server functions touched: none. Earlier cuts and how they were checked: `EARLIER-CUTS.md`.

**None is ready yet.** What has run on this `main`, and what has not, is under the tables.

## First: these need no build change

| | File | What it is | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| 1 | `WORKSHEET-1-NUMBER-LINE.patch` | No answer printed under "Given" on number-line questions | `9e0c20bab3fa63c5ab8cedaad20765446967ea79` | `2852ebe6b9d3aa278e772b0aca752aeb66c26d1af344f603cf18517fa15dafae` |
| 2 | `WORKSHEET-2-ANSWER-KEY.R2.patch` | A key for every question | `321aa94f86f7ec86e5690b44f7256ca856184c6e` | `3acdf64ebbfb18f9dadc3d5f42d42e2437ad70e08406d3e9c86977dd74401260` |
| 2B | `WORKSHEET-2B-WHOLE-ANSWERS.patch` | Whole answers on the key | `4ac4232fa344ffacb049e194c4c2eb927f3dac31` | `c347263321c688aea1080e75c47f0cb54247dac1903b96b3450058e92f53f17f` |
| 3 | `WORKSHEET-3-PAGE-FLOW.patch` | A long question goes over pages; one question never stops a sheet | `4a649360d8d44d658ad37b114168b980a1e63795` | `a9c934d1bdd8a6b1337f0caace7275580e4c65f8c5331454e8e164e0e11df5e2` |
| 4 | `WORKSHEET-4-PARTS-AND-CHOICES.R2.patch` | Every part and every choice | `efe5e8bd17176ff7c6efd8a1285105f846246e85` | `5a23ca6356e2bf3cc30000809ecd565dc88ded07f783730f67ed1ae1e8a6e2f3` |
| 6 | `WORKSHEET-6-FIRST-PDF.ON-4.patch` | The first PDF draws as the second does | `1bd6768899b4d696c95765544f5c448e23bf367f` | `7543fcfa955cdfc043714f198321ebdc016d8eadb222bdd627c4b73edb7c4db4` |
| 4T | `WORKSHEET-4T-DRAWN-PARTS.patch` | A test only | `f7047fbaa31a68bbfbf5445f16c7fa61c6d1588e` | `d7c0523f28e4bed92ec3a526dd2c0afda8cbfb9e34154255717f98c86e069ae6` |
| 4E | `WORKSHEET-4E-INK-IN-EVERY-THEME.R3.HELD.patch` | The title is not near white in the dark theme | `ae1a5a7a40854ba6fdd6b2b0b3be09b6e2d3c090` | `14635698bd2e77803fad1f8d93f8c4791c0f260087e601091ee97f4200827443` |

## Then: these wait for the integrator's word on `vite.config.js` (P)

They are cut on 4E.

| | File | What it is | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| P | `WORKSHEET-P-PRINT-CODE-APART.R5.HELD.patch` | The build keeps the printed code in files of its own, so the first load does not move. **Cut again:** `main` reordered the imports of `vite.config.js`; its order is kept and the one import of ours stands after `preloadOnlyWhatIsMissing` | `72d68c168705fca184e5b4788375e307f24b0790` | `dbe2aafdf286c2bfca1c7ba218d3965fcb3940d33b963fcb3028a5db0f3599a3` |
| PT | `WORKSHEET-PT-LOADS-ARE-LISTED.patch` | A test only | `067d09966966117b20e0c1804a9c66d2e5cec390` | `a8cc5361b061ef85ca1660056fb4ac7f8b060095151c83e53128e08fbd357419` |
| 5 | `WORKSHEET-5-ROOM-TO-DRAW.R6.HELD.patch` | Somewhere to draw | `bc5c3112ea8cfcaa156bae51b184d9801006b99a` | `48c3089b1cfdaa4ec29714def027f64a340477a43cc2849c4f2419b58d924853` |
| 5B | `WORKSHEET-5B-GRAPHS-SAY-ALL.R7.HELD.patch` | Ends, arrowheads and names on a graph | `14c86bc2fa6c256ee1cea4f5ca73fe097accbf11` | `9e01d6c0802a40efda9d8590e7edf22dbaddad240339951901e32297b864a4d4` |
| 7 | `WORKSHEET-7-CARDS.R6.HELD.patch` | Cards, tiles, tables to fill in | `c3ad929a84cd03b89acaf86978c36bb337102254` | `adbd871bc81c218e9ad577ecfc6d367604a9429e2fb9e61069189930e77ab842` |
| **7G** | `WORKSHEET-7G-GRAPH-WITH-PARTS.R3.HELD.patch` | **New.** A graph stands with the parts asked about it, on every page they reach; a question that goes on says how it begins | `b1f133f4e2543dbc80e4f79c967f3c2c30c52b7b` | `b7a3ef15b793db23f8ed0d0467757216ee6f78e9b9886efad040f710fa6255cf` |
| 8 | `WORKSHEET-8-STEPS.R7.HELD.patch` | Every step. Cut again on 7G, same code | `46d4aef6072a16d3393b9d61e003f63a55ec0d01` | `1748bb7a259710f6cc7ca070c3ce09a34c884fae06cb58bd2264e0c293d7e7c3` |
| 9 | `WORKSHEET-9-KEY-WORDS.R12.HELD.patch` | The key in a reader's words. **New in it:** "figures 1, 4", not "cards 1, 4"; "9: False", not "9.: False"; "≥", not ">=" | `a67117e37bf3775eb4b72d6e467c0f2aafd27ba2` | `37b0edc5439fa7908b7e742b3080c5732b038e35e20bf3c33dde17176bae20c0` |
| 10 | `WORKSHEET-10-ANY-LESSON.R12.HELD.patch` | A teacher's own lesson. Cut again, same code | `5a6bafc3a573f392f551cf39f2aa9d1ecadd4ac2` | `bcf7fd3db8b12908f99da6838d7b09ce63d9815024a8e35a4777ff40a4e36163` |
| 11 | `WORKSHEET-11-THE-PAGE.R12.HELD.patch` | The page foot. **New in it:** a question ends above the foot, by a limit read off the foot itself | `6130959a148ad6db2558a322d805834833c96fcd` | `803dd8fe86577bccb91a7d3c3d4543ce0112867f46478becbb8daca838059c44` |
| 12 | `WORKSHEET-12-GRAPH-ORDER.R11.HELD.patch` | Graphs to choose from in the screen's order. Same code | `98184594e1b23a646d1cdecd61c5f5a8cf60adf3` | `bb0a9cd26a7b4c70557dc36a4d74273bcf87efd0bed2018f4448f397b60b4271` |
| **14** | `WORKSHEET-14-NO-EMPTY-BOX.R9.HELD.patch` | No empty working box under a printed answer. `main` prints it too: **by itself, the owner's to take or leave** | `2d8592150317e6aa1ceea9d963be88b087f06f21` | `0fea7a55eec8240f21407e1fbb43641c61bbdce318851597ee9c01faca56c47f` |
| **15** | `WORKSHEET-15-GRAPHED-SYSTEM.R8.HELD.patch` | A system "graphed for you" is graphed. The paper had an empty plane | `911e3346622d2bc25df770bf748f3dba158fc46f` | `4c3fa652de16bb721cc191e9a9c26d2780e1eb85863c86defe71f96bd5520f6b` |
| **16** | `WORKSHEET-16-FEWER-PAGES.R7.HELD.patch` | The same questions on fewer pages: a graph by itself stands beside its work box or its answer, a key prints no empty plane, and no heading says only "Graph" | `1d8c23171004d9429451bb0d9f7ca065f3c19665` | `3497fce39e9b62838f1507522de393072fc949adf9e3ba082f159176892c3548` |
| **18** | `WORKSHEET-18-KEY-GRAPHS-IT.R4.HELD.patch` | **New.** Where a question says "Then graph its solution", the key says the graph too: "Number-line graph: open circle at 3, shaded left". 42 questions; the key gave the inequality alone, and `main` does | `96f55628a0a7ae44ff9cb686113144f24f2c94f4` | `4db91d99dffd73f6b9ff8bfb6cde05ddf1d12abc8dd2b580d1506609a5b5058d` |
| 19 | `WORKSHEET-19-PUT-BACK-TEST.patch` | A test only, for 9: a formula measured for its air is put back as it was. Red with that step taken out | `381673ff78a59d274564d14ee491319387556f6b` | `69c38ac483fb2f5a3779194b84bd917f62c0f16b0c01058a9dc7c76f74a3f4bf` |

## After 19, in this order

The order proposed: **1 to 19, then 17, 13, 4D, 4B, 4C, one on another.** 1 to 19 wait for the owner alone (and P for the integrator's word on `vite.config.js`). 17 and 13 are choices, so nothing before them leans on them. 4D, 4B and 4C wait for other lanes' patches, so they come last. If one is left out, those after it keep their code and have their change-ledger records cut again.

| | File | What it is, and what it stands on | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| 17 | `WORKSHEET-17-FRACTIONS-APART.ON-19.R5.HELD.patch` | **The owner's to take or leave.** On 19. The tightest three without it: `fractions-tightest-at-2px.png`. On the key, two stacked fractions one under the other stand 8.5 px apart, where they had 4.5; under 1 px without the air | `7ee9f3d5916e1a5f539db5a7d83b9619284adc1e` | `d5de17209381c270eccb7ca06404b8b86213bdefd2aacd62024abcfed3f2bfa0` |
| 13 | `WORKSHEET-13-WRITING-LINES.ON-17.R12.HELD.patch` | Lines in the work boxes: **the owner's to decide.** On 17 | `c0a37ba162b287fa1637858e5a6b41029943342c` | `010cca152693759c266cdf5de006e4645c7a863484bdd27f8db3a1d29e0a9462` |
| 4D | `WORKSHEET-4D-INTERVAL-ENDS.ON-13.R10.HELD.patch` | "[0, ∞)" prints with both ends. On 13 with the student-screens lane's `INTERVAL-KEEPS-BOTH-ENDS` (`b5698589…`, tree `a35b89f67a02`), never before it | `278b4941143900e1a9d04e0cdc25e494e112d631` | `fd484a20bedf350df80558238e7a04800378e5b1a4f6de8c07abc32bfbf2ca95` |
| 4B | `WORKSHEET-4B-SCREEN-ORDER.ON-4D.R10.HELD.patch` | The sheet prints in the screen's order. On 4D with `EVEN-CHOICE-SHUFFLE-1` (`070c01df…`) and `-2C-MIN-ONE-LINE` (`39ca8017…`), tree `92d32bd9d05f`; lands together with them, never before. **Cut again,** its own test alone: two lines name the prop the shuffle pair now hands the question screen. The same file serves the pair's other form, 2C | `f1addd922bb611f4e4fe4b4a17163bc581debde7` | `4f1b0abe5c3057dea41a462084d82ea655f6753a583be0d2416afbe8c4d6d711` |
| 4C | `WORKSHEET-4C-ONE-VALUE.ON-4B.R7.HELD.patch` | Last, on 4B. Waits for the integrator's word on `src/app/student/studentWorksheetExport.js` too | `940916fb1dff098e54285e78894941636b338cdd` | `202630e15dfa78e22435588abb52fc729177080f3de0692c52d19b6a0c14d4c3` |

4B edits no test of `main`'s; the shuffle pair's own version of `packetToolPolishBoardTableLab` is the stricter one and stays. The code of all five is what the audit read on 16; their names say what they stand on now.

## Two ways to land, and the ledger

- **Each patch its own pull request, in order:** nothing more is needed. The ledger is 0 at each on its parent.
- **Several patches as one pull request:** the ledger then exits 1, because later patches change lines that earlier ones recorded. Add the join last. It holds ledger records only, nothing outside `docs/plans/switch-ledger/`: exit 1 without it, 0 with it, `switchLedger.test.mjs` 0.

| | File | For | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| join | `WORKSHEET-JOIN-1-TO-4E.RECORDS-ONLY.patch` | 1 to 4E as one pull request, on 4E | `5256648cf63f12e166920bcfb7867ede1605dd5a` | `877518b9fe9fa76f41b2b7d290562b83906e00db4f6c5d0d6b4395fe3b115c5d` |
| join | `WORKSHEET-JOIN-1-TO-15.RECORDS-ONLY.patch` | 1 to 15 as one pull request, on 15 | `a52d2f89d208516a1c9843c74e5fc25339318798` | `38e3201d33528865a77238c2a1cd9027b214df554711c8e47f1dabad2977dca7` |
| join | `WORKSHEET-JOIN-1-TO-16.RECORDS-ONLY.patch` | 1 to 16 as one pull request, on 16 | `cc8a97460cb48df3adc222558eaa50efef99a24c` | `b532ed72f90b0ea14eba700c48443007fb66c55e9c848af0fb4f35e1a618cc3b` |
| join | `WORKSHEET-JOIN-1-TO-19.RECORDS-ONLY.patch` | 1 to 19 as one pull request, on 19 | `e5fe79628308f7c5197950f97ddd0ea0dde27612` | `796a5723bb95bf22ba2101e2ca55e535bc6180c977c6e3fd91a69c13bb9ee083` |
| join | `WORKSHEET-JOIN-1-TO-13.RECORDS-ONLY.patch` | 1 to 19 with 17 and 13 as one pull request, on 13 | `4bdce3d1ab256d22d1166140ba131b14c7e5591a` | `1a640e7013a7dab2e7444a76e6193d4998991f56f0f55cc1cfe4e5dedb40ad41` |

4D, 4B and 4C have no join: each lands by itself, after its partner from another lane.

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
- **Air on the key's tall lines (9.R12).** 9.R9 gave air to a line with a fraction and none to a root, whose bar then touched the line above: √y over √(15a) read as y over 15a. Now any answer line drawn taller than its type has the 2 px. The height of the line's box does not tell, since a root's is a plain line's; so each formula is measured with no line height, on its page, once its fonts are here. **9.R10 and 9.R11 are withdrawn.** 9.R10 read MathLive's own class names, which `mathLiveCompat.test.mjs` forbids outside one file; 9.R11 measured between the wait for the fonts and the reading of the page, whose order `worksheetPageFlow.test.mjs` of patch 6 holds. 9.R12 measures as part of that reading. Some 60 lines that are a product of brackets measure as high as a root and have air they could do without. Over all 171 sheets, 3,754 pairs of neighbouring answer lines, ink to ink, on the tree after 16. Picture: `docs/handoffs/lanes/worksheet-whole/roots-apart.png`.

  | | Touch | Under 2 px | Under 3 px | Least | Key pages | Teacher pages |
  | --- | --- | --- | --- | --- | --- | --- |
  | No air | 20 | 162 | 214 | -1.0 px | 736 | 1,277 |
  | 9.R9, fractions only | 0 | 6, on 6 keys | 16 | 0.0 px | 738 | 1,280 |
  | **9.R12** | **0** | **0** | **3** | **2.7 px** | **738** | **1,281** |
  | 17 on 9.R10 | 0 | 0 | 0 | 3.6 px | 743 | 1,288 |

  The student sheet stays at 1,083. The table under 17 below was measured on 9.R9.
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

## 9.R9 to 9.R12: old and new, side by side

The code of 12, 13, 14, 15, 16, 18, 4B, 4C and 4D has not changed. Where a sum changes too, it is by the lines round a hunk or by the ledger's records.

| Patch | At `7c7ed11b8` (on 9.R9) | At `2532476b7` (on 9.R10, withdrawn) | At `f3bd3841b` (on 9.R12) |
| --- | --- | --- | --- |
| 9 | R9 5c020f2b | R10 451ed992 | R12 37b0edc5 |
| 10 | R9 4e5d72c5 | R10 f37c281a | R12 bcf7fd3d |
| 11 | R9 04b929a4 | R10 e45b5921 | R12 803dd8fe |
| 12 | R8 78e330ba | R9 a51af380 | R11 bb0a9cd2 |
| 14 | R6 cdc02226 | R7 beb37f2e | R9 0fea7a55 |
| 15 | R5 750fb772 | R6 238cf33d | R8 4c3fa652 |
| 16 | R4 d204bab7 | R5 31e7fd06 | R7 3497fce3 |
| 13 | R8 b713cb58 | R9 7ab7ae54 | R11 3cb05563 |
| 4D | R6 2b746953 | R7 ba2ed33b | R9 8d658823 |
| 17 | R1 eafd8b15 | R2 844dbde4 | R4 ae466730 |
| 18 | not cut yet | R2 b943b9a9 | R4 4db91d99 |
| 4B | R6 c9cd7f5a | R6 c9cd7f5a | R9 f09897c2 |
| 4C | R6 f9a5a981 | R6 f9a5a981 | R6 f9a5a981 |
| JOIN-1-TO-15 | 5efed2ae | 24a61f10 | 38e3201d |
| JOIN-1-TO-16 | c08a9d60 | 5612f0aa | b532ed72 |
## What ran

- **At every cut from 4E on:** lint, switch ledger, `switchLedger.test.mjs` and `audit:theme-colors` exit 0, and no baseline is touched. The joins: ledger 1 without, 0 with.
- **The sheet's own tests,** on the cut before this one, whose code differs by the air round an answer's line: 237 at 16, 238 at 13, 239 at 4D, 245 at 4B, 246 at 4C; all pass.
- **1 to 4E, tree `ee8ad997`, on `main` `5e709c6d28ac`:** platform suite 22,245 tests, 22,243 pass, 0 fail, 2 skipped for want of the emulator; `tests/tools` 2,031, all pass; every plain check exits 0 but the change ledger, which wants the records-only join for the stack as one, and passes with it.
- **17:** lint, change ledger, `switchLedger.test.mjs` and `audit:theme-colors` exit 0; the sheet's tests, 105 in the files named for the worksheet, pass. With the air put back to 2 px its test is red. Not run on 17: the platform suite, the build and the first load.
- **18:** lint, change ledger, `switchLedger.test.mjs` and `audit:theme-colors` exit 0; 126 key and worksheet tests pass, one of which puts every graph the key says back into its question's inequality; 4 planted faults, all red. No student sheet changes; the key goes from 738 pages to 740, the teacher copy from 1,280 to 1,281. Not run on 18 yet: the platform suite, the build and the first load.
- **9.R12 and all laid on it:** 12, 14 to 16, 13, 4D, 4B and 18 are the same code; 10 and 11 carry the one new call in the step that reads the page; 17 changes the same rule. Lint, change ledger, `switchLedger.test.mjs` and `audit:theme-colors` exit 0 at each. The new test holds seven kinds of tall line and six plain ones, their heights read from MathLive's own markup, in the test file alone. Five faults planted, all red: the limit at 1.25 and at 0.95, the line height left on, the measuring not called, the air not given. With 9.R9's rule a root, a root of a number and a power on a power come out wrong.
- **4B.R7 and 4C on it:** lint, change ledger, `switchLedger.test.mjs` and `audit:theme-colors` exit 0 for 4B, change ledger 0 for 4C; `worksheetPrintsWhole` 14 of 14, and red with the prop taken away.
- **Fonts.** The formulas are set in the KaTeX faces the repository carries. **The words are set in the machine's fonts,** and nothing is embedded: a page of the PDF is a picture, so it looks the same to every reader, but how it is laid out depends on the machine that made it. Read from the browser itself, over every letter of all 171 sheets (`docs/handoffs/lanes/worksheet-whole/fonts/`):
  - The body names Arial. Here and in CI's fonts that is Liberation Sans, made to Arial's widths.
  - The sheet's title and its section headings take the site's own heading font: Inter here, DejaVu Sans in CI.
  - A few signs Liberation Sans lacks come from Inter here and from DejaVu Sans in CI.

  Counted again in CI's fonts on the tree after 16: the same page counts, no box over the foot, the same answer lines with air, no graph label past its picture's edge. As a trial of a machine without Arial, all of it in the wider DejaVu Sans: 1,133, 1,338 and 766 pages, still none over the foot, since the limit is read off the page as it is drawn. The gaps between answer lines were measured once, in the body's own font, and not again in the other two; the lines that came closest are formulas, in the carried faces. **So the page counts are for a machine with Arial or a face of its widths; that nothing crosses the foot held in all three.**
- **CI's browser jobs** passed so far, 6 on `5e709c6d28ac` and 2 on `0d0883f236ff`, measure what a screen shows and were drawn in Inter: **they are not counted**, and all 63 run again in CI's fonts.
- **Faults planted, all red:** 4E.R3, 5; 7G, 16; 9's answer lines, 2; 11, 2; 14, 1; 15, 10; 16, 6, two of them the audit's. Those of 7G, 11, 14 and 15 were planted on the cut before, with the same code.
- **CI's browser jobs on 1 to 4E, tree `ee8ad997`, on `main` `5e709c6d28ac`:** 6 of 63 finished, all pass (the accessibility ratchet, contrast and targets, contrast in the dark, keyboard and names, large text 1 and 2). Stopped there, by the lead's word, to run on the newest `main`.
- **On `main` `0d0883f236ff`:** every file applies strictly but P.R4, now P.R5. P.R5: lint, change ledger, `switchLedger.test.mjs`, `audit:theme-colors` and its own test exit 0. The three joins: whole-stack ledger 0. The platform suite, `tests/tools` and plain checks on 1 to 4E then every patch alone with build, budget and first load by content, then the stack to 16; CI's browser jobs on 1 to 4E, from the first.
- **The stack to 16, tree `f613fdb854e7`, on `main` `dc8f618d28a3`:** platform suite 22,423 tests, 22,421 pass, 0 fail, 2 skipped for want of the emulator; `tests/tools` 2,031, all pass; every plain check exits 0, the change ledger with the records-only join.
- **`main` moved twice since.** `c31cb695c453` changed 38 lesson files: 59 printed questions read differently, by the lessons' own words and numbers, and the sheets go to 1,084 student, 1,283 teacher and 738 key pages, none over the foot. The 273 test files that read the sheet, the lessons or the sources pass on the stack to 16 there, 3,123 tests. `6cfea1a5890e` changed one server function. Every patch file applies strictly on both, unchanged, and the three joins leave the whole-stack ledger at 0. **Running on `6cfea1a5890e`:** the whole suite on 9 alone; then `tests/tools` and plain checks on 1 to 4E, and every patch alone.
- **CI's browser jobs on 1 to 4E,** in CI's fonts, on `dc8f618d28a3`, tree `54f434090d8c`: running, 7 of 63 finished, all pass. Those not begun when that run ends go on on the newest `main`; each job's `main` will be named here.
- **19 and the five after it:** lint, change ledger, `switchLedger.test.mjs` and `audit:theme-colors` exit 0 at each; the sheet's, the key's and the order's tests, 145 at 19, 146 at 13, 166 at 4C, all pass.
- **Still to run:** CI's browser jobs, the whole list without a filter, on the top of the order; every emulator command of `full-platform-suite.yml`, `test:rules` among them, and `build:firebase`; the whole platform suite past 16 here (the audit's own passed after 18 and after 4C, on `c31cb695c453`).
