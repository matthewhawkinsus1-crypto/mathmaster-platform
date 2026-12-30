# Unworked answers (track 16): one rule per patch, no switch

A fix for boxes that mark an answer right when the work asked for is not done. **Not applied anywhere.** Counts only here: which questions, and how, is with
the owner.

**First base:** commit `6899d1248` on `claude/lane-after-release-set`, with `slice-patches/launch-trial-other-side/` 34 to 61 as they stand at `eb49e40c0`, in
`LC_ALL=C ls` order: tree `ae1bfe9d3e2f`. **Second base:** the same list as at `0efb9ca4b`, one test line more: tree `d2941fbe7e47`. The files apply to both
unchanged, with `git apply --index`, in order.

| File | sha256 | Tree after, first base | Tree after, second base | What |
| --- | --- | --- | --- | --- |
| `00-THE-GRADERS-READ-THE-QUESTION-AS-WRITTEN` | `8608b64420d6a8515383f784d9a57dd34e2657f8bfb6da618a8c8f90a04ea229` | `c2ded8301b09` | `a5dc10237255` | the marking rules that read a question's words read them as authored |
| `01-THE-QUESTION-TYPED-BACK` | `89ebf1a5b8ac3dc3ae256a0a6eb65a5a673043e9424bbb6a8fd56edb10b4a201` | `c6cf0914e0c8` | `63ebb2a14977` | the question's own given is not its answer. **Lands with 01b, as one step** |
| `01b-THE-ANSWER-CHECK-TEST-FOLLOWS-01` | `edc2ea60c882ffc4392f456975f38aa9e01255107b7ce787554504e9745a9375` | `d2d606a232bf` | `29d7524a4e0f` | one test of `main` follows 01 (below) |
| `02-AN-INEQUALITY-IS-SOLVED` | `9d0d40a81a13fe27f5f17de26af1d5d5e2a3aef83e742ffddc892cd8ca6494e2` | `25c94b463e51` | `fb449f09cc2e` | where a solved inequality is asked for in words, the letter must stand alone |
| `03-THE-FRACTION-SETTING-WHERE-IT-WAS-MISSED` | `320dba8892c52486fb997e818b9507e1a3d778252e7f6fb6b729c1fadf398655` | `7f9509d03b2e` | `74a31b3348ef` | content: a box that asks for a fraction gets the owner's fraction setting (Q52) |
| `04-FOUR-LABELS-SAY-SOLVED` | `2b21c9162f62d27951d299f5a96a69d1b77903d0f43072601d7fa09605413977` | `b926b7dcfffb` | `de0dd6d65c45` | content: four lesson labels say which letter to solve for |

**Withdrawn:** `ad08226f7e0e`, `cb8cdde206c0`, `ca1010843625`, `f70a903b6aae` (01); `f36b17a14d80`, `360eba655012`, `21f318d13ee6` (02); `c398f7ec3609` (00).

**What each waits for**

- **00:** an audit's TAKE. It changes no mark the server gives, for every question in the repository.
- **01 and 01b:** an audit's TAKE, and the owner's yes to stricter marking (AC19).
- **02:** an audit's TAKE.
- **03:** the owner's yes (AC18), then a publish of the question bank, a yes of its own.
- **04:** the owner's yes, then a re-import of three lessons, a yes of its own.

**No mark already given is read again,** and an item issued before keeps the marking it was issued with.

## 01b: the expectations of `main` that change, in plain words

Both are in `tests/platform/lessonAnswerCheck.test.mjs`, the test of the check that tells a teacher whether a question's answer holds. 01 without this file
turns both red.

- **A sum of two fractions, with its right key.** Old: "needs your look", because of a fault in the box that 01 mends. New: "checked".
- **A power, with its right key.** The same, old and new.
- **Added:** a key that is itself unworked still needs the teacher's look.

No other test of `main` changes its expectation under 01. Under 02 and 04, none does.

## Proof, in counts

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

- **Broken on purpose:** 01, 40 of 40 seen; 02, 26 of 27. The one not seen changes no verdict we could find.
- **Ledger** from main (`--base 23f5bdcca`): 0 on every tree. **Lint** 0.
- **00 and a translated scenario:** the screen keeps no authored copy of a scenario. So one that has a translation is read on neither side. No question in the
  repository has one.

## 03 and 04, content

**03:** ten My Math Path boxes ask for a fraction in words and lack the setting that sends a decimal back with a sentence, without using a try. They get it, and
each family's version moves. In every one the key and an equal fraction stay right. A new test finds any My Math Path box that asks for a fraction in words and
lacks the setting; it found four that the survey had missed. **04:** the labels of four boxes in three lessons.

**Not run yet:** the whole unit suite and the tools tests (running, on 00 to 02 over the second base), the emulator suites, the browser jobs, the first-load
measure, and an audit of these cuts.
