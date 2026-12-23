# Worksheet lane: patches

Every patch here **waits for the owner's yes**.

| Patch | State | Base | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| `WORKSHEET-1-NUMBER-LINE.patch` | **Delivered 2026-12-23 (UTC). Waits for the owner's yes.** | `870b3d78159b` | `1ac30618f296e25a8c0f7f2520fe41dc3e5a0f00` | `2852ebe6b9d3aa278e772b0aca752aeb66c26d1af344f603cf18517fa15dafae` |
| `WORKSHEET-2-ANSWER-KEY.patch` | **Delivered 2026-12-23 (UTC). Waits for the owner's yes.** Land it right behind patch 1. | `main` `5f52032a5c5c` with patch 1 (tree `b473c6fd9c059978141b9a03f6efbe52475f8aac`) | `9c378c26e7161774a58e30f38c9cd52bbe83e1ce` | `13b236a05448a5a0c2f88164d3acca6c9ef013c687a5e605ba883fcdd597a937` |
| `WORKSHEET-2B-WHOLE-ANSWERS.patch` | **Delivered 2026-12-23 (UTC). Waits for the owner's yes.** | `main` `44403d0d1fe9` with patches 1 and 2 (tree `04079a05d889317c293a8de0e535558cac7d5bad`) | `1e29373d09a2a1b810fe5d405be24618450aeb5a` | `c347263321c688aea1080e75c47f0cb54247dac1903b96b3450058e92f53f17f` |
| `WORKSHEET-3-PAGE-FLOW.patch` | **Delivered 2026-12-23 (UTC). Waits for the owner's yes.** | patch 2 (tree `9c378c26e7161774a58e30f38c9cd52bbe83e1ce`) | `3cdc347f5bad266198b8c31b5be15aee5acfa215` | `a9c934d1bdd8a6b1337f0caace7275580e4c65f8c5331454e8e164e0e11df5e2` |
| `WORKSHEET-4-PARTS-AND-CHOICES.patch` | **Delivered 2026-12-23 (UTC). Waits for the owner's yes.** | patch 3 on 2B (tree `d6c8c5283c5703bc36a414463e5b9a537026d8cb`) | `66c7b2e4b1014a34192c2fd166d4903b04d2007f` | `ccd65b1557e6a5f6716929d54a66f212e4c7c83809f8d43111faba04e90d9f72` |
| `WORKSHEET-4B-SCREEN-ORDER.HELD.patch` | **Held. Lands together with the two EVEN-CHOICE-SHUFFLE patches, never before them.** No full suite yet. | patch 4 with `EVEN-CHOICE-SHUFFLE-1` and `-2-ONE-PROP` (tree `8fe342be32dba79bb04b7f915cea00de2416e1f6`) | `a2252d80a4b3a7488dbb5f128e7a61182f2a14b3` | `a919f2b45033972b317f2210eb0a3493f109b6fc2afe9cc61990b925b54e741f` |
| `WORKSHEET-4C-ONE-VALUE.HELD.patch` | **Held, last in the stack. Waits for the integrator's word on `src/app/student/studentWorksheetExport.js` too.** No full suite yet. | 4B | `5887918bc82ebe2db95882b9cc00b729698a7c09` | `53523d2019039640ad09985ea91f323bcf7c9d89f4033a0c2327b8845d0a69d9` |
| `WORKSHEET-5-ROOM-TO-DRAW.HELD.patch` | **Held for the owner.** Full suite not run yet. | `main` `e9327740ce0d` with 1, 2, 2B, 3, 4 (tree `e5b92365d535c83f03139e3f0af56f0682db29d9`) | `f5ace87353d6809c44fd6cc1d65e3cb898f71240` | `ccc2ae5bd778a92b846f02ffcf4f14d2aa66d0bab28cba80adb75ea36059e4d9` |
| `WORKSHEET-5B-GRAPHS-SAY-ALL.HELD.patch` | **Held for the owner.** Full suite not run yet. | patch 5 | `a49855898fcf605b368937f67c7904c7029178a4` | `9725b95f91e4ed8a22ac0573e6fe9ba9ab3acddfa2c79b42c7f8c4f33d0fae4b` |
| `WORKSHEET-6-FIRST-PDF.HELD.patch` | **Held for the owner.** Full suite not run yet. | patch 5B | `14a048aac02128482d46f123f0ec12a3b0f5e572` | `df0e08aa38c8dca929baf9e55ca276109c60507c0ccc9e6a7b670f3bfa9ac99e` |
| `WORKSHEET-7-CARDS.HELD.patch` | **Held for the owner.** Full suite not run yet. | patch 6 | `07f2de645a1bc2863e74040d9b4d080c34d58409` | `f917c143835f377ff5af66799b0213ab95a8e483855aa0c74e86606a3736d414` |
| `WORKSHEET-8-STEPS.HELD.patch` | **Held for the owner.** Full suite not run yet. | patch 7 | `b1d984770248744bd96a423dd2a9ca3d00279108` | `0ed701414fec0e2a320d49870c71b771be98a41e762a54bd13df43ca0d533411` |
| `WORKSHEET-9-KEY-WORDS.HELD.patch` | **Held for the owner.** Full suite not run yet. | patch 8 | `4957a759c2bc7cb14987e3d6b8df5737887f35ff` | `f747e477cbb8bdddf66c4fdda4cdc85e409240419d77337b6207c9c94d27b76d` |
| `WORKSHEET-10-ANY-LESSON.HELD.patch` | **Held for the owner.** Full suite not run yet. | patch 9 | `057eba053ea359901d4353c729278b716f8d2740` | `ff1485f1a2069c5be6abad003438f8a16203e7717fe7c4001392a9d25c35cc4d` |

