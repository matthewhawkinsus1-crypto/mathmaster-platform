# Worksheet lane: patches

## 2, 2B and 3 on `main` `bbd2fce5a9fd` (tree `6af0a9685736`), 25 December 2026

**1 is on `main`,** whole, with polish set A: do not apply it. Lay these in order.

| | File | Tree after | sha256 |
| --- | --- | --- | --- |
| 2 | `WORKSHEET-2-ANSWER-KEY.R2.patch`, the same file | `ffa720c19787edcfac4bc92d747e91e6d8cb2b79` | `3acdf64ebbfb18f9dadc3d5f42d42e2437ad70e08406d3e9c86977dd74401260` |
| 2B | `WORKSHEET-2B-WHOLE-ANSWERS.patch`, the same file | `b5efa4f0580e0c80bc6e57aa22971d16dcc57c3e` | `c347263321c688aea1080e75c47f0cb54247dac1903b96b3450058e92f53f17f` |
| 3 | `WORKSHEET-3-PAGE-FLOW.R2.HELD.patch`, **new cut**: one ledger file, which set A also brings; no line of code or test differs | `aee0cde3f1db04f8fc1e8aa06f1c8c1384242bfa` | `b9b85142aa0faa8c6467be41ffbc52dd719a356fee88f8b8b61b0edc2551d65e` |
| join | `WORKSHEET-JOIN-2-TO-2B-OR-3.RECORDS-ONLY.patch`, **new**: one record. On 2B, or on 3, where they land as one pull request | on 2B `9738d60c1d7f`, on 3 `cbe3443ab18d` | `aad290cdd9aa0d220e8a664f8ac8365bbba85ff03924d3fdbb11052afed72a15` |

The table below is the whole order as it stood on `8397800f19fe`. **4 and all after it are not yet laid on this `main`;** their joins count patch 1 and are to be made again.

**The owner's yes (Q347, 24 December 2026) covers 1, 2, 2B and 3, and nothing else here.** Each may merge once its checks are clean. Every other patch **waits for the owner's yes**, and 4 and all after it wait for 20 as well.

**The worksheet audit's word is TAKE on every patch and join but 22, which it is reading.** **Still owed:** CI's own run on each pull request; CI's browser list on the tree after 13 (the audit's machine); P's word from the integrator.

Laid in this order on `main` `8397800f19fe`; each tree was made again from these files, strictly, and matches. Server functions touched: none. Earlier cuts and how they were checked: `EARLIER-CUTS.md`.

## First: these need no build change

| | File | What it is | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| 1 | `WORKSHEET-1-NUMBER-LINE.patch` | No answer printed under "Given" on number-line questions | `41048e01e8cfb9edbd2532bfdade6e39b22e2692` | `2852ebe6b9d3aa278e772b0aca752aeb66c26d1af344f603cf18517fa15dafae` |
| 2 | `WORKSHEET-2-ANSWER-KEY.R2.patch` | A key for every question | `9f0317e19c179a60a2d646941fa4276180e62d0a` | `3acdf64ebbfb18f9dadc3d5f42d42e2437ad70e08406d3e9c86977dd74401260` |
| 2B | `WORKSHEET-2B-WHOLE-ANSWERS.patch` | Whole answers on the key | `8d698ddaba0372e17acda07a9de30d778d5b8051` | `c347263321c688aea1080e75c47f0cb54247dac1903b96b3450058e92f53f17f` |
| 3 | `WORKSHEET-3-PAGE-FLOW.patch` (replaced by R2, above) | A long question goes over pages; one question never stops a sheet | `bd31d3b7d5ab5299af65527fa9b6b8bcaac94b8c` | `a9c934d1bdd8a6b1337f0caace7275580e4c65f8c5331454e8e164e0e11df5e2` |
| 4 | `WORKSHEET-4-PARTS-AND-CHOICES.R2.patch` | Every part and every choice | `37ffe4cb6b48145de5090d93430764ebde293562` | `5a23ca6356e2bf3cc30000809ecd565dc88ded07f783730f67ed1ae1e8a6e2f3` |
| 6 | `WORKSHEET-6-FIRST-PDF.ON-4.patch` | The first PDF draws as the second does | `d82da69b631ddb1f4416453bd94340cfdecf2442` | `7543fcfa955cdfc043714f198321ebdc016d8eadb222bdd627c4b73edb7c4db4` |
| 4T | `WORKSHEET-4T-DRAWN-PARTS.patch` | A test only | `3b1b31726d5ad7e4da54b4d63b61d70ce8f64431` | `d7c0523f28e4bed92ec3a526dd2c0afda8cbfb9e34154255717f98c86e069ae6` |
| 4E | `WORKSHEET-4E-INK-IN-EVERY-THEME.R3.HELD.patch` | The title is not near white in the dark theme | `14e41021cbc0d38e364382ee3bcb10efa83924db` | `14635698bd2e77803fad1f8d93f8c4791c0f260087e601091ee97f4200827443` |

