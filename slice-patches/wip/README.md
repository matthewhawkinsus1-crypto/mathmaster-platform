# Drafts, kept so they are not lost

**Nothing may apply these files.** The audit may read them. They are not delivered: the table says what each still waits for.

## The current files: on main `df50a21a8c9c`, in this order

**This table replaces every tree and sha256 further down for A1 to B6.** Base tree `1219022437d207805610eaa78e33c4acf79bf1bd`. Each patch goes on the one before it. With the join A1-TO-B6 on top the tree is `c1d495b1fdfbdd10ae7316cbb7fb9cedf18b3376`. Both joins are the same files.

**Why A2 has a new cut.** One of the nine merges of 24 December (commit `17e621a3c`) corrected the fair in `m3t2l2-cw-12`: its total is now $2,767, not $2,768. A2's test had the old total typed in and went red. The product code and the ledger records of A2 are the same; its test now reads the total from the lesson, and its note says so.

| In `thousandsCommaInEquation.test.mjs` | Old | New |
|---|---|---|
| Right | `'7x+5y=2,768'` and four like it, typed in | the same five forms, with the lesson's own total |
| Wrong | `'2,769'`, `'27,68'`, `'2,7680'`, `'2, 768'`, `'0,768'`, `'2,768,'` | the same six faults, made from the lesson's own total, so each has one thing wrong with it. Left as they were they would have passed for the wrong reason |

One comment in `answerEquivalence.mjs` still gives $2,768 as its example. It is left, so that no product line changes.

| Patch | File, against the last cut | Tree it gives | sha256 of the file |
|---|---|---|---|
| A1 | the same file | `c9662a528ba7ad031963abdb667fc481606671ab` | `bcf1c87c6c315a3b3fee3c15415fe1988d092097c3c1a7c149cb8ec14e727cde` |
| A2 | **re-cut 24 December: its test and note** | `8eddbfd283a972d3a5e23a4f7afaf8a933c9f312` | `107e0e46249fb9eea31eeff6b743129ff4352deadbf57c8850e3d9caafdbb6bf` |
| A3 | the same file | `e1a2e2346f084e5b3c86ebfc99587b982bb665fd` | `b426ca804dff43840f8123064b445bdd4f7cd7f1fe4b3c29ffc1d5684f26c3d9` |
| A4 | the same file | `635193ac0026cd2bdbf7b7e4cc78b1c1a5a2c82e` | `6a3ab12f0ef9f1675af2a9fd84979d56e0fced3c100d23ab462e6394319839ee` |
| B1 | the same file | `dde291785484e3fdf26e8450f2e05d241f0a5d7b` | `33e8f1882b43cea49a016c6b20eb0cdb134c3190300fa85860b189cbf4180f5e` |
| B2 | the same file | `c9e236a21193e79d65e06ab2c77fe8d89634598d` | `8e4ed6daefa769e99c360482ef97f8490d3bd451d3f0a3dc6de50206e4153d9c` |
| B3 | the same file | `b0e3a213d9b5ef1e937b8dbfcf8fb4351ec461aa` | `7097dfb9d3a05dd8df565672dca2f163af362040fdd61ce37f6fbd7bcf402314` |
| B4 | the same file | `64fdc6cb8d8f6e137724cb01a1dcef19722ae736` | `7bb3c659f811234709c5dc293c9ce712819f4d31d370c8430ef238a8d700b359` |
| B5 | the same file | `8275b3b48e02f3a5954ffc961f62685415cdb8dc` | `a182e541e296d46c7cf52fee891aa90720e744c609497f8388dbeadf1ce2f995` |
| B6 | the same file | `2260ad1f4b9075932ff9f57b20adaee4c6f1d93c` | `ae99971128522075b81d40d831c26d64d1e3db329880240988241cd708295ec5` |

## LIVE-CHALLENGE-WINNER-ROW (accessibility walk P71): duplicate of Q466's patch; do not take

**The integrator's side holds the fix.** The owner answered it as Q466 (24 December, about 07:31 UTC), and asked for more than this draft does: every name whole, "Practice Pass" under the name when there is no room beside it. This draft cures only the winners' rows and still cuts a very long name on a phone. It is kept for its browser check. Its platform suite was stopped in the first shard of four. What follows was written before that was known.

