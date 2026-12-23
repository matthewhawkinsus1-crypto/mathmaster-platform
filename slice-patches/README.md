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
| 4E | `WORKSHEET-4E-INK-IN-EVERY-THEME.R2.HELD.patch` | The title is not near white in the dark theme | `d4c257f5d34108c8b5e17c289468c49b966101b0` | `99a4e06816c22e1a61616ae9b9f5dbee87aae546c97aaa89826cd58107e9e022` |
| 4D | `WORKSHEET-4D-INTERVAL-ENDS.R3.HELD.patch` | "[0, ∞)" with both ends. On 4E **with the student-screens lane's `INTERVAL-KEEPS-BOTH-ENDS`** (`b5698589…`), never before it | `7481b2346f5a1c9bd7eb8a73f52076de81af4c13` | `1df83642d35a6dd42d7000395d9eff63b6c819d3a26afa801c4561b23f7da2a8` |

## Then: these wait for the integrator's word on `vite.config.js` (P)

They are cut on 4D, so **4D and the interval patch land first.** If they do not, these are cut again: the change-ledger notes meet. The code does not.

| | File | What it is | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| P | `WORKSHEET-P-PRINT-CODE-APART.R3.HELD.patch` | The build keeps the printed code in files of its own, so the first load does not move | `82d054a3e1c632d4d9567929e86f575d17c450b6` | `9c72008b4268a954384bf175011138d8f3b9fcab671c14c43b6d8f1a9fbfa60b` |
| PT | `WORKSHEET-PT-LOADS-ARE-LISTED.patch` | A test only | `8a2e654e5e2d9a5cb7f1c56d254d92a4ba122827` | `a8cc5361b061ef85ca1660056fb4ac7f8b060095151c83e53128e08fbd357419` |
| 5 | `WORKSHEET-5-ROOM-TO-DRAW.R5.HELD.patch` | Somewhere to draw | `82d7a168d21726ccaf86a76b1067d39a958c0613` | `bb45676d3d77bf7c80dc51979ec263c47de42572493a35cca4148ccb60f93e46` |
| 5B | `WORKSHEET-5B-GRAPHS-SAY-ALL.R6.HELD.patch` | Ends, arrowheads and names on a graph | `408fb4fb6e2298093052a0bd8a8690e7a4a93b46` | `24693a19b7baeac80c9c6a2c85b83eb48fa40985ef72072b2ce2985985c8a4f7` |
| 7 | `WORKSHEET-7-CARDS.R5.HELD.patch` | Cards, tiles, tables to fill in | `0a259a621efcbf94973b918d656e910053024c7d` | `5647348cb3c18f6ee6a025e42eee8e9d0bf943ceb19ddcab8442b60621a9ea28` |
| **7G** | `WORKSHEET-7G-GRAPH-WITH-PARTS.R2.HELD.patch` | **New.** A graph stands with the parts asked about it, on every page they reach; a question that goes on says how it begins | `81a7ca5c9da3eadb3c01361de0e67f80fc95dbc2` | `4e46a72acab96d026662d8bc6ffad1d4f4e6e04a82d131737e1f28d26241504b` |
| 8 | `WORKSHEET-8-STEPS.R6.HELD.patch` | Every step. Cut again on 7G, same code | `9c5d6f305ba3b0d6f2561a80e3c0c78b67d66525` | `4ff8620de082ac037d93c408c94d464c581ef2167fa70231b0b366a74d68e4e2` |
| 9 | `WORKSHEET-9-KEY-WORDS.R6.HELD.patch` | The key in a reader's words. **New in it:** "figures 1, 4", not "cards 1, 4"; "9: False", not "9.: False"; "≥", not ">=" | `7c262d09f4ab907a4a5c2ea380d7cc89bfaeaac2` | `c2c3cef273b2ca292476630c4823fac8eb5c7047aa57ef0de8e7cb32316cfcb6` |
| 10 | `WORKSHEET-10-ANY-LESSON.R6.HELD.patch` | A teacher's own lesson. Cut again, same code | `7bb1dd3d8f6fc6d553c834b09f6aadd6d55b6417` | `d653de7a63424d3e804689bffa6a385ef43537050fb428e4007cf20f557c7722` |
| 11 | `WORKSHEET-11-THE-PAGE.R6.HELD.patch` | The page foot. **New in it:** a question ends above the foot, by a limit read off the foot itself | `23a1f96566833e9c50a1bd87316592f8347466fa` | `7b1a69868e94d4b58d7695d201007bcfc20808a42d71d1215d6295cd4f7e4261` |
| 12 | `WORKSHEET-12-GRAPH-ORDER.R6.HELD.patch` | Graphs to choose from in the screen's order. Same code | `7cc45b11de6c46fd9cb8d181b262bc5bc8e2d356` | `024c5c5bf7c06628c2db41748cfde5144cce439e745959c7b774abbe17bc256d` |
| **14** | `WORKSHEET-14-NO-EMPTY-BOX.R3.HELD.patch` | No empty working box under a printed answer. `main` prints it too: **by itself, the owner's to take or leave** | `905cee9674d6a915b0c5cd1b901df8c0df79bf43` | `4a287cad4d8740691ed03ecd59634e4765b4055b4b95af252c45a30b5fb82ef3` |
| **15** | `WORKSHEET-15-GRAPHED-SYSTEM.R3.HELD.patch` | A system "graphed for you" is graphed. The paper had an empty plane | `2a7e35f242094ba67095f9612a40f3fbcd054da9` | `a4ac3b3b77355004a87d2099f09911c864c1818baa543e188fc5b49b620d2063` |
| 13 | `WORKSHEET-13-WRITING-LINES.ON-15.R5.HELD.patch` | Lines in the work boxes: **by itself, the owner's to decide** | `4ea35eccf37a42fcdc71822e1eb2f8675975d10b` | `6f616e95d92deef6e40e3e7a5fbd466da187af5d2a542bd7f41580e6e8cfcb55` |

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

## Colours, and why all from 4E on is cut again

CI's `audit:theme-colors` went red on 4E (found by the lead's gates), and it would have on 5, 7, 7G, 10 and 13 too. None of us had run it. **The audit is not touched and no baseline is raised.** It has no allowance for paper. It did not need one: the page sets its ink once, and the title, captions and headings of a matrix now inherit it; the thin line round a box is written once; the grey behind a table's head and the white behind its cells are gone. On paper some captions are a little darker. Every text on all 171 sheets has the same colour in the light and the dark theme. The audit is 0 at every patch from 4E on.

## What ran

- **At every cut from 4E on:** lint, switch ledger, `switchLedger.test.mjs` and `audit:theme-colors` exit 0. The page counts above were made on the cut before; those of 15 were counted again and are the same.
- **Faults planted, all red,** on the cut before the colours: 13 in 7G and 3 more in made-up questions, 2 in 11, 1 in 14; on 4E now, 1.
- **By the lead, on this `main`, the first ten with the old 4E:** platform suite 22,254 tests, 0 fail, 2 skipped; `tests/tools` 2,029 of 2,029; CI's plain checks 0, but for the colours.
- **Running now:** the platform suite, `tests/tools` and CI's plain checks on the first ten (tree `7481b2346f5a`), then on the stack to 15; CI's browser jobs on the first ten, 63 jobs, one at a time; then build, first-load budget and first load by content for every patch alone.
- **Not run:** CI's browser jobs on P to 15; the emulator suites; `build:firebase`; any suite for 13, 4B and 4C.
