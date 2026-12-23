# Worksheet lane: patches

**Every patch here waits for the owner's yes.** Laid in this order on `main` `c9734b4b6bbe`; each tree was made again from these files, strictly, and matches. Server functions touched: none. Earlier cuts and how they were checked: `EARLIER-CUTS.md`.

**None is ready yet.** What has run on this `main`, and what has not, is under the tables.

## First: these need no build change

| | File | What it is | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| 1 | `WORKSHEET-1-NUMBER-LINE.patch` | No answer printed under "Given" on number-line questions | `f93ac0193ae4d39d4afee030829651549c64c7a1` | `2852ebe6b9d3aa278e772b0aca752aeb66c26d1af344f603cf18517fa15dafae` |
| 2 | `WORKSHEET-2-ANSWER-KEY.R2.patch` | A key for every question | `867066735e559cfdfa2c73422e447648b5880321` | `3acdf64ebbfb18f9dadc3d5f42d42e2437ad70e08406d3e9c86977dd74401260` |
| 2B | `WORKSHEET-2B-WHOLE-ANSWERS.patch` | Whole answers on the key | `ff4897c034df82cd273539b29272f30c82a91480` | `c347263321c688aea1080e75c47f0cb54247dac1903b96b3450058e92f53f17f` |
| 3 | `WORKSHEET-3-PAGE-FLOW.patch` | A long question goes over pages; one question never stops a sheet | `3b101c4fb72cebebcbf0ff207cb317573d3d6b1d` | `a9c934d1bdd8a6b1337f0caace7275580e4c65f8c5331454e8e164e0e11df5e2` |
| 4 | `WORKSHEET-4-PARTS-AND-CHOICES.R2.patch` | Every part and every choice | `b62d067013a06c1d7f6b1430c7ba9719d94d13e2` | `5a23ca6356e2bf3cc30000809ecd565dc88ded07f783730f67ed1ae1e8a6e2f3` |
| 6 | `WORKSHEET-6-FIRST-PDF.ON-4.patch` | The first PDF draws as the second does | `8844a7188b69e5292fd6aa613d8a7d13eeb4707b` | `7543fcfa955cdfc043714f198321ebdc016d8eadb222bdd627c4b73edb7c4db4` |
| 4T | `WORKSHEET-4T-DRAWN-PARTS.patch` | A test only | `78f78f5bfca703bf55aac254fa50a2491242434a` | `d7c0523f28e4bed92ec3a526dd2c0afda8cbfb9e34154255717f98c86e069ae6` |
| 4E | `WORKSHEET-4E-INK-IN-EVERY-THEME.HELD.patch` | The title is not near white in the dark theme | `93968134796858ca3a037cae6bf4cab6da26630e` | `579e2fe4fea47ba33999834db81a7f91ff3c4280abdb0ece55bd9b8f048309ab` |
| 4D | `WORKSHEET-4D-INTERVAL-ENDS.R2.HELD.patch` | "[0, ∞)" with both ends. On 4E **with the student-screens lane's `INTERVAL-KEEPS-BOTH-ENDS`** (`b5698589…`), never before it | `31c4c52d899903e36f5dab6f21169d184efc7f71` | `f629434960037fda1e2e830b5fb4c6e233d5e765df37f184653de1001432ee46` |

## Then: these wait for the integrator's word on `vite.config.js` (P)

They are cut on 4E. **If 4D lands first, P and what follows must be cut again:** the change-ledger notes meet. The code does not.