Patch 1 applies unchanged to `main` at `5f52032a5c5c`: the tree there is `b473c6fd9c059978141b9a03f6efbe52475f8aac`. Its full suite ran on the older base above.

On `main` at `44403d0d1fe9`, the newest when this was written, all three apply unchanged, one after the other: `5fed6a00442c735ba079c6420429d23ab8519dcb`, then `04079a05d889317c293a8de0e535558cac7d5bad`, then `4b079599dc563dbc670e237ca2c25d137388bce8`. No suite was run there.

**The stack, in order: 1, 2, 2B, 3, 4,** on `main` at `44403d0d1fe9`. Each file applies unchanged. Patch 3 was cut before 2B existed, so only the tree after it has a new name:

| After | Tree on `main` `44403d0d1fe9` |
| --- | --- |
| 1 | `5fed6a00442c735ba079c6420429d23ab8519dcb` |
| 2 | `04079a05d889317c293a8de0e535558cac7d5bad` |
| 2B | `1e29373d09a2a1b810fe5d405be24618450aeb5a` |
| 3 | `d6c8c5283c5703bc36a414463e5b9a537026d8cb` |
| 4 | `66c7b2e4b1014a34192c2fd166d4903b04d2007f` |

**Full platform suite on 1, 2, 2B and 3 together** (tree `d6c8c5283c5703bc36a414463e5b9a537026d8cb`): 22,177 tests, 22,175 pass, 0 fail, 2 skipped; all four shards exit 0. (Shard 1: 5,770. Shard 2: 5,559. Shard 3: 5,449. Shard 4: 5,397 and the 2 skipped, which need the database emulator.) This is the suite 2B is delivered on. No suite was run on 1, 2 and 2B without 3.

**Worksheet 1.** A number line question no longer prints the inequality the student is to work out (five built-in questions).

> **Know before merging.** The teacher copy and the answer key lose that inequality in words too; the solved number line is still drawn. Question 14 of the honors lesson's classwork (`m3l3h-cw-14`) asks for a compound inequality, and **the key does not write it again until Worksheet 2. Land Worksheet 2 right behind this one.**
>
> **How many questions change:** the "Given" line goes from **17** built-in number line questions. In 5 it gave the answer away. The other 12 say the same inequality in their own words and lose nothing.
>
> **One case to know:** a teacher's own number line question that keeps its inequality only in that field ("Graph the inequality") prints without it. The student's screen never showed it either.

- Server functions touched: none.
- **Full platform suite, on exactly this tree:** 22,113 tests, 22,111 pass, 0 fail, 2 skipped; all four shards exit 0. (Shard 1: 5,394. Shard 2: 5,613. Shard 3: 5,474. Shard 4: 5,630 and the 2 skipped.) The two skipped are Classroom grade transactions that need the database emulator.
- The four shards ran side by side, one test file at a time in each. A restart cut shards 1 to 3; they were run again from the start, and only the full runs are counted.
- **Not run:** `npm run test:rules`, `npm run build:firebase` and the browser workflows.
- Run so far: its own test (4 pass) and three mutations, each red; 390 related tests pass; lint, build, first-load budget and switch ledger exit 0.
- First load, by content with file names held still: 0 bytes on sign-in, student Home and teacher Home.
- Teacher copy: the inequality is no longer in its "Given" box either. The solved number line is still drawn there.

