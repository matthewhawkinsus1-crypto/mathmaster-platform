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
| 9 | `WORKSHEET-9-KEY-WORDS.R7.HELD.patch` | The key in a reader's words. **New in it:** "figures 1, 4", not "cards 1, 4"; "9: False", not "9.: False"; "≥", not ">=" | `5bf02fdd6b994add3d69084f5db2090ed0e665eb` | `00a29eef7671ce980cf33caecfde7a9ec53cf27e8a70e8c577d72be7b0a5d317` |
| 10 | `WORKSHEET-10-ANY-LESSON.R7.HELD.patch` | A teacher's own lesson. Cut again, same code | `fafb716e98d369f3e7c1e68cc66f7ac3770888ef` | `c5128c8a4a251a51d30645a47e3feadbacfc46eaf30acbaf89ed1a8feff92209` |
| 11 | `WORKSHEET-11-THE-PAGE.R7.HELD.patch` | The page foot. **New in it:** a question ends above the foot, by a limit read off the foot itself | `ce35874a25d20078cd3241e0a674adf3a824fa8c` | `4267fe97226507cedc94d597210cba39c02f6b848ef636ff2135de1e037a33bb` |
| 12 | `WORKSHEET-12-GRAPH-ORDER.R7.HELD.patch` | Graphs to choose from in the screen's order. Same code | `2d53b37fb2026022ba61af4bad38550a195b75b0` | `3597d40f109bf97d10be13daef85527329d031d39440fee3e14f9ae1c6d830fb` |
| **14** | `WORKSHEET-14-NO-EMPTY-BOX.R4.HELD.patch` | No empty working box under a printed answer. `main` prints it too: **by itself, the owner's to take or leave** | `28155a4ff7b4bf597b56c529ee798d3dfd21d0c0` | `cff77789ce2318d8fad3e34fe0d928bdd7a7d9bd8738170d3a56dab2f53491bb` |
| **15** | `WORKSHEET-15-GRAPHED-SYSTEM.R4.HELD.patch` | A system "graphed for you" is graphed. The paper had an empty plane | `8caf7836eb9e82c69847c78faaa029f259387392` | `1e7867d7cc85aa95a90730f3fdda33978f67145a0f21c774a78507f2e1e7d1e6` |
| 13 | `WORKSHEET-13-WRITING-LINES.ON-15.R6.HELD.patch` | Lines in the work boxes: **by itself, the owner's to decide** | `2301bc085ad3e4802ded46991c2bab4e9cb5f3c5` | `4da34f3be734a427d637e2018b4373653145644bd32f065da617f56e4da94da4` |

## On top of 15, each by itself

**16 is new and answers the open row on page counts.** On paper it changes more than the others, so it can be taken or left.

| | File | What it is, and what it stands on | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| **16** | `WORKSHEET-16-FEWER-PAGES.HELD.patch` | The same questions on fewer pages: a graph by itself stands beside its work box or its answer, an answer's lines are as tall as their type, a key prints no empty plane, and no heading says only "Graph". On 15 | `3c3d2210211962b66c1fc262507d5618798eef5d` | `edff21c8103b14a6c3348aabad8fff580f4d5c2924d03d4774534e6b0db74196` |
| 4D | `WORKSHEET-4D-INTERVAL-ENDS.ON-15.R4.HELD.patch` | "[0, ∞)" prints with both ends. On 15 with the student-screens lane's `INTERVAL-KEEPS-BOTH-ENDS` (`b5698589…`, tree `7b7ec9657106`), never before it | `5b058371328920026b194e6976935fedc4fab53f` | `4869e16d85f0eaec2f81f4c3b5f25314938f573d2727cdd50ed598d668c35860` |
| 4B | `WORKSHEET-4B-SCREEN-ORDER.ON-15.R5.HELD.patch` | The sheet prints in the screen's order. On 15 with `EVEN-CHOICE-SHUFFLE-1` (`070c01df…`) and `-2A-BARE-PROP` (`c1ea450a…`), tree `b00daf403e5a`; lands together with them, never before | `b9aae3328b9732a8436761fe4f32af3b18d8897a` | `30321eb3a566c67761acb421ad9e53f758a7d5cd4834d54cdf4ca92ef10de14b` |
| 4C | `WORKSHEET-4C-ONE-VALUE.ON-4B-15.R5.HELD.patch` | Last, on 4B. Waits for the integrator's word on `src/app/student/studentWorksheetExport.js` too | `b4f4e1cb65aecc37118b75ee0af3b429bcd67894` | `4566590296f3693d104313c7d7450ed03833782274b795359cb4ee0f5d02b1c1` |

16, 13, 4D and 4B each stand on 15, not on one another: the second to land has its change-ledger notes cut again. 4B now edits no test of `main`'s; the shuffle pair's own version of `packetToolPolishBoardTableLab` is the stricter one and stays.

## Two ways to land, and the ledger

- **Each patch its own pull request, in order:** nothing more is needed. The ledger is 0 at each on its parent.
- **Several patches as one pull request:** the ledger then exits 1, because later patches change lines that earlier ones recorded. Add the join last. It holds ledger records only, nothing outside `docs/plans/switch-ledger/`: exit 1 without it, 0 with it, `switchLedger.test.mjs` 0.

