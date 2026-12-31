# Audit, track 15, Algebra II: hints

**Ready since 30 December 2026.** The first four patches are judged below.

Base used here: `225bf1b91d64`, tree `73912a073639`, the tip of `claude/lane-after-release-set`. (The writer's guide was cut on `ad2e1ba374aa`; only the trial's folder has moved since.)

## Verdicts

The lane's commit `8d65b5eb5` on `claude/lane-t15-hints-algebra-2`, 30 December 2026. It replaces `41965063d`, which had red tests (below).

| Patch | sha256 | Tree after, rebuilt here | Verdict |
| --- | --- | --- | --- |
| 1, first twelve | `5df636e833ff` | `9b26bf12889d` | **TAKE** |
| 2, the other 59 flagged | `3df68afeae9b` | `c785d5fd185d` | **TAKE** |
| 3, 72 read by hand | `b22caa837942` | `6a1798475916` | **TAKE** |
| 4, three lesson questions | `39593a12608e` | `6e2f0f974fa9` | **TAKE**, on the Algebra I lesson patch `299b1f388243`, which is TAKE too (below) |

**The cut before this one was red, and my page had called it TAKE with the suite owed.** My run of the suite found three failures before it was stopped, and the lane found those and one more. All but one are tests that record family versions. One was a real fault that my reading missed: on two graph questions the hint held numbers that are also a point to plot.

**What moved to mend it, read line by line:** five hints in three families (`2A_v2_reciprocal-graph-attributes`, `2A_v2_symmetry-family-graph`, `6E_v2_scaled-linear-inside`), each true and giving nothing away; and the recorded versions in four older tests, each one up for a family whose hint changed. No check was dropped or loosened. In the bank still only hints and versions differ from the base, for 143 families.

**The switch ledger is at 0 on this cut,** run here with a mended copy of `rebuild.mjs` (last section) on its true base; release `course-path-v2-653fd71d0f7b7182`. **The whole suite was run here on tree `6e2f0f974fa9`, with the release and the long-text list rebuilt:** all 2,948 files of `tests/platform` and `tests/tools`, 27,735 tests, 0 failed, 2 skipped (they need the Firestore emulator). The lane's own run of `tests/platform` agrees: 25,570 tests, 0 failed, 2 skipped.

**Reported by the lane, not run here:** lint, first load unchanged in all three figures, two emulator suites, and two hints seen in the app at laptop and phone width. **Owed for READY:** the other emulator suites and the browser jobs CI would choose.

### The cut before, `41965063d`

**What moved since the first cut (`730046c5f`):** six hints and one switch-ledger note, nothing else. I read each hint against its question. Two of the six are the lane's own find of change 1's fault in other families. I worked the reduced equation by moving the line's terms, as the new hints say, and gave it to the server's own functions: the equation box took it in 300 of 300 draws, over the three families. The lane's `rebuild.mjs` was run here: the ledger is at 0, and the release id is the lane's, `course-path-v2-700cc43f9343f6b4`.

The rest of this page is the first reading, of `730046c5f`.

### The changes asked for, all made

1. **`3C_v2_no-real-solution`, version 2: this hint costs the student the question.** It asks "Can you divide every term by the same number?" Every draw can be divided by 2. A student who does it writes `x^2-x-12=0` where the key is `2x^2-2x-24=0`. By the server's own issue and grading functions the box is then wrong, and so is the whole question, in 30 of 30 draws with every other box right. The hint comes before the last try. The question also asks for a quadratic that is not monic. Drop that sentence.
2. **`6D_v2_missing-absolute-error-repair`, version 1: it settles the diagnosis.** "Allows two values" and "keeps the size and drops the sign" leave one choice standing. Version 2's hint asks the same thing without telling: "Which two ... does the student's equation give both of them?"
3. **`6F_v2_strict-or-two-rays`, version 3: no first move.** The old hint was kept: "Solve the two linear inequalities independently." Writing those two inequalities is what the student is stuck on. Version 2's hint fits it.
4. **`5A_v2_logarithmic-reflection-combined-effects`: "that line" points at nothing.** No line has been named in the hint. Say what does not move.

### The lane's three questions