**Worksheet 2.** The teacher's answer key prints an answer in words for every built-in question. On `main`, 674 of 1,729 print none.

- Server functions touched: none.
- Run so far: its own 8 tests; eleven mutations, each turning the right test red; lint, build, first-load budget and switch ledger (against patch 1) exit 0.
- **First load, by content with file names held still: 0 bytes** on sign-in, student Home and teacher Home.
- **The worker.** The answers are worked out in the worker Pre-Flight already ships, not in one of their own. It holds the question families, the tool reviews, the shared graders and the mathjs library.

  | | Its own worker | **Pre-Flight's (chosen)** |
  | --- | --- | --- |
  | First key, compressed download | 703 KB | 1,013 KB, or nothing if this teacher has already opened the question editor on this version |
  | Added to the site on disk | 2,320,070 bytes | **14,304 bytes** (47,160,701 to 47,175,005) |
  | Added to Pre-Flight's own download | 0 | 3,358 bytes compressed |

- **What the teacher sees** (`docs/handoffs/lanes/worksheet-whole/2026-12-23-key-dialog.png`, tried in Chromium with every outside address blocked). While it loads: "Building PDF…", with the choices and Cancel held. If it cannot load, or takes over two minutes: "Could not export PDF. The answers could not be worked out, so no PDF was made. Check your connection and try again.", and the dialog stays open.
- **A slow load cannot leave a half-made PDF.** The file is built only after every answer has arrived, and saved only once it is whole. With the worker held for 6 seconds, nothing was downloaded until the end, then one file.
- **Which screens can start it:** the teacher's Assignments tab ("Print / Answer Key") and the teacher's assignment page, both in the teacher workspace, and the question editor for Pre-Flight as before. No student screen can: a test follows every import from the worker to the screen, and `App.jsx` loads the teacher kit only for the teacher role. This is about the screens. A signed-in student's browser can still ask the site for any of its public code files, as today; the worker's code holds no lesson's answers.
- **Two assertions of existing tests changed,** both in `tests/platform/questionEditorPreflightFindings.test.mjs`, because they pinned Pre-Flight's worker to one starter and one exact body. For the audit, before and after:

  **1. What the worker answers.** Before:

  ```js
  assert.match(worker, /self\.addEventListener\('message', \(event\) => \{\s*self\.postMessage\(answerEditorPreflightRequest\(event\.data\)\);\s*\}\);/);
  ```

  After:

  ```js
  assert.match(worker, /self\.addEventListener\('message', \(event\) => \{\s*const \{ answerKeyFor \} = event\.data \?\? \{\};\s*self\.postMessage\(answerKeyFor\s*\? \{ lines: answerKeyFor\.map\(\(question\) => answerKeyLines\(question\)\) \}\s*: answerEditorPreflightRequest\(event\.data\)\);\s*\}\);/);
  ```

  Both pin the whole body, from the first character of the listener to the last. An editor request never carries `answerKeyFor`, so it still gets the page's own function on the whole message. Replacing that answer with `null` turns this test red.

  **2. Who starts the worker.** Before:

  ```js
  assert.deepEqual(startsWorker, ['src/components/teacher/useQuestionPreflightFindings.js']);
  ```

  After:

  ```js
  assert.deepEqual(startsWorker.sort(), ['src/components/teacher/useQuestionPreflightFindings.js', 'src/platform/resources/answerKeyRequest.js']);
  ```

  Both are the exact list of files, over all of `src`; a third starter turns either red. What it protects, that only a teacher's screen fetches the worker, is held for the new starter by "only a teacher screen can ask for the answers" in `answerKeyAnswersEveryQuestion.test.mjs`.

