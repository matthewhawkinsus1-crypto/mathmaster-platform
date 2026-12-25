# Answer-checker survey: slice patches

**25 December: the newest state is at the top of `docs/handoffs/lanes/answer-checker-survey.md`.** The owner has said yes to labels (O43), Live Challenge (O53) and similar-problem (O37); the secure Test pair is ready on main `bbd2fce5a9fd`. Where the table below says these wait for his yes, it is overtaken. So has regression (O10): its new cut is `PATH-BANK-REGRESSION-TOLERANCE.on-bbd2fce5a.patch`, not yet read by the audit.

## The queue now, on main `df50a21a8c9c`, 24 December

This table replaces those under it, which are for older mains. Every tree is main with only the files named in that row.

| Landing set | sha256 | Tree | Waits for |
| --- | --- | --- | --- |
| `PATH-BANK-DOMAIN-RANGE-LABELS-NAME-THE-LETTER.on-8397800f1.patch`: two labels of one question name their letter. **Cut again, records and note only:** they say it waits for the owner. Replaces `d62fd23b…` | `cbe85810d6482a53dac92e859d6ecc813084c2630a0455f13950c8cba44e9d30` | `a8e8a6dccb07` on main `8397800f19fe` | the owner's yes. Audit two: **TAKE**, this file confirmed. Every gate clean, alone, on `d62fd23b…`, 24 December |
| the labels patch, then `LIVE-CHALLENGE-LEVEL-NOT-ASKED.on-8397800f1.patch`, **cut again** on #988: the same changed lines as `a5fe6f5c…`, placed among main's new record rows. It needs the labels: without them `secureInequalityKeypadLetters.test.mjs` is red | `9a361e8b0cd458e4e39d364dfa3fb2602f3d6ea74093521f5f1867a0e00a4d25` | `9e4afbfc10b3` on main `8397800f19fe` | the owner's yes, and the labels first. **Every gate clean, 24 December,** the 38 emulator suites too, on `76329432…`: only record reasons and notes differ. Audit two: **TAKE**, this file confirmed. No round or dry run may be open at the deploy (its note has the check) |
| `SECURE-TEST-FACTORED-FORM-ACCEPTED.patch`, then `SECURE-TEST-FACTOR-BOX-KEY.after-959.patch`, in one pull request | `ddd53469213270466bf09906bbabb8481cb795f3d6fb38364f12f5f6654f0a63`; `619a18daa34b6c5bdb8dc1a159d4c050ac4fd81ba1dfef1060f20a301752355f` | `9cba4b091c54` | **every gate clean, alone, 24 December.** Audit two: TAKE. The owner's yes to the fixes: Q152 and Q204. The merge is the integrator's, by his word |
| `SIMILAR-PROBLEM-AVOIDS-ANSWER-FRACTION.on-8397800f1.patch`. **Cut again, records and note only:** they say it waits for the owner. Replaces `11dff8c7…` | `5b9519c8546ea30894a4714b531e3d33bc77bdef2371b8c329c884f7c7c050a5` | `e039bfdb57e6` on main `8397800f19fe` | the owner's yes. Audit two: **TAKE**, this file confirmed. Every gate clean, alone, on `11dff8c7…` |
| `SIMILAR-PROBLEM`, then `PATH-BANK-REGRESSION-TOLERANCE.on-df50a21a8.patch` (M47), **cut again**. It marks more strictly: detail with the owner | `050909196caec9ed4d009f9717abe2a74fb284b744098901fa075a19917fad2a` | `8ffd5f404fad` | **Do not take this cut.** It is cut again once the labels land: records, box (a) and not (d), one sentence of its note. Then audit two, its runs, the owner's yes |
| `NUMBER-BOX-KEEPS-TYPED-WORDS.patch` | `6c08c163a3b5c33b63c24c4523f30a2662f242cf943669ae5c8dfbd47442146a` | in the firm base `62ee00308b54` | **the owner has said yes** (polish group 8, row 335, 23 December). It is in polish set A, file for file. Its CI file, `f3568bda…`, is not: the integrator's word. Every gate clean, 24 December; audit two and audit three: **TAKE** |

