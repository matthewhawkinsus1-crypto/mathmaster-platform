# Unworked answers (track 16): one rule per patch, no switch

A fix for boxes that mark an answer right when the work asked for is not done, and what goes with it. **Not applied anywhere.** Counts only here: which
questions, and how, is with the owner.

**Base:** `main` `666581f983f9`, tree `0d5191cb13bc`. `git apply --index`, in `LC_ALL=C ls` order. The files apply unchanged to `main` `4c57c407a3e5` too, where they were
cut and most of the proof below was run.

| File | sha256 | Tree after, `666581f983f9` | Tree after, `4c57c407a3e5` | What |
| --- | --- | --- | --- | --- |
| `00-THE-GRADERS-READ-THE-QUESTION-AS-WRITTEN` | `16c39871bc7b65fc216e0fe1d42a00972bf1a7ab0f2f0c4d7da3d47c21ab702f` | `7b5b25cff620` | `21d31ddfc691` | the marking rules that read a question's words read them as authored |
| `01-THE-QUESTION-TYPED-BACK` | `331ce6467416e4fb908703fec049512d9ace67118b5e3c830d382d9bb1d9bb7d` | `56c8a06f2545` | `51d874e5d964` | the question's own given is not its answer. **Lands with 01b, as one step** |
| `01b-THE-ANSWER-CHECK-TEST-FOLLOWS-01` | `fd0d901efe65419873fa07a2ac3915be3e86925e219bbe05c3e30315d04b0c82` | `a1b6b35b54cb` | `8b56063b0bfe` | one test of `main` follows 01 (below) |
| `02-AN-INEQUALITY-IS-SOLVED` | `1e74e18a5117bb9e90aa6807af2616f58e006c10d78cd2d176653c0db1c5d6cd` | `0d88b85d3bad` | `3450f9b50c48` | where a solved inequality is asked for in words, the letter must stand alone |
| `02b-WHAT-TO-DO-NEXT` | `1208a725ad79d6c3afb31fbba0c0737434f408b7f40ed4c27f938504d83a129f` | `482c7fed8712` | `6d4f01fb669c` | the box tells the student what to do instead; no try is used |
| `02c-A-FRACTION-IN-ITS-OWN-BRACKETS` | `0e2dc06006da245e9861f87dfa89eb9dc29aa7bbe8add9b03f080695fb03a1ff` | `a88189ee34b6` | `8eaa53f8dcae` | a fraction as the math editor writes it, before 03 puts the setting on more boxes |
| `03-THE-FRACTION-SETTING-WHERE-IT-WAS-MISSED` | `9d85977ee1706038d262d04145676429bc8fc7f0d3bf6367280b343cfd4687d2` | `d6c2a6f6f46e` | `bf6a684e8502` | content: a box that asks for a fraction gets the owner's fraction setting (Q52) |
| `04-FOUR-LABELS-SAY-SOLVED` | `596482a1b7cecc89b8036533f49ea39a4dd31e4cd1f46d801c3933e7d0ba7b91` | `4a72d094c052` | `00d4bbf93b31` | content: four lesson labels say which letter to solve for |
| `05-A-BOX-MAY-ASK-FOR-A-DECIMAL` | `1c3f9b75b4d11c5ca7c82a5e4759e8f8390fd285a4d36384fd80e66d7a6998f0` | `23ae6fdf2101` | `4dd8cd6c571f` | a setting, and the six boxes that ask for a decimal |
| `06-A-BOX-MAY-ASK-FOR-SIMPLEST-FORM` | `2123f51c9fd3c2b5dc384bcbbf45074123e8ec6ad6ba1507052795e432accae6` | `d32f931e18a6` | `ababe6295a60` | a setting, and the six boxes that ask for simplest form |
| `07-A-SIGN-PASTED-FROM-A-TYPESET-PAGE` | `be7438c680cf0ab1dac398f14eb2d679c5034064452bfce2e05d90ce7bf63976` | `4e15afac1dde` | `b9d4e01c2dc6` | > and < pasted from a typeset page are read as the signs |
| `08-THE-ELEVENTH-BOX` | `a908957efa475c8ead0c680cd35ad0c9e396a216789b45deae31168c34c00070` | `db35410ca8f9` | `f44bf12bba2a` | content: 03's setting on one box more. **Last, so that a no takes it out alone** |
| `09-A-MIXED-NUMBER-IN-BRACKETS` | `bc6b3180740946f8d7cf00012b94a29ae0269512b6bd383e60e4dd6506ad2a73` | `6f71951b2b69` | not checked | a fault of `main`, apart from the rest: a right mixed number in brackets is read. **Waits for the owner's yes** |

**On the queued launch list** (`launch-trial-other-side/` 34 to 61, tree `d2941fbe7e47`) the code of 00 to 02c, 04 and 07 applies as it is. The ledger's
records are written again there, and 03, 05, 06 and 08 need the question bank's release built again (`npm run release:path:build`), because it is one generated file.