## Then: these wait for the integrator's word on `vite.config.js` (P)

They are cut on 4E.

| | File | What it is | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| P | `WORKSHEET-P-PRINT-CODE-APART.R5.HELD.patch` | The build keeps the printed code in files of its own, so the first load does not move. **Cut again:** `main` reordered the imports of `vite.config.js`; its order is kept and the one import of ours stands after `preloadOnlyWhatIsMissing` | `95b95d89925f64edba23595efd797df65abf79a2` | `dbe2aafdf286c2bfca1c7ba218d3965fcb3940d33b963fcb3028a5db0f3599a3` |
| PT | `WORKSHEET-PT-LOADS-ARE-LISTED.patch` | A test only | `1202fa18d90073a82ef182ea5484f72264adb66e` | `a8cc5361b061ef85ca1660056fb4ac7f8b060095151c83e53128e08fbd357419` |
| 5 | `WORKSHEET-5-ROOM-TO-DRAW.R6.HELD.patch` | Somewhere to draw | `026658a0c6390f13b58c04a9ded33662953de543` | `48c3089b1cfdaa4ec29714def027f64a340477a43cc2849c4f2419b58d924853` |
| 5B | `WORKSHEET-5B-GRAPHS-SAY-ALL.R7.HELD.patch` | Ends, arrowheads and names on a graph | `6fdfc0a04e7d7db80561237042ab15fefbe18119` | `9e01d6c0802a40efda9d8590e7edf22dbaddad240339951901e32297b864a4d4` |
| 7 | `WORKSHEET-7-CARDS.R6.HELD.patch` | Cards, tiles, tables to fill in | `087b237581381799778739fcf5ec295c03e49727` | `adbd871bc81c218e9ad577ecfc6d367604a9429e2fb9e61069189930e77ab842` |
| **7G** | `WORKSHEET-7G-GRAPH-WITH-PARTS.R3.HELD.patch` | **New.** A graph stands with the parts asked about it, on every page they reach; a question that goes on says how it begins | `6f3ba7ba4ad8c01dd77590b2f41e581638574691` | `b7a3ef15b793db23f8ed0d0467757216ee6f78e9b9886efad040f710fa6255cf` |
| 8 | `WORKSHEET-8-STEPS.R7.HELD.patch` | Every step. Cut again on 7G, same code | `f18b9413c06dc993d45e4ab82ff337af0a983e08` | `1748bb7a259710f6cc7ca070c3ce09a34c884fae06cb58bd2264e0c293d7e7c3` |
| 9 | `WORKSHEET-9-KEY-WORDS.R12.HELD.patch` | The key in a reader's words. **New in it:** "figures 1, 4", not "cards 1, 4"; "9: False", not "9.: False"; "≥", not ">=" | `73453087dc727e28be7a46ec2355b84a42ff2357` | `37b0edc5439fa7908b7e742b3080c5732b038e35e20bf3c33dde17176bae20c0` |
| 10 | `WORKSHEET-10-ANY-LESSON.R12.HELD.patch` | A teacher's own lesson. Cut again, same code | `1295ec3182bc86a1f260a4037a658bbd511b75b0` | `bcf7fd3db8b12908f99da6838d7b09ce63d9815024a8e35a4777ff40a4e36163` |
| 11 | `WORKSHEET-11-THE-PAGE.R12.HELD.patch` | The page foot. **New in it:** a question ends above the foot, by a limit read off the foot itself | `4f072a4b94c88e39451b8d5d70d271385be6fe33` | `803dd8fe86577bccb91a7d3c3d4543ce0112867f46478becbb8daca838059c44` |
| 12 | `WORKSHEET-12-GRAPH-ORDER.R11.HELD.patch` | Graphs to choose from in the screen's order. Same code | `8fd248c13e2da956ff7b10fa916d732789b522d7` | `bb0a9cd26a7b4c70557dc36a4d74273bcf87efd0bed2018f4448f397b60b4271` |
| **14** | `WORKSHEET-14-NO-EMPTY-BOX.R9.HELD.patch` | No empty working box under a printed answer. `main` prints it too: **by itself, the owner's to take or leave** | `016cb81be423b48acc4d425e07f1ae4be53222e2` | `0fea7a55eec8240f21407e1fbb43641c61bbdce318851597ee9c01faca56c47f` |
| **15** | `WORKSHEET-15-GRAPHED-SYSTEM.R8.HELD.patch` | A system "graphed for you" is graphed. The paper had an empty plane | `4c5ce6519bc2804a2eea6fc3c7bf519748bde971` | `4c3fa652de16bb721cc191e9a9c26d2780e1eb85863c86defe71f96bd5520f6b` |
| **16** | `WORKSHEET-16-FEWER-PAGES.R7.HELD.patch` | The same questions on fewer pages: a graph by itself stands beside its work box or its answer, a key prints no empty plane, and no heading says only "Graph" | `8768735161f607e3cc0ba446885bc81a83cbc89c` | `3497fce39e9b62838f1507522de393072fc949adf9e3ba082f159176892c3548` |
| **18** | `WORKSHEET-18-KEY-GRAPHS-IT.R4.HELD.patch` | **New.** Where a question says "Then graph its solution", the key says the graph too: "Number-line graph: open circle at 3, shaded left". 42 questions; the key gave the inequality alone, and `main` does | `2775a57fb0ba944d35db5f24f69c0f692ca310c2` | `4db91d99dffd73f6b9ff8bfb6cde05ddf1d12abc8dd2b580d1506609a5b5058d` |
| 19 | `WORKSHEET-19-PUT-BACK-TEST.patch` | A test only, for 9: a formula measured for its air is put back as it was. Red with that step taken out | `8e6a528d2a2174902185db4c017b24a8375543d3` | `69c38ac483fb2f5a3779194b84bd917f62c0f16b0c01058a9dc7c76f74a3f4bf` |
| **20** | `WORKSHEET-20-WHERE-THE-GRAPH-IS.R2.HELD.patch` | **New. It mends a fault of this lane's own** (3 and 4): a further page of a long question says "Its graph is on page 5." where it goes on without its graph, cards or table. **Cut again (R2)** for what the audit found on a long made-up question: with two graphs, or a table over several pages, it named the wrong one or none. The built-in sheets come out the same 24 pages of the student sheets, 46 of the teacher's, 4 of the key; 4 teacher pages more | `f30ade1ccc27db6dc978ccc354b3f76b0585ddac` | `4bb7e233b07ce93b042b0432d6088878c914326203912a78cc70eaf89fe32ad8` |
| **21** | `WORKSHEET-21-TYPED-ROOTS.R2.HELD.patch` | **New.** "sqrt(x + 4)" under "Given" prints as a root, as the screen draws it: 10 equations, one of them printed with its dollar signs. `main` does the same | `cdc22bef666483c34f08649598cb1c39e265ca9b` | `50622426f45a7a55fb9d3bd50a8e10166f14f9b69742c80351f37f3860d9a76d` |