- `6J_v2_defined-candidate-missing-substitution-error`: good as it is. It asks for the check and does not name it.
- `2D_v2_left-quadratic-root-composition`: good as it is. The student still decides above or below, and whether the end is included.
- The 97 left alone: I read each hint beside one draw of each version. None is untrue there, and I would hold none back. Two are weak, for a later round: `5A_v2_log-attribute-error-repair` (it leans on the first box's right choice) and `3E_v2_budget-minimum-system` (it translates the words the question tests).

### What was checked

- Trees rebuilt from the files on `225bf1b91d64`: all equal the lane's. They also apply on the line's newer tip `3c48a26ae7e4`.
- In the bank and drafts only `supportHints` and `familyVersion` (up by one) differ: 12, 59 and 72 families. Both bank copies are the same file, and the drafts agree with them.
- By hand, before the hints were opened: the first draw of every version of the 72. My typed and picked answers agree with the keys. Then every new hint was read against its question.
- What a hint takes for granted, 200 draws a version: the least zero is negative; the square-root table starts at (h, k); the numbers quoted are the drawn ones; the log's inside is a power of ten; and others. All hold.
- My own breaks: 10 of the new bank test, 2 of the moved check, 2 of the lesson test. 14 of 14 red.
- The edited older test (`algebra2FidelityV2Staged`) is not loosened. It asked one hint for the rule. It now asks the worked solution of every draw for it, and forbids it in the hint. Each half goes red when broken.
- The two owed rebuilds were run here: the release builds, and the list of long texts loses 40 lines, as the lane says. Lint: no error.

### Not run

The build, the first-load figures, the browser jobs, the emulator suites, and the lane's way of joining on top of PR-10 to PR-12. No page was opened, so how a hint looks on a phone was not seen.

## What was run before the patches came

- The shared sealed rig (`8590bdb9345e`) on this base: ended in "proved". Stopped again.
- Thirteen hint and writing test files: 99 tests, 99 pass, none skipped.
- The lane's `check-hints.mjs`: Algebra II is 240 families, 44 too long, 28 flagged, 71 to look at. The same as the lane's table.
- By hand: the first draw of every version of the 71 families, worked from a sheet of my own that shows no hint and no key. Every typed or picked answer agrees with its key. The questions answered only on a graph or in the regression tool have no such key, so they were not compared.

## The bar for the lane: the first audit's five changes

1. By the first audit's count every Algebra II family allows three tries, so its hint can be seen. (Not counted again here.) **Wrong for 35 of the 240:** see "Hints that are sent and never drawn".
2. The reason for one hint is not "a second is never seen". Nothing unsafe goes second.
3. The check and the course's test ask both leak guards, and compare with the spaces taken out.
4. The sheet shows the whole stimulus, and the keys in a list at the end.
5. The table's caption names the review sections.

## What reading the 71 shows, for the lane

The program sees length and numbers. These hints, as they stand, give away an answer in words, or a number asked for. A shorter wording of the same thought would still fail.

| Family (`mm_A2_...`) | Version | What the hint gives |
| --- | --- | --- |
| `4F_v2_multistep-square-root` | 1 | the right side of the first box (200 of 200 draws) |
| `6E_v2_two-case-complete` | 2 | the right sides of both cases (200 of 200 draws) |
| `6A_v2_cube-root-reverse-parameters` | 1 | the size of b, all but worked out |
| `6A_v2_cube-root-negative-b-point-map` | 2 | the right choice for the effect of b, in words |
| `6B_v2_square-instead-of-cube-error` | both | "Cube both sides", the first box's right choice |
| `6E_v2_scaled-linear-inside` | 2 | the mistake the student is asked to name |
| `7A_v2_i-square-error-full-repair` | both | the right choice, nearly word for word |
| `7D_v2_synthetic-sign-error-full-repair` | both | the right choice, nearly word for word |
| `8A_v2_quadratic-choice-error-full-repair` | 1 | the mistake the student is asked to name |
| `3F_v2_three-constraint-region` | 1 | that the line is dashed, which the student must decide |
| `2D_v2_unrestricted-quadratic-error-analysis` | 1 | the rule that picks the first box's choice |
| `4H_v2_standard-form-critical-zeros` | 2 | where the expression is negative, which is the last step |

One hint does not fit its question: `8A_v2_quadratic-choice-error-full-repair`, version 2. Its student saw changing differences and said "exponential". The hint speaks of relying on "whether the data increase", which is version 1's mistake.

Weaker cases, to be reworded if they are touched: `5A_v2_logarithmic-reflection-combined-effects` (names the asymptote as x=h), `5E_v2_two-log-original-check` ("each argument is a power of 2" also says both are positive), `6K_v2_notation-error-full-repair` version 1 (half of the diagnosis).

Many flags are chance only, such as the 2 in $R_2$ or the 1 in "1 and i". Those hints may stay if they are otherwise good, with the reason written in the test.

## Hints that are sent and never drawn: a correction

Found by the Algebra II lane on the sealed rig, and confirmed here by reading. **On a tool question in My Math Path (a graph, a regression, a matrix) the server sends the hint after the second miss, and the screen never shows it.** In `PathSessionPlayer.jsx` a tool question has a screen of its own, which does not use `lastSupport`; only the typed-answer screen draws it. `QuestionEngine.jsx` turns its own hints off when the server grades. `main` (`69f365799`) has the same code, so this is an older fault of the app and not of any hint patch.

By the server's own issue function, on the first version of each family: Algebra II 35 of 240 families, 25 of them changed by these patches; Algebra I 66 of 245; SAT none of 664.

So my answer below was wrong for one of the twelve: `3F_v2_three-constraint-region` is a graph question, and its hint is not shown. The other eleven are. The new hints on these families do no harm, and they will be right when the screen is mended.

## Can students see those 12 today?

Asked by the lanes lead. What the files show:

- All 12 are in the course bank of `main` (`69f365799`), word for word, in active families. They have been in every version of the bank looked at since 31 August 2026 (seven). Any course release built from the bank since then holds them.
- By the server's own functions, with three tries, each hint is sent after the second miss, and nothing is sent after the first or third. In a check that allows one try (the diagnose step and the retention check) no hint is sent.
- Which release is published in production cannot be told from the repository.

## Ruled by the lanes lead, 30 December 2026

The lane does these 12 first, as a batch of their own, then the rest of the 71 and the three lesson questions, then reads the other 169 by hand. This audit covers what it changes.

## Ledgers proved without the helper's word

The lanes lead's rule: the repository's own `switch-ledger.mjs`, in one step from `9c9f13f819e7`, on the exact end tree, and a reading that only hints, versions and the release identity are boxed. The end trees were built here with my mended copy; the release holds its build time, so a tree built elsewhere differs in that line.

| Cut | End tree without built files | With them, as proved | Ledger | Under `functions/` and `src/`, over its base |
| --- | --- | --- | --- | --- |
| Algebra II, `8d65b5eb5` | `6e2f0f974fa9` | `8a362d65c882` | 0 | the bank (143 families) and the release identity |
| Algebra I, patches 1 and 2 | `a03d0ee31f2b` | `52c01e4b929e` | 0 | the bank (88 families) and the release identity |
| SAT, patches 1 to 4, `4b26dd225` | `56d82838ac6c` | `7d52b87175f8` | 0 | the bank (55 families); the release holds no exam bank |

A comparison of my own, with hints and versions left out, finds each bank equal to its base, and every changed family one version up. The SAT hints themselves have their own auditor; only the ledger was proved here.

## Algebra I, second cut: TAKE

Asked by the lanes lead, because that course's auditor could not be started. `bc56231b8c16` and `299b1f388243` on `claude/lane-t15-hints`, base `ad2e1ba374aa`; trees rebuilt here: `d76c2e9a4910`, `a03d0ee31f2b`.

The first audit's four changes:

1. **The nine hints: made,** in the suggested words. Two more that it called "worth a look" were changed too. I worked these 11 and a sample of 16 others before opening their hints. All 27 are true and give nothing away, and my answers agree with the keys.
2. **The eight red tests: mended.** Five digests and two version records moved, each for a family whose hint changed; the content is the base's with hints and versions left out. The nine files nearest, the ones that record versions among them: 141 of 141.
3. **The fallback hint has its direct check again.** With that fallback taken away it goes red.
4. **`rebuild.mjs`:** see the next section.

**The whole suite, run and reported by the lane on this cut with the files rebuilt:** 25,572 tests, 25,570 passed, 0 failed, 2 skipped. The release it names, `course-path-v2-b3b1a7830fef5de7`, is the one I built. The two skipped tests are the grade ones that need an emulator, not this cut's. I did not run the whole suite on this cut myself; the test files that read its bank, drafts and lesson were run here: 2,341 tests, 0 failed, 0 skipped.

**Not run by me:** the build, first load, the browser jobs and the emulator suites. The lane has the first three in work, and they are owed for READY.

## The distribution question, `e5579611d9c7`: TAKE as content, OWNER-GATED

Tree `a03d0ee31f2b` to `dc46d0947a52`, rebuilt here. One family, `5A_v2_distribution`; only its number ranges and its version change. Over 1,000 draws of each version: before, the constant was 0 in 65 and 87, and the number in front was 1 in 73 of the first; after, none. My own solution of every draw agrees with its key, before and after. Its new test is red in three of four when the old bank is put back; the fourth guards a fault that version never had. The ledger asks for six boxes, all expected: the version, three ranges and two of the release identity. They are the joiner's to write. The whole suite is owed.

## The ledger helper `rebuild.mjs`: TRUSTED at `492bff62d9db`

`26fc5d99c` on `claude/lane-t15-hints`. It differs from `5d8a8d11af60`, judged below, only by the cure for the false stop. All 28 planted faults stop it with no box, two clean patches end at 0, and so do the real Algebra II cut (release `course-path-v2-653fd71d0f7b7182`) and SAT patches 1 to 4. The lane's own test passes here, 29 of 29. The word is for this sha256 only.

### `5d8a8d11af60`: trusted, with one false stop, now mended

`254dbf3bc` on `claude/lane-t15-hints`. **When this version ends at 0, it can be believed.** All 28 planted faults stop it with no box: the first 22, and six new ones (hints deleted, or emptied, in bank and drafts together; a key written twice; a bank that is a link; a hint moved down to one version; a server file made runnable). Two clean patches end at 0. The lane's own test passes here, 28 of 28.

**The false stop: it refuses the Algebra II cut, which is clean.** In `2B_v2_table-reflection-write` one version's own hint was taken out so that it takes its family's. The script calls that "a version had a hint and has none". The generator gives such a version the family's hint. Cure: compare `variant.supportHints ?? family.supportHints`. Tried on a copy: the Algebra II cut ends at 0 with the same release as before, and the four plants about missing hints still stop. The SAT cut ends at 0 on the helper as it is.

It does not read lesson files, tests or documents, on purpose. Those are for a person.

### The rounds before

Asked by the lanes lead, 30 December 2026. `1d471c27b1be` on `claude/lane-t15-hints` at `f18d26faf`. It should write a switch-ledger box only for hint and version changes in a bank, and for the release id, hash and time; anything else should stop it with no box.

On a clean patch it is right: ledger 0, and a lesson, a test, a document and a note changed beside it are passed and not boxed. The lane's own test passes, 11 of 11. **Of my 22 planted faults it stopped 11. These 11 got past:**

| Planted | What happened | Cure |
| --- | --- | --- |
| `--base` is not under the commit, and an accepted answer changed on both sides | **Boxed as "a hint reworded", ledger 0.** The guard compares with `--base`, the ledger with the merge base | Stop unless the merge base is `--base` itself |
| The security rules file moved into `docs/` | Ledger 0. Git's rename detection names only the new place | `--no-renames` |
| A CI workflow moved into `tests/` | Ledger 0 | the same |
| A server file moved into `docs/` | Ended with 1, but 200 boxes were written first | the same |
| The record of this bank on the base holds an open box of someone else's | Ended with 1, but that record was boxed with this lane's words | Stop if the base's record has an open box |
| The release builder writes a line beginning `++` into the `src/` file | Boxed as release identity; the filter takes the line for a diff header | Read only what follows the first `@@` |
| A hint that is an object with `expected` in it | Boxed as a hint | A list of lines of text only |
| A family's hints deleted | Boxed as "reworded" | Stop |
| A version written as text | Accepted | Whole numbers only |
| The drafts left at the base while the bank moved | Accepted; only changed drafts are read, though its header says every draft | Look for each served family in every draft |
| A draft's hint worded differently from the bank's | Accepted | Print it. The lane allows a waiting draft on purpose, so a person must see it |

The 11 it stopped: a prompt of a version, `supportHints` in a version's answer box, an accepted answer, two families swapped, a family added, a key at the top of a bank, a prompt in another course, `package.json`, a ledger record or the coverage manifest changed by hand, and a prompt changed on both sides of a wrong base (that one by luck: another built file moved).

I tried the first cure, `--no-renames`, the list of text and the whole number on a copy. Five of these faults were planted again and each stopped with no box; the lane's test still passes, 11 of 11. The other cures are not tried.

The second version, `49576919947b`, stopped 20 of the 22. The third, `051bc117306a`, stopped all 22, but boxed a key written twice.

## Two later pieces, 19:30 UTC: a second look beside audit two's

The lanes lead asked me for both. Audit two had already judged both on their current cuts (its page, 19:06 and 19:07 UTC), so I did not build or drive them again. I read every changed line and tried what follows.

### Fewer answer choices keep the right one: TAKE, agreeing with audit two

Patch 1, `a8e07025a43a`, on `564ac79e69c6`; tree `202ab3e94079`, rebuilt here. The cut I was asked for first (`3b3a8e386027`) is withdrawn. Patch 2, the join with track 17, I did not judge.

- **On, the right choice is never lost:** 400,000 made-up questions of my own, in seven ways of writing choices and seven of writing the key, with the right place held apart from the question. 347,329 were cut, always to two; none lost it.
- **The lesson files:** seven questions hold a choice list of more than two as written, six of them Lesson 3's choose-the-line. Once imported by the app's own code, all seven keep it inside the workflow, where nothing is cut. So the lane is right that no lesson question here meets the fault.
- **My breaks:** nine, all red. The new test 12 of 12, `switchLedger.test.mjs` 14 of 14.
- **Ledger:** 0 from `564ac79e69c6`. In one step from `9c9f13f819e7` two hunks have no box and four records are gone, all in `pathReleaseManifest.generated.js`. This patch does not touch that file: they are the launch line's own.
- **A tidy-up, not owed.** On, a question with no choices gets an empty `choices` field (`next.choices = … ?? next.choices`). By reading, nothing saves or asks for it. Setting it only when something is cut would avoid it.

### The hint on a tool question: TAKE WITH CHANGES, agreeing with audit two

`5216d3ec26e2`, on `225bf1b91d64`; tree `1f860ff1ff55`, rebuilt here. The code is sound as I read it. The two changes are audit two's:

1. **The ledger.** The lane asked whether the hunks without a box are the base's. **No: there is one, and it is this patch's own.** The base alone is at 0. The record says `+321,101`; the block is now 103 lines, key `128c829e298cdaa3`.
2. **A cut for today's launch line,** where it does not go on.

Its test and the switch test: 26 of 26. That off is the base byte for byte, and what the page does in a browser, rest on audit two's builds and walk.

### Come in since, on the hint cuts

- **Algebra I,** by the lane: builds, audits, lint, certification, first load 0 / 0 / 0, six browser jobs and six emulator suites, all green. Nothing is owed on my side.
- **Algebra II,** by the lane: eleven emulator suites, 0 failed. The browser jobs stay not run, by the lanes lead's ruling, as no screen code changes.

### The distribution question, `e5579611d9c7`: TAKE, the suite is in (20:45 UTC)

The patch has not changed. The lane's whole suite on it: 25,576 tests, 0 failed, 2 skipped (they need the Firestore emulator); audits and builds pass; first load 0 / 0 / -2 bytes. The lane had not run the Algebra I certification on it, and a number range moves, so I ran that job's steps here on tree `dc46d0947a52`: the 245 families assemble, the drafts verify, 61 of 61 tests pass, no broken draw and no strict finding in the generators, 0 semantic findings, 0 cognitive contradictions.

Not run: any browser job or emulator suite. No screen or server code changes. Still OWNER-GATED, and its six ledger boxes are the joiner's.

# Lane 13d: moving examples for the Algebra II Honors lessons

**Ready since 30 December 2026, 21:00 UTC.** Which examples are meant, and what is wrong with any, goes by message only; this page has verdicts, sums, trees and what ran.

- **Base, rebuilt from the files:** `225bf1b91d` with its trial, 02 to 60: tree `0dfd339e0660`. Then track 13's 01 `10461c354bd9`: tree `6dfb800e415c`. For playing the examples, also its 02 `e5430a2d6e25` (`2ece1a6c0cf8`) and 03 `023cc5802dbf` (`40b4b467884b`).
- **The sealed rig** (`8590bdb9345e`) ended in "proved" on `40b4b467884b`.
- **Read whole:** the writer's guide, the form (`planForm.js`), the checker, and the first audit of track 13.
- **My own made-up students** are written and run on track 13's first lesson: 34 plans, 396 looks. They look for a problem of the student's own lesson, a typed answer in any line, and the words of a right choice.

**For each batch:** every problem solved by hand before its steps are opened; every step compared; the made-up students; switch off byte for byte the base; ledger 0; each example played at laptop and phone size; my own breaks.

## Batch 1: TAKE WITH CHANGES (30 December 2026, 21:50 UTC)

`01-INVERSES-OPERATIONS-RELATIONS.patch`, sha256 `c8405d944890`: 34 examples for 41 questions of four lessons. Tree `10313384a790` on track 13's 01, the same as the lane's.

**One change is needed before it is taken.** One example is false: a number in its problem is not the number it works with, in English and in Spanish, and it can be seen on the screen. The lane's checker says 0 faults, because that line is marked for a person to read. The other 33 are right. The lane has the detail by message. With that one number put right, the checker is green.

- **By hand:** all 34 problems solved before any step was opened, then every step and both languages compared. 33 agree, 1 does not.
- **Nothing given away:** 40 made-up students on each lesson, 1,640 looks: no problem of the student's own lesson, no typed answer, no words of a right choice.
- **Switch off:** the build is byte for byte the build without the batch (746 files, one fixed stamp).
- **Ledger:** 0 unexplained and 0 gone, from `9c9f13f819e7` and from the tree under it. Plan tests and ledger tests: 26 of 26.
- **Played:** every example to its last step on the sealed rig (it ended in "proved"), at 1366 by 768 and at 360 by 740: 68 of 68. The driver of track 13 leaves out problems with an exponent or an inverse sign; my copy does not. One of the driver's own checks (the Spanish button) went red on a sentence that starts with a formula. The screen is right there; the check is not.
- **My breaks:** a false step, a wrong answer, a false value, a point off its line, Spanish with another number, a word that is not plain, and a lesson's own question used as the problem: all red. Two stay green when both languages carry the same mistake: a problem whose number is not the one worked with, and a wrong number in the spoken answer. So those two are compared by hand in every batch until the checker can.

**Not run:** the whole suite (owed on the new cut, before anyone may say TAKE), Safari and Firefox, and a Spanish-speaking teacher's read.

### Batch 1, cut again: the one change is made (30 December 2026, 22:05 UTC)

sha256 `671c6bf3efb9`, tree `c31f56916af9`, the same as the lane's. I compared the two cuts line by line: only the number asked for has changed (problem, Spanish problem, first line) and one ledger key. All 34 examples are now right. **The whole suite is still owed, so this is not yet TAKE.**

## Batch 2: TAKE WITH CHANGES (30 December 2026, 22:05 UTC)

`02-MATRICES-AND-TRANSFORMATIONS.patch`, sha256 `8be37385dd39`: 35 examples for 42 questions of three lessons. Tree `6cf440886767` on batch 1's first cut and `8398e1475a07` on its second, both the same as the lane's.

**Two small changes are needed before it is taken.** One problem asks for more than its answer gives, so the answer is not right for the question as it is written, in both languages. One drawing has three labels on top of each other, on the laptop and on the phone. Every step and every sum in all 35 is true. The lane has both by message. I tried both changes: the checker stays green.

- **By hand:** all 35 solved before the steps were opened, then every step and both languages compared. The matrix lines cannot be read by the lane's checker, so I also worked every product and every solution by a small program of my own: all right.
- **Nothing given away:** 60 made-up students over 12 assignments, on all seven lessons of batches 1 and 2: 4,980 looks. Two flags, both ordinary words. The matrix questions hand the lane's guard no answers, so I compared those 25 by hand: none given away. No question of these seven lessons changes with the student or the assignment; a lesson that does change was used to show that my students would see it.
- **Switch off:** byte for byte the build without the two batches (746 files, one fixed stamp).
- **Ledger:** 0 unexplained and 0 gone, from `9c9f13f819e7` and from the tree under it. Plan tests and ledger tests: all pass.
- **Played:** 70 of 70 on the sealed rig (it ended in "proved"), laptop and phone. The driver's check of a file that comes late is red on two lessons, because it expects an example that those questions do not have today either. Nothing is lost there.
- **My breaks:** a wrong sum in a row, a wrong moved x, a moved point off its curve and a wrong output: all red.

**Not run:** the whole suite (owed on the last cut), Safari and Firefox, and a Spanish-speaking teacher's read. The two mended examples will be played again on the next cut.

### Batch 2, cut again: both changes are made (30 December 2026, 23:35 UTC)

sha256 `2b3e95feb405`, tree `7bf3531fcd0d`, the same as the lane's. Only what was asked for has changed, and I played both examples again at both sizes. All 35 are now right. **The whole suite is still owed, so this is not yet TAKE.**

## Batches 3 and 4: TAKE WITH CHANGES (30 December 2026, 23:35 UTC)

`03-ABSOLUTE-VALUE-AND-REVIEW.patch` `08bbccb1c407` (58 examples, 49 questions), tree `b9b982c2f80d`. `04-THANKSGIVING-PACKET.patch` `5167c788fa2c` (71 examples, 68 questions), tree `a83d807f2251`. All trees are the same as the lane's.

**The mathematics of all 129 is right, in both languages.** Three changes are needed first:

1. **Batch 3, one example must not be shown as it is.** For about 1 student in 100 it works out a problem of that student's own exit ticket. The player's guard compares whole sentences only, so it lets it through.
2. **Batch 3, one example shows a typed answer.** For about 1 student in 7, one of its lines is one of the answers that student is asked to type.
3. **Batch 4, two examples cannot be read whole on a phone.** The end of the problem is cut off and cannot be reached.

The lane has each by message, with a mend. I tried the mends for 1 and 2: with those plans out, both are gone and the checker stays green. Batches 1 and 2 were put through the same two new tests (same problem as the exit ticket, problem cut off on a phone) and have neither.

- **By hand:** all 129 solved before any step was opened, then every step and both languages compared. The four steps the lane asked for are right.
- **Made-up students:** 120 over 12 assignments with my first test (14,040 looks), then 1,000 over 60 assignments with a stricter one (117,000 looks), which found change 1. The questions with tools hand over no answers, so I compared their equations and graph numbers apart: nothing given away but one total, for about 1 student in 100, which I leave to the lane.
- **Switch off:** byte for byte the build without the four batches (746 files, one fixed stamp).
- **Ledger:** 0 unexplained and 0 gone, from `9c9f13f819e7` and from the tree under it. Plan tests and ledger tests: 32 of 32.
- **Played:** all 129 to the last step on the sealed rig (it ended in "proved"), laptop and phone, 258 of 258. Five of them are not shown to the rig's student, rightly; I saw them with the player's guard off, in a copy only. One came up as today's example while three runs were busy at once, because its file was late; alone, it played.
- **My breaks:** a false candidate, a wrong number in a step kept by its words, and a point off its place: all red.

**Not run:** the whole suite (owed on the last cut), Safari and Firefox, and a Spanish-speaking teacher's read.

### Batches 2 and 3 are on hold (30 December 2026, 23:45 UTC)

The lane is cutting both again. Its own scan, by value and not by text, found two more examples that touch an answer, one in each batch. **My tests compared text and did not find them, so "all 35 are now right" for batch 2 holds for the mathematics, not for what it gives away.** The new cuts will be tested by value as well. Batch 4 still needs its change.

### My test by value, on the cuts I have: batch 1 changes too (30 December 2026, 23:54 UTC)

The new test compares values, not text, reads the middle line and the drawn lines, and looks at every choice of the exit ticket: 360 made-up students over 120 assignments on all ten lessons, 72,000 looks. It finds the leaks that were already known, and **two in batch 1 that my first tests missed: two examples share a rule with that lesson's exit ticket, for every student.** The lane found one of the two itself. **So "all 34 examples are now right" for batch 1 holds for the mathematics only, and that cut must not be taken.** The packet of batch 4 and the other lessons have nothing of the kind.

## All four batches, the cuts at `e5d046a0d`: EVERY CHANGE IS MADE, the whole suite is owed (31 December 2026, 00:30 UTC)

| File | sha256 | Tree on track 13's 01 |
| --- | --- | --- |
| `01-INVERSES-OPERATIONS-RELATIONS.patch` | `86abeb32e726` | `3f35a2030bf2` |
| `02-MATRICES-AND-TRANSFORMATIONS.patch` | `59eae53c76a3` | `6597e21ae569` |
| `03-ABSOLUTE-VALUE-AND-REVIEW.patch` | `904c4d15d0d3` | `621b97292c6b` |
| `04-THANKSGIVING-PACKET.patch` | `9461bc9c4c7a` | `b4795df276dd` |

All sums and trees are the same as the lane's. 199 examples for 200 questions of ten lessons. **I ask for no further change.** The word TAKE waits for one thing: the lane's whole suite on `b4795df276dd`.

- **What changed since my last reading:** I compared every example with the cut I had read. Twenty differ or are new and one is out, exactly the lane's list. All twenty solved by hand first, then every step and both languages read: right.
- **By value, with the mended test** (below): nothing is given away. What is left is the plain V, single pieces of systems, and one short left side: chance or common ground.
- **Switch off:** byte for byte the build without them (746 files). **Ledger:** 0 from both bases. Plan and ledger tests: 32 of 32.
- **On track 13's newest stack** (01 to 10, tree `bbfc6333b9b3`): all four apply, end tree `ff2246fb6be9`, and its stricter checker says 0 faults in all ten lessons.
- **Played there:** the twenty changed ones, laptop and phone, 40 of 40, on the sealed rig ("proved"). Every problem line now fits on a phone. The other 179 were played on the earlier player only.

**Not run by me:** the whole suite, Safari and Firefox. No Spanish-speaking teacher has read the Spanish.

### TAKE, each of the four (31 December 2026, 01:08 UTC)

01 `86abeb32e726`, 02 `59eae53c76a3`, 03 `904c4d15d0d3`, 04 `9461bc9c4c7a`: **TAKE**, behind the switch, off. The lane's whole suite on `b4795df276dd`, by its own word: 26,153 tests, 26,151 passed, 0 failed, 2 skipped; `tests/tools` 2,174 of 2,174. The files on its branch are still the ones I read.

**This is a word on the patches, not on showing them to students.** For that are still owed: the owner's own yes, a Spanish-speaking teacher's read, and Safari and Firefox. If track 13's 01 to 10 change again, these four are applied and played on the new end once more.

## 05, on top of the four: RIGHT, the whole suite is owed, and a word on how it lands (31 December 2026, 08:27 UTC)

`05-THE-CHECKERS-NEW-RULES.patch` `4c07ef047022` at `c423e4ea0`; 01 to 04 unchanged. Rebuilt by me: the trial, track 13's 01 to 21 at `75dd434000` (`fcb982075cc0`), the four (`543676f10b3c`), 05: `c0077e796f91`. All the lane's. 193 examples for 190 questions.

- **What changed:** 33 examples differ or are new and nine are out, the lane's list. All 33 solved by hand first, then every step and both languages read: right.
- **By value:** 360 made-up students over 120 assignments, 68,400 looks: nothing given away, and nothing new in any exit ticket.
- **Switch off:** byte for byte the base (746 files). 195 near tests pass. The checker says 0 faults in all ten lessons.
- **Played:** the 33, laptop and phone, 66 of 66, on the sealed rig ("proved"), with track 13's player and walk as they are now. The others were not played again by me on this player.
- **The ledger: 0 when 05 lands after the four. NOT 0 when all five land in one step** (74 recorded lines gone, 7 without a box). For one landing the records are written again first, in a file of their own. **That file is here: `06-ONE-LANDING-LEDGER.patch` `4d1e01ed88f1`, tree `e5cd2e05c288`: TAKE, for one landing only.** Seven boxes in, 74 lines out, nothing else; 0 in one step from the trial, from track 13's end and from `9c9f13f819e7`; ledger tests 14 of 14.

**Not run by me:** the whole suite, Safari and Firefox, a Spanish-speaking teacher's read.

### 05: TAKE (31 December 2026, 09:08 UTC)

`4c07ef047022`, switch off. The lane's whole suite on `c0077e796f91`, by its own word: 26,209 tests, 26,207 passed, 0 failed, 2 skipped; `tests/tools` 2,174 of 2,174. The files on its branch are the ones I read. So lane 13d is TAKE as a whole: 01 to 05, and 06 only for one landing.

**A word on the patches, not on showing them to students.** Still owed for that: the owner's own yes, a Spanish-speaking teacher's read, Safari and Firefox.

## Track 13's own Algebra I lesson, by value: NOTHING GIVEN AWAY (31 December 2026)

Asked for by the lanes lead. `slice-patches/moving-examples/` at `dd9d9f109`, my own rebuild: tree `24137b721f5d` after 05 and `bbfc6333b9b3` after 10, both as the lane says. 360 made-up students over 120 assignments, 23,760 looks on each tree.

- No typed answer of a question is in the example beside it, and no whole equation of an example is in the exit ticket or in another question of the lesson.
- What is left is one side of an equation that has the same value as one side of the student's own, at most 12 times in 360. That is chance and tells a student nothing.
- An equation of an example planted in the lesson was found by the same test.
- This is a test of what is given away, by one program. It is not a verdict on 05 to 10, which is with that lane's auditor.

**The test was mended after this, and the lesson run again: the same result.** Lanes 13d and 13c found its gaps: it left out very short rules, did not read an exit ticket written in plain words, did not read a fraction in a power, and took inner ids for numbers. The version at `a69fe48d9` has all of these. **Mended once more on 31 December, 05:20 UTC:** it did not read typed roots with a small index (nor an odd root of a negative number), mixed numbers, or thousands with a comma. Seventeen made-up cases are read now. Lane 13d's ten lessons and this one were counted again with 360 made-up students over 120 assignments, 95,760 looks: no verdict changes. Use the newest version.

The test is `docs/handoffs/lanes/audit-t15b/by-value.mjs`; its first lines say how to run it and how to read it.

# The hints on main's tree: 05 is the file I audited (30 December 2026, 23:05 UTC)

**CONFIRMED.** Folder `slice-patches/hints-join/` at `ba1167241` on `claude/lane-t15-hints-algebra-2`.

- **`05` (sha256 `663e016385bc`) against my audited `b22caa837942`:** 48 files in both, the same 1,562 added and removed lines, file by file and in order. Only two unchanged lines beside a change differ, in `pathRecapWithheld.test.mjs`; the Algebra I hints, which go on first, wrote them. My TAKE on the content stands. A changed line planted in a copy was found by the same program.
- **The other three of that lane,** `03`, `04` and `06`, against my audited 1, 2 and 4: the same lines too (360, 1,218 and 51).
- **From a clean main `4c57c407a3e5`, all 17 in name order:** every file applies. After 05 `f11069a7d111`, after 15 `fc9c1dd2e5a8`, after 17 `afcb9d8a6ec6`, all as the lane says. The sums in its `SHA256SUMS` are right.
- **The fitted test file** passes on the tree after 05 and on the last tree: 8 of 8 on each.

**Not run by me:** the whole suite on the last tree. The lane runs it and reports it. This is not a verdict on the content of 16 and 17.

# Lesson hint wording: TAKE, after the joined hints have landed (31 December 2026)

`slice-patches/lesson-hint-wording/` at `a47f774f9` on `claude/lane-t15-hints-algebra-2`.

| File | sha256 | Tree after |
| --- | --- | --- |
| `1-LESSON-HINT-WORDING.patch` | `392868fbbb02` | `d5023d8b3902` |
| `2-PATH-HINT-WORDING.patch` | `558151c18282` | `1d3efd566bae` |
| `3-BUILT-FILES-AFTER-HINT-WORDING.patch` | `91b9b8c0cc34` | `a0f8c947de44` |

- **Rebuilt by me** on main `06614a7ee2e2` with the 17 files of `hints-join`: base tree `ee900e707cdf`. All sums and trees are the lane's.
- **The lines:** every wording is the one I agreed to, letter for letter; each Honors copy is the same; nothing but hints changed in the lesson files; the Path family is version 8, the same in all four copies.
- **Tests I ran:** 57 near files, 532 of 532. The new test: 3 of 3, and red on two breaks of my own. The whole suite is the lane's word: 27,285 tests, 0 failed.
- **The ledger is 0 on the joined hints. It is NOT 0 from `main` in one step** (3 without a box, 5 gone). So the joined hints land first and this after them, or its records are written again for one landing. The joined hints alone are at 0 on this main.

**For one landing, file 4: TAKE.** `4-ONE-LANDING-LEDGER.patch` `7cbd18912f70` at `1690458b9`; files 1 to 3 and the 17 joined ones are unchanged. It changes ledger records only: the 3 without a box are boxed, the 5 gone ones are out. All 21 files on a clean `06614a7ee2e2` give `419e9641905c`, ledger 0, ledger tests 14 of 14. In two landings file 4 is left out. If `main` moves first, the ledger is read again before landing.