| | File | What it is | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| P | `WORKSHEET-P-PRINT-CODE-APART.R2.HELD.patch` | The build keeps the printed code in files of its own, so the first load does not move | `b8d8741d7f2c3b7c9003d89678476e46ca6705c8` | `c267a4aea5c50c62c183016f9defba1918573d90a798a1722828c7d809f3139d` |
| PT | `WORKSHEET-PT-LOADS-ARE-LISTED.patch` | A test only | `9d417ca59b12631a684a9e4655ffb82c417a0824` | `a8cc5361b061ef85ca1660056fb4ac7f8b060095151c83e53128e08fbd357419` |
| 5 | `WORKSHEET-5-ROOM-TO-DRAW.R4.HELD.patch` | Somewhere to draw | `82dc16e8acd40ffeb474a31d11df09f73ee9b591` | `ed1fc06a301fa153d247468e79f94abd5857ad2ad352de6bbb5275af9d27988a` |
| 5B | `WORKSHEET-5B-GRAPHS-SAY-ALL.R5.HELD.patch` | Ends, arrowheads and names on a graph | `c09061368065041508ae46e4a74b416ca77dec3e` | `711b7c0d993b1e668330eeb60236613e2b9761af5990a3ee9f07eea7c90e720d` |
| 7 | `WORKSHEET-7-CARDS.R4.HELD.patch` | Cards, tiles, tables to fill in | `ae5b83e1dc3683c474a7f75372b895d2869cdef7` | `5dde4c6bc5cc9b154bcbc8330570aba2bf3f04be5dd5487bb775c4782daa0bdb` |
| **7G** | `WORKSHEET-7G-GRAPH-WITH-PARTS.HELD.patch` | **New.** A graph stands with the parts asked about it, on every page they reach; a question that goes on says how it begins | `c4f281d3d6a53461efe1d932e8328513ed31d158` | `24bfb7a0609fa0d0e5a2044aa5fa0d1051ae1ee48bc62467bcb504ae523843b9` |
| 8 | `WORKSHEET-8-STEPS.R5.HELD.patch` | Every step. Cut again on 7G, same code | `887e841917ebbb4c9c78d95582abaeb738dd4ead` | `34093c775fb9d447a552770b5fe37dce907eb3049a17e4084674e3843744eba9` |
| 9 | `WORKSHEET-9-KEY-WORDS.R5.HELD.patch` | The key in a reader's words. **New in it:** "figures 1, 4", not "cards 1, 4"; "9: False", not "9.: False"; "≥", not ">=" | `5eac94be15c0bc977d97529c83c313117f3bc122` | `865298243cd99fa096779fbca355eb2b31c8cef7e954a6382cb192545c14311f` |
| 10 | `WORKSHEET-10-ANY-LESSON.R5.HELD.patch` | A teacher's own lesson. Cut again, same code | `785c89f88f21a9fdada0281ea93ccb8280300c0c` | `81617ca2ff0889b7f57a546b0ae65cc6d77dbec99df6600a94fb84144d994639` |
| 11 | `WORKSHEET-11-THE-PAGE.R5.HELD.patch` | The page foot. **New in it:** a question ends above the foot, by a limit read off the foot itself | `215208daf86f72fd573253c41cc656cdd8c1a08c` | `e9a9ece0dc70d3bf765b4500319468dd56ebb80afa2ee03ca6cf1a3a8ae2abf0` |
| 12 | `WORKSHEET-12-GRAPH-ORDER.R5.HELD.patch` | Graphs to choose from in the screen's order. Same code | `3ab79c14525c9a1213357610e068d2e12248ed23` | `3597d40f109bf97d10be13daef85527329d031d39440fee3e14f9ae1c6d830fb` |
| **14** | `WORKSHEET-14-NO-EMPTY-BOX.R2.HELD.patch` | No empty working box under a printed answer. `main` prints it too: **by itself, the owner's to take or leave** | `bf59315a4338a129b08da5dfb5389e4f876c432d` | `e291ef9ea29303613c0a6b0914dbb589ef09ba6804647fa4704f723cb9da2d7a` |
| **15** | `WORKSHEET-15-GRAPHED-SYSTEM.R2.HELD.patch` | A system "graphed for you" is graphed. The paper had an empty plane | `4c8b0b9617b9c0855bae81502d134a49c80164b0` | `1e7867d7cc85aa95a90730f3fdda33978f67145a0f21c774a78507f2e1e7d1e6` |
| 13 | `WORKSHEET-13-WRITING-LINES.ON-15.R4.HELD.patch` | Lines in the work boxes: **by itself, the owner's to decide** | `40c3cae1da59ca91cce6d5ee5f82ea2442e34b10` | `840c7f65e7ce8204d5215777e17b6a036215ecf2f21ec66a360869908411c35c` |

**Held apart:** `WORKSHEET-4B-SCREEN-ORDER.ON-12.R4.HELD` and `WORKSHEET-4C-ONE-VALUE.ON-4B-12.R4.HELD`. They land only with the even-shuffle pair, whose patches do not apply to this `main` as I hold them. Both are to be cut again on that pair's next cut. 4C also waits for the integrator's word on `src/app/student/studentWorksheetExport.js`.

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
- **What is left, student sheets, 18 pages.** Twelve are a plane, cards or a table the student works on, which must not be printed twice: Algebra 1 DOL 3 Review 4 and 12, its Honors 4, 12 and 14; Thanksgiving Packet 9, Honors 10; Algebra 2 Honors Packet 4; L1 Day 2 Function Attributes 4 (two of that number) and 5; T2 L1 Honors 1. Six are four graphs in two rows, which would fill every page: T2 L5 13 and 14, both versions. On these the page now says how the question begins.
- **Costs.** The key is 18 pages longer than before this cut. Student pages less than half full: 118 to 128.
- **The graphs lesson,** 35 questions: `main` 28 student pages, without the parts; 40 before this cut, **31** now; teacher 48 to 37. **The long Honors packet,** 65 questions: `main` 33 student pages; 34 after 4; 51 before this cut, **50** now; teacher 65 to 56. Its growth is patches 5 to 8, somewhere to draw and every step. How much of it is waste is not worked out yet.

## Existing tests of `main`'s that the stack edits

Only 2, 4, 5B and 7: the table is in `EARLIER-CUTS.md` and has not changed. Of this lane's own: `answerKeyAnswersEveryQuestion` reads "figures 1, 4" as well as "cards" (9); `worksheetPageFlow` no longer holds the number 995 (11), since `worksheetPagesAsRead` reads all 171 sheets instead.

## What ran

- **On an older `main` (`e9327740ce0d`), 1 to 4E with these same patch files:** the full platform suite, 22,187 tests, 22,185 pass, 0 fail, 2 skipped (they need the emulator), four shards exit 0. Evidence for that base only.
- **On this `main`:** the worksheet and answer tests pass at 7G, 8, 9, 10, 11, 14 and 13 (up to 227 of 227). Faults planted, all red: 13 in 7G and 3 more in made-up questions, 2 in 11, 1 in 14. Lint and switch ledger exit 0 at every cut made here.
- **Running now, results go here:** the platform suite, `tests/tools` and CI's plain checks on 1 to 4E, then on the stack to 15; CI's browser jobs on 1 to 4E through the shared runner, 63 jobs, one at a time; for every patch alone, `switchLedger.test.mjs`, build, first-load budget and first load by content.
- **Not run:** CI's browser jobs on 4D and on P to 15; the emulator suites; `build:firebase`; any suite for 13, 4B, 4C and 4D.