Asked for by the lanes lead, 24 December, 06:57 UTC. Alone on main `df50a21a8c9c`; it also applies on top of the ten marking patches.

| Patch | Tree it gives | sha256 of the file |
|---|---|---|
| LIVE-CHALLENGE-WINNER-ROW | `868cdfe0385baf3ed65147ccc93dd16dfe790150` | `64a2de3ad4ac246f7f3c53878c672574875cb701946ab514c9fabecdc991bc6f` |

- **What a teacher sees:** on a phone, on the finished Live Challenge console, a winner's game name shows. The row is two lines there: rank and name, then the reward and the score; three on a 320 phone or with two rewards. Where one line is enough nothing moves.
- **Which teacher view:** the console is one component in both. Checked by itself in the real-game harness, not inside either view's frame.
- **Files:** `src/components/liveChallenge/ChallengeShellParts.jsx` only, with a test, the real-game driver and records. No server function. No question or draw file.
- **Beside LC-LANDING-4:** no product file and no ledger record file in common; it applies on top of this one. LC-LANDING-2 and 3 do not apply to this main even without it.
- **Not cured, and not asked for:** the rows with no reward. Their names have about 30 pixels at 320 and 100 at 390, before and after. The same change would cure them, at the price of a taller list for a whole class.

## REVIEW-CLEAR-OF-SUBMIT (polish walk row 577): a duplicate of Q441's patch; do not take both

**Take the other one:** `20-TEACHER-REVIEW-CLEARS-SUBMIT.patch` on `claude/lane-polish-fixes`, sha256 `737d3970b0e339258277bad1b94ef4af605d9f23f897aa9c3df31cc2a22cc56a`. It was audited first, the owner has answered it (Q441), and it also clears the number keypad, which this one does not. This draft is kept for its browser check only. Its full suites were stopped and never finished. What follows was written before that was known.

Asked for by the lanes lead, 24 December, 05:38 UTC. It stands alone on main `60a4f37aa616`, needs none of the ten, and also applies on top of them.

| Patch | Tree it gives | sha256 of the file |
|---|---|---|
| REVIEW-CLEAR-OF-SUBMIT | `8a11ac8782231677ca1e52b5818e0dab5a422d0d` | `f803603e87b07c58be921d234a269952345dc03e5ec7ae8abab47da4dbc313b7` |

- **What a teacher sees:** in "View as Student" on a phone, "Teacher review" stands just above the bar instead of on top of Submit. The same on a tablet or low window when a question fills the screen. The open panel no longer runs off the top of a small screen. **On a laptop of 1366 by 768 nothing moves** (four pairs of pictures equal pixel for pixel).
- **Both views:** the same in the classic and the new. No file of the new view is edited.
- **The cost:** on a phone the button can lie over a corner of the answer area, for example the edge of the delete key, until the work is scrolled.
- **Files:** `src/components/teacher/TeacherQuestionReviewPanel.jsx`, a new `reviewButtonClearance.js` beside it, tests, records. No server function. No student screen draws the button.
- **Its browser check runs inside a driver CI already runs** (`createAndAssignWordsJourneys.mjs`, job `teacher-case-review`), because this lane may not edit `.github/`. If the integrator prefers a step of its own, `previewSubmitUncovered.mjs` also runs alone.
- **Beside REPAIR-ANSWER-BESIDE-BUTTON** (`lane-polish-fixes`, sha256 `cce791e14a73…`), which edits the same file: the product changes apply in either order. Both add the same ledger record file, so whichever lands second needs its records joined.
- **Pictures**, left before, right after: `docs/handoffs/lanes/checker-findings-build/pictures/teacher-review-clear-of-submit-phone.png` (390, light classic then dark new), `-small-phone.png` (320), `-laptop-no-change.png`.

### What a teacher sees, by view