- **Three existing test files call the sheet builder by its new name,** `teacherAssignmentWorksheetModel` (`currentContentExport`, `reducedWorkloadTeacherSurfaces`, `teacherAssignmentWorksheetExport`). Only the name changed; no assertion did.
- **Full platform suite, on exactly this tree:** 22,137 tests, 22,135 pass, 0 fail, 2 skipped (they need the database emulator); all four shards exit 0. (Shard 1: 5,608 and the 2 skipped. Shard 2: 5,501. Shard 3: 5,455. Shard 4: 5,571.)
- **Not run:** `npm run test:rules`, `npm run build:firebase` and the browser workflows.
- **The first full run had one red, and it was this patch's.** 22,137 tests: 22,134 pass, 1 fail, 2 skipped. The red was "every lesson a browser driver, fixture or helper names is in DRIVER_LESSONS" (`ciPlan.test.mjs`), green on `main`. The new test helper built the lessons folder's path itself, where that rule cannot follow it. The rule is untouched: the helper now takes the folder from its caller, so a browser driver that used it would have to name the folder where the rule looks. Only two test files changed; the code under `src/` is the same, so the build and the first-load figures stand.
- **Checked by marking:** questions in parts (965), card sorts (20), step-by-step algebra (119). **Not marked again by this test:** the other kinds, where the key prints what the platform's own review states.
- **If patches 1 and 2 go into one pull request,** the switch ledger needs `--write-pending --prune` once, because patch 2 rewrites a line patch 1 adds. One after the other, both pass as they are.
- **Not fixed here, and on `main` today:** two lessons cannot produce an Answer Key and four cannot produce a Teacher Copy, because one question is taller than a page. All 57 student sheets print.

**Worksheet 2B.** Nine questions print their whole answer on the key, not part of it. It is audit two's change to patch 2, taken as written; only the switch ledger's records are added.

- **The nine:** seven models print the table they ask for (`m3l3-cw-1`, `m3l3-cw-12`, `m3l3h-cw-1`, `m3l3h-cw-10`, `dol3-review-q02`, `q_classwork-2_2_6`, `q_classwork-2_2_7`); two graph questions print every attribute they ask for (`dol2r-pr-1`, `dol2r-cw-1`).
- **Checked apart from the audit's test:** every key line for two viewers, before and after. 13 questions change (counting `dol3-review-q02` and `dol5-review-q14` once in each of the two lessons that hold them): the ones above, and three reworded with the same answers. For every question that reads a function or models a situation, each thing it asks for is on the key, except its graph, which this did not look at.
- **The audit's five planted faults** stayed green under patch 2 and each turn the new test red.
- Known and left as audited: two tables show a decimal as a fraction, `(10, 125/2)` where a teacher would write $62.50. It is right, and reads oddly.
- Server functions touched: none. First load by content, for 1+2+2B+3 against the same `main`: 0 bytes.

**Worksheet 3.** A question taller than a page goes on over the next, and no question stops the export.

- **The lessons that cannot be exported on `main`, and now can:** Systems of Linear Inequalities (`T2_L5`) and its honors version, Answer Key and Teacher Copy; Graphing Inequalities in Two Variables (`T2_L4`) and its honors version, Teacher Copy.
- **All 57 built-in lessons, all three exports, 171 in all,** laid out in Chromium with every outside address blocked: none stopped, no page over its foot, no heading alone at the foot of a page, no answer line lost, no question replaced by a notice. In the student exports no question is parted. Finished PDFs of two of the four lessons were made and looked at (`docs/handoffs/lanes/worksheet-whole/2026-12-23-page-flow.png`).
- **The browser check over the 57 lessons is not in CI:** a browser job needs `.github/`, which is not this lane's. CI holds the flow itself on 400 made-up sheets of random sizes.
- **If a question cannot be drawn, or one piece of it is taller than a page,** the sheet says "This question could not be printed whole. Open it in MathMaster to see all of it." No built-in question needs that.
- Server functions touched: none. First load by content: 0 bytes. Site on disk: 1,072 bytes more than patch 2.
- **Full platform suite, on exactly this tree:** 22,142 tests, 22,140 pass, 0 fail, 2 skipped (they need the database emulator); all four shards exit 0. (Shard 1: 5,618 and the 2 skipped. Shard 2: 5,494. Shard 3: 5,464. Shard 4: 5,564.)
- **Not run:** `npm run test:rules`, `npm run build:firebase` and the browser workflows.
- Also run: its own 4 tests, and the 2 gaps audit two named in patch 1's test, closed here; eight mutations, all red (one passed at first, and the test was made stronger); 99 related tests; lint, build, budget and ledger exit 0.

**Worksheet 4.** A question answered in parts prints each part's label, and its choices.

