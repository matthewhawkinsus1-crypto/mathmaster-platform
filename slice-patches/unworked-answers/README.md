# Unworked answers (track 16): one rule per patch, no switch

A fix for boxes that mark an answer right when the work asked for is not done, and what goes with it. **Not applied anywhere.** Counts only here: which
questions, and how, is with the owner.

**Base:** `main` `666581f983f9`, tree `0d5191cb13bc`. `git apply --index`, in `LC_ALL=C ls` order. The files apply unchanged to `main` `4c57c407a3e5` too, where they were
cut and most of the proof below was run.

| File | sha256 | Tree after, `666581f983f9` | Tree after, `4c57c407a3e5` | What |
| --- | --- | --- | --- | --- |
| `00-THE-GRADERS-READ-THE-QUESTION-AS-WRITTEN` | `16c39871bc7b65fc216e0fe1d42a00972bf1a7ab0f2f0c4d7da3d47c21ab702f` | `7b5b25cff620` | `21d31ddfc691` | the marking rules that read a question's words read them as authored |
| `01-THE-QUESTION-TYPED-BACK` | `011b4b5ff331a55ee9fcf7b56ead81ef7d1fe196cd03add9ece6eca4b90c70f9` | `3212dadb2122` | `642c9b47fce6` | the question's own given is not its answer. **Lands with 01b, as one step** |
| `01b-THE-ANSWER-CHECK-TEST-FOLLOWS-01` | `fd0d901efe65419873fa07a2ac3915be3e86925e219bbe05c3e30315d04b0c82` | `9158a4611146` | `b54be3e223fb` | one test of `main` follows 01 (below) |
| `02-AN-INEQUALITY-IS-SOLVED` | `d558f326177ce3459f2dd5683585bd0d5e119b150b344949f9906c0b86ffe0bc` | `85497b127a88` | `8c03074d43c4` | where a solved inequality is asked for in words, the letter must stand alone |
| `02b-WHAT-TO-DO-NEXT` | `1208a725ad79d6c3afb31fbba0c0737434f408b7f40ed4c27f938504d83a129f` | `49e49ab22291` | `c2a1d705f255` | the box tells the student what to do instead; no try is used |
| `02c-A-FRACTION-IN-ITS-OWN-BRACKETS` | `c07559f7237143a347799e03eadaa903940c07fb66feb22882760dcef1fa14e7` | `44d86fcdc200` | `64b0f6a000f2` | a fraction in one pair of brackets is a fraction, before 03 puts the setting on more boxes |
| `03-THE-FRACTION-SETTING-WHERE-IT-WAS-MISSED` | `5ed8cfc17eefe299544ed90fcd48496a33fc93a1505b3978a15ff9574f4f34d8` | `615db6272d4a` | `ef4d51082b51` | content: a box that asks for a fraction gets the owner's fraction setting (Q52) |
| `04-FOUR-LABELS-SAY-SOLVED` | `128ddc0342bf1c485b56895724703a2f02909e68136194c9b854a59357eaafaf` | `f95cdfcea33d` | `666e29c8035f` | content: four lesson labels say which letter to solve for |
| `05-A-BOX-MAY-ASK-FOR-A-DECIMAL` | `dbd4a074a7b8e52c2e40e6eeb2993b6a11bfa1e28e53cbe30786f23eca4a44cd` | `b2ecad7db55b` | `93a047918635` | a setting, and the six boxes that ask for a decimal |
| `06-A-BOX-MAY-ASK-FOR-SIMPLEST-FORM` | `2c1b64ad425ab52ba271fefcd94a8dcc45957a1edc439fceebc457a5a919d1f5` | `b443de9246ff` | `ed6858114371` | a setting, and the six boxes that ask for simplest form |
| `07-A-SIGN-PASTED-FROM-A-TYPESET-PAGE` | `4df3939259550499a3f376fd14b80538d690c6c496259e45645155191dfeac52` | `539e44db0905` | `7e73017a67f8` | > and < pasted from a typeset page are read as the signs |
| `08-THE-ELEVENTH-BOX` | `f21fe070195e960da9ac96090441df2521537a78eb6ab9fcf179e4db8ae575a0` | `6c9f4b7822d2` | `cd2c29ac134d` | content: 03's setting on one box more. **Last, so that a no takes it out alone** |

**On the queued launch list** (`launch-trial-other-side/` 34 to 61, tree `d2941fbe7e47`) the code of 00 to 02c, 04 and 07 applies as it is. The ledger's
records are written again there, and 03, 05, 06 and 08 need the question bank's release built again (`npm run release:path:build`), because it is one generated file.

**Withdrawn:** every earlier cut of 00, 01, 01b, 02 and 03: `8608b64420d6`, `c398f7ec3609` (00); `89ebf1a5b8ac`, `ad08226f7e0e`, `cb8cdde206c0`,
`ca1010843625`, `f70a903b6aae` (01); `edc2ea60c882` (01b); `9d0d40a81a13`, `f36b17a14d80`, `360eba655012`, `21f318d13ee6` (02); `320dba8892c5`, `8f1f0e2ca507` (03); `2b21c9162f62` (04); `f00b9df69328` (05);
`e4a6b5fb49f2` (06); `17f653d63c94`, `61731b0816fe` (07); `b0a9ff4f64ba` (02b). `8f1f0e2ca507` to `17f653d63c94` held the eleventh box inside 03.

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

Taken again on these trees.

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

- **Broken on purpose:** 01, 40 of 40 seen, and 02, 26 of 27, on the cuts before (the one not seen changes no verdict we could find). On these cuts: 05 and 06, 23 of 23;
  02b, 02c and 07 together, 23 of 23. At first 6 of those were missed; tests were added for them.
- **Ledger** from main (`--base 23f5bdcca`): 0 on every tree. **Lint** 0 on a tree that holds all eleven. **The answer-acceptance check** (`npm run audit:answer-acceptance`): passes on the tree after 06.
- **First load** (sign-in / student Home / teacher Home, gzip bytes, change from `main`): 00, -1 / 0 / +1; after 01b and after 02, 0 / 0 / 0; after 02b,
  -1 / -10 / -9.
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

- **The whole unit suite, run on the end before this one** (`0db2d72b518f`), turned two tests of `typedEntryScreens.test.mjs` red under 02b. Both pin the wording of a line that
  02b adds to; no student would have seen a fault. 02b now keeps one line as it was and carries the two pins, as strict as before. **Next:** the whole suite and
  the tools tests on `6c9f4b7822d2`. Nothing is READY before that is green.
- **The cut before, 00 to 02** (tree `fb449f09cc2e`): 26,206 tests, 26,204 pass, 0 fail, 2 skipped; tools 2,175, 0 fail.
- **Not run yet on these cuts:** the emulator suites, the browser jobs, a paste in a real browser, the first load of 07 after its last cut, an audit.