| | File | For | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| join | `WORKSHEET-JOIN-1-TO-4E.RECORDS-ONLY.patch` | 1 to 4E as one pull request, on 4E | `ba4c0f880d5e24d489578adac3826e0708939397` | `877518b9fe9fa76f41b2b7d290562b83906e00db4f6c5d0d6b4395fe3b115c5d` |
| join | `WORKSHEET-JOIN-1-TO-15.RECORDS-ONLY.patch` | 1 to 15 as one pull request, on 15 | `8fbeaf0b52bcfdf7e53549a162058c4b417a5fde` | `300828a1eb9f765a6135a3835f6624a9d75fabde9622c2793b7ffbfa5b0008ca` |
| join | `WORKSHEET-JOIN-1-TO-16.RECORDS-ONLY.patch` | 1 to 16 as one pull request, on 16 | `a6f8d234517c89c8aec5e6b2e260372d0478c15d` | `ad6da5abde995cbde5cece33c2c84abdbf520190c55bb9521cea307ff68e41ad` |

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
- **Still open: student pages that go on without their picture, 18, and 17 with 16.** Twelve are a plane, cards or a table the student works on, which must not be printed twice: Algebra 1 DOL 3 Review 4 and 12, its Honors 4, 12 and 14; Thanksgiving Packet 9, Honors 10; Algebra 2 Honors Packet 4; L1 Day 2 Function Attributes 4 (two of that number) and 5; T2 L1 Honors 1. Six are four graphs in two rows, which would fill every page: T2 L5 13 and 14, both versions. On these the page now says how the question begins.
- **The page counts, open by the lead's ruling, and what 16 does.** All lessons, stack to 15, then with 16: student 1,151 to **1,083**, teacher 1,449 to **1,298**, key 955 to **752**. Student pages less than half full: 128 to 114. No box over the foot's line, no notice, every part still there.
- **What was waste:** 117 key pages were 9's, whose answer lines stood in a line taller than their type; the rest of the key's was empty planes, which `main` prints there too, and answers set under a graph instead of beside it. On student sheets a card with a plane was some ten pixels too tall for two to share a page.
- **The long Honors packet:** 50 to **41** student pages, teacher 56 to 49, key 40 to 28. `main` has 33 student pages, and prints neither the parts nor anywhere to draw for these 65 questions. The graphs lesson: 31 to 30, teacher 37 to 36, key 28 to 16.
- **The graphs lesson,** 35 questions: `main` 28 student pages, without the parts; 40 before this cut, **31** now; teacher 48 to 37. **The long Honors packet,** 65 questions: `main` 33 student pages; 34 after 4; 51 before this cut, **50** now; teacher 65 to 56. Its growth is patches 5 to 8, somewhere to draw and every step. How much of it is waste is not worked out yet.

## Existing tests of `main`'s that the stack edits

Only 2, 4, 5B and 7: the table is in `EARLIER-CUTS.md` and has not changed. Of this lane's own: `answerKeyAnswersEveryQuestion` reads "figures 1, 4" as well as "cards" (9); `worksheetPageFlow` no longer holds the number 995 (11), since `worksheetPagesAsRead` reads all 171 sheets instead.

## Colours, and why all from 4E on is cut again

CI's `audit:theme-colors` went red on 4E (found by the lead's gates), and it would have on 5, 7, 7G, 10 and 13 too. None of us had run it. **The audit is not touched and no baseline is raised.** It has no allowance for paper. It did not need one: the page sets its ink once, and the title, captions and headings of a matrix now inherit it; the thin line round a box is written once; the grey behind a table's head and the white behind its cells are gone, so the head of a table to fill in is told by its bold type alone. On paper some captions are a little darker. Every text on all 171 sheets has the same colour in the light and the dark theme. The audit is 0 at every patch from 4E on.

## What ran

- **At every cut from 4E on:** lint, switch ledger, `switchLedger.test.mjs` and `audit:theme-colors` exit 0. **The audit's baselines are not touched, and no baseline patch is needed: 0 colours are added.**
- **The sheet's own tests** at 4D, 4B and 4C on this base: 236, 251 and 252, all pass.
- **Page counts** were made on the cut before, on `main` `c9734b4b6bbe`; those of 15 were counted again after the colours and are the same. The code that lays the pages has not changed since.
- **Faults planted, all red,** on the cut before the colours: 13 in 7G and 3 more in made-up questions, 2 in 11, 1 in 14; on 4E.R3, 5: a pale page ink, a title of its own colour, a title that says nothing, a pale section heading, and one that says nothing.
- **4E.R3 differs from R2 by its test alone,** which now holds the ink's contrast on white; the audit had shown that a near-white ink passed it. Every tree after it differs from the one before by that one test file, so what runs on the trees before holds for the app.
- **Running now, on `main` `5e709c6d28ac`, on the trees before 4E.R3:** the platform suite, `tests/tools` and CI's plain checks on 1 to 4E, then on the stack to 15; CI's browser jobs on 1 to 4E, 63 jobs, one at a time; then build, first-load budget and first load by content for every patch alone.
- **16:** 5 faults planted, 5 red; the sheet's 207 tests pass; lint, ledger, `switchLedger.test.mjs` and `audit:theme-colors` 0. No build, first load, suite or browser job yet.
- **Not run:** CI's browser jobs on P to 15 and on 4D, 4B, 4C; the emulator suites; `build:firebase`; any full suite for 13, 4D, 4B and 4C.