- **Main moved to `96734c77e0d3` (#928), `45f9341d7e24` (#954), `8397800f19fe` (#988), then `0949942742b6` (#990 to #993): every set in this table still applies, ledger exit 0.** The trees there are in the lane's status file.
- **Older rows below that say typed words waits for the owner are wrong.** He accepted it on 23 December, with polish group 8.
- **Do not use, Live Challenge:** every older file, and the cuts `a5fe6f5c…` and `76329432…`. Two of their record reasons say the owner said yes by number. He has not. `fe2eabe9…` is not to be used either: seven more of its reasons credit the integrator. Only `9a361e8b…` is right.
- **Do not use, labels and similar-problem:** the cuts `d62fd23b…` and `11dff8c7…`, and older. Their records do not say that they wait for the owner.
- Each set: ledger exit 0, `switchLedger.test.mjs` 14 of 14, its own tests green. All but regression also go on one tree together, ledger exit 0.
- **Labels and regression both write the bank's release identity.** Whichever lands second is cut again, records and identity only.
- **WITHDRAWN: `PATH-BANK-KEYS-SENTENCE-LABELS.on-df50a21a8.patch` and `PATH-BANK-REGRESSION-KEYS-LEDGER-JOIN.on-df50a21a8.patch`,** and every older keys cut. The two ASVAB keys (M90, M91) belong to the whole-bank checker lane, whose ASVAB-1 and ASVAB-5 make the same change to the key and are audited. #959 mended the Grade 7 one (M12).

## Older: the queue of 23 December, main `c31cb695c`

**The lanes lead's order, 23 December: regression first, then keys, sentence and labels.** Nothing here is offered yet: the whole suite and CI's browser jobs on this tree are still owed. The table further down holds the older cuts.

Each row goes on the one before it. The trees were made by applying these files in this order.

| | Patch | Tree after | sha256 | Waits for |
| --- | --- | --- | --- | --- |
| 1 | `SIMILAR-PROBLEM-AVOIDS-ANSWER-FRACTION.patch` | `b70155c8cbf2` | `11dff8c75780bd90503bed1f8415ece108da3dd95375a5dbde25126acf7b1a6b` | |
| 2 | `PATH-BANK-REGRESSION-TOLERANCE.on-similar-problem.patch` (M47). It marks more strictly: detail with the owner | `2a6b321e23dd` | `4992ef0dcf002f7128c82ea68fd54689b448d75d8754b18d39e7691330c8e4c5` | audit two: **TAKE**, once the owner says yes and CI's browser jobs are in |
| 3 | `PATH-BANK-KEYS-SENTENCE-LABELS.on-regression.patch`: three families whose key was wrong (M12, M90, M91), the release-note sentence, two labels | `bdef5626462f` | `38b2b5816c76ebcc71a77fd8b183a93ee08430e9f916e535096a869d6332a09d` | |
| 4 | `PATH-BANK-REGRESSION-KEYS-LEDGER-JOIN.one-pull-request.patch`: ledger records only. **Only if 1 to 3 go as one pull request;** skip it if each lands alone | `dcd7a7b5cba4` | `fc6c0313e427228cecffc7cb03d15ab28262211c8edc80e1c52572f74e170d93` | |
| ~~5~~ | ~~`WORKED-EXAMPLE-NUMBERS-ARE-NOT-ANSWERS.on-similar-problem.patch`~~ **WITHDRAWN, 24 December. Do not take.** Audit two refused it and is right: detail with the lanes lead. The rows after it do not need it | | `088595b2b55e8341c8dddfa65d09e1604520bafebb8fa87fb1151beba92ef779` | |
| 6 | `LIVE-CHALLENGE-LEVEL-NOT-ASKED.on-dc8f618d2.patch` **DO NOT USE**: every changed line of code and test is the audited `3a23bf34…`; the record file of `testCycleFunctions.js` was joined, main's 16 rows kept, one added. ~~Needs none of the rows above~~ Wrong: it needs the labels | `bcc9d63cf239` | `ac6b1540d6ff7a110b56ab91d78d391f8883c286e69988657e0189f0d226bd45` | the owner's yes |
| 7 | `SECURE-TEST-FACTORED-FORM-ACCEPTED.patch`, unchanged; then `SECURE-TEST-FACTOR-BOX-KEY.patch`, **one test changed** (below) | `c0b3bc168cb4`, then see main `716113f5d` | the first in the table below; the second `98497a891cb66ffa4551a09974d0ce58d9cb3fa555d11ba9b58c27e6b6395428` | audit two: **TAKE** on this file |
| 8 | `NUMBER-BOX-KEEPS-TYPED-WORDS.patch`: unchanged | `0afc3eac3ec9` | in the table below | the owner's yes |

### Once #959 is on main

| Patch | On main `60a4f37aa616` with #959 (`3c68e39ae129`), tree `67f73b11bd49` |
| --- | --- |
| `SECURE-TEST-FACTOR-BOX-KEY.patch` `98497a89…` | **before #959 only.** On #959 its test is red |
| `SECURE-TEST-FACTOR-BOX-KEY.after-959.patch` `619a18daa34b6c5bdb8dc1a159d4c050ac4fd81ba1dfef1060f20a301752355f` | **use this one after #959.** On top of `SECURE-TEST-FACTORED-FORM-ACCEPTED.patch`: tree `7f2f14ba27da`, ledger exit 0. **Audit two: confirmed.** Keep it in one pull request with the factored-form patch; the record for landing it separately fits as it is. Count again if #959 moves |
| `PATH-BANK-REGRESSION-TOLERANCE`, `PATH-BANK-KEYS-SENTENCE-LABELS`, `PATH-BANK-REGRESSION-KEYS-LEDGER-JOIN` | **do not apply.** All three must be cut again on main with #959, then go to audit again |
| the other patches in the table above that are not withdrawn | apply with the same sha256; their own tests pass |

### What a teacher sees, classic view and new view

**Both views checked on main `53bbd182c`, 24 December, at 1366 and 390 px: the questions are the same in both.** The real app on the teacher harness, inside the shared rig's seal. No page error. No patch here changes a teacher screen's layout or words, or a file of the new view.

| Patch | Where a teacher meets it | Classic view | New view |
| --- | --- | --- | --- |
| 1 and 5 | nowhere: a student's worked example | nothing to check | nothing to check |
| 2 and 3 | a question's answer, sentence or label, where a teacher previews that question | one version of five changed families opened in the Test preview | the same: every word, box and size |
| 4 | nowhere: ledger records | nothing to check | nothing to check |
| 6 | the version of a question drawn in the Live Challenge dry run | the dry run opened with one of those questions. Which version is drawn is the server's work, checked by `liveChallengeVersionDraw` | the same question and words; the box is wider, as the page is |
| 7 | the choices and key of secure test questions, in the Test preview | both changed questions opened | the same |
| 8 | a number box in a teacher's preview: it keeps the words typed in it | typed in the Test preview: `40 visitors` stays `40visitors`, `3 or 5` stays `3or5`, `-2/3` is still a fraction | the same |

Not opened: the number box in the My Math Path preview and in the question review panel. They use the same box.

- **On main `716113f5d` (#949) every file applies.** Trees in the same order: `06918195983b`, `96ee98bf5486`, `9a22708fa3eb`, `1061213e2fe9`, `0f39b32090bd`, `815f391ddda8`, `361e1e9a2fbf` and `0dd868800286`, `fcc22b00db22`. The ledger on the whole stack exits 0.
- **Why row 7's second patch changed.** Its own test, `tests/platform/choiceBoxKeysAreOptions.test.mjs`, said the banks hold exactly 3,258 choice boxes. #941 rewrote three questions and there are more now, so the patch would have turned CI red on any main since. No box was wrong.
  - Old: `assert.equal(boxes, 3258)`, one number for every bank together.
  - New: an exact number for each of the eleven bank files, counted on main `716113f5d`, 3,260 in all. Whoever changes a bank's choice boxes on purpose changes that bank's one line.
  - **For the integrator: a landing that adds or removes a choice box must change that bank's line in the same landing,** or CI goes red. Every count was taken on main `716113f5d` with rows 1 to 7 applied:

    | Bank file | Choice boxes |
    | --- | --- |
    | `algebra1_district_dol2.json` | 576 |
    | `algebra2_honors_polynomials_radicals_test.json` | 96 |
    | `act_…` | 136 |
    | `algebra1_…` | 109 |
    | `algebra2_…` | 209 |
    | `asvab_…` | 1,176 |
    | `digitalSAT_…` | 497 |
    | `grade6_…` | 85 |
    | `grade7_…` | 80 |
    | `grade8_…` | 96 |
    | `tsia2_…` | 200 |

  - Broken on purpose: one box deleted from each bank in turn, all eleven red, naming the bank; the bank without the fix (96 boxes) red.
  - A cut in between, `d7feac5a…`, only asked for at least 3,000 boxes. It was looser than the old test and is withdrawn.
  - Nothing else in the patch changed. It replaces `8a5b8b37…`.
- **Row 7, two ways to land.** As one pull request: the two patches as they are, ledger exit 0. One after the other: the second exits 1 by itself, so add `SECURE-TEST-FACTOR-BOX-KEY-LEDGER.landing-second.patch` (ledger records only, exit 0 with it), sha256 `c7cd56a2625757cedeabb255d7307942ce06b526907c4764945221d2b643cc41`.
- **Ledger on the whole stack against main:** exit 0. Rows 2 and 3 also exit 0 on the row before them.
- **Row 3 displaces two of main's ledger rows,** both from #941: `ebd0af8d00112422` (Algebra I, 3G pricing estimate) and `5e537cca93427d94` (grade 7, subset statement). Each says that a `familyVersion` went up by one, and row 3 makes the same change to another family, so the ledger gives both the same key and keeps the branch's. Nothing is lost if #941's rows move to `on-main/` first, which is the integrator's step.
- **The grade 6 inverse question left the keys patch.** #931 repaired it, and `pathPropertyQuestions.test.mjs` covers it.

### Row 2 edits one expectation

`tests/platform/similarProblemAvoidsAnswerFraction.test.mjs`, last line of the first test: `withheld: 40` becomes `withheld: 20`. The number counts worked examples that could not be shown. SIMILAR-PROBLEM's own copy of the test on the new cut: 1 of 2 fails, at that line only.

**Over all 1,800 draws of that test, on main `dc8f618d2`:** with the patch, **none of the 1,780 examples shown** has a number in its answer that the question accepts.

**The 20 now shown.** There are 10 different ones, because three of the noisy draws give the same data. None of their numbers, with either sign, is marked right as the slope, the intercept or the prediction. The last three columns say how far outside each range the nearest number is.

| Question's answer (slope, intercept, prediction) | Example's answer | Draw and seed | Nearest the slope range | the intercept range | the prediction range |
| --- | --- | --- | --- | --- | --- |
| 3.9, 5.4, 32.7 | y = 3.8667x + 7.6667 (m ≈ 3.8667, b ≈ 7.6667); y ≈ 25.0667 at x = 4.5 | noisy 2, seed 1, noisy 21, seed 1, noisy 22, seed 1 | 0.0033 outside | 0.85 outside | 7.48 outside |
| 3.9, 5.4, 32.7 | y = 3.8667x - 3.3333 (m ≈ 3.8667, b ≈ -3.3333); y ≈ 62.4 at x = 17 | noisy 2, seed 2, noisy 21, seed 2, noisy 22, seed 2 | 0.0033 outside | 1.48 outside | 15.55 outside |
| 3.9, 5.4, 32.7 | y = 3.8667x + 20.6667 (m ≈ 3.8667, b ≈ 20.6667); y ≈ 74.8 at x = 14 | noisy 2, seed 3, noisy 21, seed 3, noisy 22, seed 3 | 0.0033 outside | 1.48 outside | 11.88 outside |
| 3.9, 5.4, 32.7 | y = -3.04x + 7.4 (m ≈ -3.04, b ≈ 7.4); y ≈ -99 at x = 35 | noisy 2, seed 4, noisy 21, seed 4, noisy 22, seed 4 | 0.8300 outside | 1.95 outside | 2.15 outside |
| 3.9, 5.4, 32.7 | y = -3.04x - 3.6 (m ≈ -3.04, b ≈ -3.6); y ≈ -94.8 at x = 30 | noisy 2, seed 5, noisy 21, seed 5, noisy 22, seed 5 | 0.2700 outside | 1.75 outside | 2.55 outside |
| 4.8, 11.8, 40.6 | y = 2.6x + 8 (m ≈ 2.6, b ≈ 8); y ≈ 14.5 at x = 2.5 | error-two-points 40, seed 1 | 0.7700 outside | 2.65 outside | 25.95 outside |
| 4.8, 11.8, 40.6 | y = -2.2x + 20.6 (m ≈ -2.2, b ≈ 20.6); y ≈ 14 at x = 3 | error-two-points 40, seed 2 | 1.1700 outside | 2.15 outside | 19.85 outside |
| 4.8, 11.8, 40.6 | y = -2.2x + 10.6 (m ≈ -2.2, b ≈ 10.6); y ≈ -15.8 at x = 12 | error-two-points 40, seed 3 | 1.1700 outside | 0.15 outside | 24.65 outside |
| 4.8, 11.8, 40.6 | y = -3.4x + 21 (m ≈ -3.4, b ≈ 21); y ≈ 0.6 at x = 6 | error-two-points 40, seed 4 | 0.7700 outside | 5.75 outside | 19.45 outside |
| 4.8, 11.8, 40.6 | y = -3.04x + 10.4 (m ≈ -3.04, b ≈ 10.4); y ≈ -12.4 at x = 7.5 | error-two-points 40, seed 5 | 1.7300 outside | 0.55 outside | 20.45 outside |

The closest is 3.8667 beside a slope of 3.9: the range is 0.03, and it is 0.0333 away.

## The older cuts

These patches carry the owner's decisions Q30a to Q30e on `docs/plans/2026-12-19-answer-checker-survey.md`.

Each patch is cut alone on `main`, except FORM-RULES, PATH-SHAPE-GUARD and the two together. Those are cut on CHECKER-FIXES, now pull request #852 (head `b7edad65c`, the same tree as `4eb095344`), because they touch the same files. Applied to its base with `git apply --binary`, it gives exactly the tree in its row; that was checked with a separate index.

| Patch | Base | Commit (work branch head) | Tree | sha256 of the patch |
| --- | --- | --- | --- | --- |
| `NUMBER-BOX-ACCEPTS-OWN-UNIT.patch` (Q154): a number box takes the number followed by its own unit, no other. **AUDIT: TAKE, code CONFIRMED on `1485c3d1…`; only the note and one test line changed since; that cut is confirmed too. READY: every gate finished, 22,090 tests, 0 fail, 2 skipped, on that code.** First load 32 bytes smaller. The integrator has allowed all five product files, in this form only; the options-shuffle patch stacks on it. Replaces `1485c3d1…` | main `53cb8403c` | `44e3932fa` | `846f9ffbb`; `2790a7351` on `32a5b9bb4` | `e0b90910b63ae11937b1b61e1e2df08b1a07cec2fb9f1788e0405ed7e7bc4868` |
| `NUMBER-BOX-KEEPS-TYPED-WORDS.patch` (polish walk row 335): "40 visitors" stays "40visitors", not "40visit ∨ s". **Waits for the owner's yes: narrows his 18 December ruling on shortcuts; 20 answers become right, and none of the number answers marked becomes wrong. AUDIT: TAKE WITH ONE CHANGE, made; the audit has still to read it. Every gate finished: 22,156 tests, 0 fail, 2 skipped; first load 0 bytes.** Replaces `01cc006f…`, which lost right answers written with "times" | main `06dfdc163` | `3e7594c62` | `701ecbc00` | `6c08c163a3b5c33b63c24c4523f30a2662f242cf943669ae5c8dfbd47442146a` |
| `NUMBER-BOX-KEEPS-TYPED-WORDS-CI.patch`: runs the new browser test in the job `student-runtime-browser-gates`. **For the integrator, whose files these are.** Only after the patch above | main `06dfdc163` + the patch above (tree `701ecbc00`); the file is unchanged | `0e8970a0b` | `bc57ede20` | `f3568bda05f1c1ea4698036aee6468900681baed9514fa89fbe73830188a28ea` |
| `PATH-BANK-DOMAIN-RANGE-LABELS-NAME-THE-LETTER.patch`: two labels name t and V, so the keypad offers them. **AUDIT: TAKE. READY: every gate finished, 22,087 tests, 0 fail, 2 skipped.** The lead ran keys, sentence and labels together: 22,105 passed, 0 fail, 2 skipped. Keys, sentence and this one are offered as one stack | main `53cb8403c` + the keys patch (tree `6db1d38cf`) | `f38577497` | `a46f5fd35` | `43b5fd74895430970ba9f9a2a123b22be5e00cbf503e0ce0bc67fb155ab1feef` |
| `LIVE-CHALLENGE-LEVEL-NOT-ASKED.patch` **DO NOT USE**: a round's seed chooses the version, not always the easiest; a Second Chance round keeps its original's version. **AUDIT: TAKE, CONFIRMED, this file included. READY: every gate finished, 22,095 tests, 0 fail, 2 skipped.** Needs the owner's yes. **On main `3c11bfcef` and later use the row below:** slice 1b has merged there, and both add the same ledger record file | the labels patch (tree `a46f5fd35`) | `5fd9a8349` | `af6093677`; `038947b67` with the sentence patch | `d96e5056eca5d7acbc6a9a46427b8145bf1955a911043c8a93f931e20864c91d` |
| `LIVE-CHALLENGE-LEVEL-NOT-ASKED.on-3c11bfcef.patch` **DO NOT USE**: the same patch for the new main. Only the record file differs: it keeps slice 1b's three rows beside this patch's one. **AUDIT: CONFIRMED. READY: every gate finished on this cut, 22,120 tests, 0 fail, 2 skipped; first load 0 bytes.** Needs the owner's yes | main `3c11bfcef` + keys + sentence + labels (tree `71d4c2ef7`) | cut from the head above | `2e674dd68` | `3a23bf34a37a6aa40b312f8c46ee70d2a933f0a04536137420cecb07ffd4d9f6` |
| `SIMILAR-PROBLEM-AVOIDS-ANSWER-FRACTION.patch`: the guard that picks a worked example also avoids an answer's simplest fraction; goes before the regression patch. **AUDIT: TAKE, no change. READY:** 22,083 tests, 0 fail, 2 skipped; first load 0 bytes | main `d542afea7` | `2eb03b5d8` | `8c313e82f`; `b000c8d8a` on `53cb8403c` | `11dff8c75780bd90503bed1f8415ece108da3dd95375a5dbde25126acf7b1a6b` |
| `SECURE-TEST-FACTORED-FORM-ACCEPTED.patch`: the unit test takes 9(1 + √3)/2 beside (9 + 9√3)/2, only over a denominator. **The only cut** (owner, Q152 and Q161); every gate finished | main `0bf98dfbd` | `46a426893` | `b6855dd67`; `1fae16845` on `c874fbe1d` | `ddd53469213270466bf09906bbabb8481cb795f3d6fb38364f12f5f6654f0a63` |
| `SECURE-TEST-FACTOR-BOX-KEY.patch` (owner's yes, Q204): "Is x + 3 a factor?" is keyed by the option's id, so the right option is marked right. **The figures here are for the older cut, `8a5b8b37…`; its test has changed since, see the top.** **AUDIT of that cut: TAKE, no change. READY: every gate finished, 22,089 tests, 0 fail, 2 skipped** | main `53cb8403c` + the factored-form patch (tree `bc1148b64`) | `52ee2217b` | `6fbeca22d` | `8a5b8b377173b5b727aa6983562c456045463990de4ae08ada1da96ac984db06` |
| ~~`SECURE-TEST-FACTORED-FORM-ACCEPTED.with-no-denominator.patch`~~ | **WITHDRAWN.** The owner answered no (Q161): 2(1 + √3) stays refused. Do not take | | | |
| `PATH-BANK-KEYS-WRONG-EVERY-VERSION.patch`: four Path families whose key was wrong in every version (M1, M12, M90, M91), with `familyVersion` raised. **FROZEN: the audit's TAKE, confirmed on this cut, 22 December.** Every gate finished | main `d542afea7` | `de32fc9e8` | `267bfd64a`; `6db1d38cf` on `53cb8403c` | `a2b9b75db663df9f29097f40e367ffc3556af1680f4259577412dbc89fdf70af` |
| `PATH-BANK-KEYS-RELEASE-NOTE-SENTENCE.patch`: one sentence in the keys patch's release note, as the audit asked; documents only. Goes straight after the keys patch | main `53cb8403c` + keys (tree `6db1d38cf`) | `a0e772852` | `a9e557d23` | `8a576c715a365f301b9ce590347051cfb5b3a0f13924f743dae78b2c7e310a27` |
| `PATH-BANK-REGRESSION-TOLERANCE.patch`: the old cut, alone on main | **SUPERSEDED** by the cut below. Do not take | | | |
| `PATH-BANK-REGRESSION-TOLERANCE.stacked-on-keys.patch`: It marks more strictly: detail with the owner (M47). Cut again: it moves SIMILAR-PROBLEM's count of withheld examples from 40 to 20, with the reason. **AUDIT: TAKE, no change. READY:** 22,094 tests, 0 fail, 2 skipped; first load 0 bytes. If keys, sentence and labels merge first and this follows alone, two ledger rows need new keys. Replaces `2b15011e…` | main `53cb8403c` + keys + labels + SIMILAR-PROBLEM (tree `410b6a298`) | `ade82201c` | `16abf8534` | `971f4d84a1f22a5b415b670f6b673495cb660064a8011db3c7aadebbe7740e41` |
| `CHECKER-FIXES.patch` (Q30a, Q30b, Q30e), **third cut**, on `main` after #848; open as pull request #852 (head `b7edad65c`, this tree) | `48dc73cc1` (main) | `4eb095344` | `5a958a5ae` | `06f41fd368110d7fcdc00c93ed969a0d121dedf5e4342b673bc5a98552a2cf3e` |
| `QUESTION-FIXES.patch` (Q30c and part of Q30d), unchanged; merged as #849 (`main` `e281c2f33`) | `0d9823305`; also applies cleanly on `48dc73cc1` | `8c9bb09a7` | `83d197b23` on `0d9823305`; `15dedf5d5` on `48dc73cc1` | `dd38ca73a29060ba29f498489286d696d1368fc9b06f36be1dcc1d4ae8637a6f` |
| `FORM-RULES.patch` (Q51, Q52) alone, as of the 08:08 rulings; **without the audit's items (b) to (f), which are only in the pair below** | #852's head `b7edad65c` (CHECKER-FIXES, tree `5a958a5ae`); built on `4eb095344`, the same tree | `90636c288` | `096afcb43` | `b8e2c10ddb605823e794effe864f98371bc34e746f57bacfa0d445381ac73617` |
| `PATH-SHAPE-GUARD.patch` (Q53), with the audit's change: the expression box only | #852's head `b7edad65c`; built on `4eb095344`, the same tree | `f146307ca` | `1f2cd38f8` | `c5a97b9dbfd8cd85f24ed1e2dde668b50f69e3803f8f475210f650a85693bd5c` |
| `FORM-AND-PATH-SHAPE-GUARD.patch` (Q51 to Q53 together): **the one to take**; the lanes lead's audit TAKE, 17:19 UTC | #852's head `b7edad65c` | `5deed0ef9` | `f03d3b0f1` | `221443a2a8315fea8f9132d2797cb59e391af038ffbc43c3117589224a6d83f8` |
| `FORM-AND-PATH-SHAPE-GUARD.on-main.patch`: **the pair recut on main after #852 merged** (21 Dec); the row to take now | main `f3156b0b3` | `f87bf1c19` | `9242f6f9c` | `ba06ec7b3a1aa94eb5114e2841f9c49c8d4383ece31cb7a7f3dd3c6a6910da25` |
| `SERVER-KEY-FORM-CHECK.on-5ec10f9da.patch`: **the row to take now**; the server-key check after #879 and the ledger filing | main `68a1347a1` + LEDGER-FILING-68A1347 (`5ec10f9da`, tree `34a8fc623`) | `dbb81291a` | `fcfc978bb` | `b8c45a2420d7a4450d8a2a0bfa6ebc87cd20e4cb5231e3843fd91d399436279d` |
| `SERVER-KEY-FORM-CHECK.on-09b0271d9.patch`: the server-key check recut on main `09b0271d9` (after #862) + the shape guard; stacked ledger exit 0 | the shape guard on `09b0271d9` (`515a5efd8`, tree `037ee028d`) | `3b27cf41a` | `2f8662e80` | `90c3140b930b1db8ee09632fa0adf88a01fcfe2f9c1bedf9d86990489c838510` |
| `FORM-AND-PATH-SHAPE-GUARD.after-filing.patch`: the pair if LEDGER-FILING-32DB785 lands first | main `32db78572` + the filing (tree `9dd043fc8`; local commit `0d6aa8c74`) | `11ddf520b` | `e2697d165` | `edd3bbbc41fb52fdfd55c4e6c91449a24b78f3cf0c35a5a4056e865f87d064af` |
| `SERVER-KEY-FORM-CHECK.after-filing.patch`: the server-key check if the filing lands first (byte-identical to the stacked patch) | `11ddf520b` (tree `e2697d165`) | `f670472a1` | `1385da4e1` | `73246a1d46176380a4d2e6739d4cc7bae8c52f79fe569fb63410358ec4095caa` |
| `SERVER-KEY-FORM-CHECK.stacked.patch`: **the server-key check, ledger records re-keyed for the stacked view; the row to take** (stacked ledger exit 0) | the shape guard's head `f87bf1c19` (tree `9242f6f9c`) | `b6e7dd877` | `0970d5e0b` | `73246a1d46176380a4d2e6739d4cc7bae8c52f79fe569fb63410358ec4095caa` |
| `SERVER-KEY-FORM-CHECK.patch` (the integrator's ruling, 18:03 UTC): the four callables refuse a new or changed key outside its form; audit TAKE 20:09 UTC. **Recut 21 Dec: the same file applies unchanged on the recut pair `f87bf1c19` (on main), head `7be81acd8`, tree `e605796c3`** | the pair's head `5deed0ef9` (tree `f03d3b0f1`) | `a298cded7` | `954eb6075` | `c17d6d860a0dc9fb6a85d99651ebcf272363d861db3720125735472abb4cbf99` |

## SECURE-TEST-FACTORED-FORM-ACCEPTED, two cuts (the lanes lead's ruling, 2026-12-22 13:04 UTC)

Take one or the other, never both. They replace the single file published at `da1dbd167`, which listed all 92 versions under the default name.

Both are data only: `scripts/content/algebra2HonorsPolyRadicalsTest/radicalFamilies.mjs` writes the lists, `kit.mjs` lets a family state its version, and the builder rewrote the seed. The teacher import file and the shared rule do not change.

**The owner's ruling, word for word** (19 November 2026; `functions/shared/simplestRadicalFormEquivalence.mjs`, lines 49 to 52): "a unit fraction in front of a bracket is the bracket over its denominator: ½(√3 − 1) is (√3 − 1)/2 (Radicals L2 CW 11), and so are −½(1 − √3) and −(1 − √3)/2. A whole number in front of a bracket is a product still to multiply out: −4(2 + √3) is the question retyped".

**The lone minus.** The ruling's own sentences do not name −1 with no denominator. The code written from it does: lines 725 to 726 say "without a fraction (−(2 + √3)) the bracket is still to be multiplied out", and `tests/platform/simplestRadicalFormEquivalence.test.mjs`, line 227, pins −(1 − √3) as refused. So −(3 + 2√2) falls under the ruling, while −(3 + √5)/2 does not and is already marked right.

| | Default | With no denominator |
| --- | --- | --- |
| Families that change (to `familyVersion` 2) | `rationalize_binomial` | `rationalize_binomial`, `rationalize_ratio` |
| Versions that list spellings | 57 | 92 |
| Versions where a right answer was marked wrong, now fixed | **52** | **79** (52, and 27 with no denominator) |
| Factored spellings tried that become right | **1,664** | **1,848** |
| Spellings that were right already, still right | 416 | 416 |
| Spellings with no denominator, still refused (pinned by the test) | 184, in 27 versions | none |
| Wrong or unfinished answers, all still wrong | 1,888 | 1,888 |

- **Correction.** I first reported 92 versions as marked wrong. In 13 of them only a minus comes out over a denominator, such as -(3 + √5)/2, and main already marks that right: 5 in `rationalize_binomial` and all 8 of `rationalize_ratio`'s versions with a denominator. So the default leaves `rationalize_ratio` alone; listing it would raise its version for nothing.
- **Accepted:** the whole common factor in front, with either sign, because 9/(1 + √3) leads straight to -9(1 - √3)/2. The bracket may be in either order, and the denominator under everything, under the number, or after the bracket.
- **Still marked wrong in both:** a product sign typed before the bracket, 9/2 · (1 + √3).

**Test.** `tests/platform/secureTestFactoredQuotient.test.mjs` goes through `buildIssuePlan`, `storableItem` and `gradeIssuedItem`, and works each answer out from the numbers in the prompt. The two cuts carry the same test with two settings changed. Default: 3 of 5 red on main's seed, and the other two hold on both by design; 7 of 7 mutations caught, one of them listing the versions with no denominator.

**Versions, pins and release**

- No test pins the seed's hash. The pinned count of 2,909 versions, in `algebra2HonorsPolynomialsRadicalsTest.test.mjs`, does not change.
- **To issue the new versions:** deploy the functions. There is no Path release to publish and no assignment to import again. The server uses a copy in the live `pathQuestionBank` first if there is one, so check with `node scripts/report-live-path-bank-drift.mjs` that these ids are not there. I have not read production.
- **Items already issued keep their old grading.** The test shows it. Marks already given do not change. In a Test that is part way through, questions not yet issued use the new lists.
- No student is sent the list; the test checks it.

**Gates.** `node scripts/switch-ledger.mjs --base 0bf98dfbd`: **exit 0** on each (default 58 hunks, the other 95, all box (d)). No function is added, removed or renamed. Lint, build, first load, the four emulator suites and the full platform suite were still running on these two heads when this was published; the status file will carry the results.

## The December 22 patches together

Keys, then stacked regression, then the default secure-test cut apply unchanged: tree `4a7a4b749` on main `30508f5c2`, `6cdcd3e69` on `dd63511ff`. Trees on `30508f5c2`: keys `c990f9764`; regression alone `9b8be1f04`; keys then stacked regression `0d9831339`.

## Tool questions that show and grade a built-in sample (the integrator's finding, 22 December)

A tool question whose numbers sit under a field the platform does not read shows, and grades, the tool's sample problem. I issued every tool question in the Path banks and the secure tests through the server, with and without its data: **164 versions in 123 families, none falls back on a sample.** In six, the tool's data is the same in every draw; I read all six, and the prompt states exactly that data. What each patch touches:

| Patch | Tool questions touched |
| --- | --- |
| Keys | 0 |
| Regression tolerance | 4 families, 5 versions, all `dataModelingLab` in `linearFitPrediction` mode: `mm_A_4C_v2_linear-regression-noisy` (5 and 7 points), `-interpolation`, `-context-extrapolation`, `-error-two-points`. Each carries its data in `points` and `predictionX`, which the tool reads: in 20 of 20 draws of each version the tool was sent the question's own points and the stored grading had the three tolerances |
| Secure test, factored form | 0 |
| Similar problem | 0, no question changes |
| Live Challenge | 0 changed. More versions can now be drawn; those in the scan all carry their data |

Lesson files were not scanned for it.

## LIVE-CHALLENGE-LEVEL-NOT-ASKED.patch

The patch's own page has the owner's part, the two questions left out of rounds, and the operator's check before the deploy: `docs/plans/switch-ledger/notes/live-challenge-level-not-asked.md`.

**Two existing tests failed with the first cut. Both are settled in this one.**

- `secureInequalityKeypadLetters.test.mjs` found a real gap that is already on main: two boxes need t and V, and the keypad it checks offered x and y. PATH-BANK-DOMAIN-RANGE-LABELS-NAME-THE-LETTER repairs the labels and goes first. The test is not touched, and passes.
- `pathBankSeed.test.mjs`, "the correct option is not always in the same place", read a question's shared options where each box has its own. Five lines of the test change, as the lead allowed. The patch's note has the old and new lines, why the old ones were wrong, and two red mutations.

**One mutation the lead asked for cannot go red: "the key always first in a per-box question".** That is how it is on main. The server shuffles a question's shared options but never a box's own. In all 984 such boxes in the banks and secure tests the right option sits in the same place in every draw; in 577 it is first. Reported as its own finding; nothing here changes it.

- **Files:** `functions/shared/pathQuestionGeneration.mjs` (the level fix), `functions/shared/liveChallengeDraw.mjs` (new), `functions/liveChallengeFunctions.js` (its four draws share one function) and `functions/testCycleFunctions.js` (the exam simulation names the lowest level). No callable is added or renamed.
- **Changed from the plan:** a version a round cannot present is taken out *before* the seed chooses, not swapped after. The seed alone still decides, and no family without such a version draws differently because of it.
- **The lines in `functions/testCycleFunctions.js`:** one call on main's line 644, inside `buildSimulationExamItem` (from line 623), becomes lines 644 to 649. It has no ownership check. The nearest ones are in the callable that uses it, `issueSecureExamQuestion`: `requireStudent` at main's line 684 and `assertStudentExamSession` at line 691. This patch does not touch them.
- **Tests:** `tests/platform/liveChallengeVersionDraw.test.mjs` (8) and, through the four callables on the emulator, `tests/integration/liveChallengeVersionDraw.test.mjs` (5). On main's code the emulator file's first test and two of the platform tests are red. Seven mutations on the first cut and four on the Second Chance change, all caught.
- **My Math Path:** 600 draws with a level are pinned to main's by hash. "With no level" does not arise there: a test shows it always names one.
- **The audit's change (18:45 UTC).** A Second Chance round is the same question at a new round number, so with a seed of its own, and could come back as another version. Now it takes its version from its original round's seed and its numbers from its own. The rule is in `drawLiveChallengeQuestion`, which opening, progress and submission all call. Over 5,640 replays on the 141 families: 2,972 would have changed version by their own seed, 1,484 to a harder one; with the change, none does, and all can be graded.
- **Progress on a replay is never drawn,** on main as well: `reportLiveChallengeProgress` skips the draw in a Second Chance round. It passes the original round all the same.
- **Checked on `ed0b0cfda`:** lint and ledger exit 0; the Live Challenge emulator suites, 232 of 232 (the note names the files); the writing-standard test on `4d3a1e29f`. **The full platform suite on the final head, `5fd9a8349`:** 5,508, 5,548, 5,438 and 5,601 tests, **22,095 in all, 0 fail**, 2 skipped; lint, build, first load and the six bank and release checks exit 0. The results below are the first cut's.
- **Gates, on `74329df32`:** exit 0 for lint, build, first load, the five bank and release checks and the ASVAB audit. The full platform suite in four shards: 5,508, 5,547, 5,438 and 5,601 tests, **22,094 in all, 0 fail**, 2 skipped. On the emulator: `liveChallengeVersionDraw` 4 of 4 on this stack, and all the Live Challenge suites, 198 of 198, on the first cut. After that head only the note changed, to say how this meets the game design.
- **First load, exact bytes against the labels patch's build:** sign-in 0, student home 0, teacher home 0.
- 0 tool questions changed.

## SECURE-TEST-FACTOR-BOX-KEY.patch

Data and tests only. `docs/plans/switch-ledger/notes/secure-test-factor-box-key.md`, in the patch, has the fault, the edited test lines, the release steps and two read-only searches for the owner.

- **One family changes,** `a2h_pr_synthetic_quartic`: 96 versions, now `familyVersion` 2. The other 31 are the same as before.
- **The product regrades nothing** (Q204). Any change to a mark is the teacher's, by the existing form.
- **Which students drew the box:** a search for the owner to run himself. Tried on the emulator with four students taking a Test through the real calls, on main's seed and on this one. It named the one student who lost the box with the right answer, and the database was the same before and after. Nobody here has run it on live data. It prints students' names.
- **Tests:** 26 of 26. On the old seed 6 are red. Four mutations, all red.
- **Offer it together with the factored-form patch.** Both raise a `familyVersion` in the same seed file, and the ledger rows are written against main. On main the two together give ledger exit 0. With the factored-form patch already merged, this one alone gives exit 1: one row needs a new key.
- **First load:** 0 bytes, names held still. No file under `src/` changes.
- **Gates, on `d0e990156`** (after it only the note changed): lint, build and first load exit 0. The full platform suite in four shards: 5,441, 5,581, 5,412 and 5,655 tests, **22,089 in all, 0 fail**, 2 skipped. Emulator: secure exam navigation and test-cycle certification exit 0. Writing standard 12 of 12 on `4d3a1e29f`.
- 0 tool questions touched.

## NUMBER-BOX-KEEPS-TYPED-WORDS.patch

The note in the patch, `docs/plans/switch-ledger/notes/number-box-keeps-typed-words.md`, has the owner's part: what changes on screen, the ruling it narrows, and what does not change.

**The 20 answers that become right,** on main `06dfdc163`. Each is the right number with the box's own unit, refused today only because the box turned letters into signs. None that was right becomes wrong, out of 2,150 answers marked both ways, by the lesson matcher and by the server.

| Typed | In the box | Typed | In the box |
| --- | --- | --- | --- |
| 40 inches | Total (inches) | 40 kilograms | Total (kilograms) |
| 40 miles | Total (miles) | 40 square inches | Total (square inches) |
| 40 millimeters | Total (millimeters) | 40 visitors | Total (visitors) |
| 40 miles per hour | Total (miles per hour) | 40 coins | Total (coins) |
| 40 feet per second | Total (feet per second) | 40 shirts | Total (shirts) |
| 40 meters per second | Total (meters per second) | 5cm | Length (cm) |
| 40 seconds | Total (seconds) | 5 cm | Length (cm) |
| 40 minutes | Total (minutes) | 2kg | Mass (kg) |
| 40 months | Total (months) | 6ft | Distance (ft) |
| 40 degrees | Total (degrees) | 4mi | Trip (miles) |

- **The audit's change (02:12 UTC): "times" stays a sign.** The cut before lost right answers such as `1.5 times 10^3` and `3 times pi`. My claim "none becomes wrong" was false: my list had no "times" in it. I then typed all 174 shortcut words of the editor in 21 number forms each, and 1,380 products and functions, and marked every pair that differs. That found two forms the audit's one-word change would still lose, `3timespi` and `pi times 2`; both are kept now.
- **What is still lost:** a Greek letter typed by its name, where the answer is that letter itself: "alpha", "sigma", "Sigma" and "Theta" with a capital. No number box in the content has such an answer. "theta" is kept.
- **"logs" is still garbled,** the one word of 220. Its sign opens with a place to fill, and the editor then forgets the letters. No one-line cure was found.
- **Every other kind of box** sends what it always sent, to the character: 24 answers in each of 10 kinds, "x<3orx>5" and "2pir" among them.
- **Fewer files than claimed.** A number box already has the number keypad on every screen, so only `src/platform/math/mathInlineShortcuts.js`, `src/MathInput.jsx` and `src/components/assessment/SecureMathAnswerField.jsx` change. The lesson, My Math Path and Live Challenge screens do not. No file under `functions/`.
- **The secure Test field and the Live Challenge field** each have their own cases in the browser test. A stored secure Test answer opens exactly as stored, and opening it sends nothing. A Live Challenge box keeps no stored answer.
- **Browser:** the new `tests/browser/numberBoxWords.mjs`, 622 typed, exit 0; on main the cut before failed with 164. Run it by hand. The separate CI patch adds it to the job `student-runtime-browser-gates`: 12 lines in that workflow file and `scripts/lib/ciAreas.mjs`. `mathEntryContract` passes; `secureAccessParity` passes, 26 of 26.
- **Mutations, all red:** "times" taken out; × not allowed after π; "sometimes" made a sign; the next-factor rule; π with one letter after it; signs also after a letter; no going back to letters; a box that changes kind never gets its signs back; the secure field adds "and" and "or" again.
- **First load, content with names held still:** 0 / 0 / 0.
- **How it meets the unit patch:** no file in common. The unit patch reads signs back into words when marking; this one stops the box making them. With the unit patch on main, 12 become right instead of 20. Both are needed: the unit patch reads the labels, and answers typed before this one.

| On main `06dfdc163` | Tree | Ledger |
| --- | --- | --- |
| Alone | `701ecbc00` | exit 0 |
| Alone, then the CI patch | `bc57ede20` | exit 0 |
| On keys, sentence, labels | `48f41b768` | exit 0 |
| On the unit patch | `5a4bd9ea3` | exit 0 |
| On all nine others | `caa8d2c93` | exit 0 |

## NUMBER-BOX-ACCEPTS-OWN-UNIT.patch

Grading code, with the integrator's written go-ahead. The rule is in `functions/shared/fieldUnits.mjs`; its two longer readings are in the new `functions/shared/fieldUnitReading.mjs`. The note in the patch, `docs/plans/switch-ledger/notes/number-box-accepts-own-unit.md`, says what the rule reads, what stays wrong, and where the new-courses lane's GRADER-FUNCTION-NAME-FORMS begins.

**First load, exact bytes** (file names, commit and build time held still), against main `53cb8403c`:

| Cut | Sign-in | Student home | Teacher home |
| --- | --- | --- | --- |
| Main | 135,255 | 697,259 | 807,413 |
| First cut, `6b4ce12f…`, withdrawn | 0 | 491 more | 491 more |
| The unit table shortened, nothing moved | 0 | 310 more | 310 more |
| Second cut, `6bca9446…`: table shortened, two readings moved | 0 | 54 fewer | 54 fewer |
| Third cut, `cc0cc4d5…`: the same, and the whole unit or nothing | 0 | 14 fewer | 14 fewer |
| **This cut: main's reading stands unless a longer unit was read** | **0** | **32 fewer** | **32 fewer** |

- **Where the readings load:** with the form comparators, through `formSpecificFieldGrading.mjs`, which every marking surface already loads: the question screen, the server and the editor's check. `functions/lib/mathPath.js` and the teacher's simulation change the one path they load the rule from.
- **If a surface forgets to load them,** a box takes the units it took before, never more. A new test starts each surface alone; taking out any of the three loads turns it red.
- **The audit's change (19:37 UTC).** "How many square feet …?" was read as feet, so `40 feet` was right and `40 square feet` wrong. Now the whole unit is read, or none: squares and cubes, "thousand dollars", "light years", rates, "how many more". The patch's note has the table.
- **Found while typing the new units into the real answer box:** the box turns "or", "and", "int", "log" into symbols inside a word too ("visitors", "candles", "points"), and the earlier cuts did not read those back. This one does: 228 words typed, 98 of them rewritten, all 228 read back.
- **The audit's second change (20:44 UTC).** The third cut dropped the unit of every "Number of … per …" label, so "Number of students per bus" lost `30 students`, which main takes. Now main's reading gives way only when a longer unit that contains it was read. Four kinds of label take less than on main: known rates such as miles per hour, a length squared or cubed, the square lengths, and "person hours". Nothing else I tried does. The patch's note has a table of every kind that differs, in both directions.
- **Sweep:** 35,028 answer boxes, 2,970 different labels: 59 gain a unit, none loses one. 249,480 answers: 100 become right, none that was right becomes wrong, browser and server agree. Every label in the test typed into the real box: 221 of 221 marked as they should be.
- **Test:** `tests/platform/numberBoxOwnUnit.test.mjs`, 9 tests. 32 new mutations, all red.
- **Ledger** on `53cb8403c`: exit 0, all box (a). Lint and build exit 0. Writing standard 12 of 12 on `4d3a1e29f`.
- **Beside the two function-name patches:** they apply together with no conflict and their tests pass, 49 of 49.
- **Emulator, on the final head `44e3932fa`:** My Math Path journey 12 of 12, secure exam navigation 26 of 26, test-cycle certification 41 of 41, and four more My Math Path files 13 of 13. **The full platform suite, on `1f00198e6`:** 5,554, 5,472, 5,534 and 5,530 tests, **22,090 in all, 0 fail**, 2 skipped. That head has the same product code; the note and one test line came after, and that test was run on its own.
- 0 tool questions touched.

## On main `3c11bfcef` (22 December, 21:15 UTC): apply only

| Patches, in order | Tree | Ledger |
| --- | --- | --- |
| Keys, sentence, labels | `71d4c2ef7` | exit 0 |
| … and Live Challenge (the `on-3c11bfcef` file) | `2e674dd68` | exit 0 |
| Keys, sentence, labels, SIMILAR-PROBLEM | `f056a5dac` | exit 0 |
| … and regression | `c2580ec9b` | exit 0 |
| SIMILAR-PROBLEM alone | `fe041c94c` | exit 0 |
| Unit patch alone | `a6e5d81a6` | exit 0 |
| All nine: keys, sentence, labels, Live Challenge, SIMILAR-PROBLEM, regression, factored form, factor box, unit | `00624cad3` | exit 0 |

## The stack after the keys patch, in order

Each patch on main `53cb8403c`, on top of the one before. The sentence patch changes one document, so no file below it changed; only the trees did.

| Order | Patch | Tree with everything before it |
| --- | --- | --- |
| 1 | Keys (frozen) | `6db1d38cf` |
| 2 | Release note sentence | `a9e557d23` |
| 3 | Domain and range labels | `3d5ef83af` |
| 4 | Live Challenge | `d488e3341` before its note about the game design was added; the same since, but for that note |
| 4, the other branch from 3 | SIMILAR-PROBLEM | `bc6c48057` |
| 5, on SIMILAR-PROBLEM | Regression tolerance | `5f8a38dff` |

## The two Path bank patches (the lanes lead's order, 2026-12-22 11:46 UTC)

Bank content only: no grader, generation code, lesson or secure-test file is touched. Not applied anywhere; the integrator decides what opens.

### HOLD: the regression patch, both cuts, is not ready to open

- With it, `tests/platform/supportFamily_dataAndModels.test.mjs` fails: 12 pass, 1 fails (main: 13 of 13). The stacked cut makes the same change; the suite has not been run on it.
- **Why.** The worked example shown beside a question must not state that question's answer. One example shows b = 2349/107 where the answer is 4.9. The test looks for 49/10 and finds it inside 23**49/10**7. A student cannot read the answer there.
- **Not new, but the patch moves it.** The settings also decide which example is picked. Over 20 draws of each item, the same match turns up 6 times on main and 19 times with the patch. The test tries only one draw, and with the patch that draw is a match.
- **Repair tried in a scratch copy, not published:** 11 lines in `src/platform/supports/families/dataAndModels.js`, so that the guard also avoids an answer's simplest fraction. Then no draw matches (52,180 tried), and the test passes on the patch and on main, unchanged. It is outside "bank tool settings only", so it waits for a ruling.

### The keys patch, recut on 22 December (the integrator's decision)

- **The first cut (sha256 `07df56dd…5745c`) had the audit's verdict TAKE** on all four repairs. The integrator then asked for `familyVersion` to be raised in the same patch.
- **What differs from it:** `familyVersion` on the four (M90 and M91 from 2 to 3, M1 and M12 from 1 to 2), the generated copies and release identity, the ledger rows, and the release note. One change outside that list: `scripts/lib/asvabAuthoring.mjs` had the ASVAB version fixed at 2, so it now takes one for each family. **Proof:** I ran the four ASVAB author scripts on main and with the patch. Of the 1,176 families they write, 1,174 are identical byte for byte, and the other two are M90 and M91. (Two of the scripts, `ar` and `mk`, already do not reproduce their committed drafts on main, because constraints were added to the drafts by hand. The patch does not change that, and it edits those drafts by hand.) The course release id is now `f4cc0ea1501a3bb3`, and `25e2f956e32e081b` with the regression patch on top.
- **Assignments can hold the old key.** `hydrateAssignmentCcmr` copies an ASVAB question into an assignment with its key. A copy of M90 or M91 made before this patch keeps the wrong key after the deploy and the refresh. The release note, `docs/plans/switch-ledger/notes/path-bank-keys-wrong-every-version.md`, has a read-only search for the owner to run, tried on the local emulator, and the repair for each copy. Nobody here has read live data.
- The text below was written for the first cut. Where it says no `familyVersion` moves, the line above replaces it. The real Live Challenge submit is near line 4093 of `functions/liveChallengeFunctions.js`; line 1443 is the teacher's dry run.

**Gates on the recut:** exit 0 for lint, build, first load, `release:path:verify`, `test:path-release`, the family-version check, the answer-acceptance audit, and the ASVAB bank check and audit. The full platform suite in four shards: 5,524, 5,455, 5,535 and 5,571 tests, **0 fail**, 2 skipped. They ran on `e086ee385`. One line was then added to the note about `asvabAuthoring.mjs`; on the final head the ledger, `release:path:verify` and the keys test pass again. 0 tool questions touched.

### What changed, with the working

| Row | Family | Was | Now | Working |
| --- | --- | --- | --- | --- |
| M91 | ASVAB 8.8C solve-across-a-bracket | keyed `u - w` | keyed `u` | 6x + 54 = 9(x - 4). Expand: 6x + 54 = 9x - 36. So 90 = 3x and x = 30. Check: 6(30) + 54 = 234 and 9(26) = 234. The old key, 18, gives 162 and 126. In the template, m2·c = gap·w and b1 = gap·u - gap·w, so gap·x = gap·u. The option for "forgot to divide" follows the new key (gap·u, here 90), and one constraint now compares with `u`. |
| M90 | ASVAB 6.2D least-of-four-negatives | fraction `a·d - 1` | fraction `a·d + 1` | -689/10 = -68.9 is above -69, so it was not the least. -691/10 = -69.1 is. The solution already said "a little below -69", which is now true. |
| M1 | Grade 6 6.7D identity-inverse | "the **multiplicative** inverse property" | "the **additive** inverse property" | The keyed option is 5 + (-5) = 0, and the solution says "Additive inverses combine to zero". No option ever showed 5 · 1/5 = 1. |
| M12 | Grade 7 7.9C decomposition-choice | `38+(65)/2` | `3·8+(6·5)/2` | 3 by 8 rectangle, triangle 6 by 5: 24 + 15 = 39. Read as printed, the old key was 38 + 32.5. The solution's answer line printed the option code "right"; it now prints the expression. |
| M47 | Algebra I A.4C, four linear-regression families | | | It marks more strictly: detail with the owner. |

`drafts/asvab-mk.json` was edited by hand, with its author script: on main that script no longer reproduces the draft (six constraints were added only to the draft), and running it would drop them. Every other generated file was written by its own builder.

The working for the keys is also in the ledger note, `docs/plans/switch-ledger/notes/path-bank-keys-wrong-every-version.md`, for a teacher to check.

### Tests, red on main

- `tests/platform/pathBankKeysSolveTheirQuestion.test.mjs`: 120 draws of each family, issued and graded by the server's own functions, and solved again from the printed text. Exactly one option must be true, and the server must accept that one only. On main's banks: 4 of 4 red. Eight mutations, two for each family: each turns its own test red and no other.
- `tests/platform/pathRegressionUsesEveryPoint.test.mjs`: **every** version of the four families (each value of each parameter), not a sample. The regression line is right, exact or rounded to the hundredth, and to the tenth for the five-point sets. It marks more strictly: detail with the owner. On main's bank: 4 of 4 red. Twelve mutations, each of the three settings removed from each family: each turns its own test red and no other.

### How the change reaches students

| Bank | Files | What the integrator does |
| --- | --- | --- |
| Grade 6, Grade 7, Algebra I | `functions-path-admin/release/coursePathReleaseV2.manifest.json` and `src/platform/path/pathReleaseManifest.generated.js`, both regenerated here by `npm run release:path:build` | `npm run deploy:path-admin`, then **Publish certified course Path release** on Administration → My Math Path content coverage |
| ASVAB | `functions/seeds/pathQuestionBank/asvab_pathQuestionBank_seed.json`, built from the drafts | deploy the default functions, then **Refresh ASVAB release** on the same page. The exam simulation reads the deployed file itself, so it changes with the deploy alone. |

- **The course release id changes:** `ae29536d56d74986` on main; `799231b982ee1fe0` with the keys patch; `a730ed72c6fc53a4` with the regression patch alone; `984d5812d70f9bc1` with both. The two patches cut on main therefore conflict in those two generated files (and the ledger record of one). Take the stacked cut for the second, or rebuild.
- **The ASVAB release name does not change.** It is a constant in `functions/mathPathFunctions.js:89`, which is code, so I left it. The refresh writes the new content under the same name.
- **No `familyVersion` moves.** The repository's rule asks for one when a box asks for another *kind* of answer, not when a key is corrected, and its check passes. The integrator may still want one, to tell old marks from new ones.
- **Items already issued keep their old key** in My Math Path and in the exam simulations: the grading is stored with the item when it is issued. Marks already given do not change.
- **Live Challenge is different.** It draws the question again from the bank as it stands when it grades (`functions/liveChallengeFunctions.js:1443`). Publishing in the middle of a round could change a question already on screen, so publish when no Live Challenge is running.

### Gates, on each of the three heads

- `node scripts/switch-ledger.mjs --base 89f122214`: **exit 0** on all three. Bank content does need rows: without them it exits 1. Keys: 8 hunks box (d), 2 box (c). Regression: 4 box (d), 2 box (c).
- Exit 0 on all three: lint, `release:path:verify`, the Algebra seed, authority, difficulty and quality checks, the ASVAB bank build check and audit, `check-family-version-bumps`, the answer-acceptance audit, `test:path-release` and the build.
- `npm run test:platform`: **exit 0 on the keys patch, 22,057 tests, 22,055 pass, 0 fail, 2 skipped** (the patch skips nothing). That run was on `803c7fa50`; the only later change is the working added to the ledger note. **On the regression patch one existing test fails: see HOLD below.**
- **First load does not change.** The banks are server-side. Compared with main's build with the name hashes taken out, one file differs in its own text: the lazy administration page `PathCoverageAudit`, which carries the release id (same size). Four more hold only the build time and commit. `check-first-load-budget`: within baseline, exit 0.
- On main `0bf98dfbd`, all three cuts: the ledger exits 0, `release:path:verify` exits 0, and both new tests pass. With both patches on: `test:path-release:emulator` 4 of 4 and `test:my-path-journey:emulator` 12 of 12.
- Not run: the browser jobs.

## SERVER-KEY-FORM-CHECK.patch (the integrator's ruling on the four callables, 2026-12-20 18:03 UTC)

19 files: 6,361 lines added, 3 removed. 4,877 of the added lines are one test fixture, the stored lesson. Work branch `work/server-key-form-check` on the pair's head `5deed0ef9` (tree `f03d3b0f1`), 5 commits `a95eb6fed`..`a298cded7`; tree `954eb6075`; sha256 `c17d6d860a0dc9fb6a85d99651ebcf272363d861db3720125735472abb4cbf99`. It goes to the lanes lead's audit as grading-adjacent code.

The write-path table found four server callables that take teacher keys without the key-in-form check. They now refuse a NEW or CHANGED key written outside the form its box asks for, before their first write: `commitTeacherQuestionRepair`, `commitFullAssignmentRepair`, `createAssignmentContentVersion` and `seedPathQuestionBank`.

- **(a) One function, shared.**
  - `functions/shared/answerFormKeyCheck.mjs` imports only `answerFormRules.mjs` and no screen code. It holds:
    - Pre-Flight's choice of a box's keys (`answerFormKeysOf`, moved out of `gradingContract.js`);
    - the check (`answerFormKeysNotInForm`);
    - the comparison with the stored box (`storedBoxFor`, `answerFormKeysToRead`, `answerFormSettingIsNew`);
    - the sentences.
  - **Pre-Flight** calls it through `answerFormGrading.mjs`, the lazy chunk it already loads. In the build the module lands in that chunk (2,585 → 3,453 raw, 1,325 → 1,647 gzip); `assignmentV5PreflightModel` −17 raw (+5 gzip).
  - **The server** loads it lazily through `functions/lib/answerFormKeyGate.js`. It lives in the `functions` source, which the functions deploy uploads; `build:firebase` builds hosting only and passes. A Question Family question is judged on its preview, as Pre-Flight judges it (`questionFamilyInstance.mjs`).
- **(b) What is read.** Only a box that carries the setting, and in it only a key that is new or changed against its stored box.
  - **Matching:** the stored box is found by collection and id, or by place only when the box has no id. A changed id makes a new box.
  - **Comparison:** trimmed, nothing else. "1/2" against a stored "0.5" is a changed key; no case folding, no numeric equivalence.
  - **A stored key resent unchanged is never refused.**
  - **The lanes lead's ruling:** where the box's setting itself is new or changed, every key of the box is read, stored ones included. The sentence says "this box now asks for …". This is isolated in `answerFormSettingIsNew`, with its own tests.
  - **What each callable compares against:**
    - `commitTeacherQuestionRepair`: the assignment as read in its transaction at baseRevision;
    - `commitFullAssignmentRepair` and `createAssignmentContentVersion`: `prepareCommit`'s stored question, read in their transaction;
    - `seedPathQuestionBank`: the stored bank document, read (one `getAll`) only when an item in the call carries the setting.
- **(c) 0 differences, screen against server** (`tests/platform/answerFormKeyCheck.test.mjs`).
  - Two sets were compared:
    - every lesson question that carries the setting, as a teacher sends it (Question Families on their preview) and on 8 preview seats;
    - the Path bank's 9 such questions on the issue plan's 8 seats.
  - Each was compared as written and with its keys written out of form. There were 0 differences. As written, the server refuses nothing.
  - No built-in bank question is refused.
  - A Path template is judged on the issue plan's own 8 seats (`samplePathInstances`, the same each call), not as a template. A template in form on some seats and not others is refused, naming a seat's value that fails.
- **(d) The sentences**, with no setting name in them; the setting is in the error's `details`.
  - Repairs and corrected release, code `invalid-argument`:
    - "Nothing was changed."
    - one line per key: "Question a2r1-p-7 · √(−{{p}}) =: the answer key "4+1-9i" is not written as a complex number in standard form, a + bi, which this box asks for. Write the key that way, or take the setting off this box, then send it again."
    - for a new setting: "… this box now asks for a complex number in standard form, a + bi, and its answer key "5+1-9i" is not written that way. …"
  - `seedPathQuestionBank`: a `rejected` entry, reason `answer_form_key`, which the all-or-nothing import writes nothing for. It reads: "Question <id> · Answer: the answer key "{{v}}" gives "0.75", which is not written as a fraction, as this box asks. Write the key so every version comes out in that form, or take the setting off this box."
  - Check unable to load, code `unavailable`: "Nothing was changed: MathMaster could not load the check for answer keys written in a set form. Try again." The call never goes on unchecked.
- **(e) No switch.** No guarded screen sends what the server refuses (c).
- **The pair's screens are untouched.**
  - Over every lesson, Pre-Flight's errors and warnings are byte-identical to the pair's, as written and with keys out of form (17 refusal sentences).
  - The survey (22,853 rows; counts, findings, questions) and the probe are byte-identical to the pair's.
  - Every test of the pair passes with no assertion changed.
- **The stored lesson the emulator tests use** is `answerFormKeyLesson.json`: L1 nth roots as compiled and stored. A platform test proves it equals today's compile. It is kept as a fixture because `ciPlan.test.mjs` requires the emulator jobs a lessons-only change leaves out to read no lesson file. The first gate run failed that check, and this fixes it.
- **No answerForm in the call.** Each callable is exactly as before, on the emulators (`answerFormKeyServerUnchanged.test.mjs`): its answer, every document it added or changed (by sha256 of its data), and its reads and writes. The record was made on `5deed0ef9`, reproduced there twice, and is identical on the new head. The bank import reads nothing, as before.
- **Before the first write; a refused call writes nothing** (`answerFormKeyServer.test.mjs`, emulators, per callable):
  - accepted: a stored key that predates the rule, resent unchanged;
  - refused, with nothing written in the project: a new bad key;
  - accepted: a changed key in its form;
  - refused, with nothing written: a new setting;
  - refused `unavailable`, with nothing written: a check that will not load.
  - The bank import reads exactly one more document when a question carries the setting.
  - Ordering pins: `commitTeacherQuestionRepair` compares with `liveAssignment`, read inside its transaction, never the earlier read.
  - **Touched-before-refusing:** only `commitTeacherQuestionRepair` is in the table. Its refusals for who the caller is come before the check, which reads nothing, so the table does not change (`test:callable-isolation` passes against it).
- **Mutations: 16 tried, all red.**
  - 8 on the emulators: each callable's check removed, its stored question dropped, the load failure swallowed, the bank's stored read dropped.
  - 8 in the shared module and the gate: setting-new, matching by id, trimming, the judgement, the family preview, the seats, loading, unchanged keys.
- **The function manifest is unchanged:** 272 functions at `5deed0ef9` and here, every definition identical; no new callable. The `functions-path-admin` compare could not load in this container (no installed modules there). That codebase is not touched; `seedPathQuestionBank` is not in it.

- **Gates at `a298cded7`. All green.**
  - Lint, the ledger, `build` and `build:firebase` (neither writes a tracked file), and the budget pass.
  - The function manifest compare passes.
  - `test:callable-boundaries:emulator`: 101 passed, 0 failed. `test:callable-isolation:emulator`: 5 passed; the touched-before-refusing table is unchanged.
  - `test:platform`, four shards: 5,069, 5,431, 5,445 and 5,677 passed, 0 failed. That is 21,622: the pair's 21,610 plus the 12 new tests. Shards 1 and 3 ran at `26d4770ea`; `a298cded7` changes only files in shards 2 and 4 and the emulator suite.
  - The first gate run, at `26d4770ea`, failed one test: `ciPlan.test.mjs`, because the emulator fixture read a lesson file. `a298cded7` fixes it, and that test is not changed.
  - **First load** against `5deed0ef9`, built the same way:
    - raw bytes are identical on every page, and gzip with names normalised is identical too (signIn 135,690, studentHome 703,041, teacherHome 814,391);
    - every first-load file differs only in the hash names it references.

## FORM-RULES.patch, PATH-SHAPE-GUARD.patch and the pair (the owner's Q51 to Q53)

The owner accepted Q51, Q52 and Q53 on 2026-12-20. The integrator gave a written go-ahead for the grading files these patches need.

**Base.** All three are cut on #852's head `b7edad65c` (CHECKER-FIXES, third cut, as a pull request), which has the same tree as `4eb095344` (`5a958a5ae`). They touch the same files as CHECKER-FIXES, so CHECKER-FIXES goes first.

**Ordering.** FORM-RULES and PATH-SHAPE-GUARD each apply alone, but not one after the other: both change the same `return` line in `src/platform/path/pathResponseEntry.js`, and two ledger records. Both were accepted and will be taken together, so **`FORM-AND-PATH-SHAPE-GUARD.patch` is the one to take**. It is the two with that line merged and the ledger recut by the tool.

### FORM-RULES.patch (Q51, Q52), recut: nothing added to the first load

62 files: 1,142 lines added, 115 removed. Work branch `work/form-rules`, 13 commits `012c44903`..`90636c288`.

- **The first cut is replaced.** It (`318c31715`, sha256 `0a43788f…`) added 1,783 raw bytes (711 gzip) to the first load, and the owner's rule is that nothing is added to it.
- **The recut before the audit's rulings is replaced too** (`ef90ee56b`, sha256 `033fd91f…`).
- **The audit's rulings on the logic (2026-12-20) are folded in:**
  1. i-first spellings;
  2. the sentence chosen by what the entry lacks;
  3. the 12 changed verdicts listed correctly;
  4. lowest terms is not part of "fraction";
  5. the family-version check reads `answerForm`;
  6. the release notes.

**The rules.**
- **Setting.** A field may ask for `answerForm: "complexStandardForm"` or `answerForm: "fraction"`. The rule (`functions/shared/answerFormRules.mjs`, which imports nothing) is read only on a box that carries it; nothing reads a letter `i` or the word "fraction". A box without the setting is graded as before, and no stored attempt is re-graded: the Path stores the setting at issue, on new issues only.
- **Complex standard form.** At most one real term and one imaginary term, in either order, with nothing to combine or multiply.
  - Right: the key's own spelling `6+(-9)*i`, and `6-9i`, `6+-9i`, `-9i+6` and `6+(-9)i`. Pure real and pure imaginary entries are right too.
  - Not-yet: `i+i`, `5+1+(-9)i` and the copied prompt.
- **An imaginary term's coefficient may come before or after `i`, as the graders take it today** (the audit's ruling 1).
  - These count: `9i`, `9*i`, `9\cdot i`, `(-9)i`, `i`, `-i`, `i9`, `i*9`, `i\cdot 9`, `i(-9)`, `i*(-9)` and `i*-9`. So do `6-i*9`, `6+i(-9)`, `6-i9` and `-i*9+6`.
  - These do not: `i^2`, `ii`, `i2i`, `i\sqrt{4}`, `\sqrt{4}i`, `2\sqrt{-1}` and `6-i*9i`. A power or a root is not a number yet.
  - Each is tested. Nothing right today and simplified is held.
- **The sentence says what the entry lacks** (ruling 2).
  - Terms left to put together (`i+i`, `5+1-9i`, `-10i+i+6`): "Combine the real parts and the imaginary parts: write it as one complex number, a + bi."
  - A term not yet a number (`\sqrt{4}i` and `2\sqrt{-1}` on the √(−4) boxes, `2*3i`, `i^2`, a bracketed sum or product): "Simplify it to one number, a + bi."
- **A zero part may be written, in either order** (`0+4i`, `2i+0`, `-9i+0`). The A2.7A fidelity test and the Path bank sweep (`kGrading_pathSchoolBankSweep`) both require the key's terms reversed to be right, and they stay untouched. So `2i+0` stays right, not not-yet as the brief first said.
- **One pair of brackets round the whole entry is allowed** (`(2i)`, `(6-9i)`): the grading-parity audit takes a right answer in redundant brackets as right.
- **Fraction.** `p/q`, `\frac{p}{q}`, a mixed number (`2 1/9`), or a whole number for a whole value (`1` for 100/100). A decimal or a calculation is not-yet.
- **"Fraction" never means lowest terms** (ruling 4). Any equal fraction is right: `12/100` and `3/25`.
  - On the six DOL5 boxes whose own prompt asks for "a fraction in simplest form" (review q11, q20 and q24, and the Honors q11, q20 and q24), `-14/6` and `6/50` stay right, as on `main`. This is tested.
  - A "simplest form" setting is a possible later one, for the owner; it is not built.
- **Release notes** (ruling 6).
  - Lesson assignments already created keep their stored questions without the setting until the teacher imports them again.
  - A Path item issued before the release is graded as it was issued: the setting is stored at issue.

**Where it is applied.**
- **The screens hold an entry not in its box's form back with a sentence**, so no try is spent:
  - the lesson shape guard;
  - the Path entry rule;
  - Live Challenge;
  - the Test Cycle runtime.
- **The graders refuse the same entries.** An entry written exactly as a key never is.
  - The marking step is `functions/shared/answerFormGrading.mjs` `withAnswerForms`. The server's grading dispatch (`questionResponseGrading.mjs`) and the lesson screen (`MultiAnswerGrader.jsx`) apply it.
  - The Path, the Test Cycle and Live Challenge are marked by `mathPath.js`, which loads the rule on the server.
  - The response inspector names the form when an equal answer was refused for it.

**Nothing on the first load.**
- `answerUtils.mjs` is byte for byte CHECKER-FIXES's again. The rule is not in it or in `ordinaryResponseGrading.mjs`, which both ride in every student's first load.
- No screen imports the rule. `src/platform/interaction/useAnswerFormRules.js` loads it by one dynamic import when a box that asks for a form is on screen. This is the same pattern as `useFollowThroughRules.js`, and the module sits in the chunk that one already uses.
- **What the student sees in that moment.** If an entry is typed before the rule is in, the box says "One moment: getting this box ready to check your answer." Check, Enter and Lock In stay disabled, so an entry is never sent unjudged. A failed load is tried again every 3 seconds, and the box stays held until it succeeds. A box without the setting never waits and loads nothing.
- **Measured.** Both builds were made the same way (`vite build`), with content-hash names normalised, against `b7edad65c`:

| First-load page | Files | gzip, names normalised (base → patch) | raw bytes (base → patch) |
| --- | --- | --- | --- |
| signIn | 19 | 135,690 → 135,690 | 432,256 → 432,256 |
| studentHome | 193 | 703,041 → 703,041 | 2,183,524 → 2,183,523 |
| teacherHome | 232 | 814,391 → 814,391 | 2,532,180 → 2,532,179 |

  - The one byte is `graphing`: the same six imports from the same six chunks (same hashes), in another order, so the minifier names two locals differently. It is −1 byte raw and −1 gzip, and identical (14,721) with names normalised.
  - Every other first-load file differs only by the hash names it references.
  - The gzip totals as shipped, names not normalised, are: signIn 137,496 → 137,500; studentHome 715,207 → 715,171; teacherHome 830,503 → 830,422 (at `90636c288`).

**Pre-Flight** (`gradingContract.js`) accepts the two settings by an inline list, pinned by a test to the rule module. It does not load the rule, so it no longer names a key not in its box's form, as the first cut did. Instead, `tests/platform/answerFormRules.test.mjs` reads every key of every box with the setting: the Path bank at three draws a family, and the lessons with family templates filled. It pins their counts (Path: 5 complex, 4 fraction; lessons: 6 complex, 11 fraction).

**The boxes that carry the setting, with their own labels (for the owner, (e) and (f)).** "Asks" is where the box's own words ask for the form; otherwise only the prompt does.

| Form | Box | Its label | Asks | The prompt's words |
| --- | --- | --- | --- | --- |
| complex | Path A2.7A `add-components-standard-form` (familyVersion 3 → 4) | Simplified complex number | label | "write the simplified result in standard a+bi form" |
| complex | Path A2.7A `subtract-pure-imaginary-edge` (3 → 4) | Simplified complex number | label | "write the result in simplified standard form" |
| complex | Path A2.7A `multiply-general-components` (3 → 4) | Simplified product | label | "write the product in standard a+bi form" |
| complex | Path A2.7A `conjugate-product-minus-real-pure-real` (3 → 4) | Final complex number | label | "Simplify (a+bi)(a−bi)−c" |
| complex | Path A2.7A `i-square-error-full-repair` (3 → 4) | Corrected product | prompt | "finish the product in standard form" |
| complex | `a2r1-cw-6` rootPlus | √(−4) = | prompt | "Then simplify it using i" |
| complex | `a2r1-cw-6` rootMinus | The other square root of −4 is | prompt | (same question) |
| complex | `a2r1-cw-6` cypRoot | √(−16) = | prompt | (same question) |
| complex | `a2r1-cw-6` cypOther | The other square root of −16 is | prompt | (same question) |
| complex | `a2r1-p-7` rootPlus | √(−p) = | prompt | "Simplify √(−p) and ∛(−q)" |
| complex | `a2r1-p-7` rootMinus | The other square root of −p is | prompt | (same question) |
| fraction | Path 6.2E `division-to-fraction` (familyVersion 1 → 2) | Answer | prompt | "Write a ÷ b using fraction notation" |
| fraction | Path 6.2E `context-sharing` (1 → 2) | Answer | prompt | "Write the amount each person receives as a fraction" |
| fraction | Path 6.4E `percent-to-fraction` (1 → 2) | Answer | prompt | "Represent p% as a fraction with denominator 100" |
| fraction | Path 6.4F `twenty-five-percent` (1 → 2) | Fraction | label | "Write it as a fraction of 100 before reducing" |
| fraction | DOL5 review q10 (Algebra I) | x = | prompt | "Write it as a fraction" |
| fraction | DOL5 review q11, and Honors q11 | Slope | prompt | "Write it as a fraction in simplest form" |
| fraction | DOL5 review q20, and Honors q20 | x = | prompt | "Write it as a fraction in simplest form" |
| fraction | DOL5 review q24, and Honors q24 | Slope | prompt | "Write it as a fraction in simplest form" |
| fraction | `m4t1l1-pr-7`, and Honors `m4t1l1h-pr-7` (the "as a fraction" box only) | b^(−n) as a fraction | label | "write b^(−n) as a fraction" |
| fraction | `a2r3-wu-2` | b^(−n) = | prompt | "Write b^(−n) as a fraction" |
| fraction | `tgp-u10-3` value | A negative exponent means the reciprocal. As a fraction, 25^(−3/2) = | label | — |

- **Totals.** 26 boxes: 11 complex, 15 fraction.
- **The brief vs. what was built.** The brief asked for the setting only where the box's own label asks. By that test, 5 complex boxes and 4 fraction boxes qualify. The other 17 carry it on their prompt's words, and the owner may take them off.
- **Left out.** Two of the 17 boxes counted for Q52 ("5⁻¹ =" and "11⁻¹ =" in `m4t1l1-pr-7`) don't carry the setting: their prompt's "fraction" is about another box.

**The family-version check** (ruling 5). `scripts/check-family-version-bumps.mjs` now compares `answerForm` with the other kinds (`inputProfile`, `answerFormat`, `equivalence`, `notation`, `toolProfile`), so the next form setting cannot slip in without a version move.
- `tests/platform/familyVersionBumpCheck.test.mjs` adds a test: a box that gains, drops or changes `answerForm` at the same version turns the check red, while one with a version move, or a key spelled anew, passes. Taking `answerForm` out of the compared kinds turns that test red.
- The A2.7A (3 → 4) and Grade 6 (1 → 2) bumps pass the check against `b7edad65c`.

**Tests.**
- New: `tests/platform/answerFormRules.test.mjs` (11 tests; 12 in the pair; i-first spellings and both sentences) and `tests/platform/answerFormLoading.test.mjs` (4 tests: every screen before the rule is in, nothing reported right while loading, a failed load, Pre-Flight before and after the rule is in, and the wiring).
- Every insertion point is mutation-checked:
  - 10 mutations of the rule module and `mathPath.js`;
  - 23 of the loader, the marking step and their wiring;
  - all red.
- **Three existing test files change** (the audit's item e; an earlier row said one).
  - `responseInspectorReasons.test.mjs`: two cases are added to the list in "each box setting that refuses an equal answer is the rule named…" (`answerForm: 'fraction'` with `0.04`, and `'complexStandardForm'` with `5+1-9i`). No existing case changes.
  - `familyVersionBumpCheck.test.mjs`: one test is added (ruling 5). No existing test changes.
  - `typedEntryScreens.test.mjs`: two Live Challenge source assertions name the new calls and are just as strict. Before:
  - `liveChallengeResponseComplete(fields.map((field) => ({ id: field.id, kind: fieldKind(field) })), responses)`;
  - for each box, `` `<TypedEntryNotice message={disabled ? '' : liveChallengeEntryProblem('${kind}', value)}` `` with kind `math` and `text`.

  After:
  - `liveChallengeResponseComplete(fields.map((field) => ({ id: field.id, kind: fieldKind(field), answerForm: field.answerForm })), responses)`;
  - the math box `liveChallengeEntryProblem('math', value, field)`, and the text box `liveChallengeEntryProblem('text', value)` unchanged.

  No other existing test file was changed. `followThroughParts.test.mjs` and `multiAnswerKeystrokeWork.test.mjs` pin the lesson screen's grading call and its count of question copies, and the patch keeps both exactly.

**The grading-parity audit (c).** `scripts/lib/gradingParityAudit/audit.mjs` has two changes.

1. **A follow-through value carried onto a box with `answerForm: fraction` is written as a fraction**, as the follow-through key is written (`1/126`), not as a decimal (`0.007937`).
   - **No other box is affected.** On `main` `e281c2f33`, with FORM-RULES absent, every audit row (all `runRealItemAudit` results, written whole) and the audit's printed output are byte-identical before and after this change alone (sha256 of the rows `93b5c61a0b1b74bc…` both times).
   - **The one changed input is the audit's own, and it was wrong for this box.** With FORM-RULES present, the only input that moves is `tgp-u10-3` (`0.007937` → `1/126`). With the power box at 126:
     - `0.007937` is held on the screen ("Write it as a fraction…") and refused by the server;
     - `1/126` and `1/125` are right on both.

     Screen and server agree on all three. The decimal was the audit's input, wrong for a box that asks for a fraction, not a disagreement hidden.
2. **It reads the screen as it is once a box's form rule is in.** It loads the rule and marks as `MultiAnswerGrader.jsx` does, just as it already reads the screen with the follow-through rules in. Without this, every entry in a box with the setting reads as held by the loading sentence. This moves rows on exactly the 17 lesson boxes with the setting (330 rows) and on no other box. With both changes, the audit's output on FORM-RULES is identical to CHECKER-FIXES's: 63 wrong verdicts, 58 firm, 0 not on the review list, 0 disagreements.

The survey harness (`scripts/lib/answerCheckerSurvey/lessons.mjs`) was run with the same second change, made locally in the copy run in each worktree and not committed. On this branch `useAnswerFormRules.js` does not exist, and `operatorToolsOneOpener.test.mjs` requires every relative load under `scripts/` to resolve. The change:

```js
const answerForms = existsSync(path.join(ROOT, 'src/platform/interaction/useAnswerFormRules.js'))
  ? await import('../../../src/platform/interaction/useAnswerFormRules.js')
  : null;
await answerForms?.loadAnswerForms();
const withAnswerForms = (question, graded) => (answerForms ? answerForms.withAnswerFormsApplied(question, graded) : graded);
// in screenVerdict:
const graded = withAnswerForms(question, gradeMultiAnswerResponse(question, answers, { followThrough }));
```

It applies only where `useAnswerFormRules.js` exists. Re-run with it on `4eb095344`, the survey's rows are identical to the run without it.

**Proofs, FORM-RULES.**
- **The survey** on `4eb095344` and on `ef90ee56b`: exactly 12 verdicts change, the same 12 as the first cut, row for row (`FORM-RULES-verdict-changes.json`), each on a box with the setting:
  - 5 decimal entries on the Grade 6 fraction boxes;
  - 6 copied prompts on A2.7A;
  - 1 lesson box, `m4t1l1-pr-7` `0.04`;
  - all accepted → refused.

  The earlier row said "6 Grade 6 decimals"; that was wrong (ruling 3).
- **A probe of every box with the setting.** 30 Path and Test Cycle draws and 80 lesson seat-boxes, now with i-first spellings: 847 entries, with the rule loaded.
  - **Against the recut before the rulings** (`ef90ee56b`), 110 entries change, 105 distinct spellings, and every one is right on `main`:
    - 85 Path entries go from held to accepted: `6+i*(-9)`, `6+i(-9)`, `i*(-9)+6`, `6+i*-9`, `6-i9`, and the same shapes for each drawn key (`-4+i9`, `0+i(4)`, `27+i*36`, …);
    - 20 lesson entries go from wrong to right: `i*2`, `i(2)`, `i2`, `i*-2`, `i(-2)`, and the same for 4, 9 and 10.
  - No other entry changes.
  - It found:
  - 0 entries held on the screen but right on a grader;
  - 0 screen/server disagreements;
  - 0 verdicts changed on an entry that is not held.
- **A browser check on a real Path item** (6.4E percent-to-fraction, key `19/100`; the real `PathSessionPlayer` in a scratch harness, since deleted), with the rule's module held back by the browser:
  - while it loads, `19/100` and `0.19` both show "One moment: getting this box ready to check your answer.", Check is disabled, pressing it sends nothing, and the module is requested once;
  - once it is in, `0.19` shows "Write it as a fraction…" and stays held, and `19/100` is sent once.
- **Gates on `90636c288`.** All green:
  - lint, `build` and `build:firebase` (neither writes a tracked file), and the budget, within baseline;
  - `npm run test:platform`, four shards: 5,543, 5,321, 5,299 and 5,431 passed, 0 failed;
  - `audit:answer-acceptance`: 0 false negatives;
  - `audit:grading-parity`: identical to CHECKER-FIXES's (`ms` aside);
  - the family-version check (base `4eb095344`, now reading `answerForm`): 2 bank files changed, every field that asks for another kind of answer moved its familyVersion;
  - `npm run ledger:switches` passes;
  - `test:grade-authority` 14/14, `test:callable-boundaries:emulator` 80/80 and `test:challenge-finish` 664/664.

  An earlier run of these gates (at `ef90ee56b`'s parent) failed 2 tests in `multiAnswerKeystrokeWork.test.mjs`. The form step copied the question once more, so a key graded the answers twice. The step now reads only the fields, and that test is unchanged.
- Applied with `git apply --binary` in a separate index, the patch gives tree `096afcb43` on `4eb095344`, and the same tree on `b7edad65c`.

### PATH-SHAPE-GUARD.patch (Q53), screen only, with the audit's change

6 files: 187 lines added, 16 removed. Work branch `work/path-shape-guard`, 7 commits `b4f41054e`..`f146307ca`. It changes no grading file.

- **The audit's verdict: TAKE WITH ONE CHANGE.** On the Path, only the expression box holds an equals sign.
  - The Path server credits `x = 3` in a number box keyed 3, and `m = -2/3` keyed −2/3. Q53 asked only for the expression box.
  - So without keys (`noKeys`, the Path) the guard applies its expression rule alone. A Path number box sends `x=3`, `x = 3`, `b = 4` and `m=-2/3` as before, and the Path server credits them as before.
  - The replaced cut (`ed033fffa`, sha256 `36fa2006…`) held them.
- **The guard.**
  - `answerShapeGuard.js` exports `equalsSignProblemForResponse`, the lesson guard's own equals-sign checks, which `formatProblemForResponse` now calls. `pathResponseEntry.js` calls it with `noKeys`.
  - So a Path expression box holds `f(x)=…`, `g(t)=…` and `y=…` back with the lesson sentence, and no try is spent.
  - An equation box, a line-form box, an inequality, a set-builder box and a number box are never held for their equals sign. `<=`, `>=` and `!=` do not count.
- **The bank, recounted** (every Path seed bank, one draw a family):
  - 0 of 3,967 keys and accepted answers would be held;
  - `f(x)=key` is held on 177 expression boxes;
  - it is not held on any of the 935 number boxes, 214 equation boxes, 62 inequality boxes, or the 9 set-builder expression boxes.
- **Tests.** `tests/platform/pathShapeGuard.test.mjs`, 5 tests:
  - a Path number box: `x=3`, `x = 3` and `m = -2/3` are sent, and the Path server credits each;
  - an expression box holds `f(x)=2x+1`;
  - a real Path item (`mm_A_10A_v2_add-quadratics`);
  - the lesson number box is unchanged.

  Gating the number rule on keys is mutation-checked both ways, and every mutation is red.
- **The lesson number rule, written up; no change** (the audit asked for this).
  - On `main` the lesson grader credits `x = 3`, `b = 4` and `m = -2/3` in a number box (answerUtils `NAMED_EXPRESSION_PREFIX`). The lesson screen holds them with "Write only the number, without an equals sign. Leave out the part before "=".": Check stays disabled, and no try is spent.
  - Measured on `4eb095344` (one seat a lesson): 1,003 of 1,013 lesson number boxes, in 49 lessons, hold `x = key`, `b = key` and `m=key` while the server would credit it. The other 10 take it on both.
  - Keeping it as a "write only the number" rule, or dropping it, is put to the owner.
  - The rule's comment said `b = 4` "was graded wrong and spent a try", which is no longer so. It now says what is true; no behaviour changes.
- **Not touched.** Test Cycle `a2h_pr_build_polynomial`, whose keys carry a bare `=`, uses another runtime.
- **The ledger.** Box (a) for the guard. Commit `6cfa2e036` left three hunks without a box, so the ledger check failed at that commit; `ed033fffa` boxes them, with no amend.
- **A browser check on a real Path item** (`mm_A_10A_v2_add-quadratics`, the earlier cut; the expression branch is unchanged):
  - `f(x)=11x^2-8x+19` and `y=…` show the sentence, Check is disabled, and nothing is sent;
  - the plain key is sent once.
- **First load.** Against `b7edad65c`, built the same way, every first-load page is identical:
  - raw bytes: signIn 432,256, studentHome 2,183,524, teacherHome 2,532,180;
  - gzip with names normalised: 135,690, 703,041, 814,391.
- **Gates on `f146307ca`.** All green:
  - lint, `build` and `build:firebase`, and the budget;
  - four shards: 5,057, 5,418, 5,439 and 5,670 passed, 0 failed;
  - acceptance: 0 false negatives;
  - parity: identical to CHECKER-FIXES's;
  - famver (no bank file changed) and the ledger pass;
  - 14/14, 80/80 and 664/664.
- Applied with `git apply --binary` in a separate index, the patch gives tree `1f2cd38f8` on `4eb095344`, and the same tree on `b7edad65c`.

### FORM-AND-PATH-SHAPE-GUARD.patch (Q51 to Q53 together), the one to take

80 files: 1,953 lines added, 141 removed. Work branch `work/form-and-path-guard` on `b7edad65c`, 31 commits `0e30307ac`..`5deed0ef9`; sha256 `221443a2a8315fea8f9132d2797cb59e391af038ffbc43c3117589224a6d83f8`, tree `f03d3b0f1`. It replaces:
- `224109447` (sha256 `2bd3f0ab…`, tree `bd986abb6`), whose Question Editor Save, Create's final check, setup update and two repair paths judged keys without loading the form rule, and whose screen could say 'ready' with the rule not in (the lanes lead's audit, below);
- `bd08b5fcc` (sha256 `1a2bf361…`), whose footer still said "Ready to create" beside a Create the form gate held back;
- `c871abdc0` (sha256 `7777c931…`), which the audit took with one change: Create did not wait for the form rule (below);
- `e0724794f` (sha256 `f1fbbe6a…`), which lacked the audit's items (b) to (f).

Its commits:
- FORM-RULES's 18 commits, picked;
- three commits for the audit of the pair (Create waits), and one for the lanes lead's ruling on the footer;
- three commits for the lanes lead's audit of the final recut (every write of teacher keys loads the rule first; the repair screen's loader; the ledger boxes);
- PATH-SHAPE-GUARD's three code commits, picked (its ledger commits are replaced by the recuts);
- one test of the two together;
- two ledger recuts.

- **The merged line.** In `pathResponseEntry.js`: `typedEntryNotice(value, …) || equalsSignProblemForResponse(field, value, { noKeys: true }) || answerFormHold(field, withoutTrailingFullStop(value))`.
  - An equals sign is held first, by its own sentence.
  - Then come an entry not in its box's form, and every entry in such a box until the rule is in.
  - `answerFormRules.test.mjs` tests the two together (`f(x)=1/4` and `y=0.25` get the equals sentence, `0.25` the fraction one, `1/4` and `1/4.` nothing). Each of the three operands is mutation-checked.
- **The ledger, recut by the tool on the pair:**
  - the four `answerShapeGuard.js` hunks keep PATH-SHAPE-GUARD's keys and records;
  - the two `pathResponseEntry.js` hunks are new keys, box (a), and cover both rules;
  - FORM-RULES's records are kept;
  - the check passes.
- **The survey and the probe** give the same results as FORM-RULES alone: the same 12 verdict changes row for row, and the same 847 probe rows with 0 problems.
- **The lanes lead's audit of the final recut (`bd986abb6`): TAKE WITH ONE CHANGE, now made** (`a68a0557d`, `43ff099d0`, `5deed0ef9`).
  1. **The Question Editor's Save loads the rule first.**
     - Before the model is built, `saveQuestionEditor` calls `await ensurePreflightAnswerForms(candidateV5)` (`gradingContract.js`, exported through the authoring kit). For an assignment where a box asks for a form, that loads the rule, and Pre-Flight then names any key outside its form.
     - If the import fails, the save is refused and the editor shows: "Nothing was saved: MathMaster could not load the check for answer keys written in a set form. Try saving again."
     - An assignment with no form box loads nothing and saves as on `b7edad65c`.
     - Tests, in `tests/platform/answerFormKeyWrites.test.mjs`. The real `saveQuestionEditor` is loaded through Vite with Firebase replaced by a recorder. Each Vite server is a fresh module state, and one server's rule never loads.
       - With the rule not loaded before the call, a key outside its form is refused by name, and nothing is written.
       - With good keys, the save goes through.
       - With the import failing, the save is refused with that exact message, and nothing is written.
       - A form-free assignment saves, and no import is requested (the failing rule counts its loads: 0).
  2. **Every path that writes or accepts answer keys.** The table below lists each one.
     - Four client paths took new keys without the check and now have the guard: Create's final check, the setup update, a Teacher Question Review repair and a Full Assignment Audit repair.
     - Four server callables take keys without the check. They are not changed: they need the integrator's go-ahead, and they are reported to the lanes lead.
  3. **The surviving mutation is now red.** The Pre-Flight screen's gate gets its status from `settlePreflightAnswerForms()`, which says 'ready' only when `preflightAnswerFormsLoaded()` is true. The screen never sets 'ready' itself.
     - `answerFormLoading.test.mjs`: from a fresh state, a loader that resolves without loading the rule gives 'failed', and so does one that rejects or throws. Only the real load gives 'ready'.
     - The mutation replacing the loader with `Promise.resolve()`, in the screen or as the default loader, is red. So is a `settle` that always says 'ready'.
  4. **Mutations: 12 tried, all red.** They removed the Save guard, the Create guard, the update guard, the review-panel guard and each audit guard; swallowed the failure; loaded the rule always; made `answerFormKeyErrors` empty; set the default loader to `Promise.resolve()`; made `settle` always say 'ready'; and put `Promise.resolve('ready')` in the screen.
  5. **The first load stays identical.**
     - A static import of `gradingContract.js` in `TeacherQuestionReviewPanel.jsx` moved one index in the preload map: +3 bytes gzip, names normalised, on the student and teacher pages.
     - A dynamic import split chunks, which was worse.
     - The panel now calls `loadRepairAnswerForms`, a plain function in `questionRepairImport.js`, whose chunk already depends on Pre-Flight's.
  6. **The browser run of the Question Editor path** (`5deed0ef9`; `slice-patches/form-gate-browser-runs/question-editor-*`). The real teacher harness was built for production and served by `vite preview`. The assignment was stored before the tab loaded, so Pre-Flight never ran in that tab, and the rule's chunk had not been requested when the editor opened (0 requests).
     - **A key outside its form (`5+1-9i`):** Save requests the rule and refuses: "These question edits cannot be saved … Question 10 · answerFields[1] · √(−4) = asks for a complex number in standard form, a + bi (answerForm "complexStandardForm"), but its key "5+1-9i" is not written that way." The stored assignment is unchanged.
     - **The rule's chunk failing:** "Nothing was saved: MathMaster could not load the check for answer keys written in a set form. Try saving again." The stored assignment is unchanged.
     - **Control, good keys:** Save goes through, the editor closes, and the stored assignment is updated.

  | Path | Where | Key-in-form check | How |
  |---|---|---|---|
  | Teacher import / compile (paste, upload, drop, incl. AI-authored JSON) | `src/app/teacher/workspaceAssignmentActions.js:171` `handleAssignmentJsonReady` | Yes | Opens Pre-Flight; Create waits on the form gate (`LessonPreflightModal.jsx:1158`), and the keys are judged once the rule is in. |
  | Create | `workspaceAssignmentActions.js:283` `handleCreateAssignment` | Yes (new) | `ensurePreflightAnswerForms(reviewedCandidate)` before the final model. |
  | Update an assignment from Review (setup) | `workspaceAssignmentActions.js:719` `updateExistingAssignmentFromReview` | Yes (new) | `ensurePreflightAnswerForms(assignmentV5)` before the model. |
  | Question Editor Save, including an AI replacement, a Safe Live Repair Pack, an Honors swap and metadata edits (all saved through `onSave`, `src/AssignmentQuestionEditorBase.jsx:646`) | `workspaceAssignmentActions.js:965` `saveQuestionEditor` | Yes (new) | `ensurePreflightAnswerForms(candidateV5)` before the model. The editor's own previews run the model too; Save is the gate. |
  | Duplicate | `workspaceAssignmentActions.js:1203` `handleDuplicateAssignment` | No, by design | Copies already-accepted keys; no new keys (the audit asked no change). |
  | Library: assign or edit setup from a stored assignment | `workspaceAssignmentActions.js:1281` `openStoredAssignmentForPreflight` | Yes | Already-accepted keys; it opens Pre-Flight, and Create and update are guarded. |
  | Library content repair | `workspaceAssignmentActions.js:1304` `handleRepairAssignmentFromLibrary` | No, by design | Restores question content from an intact saved source: already-accepted keys, no new ones. |
  | Teacher Question Review repair (AI repair JSON) | `src/components/teacher/TeacherQuestionReviewPanel.jsx:480` | Yes (new) | `loadRepairAnswerForms` before staging. Pre-Flight then names the key, and Apply is disabled. |
  | Full Assignment Audit repair and corrected content release (AI audit JSON) | `src/components/teacher/FullAssignmentAudit.jsx:46` | Yes (new) | It runs no Pre-Flight, so it loads the rule and refuses on `answerFormKeyErrors` before either callable is called. |
  | Incomplete-assignment draft | `src/platform/preflight/incompleteAssignmentDraftStore.js` | No | It saves an unpublished draft, not an assignment. It reaches students only through Pre-Flight's Create, which is gated. |
  | Runtime self-repair write-back | `src/platform/assignments/assignmentRuntimeRepairPersistenceStore.js:73` | No | A platform repair, proven to change only known workflow defects; no teacher keys. |
  | Recovery content, Honors recipes, CCMR bank hydration (`functions/mathPathFunctions.js:3641`) | Create, Duplicate, Pre-Flight | No | Platform-generated or audited bank content, not teacher keys. Hydration returns content into Pre-Flight and writes nothing. |
  | `authorAssignmentWithAI`, `repairAssignmentQuestionWithAI` | `functions/authoringFunctions.js:324`, `:339` | n/a | They return content to the browser and write only usage and audit records. The content comes back through the import or repair paths above. |
  | **Server:** `commitTeacherQuestionRepair` | `functions/authoringFunctions.js:1304` (check: `functions/lib/teacherQuestionRepair.js:117`) | **No** | The type catalog only. Reported; not changed. The browser now checks before staging. |
  | **Server:** `commitFullAssignmentRepair` | `functions/authoringFunctions.js:354` (`functions/lib/fullAssignmentRepair.js:46`) | **No** | Takes the reviewed replacements as sent. Reported; not changed. The browser now checks before calling. |
  | **Server:** `createAssignmentContentVersion` | `functions/authoringFunctions.js:1553` | **No** | The same `prepareCommit`, into a new Library release. Reported; not changed. The browser now checks before calling. |
  | **Server:** `seedPathQuestionBank` (root admin) | `functions/mathPathFunctions.js:377` | **No** | Validates each item's issue plan, not key-in-form. Reported; not changed. |
  | `commitAssignmentContentUpgrade`, `commitRecoveryContentUpgrade` | `functions/authoringFunctions.js:677`, `:1071` | n/a | They move a live copy to a stored release, or add the platform's Recovery: no new teacher keys. |
- **The audit of the pair at `c871abdc0`: TAKE WITH ONE CHANGE, now made** (`f96f8c2c8`, `8929d288b`, `bd08b5fcc`).
  - **The hole.** Pre-Flight's screen loaded the form rule, swallowed a failure, and Create had no term for it. So while the rule loaded, and for good if it failed, a key outside its box's form (`5+1-9i`, `0.75`) passed Pre-Flight with no message.
  1. **Create waits.** `canCreate` now also requires the form gate (`gradingContract.js` `preflightAnswerFormGate`) whenever any box in the assignment asks for a form (`asksForAnswerForms`). An assignment with no such box loads nothing, waits for nothing, shows no new text, and keeps every pinned identity, as on `b7edad65c`.
  2. **While it loads,** the footer says "Still checking the answer keys…" (`role="status"`).
  3. **On a failed import,** the footer says "The answer keys could not be checked: the check did not load. Try again." (`role="alert"`) with a Retry button, and Create stays blocked. The failure is no longer swallowed.
  4. **Tests**, all in `tests/platform/answerFormLoading.test.mjs`, "Create waits for the form rule where a box asks for one…", on the real lesson `L1_nth_Roots.json` through `compileTeacherImport`:
     - Create is false while the rule loads, even with a key outside its form;
     - Create is false on a failed load;
     - Create is true once the rule is in, with its good keys;
     - Create is false once the rule is in, with one key changed to `5+1-9i`, which Pre-Flight then names;
     - an assignment with no form box (`L2_Operations_with_Radical_Expressions.json`) is unchanged in every state.

     "The Pre-Flight screen: Create waits on the gate…" pins the wiring. Twelve mutations were tried; all are red except one, a redundant array branch, which was removed.
  5. **Three browser runs on the fixed cut** (`f96f8c2c8`; the head adds only the ledger and notes). The real teacher harness was built for production and served by `vite preview`; the browser held or failed the chunk Pre-Flight's dynamic import fetches. The driver's output and six screenshots are in `slice-patches/form-gate-browser-runs/` (`driver-output.txt`, `driver.mjs.txt`).
     - **Rule held 6 s:** at 1.5 s, "Still checking the answer keys…" with Create disabled. At 7.1 s the line is gone and Create is enabled.
     - **Rule failing, then allowed:** the error line with Retry, and Create disabled. After Retry the chunk is requested again, the line goes, and Create is enabled.
     - **Rule arriving after the dialog is open, with a key outside its form:** at 2.5 s, still checking, Create disabled. When the rule arrives, the key-in-form error is shown and Create stays disabled.
     - **The footer's ready line** (the lanes lead's ruling, `224109447`). While the gate holds Create back, the line that said "Ready to create" says the gate's line instead: "Still checking the answer keys…", or the failed-load error with its Retry there. Once the rule is in with good keys, it says "Ready to create" as today. The gate's separate line is drawn only beside things still to fix, so nothing is said twice. Where no box asks for a form, the footer renders as on `b7edad65c`.
       - Tests: `answerFormLoading.test.mjs` "the footer's ready line never says 'Ready to create'…" (the three states for a form assignment, and update mode; unchanged for a form-free one, in every state). Five mutations, all red.
       - The browser runs were done again at `224109447`; the screenshots in `form-gate-browser-runs/` are from this run. The rule held: at 1.5 s the footer reads "Still checking the answer keys…", and at 7.1 s "Ready to create" with Create enabled. Failed: the error with Retry; after Retry, "Ready to create". Late with a bad key: checking, then the key error, and Create disabled.
  6. **Other callers.** `validateQuestionGradingContracts`'s other callers (`semanticValidation.js` and those that use it) get the key-in-form check only if Pre-Flight has already loaded the rule in that tab. Pre-Flight is the gate.
  7. **Re-run at `8929d288b`:**
     - the 12 intended verdict changes are still exactly those 12, row for row;
     - the student first load is zero bytes (gzip with names normalised 703,041, as `b7edad65c`);
     - the teacherHome first load is unchanged (814,391);
     - the lazy chunks over `b7edad65c`: `assignmentV5PreflightModel` +1,185 raw (+521 gzip), `LessonPreflightModal` +756 raw (+211 gzip), and the rule's own chunk `answerFormGrading`, new, 2,585 raw (1,294 gzip).
- **The audit's items on the combined cut at `c3db58b24`, all in** (commit names are the pair's):
  - **(a)** The Path number branch is removed: `ff00d57f6`. Test `pathShapeGuard.test.mjs` "a Path number box is not held for an equals sign…".
  - **(b)** Pre-Flight reads keys against the form again: `5073300e2` and `01e53ae1b`.
    - It loads the rule teacher-side by the same dynamic import (`gradingContract.js` `loadPreflightAnswerForms`).
    - Once it is in, `{ answer: '0.5', answerForm: 'fraction' }` is an error again, and so is an accepted answer not in the form.
    - The Pre-Flight screen loads it when it opens. When it comes in, it builds the reviewed assignment again, and with it the model; the model's own memo, pinned by `newAssignmentRulesPreflight.test.mjs`, is unchanged.
    - Before the rule is in, nothing is said of the keys. A "not read yet" warning broke `algebra1Dol5Review.test.mjs`, which requires no warning on those imports. A top-level `await` in the screen made the bundler split the first load (13 more files, +2,051 raw bytes for a student). Neither is used.
    - Tests: `answerFormRules.test.mjs` "Pre-Flight, with the form rule loaded teacher-side…", and `answerFormLoading.test.mjs` "Pre-Flight reads a box's keys against its form once the rule is in…" plus the screen's wiring.
    - Mutations, all red: the key check, the loaded flag, the cache, the screen's load, and the rebuild.
  - **(c)** A secure Test (navigationMode) does not add "As it stands it cannot be marked right." to the loading sentence: `5073300e2`. Test `answerFormLoading.test.mjs` (the wiring); the mutation is red.
  - **(d)** While the rule loads, `withAnswerFormsApplied` reports a part in a box that asks for a form, and the question, as not right, so `onStateChange` gives `isCorrect: false` beside `isComplete: false`. A question with no such box comes back as the same object, so the no-answerForm path is untouched: `5073300e2`.
    - Test `answerFormLoading.test.mjs` "before the rule is in…".
    - Four mutations, all red.
  - **(e)** Three existing test files change (above), not one: README only.
  - **(f)** The lesson key test reads every key on eight real preview seats (`questionFamilyInstance.mjs`), with a negative key and computed fraction keys among them, not a template filled with 7: `5073300e2`. Test `answerFormRules.test.mjs` "…: the lessons".
- **First load.** Against `b7edad65c`, built the same way, at `c871abdc0`:
  - gzip with names normalised is the same on every page: signIn 135,690, studentHome 703,041, teacherHome 814,391. **teacherHome does not grow.**
  - Raw bytes are the same except `graphing`'s −1 (the same import reorder).
  - **Teacher-side, lazy:** the Pre-Flight model chunk (`assignmentV5PreflightModel`) grows by 797 raw bytes (372 gzip) over `b7edad65c`, for the two settings, the sentences and the loader. `LessonPreflightModal` grows by 150 raw (43 gzip). The rule itself stays in its own chunk, loaded on demand.
- **The probe** at `7d53611e8`: the same 847 rows as at `e0724794f`, identical, 0 problems. The survey is unchanged: no grading changed. (`c871abdc0` changes only the Pre-Flight screen and the warning.)
- **Gates at `5deed0ef9`** (the change touches `gradingContract.js` and `questionRepairImport.js`, both shared, so the full shards were run):
  - lint and the ledger pass; `build` and `build:firebase` (neither writes a tracked file); the budget within baseline;
  - four shards: 5,291, 5,486, 5,612 and 5,221 passed, 0 failed (21,610 in all: the 21,604 of `224109447` plus the 6 new tests; the new file moves tests between shards);
  - run on their own first: `answerFormKeyWrites` 6 of 6; `answerFormLoading`, `answerFormRules`, `firstLoadTeacherWorkspace`, `firstLoadTeacherHeadroom`, `assignmentV5AuthoringBoundary` and `duplicateAssignmentDistrict` 77 of 77.

  First load against `b7edad65c`, names normalised: identical on every page (signIn 135,690, studentHome 703,041, teacherHome 814,391); raw the same except `graphing`'s −1. Lazy chunks over `b7edad65c` (gzip −9): `assignmentV5PreflightModel` +1,995 raw (+852), `LessonPreflightModal` +843 (+195), `AssignmentQuestionEditor` +213 (+73), `workspaceAssignmentActions` +141 (+46), `TeacherQuestionReviewPanel` +48 (+2), `teacherAuthoringKit` +39 (+10), `questionRepairImport` +26 (+18); the rule's chunk 2,585 (1,325). Acceptance, parity, famver and the emulator suites were not rerun: no grading or content changed, and they passed at `8929d288b`.
- **Gates at `224109447`** (the footer change touches `gradingContract.js`, shared with other Pre-Flight users, so the full shards were run):
  - lint and the ledger pass;
  - `build` and `build:firebase`, and the budget within baseline;
  - four shards: 5,352, 5,653, 5,156 and 5,443 passed, 0 failed.

  First load against `b7edad65c`, names normalised: identical on every page (135,690; 703,041; 814,391); raw is the same except `graphing`'s −1. Lazy chunks: `assignmentV5PreflightModel` +1,411 raw (+630 gzip), `LessonPreflightModal` +872 raw (+217 gzip), and the rule's chunk 2,585 raw (1,294 gzip). Acceptance, parity, famver and the emulator suites were not rerun: they read no Pre-Flight screen code, and they passed at `8929d288b`.
- **Gates on `8929d288b`** (`bd08b5fcc` removes one blank line at the end of the notes). All green:
  - lint, `build`, `build:firebase` (neither writes a tracked file) and the budget;
  - four shards: 5,352, 5,652, 5,156 and 5,443 passed, 0 failed;
  - acceptance: 0 false negatives;
  - parity: identical to CHECKER-FIXES's;
  - famver (reading `answerForm`) and the ledger pass;
  - 14/14, 80/80 and 664/664.
- **Gates on `c871abdc0`, before the audit's change.** All green:
  - lint, `build` and `build:firebase` (neither writes a tracked file), and the budget, within baseline;
  - four shards: 5,352, 5,650, 5,156 and 5,443 passed, 0 failed;
  - acceptance: 0 false negatives;
  - parity: identical to CHECKER-FIXES's;
  - the family-version check (base `b7edad65c`, reading `answerForm`) and the ledger pass;
  - 14/14, 80/80 and 664/664.

  An earlier run of these gates, at `7d53611e8`, failed 2 tests: `algebra1Dol5Review.test.mjs` (the "not read yet" warning) and `newAssignmentRulesPreflight.test.mjs` (the model's pinned memo). `01e53ae1b` fixes both, and neither test is changed.
- Applied to `b7edad65c` (and `4eb095344`) with `git apply --binary` in a separate index, the patch gives tree `f03d3b0f1`, the tree of `5deed0ef9`.


## CHECKER-FIXES.patch, third cut (after #848)

25 files: 570 lines added, 29 removed. Work branch `work/checker-fixes-3`. The second cut (`0d9823305`, `1187ef892`, tree `ddd9b2c81`, sha256 `a3e1a433…`) is replaced.

- **The code is byte for byte the second cut's.** The five code commits are cherry-picked. The lines they add and remove under `functions/` and `src/` are identical. Every changed file is identical to the second cut's except `typedEntryGuard.mjs`, which differs only by #848's own line.
- **The tests are the same, plus four cases.** `trailingFullStop.test.mjs` gains one test with four cases where #848 and this patch meet: `3.\`, `3\.`, `12+\.` and 241 characters ending `+0\.`. None is accepted. The other three test files are byte for byte the second cut's.
- **The ledger.** The tool wrote the same 35 hunks again, with the same keys, all box (d). Both #848 and this patch keep records in `docs/plans/switch-ledger/functions/shared/typedEntryGuard.mjs.json`, so the tool adds this patch's two records to #848's file, and #848's record is left untouched. The tool also notes that #848's record "is the merge base's, to move to `on-main/`". The check passes; moving that record is not this patch's to do. The notes have a section on this cut.
- **QUESTION-FIXES** applies cleanly on `48dc73cc1` with `git apply --binary`. It gives tree `15dedf5d5`, which is `83d197b23` plus #848's change. #848's four files do not overlap the patch's.

### Proofs, third cut

- **Survey before and after.** Run on `main` `48dc73cc1` and on `4eb095344`: the changed set is the same 5,525 answers, identical row for row to `CHECKER-FIXES-verdict-changes.jsonl`. No other verdict changed.
- **Gates on `4eb095344`.** All green:
  - lint;
  - `build` and `build:firebase` (neither writes a tracked file);
  - the first-load budget, within baseline;
  - `npm run test:platform`, four shards two at a time: 5,201, 5,406, 5,630 and 5,342 passed, 0 failed;
  - `audit:answer-acceptance`: 0 false negatives;
  - `audit:grading-parity`: the summary is identical to `main` `48dc73cc1`'s;
  - `test:grade-authority` 14/14, `test:callable-boundaries:emulator` 80/80 and `test:challenge-finish` 664/664, one at a time;
  - `npm run ledger:switches` passes: 35 hunks, all box (d).
- Applied to `48dc73cc1` with `git apply --binary` in a separate index, the patch gives tree `5a958a5ae`.

## CHECKER-FIXES.patch, second cut (replaced; the audit: TAKE WITH CHANGES)

25 files: 540 lines added, 29 removed. The first cut (`870565b4e`, `d18f17100`, sha256 `42a9144f…`) is replaced.

The patch is recut on `main` `0d9823305`. The four code commits are byte for byte the first cut's: their `functions/`, `src/` and `tests/` diff is identical. The switch-ledger records are written again by the tool on the new base, since #847 moved the old ones to history.

### The audit's three changes

1. **An over-long entry is never stripped.** `withoutTrailingFullStop` returns an over-long value as it came.
   - Why in the helper and not at each caller: every insertion point calls the helper first. Inside the helper, no caller can strip before the length guard runs, whatever order that caller checks things in. A "check the raw value first" rule would have to be repeated at each of the seven insertion points.
   - The audit's case is now a test: the wire's 241 characters ending `+0.`, on a key of 0.0009… at tolerance 0.002. It is refused.
2. **The device reads the entry as the grader does.** These now read the value without one trailing full stop, through the same helper and the same key condition:
   - `answerShapeGuard.js` `formatProblemForResponse` and `fractionFormProblemForResponse`;
   - `typedEntryNotice`;
   - `unfinishedAnswer.js` `unfinishedReviewNote`, the secure review's note, which was the one other device-only reader of the raw value.

   The effects:
   - `2 1/2.` (key 5/2) is no longer held back on the screen;
   - `3 1/2.` no longer gets round the SAT's mixed-number rule;
   - `12+.` is unfinished on the screen, as on the server.

   `gradingContract.js` also reads raw values, but those are authored keys, not typed answers. Each change has a test and a mutation that turns it red.
3. **Path Graphing reachability uses the on-line precision.** It is now 1e-6, so y = 2.1 on a 0.5 grid keeps the old line comparison. There is a test for it, and a mutation turns it red.

### Notes the audit asked for

- **Lesson and Path Graphing on near-miss pairs.** The lesson grader is not changed.
  - For 3x + 5y = 0, the lesson grader accepts (0,0) and (−4, 2.5); the Path grader now refuses that pair.
  - Of the 35 lesson Graphing instances in `teacher-import-jsons`, 0 have a placeable near-miss pair the lesson grader accepts. The harness was checked: it does reproduce the audit's example.
  - A question for the owner: should the lesson grader keep points on the line exactly?
- **A future −2/3 typed key.** A typed Function Investigation answer is now compared at 1e-6, so `-0.67` would be refused for −2/3. No bank question has such a key; every typed analysis key is a whole number or a half.
- **The fuzz finding on `\frac72+\`.** This is issue #841. Its fix (in `typedEntryGuard.mjs`, a trailing backslash dropped as bookkeeping) touches the same file.
  - How the two interact. This is the audit's reading of #848, which corrects my first note in the safe direction. #848 drops a trailing backslash only in the unfinished check's marks, never in the value compared.
    - `3.\` is sent and marked wrong.
    - `3\.` is sent and marked wrong: the strip gives `3\`, which is not 3.
    - `12+\.` is refused as unfinished and marked wrong.
    - 241 characters ending `+0\.` are refused as over-long and marked wrong.

    Neither fix makes the other accept anything.
  - Merge order: both this patch and #848 create `docs/plans/switch-ledger/functions/shared/typedEntryGuard.mjs.json`. #848 is now on `main`, and the third cut above is the ledger-only re-cut, with the four cases added.

### Proofs, second cut

- **Survey before and after.**
  - Run on `main` `0d9823305` and on `1187ef892`. The changed set is the same 5,525 answers, identical row for row to the first cut's. None of the audit's three changes alters a surveyed verdict.
  - To regenerate the verdict file: run `node scripts/survey-answer-checker.mjs --out <new dir>` in a checkout of each, then compare the two `rows.jsonl` files. Two rows are the same answer when surface, source, family, variant, draw, field, probe and value all match.
- **Grader fuzz at nightly settings.** `--count 30000 --max-length 1000 --budget-minutes 7`, on two seeds, `2026-12-20-audit` and `2026-12-20-b`, on main and on the patch.
  - The output is identical on main and the patch, timing aside.
  - Seed `2026-12-20-audit` has one new finding: the trailing backslash `\sqrt[n]{-\` (#841's family), on main too. The audit's over-long finding is gone.
  - Seed `2026-12-20-b` has 0 new findings.
- **Gates on `1187ef892`.** All green:
  - lint;
  - `build` and `build:firebase` (neither writes a tracked file);
  - the first-load budget, within baseline;
  - `npm run test:platform`, four shards two at a time: 5,201/5,201, 5,405/5,405, 5,629/5,629 and 5,342/5,344 passed, 0 failed;
  - `audit:answer-acceptance`: 0 false negatives;
  - `audit:grading-parity`: the summary is identical to main's;
  - `test:grade-authority` 14/14, `test:callable-boundaries:emulator` 80/80 and `test:challenge-finish` 664/664, one at a time;
  - `npm run ledger:switches`: 35 hunks, all box (d).

## CHECKER-FIXES.patch, first cut (replaced; kept for the record)

21 files: 451 lines added, 22 removed. It is grading code, four new tests, and the switch-ledger records and notes.

### What it changes

- **(a) Q30a.** One trailing full stop after a typed answer is ignored.
  - `typedEntryGuard.mjs` has a new helper, `withoutTrailingFullStop`. It drops exactly one `.` after any trailing spaces. It leaves the entry as typed when the `.` follows another `.`, and when a key itself ends with `.`.
    - So `3.` is 3 and `0.` is 0.
    - `3.5`, `.5`, `3..` and `3.x` are read as typed: a decimal point is never eaten. No other trailing character is forgiven.
  - There is no single function every typed route shares. The nearest common place is the guard module that screen and server both load. So the helper is applied where each typed route begins:
    - `mathPath.js` `valuesEquivalent`, which covers every Path, Test Cycle and Live Challenge comparison;
    - `answerEquivalence.mjs` `sameValue`;
    - `answerUtils.mjs` `matchesFieldAnswer`;
    - in `ordinaryResponseGrading.mjs`, the fraction, ordered-pair and system graders;
    - `numericSetCredit.mjs`.
  - Two insertions I first made, in the literal and table graders, were removed. Their only route is through `sameValue`, so no test could catch them.
- **(b) Q30b.** In `sameValue`, an inequality that contains an absolute value and has exactly one relation is read again with its sides swapped and its relation reversed, through every comparison. So it is right exactly where the unswapped one is:
  - in each spelling: `|…|`, `\left|…\right|`, `\left\vert…\right\vert`, `\lvert…\rvert` and `abs()`;
  - with `≥`, `>=` and `\geq`.

  A wrong direction, or strict for non-strict, is still refused.
- **(c) Q30e, lines.** `pathGraphingGrading.mjs` gets a new rule.
  - **Why `(-2,-4),(7,-5)` passed for y = −4.** The Path grader checked the student's line alone: 0.12 on the slope and 0.24 on the intercept. That line has slope −1/9 and intercept −4.22, both inside.
  - **The rule now.** When the key line passes through two grid points in the window, both plotted points must be ON it. This is the same reachability test the lesson grader uses (`targetReachableOnGrid`). "On" means to 1e-6, which only absorbs floating point.
    - The tolerance is not 0.12 because, on a fractional slope, a grid point can be 0.1 from the line without being on it: (−4, 2.5) for 3x + 5y = 0 passed at 0.12.
    - A line that no two grid points lie on keeps the old line comparison, so it still has a right answer.
  - **Why this is safe.** Points snap to the grid, so a right point is exactly on the key line. The private definition now carries the public `snapStep` and `graphBounds` when the question has them.
  - **Survey result.** Every Path Graphing question was checked against every placeable pair that has one key point. Every variant now gives 0 wrong pairs accepted and 0 right pairs refused. On main, 4 questions accepted wrong pairs.
- **(d) Q30e, typed numbers.** `pathToolContracts.mjs` compares a typed Function Investigation analysis answer (slope, axis, intercept, domain, range) at 1e-6 (`TYPED_ANALYSIS_TOLERANCE`), not at the 0.28 plotting tolerance.
  - `4`, `4.0` and `8/2` are right; 0.25 off is wrong.
  - None of the 70 typed analysis parts in the bank asks for an estimate or authors its own tolerance.
- **(e) Not changed.** The plotted-point tolerance (the 13 point tasks) and anything in Q30f.

### Proofs

- **Tests.** Four new files are red on main and green with the patch:
  - `trailingFullStop.test.mjs`
  - `absoluteValueInequalitySidesSwapped.test.mjs`
  - `pathGraphingPointsOnLine.test.mjs`
  - `pathTypedAnalysisExact.test.mjs`

  Every insertion point was mutated on its own (14 mutations), and each mutation turns a test red.
- **The survey, before and after.** `scripts/survey-answer-checker.mjs` was run on main and on the patch: 22,853 answers each. Exactly 5,525 answers changed verdict, all of them intended. The full list is in `CHECKER-FIXES-verdict-changes.jsonl`.

  | Answer | Change | Answers | Questions |
  | --- | --- | --: | --: |
  | One trailing full stop | refused → accepted | 5,198 | 835: exactly the survey's B2 set |
  | 0.25 off, typed in a graph question | accepted → refused | 300 | 24: exactly the survey's typed-number set |
  | Absolute-value inequality, sides swapped | refused → accepted | 15 | 3 (A2.6F) |
  | All placeable point pairs, Graphing | wrong pairs accepted → 0 | 12 rows | 4 (A.2G horizontal; A.3C slope-intercept, point-slope, standard form) |

  No other verdict changed. I fixed one artifact in the survey itself: its on-line check for a Graphing pair used 1e-9 against a slope the key stores rounded to 8 places. It now uses 1e-6, and both "before" and "after" were run with the fixed survey.
- **The browser and the server agree.**
  - The lesson routes share one grader (`gradeMultiAnswerResponse` on the screen, `gradeServerResponse` on the server). The tests for (a) and (b) check both.
  - On the Path the key is not on the device, so the server alone gives the verdict.
  - `npm run audit:grading-parity` gives the same summary on main and with the patch: 0 unlisted wrong verdicts, 0 disagreements. Only the run time differs.
- **Answer acceptance.** `npm run audit:answer-acceptance` passes: 29,789 known-correct variants, 0 false negatives.
- **Grader fuzz.** I ran `node scripts/fuzz-graders.mjs --seed 2026-12-19 --count 3000 --max-length 1000 --budget-minutes 2` on main and on the patch.
  - Both give the same 7 finding signatures, with the same single "new" finding.
  - That finding is already on main: the typed field `\frac72+\` on `mm_A2_7A_v2_multiply-general-components`. It is reported here; this patch does not touch it.
  - So the known findings are not widened.
- **Stored grades are never re-graded.** No automatic path re-runs these graders over a stored, graded answer.
  - **Teacher callables:**
    - `assignmentContentTrackerMigration.js:166-212` re-marks only fields whose accepted answers or tolerance a teacher's content change widened, and only upward (`:185`).
    - Its callers are `commitAssignmentContentUpgrade` and `commitTeacherQuestionRepair`, both teacher callables.
  - **Regrade:**
    - No classroom regrade callable or trigger exists.
    - `inspectStudentResponse` only replays and writes nothing.
    - `apply-upward-regrade.mjs` is an operator script, a dry run unless `--apply`.
  - **Schedulers.** Two schedulers do run the graders, but only on answers that were never graded:
    - `finalizeStudentResponseCheckpoints` handles active, never-submitted checkpoints only (`responseCheckpointFinalizer.mjs:231`), and skips one whose attempts moved.
    - `finalizeAbandonedSecureExams` handles open items with no response only (`secureExamItems.js:473`).

    So an answer saved before the deploy but finalized after it is marked by the new rules. Nothing already graded is touched.
- **Switch ledger.** All 28 hunks are box (d), a fix. The reasons are in `docs/plans/switch-ledger/notes/answer-checker-survey.md`, and `npm run ledger:switches` passes.

### Gates

All were run on `d18f17100`, with nothing but the patch in the tree. All green.

- `npm run lint`
- `npm run build` and `npm run build:firebase` (neither writes a tracked file)
- `node scripts/check-first-load-budget.mjs --report`: within baseline, and the baseline was not touched
- `npm run test:platform`, four shards two at a time: 5,200/5,200, 5,403/5,403, 5,629/5,629 and 5,342/5,344 passed, 0 failed
- `npm run audit:answer-acceptance` and `npm run audit:grading-parity`
- Emulator suites, one at a time:
  - `test:grade-authority` 14/14
  - `test:callable-boundaries:emulator` 80/80
  - `test:challenge-finish` 664/664

## QUESTION-FIXES.patch

25 files: 124 lines added, 71 removed. It is content only: question sources, the seeds and lessons built from them, the Path release identity, and the switch-ledger records and notes. No grader and no other code changes.

### What it changes

**Q30c: the five questions where another letter was refused.** Each prompt now names its letter. The change is made in each question's source (`drafts/`, `drafts/fidelity-v2/`) and in both seed copies.

| Question | Before | After |
| --- | --- | --- |
| grade 7 `mm_gen_7_7_10A_at-least-inequality` | "… Write the inequality." | "… Write the inequality for items $x$." |
| grade 8 `mm_gen_8_8_8A_two-plans-equation` | "… Write an equation for equal cost." | "… Let $x$ be the number of uses. Write an equation for equal cost." |
| grade 8 `mm_gen_8_8_8A_table-model` | "… write an equation whose solution is …" | "… write an equation in $x$ whose solution is …" |
| Algebra I `mm_A_6C_v2_leading-coefficient-from-zeros` (variant 2) | "A quadratic has zeros …" | "A quadratic in $x$ has zeros …" |
| Algebra I `mm_A_7B_v2_factor-from-zeros` (variant 2) | "A monic quadratic has zeros …" | "A monic quadratic in $x$ has zeros …" |

Naming the letter spoils none of them, so no `accepted[]` with another letter was needed.

**Q30d: the eight expression and function questions.** Five are fixed; three are left as on `main` for a decision.

| Question | Before | After |
| --- | --- | --- |
| Algebra I `mm_A_11B_v2_product-integral-powers` | "Simplify $x^a\cdot x^b$ completely": an expression box that took the prompt itself | "… and write it as $x^n$. What is $n$?": a number box. `familyVersion` 3 → 4. |
| lesson `m4t1l1-cw-3` and Honors `m4t1l1h-cw-3`, box (a) "as a power of 9" | an expression box that took `729`, `9^5/9^2` and `3^6` | a choice: 9^3, 9^7, 9^10 or 1^3. Built by `l1Exponents.mjs`. |
| lesson `a2r2-wu-2` "8x − 4x + 7x =" | an expression box that took the prompt itself and the half-done `4x+7x` | a number box for the coefficient. Built by `l2RadicalOperations.mjs`. |
| lesson `rfh-cw-11` "f(x) =" | the box took only the fully factored form | `acceptedAnswers` takes the three partly factored forms, `(2x+4)(x-1)(x-4)`, `(x+2)(2x-2)(x-4)` and `(x+2)(x-1)(2x-8)`, with or without "f(x) =" |
| Algebra II `mm_A2_7A_v2_add-components-standard-form` and `subtract-pure-imaginary-edge` | **not changed** | see "Left for a decision" |
| lesson `m4t1l1-pr-7` "as a fraction" | **not changed** | see "Left for a decision" |

Each changed question keeps its standard, DOK, difficulty and intent.

### The Path release identity on release (`src/platform/path/pathReleaseManifest.generated.js`)

- **On a student's device: nothing changes.** The manifest is read only by the administrator's release panel:
  - `src/platform/path/pathReleaseV2Service.js:3,25-26` (`deployedBrowserRelease`);
  - `src/components/teacher/PathReleaseV2Panel.jsx:120-133`;
  - shown under Administration (`src/app/teacher/administrationView.jsx:107`).

  No student screen imports it. A student in the middle of a question sees nothing.
- **On the server, the student-facing functions never read a release id.** An issued question is stored with its own grading: `functions/mathPathFunctions.js:2913` stores `privateGrading: issuePlan.privateGrading` on the session. A response is graded against that stored definition (`:3025`, `gradePathToolResponse(currentQuestion.privateGrading, …)`). So stored attempts, and a question already issued, keep the definition they were issued with; nothing tied to the old release changes.
- **Release step.** The new Path release id needs a publish step by the root administrator after deploy: `publishCoursePathReleaseV2` requires the root admin (`functions-path-admin/index.js:102-118`, `requireRootAdmin`). Students keep the old release until then.

### Left for a decision: content alone cannot fix these without loosening a test or losing a behaviour

1. **A2.7A, two families.** `tests/platform/algebra2FidelityV2Staged.test.mjs` ("A2.7A securely adds subtracts and multiplies complex numbers…") requires every A2.7A family to ask for the final complex number in a typed box, and to accept its terms in either order.
   - Removing the box, or making it a choice, breaks that, and I did not change the test.
   - The prompt's own sum is still accepted there.
   - The fix belongs in the checker: a "simplified" or standard-form rule for complex numbers.
2. **`m4t1l1-pr-7`.** A number box for the denominator removes the Honors twin's only evidence of multiple representations: a table plus a symbolic box (`src/platform/rigor/courseRigor.js` `representationKinds`). Its Honors contract test then fails.
   - `0.04` is still accepted.
   - There is no fraction form rule; adding one would be a checker change.
3. **`rfh-cw-11`, the expanded cubic.** It is still refused.
   - Pre-Flight refuses an accepted answer that is not a product in a `factoredForm` box.
   - Without `factoredForm`, "f(x) = …" is no longer read in that box (`graderNamedExpressionPrefix.test.mjs`).
   - This is a checker finding: the named-expression prefix is read only by the `factoredForm` comparison.
   - That reading is the server's alone. On the lesson screen the shape guard holds `f(x)=…` back in these boxes before it is sent, so no try is spent; see Rule 3 on the survey page.

### Proofs

- **Survey rows after the patch** (`scripts/survey-answer-checker.mjs`, run on the patch).
  - The five Q30c questions and the five fixed Q30d questions have no B1 or B5 finding.
  - A.11B now has no typed math box.
  - Three Q30f rows remain on three of them: 7.10A's solved inequality (B4), and two rearranged equations (B6). Q30f is left as decided.
  - A2.7A ×2, pr-7 and the expanded cubic still show their B5 finding, as described above.
- **`rfh-cw-11` on screen and on the server.**
  - Right: `2(x+2)(x-1)(x-4)` in any factor order, and the three partly factored forms (also after "f(x) =").
  - Still wrong: `(x+2)(x-1)(x-4)`, `2x^3-6x^2-12x+17` and `(2x+4)(2x-2)(x-4)`.

### Gates

All were run on `8c9bb09a7`. All green.

- `npm run test:platform`, four shards two at a time: 5,319/5,321, 5,435/5,435, 5,467/5,467 and 5,339/5,339 passed, 0 failed.
- The CI jobs this diff runs that need no browser, run locally:
  - "Tool tests, audits, builds and lint". This includes `release:path:verify`, the Algebra seed parity check, the release-authority and Challenge audits, `validate:authoring-v5`, the authoring-boundary and legacy-source audits, answer acceptance, both builds, the first-load budget and lint.
  - The switch ledger, the Algebra I Fidelity V2 certification, and the answer-acceptance audit.
- `node scripts/check-family-version-bumps.mjs --base origin/main`: A.11B moved to version 4.
- The Path release (`npm run release:path:build`) and the lesson builders were re-run, and their outputs are committed.

### Not run

- The browser workflows this diff would trigger: 84 CI jobs in all, including every-question renders, accessibility and journeys.
- `scripts/build-path-bank.mjs` for grades 6 to 8. It refuses to write on `main` too (candidate standards 7.3A and 8.8C), so those seeds were edited as their drafts are. The draft and seed documents differ for the same 12 documents per course as they do on `main`.
