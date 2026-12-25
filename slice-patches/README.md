# Built-in AI: the patches

**Cut again on `main` `6cfea1a5890e` on 23 December, in the evening** ("The recut", below). The tree names and test runs in the older sections are those of the earlier cuts. No provider was called and no production project was read. Where a file here says "the owner said", the integrator passed it on.

| Patch | Applies on | Switch | Does anyone see a change when it merges and is released? |
| --- | --- | --- | --- |
| HONORS-BUILDER-OFF (**on `main` since #918**) | `main` | `platformSettings/honorsAiBuilder` and `HONORS_AI_BUILDER_ON`, both off | **Yes. It needs the owner's own yes to merge, and another to release.** Off is the change: in Pre-Flight, words stand where the button "Build Honors Depth with MathMaster AI" was |
| PROVIDER-MOVE | `main` `6cfea1a5890e` | `platformSettings/aiProvider` and `ANTHROPIC_KEY_BOUND`, both off | No |
| LESSON-LINKS | HONORS-BUILDER-OFF, with or without PROVIDER-MOVE | `LESSON_LINK_CHECK`, off | No |
| INSTRUCTION-ALARMS | `main`, alone or after the others | none: tests only | No. But see "For other lanes" |
| TEST-NETWORK-GUARD | `main`, alone or after the others (cut on `53cb8403c`) | none: the test runner only | No. A test that reaches for the internet is refused |
| AUTHORING-CARDS (slice A3) | all five above, on `main` `3c11bfcef` | `AUTHORING_CARDS`, off | No |
| CARDS-CORRECTIONS (slice A3) | AUTHORING-CARDS | the same, off | No |
| ANSWER-CHECK (slice A5, part 1) | `main` `3c11bfcef`, alone or after the others | none: nothing loads it yet | No |
| ANSWER-CHECK-2 (slice A5, part 2) | ANSWER-CHECK | none: nothing loads it yet | No |
| CARDS-PREDICT | CARDS-CORRECTIONS | the same as AUTHORING-CARDS | No |
| ANSWER-CHECK-3 (slice A5, part 3) | ANSWER-CHECK-2 | none: nothing loads it yet | No |
| ANSWER-CHECK-4 (slice A5, part 4) | all eleven others | none: nothing loads it yet | No |
| ANSWER-CHECK-5 (slice A5, part 5) | ANSWER-CHECK-4 | none: nothing loads it yet | No |
| ANSWER-CHECK-6 (slice A5, part 6) | ANSWER-CHECK-5 | none: nothing loads it yet | No |
| ANSWER-CHECK-7 (slice A5, part 7) | ANSWER-CHECK-6 | none: nothing loads it yet | No |
| ANSWER-CHECK-8 (slice A5, part 8) | ANSWER-CHECK-7 | none: nothing loads it yet | No |
| ANSWER-CHECK-9 (slice A5, part 9) | ANSWER-CHECK-8 | none: nothing loads it yet | No |
| ANSWER-CHECK-10 (slice A5, part 10) | ANSWER-CHECK-9 | none: nothing loads it yet | No |
| CARDS-SMALL-VALUES (slice A3) | the seventeen | the same as AUTHORING-CARDS | No |

**Not about AI, given to this lane by the integrator:** [`test-warning-after-added-time/`](test-warning-after-added-time/README.md), one patch on `main` `5f52032a5c5c` for a fault students meet in a Test. [`secure-test-on-hold/`](secure-test-on-hold/README.md): a secure Test whose questions are published cannot be given until they have new numbers. [`test-server-marked-only/`](test-server-marked-only/README.md): Pre-Flight refuses a Test question MathMaster cannot mark. [`corrections-on-hold/`](corrections-on-hold/README.md): while a Test is held, a student who never began it gets no Corrections question. [`odd-root-powers/`](odd-root-powers/README.md): the step solver marks -8 right for x^(1/3) = -2. [`write-it-as-a-root/`](write-it-as-a-root/README.md): Pre-Flight warns that the step solver cannot undo a power written as a fraction.

Each has a note saying what it does and what its test covers: `docs/plans/switch-ledger/notes/` `honors-builder-off.md`, `provider-move.md`, `lesson-links.md`, `authoring-cards.md`. The owner's steps for the key: `docs/handoffs/lanes/anthropic-key-steps.md`, inside PROVIDER-MOVE.

## The order for landing: eighteen patches (24 December)

The integrator passed on the owner's yes to the seventeen (Q341) and to CARDS-SMALL-VALUES (Q383), every switch off.

**`main` moved again on 24 December, to `df50a21a8`.** The integrator asks this lane to wait until #954, #934, #960 and #962 are on it, and then to cut the eighteen once more. **The newest list is [ready-on-main](ready-on-main/README.md); the trees below are older.** As first written: **`main` is now `60a4f37aa`** (#965 and #966 are in). **The eighteen cannot go on it yet:** LESSON-LINKS and the cards need #954 and #960. They follow #958, #954, #934, #960 and #962. I built that `main` here: #958 `660aea7dd4ea`, #954 with its lane's new join (`1b11a47cbbdf`, tree `497e7dd4d869` as that lane says), then the older joins of #934, #960 and #962, which still apply. It is tree `4b1cf8ec4728`. **Only #954's join on this `main` has its own lane's word; if another lane cuts its join again, these trees change.**

The patch files are the same as below. Ledger 0 after each, lint 0. **Full run on the end tree `82e3aee420d8`: clean.** 22,843 tests, 22,841 pass, 0 fail, 2 skipped (the Classroom emulator). With the emulator: My Path 12 of 12, isolation 5 of 5, rules 481 of 481, challenge finish 710 of 710, callable boundaries 132 of 132. **Audit ten rebuilt the base and all eighteen trees and takes them.** First load against that base: sign-in −2 bytes, student home −1, teacher home +9.

| Order | Patch | Tree after it |
| --- | --- | --- |
| 1 | PROVIDER-MOVE | `f6812317e3da` |
| 2 | LESSON-LINKS | `45fe30410f39` |
| 3 | INSTRUCTION-ALARMS | `06e19d19682a` |
| 4 | TEST-NETWORK-GUARD | `185b0e89a4cc` |
| 5 | AUTHORING-CARDS | `0c9e87667e6e` |
| 6 | CARDS-CORRECTIONS | `7dcc697d37a8` |
| 7 | ANSWER-CHECK | `0745071ce54c` |
| 8 | ANSWER-CHECK-2 | `d9a99deb9515` |
| 9 | CARDS-PREDICT | `d7a46e23bba3` |
| 10 | ANSWER-CHECK-3 | `ba8847ec72e0` |
| 11 | ANSWER-CHECK-4 | `9a6d41c86067` |
| 12 | ANSWER-CHECK-5 | `0decd5c942a9` |
| 13 | ANSWER-CHECK-6 | `1c15a5d81f43` |
| 14 | ANSWER-CHECK-7 | `45225f3f0377` |
| 15 | ANSWER-CHECK-8 | `dbbe644d3a0c` |
| 16 | ANSWER-CHECK-9 | `6a47d9a1db9f` |
| 17 | ANSWER-CHECK-10 | `1df14f5ef98d` |
| 18 | CARDS-SMALL-VALUES | `82e3aee420d8` |

## The cut for the queue (23 December, night)

**These files are for the `main` that the queue leaves, tree `43c7d5b23dbb`:** `main` `5083a3cd6` with #926, #958, #954, #934, #960 and #962 joined, by the recipes of their lanes. I built that tree and every step matched. **Do not put them on before those six are on `main`.** The owner said yes (Q341, passed on by the integrator, 23 December): the seventeen may merge when green, with every switch off. Each switch, the key and each deploy stay their own yes. `AUTHORING_CARDS` stays off until the small-values marking fix is on `main`. The older sections below are about earlier cuts; their files are in this branch's history.

| Patch | Tree after it | Against the cut before |
| --- | --- | --- |
| PROVIDER-MOVE | `e9117d29790e` | the same file |
| LESSON-LINKS | `7d2ab00b7cec` | the same lines; its panel now stands above the TEKS panel of #926 |
| INSTRUCTION-ALARMS | `f49e3485ca8c` | the same file |
| TEST-NETWORK-GUARD | `5bdb2b4f12c2` | the same file |
| AUTHORING-CARDS | `a66ae421bb10` | the two data cards name the model; no action is listed as marked wrongly |
| CARDS-CORRECTIONS | `d8c8bb53916e` | four cards have new words, and two new tests |
| ANSWER-CHECK | `c2935de15285` | the same file |
| ANSWER-CHECK-2 | `a08dfaa3b674` | the same file |
| CARDS-PREDICT | `54364fb521ff` | the example only; nothing to add to the list |
| ANSWER-CHECK-3 | `55772ef8d9f0` | the same file |
| ANSWER-CHECK-4 | `27746f13a1de` | the same file |
| ANSWER-CHECK-5 | `80f00a02d24f` | the same file |
| ANSWER-CHECK-6 | `1b2ada816578` | the same file |
| ANSWER-CHECK-7 | `9c6efe7acac9` | the same file |
| ANSWER-CHECK-8 | `6837dbabfb20` | the same file |
| ANSWER-CHECK-9 | `702fb80a4100` | the same file |
| ANSWER-CHECK-10 | `1b302c7b075a` | the same file |

**What changed.**

- **LESSON-LINKS.** Pre-Flight's Check step has both panels: the web links first, because they ask for something, then the TEKS list. Seen on the practice copy with the switch on, on a desktop and a phone: no overlap and no sideways scroll, and Remove takes away only the links panel.
- **The cards.** #946 and #954 mended all three marking faults the cards had shown, so the list of actions marked wrongly is empty. #954 stops a lesson whose data question names no model; the two cards say so. #954 also marks fractions and roots right, so four cards no longer say "marked wrong". They name an answer instead, such as 8^x = 4 gives 2/3, and a new test marks each one.

**Proof so far.** Ledger 0 after every patch. Lint 0, build 0. 8 of 8 new planted faults fail a test. The cards' and Pre-Flight's tests pass after each of the four changed patches. **Full run on the end tree `1b302c7b075a`: clean.** 22,834 tests, 22,832 pass, 0 fail, 2 skipped (the Classroom emulator). With the emulator: My Path 12 of 12, isolation 5 of 5, rules 481 of 481, challenge finish 710 of 710, callable boundaries 132 of 132. **Audit ten: take on all seventeen, switches off.** It did not build `43c7d5b23dbb` itself.

**#954 has two more commits since** (head `19680aa779e2`): four test files, none of them in these patches. All seventeen go on unchanged. The base is then `8ef5a4170dd5`, the fifteen end at `0c0ef0849de6` and the seventeen at `52762b7228a7`. The full run did not have those two commits. The trees in the table above are without them.

**Before `AUTHORING_CARDS` goes on.** Audit ten found that `exponentialLogBridge` takes any decimal within 0.01 of the value, however small it is. For 5⁻³ = 0.008, "0" and "0.01" are both marked right. That is on `main` today. The card now says the exponent can be below 0, so the next part must add "Keep the value at 1/10 or more", or the marking must be mended first.

**Bytes, against that `main`.** Switches off, first load: sign-in −3, student home −10, teacher home −13. That is no new code; the names of other files changed. Two teacher files grow, loaded when needed: Pre-Flight 46,215 to 47,427, the AI instructions file 22,198 to 28,778. With the two site switches on, Pre-Flight is 47,928 and first load is the same within 10 bytes. The instructions text with the switch off is the same as that `main`'s, letter for letter, for every course. On, it grows by 8,251 letters for Grade 6 and 22,243 for Algebra II.

### CARDS-SMALL-VALUES, on top of the seventeen

Not one of the seventeen the owner answered about. With the switch off, nothing changes. The card for `exponentialLogBridge` now also says "Keep the value at 1/10 or more", because the marking takes "0" for 0.008. A new test marks 10⁻¹: 1/10 and 0.1 are right; 0, 0.01, 1 and −0.1 are wrong. `AUTHORING_CARDS` still waits for the marking fix.

Tree `5d9fe1b68507` on `1b302c7b075a`. Ledger 0, lint 0, 2 of 2 planted faults red. **Audit ten: take. Full run clean,** on tree `efe880429a42` (the seventeen, this patch and #954's first new test commit): 22,835 tests, 22,833 pass, 0 fail, 2 skipped. With the emulator: My Path 12 of 12, isolation 5 of 5, rules 481 of 481, challenge finish 710 of 710, callable boundaries 132 of 132.

**With the marking fix** (`ROW-BRIDGE-SMALL-VALUES.patch`, `038f3d21efdc`, the tool-sample lane's): no shared file. After the seventeen, either order ends at tree `609859e8a893`: ledger 0, 49 of 49 card and bridge tests pass, and "0" for 5⁻³ is marked wrong. Once that fix is on `main`, this patch is a nicety, not a need. It is an eighteenth patch and needs its own yes.

## The recut

`main` moved, and the fourteen no longer went on cleanly. They were cut again on `main` `6cfea1a5890e`. Audit ten took all fourteen there (tree `43ef899d2094`).

**`main` is now `5083a3cd6`,** and these are the trees on it. Thirteen are the same files. LESSON-LINKS has the same code: only its switch-ledger list was joined with `main`'s. They apply in this order:

| Patch | Tree after it | Against the cut the audit read |
| --- | --- | --- |
| PROVIDER-MOVE | `89254726b604` | the same code |
| LESSON-LINKS | `7bbbb672395e` | one place moved, one test added |
| INSTRUCTION-ALARMS | `2bbb83becdf1` | the same code |
| TEST-NETWORK-GUARD | `1de616a31aa6` | the same code |
| AUTHORING-CARDS | `0057b25624e0` | one line fewer |
| CARDS-CORRECTIONS | `a39fe5f2750e` | one line fewer |
| ANSWER-CHECK | `4eda5de8c0c3` | the same code |
| ANSWER-CHECK-2 | `b40ac305f9d3` | the same code |
| CARDS-PREDICT | `49c8e1a50749` | the note says what is mended |
| ANSWER-CHECK-3 | `3ea613d4e353` | the same code |
| ANSWER-CHECK-4 | `075e0b16ae06` | the same code |
| ANSWER-CHECK-5 | `5fffec8c8ebc` | the same code |
| ANSWER-CHECK-6 | `5d902fb2542a` | the same code |
| ANSWER-CHECK-7 | `f6f5cc79013d` | the same code |
| ANSWER-CHECK-8 | `b0a9565f9bcd` | third cut; **audit ten: take**; full run clean |
| ANSWER-CHECK-9 | `e71adc169177` | **audit ten: take**; cut again above |
| ANSWER-CHECK-10 | `7d7e52669825` | **audit ten: take**; cut again above |

**What differs, outside the switch ledger and the notes.** I compared every added and removed line.

- **LESSON-LINKS:** `main` changed how Pre-Flight decides what holds the review of a lesson that already exists: an old problem no
  longer holds it. The link check now sits inside that. It asks only about links the lesson did not have, so a new link still holds
  the save. A new test says so, and it fails when the rule is broken.
- **AUTHORING-CARDS and CARDS-CORRECTIONS:** `main` now marks `solveLiteral` correctly (#946), so it is off the list of actions marked
  wrongly today. The test asked for that. **`analyzeData` and `predictFromModel` are still on the list, so `AUTHORING_CARDS` stays off.**

After each patch the ledger exits 0 with nothing left without a box. Lint 0, build 0.

**A correction.** This page said "First load: no bytes added". Measured again on `5083a3cd6`, all fifteen, switches off: sign-in +6 bytes, student home +36, teacher home +40. It is not new code; the names of other files changed. So the build is **not** byte for byte the same as `main`. Two files differ in content, both for teachers and loaded when needed: Pre-Flight (45,386 to 46,591 bytes) and the AI instructions file (22,200 to 28,790). No screen changes.

**The recut this called for is done:** "The cut for the queue", above.

**Full run of all fifteen on today's `main` `5083a3cd6` (tree `b0a9565f9bcd`): clean.** 22,614 tests, 22,612 pass, 0 fail, 2 skipped (the Classroom emulator). With the emulator: My Path 12 of 12, isolation 5 of 5, rules 481 of 481, challenge finish 710 of 710, callable boundaries 113 of 113. Lint 0, build 0. Audit ten's yes on all fifteen waited only for this run.

Full run of all fourteen on tree `43ef899d2094`: clean. 22,559 tests, 22,557 pass, 0 fail, 2 skipped (the Classroom emulator). With the emulator: My Path 12 of 12, isolation 5 of 5, rules 481 of 481, challenge finish 710 of 710, callable boundaries 113 of 113. Audit ten: take, switches off, once this run was clean.

The five Test-question and practice patches go on top without a clash.

## What the owner is asked

1. **Release HONORS-BUILDER-OFF?** It is merged (#918). It stops the one builder that sends a lesson to Google's AI. **On the day it is released,** `docs/commercial/subprocessors-and-data-flows.md` must change too: it says Gemini is in use for the Honors repair, and that stops being true.
2. **Put the Anthropic key in Secret Manager,** by the steps on the key page. Until then PROVIDER-MOVE cannot be turned on.
3. **Which model?** The two options, in Anthropic's own words, are in `docs/plans/2026-12-22-built-in-ai-design.md`, "Which Anthropic model". An earlier version of this page said the older model keeps nothing by default. The pages do not settle that.
4. **Turn Anthropic on?** Only after the key test, which also shows the real cost of a lesson and whether it is fast enough.
5. **Remove the other two companies?** Only after 4 has run for a while.
6. **Turn on the web-link check?** A teacher then has to keep or remove each web address before creating a lesson that holds one. That includes a teacher's own pasted lesson.

## AUTHORING-CARDS (slice A3)

The AI's instructions name 63 actions and explain none of them. This adds one card for each, and for seven more that work and were never listed. A card says what the student does and what to write, and shows one example. With the switch off, the instructions are today's, letter for letter.

**The faults below are mended once #954 is on `main`** ("The cut for the queue"). As first written: do not turn it on yet. Making the cards showed three marking faults that are on `main` today, with or without this patch:

1. `solveLiteral`, solving a formula for a letter: no answer is marked, the right one too. **Mended on `main` since (#946).**
2. `composeFunctions` and `findInverse`, with a line written as a(x − h) + k: the import loses the h, so right answers are marked wrong.
3. `analyzeData`: on real data, a student who says "linear" is marked wrong.

The tool-sample lane has taken 1, and says 2 is already fixed in a patch it holds. It is raising 3 with the integrator. The cards avoid 2. A test holds 1 and 3 on a list that must be empty before the switch goes on, and it fails when one is fixed and still listed.

**Gates.** On `main` `3c11bfcef` with all six: tree `c7b8ac2c8d2d`; ledger 0; lint 0; build 0; full run 22,165 tests, 22,163 pass, 0 fail, 2 skipped (the Classroom emulator); 16 of 16 planted faults fail a test. First load: no code added; the file sizes differ only by the build's own time and file names. One other file grows, `externalAiJson`, 58,907 to 79,446, which loads when a teacher opens the lesson import. So the cards' words reach a teacher's browser with the switch off, and are not shown.

**Size.** The text to paste grows by 8,250 letters for Grade 6 and 21,529 for Algebra II. The test's limits are 125,000 letters in all for Grades 6 to 8 and 130,000 for Algebra.

**Not marked by the test:** `fractionAnswer`, `chooseNumberLine` and `modelingLab`. The server does not mark them that way. Their examples are built, and not marked.

**No AI has read the cards.** Whether they lead to better lessons is not known until one does.

This patch also holds the test audit ten asked for: the amount held for one request, 462,000 millionths of a dollar for 3,000 letters, worked out by hand.

## CARDS-CORRECTIONS (slice A3)

Audit ten took AUTHORING-CARDS and named what must change before the switch goes on. The tool-sample lane named two more. This is all of it but the marking faults:

- `analyzeData` and `predictFromModel` now tell the AI to name the shape that is right (`expectedModel`). Without it, a curve is taken as right, because a curve fits at least as closely as a line.
- `findInverse` now describes the real screen. It asks for f at one number and then back again. It never asks for the rule.
- `analyzeComplex`, `solveExponential`, `solveLogarithmic` and `exponentialLogBridge` now ask for numbers that give whole answers. The marking takes a decimal there, and marks a right fraction or root wrong. **That is a fault on `main` today, and nobody has it.** An AI may not follow the card, so mending the marking is the better cure.
- The least number of points or rows is now the real one, three.
- Three new tests: a prompt has the same numbers as its fields; a "Supply" line names only real fields and real limits; and the example printed is the example marked. A changed sign, or two numbers changed places, is still not caught.

**The condition, set by the integrator: nobody turns `AUTHORING_CARDS` on before all three of the tool-sample lane's fixes are on `main`.**

**Gates.** 9 of 9 planted faults fail a test. Ledger 0, lint 0, build 0. Only `externalAiJson` holds the cards, 80,326 letters now. With the switch on, the text to paste grows by 8,251 letters for Grade 6 and 22,413 for Algebra II.

## ANSWER-CHECK (slice A5, part 1)

It reads a lesson's questions and asks: if a student gave the keyed answer, would MathMaster mark it right? It says one of three things.

- **Checked.** MathMaster solved the question itself, and the marking takes that answer.
- **Needs your look.** It cannot say. A key that is only played back to the marking is always this one, because a key and the marking can agree and both be wrong.
- **Could not be used.** The marking refuses the key. Or it takes any answer, or there is no key, or the words and the mathematics have different answers.

**What it solves so far:** one linear equation in the step solver, and two linear equations on the algebra and graph screens. **What it plays back:** answer boxes, tables, ordered pairs, typed systems and formulas. It says plainly that it does not read any other kind yet.

**On the 1,826 questions in the repository's lesson files:** 74 checked, 1,752 need a look, none refused.

**Why 1,752 need a look.** There are five reasons, and these are all of them:

| Questions | Reason | Which kinds |
| --- | --- | --- |
| 639 | The marking takes the key, and MathMaster did not solve the question itself | answer boxes 638, a table 1 |
| 544 | It does not read this kind of question yet | systems of inequalities 52; inequalities and other relations in the step solver 48; function features 34; graph analysis 30; transformations 29; sorting board 23; one line in several forms 23; radical equations 22; matching figures 20; interval number line 20; then smaller |
| 543 | Each student gets a different version | answer boxes 373; step solver 43; systems of inequalities 21; graphed systems 12; then smaller |
| 19 | It solves only two equations at once | systems of three |
| 7 | The system does not have exactly one solution | algebra screen |

**Of the 543 with versions,** Pre-Flight today tries the key on six versions of 393. For the other 150, nothing tries the key.

**What the numbers said to do next, in this order** (the first three are in ANSWER-CHECK-2):

1. **The versions (543).** Build a few versions of each and check them as if they were ordinary questions. It is the least work, because the writers are there. It begins to reach the 150 that nothing tries; the rest wait for their kind.
2. **Inequalities:** the step solver's 48, systems of inequalities 52, and the number line 20.
3. **Systems of three, and with none or many solutions (26).**
4. **Radical equations (22), then the polynomial and matrix tools.** Each can be solved a second way.
5. **Answer boxes (639) last, and only in part.** The question is in words, so MathMaster can solve one only where the words hold a plain equation. How many do is not measured. The rest stay "needs your look".

**Nothing calls it yet.** The result screen, behind `AI_DRAFT_CHECKS`, is a later patch.

**One change to code that is there:** `lessonKeyChecks.mjs`, used only by the AI lesson import, which is off for every district. It called an equation linear after trying 0, 1 and 2, and some curves pass through a line there. It now tries points far to both sides of zero.

**Gates.** Tree alone on `main` `3c11bfcef` `3e1b518befcf`. Ledger 0, lint 0, build 0; no code added to any page. 19 of 20 planted faults fail a test. The one that does not is the guard "the marking takes a wrong answer": no question found so far reaches it, and the code says so.

**All eight together** on `main` `3c11bfcef`: tree `e49fe62d75c8`. Full run 22,186 tests, 22,184 pass, 0 fail, 2 skipped (the Classroom emulator). That run was before one sentence in ANSWER-CHECK was corrected; since then its own tests, the ledger and lint were run again, all clean.

## ANSWER-CHECK-2 (slice A5, part 2)

Two things: it can solve more, and "Checked" is harder to earn. On the same 1,826 questions: **146 checked (74 before), 1,680 need a look, none refused.**

**It solves more:**

- **Questions that differ for each student.** Six versions are built and each is checked. The worst one speaks for all. "Checked" then says that six were tried and the others were not.
- **Inequalities and absolute values** in the step solver, and **an inequality to graph** on a number line. For the graph, the inequality is read from the words of the question, never from the key.
- **Three equations at once,** and two equations with no solution or many.

**It closes the four false "checked" that audit ten found in ANSWER-CHECK:**

1. Lines on the graph screen: an answer written on the question is now compared.
2. A system: the equations in the words must be the system's own.
3. A wrong answer is now seen wherever it is written: the answer, the solution, the accepted answers, the review.
4. What is asked is now read. A question is checked only when its sentence is a plain "solve" or "graph", made of words on a short list, and its mathematics is the question's own. "What is x + 10?" and "Is x = 5 a solution?" need a look. So does every story.

It also mends a false alarm. ANSWER-CHECK refused some right questions: one with a fraction written in LaTeX, or one that says "Dana says x = 7".

**Why 1,680 still need a look:**

| Questions | Reason | Which kinds |
| --- | --- | --- |
| 1,012 | The marking takes the key, and MathMaster did not solve the question itself | answer boxes 1,011, of which 373 differ for each student; a table 1 |
| 577 | It does not read this kind yet | systems of inequalities 73; function features 38; radical equations 32; one line in several forms 32; graph analysis 30; plotted transformations 29; then smaller |
| 72 | It solved the mathematics, and the sentence is not a plain "solve" | systems 49; step solver 18; number line 5 |
| 10 | The step solver holds something with no straight line in it | square roots |
| 9 | The words hold no single inequality to graph, or the review's answer is a sentence | number line 8; step solver 1 |

**Next by number:** systems of inequalities (73), then radical equations (42 with the step solver's), then the polynomial and matrix tools.

**Gates.** After ANSWER-CHECK on `main` `3c11bfcef`: tree `0a0b2efad778`. Ledger 0, lint 0, build 0; no code added to any page. 48 of 49 planted faults fail a test. The one that does not is the same guard as before.

## ANSWER-CHECK-3 (slice A5, part 3)

Audit ten passed ANSWER-CHECK-2 and showed four ways to fool it. All four are closed. On the same 1,826 questions nothing changes: **146 checked, 1,680 need a look, none refused.**

1. **What is asked.** "Triple the answer" and "Write the first step" were made of plain words, so they passed. Now every part of the sentence must be a whole phrase on the list. Your lessons' own "divide both sides first" is one.
2. **An answer with ", or" in it.** "x = 4, or x = −6" is read whole. An answer said twice ("x < 7, written (−∞, 7)") has both compared. A remark the check cannot place needs a look.
3. **What else the question carries.** The context and directions must be plain too. A hint or a worked step that ends in another value needs a look. A part the check was never taught to read is named.
4. **A line with a hole.** (x² − 49)/(x − 7) is a straight line with nothing at 7. Dividing by the unknown now needs a look.

**One more, found here:** the label beside a line on the graph screen was not read. A label that is not its own line's equation now needs a look.

**Gates.** Ledger 0, lint 0, build 0, first load within its limit; the check is in no page. 86 of 87 planted faults fail a test, both of audit ten's among them. The one that does not is the guard no question reaches.

**All eleven together** on `main` `3c11bfcef`: tree `50856a9704bd`. Full run 22,202 tests, 22,200 pass, 0 fail, 2 skipped (the Classroom emulator).

## ANSWER-CHECK-4 (slice A5, part 4)

What audit ten asked for before any screen may say "checked". On the same 1,826 questions nothing changes: **146 checked, 1,680 need a look, none refused.**

1. **Guided steps are read like hints.** "So x = 5." on 2x + 3 = 7 now needs a look. A step called "Worked example" is left alone only if its first equation is a problem of its own.
2. **A wrong answer is found in other words:** "The answer is 5.", "x is 5", "x equals 5", "x = 10/2 = 5", "x = 5 because", "X = 5", "There is no solution." A line that teaches the cases ("a false statement means no solution") is not an answer.
3. **"No solution" in the question itself** is plain only in a sentence that says "decide", "tell" or "if no value".
4. **A value called extraneous must not be a solution.** "x = 2 (x = 2 is extraneous)" is refused.

**Gates.** After ANSWER-CHECK-3 (tree `50856a9704bd`): tree `82cd752b3bb7`. Ledger 0, lint 0, build 0; the check is in no page. 22 of 22 new planted faults fail a test. The 206 tests of the lesson and instruction files pass. Its full run is the one with ANSWER-CHECK-5, below.

## ANSWER-CHECK-5 (slice A5, part 5)

Audit ten found that a step called "Worked example" could hide a wrong answer.

1. **A worked example is held against its own problem.** It must open with "Solve" or "Graph" and the whole problem. MathMaster then solves that problem too. "Solve 3x = 9. x = 4" now needs a look.
2. **Any other step called an example is read as a step of the question.** "Subtract 3: 2x = 10. Divide: x = 5" on 2x + 3 = 7 now needs a look.
3. **More ways to say a wrong answer are found:** "x must be 5", "x has to be 5", "x comes out to 5", "x = 2 or 5".

**What it costs.** On the same 1,826 questions, 126 are checked (146 before) and 1,700 need a look. The 20 have examples that give their problem without the word "Solve", such as "2x + 5 = 17: subtract 5". That cannot be told from a wrong step.

**Still not read:** a hint with no letter in it, such as "You get 5". So the screen must say that the hints still need reading, even beside "checked".

**Gates.** Tree `b75825f696d8`. Ledger 0, lint 0; the check is in no page. 12 of 12 new planted faults fail a test, and the earlier ones that still have a line to break do too. Full run of all thirteen together: 22,206 tests, 22,204 pass, 0 fail, 2 skipped (the Classroom emulator). Audit ten: take, for both.

## ANSWER-CHECK-6 (slice A5, part 6)

The check now solves **inequalities to graph in x and y**, one, two or three at a time. On the same 1,826 questions, **160 are checked** (126 before), 1,666 need a look, none is refused. Nothing else changes.

1. **It solves them from the words the student reads:** each line, solid or dashed, the side to shade, where they overlap, and the corners. It shares no code with the tool or its marking.
2. **The words, the screen and the marking must hold the same inequalities.** If they do not, the question is refused.
3. **The marking must take the right work,** and refuse the wrong style, the wrong side, a wrong word about the test point, a wrong kind of region and a missing corner.
4. **A written answer is read whole or not at all, and it must give the whole answer:** each line by its inequality, or by its style and side; or "no solution"; or a closed region with all its corners. "solid, above" on y > 2x + 1 is refused. "unbounded", one corner, one of two inequalities, or only the equation of the line is true but only part, so it goes to the teacher.
5. **Hints and steps are held against the graph:** "Shade below", "> means solid", "Plot (0, 2)", "(0, 0) is a solution".
6. **Every line, corner and test point must be inside the graph the student sees.** Lines that cross more than 10,000 away are left to the teacher.

**Of the 73 such questions, 39 still need a look.** In 13 the student writes the inequalities from a story, which this does not read. The rest have words, answers or examples it cannot read.

**Still not read:** a hint in other words, such as "the part nearest the origin", and any sentence with "if" in it. The screen must say that the hints still need reading.

**Gates.** Tree `1d1aa130491f`. Ledger 0, lint 0; the check is in no page. 76 of 76 planted faults fail a test. Full run on that tree: 22,213 tests, 22,211 pass, 0 fail, 2 skipped.

## ANSWER-CHECK-7 (slice A5, part 7)

The check now solves **equations with one root**, such as √(x + 4) + 2 = x, in the step solver and in the sign-and-solution tool. On the same 1,826 questions, **192 are checked** (160 before), 1,634 need a look, none is refused. Of the 42 questions of this kind, 32 are checked.

1. **It solves the equation as written, then puts every candidate back into it.** So it knows which candidate is a solution and which is extraneous.
2. **The words and the tool must show the same equation.** Another answer is refused. The same answer from another equation goes to the teacher.
3. **How the words say to work must fit.** "Cube both sides" of a square root, or "check both candidates" when there is one, goes to the teacher.
4. **The marking must take the whole work,** and refuse an extraneous value kept, a solution dropped, a wrong check and a wrong side.
5. **A written answer** of "x = 0 or x = 5" when 0 is extraneous is refused.
6. **Every equation in a hint or a step is worked out.** "x + 4 = x² + 4", "√16 = 8", "0 works" and "both are right" go to the teacher.

Two points audit ten raised on ANSWER-CHECK-6 are closed here: "all points on or above it" is no longer refused, and "the y-intercept is (0, 2)" is held against the line.

**Left to the teacher:** in the step solver, a root written as a power, (x + 9)^(1/2) = 4, and a sixth root or higher: that tool marks them as ordinary equations and never asks for the check of a candidate. In both tools: two roots, a root of a square, answers that are not whole numbers or fractions, stories, and the "select the genuine candidates" mode.

**Still not caught:** a wrong hint with its numbers in words ("zero is a solution"). The screen must say that the hints still need reading.

**One older test changed.** It used √(x + 4) + 2 = x as an equation the check cannot read. It can now, so the test says so, and uses two roots and a square for the same guard.

**Gates.** Tree `7796ee6ef03b`. Ledger 0, lint 0; the check is in no page. 67 of 67 planted faults fail a test, and the 76 of part 6 still do. Full run on that tree: 22,219 tests, 22,217 pass, 0 fail, 2 skipped (the Classroom emulator). Audit ten: take, once that run was clean.

## ANSWER-CHECK-8 (slice A5, part 8)

The check now works out **answer boxes that state their own problem**: "√63 =", "x² + 4x − 5 =", or "Simplified" under one expression. On the same 1,826 questions, **309 are checked** (192 before), 1,517 need a look, none is refused.

1. **It works out the problem and the key itself.** Whole numbers and fractions are compared exactly. Letters are tried at 120 sets of numbers, some far larger and some far smaller than any in the problem. A sum taken out of a square root is checked only between bars or raised to an even power. It shares no code with the marking.
2. **Every sentence must be one it knows.** "0.75 =" may want 3/4, so any other sentence goes to the teacher. So does a label with other words in it ("Conjugate: 2 + √3 =").
3. **A key that is not equal refuses the question,** and the reason names the box. A rounded key, a step in solving an equation, and a letter below zero go to the teacher.
4. **"Checked" needs every box finished.** √72 = 3√8, 1/2 + 1/3 and 2(x² − 4) go to the teacher. So does the problem written again.
5. **Right only above zero** (√(x²) = x) needs the sentence to say that the letter is positive.
6. **The steps, hints, other choices and listed mistakes** are held against the mathematics. If the marking takes the problem itself as the answer, the teacher is told.

**Not read:** text with two readings (1/2x, √xy, 3\frac{1}{2}), units, i, rules such as f(2), sets, and boxes that ask in words. **Still not caught:** a wrong hint in words.

**After audit ten's first reading.** Wrong keys that came out "checked" were found in four ways and unfinished ones in two, and two right keys were refused. All eight points are mended and each has a test. This lane found two more: a long decimal passed for √2, and a right key of −1/2 could be refused.

**After the second reading.** 3x − 1 passed for √((3x − 1)²), because no number tried was near enough to zero. (−8)^(2/6) has two readings and is not read now. An answer format in words, a placeholder and a section title such as "Opposites" go to the teacher. So do |2x|, |−x| and 1.50.

**Gates.** Tree `b0a9565f9bcd`. Ledger 0; the check is in no page. One number or sign changed in the 117 new questions' keys: 1,273 wrong keys, none stayed checked. 45 of 46 planted faults fail a test; no question reaches the other guard ("the marking takes a wrong answer"). Lint 0, build 0. Full run of all fifteen: clean, 22,614 tests, 22,612 pass, 0 fail, 2 skipped (the Classroom emulator). With the emulator: My Path 12 of 12, isolation 5 of 5, rules 481 of 481, challenge finish 710 of 710, callable boundaries 113 of 113.

## ANSWER-CHECK-9 (slice A5, part 9)

**What it adds.** The answer check now reads the polynomial workshop: adding, subtracting, multiplying, dividing, P(r) and its factor, and factoring x² + bx + c. The workshop has no answer key. So the check works the problem out itself, in exact fractions, and makes sure of three things:

- The sentence and the tool are about the same problem.
- The tool has a box for all that the sentence asks.
- The marking takes the right work, and refuses the same work with one mistake in it.

It also closes the two narrow gaps audit ten found in ANSWER-CHECK-8: five letters, and a power of 0.5.

**In our lesson files.** 44 of the 71 workshop questions are checked. In all, **353 of 1,826 are checked** (309 before), 1,473 need a look, and none is refused.

**Found in the marking, not changed here.** The workshop's `division` view takes its answer as a list of numbers and skips a fraction in it. A student who types 3/2 is marked wrong, and 1.5 is marked right. None of our lesson questions needs a fraction there. The check warns when a question does.

**The proof.** 1,351 changed questions, none stayed checked. 6,000 made-up problems: the marking agreed on 5,528, and the other 472 are the fraction gap above. 47 planted faults, all red. Lint 0, ledger 0. Full run: clean, on the cut for the queue.

## ANSWER-CHECK-10 (slice A5, part 10)

**Why.** Audit ten took ANSWER-CHECK-9 and showed four things for the next part. The main one: a hint saying "The answer is x + 4" passed when the answer was x + 5.

**What it does.**

- It reads many more ways to say an answer in a hint. A wrong one goes to the teacher.
- No list finds every wording. So a checked question with hints or worked steps now also says: "MathMaster checked the answer. It did not check the words of the hints, worked steps and feedback. Please read them." The result screen must show this line.
- The sentence must show the problem written out. "Factor (x + 3)(x + 4)" no longer passes.
- A title such as "Opposites" goes to the teacher.

**In our lesson files.** 351 of 1,826 are checked, two fewer than after part 9, because of a word in their title. None is refused.

**The proof.** The changed questions of parts 8 and 9 were run again: none stayed checked. 23 more planted faults, all red. Lint 0, ledger 0. Full run of all seventeen: clean, on the cut for the queue.

## CARDS-PREDICT (after CARDS-CORRECTIONS)

Audit ten found that the `predictFromModel` example passed only because its data is nearly straight. The example now uses audit ten's own scattered points, and the line's 22.3 is marked wrong on `main`. So the action joins `solveLiteral` and `analyzeData` on the list that must be empty before `AUTHORING_CARDS` goes on. The import fault behind it is the one the tool-sample lane is mending. With the switch off, nothing changes.

**All ten together** on `main` `3c11bfcef`: tree `10adc15f670c`. Full run 22,199 tests, 22,197 pass, 0 fail, 2 skipped (the Classroom emulator).

## For other lanes

One paragraph to send to every build lane:

> **If you add something an AI-written lesson could use, a test will now ask you to tell the AI about it.** `tests/platform/authoringSheetAlarms.test.mjs` fails when you add a student action, a question field that the compiler carries through, a tool, a section role, or a course with no calculator, and the AI's instructions do not mention it. It also fails when you rename or remove something the instructions still name. To pass, do one of two things. Either name it in `src/platform/contract/authoringContract.js`, with its fields and an example. Or, if the AI should not use it, add it to `tests/platform/fixtures/authoringSheetGaps.mjs` with a reason a person can read. If you close a gap already on that list, take it off the list: the test fails on a stale entry too. Do not change the test.

Today's list: 63 actions named with no field or example; 7 actions the AI is not told of; 10 question fields; the old name "Guided Notes"; 2 section roles; and grades 6 and 7 not told that there is no calculator. Slices A3 and A4 close them.

## Gates

| | HONORS-BUILDER-OFF | PROVIDER-MOVE | LESSON-LINKS | INSTRUCTION-ALARMS |
| --- | --- | --- | --- | --- |
| Tree after applying | `e2ea58bd20e1` | `d188fd81061e` | `21ba309ce8f3`; after PROVIDER-MOVE `3c910400d501` | `ebfc310082c6`; after all three `fba398b5bce1` |
| Switch ledger | 0 | 0 | 0 | 0 |
| Lint | 0 | 0 | 0 | 0 |
| Build | 0 | 0 | 0 | no product file changed |
| First load | within the baseline, no bytes added | the same | the same | the same |
| Its own faults, planted one at a time | 8 of 8 fail a test | 33 of 33 | 18 of 18 | 11 of 11 |
| `npm run test:platform` | 22,085 pass, 0 fail, 2 skipped | 22,099 pass, 0 fail, 2 skipped | in the run of all five | in the run of all five |

**TEST-NETWORK-GUARD,** on `53cb8403c`: tree `1a28bc333bbf`; its own tests 11 of 11; ledger 0; lint 0; no product file changed; 7 of 7 planted faults fail a test. Its full run is the one with all five patches together on `32a5b9bb4`: clean (below).

**All five together on `32a5b9bb4`:** ledger 0; full run 22,149 tests, 22,147 pass, 0 fail, 2 skipped (the two that need the Classroom emulator). The run before it, with the last cut of PROVIDER-MOVE and on `main` `4d3a1e29f`: 22,141 tests, 22,138 pass, 2 skipped, 1 fail, which was the missing service name, since put right. The 140 test files that name a changed file were run first: 1,530 tests, one failure, since fixed (below).

sha256:

```
45ff731ac6a28f3640b5445fced6418c0b3c2f74c91ab09d967ea8ead59683e0  HONORS-BUILDER-OFF.patch
3cb53d5aba292b1348d477a0a8e825dc7fe7048d3f3db8b47256e9c54ef1fd8b  INSTRUCTION-ALARMS.patch
5b162050df6fc154a2e6d75552f8bc24675ba1fa0d416184fe6f12d883689f23  LESSON-LINKS.patch
17da6b165b816d9005d4908bbb4b6f3eb079fd4a36801367eafe62a246c53135  PROVIDER-MOVE.patch
70f96d8e281f197122f63ac8855c76acc7dab43fdc87212c11ab4d96f48ad645  TEST-NETWORK-GUARD.patch
128a482e4a7e199e1727498064d82941ff1160fd4bed65c2efde435f730ab3b8  AUTHORING-CARDS.patch
a1ba7488203661ccec23acfdfbb6423b3b1f44f58435e2b0cb24af8ba1c855d1  CARDS-CORRECTIONS.patch
97d5c7d44137645b7571e97c642c70208563e024bf29a601dcfaba6b2a29407b  ANSWER-CHECK.patch
9134298edc59916e28eeb143386eb6edaa015864d7e9228010732ed344f70d57  ANSWER-CHECK-2.patch
56cb68c043c7850af5ac79dee558128a9ed41a2a0a7664227363e43cb9c54485  CARDS-PREDICT.patch
f255823de046f07acd03f92394775b9c09f37c5dba7215e2571c8c1609cfc2c6  ANSWER-CHECK-3.patch
dc3352d3ea77279710bf732529a3e59325bc4d0cb7f6afdeb87daf0ec0b1a4e1  ANSWER-CHECK-4.patch
c2ec15b00235b210fab9d529d255e7e13b79e718fa6a50014831ae237115ac9e  ANSWER-CHECK-5.patch
8f3d38ba48b2ebcf04bbbde70f75d4efa15572fd412117f82469555117d05bcc  ANSWER-CHECK-6.patch
e7fdb9e60646c35cb0ec35cf713d3ef9f0b05dc590c647b4a32c14ffd6c35892  ANSWER-CHECK-7.patch
a87985795e4464cf27c4398f8a4c2439579fa33e4cab9f53385ce2d11fa99016  ANSWER-CHECK-8.patch
946e4a7e76122409d4625decfc767cb5af2279ee013a6db7a1e290ddc04746c7  ANSWER-CHECK-9.patch
c6c0364ecce2120943c4dce76feb1f129b0e33114f86010e92d94814bd16caf9  ANSWER-CHECK-10.patch
4bc9169d47b61032a9e51f115f71c2c0ba397fe9c1a7f5509f4debf2533d1a47  CARDS-SMALL-VALUES.patch
```

**The build, compared by file size (783 files).**

- HONORS-BUILDER-OFF against `main`: three files differ, none in the first load. `LessonPreflightModal` 169,214 to 169,626; `assignmentAiService` 3,531 to 3,546; `honorsExtensionRecipes` 104,765 to 104,787.
- PROVIDER-MOVE against HONORS-BUILDER-OFF: the same, file for file. It changes the server only.
- LESSON-LINKS against HONORS-BUILDER-OFF: one file, `LessonPreflightModal`, 169,626 to 173,686. The screen's code is in the file and is not drawn. That file loads when a teacher opens Pre-Flight.

**Looked at in a browser,** with a made-up lesson, at 1366 x 768 and 390 x 844. HONORS-BUILDER-OFF: the words show, no button is left, nothing is cut off. LESSON-LINKS with its switch on: the lesson cannot be created until the link is answered. On the laptop, Remove was pressed and Create came back; on the phone the panel was looked at and not pressed. The same again for a link in an added Honors question, which was put in by hand for the look: "Remove the added Honors question" freed Save.

## After audit ten's first reading (22 December)

- **LESSON-LINKS:** a link in the Honors question an AI adds is now asked about. That question is kept beside the lesson, so the check had missed it. "Remove the added Honors question" takes the whole question out. An e-mail address is no longer listed as a web link. Eleven more endings are known (33 now). A very long text is read in about a millisecond. Four places the check reads now have tests.
- **PROVIDER-MOVE:** a test for each of the seven faults it found, and one that the record names the company that was asked, with Anthropic on or off. Extra headers and tracing can no longer come from the server's environment. The two suggested Honors tests are in this patch, so HONORS-BUILDER-OFF is unchanged.
- **PROVIDER-MOVE failed four older tests, found by running more of the suite (this lane and audit ten).** Two read the source for the Google key and the word "gemini". One asks every script to load the repository's safety guard first, and the key-test script did not. The code was changed. The tests were not. The fourth asks that every outside address belongs to a named service, so Anthropic is now in the service list and on `docs/commercial/subprocessors-and-data-flows.md`, the page that names every company data goes to. **The owner should read that wording** (section 3 of that page): not in use today, and what would be sent if it were switched on.
- **Left as it is:** the amount held for a request counts two characters to a token, which can be too little for text that is not in English. The real cost is still what is charged.

## Not done, not known

- **No Anthropic request has been made.** The tests use the real library and a stand-in for the network. The first real request is the owner's key test.
- What a lesson costs is an estimate until that test counts the tokens.
- Whether a whole lesson is written within the 280 seconds MathMaster waits.
- **One slip in a test, put right.** A first version of the lesson-draft test did not stand in for today's provider, so it tried to open a connection to it, with a made-up key and a made-up lesson. This machine cannot look that address up, so nothing left it. The test now stands in for both, and TEST-NETWORK-GUARD refuses any such connection from now on: every process of the full suite, and any test that uses the Cloud Functions harness. A single test file run by hand without that harness is not covered.
- **One more slip.** While looking at LESSON-LINKS, this lane twice opened MathMaster's own sign-in page by mistake, without the stand-in data. It was a copy served by this machine, not the live site, but it was the real app and carried the live project's settings. Nobody signed in, and the page's code reads no record before a sign-in.
- **A guard against that slip, asked for by the integrator.** This lane's screen checks now start their browser through `checks/localOnlyBrowser.mjs`. It refuses every address that is not this machine: pages, data requests and web sockets. That alone would not have caught the slip, so it also refuses to start unless the server is running the practice copy, with the stand-in data. Tried: it refused the live site's address without contacting it, refused the real app served by this machine, and opened the practice copy. It protects only checks that use it. A browser started some other way is not covered.
- The database and browser suites that need an emulator were not run here.