- **The count.** 965 built-in questions are answered in parts; 780 lost some of it on paper, and now none does. Questions whose words are all on the sheet go from 754 to **1,534 of 1,729**. Counting what a graph still loses as well, truly whole goes from 566 to **1,318**.
- **How the count reads after patch 1.** The parent access lane's script, taught the new parts, says 1,526, not 1,534. The other 8 are number line questions it now marks as missing their inequality. In 5 that inequality is the answer patch 1 took off on purpose; 3 say it in LaTeX, which the script does not match.
- **Order.** Paper prints in the screen's order, by calling the screen's own function. A test holds that paper and screen agree for the same viewer: a change to either one alone turns it red, and a change to the shared function carries to both.
- **Letters.** Parts are lettered a, b, c, except in the 48 questions whose author already lettered or numbered them.
- Never printed: an answer, a hint, a rationale or an example of an answer.
- **Longer sheets.** The 57 student sheets go from 760 to 1,002 pages in all. None stops, no page runs over its foot; 35 cards go on over a second page.
- Server functions touched: none. First load by content: 0 bytes. Site on disk: 3,998 bytes more than patch 3.
- Run so far: its own 5 tests; eight mutations, all red (one passed at first, and a test was added for it); 101 related tests; lint, build, budget and ledger exit 0. Pages looked at: three lessons as student sheets (`docs/handoffs/lanes/worksheet-whole/2026-12-23-parts.png`, taken before the letters were left off question 11's kind).
- Existing tests: four files call the sheet's builder by its new name, `assignmentWorksheetModel`; no assertion changed.
- **Full platform suite, on exactly this tree:** 22,182 tests, 22,180 pass, 0 fail, 2 skipped (they need the database emulator); all four shards exit 0. (Shard 1: 5,767. Shard 2: 5,565. Shard 3: 5,442. Shard 4: 5,406 and the 2 skipped.) Build and first-load budget exit 0. First load by content, against `main` `44403d0d1fe9`: 0 bytes on the sign-in, student and teacher pages, no file changed.
- **Not run:** `npm run test:rules`, `npm run build:firebase` and the browser workflows.

**Worksheet 4B and 4C, held.** Paper prints in the screen's order for assignments made on or after the date in `EVEN-CHOICE-SHUFFLE-1` too. The sheet hands the assignment's date and the question's key to the screen's own function. An assignment made before the date prints as it does today.

- **4B must land together with the two EVEN-CHOICE-SHUFFLE patches** (branch `claude/lane-box-options-shuffle-build`). Patch 4's own test holds the screen's line, so it is red from the moment those land until 4B does.
- **4C is one line in `src/app/student/studentWorksheetExport.js`.** Without it, a sheet a student prints for themselves keeps the earlier order, and the teacher's sheets are right.
- **One sheet for a whole class matches every student's screen, whichever way the owner answers `EVEN_CHOICES_PER`.** The app offers one only where every section is set to one shared version, and there all students see one order. Where any section is personalized, the teacher chooses a student and the sheet is that student's. A student who has moved on to another version of a question has other numbers than the class sheet, as today.
- Server functions touched: none.
- **Run so far:** the 10 tests of `tests/platform/worksheetPrintsWhole.test.mjs`, with 4B's also run with the owner's other answer; eight mutations for 4B and one for 4C, each red; lint on 4B; switch ledger exit 0 for each.
- **Not run yet:** the full platform suite, the build, the first-load budget and the first-load measure by content.

**Worksheet 5, somewhere to draw; 5B, graphs say all; 6, the first PDF.** On `main` at `e9327740ce0d`, where patches 1, 2, 2B, 3 and 4 apply unchanged. Pages before and after: `docs/handoffs/lanes/worksheet-whole/2026-12-23-room-to-draw.png` and `2026-12-23-first-pdf.png`.

| Built-in questions printed whole, pictures counted | of 1,729 |
| --- | --- |
| `main` | 566 |
| with patch 4 | 1,318 |
| with patch 5 | 1,521 |
| with patch 5B | 1,568 |
| with patch 7 | 1,659 |
| with patch 8 | 1,722 (first given here as 1,729; see Worksheet 10) |
| with patch 10 | **1,729** |

- **5.** A question that has the student graph printed nothing to graph on: 125 lost their plane or the graph they ask about, 42 their number line, and 2 had a plane too small for their answer. The sheet now prints what the screen has, by the screen's own rules.
  - **A plane or line the screen fits to the answer prints without numbers,** and says "Number the line yourself." The screen draws the line for "m > 80" around 80, so its numbers would give the answer away. An author's own window prints with its numbers.
  - An axis of many units counted in twelfths ("58.333333"). It now counts in the screen's round steps.
- **5B.** 47 more questions lost something on a graph that was printed: open and closed ends (26), axis names (23), names of lines or points (19). Some lost more than one.
- **6. The first PDF after a page opened drew each letter of its bold mathematics low, like a subscript** ("20m" with a low m). The second drew it right. This is on `main` today. The drawing library places letters by a font the page had not asked for yet; the sheet now asks for it and waits, 8 seconds at most. The first PDF is now the same as the second, pixel for pixel.
- **What it costs in paper:** the student sheets of all 57 lessons go from 1,002 pages to 1,070.
- Server functions touched: none.
- **Run so far:** 51 worksheet tests; 27 mutations, each red (one more changed nothing, because no built-in question holds the field it used, and was replaced by one that does); all 57 lessons laid out in the three exports in Chromium with every outside address blocked: none stopped, none over a page foot, no notices. Lint and switch ledger exit 0 for each patch.
- **Not run yet:** the full platform suite, the build, the first-load budget and the first-load measure by content.
- **Still not whole, 161 questions:** sort boards (32), response formats (32), cards to match (20), function characteristics (14), relationship models (11), the four-representation board (9), linear tables (8), and eight smaller kinds (35). Seven transformation questions are counted here only for an internal title, "General graph".

> **Use only the hash in the table.** Two earlier copies of this patch, on this branch for a few minutes, printed the figures to match in the order their author wrote them. The screen shuffles them, and the answer key names them by the screen's order, so on some questions "card 1" on the key was not "Figure 1" on the paper. This copy prints the screen's order, and a test holds that the paper, the screen and the answer key mean the same figure.

**Worksheet 7, cards, tiles and tables to fill in.** Pages before and after: `docs/handoffs/lanes/worksheet-whole/2026-12-23-cards.png`.

- 91 built-in questions printed only the words above what the student moves on screen: "Sort each graph into the function family it belongs to", and no graph and no family. The sheet now prints the cards of a sort (32 questions), the figures to match (20), the graph and choices of a question about a graph (7), and the tiles, drop-downs, tables and "select two" lists of the response formats (32). All are in the screen's order and empty for a pencil.
- **A fraction in plain words with an exponent of two characters or more printed its exponent in pieces:** "n²/n¹⁰" had n^1^0 under the line. On `main` today it does so on the teacher copy and the answer key of five lessons on exponents, and on no student sheet. It is set as powers now.
- **One file of the student's screen is touched, and it draws the same.** The lines a sort card's graph is drawn from move word for word out of `src/tools/openSortBoard/OpenSortBoard.jsx` into `sortCardGraph.js`, so the board and the sheet draw from one place.
- **One existing test reads a new address.** For the audit: in `tests/platform/openSortStudentClarity.test.mjs`, "a circle and a sideways parabola are each one curve in one style" looked for `previewLayers` in the board's file. It now looks in `sortCardGraph.js`. Every assertion it had is kept, and it also holds that the board imports and uses that function.
- Paper: the student sheets go from 1,070 pages to 1,103.
- Server functions touched: none.
- **Run so far:** 98 tests of the worksheet, the answer key, the sort board and the response formats; seventeen mutations, each red, one of them printing the cards in the key's order and one the figures as written; all 57 lessons laid out in the three exports: none stopped, none over a page foot, no notices. Lint and switch ledger exit 0.
- **Not run yet:** the full platform suite, the build, the first-load budget and the first-load measure by content.
- **Still not whole, 63 questions** (70 by the count above, which includes the seven with an internal title only): function characteristics (14), relationship models (11), the four-representation board (9), linear tables (8), mappings (5), context statements (5), data modeling (4), matrices (3), expression meaning (2) and function graphs (2).

**Worksheet 8, questions answered step by step.** Pages before and after: `docs/handoffs/lanes/worksheet-whole/2026-12-23-steps.png`.

- The last 63 questions printed their first sentence and none of their steps: "A gym charges a one-time sign-up fee …", and no question. Every step is now on the sheet in the screen's words, with its choices in the screen's order, its tables to fill in, its data, and what it gives. Steps the student sees only after an earlier answer say so: "If Yes: …".
- **By this lane's rule all 1,729 built-in questions now print whole. That was too many: seven still lacked a caption,** which patch 10 prints. What the rule can and cannot say: it compares what each question holds with what is on the sheet. It flagged 11 at the end, and each was read: three offer quantities no step asks about, on screen either, and eight print their graph, matrix or named elements where the rule did not look. The seven transformation questions counted earlier lack only an internal title, "General graph". It does not judge how a page looks, or a teacher's own lesson: those are next.
- A relationship model, and the board of a line in every form, print a plane only where a step asks for a graph. Before, every relationship model printed one.
- Paper: the student sheets go from 1,103 pages to 1,149. From patch 4 to here it is 1,002 to 1,149, 15% more.
- Server functions touched: none. One grading file is read for two small helpers that say what a relation question asks (`functions/shared/serverGrading/tools/relationMapping.mjs`); it is not changed.
- **Run so far:** the worksheet and answer key tests; nineteen mutations, each red (one got through at first, "a data point lost", and the test was made to hold it); all 57 lessons laid out in the three exports: none stopped, none over a page foot, no notices. Lint and switch ledger exit 0.
- **Not run yet:** the full platform suite, the build, the first-load budget and the first-load measure by content.

**Worksheet 9, the key in a reader's words.** Pages before and after: `docs/handoffs/lanes/worksheet-whole/2026-12-23-key-words.png`.

- The key printed answers as they are typed for a grader. Now "x^3+7x^2+10x-8" is typeset, "-3" has a minus sign, and "How many products?: 6" and "Predict at x =: 10" lose their second colon.
- In a table of values or a matrix, where the question works in decimals, $62.50 is 62.5, not 125/2. That is 3 tables and 2 matrix questions among the built-in ones. Exact answers and exponents keep their fractions.
- "Length (nearest thousandth): 0.078125" is 0.078.
- An inequality to solve was printed twice under "Given", once called an equation (44 questions, on every sheet). It is printed once, as an inequality.
- **No answer is changed.** Only how a line is drawn changes. A test compares every line of every built-in question before and after: the same words and numbers, and where a number is written another way, the same number to the places asked for. The lines the graders are tested on are not touched.
- Server functions touched: none.
- **Run so far:** 175 worksheet, answer key and answer line tests; eleven mutations, each red (one got through at first and a case was added for it); lint and switch ledger exit 0.
- **Not run yet:** the full platform suite, the build, the first-load budget and the first-load measure by content.

**Worksheet 10, a teacher's own lesson, however long or wide.** Pages before and after: `docs/handoffs/lanes/worksheet-whole/2026-12-23-any-lesson.png`. Tried with three made-up lessons of 20 questions: very long text, pictures, and tables wider and taller than a page.

- **Words longer than a page** printed "This question could not be printed whole". They now go on to the next page, between two sentences. So do a table with many rows, its headings on every page, and very long choices.
- **A table wider than the page** ran its columns into each other. It is now set a little smaller, or as several tables one under another, the first column on each. Every column prints. No table of a built-in lesson changes, and a test holds that.
- **A formula of many terms** ran off the edge of the paper. It now goes on to the next line at its own plus and minus signs.
- **Pictures.** MathMaster keeps no place for a picture in a question, on screen or on paper. Where a question still holds one, the sheet now says "A picture that is not on this sheet", with the author's description, in place of a silent gap or a line of code.
- **A correction to patch 8's count.** Seven built-in questions still lacked something the screen shows: the caption of a graph (1), and the captions or side names of matrices (6: "November", "Width" and "Size"). They print now. The rule had looked for them in what is handed to the drawing, not in what is drawn; the new test looks at what is drawn.
- Matrices stand between square brackets, not in a closed box, and their fractions are stacked.
- Choices that cannot be read say "This question could not be read. Tell your teacher.", as the screen does. Before, they were left out in silence.
- Paper: no change for the student sheets of the built-in lessons, 1,149 pages.
- Server functions touched: none.
- **Run so far:** 142 worksheet, answer key and print tests; twenty-three mutations, each red; all 57 lessons laid out in the three exports: none stopped, none over a page foot, nothing past the edge of a card, no notices. Lint and switch ledger exit 0.
- **Not run yet:** the full platform suite, the build, the first-load budget and the first-load measure by content.
- **Not the sheet's to mend:** when a teacher's lesson is brought in, a question's `image`, `imageUrl` or (for a question in parts) `scenario` is dropped without a word, so neither the screen nor the paper can show it. It is in the lane's Polish notes.