The lanes lead's rule of 24 December, 01:16 UTC. No patch here edits a teacher screen or a stylesheet. The six files changed are three shared marking files, the answer box's hold (`answerShapeGuard.js`), the "practice like this" maker and one record. A teacher meets them where a question can be tried or its key is checked: the lesson preview's question panel, the Path simulator, Pre-Flight and the response inspector. **From reading the code on `498674247c56`, not from a screen:** each of these is one component, with no second copy in the new view's files; whether the new view's stylesheet changes how it looks is not known.

| Patch | What a teacher would see when trying an answer | Classic view | New view |
|---|---|---|---|
| A2 | right or wrong, as the student would see it with the patch. Tried with `7x+5y=2,768` | seen at 1366, 820 and 390: Submit is open and it is marked correct | the same, pixel for pixel |
| A3, A4, B1, B3, B4, B5, B6 | right or wrong, as the student would see it with the patch. No new words, no new look | not tried on a screen, patch by patch | not tried on a screen, patch by patch |
| A1 | the same, and its hold: "Write only one number, without brackets around it." | seen: the sentence shows, Submit is off | the same |
| B2 | the same, and its hold: "Solve it: get the letter alone on one side, with the number on the other." | seen: the sentence shows, Submit is off | the same |

**Checked in a browser on 24 December, on `60a4f37aa616` with all ten patches and the join. No difference between the two views.** The page was the harness teacher's (a made-up teacher and lesson, nothing outside the machine reachable), at 1366, 820 and 390 wide, light and dark, reached two ways:

- **"View as Student" from a lesson's menu:** the 14 pairs of pictures are the same pixel for pixel.
- **The student preview inside the lesson review, opened with the creator's file button:** the words, colours, sizes and the state of Submit are the same in all 8 pairs. The pictures differ in the page behind the dialog, and the preview stands about one pixel higher in the new view.

**Not checked:** the Path simulator and the response inspector, in either view; the ready-made lesson's "Review / Edit Setup" menu, which opens nothing in this harness in either view.

**Before and after, in CI's fonts** (left main alone, right the patches; "View as Student" at 820 wide): `docs/handoffs/lanes/checker-findings-build/pictures/`, `a1-one-number-`, `a2-comma-in-equation-` and `b2-solve-it-before-and-after.png`.

### What A2 claims now, and what changed

#941 marks the lesson box `a2r2-cw-8` ("100a² · 10a =", key `1000a^3`) by simplest radical form. That reader does not read a thousands comma, so A2 no longer repairs the box. By the lead's ruling A2's product code is unchanged and its claim is narrower. **This does not loosen any check that is on main.**

| In `thousandsCommaInEquation.test.mjs` | Line |
|---|---|
| Old | `assert.equal(verdict(question('a2r2-cw-8'), 'radicand', '1,000a^3'), 'right');` |
| New | `assert.equal(verdict(question('rx-cw-6'), 'product', '1,000a^3'), 'right');` |
| New test, "KNOWN GAP, not a wanted result: …" | `a2r2-cw-8` still refuses `1,000a^3` and `1{,}000a^3`, as on main. When the radical reader learns the comma, this test goes red, and it is to be turned round and kept |

- **`rx-cw-6` is a shipped box** (`3_Radical_Expressions`, key `1000a^3`). Asked directly, it refuses `1,000a^3` on main alone and takes it with A2.
- **Row 11, counted again on this main: 24 answers in 17 boxes of 16 questions become right** (11 lesson boxes, 6 on My Math Path). It was 25 in 18 boxes of 17 questions. Each was tried as typed (`7x+5y=2,768`) and as the maths editor saves it, so the sweep has 48 rows, 50 before. The one that left is `a2r2-cw-8`.

**A2's words for the owner:** "A student who types a big number with its comma, such as 7x + 5y = 2,768, is marked right, the same as 2768. This does not reach boxes marked for simplest radical form. One lesson question has such a box today: there 1,000a³ is still marked wrong, as it is now, and 1000a³ is right."

### Notes on the cut

- **What changed in the code when they were cut for #946: one name.** The changed lines of all ten together are the same as before, except that B3's new argument goes on `sameValueAsProducts`, main's new name for that function. The rest is where the lines sit, and the ledger records.
- **A4 also applies on A1 alone.**

### How each patch meets #946

