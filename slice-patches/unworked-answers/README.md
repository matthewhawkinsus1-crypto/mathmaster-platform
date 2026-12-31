# Unworked answers (track 16): one rule per patch, no switch

A fix for boxes that mark an answer right when the work asked for is not done, and what goes with it. **Not applied anywhere.** Counts only here: which
questions, and how, is with the owner.

**Base:** `main` `666581f983f9` with the two files of `slice-patches/fractions-as-typed/`, which go ahead: tree `de8da716f5e6`. `git apply --index`, in `LC_ALL=C ls`
order. Over `main` `06614a7ee2e2` with the three files of that folder the same files apply unchanged; the end is `4a2421c95f57`. Over `main` `39c9edb0c258` the same: the end is `883ef6cebbdd`, closest tests 3,026, 0 fail; the whole suite was not run there.

| File | sha256 | Tree after | What |
| --- | --- | --- | --- |
| `00-THE-GRADERS-READ-THE-QUESTION-AS-WRITTEN` | `16c39871bc7b65fc216e0fe1d42a00972bf1a7ab0f2f0c4d7da3d47c21ab702f` | `1a9f1616f25d` | the marking rules that read a question's words read them as authored |
| `01-THE-QUESTION-TYPED-BACK` | `e975fa978d284a9e81fba285000fefa7807128c6ca6ff30c8f5d5ba8d5eb0419` | `ec8b0bd203be` | the question's own given is not its answer. **Lands with 01b, as one step** |
| `01b-THE-ANSWER-CHECK-TEST-FOLLOWS-01` | `fd0d901efe65419873fa07a2ac3915be3e86925e219bbe05c3e30315d04b0c82` | `56672ab28725` | one test of `main` follows 01 (below) |
| `02-AN-INEQUALITY-IS-SOLVED` | `872feb59544933f4236f55af2a91afc6d80c13cf28ac277ebb070e15d1506526` | `af248f9fa474` | where a solved inequality is asked for in words, the letter must stand alone |
| `02b-WHAT-TO-DO-NEXT` | `2162a83e64f4dc54f13cb58401dedd48b2752fdc1153d0dd7bdc64f564fb7a6e` | `c01cd8e3bac7` | the box tells the student what to do instead; no try is used |
| `03-THE-FRACTION-SETTING-WHERE-IT-WAS-MISSED` | `e3dc1f6934911b6cb073c9ace53d26b5fa2025ffc86b6054e3e48df50ddf8973` | `fb8b18d7241d` | content: a box that asks for a fraction gets the owner's fraction setting (Q52) |
| `04-FOUR-LABELS-SAY-SOLVED` | `596482a1b7cecc89b8036533f49ea39a4dd31e4cd1f46d801c3933e7d0ba7b91` | `d5dcc0173e93` | content: four lesson labels say which letter to solve for |
| `05-A-BOX-MAY-ASK-FOR-A-DECIMAL` | `7273e975b370854f6dbd6ebfd18840a171d694af60eb05c43c2da323987951b3` | `31e2be269437` | a setting, and the six boxes that ask for a decimal |
| `06-A-BOX-MAY-ASK-FOR-SIMPLEST-FORM` | `ef7718aa9ab1f7fe1aa116c4e0fd51caa7755399cd45b760a67c5b33f3cf57e3` | `3f1519693378` | a setting, and the six boxes that ask for simplest form |
| `07-A-SIGN-PASTED-FROM-A-TYPESET-PAGE` | `2f6316134656ffab78760f9f867b277df864d3aa8debeebbb71ff436365c4c04` | `5eac3938fa3d` | > and < pasted from a typeset page are read as the signs |
| `08-THE-ELEVENTH-BOX` | `9e5743bd1b375ff5401482b195b0e9406fa210f5095340ccdde49b551670de02` | `af92767198d4` | content: 03's setting on one box more. **Last, so that a no takes it out alone** |

03, 05, 06 and 08 hold the question bank's release file, which is generated: over another base it is built again (`npm run release:path:build`).

**Withdrawn:** every sum that is not in the table. `02c` is now 01 of `fractions-as-typed`. The last to go, on audit two's findings: `331ce6467416` (01), `1e74e18a5117` (02),
`1208a725ad79` (02b), and `9d85977ee170`, `1c3f9b75b4d1`, `2123f51c9fd3`, `be7438c680cf`, `a908957efa47` (03, 05 to 08).

**The owner has said yes** to each rule: 00 (Q848), 01 (Q846), 02 (Q847), 03 (Q853, ten boxes), 04 (Q854), 05 (Q850), 06
(Q851), 07 (Q852, and the integrator rules that it needs no switch). 08 is asked for (AC23). Two figures he was given have changed: 02 was asked as 70 boxes and is 43 (47 with 04);
00 was asked as 23 bytes on the first load and is 1 on the teacher's Home. **He has not yet been told the first load of the whole set:** from `main` to the end of 08, +1 at sign-in,
+6 on the student's Home and +4 on the teacher's. `fractions-as-typed` 01 and 02 alone add 16 to each Home.