## After 21, in this order

The order proposed: **1 to 21, then 17, 13, 4D, 4B, 4C, 22, one on another.** 4 to 21 wait for the owner alone (and P for the integrator's word on `vite.config.js`). 17 and 13 are choices, so nothing before them leans on them. 4D, 4B and 4C wait for other lanes' patches, so they come last. If one is left out, those after it keep their code and have their change-ledger records cut again.

| | File | What it is, and what it stands on | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| 17 | `WORKSHEET-17-FRACTIONS-APART.ON-21.R7.HELD.patch` | **The owner's to take or leave.** On 21. The tightest three without it: `fractions-tightest-at-2px.png`. On the key, two stacked fractions one under the other stand 8.5 px apart, where they had 4.5; under 1 px without the air | `daf21451faec4aa14e5e4ef9f8b07fbe664f83ed` | `9f960e7b18f3acd0c6d2d3ad6fdb299fd16fc6be9b239d5e6df8c43e69761e7c` |
| 13 | `WORKSHEET-13-WRITING-LINES.ON-17.R14.HELD.patch` | Lines in the work boxes: **the owner's to decide.** On 17 | `25471cf9523dd4951330cd4512e6ee227bc363d0` | `0871ca45c11158310bf84c6036a18b4e9ead272a4e4e1c5c9cfe50932d47c09e` |
| 4D | `WORKSHEET-4D-INTERVAL-ENDS.ON-13.R12.HELD.patch` | "[0, ∞)" prints with both ends. On 13 with the student-screens lane's `INTERVAL-KEEPS-BOTH-ENDS` (`b5698589…`, tree `5167673d8813`), never before it | `33b696175fe12037b69eb6c8281fe285b268ca69` | `b9a824463c3334367c28b93052a30d58b137c576ea40bbf4aeb89ec32dedbcb2` |
| 4B | `WORKSHEET-4B-SCREEN-ORDER.ON-4D.R11.HELD.patch` | The sheet prints in the screen's order. On 4D with `EVEN-CHOICE-SHUFFLE-1` (`4047cd73…`) and `-2C-NOTHING-ADDED` (`1ff2c000…`), tree `3833e2553631`; lands together with them, never before. **Cut again,** its own test alone: two lines name the prop the shuffle pair now hands the question screen. `2C-MIN` is withdrawn; the same file served both | `0599a9d9c5b0b84341d2a98c67bb9d4ca0a20ae0` | `2f1757586c42ac783a590e437b655cb3640835f6668c598988940f905a6dd35a` |
| 4C | `WORKSHEET-4C-ONE-VALUE.ON-4B.R8.HELD.patch` | Last, on 4B. Waits for the integrator's word on `src/app/student/studentWorksheetExport.js` too | `66441642cbac5f4191f423f806c0002baf1c70a3` | `2c46698ab6289ebda20218d3f018ebbe10674c5e7a301d81f28115f131e55fd7` |
| **22** | `WORKSHEET-22-ON-SCREEN-ONLY.ON-4C.R6.HELD.patch` | **New, last, on 4C. Its two sentences are the owner's to choose.** A question about a system's three planes prints its choices, and a line says the 3D model is on the screen. A question the sheet may not hold all of gets a line too: a kind nobody has read on paper, or a tool question whose words do not say what the tool holds. No built-in question gets one. Three that lost the value they start with print it under "Given" | `ebcdac874561765f4ce1bb9241963cd6060e0ee1` | `ed95d787f0afb7cfad4e7d715bff713dcfcf020835b310a6a54ee91de2b2bc0e` |

4B edits no test of `main`'s; the shuffle pair's own version of `packetToolPolishBoardTableLab` is the stricter one and stays. The code of all five is what the audit read on 16; their names say what they stand on now.

## Two ways to land, and the ledger

- **Each patch its own pull request, in order:** nothing more is needed. The ledger is 0 at each on its parent.
- **Several patches as one pull request:** the ledger then exits 1, because later patches change lines that earlier ones recorded. Add the join last. It holds ledger records only, nothing outside `docs/plans/switch-ledger/`: exit 1 without it, 0 with it, `switchLedger.test.mjs` 0.

| | File | For | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| join | `WORKSHEET-JOIN-1-TO-4E.RECORDS-ONLY.patch` | 1 to 4E as one pull request, on 4E | `0d6ed520f71a191ddba46baa5f002812447a1ccc` | `877518b9fe9fa76f41b2b7d290562b83906e00db4f6c5d0d6b4395fe3b115c5d` |
| join | `WORKSHEET-JOIN-1-TO-15.RECORDS-ONLY.patch` | 1 to 15 as one pull request, on 15 | `e89554714ae6ebb25661e188c07f3634ea89d2dc` | `38e3201d33528865a77238c2a1cd9027b214df554711c8e47f1dabad2977dca7` |
| join | `WORKSHEET-JOIN-1-TO-16.RECORDS-ONLY.patch` | 1 to 16 as one pull request, on 16 | `3ffd02ee0c433f2438453878174e25257c2bf2f0` | `b532ed72f90b0ea14eba700c48443007fb66c55e9c848af0fb4f35e1a618cc3b` |
| join | `WORKSHEET-JOIN-1-TO-21.RECORDS-ONLY.patch` | 1 to 21 as one pull request, on 21 | `bc6a7f8c19b79ce8de2ddfc368e72f3bc8d10eee` | `5019ca80fc57d27342034a4673aeb1042b9c0b0033d74012c4ea11d747f4a06d` |
| join | `WORKSHEET-JOIN-1-TO-13.RECORDS-ONLY.patch` | 1 to 21 with 17 and 13 as one pull request, on 13 | `dfe77b987938077ab21206183ff57ed844ef5018` | `f24488ef54cffed1e2b2c5f4d491ba7d6df37408cb2d8af41d5ebc77e728b047` |

4D, 4B, 4C and 22 have no join: each lands by itself, after its partner from another lane.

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
- **Mended by 20: a question that went on without its picture.** This lane's own fault; `main` never parts a question. Student questions, tables left out: `main` 0, after 3: 0, after 4E: 23, after 7G: 4, after 16: 15. The audit's wider list had 22. After 20 every such page names the page to look on, and a test on all 171 sheets checks that the thing is there. Picture: `docs/handoffs/lanes/worksheet-whole/its-graphs-are-on-page-18.png`.
  - A picture is not printed twice where the student draws or writes on it, nor where it is four graphs, half a page each time.
  - Pages after 20: student 1,084 as before, teacher 1,288 (was 1,284), key 740 as before.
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

## What is missing from the paper, and which patch prints it

All 1,729 built-in questions, student sheet, counted against the fullest sheet this lane prints. The table by lesson is in the status file.

| After | Its choices are not printed | Its cards or tiles are not | Its graph is not | It asks more than is printed |
| --- | --- | --- | --- | --- |
| `main`, and after 3 | 502 | 82 | 57 | 467 |
| 4 | 76 | 82 | 57 | 29 |
| 5 | 76 | 82 | 2 | 29 |
| 7 | 54 | 13 | 2 | 29 |
| 8 | 0 | 0 | 2 | 0 |
| 15 | 0 | 0 | 0 | 0 |

One thing this count did not see, found later: three questions ask to follow a value through a function machine, and the value is not printed. 22 prints it.

The first three columns, **641 questions, print without something the screen shows.** Not all of them are lost: the audit read 60 of its 587 without choices or cards, and 29 cannot be answered, 8 can in part and 23 can in the student's own words. 13 of the 57 graphs are not needed for the answer. Of the 467, 151 lose only a word such as "Simplified". 22 is for what no built-in lesson holds.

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
- **`main` moved twice since.** `c31cb695c453` changed 38 lesson files: 59 printed questions read differently, by the lessons' own words and numbers, and the sheets go to 1,084 student, 1,283 teacher and 738 key pages, none over the foot. The 273 test files that read the sheet, the lessons or the sources pass on the stack to 16 there, 3,123 tests. `6cfea1a5890e` changed one server function. Every patch file applies strictly on both, unchanged, and the three joins leave the whole-stack ledger at 0.
- **9 alone, tree `a67117e37bf3`, on `main` `6cfea1a5890e`:** platform suite 22,527 tests, 22,525 pass, 0 fail, 2 skipped for want of the emulator; `tests/tools` and every plain check exit 0 but the change ledger. That is 0 for 9 on its parent, and 1 for 1 to 9 as one change: no join is cut for that stop.
- **CI's browser list on 1 to 4E, on `main` `7ce89961f5ce`, tree `7c8b449ff9bf`, in CI's fonts: finished 24 December, 01:25 UTC. 58 of 63 jobs pass, 5 end red, none by these patches.** Four are the `forced-colours` jobs, each by the one planted case this machine's newer browser cannot show; their real check, `forcedColorsCertification.mjs`, passes in all four. One is `teams-family-emails`: every check in it passes, and the runner's own guard counts pages its drivers make up. Both are in the runner's list of known local results, and `main` alone does the same.
- **20 and 21, on 19:** lint, change ledger, `switchLedger.test.mjs` and `audit:theme-colors` exit 0. Every part taken out goes red: 20.R2 ten ways, 21 three. **Not run yet on them:** the platform suite, the build and first-load bytes, any browser job.
- **Every patch alone, on `main` `6cfea1a5890e`, 1 to 19, 17, 13, 4D, 4B, 4C:** build, first-load budget, change ledger on its parent, `switchLedger.test.mjs` and `audit:theme-colors` exit 0. **First load by content, names held still: 0 bytes at every one of ours,** no file of the three pages changed up to 4D. On the tree of 4B and 4C the student and teacher pages are 1 byte over `main`; that byte is already there with the shuffle pair's `2C-MIN` alone, before 4B.
- **1 to 4E, on `6cfea1a5890e`:** `tests/tools` and every plain check exit 0, the change ledger with the records-only join.
- **The top of the order, after 4C with the shuffle pair and `INTERVAL-KEEPS-BOTH-ENDS`, tree `0cfb0cdaab25`, `main` `716113f5d045`:** platform suite 22,589 tests, 22,587 pass, 0 fail, 2 skipped for want of the emulator; `tests/tools` 2,031, all pass; every plain check exits 0 but the change ledger, which is 0 for each patch on its parent and 1 for the whole order as one change, since no join is cut past 13. One more run is owed on the newest `main`, once the browser list has ended.
- **The node side on the top of the order, tree `f84473f51613`, `main` `7ce89961f5ce`:** the same 39 commands exit 0, no failed and no skipped test.
- **The node side of `full-platform-suite.yml`, on the tree after 13, `a0050a732cc6`, `main` `716113f5d045`:** all 39 commands exit 0, none with a failed or a skipped test: 38 on the emulators, `test:rules` among them, and `build:firebase`.
- **4B and 4C on the shuffle pair's settled form, 1 with `2C` (`3a71548a…`),** on `716113f5d045`, after 4D: both files apply strictly, unchanged; trees after 4B `53a1f27279a9`, after 4C `0cfb0cdaab25`; change ledger 0 at each; 192 nearest tests pass, `worksheetPrintsWhole` among them. First load 5 bytes under `main` on the student and teacher pages.
- **`main` `716113f5d045`** (#949, odd root powers) changed two marking files. Every patch file applies strictly there, unchanged; whole-stack ledger 0 with each of the five joins; every line of every built-in question's key is the same as before it.
- **CI's browser jobs on 1 to 4E, in CI's fonts, one at a time.** The planner's whole list, no filter: 63. Passed on older mains, as evidence for those: on `dc8f618d28a3`, tree `54f434090d8c`, the ratchet, contrast and targets, contrast in the dark, keyboard and names, large text 1 to 3, teacher large text 1; on `6cfea1a5890e`, teacher large text 2 and 3, teacher sweep 1 and 2. None red. On `716113f5d045`, tree `157d7e3c1d83`: teacher sweep 3, focus not obscured, keyboard sweep Chromebook 1 to 3. **All 63 run now on `7ce89961f5ce`, tree `7c8b449ff9bf`:** #951 changed the step solver there, and a search of each job's drivers, helpers and pages finds it, or a test server that marks a step, in 62 of them.
- **19 and the five after it:** lint, change ledger, `switchLedger.test.mjs` and `audit:theme-colors` exit 0 at each; the sheet's, the key's and the order's tests, 145 at 19, 146 at 13, 166 at 4C, all pass.
- **Still to run:** CI's browser jobs, the whole list without a filter, on the top of the order; every emulator command of `full-platform-suite.yml`, `test:rules` among them, and `build:firebase`; the whole platform suite past 16 here (the audit's own passed after 18 and after 4C, on `c31cb695c453`).