**Withdrawn:** every sum that is not in the table. The last to go, on audit one's findings: `011b4b5ff331` (01), `d558f326177c` (02), `c07559f72371` (02c), `5ed8cfc17eef`
(03), `128ddc0342bf` (04), `dbd4a074a7b8` (05), `2c1b64ad425a` (06), `4df393925955` (07), `f21fe070195e` (08).

**The owner has said yes** to each rule: 00 (Q848), 01 (Q846), 02 (Q847), 03 (Q853, ten boxes), 04 (Q854), 05 (Q850), 06
(Q851), 07 (Q852, and the integrator rules that it needs no switch). 08 is asked for (AC23). Two figures he was given have changed: 02 was asked as 70 boxes and is 43 (47 with 04);
00 was asked as 23 bytes on the first load and is 1 on the teacher's Home.

**What each still waits for:** an audit's TAKE on these cuts, the runs named at the end, and his yes to the merge and the release by number. 02b: his yes to the
two sentences. 03, 08 and part of 05: a publish of the question bank. 04, 06 and part of 05: a re-import of the lessons.

**No mark already given is read again,** and an item issued before keeps the marking it was issued with.

## 02b: the two sentences

- The question typed back: "That is the question. Write the answer."
- An inequality not yet solved: "Solve the inequality first."

They show under the box, where the checker's other sentences do, and behave as those do. The entry is held, nothing is sent and **no try is used**. In Live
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

Taken on these cuts, on `main` `666581f983f9`.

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

- **Broken on purpose,** on these cuts: 01, 39 of 40 seen, and 02, 26 of 27. The one in 02 changes no verdict we could find; the one in 01 is a clause that needs a test, owed at the next cut.
  05 and 06, 28 of 29; the one not seen takes away a step that does nothing and will go at the next cut. 02b, 02c and 07, on the cut before: 23 of 23. 09, 7 of 7.
- **Ledger** from main (`--base 23f5bdcca`): 0 on every tree. **Lint** 0 on a tree that holds all eleven. **The answer-acceptance check** (`npm run audit:answer-acceptance`): passes on the tree after 06.
- **First load** (sign-in / student Home / teacher Home, gzip bytes, change from `main`): 00, -1 / 0 / +1; after 01b and after 02, 0 / 0 / 0; after 02b,
  -1 / -10 / -9.
- **00 and a translated scenario:** the screen keeps no authored copy of a scenario. So one that has a translation is read on neither side. No question in the
  repository has one.

## 02c alone

It applies to `main` `666581f983f9` by itself: tree `80a2922d6945`, four files, ledger 0, lint 0, closest tests 409, 0 fail. No question changes. The whole suite has not run on that tree.

## 03 to 09

- **03:** ten My Math Path boxes ask for a fraction in words and lack the setting that sends a decimal back with a sentence, without using a try. They get it,
  and each family's version moves. A new test finds any such box, in every version of a question. It leaves six boxes, each with its reason; five are the owner's to decide, one of them in 08.
- **04:** the labels of four boxes in three lessons.
- **05:** "Write it as a decimal, not a fraction, a percent or a calculation." Four My Math Path boxes and two lesson boxes.
- **06:** "This fraction can still be simplified. Write it in simplest form." Six boxes in two lessons.
- **09:** `(2 1/2)` is marked as `2 1/2` is. 956 of 1,990 made-up entries go from wrong to right and none the other way; each of 960 is marked as the same number without its brackets. It
  reaches 58 My Math Path questions (65 boxes), 67 lesson questions (99) and 1 test question (3).
- **07:** every entry with a pasted sign is marked as the same entry with the sign typed, wrong ones included, in the lesson, on the server and on My Math Path.

## Runs

- **An earlier end** (`0db2d72b518f`): the whole unit suite, 25,101 tests, 2 fail, both pins of a line's wording that 02b adds to; 02b now carries them. Tools tests 2,165, 0 fail.
- **Audit one's first findings** are in: the math editor leaves the braces off a part of one digit, so a mixed number was held back where a fraction is asked for, and some fractions
  that can still be simplified got past 06; a decimal in brackets was refused by 05; and a test now proves that the acceptance sweep reports a wrong mark.
- **On `db35410ca8f9`:** the closest tests, 533, 0 fail; ledger 0; the answer-acceptance check passes. **Running:** the whole unit suite and the tools tests.
- **The cut before, 00 to 02** (tree `fb449f09cc2e`): 26,206 tests, 26,204 pass, 0 fail, 2 skipped; tools 2,175, 0 fail.
- **Not run yet on these cuts:** the emulator suites, the browser jobs, a paste in a real browser, the first load of 07 after its last cut, an audit.