#946 wraps the comparisons so that a swapped capital, or another function's value, is refused. Each patch was laid on main's file, never the other way round. #946's own tests are not edited and pass on the whole stack.

| Patch | Inside a wrapped function | Beside one |
|---|---|---|
| A1 | `sameSimplestRadicalForm` | `radicalFormMiss` |
| A2 | `sameValue`, `samePolynomialEquationRelation` | `sameRationalExpression`, `sameNonnegativeRadicalExpression` |
| A3 | none | none |
| A4 | `sameSimplestRadicalForm` | `radicalFormMiss` |
| B1 | none | none |
| B2 | `sameValue` | none |
| B3 | `sameValue`, `samePolynomialEquationRelation` | none |
| B4 | `sameValue` | none |
| B5 | `sameValue`, `sameCommutativeModelEquation` | none |
| B6 | none | none |

Each patch with a function in the table has one new test, in its own test file. It names the functions, and shows that a capital-letter answer and a function-notation answer still get #946's verdict with the change in. `sameCommutativeModelEquation`, `sameRationalExpression` and `sameNonnegativeRadicalExpression` have the capital-letter case only. `radicalFormMiss` has no new test: it only words a refusal, and #946's own test covers it.

| Draft | Product files | Go-ahead by file | The owner's yes |
|---|---|---|---|
| **A1:** rows 9, 33, 13 | `simplestRadicalFormEquivalence.mjs`, `answerShapeGuard.js` | **Not named yet**, either one | Asked, no answer yet |
| **A2:** row 11, on top of A1 | `answerEquivalence.mjs` | Named (the integrator's page, 23 December, 01:10 UTC) | Asked, no answer yet |
| **A3:** row 29, on top of A2 | `simplifiedPolynomialForm.mjs` | **Not named yet** | A question of its own |

A3 also edits a list, `scripts/grading-parity-real-items-review.json`, which is not named yet either.

They can be taken in order and stopped after any one. A2 and A3 each also apply on main alone, but they were only tested in order.

All on main `06dfdc16382ae98600e629f895a98d22be0fb378`:

| Draft | Tree it gives | sha256 of the file |
|---|---|---|
| A1 | `de98cb348a111535fcffca5679c2957f553f2aeb` | `3d7b4b42f5af2781cc6b029e55225b21cb4b6c6876d0a7d7edc04c67e06a58aa` |
| A2 | `e2473db75351696d93330bc3fc5e7eb52ca271c5` | `cd1257abc16a85760f141d7581af1d7abb4fc11ae175f5b1627584902f1660e8` |
| A3 | `784bb30ae5afdbe1ba374c696cf09b8897a42d52` | `b426ca804dff43840f8123064b445bdd4f7cd7f1fe4b3c29ffc1d5684f26c3d9` |

What they do and what ran: `docs/handoffs/lanes/checker-findings-build.md`.

**A4, held, on A1 alone** (main `2e9ff54b9927` with A1; it also applies over all nine). The rule enforced: equivalent radical forms are graded alike. One product file, `simplestRadicalFormEquivalence.mjs`, not named yet. It needs the owner's yes.

| Draft | Base tree | Tree it gives | sha256 of the file |
|---|---|---|---|
| A4 | `902c8cf4dcff8726a4b1e2fc5adc00bfb10243f0` | `7df02d02f5f69106a97f0496cfd447146c481125` | `df15dd2e9bf8f3c8392890d8ce2a1f55bf3e1cd08f9619ac428ac4ea9df96682` |

## Group B, held

Six more, on main `e9327740ce0d` with A1, A2 and A3 applied, in this order. **Each needs the owner's own yes. B2 to B5 make unfinished answers wrong that are right today.** The files of B1 to B5 are ones group A already asked for. **B6's file is new and needs naming.**

| Draft | What it does | Product files |
|---|---|---|
| **B1:** rest of row 29 | `(-12x^7)` is right for `-12x^7` | `simplifiedPolynomialForm.mjs`, and the list `scripts/grading-parity-real-items-review.json` |
| **B2:** rows 5, M7, M16, M46 | "Solve" no longer takes an unsolved inequality | `answerEquivalence.mjs`, `answerShapeGuard.js` |
| **B3:** rows 78, M84 | A box that asks for an equation no longer takes its solution | `answerEquivalence.mjs` |
| **B4:** row M82 | `49=49` is no longer right for `7^2=49` | `answerEquivalence.mjs` |
| **B5:** point-slope | `y-2=-4x+24` is no longer right for `y-2=-4(x-6)` | `answerEquivalence.mjs` |
| **B6:** row 5, practice | "Practice one like this" no longer shows an unsolved inequality as a match. Ungraded | `src/platform/supports/workedExample/practiceLikeThis.js` |

| Draft | Tree it gives | sha256 of the file |
|---|---|---|
| B1 | `99136a08e4747a1e6e18736247c000c79feacbf8` | `33e8f1882b43cea49a016c6b20eb0cdb134c3190300fa85860b189cbf4180f5e` |
| B2 | `2c81d5c29a6b28f109d5b51c968059345f2111f1` | `6019d02bccae0b4cdce752dcf4021648bb8a854f58ab8d158ed603da86cbed8d` |
| B3 | `2ab7794cea31aef4bd69a170629b7f2704347bad` | `2e22414692905d3f4300d8be9b83d9346748079e5892a71d296e6f357b604356` |
| B4 | `45961fccb0e4017c38b59e50ddd56d7b2bf86a7d` | `d4268e25c1a861385ec5dfc82edc019763ac2c4430736fb275816eee975184ba` |
| B5 | `c31f782cb4a4e79d66e5ee61ab6daa8092316cfe` | `418273519705765f47b3d63b40088c07bcd32af053e69a960fee0536e4b275a6` |
| B6 | `a2bc86053184b497ae0ebf0467055102f5bc4d04` | `ae99971128522075b81d40d831c26d64d1e3db329880240988241cd708295ec5` |

- **The switch ledger passes for each patch against the one before it.** With several of group B in one pull request it does not: neighbouring edits join into new hunks. The two join patches below hold the records for that. Take one, by the landing route, and never both.
- **They stack.** B3 uses a helper B2 adds, and B4 and B5 edit the same lines. B6 needs B2. B1 stands apart: B2 does not need it.

## Ledger joins, held: records only, no product code

Made on main `dc8f618d28a3`; the same files fit `c31cb695c453` with the new A2. Each goes on last, over B6, in the same pull request. Each is the same file with or without A4.

| Join | For | Changes | sha256 of the file |
|---|---|---|---|
| `CHECKER-FINDINGS-LEDGER-JOIN-A1-TO-B6` | A1 to B6 in one pull request | 6 records in, 16 out, in the records of `answerEquivalence.mjs` and `simplifiedPolynomialForm.mjs` | `132f2c2bd83c07cd0988fa6941dce43e47c29c8f31cb141d049a7efbd09cb041` |
| `CHECKER-FINDINGS-LEDGER-JOIN-B1-TO-B6` | B1 to B6 in one pull request, after group A has landed | 3 records in, 9 out, in the record of `answerEquivalence.mjs` | `ac6cf3b2b49f1e76d601b70cb7263ef581b9b33541b8f045065f0dc0ce197052` |

| Join | A4 in the stack | Base tree | Tree it gives |
|---|---|---|---|
| A1 to B6 | yes | `ffe04059ddab041fb10802fc25f235475bd61270` | `9d4bc74ad1a442cb454a2d9d8cd1b2227f8ce5e7` |
| A1 to B6 | no | `e7dae24200729114bdaf345c5d76560d72ee613d` | `6b5801287e243d71029f234cad857f3df456ab88` |
| B1 to B6 | yes | `ffe04059ddab041fb10802fc25f235475bd61270` | `e857a765710409de3a8bf1dee0e4845893800bda` |
| B1 to B6 | no | `e7dae24200729114bdaf345c5d76560d72ee613d` | `93a557ad8239924048d9a1ae51cef5a592dfb89f` |

**Neither fits another shape.** If only some of B1 to B6 are taken, or one of these files changes on main first, make the join again: `docs/handoffs/lanes/checker-findings-build/ledger-join.py` shows how these were made.