**What each still waits for:** an audit's TAKE on these cuts, the runs named at the end, and his yes to the merge and the release by number. 02b: his yes to the
two sentences. 03, 08 and part of 05: a publish of the question bank. 04, 06 and part of 05: a re-import of the lessons.

**No mark already given is read again,** and an item issued before keeps the marking it was issued with.

## 02b: the two sentences

- The question typed back: "That is the question. Write the answer."
- An inequality not yet solved: "Solve the inequality first."

They show at the box, where the checker's other sentences do, about a second after the typing stops, and behave as those do. In most lesson boxes that is above the box. The entry is held, nothing is sent and **no try is used**. In Live
Challenge the box adds that the entry cannot be locked in; on a Test, where nothing is sent a question at a time, it warns that the entry cannot be marked
right. English only, as the checker's other sentences are. A multiple choice never shows one. An item issued before shows none and is marked as before.

| Where a sentence can show | Questions | Boxes |
| --- | ---: | ---: |
| My Math Path | 212 | 482 |
| Lessons | 444 | 957 |
| Tests | 27 | 37 |

## 01b: the expectations of `main` that change, in plain words

Both are in `tests/platform/lessonAnswerCheck.test.mjs`, the test of the check that tells a teacher whether a question's answer holds. 01 without this file
turns both red.

- **A sum of two fractions, with its right key.** Old: "needs your look", because of a fault in the box that 01 mends. New: "checked".
- **A power, with its right key.** The same, old and new.
- **Added:** a key that is itself unworked still needs the teacher's look.

No other test of `main` changes its expectation under 01. Under 02 and 04, none does.

## Proof, in counts

Taken on the cuts before the last, on `main` `666581f983f9`. 02 has since been put right for a few spellings of a solved answer; the counts are to be taken once more.

| | 01 | 02 | 02 with 04 |
| --- | ---: | ---: | ---: |
| Answers of the survey marked before and after (every bank and lesson, in many written forms) | 100,643 | 100,643 | |
| of those that change | 0 | 0 | |
| Answers made to look for the fault | 38,127 | 2,674 | 2,674 |
| of those, now marked right that were not | 0 | 0 | 0 |
| Questions whose marking changes | 8 | 28 | 32 |
| of them My Math Path, lessons, tests | 8, 0, 0 | 11, 17, 0 | 11, 21, 0 |
| Boxes whose marking changes | 14 | 43 | 47 |
| Questions the rule reads something in | 654 of 1,836 | | |

- **Broken on purpose,** on the cuts before: 01, 39 of 40, and the clause that went unseen now has its test; 02, 26 of 27 (the one not seen changes no verdict we could find); 05 and 06, 28 of 29
  (it took away a step that did nothing, now gone); 02b and 07, all seen.
- **Ledger** from main (`--base 23f5bdcca`): 0 on every tree. **Lint** 0 on a tree that holds all eleven. **The answer-acceptance check** (`npm run audit:answer-acceptance`): passes on the tree after 06.
- **First load** (sign-in / student Home / teacher Home, gzip bytes, change from `main` `666581f983f9`): the base, 0 / +16 / +16; after 02b, 0 / +6 / +6; after 08, +1 / +6 / +4. So
  these files take a few bytes away from the base's.
- **00 and a translated scenario:** the screen keeps no authored copy of a scenario. So one that has a translation is read on neither side. No question in the
  repository has one.

## 03 to 08

- **03:** ten My Math Path boxes ask for a fraction in words and lack the setting that sends a decimal back with a sentence, without using a try. They get it,
  and each family's version moves. A new test finds any such box, in every version of a question. It leaves six boxes, each with its reason; five are the owner's to decide, one of them in 08.
- **04:** the labels of four boxes in three lessons.
- **05:** "Write it as a decimal, not a fraction, a percent or a calculation." Four My Math Path boxes and two lesson boxes.
- **06:** "This fraction can still be simplified. Write it in simplest form." Six boxes in two lessons.
- **07:** every entry with a pasted sign is marked as the same entry with the sign typed, wrong ones included, in the lesson, on the server and on My Math Path.

## Runs

- **On the end, `af92767198d4`:** the closest tests, 633, 0 fail; ledger 0; the answer-acceptance check passes.
- **Three tests of `main` pin the wording of a line this stack adds to.** Two are carried in 02b, as strict as before; for the third 02b now leaves the line as it was.
- **Audits, on these cuts:** audit two, 00, 01, 01b, 02, 02b and 07: TAKE once the whole suite and the browser jobs are green on this end. Audit one, 03 to 06 and 08: TAKE.
- **Not run yet on this end:** the whole unit suite, the tools tests, lint, the counts, the emulator suites, the browser jobs, a paste in a real browser. Earlier ends: 2 failures in
  25,101 on `0db2d72b518f`, both cured; 0 in 26,206 on `fb449f09cc2e`.
